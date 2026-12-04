import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const cfg=window.SK_SUPABASE_CONFIG||{},ADMIN="sahidkhanmewati02@gmail.com";
const $=id=>document.getElementById(id);
if(!cfg.url||!cfg.anonKey){$("psAdminStatus").textContent="Supabase config is missing."; }
else{
 const db=createClient(cfg.url,cfg.anonKey);
 const login=$("psAdminLogin"),tools=$("psAdminTools"),status=$("psAdminStatus"),list=$("psAdminTemplateList");
 const isAdmin=u=>(u?.email||"").toLowerCase()===ADMIN;
 function setAdmin(u){const yes=isAdmin(u);login.hidden=yes;tools.hidden=!yes;if(yes)loadAdminList();}
 async function loadPublic(){
  const {data,error}=await db.from("photo_studio_templates").select("id,name,image_url").order("created_at",{ascending:false});
  if(error){console.warn("Photo templates:",error.message);return;}
  for(const row of data||[])window.SKPhotoStudio?.addTemplate({id:"admin-"+row.id,name:row.name,desc:"Admin uploaded template",artUrl:row.image_url,adminId:row.id});
 }
 async function loadAdminList(){
  list.replaceChildren();const {data,error}=await db.from("photo_studio_templates").select("id,name,image_url,storage_path").order("created_at",{ascending:false});
  if(error){status.textContent="Templates load nahi hue: "+error.message;return;}
  if(!data?.length){list.textContent="Abhi koi admin-uploaded template nahi hai.";return;}
  data.forEach(t=>{
   const row=document.createElement("div");row.className="ps-actions";row.style.cssText="align-items:center;justify-content:space-between;border-top:1px solid #e5eaf1;padding:10px 0";
   const img=document.createElement("img");img.src=t.image_url;img.alt=t.name;img.style.cssText="width:92px;height:64px;object-fit:cover;border-radius:8px";
   const name=document.createElement("strong");name.textContent=t.name;
   const del=document.createElement("button");del.type="button";del.className="ps-btn light";del.textContent="Delete";
   del.addEventListener("click",()=>removeTemplate(t));row.append(img,name,del);list.append(row);
  });
 }
 async function removeTemplate(t){
  if(!confirm('"'+t.name+'" template ko players ke Photo Studio se delete karna hai?'))return;
  status.textContent="Deleting…";
  const {error:dbError}=await db.from("photo_studio_templates").delete().eq("id",t.id);
  if(dbError){status.textContent="Delete failed: "+dbError.message;return;}
  const {error:storageError}=await db.storage.from("site-media").remove([t.storage_path]);
  if(storageError)console.warn("Storage cleanup:",storageError.message);
  window.SKPhotoStudio?.removeTemplate("admin-"+t.id);
  status.textContent="Template deleted.";loadAdminList();
 }
 $("psAdminSignIn").addEventListener("click",async()=>{
  status.textContent="Signing in…";const email=$("psAdminEmail").value.trim().toLowerCase();
  if(email!==ADMIN){status.textContent="Only authorised Super Admin can sign in.";return;}
  const {data,error}=await db.auth.signInWithPassword({email,password:$("psAdminPassword").value});
  if(error){status.textContent=error.message;return;}
  $("psAdminPassword").value="";setAdmin(data.user);status.textContent="Super Admin signed in.";
 });
 $("psAdminSignOut").addEventListener("click",async()=>{await db.auth.signOut();setAdmin(null);status.textContent="Signed out.";});
 $("psUploadTemplate").addEventListener("click",async()=>{
  const name=$("psTemplateName").value.trim(),file=$("psTemplateFile").files[0];
  if(!name||!file){status.textContent="Template name aur artwork dono select karo.";return;}
  if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>15*1024*1024){status.textContent="JPG, PNG ya WebP file 15 MB tak upload karo.";return;}
  const {data:userData}=await db.auth.getUser();if(!isAdmin(userData.user)){status.textContent="Admin session expired. Sign in again.";setAdmin(null);return;}
  status.textContent="Uploading template…";
  const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
  const path="photo-templates/"+crypto.randomUUID()+"."+ext;
  const {error:upError}=await db.storage.from("site-media").upload(path,file,{upsert:false,contentType:file.type});
  if(upError){status.textContent="Upload failed: "+upError.message;return;}
  const imageUrl=db.storage.from("site-media").getPublicUrl(path).data.publicUrl;
  const {data,error}=await db.from("photo_studio_templates").insert({name,storage_path:path,image_url:imageUrl,created_by:userData.user.id}).select("id,name,image_url").single();
  if(error){await db.storage.from("site-media").remove([path]);status.textContent="Template save failed: "+error.message;return;}
  window.SKPhotoStudio?.addTemplate({id:"admin-"+data.id,name:data.name,desc:"Admin uploaded template",artUrl:data.image_url,adminId:data.id});
  $("psTemplateName").value="";$("psTemplateFile").value="";status.textContent="Template upload successful! Players ko ab Photo Studio mein dikh raha hai.";loadAdminList();
 });
 const {data:{session}}=await db.auth.getSession();if(isAdmin(session?.user))setAdmin(session.user);
 db.auth.onAuthStateChange((_event,session)=>setAdmin(session?.user||null));
 await loadPublic();
}
