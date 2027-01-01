'use strict';
// The shop: two ways to look at the products (one by one, or as a grid), a page for each product, the cart and the order.
{
const $=i=>document.getElementById(i),root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const W={
 more:['زیاتر ببینە','See more','شوف أكثر'],add:['زیادی بکە بۆ سەبەتە','Add to cart','ضيف للسلة'],ask:['نرخ بپرسە','Ask for the price','اسأل عن السعر'],cur:['د.ع','IQD','د.ع'],back:['گەڕانەوە','Back','رجوع'],next:['دواتر','Next','التالي'],prev:['پێشوو','Previous','السابق'],
 top:['پڕفرۆشترین','Best seller','الأكثر مبيعاً'],cart:['سەبەتە','Cart','السلة'],close:['داخستن','Close','إغلاق'],one:['یەک بە یەک','One by one','واحد واحد'],grid:['هەمووی پێکەوە','All together','الكل سوية'],views:['شێوازی بینین','How to view','طريقة العرض'],types:['جۆرەکان','Types','الأنواع'],
 less:['کەمکردنەوە','One less','أقل'],plus:['زیادکردن','One more','أكثر'],added:['زیادکرا بۆ سەبەتە','Added to the cart','انضاف للسلة'],
 brand:['براند','Brand','الماركة'],ship:['گەیاندن','Delivery','التوصيل'],shipT:['دەیگەیەنینە هەموو کوردستان. شار و ناونیشانەکەت لەگەڵ داواکارییەکە بنووسە.','We deliver across Kurdistan. Write your city and address with the order.','نوصّل لكل كردستان. اكتب مدينتك وعنوانك ويا الطلب.'],
 how:['چۆن داوای بکەم؟','How do I order?','شلون أطلب؟'],howT:['زیادی بکە بۆ سەبەتە، ناو و ژمارەکەت بنووسە، پاشان داواکارییەکە بە واتساپ بنێرە.','Add it to the cart, write your name and phone, then send the order on WhatsApp.','ضيفه للسلة، اكتب اسمك ورقمك، وبعدين دز الطلب بالواتساب.'],
 none:['سەبەتەکەت بەتاڵە.','Your cart is empty.','سلتك فارغة.'],look:['بەرهەمەکان ببینە','See the products','شوف المنتجات'],sum:['کۆی گشتی','Total','المجموع'],sumAsk:['نرخ و کۆی گشتیت لە واتساپ پێ دەڵێین.','We tell you the price and the total on WhatsApp.','السعر والمجموع نگولهم إلك بالواتساب.'],
 name:['ناو','Name','الاسم'],phone:['ژمارەی مۆبایل','Phone number','رقم الموبايل'],addr:['شار و ناونیشان','City and address','المدينة والعنوان'],note:['تێبینی (ئارەزوومەندانە)','Note (optional)','ملاحظة (اختياري)'],send:['ناردنی داواکاری بە واتساپ','Send the order on WhatsApp','دز الطلب بالواتساب'],
 eName:['ناوەکەت بنووسە.','Write your name.','اكتب اسمك.'],ePhone:['ژمارەی مۆبایلەکەت بە تەواوی بنووسە.','Write your full phone number.','اكتب رقم موبايلك كامل.'],eAddr:['شار و ناونیشانەکەت بنووسە.','Write your city and address.','اكتب مدينتك وعنوانك.'],
 sent:['داواکارییەکەت لە واتساپ ئامادەیە. لەوێ دوگمەی ناردن دابگرە.','Your order is ready in WhatsApp. Press send there.','طلبك جاهز بالواتساب. دوس إرسال هناك.'],clear:['بەتاڵکردنی سەبەتە','Empty the cart','فرّغ السلة'],hello:['سڵاو گیفت ئۆنلاین، ئەمە داواکارییەکەمە:','Hello Gift Online, this is my order:','مرحبا گيفت أونلاين، هذا طلبي:']};
let k=1,view='show';try{if(localStorage.getItem('fbs-view')==='grid')view='grid'}catch{}
const w=n=>W[n][k],icon=(n,c='')=>`<svg class="i ${c}" aria-hidden="true"><use href="#${n}"/></svg>`,esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const all=types.flatMap(t=>t.items.map(p=>Object.assign(p,{t}))),find=id=>all.find(p=>p.id===id);
// pictures of a product: big, small, soft, and two more for its own page. A product with own:1 has only NAME.webp
const V='?v=11',src=(p,s='')=>`img/p/${p.id}${p.own?'':s}.webp${V}`;
const num=n=>n.toLocaleString('en-US'),price=p=>p.price?`<bdi>${num(p.price)} ${w('cur')}</bdi>`:w('ask');
let type=types.find(t=>'#'+t.id===location.hash)||types[0];

/* ---------- the row of floating products ---------- */
const ring=(box,{change,open})=>{
  let items=[],els=[],p=0,to=0,v=0,raf=0,last=0,X=1,S=1,live=false,at=-1,drag=null,lean=0;
  const n=()=>items.length,wrap=d=>{const m=n();return m<3?d:((d+m/2)%m+m)%m-m/2},side=()=>root.dir==='rtl'?-1:1,idx=q=>((Math.round(q)%n())+n())%n();
  const size=()=>{const bw=box.clientWidth,bh=box.clientHeight;if(!bw)return;S=Math.min(bh*.98,bw*.8);X=Math.min(bw*(bw<700?.47:bw<1000?.31:.255),S*1.12);box.style.setProperty('--s',S.toFixed(1)+'px');draw()};
  const draw=()=>{els.forEach((e,i)=>{const d=wrap(i-p),a=Math.abs(d),c=Math.min(a,1),sc=1-.48*c-.1*Math.max(0,a-1),o=Math.max(0,Math.min(1,(1.75-a)/.55));
      e.style.visibility=o?'visible':'hidden';if(!o)return;
      if(live&&a<1.7)for(const m of e.q)if(m.dataset.s){m.src=m.dataset.s;delete m.dataset.s}
      e.style.transform=`translate3d(${(d*X*side()).toFixed(1)}px,${(c*S*.045).toFixed(1)}px,0) scale(${sc.toFixed(4)}) rotate(${((d*5+lean)*side()).toFixed(2)}deg)`;e.style.zIndex=9-Math.round(a*3);e.style.opacity=o;
      e.q[0].style.opacity=Math.min(1,c*2.2);e.q[1].style.opacity=e.q[1].ok?Math.max(0,Math.min(1,1.5-c*1.9)):0;e.g.style.opacity=Math.max(0,1-c*1.15);e.h.style.opacity=1-c*.55});
    if(n()){const i=idx(p);if(i!==at){const dir=at<0?0:Math.sign(wrap(i-at));at=i;els.forEach((e,j)=>e.classList.toggle('on',j===i));change(items[i],dir,i)}}};
  const step=now=>{raf=0;const dt=Math.min((now-last)/1000||.016,.05);last=now;
    if(!drag){for(let i=0;i<4;i++){v+=((to-p)*95-v*17.5)*dt/4;p+=v*dt/4}}
    lean+=(Math.max(-7,Math.min(7,-v*2.2))-lean)*Math.min(1,dt*9);
    if(!drag&&Math.abs(to-p)<.0008&&Math.abs(v)<.004&&Math.abs(lean)<.02){p=to;v=lean=0;draw();return}draw();run()};
  const run=()=>{if(!raf){if(!v&&!drag)last=performance.now();raf=requestAnimationFrame(step)}};
  const go=q=>{to=q;if(calm){p=to;draw()}else run()};
  const api={
    set(list,i=0){items=list;p=to=i;v=lean=0;at=-1;box.replaceChildren(...list.map((it,j)=>{const e=document.createElement('div');e.className='it';e.dataset.i=j;
        e.innerHTML=`<i class="gl"></i><i class="fs"></i><div class="in"><div class="fl"><img alt="" draggable="false" decoding="async" data-s="${src(it,'-b')}"${it.own?' class="own"':''}><img alt="" draggable="false" decoding="async"></div></div>`;
        e.q=[...e.querySelectorAll('img')];e.g=e.children[0];e.h=e.children[1];e.g.style.setProperty('--c',it.tint||'#e8c9a0');const b=e.q[1];b.dataset.s=src(it);
        b.onload=()=>{b.ok=1;draw()};return e}));els=[...box.children];size()},
    step:d=>go(Math.round(to)+d),to(i){go(to+Math.round(wrap(i-to)))},jump(i){p=to=i;v=0;draw()},get i(){return at},get item(){return items[at]},size,
    wake(){if(!live){live=true;draw()}},mid:()=>els[at]?.querySelector('.in'),
    seen:()=>els.map((e,i)=>[items[i].id,e.querySelector('.in'),Math.abs(wrap(i-p))]).filter(x=>x[2]<1.3)};
  // a finger or the mouse moves the row; up and down still scrolls the page
  box.addEventListener('pointerdown',e=>{if(e.button||n()<2)return;drag={x:e.clientX,y:e.clientY,p,px:e.clientX,pt:e.timeStamp,v:0,on:false}});
  box.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(!drag.on){if(Math.abs(dx)<7)return;drag.on=true;drag.x=e.clientX;drag.p=p;box.setPointerCapture(e.pointerId);box.classList.add('dr');run();return}
    const t=e.timeStamp-drag.pt;if(t>0){drag.v=drag.v*.5+.5*-(e.clientX-drag.px)/X*side()/(t/1000);drag.px=e.clientX;drag.pt=e.timeStamp}p=drag.p-(e.clientX-drag.x)/X*side();v=Math.max(-6,Math.min(6,drag.v))});
  const end=e=>{if(!drag)return;const d=drag;drag=null;box.classList.remove('dr');
    if(d.on){const f=e.type==='pointerup'&&e.timeStamp-d.pt<90?d.v:0,b=Math.round(d.p);v=f;let q=Math.round(p+f*.16);if(q===b&&Math.abs(f)>.9)q=b+Math.sign(f);go(Math.max(b-2,Math.min(b+2,q)))}
    else if(e.type==='pointerup'){const t=e.target.closest('.it');if(t){const i=+t.dataset.i;i===at?open(items[i],t.querySelector('.in')):api.to(i)}}};
  box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
  box.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();api.step(d*side())}else if(e.key==='Enter'||e.key===' '){e.preventDefault();open(items[at],api.mid())}});
  let acc=0,lock=0;box.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();const t=e.timeStamp;if(t<lock)return;acc+=e.deltaX;if(Math.abs(acc)>40){api.step(Math.sign(acc)*side());acc=0;lock=t+420}},{passive:false});
  new ResizeObserver(size).observe(box);new IntersectionObserver(e=>box.classList.toggle('rest',!e[e.length-1].isIntersecting)).observe(box);
  return api};

/* ---------- small movements ---------- */
const EASE='cubic-bezier(.2,.8,.2,1)';
// words leave upwards behind an edge, and the new ones come from below
const swap=(el,html,dir=1)=>{const old=[...el.children],s=document.createElement('span');s.innerHTML=html;if(!dir||calm||!old.length){el.replaceChildren(s);return}
  old.slice(0,-1).forEach(o=>o.remove());const o=old[old.length-1];o.getAnimations().forEach(a=>a.cancel());o.animate([{transform:'none',opacity:1},{transform:'translateY(-105%)',opacity:.2}],{duration:230,easing:'ease-in',fill:'forwards'}).onfinish=()=>o.remove();
  s.animate([{transform:'translateY(105%)'},{transform:'none'}],{duration:520,delay:150,easing:EASE,fill:'backwards'});el.append(s)};
// something that was at one place on the screen moves to its new place
const from=(el,r,ms=620)=>{if(calm||!el||!r)return;const q=el.getBoundingClientRect();if(!q.width||!r.width)return;el.animate([{transformOrigin:'0 0',transform:`translate(${r.left-q.left}px,${r.top-q.top}px) scale(${r.width/q.width})`},{transformOrigin:'0 0',transform:'none'}],{duration:ms,easing:'cubic-bezier(.3,.75,.2,1)'})};
const box=e=>e?.getBoundingClientRect();
const rise=(el,i=0)=>calm||el.animate([{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],{duration:520,delay:i*45,easing:EASE,fill:'backwards'});

/* ---------- the cart ---------- */
let cart={};try{const o=JSON.parse(localStorage.getItem('gift-cart')||'{}');for(const id in o)if(find(id)&&o[id]>0)cart[id]=Math.min(99,Math.floor(o[id]))}catch{}
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0);
// colours are set from here, because the page's security rules refuse style attributes
const hue=e=>e.querySelectorAll('[data-c]').forEach(x=>x.style.setProperty('--c',x.dataset.c));
const badges=()=>{const n=count();document.querySelectorAll('.bagb').forEach(b=>{b.querySelector('em').textContent=n||'';b.classList.toggle('has',n>0);b.setAttribute('aria-label',w('cart')+(n?` (${n})`:''))});
  document.querySelectorAll('[data-add]').forEach(b=>{const q=cart[b.dataset.add]||0;b.classList.toggle('in-c',q>0);const t=b.querySelector('em');if(t)t.textContent=q||''})};
const setQ=(id,q)=>{if(q>0)cart[id]=Math.min(99,q);else delete cart[id];try{localStorage.setItem('gift-cart',JSON.stringify(cart))}catch{}badges();if($('bag').classList.contains('up'))list()};
// the product flies to the cart in the corner
const fly=(r,p)=>{const b=[...document.querySelectorAll('.bagb')].filter(x=>x.offsetWidth).pop(),t=box(b);const bump=()=>calm||b.animate([{transform:'none'},{transform:'scale(1.16)'},{transform:'none'}],{duration:340,easing:'ease-out'});if(calm||!r||!t)return bump();
  const x=document.createElement('div'),y=document.createElement('img');x.className='fly';x.append(y);y.src=src(p,'-s');const s=Math.min(r.width,260);x.style.cssText=`left:${r.left+r.width/2-s/2}px;top:${r.top+r.height/2-s/2}px;width:${s}px;height:${s}px`;document.body.append(x);
  const dx=t.left+t.width/2-r.left-r.width/2,dy=t.top+t.height/2-r.top-r.height/2,o={duration:720,fill:'forwards'};
  x.animate([{transform:'none'},{transform:`translateX(${dx}px)`}],{...o,easing:'cubic-bezier(.45,.05,.6,1)'});y.animate([{transform:'none',opacity:1},{transform:`translateY(${dy}px) scale(.1)`,opacity:.7}],{...o,easing:'cubic-bezier(.5,-.25,.7,1)'}).onfinish=()=>{x.remove();bump()}};
const add=(p,q,r)=>{setQ(p.id,(cart[p.id]||0)+q);fly(r,p);$('live').textContent='';setTimeout(()=>$('live').textContent=p.n[k]+': '+w('added'),30)};

/* ---------- both views ---------- */
const sec=$('products'),grid=$('gd'),main=ring($('row'),{change(p,d,i){swap($('nm'),esc(p.n[k]),d);swap($('sb'),`${esc(p.b[k])}<i></i>${price(p)}`,d);$('cnt').innerHTML=`<b>${i+1}</b> / ${type.items.length}`;$('bar').style.transform=`scaleX(${(i+1)/type.items.length})`;$('addb').dataset.add=p.id;$('addb').classList.toggle('in-c',!!cart[p.id]);subs()},open:(p,el)=>openP(p,el)});
const subs=()=>{document.querySelectorAll('#sub button').forEach(b=>b.toggleAttribute('data-on',view==='show'&&b.dataset.p===main.item?.id))};
const tabs=()=>{$('tb').innerHTML=types.map(t=>`<button role="tab" id="${t.id}" aria-controls="panel" aria-selected="${t===type}" tabindex="${t===type?0:-1}">${t.n[k]}</button>`).join('');$('tb').setAttribute('aria-label',w('types'));
  $('sub').innerHTML=type.items.map(p=>`<button data-p="${p.id}">${p.n[k]}</button>`).join('')};
const cards=()=>{grid.innerHTML=type.items.map(p=>`<article data-p="${p.id}" data-c="${p.tint||'#e8c9a0'}"><div class="pc"><button class="op" aria-label="${esc(p.n[k])}"></button>${p.top?`<span class="t">${w('top')}</span>`:''}<div class="im"><img src="${src(p,'-s')}" srcset="${p.own?'':`${src(p,'-s')} 440w, ${src(p)} 880w`}" sizes="(max-width:600px) 46vw, 300px" width="440" height="440" alt="" draggable="false" decoding="async"></div><button class="pl" data-add="${p.id}" aria-label="${esc(w('add')+': '+p.n[k])}">${icon('plus')}<em></em></button></div><div class="tx"><b>${p.n[k]}</b><span>${price(p)}</span><small>${p.b[k]}</small></div></article>`).join('');hue(grid);badges()};
const paint=()=>{sec.dataset.view=view;document.querySelectorAll('.vw button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===view))};
// change the view: each picture moves from its old place to its new one
const look=v=>{if(v===view)return;const old={},now=main.item,i=main.i;if(view==='show')main.seen().forEach(([id,e])=>old[id]=box(e));else grid.querySelectorAll('article').forEach(a=>{const r=box(a.querySelector('.im'));if(r.bottom>0&&r.top<innerHeight)old[a.dataset.p]=r});
  view=v;try{localStorage.setItem('fbs-view',v)}catch{}paint();const top=sec.getBoundingClientRect().top;if(top<0)scrollTo({top:scrollY+top-76,behavior:'instant'});
  if(v==='grid'){grid.querySelectorAll('article').forEach((a,j)=>{const r=old[a.dataset.p];if(r){from(a.querySelector('.im'),r,680);calm||[a.querySelector('.pl'),a.querySelector('.tx')].forEach(x=>x.animate([{opacity:0},{opacity:0},{opacity:1}],{duration:640}));a.style.zIndex=2;setTimeout(()=>a.style.zIndex='',700)}else rise(a,j)})}
  else{main.size();main.seen().forEach(([id,e])=>old[id]?from(e,old[id],680):calm||e.animate([{opacity:0},{opacity:1}],{duration:500}));rise($('info'),2)}subs()};
const pick=(t,i=0)=>{if(t===type)return;type=t;const fill=()=>{tabs();cards();main.set(t.items,i);subs()};if(calm){fill();return}
  const a=view==='show'?$('row'):grid;a.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.96)'}],{duration:170,easing:'ease-in',fill:'forwards'}).onfinish=e=>{fill();e.target.cancel();if(view==='show')a.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:480,easing:EASE});else grid.querySelectorAll('article').forEach(rise)};
  document.querySelectorAll('#tb button').forEach(b=>b.setAttribute('aria-selected',b.id===t.id))};
$('tb').onclick=e=>{const b=e.target.closest('button');if(b)pick(types.find(t=>t.id===b.id))};
$('tb').onkeydown=e=>{const d={ArrowDown:1,ArrowRight:root.dir==='rtl'?-1:1,ArrowUp:-1,ArrowLeft:root.dir==='rtl'?1:-1}[e.key];if(d){e.preventDefault();const t=types[(types.indexOf(type)+d+types.length)%types.length];pick(t);setTimeout(()=>$(t.id).focus(),calm?0:190)}};
$('sub').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=find(b.dataset.p);view==='show'?main.to(type.items.indexOf(p)):openP(p,grid.querySelector(`[data-p=${p.id}] .im`))};
document.querySelectorAll('.vw button').forEach(b=>b.onclick=()=>look(b.dataset.v));
$('go-p').onclick=()=>main.step(-1);$('go-n').onclick=()=>main.step(1);$('more').onclick=()=>openP(main.item,main.mid());$('addb').onclick=()=>add(main.item,1,box(main.mid()));
grid.onclick=e=>{const a=e.target.closest('article');if(!a)return;const p=find(a.dataset.p),m=a.querySelector('.im');if(e.target.closest('.pl'))add(p,1,box(m));else if(e.target.closest('.op'))openP(p,m)};
// links in the menu that name a type
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]'),t=a&&types.find(t=>'#'+t.id===a.getAttribute('href'));if(t){e.preventDefault();pick(t);sec.scrollIntoView()}});
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();main.wake()}},{rootMargin:'700px'}).observe(sec);

/* ---------- windows over the page: one product, and the cart ---------- */
const under=()=>[...document.body.children].filter(e=>!['pd','bag','bsh','live'].includes(e.id)&&!/SCRIPT|NOSCRIPT/.test(e.tagName)&&!e.matches('.fly,.sprite'));
const hold=()=>{const a=$('pd').classList.contains('up'),b=$('bag').classList.contains('up'),on=a||b;if(on&&!document.body.classList.contains('lock')){const g=innerWidth-root.clientWidth;document.body.style.paddingRight=g?g+'px':''}if(!on)document.body.style.paddingRight='';document.body.classList.toggle('lock',on);under().forEach(e=>e.inert=on);$('pd').inert=b||!a;$('bag').inert=!b};
const pd=$('pd');let cur=null,qty=1,pushed=false,was=null;
const second=ring($('row2'),{change(p,d){cur=p;qty=1;body(d);if(pd.classList.contains('up')&&d)history.replaceState(history.state,'','#p-'+p.id)},open(){pd.scrollTo({top:$('pi').offsetTop-90,behavior:calm?'auto':'smooth'})}});
const body=d=>{const p=cur;swap($('pn'),`${esc(p.n[k])} <s>${p.t.n[k]}</s>`,d);swap($('pb'),esc(p.b[k]),d);swap($('pp'),price(p),d);$('pq').textContent=qty;$('padd').dataset.add=p.id;
  $('ph').innerHTML=(p.own?['']:['-2','-3']).map((s,i)=>`<figure class="f${i}" data-c="${p.tint||'#e8c9a0'}"><img src="${src(p,s)}" width="900" height="900" alt="" loading="lazy" decoding="async"></figure>`).join('');
  hue($('ph'));
  $('pa').innerHTML=(p.about?`<p>${p.about[k]}</p>`:'')+`<dl><dt>${w('brand')}</dt><dd>${p.brand?p.brand[k]:p.b[k]}</dd></dl>`+['ship','how'].map((n,i)=>`<details${i?'':' open'}><summary>${w(n)}${icon('plus')}</summary><p>${w(n+'T')}</p></details>`).join('');
  if(d&&!calm)$('ph').querySelectorAll('figure').forEach(rise)};
const openP=(p,el,quiet)=>{const r=box(el);was=document.activeElement;if(pd.classList.contains('up')){second.to(second.item.t.items.indexOf(p));return}
  pd.classList.add('up');pd.scrollTop=0;fade();second.wake();second.set(p.t.items,p.t.items.indexOf(p));hold();if(el)el.style.visibility='hidden';
  if(!quiet){pushed=true;history.pushState({p:p.id},'','#p-'+p.id)}
  from(second.mid(),r,700);if(!calm){pd.animate([{backgroundColor:'#faf6f300'},{backgroundColor:'#faf6f3'}],{duration:380,easing:'ease-out'});[...$('row2').children].forEach((e,i)=>i===second.i||e.animate([{opacity:0},{opacity:0},{opacity:e.style.opacity}],{duration:900}));[$('ptop'),$('ptt'),$('buy'),$('pa'),$('ph')].forEach((e,i)=>rise(e,3+i))}
  setTimeout(()=>{if(el)el.style.visibility=''},calm?0:60);$('pback').focus({preventScroll:true})};
const closeP=()=>{if(!pd.classList.contains('up'))return;const p=second.item,r=pd.scrollTop<innerHeight*.5?box(second.mid()):null;if(p.t!==type){type=p.t;tabs();cards();main.set(type.items,type.items.indexOf(p))}else main.jump(type.items.indexOf(p));
  const end=()=>{pd.classList.remove('up','out');hold();was?.isConnected&&was.focus({preventScroll:true})};
  if(calm)return end();pd.classList.add('out');const to=view==='show'?main.mid():grid.querySelector(`[data-p=${p.id}] .im`),q=box(to);if(r&&q&&q.bottom>0&&q.top<innerHeight){const a=second.mid(),o=box(a);a.animate([{transformOrigin:'0 0',transform:'none'},{transformOrigin:'0 0',transform:`translate(${q.left-o.left}px,${q.top-o.top}px) scale(${q.width/o.width})`}],{duration:440,easing:'cubic-bezier(.4,.1,.2,1)',fill:'forwards'})}setTimeout(end,430)};
const fade=()=>{const q=Math.min(1,pd.scrollTop/($('row2').offsetHeight*.75||1));$('row2').style.opacity=1-q*.82;$('row2').style.transform=`translate3d(0,${(pd.scrollTop*.45).toFixed(1)}px,0)`;pd.classList.toggle('dn',q>.5)};
pd.addEventListener('scroll',fade,{passive:true});
const leave=()=>{if(pushed)history.back();else{history.replaceState(null,'',location.pathname+location.search);closeP()}};
$('pback').onclick=leave;$('plogo').onclick=e=>{e.preventDefault();leave()};
addEventListener('popstate',()=>{const p=location.hash.startsWith('#p-')&&find(location.hash.slice(3));if(p)pd.classList.contains('up')?second.to(p.t.items.indexOf(p)):openP(p,null,true);else{pushed=false;closeP()}});
$('pq-').onclick=()=>{qty=Math.max(1,qty-1);$('pq').textContent=qty};$('pq+').onclick=()=>{qty=Math.min(99,qty+1);$('pq').textContent=qty};$('padd').onclick=()=>{add(cur,qty,pd.scrollTop<innerHeight*.45?box(second.mid()):box($('padd')));qty=1;$('pq').textContent=1};

let bagFrom=null,sent=false;
const list=()=>{const ids=Object.keys(cart),b=$('items'),has=ids.length>0;$('bag').classList.toggle('none',!has);if(!has)sent=false;$('bag').classList.toggle('sent',sent);
  b.innerHTML=has?ids.map(id=>{const p=find(id);return `<li data-p="${id}"><span class="th" data-c="${p.tint||'#e8c9a0'}"><img src="${src(p,'-s')}" width="88" height="88" alt=""></span><div><b>${p.n[k]}</b><small>${p.b[k]}</small><small class="pr">${price(p)}</small></div><div class="q"><button data-d="-1" aria-label="${w('less')}">${icon('minus')}</button><output>${cart[id]}</output><button data-d="1" aria-label="${w('plus')}">${icon('plus')}</button></div></li>`}).join(''):'';
  hue(b);const open=ids.some(id=>!find(id).price),sum=ids.reduce((a,id)=>a+(find(id).price||0)*cart[id],0);$('sum').innerHTML=open?w('sumAsk'):`<b>${w('sum')}</b><b><bdi>${num(sum)} ${w('cur')}</bdi></b>`;$('sum').classList.toggle('no',open)};
const bag=on=>{if(on)bagFrom=document.activeElement;sent=false;$('bag').classList.toggle('up',on);$('bsh').classList.toggle('up',on);if(on)list();hold();on?$('bx').focus({preventScroll:true}):bagFrom?.isConnected&&bagFrom.focus({preventScroll:true})};
document.querySelectorAll('.bagb').forEach(b=>b.onclick=()=>bag(true));$('bx').onclick=$('bsh').onclick=()=>bag(false);
$('items').onclick=e=>{const b=e.target.closest('[data-d]');if(b){const id=b.closest('li').dataset.p,d=b.dataset.d;setQ(id,cart[id]+ +d);($('items').querySelector(`[data-p=${id}] [data-d="${d}"]`)||$('bx')).focus()}};
$('blook').onclick=()=>{bag(false);if(pd.classList.contains('up'))leave();sec.scrollIntoView()};
$('bclr').onclick=()=>{cart={};setQ('',0);$('bx').focus()};
addEventListener('keydown',e=>{if(e.key==='Escape'){if($('bag').classList.contains('up'))bag(false);else if(pd.classList.contains('up'))leave()}
  // Tab stays inside the open window
  const o=$('bag').classList.contains('up')?$('bag'):pd.classList.contains('up')?pd:null;if(e.key==='Tab'&&o){const f=[...o.querySelectorAll('button,a[href],input,textarea,summary,[tabindex="0"]')].filter(x=>x.offsetWidth),a=document.activeElement;if(e.shiftKey?a===f[0]:a===f[f.length-1]){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}});
// the order is written as a WhatsApp message; nothing is sent until the customer presses send there
const digits=s=>s.replace(/[٠-٩۰-۹]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)>=0?'٠١٢٣٤٥٦٧٨٩'.indexOf(c):'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[^\d+]/g,'');
$('order').onsubmit=e=>{e.preventDefault();const f=e.target.elements,ok=(n,good,m)=>{const er=$('e-'+n);er.textContent=good?'':w(m);f[n].setAttribute('aria-invalid',!good);return good};
  const ph=digits(f.phone.value),r=[ok('name',f.name.value.trim().length>1,'eName'),ok('phone',/^\+?\d{10,15}$/.test(ph),'ePhone'),ok('addr',f.addr.value.trim().length>2,'eAddr')],bad=['name','phone','addr'][r.indexOf(false)];if(bad){f[bad].focus();return}
  const ids=Object.keys(cart),sum=ids.every(id=>find(id).price)?ids.reduce((a,id)=>a+find(id).price*cart[id],0):0;
  const m=[w('hello'),'',...ids.map(id=>{const p=find(id);return `• ${cart[id]} × ${p.n[k]} (${p.b[k]})${p.price?' = '+num(p.price*cart[id])+' '+w('cur'):''}`}),...(sum?['',`${w('sum')}: ${num(sum)} ${w('cur')}`]:[]),'',`${w('name')}: ${f.name.value.trim()}`,`${w('phone')}: ${ph}`,`${w('addr')}: ${f.addr.value.trim()}`,...(f.note.value.trim()?[f.note.value.trim()]:[])].join('\n');
  open(`https://wa.me/${shop.whatsapp.replace(/\D/g,'').replace(/^0/,'964')}?text=${encodeURIComponent(m)}`,'_blank','noopener');sent=true;list()};
$('order').addEventListener('input',e=>{const er=$('e-'+e.target.name);if(er&&er.textContent){er.textContent='';e.target.removeAttribute('aria-invalid')}});

/* ---------- language ---------- */
window.shopLang=n=>{k=n;document.querySelectorAll('[data-w]').forEach(e=>e.textContent=w(e.dataset.w));document.querySelectorAll('[data-wl]').forEach(e=>{e.setAttribute('aria-label',w(e.dataset.wl));if(e.closest('.vw'))e.title=w(e.dataset.wl)});
  const i=Math.max(0,main.i);tabs();cards();paint();main.set(type.items,i);if(pd.classList.contains('up'))second.set(cur.t.items,cur.t.items.indexOf(cur));if($('bag').classList.contains('up'))list();badges();subs();
  if(!window.shopLang.done){window.shopLang.done=1;const p=location.hash.startsWith('#p-')&&find(location.hash.slice(3));if(p)openP(p,null,true)}};
hold();
}
