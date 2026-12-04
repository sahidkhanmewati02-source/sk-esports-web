import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const cfg=window.SK_SUPABASE_CONFIG||{};
const list=document.getElementById("postListing"),detail=document.getElementById("postDetail"),body=document.getElementById("postDetailBody");
const client=cfg.url&&cfg.anonKey?createClient(cfg.url,cfg.anonKey):null;
const safeText=(tag,value,className)=>{const el=document.createElement(tag);if(className)el.className=className;el.textContent=value||"";return el;};
if(!client){list.textContent="Posts are temporarily unavailable."; }
else loadPosts();
document.getElementById("backToPosts").addEventListener("click",()=>{detail.classList.remove("active");list.hidden=false;history.replaceState(null,"", "posts.html");});
async function loadPosts(){
 const {data,error}=await client.from("site_posts").select("id,title,content,image_url,video_url,created_at").eq("status","published").eq("post_type","announcement").order("created_at",{ascending:false});
 list.replaceChildren();
 if(error){list.append(safeText("p","Could not load posts right now.","post-empty"));return;}
 if(!data?.length){list.append(safeText("p","No published posts yet. Please check again soon.","post-empty"));return;}
 data.forEach(post=>{
  const card=document.createElement("button");card.type="button";card.className="post-card";
  if(post.image_url){const img=document.createElement("img");img.src=post.image_url;img.alt=post.title||"SK ESPORTS post";img.loading="lazy";card.append(img);}
  const copy=document.createElement("div");copy.className="post-card-body";
  copy.append(safeText("p",new Date(post.created_at).toLocaleDateString(),"post-meta"));
  copy.append(safeText("h2",post.title));
  const excerpt=(post.content||"").trim();copy.append(safeText("p",excerpt.length>150?excerpt.slice(0,150)+"…":excerpt));
  copy.append(safeText("div","READ FULL POST →","post-open"));card.append(copy);
  card.addEventListener("click",()=>openPost(post));list.append(card);
 });
 const id=new URLSearchParams(location.search).get("id");if(id){const selected=data.find(p=>p.id===id);if(selected)openPost(selected);}
}
function openPost(post){
 body.replaceChildren();
 body.append(safeText("p",new Date(post.created_at).toLocaleString(),"post-meta"));
 body.append(safeText("h2",post.title));
 if(post.image_url){const img=document.createElement("img");img.src=post.image_url;img.alt=post.title||"SK ESPORTS post image";body.append(img);}
 if(post.content)body.append(safeText("div",post.content,"post-detail-content"));
 if(post.video_url){const link=document.createElement("a");link.className="btn primary post-video";link.href=post.video_url;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Open video / link ↗";body.append(link);}
 detail.classList.add("active");list.hidden=true;history.replaceState(null,"","posts.html?id="+encodeURIComponent(post.id));detail.scrollIntoView({behavior:"smooth",block:"start"});
}
