import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const cfg=window.SK_SUPABASE_CONFIG||{},host=document.getElementById("appsGrid");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
if(!host){}else if(!cfg.url||!cfg.anonKey){host.innerHTML='<p class="app-empty">Application catalog is temporarily unavailable.</p>';}
else{load();}
async function load(){
 const db=createClient(cfg.url,cfg.anonKey);
 const [{data:apps,error:aErr},{data:releases,error:rErr}]=await Promise.all([
  db.from("studio_apps").select("id,name,category,description,logo_url,github_repo,guide_url").eq("status","published").order("created_at",{ascending:false}),
  db.from("studio_app_releases").select("id,app_id,version,apk_url,file_size,release_notes,published_at").eq("status","published").order("published_at",{ascending:false})
 ]);
 if(aErr||rErr){host.innerHTML='<p class="app-empty">Could not load applications. Please try again later.</p>';return;}
 if(!apps?.length){host.innerHTML='<p class="app-empty">No applications are published yet.</p>';return;}
 host.replaceChildren();
 apps.forEach(app=>{
  const release=releases.find(r=>r.app_id===app.id);
  const card=document.createElement("article");card.className="app-card";
  const logo=document.createElement("img");logo.className="catalog-app-logo";logo.src=app.logo_url;logo.alt=app.name+" app logo";logo.loading="lazy";logo.onerror=()=>{logo.style.display="none";};
  const tag=document.createElement("div");tag.className="app-tag";tag.textContent=app.category||"ANDROID APPLICATION";
  const title=document.createElement("h2");title.textContent=app.name;
  const desc=document.createElement("p");desc.textContent=app.description||"Official application by SK PLAY STUDIO.";
  card.append(logo,tag,title,desc);
  if(release){const meta=document.createElement("div");meta.className="app-meta";meta.textContent="Latest version: "+release.version+(release.file_size?" · "+release.file_size:"");card.append(meta);}
  else{const meta=document.createElement("div");meta.className="app-meta";meta.textContent="Release coming soon";card.append(meta);}
  if(app.github_repo){const count=document.createElement("div");count.className="app-download-count";count.textContent="APK downloads: Loading…";card.append(count);loadCount(app.github_repo,count);}
  const actions=document.createElement("div");actions.className="actions";
  if(release){const dl=document.createElement("a");dl.className="btn primary";dl.href=release.apk_url;dl.target="_blank";dl.rel="noopener noreferrer";dl.textContent="⬇ Download APK";actions.append(dl);}
  if(app.guide_url){const guide=document.createElement("a");guide.className="btn outline";guide.href=app.guide_url;guide.textContent="App Guide";actions.append(guide);}
  card.append(actions);host.append(card);
 });
}
async function loadCount(repo,node){
 try{const key="skps-count:"+repo,old=JSON.parse(localStorage.getItem(key)||"null");if(old&&Date.now()-old.at<300000){node.textContent="APK downloads: "+old.count.toLocaleString("en-IN");return;}
 const res=await fetch("https://api.github.com/repos/"+repo+"/releases?per_page=100",{headers:{Accept:"application/vnd.github+json"},cache:"no-store"});if(!res.ok)throw 0;
 const data=await res.json();const count=data.filter(r=>!r.draft&&!r.prerelease).reduce((n,r)=>n+(r.assets||[]).filter(x=>x.name?.toLowerCase().endsWith(".apk")).reduce((s,x)=>s+(Number(x.download_count)||0),0),0);
 node.textContent="APK downloads: "+count.toLocaleString("en-IN");localStorage.setItem(key,JSON.stringify({count,at:Date.now()}));
 }catch{node.textContent="APK download count unavailable";}
}
