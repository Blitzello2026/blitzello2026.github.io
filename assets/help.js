'use strict';
const locale = document.documentElement.lang;
const byId=id=>document.getElementById(id);
const search=byId('query');
const items=[...document.querySelectorAll('.panel details')];
const buttons=[...document.querySelectorAll('.tab')];
const resultCount=n=>({
  de:n===1?'1 Treffer':n+' Treffer',
  en:n===1?'1 result':n+' results',
  es:n===1?'1 resultado':n+' resultados',
  fr:n===1?'1 résultat':n+' résultats',
  ar:n===0?'لا توجد نتائج':n===1?'نتيجة واحدة':n===2?'نتيجتان':n.toLocaleString('ar')+(n<=10?' نتائج':' نتيجة')
})[locale];
const normalize=str=>str.normalize('NFKD').replace(/[\p{M}ـ]/gu,'').toLowerCase().replace(/ß/g,'ss').replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const index=items.map(d=>normalize(d.textContent+' '+d.dataset.keys));
const title=byId('resulttitle');
function show(section='all',q=''){
 const words=normalize(q).split(' ').filter(Boolean);
 let count=0;
 for(const [i,d] of items.entries()){
  const visible=(section==='all'||d.dataset.category===section)&&words.every(w=>index[i].includes(w));
  d.hidden=!visible;
  if(!visible)d.open=false;else count++;
 }
 const chosen=buttons.find(b=>b.dataset.section===section)||buttons[0];
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===chosen)));
 title.textContent=words.length?resultCount(count):chosen.dataset.title;
 byId('empty').hidden=count>0;
}
function route(){
 const id=location.hash.slice(1);
 if(id==='privacy'){location.replace(byId('policy-link').href);return}
 const d=items.find(n=>n.id===id);
 const section=buttons.find(b=>b.dataset.section===id);
 if(d||section){
  search.value='';
  show(d?d.dataset.category:section.dataset.section);
  if(d){d.open=true;d.scrollIntoView({block:'start'});}
 }
}
if(search){
 byId('searchBox').hidden=false;
 byId('filters').hidden=false;
 const updateUrl=id=>{try{history.replaceState(null,'',location.pathname+location.search+(id?'#'+id:''))}catch(e){/* Offline previews can restrict history changes. */}};
 buttons.forEach(b=>b.addEventListener('click',()=>{
  search.value='';show(b.dataset.section);updateUrl(b.dataset.section);
 }));
 search.addEventListener('input',()=>{show('all',search.value);updateUrl('')});
 search.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();title.focus();title.scrollIntoView({block:'start'})}});
 byId('reset').addEventListener('click',()=>{search.value='';show();search.focus();updateUrl('')});
 show();route();window.addEventListener('hashchange',route);
}
for(const a of document.querySelectorAll('.languages a'))a.addEventListener('click',()=>{a.hash=location.hash});

const menu=document.querySelector('.langmenu');
document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
document.addEventListener('keydown',e=>{if(menu.open&&e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus()}});
window.addEventListener('pageshow',()=>{menu.open=false});
