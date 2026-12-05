import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const cfg=window.SK_SUPABASE_CONFIG||{};
const list=document.getElementById("postListing");
const client=cfg.url&&cfg.anonKey?createClient(cfg.url,cfg.anonKey):null;
const safeText=(tag,value,className)=>{const el=document.createElement(tag);if(className)el.className=className;el.textContent=value||"";return el;};
if(!client){list.textContent="Posts are temporarily unavailable.";}
else loadPosts();
async function loadPosts(){
 const {data,error}=await client.from("site_posts").select("id,title,content,image_url,video_url,youtube_thumbnail_url,is_pinned,pinned_at,created_at").eq("status","published").order("is_pinned",{ascending:false}).order("pinned_at",{ascending:false,nullsFirst:false}).order("created_at",{ascending:false});
 list.replaceChildren();
 if(error){list.append(safeText("p","Could not load posts right now.","post-empty"));return;}
 if(!data?.length){list.append(safeText("p","No published posts yet. Please check again soon.","post-empty"));return;}
 data.forEach(post=>{
  const card=document.createElement("article");card.className="post-card";card.style.cursor="default";
  const displayImage=post.youtube_thumbnail_url||post.image_url;
  if(displayImage){const img=document.createElement("img");img.src=displayImage;img.alt=post.title||"SK ESPORTS post";img.loading="lazy";if(post.video_url){const thumbLink=document.createElement("a");thumbLink.href=post.video_url;thumbLink.target="_blank";thumbLink.rel="noopener noreferrer";thumbLink.setAttribute("aria-label","YouTube par video dekhein");thumbLink.append(img);card.append(thumbLink);}else{card.append(img);}}
  if(post.is_pinned)card.append(safeText("span","📌 PINNED","post-meta"));
  const copy=document.createElement("div");copy.className="post-card-body";
  copy.append(safeText("p",new Date(post.created_at).toLocaleDateString(),"post-meta"));
  if(post.title)copy.append(safeText("h2",post.title));
  if(post.content)copy.append(safeText("p",post.content,"post-full-content"));
  card.append(copy);list.append(card);
 });
}
