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
 choose:['جۆرێک هەڵبژێرە','Choose a type','اختار النوع'],oneS:['یەک یەک','One','واحد'],gridS:['هەموو','All','الكل'],items:['دانە','items','قطعة'],kinds:['بەرهەم','products','منتجات'],see:['داواکارییەکەت ببینە','See your order','شوف طلبك'],put:['زیادکردن','Add','ضيف'],
 none:['سەبەتەکەت بەتاڵە.','Your cart is empty.','سلتك فارغة.'],look:['بەرهەمەکان ببینە','See the products','شوف المنتجات'],sum:['کۆی گشتی','Total','المجموع'],sumAsk:['نرخ و کۆی گشتیت لە واتساپ پێ دەڵێین.','We tell you the price and the total on WhatsApp.','السعر والمجموع نگولهم إلك بالواتساب.'],
 you:['زانیاری تۆ','Your details','معلوماتك'],name:['ناو','Name','الاسم'],phone:['ژمارەی مۆبایل','Phone number','رقم الموبايل'],where:['بۆ کوێی بهێنین؟','Where do we bring it?','وين نوصّله؟'],geo:['لۆکەیشنی خۆم بنێرە','Use my location','استخدم موقعي'],geoBusy:['لۆکەیشنەکەت دەدۆزینەوە…','Finding your location…','دنلگي موقعك…'],geoOk:['لۆکەیشنەکەت زیادکرا','Your location is added','انضاف موقعك'],geoSee:['لەسەر نەخشە ببینە','See it on the map','شوفه عالخريطة'],geoDel:['سڕینەوەی لۆکەیشن','Remove the location','حذف الموقع'],
 geoNo:['مۆبایلەکەت ڕێگەی بە لۆکەیشن نەدا. ناونیشانەکەت لە خوارەوە بنووسە.','Your phone did not allow the location. Write your address below.','موبايلك ما سمح بالموقع. اكتب عنوانك جوّه.'],geoBad:['لۆکەیشنەکە نەدۆزرایەوە. دووبارە هەوڵ بدەرەوە یان ناونیشانەکەت بنووسە.','We could not find the location. Try again or write your address.','ما لگينا الموقع. حاول مرة ثانية لو اكتب عنوانك.'],geoFar:['لۆکەیشنەکە زۆر ورد نییە. شوێنێکی نزیک لە خوارەوە بنووسە.','The location is not very exact. Write a nearby place below.','الموقع مو دقيق كلش. اكتب مكان قريب جوّه.'],
 addr:['یان ناونیشانەکەت بنووسە','Or write your address','لو اكتب عنوانك'],addr2:['شوێنێکی نزیک (ئارەزوومەندانە)','A nearby place (optional)','مكان قريب (اختياري)'],addrR:['ناونیشان','Address','العنوان'],loc:['لۆکەیشن','Location','الموقع'],note:['تێبینییەک زیاد بکە','Add a note','ضيف ملاحظة'],noteR:['تێبینی','Note','ملاحظة'],send:['ناردنی داواکاری بە واتساپ','Send the order on WhatsApp','دز الطلب بالواتساب'],
 left:['ژمارەی ماوە: ','Digits left: ','أرقام باقية: '],over:['ژمارەکە زیادەی تێدایە.','There are too many digits.','الرقم بيه زيادة.'],
 eName:['ناوەکەت بنووسە.','Write your name.','اكتب اسمك.'],ePhone:['ژمارەی مۆبایلەکەت تەواو نییە. نموونە: 0750 123 4567','The phone number is not complete. Example: 0750 123 4567','رقم الموبايل ناقص. مثال: 0750 123 4567'],eAddr:['لۆکەیشنەکەت بنێرە یان ناونیشانەکەت بنووسە.','Send your location or write your address.','دز موقعك لو اكتب عنوانك.'],
 rec:['وەسڵی داواکاری','Order receipt','وصل الطلب'],no:['ژمارەی وەسڵ','Receipt number','رقم الوصل'],date:['بەروار','Date','التاريخ'],del:['گەیاندن','Delivery','التوصيل'],sent:['وەسڵەکەت ئامادەیە. لە واتساپ تەنها دوگمەی ناردن دابگرە.','Your receipt is ready. In WhatsApp, just press send.','وصلك جاهز. بالواتساب بس دوس إرسال.'],again:['کردنەوەی واتساپ','Open WhatsApp again','افتح الواتساب'],clear:['داواکاری نوێ','New order','طلب جديد']};
let k=1,view='show';try{if(localStorage.getItem('fbs-view')==='grid')view='grid'}catch{}
const w=n=>W[n][k],icon=(n,c='')=>`<svg class="i ${c}" aria-hidden="true"><use href="#${n}"/></svg>`,esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const all=types.flatMap(t=>t.items.map(p=>Object.assign(p,{t}))),find=id=>all.find(p=>p.id===id);
// pictures of a product: big, small, soft, and two more for its own page. A product with own:1 has only NAME.webp
const V='?v=12',src=(p,s='')=>`img/p/${p.id}${p.own?'':s}.webp${V}`;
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
const total=()=>{const ids=Object.keys(cart);return ids.every(id=>find(id).price)?ids.reduce((a,id)=>a+find(id).price*cart[id],0):0},money=n=>`<bdi>${num(n)} ${w('cur')}</bdi>`;
const badges=()=>{const n=count(),t=total();document.querySelectorAll('.bagb').forEach(b=>{b.querySelector('em').textContent=n||'';b.classList.toggle('has',n>0);b.setAttribute('aria-label',w('cart')+(n?` (${n})`:''))});
  document.querySelectorAll('[data-add]').forEach(b=>{const q=cart[b.dataset.add]||0,e=b.querySelector('em');if(e)e.textContent=q||''});
  document.querySelectorAll('.qs').forEach(b=>{const q=cart[b.dataset.q]||0;b.classList.toggle('on',q>0);b.children[0].disabled=!q;b.children[1].textContent=q||''});
  $('obar').classList.toggle('has',n>0);$('obar').querySelector('.oc').textContent=n;$('obar').querySelector('b').innerHTML=t?money(t):''};
const setQ=(id,q)=>{if(q>0)cart[id]=Math.min(99,q);else delete cart[id];try{localStorage.setItem('gift-cart',JSON.stringify(cart))}catch{}badges();if($('bag').classList.contains('up'))list()};
// the product flies to the cart in the corner
const fly=(r,p)=>{const b=[...document.querySelectorAll('.bagb')].filter(x=>x.offsetWidth).pop(),t=box(b);const bump=()=>calm||b.animate([{transform:'none'},{transform:'scale(1.16)'},{transform:'none'}],{duration:340,easing:'ease-out'});if(calm||!r||!t)return bump();
  const x=document.createElement('div'),y=document.createElement('img');x.className='fly';x.append(y);y.src=src(p,'-s');const s=Math.min(r.width,260);x.style.cssText=`left:${r.left+r.width/2-s/2}px;top:${r.top+r.height/2-s/2}px;width:${s}px;height:${s}px`;document.body.append(x);
  const dx=t.left+t.width/2-r.left-r.width/2,dy=t.top+t.height/2-r.top-r.height/2,o={duration:720,fill:'forwards'};
  x.animate([{transform:'none'},{transform:`translateX(${dx}px)`}],{...o,easing:'cubic-bezier(.45,.05,.6,1)'});y.animate([{transform:'none',opacity:1},{transform:`translateY(${dy}px) scale(.1)`,opacity:.7}],{...o,easing:'cubic-bezier(.5,-.25,.7,1)'}).onfinish=()=>{x.remove();bump()}};
const add=(p,q,r)=>{setQ(p.id,(cart[p.id]||0)+q);fly(r,p);$('live').textContent='';setTimeout(()=>$('live').textContent=p.n[k]+': '+w('added'),30)};

/* ---------- both views ---------- */
const sec=$('products'),grid=$('gd'),main=ring($('row'),{change(p,d,i){swap($('nm'),esc(p.n[k]),d);swap($('sb'),`${esc(p.b[k])}<i></i><b>${price(p)}</b>`,d);$('cnt').innerHTML=`<b>${i+1}</b> / ${type.items.length}`;$('bar').style.transform=`scaleX(${(i+1)/type.items.length})`;$('addb').dataset.add=p.id;$('addb').querySelector('em').textContent=cart[p.id]||''},open:(p,el)=>openP(p,el)});
const tabs=()=>{$('tb').innerHTML=types.map(t=>`<button role="tab" id="${t.id}" aria-controls="panel" aria-selected="${t===type}" tabindex="${t===type?0:-1}"><img src="${src(t.items[0],'-s')}" width="88" height="88" alt="" draggable="false"><span><b>${t.n[k]}</b><small>${t.items.length} ${w('kinds')}</small></span></button>`).join('')};
// plus and minus for one product. At zero it is only a plus
const stepper=p=>`<div class="qs" data-q="${p.id}"><button type="button" data-d="-1" aria-label="${esc(w('less')+': '+p.n[k])}">${icon('minus')}</button><output></output><button type="button" data-d="1" aria-label="${esc(w('add')+': '+p.n[k])}">${icon('plus')}<span>${w('put')}</span></button></div>`;
const quick=()=>{$('ql').innerHTML=types.map(t=>`<div class="qg"><h3>${t.n[k]}</h3>${t.items.map(p=>`<div class="qc" data-p="${p.id}"><button class="qi" type="button" data-c="${p.tint||'#e8c9a0'}" aria-label="${esc(w('more')+': '+p.n[k])}"><span class="im"><img src="${src(p,'-s')}" width="96" height="96" alt="" loading="lazy" decoding="async"></span></button><div><b>${p.n[k]}</b><small>${p.b[k]}</small><strong>${price(p)}</strong></div>${stepper(p)}</div>`).join('')}</div>`).join('');hue($('ql'));badges()};
const cards=()=>{grid.innerHTML=type.items.map(p=>`<article data-p="${p.id}" data-c="${p.tint||'#e8c9a0'}"><div class="pc"><button class="op" aria-label="${esc(p.n[k])}"></button>${p.top?`<span class="t">${w('top')}</span>`:''}<div class="im"><img src="${src(p,'-s')}" srcset="${p.own?'':`${src(p,'-s')} 440w, ${src(p)} 880w`}" sizes="(max-width:600px) 46vw, 300px" width="440" height="440" alt="" draggable="false" decoding="async"></div>${stepper(p)}</div><div class="tx"><b>${p.n[k]}</b><span>${price(p)}</span><small>${p.b[k]}</small></div></article>`).join('');hue(grid);badges()};
const paint=()=>{sec.dataset.view=view;document.querySelectorAll('.vw button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===view))};
// change the view: each picture moves from its old place to its new one
const look=v=>{if(v===view)return;const old={},now=main.item,i=main.i;if(view==='show')main.seen().forEach(([id,e])=>old[id]=box(e));else grid.querySelectorAll('article').forEach(a=>{const r=box(a.querySelector('.im'));if(r.bottom>0&&r.top<innerHeight)old[a.dataset.p]=r});
  view=v;try{localStorage.setItem('fbs-view',v)}catch{}paint();const top=sec.getBoundingClientRect().top;if(top<0)scrollTo({top:scrollY+top-76,behavior:'instant'});
  if(v==='grid'){grid.querySelectorAll('article').forEach((a,j)=>{const r=old[a.dataset.p];if(r){from(a.querySelector('.im'),r,680);calm||[a.querySelector('.qs'),a.querySelector('.tx')].forEach(x=>x.animate([{opacity:0},{opacity:0},{opacity:1}],{duration:640}));a.style.zIndex=2;setTimeout(()=>a.style.zIndex='',700)}else rise(a,j)})}
  else{main.size();main.seen().forEach(([id,e])=>old[id]?from(e,old[id],680):calm||e.animate([{opacity:0},{opacity:1}],{duration:500}));rise($('info'),2)}};
const pick=(t,i=0)=>{if(t===type)return;type=t;const fill=()=>{tabs();cards();main.set(t.items,i)};if(calm){fill();return}
  const a=view==='show'?$('row'):grid;a.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.96)'}],{duration:170,easing:'ease-in',fill:'forwards'}).onfinish=e=>{fill();e.target.cancel();if(view==='show')a.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:480,easing:EASE});else grid.querySelectorAll('article').forEach(rise)};
  document.querySelectorAll('#tb button').forEach(b=>b.setAttribute('aria-selected',b.id===t.id))};
$('tb').onclick=e=>{const b=e.target.closest('button');if(b)pick(types.find(t=>t.id===b.id))};
$('tb').onkeydown=e=>{const d={ArrowDown:1,ArrowRight:root.dir==='rtl'?-1:1,ArrowUp:-1,ArrowLeft:root.dir==='rtl'?1:-1}[e.key];if(d){e.preventDefault();const t=types[(types.indexOf(type)+d+types.length)%types.length];pick(t);setTimeout(()=>$(t.id).focus(),calm?0:190)}};
document.querySelectorAll('.vw button').forEach(b=>b.onclick=()=>look(b.dataset.v));
$('go-p').onclick=()=>main.step(-1);$('go-n').onclick=()=>main.step(1);$('more').onclick=()=>openP(main.item,main.mid());$('addb').onclick=()=>add(main.item,1,box(main.mid()));
grid.onclick=e=>{const a=e.target.closest('article');if(!a)return;const p=find(a.dataset.p),m=a.querySelector('.im');if(e.target.closest('.op'))openP(p,m)};
document.addEventListener('click',e=>{const b=e.target.closest('.qs button');if(b){const q=b.parentNode,p=find(q.dataset.q);if(+b.dataset.d>0)add(p,1,box(q.closest('[data-p]').querySelector('.im')));else{setQ(p.id,(cart[p.id]||0)-1);if(!cart[p.id])q.children[2].focus({preventScroll:true})}}
  const o=e.target.closest('.qi');if(o)openP(find(o.parentNode.dataset.p),o.querySelector('.im'))});
new IntersectionObserver(e=>$('obar').classList.toggle('here',e[e.length-1].isIntersecting),{rootMargin:'-35% 0px -20% 0px'}).observe($('quick'));
// links in the menu that name a type
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]'),t=a&&types.find(t=>'#'+t.id===a.getAttribute('href'));if(t){e.preventDefault();pick(t);sec.scrollIntoView()}});
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();main.wake()}},{rootMargin:'700px'}).observe(sec);

/* ---------- windows over the page: one product, and the cart ---------- */
const under=()=>[...document.body.children].filter(e=>!['pd','bag','bsh','live'].includes(e.id)&&!/SCRIPT|NOSCRIPT/.test(e.tagName)&&!e.matches('.fly,.sprite'));
const hold=()=>{const a=$('pd').classList.contains('up'),b=$('bag').classList.contains('up'),on=a||b;if(on&&!document.body.classList.contains('lock')){const g=innerWidth-root.clientWidth;document.body.style.paddingRight=g?g+'px':''}if(!on)document.body.style.paddingRight='';document.body.classList.toggle('lock',on);under().forEach(e=>e.inert=on);$('pd').inert=b||!a;$('bag').inert=!b};
const pd=$('pd');let home='',cur=null,qty=1,pushed=false,was=null;
const second=ring($('row2'),{change(p,d){cur=p;qty=1;body(d);if(pd.classList.contains('up')&&d)history.replaceState(history.state,'','#p-'+p.id)},open(){pd.scrollTo({top:$('pi').offsetTop-90,behavior:calm?'auto':'smooth'})}});
const body=d=>{const p=cur;swap($('pn'),`${esc(p.n[k])} <s>${p.t.n[k]}</s>`,d);swap($('pb'),esc(p.b[k]),d);swap($('pp'),price(p),d);$('pq').textContent=qty;$('padd').dataset.add=p.id;
  $('ph').innerHTML=(p.own?['']:['-2','-3']).map((s,i)=>`<figure class="f${i}" data-c="${p.tint||'#e8c9a0'}"><img src="${src(p,s)}" width="900" height="900" alt="" loading="lazy" decoding="async"></figure>`).join('');
  hue($('ph'));
  $('pa').innerHTML=(p.about?`<p>${p.about[k]}</p>`:'')+`<dl><dt>${w('brand')}</dt><dd>${p.brand?p.brand[k]:p.b[k]}</dd></dl>`+['ship','how'].map((n,i)=>`<details${i?'':' open'}><summary>${w(n)}${icon('plus')}</summary><p>${w(n+'T')}</p></details>`).join('');
  if(d&&!calm)$('ph').querySelectorAll('figure').forEach(rise)};
const openP=(p,el,quiet)=>{const r=box(el);was=document.activeElement;home=el?.closest('#ql')?'list':'shop';if(pd.classList.contains('up')){second.to(second.item.t.items.indexOf(p));return}
  pd.classList.add('up');pd.scrollTop=0;fade();second.wake();second.set(p.t.items,p.t.items.indexOf(p));hold();if(el)el.style.visibility='hidden';
  if(!quiet){pushed=true;history.pushState({p:p.id},'','#p-'+p.id)}
  from(second.mid(),r,700);if(!calm){pd.animate([{backgroundColor:'#faf6f300'},{backgroundColor:'#faf6f3'}],{duration:380,easing:'ease-out'});[...$('row2').children].forEach((e,i)=>i===second.i||e.animate([{opacity:0},{opacity:0},{opacity:e.style.opacity}],{duration:900}));[$('ptop'),$('ptt'),$('buy'),$('pa'),$('ph')].forEach((e,i)=>rise(e,3+i))}
  setTimeout(()=>{if(el)el.style.visibility=''},calm?0:60);$('pback').focus({preventScroll:true})};
const closeP=()=>{if(!pd.classList.contains('up'))return;const p=second.item,r=pd.scrollTop<innerHeight*.5?box(second.mid()):null;if(p.t!==type){type=p.t;tabs();cards();main.set(type.items,type.items.indexOf(p))}else main.jump(type.items.indexOf(p));
  const end=()=>{pd.classList.remove('up','out');hold();was?.isConnected&&was.focus({preventScroll:true})};
  if(calm)return end();pd.classList.add('out');const to=home==='list'?$('ql').querySelector(`[data-p=${p.id}] .im`):view==='show'?main.mid():grid.querySelector(`[data-p=${p.id}] .im`),q=box(to);if(r&&q&&q.bottom>0&&q.top<innerHeight){const a=second.mid(),o=box(a);a.animate([{transformOrigin:'0 0',transform:'none'},{transformOrigin:'0 0',transform:`translate(${q.left-o.left}px,${q.top-o.top}px) scale(${q.width/o.width})`}],{duration:440,easing:'cubic-bezier(.4,.1,.2,1)',fill:'forwards'})}setTimeout(end,430)};
const fade=()=>{const q=Math.min(1,pd.scrollTop/($('row2').offsetHeight*.75||1));$('row2').style.opacity=1-q*.82;$('row2').style.transform=`translate3d(0,${(pd.scrollTop*.45).toFixed(1)}px,0)`;pd.classList.toggle('dn',q>.5)};
pd.addEventListener('scroll',fade,{passive:true});
const leave=()=>{if(pushed)history.back();else{history.replaceState(null,'',location.pathname+location.search);closeP()}};
$('pback').onclick=leave;$('plogo').onclick=e=>{e.preventDefault();leave()};
addEventListener('popstate',()=>{const p=location.hash.startsWith('#p-')&&find(location.hash.slice(3));if(p)pd.classList.contains('up')?second.to(p.t.items.indexOf(p)):openP(p,null,true);else{pushed=false;closeP()}});
$('pq-').onclick=()=>{qty=Math.max(1,qty-1);$('pq').textContent=qty};$('pq+').onclick=()=>{qty=Math.min(99,qty+1);$('pq').textContent=qty};$('padd').onclick=()=>{add(cur,qty,pd.scrollTop<innerHeight*.45?box(second.mid()):box($('padd')));qty=1;$('pq').textContent=1};

let bagFrom=null,sent=null,geo=null;
const form=$('order').elements,say=(id,t)=>{$(id).textContent=t};
const list=()=>{const ids=Object.keys(cart),b=$('items'),has=ids.length>0,B=$('bag').classList;B.toggle('none',!has&&!sent);B.toggle('sent',!!sent);say('bt',w(sent?'rec':'cart'));
  b.innerHTML=ids.map(id=>{const p=find(id),q=cart[id];return `<li data-p="${id}"><span class="th" data-c="${p.tint||'#e8c9a0'}"><img src="${src(p,'-s')}" width="88" height="88" alt=""></span><div><b>${p.n[k]}</b><small>${p.price?`<bdi>${q} × ${num(p.price)}</bdi>`:p.b[k]}</small><strong>${p.price?money(p.price*q):w('ask')}</strong></div><div class="q"><button type="button" data-d="-1" aria-label="${w('less')}">${icon('minus')}</button><output>${q}</output><button type="button" data-d="1" aria-label="${w('plus')}">${icon('plus')}</button></div></li>`}).join('');
  hue(b);const t=total();$('sum').innerHTML=!has?'':t?(shop.delivery?`<small>${w('del')}: ${money(shop.delivery)}</small>`:'')+`<span>${w('sum')} <small>(${count()} ${k===1&&count()===1?'item':w('items')})</small></span><b>${money(t+(shop.delivery||0))}</b>`:`<small>${w('sumAsk')}</small>`;place()};
const bag=on=>{if(on)bagFrom=document.activeElement;if(on)sent=null;$('bag').classList.toggle('up',on);$('bsh').classList.toggle('up',on);if(on)list();hold();on?$('bx').focus({preventScroll:true}):bagFrom?.isConnected&&bagFrom.focus({preventScroll:true})};
$('obar').onclick=()=>bag(true);document.querySelectorAll('.bagb').forEach(b=>b.onclick=()=>bag(true));$('bx').onclick=$('bsh').onclick=()=>bag(false);
$('items').onclick=e=>{const b=e.target.closest('[data-d]');if(b){const id=b.closest('li').dataset.p,d=b.dataset.d;setQ(id,cart[id]+ +d);($('items').querySelector(`[data-p=${id}] [data-d="${d}"]`)||$('bx')).focus()}};
$('blook').onclick=()=>{bag(false);if(pd.classList.contains('up'))leave();sec.scrollIntoView()};
$('bclr').onclick=()=>{cart={};sent=null;geo=null;form.note.value='';setQ('',0);$('bx').focus()};$('again').onclick=()=>sent&&open(sent,'_blank','noopener');
addEventListener('keydown',e=>{if(e.key==='Escape'){if($('bag').classList.contains('up'))bag(false);else if(pd.classList.contains('up'))leave()}
  // Tab stays inside the open window
  const o=$('bag').classList.contains('up')?$('bag'):pd.classList.contains('up')?pd:null;if(e.key==='Tab'&&o){const f=[...o.querySelectorAll('button,a[href],input,textarea,summary,[tabindex="0"]')].filter(x=>x.offsetWidth),a=document.activeElement;if(e.shiftKey?a===f[0]:a===f[f.length-1]){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}});
// The phone number: spaces, a missing 0, +964 or Arabic digits are all fine. It is put in order while it is written
const AR='٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹',digits=s=>s.replace(/[٠-٩۰-۹]/g,c=>AR.indexOf(c)%10).replace(/[^\d+]/g,'').replace(/(?!^)\+/g,'');
const abroad=d=>/^(\+|00)(?!9?$|96?$|964)/.test(d)&&d.length>3;
const local=s=>{let d=digits(s);if(abroad(d))return d;d=d.replace(/^(\+|00)/,'');if(/^9640?7/.test(d))d=d.slice(3);return /^7/.test(d)?'0'+d:d};
const pretty=d=>abroad(d)?d:[d.slice(0,4),d.slice(4,7),d.slice(7)].filter(Boolean).join(' '),goodPhone=d=>/^07\d{9}$/.test(d)||abroad(d)&&/^(\+|00)\d{9,15}$/.test(d);
const tidy=last=>{const f=form.phone,d=local(f.value),end=f.selectionStart===f.value.length,part=/^(\+|0{1,2}|9|96|964|9640)$/.test(digits(f.value).replace(/^\+(?=\d)/,''));if(d&&(last||end)&&!part){const v=pretty(d);if(v!==f.value)f.value=v}
  const ok=goodPhone(d),n=11-d.length;f.parentNode.classList.toggle('ok',ok);say('ptip',ok||abroad(d)||!/^07/.test(d)||d.length<5?'':n>0?w('left')+n:w('over'))};
form.phone.addEventListener('input',()=>tidy());form.phone.addEventListener('blur',()=>tidy(true));
// The place: one press asks the phone for it. Writing an address works too
const mapUrl=()=>`https://maps.google.com/?q=${geo.y},${geo.x}`;
const place=()=>{$('lo').classList.toggle('has',!!geo);say('al',w(geo?'addr2':'addr'));if(geo)$('gmap').href=mapUrl();else $('gmap').removeAttribute('href')};
const busy=on=>{$('lo').classList.toggle('busy',on);$('geo').disabled=on;$('geo').querySelector('span').textContent=w(on?'geoBusy':'geo')};
$('geo').onclick=()=>{say('gtip','');if(!navigator.geolocation){say('gtip',w('geoBad'));return}busy(true);
  const done=q=>{busy(false);geo={y:q.coords.latitude.toFixed(6),x:q.coords.longitude.toFixed(6)};say('gtip',q.coords.accuracy>250?w('geoFar'):'');say('e-addr','');form.addr.removeAttribute('aria-invalid');place()},no=e=>{busy(false);say('gtip',w(e.code===1?'geoNo':'geoBad'))};
  // first the exact place; if that takes too long, the near one
  navigator.geolocation.getCurrentPosition(done,e=>e.code===1?no(e):navigator.geolocation.getCurrentPosition(done,no,{timeout:12000,maximumAge:120000}),{enableHighAccuracy:true,timeout:12000,maximumAge:0})};
$('gdel').onclick=()=>{geo=null;say('gtip','');place();$('geo').focus()};
// the name, phone and address are kept on the customer's own device for the next order
try{const m=JSON.parse(localStorage.getItem('gift-me')||'{}');for(const n of ['name','phone','addr'])if(typeof m[n]==='string')form[n].value=m[n]}catch{}
// The receipt. It is written as a WhatsApp message; nothing is sent until the customer presses send there
$('order').onsubmit=e=>{e.preventDefault();tidy(true);const v=n=>form[n].value.trim(),ph=local(form.phone.value),check=(n,good,m)=>{say('e-'+n,good?'':w(m));if(good)form[n].removeAttribute('aria-invalid');else form[n].setAttribute('aria-invalid',true);return good};
  const ok=[check('name',v('name').length>1,'eName'),check('phone',goodPhone(ph),'ePhone'),check('addr',!!geo||v('addr').length>2,'eAddr')],bad=['name','phone','addr'][ok.indexOf(false)];
  if(bad){const f=bad==='addr'?$('geo'):form[bad];f.focus({preventScroll:true});(bad==='addr'?$('lo'):f.closest('label')).scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});return}
  try{localStorage.setItem('gift-me',JSON.stringify({name:v('name'),phone:pretty(ph),addr:v('addr')}))}catch{}
  const z=n=>String(n).padStart(2,'0'),t=new Date(),day=`${t.getFullYear()}/${z(t.getMonth()+1)}/${z(t.getDate())} ${z(t.getHours())}:${z(t.getMinutes())}`,no=`GO-${z(t.getMonth()+1)}${z(t.getDate())}-${z(t.getHours())}${z(t.getMinutes())}${z(t.getSeconds())}`;
  const ids=Object.keys(cart),sum=total(),all=sum+(sum?shop.delivery||0:0),line='──────────────';
  const info=[['name',v('name')],['phone',pretty(ph)],...(v('addr')?[['addrR',v('addr')]]:[]),...(geo?[['loc',mapUrl()]]:[]),...(v('note')?[['noteR',v('note')]]:[])];
  const m=[`*${w('rec')} - ${['گیفت ئۆنلاین','Gift Online','گيفت أونلاين'][k]}*`,`${w('no')}: ${no}`,`${w('date')}: ${day}`,line,...ids.flatMap((id,i)=>{const p=find(id),q=cart[id];return[`${i+1}. ${p.n[k]} (${p.b[k]})`,p.price?`   ${q} × ${num(p.price)} = ${num(q*p.price)} ${w('cur')}`:`   ${q} × ${w('ask')}`]}),line,...(sum&&shop.delivery?[`${w('del')}: ${num(shop.delivery)} ${w('cur')}`]:[]),`*${w('sum')}: ${sum?num(all)+' '+w('cur'):w('ask')}* (${count()} ${k===1&&count()===1?'item':w('items')})`,line,...info.map(([a,b])=>`${w(a)}: ${b}`)].join('\n');
  const rows=ids.map(id=>{const p=find(id),q=cart[id];return `<li><span>${p.n[k]}<small><bdi>${q} × ${p.price?num(p.price):'…'}</bdi></small></span><b>${p.price?money(p.price*q):w('ask')}</b></li>`}).join('');
  const facts=info.map(([a,b])=>`<dt>${w(a)}</dt><dd>${a==='loc'?`<a href="${esc(b)}" target="_blank" rel="noopener">${w('geoSee')}</a>`:a==='phone'?`<bdi dir="ltr">${esc(b)}</bdi>`:esc(b)}</dd>`).join('');
  $('rc').innerHTML=`<p class="rs">${icon('tick')}<span>${w('sent')}</span></p><div class="pp"><svg class="rl" aria-hidden="true"><use href="#lock"/></svg><dl><dt>${w('no')}</dt><dd><bdi>${no}</bdi></dd><dt>${w('date')}</dt><dd><bdi>${day}</bdi></dd></dl><ul>${rows}</ul>${sum&&shop.delivery?`<p class="rt s"><span>${w('del')}</span>${money(shop.delivery)}</p>`:''}<p class="rt"><span>${w('sum')}</span><b>${sum?money(all):w('ask')}</b></p><dl>${facts}</dl></div>`;
  sent=`https://wa.me/${shop.whatsapp.replace(/\D/g,'').replace(/^0/,'964')}?text=${encodeURIComponent(m)}`;open(sent,'_blank','noopener');list();document.querySelector('.bs').scrollTop=0;
  if(!calm)$('rc').querySelector('.pp').animate([{transform:'translateY(-40px)',opacity:0,clipPath:'inset(0 0 100% 0)'},{transform:'none',opacity:1,clipPath:'inset(0 0 -20px 0)'}],{duration:700,easing:EASE})};
$('order').addEventListener('input',e=>{const er=$('e-'+e.target.name);if(er&&er.textContent){er.textContent='';e.target.removeAttribute('aria-invalid')}});

/* ---------- language ---------- */
window.shopLang=n=>{k=n;document.querySelectorAll('[data-w]').forEach(e=>e.textContent=w(e.dataset.w));document.querySelectorAll('[data-wl]').forEach(e=>{e.setAttribute('aria-label',w(e.dataset.wl));if(e.closest('.vw'))e.title=w(e.dataset.wl)});
  const i=Math.max(0,main.i);tabs();cards();quick();paint();main.set(type.items,i);if(pd.classList.contains('up'))second.set(cur.t.items,cur.t.items.indexOf(cur));if($('bag').classList.contains('up')){sent=null;list()}busy(false);tidy(true);place();badges();
  if(!window.shopLang.done){window.shopLang.done=1;const p=location.hash.startsWith('#p-')&&find(location.hash.slice(3));if(p)openP(p,null,true)}};
hold();
}
