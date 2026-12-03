import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const cfg=window.SK_SUPABASE_CONFIG||{};
if(cfg.url&&cfg.anonKey){
 const client=createClient(cfg.url,cfg.anonKey),root=document.getElementById("dynamicLinks");
 if(root){
  const brands=[["telegram",["telegram.org","t.me"],"26A5E4"],["youtube",["youtube.com","youtu.be"],"FF0033"],["whatsapp",["whatsapp.com","wa.me"],"25D366"],["instagram",["instagram.com"],"E4405F"],["facebook",["facebook.com"],"0866FF"],["x",["x.com","twitter.com"],"111111"],["discord",["discord.com","discord.gg"],"5865F2"],["twitch",["twitch.tv"],"9146FF"],["kick",["kick.com"],"53FC18"],["github",["github.com"],"181717"],["linkedin",["linkedin.com"],"0A66C2"],["spotify",["spotify.com"],"1DB954"],["snapchat",["snapchat.com"],"FFFC00"],["pinterest",["pinterest.com"],"BD081C"],["reddit",["reddit.com"],"FF4500"]];
  function brand(url){try{const h=new URL(url).hostname.replace(/^www\./,"");return brands.find(([n,ds])=>ds.some(d=>h===d||h.endsWith("."+d)))?.[0]||"link";}catch{return "link";}}
  const colors=Object.fromEntries(brands.map(([n,,c])=>[n,c]));colors.link="8A8F98";
  const {data,error}=await client.from("site_links").select("title,url,category").eq("status","published").order("created_at",{ascending:false});
  root.replaceChildren();
  if(error||!data?.length){const p=document.createElement("p");p.className="muted";p.textContent="Official links will appear here.";root.append(p);}
  else data.forEach(link=>{const b=brand(link.url),card=document.createElement("a");card.className="social-link-card";card.href=link.url;card.target="_blank";card.rel="noopener noreferrer";const icon=document.createElement("img");icon.className="social-link-icon";icon.src="https://cdn.simpleicons.org/"+b+"/"+colors[b];icon.alt=b+" logo";icon.loading="lazy";icon.onerror=()=>{icon.src="https://cdn.simpleicons.org/link/8A8F98";};const copy=document.createElement("span");copy.className="social-link-copy";const title=document.createElement("strong");title.textContent=link.title;const cat=document.createElement("small");cat.textContent=link.category;copy.append(title,cat);const arrow=document.createElement("span");arrow.className="social-link-arrow";arrow.textContent="↗";card.append(icon,copy,arrow);root.append(card);});
 }
}