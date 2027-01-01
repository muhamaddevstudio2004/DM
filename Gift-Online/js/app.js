'use strict';
{
const $=i=>document.getElementById(i),root=document.documentElement,tr=[...document.querySelectorAll('[data-ku]')];
tr.forEach(e=>e.en=e.innerHTML);
let k=0;
const show=l=>{
  k={en:1,ar:2}[l]||0;root.lang=['ckb','en','ar-IQ'][k];root.dir=k===1?'ltr':'rtl';
  tr.forEach(e=>e.innerHTML=[e.dataset.ku,e.en,e.dataset.ar][k]);
  document.querySelectorAll('.lg button').forEach(b=>{const on=b.dataset.l===['ku','en','ar'][k];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  shopLang(k);
  $('chips').innerHTML=places.map(b=>`<div class="chip" data-b="${b.id}" aria-hidden="true"><span><svg class="i"><use href="#truck"/></svg></span><b>${b.city[k]}</b></div>`).join('');
  window.mapK=k;if(window.mapLang)mapLang(k);if(window.sceneTurn)sceneTurn();
};
let lang='en';try{lang=localStorage.getItem('fbs-lang')||'en'}catch{}
show(lang);root.className='';
document.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;const y=scrollY;lang=b.dataset.l;show(lang);scrollTo({top:y,behavior:'instant'});menu(false);try{localStorage.setItem('fbs-lang',lang)}catch{}});
// mark the section being read in the menus
const secs=['home','products','quick','experience','contact'].map($),mark=()=>{const y=innerHeight*.35,end=scrollY+innerHeight>=root.scrollHeight-4,c=end?secs[4]:secs.filter(x=>x.getBoundingClientRect().top<=y).pop()||secs[0];document.querySelectorAll('#nav a,#dr .l a').forEach(a=>a.getAttribute('href')==='#'+c.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))};
let tick=0;addEventListener('scroll',()=>{tick||(tick=requestAnimationFrame(()=>{tick=0;mark()}))},{passive:true});mark();
const menu=on=>{document.body.classList.toggle('open',on);$('mb').setAttribute('aria-expanded',on)};
$('mb').onclick=()=>menu(!document.body.classList.contains('open'));
$('sh').onclick=()=>menu(false);
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('open')){menu(false);$('mb').focus()}});
$('dr').onclick=e=>{const t=e.target.closest('button[aria-controls]');if(t){const o=t.getAttribute('aria-expanded')!=='true';t.setAttribute('aria-expanded',o);$(t.getAttribute('aria-controls')).hidden=!o}else if(e.target.closest('a'))menu(false)};
// 3D parts are heavy, so the page is shown first and pictures stand in for them. Each file is fetched once.
const got={},load=f=>got[f]||=new Promise((ok,no)=>{const s=document.createElement('script');s.src=`js/${f}.js?v=12`;s.onload=ok;s.onerror=no;document.body.append(s)});
const in3d=(...files)=>files.reduce((p,f)=>p.then(()=>load(f)),load('three.min')).catch(()=>{});
// The first screen starts as soon as the words are there. People who save data keep the still picture.
if(!navigator.connection?.saveData)requestAnimationFrame(()=>setTimeout(()=>in3d('scene3d')));
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();in3d('map-data','map3d')}},{rootMargin:'900px'}).observe($('experience'));
}
