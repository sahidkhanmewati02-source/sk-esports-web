import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const ADMIN_EMAIL = "sahidkhanmewati02@gmail.com";
const cfg = window.SK_SUPABASE_CONFIG || {};
const configured = /^https:\/\//.test(cfg.url || "") && !!cfg.anonKey && !String(cfg.anonKey).startsWith("PASTE_");
const $ = id => document.getElementById(id);
function linkBrand(raw){try{const h=new URL(raw).hostname.replace(/^www\./,"").toLowerCase();const rules=[["telegram","telegram.org"],["telegram","t.me"],["youtube","youtube.com"],["youtube","youtu.be"],["whatsapp","whatsapp.com"],["whatsapp","wa.me"],["instagram","instagram.com"],["facebook","facebook.com"],["x","x.com"],["x","twitter.com"],["discord","discord.com"],["discord","discord.gg"],["twitch","twitch.tv"],["kick","kick.com"],["github","github.com"],["linkedin","linkedin.com"],["spotify","spotify.com"],["snapchat","snapchat.com"],["pinterest","pinterest.com"],["reddit","reddit.com"],["website",""]];for(const [brand,domain] of rules){if(domain&& (h===domain||h.endsWith("."+domain)))return brand;}return "website";}catch{return "website";}}
function linkLogo(raw){const brand=linkBrand(raw),colors={telegram:"26A5E4",youtube:"FF0033",whatsapp:"25D366",instagram:"E4405F",facebook:"0866FF",x:"111111",discord:"5865F2",twitch:"9146FF",kick:"53FC18",github:"181717",linkedin:"0A66C2",spotify:"1DB954",snapchat:"FFFC00",pinterest:"BD081C",reddit:"FF4500",website:"8A8F98"};const slug=brand==="x"?"x":brand==="website"?"link":brand;return {brand,src:"https://cdn.simpleicons.org/"+slug+"/"+(colors[brand]||"8A8F98")};}
const loginPanel = $("loginPanel"), dashboard = $("dashboard");
let supabase = null;
if (!configured) {
  $("configNotice").classList.remove("admin-hidden");
  $("loginForm").addEventListener("submit", e => { e.preventDefault(); $("loginMessage").textContent = "Configure Supabase URL and publishable key first."; });
} else {
  supabase = createClient(cfg.url, cfg.anonKey);
  loadAdPageOptions();
  $("loginForm").addEventListener("submit", signIn);
  $("signOut").addEventListener("click", signOut);
  $("textPostForm").addEventListener("submit", saveTextPost);
  $("mediaPostForm").addEventListener("submit", saveMediaPost);
  $("quickTextPost").addEventListener("click", () => {
    $("mediaPostPanel").classList.add("admin-hidden");
    $("textPostPanel").classList.remove("admin-hidden");
    $("textPostForm").reset();
    $("textPostPanel").scrollIntoView({behavior:"smooth",block:"start"});
  });
  $("quickMediaPost").addEventListener("click", () => {
    $("textPostPanel").classList.add("admin-hidden");
    $("mediaPostPanel").classList.remove("admin-hidden");
    $("mediaPostForm").reset();
    $("mediaPostPanel").scrollIntoView({behavior:"smooth",block:"start"});
  });
  $("cancelTextPost").addEventListener("click", () => $("textPostPanel").classList.add("admin-hidden"));
  $("cancelMediaPost").addEventListener("click", () => $("mediaPostPanel").classList.add("admin-hidden"));
  $("refreshPosts").addEventListener("click", loadPosts);
  $("linkForm").addEventListener("submit", saveLink);
  $("resetLink").addEventListener("click", resetLinkForm);
  $("refreshLinks").addEventListener("click", loadLinks);
  $("appUpdateForm").addEventListener("submit", saveAppUpdate);
  $("resetAppUpdate").addEventListener("click", resetAppUpdateForm);
  $("refreshAppUpdates").addEventListener("click", loadAppUpdates);
$("adsForm").addEventListener("submit", saveAd);
  const showAdsView = (view, toggleCurrent = false) => {
    const createPanel = $("adsCreatePanel");
    const listPanel = $("adsListPanel");
    const currentIsOpen = view === "create" ? !createPanel.hidden : !listPanel.hidden;
    const nextView = toggleCurrent && currentIsOpen ? "closed" : view;
    createPanel.hidden = nextView !== "create";
    listPanel.hidden = nextView !== "list";
    createPanel.classList.toggle("admin-hidden", nextView !== "create");
    listPanel.classList.toggle("admin-hidden", nextView !== "list");
    if(nextView === "list") loadAds();
  };
  $("openAdsList").addEventListener("click", () => showAdsView("list", true));
  $("openCreateAd").addEventListener("click", () => {
    const isOpen = !$("adsCreatePanel").hidden;
    if (!isOpen) resetAdForm();
    showAdsView("create", true);
  });
  $("backToAdsList").addEventListener("click", () => showAdsView("list"));
  $("createAdFromList").addEventListener("click", () => { resetAdForm(); showAdsView("create"); });
  $("resetAd").addEventListener("click", resetAdForm);
  $("refreshAds").addEventListener("click", loadAds);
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
 $("signedInAs").textContent="Signed in as "+user.email;loadPosts();loadLinks();loadAppUpdates();
}
function message(id,text){$(id).textContent=text;}
function val(id){return $(id).value.trim();}
async function saveTextPost(e){
 e.preventDefault();message("textPostMessage","Saving text post…");
 const {data:userData}=await supabase.auth.getUser();
 if(!userData.user||(userData.user.email||"").toLowerCase()!==ADMIN_EMAIL){message("textPostMessage","Admin session expired. Sign in again.");return;}
 const content=val("textPostContent");
 if(!content){message("textPostMessage","Write your post text first.");return;}
 const payload={title:"",content,post_type:"text",status:$("textPostPublic").checked?"published":"draft",image_url:null,video_url:null,youtube_url:null,match_date:null,map:null,mode:null,entry_fee:null,prize:null,result:null,updated_at:new Date().toISOString(),created_by:userData.user.id};
 const {error}=await supabase.from("site_posts").insert(payload);
 if(error){message("textPostMessage","Save failed: "+error.message);return;}
 message("textPostMessage","Text post published/saved successfully.");$("textPostForm").reset();loadPosts();
}
function youtubeId(raw){
 try{const u=new URL(raw);if(u.hostname.includes("youtu.be"))return u.pathname.split("/").filter(Boolean)[0]||"";if(u.hostname.includes("youtube.com"))return u.searchParams.get("v")||u.pathname.split("/").filter(Boolean).pop()||"";}catch{}return "";
}
async function uploadPostImage(file,prefix){
 if(!file)return null;
 if(!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type)||file.size>25*1024*1024)throw new Error("Choose JPG, PNG, WebP or GIF up to 25 MB.");
 const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"-"),path="posts/"+prefix+"-"+Date.now()+"-"+safeName;
 const {error}=await supabase.storage.from("site-media").upload(path,file,{upsert:false,contentType:file.type});
 if(error)throw error;
 return supabase.storage.from("site-media").getPublicUrl(path).data.publicUrl;
}
async function saveMediaPost(e){
 e.preventDefault();message("mediaPostMessage","Uploading and saving media post…");
 const {data:userData}=await supabase.auth.getUser();
 if(!userData.user||(userData.user.email||"").toLowerCase()!==ADMIN_EMAIL){message("mediaPostMessage","Admin session expired. Sign in again.");return;}
 const title=val("mediaPostTitle");if(!title){message("mediaPostMessage","Enter a post title.");return;}
 let imageUrl=val("mediaPostUrl")||null;const file=$("mediaPostFile").files[0];
 let youtubeThumbnailUrl=val("mediaPostYoutubeThumbnailUrl")||null;
 try{
  if(file)imageUrl=await uploadPostImage(file,"post");
  const thumbFile=$("mediaPostYoutubeThumbnailFile").files[0];
  if(thumbFile)youtubeThumbnailUrl=await uploadPostImage(thumbFile,"youtube-thumb");
 }catch(err){message("mediaPostMessage","Image upload failed: "+err.message);return;}
 const videoUrl=val("mediaPostVideo")||null;
 const ytId=youtubeId(videoUrl);
 if(!youtubeThumbnailUrl&&ytId)youtubeThumbnailUrl="https://img.youtube.com/vi/"+ytId+"/hqdefault.jpg";
 if(!imageUrl&&!val("mediaPostVideo")){message("mediaPostMessage","Upload a photo/GIF, paste its URL, or add a video link.");return;}
 const payload={title,content:val("mediaPostContent"),post_type:"announcement",status:$("mediaPostPublic").checked?"published":"draft",image_url:imageUrl,video_url:videoUrl,youtube_url:null,youtube_thumbnail_url:youtubeThumbnailUrl,is_pinned:false,pinned_at:null,match_date:null,map:null,mode:null,entry_fee:null,prize:null,result:null,updated_at:new Date().toISOString(),created_by:userData.user.id};
 const {error}=await supabase.from("site_posts").insert(payload);
 if(error){message("mediaPostMessage","Save failed: "+error.message);return;}
 message("mediaPostMessage","Media post published/saved successfully.");$("mediaPostForm").reset();loadPosts();
}
async function loadPosts(){
 $("postsList").textContent="Loading posts…";
 const {data,error}=await supabase.from("site_posts").select("id,title,content,status,created_at,image_url,video_url,is_pinned,youtube_thumbnail_url").eq("post_type","announcement").order("created_at",{ascending:false});
 if(error){$("postsList").textContent="Could not load posts: "+error.message;return;}
 $("postsList").replaceChildren();
 if(!data.length){$("postsList").textContent="No creative posts yet. Create your first post above.";return;}
 data.forEach(post=>{
  const row=document.createElement("div");row.className="admin-post";
  const info=document.createElement("div"),title=document.createElement("strong");title.textContent=post.title;
  const meta=document.createElement("p");meta.textContent=post.status+" • "+new Date(post.created_at).toLocaleString();info.append(title,meta);
  if(post.image_url){const img=document.createElement("img");img.className="admin-preview";img.src=post.image_url;img.alt=post.title;info.append(img);}if(post.video_url){const video=document.createElement("p");video.textContent="Video: "+post.video_url;info.append(video);}
  if(post.youtube_thumbnail_url){const thumb=document.createElement("img");thumb.className="admin-preview";thumb.src=post.youtube_thumbnail_url;thumb.alt="YouTube thumbnail";info.append(thumb);}
  const pin=document.createElement("button");pin.className="btn outline";pin.type="button";pin.textContent=post.is_pinned?"Unpin from Home":"📌 Pin to Home";pin.addEventListener("click",()=>togglePostPin(post));
  const actions=document.createElement("div");actions.className="admin-actions";
  const edit=document.createElement("button");edit.className="btn outline";edit.type="button";edit.textContent="Edit";edit.addEventListener("click",()=>editPost(post));
  const del=document.createElement("button");del.className="btn outline";del.type="button";del.textContent="Delete";del.addEventListener("click",()=>deletePost(post));
  actions.append(pin,edit,del);row.append(info,actions);$("postsList").append(row);
 });
}
function editPost(p){
 $("postId").value=p.id;$("postStatus").value=p.status;$("postTitle").value=p.title||"";$("postContent").value=p.content||"";
 $("imageUrl").value=p.image_url||"";$("videoUrl").value=p.video_url||"";$("imageFile").value="";$("formHeading").textContent="EDIT CREATIVE POST";$("savePost").textContent="Update creative post";
 $("postForm").scrollIntoView({behavior:"smooth",block:"start"});
}
async function togglePostPin(p){
 const pinned=!p.is_pinned;
 const {error}=await supabase.from("site_posts").update({is_pinned:pinned,pinned_at:pinned?new Date().toISOString():null,updated_at:new Date().toISOString()}).eq("id",p.id);
 if(error){message("mediaPostMessage","Pin update failed: "+error.message);return;}
 message("mediaPostMessage",pinned?"Post pinned to Home Page.":"Post unpinned.");loadPosts();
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
function resetLinkForm(){$("linkForm").reset();$("linkId").value="";$("saveLink").textContent="Save link";updateLinkPreview();}
function updateLinkPreview(){const box=$("linkPreview");if(!box)return;const url=val("linkUrl");box.replaceChildren();if(!url)return;const icon=document.createElement("img");icon.className="link-brand-icon";icon.src=linkLogo(url).src;icon.alt="Detected platform logo";icon.onerror=()=>{icon.src="https://cdn.simpleicons.org/link/8A8F98";};const label=document.createElement("span");label.textContent="Detected: "+linkLogo(url).brand;box.append(icon,label);}
$("linkUrl").addEventListener("input",updateLinkPreview);
async function loadLinks(){
 $("linksList").textContent="Loading links…";
 const {data,error}=await supabase.from("site_links").select("id,title,url,category,status,created_at,is_pinned").order("created_at",{ascending:false});
 if(error){$("linksList").textContent="Could not load links: "+error.message+" — run the Link Manager SQL setup first.";return;}
 $("linksList").replaceChildren();
 if(!data.length){$("linksList").textContent="No links added yet.";return;}
 data.forEach(link=>{
  const row=document.createElement("div");row.className="admin-post";
  const info=document.createElement("div"),title=document.createElement("strong");title.textContent=link.title;const logo=document.createElement("img");logo.className="link-brand-icon";logo.src=linkLogo(link.url).src;logo.alt=linkLogo(link.url).brand+" logo";logo.onerror=()=>{logo.src="https://cdn.simpleicons.org/link/8A8F98";};info.append(logo);
  const meta=document.createElement("p");meta.textContent=link.category+" • "+link.status+" • "+link.url;info.append(title,meta);
  const actions=document.createElement("div");actions.className="admin-actions";
  const pin=document.createElement("button");pin.className="btn outline";pin.type="button";pin.textContent=link.is_pinned?"Unpin from Home":"📌 Pin to Home";pin.addEventListener("click",async()=>{const pinned=!link.is_pinned;const {error}=await supabase.from("site_links").update({is_pinned:pinned,pinned_at:pinned?new Date().toISOString():null,updated_at:new Date().toISOString()}).eq("id",link.id);if(error){message("linkMessage","Pin update failed: "+error.message);return;}message("linkMessage",pinned?"Link pinned to Home Page.":"Link unpinned.");loadLinks();});
  const edit=document.createElement("button");edit.className="btn outline";edit.type="button";edit.textContent="Edit";edit.addEventListener("click",()=>{ $("linkId").value=link.id;$("linkTitle").value=link.title;$("linkUrl").value=link.url;$("linkCategory").value=link.category;$("linkStatus").value=link.status;$("saveLink").textContent="Update link";updateLinkPreview();$("linkManager").scrollIntoView({behavior:"smooth"});});
  const del=document.createElement("button");del.className="btn outline";del.type="button";del.textContent="Delete";del.addEventListener("click",async()=>{if(!confirm("Delete this link?"))return;const {error}=await supabase.from("site_links").delete().eq("id",link.id);if(error){message("linkMessage","Delete failed: "+error.message);return;}loadLinks();});
  actions.append(pin,edit,del);row.append(info,actions);$("linksList").append(row);
 });
}


async function saveAppUpdate(e){
 e.preventDefault();message("appUpdateMessage","Saving app update…");
 const {data:userData}=await supabase.auth.getUser();
 if(!userData.user||(userData.user.email||"").toLowerCase()!==ADMIN_EMAIL){message("appUpdateMessage","Admin session expired. Sign in again.");return;}
 const version=val("appVersion"),apkUrl=val("appApkUrl");
 try{const u=new URL(apkUrl);if(u.protocol!=="https:"||u.hostname!=="github.com"||!u.pathname.includes("/releases/download/"))throw new Error();}catch{message("appUpdateMessage","Paste a valid direct GitHub Releases APK URL.");return;}
 const payload={version,apk_url:apkUrl,file_size:val("appFileSize")||null,release_notes:val("appReleaseNotes")||"",status:val("appUpdateStatus"),published_at:val("appUpdateStatus")==="published"?new Date().toISOString():null,created_by:userData.user.id,updated_at:new Date().toISOString()};
 const {error}=await supabase.from("app_updates").insert(payload);
 if(error){message("appUpdateMessage","Save failed: "+error.message+" — check the App Updates SQL setup.");return;}
 message("appUpdateMessage","App update saved successfully.");$("appUpdateForm").reset();loadAppUpdates();
}
function resetAppUpdateForm(){$("appUpdateForm").reset();}
async function loadAppUpdates(){
 const host=$("appUpdatesList");if(!host)return;host.textContent="Loading app releases…";
 const {data,error}=await supabase.from("app_updates").select("id,version,apk_url,file_size,release_notes,status,created_at").order("created_at",{ascending:false});
 if(error){host.textContent="Could not load releases: "+error.message+" — run the App Updates SQL setup.";return;}
 host.replaceChildren();
 if(!data.length){host.textContent="No app releases yet.";return;}
 data.forEach(item=>{
  const row=document.createElement("div");row.className="admin-post";
  const info=document.createElement("div"),title=document.createElement("strong");title.textContent="Version "+item.version;
  const meta=document.createElement("p");meta.textContent=item.status+" • "+(item.file_size||"Size not set")+" • "+new Date(item.created_at).toLocaleString();info.append(title,meta);
  if(item.release_notes){const notes=document.createElement("p");notes.textContent=item.release_notes;info.append(notes);}
  const actions=document.createElement("div");actions.className="admin-actions";
  const del=document.createElement("button");del.className="btn outline";del.type="button";del.textContent="Delete";del.addEventListener("click",async()=>{if(!confirm("Delete this app release record? The APK in GitHub Releases will not be deleted."))return;const {error}=await supabase.from("app_updates").delete().eq("id",item.id);if(error){message("appUpdateMessage","Delete failed: "+error.message);return;}loadAppUpdates();});
  actions.append(del);row.append(info,actions);host.append(row);
 });
}


async function saveAd(e){
 e.preventDefault();const savedScrollY=window.scrollY;message("adsMessage","Saving ad…");
 const {data:userData}=await supabase.auth.getUser();
 if(!userData.user||(userData.user.email||"").toLowerCase()!==ADMIN_EMAIL){message("adsMessage","Admin session expired. Sign in again.");return;}
 const placement=val("adPlacement"),selector=val("adSelector");
 const targetPages=[...$("adTargetPages").querySelectorAll('input[name="adTargetPage"]:checked')].map(o=>o.value);
 if(!targetPages.length){message("adsMessage","Select All website pages or at least one page.");return;}
 if(targetPages.includes("all")&&targetPages.length>1){message("adsMessage","All website pages cannot be combined with individual pages.");return;}
 if(placement==="selector"&&!selector){message("adsMessage","Enter a CSS selector for custom placement.");return;}
 const payload={ad_name:val("adName"),ad_network:val("adNetwork")||"Custom",ad_type:val("adFormat"),placement,selector:selector||null,sort_order:Math.max(0,Math.min(999,Number(val("adPriority"))||10)),ad_code:val("adCode"),target_pages:targetPages,enabled:$("adEnabled").checked,updated_at:new Date().toISOString()};
 const id=val("adRecordId");
 const result=id?await supabase.from("site_ads").update(payload).eq("id",id):await supabase.from("site_ads").insert(payload);
 if(result.error){message("adsMessage","Save failed: "+result.error.message+" — run the Website Ads SQL setup.");return;}
 message("adsMessage","Ad saved. Website placements will load enabled ads automatically.");resetAdForm();$("adsCreatePanel").hidden=true;$("adsListPanel").hidden=false;$("adsCreatePanel").classList.add("admin-hidden");$("adsListPanel").classList.remove("admin-hidden");await loadAds();requestAnimationFrame(()=>window.scrollTo(0,savedScrollY));
}
function adPageLabel(file){
 const labels={"index.html":"Home Page","download.html":"Download App","updates.html":"Updates","about.html":"About","guide.html":"Guide","posts.html":"Public Posts","wishes.html":"Wishes Blog","photo-studio.html":"Photo Studio","new-year-2027.html":"Wishes Blog","links.html":"Links","privacy.html":"Privacy Policy","wish.html":"Wish Redirect Page"};
 if(labels[file])return labels[file];
 return file.replace(/\.html?$/i,"").replace(/[-_]+/g," ").replace(/\b\w/g,c=>c.toUpperCase());
}
function addAdPageCheckbox(host,file,label){
 if(host.querySelector('input[name="adTargetPage"][value="'+CSS.escape(file)+'"]'))return;
 const wrap=document.createElement("label");wrap.className="ad-page-check";
 const input=document.createElement("input");input.type="checkbox";input.name="adTargetPage";input.value=file;
 const span=document.createElement("span");span.textContent=label||adPageLabel(file);
 wrap.append(input,span);host.append(wrap);
}
async function loadAdPageOptions(){
 const host=$("adTargetPages");if(!host)return;
 host.replaceChildren();
 addAdPageCheckbox(host,"all","All website pages");
 try{
  const response=await fetch(new URL("sitemap.xml",location.href).href,{cache:"no-store"});
  if(!response.ok)throw new Error("Sitemap unavailable");
  const xml=new DOMParser().parseFromString(await response.text(),"application/xml");
  const base=new URL(".",location.href);
  const files=[...xml.querySelectorAll("loc")].map(node=>{try{const u=new URL(node.textContent.trim());if(u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return null;const name=u.pathname.split("/").filter(Boolean).pop()||"index.html";return name==="index.html"?"index.html":name;}catch{return null;}}).filter(file=>file&&/\.html?$/i.test(file)&&!["admin.html","404.html","wish.html","wishes.html","card-studio.html"].includes(file));
  if(!files.includes("index.html"))files.unshift("index.html");
  [...new Set(files)].sort((a,b)=>a==="index.html"?-1:b==="index.html"?1:adPageLabel(a).localeCompare(adPageLabel(b))).forEach(file=>addAdPageCheckbox(host,file));
 }catch(error){
  ["index.html","download.html","posts.html","new-year-2027.html","about.html","updates.html","guide.html","photo-studio.html","links.html","privacy.html"].forEach(file=>addAdPageCheckbox(host,file));
 }
 host.addEventListener("change",handleAdPageSelection);
}
function handleAdPageSelection(event){
 if(event.target.name!=="adTargetPage")return;
 const host=$("adTargetPages"),all=host.querySelector('input[value="all"]'),checks=[...host.querySelectorAll('input[name="adTargetPage"]')];
 if(event.target.value==="all"&&all.checked)checks.forEach(input=>{if(input!==all)input.checked=false;});
 else if(event.target.value!=="all"&&event.target.checked)all.checked=false;
 if(!checks.some(input=>input.checked))all.checked=true;
}
function setAdTargetPages(pages){
 const host=$("adTargetPages");
 const selected=(Array.isArray(pages)&&pages.length?pages:["all"]).map(file=>file==="card-studio.html"?"new-year-2027.html":file);
 selected.filter(file=>file!=="all"&&!["wish.html","wishes.html","card-studio.html"].includes(file)&&!host.querySelector('input[name="adTargetPage"][value="'+CSS.escape(file)+'"]')).forEach(file=>addAdPageCheckbox(host,file));
 host.querySelectorAll('input[name="adTargetPage"]').forEach(input=>input.checked=selected.includes(input.value));
}
function resetAdForm(){$("adsForm").reset();$("adRecordId").value="";$("adPriority").value="10";$("adEnabled").checked=true;setAdTargetPages(["all"]);$("saveAd").textContent="Save Ad";}
async function loadAds(){
 const host=$("adsList");if(!host)return;host.textContent="Loading ads…";
 const {data,error}=await supabase.from("site_ads").select("id,ad_name,ad_network,ad_type,placement,selector,target_pages,sort_order,enabled,created_at").order("sort_order",{ascending:true}).order("created_at",{ascending:false});
 if(error){host.textContent="Could not load ads: "+error.message+" — run the Website Ads SQL setup.";return;}
 host.replaceChildren();if(!data.length){host.textContent="No ads added yet. Add your first ad above.";return;}
 data.forEach(ad=>{
  const row=document.createElement("div");row.className="admin-post";
  const info=document.createElement("div"),title=document.createElement("strong");title.textContent=ad.ad_name;const meta=document.createElement("p");meta.textContent=[ad.ad_network,ad.ad_type.replaceAll("_"," "),ad.placement,(ad.target_pages||["all"]).includes("all")?"All pages":(ad.target_pages||[]).join(", "),ad.enabled?"Enabled":"Disabled","Priority "+ad.sort_order].join(" • ");info.append(title,meta);
  const actions=document.createElement("div");actions.className="admin-actions";
  const edit=document.createElement("button");edit.className="btn outline";edit.type="button";edit.textContent="Edit";edit.addEventListener("click",async()=>{
   const {data:full,error}=await supabase.from("site_ads").select("id,ad_name,ad_network,ad_type,placement,selector,target_pages,sort_order,ad_code,enabled").eq("id",ad.id).single();
   if(error){message("adsMessage","Could not load ad code: "+error.message);return;}
   $("adRecordId").value=full.id;$("adName").value=full.ad_name;$("adNetwork").value=full.ad_network;$("adFormat").value=full.ad_type;$("adPlacement").value=full.placement;$("adSelector").value=full.selector||"";setAdTargetPages(full.target_pages||["all"]);$("adPriority").value=full.sort_order;$("adCode").value=full.ad_code;$("adEnabled").checked=full.enabled;$("saveAd").textContent="Update Ad";$("adsCreatePanel").hidden=false;$("adsListPanel").hidden=true;$("adsCreatePanel").classList.remove("admin-hidden");$("adsListPanel").classList.add("admin-hidden");
  });
  const toggle=document.createElement("button");toggle.className="btn outline";toggle.type="button";toggle.textContent=ad.enabled?"Disable":"Enable";toggle.addEventListener("click",async()=>{const {error}=await supabase.from("site_ads").update({enabled:!ad.enabled,updated_at:new Date().toISOString()}).eq("id",ad.id);if(error){message("adsMessage","Status update failed: "+error.message);return;}loadAds();});
  const del=document.createElement("button");del.className="btn outline";del.type="button";del.textContent="Delete";del.addEventListener("click",async()=>{if(!confirm("Delete this ad unit?"))return;const {error}=await supabase.from("site_ads").delete().eq("id",ad.id);if(error){message("adsMessage","Delete failed: "+error.message);return;}loadAds();});
  actions.append(edit,toggle,del);row.append(info,actions);host.append(row);
 });
}
