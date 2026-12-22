/* Linkbio — shared code: config, page renderer, public page, router and page loader.
   The editor (Editor.js) and the login pages (Login.js, Register.js) load only when needed. */

/* ---- CONFIG: publishable (anon) key only. Never put service_role here. ---- */
const CFG={url:'https://vvdqshbgngebqwwyuqpj.supabase.co',key:'sb_publishable_zGoR1CASdHr0w3FA0ugrsA_3c5EyjGN'};
const sb=supabase.createClient(CFG.url,CFG.key,{auth:{flowType:'pkce',persistSession:true,detectSessionInUrl:true}});
const $=s=>document.querySelector(s),app=$('#app');
const ICONS={link:'link',website:'globe',instagram:'instagram',facebook:'facebook',youtube:'youtube',x:'x',tiktok:'music-2',whatsapp:'message-circle',telegram:'send',snapchat:'ghost',email:'mail',phone:'phone',shop:'shopping-bag',star:'star',github:'github',linkedin:'linkedin',terminal:'terminal',stethoscope:'stethoscope',health:'heart-pulse'};
const BRAND={whatsapp:'#25D366',snapchat:'#FFD400',instagram:'#E1306C',tiktok:'#25F4EE',telegram:'#2AABEE',youtube:'#FF2D2D',facebook:'#1877F2',x:'#A1A1AA',email:'#EA4335',github:'#8b949e',linkedin:'#0A66C2'};
const SOCIALS=['instagram','tiktok','facebook','whatsapp','telegram','youtube','snapchat','x','website','email'];
const THEMES={titanium:['#1c1c1e','#a1a1a6','#f5f5f7'],midnight:['#0a1124','#3b82f6','#e5e7eb'],light:['#ffffff','#111111','#111111'],dark:['#111111','#ffffff','#ffffff'],stone:['#f4f4f5','#27272a','#18181b']};
/* Templates are recognised by their colors, so no database change is needed */
const BADGE_DEF='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><rect x="4.5" y="4.5" width="15" height="15" rx="4" fill="#1d9bf0"/><rect x="4.5" y="4.5" width="15" height="15" rx="4" fill="#1d9bf0" transform="rotate(45 12 12)"/><path d="M8.2 12.4l2.6 2.6 5-5.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BADGE_PG='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><rect x="1.5" y="1.5" width="21" height="21" rx="6.5" fill="#58a6ff"/><g transform="translate(5.2 5.2) scale(0.57)" fill="none" stroke="#0d1117" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></g></svg>';
const BADGE_NS='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><circle cx="12" cy="12" r="11" fill="#0d9488"/><g transform="translate(5.2 5.2) scale(0.57)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/></g></svg>';
const BADGE_DR='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><circle cx="12" cy="12" r="11" fill="#2563eb"/><g transform="translate(5.2 5.2) scale(0.57)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/></g></svg>';
const BADGE_BZ='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><rect x="1.5" y="1.5" width="21" height="21" rx="6.5" fill="#d4a24c"/><g transform="translate(5.2 5.2) scale(0.57)" fill="none" stroke="#0b0f14" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/></g></svg>';
const BADGE_PH='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><rect x="1.5" y="1.5" width="21" height="21" rx="6.5" fill="#171717"/><g transform="translate(5.2 5.2) scale(0.57)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></g></svg>';
const BADGE_TC='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><circle cx="12" cy="12" r="11" fill="#7c3aed"/><g transform="translate(5.2 5.2) scale(0.57)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></g></svg>';
const BADGE_RS='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><circle cx="12" cy="12" r="11" fill="#b45309"/><g transform="translate(5.2 5.2) scale(0.57)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></g></svg>';
const BADGE_MU='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><circle cx="12" cy="12" r="11" fill="#fb7185"/><g transform="translate(5.2 5.2) scale(0.57)" fill="none" stroke="#0b0b10" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></g></svg>';
const BADGE_EL='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><circle cx="12" cy="12" r="11" fill="#9a7b4f"/><g transform="translate(5.2 5.2) scale(0.57)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 17v4M17 19h4"/></g></svg>';
const BADGE_CR='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><circle cx="12" cy="12" r="11" fill="#1f4d3a"/><g transform="translate(5.2 5.2) scale(0.57)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9.94 14.06 4 20"/><path d="M14 4l6 6-8 8-4.5-1.5L6 12z"/><path d="M12 2v2"/></g></svg>';
const BADGE_CO='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><rect x="1.5" y="1.5" width="21" height="21" rx="6.5" fill="#1e3a8a"/><g transform="translate(5.2 5.2) scale(0.57)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4M10 10h4M10 14h4M10 18h4"/></g></svg>';
const BADGE_SD='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><rect x="1.5" y="1.5" width="21" height="21" rx="6.5" fill="#c6f432"/><g transform="translate(5.2 5.2) scale(0.57)" fill="none" stroke="#111" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 3 7 7 .6-5.3 4.6 1.7 7L12 17.4 5.6 21.2l1.7-7L2 9.6 9 9z"/></g></svg>';
const TPL={default:{name:'Person',bg:'#0a1124',bt:'#3b82f6',tx:'#e5e7eb',shape:'rounded',base:true,badge:BADGE_DEF},
programmer:{name:'Programmer',bg:'#0d1117',bt:'#58a6ff',tx:'#e6edf3',shape:'rounded',badge:BADGE_PG,cd:'#161b22',ln:'#30363d',ic:'#0d1117',sh:'none'},
nurse:{name:'Nurse',bg:'#f4f9f9',bt:'#0d9488',tx:'#0f2a2e',shape:'round',badge:BADGE_NS,cd:'#ffffff',ln:'#d6e8e7',ic:'#e8f5f4',sh:'0 1px 2px rgba(15,60,60,.05),0 10px 22px -16px rgba(15,90,90,.3)'},
doctor:{name:'Doctor',bg:'#f5f8ff',bt:'#2563eb',tx:'#0f1f3d',shape:'rounded',badge:BADGE_DR,cd:'#ffffff',ln:'#d9e3f7',ic:'#e8effd',sh:'0 1px 2px rgba(20,30,50,.05),0 10px 22px -16px rgba(20,40,80,.28)'},
business:{name:'Business',bg:'#0b0f14',bt:'#d4a24c',tx:'#f3f4f6',shape:'rounded',badge:BADGE_BZ,cd:'#141a22',ln:'#2a323d',ic:'#0b0f14',sh:'none'},
photographer:{name:'Photographer',bg:'#fafafa',bt:'#171717',tx:'#171717',shape:'square',badge:BADGE_PH,cd:'#ffffff',ln:'#e5e5e5',ic:'#f3f3f3',sh:'0 1px 2px rgba(0,0,0,.04)'},
teacher:{name:'Teacher',bg:'#f5f3ff',bt:'#7c3aed',tx:'#26204a',shape:'round',badge:BADGE_TC,cd:'#ffffff',ln:'#e2dcf7',ic:'#efeafd',sh:'0 1px 2px rgba(20,30,50,.05),0 10px 22px -16px rgba(20,40,80,.28)'},
restaurant:{name:'Restaurant',bg:'#fbf5ec',bt:'#b45309',tx:'#3b2414',shape:'round',badge:BADGE_RS,cd:'#fffdf8',ln:'#ecdcc4',ic:'#f7ead7',sh:'0 1px 2px rgba(80,50,20,.06),0 10px 22px -16px rgba(120,70,20,.3)',lay:'boutique'},
musician:{name:'Musician',bg:'#0b0b10',bt:'#fb7185',tx:'#f4f4f5',shape:'rounded',badge:BADGE_MU,cd:'#16161d',ln:'#2b2b36',ic:'#0b0b10',sh:'none'},
elegant:{name:'Elegant',bg:'#f3ebe3',bt:'#9a7b4f',tx:'#4a3a24',shape:'round',badge:BADGE_EL,cd:'#faf5ef',ln:'#e8dccd',ic:'#fffaf4',sh:'0 1px 0 #fff inset,0 12px 24px -16px rgba(110,80,40,.38)',lay:'signature'},
creator:{name:'Creator',bg:'#f6f1e9',bt:'#1f4d3a',tx:'#17261f',shape:'round',badge:BADGE_CR,cd:'#fffdf9',ln:'#e7dfd1',ic:'#eef3ee',sh:'0 1px 2px rgba(30,50,40,.05),0 14px 26px -18px rgba(30,70,50,.38)',lay:'spotlight'},
corporate:{name:'Corporate',bg:'#f3f5f9',bt:'#1e3a8a',tx:'#0f172a',shape:'rounded',badge:BADGE_CO,cd:'#ffffff',ln:'#dbe1ee',ic:'#eaeefa',sh:'0 1px 2px rgba(15,23,42,.05),0 10px 22px -16px rgba(15,23,42,.3)'},
studio:{name:'Studio',bg:'#111111',bt:'#c6f432',tx:'#fafafa',shape:'square',badge:BADGE_SD,cd:'#1b1b1b',ln:'#2c2c2c',ic:'#111111',sh:'none'}};
const tplOf=d=>{const b=String(d.background_color||'').toLowerCase(),c=String(d.button_color||'').toLowerCase();return Object.keys(TPL).find(k=>TPL[k].bg===b&&TPL[k].bt===c)||null};
/* Messages: one calm glass banner. Kind is guessed from the words: ok (green), info (purple), err (soft amber). */
let toastT=0;
const TOAST_IC={ok:'<path d="M20 6 9 17l-5-5"/>',err:'<path d="M12 7.5v5.5"/><path d="M12 16.8v.01"/>',info:'<path d="M12 11v5.5"/><path d="M12 7.6v.01"/>'};
function toast(m,kind,ms){
  const t=$('#toast');if(!t)return;m=String(m||'').replace(/^✓\s*/,'');
  kind=kind||(/could not|couldn|failed|not allowed|not available|cannot|wrong|too big|too long|must be|^use a |^write |not a /i.test(m)?'err'
    :/copied|saved|updated|added|removed|deleted|is online|ready|uploaded/i.test(m)?'ok':'info');
  t.dataset.k=kind;
  t.innerHTML='<i class="tic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+TOAST_IC[kind]+'</svg></i><span></span>';
  t.lastChild.textContent=m;t.classList.remove('on');void t.offsetWidth;t.classList.add('on');
  clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),ms||(kind==='err'?3800:2200))}
const icon=n=>{const i=document.createElement('i');i.dataset.lucide=ICONS[n]||'link';return i};
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function safeUrl(u){try{const x=new URL(String(u).trim());return['http:','https:','mailto:','tel:'].includes(x.protocol)?x.href:null}catch{return null}}
const hex=(c,d)=>/^#[0-9a-f]{6}$/i.test(c)?c:d;
const lum=c=>{const n=parseInt(c.slice(1),16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255};

/* ---- Shared renderer: public page and live preview ---- */
function mapQ(q){q=(q||'').trim();const m=q.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/)||q.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);return m?m[1]+','+m[2]:q}
function subOf(u){
  try{const x=new URL(u);if(x.protocol==='mailto:'||x.protocol==='tel:')return decodeURIComponent(x.pathname);
    const h=x.hostname.replace(/^www\./,''),seg=x.pathname.split('/').filter(Boolean)[0]||'';
    if(h==='wa.me'||h==='api.whatsapp.com')return seg&&/^\d+$/.test(seg)?'+'+seg:'WhatsApp';
    if(['instagram.com','tiktok.com','t.me','x.com','twitter.com','snapchat.com','youtube.com','github.com'].includes(h)&&/^@?[\w.\-]{2,40}$/.test(seg))return '@'+seg.replace(/^@/,'');
    const t=h+(seg?'/'+seg:'');return t.length>32?t.slice(0,31)+'\u2026':t}catch{return''}}
function confirmOpen(root,u,title,color,id){
  const old=document.querySelector('.mod');if(old)old.remove();
  const m=el('div','mod'),sh=el('div','sh'),bx=el('div','bx'),hd=el('div','hd'),no=el('div','no'),
    cb=el('button','mb','Cancel'),go=el('button','mb go','Open');
  const kd=e=>{if(e.key==='Escape')close()};
  const close=()=>{m.remove();document.removeEventListener('keydown',kd)};
  /* lives outside the scrolling page so iPhone taps always land on the right button */
  m.style.cssText=root.style.cssText;m.style.setProperty('--b',color);if(!root.classList.contains('dk'))m.classList.add('lt');
  m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Open this link?');
  cb.type='button';go.type='button';cb.onclick=close;
  go.onclick=()=>{close();if(id&&!document.documentElement.classList.contains('lv-on'))sb.rpc('increment_click',{link_id:id}).then(()=>{},()=>{});if(/^(mailto:|tel:)/i.test(u))location.href=u;else window.open(u,'_blank','noopener,noreferrer')};
  m.onclick=e=>{if(e.target===m)close()};
  document.addEventListener('keydown',kd);
  hd.dir='auto';
  hd.append(el('div','ht',title?'Open \u201c'+title+'\u201d?':'Open this link?'),el('div','hu',subOf(u)));
  bx.append(hd,go);no.append(cb);sh.append(bx,no);m.append(sh);document.body.append(m);sh.tabIndex=-1;sh.style.outline='none';sh.focus({preventScroll:true});
}
/* Put new children into parent but keep every old node whose content did not change.
   Kept nodes are never taken out of the page, so a map, a song or a photo never reloads. */
function patchKids(parent,news){
  const olds=[...parent.children],used=new Set();
  const plan=news.map(n=>{const o=n._k!=null&&olds.find(x=>!used.has(x)&&x._k===n._k);if(o){used.add(o);return o}return n});
  olds.forEach(x=>{if(!used.has(x))x.remove()});            /* drop what changed first, so kept parts never move */
  plan.forEach((want,i)=>{const cur=parent.children[i];if(cur!==want)parent.insertBefore(want,cur||null)})}
function renderBio(root,d,ed){
  const musK='mus:'+[d.music_url,d.music_title,d.music_artist,d.music_cover,ed?1:0].join('|');
  const oldMus=root.querySelector(':scope>.in>.mus'),keepMus=!!(oldMus&&oldMus._k===musK);
  if(window.__au&&!keepMus){window.__au.pause();window.__au=null}
  const bg=hex(d.background_color,'#ffffff'),bt=hex(d.button_color,'#111111'),tx=hex(d.text_color,'#111111');
  const dk=lum(bg)<.5;if(!ed)document.documentElement.style.background=bg;const tp0=tplOf(d),tp=tp0&&!TPL[tp0].base?tp0:null;const lay=['list','spotlight','signature','boutique','minimal','bento','hero'].includes(d.layout)?d.layout:'list';const bst=['pill','square','outline'].includes(d.button_style)?d.button_style:'rounded';root.className='bio lay-'+lay+' bs-'+bst+(dk?' dk':'')+(ed?' ed':'')+(tp?' tpl t-'+tp:'');root.style.cssText=(tp?`--cd:${TPL[tp].cd};--ln:${TPL[tp].ln};--ic:${TPL[tp].ic};--sh:${TPL[tp].sh};`:'')+`--onbt:${lum(bt)>.55?'#111':'#fff'};--bg:${bg};--bt:${bt};--tx:${tx};--glow:${bt};--card:${dk?`color-mix(in srgb,${bg} 90%,#ffffff)`:'#ffffff'}`;
  const inn=el('div','in'),shape=['round','rounded','square'].includes(d.avatar_shape)?d.avatar_shape:'rounded';
  const avu=d.avatar_url&&safeUrl(d.avatar_url),useCv=lay==='list'||lay==='boutique';
  const ini=((d.display_name||d.username||'?').trim().split(/[\s._-]+/).filter(Boolean).map(w=>w[0]).slice(0,2).join('')||'?').toUpperCase();
  const cvu=useCv&&d.cover_url&&safeUrl(d.cover_url);let cvEl=null;
  if(useCv&&(cvu||ed||tp)){cvEl=el('div','cv'+(cvu||tp?'':' ph'));
    if(cvu){const im=el('img');im.src=cvu;im.alt='';cvEl.append(im)}else if(tp&&TPL[tp].scene)cvEl.insertAdjacentHTML('beforeend',TPL[tp].scene);else cvEl.append(el('span','','Tap to add a cover photo'));
    if(ed){cvEl.style.cursor='pointer';cvEl.setAttribute('role','button');cvEl.setAttribute('aria-label','Change cover');cvEl.onclick=ed.cover}
    inn.classList.add('hascv')}
  const avEl=()=>{if(avu){const im=el('img','av '+shape);im.src=avu;im.alt=ed?'Change picture':'';if(ed){im.style.cursor='pointer';im.onclick=ed.avatar}return im}
    if(ed){const ph=el('div','av ph '+shape,ini);ph.setAttribute('role','button');ph.setAttribute('aria-label','Add picture');ph.onclick=ed.avatar;return ph}return null};
  const cp=el('button','cp');cp.type='button';cp.setAttribute('aria-label','Copy link');
  const ci=n=>{const i=document.createElement('i');i.dataset.lucide=n;i.className=n==='check'?'i2':'i1';return i};
  cp.append(ci('link'),ci('check'));
  cp.onclick=e=>{e.preventDefault();const url=ed?pubUrl():location.origin+'/'+(d.username||location.hash.slice(1));
    navigator.clipboard.writeText(url).then(()=>{toast('Link copied');cp.classList.add('ok');setTimeout(()=>cp.classList.remove('ok'),1600)},()=>toast('Copy failed'))};
  const txt=(tag,val,ph,field,max)=>{
    const n=el(tag,'',val||'');n.dir='auto';
    if(ed){try{n.contentEditable='plaintext-only'}catch{n.contentEditable='true'}
      n.dataset.ph=ph;n.spellcheck=false;
      if(tag!=='p')n.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();n.blur()}};
      n.onblur=()=>ed.text(field,n.textContent.trim().slice(0,max))}
    return n};
  let name=null;if(ed||d.display_name){name=el('div','nm');name.dir='auto';name.append(txt('h1',d.display_name,'Your name','display_name',60));
    if(d.verified)name.insertAdjacentHTML('beforeend',tp?TPL[tp].badge:BADGE_DEF)}
  let hl=null;if(ed||d.headline){hl=txt('div',d.headline,'Your title, e.g. Designer','headline',60);hl.classList.add('hl')}
  const bio=(ed||d.bio)?txt('p',d.bio,'Write about yourself','bio',280):null;
  const vw=el('div','vw');vw.append(el('b','',fmtViews(d.view_count,d.username)),el('span','','View'));
  /* social icons: the links that point to a known app */
  const socL=(d.links||[]).filter(l=>BRAND[l.icon]&&safeUrl(l.url)&&l.is_active!==false).slice(0,6);
  const mkSoc=cls=>{if(!socL.length)return null;const w=el('div',cls);w.dir='ltr';
    socL.forEach(l=>{const u=safeUrl(l.url),a=el('a','si');a.href=u;a.rel='noopener noreferrer';a.setAttribute('aria-label',l.title||l.icon);a.style.setProperty('--b',BRAND[l.icon]);a.append(icon(l.icon));
      a.onclick=e=>{e.preventDefault();if(ed)ed.link(l);else confirmOpen(root,u,l.title,BRAND[l.icon]||bt,l.id)};w.append(a)});return w};
  const A=[];
  (d.links||[]).forEach((l,i)=>{const u=safeUrl(l.url);if(!u&&!ed)return;
    const a=el('a','lk '+(['pill','rounded','square','outline'].includes(d.button_style)?d.button_style:'rounded'));a._l=l;
    const rtl=/^[^A-Za-z\u0590-\u08FF]*[\u0590-\u08FF]/.test(l.title||'');a.dir=rtl?'rtl':'ltr';
    if(ed){a.href='#';a.onclick=e=>{e.preventDefault();ed.link(l)};if(l.is_active===false)a.style.opacity='.45'}
    else{a.href=u;a.rel='noopener noreferrer';a.onclick=e=>{e.preventDefault();confirmOpen(root,u,l.title,BRAND[l.icon]||bt,l.id)}}
    a.style.setProperty('--i',i);if(BRAND[l.icon]){a.style.setProperty('--b',BRAND[l.icon]);a.classList.add('brand')}
    if(lay==='bento'){const zs=['small','wide','tall','big'].includes(l.size)?l.size:['tall','small','small','wide','small','small'][A.length%6];a.classList.add('z-'+zs);if(BRAND[l.icon])a.style.setProperty('--bon',lum(BRAND[l.icon])>.6?'#111':'#fff')}
    const ic=el('span','ic');ic.append(icon(l.icon));
    const tx2=el('span','tx');tx2.append(el('span','t',l.title));const dsc=(l.description||'').trim(),subt=dsc||subOf(u||l.url);if(subt){const sp=el('span','s'+(dsc?' dsc':''),subt);if(dsc)sp.dir='auto';tx2.append(sp)}
    const ch=document.createElement('i');ch.dataset.lucide=ed?'pencil':rtl?'chevron-left':(lay==='spotlight'||lay==='signature')?'arrow-right':'chevron-right';ch.className='ch';
    a.append(ic,tx2,ch);A.push(a)});
  const wrap=(cls,xs)=>{if(!xs.length)return null;const w=el('div',cls);xs.forEach(x=>w.append(x));return w};
  const addL=ed&&ed.addLink&&(d.links||[]).length<15?(()=>{const b=el('button','addl','Add link');b.type='button';b.onclick=ed.addLink;return b})():null;
  const mkPromo=n=>{const x={n,img:safeUrl(d['promo'+n+'_img']||''),url:safeUrl(d['promo'+n+'_url']||'')};if(!x.img&&!ed)return null;
    let c;
    if(!x.img){c=el('button','pc ph','Add image');c.type='button'}
    else{c=el(x.url&&!ed?'a':'div','pc');const im=el('img');im.alt='';solidImg(im,x.img);c.append(im);
      if(lay==='spotlight'&&n===1){c.classList.add('feat');c.append(el('span','fchip','Featured'));if(x.url){const ar=el('span','far');const ai=document.createElement('i');ai.dataset.lucide='arrow-up-right';ar.append(ai);c.append(ar)}}}
    if(ed)c.onclick=e=>{e.preventDefault();ed.promo(x.n)};
    else if(x.url){c.href=x.url;c.rel='noopener noreferrer';c.onclick=e=>{e.preventDefault();confirmOpen(root,x.url,'',bt)}}
    return c};
  const pairOf=ns=>{const ps=ns.map(mkPromo).filter(Boolean);if(!ps.length)return null;const pr=el('div','pair'+(ps.length===1?' one':''));ps.forEach(p=>pr.append(p));return pr};
  let mapEl=null,musEl=null;
  const mq=mapQ(d.map_query||d.map_address);
  if(mq){
    const enc=encodeURIComponent(mq),mc=el('div','map'),mp=el('div','mp'),fr=document.createElement('iframe');
    fr.src='https://www.google.com/maps?q='+enc+'&hl=en&output=embed';fr.loading='lazy';fr.title='Map';fr.referrerPolicy='no-referrer-when-downgrade';
    const ov=el('a','mpo');ov.href='https://www.google.com/maps/search/?api=1&query='+enc;ov.target='_blank';ov.rel='noopener noreferrer';ov.setAttribute('aria-label','Open in Maps');mp.append(fr,ov);
    const bd=el('div','mb2');bd.dir='auto';bd.append(el('h3','',d.map_title||'Visit us'));
    if(d.map_address){const ad=el('div','ad'),pin=document.createElement('i');pin.dataset.lucide='map-pin';ad.append(pin,el('span','',d.map_address));bd.append(ad)}
    const act=el('div','act');
    const mk=(cls,href,ic,txt)=>{const a=el('a',cls);a.href=href;a.target='_blank';a.rel='noopener noreferrer';const i=document.createElement('i');i.dataset.lucide=ic;a.append(i,el('span','',txt));return a};
    const o=mk('mpri','https://www.google.com/maps/search/?api=1&query='+enc,'external-link','Open in Maps'),g=mk('msec','https://www.google.com/maps/dir/?api=1&destination='+enc,'navigation','Directions');
    act.append(o,g);bd.append(act);mc.append(mp,bd);
    if(!ed)[o,g,ov].forEach(a=>a.onclick=e=>{e.preventDefault();confirmOpen(root,a.href,d.map_title||'Visit us',bt)});
    if(ed)mc.onclick=e=>{e.preventDefault();ed.map()};
    mapEl=mc}
  else if(ed){const b=el('button','addl','Add map');b.type='button';b.onclick=ed.map;mapEl=b}
  const mu0=safeUrl(d.music_url||''),mus=mu0&&/^https?:/i.test(mu0)?mu0:null;
  if(mus&&keepMus){const ph=el('div','mus');ph._k=musK;musEl=ph}
  else if(mus){
    const lc=(n,c)=>{const i=document.createElement('i');i.dataset.lucide=n;if(c)i.className=c;return i};
    const mm=parseMusic(mus),yid=ytId(mm.base),S0=mm.s||0;
    const mc2=el('div','mus'),au=yid?ytAudio(mc2,yid,S0):new Audio(),hd=el('div','mh'),cvu2=safeUrl(d.music_cover||'');
    if(!yid){au.preload='auto';au.src=mm.base;if(S0){try{au.currentTime=S0}catch{}}}
    window.__au=au;hd.dir='auto';
    let cov;if(cvu2){cov=el('img','mcv');cov.src=cvu2;cov.alt=''}else{cov=el('div','mcv ph');cov.append(lc('music'))}
    const tx3=el('div','mtx');tx3.append(el('div','mtt',d.music_title||'Now playing'));if(d.music_artist)tx3.append(el('div','mta',d.music_artist));
    const wv=el('div','wv'),bars=[],rest=[.3,.5,.8,.55,.7,.45,.3],cur=rest.slice(),tg=rest.slice();
    for(let i=0;i<7;i++){const b=el('i');wv.append(b);bars.push(b)}
    const draw=()=>bars.forEach((b,i)=>b.style.transform='scaleY('+cur[i].toFixed(3)+')');draw();
    let raf=0,nt=0;
    const tick=ts=>{
      if(ts>=nt){nt=ts+90+Math.random()*90;for(let i=0;i<7;i++){const mid=1-Math.abs(i-3)/4;tg[i]=.16+Math.random()*(.5+mid*.34)}}
      for(let i=0;i<7;i++)cur[i]+=(tg[i]-cur[i])*.3;
      draw();raf=requestAnimationFrame(tick)};
    const start=()=>{if(raf||matchMedia('(prefers-reduced-motion:reduce)').matches)return;wv.classList.add('live');raf=requestAnimationFrame(tick)};
    const stop=()=>{cancelAnimationFrame(raf);raf=0;wv.classList.remove('live');for(let i=0;i<7;i++)cur[i]=rest[i];draw()};
    hd.append(cov,tx3,wv);
    const pr2=el('div','mpr'),t1=el('span','','0:00'),sk=document.createElement('input'),t2=el('span','','-0:00');
    sk.type='range';sk.min='0';sk.max='1000';sk.value='0';sk.className='sk';sk.setAttribute('aria-label','Seek');pr2.append(t1,sk,t2);
    const btn=(cls,lab,...ics)=>{const b=el('button',cls);b.type='button';b.setAttribute('aria-label',lab);b.append(...ics);return b};
    const rw=btn('sb','Back 10 seconds',lc('rewind')),pp=btn('pp','Play or pause',lc('play','iplay'),lc('pause','ipause')),ff=btn('sb','Forward 10 seconds',lc('fast-forward'));
    const ct=el('div','mc');ct.append(rw,pp,ff);mc2.append(hd,pr2,ct);
    let manual=false,seeking=false,lp=0;
    const fmt=x=>{if(!isFinite(x))return'0:00';x=Math.max(0,Math.floor(x));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')};
    const paint=()=>sk.style.setProperty('--p',(sk.value/10)+'%');
    /* the song plays only between start (S0) and end (segE) chosen by the owner, then loops */
    const segE=()=>{const dd=au.duration;let e=mm.e>S0?mm.e:dd;if(isFinite(dd)&&dd>0&&e>dd)e=dd;return e};
    const upd=()=>{const e=segE(),cu=Math.max(0,(au.currentTime||0)-S0);
      if(isFinite(e)&&e>S0){if(!seeking)sk.value=Math.min(1000,Math.round(cu/(e-S0)*1000));t2.textContent='-'+fmt(e-S0-cu)}
      t1.textContent=fmt(cu);paint()};
    let lastSk=0;const seek=v=>{lastSk=Date.now();au.currentTime=v};
    const chk=()=>{if(au.seeking||Date.now()-lastSk<1500)return;const c0=au.currentTime||0,e=segE();
      if(c0<S0-.4)seek(S0);
      else if(mm.e>S0&&isFinite(e)&&c0>=e-.1)seek(S0)};
    const ticker=()=>{if(!mc2.isConnected){clearInterval(lp);return}try{chk();upd()}catch{}};
    au.onended=()=>{seek(S0);au.play().catch(()=>{})};
    au.onloadedmetadata=()=>{if(S0&&!yid&&au.currentTime<S0)seek(S0);upd()};au.ondurationchange=upd;
    au.onplay=()=>{mc2.classList.add('on');clearInterval(lp);lp=setInterval(ticker,200)};
    au.onpause=()=>{mc2.classList.remove('on');clearInterval(lp);stop()};au.onplaying=start;au.onwaiting=stop;
    sk.oninput=()=>{seeking=true;paint();const e=segE();if(isFinite(e)&&e>S0)t1.textContent=fmt(sk.value/1000*(e-S0))};
    sk.onchange=()=>{const e=segE();if(isFinite(e)&&e>S0)au.currentTime=S0+sk.value/1000*(e-S0);seeking=false;manual=true;upd()};
    pp.onclick=()=>{manual=true;au.paused?au.play().catch(()=>{}):au.pause()};
    rw.onclick=()=>{manual=true;au.currentTime=Math.max(S0,(au.currentTime||0)-10)};
    ff.onclick=()=>{manual=true;const e=segE(),c0=au.currentTime||0;au.currentTime=isFinite(e)&&e>0?Math.min(e-.1,c0+10):c0+10};
    if(ed)mc2.onclick=e=>{if(e.target.closest('.mc,.mpr'))return;ed.music()};
    else{
      const evs=['pointerdown','pointerup','mousedown','touchstart','touchend','click','keydown'];
      const off=()=>evs.forEach(k=>document.removeEventListener(k,first,true));
      const arm=()=>evs.forEach(k=>document.addEventListener(k,first,true));
      let lastTry=0;
      /* keeps trying on every tap/hold/click until the song is really playing with sound */
      const first=e=>{
        if(manual||!mc2.isConnected){off();return}
        if(e.target&&e.target.closest&&e.target.closest('.mc,.mpr'))return;
        if(navigator.userActivation&&!navigator.userActivation.isActive)return;
        if(Date.now()-lastTry<250)return;lastTry=Date.now();
        au.muted=false;
        const pr=au.paused?au.play():Promise.resolve();
        Promise.resolve(pr).then(()=>setTimeout(()=>{if(!au.paused&&!au.muted)off()},500),()=>{})};
      let told=false;const st0=au.onplaying;au.onplaying=()=>{st0();if(au.muted&&!told){told=true;toast('Tap anywhere for sound')}};
      const startMuted=()=>{au.muted=true;arm();au.play().catch(()=>{})};
      if(yid)startMuted();else au.play().catch(startMuted);
      try{if('mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:d.music_title||'',artist:d.music_artist||'',artwork:cvu2?[{src:cvu2}]:[]})}catch{}
    }
    mc2._k=musK;musEl=mc2}
  else if(ed){const b=el('button','addl','Add music');b.type='button';b.onclick=ed.music;musEl=b}
  let vidEl=null;{const vid=ytId(d.video_url||'');
    if(vid){const short=/\/shorts\//.test(d.video_url||''),v=el('div','vid'+(short?' short':'')),fr=el('div','vfr'),th=el('img','vth'),pb=el('button','vpl');
      th.src='https://i.ytimg.com/vi/'+vid+'/hqdefault.jpg';th.alt='';th.loading='lazy';
      pb.type='button';pb.setAttribute('aria-label','Play video');pb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
      fr.append(th,pb);v.append(fr);
      if(d.video_title){const h=el('div','vtt',d.video_title);h.dir='auto';v.append(h)}
      /* the real player loads only when tapped, so the page stays fast */
      const play=()=>{try{if(window.__au)window.__au.pause()}catch{}
        const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+vid+'?autoplay=1&playsinline=1&rel=0';
        f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.title=d.video_title||'Video';f.referrerPolicy='strict-origin-when-cross-origin';
        fr.replaceChildren(f);v.classList.add('on')};
      if(ed)v.onclick=e=>{e.preventDefault();ed.video()};else{pb.onclick=play;th.onclick=play}
      vidEl=v}
    else if(ed&&ed.video){const b=el('button','addl','Add video');b.type='button';b.onclick=ed.video;vidEl=b}}
  /* each layout arranges the whole page in its own way */
  const put=(...xs)=>xs.forEach(x=>{if(x)inn.append(x)});
  const hdr=el('div','hdr');hdr.dir='ltr';
  if(lay==='spotlight'){
    const hero=el('div','hero'),av=avEl();if(av)hero.append(av);hdr.append(hero);
    const rail=mkSoc('rail');if(rail)hdr.append(rail);hdr.append(cp);
    put(hdr,name,hl,bio,vw);
    const ac=wrap('acts'+(A.length===1?' one':''),A.slice(0,2));put(ac);
    const rest=A.slice(2),p1=mkPromo(1);
    if(p1){const fg=el('div','fg'+(rest.length?'':' solo')),col=wrap('fcol',rest.splice(0,3));fg.append(p1);if(col)fg.append(col);put(fg)}
    put(wrap('lks',rest),addL,vidEl,musEl,mapEl);
    const p2=mkPromo(2);if(p2)put(wrap('gal',[p2]));
  }else if(lay==='signature'){
    const sig=el('div','sig'),av=avEl();sig.dir='ltr';
    if(av){const ph=el('div','sph');ph.append(av);sig.append(ph)}else sig.classList.add('nopic');
    const info=el('div','sinfo');info.dir='auto';info.append(el('div','mono',ini));if(name)info.append(name);if(hl)info.append(hl);
    info.append(el('div','orn','\u2726'));if(bio)info.append(bio);const s1=mkSoc('sq');if(s1)info.append(s1);
    sig.append(info,cp);
    put(sig,vw,wrap('lks',A),addL,pairOf([1,2]),vidEl,mapEl,musEl);
    if(socL.length||d.display_name){const ft=el('div','foot');ft.append(el('h4','','Connect'),el('div','orn','\u2726'));const s2=mkSoc('sq');if(s2)ft.append(s2);
      if(d.display_name)ft.append(el('small','','\u00a9 '+new Date().getFullYear()+' '+d.display_name));put(ft)}
  }else if(lay==='hero'){
    const bh=el('div','bhd'),top=el('div','btop'),av=avEl(),who=el('div','bwho');bh.dir='ltr';
    if(av)top.append(av);if(name)who.append(name);if(hl)who.append(hl);top.append(who,cp);bh.append(top);if(bio)bh.append(bio);bh.append(vw);
    put(bh);
    const hc=d.cover_url&&safeUrl(d.cover_url);
    if(A[0]){const h=A[0];h.classList.add('hero1');if(hc){h.classList.add('himg');h.style.setProperty('--hi','url("'+hc.replace(/["\\]/g,'')+'")')}
      const ct=el('span','cta');ct.append(el('span','','Open'));const ai=document.createElement('i');ai.dataset.lucide='arrow-right';ct.append(ai);h.append(ct);put(h)}
    put(wrap('lks',A.slice(1)),addL,pairOf([1,2]),vidEl,mapEl,musEl);
  }else if(lay==='bento'){
    const bh=el('div','bhd'),top=el('div','btop'),av=avEl(),who=el('div','bwho');bh.dir='ltr';
    if(av)top.append(av);if(name)who.append(name);if(hl)who.append(hl);top.append(who,cp);bh.append(top);if(bio)bh.append(bio);bh.append(vw);
    put(bh,...A,addL);
    [1,2].forEach(n=>{const p=mkPromo(n);if(p){p.classList.add('z-tall');put(p)}});
    put(vidEl,musEl,mapEl);
  }else if(lay==='minimal'){
    const av=avEl();if(av)hdr.append(av);hdr.append(cp);
    put(hdr,name,hl,vw);
    put(wrap('chipz',[...A.filter(a=>a.classList.contains('brand')),...A.filter(a=>!a.classList.contains('brand'))]),addL);
    if(bio){const ab=el('div','about');ab.append(el('h3','','About me'),bio);put(ab)}
    const pr=pairOf([1,2]);if(pr)put(el('div','fh','Featured'),pr);
    put(vidEl,mapEl,musEl);
  }else if(lay==='boutique'){
    const av=avEl();if(av){const rg=el('div','ring');rg.append(av);hdr.append(rg)}hdr.append(cp);
    if(name)name.prepend(el('span','mono',ini));
    put(hdr,name,hl,bio,vw,wrap('lks',A),addL);
    const wa=(d.links||[]).find(l=>(l.icon==='whatsapp'||l.icon==='phone')&&safeUrl(l.url)&&l.is_active!==false);
    if(wa){const u=safeUrl(wa.url),b=el('a','wab');b.href=u;b.rel='noopener noreferrer';b.setAttribute('aria-label',wa.title||'Contact');b.append(icon(wa.icon));
      b.onclick=e=>{e.preventDefault();if(ed)ed.link(wa);else confirmOpen(root,u,wa.title,BRAND[wa.icon]||bt,wa.id)};put(b)}
    put(pairOf([1,2]),vidEl,mapEl,musEl,mkSoc('sbar'));
  }else{
    const av=avEl();if(av)hdr.append(av);hdr.append(cp);
    put(hdr,name,hl,bio,vw);if(A.length)put(el('div','sec','Links'));
    put(wrap('lks',A),addL,pairOf([1,2]),vidEl,mapEl,musEl);
  }
  /* only the parts that changed are swapped */
  for(const x of inn.children)if(x._k==null)x._k=x.outerHTML;
  if(cvEl)cvEl._k=cvEl.outerHTML;
  let target=inn;const oldIn=root.querySelector(':scope>.in');
  if(oldIn){oldIn.className=inn.className;oldIn.dir=inn.dir;patchKids(oldIn,[...inn.children]);target=oldIn}
  target._k='in';
  patchKids(root,cvEl?[cvEl,target]:[target]);lucide.createIcons();
}

/* ---- Public page lock: viewport zoom, pinch, double-tap, selection ---- */
const VP=document.querySelector('meta[name=viewport]'),isPub=()=>document.documentElement.classList.contains('pub');
function setPub(on){if(!on)document.documentElement.style.background='';document.documentElement.classList.toggle('pub',on);VP.content='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover'}
/* no zoom anywhere, like an app: iPhone Safari ignores the viewport setting, so two-finger touches are stopped here */
['gesturestart','gesturechange','gestureend'].forEach(t=>window.addEventListener(t,e=>e.preventDefault(),{passive:false,capture:true}));
window.addEventListener('touchstart',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false,capture:true});
window.addEventListener('touchmove',e=>{if(e.touches.length>1||(typeof e.scale==='number'&&e.scale!==1))e.preventDefault()},{passive:false,capture:true});
{let lt=0;window.addEventListener('touchend',e=>{const n=Date.now();if(n-lt<300&&!e.target.closest('input,textarea,select,[contenteditable],button,a,.lk,.av,.cv,.cvp'))e.preventDefault();lt=n},{passive:false,capture:true})}
/* if the page still ends up zoomed in, bring it back to normal size */
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(visualViewport.scale>1.01){const c=VP.content;VP.content=c.replace('maximum-scale=1','maximum-scale=1.0001');setTimeout(()=>VP.content=c,30)}});
document.addEventListener('dblclick',e=>{if(isPub())e.preventDefault()},{passive:false});
document.addEventListener('selectstart',e=>{if(isPub())e.preventDefault()});
document.addEventListener('wheel',e=>{if(isPub()&&e.ctrlKey)e.preventDefault()},{passive:false});
document.addEventListener('keydown',e=>{if(isPub()&&(e.ctrlKey||e.metaKey)&&['+','-','=','0'].includes(e.key))e.preventDefault()});
/* ---- Router: #username = public page, empty hash = dashboard ---- */
const loading=()=>app.replaceChildren(Object.assign(el('div','center'),{innerHTML:'<div class="spin"></div>'}));
let RT=0;
async function route(){
  RT++;
  delete document.body.dataset.v;setPub(false);document.documentElement.classList.remove('lv-lock','lv-on');document.querySelectorAll('#lv-ui,.mod').forEach(x=>x.remove());app.scrollTop=0;
  const u=decodeURIComponent(location.hash.slice(1)).trim();
  if(u==='/login'||u==='/register'){
    const{data:{session}}=await sb.auth.getSession();
    if(session){history.replaceState(null,'',location.pathname);return showDash(session.user)}
    return authPage(u.slice(1))}
  if(u)return showPublic(u);
  const{data:{session}}=await sb.auth.getSession();
  if(location.search.includes('code='))history.replaceState(null,'',location.pathname);
  session?showDash(session.user):authPage('login');
}
addEventListener('hashchange',route);
sb.auth.onAuthStateChange(e=>{if(e==='SIGNED_OUT')route()});

/* TEMPORARY college demo: shown views start at 1K+. The x25 per view is done in the database (increment_view). Set DEMO=false to show real numbers. */
const DEMO=true,DEMO_X=1,DEMO_FIX={};
const fmtViews=(n,u)=>{n=Number(n)||0;if(DEMO){n=Math.max(1000,n*DEMO_X,DEMO_FIX[String(u||'').toLowerCase()]||0)}if(n<1000)return String(n);
  const f=(v,k)=>{const t=Math.floor(v*10)/10;return(t%1?t.toFixed(1):t+'')+k+(t%1?'':'+')};
  return(n>=1e6?f(n/1e6,'M'):f(n/1e3,'K'))};
/* A picture is shown only after it has fully arrived, so a slow connection never shows half a photo
   (the top part drawn, the rest grey). If it fails to load it is asked for again, up to 2 more times. */
const SEEN=new Map();
function solidImg(im,url){
  if(SEEN.has(url)){im.src=SEEN.get(url);return}
  im.style.opacity='0';im.style.transition='opacity .25s';
  let n=0;
  const show=u=>{im.src=u;im.style.opacity='1'};
  const go=u=>{const t=new Image();
    t.onload=()=>{SEEN.set(url,u);(t.decode?t.decode():Promise.resolve()).catch(()=>{}).then(()=>show(u))};
    t.onerror=()=>{if(n<2){n++;go(url+(url.indexOf('?')<0?'?':'&')+'r='+n)}else show(url)};
    t.src=u};
  go(url)}
async function countView(u){
  const k='vw:'+u.toLowerCase();
  try{if(localStorage.getItem(k))return null}catch{}
  try{const{data:{session}}=await sb.auth.getSession();if(session&&session.user.email===em(u))return null}catch{}
  const{data,error}=await sb.rpc('increment_view',{uname:u});
  if(error||data==null)return null;
  try{localStorage.setItem(k,'1')}catch{}
  return Number(data);
}
const memo={get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
async function showPublic(u){
  setPub(true);const tok=RT,ck='pub:'+u.toLowerCase(),c=memo.get(ck);
  /* seen before: show it at once, even with slow internet */
  if(c){document.title=(c.display_name||u)+' | Link Bio';renderBio(app,c)}else loading();
  let r,loc;try{[r,loc]=await Promise.all([sb.rpc('get_public_profile',{uname:u}),sb.rpc('get_public_location',{uname:u})])}catch{r={error:1}}
  if(tok!==RT)return;
  const{data,error}=r;
  if(error){if(!c)msg('No connection','Check your internet and try again.');return}
  if(!data){memo.del(ck);return msg('Page not found',`There is no online page called "${u}".`)}
  if(data.moved_to){memo.del(ck);location.replace('#'+data.moved_to);return}
  if(loc&&loc.data)Object.assign(data,loc.data);
  if(c)data.view_count=Math.max(Number(data.view_count)||0,Number(c.view_count)||0);
  memo.set(ck,data);
  document.title=(data.display_name||u)+' | Link Bio';if(JSON.stringify(c)!==JSON.stringify(data))renderBio(app,data);
  countView(u).then(n=>{if(n!=null){const v=app.querySelector('.vw b');if(v)v.textContent=fmtViews(n,u)}});
}
function msg(h,p){const d=el('div','center');const i=el('div');i.append(el('h1','',h),el('p','',p));d.append(i);app.replaceChildren(d)}

const em=u=>u.toLowerCase()+'@users.devmuhamad.com';
/* ---- Page loader: each page lives in its own .js/.css file and loads only when needed ---- */
/* ---------- this phone: one id kept in 3 places, so clearing one does not reset it ---------- */
const DEV=(()=>{const K='lb_dev',ok=v=>/^[A-Za-z0-9-]{16,64}$/.test(v||'');let id=null;
  try{id=localStorage.getItem(K)}catch{}
  if(!ok(id)){const m=document.cookie.match(/(?:^|; )lb_dev=([^;]+)/);if(m)id=decodeURIComponent(m[1])}
  if(!ok(id))id=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2));
  const save=v=>{try{localStorage.setItem(K,v)}catch{}try{document.cookie='lb_dev='+v+';path=/;max-age=63072000;samesite=lax'+(location.protocol==='https:'?';secure':'')}catch{}};
  save(id);
  const ready=new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res(id)}};setTimeout(fin,500);
    try{const r=indexedDB.open('lb',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onerror=fin;
      r.onsuccess=()=>{try{const st=r.result.transaction('kv','readwrite').objectStore('kv'),g=st.get(K);
        g.onsuccess=()=>{const v=g.result;if(ok(v)&&v!==id){id=v;save(v)}else if(!ok(v))st.put(id,K);fin()};g.onerror=fin}catch{fin()}}}catch{fin()}});
  const fp=async()=>{const n=navigator,s=[n.userAgent,screen.width+'x'+screen.height,devicePixelRatio,(Intl.DateTimeFormat().resolvedOptions().timeZone||''),n.language,n.hardwareConcurrency||'',n.deviceMemory||'',n.platform||''].join('|');
    try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
    catch{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return'h'+(h>>>0).toString(16)}};
  return{get:()=>ready,fp}})();

/* ---------- errors on people's phones go to Admin (a few per visit, no personal data) ---------- */
(()=>{let n=0;const seen=new Set();
  const send=(m,st)=>{m=String(m||'').slice(0,300);if(!m||n>=5||seen.has(m)||/^Script error\.?$|ResizeObserver/.test(m))return;seen.add(m);n++;
    try{sb.rpc('log_error',{msg:m,stack:String(st||'').slice(0,1500),page:(location.pathname+location.hash).slice(0,200),ua:navigator.userAgent.slice(0,200)}).then(()=>{},()=>{})}catch{}};
  addEventListener('error',e=>send(e.message,e.error&&e.error.stack));
  addEventListener('unhandledrejection',e=>{const r=e.reason;send(r&&r.message||r,r&&r.stack)})})();

const VER='48';
const BASE=/\/$|\.[a-z]+$/i.test(location.pathname)?location.pathname.replace(/[^/]*$/,''):location.pathname+'/';
const need=n=>need.c[n]||(need.c[n]=new Promise((ok,no)=>{
  const l=document.createElement('link'),s=document.createElement('script');let k=0;
  const d=()=>{if(++k===2)ok()},f=()=>{delete need.c[n];no(new Error('load '+n))};
  l.rel='stylesheet';l.href=BASE+n+'.css?v='+VER;s.src=BASE+n+'.js?v='+VER;
  l.onload=s.onload=d;l.onerror=s.onerror=f;document.head.append(l,s)}));need.c={};
async function authPage(w){
  loading();
  try{await need('Login');if(w==='register')await need('Register')}
  catch{return msg('Could not load the page','Check your internet connection and try again.')}
  w==='register'?showRegister():showLogin()}

/* ---- Music helpers: YouTube, start/end (stored in the URL hash as #s=..&e=..), video -> MP3 ---- */
function parseMusic(u){u=String(u||'');const i=u.indexOf('#');let s=0,e=0;
  if(i>=0){const p=new URLSearchParams(u.slice(i+1));s=Math.max(0,Number(p.get('s'))||0);e=Math.max(0,Number(p.get('e'))||0)}
  return{base:i<0?u:u.slice(0,i),s,e}}
function buildMusic(b,s,e){const p=[];if(s)p.push('s='+Math.round(s));if(e)p.push('e='+Math.round(e));return b+(p.length?'#'+p.join('&'):'')}
function parseT(v){v=String(v||'').trim();if(!v)return null;let m;
  if(/^\d+$/.test(v))return +v;
  if(m=v.match(/^(\d+):([0-5]?\d)$/))return +m[1]*60+ +m[2];
  if(m=v.match(/^(\d+):([0-5]?\d):([0-5]?\d)$/))return +m[1]*3600+ +m[2]*60+ +m[3];
  return false}
const fmtT=x=>x?Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0'):'';
function ytId(u){try{const x=new URL(String(u).trim());const h=x.hostname.replace(/^(www|m|music)\./,'');let id='';
  if(h==='youtu.be')id=x.pathname.split('/')[1]||'';
  else if(h==='youtube.com'||h==='youtube-nocookie.com'){if(x.pathname==='/watch')id=x.searchParams.get('v')||'';else{const m=x.pathname.match(/^\/(?:shorts|embed|live|v)\/([\w-]{11})/);id=m?m[1]:''}}
  return /^[\w-]{11}$/.test(id)?id:''}catch{return''}}
function ytStart(u){try{const x=new URL(String(u).trim()),t=x.searchParams.get('t')||x.searchParams.get('start')||'';
  const m=t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);return m?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):0}catch{return 0}}
let ytLoad=null;
function loadYT(){return ytLoad||(ytLoad=new Promise(res=>{
  if(window.YT&&YT.Player)return res();
  const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev&&prev();res()};
  const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';document.head.append(s)}))}
/* Wraps a hidden YouTube player so it behaves like an <audio> element */
function ytAudio(host,id,start){
  const a={paused:true,onplay:null,onpause:null,onplaying:null,onwaiting:null,onended:null,onloadedmetadata:null,ondurationchange:null,ontimeupdate:null};
  const w=document.createElement('div');w.className='yt';const slot=document.createElement('div');w.append(slot);host.append(w);
  let p=null,ready=false,want=false,pt=0,mu=false;
  loadYT().then(()=>{if(!w.isConnected)return;
    p=new YT.Player(slot,{width:'200',height:'200',videoId:id,playerVars:{playsinline:1,controls:0,disablekb:1,fs:0,rel:0,start:Math.floor(start||0)},events:{
      onReady:()=>{ready=true;if(mu)p.mute();a.onloadedmetadata&&a.onloadedmetadata();if(want)p.playVideo()},
      onStateChange:e=>{const s=e.data;
        if(s===1){a.paused=false;a.onplay&&a.onplay();a.onplaying&&a.onplaying()}
        else if(s===2){a.paused=true;a.onpause&&a.onpause()}
        else if(s===3){a.onwaiting&&a.onwaiting()}
        else if(s===0){a.paused=true;a.onended&&a.onended()}}}})});
  Object.defineProperties(a,{
    currentTime:{get:()=>ready?(p.getCurrentTime()||0):pt,set:v=>{pt=v;if(ready)p.seekTo(v,true)}},
    duration:{get:()=>ready?(p.getDuration()||NaN):NaN},
    seeking:{get:()=>false},
    muted:{get:()=>mu,set:v=>{mu=!!v;if(ready){try{mu?p.mute():p.unMute()}catch{}}}}});
  a.play=()=>{want=true;if(ready)p.playVideo();return Promise.resolve()};
  a.pause=()=>{want=false;if(ready){try{p.pauseVideo()}catch{}}};
  return a}

/* ---- Dashboard: the live editor lives in Editor.js / Editor.css ---- */
let S={p:null,links:[],soc:[]};
const pubUrl=()=>location.origin+'/'+S.p.username;
async function showDash(user){
  loading();
  try{await need('Editor')}catch{return msg('Could not load the editor','Check your internet connection and try again.')}
  startEditor(user)}

/* keep the app's files on the phone so it opens fast even with slow internet */
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register(BASE+'sw.js',{scope:BASE}).catch(()=>{}));
route();
