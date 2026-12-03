import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const cfg=window.SK_SUPABASE_CONFIG||{},root=document.getElementById("wishesFeed");
const ready=/^https:\/\//.test(cfg.url||"")&&!!cfg.anonKey&&!String(cfg.anonKey).startsWith("PASTE_");
let posts=[],category="all";
const search=document.getElementById("wishSearch");
function categoryOf(p){const s=(p.title+" "+(p.content||"")).toLowerCase();for(const c of ["diwali","eid","holi","new year","birthday"])if(s.includes(c))return c;return "other";}
function render(){
 const q=search.value.trim().toLowerCase();
 const filtered=posts.filter(p=>(category==="all"||categoryOf(p)===category)&&(p.title+" "+(p.content||"")).toLowerCase().includes(q));
 root.replaceChildren();
 if(!filtered.length){const empty=document.createElement("div");empty.className="wishes-empty";empty.textContent="No wishes found. Try another search or category.";root.append(empty);return;}
 filtered.forEach((p,index)=>{
  const card=document.createElement("article");card.className="wish-post";
  if(p.image_url){const img=document.createElement("img");img.src=p.image_url;img.alt=p.title;img.loading="lazy";card.append(img);}if(p.video_url){let safe=false;try{const u=new URL(p.video_url);safe=["youtube.com","www.youtube.com","youtu.be","www.youtube-nocookie.com","youtube-nocookie.com"].includes(u.hostname);}catch{}if(safe){const frame=document.createElement("iframe");frame.src=p.video_url.replace("watch?v=","embed/").replace("youtu.be/","www.youtube-nocookie.com/embed/");frame.title=p.title+" video";frame.loading="lazy";frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";frame.allowFullscreen=true;frame.className="wish-post-video";card.append(frame);}else{const videoLink=document.createElement("a");videoLink.href=p.video_url;videoLink.target="_blank";videoLink.rel="noopener noreferrer";videoLink.textContent="▶ Watch video";videoLink.className="wish-video-link";card.append(videoLink);}}
  const body=document.createElement("div");body.className="wish-post-body";
  const tag=document.createElement("div");tag.className="wish-post-tag";tag.textContent=categoryOf(p)+" • SK ESPORTS";
  const title=document.createElement("h2");title.textContent=p.title;
  body.append(tag,title);
  if(p.content){const desc=document.createElement("p");desc.textContent=p.content;body.append(desc);}
  const date=document.createElement("div");date.className="wish-post-date";date.textContent=new Date(p.created_at).toLocaleDateString();body.append(date);
  const actions=document.createElement("div");actions.className="wish-post-actions";
  const share=document.createElement("button");share.type="button";share.textContent="Share ↗";share.addEventListener("click",()=>{const msg=p.title+"\n"+(p.content||"")+"\n"+location.href;window.open("https://wa.me/?text="+encodeURIComponent(msg),"_blank","noopener");});
  const copy=document.createElement("button");copy.type="button";copy.textContent="Copy text";copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(p.title+"\n"+(p.content||""));copy.textContent="Copied!";}catch{copy.textContent="Copy unavailable";}});
  actions.append(share,copy);body.append(actions);card.append(body);root.append(card);if(index===2&&filtered.length>3){const ad=document.createElement("aside");ad.className="ad-inline-slot wishes-feed-ad";ad.setAttribute("aria-label","Advertisement");const label=document.createElement("strong");label.textContent="ADVERTISEMENT";const note=document.createElement("small");note.textContent="Wishes feed ad placement";ad.append(label,note);root.append(ad);}
 });
}
if(ready){const client=createClient(cfg.url,cfg.anonKey);const {data,error}=await client.from("site_posts").select("id,title,content,image_url,video_url,created_at").eq("status","published").eq("post_type","announcement").order("created_at",{ascending:false});if(error){root.textContent="Wishes are temporarily unavailable. Please try again later.";}else{posts=data||[];render();}}
else root.textContent="Wishes are temporarily unavailable.";
document.getElementById("wishCategories").addEventListener("click",e=>{const b=e.target.closest("button[data-category]");if(!b)return;category=b.dataset.category;document.querySelectorAll(".wish-cat").forEach(x=>x.classList.toggle("active",x===b));render();});
document.getElementById("searchWish").addEventListener("click",render);search.addEventListener("input",render);
