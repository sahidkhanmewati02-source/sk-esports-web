/* SK ESPORTS ad placement framework. Add approved network unit code in these slots after publisher approval. */
(()=>{const make=(cls,label,detail)=>{const box=document.createElement('aside');box.className=cls;box.setAttribute('aria-label','Advertisement');const strong=document.createElement('strong');strong.textContent=label;const small=document.createElement('small');small.textContent=detail;box.append(strong,small);return box;};
const header=document.querySelector('.site-header');
if(header&&!document.querySelector('.ad-top-strip')){const top=make('ad-top-strip','ADVERTISEMENT','Top ad placement');header.insertAdjacentElement('afterend',top);}
const main=document.querySelector('main');
if(main&&!document.querySelector('.ad-inline-slot')){const first=main.firstElementChild;if(first){const inline=make('ad-inline-slot','ADVERTISEMENT','In-content ad placement');first.insertAdjacentElement('afterend',inline);}}
if(!document.querySelector('.ad-bottom-banner')){document.body.append(make('ad-bottom-banner','ADVERTISEMENT','Bottom banner placement'));}
})();