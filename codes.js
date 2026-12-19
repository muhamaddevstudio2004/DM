/* =====================================================================
   Academic Builder — shared download codes, print-shop mode and admin panel
   Used by report.html, seminar.html and poster.html (one Supabase for all).
   V4.1: the CV uses the Report's codes (the server sees "report"; only the words on the code card say CV).
   ===================================================================== */
(function(){
"use strict";
/* ---- one Supabase for both systems ---- */
const CFG={
 url:"https://niiznyukddmmdqajmpcl.supabase.co",      /* Project Settings > API > Project URL */
 key:"sb_publishable_wnhwx9LqUR5JnI4A_iVFjA_qvIGv7Lj",  /* Project Settings > API > anon / publishable key */
 wa:"9647509628683",                                  /* your WhatsApp number */
 ai:true   /* built-in AI generation on? turn off with false if you have not deployed the ai-generate function */
};
const A=window.ACodes={};
let APP="report",KIND="report",LEG=null,VER="",LANG=()=>"en",ON=()=>{};
const X=s=>String(s==null?"":s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const LS={g:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(x){return d}},s:(k,v)=>{try{localStorage.setItem(k,v)}catch(x){}},r:k=>{try{localStorage.removeItem(k)}catch(x){}}};
const cfgOk=()=>CFG.url.indexOf("YOUR_")!==0&&CFG.key.indexOf("YOUR_")!==0;
const call=async(base,key,fn,body)=>{const r=await fetch(base.replace(/\/+$/,"")+"/rest/v1/rpc/"+fn,{method:"POST",headers:{"Content-Type":"application/json","apikey":key,"Authorization":"Bearer "+key},body:JSON.stringify(body)});
 if(r.status===404){const er=new Error("missing");er.missing=1;throw er}if(!r.ok)throw new Error("http "+r.status);return await r.json()};
const rpc=async(fn,body)=>{if(!cfgOk())return{error:"cfg"};try{const v=await call(CFG.url,CFG.key,fn,body);return v&&typeof v==="object"?v:{error:"net"}}catch(x){return{error:x&&x.missing?"sql":"net"}}};
A.rpc=rpc;

/* ---- this device ---- */
const DID=(()=>{let v=LS.g("ab-device","");if(!/^[A-Za-z0-9-]{8,64}$/.test(v)){try{v=crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("")}catch(x){v="d"+Date.now().toString(36)+Math.random().toString(36).slice(2,12)}LS.s("ab-device",v)}return v})();
const devOf=()=>{const u=navigator.userAgent||"",ip=/iPhone|iPad|iPod/.test(u)||(navigator.maxTouchPoints>1&&/Macintosh/.test(u)),tb=/iPad|Tablet/i.test(u)||(/Android/i.test(u)&&!/Mobile/i.test(u))||(ip&&!/iPhone|iPod/.test(u)),k=tb?"tablet":/Mobi|iPhone|Android/i.test(u)?"mobile":"desktop",os=ip?"iOS":/Android/i.test(u)?"Android":/Windows/i.test(u)?"Windows":/Mac/i.test(u)?"macOS":/Linux/i.test(u)?"Linux":"?",br=/Edg\//.test(u)?"Edge":/OPR\//.test(u)?"Opera":/Firefox|FxiOS/.test(u)?"Firefox":/Chrome|CriOS/.test(u)?"Chrome":/Safari/.test(u)?"Safari":"?";return k+"|"+os+"|"+br};

/* ---- print-shop subscription stored on this device (shared by Report and Seminar on the same website) ---- */
const SHK="ab-shop";
const shopGet=()=>{try{const o=JSON.parse(LS.g(SHK,"null"));return o&&o.t?o:null}catch(x){return null}};
const shopSet=o=>LS.s(SHK,JSON.stringify(o));
const shopDel=()=>LS.r(SHK);
const daysLeft=iso=>iso?Math.ceil((new Date(iso)-Date.now())/864e5):null;
const fdate=iso=>{const d=new Date(iso);return isNaN(d)?"":d.getFullYear()+"/"+String(d.getMonth()+1).padStart(2,"0")+"/"+String(d.getDate()).padStart(2,"0")};

/* ---- texts (English / Kurdish / Arabic) ---- */
const TX={
 en:{inst:"Install as an app",instD:"Opens faster, full screen, from your home screen.",instIos:"In Safari tap Share ⬆ then “Add to Home Screen”.",instB:"Install",t:"Download code",dr:"You need a code to download the report. The watermark is not in the downloaded file.",ds:"You need a code to download the seminar. The watermark is not in the downloaded file.",dp:"You need a code to download the poster.",dc:"You need a code to download your CV. The watermark is not in the downloaded file.",shopHint:"Print shop? Enter your monthly code once. It then works on this device for the whole month without a code.",ph:"Enter code",ok:"Confirm",wa:"Get a code on WhatsApp",x:"Close",chk:"Checking…",
  invalid:"Invalid code.",used:"This code was already used.",expired:"This code has expired.",paused:"This code is paused. Please contact us.",wrong_report:"This code works only in the Seminar system.",wrong_seminar:"This code works only in the Report system.",wrong_poster:"This code does not work in the Poster system.",devices:"This code is already active on the maximum number of devices.",limit:"Too many attempts. Please wait a moment and try again.",net:"No internet connection. Please try again.",cfg:"The system is not configured.",
  msg:"Hello, I would like to get a download code.",shop:"Print shop",act:"Print shop activated ✓ until {d}",mu:"Download {u} of {m} ✓ — {l} left",muT:"Download {u}/{m}",muL:"{l} downloads left",muL1:"1 download left",muLast:"That was the last download",muCode:"Your download code",muOf:"{u} of {m} downloads used",muExp:"Valid until {d}",muDone:"All downloads used",muEnd:"Download {u} of {m} ✓ — this was the last one",muSaved:"Your code: {u}/{m} downloads used",muUsed:"All {m} downloads of this code are used ({m}/{m}).",left:"{k} days left",lastDay:"Last day",soon:"Your subscription ends in {k} day(s).",ended:"Your print-shop subscription has ended.",pausedB:"Your print-shop subscription is paused.",renew:"Renew on WhatsApp",renewMsg:"Hello, I would like to renew the print-shop subscription: {n}",out:"Sign out",sure:"Sure? Tap again",otherApp:"This subscription is not for this system.",checking:"Checking subscription…"},
 ckb:{inst:"وەک ئەپ دایبمەزرێنە",instD:"خێراتر دەکرێتەوە، پڕ بە شاشە، ڕاستەوخۆ لە شاشەی سەرەکی.",instIos:"لە Safari دوگمەی Share ⬆ دابگرە، پاشان «Add to Home Screen».",instB:"دامەزراندن",t:"کۆدی دابەزاندن",dr:"بۆ دابەزاندنی ڕاپۆرتەکە کۆدێکت پێویستە. watermark لە فایلی دابەزێنراودا نابێت.",ds:"بۆ دابەزاندنی سیمینارەکە کۆدێکت پێویستە. watermark لە فایلی دابەزێنراودا نابێت.",dp:"بۆ دابەزاندنی پۆستەرەکە کۆدێکت پێویستە.",dc:"بۆ دابەزاندنی CVـیەکە کۆدێکت پێویستە. watermark لە فایلی دابەزێنراودا نابێت.",shopHint:"پەراوگەیت؟ کۆدی مانگانەکەت تەنها یەکجار بنووسە، دواتر بۆ هەموو ماوەی بەشداربوونەکەت لەسەر ئەم ئامێرە بێ کۆد دادەبەزێنیت.",ph:"کۆد بنووسە",ok:"دڵنیاکردنەوە",wa:"وەرگرتنی کۆد لە واتساپ",x:"داخستن",chk:"پشکنین…",
  invalid:"کۆدەکە هەڵەیە.",used:"ئەم کۆدە پێشتر بەکارهێنراوە.",expired:"ئەم کۆدە بەسەرچووە.",paused:"ئەم کۆدە ڕاگیراوە. پەیوەندیمان پێوە بکە.",wrong_report:"ئەم کۆدە تەنها لە سیستەمی سیمینار کار دەکات.",wrong_seminar:"ئەم کۆدە تەنها لە سیستەمی ڕاپۆرت کار دەکات.",wrong_poster:"ئەم کۆدە لە سیستەمی پۆستەر کار ناکات.",devices:"ئەم کۆدە لەسەر زۆرترین ژمارەی ئامێری ڕێگەپێدراو چالاک کراوە.",limit:"هەوڵی زۆر درا. کەمێک چاوەڕێ بکە و دووبارە هەوڵ بدەوە.",net:"پەیوەندی بە ئینتەرنێتەوە نییە. دووبارە هەوڵ بدەوە.",cfg:"سیستەمەکە ڕێکنەخراوە.",
  msg:"سڵاو، دەمەوێت کۆدی دابەزاندن وەربگرم.",shop:"پەراوگە",act:"پەراوگە چالاک کرا ✓ تا {d}",mu:"داگرتنی {u} لە {m} ✓ — {l} ماوە",muT:"داگرتن {u}/{m}",muL:"{l} داگرتن ماوە",muL1:"1 داگرتن ماوە",muLast:"ئەمە دوایین داگرتن بوو",muCode:"کۆدی داگرتنەکەت",muOf:"{u} لە {m} داگرتن بەکارهاتووە",muExp:"تا {d} کار دەکات",muDone:"هەموو داگرتنەکان بەکارهاتوون",muEnd:"داگرتنی {u} لە {m} ✓ — ئەمە دوایین داگرتن بوو",muSaved:"کۆدەکەت: {u}/{m} داگرتن بەکارهاتووە",muUsed:"هەموو {m} داگرتنەکەی ئەم کۆدە بەکارهاتوون ({m}/{m}).",left:"{k} ڕۆژ ماوە",lastDay:"دوایین ڕۆژە",soon:"بەشداربوونەکەت {k} ڕۆژی تر تەواو دەبێت.",ended:"بەشداربوونی پەراوگەکەت تەواو بووە.",pausedB:"بەشداربوونی پەراوگەکەت ڕاگیراوە.",renew:"نوێکردنەوە بە واتساپ",renewMsg:"سڵاو، دەمەوێت بەشداربوونی پەراوگە نوێ بکەمەوە: {n}",out:"دەرچوون",sure:"دڵنیایت؟ دووبارە دابگرە",otherApp:"ئەم بەشداربوونە بۆ ئەم سیستەمە نییە.",checking:"پشکنینی بەشداربوون…"},
 ar:{inst:"ثبّته كتطبيق",instD:"يفتح أسرع وبملء الشاشة من الشاشة الرئيسية.",instIos:"في Safari اضغط مشاركة ⬆ ثم «إضافة إلى الشاشة الرئيسية».",instB:"تثبيت",t:"رمز التحميل",dr:"تحتاج إلى رمز لتحميل التقرير. العلامة المائية لا تكون في الملف الذي يتم تنزيله.",ds:"تحتاج إلى رمز لتحميل السمنار. العلامة المائية لا تكون في الملف الذي يتم تنزيله.",dp:"تحتاج إلى رمز لتحميل البوستر.",dc:"تحتاج إلى رمز لتحميل سيرتك الذاتية. العلامة المائية لا تكون في الملف الذي يتم تنزيله.",shopHint:"مكتبة طباعة؟ أدخل رمزك الشهري مرة واحدة فقط، وبعدها تحمّل على هذا الجهاز طوال مدة الاشتراك بدون رمز.",ph:"اكتب الرمز",ok:"تأكيد",wa:"الحصول على الرمز عبر واتساب",x:"إغلاق",chk:"جارٍ التحقق…",
  invalid:"الرمز غير صحيح.",used:"تم استخدام هذا الرمز من قبل.",expired:"انتهت صلاحية هذا الرمز.",paused:"هذا الرمز موقوف. تواصل معنا.",wrong_report:"هذا الرمز يعمل في نظام السمنار فقط.",wrong_seminar:"هذا الرمز يعمل في نظام التقرير فقط.",wrong_poster:"هذا الرمز لا يعمل في نظام البوستر.",devices:"هذا الرمز مفعّل على الحد الأقصى من الأجهزة.",limit:"محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.",net:"لا يوجد اتصال بالإنترنت. أعد المحاولة.",cfg:"النظام غير مُعدّ.",
  msg:"مرحباً، أريد الحصول على رمز التحميل.",shop:"مكتبة",act:"تم تفعيل المكتبة ✓ حتى {d}",mu:"التنزيل {u} من {m} ✓ — بقي {l}",muT:"التنزيل {u}/{m}",muL:"بقي {l} تنزيلات",muL1:"بقي تنزيل واحد",muLast:"كان هذا آخر تنزيل",muCode:"رمز التنزيل الخاص بك",muOf:"استُخدم {u} من {m} تنزيلات",muExp:"صالح حتى {d}",muDone:"استُخدمت كل التنزيلات",muEnd:"التنزيل {u} من {m} ✓ — كان هذا الأخير",muSaved:"رمزك: استُخدم {u}/{m} تنزيلات",muUsed:"استُخدمت كل تنزيلات هذا الرمز ({m}/{m}).",left:"متبقٍ {k} يوم",lastDay:"اليوم الأخير",soon:"ينتهي اشتراكك بعد {k} يوم.",ended:"انتهى اشتراك المكتبة.",pausedB:"اشتراك المكتبة موقوف.",renew:"التجديد عبر واتساب",renewMsg:"مرحباً، أريد تجديد اشتراك المكتبة: {n}",out:"خروج",sure:"متأكد؟ اضغط مرة أخرى",otherApp:"هذا الاشتراك ليس لهذا النظام.",checking:"جارٍ التحقق من الاشتراك…"}};
const TL=()=>TX[LANG()]||TX.en;
const msgFor=r=>{const L=TL(),k=r&&r.r;if(k==="wrong_app")return L["wrong_"+APP];return L[k]||L.net};

/* ---- small UI helpers ---- */
const IC={dl:'<path d="M12 3v12m0 0l-5-5m5 5l5-5M4 19h16"/>',shop:'<path d="M3 9l1.5-5h15L21 9M3 9h18M3 9v1.5a3 3 0 006 0V9m0 1.5a3 3 0 006 0V9m0 1.5a3 3 0 006 0V9M5 13v8h14v-8M10 21v-5h4v5"/>',wa:'<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5z"/>',out:'<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
function css(){if(document.getElementById("ab-css"))return;const s=document.createElement("style");s.id="ab-css";s.textContent=`
.abb{display:flex;align-items:center;gap:12px;margin:0 0 12px;padding:12px 14px;border:1.5px solid var(--bd);border-inline-start:5px solid #2e7d4f;border-radius:14px;background:var(--card,#fff);color:var(--fg)}
.abb.warn{border-inline-start-color:#c98a00;background:#fffaf0}.abb.bad{border-inline-start-color:#b00020;background:#fff5f6}
.abb .abb-ic{flex:none;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:var(--ac);color:var(--yl)}.abb .abb-ic svg{width:22px;height:22px}
.abb .abb-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.abb .abb-tx b{font-size:15px;color:var(--ac);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.abb .abb-tx small{font-size:13px;color:var(--mut);line-height:1.4}
.abb.warn .abb-tx small{color:#8a5a00;font-weight:700}.abb.bad .abb-tx small{color:#b00020;font-weight:700}
.abb button{flex:none;min-height:40px;padding:6px 10px;border-radius:10px;font-size:12px;font-weight:700;gap:5px}.abb button svg{width:17px;height:17px}
.abb .abb-wa{background:var(--ac);color:var(--yl);border-color:var(--ac)}.abb .abb-out.arm{color:#b00020;border-color:#b00020}
.abi{display:flex;align-items:center;gap:12px;margin:0 0 12px;padding:10px 12px;border:1.5px dashed var(--bd);border-radius:14px;background:var(--card,#fff);color:var(--fg)}
.abi .abb-ic{flex:none;width:38px;height:38px;border-radius:10px;display:grid;place-items:center;background:var(--yl);color:var(--ac)}.abi .abb-ic svg{width:20px;height:20px}
.abi .abb-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.abi .abb-tx b{font-size:14px;color:var(--ac)}.abi .abb-tx small{font-size:12.5px;color:var(--mut);line-height:1.45}
.abi button{flex:none;min-height:38px;padding:6px 12px;border-radius:10px;font-size:13px;font-weight:700}.abi .abi-go{background:var(--ac);color:var(--yl);border-color:var(--ac)}.abi .abi-x{min-width:38px;padding:0;font-size:18px;line-height:1;color:var(--mut);background:none;border:none}
.abb-row{display:flex;flex-direction:column;gap:6px}@media(max-width:420px){.abb{flex-wrap:wrap}.abb .abb-tx{flex:1 1 60%}.abb-row{flex-direction:row;width:100%}.abb-row button{flex:1}}
#abt{position:fixed;left:50%;transform:translateX(-50%);bottom:96px;background:#2b2340;color:#fff;padding:10px 18px;border-radius:22px;font:600 14px/1.3 system-ui,sans-serif;z-index:100001;max-width:86vw;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.3)}`;document.head.appendChild(s)}
function toast(m,ms){let t=document.getElementById("abt");if(!t){t=document.createElement("div");t.id="abt";document.body.appendChild(t)}t.textContent=m;t.hidden=!m;clearTimeout(t._t);if(ms)t._t=setTimeout(()=>{t.hidden=true},ms)}

/* ---- code dialog ---- */
async function redeemAll(c){
 const r=await rpc("redeem",{p_code:c,p_app:APP,p_device:DID,p_info:devOf()+(KIND==="cv"?"|cv":"")});
 /* codes sold before the merge still work: they are checked in the old project */
 if(LEG&&(r.error==="sql"||r.r==="invalid")){try{const v=await call(LEG.url,LEG.key,"redeem_any",{p_code:c});if(v==="ok"){try{call(LEG.url,LEG.key,"log_code_use",{p_code:c,p_device:devOf()}).catch(()=>{})}catch(x){}return{r:"ok",legacy:1}}if(r.error&&typeof v==="string")return{r:v}}catch(x){}}
 if(r.error)return{r:r.error==="sql"?"cfg":r.error};return r}
/* V4.4: a code for several downloads (e.g. 10) is remembered on this device, so it is filled in next time and shows 7/10 */
const MUK="ab-multi";
const muGet=()=>{try{const o=JSON.parse(LS.g(MUK,"null"));if(o&&o.c&&o.m&&o.u<o.m&&(!o.exp||new Date(o.exp)>Date.now()))return o}catch(x){}return null};
const muFmt=(t,o)=>t.replace(/\{u\}/g,o.u).replace(/\{m\}/g,o.m).replace(/\{l\}/g,Math.max(0,o.m-o.u));
const MUI="ab-multi-info";
const muInfo=()=>{try{const o=JSON.parse(LS.g(MUI,"null"));if(!o||!o.c||!o.m)return null;if(o.exp&&new Date(o.exp)<=Date.now())return null;if(o.u>=o.m&&Date.now()-(o.at||0)>864e5)return null;return o}catch(x){return null}};
const muSeg=o=>{const n=Math.max(1,o.m),f=Math.min(n,o.u);return n<=24?`<span class="abm-seg" style="--n:${n}">${Array.from({length:n},(_,i)=>`<i${i<f?' class="on"':''}></i>`).join("")}</span>`:`<span class="abm-bar"><i style="width:${Math.round(f/n*100)}%"></i></span>`};
const muCss=()=>{if(document.getElementById("abm-css"))return;const st=document.createElement("style");st.id="abm-css";st.textContent=`
.abm-seg{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:4px;width:100%}.abm-seg i{display:block;height:7px;border-radius:4px;background:rgba(127,140,170,.25)}.abm-seg i.on{background:linear-gradient(90deg,var(--sa-g1,#d8bb74),var(--sa-g0,#f0d48a))}
.abm-bar{display:block;width:100%;height:7px;border-radius:4px;background:rgba(127,140,170,.25);overflow:hidden}.abm-bar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,var(--sa-g1,#d8bb74),var(--sa-g0,#f0d48a))}
#abmu{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translate(-50%,24px) scale(.96);opacity:0;z-index:100001;width:min(340px,calc(100% - 28px));box-sizing:border-box;padding:14px 16px;border-radius:20px;background:rgba(17,24,48,.92);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#fff;box-shadow:0 18px 40px -12px rgba(0,0,0,.5);display:grid;grid-template-columns:auto 1fr;gap:4px 12px;align-items:center;transition:transform .35s cubic-bezier(.2,.9,.25,1.2),opacity .25s;font-family:inherit;pointer-events:none}
#abmu.on{transform:translate(-50%,0) scale(1);opacity:1}
#abmu .abm-ic{grid-row:1/3;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(150deg,var(--sa-g0,#f0d48a),var(--sa-g1,#c9a352));color:#2b1f05}
#abmu .abm-ic svg{width:24px;height:24px}
#abmu b{font-size:18px;font-weight:800;line-height:1.2;letter-spacing:.2px}#abmu b bdi{direction:ltr}
#abmu small{font-size:12.5px;opacity:.8}
#abmu .abm-seg,#abmu .abm-bar{grid-column:1/-1;margin-top:8px}
#dlg .abm-now{display:grid;gap:7px;margin:0 0 12px;padding:11px 12px;border-radius:12px;background:rgba(127,140,170,.1);border:1px solid rgba(127,140,170,.22);text-align:start}
#dlg .abm-now .abm-h{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;color:var(--mut,#51627f)}
#dlg .abm-now .abm-h b{font-size:14.5px;color:var(--fg,#0f2a52);direction:ltr;unicode-bidi:isolate}
#dlg .abm-now .abm-h em{font-style:normal;font-weight:700;color:var(--ac,#143a7b)}
#sa-home .sa-mu{position:relative;z-index:1;overflow:hidden;display:grid;gap:11px;margin:16px 0 0;padding:14px 15px;border-radius:20px;color:#fff;background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(255,255,255,.07));border:1px solid rgba(255,255,255,.22);-webkit-backdrop-filter:blur(16px) saturate(160%);backdrop-filter:blur(16px) saturate(160%);box-shadow:0 14px 30px -18px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.2);animation:saIn .4s ease both}
#sa-home .sa-mu-t{display:flex;align-items:center;gap:12px}
#sa-home .sa-mu-ic{flex:none;width:42px;height:42px;border-radius:13px;display:grid;place-items:center;background:linear-gradient(150deg,#f3dfa6,#c9a352);color:#2b1f05}
#sa-home .sa-mu-ic svg{width:22px;height:22px}
#sa-home .sa-mu-tx{display:flex;flex-direction:column;flex:1;min-width:0}
#sa-home .sa-mu-tx small,#sa-home .sa-mu-n small{font-size:12px;opacity:.75}
#sa-home .sa-mu-tx b{font-size:15.5px;font-weight:700;letter-spacing:1.5px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-align:start}
#sa-home[dir=rtl] .sa-mu-tx b{text-align:right}
#sa-home .sa-mu-n{display:flex;flex-direction:column;align-items:flex-end;text-align:end}
#sa-home .sa-mu-n b{font-size:26px;font-weight:800;line-height:1.1;color:#f3dfa6}
#sa-home .sa-mu .abm-seg i,#sa-home .sa-mu .abm-bar{background:rgba(255,255,255,.16)}
#sa-home .sa-mu .abm-seg i.on,#sa-home .sa-mu .abm-bar i{background:linear-gradient(90deg,#d8bb74,#f3dfa6)}
#sa-home .sa-mu-f{margin:0;font-size:12.5px;opacity:.8}
#sa-home .sa-mu.done{background:rgba(0,0,0,.18);border-color:rgba(255,255,255,.14)}
#sa-home .sa-mu.done .sa-mu-ic{background:rgba(255,255,255,.18);color:#fff}
#sa-home .sa-mu.done .sa-mu-n b{color:#fff}`;document.head.appendChild(st)};
const muToast=o=>{muCss();let t=document.getElementById("abmu");if(t)t.remove();t=document.createElement("div");t.id="abmu";t.setAttribute("role","status");const L=TL(),l=Math.max(0,o.m-o.u);
 t.innerHTML=`<span class="abm-ic">${svg("dl")}</span><b><bdi>${X(muFmt(L.muT,o))}</bdi> ✓</b><small>${X(l===0?L.muLast:l===1?L.muL1:muFmt(L.muL,o))}</small>${muSeg(o)}`;
 document.body.appendChild(t);requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add("on")));setTimeout(()=>{t.classList.remove("on");setTimeout(()=>t.remove(),400)},5200)};
/* the Home: a card with the code, how many downloads it gives and how many were used */
A.multiCard=function(){const o=muInfo();if(!o)return"";muCss();const L=TL(),l=Math.max(0,o.m-o.u),done=l===0,c=o.c.length===8?o.c.slice(0,4)+"-"+o.c.slice(4):o.c;
 return `<div class="sa-mu${done?" done":""}"><div class="sa-mu-t"><span class="sa-mu-ic">${svg("dl")}</span><span class="sa-mu-tx"><small>${X(L.muCode)}</small><b dir="ltr">${X(c)}</b></span><span class="sa-mu-n"><b dir="ltr">${o.u}/${o.m}</b><small>${X(done?L.muDone:l===1?L.muL1:muFmt(L.muL,o))}</small></span></div>${muSeg(o)}<p class="sa-mu-f">${X(muFmt(L.muOf,o))}${o.exp?" · "+X(L.muExp.replace("{d}",fdate(o.exp))):""}</p></div>`};
function dialog(action,pre){
 if(document.getElementById("dlg"))return;
 const L=TL(),o=document.createElement("div");o.id="dlg";
 o.style.cssText="position:fixed;inset:0;z-index:99999;background:rgba(15,25,50,.5);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:18px;padding-top:calc(18px + env(safe-area-inset-top,0px));padding-bottom:calc(18px + env(safe-area-inset-bottom,0px))";
 o.innerHTML=`<style>
 #dlg .dc{background:var(--card,#fff);color:var(--fg,#0f2a52);border:1px solid var(--bd,#c9d6ea);border-top:4px solid var(--yl,#d8bb74);border-radius:14px;max-width:380px;width:100%;box-sizing:border-box;padding:22px 20px 16px;box-shadow:0 16px 44px rgba(15,42,82,.28);max-height:100%;overflow:auto}
 #dlg h3{margin:0;color:var(--ac,#143a7b);font-size:19px;font-weight:700}
 #dlg .rule{width:44px;height:2px;background:var(--yl,#d8bb74);margin:8px 0 12px;border-radius:2px}
 #dlg p.d{margin:0 0 10px;font-size:14px;color:var(--mut,#51627f);line-height:1.6}
 #dlg p.sh{display:flex;gap:8px;align-items:flex-start;margin:0 0 14px;padding:9px 11px;border-radius:10px;background:#fbf6e8;border:1px solid #e8d9a8;font-size:12.5px;line-height:1.55;color:#5a4a1a}#dlg p.sh svg{flex:none;width:18px;height:18px;margin-top:1px}
 #dlg #dlgc{width:100%;box-sizing:border-box;height:50px;text-align:center;letter-spacing:2px;font-weight:700;font-size:17px;border:1.5px solid var(--bd,#c9d6ea);border-radius:10px;background:var(--card,#fff);color:inherit;outline:none;transition:border-color .15s,box-shadow .15s;-webkit-user-select:text;user-select:text}
 #dlg #dlgc:focus{border-color:var(--ac,#143a7b);box-shadow:0 0 0 3px rgba(20,58,123,.14)}
 #dlg #dlgc::placeholder{letter-spacing:0;font-weight:400;color:var(--mut,#51627f);opacity:.7}
 #dlg .btn{width:100%;min-height:46px;border-radius:10px;font-weight:600;font-size:15px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;box-sizing:border-box}
 #dlg #dlgok{background:var(--ac,#143a7b);color:var(--yl,#d8bb74);border:1px solid var(--ac,#143a7b)}
 #dlg #dlgok:disabled{opacity:.6}
 #dlg #dlgwa{background:transparent;color:var(--ac,#143a7b);border:1px solid var(--bd,#c9d6ea);margin-top:8px}
 #dlg #dlgwa svg{width:18px;height:18px}
 #dlg #dlgx{background:transparent;border:0;color:var(--mut,#51627f);font-weight:500;font-size:14px;min-height:40px;margin-top:4px}
 </style>
 <div class="dc" role="dialog" aria-modal="true">
 <h3>${X(L.t)}</h3><div class="rule"></div><p class="d">${X(KIND==="cv"?(L.dc||L.dr):APP==="seminar"?L.ds:APP==="poster"?(L.dp||L.dr):L.dr)}</p><p class="sh">${svg("shop")}<span>${X(L.shopHint)}</span></p>
 ${(()=>{const sv=!pre&&muGet();if(!sv)return"";muCss();return `<div class="abm-now"><div class="abm-h"><span>${X(TL().muCode)}</span><em dir="ltr">${sv.u}/${sv.m}</em></div>${muSeg(sv)}<div class="abm-h"><small>${X(muFmt(TL().muL,sv))}</small></div></div>`})()}<input id="dlgc" type="text" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${X(L.ph)}">
 <p id="dlge" style="min-height:20px;margin:8px 0 6px;color:#b00020;font-size:13px;text-align:center">${X(pre||"")}</p>
 <button id="dlgok" class="btn" type="button">${X(L.ok)}</button>
 <button id="dlgwa" class="btn" type="button">${svg("wa")}${X(L.wa)}</button>
 <button id="dlgx" class="btn" type="button">${X(L.x)}</button></div>`;
 document.body.appendChild(o);
 const inp=o.querySelector("#dlgc"),er=o.querySelector("#dlge"),ok=o.querySelector("#dlgok");let busy=false;
 const msg=(t,bad)=>{er.style.color=bad?"#b00020":"var(--mut,#51627f)";er.textContent=t};
 const close=()=>o.remove();
 const go=async()=>{if(busy)return;const c=inp.value.toUpperCase().replace(/[^A-Z0-9]/g,"");
  if(c.length<4){msg(L.invalid,true);return}
  busy=true;ok.disabled=true;msg(L.chk,false);const r=await redeemAll(c);busy=false;ok.disabled=false;
  if(r.r==="ok"&&r.kind==="multi"){const o={c,u:+r.uses||1,m:+r.max||1,exp:r.expires_at||null,at:Date.now()};if(o.u<o.m)LS.s(MUK,JSON.stringify(o));else LS.r(MUK);LS.s(MUI,JSON.stringify(o));try{ON()}catch(x){}close();muToast(o);action();return}
  if(r.r==="used"&&r.max){const sv=muGet();if(sv&&sv.c===c)LS.r(MUK);{const mi=muInfo();if(mi&&mi.c===c){mi.u=+r.max;mi.m=+r.max;LS.s(MUI,JSON.stringify(mi));try{ON()}catch(x){}}}msg(muFmt(TL().muUsed,{u:+r.uses||+r.max,m:+r.max}),true);return}
  if(r.r==="ok"){if(r.shop){shopSet({t:r.shop.token,title:r.shop.title||"",exp:r.shop.expires_at,apps:r.shop.apps||[APP],ok:Date.now(),st:"ok"});try{ON()}catch(x){}toast(TL().act.replace("{d}",fdate(r.shop.expires_at)),6000)}close();action();return}
  msg(msgFor(r),true)};
 ok.onclick=go;inp.onkeydown=ev=>{if(ev.key==="Enter")go()};
 o.querySelector("#dlgwa").onclick=()=>{window.open("https://wa.me/"+CFG.wa+"?text="+encodeURIComponent(L.msg),"_blank")};
 o.querySelector("#dlgx").onclick=close;
 {const sv=muGet();if(sv&&!pre)inp.value=sv.c.length===8?sv.c.slice(0,4)+"-"+sv.c.slice(4):sv.c}
 setTimeout(()=>inp.focus(),50)}

/* one code / one active print-shop subscription = one download action */
A.gate=async function(action){
 if(document.getElementById("dlg")||A._busy)return;
 const sh=shopGet();
 if(sh&&(sh.apps||[]).includes(APP)){
  A._busy=true;toast(TL().checking);
  let r;try{r=await rpc("shop_use",{p_token:sh.t,p_app:APP,p_device:DID,p_info:devOf()+(KIND==="cv"?"|cv":"")})}finally{A._busy=false;toast("")}
  if(r.r==="ok"){shopSet(Object.assign(sh,{title:r.title||sh.title,exp:r.expires_at,apps:r.apps||sh.apps,ok:Date.now(),st:"ok"}));try{ON()}catch(x){}return action()}
  /* no internet for a moment: an active subscription that was checked in the last 24 hours keeps working */
  if(r.error==="net"&&sh.st==="ok"&&sh.exp&&new Date(sh.exp)>Date.now()&&Date.now()-(sh.ok||0)<864e5)return action();
  if(r.r==="invalid")shopDel();else if(r.r)shopSet(Object.assign(sh,{st:r.r,exp:r.expires_at||sh.exp,apps:r.apps||sh.apps}));
  try{ON()}catch(x){}
  return dialog(action,r.r&&r.r!=="invalid"?msgFor(r):"")}
 dialog(action)};

/* ---- built-in AI generation (Gemini via the ai-generate edge function) ---- */
A.shopActive=function(){const sh=shopGet();if(!sh)return false;if(!(sh.apps||[]).includes(APP))return false;if(sh.st&&sh.st!=="ok")return false;if(sh.exp&&new Date(sh.exp)<=Date.now())return false;return true};
A.canAI=function(){return CFG.ai===true};
A.aiGen=async function(prompt){
 if(!prompt||prompt.length<10)throw{code:"bad_request"};
 const sh=shopGet(),tok=sh&&sh.t||"";
 const body={p_token:tok,p_code:"",p_app:APP,p_prompt:prompt};
 const t0=Date.now();
 let j=await rpc("ai_generate",body);
 /* one quick retry only when it failed FAST (a transient network/queue hiccup on the free tier), never after a long timeout */
 if((!j||j.ok!==true)&&j&&j.error==="net"&&(Date.now()-t0)<20000){await new Promise(r=>setTimeout(r,2000));j=await rpc("ai_generate",body);}
 if(!j||j.ok!==true)throw{code:(j&&j.error)||"error",reason:j&&j.reason,status:j&&j.status};
 return j.text};
/* ---- print-shop status card on the home screen ---- */
/* ---- install as an app (PWA) ---- */
let BIP=null;
const standalone=()=>{try{return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}catch(x){return false}};
const iosSafari=()=>{const u=navigator.userAgent||"";return (/iPhone|iPad|iPod/.test(u)||(navigator.maxTouchPoints>1&&/Macintosh/.test(u)))&&/Safari\//.test(u)&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(u)};
addEventListener("beforeinstallprompt",ev=>{ev.preventDefault();BIP=ev;try{ON()}catch(x){}});
addEventListener("appinstalled",()=>{BIP=null;LS.s("ab-inst-x","1");try{ON()}catch(x){}});
A.installCard=function(){if(standalone()||LS.g("ab-inst-x","")==="1"||!document.querySelector('link[rel="manifest"]'))return"";const ios=iosSafari();if(!BIP&&!ios)return"";const L=TL();
 return `<div class="abi"><span class="abb-ic">${svg("dl")}</span><span class="abb-tx"><b>${X(L.inst)}</b><small>${X(ios?L.instIos:L.instD)}</small></span>${ios?"":`<button type="button" class="abi-go" data-ab="inst">${X(L.instB)}</button>`}<button type="button" class="abi-x" data-ab="instx" aria-label="${X(L.x)}">×</button></div>`};
A.homeBadge=function(){return badge()+A.installCard()};
const badge=function(){const sh=shopGet();if(!sh)return"";const L=TL(),n=sh.title||L.shop,k=daysLeft(sh.exp),st=sh.st||"ok",forApp=(sh.apps||[]).includes(APP);
 const bad=st!=="ok"||(k!=null&&k<=0),soon=!bad&&k!=null&&k<=3;
 const line=!forApp?L.otherApp:st==="paused"?L.pausedB:bad?L.ended:soon?(k<=1?L.lastDay:L.soon.replace("{k}",k)):(k==null?"":L.left.replace("{k}",k)+" · "+fdate(sh.exp));
 return `<div class="abb${bad||!forApp?" bad":soon?" warn":""}" role="status"><span class="abb-ic">${svg("shop")}</span><span class="abb-tx"><b dir="auto">${X(n)}</b><small>${X(line)}</small></span><span class="abb-row">${bad||soon?`<button type="button" class="abb-wa" data-ab="renew">${svg("wa")}<span>${X(L.renew)}</span></button>`:""}<button type="button" class="abb-out" data-ab="out">${svg("out")}<span>${X(L.out)}</span></button></span></div>`};
document.addEventListener("click",async ev=>{const b=ev.target.closest&&ev.target.closest("[data-ab]");if(!b)return;const a=b.dataset.ab,L=TL(),sh=shopGet();
 if(a==="inst"){if(BIP){const p=BIP;BIP=null;try{await p.prompt();await p.userChoice}catch(x){}try{ON()}catch(x){}}return}
 if(a==="instx"){LS.s("ab-inst-x","1");const c=b.closest(".abi");if(c)c.remove();return}
 if(a==="renew"){window.open("https://wa.me/"+CFG.wa+"?text="+encodeURIComponent(L.renewMsg.replace("{n}",(sh&&sh.title)||"")),"_blank");return}
 if(a==="out"){if(!b.dataset.arm){b.dataset.arm=1;b.classList.add("arm");const h=b.innerHTML;b.textContent=L.sure;setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.classList.remove("arm");b.innerHTML=h}},3000);return}
  if(sh)rpc("shop_logout",{p_token:sh.t,p_device:DID});shopDel();try{ON()}catch(x){}}});
A.refresh=async function(){const sh=shopGet();if(!sh)return;const r=await rpc("shop_status",{p_token:sh.t,p_device:DID});if(r.error)return;
 if(r.r==="invalid")shopDel();else shopSet(Object.assign(sh,{title:r.title||sh.title,exp:r.expires_at,apps:r.apps||sh.apps,st:r.r,ok:r.r==="ok"?Date.now():sh.ok}));try{ON()}catch(x){}};

/* ---- error reporting ---- */
function errs(){
 if(!window.__cap){window.__errq=window.__errq||[];window.__onerr=null;
  window.__cap=function(m,w,st){try{m=String(m==null?"":m);if(!m||/^Script error\.?$/i.test(m)||/ResizeObserver loop/i.test(m)||/Non-Error promise rejection/i.test(m)||/Failed to fetch|Load failed|NetworkError|\[object Object\]/i.test(m))return;const o={m:m.slice(0,400),w:String(w||"js").slice(0,40),st:String(st||"").slice(0,1500)};window.__lastErr=o;window.__errq.push(o);if(window.__onerr)window.__onerr()}catch(x){}};
  window.logAppError=window.logAppError||function(x,w){window.__cap(x&&x.message?x.message:x,w,x&&x.stack)};
  window.addEventListener("error",ev=>{if(ev.target&&ev.target!==window)return;window.__cap((ev.message||"")+(ev.filename?" @"+String(ev.filename).split("/").pop()+":"+ev.lineno:""),"js",ev.error&&ev.error.stack)});
  window.addEventListener("unhandledrejection",ev=>{const r=ev.reason;if(r&&r.code=="declined")return;window.__cap(r&&r.message?r.message:r,"promise",r&&r.stack)})}
 const seen=new Set();let n=0;
 const flush=()=>{while(window.__errq.length){const o=window.__errq.shift(),k=o.w+"|"+o.m;if(seen.has(k)||n>=12)continue;seen.add(k);n++;rpc("log_app_error",{p_msg:o.m,p_where:o.w,p_stack:o.st,p_device:devOf(),p_ver:VER,p_url:String(location.pathname||"").slice(0,120),p_app:APP})}};
 window.__onerr=flush;flush()}

A.init=function(o){o=o||{};KIND=["report","seminar","poster","cv"].includes(o.app)?o.app:"report";APP=KIND==="cv"?"report":KIND;LEG=o.legacy||null;VER=o.ver||"";if(o.lang)LANG=o.lang;if(o.onChange)ON=o.onChange;
 css();errs();
 try{if("serviceWorker" in navigator&&document.querySelector('link[rel="manifest"]')&&(location.protocol==="https:"||location.hostname==="localhost"))
  {const rg=()=>navigator.serviceWorker.register("sw.js",{scope:"./"}).catch(()=>{});if(document.readyState==="complete")rg();else addEventListener("load",rg,{once:true})}}catch(x){}
 /* admin panel: tap the footer three times */
 let taps=0,tm=0;document.addEventListener("click",ev=>{const t=ev.target;if(!t.closest||!t.closest(".ftr")||t.closest("a"))return;taps++;clearTimeout(tm);tm=setTimeout(()=>{taps=0},700);if(taps>=3){taps=0;clearTimeout(tm);openNewAdmin()}},true);
 setTimeout(()=>{A.refresh()},700);
 const wm=()=>setTimeout(()=>{(window.requestIdleCallback||(f=>f()))(()=>{try{window.ARender&&ARender.warm()}catch(x){}})},1200);
 if(document.readyState==="complete")wm();else addEventListener("load",wm,{once:true})};
A.device=()=>DID;A.app=()=>APP;

/* =====================================================================
   NATIVE PAGE RENDERER — the browser itself draws each page/slide exactly as in Live
   (SVG <foreignObject> → canvas). Same engine, same CSS, same fonts as Live, and many times
   faster than html2canvas. If the browser refuses (some Safari versions) the caller falls back
   to html2canvas automatically.
   ===================================================================== */
const R=window.ARender={};
const NKEY="ar-native-ok";
const isWK=()=>{const u=navigator.userAgent||"";return /iPhone|iPad|iPod/.test(u)||(navigator.maxTouchPoints>1&&/Macintosh/.test(u))||(/Safari\//.test(u)&&!/Chrome|Chromium|CriOS|Edg|OPR|Android/.test(u))};
R.enabled=()=>{if(window.__forceH2C||isWK())return false;return LS.g(NKEY,"")!=="0"};
/* libraries load in the background after the page opens, not before it (faster first paint) */
const LIBS={jspdf:["https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",()=>window.jspdf&&window.jspdf.jsPDF],
 html2canvas:["https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",()=>window.html2canvas]},LIBP={};
R.lib=function(name){const L=LIBS[name];if(!L)return Promise.reject(new Error("lib "+name));if(L[1]())return Promise.resolve(true);
 if(!LIBP[name])LIBP[name]=new Promise((res,rej)=>{const s=document.createElement("script");s.src=L[0];s.async=true;s.crossOrigin="anonymous";
  const t=setTimeout(()=>{s.onload=s.onerror=null;s.remove();rej(new Error(name+" timeout"))},25000);
  s.onload=()=>{clearTimeout(t);L[1]()?res(true):rej(new Error(name))};s.onerror=()=>{clearTimeout(t);s.remove();rej(new Error(name))};document.head.appendChild(s)})
  .catch(x=>{delete LIBP[name];throw x});
 return LIBP[name]};
const blob2data=b=>new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(f.result);f.onerror=rej;f.readAsDataURL(b)});
const FONTCACHE=new Map();let GCSS=null;
const GFAM=["Amiri","Cairo","Noto Naskh Arabic","Noto Sans Arabic","Scheherazade New","Vazirmatn"];
/* web fonts must be embedded, an SVG image cannot use the page's fonts */
async function fontCSS(fams){return (await fontFaces(fams)).map(f=>f.x).join("\n")}
async function fontFaces(fams){
 if(!fams.length)return[];
 const link=[...document.querySelectorAll('link[rel="stylesheet"]')].find(l=>/fonts\.googleapis\.com|\/fonts\/fonts\.css/.test(l.href));if(!link)return[];
 if(!GCSS)GCSS=fetch(link.href).then(r=>{if(!r.ok)throw new Error("font css");return r.text()}).catch(x=>{GCSS=null;throw x});
 const css=await GCSS,out=[];
 const re=/(?:\/\*\s*([\w-]+)\s*\*\/\s*)?(@font-face\s*\{[^}]*\})/g;let m;
 while((m=re.exec(css))){const sub=m[1]||"",blk=m[2],fam=(blk.match(/font-family:\s*['"]?([^;'"]+)['"]?\s*;/)||[])[1];
  if(!fam||!fams.includes(fam.trim()))continue;if(sub&&!/^(arabic|latin|latin-ext)$/.test(sub))continue;
  const fw=(blk.match(/font-weight:\s*(\d+)\s*;/)||[])[1],w=fw&&!/font-style:\s*(italic|oblique)/.test(blk)?+fw:null,F=fam.trim();
  const um=blk.match(/url\(([^)]+)\)/);if(!um){out.push({fam:F,w,x:blk});continue}const url=um[1].replace(/['"]/g,"");
  if(!FONTCACHE.has(url))FONTCACHE.set(url,fetch(url).then(r=>{if(!r.ok)throw new Error("font");return r.blob()}).then(blob2data).catch(x=>{FONTCACHE.delete(url);throw x}));
  out.push({fam:F,w,x:blk.replace(um[0],"url("+await FONTCACHE.get(url)+")")})}
 return out}
/* the page CSS, with html / body / :root selectors pointed at the wrapper */
function pageCSS(){return [...document.querySelectorAll("style")].filter(s=>s.id!=="ab-css"&&s.id!=="wmcss"&&!s.closest("#dlg,#adm,#isheet,#lsh")).map(s=>s.textContent).join("\n")
 .replace(/:root/g,".fo-root").replace(/(^|[\s,{}>+~(])html(?=[\s.\[:#,{>)])/g,"$1.fo-root").replace(/(^|[\s,{}>+~(])body(?=[\s.\[:#,{>)])/g,"$1.fo-body")}
/* ---- V3.2 speed: each page carries only what it can use ----
   A page picture used to carry ALL the app's CSS (every template) and EVERY weight of every font, for every page.
   Now it carries only the CSS rules that can apply to an element of that page (same rules, same order, the original
   text) and only the font weights its text uses (chosen the way the browser chooses them). The picture is exactly the
   same, made faster. If anything cannot be read with certainty, the full CSS / all fonts are used, as before. */
const PCS=new Map();
function cssSplit(t){try{let i=0;const n=t.length;
 const str=j=>{const q=t[j];j++;while(j<n&&t[j]!==q){if(t[j]==="\\")j++;j++}if(j>=n)throw 0;return j+1};
 const com=j=>{const e=t.indexOf("*/",j+2);if(e<0)throw 0;return e+2};
 const block=inner=>{const out=[];for(;;){
  while(i<n){const c=t[i];if(c===" "||c==="\n"||c==="\t"||c==="\r"||c==="\f")i++;else if(c==="/"&&t[i+1]==="*")i=com(i);else break}
  if(i>=n){if(inner)throw 0;return out}
  if(t[i]==="}"){if(!inner)throw 0;i++;return out}
  const s0=i;let p=0;
  for(;;){if(i>=n)throw 0;const c=t[i];if(c==='"'||c==="'"){i=str(i);continue}if(c==="\\"){i+=2;continue}if(c==="/"&&t[i+1]==="*"){i=com(i);continue}
   if(c==="("||c==="[")p++;else if(c===")"||c==="]")p--;else if(p<=0&&(c==="{"||c===";"))break;else if(p<=0&&c==="}")throw 0;i++}
  const pre=t.slice(s0,i);
  if(t[i]===";"){i++;out.push({k:1,x:pre+";"});continue}
  const m=/^@([\w-]+)/.exec(pre),at=m?m[1].toLowerCase():"";
  if(at==="media"||at==="supports"||at==="container"||at==="layer"){i++;const kids=block(true);out.push({k:2,pre:pre+"{",kids});continue}
  const b0=i;i++;let d=1;
  while(d>0){if(i>=n)throw 0;const c=t[i];if(c==='"'||c==="'"){i=str(i);continue}if(c==="\\"){i+=2;continue}if(c==="/"&&t[i+1]==="*"){i=com(i);continue}if(c==="{")d++;else if(c==="}")d--;i++}
  const x=t.slice(s0,i);
  if(at||t.slice(b0+1,i-1).indexOf("{")>=0)out.push({k:1,x});else out.push({k:0,x,r:cssKeys(pre)})}};
 return block(false)}catch(x){return null}}
/* what each selector needs (classes, ids, tags that must exist in the page); null = cannot tell, so the rule is kept */
function cssKeys(sel){try{const parts=[];let d=0,s=0;
 for(let j=0;j<sel.length;j++){const c=sel[j];if(c==='"'||c==="'")return null;if(c==="("||c==="[")d++;else if(c===")"||c==="]")d--;else if(c===","&&d===0){parts.push(sel.slice(s,j));s=j+1}}parts.push(sel.slice(s));
 const out=[];
 for(let p of parts){p=p.replace(/::[\w-]+(\([^)]*\))?/g,"").replace(/:(before|after|first-letter|first-line)(?![\w-])/gi,"").trim();
  if(!p||/[\\|]/.test(p)||/[^\x00-\x7f]/.test(p))return null;
  /* every part of the selector must match some element of the page picture: collect what each part needs */
  let flat="",k=0;for(const c of p){if(c==="("||c==="["){k++;flat+=" ";continue}if(c===")"||c==="]"){k--;continue}if(k===0)flat+=(c===">"||c==="+"||c==="~"||c==="\n"||c==="\t"||c==="\r")?" ":c}
  const cls=[],ids=[],tgs=[];
  flat.split(" ").forEach(comp=>{if(!comp)return;comp.replace(/\.(-?[_a-zA-Z][\w-]*)/g,(a,b)=>{cls.push(b);return a});comp.replace(/#(-?[_a-zA-Z][\w-]*)/g,(a,b)=>{ids.push(b);return a});const tg=(comp.match(/^([a-zA-Z][\w-]*)/)||[])[1];if(tg)tgs.push(tg.toLowerCase())});
  if(!cls.length&&!ids.length&&!tgs.length)return null;
  out.push({c:cls,i:ids,t:tgs})}
 return out}catch(x){return null}}
/* the classes, ids and tags that exist in the page picture (the page itself + its wrappers) */
function cssHave(node){const c=new Set(["fo-root","fo-body","x"]),i=new Set(),t=new Set(["html","body","div","style","svg","foreignobject"]);
 document.documentElement.classList.forEach(x=>c.add(x));
 const add=el=>{const l=el.classList;if(l)for(let j=0;j<l.length;j++)c.add(l[j]);if(el.id)i.add(el.id);t.add(String(el.localName||el.tagName||"").toLowerCase())};
 add(node);const all=node.getElementsByTagName("*");for(let j=0;j<all.length;j++)add(all[j]);return{c,i,t}}
const cssMay=(r,H)=>!r||r.some(k=>k.t.every(x=>H.t.has(x))&&k.i.every(x=>H.i.has(x))&&k.c.every(x=>H.c.has(x)));
function cssKeep(items,H){let s="";for(const it of items){if(it.k===1)s+=it.x+"\n";else if(it.k===0){if(cssMay(it.r,H))s+=it.x+"\n"}else{const inner=cssKeep(it.kids,H);if(inner)s+=it.pre+"\n"+inner+"}\n"}}return s}
function pageCSSFor(node){const H=cssHave(node);
 return [...document.querySelectorAll("style")].filter(s=>s.id!=="ab-css"&&s.id!=="wmcss"&&!s.closest("#dlg,#adm,#isheet,#lsh")).map(s=>{const t=s.textContent;let it=PCS.get(t);if(it===undefined){it=cssSplit(t);if(PCS.size>60)PCS.clear();PCS.set(t,it)}return it?cssKeep(it,H):t}).join("\n")
 .replace(/:root/g,".fo-root").replace(/(^|[\s,{}>+~(])html(?=[\s.\[:#,{>)])/g,"$1.fo-root").replace(/(^|[\s,{}>+~(])body(?=[\s.\[:#,{>)])/g,"$1.fo-body")}
/* the font weights the page's text uses, per family (elements and their ::before / ::after text) */
function fontNeed(node,fams){const need=new Map();fams.forEach(f=>need.set(f,new Set()));
 const add=cs=>{if(!cs)return;const v=String(cs.fontWeight||"").trim(),w=/^\d+$/.test(v)?+v:v==="bold"?700:v==="normal"||v===""?400:null;
  String(cs.fontFamily||"").split(",").forEach(f=>{const k=f.trim().replace(/^["']|["']$/g,"");if(!need.has(k))return;const s=need.get(k);if(w==null)need.set(k,null);else if(s)s.add(w)})};
 const els=[node,...node.getElementsByTagName("*")];
 for(const el of els){add(getComputedStyle(el));for(const ps of["::before","::after"]){const c=getComputedStyle(el,ps);if(c&&c.content&&c.content!=="none"&&c.content!=="normal")add(c)}}
 return need}
/* the face the browser picks for a weight (CSS Fonts: exact, else the nearest in the standard order) */
const matchW=(av,w)=>{if(av.includes(w))return w;let c;
 if(w>=400&&w<=500){c=av.filter(a=>a>w&&a<=500);if(c.length)return c[0];c=av.filter(a=>a<w);if(c.length)return c[c.length-1];c=av.filter(a=>a>500);return c.length?c[0]:null}
 if(w<400){c=av.filter(a=>a<w);if(c.length)return c[c.length-1];c=av.filter(a=>a>w);return c.length?c[0]:null}
 c=av.filter(a=>a>w);if(c.length)return c[0];c=av.filter(a=>a<w);return c.length?c[c.length-1]:null};
function pickFaces(faces,need){const keep=new Map();
 const fams=new Set(faces.map(f=>f.fam));
 fams.forEach(fam=>{const L=faces.filter(f=>f.fam===fam),ws=need.get(fam);if(!ws||L.some(f=>f.w==null)){keep.set(fam,null);return}/* unknown = every face */
  const av=[...new Set(L.map(f=>f.w))].sort((a,b)=>a-b),k=new Set();ws.forEach(w=>{const m=matchW(av,w);if(m!=null)k.add(m)});keep.set(fam,k)});
 return faces.filter(f=>{const k=keep.get(f.fam);return k===null||k===undefined||k.has(f.w)}).map(f=>f.x).join("\n")}
async function inlineImgs(node){const im=[...node.querySelectorAll("img")];await Promise.all(im.map(async i=>{const s=i.getAttribute("src")||"";if(!s||/^data:/i.test(s))return;try{const r=await fetch(s,{mode:"cors"});if(r.ok)i.setAttribute("src",await blob2data(await r.blob()))}catch(x){}}))}
function usedFams(nodes){const set=new Set(),st=document.documentElement.style,add=v=>String(v||"").split(",").forEach(f=>{f=f.trim().replace(/^["']|["']$/g,"");if(GFAM.includes(f))set.add(f)});
 add(st.getPropertyValue("--ff"));add(st.getPropertyValue("--cf"));
 if(nodes.some(n=>n.classList.contains("rtl"))){set.add("Noto Naskh Arabic");if(nodes.some(n=>n.classList.contains("slide")))set.add("Noto Sans Arabic")}
 return [...set]}
const blankCheck=c=>{try{const t=document.createElement("canvas");t.width=24;t.height=24;const x=t.getContext("2d");x.drawImage(c,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]<235||d[i+1]<235||d[i+2]<235)n++;return n<2}catch(x){throw x}};
const toBlob=(c,q)=>new Promise((res,rej)=>{try{c.toBlob(b=>b?res(b):rej(new Error("toBlob")),"image/jpeg",q)}catch(x){rej(x)}});
/* warm-up: jsPDF + the fonts used now are fetched while the user is typing, so Download starts at once */
R.warm=function(){try{
 const cn=navigator.connection||{};R.lib("jspdf").catch(()=>{});
 /* V3.2: html2canvas is fetched ahead only where it will be used (iPhone/Safari, or if the native drawing failed before): saves mobile data */
 if(!R.enabled()&&!document.querySelector('link[data-h2c]')){const l=document.createElement("link");l.rel="prefetch";l.as="script";l.href=LIBS.html2canvas[0];l.setAttribute("data-h2c","");document.head.appendChild(l)}
 if(cn.saveData||!R.enabled())return;
 const st=document.documentElement.style,f=new Set(),add=v=>String(v||"").split(",").forEach(x=>{x=x.trim().replace(/^["']|["']$/g,"");if(GFAM.includes(x))f.add(x)});
 add(st.getPropertyValue("--ff"));add(st.getPropertyValue("--cf"));f.add("Noto Naskh Arabic");if(APP==="seminar")f.add("Noto Sans Arabic");
 fontCSS([...f]).catch(()=>{})}catch(x){}};
/* nodes: .page / .slide elements (already built, attached). Returns [{blob,u8,d}] in order. */
R.render=async function(nodes,o){o=o||{};const W=o.w,H=o.h,sc=o.scale||2,q=o.quality||.9,prog=o.progress||(()=>{});
 if(!R.enabled())throw new Error("native disabled");
 const fams=usedFams(nodes),faces=await fontFaces(fams),tail="\n.fo-root,.fo-body{margin:0;padding:0;width:"+W+"px;height:"+H+"px;overflow:hidden}";
 let full=null;const fullCSS=()=>full||(full=pageCSS()+"\n"+faces.map(f=>f.x).join("\n")+tail);
 const de=document.documentElement;
 const wk=isWK(),out=new Array(nodes.length);let done=0;
 const one=async i=>{let css;try{css=R.slim===false?null:pageCSSFor(nodes[i])+"\n"+pickFaces(faces,fontNeed(nodes[i],fams))+tail}catch(x){css=null}if(!css)css=fullCSS();
  const n=nodes[i].cloneNode(true);n.querySelectorAll(".wm,.pic-x").forEach(x=>x.remove());await inlineImgs(n);
  const root=document.createElement("div");root.className=("fo-root "+de.className).trim();["dir","lang"].forEach(a=>{if(de.getAttribute(a))root.setAttribute(a,de.getAttribute(a))});if(de.dataset.ui)root.setAttribute("data-ui",de.dataset.ui);root.setAttribute("style",de.style.cssText);
  const stl=document.createElement("style");stl.textContent=css;root.appendChild(stl);
  const body=document.createElement("div");body.className="fo-body x";body.appendChild(n);root.appendChild(body);
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><foreignObject x="0" y="0" width="'+W+'" height="'+H+'">'+new XMLSerializer().serializeToString(root)+"</foreignObject></svg>";
  const img=new Image();img.decoding="sync";
  await new Promise((res,rej)=>{img.onload=res;img.onerror=()=>rej(new Error("svg image"));img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg)});
  try{await img.decode()}catch(x){}
  const c=document.createElement("canvas");c.width=Math.round(W*sc);c.height=Math.round(H*sc);const x=c.getContext("2d");
  const draw=()=>{x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height)};
  draw();if(wk){await new Promise(r=>setTimeout(r,120));draw()}           /* Safari paints embedded images/fonts on the 2nd draw */
  if(blankCheck(c))throw new Error("blank page");                         /* also throws SecurityError if the canvas is tainted */
  const b=await toBlob(c,q),u8=new Uint8Array(await b.arrayBuffer()),d=o.dataURL?await blob2data(b):null;c.width=c.height=0;
  out[i]={blob:b,u8,d};prog(++done,nodes.length)};
 try{let k=0;const N=Math.min(wk?1:3,nodes.length);await Promise.all(Array.from({length:N},async()=>{while(k<nodes.length)await one(k++)}));LS.s(NKEY,"1");return out}
 catch(x){if(x&&(x.name==="SecurityError"||/blank page|svg image/.test(x.message||"")))LS.s(NKEY,"0");throw x}};

/* the admin panel lives in its own file (studio-admin.js), loaded only when it is opened (tap the footer 3 times) */
function openNewAdmin(){
 const go=()=>{try{window.SA_ADMIN.open({rpc})}catch(x){toast("پەنێلی بەڕێوەبەر نەکرایەوە",4000)}};
 if(window.SA_ADMIN){go();return}
 const v=(window.SA&&SA.v)||"1",s=document.createElement("script");s.src="/AcademicReportBuilder/studio-admin.js?v="+encodeURIComponent(v);
 s.onload=()=>{window.SA_ADMIN?go():toast("پەنێلی بەڕێوەبەر نەکرایەوە",4000)};s.onerror=()=>{s.remove();toast("پەنێلی بەڕێوەبەر بار نەبوو. ئینتەرنێتەکەت بپشکنە.",4000)};document.head.appendChild(s)}
A.openNewAdmin=openNewAdmin;
})();
