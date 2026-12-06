
/* SK ESPORTS dynamic ad loader. Ad snippets are entered only by the authenticated Super Admin. */
(()=>{
 const cfg=window.SK_SUPABASE_CONFIG||{};
 const classes={top:"ad-top-strip",middle:"ad-inline-slot",bottom:"ad-bottom-flow",sticky:"ad-bottom-banner"};
 const createSlot=(placement)=>{
  if(placement==="head"||placement==="body")return placement==="head"?document.head:document.body;
  if(placement==="selector")return null;
  let slot=document.querySelector("."+classes[placement]);
  if(slot)return slot;
  slot=document.createElement("aside");slot.className=classes[placement]||"ad-inline-slot";slot.setAttribute("aria-label","Advertisement");
  if(placement==="top"){const header=document.querySelector(".site-header");if(header)header.insertAdjacentElement("afterend",slot);else document.body.prepend(slot);}
  else if(placement==="middle"){const main=document.querySelector("main");if(main){if(document.body.classList.contains("wishes-page")){const cats=document.getElementById("wishCategories");(cats||main.firstElementChild||main).insertAdjacentElement("afterend",slot);}else{const first=main.firstElementChild;if(first)first.insertAdjacentElement("afterend",slot);else main.append(slot);}}}
  else document.body.append(slot);
  return slot;
 };
 const runSnippet=(code,target)=>{
  const doc=new DOMParser().parseFromString("<div>"+code+"</div>","text/html");
  const root=doc.body.firstElementChild;if(!root)return;
  const addNode=(node,parent)=>{
   if(node.nodeType===Node.TEXT_NODE){if(node.textContent.trim())parent.append(document.createTextNode(node.textContent));return;}
   if(node.nodeType!==Node.ELEMENT_NODE)return;
   if(node.tagName==="SCRIPT"){
    const s=document.createElement("script");
    for(const a of node.attributes){if(a.name.toLowerCase()==="src"){try{const u=new URL(a.value,location.href);if(u.protocol!=="https:")return;}catch{return;}}s.setAttribute(a.name,a.value);}
    s.textContent=node.textContent;parent.append(s);return;
   }
   if(node.tagName==="IFRAME"){
    const u=node.getAttribute("src");try{if(!u||new URL(u,location.href).protocol!=="https:")return;}catch{return;}
   }
   const el=document.createElement(node.tagName.toLowerCase());
   for(const a of node.attributes){if(/^on/i.test(a.name))continue;if(["src","href"].includes(a.name.toLowerCase())){try{const u=new URL(a.value,location.href);if(!["https:","mailto:","tel:"].includes(u.protocol))continue;}catch{continue;}}el.setAttribute(a.name,a.value);}
   if(["IMG","IFRAME"].includes(node.tagName)){}else node.childNodes.forEach(child=>addNode(child,el));
   parent.append(el);
  };
  root.childNodes.forEach(node=>addNode(node,target));
 };
 async function load(){
  if(!/^https:\/\//.test(cfg.url||"")||!cfg.anonKey)return;
  try{
   const endpoint=cfg.url.replace(/\/$/,"")+"/rest/v1/site_ads?select=id,ad_type,placement,selector,target_pages,sort_order,ad_code&enabled=eq.true&order=sort_order.asc";
   const response=await fetch(endpoint,{headers:{apikey:cfg.anonKey,Authorization:"Bearer "+cfg.anonKey}});
   if(!response.ok)return;
   const ads=await response.json();
   const currentPage=location.pathname.split("/").filter(Boolean).pop()||"index.html";
   const executed=new Set();
   for(const ad of ads){
    const pages=Array.isArray(ad.target_pages)&&ad.target_pages.length?ad.target_pages:["all"];
    if(!ad.ad_code||executed.has(ad.id)||(!pages.includes("all")&&!pages.includes(currentPage)))continue;executed.add(ad.id);
    let target;
    if(ad.placement==="selector"){try{target=document.querySelector(ad.selector||"");}catch{target=null;}if(!target)continue;}
    else target=createSlot(ad.placement);
    if(!target)continue;
    if(ad.placement==="head"||ad.placement==="body")runSnippet(ad.ad_code,target);
    else runSnippet(ad.ad_code,target);
   }
  }catch(err){console.warn("SK ESPORTS ads could not load",err);}
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",load,{once:true});else load();
})();
