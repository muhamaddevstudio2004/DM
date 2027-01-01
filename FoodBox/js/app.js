'use strict';
{
const $=i=>document.getElementById(i),root=document.documentElement,tr=[...document.querySelectorAll('[data-en]')];
tr.forEach(e=>e.ku=e.innerHTML);
const nice=t=>t.slice(0,4)+' '+t.slice(4,7)+' '+t.slice(7),tel=t=>'tel:+964'+t.slice(1);
const cookies='<svg class="ck" viewBox="0 0 210 150" role="img" aria-label="Kulicha"><use href="#ck" x="8" y="48" width="92" height="92"/><use href="#ck" x="110" y="50" width="92" height="92"/><use href="#ck" x="58" y="4" width="94" height="94"/></svg>';
const pic=n=>`<img decoding="sync" src="img/${n}.webp?v=7" width="${pics[n][0]}" height="${pics[n][1]}" alt="">`;
let k=0,cur=types.some(t=>'#'+t.id===location.hash)?location.hash.slice(1):'cakes';
const pick=id=>{
  cur=id;
  types.forEach(t=>{const e=$(t.id);e.setAttribute('aria-selected',t.id===id);e.tabIndex=t.id===id?0:-1});
  types.forEach(t=>{const p=$('p-'+t.id),off=t.id!==id;p.classList.toggle('off',off);p.inert=off});
};
const show=l=>{
  k={en:1,ar:2}[l]||0;if(k===1)latin();root.lang=['ckb','en','ar-IQ'][k];root.dir=k===1?'ltr':'rtl';
  tr.forEach(e=>e.innerHTML=[e.ku,e.dataset.en,e.dataset.ar][k]);
  document.querySelectorAll('.lg button').forEach(b=>{const on=b.dataset.l===['ku','en','ar'][k];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  $('tb').innerHTML=types.map(t=>`<button role="tab" id="${t.id}" aria-controls="p-${t.id}">${pic(t.pic)}<span><b>${t.n[k]}</b><small>${t.b[k]}</small></span></button>`).join('');
  $('ps').innerHTML=types.map(t=>`<div class="g n${t.items.length>5?3:t.items.length}" role="tabpanel" id="p-${t.id}" aria-labelledby="${t.id}">`+t.items.map(p=>`<a href="#branches">${p.top?`<span class="t">${['پڕفرۆشترین','Best seller','الأكثر مبيعاً'][k]}</span>`:''}${p.img?pic(p.img):cookies}<b>${p.n[k]}</b><small>${p.b[k]}</small></a>`).join('')+'</div>').join('');
  pick(cur);
  $('ps').querySelectorAll('img').forEach(i=>i.decode&&i.decode().catch(()=>{}));
  $('br').innerHTML=branches.map(b=>`<a href="${tel(b.tel)}" data-b="${b.id}"><div><h3>${b.city[k]}</h3><p>${b.at[k]}</p><b><bdi dir="ltr">${nice(b.tel)}</bdi></b></div><span><svg class="i"><use href="#call"/></svg></span></a>`).join('');
  $('chips').innerHTML=branches.map(b=>`<a class="chip" href="${tel(b.tel)}" data-b="${b.id}" tabindex="-1" aria-hidden="true"><span><svg class="i"><use href="#call"/></svg></span><div><b>${b.city[k]}</b><bdi dir="ltr">${nice(b.tel)}</bdi></div></a>`).join('');
  window.mapK=k;if(window.mapLang)mapLang(k);if(window.sceneTurn)sceneTurn();
  $('db').innerHTML=branches.map(b=>`<a class="c" href="${tel(b.tel)}"><span><svg class="i"><use href="#call"/></svg></span><div><small>${b.city[k]}</small><b><bdi dir="ltr">${nice(b.tel)}</bdi></b></div></a>`).join('');
};
// The English text font is fetched only when English is chosen.
const latin=()=>{if($('latin'))return;const l=document.createElement('link');l.id='latin';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;700&display=swap';document.head.append(l)};
let lang='ku';try{lang=localStorage.getItem('fb-lang')||'ku'}catch{}
show(lang);
document.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;const y=scrollY;lang=b.dataset.l;show(lang);scrollTo({top:y,behavior:'instant'});menu(false);try{localStorage.setItem('fb-lang',lang)}catch{}});
// mark the section being read in the menus
const secs=['home','products','about','branches','contact'].map($),mark=()=>{const y=innerHeight*.35,end=scrollY+innerHeight>=root.scrollHeight-4,c=end?secs[4]:secs.filter(x=>x.getBoundingClientRect().top<=y).pop()||secs[0];document.querySelectorAll('#nav a,#dr .l a').forEach(a=>a.getAttribute('href')==='#'+c.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))};
let tick=0;addEventListener('scroll',()=>{tick||(tick=requestAnimationFrame(()=>{tick=0;mark()}))},{passive:true});mark();
$('tb').onclick=e=>{const b=e.target.closest('button');if(b)pick(b.id)};
$('tb').onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){const i=types.findIndex(t=>t.id===cur),n=types[(i+(root.dir==='rtl'?-d:d)+3)%3].id;pick(n);$(n).focus()}};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]'),t=a&&types.find(t=>'#'+t.id===a.getAttribute('href'));if(t)pick(t.id)});
const menu=on=>{document.body.classList.toggle('open',on);$('mb').setAttribute('aria-expanded',on)};
$('mb').onclick=()=>menu(!document.body.classList.contains('open'));
$('sh').onclick=()=>menu(false);
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('open')){menu(false);$('mb').focus()}});
$('dr').onclick=e=>{const t=e.target.closest('button[aria-controls]');if(t){const o=t.getAttribute('aria-expanded')!=='true';t.setAttribute('aria-expanded',o);$(t.getAttribute('aria-controls')).hidden=!o}else if(e.target.closest('a'))menu(false)};
// 3D parts are heavy, so the page is shown first and pictures stand in for them. Each file is fetched once.
const got={},load=f=>got[f]||=new Promise((ok,no)=>{const s=document.createElement('script');s.src=`js/${f}.js?v=7`;s.onload=ok;s.onerror=no;document.body.append(s)});
const in3d=(...files)=>files.reduce((p,f)=>p.then(()=>load(f)),load('three.min')).catch(()=>{});
const scene=()=>setTimeout(()=>(window.requestIdleCallback||setTimeout)(()=>in3d('scene3d'),{timeout:1500}),250);
if(!navigator.connection?.saveData)document.readyState==='complete'?scene():addEventListener('load',scene,{once:true});
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();in3d('map-data','map3d')}},{rootMargin:'900px'}).observe($('branches'));
}
