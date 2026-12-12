import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const ADMIN="sahidkhanmewati02@gmail.com",cfg=window.SK_SUPABASE_CONFIG||{};
if(!cfg.url||!cfg.anonKey){}else{
 const db=createClient(cfg.url,cfg.anonKey),$=id=>document.getElementById(id);
 const login=async()=>{const {data}=await db.auth.getSession();return data.session?.user?.email?.toLowerCase()===ADMIN;};
 const init=async()=>{if(!(await login()))return;loadApps();loadReleases();};
 db.auth.onAuthStateChange((_e,s)=>{if(s?.user?.email?.toLowerCase()===ADMIN){loadApps();loadReleases();}});
 document.addEventListener("DOMContentLoaded",init);
 $("studioAppForm")?.addEventListener("submit",saveApp);
 $("studioReleaseForm")?.addEventListener("submit",saveRelease);
 $("studioAppReset")?.addEventListener("click",resetApp);
 $("studioReleaseReset")?.addEventListener("click",()=> $("studioReleaseForm").reset());
 $("studioAppsRefresh")?.addEventListener("click",()=>{loadApps();loadReleases();});
 async function adminUser(){const {data}=await db.auth.getUser();if(!data.user||data.user.email?.toLowerCase()!==ADMIN)throw new Error("Admin session expired. Sign in again.");return data.user;}
 function msg(id,t){$(id).textContent=t;}
 async function logoUrl(){
  const file=$("studioAppLogoFile").files[0],url=$("studioAppLogoUrl").value.trim();
  if(!file)return url;
  if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>5*1024*1024)throw new Error("Logo must be PNG, JPG or WebP up to 5 MB.");
  const path="app-logos/"+Date.now()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"-");
  const {error}=await db.storage.from("site-media").upload(path,file,{upsert:false,contentType:file.type});if(error)throw error;
  return db.storage.from("site-media").getPublicUrl(path).data.publicUrl;
 }
 async function saveApp(e){
  e.preventDefault();msg("studioAppMessage","Saving app…");
  try{const user=await adminUser(),name=$("studioAppName").value.trim(),id=$("studioAppId").value.trim()||name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
   const logo=await logoUrl();if(!logo)throw new Error("Add a logo URL or upload a logo image.");
   const repo=$("studioAppRepo").value.trim();if(repo&&!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo))throw new Error("GitHub repository format should be owner/repository.");
   const payload={id,name,category:$("studioAppCategory").value.trim()||"ANDROID APPLICATION",description:$("studioAppDescription").value.trim(),logo_url:logo,github_repo:repo||null,guide_url:$("studioAppGuide").value.trim()||null,status:$("studioAppStatus").value,updated_at:new Date().toISOString()};
   const {error}=await db.from("studio_apps").upsert(payload,{onConflict:"id"});if(error)throw error;
   msg("studioAppMessage","App saved successfully.");resetApp();loadApps();loadReleases();
  }catch(err){msg("studioAppMessage","Save failed: "+err.message);}
 }
 function resetApp(){$("studioAppForm").reset();$("studioAppId").value="";$("studioAppSave").textContent="Add Application";}
 async function loadApps(){
  const host=$("studioAppsList");if(!host)return;host.textContent="Loading applications…";
  const {data,error}=await db.from("studio_apps").select("*").order("created_at",{ascending:false});if(error){host.textContent="Could not load apps: "+error.message;return;}
  host.replaceChildren();if(!data?.length){host.textContent="No apps saved yet.";return;}
  const select=$("studioReleaseApp");select.replaceChildren();data.forEach(a=>{const o=document.createElement("option");o.value=a.id;o.textContent=a.name;select.append(o);});
  data.forEach(a=>{const row=document.createElement("div");row.className="admin-post";const info=document.createElement("div"),img=document.createElement("img");img.src=a.logo_url;img.alt="";img.className="admin-preview";img.style.width="64px";img.style.height="64px";img.style.objectFit="contain";const title=document.createElement("strong");title.textContent=a.name;const meta=document.createElement("p");meta.textContent=a.status+" · "+(a.github_repo||"No GitHub repo");info.append(img,title,meta);const actions=document.createElement("div");actions.className="admin-actions";const edit=document.createElement("button");edit.className="btn outline";edit.type="button";edit.textContent="Edit";edit.onclick=()=>{ $("studioAppId").value=a.id;$("studioAppName").value=a.name;$("studioAppCategory").value=a.category||"";$("studioAppDescription").value=a.description||"";$("studioAppLogoUrl").value=a.logo_url;$("studioAppRepo").value=a.github_repo||"";$("studioAppGuide").value=a.guide_url||"";$("studioAppStatus").value=a.status;$("studioAppSave").textContent="Update Application";$("studioAppForm").scrollIntoView({behavior:"smooth",block:"start"});};const del=document.createElement("button");del.className="btn outline";del.type="button";del.textContent="Delete";del.onclick=async()=>{if(!confirm("Delete "+a.name+" and its catalog releases? Existing legacy app pages and app_updates records remain untouched."))return;const {error}=await db.from("studio_apps").delete().eq("id",a.id);if(error){msg("studioAppMessage","Delete failed: "+error.message);return;}loadApps();loadReleases();};actions.append(edit,del);row.append(info,actions);host.append(row);});
 }
 async function saveRelease(e){
  e.preventDefault();msg("studioReleaseMessage","Saving release…");
  try{const user=await adminUser(),appId=$("studioReleaseApp").value,version=$("studioReleaseVersion").value.trim(),url=$("studioReleaseUrl").value.trim();const u=new URL(url);if(u.protocol!=="https:"||u.hostname!=="github.com"||!u.pathname.includes("/releases/download/"))throw new Error("Use a direct GitHub Releases APK URL.");
   const payload={app_id:appId,version,apk_url:url,file_size:$("studioReleaseSize").value.trim()||null,release_notes:$("studioReleaseNotes").value.trim(),status:$("studioReleaseStatus").value,published_at:$("studioReleaseStatus").value==="published"?new Date().toISOString():null,created_by:user.id,updated_at:new Date().toISOString()};
   const {error}=await db.from("studio_app_releases").insert(payload);if(error)throw error;
   msg("studioReleaseMessage","Release saved successfully.");$("studioReleaseForm").reset();loadReleases();
  }catch(err){msg("studioReleaseMessage","Save failed: "+err.message);}
 }
 async function loadReleases(){
  const host=$("studioReleasesList");if(!host)return;host.textContent="Loading releases…";
  const {data,error}=await db.from("studio_app_releases").select("id,app_id,version,file_size,status,created_at,studio_apps(name)").order("created_at",{ascending:false});if(error){host.textContent="Could not load releases: "+error.message;return;}
  host.replaceChildren();if(!data?.length){host.textContent="No releases yet.";return;}
  data.forEach(r=>{const row=document.createElement("div");row.className="admin-post";const info=document.createElement("div"),title=document.createElement("strong");title.textContent=(r.studio_apps?.name||r.app_id)+" · v"+r.version;const meta=document.createElement("p");meta.textContent=r.status+" · "+(r.file_size||"Size not set");info.append(title,meta);const del=document.createElement("button");del.className="btn outline";del.type="button";del.textContent="Delete release";del.onclick=async()=>{if(!confirm("Delete this release record? The APK file on GitHub will remain untouched."))return;const {error}=await db.from("studio_app_releases").delete().eq("id",r.id);if(error){msg("studioReleaseMessage","Delete failed: "+error.message);return;}loadReleases();};row.append(info,del);host.append(row);});
 }
}
