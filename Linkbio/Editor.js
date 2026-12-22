/* Linkbio — live editor. Loaded by app.js only after login.
   There is no separate edit form: the owner taps things on the page itself,
   and every change saves on its own. Uses globals from app.js
   (sb, S, $, el, icon, toast, renderBio, safeUrl, hex, ICONS, THEMES, TPL, tplOf, pubUrl, msg, fmtT ...). */

/* ---------- small helpers ---------- */
let PREV=false,svT=0,lookT=0,edKeys=false;
const LOOK=['theme_id','background_color','button_color','text_color','avatar_shape','button_style','layout'];
const NICE={instagram:'Instagram',tiktok:'TikTok',whatsapp:'WhatsApp',snapchat:'Snapchat',facebook:'Facebook',youtube:'YouTube',x:'X',telegram:'Telegram',github:'GitHub',linkedin:'LinkedIn',email:'Email me',phone:'Call me',website:'My website'};
const lic=n=>{const i=document.createElement('i');i.dataset.lucide=n;return i};
const btn=(cls,text,ic)=>{const b=el('button',cls);b.type='button';if(ic)b.append(lic(ic));if(text)b.append(el('span','',text));return b};
const paintIcons=()=>queueMicrotask(()=>lucide.createIcons());

/* Turn whatever the owner typed into a real link: "instagram.com/me", "me@mail.com", "+964 750 ..." */
function smartUrl(raw){
  let v=String(raw||'').trim();if(!v)return null;
  if(/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(v))v='mailto:'+v;
  else if(/^\+?[\d\s().-]{7,}$/.test(v))v='tel:'+v.replace(/[\s().-]/g,'');
  else if(!/^[a-z][a-z0-9+.-]*:/i.test(v))v='https://'+v;
  const u=safeUrl(v);if(!u)return null;
  if(/^https?:/.test(u)){try{if(!new URL(u).hostname.includes('.'))return null}catch{return null}}
  return u}
function guessIcon(u){
  try{const x=new URL(u);if(x.protocol==='mailto:')return'email';if(x.protocol==='tel:')return'phone';
    const h=x.hostname.replace(/^(www|m|mobile)\./,'');
    const M=[['instagram.com','instagram'],['tiktok.com','tiktok'],['wa.me','whatsapp'],['whatsapp.com','whatsapp'],['snapchat.com','snapchat'],['facebook.com','facebook'],['fb.com','facebook'],['youtube.com','youtube'],['youtu.be','youtube'],['x.com','x'],['twitter.com','x'],['t.me','telegram'],['telegram.me','telegram'],['github.com','github'],['linkedin.com','linkedin']];
    const f=M.find(([d])=>h===d||h.endsWith('.'+d));return f?f[1]:'website'}catch{return'link'}}

/* Picking an icon also rewrites the link for that app: "instagram.com/me" + TikTok icon -> "tiktok.com/@me".
   It always starts from what the owner typed, so switching icons back and forth never loses it. */
const LINKBASE={instagram:'https://instagram.com/',tiktok:'https://tiktok.com/@',whatsapp:'https://wa.me/',snapchat:'https://snapchat.com/add/',facebook:'https://facebook.com/',youtube:'https://youtube.com/@',x:'https://x.com/',telegram:'https://t.me/',github:'https://github.com/',linkedin:'https://linkedin.com/in/'};
function linkForIcon(k,src){
  src=String(src||'').trim();
  const isBase=Object.values(LINKBASE).some(b=>src.replace(/^https?:\/\/(www\.)?/i,'')===b.replace(/^https:\/\//,''));
  let h='',kind='';
  const x=smartUrl(src);
  if(x){
    if(/^mailto:/.test(x)){kind='email';h=x.slice(7)}
    else if(/^tel:/.test(x)){kind='phone';h=x.slice(4)}
    else if(!isBase){
      const g=guessIcon(x);
      if(LINKBASE[g]){try{h=new URL(x).pathname.split('/').filter(Boolean).filter(q=>!/^(add|in)$/i.test(q))[0]||'';h=decodeURIComponent(h).replace(/^@/,'')}catch{h=''}}
    }
  }else if(src&&!/[./:@\s]/.test(src.replace(/^@/,''))){h=src.replace(/^@/,'')}
  if(k==='email')return kind==='email'?h:'';
  if(k==='phone')return kind==='phone'?h:'';
  if(LINKBASE[k]){
    if(k==='whatsapp'){const d=kind==='phone'?h.replace(/\D/g,''):(/^\d+$/.test(h)?h:'');return LINKBASE[k]+d}
    return LINKBASE[k]+(kind?'':h)}
  return isBase?'':src}

/* "Saving… / Saved" pill at the top. Returns true when the change reached the database. */
async function save(p){
  const s=$('#lv-sv');if(s){clearTimeout(svT);s.className='lv-sv on';s.textContent='Saving'}
  let ok=false;
  try{const r=await p;const bad=Array.isArray(r)?r.find(x=>x&&x.error):r;ok=!(bad&&bad.error)}catch{ok=false}
  if(s){if(ok){s.textContent='Saved';s.classList.add('ok');svT=setTimeout(()=>s.className='lv-sv',1300)}else s.className='lv-sv'}
  if(!ok)toast('Not saved yet. Check your internet and try again.','err');
  else if(S.p)memo.set('ed:'+S.p.id,{p:S.p,links:S.links});
  return ok}
const upd=v=>save(sb.from('profiles').update(v).eq('id',S.p.id));

/* ---------- bottom sheet ---------- */
function openSheet(title,opt){
  opt=opt||{};
  const box=$('#sheet');box.replaceChildren();box.className=opt.lite?'lite':'';
  const c=el('div','card'),h=el('div','lv-sh'),x=btn('lv-x','', 'x');
  x.setAttribute('aria-label','Close');h.append(el('h2','',title),x);c.append(h);
  c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');c.setAttribute('aria-label',title);
  const close=()=>{if(opt.onClose)opt.onClose();box.replaceChildren();box.className=''};
  x.onclick=close;box.onclick=e=>{if(e.target===box)close()};box._close=close;
  box.append(c);paintIcons();
  return{c,close}}
function onKeys(e){
  if(e.key!=='Escape')return;
  if($('.crop'))return;
  const box=$('#sheet');if(!box||!box.childElementCount)return;
  if(box.querySelector('.btn.pri:disabled,input:disabled'))return;
  closeSheet()}
const lab=t=>el('label','',t);
function seg(opts,cur,fn){
  const w=el('div','lv-seg');
  opts.forEach(([k,t])=>{const b=btn(k===cur?'on':'',t);b.dataset.k=k;b.onclick=()=>{w.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));fn(k)};w.append(b)});
  return w}
function sw(on){const i=el('input','lv-sw');i.type='checkbox';i.checked=!!on;return i}

/* ---------- feels like an app ---------- */
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.__bip=e});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const tick=()=>{try{navigator.vibrate&&navigator.vibrate(8)}catch{}};
function closeSheet(){const box=$('#sheet');if(!box||!box.childElementCount)return;
  if(box.querySelector('.btn.pri:disabled,input:disabled'))return false;
  if(box._close&&box.querySelector('.lv-sh'))box._close();else{box.replaceChildren();box.className=''}return true}
/* drag a sheet down by its top to close it, like iOS */
function sheetSwipe(box){
  let sy=0,dy=0,card=null,on=false;
  box.addEventListener('pointerdown',e=>{
    const g=e.target.closest('.lv-grab,.lv-sh,.card>h2');if(!g||e.target.closest('button,input,select,textarea'))return;
    card=g.closest('.card');if(!card||card.scrollTop>4)return;
    on=true;sy=e.clientY;dy=0;card.style.transition='none';try{card.setPointerCapture(e.pointerId)}catch{}});
  box.addEventListener('pointermove',e=>{if(!on)return;dy=Math.max(0,e.clientY-sy);card.style.transform='translateY('+dy+'px)'});
  const end=()=>{if(!on)return;on=false;card.style.transition='transform .24s cubic-bezier(.2,.8,.2,1)';
    if(dy>90&&!box.querySelector('.btn.pri:disabled,input:disabled')){card.style.transform='translateY(110%)';setTimeout(closeSheet,200)}
    else card.style.transform=''};
  box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end)}
function appMode(){
  VP.content='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
  if(!document.querySelector('link[rel=manifest]')){const m=document.createElement('link');m.rel='manifest';m.href=BASE+'app.webmanifest';document.head.append(m)}}

/* ---------- render ---------- */
function preview(){
  const P=S.p,d={...P,links:PREV?S.links.filter(x=>x.is_active!==false):S.links};
  renderBio($('#pv'),d,PREV?null:ED);
  const bg=hex(P.background_color,'#ffffff');document.documentElement.style.background=bg;
  document.querySelectorAll('.lv').forEach(x=>x.style.setProperty('--pg',bg));const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.content=bg;
  if(!PREV)memo.set('ed:'+P.id,{p:P,links:S.links});
  pill()}
function pill(){const st=$('#lv-st');if(st&&S.p){st.classList.toggle('on',!!S.p.is_published);st.querySelector('span').textContent=S.p.is_published?'Online':'Offline'}}

/* ---------- start ---------- */
async function startEditor(user){
  const tok=RT,ck='ed:'+user.id,c=memo.get(ck);PREV=false;
  /* seen before: open at once from the copy on this phone, then refresh quietly */
  if(c&&c.p&&c.p.id===user.id){S={p:c.p,links:c.links||[],soc:[]};mountEditor();preview()}
  let p,l;try{[p,l]=await Promise.all([sb.from('profiles').select('*').eq('id',user.id).maybeSingle(),sb.from('links').select('*').eq('user_id',user.id).order('position')])}catch{p={error:1}}
  if(tok!==RT)return;
  if(p.error||!p.data){if(!c)return msg('Could not load your page','Check your internet, then refresh.');return toast('Showing your saved page. Check your internet to load the newest.','info',3200)}
  const fresh={p:p.data,links:l.data||[]};
  /* brand-new account: add a few example links so the page is not empty */
  const P0=fresh.p;let seeded=false;try{seeded=localStorage.getItem('seeded:'+user.id)==='1'}catch{}
  if(!seeded&&!fresh.links.length&&!P0.bio&&!P0.avatar_url&&(P0.display_name||'').toLowerCase()===String(P0.username).toLowerCase()){
    const ex=[['Message me on WhatsApp','https://wa.me/9647500000000','whatsapp'],['Instagram','https://instagram.com/yourname','instagram'],['TikTok','https://tiktok.com/@yourname','tiktok'],['Snapchat','https://snapchat.com/add/yourname','snapchat']].map((x,i)=>({user_id:user.id,title:x[0],url:x[1],icon:x[2],position:i}));
    const li=await sb.from('links').insert(ex).select();if(!li.error)fresh.links=(li.data||[]).sort((a,b)=>a.position-b.position)}
  try{localStorage.setItem('seeded:'+user.id,'1')}catch{}
  if(tok!==RT)return;
  memo.set(ck,fresh);
  if(!$('#lv-ui')||!$('#pv')){S={...fresh,soc:[]};mountEditor();preview();return}
  /* already showing the saved copy: take the fresh data only if the owner has not started changing things */
  const busyNow=Object.keys(pend).length||($('#sheet')&&$('#sheet').childElementCount)||(document.activeElement&&document.activeElement.isContentEditable);
  if(!busyNow&&JSON.stringify({p:S.p,links:S.links})!==JSON.stringify(fresh)){S={...fresh,soc:[]};preview()}
}
function mountEditor(){
  /* the page scrolls inside #app; the bars and sheets live outside it, so taps always hit them (iPhone bug) */
  app.innerHTML='<div class="lv"><div id="pv"></div></div>';
  let ui=document.getElementById('lv-ui');if(!ui){ui=el('div','lv lv-ui');ui.id='lv-ui';document.body.append(ui)}
  ui.className='lv lv-ui';
  ui.innerHTML=`<header class="lv-top"><button class="lv-pill lv-g" id="lv-st" type="button" aria-label="Page online or offline"><i class="lv-dot"></i><span></span></button>
   <span class="lv-sv" id="lv-sv" role="status" aria-live="polite"></span>
   <button class="lv-ic lv-g" id="lv-set" type="button" aria-label="Settings and QR code"><i data-lucide="settings"></i></button></header>
  <p class="lv-tip lv-g" id="lv-tip" hidden>Tap anything on your page to change it</p>
  <nav class="lv-dock" aria-label="Editor">
   <div class="lv-tabs lv-g">
    <button type="button" id="lv-add"><i data-lucide="plus"></i><span>Add</span></button>
    <button type="button" id="lv-des"><i data-lucide="palette"></i><span>Design</span></button>
    <button type="button" id="lv-pre"><i data-lucide="eye"></i><span>Preview</span></button>
    <button type="button" id="lv-shr"><i data-lucide="share"></i><span>Share</span></button></div></nav>
  <div id="sheet"></div>
  <input type="file" id="av" hidden accept="image/jpeg,image/png,image/webp"><input type="file" id="cv" hidden accept="image/jpeg,image/png,image/webp">`;
  $('#av').onchange=e=>uploadAvatar(e,'avatar');$('#cv').onchange=e=>uploadAvatar(e,'cover');
  $('#lv-st').onclick=togglePublish;$('#lv-set').onclick=settingsSheet;
  $('#lv-add').onclick=addSheet;$('#lv-des').onclick=designSheet;$('#lv-pre').onclick=togglePreview;$('#lv-shr').onclick=shareSheet;
  const box=$('#sheet');
  new MutationObserver(()=>{const n=box.childElementCount;document.documentElement.classList.toggle('lv-lock',!!n);
    const card=box.querySelector('.card');if(card&&!card.querySelector('.lv-grab')){card.prepend(el('div','lv-grab'));tick()}}).observe(box,{childList:true});
  sheetSwipe(box);appMode();
  if(!edKeys){edKeys=true;document.addEventListener('keydown',onKeys);
    app.addEventListener('scroll',()=>{const t=$('.lv-top');if(t)t.classList.toggle('sc',app.scrollTop>12)},{passive:true})}
  document.documentElement.classList.add('lv-on');
  lucide.createIcons();
  let tip=false;try{tip=localStorage.getItem('lvtip')==='1'}catch{}
  if(!tip){const t=$('#lv-tip');t.hidden=false;setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.hidden=true,400)},4200);try{localStorage.setItem('lvtip','1')}catch{}}
  showNotice()}
/* a message from the admin to every user, shown once */
async function showNotice(){
  try{const{data}=await sb.rpc('get_notice');if(!data||!data.text)return;
    const k='lb_notice';let seen='';try{seen=localStorage.getItem(k)||''}catch{}
    if(seen===String(data.at))return;
    const ui=$('#lv-ui');if(!ui||ui.querySelector('.lv-ntc'))return;
    const n=el('div','lv-ntc'),ic=el('span','lv-nti'),t=el('p','',data.text),ok=btn('lv-nok','Got it');
    ic.append(lic('megaphone'));t.dir='auto';n.setAttribute('role','status');n.append(ic,t,ok);
    ok.onclick=()=>{try{localStorage.setItem(k,String(data.at))}catch{}n.classList.add('out');setTimeout(()=>n.remove(),260)};
    ui.append(n);paintIcons()}catch{}}

/* what happens when the owner taps something on the page */
const ED={
  avatar:()=>avatarSheet(),
  cover:()=>S.p.cover_url?coverSheet():$('#cv').click(),
  text:async(k,v)=>{const old=S.p[k]||'';if(old===v)return;S.p[k]=v||null;if(!await upd({[k]:v||null})){S.p[k]=old||null;preview()}},
  link:l=>linkSheet(l),
  addLink:()=>linkSheet(null),
  map:()=>mapSheet(),
  video:()=>videoSheet(),
  promo:n=>promoSheet(n),
  music:()=>musicSheet()
};

function togglePreview(){
  PREV=!PREV;const b=$('#lv-pre');
  $('#lv-ui').classList.toggle('pvm',PREV);b.replaceChildren(lic(PREV?'pencil':'eye'),el('span','',PREV?'Edit':'Preview'));
  app.scrollTop=0;preview();lucide.createIcons()}

let pubBusy=false;
async function togglePublish(){
  if(pubBusy)return;pubBusy=true;setTimeout(()=>pubBusy=false,600);
  const v=!S.p.is_published;S.p.is_published=v;pill();tick();
  if(await upd({is_published:v}))toast(v?'Your page is online':'Your page is offline — only you can see it',v?'ok':'info');
  else{S.p.is_published=!v;pill()}}

/* ---------- profile photo and cover: change, move & zoom, shape, remove ---------- */
async function recrop(kind){
  const col=kind==='cover'?'cover_url':'avatar_url',u=S.p[col];if(!u)return;
  let b;try{const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw 0;b=await r.blob()}catch{return toast('Could not open the photo. Try again.')}
  const f=new File([b],kind+'.'+(b.type==='image/png'?'png':b.type==='image/jpeg'?'jpg':'webp'),{type:b.type||'image/webp'});
  uploadAvatar(null,kind,f)}
async function dropPhoto(col,label){
  const old=S.p[col];S.p[col]=null;preview();
  if(await upd({[col]:null}))toast(label+' removed');else{S.p[col]=old;preview()}}
function avatarSheet(){
  const P=S.p,has=!!(P.avatar_url&&safeUrl(P.avatar_url));
  const{c,close}=openSheet('Profile photo');
  const pv=el('div','lv-avp'),sh=()=>['round','rounded','square'].includes(P.avatar_shape)?P.avatar_shape:'rounded';
  let im;if(has){im=el('img','av '+sh());im.src=safeUrl(P.avatar_url);im.alt=''}
  else{im=el('div','av ph '+sh(),((P.display_name||P.username||'?').trim()[0]||'?').toUpperCase())}
  pv.append(im);c.append(pv);
  c.append(seg([['round','Circle'],['rounded','Rounded'],['square','Square']],sh(),k=>{im.className=(has?'av ':'av ph ')+k;look({avatar_shape:k})}));
  const l=el('div','lv-list');l.style.marginTop='14px';
  const ch=btn('lv-li',has?'Change photo':'Add photo','image');ch.onclick=()=>{close();$('#av').click()};l.append(ch);
  if(has){
    const adj=btn('lv-li','Move and zoom','crop');adj.onclick=()=>{close();recrop('avatar')};
    const rm=btn('lv-li bad','Remove photo','trash-2');rm.onclick=()=>{close();dropPhoto('avatar_url','Photo')};
    l.append(adj,rm)}
  c.append(l)}
function coverSheet(){
  const{c,close}=openSheet('Cover photo'),l=el('div','lv-list');
  const pv=el('div','lv-cvp'),im=el('img');im.src=safeUrl(S.p.cover_url)||'';im.alt='';pv.append(im);c.append(pv);
  const ch=btn('lv-li','Change photo','image'),adj=btn('lv-li','Move and zoom','crop'),rm=btn('lv-li bad','Remove photo','trash-2');
  ch.onclick=()=>{close();$('#cv').click()};adj.onclick=()=>{close();recrop('cover')};rm.onclick=()=>{close();dropPhoto('cover_url','Cover')};
  l.append(ch,adj,rm);c.append(l)}

/* ---------- add ---------- */
function addSheet(){
  const{c,close}=openSheet('Add to your page'),g=el('div','lv-tiles');
  const P=S.p,full=S.links.length>=15,slot=!P.promo1_img?1:!P.promo2_img?2:0;
  const T=[['link','Link','#635bff',()=>full?toast('You can have up to 15 links'):linkSheet(null)],
    ['image','Photo card','#ec4899',()=>slot?promoSheet(slot):(toast('Both photo cards are used. Tap one to change it.'),close())],
    ['map-pin','Map','#16a34a',()=>mapSheet()],
    ['music','Music','#f59e0b',()=>musicSheet()],
    ['youtube','Video','#ef4444',()=>videoSheet()],
    ['user-round','Profile photo','#0ea5e9',()=>{close();$('#av').click()}],
    ['mountain','Cover photo','#8b5cf6',()=>{close();$('#cv').click()}]];
  T.forEach(([ic,t,col,fn])=>{const b=btn('lv-tile'),i=el('span','lv-ti');i.style.background=col;i.append(lic(ic));b.append(i,el('span','',t));b.onclick=fn;g.append(b)});
  c.append(g)}

/* ---------- links ---------- */
function linkSheet(l){
  const isNew=!l;l=l||{title:'',url:'',icon:'link',is_active:true};
  const{c,close}=openSheet(isNew?'Add link':'Edit link');
  const u=el('input'),t=el('input'),er=el('p','err'),ics=el('div','lv-icons'),show=sw(l.is_active!==false);
  u.value=l.url.replace(/^mailto:/,'').replace(/^tel:/,'');u.placeholder='instagram.com/yourname, email or phone';u.inputMode='url';
  u.autocapitalize='none';u.autocomplete='off';u.spellcheck=false;u.maxLength=500;
  t.value=l.title||'';t.placeholder='Title on your page';t.maxLength=80;
  const dsc=el('input');dsc.value=l.description||'';dsc.placeholder='A short line under the title';dsc.maxLength=90;dsc.autocomplete='off';
  let ic=l.icon||'link',icTouched=!isNew,tTouched=!isNew&&!!l.title;
  const mark=()=>ics.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===ic));
  let src=u.value;
  Object.keys(ICONS).forEach(k=>{const b=btn('lv-ico');b.dataset.k=k;b.setAttribute('aria-label',k);b.append(icon(k));b.onclick=()=>{ic=k;icTouched=true;mark();
    u.value=linkForIcon(k,src);er.textContent='';
    if(!tTouched&&NICE[k])t.value=NICE[k];
    if(matchMedia('(hover:hover)').matches){u.focus();const n=u.value.length;try{u.setSelectionRange(n,n)}catch{}}};ics.append(b)});
  mark();
  u.oninput=()=>{er.textContent='';src=u.value;const x=smartUrl(u.value);if(!x)return;const g=guessIcon(x);
    if(!icTouched){ic=g;mark();const on=ics.querySelector('.on');if(on)on.scrollIntoView({block:'nearest',inline:'center'})}
    if(!tTouched)t.value=NICE[g]||''};
  t.oninput=()=>{tTouched=!!t.value.trim();er.textContent=''};
  const shw=el('label','lv-row');shw.append(el('span','','Show on my page'),show);
  let sz=['small','wide','tall','big'].includes(l.size)?l.size:'auto';
  c.append(lab('Link'),u,lab('Title'),t,lab('Description (optional)'),dsc,lab('Icon'),ics,shw,lab('Shape of all links'),
    seg([['rounded','Rounded'],['pill','Pill'],['square','Square'],['outline','Outline']],S.p.button_style||'rounded',k=>look({button_style:k})));
  if(S.p.layout==='bento')c.append(lab('Tile size'),seg([['auto','Auto'],['small','Small'],['wide','Wide'],['tall','Tall'],['big','Big']],sz,k=>{sz=k}));
  if(!isNew){
    const mv=el('div','lv-mv'),up=btn('btn','Move up','arrow-up'),dn=btn('btn','Move down','arrow-down');
    const st=()=>{const i=S.links.indexOf(l);up.disabled=i<=0;dn.disabled=i<0||i>=S.links.length-1};
    up.onclick=async()=>{await moveLink(l,-1);st()};dn.onclick=async()=>{await moveLink(l,1);st()};st();mv.append(up,dn);c.append(mv)}
  if(!isNew)c.append(el('p','lv-note',(Number(l.click_count)||0).toLocaleString('en-US')+((Number(l.click_count)||0)===1?' click':' clicks')+' so far'));
  const row=el('div','lv-acts'),sv=btn('btn pri',isNew?'Add link':'Save');row.append(sv);
  if(!isNew){const dl=btn('btn bad','Delete','trash-2');let armed=0;
    dl.onclick=async()=>{
      if(!armed){armed=setTimeout(()=>{armed=0;dl.lastChild.textContent='Delete'},3000);dl.lastChild.textContent='Tap again to delete';return}
      clearTimeout(armed);dl.disabled=sv.disabled=true;
      if(await save(sb.from('links').delete().eq('id',l.id))){S.links=S.links.filter(x=>x!==l);close();preview();toast('Link deleted')}
      else dl.disabled=sv.disabled=false};
    row.prepend(dl)}
  c.append(er,row);
  sv.onclick=async()=>{
    const url=smartUrl(u.value),title=t.value.trim();
    if(!url){er.textContent='Enter a correct link, for example instagram.com/yourname';u.focus();return}
    if(!title){er.textContent='Write a title for this link';t.focus();return}
    const v={title:title.slice(0,80),url,icon:ic,is_active:show.checked,description:dsc.value.trim().slice(0,90)||null};if(S.p.layout==='bento')v.size=sz==='auto'?null:sz;sv.disabled=true;
    if(isNew){
      if(S.links.length>=15){sv.disabled=false;return er.textContent='You can have up to 15 links'}
      let row2=null;const ok=await save(sb.from('links').insert({...v,user_id:S.p.id,position:S.links.length}).select().single().then(r=>{row2=r.data;return r}));
      sv.disabled=false;if(!ok||!row2)return;S.links.push(row2)}
    else{const ok=await save(sb.from('links').update(v).eq('id',l.id));sv.disabled=false;if(!ok)return;Object.assign(l,v)}
    close();preview()};
  if(isNew&&matchMedia('(hover:hover)').matches)setTimeout(()=>u.focus(),50)}
async function moveLink(l,d){
  const i=S.links.indexOf(l),j=i+d;if(i<0||j<0||j>=S.links.length)return;
  [S.links[i],S.links[j]]=[S.links[j],S.links[i]];preview();
  const ch=S.links.map((x,n)=>x.position!==n?(x.position=n,sb.from('links').update({position:n}).eq('id',x.id)):null).filter(Boolean);
  if(ch.length)await save(Promise.all(ch))}

/* ---------- design: changes show at once and save by themselves ---------- */
function look(v){
  Object.assign(S.p,v);preview();
  clearTimeout(lookT);lookT=setTimeout(()=>{const o={};LOOK.forEach(k=>o[k]=S.p[k]);upd(o)},450)}
const LAYSVG={"hero": "<svg viewBox=\"0 0 48 64\"><circle cx=\"8\" cy=\"8\" r=\"4\" fill=\"#4b4670\"/><rect x=\"15\" y=\"5.5\" width=\"16\" height=\"3\" rx=\"1.2\" fill=\"#4b4670\"/><rect x=\"15\" y=\"10\" width=\"10\" height=\"2\" rx=\"1\" fill=\"#8b86a8\"/><rect x=\"4\" y=\"17\" width=\"40\" height=\"26\" rx=\"5\" fill=\"#4b4670\"/><rect x=\"8\" y=\"31\" width=\"18\" height=\"3\" rx=\"1.2\" fill=\"#fff\"/><rect x=\"8\" y=\"36.5\" width=\"12\" height=\"4\" rx=\"2\" fill=\"#fff\"/><rect x=\"4\" y=\"46\" width=\"40\" height=\"7\" rx=\"2.5\" fill=\"#8b86a8\"/><rect x=\"4\" y=\"55\" width=\"40\" height=\"7\" rx=\"2.5\" fill=\"#8b86a8\"/></svg>", "bento": "<svg viewBox=\"0 0 48 64\"><circle cx=\"9\" cy=\"9\" r=\"5\" fill=\"#4b4670\"/><rect x=\"17\" y=\"6\" width=\"18\" height=\"3.5\" rx=\"1.5\" fill=\"#4b4670\"/><rect x=\"17\" y=\"11\" width=\"12\" height=\"2\" rx=\"1\" fill=\"#8b86a8\"/><rect x=\"4\" y=\"18\" width=\"19\" height=\"21\" rx=\"4\" fill=\"#4b4670\"/><rect x=\"25\" y=\"18\" width=\"19\" height=\"10\" rx=\"3.5\" fill=\"#8b86a8\"/><rect x=\"25\" y=\"29\" width=\"19\" height=\"10\" rx=\"3.5\" fill=\"#8b86a8\"/><rect x=\"4\" y=\"41\" width=\"40\" height=\"10\" rx=\"3.5\" fill=\"#8b86a8\"/><rect x=\"4\" y=\"53\" width=\"19\" height=\"10\" rx=\"3.5\" fill=\"#8b86a8\"/><rect x=\"25\" y=\"53\" width=\"19\" height=\"10\" rx=\"3.5\" fill=\"#4b4670\"/></svg>", "minimal": "<svg viewBox=\"0 0 48 64\"><circle cx=\"24\" cy=\"11\" r=\"7\" fill=\"none\" stroke=\"#8b86a8\" stroke-width=\"1.2\"/><circle cx=\"24\" cy=\"11\" r=\"5\" fill=\"#4b4670\"/><rect x=\"13\" y=\"22\" width=\"22\" height=\"4\" rx=\"1.5\" fill=\"#4b4670\"/><rect x=\"10\" y=\"28\" width=\"28\" height=\"2.2\" rx=\"1\" fill=\"#8b86a8\"/><circle cx=\"9\" cy=\"36\" r=\"2.6\" fill=\"#8b86a8\"/><circle cx=\"16\" cy=\"36\" r=\"2.6\" fill=\"#8b86a8\"/><rect x=\"21\" y=\"33.4\" width=\"9\" height=\"5.2\" rx=\"2.6\" fill=\"#8b86a8\"/><rect x=\"32\" y=\"33.4\" width=\"9\" height=\"5.2\" rx=\"2.6\" fill=\"#8b86a8\"/><rect x=\"4\" y=\"42\" width=\"40\" height=\"10\" rx=\"3\" fill=\"none\" stroke=\"#8b86a8\" stroke-width=\"1\"/><rect x=\"7\" y=\"45\" width=\"12\" height=\"2\" fill=\"#4b4670\"/><rect x=\"4\" y=\"55\" width=\"40\" height=\"9\" rx=\"3\" fill=\"#8b86a8\"/></svg>", "list": "<svg viewBox=\"0 0 48 64\"><rect x=\"0\" y=\"0\" width=\"48\" height=\"16\" fill=\"#c9c5de\"/><rect x=\"5\" y=\"10\" width=\"12\" height=\"12\" rx=\"3\" fill=\"#4b4670\"/><rect x=\"5\" y=\"26\" width=\"22\" height=\"3.5\" rx=\"1.5\" fill=\"#4b4670\"/><rect x=\"5\" y=\"32\" width=\"30\" height=\"2.5\" rx=\"1\" fill=\"#8b86a8\"/><rect x=\"4\" y=\"39\" width=\"40\" height=\"7\" rx=\"3\" fill=\"#8b86a8\"/><rect x=\"4\" y=\"49\" width=\"40\" height=\"7\" rx=\"3\" fill=\"#8b86a8\"/></svg>", "spotlight": "<svg viewBox=\"0 0 48 64\"><path d=\"M14 6c7-3 15 0 17 6s-1 13-8 14-13-2-14-8 0-10 5-12z\" fill=\"#4b4670\"/><rect x=\"37\" y=\"5\" width=\"7\" height=\"22\" rx=\"3.5\" fill=\"#4b4670\"/><rect x=\"5\" y=\"30\" width=\"22\" height=\"4\" rx=\"1.5\" fill=\"#4b4670\"/><rect x=\"5\" y=\"36\" width=\"16\" height=\"2\" rx=\"1\" fill=\"#8b86a8\"/><rect x=\"5\" y=\"41\" width=\"20\" height=\"5\" rx=\"2.5\" fill=\"#4b4670\"/><rect x=\"27\" y=\"41\" width=\"16\" height=\"5\" rx=\"2.5\" fill=\"#8b86a8\"/><rect x=\"5\" y=\"48\" width=\"18\" height=\"12\" rx=\"3\" fill=\"#4b4670\"/><rect x=\"25\" y=\"48\" width=\"18\" height=\"5\" rx=\"2\" fill=\"#8b86a8\"/><rect x=\"25\" y=\"55\" width=\"18\" height=\"5\" rx=\"2\" fill=\"#8b86a8\"/></svg>", "signature": "<svg viewBox=\"0 0 48 64\"><path d=\"M0 0h21v26c-6 0-21 2-21-6z\" fill=\"#8b86a8\"/><circle cx=\"11\" cy=\"8\" r=\"4\" fill=\"#4b4670\"/><path d=\"M4 26c0-7 3-10 7-10s7 3 7 10z\" fill=\"#4b4670\"/><rect x=\"29\" y=\"4\" width=\"8\" height=\"10\" rx=\"4\" fill=\"none\" stroke=\"#4b4670\" stroke-width=\"1.3\"/><rect x=\"25\" y=\"17\" width=\"16\" height=\"3\" rx=\"1\" fill=\"#4b4670\"/><rect x=\"27\" y=\"22\" width=\"12\" height=\"1.6\" fill=\"#8b86a8\"/><rect x=\"26\" y=\"26\" width=\"14\" height=\"1.4\" fill=\"#8b86a8\"/><rect x=\"4\" y=\"32\" width=\"40\" height=\"8\" rx=\"4\" fill=\"#8b86a8\"/><circle cx=\"9\" cy=\"36\" r=\"2.6\" fill=\"#4b4670\"/><rect x=\"4\" y=\"42\" width=\"40\" height=\"8\" rx=\"4\" fill=\"#8b86a8\"/><circle cx=\"9\" cy=\"46\" r=\"2.6\" fill=\"#4b4670\"/><rect x=\"4\" y=\"52\" width=\"40\" height=\"8\" rx=\"4\" fill=\"#8b86a8\"/><circle cx=\"9\" cy=\"56\" r=\"2.6\" fill=\"#4b4670\"/></svg>", "boutique": "<svg viewBox=\"0 0 48 64\"><rect x=\"0\" y=\"0\" width=\"48\" height=\"16\" fill=\"#c9c5de\"/><circle cx=\"24\" cy=\"18\" r=\"8\" fill=\"#4b4670\" stroke=\"#fff\" stroke-width=\"1.5\"/><rect x=\"14\" y=\"29\" width=\"20\" height=\"3.5\" rx=\"1.5\" fill=\"#4b4670\"/><rect x=\"17\" y=\"34\" width=\"14\" height=\"1.8\" fill=\"#8b86a8\"/><rect x=\"4\" y=\"40\" width=\"19\" height=\"5\" rx=\"2.5\" fill=\"#8b86a8\"/><rect x=\"25\" y=\"40\" width=\"19\" height=\"5\" rx=\"2.5\" fill=\"#8b86a8\"/><rect x=\"4\" y=\"47\" width=\"19\" height=\"5\" rx=\"2.5\" fill=\"#8b86a8\"/><rect x=\"25\" y=\"47\" width=\"19\" height=\"5\" rx=\"2.5\" fill=\"#8b86a8\"/><circle cx=\"24\" cy=\"58\" r=\"3.5\" fill=\"#4b4670\"/></svg>"};
function designSheet(){
  let sync=()=>{};
  const{c}=openSheet('Design',{lite:true,onClose:()=>{}});
  const P=S.p;
  /* styles: three tall previews */
  const tp=el('div','tg');
  Object.keys(TPL).forEach(k=>{const t=TPL[k],b=el('button','tc m-'+k);b.type='button';b.dataset.k=k;b.setAttribute('aria-label',t.name);
    b.innerHTML='<div class="mini"><span class="mav"></span><span class="mnm"></span><i></i><i></i><i></i></div><span class="tn"></span><span class="ck"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-9"/></svg></span>';
    b.querySelector('.tn').textContent=t.name;
    {const cd=t.cd||'rgba(59,130,246,.14)',ln=t.ln||'rgba(59,130,246,.4)',q=x=>b.querySelector(x);
     const gm=/<g [\s\S]*<\/g>/.exec(t.badge||''),g=gm?gm[0]:'<g transform="translate(5.2 5.2) scale(.57)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></g>';
     q('.mav').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+g+'</svg>';
     q('.mini').style.background=t.bg;q('.mav').style.background=t.bt;q('.mnm').style.background=t.tx;
     b.querySelectorAll('.mini i').forEach(i=>{i.style.background=cd;i.style.border='1px solid '+ln})}
    b.onclick=()=>{look({theme_id:t.base?'midnight':'custom',background_color:t.bg,button_color:t.bt,text_color:t.tx,avatar_shape:t.shape||'round',button_style:'rounded'});sync()};
    tp.append(b)});
  /* layout: how the links are arranged */
  const lg=el('div','lg');
  [['list','Classic'],['spotlight','Spotlight'],['signature','Signature'],['boutique','Boutique'],['minimal','Minimal'],['bento','Bento'],['hero','Hero']].forEach(([k,n])=>{const b=el('button','lo lo-'+k);b.type='button';b.dataset.k=k;b.setAttribute('aria-label',n);
    b.innerHTML='<div class="lm">'+LAYSVG[k]+'</div><span></span>';b.lastChild.textContent=n;
    b.onclick=()=>{look({layout:k});sync()};lg.append(b)});
  const bs=seg([['rounded','Rounded'],['pill','Pill'],['square','Square'],['outline','Outline']],P.button_style||'rounded',k=>look({button_style:k}));
  /* quick colors: round swatches */
  const ch=el('div','sws');
  Object.keys(THEMES).forEach(k=>{const t=THEMES[k],b=el('button','sw');b.type='button';b.dataset.k=k;b.setAttribute('aria-label',k);
    b.style.background=t[0];b.innerHTML='<i></i>';b.firstChild.style.background=t[1];
    b.onclick=()=>{look({theme_id:k,background_color:t[0],button_color:t[1],text_color:t[2]});sync()};ch.append(b)});
  /* own colors: move the picker and the page follows live */
  const cc=el('div','lv-cols');
  [['background_color','Background','#ffffff'],['button_color','Buttons','#111111'],['text_color','Text','#111111']].forEach(([k,t,dflt])=>{
    const w=el('label','lv-col'),i=el('input');i.type='color';i.value=hex(P[k],dflt);i.dataset.k=k;
    const cssVar={background_color:'--bg',button_color:'--bt',text_color:'--tx'}[k];
    i.oninput=()=>{const r=$('#pv');r.style.setProperty(cssVar,i.value);if(k==='button_color')r.style.setProperty('--glow',i.value)};
    i.onchange=()=>{look({[k]:i.value,theme_id:'custom'});sync()};
    w.append(i,el('span','',t));cc.append(w)});
  sync=()=>{const tk=tplOf(P)||'default';
    bs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===(P.button_style||'rounded')));
    lg.querySelectorAll('.lo').forEach(b=>b.classList.toggle('on',b.dataset.k===(P.layout||'list')));
    tp.querySelectorAll('.tc').forEach(b=>b.classList.toggle('on',b.dataset.k===tk));
    ch.querySelectorAll('.sw').forEach(b=>{const t=THEMES[b.dataset.k];b.classList.toggle('on',String(P.background_color).toLowerCase()===t[0]&&String(P.button_color).toLowerCase()===t[1]&&String(P.text_color).toLowerCase()===t[2])});
    cc.querySelectorAll('input').forEach(i=>i.value=hex(P[i.dataset.k],i.value))};
  sync();
  requestAnimationFrame(()=>[tp,lg].forEach(r=>{const o=r.querySelector('.on');if(o)r.scrollLeft=Math.max(0,o.offsetLeft-r.clientWidth/2+o.offsetWidth/2)}));
  c.append(el('p','lv-cap','Style'),tp,el('p','lv-cap','Layout'),lg,el('p','lv-cap','Buttons'),bs,el('p','lv-cap','Colors'),ch,el('p','lv-cap','Custom'),cc,el('p','lv-note','Tip: tap your photo to change its shape, and tap a link to change the shape of all links.'))}

/* ---------- share ---------- */
function shareSheet(){
  const{c}=openSheet('Share your page'),P=S.p;
  const url=el('div','lv-url'),cp=btn('btn','Copy','copy'),on=sw(P.is_published),r=el('label','lv-row');
  url.append(el('span','',pubUrl()),cp);
  cp.onclick=()=>navigator.clipboard.writeText(pubUrl()).then(()=>toast('Link copied'),()=>toast('Could not copy. Hold the link to copy it.'));
  r.append(el('span','','Page is online'),on);
  const note=el('p','lv-note',P.is_published?'Anyone with the link can see your page.':'Your page is offline. Turn it on so people can see it.');
  on.onchange=async()=>{await togglePublish();on.checked=!!S.p.is_published;note.textContent=S.p.is_published?'Anyone with the link can see your page.':'Your page is offline. Turn it on so people can see it.'};
  c.append(url,r,note);
  if(navigator.share){const s=btn('btn pri','Share…','share');s.style.width='100%';
    s.onclick=()=>{if(!S.p.is_published)return toast('Turn your page online first');navigator.share({title:P.display_name||P.username,url:pubUrl()}).catch(()=>{})};c.append(s)}
  const qb=btn('btn','Show QR code','qr-code');qb.classList.add('lv-wide');qb.onclick=()=>settingsSheet();c.append(qb);
  const o=el('a','lv-open','Open my page');o.href=pubUrl();o.target='_blank';o.rel='noopener';c.append(o)}

/* ---------- settings ---------- */
/* ---------- QR code card: shows the code, saves a nice picture of it, shares it ---------- */
function qrCard(onPub){
  const P=S.p,url=pubUrl(),w=el('div','lv-qr');
  const hd=el('div','lv-qrh'),av=P.avatar_url&&safeUrl(P.avatar_url);
  let pic;if(av){pic=el('img','lv-qra '+(P.avatar_shape||'rounded'));pic.src=av;pic.alt=''}else pic=el('div','lv-qra ph '+(P.avatar_shape||'rounded'),((P.display_name||P.username||'?').trim()[0]||'?').toUpperCase());
  const nm=el('div','lv-qrn');nm.append(el('b','',P.display_name||P.username),el('span','','@'+P.username));hd.append(pic,nm);
  const code=el('div','lv-qrc');code.innerHTML=QR.svg(url);
  const lk=el('p','lv-qrl',url.replace(/^https?:\/\//,''));
  const acts=el('div','lv-qrb');
  const b1=btn('lv-qx','Copy link','copy'),b2=btn('lv-qx','Save picture','download'),b3=btn('lv-qx','Share','share');
  b1.onclick=()=>navigator.clipboard.writeText(url).then(()=>{toast('Link copied');tick()},()=>toast('Could not copy. Hold the link to copy it.'));
  b2.onclick=async()=>{b2.disabled=true;try{const f=await qrPoster();await giveFile(f,true)}catch{toast('Could not make the picture. Try again.')}b2.disabled=false};
  b3.onclick=async()=>{if(!S.p.is_published)return toast('Turn your page online first, so people can open it','info');
    try{const f=await qrPoster();if(navigator.canShare&&navigator.canShare({files:[f]}))return await navigator.share({files:[f],title:P.display_name||P.username,url}).catch(()=>{});
      if(navigator.share)return await navigator.share({title:P.display_name||P.username,url}).catch(()=>{});
      await giveFile(f)}catch{toast('Could not share. Try Copy link.')}};
  acts.append(b1,b2,b3);
  w.append(hd,code,lk,acts);
  const off=el('div','lv-qroff'),on=btn('btn pri','Turn on');off.append(el('span','','Your page is offline, so the code will not open it yet.'),on);
  on.onclick=async()=>{on.disabled=true;if(!S.p.is_published)await togglePublish();on.disabled=false;onPub?onPub():w.sync()};
  w.sync=()=>{off.hidden=!!S.p.is_published};w.append(off);w.sync();
  return w}
async function giveFile(f,save){
  if(save&&isIOS()&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e&&e.name==='AbortError')return}}
  const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Picture saved')}
/* a 1080×1350 picture: your colours, photo, name, the code and the link */
async function qrPoster(){
  const P=S.p,url=pubUrl(),W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const bg=hex(P.background_color,'#0a1124'),ac=hex(P.button_color,'#635bff'),dark=lum(bg)<.5,tx=dark?'#ffffff':'#14142a';
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,bg);gr.addColorStop(1,dark?'#000000':'#f3f4f8');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.globalAlpha=.35;const rg=g.createRadialGradient(W/2,0,0,W/2,0,W*.9);rg.addColorStop(0,ac);rg.addColorStop(1,'transparent');g.fillStyle=rg;g.fillRect(0,0,W,H);g.globalAlpha=1;
  const load=(src,cors)=>new Promise(r=>{const i=new Image();if(cors)i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
  const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)};
  const font=(w,s)=>w+' '+s+'px -apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",system-ui,sans-serif';
  /* photo */
  const sh=P.avatar_shape||'rounded',A=180,ax=(W-A)/2,ay=110,ar=sh==='round'?A/2:sh==='square'?0:44;
  const av=P.avatar_url&&safeUrl(P.avatar_url)?await load(safeUrl(P.avatar_url),true):null;
  g.save();rr(ax,ay,A,A,ar);g.clip();
  if(av){const k=Math.max(A/av.width,A/av.height);g.drawImage(av,ax+(A-av.width*k)/2,ay+(A-av.height*k)/2,av.width*k,av.height*k)}
  else{g.fillStyle=ac;g.fillRect(ax,ay,A,A);g.fillStyle='#fff';g.font=font('600',84);g.textAlign='center';g.textBaseline='middle';g.fillText(((P.display_name||P.username||'?').trim()[0]||'?').toUpperCase(),W/2,ay+A/2+4)}
  g.restore();
  g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=tx;g.font=font('700',60);g.fillText((P.display_name||P.username).slice(0,28),W/2,ay+A+96);
  g.globalAlpha=.65;g.font=font('500',36);g.fillText('@'+P.username,W/2,ay+A+148);g.globalAlpha=1;
  /* white card with the code */
  const C=640,cx=(W-C)/2,cy=560;g.save();g.shadowColor='rgba(0,0,0,.28)';g.shadowBlur=60;g.shadowOffsetY=24;g.fillStyle='#fff';rr(cx,cy,C,C,56);g.fill();g.restore();
  const q=await load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(QR.svg(url)));if(q)g.drawImage(q,cx+30,cy+30,C-60,C-60);
  g.fillStyle=tx;g.font=font('600',34);g.globalAlpha=.85;g.fillText('Scan to open my page',W/2,cy+C+80);g.globalAlpha=.55;g.font=font('500',30);
  g.fillText(url.replace(/^https?:\/\//,''),W/2,cy+C+128);g.globalAlpha=1;
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)throw new Error('no picture');
  return new File([blob],'linkbio-'+P.username+'-qr.png',{type:'image/png'})}

/* ---------- settings ---------- */
function settingsSheet(){
  const{c,close}=openSheet('Settings'),P=S.p;
  const card=qrCard(()=>sync());c.append(card,el('p','lv-cap','Account'));
  const l=el('div','lv-list');
  const row=(ic,label,val,chev)=>{const b=btn('lv-li');b.append(lic(ic),el('span','lv-grow',label));if(val!=null)b.append(el('span','lv-val',val));if(chev)b.append(lic('chevron-right'));return b};
  const ur=row('at-sign','Username',P.username,true);
  const ed=el('div','lv-uedit');ed.hidden=true;
  const un=el('input'),er=el('p','err'),sv=btn('btn pri','Save');
  un.value=P.username;un.maxLength=30;un.autocapitalize='none';un.autocomplete='off';un.spellcheck=false;
  /* a username can change once every 30 days (the server checks this too) */
  const nextU=P.username_changed_at?new Date(new Date(P.username_changed_at).getTime()+30*864e5):null,
    locked=!!(nextU&&nextU>new Date()),nd=nextU?nextU.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):'';
  const hint=el('p','lv-note',locked?'You can change your username again on '+nd+'. Until then you can only change capital letters.':'You can change it once a month. You will log in with the new name, and your old link and QR code keep working.');
  const unRow=el('div','lv-urow');unRow.append(un,sv);ed.append(unRow,hint,er);
  ur.onclick=()=>{ed.hidden=!ed.hidden;ur.classList.toggle('open',!ed.hidden);if(!ed.hidden)setTimeout(()=>un.focus(),60)};
  un.onkeydown=e=>{if(e.key==='Enter')sv.click()};
  sv.onclick=async()=>{
    const v=un.value.trim();er.textContent='';
    if(v===P.username){ed.hidden=true;ur.classList.remove('open');return}
    if(!/^[A-Za-z0-9]{3,30}$/.test(v))return er.textContent='Use 3 to 30 letters or numbers. No spaces.';
    if(locked&&v.toLowerCase()!==P.username.toLowerCase())return er.textContent='You can change your username again on '+nd+'.';
    sv.disabled=true;
    try{
      if(v.toLowerCase()!==P.username.toLowerCase()){
        const{data:free}=await sb.rpc('username_available',{uname:v});
        if(!free)return er.textContent='This username is already taken.';
        /* the login name is part of the account email, so change both together */
        const{data:au,error:ae}=await sb.auth.updateUser({email:em(v)});
        if(ae||!au||!au.user||au.user.email!==em(v))return er.textContent='Could not change the username right now. Try again later.';
        const{error}=await sb.from('profiles').update({username:v}).eq('id',P.id);
        if(error){await sb.auth.updateUser({email:em(P.username)});return er.textContent=error.code==='23505'?'This username is already taken.':/username_cooldown/.test(error.message||'')?'You can change your username only once a month.':'Could not save. Try again.'}
        P.username_changed_at=new Date().toISOString();
      }else{const{error}=await sb.from('profiles').update({username:v}).eq('id',P.id);if(error)return er.textContent='Could not save. Try again.'}
      P.username=v;toast('Username saved. Log in with "'+v+'" from now on.','ok',3200);close();preview();settingsSheet()
    }catch{er.textContent='No connection. Please try again.'}
    finally{sv.disabled=false}};
  const clicks=S.links.reduce((a,x)=>a+(Number(x.click_count)||0),0),vt=row('calendar','Views today','…',false),vw=row('calendar-days','Last 7 days','…',false);
  l.append(ur,ed,row('eye','Total views',(Number(P.view_count)||0).toLocaleString('en-US'),false),vt,vw,row('mouse-pointer-click','Link clicks',clicks.toLocaleString('en-US'),false));
  {const d0=new Date(Date.now()-6*864e5).toISOString().slice(0,10),td=new Date().toISOString().slice(0,10);
   Promise.resolve(sb.from('profile_views_daily').select('day,n').gte('day',d0)).then(r=>{const rows=(r&&r.data)||[],f=n=>Number(n).toLocaleString('en-US');
     vt.querySelector('.lv-val').textContent=f(rows.filter(x=>x.day===td).reduce((a,x)=>a+x.n,0));vw.querySelector('.lv-val').textContent=f(rows.reduce((a,x)=>a+x.n,0))},
     ()=>{vt.querySelector('.lv-val').textContent='0';vw.querySelector('.lv-val').textContent='0'})}
  const st=row('globe','Page','',false),sw3=sw(P.is_published);st.querySelector('.lv-val').after(sw3);sw3.tabIndex=-1;sw3.setAttribute('aria-hidden','true');
  const sync=()=>{const on=!!S.p.is_published,v=st.querySelector('.lv-val');v.textContent=on?'Online':'Offline';v.className='lv-val '+(on?'on':'off');
    sw3.checked=on;const ic=st.firstElementChild,ni=lic(on?'globe':'eye-off');ic.replaceWith(ni);paintIcons();card.sync()};
  let busy=false;
  st.onclick=async e=>{e.preventDefault();if(busy)return;busy=true;await togglePublish();busy=false;sync()};
  l.append(st);sync();
  if(!standalone()&&(window.__bip||isIOS())){
    const ins=row('smartphone','Add to Home Screen',null,true),how=el('p','lv-note lv-how');how.hidden=true;
    ins.onclick=async()=>{if(window.__bip){window.__bip.prompt();try{await window.__bip.userChoice}catch{}window.__bip=null;ins.remove()}
      else{how.hidden=!how.hidden;how.textContent='In Safari tap the Share button, then "Add to Home Screen". The editor then opens like an app.'}};
    l.append(ins,how)}
  const l2=el('div','lv-list');l2.style.marginTop='12px';const out=btn('lv-li bad');out.append(lic('log-out'),el('span','lv-grow','Log out'));
  out.onclick=()=>{close();sb.auth.signOut()};l2.append(out);
  const ft=el('p','lv-ft','Made by DevMuhamad.com');let tc=0,tt=0;
  /* tap three times quickly to open Admin */
  ft.onclick=()=>{const n=Date.now();tc=n-tt<650?tc+1:1;tt=n;if(tc>=3){tc=0;adminGate()}};
  c.append(l,l2,ft)}
function adminGate(){
  const{c}=openSheet('Admin');
  const p=el('input'),er=el('p','err'),go=btn('btn pri','Open Admin','shield-check');
  p.type='password';p.placeholder='Admin password';p.autocomplete='current-password';p.autocapitalize='none';p.spellcheck=false;go.classList.add('lv-wide');
  const run=async()=>{er.textContent='';if(!p.value)return er.textContent='Enter the password.';go.disabled=true;
    try{const{data,error}=await sb.rpc('admin_overview',{pass:p.value});
      if(error||!data)er.textContent='No connection. Try again.';
      else if(data.error==='locked')er.textContent='Too many wrong tries. Wait 15 minutes.';
      else if(data.error)er.textContent='Wrong password, or this account is not the admin.';
      else{const pw=p.value;p.value='';await need('Admin');closeSheet();openAdmin(pw,data)}}
    catch{er.textContent='No connection. Try again.'}
    go.disabled=false};
  go.onclick=run;p.onkeydown=e=>{if(e.key==='Enter')run()};
  c.append(field('Password',p,er),go);setTimeout(()=>p.focus(),300)}

/* ---------- photos, map, photo cards and music (unchanged logic) ---------- */
async function cropImage(file,ratio,outW,radius){
  let bmp;try{bmp=await createImageBitmap(file)}catch{throw new Error('Could not read this image')}
  return new Promise(res=>{
    const w=Math.min(340,innerWidth-64),h=Math.round(w/ratio),dpr=window.devicePixelRatio||1;
    const base=Math.max(w/bmp.width,h/bmp.height);let z=1,ox=(w-bmp.width*base)/2,oy=(h-bmp.height*base)/2;
    const sc=()=>base*z,cl=()=>{ox=Math.min(0,Math.max(w-bmp.width*sc(),ox));oy=Math.min(0,Math.max(h-bmp.height*sc(),oy))};
    const ov=el('div','crop'),bx=el('div','cbx'),vp=el('div','cvp'),cv=document.createElement('canvas'),ctx=cv.getContext('2d');
    cv.width=w*dpr;cv.height=h*dpr;cv.style.width=vp.style.width=w+'px';cv.style.height=vp.style.height=h+'px';vp.style.borderRadius=radius;
    ctx.imageSmoothingQuality='high';
    const draw=()=>{ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.drawImage(bmp,ox,oy,bmp.width*sc(),bmp.height*sc())};
    cl();draw();vp.append(cv);
    let drag=null;
    cv.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,ox,oy};cv.setPointerCapture(e.pointerId)};
    cv.onpointermove=e=>{if(!drag)return;ox=drag.ox+e.clientX-drag.x;oy=drag.oy+e.clientY-drag.y;cl();draw()};
    cv.onpointerup=cv.onpointercancel=()=>{drag=null};
    const zr=document.createElement('input');zr.type='range';zr.min='1';zr.max='4';zr.step='0.01';zr.value='1';zr.setAttribute('aria-label','Zoom');
    zr.oninput=()=>{const o=sc(),cx=(w/2-ox)/o,cy=(h/2-oy)/o;z=+zr.value;ox=w/2-cx*sc();oy=h/2-cy*sc();cl();draw()};
    const ok=el('button','btn pri','Use photo'),no=el('button','btn','Cancel'),row=el('div','row');ok.type='button';no.type='button';
    const done=v=>{ov.remove();res(v)};
    no.onclick=()=>done(null);
    ok.onclick=()=>{const k=outW/w,o=document.createElement('canvas');o.width=outW;o.height=Math.round(outW/ratio);
      const c2=o.getContext('2d');c2.imageSmoothingQuality='high';c2.drawImage(bmp,ox*k,oy*k,bmp.width*sc()*k,bmp.height*sc()*k);done(o)};
    row.append(no,ok);
    const zl=el('label','','Zoom');
    bx.append(el('h2','','Move and zoom'),el('p','','Drag the photo to choose what shows.'),vp,zl,zr,row);ov.append(bx);document.body.append(ov);
  });
}
async function uploadAvatar(e,kind,file){
  kind=kind==='cover'?'cover':'avatar';const col=kind==='cover'?'cover_url':'avatar_url';
  const f=file||(e&&e.target.files[0]);if(!f)return;
  if(!['image/jpeg','image/png','image/webp'].includes(f.type))return toast('Use a JPG, PNG or WebP image');
  if(f.size>2*1024*1024)return toast('Image must be under 2MB');
  try{
    const rad=kind==='cover'?'0':({round:'50%',rounded:'18px',square:'0'}[S.p.avatar_shape]||'50%');
    const c=await cropImage(f,kind==='cover'?8/5:1,kind==='cover'?1200:512,rad);
    if(!c){if(e)e.target.value='';return}
    const tb=t=>new Promise(r=>c.toBlob(r,t,.85));
    let blob=await tb('image/webp');if(!blob||blob.type!=='image/webp')blob=await tb('image/jpeg');
    if(!blob)throw new Error('Could not process the image');
    const path=S.p.id+'/'+kind+(blob.type==='image/webp'?'.webp':'.jpg');
    const up=await sb.storage.from('avatars').upload(path,blob,{upsert:true,contentType:blob.type,cacheControl:'3600'});
    if(up.error)throw up.error;
    const url=sb.storage.from('avatars').getPublicUrl(path).data.publicUrl+'?v='+Date.now();
    const{error}=await sb.from('profiles').update({[col]:url}).eq('id',S.p.id);
    if(error)throw error;S.p[col]=url;preview();toast('Photo updated');
  }catch(err){toast('Upload failed: '+((err&&err.message)||'unknown error').slice(0,80))}
  if(e)e.target.value='';
}

async function uploadPromo(n,f){
  if(!f)return;
  if(!['image/jpeg','image/png','image/webp'].includes(f.type))return toast('Use a JPG, PNG or WebP image');
  if(f.size>2*1024*1024)return toast('Image must be under 2MB');
  try{
    const c=await cropImage(f,1,800,'14px');if(!c)return;
    const tb=t=>new Promise(r=>c.toBlob(r,t,.85));
    let blob=await tb('image/webp');if(!blob||blob.type!=='image/webp')blob=await tb('image/jpeg');
    if(!blob)throw new Error('Could not process the image');
    const path=S.p.id+'/promo'+n+(blob.type==='image/webp'?'.webp':'.jpg');
    const up=await sb.storage.from('avatars').upload(path,blob,{upsert:true,contentType:blob.type,cacheControl:'3600'});
    if(up.error)throw up.error;
    const url=sb.storage.from('avatars').getPublicUrl(path).data.publicUrl+'?v='+Date.now(),col='promo'+n+'_img';
    const{error}=await sb.from('profiles').update({[col]:url}).eq('id',S.p.id);
    if(error)throw error;S.p[col]=url;preview();toast('Photo updated');
  }catch(err){toast('Upload failed: '+((err&&err.message)||'unknown error').slice(0,80))}
}
function putAudio(path,file,ct,onp){
  return sb.auth.getSession().then(({data:{session}})=>new Promise((res,rej)=>{
    if(!session)return rej(new Error('Please sign in again'));
    const x=new XMLHttpRequest();
    x.open('POST',CFG.url+'/storage/v1/object/music/'+path.split('/').map(encodeURIComponent).join('/'));
    x.setRequestHeader('Authorization','Bearer '+session.access_token);
    x.setRequestHeader('apikey',CFG.key);
    x.setRequestHeader('x-upsert','true');
    x.setRequestHeader('Content-Type',ct);
    x.setRequestHeader('Cache-Control','max-age=3600');
    x.upload.onprogress=e=>{if(e.lengthComputable)onp(Math.round(e.loaded/e.total*100))};
    x.onload=()=>{if(x.status>=200&&x.status<300)res();else{let m='Upload failed ('+x.status+')';try{m=JSON.parse(x.responseText).message||m}catch{}rej(new Error(m))}};
    x.onerror=()=>rej(new Error('Network error'));
    x.send(file);
  }));
}
function loadLame(){return window.lamejs?Promise.resolve():new Promise((res,rej)=>{
  const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js';s.onload=res;s.onerror=()=>rej(new Error('Could not load the MP3 converter'));document.head.append(s)})}
/* Takes the sound out of a video file and turns it into a small MP3 (< 9MB) */
async function audioFromVideo(f,say){
  if(f.size>200*1024*1024)throw new Error('Video is too large (max 200MB)');
  say('Reading video...');
  const buf=await f.arrayBuffer(),AC=window.AudioContext||window.webkitAudioContext,ac=new AC();let ab;
  try{ab=await new Promise((res,rej)=>{const pr=ac.decodeAudioData(buf,res,rej);if(pr&&pr.catch)pr.catch(()=>{})})}
  catch{throw new Error('Could not read the sound of this video')}
  finally{try{ac.close()}catch{}}
  if(ab.duration>750)throw new Error('Video is too long (max 12 minutes)');
  await loadLame();
  const rates=[128,112,96,80,64,48],want=Math.floor(4.5*8192/ab.duration),kbps=rates.find(r=>r<=want)||48,ch=kbps>=96&&ab.numberOfChannels>1?2:1;
  const enc=new lamejs.Mp3Encoder(ch,ab.sampleRate,kbps),L=ab.getChannelData(0),R=ab.numberOfChannels>1?ab.getChannelData(1):L;
  const n=L.length,B=1152*8,out=[],c16=x=>{x=Math.max(-1,Math.min(1,x));return x<0?x*32768:x*32767};
  for(let i=0,k=0;i<n;i+=B,k++){
    const e=Math.min(n,i+B),l=new Int16Array(e-i),r=ch===2?new Int16Array(e-i):null;
    for(let j=i;j<e;j++){if(ch===2){l[j-i]=c16(L[j]);r[j-i]=c16(R[j])}else l[j-i]=c16((L[j]+R[j])/2)}
    const d=ch===2?enc.encodeBuffer(l,r):enc.encodeBuffer(l);if(d.length)out.push(d);
    if(k%30===0){say('Converting to MP3... '+Math.round(i/n*100)+'%');await new Promise(r=>setTimeout(r))}}
  const fl=enc.flush();if(fl.length)out.push(fl);
  const blob=new Blob(out,{type:'audio/mpeg'});
  if(blob.size>5*1024*1024)throw new Error('The sound is too big, use a shorter video');
  return blob}
async function uploadMusic(f,say,prog){
  const ext=(f.name.split('.').pop()||'').toLowerCase(),ct0={mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',wav:'audio/wav',ogg:'audio/ogg'}[ext],
    isV=/^video\//.test(f.type)||['mp4','mov','m4v','webm','3gp','mkv'].includes(ext);
  if(!isV&&!ct0){say('Choose a video or a song file (MP3, M4A, WAV)',1);return false}
  if(!isV&&f.size>5*1024*1024){say('Audio must be under 5MB (yours is '+(f.size/1048576).toFixed(1)+'MB)',1);return false}
  try{
    let blob=f,ex=ext,ct=ct0;
    if(isV){blob=await audioFromVideo(f,say);ex='mp3';ct='audio/mpeg';say('Uploading 0%... please wait')}
    const path=S.p.id+'/track.'+ex;
    await putAudio(path,blob,ct,prog);
    const url=sb.storage.from('music').getPublicUrl(path).data.publicUrl+'?v='+Date.now();
    const{error}=await sb.from('profiles').update({music_url:url}).eq('id',S.p.id);
    if(error)throw error;S.p.music_url=url;preview();return true;
  }catch(err){
    const m=String((err&&err.message)||'unknown error');
    say(/bucket not found/i.test(m)?'The "music" bucket does not exist. Run the SQL setup in Supabase first.':/row-level|policy|unauthorized|403/i.test(m)?'Not allowed to upload. Run the SQL policies in Supabase first.':/column/i.test(m)?'Music columns are missing. Run the SQL setup in Supabase first.':'Upload failed: '+m.slice(0,120),1);
    return false;
  }
}
async function uploadMusicCover(f){
  if(!f)return;
  if(!['image/jpeg','image/png','image/webp'].includes(f.type))return toast('Use a JPG, PNG or WebP image');
  if(f.size>2*1024*1024)return toast('Image must be under 2MB');
  try{
    const c=await cropImage(f,1,400,'14px');if(!c)return;
    const tb=t=>new Promise(r=>c.toBlob(r,t,.85));
    let blob=await tb('image/webp');if(!blob||blob.type!=='image/webp')blob=await tb('image/jpeg');
    if(!blob)throw new Error('Could not process the image');
    const path=S.p.id+'/musiccover'+(blob.type==='image/webp'?'.webp':'.jpg');
    const up=await sb.storage.from('avatars').upload(path,blob,{upsert:true,contentType:blob.type,cacheControl:'3600'});
    if(up.error)throw up.error;
    const url=sb.storage.from('avatars').getPublicUrl(path).data.publicUrl+'?v='+Date.now();
    const{error}=await sb.from('profiles').update({music_cover:url}).eq('id',S.p.id);
    if(error)throw error;S.p.music_cover=url;preview();toast('Song photo updated');
  }catch(err){toast('Upload failed: '+((err&&err.message)||'unknown error').slice(0,80))}
}

/* ---------- live saving for the sheets below: the page changes at once, the database a moment later ---------- */
let pend={},pendT=0,pvT=0;
function live(v,ms){
  Object.assign(S.p,v);Object.assign(pend,v);
  clearTimeout(pvT);pvT=setTimeout(preview,180);
  clearTimeout(pendT);pendT=setTimeout(flush,ms||700)}
async function flush(){clearTimeout(pendT);const v=pend;pend={};if(Object.keys(v).length)return upd(v);return true}
/* time typed by hand: 90, 1:30, 1.30, ١:٣٠ */
function parseTime(v){
  v=String(v||'').trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[.,٫]/g,':');
  if(!v)return null;let m;
  if(/^\d+$/.test(v))return +v;
  if(m=v.match(/^(\d+):(\d{1,2})$/))return +m[2]<60?+m[1]*60+ +m[2]:false;
  if(m=v.match(/^(\d+):(\d{1,2}):(\d{1,2})$/))return +m[1]*3600+ +m[2]*60+ +m[3];
  return false}
const tm=x=>{x=Math.max(0,Math.round(x||0));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')};
const field=(label,inp,extra)=>{const w=el('div','lv-fd');w.append(lab(label),inp);if(extra)w.append(extra);return w};
const inp=(ph,val,max)=>{const i=el('input');i.placeholder=ph;i.value=val||'';if(max)i.maxLength=max;return i};

/* ---------- map ---------- */
function mapSheet(){
  const P=S.p,{c}=openSheet('Map',{onClose:flush});
  const box=el('div','lv-mapv'),fr=document.createElement('iframe'),empty=el('div','lv-mape');
  fr.loading='lazy';fr.title='Map preview';fr.referrerPolicy='no-referrer-when-downgrade';
  empty.append(lic('map-pin'),el('span','','Type a place to see it here'));box.append(fr,empty);
  const q=inp('Place name, address, coordinates or Google Maps link',P.map_query||P.map_address,400),
    t=inp('Visit us',P.map_title,60),a=inp('Street, city',P.map_address,120),
    warn=el('p','lv-note warn'),me=btn('btn','Use my location','locate-fixed');
  q.autocapitalize='none';
  let ft=0;
  const show=()=>{const v=mapQ(q.value);empty.hidden=!!v;fr.hidden=!v;clearTimeout(ft);
    if(v)ft=setTimeout(()=>{const u='https://www.google.com/maps?q='+encodeURIComponent(v)+'&hl=en&output=embed';if(fr.src!==u)fr.src=u},450)};
  const shortLink=v=>/(maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(v);
  q.oninput=()=>{const v=q.value.trim();
    warn.textContent=shortLink(v)?'Short links cannot be read. Open the link, then copy the long link from the address bar, or type the place name.':'';
    show();if(!shortLink(v))live({map_query:v||null})};
  t.oninput=()=>live({map_title:t.value.trim()||null});
  a.oninput=()=>live({map_address:a.value.trim()||null});
  me.onclick=()=>{if(!navigator.geolocation)return toast('Location is not available on this device');
    me.disabled=true;me.lastChild.textContent='Finding you…';
    navigator.geolocation.getCurrentPosition(p=>{const v=p.coords.latitude.toFixed(6)+','+p.coords.longitude.toFixed(6);
      q.value=v;warn.textContent='';show();live({map_query:v});me.disabled=false;me.lastChild.textContent='Use my location'},
      ()=>{me.disabled=false;me.lastChild.textContent='Use my location';toast('Could not get your location. Allow location and try again.')},{enableHighAccuracy:true,timeout:12000})};
  me.classList.add('lv-wide');
  const rm=btn('btn bad','Remove map','trash-2'),done=btn('btn pri','Done');
  rm.onclick=async()=>{Object.assign(S.p,{map_title:null,map_address:null,map_query:null});pend={};clearTimeout(pendT);
    $('#sheet').replaceChildren();preview();if(await upd({map_title:null,map_address:null,map_query:null}))toast('Map removed')};
  done.onclick=()=>$('#sheet')._close();
  const acts=el('div','lv-acts');acts.append(rm,done);
  c.append(box,field('Find the place',q,warn),me,field('Title',t),field('Address to show (optional)',a),acts);
  show()}

/* ---------- YouTube video ---------- */
function videoSheet(){
  const P=S.p,{c}=openSheet('Video',{onClose:flush});
  const box=el('div','lv-mapv lv-vidv'),th=el('img'),empty=el('div','lv-mape');th.alt='';
  empty.append(lic('youtube'),el('span','','Paste a YouTube link to see it here'));box.append(th,empty);
  const u=inp('youtube.com/watch?v=… or youtu.be/…',P.video_url,300),t=inp('Title (optional)',P.video_title,80),warn=el('p','lv-note warn');
  u.autocapitalize='none';u.inputMode='url';u.spellcheck=false;u.autocomplete='off';
  const show=()=>{const id=ytId(u.value);empty.hidden=!!id;th.hidden=!id;if(id){const s='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';if(th.src!==s)th.src=s}
    warn.textContent=u.value.trim()&&!id?'This is not a YouTube video link. Open the video, tap Share, then Copy link.':''};
  u.oninput=()=>{show();const v=u.value.trim();if(!v||ytId(v))live({video_url:v||null})};
  t.oninput=()=>live({video_title:t.value.trim()||null});
  const rm=btn('btn bad','Remove video','trash-2'),done=btn('btn pri','Done');
  rm.onclick=async()=>{Object.assign(S.p,{video_url:null,video_title:null});pend={};clearTimeout(pendT);
    $('#sheet').replaceChildren();preview();if(await upd({video_url:null,video_title:null}))toast('Video removed')};
  done.onclick=()=>$('#sheet')._close();
  const acts=el('div','lv-acts');acts.append(rm,done);
  c.append(box,field('YouTube link',u,warn),field('Title',t),el('p','lv-note','Works with normal videos and Shorts. The video plays right on your page.'),acts);
  show();if(!P.video_url)setTimeout(()=>u.focus(),300)}

/* ---------- photo cards ---------- */
function promoSheet(n){
  const P=S.p,ci='promo'+n+'_img',cu='promo'+n+'_url',{c,close}=openSheet('Photo card '+n,{onClose:flush});
  const fi=el('input');fi.type='file';fi.accept='image/jpeg,image/png,image/webp';fi.hidden=true;
  const pick=()=>fi.click();
  fi.onchange=async()=>{const f=fi.files[0];fi.value='';if(!f)return;const old=S.p[ci];await uploadPromo(n,f);if(S.p[ci]!==old)promoSheet(n)};
  const img=P[ci]&&safeUrl(P[ci]);
  if(img){
    const pv=el('div','lv-sq'),im=el('img');im.src=img;im.alt='';pv.append(im);
    const l=el('div','lv-list'),ch=btn('lv-li','Change photo','image'),adj=btn('lv-li','Move and zoom','crop'),rm=btn('lv-li bad','Remove card','trash-2');
    ch.onclick=pick;
    adj.onclick=async()=>{let b;try{const r=await fetch(img,{cache:'no-store'});if(!r.ok)throw 0;b=await r.blob()}catch{return toast('Could not open the photo. Try again.')}
      await uploadPromo(n,new File([b],'card.webp',{type:b.type||'image/webp'}));promoSheet(n)};
    rm.onclick=async()=>{close();const o={[ci]:S.p[ci],[cu]:S.p[cu]};Object.assign(S.p,{[ci]:null,[cu]:null});preview();
      if(await upd({[ci]:null,[cu]:null}))toast('Card removed');else{Object.assign(S.p,o);preview()}};
    l.append(ch,adj,rm);
    const u=inp('instagram.com/yourname (optional)',(P[cu]||'').replace(/^mailto:|^tel:/,''),500),hint=el('p','lv-note');
    u.inputMode='url';u.autocapitalize='none';u.spellcheck=false;
    u.oninput=()=>{const v=u.value.trim();if(!v){hint.textContent='';return live({[cu]:null})}
      const x=smartUrl(v);hint.textContent=x?'':'This does not look like a link yet.';hint.classList.toggle('warn',!x);if(x)live({[cu]:x})};
    const done=btn('btn pri','Done');done.onclick=()=>$('#sheet')._close();done.classList.add('lv-wide');
    c.append(pv,l,field('Open this link when tapped',u,hint),done,fi)}
  else{
    const t=btn('lv-drop');t.append(lic('image-plus'),el('b','','Choose a photo'),el('span','','JPG, PNG or WebP, up to 2 MB. You can move and zoom it next.'));t.onclick=pick;
    c.append(t,fi)}}

/* ---------- music ---------- */
function musicSheet(){
  const P=S.p;let pa=null,paT=0,dur=NaN,durT=0;
  const stopPrev=()=>{clearInterval(paT);if(pa){try{pa.pause()}catch{}}playB&&setPlay(false)};
  const{c}=openSheet('Music',{onClose:()=>{stopPrev();clearInterval(durT);if(pa&&pa.src){pa.src=''}flush()}});
  const cur=()=>parseMusic(S.p.music_url||'');
  const has=()=>!!S.p.music_url;

  /* --- now playing card --- */
  const now=el('div','lv-now'),cv=el('button','lv-ncv'),nt=el('div','lv-ntx'),src=el('span','lv-chip');
  cv.type='button';cv.setAttribute('aria-label','Song photo');
  const cfi=el('input');cfi.type='file';cfi.accept='image/jpeg,image/png,image/webp';cfi.hidden=true;
  cv.onclick=()=>cfi.click();cfi.onchange=async()=>{const f=cfi.files[0];cfi.value='';if(!f)return;await uploadMusicCover(f);drawNow()};
  const drawNow=()=>{const m=cur(),u=safeUrl(S.p.music_cover||'');cv.replaceChildren();
    if(u){const i=el('img');i.src=u;i.alt='';cv.append(i)}else cv.append(lic('music'));
    nt.replaceChildren(el('b','',S.p.music_title||(has()?'Untitled song':'No song yet')),el('span','',S.p.music_artist||(has()?'Tap the photo to change it':'Upload a song or paste a YouTube link')));
    src.textContent=!has()?'':ytId(m.base)?'YouTube':'Your file';src.hidden=!has();paintIcons()};
  now.append(cv,nt,src);

  /* --- source: upload or YouTube --- */
  const panes=el('div'),up=el('div'),yt=el('div');
  const drop=btn('lv-drop');drop.append(lic('upload'),el('b','','Choose a song or a video'),el('span','','MP3, M4A or WAV up to 5 MB. From a video we take only the sound.'));
  const afi=el('input');afi.type='file';afi.accept='audio/*,video/*,.mp3,.m4a,.aac,.wav,.ogg,.mp4,.mov';afi.hidden=true;drop.onclick=()=>afi.click();
  const bar=el('div','lv-prog'),barI=el('i');bar.append(barI);bar.hidden=true;
  const msgU=el('p','lv-note');
  const say=(m,bad)=>{msgU.textContent=m;msgU.classList.toggle('warn',!!bad)};
  afi.onchange=async()=>{const f=afi.files[0];afi.value='';if(!f)return;stopPrev();
    drop.disabled=true;bar.hidden=false;barI.style.width='0%';say('Getting ready…');
    const ok=await uploadMusic(f,say,p=>{barI.style.width=p+'%';say('Uploading '+p+'%…')});
    drop.disabled=false;bar.hidden=true;
    if(ok){const v={};if(!S.p.music_title)v.music_title=f.name.replace(/\.[^.]+$/,'').slice(0,80);
      if(/ytimg\.com/.test(S.p.music_cover||''))v.music_cover=null;if(Object.keys(v).length){Object.assign(S.p,v);await upd(v)}
      say('✓ '+f.name+' is ready');ti.value=S.p.music_title||'';drawNow();loadTrack();preview()}};
  up.append(drop,afi,bar,msgU);
  const yl=inp('Paste a YouTube link','',300),msgY=el('p','lv-note');yl.inputMode='url';yl.autocapitalize='none';yl.spellcheck=false;
  let ytT=0,lastId='';
  yl.oninput=()=>{clearTimeout(ytT);const id=ytId(yl.value.trim());
    if(!yl.value.trim()){msgY.textContent='';return}
    if(!id){msgY.textContent='This is not a YouTube video link yet.';msgY.classList.add('warn');return}
    msgY.classList.remove('warn');if(id===lastId)return;ytT=setTimeout(()=>useYT(id,yl.value.trim()),350)};
  async function useYT(id,raw){
    lastId=id;stopPrev();msgY.textContent='Checking the video…';
    let info=null;
    try{const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+id));
      if(r.status===401||r.status===403||r.status===404){lastId='';msgY.textContent='This video cannot be played on other sites (private, removed or blocked). Try another one.';msgY.classList.add('warn');return}
      if(r.ok)info=await r.json()}catch{}
    const v={music_url:buildMusic('https://www.youtube.com/watch?v='+id,ytStart(raw),0),music_cover:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'};
    if(info){v.music_title=String(info.title||'').slice(0,80)||null;v.music_artist=String(info.author_name||'').replace(/ - Topic$/,'').slice(0,80)||null}
    Object.assign(S.p,v);pend={};clearTimeout(pendT);
    if(await upd(v)){msgY.textContent='✓ Added. Now choose the part that should play.';yl.value='';ti.value=S.p.music_title||'';ar.value=S.p.music_artist||'';drawNow();loadTrack();preview()}}
  yt.append(yl,msgY);
  const sw2=seg([['up','Upload'],['yt','YouTube']],ytId(cur().base)?'yt':'up',k=>{up.hidden=k!=='up';yt.hidden=k!=='yt'});
  up.hidden=!!ytId(cur().base);yt.hidden=!up.hidden;panes.append(up,yt);

  /* --- the part that plays: a timeline with two handles --- */
  const part=el('div','lv-part'),tl=el('div','lv-tl'),fill=el('i','lv-tlf'),head=el('i','lv-tlh'),r1=el('input'),r2=el('input');
  [r1,r2].forEach(r=>{r.type='range';r.min='0';r.step='1'});r1.setAttribute('aria-label','Start');r2.setAttribute('aria-label','Stop');
  tl.append(fill,head,r1,r2);
  const mk=(name)=>{const w=el('div','lv-tbox'),m=btn('lv-step','','minus'),v=el('input','lv-tv'),p=btn('lv-step','','plus');
    v.inputMode='numeric';v.setAttribute('aria-label',name);m.setAttribute('aria-label',name+' 1 second earlier');p.setAttribute('aria-label',name+' 1 second later');
    w.append(el('span','lv-tl2',name),m,v,p);return{w,m,v,p}};
  const A=mk('Start'),B=mk('Stop'),boxes=el('div','lv-tboxes');boxes.append(A.w,B.w);
  const playB=btn('btn lv-play','Play this part','play');playB.classList.add('lv-wide');
  const lenN=el('p','lv-note');
  part.append(el('p','lv-cap','Part that plays'),tl,boxes,playB,lenN);
  let s=0,e=0; /* e=0 means "to the end" */
  const endOf=()=>e||(isFinite(dur)?dur:0);
  const paint=()=>{const D=isFinite(dur)&&dur>0?dur:Math.max(endOf(),s+1,60);
    r1.max=r2.max=String(Math.ceil(D));r1.value=String(s);r2.value=String(Math.round(endOf()||D));
    fill.style.left=(s/D*100)+'%';fill.style.right=(100-(endOf()||D)/D*100)+'%';
    if(document.activeElement!==A.v)A.v.value=tm(s);
    if(document.activeElement!==B.v)B.v.value=e?tm(e):(isFinite(dur)?tm(dur):'End');
    tl.classList.toggle('nodur',!(isFinite(dur)&&dur>0));
    const L=(endOf()||0)-s;lenN.textContent=isFinite(dur)&&dur>0?'Plays '+tm(L)+' of '+tm(dur)+', then starts again from '+tm(s)+'.':'Loading the song length…'};
  const commit=()=>{const m=cur();if(!m.base)return;live({music_url:buildMusic(m.base,s,e)},800)};
  const setS=v=>{const max=(endOf()||1e9)-1;s=Math.max(0,Math.min(Math.round(v),max));paint();commit();keepIn()};
  const setE=v=>{v=Math.round(v);if(isFinite(dur)&&v>=Math.floor(dur))v=0;else v=Math.max(s+1,v);e=v;paint();commit();keepIn()};
  r1.oninput=()=>{const v=+r1.value;if(v>=(endOf()||1e9)-1){r1.value=String(s);return}setS(v)};
  r2.oninput=()=>{const v=+r2.value;if(v<=s+1){r2.value=String(Math.round(endOf()));return}setE(v)};
  A.m.onclick=()=>setS(s-1);A.p.onclick=()=>setS(s+1);
  B.m.onclick=()=>setE((endOf()||s+2)-1);B.p.onclick=()=>setE((endOf()||s)+1);
  const typed=(box,fn)=>{box.v.onchange=()=>{const t=parseTime(box.v.value);if(t===false||t===null){paint();return toast('Write the time like 1:30')}fn(t)};
    box.v.onkeydown=ev=>{if(ev.key==='Enter')box.v.blur()}};
  typed(A,setS);typed(B,v=>v===0?(e=0,paint(),commit()):setE(v));

  /* --- preview player inside the sheet --- */
  const host=el('div','lv-ythost');
  const setPlay=on=>{playB.replaceChildren(lic(on?'pause':'play'),el('span','',on?'Pause':'Play this part'));paintIcons();head.hidden=!on};
  const keepIn=()=>{if(!pa||pa.paused)return;const t=pa.currentTime||0,E=endOf();if(t<s-.3||(E&&t>E))pa.currentTime=s};
  function loadTrack(){
    stopPrev();clearInterval(durT);if(pa&&pa.src)pa.src='';host.replaceChildren();pa=null;dur=NaN;
    const m=cur();s=m.s||0;e=m.e||0;part.hidden=!m.base;paint();if(!m.base)return;
    const id=ytId(m.base);
    if(id){pa=ytAudio(host,id,s)}else{pa=new Audio();pa.preload='metadata';pa.src=m.base}
    const got=()=>{const d=pa&&pa.duration;if(isFinite(d)&&d>0){dur=d;if(e&&e>=Math.floor(d))e=0;if(s>=d-1)s=0;clearInterval(durT);paint()}};
    pa.onloadedmetadata=got;pa.ondurationchange=got;let k=0;durT=setInterval(()=>{got();if(++k>40)clearInterval(durT)},400)}
  playB.onclick=()=>{if(!pa)return;
    if(!pa.paused){stopPrev();return}
    pa.currentTime=s;Promise.resolve(pa.play()).catch(()=>toast('Tap again to play'));setPlay(true);
    clearInterval(paT);paT=setInterval(()=>{if(!pa||!$('#sheet .lv-part')){clearInterval(paT);return}
      const t=pa.currentTime||0,E=endOf(),D=isFinite(dur)&&dur>0?dur:0;
      if(D)head.style.left=(Math.min(t,D)/D*100)+'%';
      if(E&&t>=E-.15)pa.currentTime=s;else if(t<s-.5)pa.currentTime=s;
      if(pa.paused&&playB.textContent.includes('Pause'))setPlay(false)},150)};
  head.hidden=true;

  /* --- details --- */
  const ti=inp('Song title',P.music_title,80),ar=inp('Artist',P.music_artist,80);
  ti.oninput=()=>{live({music_title:ti.value.trim()||null});drawNow()};
  ar.oninput=()=>{live({music_artist:ar.value.trim()||null});drawNow()};
  const det=el('div','lv-two');det.append(field('Title',ti),field('Artist',ar));
  const coverRow=el('div','lv-acts'),cch=btn('btn','Song photo','image'),crm=btn('btn','Remove photo','x');
  cch.onclick=()=>cfi.click();crm.onclick=async()=>{const o=S.p.music_cover;S.p.music_cover=null;drawNow();preview();if(!await upd({music_cover:null})){S.p.music_cover=o;drawNow();preview()}};
  coverRow.append(cch,crm);

  const rm=btn('btn bad','Remove music','trash-2'),done=btn('btn pri','Done');let armed=0;
  rm.onclick=async()=>{
    if(!armed){armed=setTimeout(()=>{armed=0;rm.lastChild.textContent='Remove music'},3000);rm.lastChild.textContent='Tap again to remove';return}
    clearTimeout(armed);stopPrev();pend={};clearTimeout(pendT);
    const v={music_url:null,music_title:null,music_artist:null,music_cover:null};Object.assign(S.p,v);$('#sheet').replaceChildren();preview();
    if(await upd(v))toast('Music removed')};
  done.onclick=()=>$('#sheet')._close();
  const acts=el('div','lv-acts');acts.append(rm,done);
  const extra=el('div');extra.append(el('p','lv-cap','Details'),det,coverRow);
  const showParts=()=>{const h=has();part.hidden=!h;extra.hidden=!h;rm.hidden=!h};
  const _load=loadTrack;loadTrack=function(){_load();showParts()};
  c.append(now,cfi,el('p','lv-cap','Song'),sw2,panes,part,host,extra,acts);
  drawNow();loadTrack()}

/* ---------- QR code: small built-in encoder (byte mode), based on the QR Code standard ---------- */
const QR=(()=>{
  const ECW=[[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],
    [-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],
    [-1,13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],
    [-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]];
  const NB=[[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],
    [-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],
    [-1,1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],
    [-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]];
  const FMT=[1,0,3,2]; /* L M Q H */
  const raw=v=>{let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r};
  const dataCw=(v,e)=>Math.floor(raw(v)/8)-ECW[e][v]*NB[e][v];
  const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z};
  const rsDiv=d=>{const r=new Array(d).fill(0);r[d-1]=1;let root=1;
    for(let i=0;i<d;i++){for(let j=0;j<d;j++){r[j]=mul(r[j],root);if(j+1<d)r[j]^=r[j+1]}root=mul(root,2)}return r};
  const rsRem=(data,div)=>{const r=div.map(()=>0);for(const b of data){const f=b^r.shift();r.push(0);div.forEach((c,i)=>r[i]^=mul(c,f))}return r};
  const bit=(x,i)=>((x>>>i)&1)!==0;
  function encode(text,e){
    const bytes=Array.from(new TextEncoder().encode(text));
    let v=1;for(;v<=40;v++){if(4+(v<10?8:16)+8*bytes.length<=dataCw(v,e)*8)break}
    if(v>40)throw new Error('Text too long for a QR code');
    const bb=[];const push=(val,n)=>{for(let i=n-1;i>=0;i--)bb.push((val>>>i)&1)};
    push(4,4);push(bytes.length,v<10?8:16);bytes.forEach(b=>push(b,8));
    const cap=dataCw(v,e)*8;push(0,Math.min(4,cap-bb.length));push(0,(8-bb.length%8)%8);
    for(let p=0xEC;bb.length<cap;p^=0xEC^0x11)push(p,8);
    const data=[];for(let i=0;i<bb.length;i+=8){let x=0;for(let j=0;j<8;j++)x=x<<1|bb[i+j];data.push(x)}
    /* error correction + interleave */
    const nb=NB[e][v],el=ECW[e][v],rc=Math.floor(raw(v)/8),ns=nb-rc%nb,sl=Math.floor(rc/nb),div=rsDiv(el),blocks=[];
    for(let i=0,k=0;i<nb;i++){const d=data.slice(k,k+sl-el+(i<ns?0:1));k+=d.length;const ec=rsRem(d,div);if(i<ns)d.push(0);blocks.push(d.concat(ec))}
    const all=[];for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==sl-el||j>=ns)all.push(b[i])});
    /* matrix */
    const n=v*4+17,M=[...Array(n)].map(()=>Array(n).fill(false)),F=[...Array(n)].map(()=>Array(n).fill(false));
    const set=(x,y,d)=>{M[y][x]=d;F[y][x]=true};
    for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
    [[3,3],[n-4,3],[3,n-4]].forEach(([cx,cy])=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),x=cx+dx,y=cy+dy;
      if(x>=0&&x<n&&y>=0&&y<n)set(x,y,d!==2&&d!==4)}});
    if(v>1){const na=Math.floor(v/7)+2,step=v===32?26:Math.ceil((v*4+4)/(na*2-2))*2,pos=[6];
      for(let p=n-7;pos.length<na;p-=step)pos.splice(1,0,p);
      pos.forEach((y,i)=>pos.forEach((x,j)=>{if((i===0&&j===0)||(i===0&&j===na-1)||(i===na-1&&j===0))return;
        for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(x+dx,y+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}))}
    const fmt=mask=>{const d=FMT[e]<<3|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=(d<<10|r)^0x5412;
      for(let i=0;i<=5;i++)set(8,i,bit(b,i));set(8,7,bit(b,6));set(8,8,bit(b,7));set(7,8,bit(b,8));
      for(let i=9;i<15;i++)set(14-i,8,bit(b,i));
      for(let i=0;i<8;i++)set(n-1-i,8,bit(b,i));for(let i=8;i<15;i++)set(8,n-15+i,bit(b,i));set(8,n-8,true)};
    fmt(0);
    if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=v<<12|r;
      for(let i=0;i<18;i++){const a=n-11+i%3,c=Math.floor(i/3);set(a,c,bit(b,i));set(c,a,bit(b,i))}}
    let i=0;for(let right=n-1;right>=1;right-=2){if(right===6)right=5;
      for(let vert=0;vert<n;vert++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?n-1-vert:vert;
        if(!F[y][x]&&i<all.length*8){M[y][x]=bit(all[i>>>3],7-(i&7));i++}}}
    const inv=(m,x,y)=>[(x+y)%2===0,y%2===0,x%3===0,(x+y)%3===0,(Math.floor(x/3)+Math.floor(y/2))%2===0,x*y%2+x*y%3===0,(x*y%2+x*y%3)%2===0,((x+y)%2+x*y%3)%2===0][m];
    const apply=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&inv(m,x,y))M[y][x]=!M[y][x]};
    /* pick the mask that looks most even (runs, 2x2 blocks, dark balance) */
    const score=()=>{let s=0,dark=0;
      for(let y=0;y<n;y++){let rx=1,ry=1;for(let x=0;x<n;x++){if(M[y][x])dark++;
        if(x>0){if(M[y][x]===M[y][x-1]){rx++;if(rx===5)s+=3;else if(rx>5)s++}else rx=1}
        if(x>0){if(M[x][y]===M[x-1][y]){ry++;if(ry===5)s+=3;else if(ry>5)s++}else ry=1}
        if(x<n-1&&y<n-1&&M[y][x]===M[y][x+1]&&M[y][x]===M[y+1][x]&&M[y][x]===M[y+1][x+1])s+=3}}
      return s+Math.floor(Math.abs(dark*20-n*n*10)/(n*n))*10};
    let best=0,bs=1e9;for(let m=0;m<8;m++){apply(m);fmt(m);const sc=score();if(sc<bs){bs=sc;best=m}apply(m)}
    apply(best);fmt(best);
    return{n,M,F}}
  /* nice SVG: round dots, soft rounded eyes, optional centre picture */
  function svg(text,o){o=o||{};const e=o.logo?3:1,{n,M}=encode(text,e),q=4,W=n+q*2,fg=o.fg||'#14142a';
    const eye=(x,y)=>x<8&&y<8||x>=n-8&&y<8||x<8&&y>=n-8;
    const hole=o.logo?Math.ceil(n*.22)|1:0,h0=(n-hole)/2;
    const inHole=(x,y)=>hole&&x>=h0-1&&x<h0+hole+1&&y>=h0-1&&y<h0+hole+1;
    let p='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(M[y][x]&&!eye(x,y)&&!inHole(x,y))p+=`<rect x="${x+q}" y="${y+q}" width="1.02" height="1.02" rx=".22"/>`;
    const E=(x,y)=>`<rect x="${x+q+.5}" y="${y+q+.5}" width="6" height="6" rx=".8" fill="none" stroke="${fg}" stroke-width="1"/><rect x="${x+q+2}" y="${y+q+2}" width="3" height="3" rx=".6"/>`;
    let lg='';if(o.logo){const c=W/2,r=hole/2;
      lg=`<clipPath id="qrc"><rect x="${c-r}" y="${c-r}" width="${hole}" height="${hole}" rx="${hole*.28}"/></clipPath><rect x="${c-r-.6}" y="${c-r-.6}" width="${hole+1.2}" height="${hole+1.2}" rx="${hole*.32}" fill="#fff"/><image href="${o.logo}" x="${c-r}" y="${c-r}" width="${hole}" height="${hole}" preserveAspectRatio="xMidYMid slice" clip-path="url(#qrc)"/>`}
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" role="img" aria-label="QR code"><rect width="${W}" height="${W}" fill="#fff"/><g fill="${fg}">${p}${E(0,0)}${E(n-7,0)}${E(0,n-7)}</g>${lg}</svg>`}
  return{encode,svg}})();
