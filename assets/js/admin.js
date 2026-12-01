import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const ADMIN_EMAIL = "sahidkhanmewati02@gmail.com";
const cfg = window.SK_SUPABASE_CONFIG || {};
const configured = /^https:\/\//.test(cfg.url || "") && !!cfg.anonKey && !String(cfg.anonKey).startsWith("PASTE_");
const $ = id => document.getElementById(id);
const loginPanel = $("loginPanel"), dashboard = $("dashboard");
let supabase = null;
if (!configured) {
  $("configNotice").classList.remove("admin-hidden");
  $("loginForm").addEventListener("submit", e => { e.preventDefault(); $("loginMessage").textContent = "Configure Supabase URL and publishable key first."; });
} else {
  supabase = createClient(cfg.url, cfg.anonKey);
  $("loginForm").addEventListener("submit", signIn);
  $("signOut").addEventListener("click", signOut);
  $("postForm").addEventListener("submit", savePost);
  $("resetPost").addEventListener("click", resetForm);
  $("refreshPosts").addEventListener("click", loadPosts);
  $("linkForm").addEventListener("submit", saveLink);
  $("resetLink").addEventListener("click", resetLinkForm);
  $("refreshLinks").addEventListener("click", loadLinks);
  supabase.auth.onAuthStateChange((_event, session) => session ? showDashboard(session.user) : showLogin());
  checkSession();
}
function showLogin(){loginPanel.classList.remove("admin-hidden");dashboard.classList.add("admin-hidden");}
async function checkSession(){
 const {data,error}=await supabase.auth.getSession();
 if(error||!data.session)return showLogin();
 if((data.session.user.email||"").toLowerCase()!==ADMIN_EMAIL){await supabase.auth.signOut();$("loginMessage").textContent="This account is not authorised.";return showLogin();}
 showDashboard(data.session.user);
}
async function signIn(e){
 e.preventDefault();$("loginMessage").textContent="Signing in…";
 const email=$("adminEmail").value.trim().toLowerCase();
 if(email!==ADMIN_EMAIL){$("loginMessage").textContent="Only the authorised Super Admin can sign in.";return;}
 const {data,error}=await supabase.auth.signInWithPassword({email,password:$("adminPassword").value});
 if(error){$("loginMessage").textContent=error.message;return;}
 $("adminPassword").value="";showDashboard(data.user);
}
async function signOut(){await supabase.auth.signOut();showLogin();}
function showDashboard(user){
 if((user.email||"").toLowerCase()!==ADMIN_EMAIL)return showLogin();
 loginPanel.classList.add("admin-hidden");dashboard.classList.remove("admin-hidden");
 $("signedInAs").textContent="Signed in as "+user.email;loadPosts();
}
function message(id,text){$(id).textContent=text;}
function resetForm(){$("postForm").reset();$("postId").value="";$("formHeading").textContent="CREATE CREATIVE POST";$("savePost").textContent="Save creative post";$("imageFile").value="";}
function val(id){return $(id).value.trim();}
async function savePost(e){
 e.preventDefault();message("postMessage","Saving…");
 const {data:userData}=await supabase.auth.getUser();
 if(!userData.user||(userData.user.email||"").toLowerCase()!==ADMIN_EMAIL){message("postMessage","Admin session expired. Sign in again.");return;}
 let imageUrl=val("imageUrl")||null;const file=$("imageFile").files[0];
 if(file){
  if(!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type)||file.size>25*1024*1024){message("postMessage","Choose JPG, PNG, WebP or GIF up to 25 MB.");return;}
  const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"-"),path="posts/"+Date.now()+"-"+safeName;
  const {error}=await supabase.storage.from("site-media").upload(path,file,{upsert:false,contentType:file.type});
  if(error){message("postMessage","Media upload failed: "+error.message);return;}
  imageUrl=supabase.storage.from("site-media").getPublicUrl(path).data.publicUrl;
 }
 const payload={title:val("postTitle"),content:val("postContent"),post_type:"announcement",status:val("postStatus"),image_url:imageUrl,video_url:null,youtube_url:null,match_date:null,map:null,mode:null,entry_fee:null,prize:null,result:null,updated_at:new Date().toISOString()};
 const id=val("postId");
 const result=id?await supabase.from("site_posts").update(payload).eq("id",id):await supabase.from("site_posts").insert({...payload,created_by:userData.user.id});
 if(result.error){message("postMessage","Save failed: "+result.error.message);return;}
 message("postMessage","Creative post saved successfully.");resetForm();loadPosts();
}
async function loadPosts(){
 $("postsList").textContent="Loading posts…";
 const {data,error}=await supabase.from("site_posts").select("id,title,content,status,created_at,image_url").eq("post_type","announcement").order("created_at",{ascending:false});
 if(error){$("postsList").textContent="Could not load posts: "+error.message;return;}
 $("postsList").replaceChildren();
 if(!data.length){$("postsList").textContent="No creative posts yet. Create your first post above.";return;}
 data.forEach(post=>{
  const row=document.createElement("div");row.className="admin-post";
  const info=document.createElement("div"),title=document.createElement("strong");title.textContent=post.title;
  const meta=document.createElement("p");meta.textContent=post.status+" • "+new Date(post.created_at).toLocaleString();info.append(title,meta);
  if(post.image_url){const img=document.createElement("img");img.className="admin-preview";img.src=post.image_url;img.alt=post.title;info.append(img);}
  const actions=document.createElement("div");actions.className="admin-actions";
  const edit=document.createElement("button");edit.className="btn outline";edit.type="button";edit.textContent="Edit";edit.addEventListener("click",()=>editPost(post));
  const del=document.createElement("button");del.className="btn outline";del.type="button";del.textContent="Delete";del.addEventListener("click",()=>deletePost(post));
  actions.append(edit,del);row.append(info,actions);$("postsList").append(row);
 });
}
function editPost(p){
 $("postId").value=p.id;$("postStatus").value=p.status;$("postTitle").value=p.title||"";$("postContent").value=p.content||"";
 $("imageUrl").value=p.image_url||"";$("imageFile").value="";$("formHeading").textContent="EDIT CREATIVE POST";$("savePost").textContent="Update creative post";
 $("postForm").scrollIntoView({behavior:"smooth",block:"start"});
}
async function deletePost(p){
 if(!confirm("Delete this creative post permanently?"))return;
 const {error}=await supabase.from("site_posts").delete().eq("id",p.id);
 if(error){message("postMessage","Delete failed: "+error.message);return;}
 message("postMessage","Post deleted.");loadPosts();
}

async function saveLink(e){
 e.preventDefault();message("linkMessage","Saving link…");
 const title=val("linkTitle"),url=val("linkUrl");
 try{const parsed=new URL(url);if(!["http:","https:"].includes(parsed.protocol))throw new Error("Only http/https links are allowed.");}catch(err){message("linkMessage","Enter a valid full URL starting with https://");return;}
 const payload={title,url,category:val("linkCategory"),status:val("linkStatus"),updated_at:new Date().toISOString()};
 const id=val("linkId");
 const result=id?await supabase.from("site_links").update(payload).eq("id",id):await supabase.from("site_links").insert(payload);
 if(result.error){message("linkMessage","Save failed: "+result.error.message);return;}
 message("linkMessage","Link saved successfully.");resetLinkForm();loadLinks();
}
function resetLinkForm(){$("linkForm").reset();$("linkId").value="";$("saveLink").textContent="Save link";}
async function loadLinks(){
 $("linksList").textContent="Loading links…";
 const {data,error}=await supabase.from("site_links").select("id,title,url,category,status,created_at").order("created_at",{ascending:false});
 if(error){$("linksList").textContent="Could not load links: "+error.message+" — run the Link Manager SQL setup first.";return;}
 $("linksList").replaceChildren();
 if(!data.length){$("linksList").textContent="No links added yet.";return;}
 data.forEach(link=>{
  const row=document.createElement("div");row.className="admin-post";
  const info=document.createElement("div"),title=document.createElement("strong");title.textContent=link.title;
  const meta=document.createElement("p");meta.textContent=link.category+" • "+link.status+" • "+link.url;info.append(title,meta);
  const actions=document.createElement("div");actions.className="admin-actions";
  const edit=document.createElement("button");edit.className="btn outline";edit.type="button";edit.textContent="Edit";edit.addEventListener("click",()=>{ $("linkId").value=link.id;$("linkTitle").value=link.title;$("linkUrl").value=link.url;$("linkCategory").value=link.category;$("linkStatus").value=link.status;$("saveLink").textContent="Update link";$("linkManager").scrollIntoView({behavior:"smooth"});});
  const del=document.createElement("button");del.className="btn outline";del.type="button";del.textContent="Delete";del.addEventListener("click",async()=>{if(!confirm("Delete this link?"))return;const {error}=await supabase.from("site_links").delete().eq("id",link.id);if(error){message("linkMessage","Delete failed: "+error.message);return;}loadLinks();});
  actions.append(edit,del);row.append(info,actions);$("linksList").append(row);
 });
}
