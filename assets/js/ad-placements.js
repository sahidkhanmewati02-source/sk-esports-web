/* SK ESPORTS ad placement framework. Publisher ad code can replace these placeholders after approval. */
(()=>{const make=(cls,label,detail)=>{const box=document.createElement('aside');box.className=cls;box.setAttribute('aria-label','Advertisement');const strong=document.createElement('strong');strong.textContent=label;const small=document.createElement('small');small.textContent=detail;box.append(strong,small);return box;};
const header=document.querySelector('.site-header'),main=document.querySelector('main');
if(header&&!document.querySelector('.ad-top-strip')){const top=make('ad-top-strip','ADVERTISEMENT','Top display ad placement');header.insertAdjacentElement('afterend',top);}
if(main&&!document.querySelector('.ad-inline-slot')){
 const slot=make('ad-inline-slot','ADVERTISEMENT','Page content ad placement');
 if(document.body.classList.contains('wishes-page')){
   const cats=document.getElementById('wishCategories');
   if(cats)cats.insertAdjacentElement('afterend',slot);else main.insertAdjacentElement('afterbegin',slot);
 }else{
   const first=main.firstElementChild;
   if(first)first.insertAdjacentElement('afterend',slot);else main.append(slot);
 }
}
if(!document.querySelector('.ad-bottom-banner'))document.body.append(make('ad-bottom-banner','ADVERTISEMENT','Bottom banner placement'));
})();