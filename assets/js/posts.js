import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const cfg=window.SK_SUPABASE_CONFIG||{};
const list=document.getElementById("postListing");
const client=cfg.url&&cfg.anonKey?createClient(cfg.url,cfg.anonKey):null;
const safeText=(tag,value,className)=>{const el=document.createElement(tag);if(className)el.className=className;el.textContent=value||"";return el;};
if(!client){list.textContent="Posts are temporarily unavailable.";}
else loadPosts();
async function loadPosts(){
 const {data,error}=await client.from("site_posts").select("id,title,content,image_url,video_url,created_at").eq("status","published").order("created_at",{ascending:false});
 list.replaceChildren();
 if(error){list.append(safeText("p","Could not load posts right now.","post-empty"));return;}
 if(!data?.length){list.append(safeText("p","No published posts yet. Please check again soon.","post-empty"));return;}
 data.forEach(post=>{
  const card=document.createElement("article");card.className="post-card";card.style.cursor="default";
  if(post.image_url){const img=document.createElement("img");img.src=post.image_url;img.alt=post.title||"SK ESPORTS post";img.loading="lazy";card.append(img);}
  const copy=document.createElement("div");copy.className="post-card-body";
  copy.append(safeText("p",new Date(post.created_at).toLocaleDateString(),"post-meta"));
  if(post.title)copy.append(safeText("h2",post.title));
  if(post.content)copy.append(safeText("p",post.content,"post-full-content"));
  if(post.video_url){const link=document.createElement("a");link.className="btn primary post-video";link.href=post.video_url;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Open video / link ↗";copy.append(link);}
  card.append(copy);list.append(card);
 });
}
