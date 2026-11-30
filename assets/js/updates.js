import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const cfg=window.SK_SUPABASE_CONFIG||{},root=document.getElementById("livePosts");
const ready=/^https:\/\//.test(cfg.url||"")&&!!cfg.anonKey&&!String(cfg.anonKey).startsWith("PASTE_");
if(root&&ready){
 const client=createClient(cfg.url,cfg.anonKey);load();
 async function load(){
  const {data,error}=await client.from("site_posts").select("id,title,content,image_url,created_at").eq("status","published").eq("post_type","announcement").order("created_at",{ascending:false});
  root.replaceChildren();
  if(error){root.textContent="Creative posts are temporarily unavailable.";return;}
  if(!data.length){root.textContent="No published wishes or creative posts yet. Please check again soon.";return;}
  data.forEach(post=>{
   const card=document.createElement("article");card.className="card";
   const type=document.createElement("div");type.className="eyebrow";type.textContent="SK ESPORTS • WISHES & CREATIVE";
   const title=document.createElement("h2");title.textContent=post.title;
   card.append(type,title);
   if(post.image_url){const img=document.createElement("img");img.src=post.image_url;img.alt=post.title;img.loading="lazy";img.style.cssText="width:100%;max-height:520px;object-fit:contain;border-radius:9px;margin:12px 0";card.append(img);}
   if(post.content){const details=document.createElement("p");details.textContent=post.content;card.append(details);}
   const date=document.createElement("p");date.className="muted";date.textContent=new Date(post.created_at).toLocaleDateString();card.append(date);
   root.append(card);
  });
 }
}
