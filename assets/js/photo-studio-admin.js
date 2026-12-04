import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const cfg=window.SK_SUPABASE_CONFIG||{},ADMIN="sahidkhanmewati02@gmail.com";
const $=id=>document.getElementById(id);
if(!cfg.url||!cfg.anonKey){$("psAdminStatus").textContent="Supabase config is missing. Page refresh karo; config load nahi hua."; }
else{
 const db=createClient(cfg.url,cfg.anonKey);
 const login=$("psAdminLogin"),tools=$("psAdminTools"),status=$("psAdminStatus"),list=$("psAdminTemplateList");
 const isAdmin=u=>(u?.email||"").toLowerCase()===ADMIN;
 const builtins=()=>window.SKPhotoStudio?.listBuiltInTemplates()||[];
 function setAdmin(u){const yes=isAdmin(u);login.hidden=yes;tools.hidden=!yes;window.SKPhotoStudio?.setAdminMode(yes);if(yes)loadAdminList();}
 function makeRow(name,kind,actionText,action,preview){
  const row=document.createElement("div");row.className="ps-actions";row.style.cssText="align-items:center;justify-content:space-between;border-top:1px solid #e5eaf1;padding:10px 0";
  if(preview){const img=document.createElement("img");img.src=preview;img.alt=name;img.style.cssText="width:92px;height:64px;object-fit:cover;border-radius:8px";row.append(img);}
  const label=document.createElement("strong");label.textContent=name+" · "+kind;
  const btn=document.createElement("button");btn.type="button";btn.className="ps-btn light";btn.textContent=actionText;btn.addEventListener("click",action);row.append(label,btn);list.append(row);
 }
 async function getHidden(){
  const {data,error}=await db.from("photo_studio_hidden_templates").select("template_id");
  if(error)throw error;
  return new Set((data||[]).map(x=>x.template_id));
 }
 async function loadPublic(){
  const {data,error}=await db.from("photo_studio_hidden_templates").select("template_id");
  if(error){console.warn("Hidden templates:",error.message);return;}
  for(const row of data||[])window.SKPhotoStudio?.removeTemplate(row.template_id);
  const {data:uploaded,error:uploadError}=await db.from("photo_studio_templates").select("id,name,image_url,storage_path").order("created_at",{ascending:false});
  if(uploadError){console.warn("Photo templates:",uploadError.message);return;}
  for(const row of uploaded||[])window.SKPhotoStudio?.addTemplate({id:"admin-"+row.id,name:row.name,desc:"Admin uploaded template",artUrl:row.image_url,adminId:row.id,storagePath:row.storage_path});
 }
 async function loadAdminList(){
  list.replaceChildren();
  let hidden;
  try{hidden=await getHidden();}catch(e){status.textContent="Built-in templates list load nahi hui. SQL update run karo: "+e.message;return;}
  const defaults=builtins();
  const heading=document.createElement("h3");heading.textContent="Built-in templates";heading.style.cssText="margin:18px 0 4px;font-size:15px";list.append(heading);
  defaults.forEach(t=>{
   const isHidden=hidden.has(t.id);
   makeRow(t.name,"Built-in",isHidden?"RESTORE":"DELETE",async()=>{
    status.textContent=isHidden?"Restoring template…":"Hiding template…";
    const result=isHidden
      ?await db.from("photo_studio_hidden_templates").delete().eq("template_id",t.id)
      :await db.from("photo_studio_hidden_templates").insert({template_id:t.id,created_by:(await db.auth.getUser()).data.user.id});
    if(result.error){status.textContent="Action failed: "+result.error.message;return;}
    if(isHidden)window.SKPhotoStudio?.addTemplate(t);else window.SKPhotoStudio?.removeTemplate(t.id);
    status.textContent=isHidden?"Template players ko wapas dikh raha hai.":"Template players se remove kar diya. Original artwork safe hai.";
    loadAdminList();
   });
  });
  const heading2=document.createElement("h3");heading2.textContent="Admin uploaded templates";heading2.style.cssText="margin:22px 0 4px;font-size:15px";list.append(heading2);
  const {data,error}=await db.from("photo_studio_templates").select("id,name,image_url,storage_path").order("created_at",{ascending:false});
  if(error){status.textContent="Templates load nahi hue: "+error.message;return;}
  if(!data?.length){const empty=document.createElement("p");empty.textContent="Abhi koi admin-uploaded template nahi hai.";list.append(empty);return;}
  data.forEach(t=>makeRow(t.name,"Uploaded","DELETE",()=>removeTemplate(t),t.image_url));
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
 window.addEventListener("ps-delete-template",async e=>{const t=e.detail||{};if(!isAdmin((await db.auth.getUser()).data.user)){status.textContent="Only Super Admin can delete photos.";return;}if(String(t.id).startsWith("admin-")){await removeTemplate({id:t.adminId||String(t.id).slice(6),name:t.name,storage_path:t.storagePath});return;}if(!confirm('"'+t.name+'" design ko player gallery se hide karna hai?'))return;status.textContent="Hiding template…";const {data:userData}=await db.auth.getUser();const {error}=await db.from("photo_studio_hidden_templates").insert({template_id:t.id,created_by:userData.user.id});if(error){status.textContent="Delete failed: "+error.message;return;}window.SKPhotoStudio?.removeTemplate(t.id);status.textContent="Design player gallery se hide kar diya.";loadAdminList();});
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
  window.SKPhotoStudio?.addTemplate({id:"admin-"+data.id,name:data.name,desc:"Admin uploaded template",artUrl:data.image_url,adminId:data.id,storagePath:path});
  $("psTemplateName").value="";$("psTemplateFile").value="";status.textContent="Template upload successful! Players ko ab Photo Studio mein dikh raha hai.";loadAdminList();
 });
 const {data:{session}}=await db.auth.getSession();
 db.auth.onAuthStateChange((_event,session)=>setAdmin(session?.user||null));
 await loadPublic();
 if(isAdmin(session?.user))setAdmin(session.user);
}
