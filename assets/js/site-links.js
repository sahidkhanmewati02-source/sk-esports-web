import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const cfg=window.SK_SUPABASE_CONFIG||{};
if(!cfg.url||!cfg.anonKey)return;
const client=createClient(cfg.url,cfg.anonKey);
const root=document.getElementById("dynamicLinks");
if(root){
 const {data,error}=await client.from("site_links").select("title,url,category").eq("status","published").order("created_at",{ascending:false});
 root.replaceChildren();
 if(error||!data?.length){root.innerHTML='<p class="muted">Follow our official channels for updates.</p>';}
 else data.forEach(link=>{const card=document.createElement("article");card.className="card";const label=document.createElement("div");label.className="eyebrow";label.textContent=link.category;const heading=document.createElement("h3");heading.textContent=link.title;const anchor=document.createElement("a");anchor.className="btn outline";anchor.href=link.url;anchor.target="_blank";anchor.rel="noopener noreferrer";anchor.textContent="Open link ↗";card.append(label,heading,anchor);root.append(card);});
}