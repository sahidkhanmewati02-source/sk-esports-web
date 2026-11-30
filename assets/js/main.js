document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
  const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('.nav');
  if(toggle&&nav)toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
  const name=document.getElementById('wishName'),make=document.getElementById('makeWish');
  const title=document.getElementById('wishTitle'),recipient=document.getElementById('wishRecipient');
  const message=document.getElementById('wishMessage'),card=document.getElementById('wishCard');
  const defaultMessage='May your new year bring bigger dreams, stronger friendships, clutch victories and countless moments worth celebrating. Keep believing. Keep rising.';
  function updateWish(){
    const raw=(name?.value||'').trim().slice(0,32);
    title.innerHTML='HAPPY NEW YEAR<br><span>2027</span>';
    recipient.textContent=raw?'A special wish for '+raw:'To our amazing gaming family';
    message.textContent=raw?'Dear '+raw+', '+defaultMessage:defaultMessage;
    if(card){card.classList.remove('wish-pop');void card.offsetWidth;card.classList.add('wish-pop');}
  }
  if(make)make.addEventListener('click',updateWish);
  if(name)name.addEventListener('input',updateWish);
  function shareText(){return title.innerText+'\n'+recipient.textContent+'\n\n'+message.textContent+'\n\n— TEAM SK ESPORTS';}
  const wa=document.getElementById('shareWhatsApp'),tg=document.getElementById('shareTelegram');
  if(wa)wa.addEventListener('click',()=>window.open('https://wa.me/?text='+encodeURIComponent(shareText()),'_blank','noopener'));
  if(tg)tg.addEventListener('click',()=>window.open('https://t.me/share/url?url='+encodeURIComponent(location.href)+'&text='+encodeURIComponent(shareText()),'_blank','noopener'));
  const copy=document.getElementById('copyWish');
  if(copy)copy.addEventListener('click',async()=>{
    const original=copy.textContent;
    try{await navigator.clipboard.writeText(shareText());copy.textContent='Copied ✓';}
    catch(e){const area=document.createElement('textarea');area.value=shareText();document.body.appendChild(area);area.select();try{document.execCommand('copy');copy.textContent='Copied ✓';}catch(_){copy.textContent='Copy unavailable';}area.remove();}
    setTimeout(()=>copy.textContent=original,1800);
  });
  const print=document.getElementById('printWish');
  if(print)print.addEventListener('click',()=>window.print());
});