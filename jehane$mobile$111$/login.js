// پەڕەی چوونەژوورەوە — پینکۆدی ٤ ژمارەیی، یان وشەی demo
const $ = id => document.getElementById(id);
const LEN = 4, DEMO_WORDS = ['demo', 'دیمۆ'];
const touch = matchMedia('(hover: none)').matches;
let code = '', busy = false, msgTimer;

// ── ڕەنگ و ناوی دوکان ──
function brand(b) {
  if(!b) return;
  document.documentElement.classList.toggle('dark', b.theme_mode !== 'light');
  if(/^#[0-9a-f]{6}$/i.test(b.primary_color || '')) document.documentElement.style.setProperty('--p', b.primary_color);
  if(b.store_name) $('store').textContent = b.store_name;
  document.querySelector('meta[name=theme-color]').content = b.theme_mode === 'light' ? '#F0F4FF' : '#080d1a';
}
try { brand(JSON.parse(localStorage.getItem('ms_brand'))); } catch(e) {}
fetch(`${SUPABASE_URL}/rest/v1/settings?id=eq.1&select=store_name,primary_color,theme_mode`, { headers: { apikey: SUPABASE_KEY }, cache: 'no-store' })
  .then(r => r.ok ? r.json() : [])
  .then(([b]) => { if(b) { brand(b); localStorage.setItem('ms_brand', JSON.stringify(b)); } })
  .catch(() => {});

const h = new Date().getHours();
$('greet').textContent = h < 5 ? 'شەوت باش' : h < 12 ? 'بەیانیت باش' : h < 17 ? 'نیوەڕۆت باش' : h < 21 ? 'ئێوارەت باش' : 'شەوت باش';

// ── نووسین ──
function say(text, cls = '') {
  clearTimeout(msgTimer);
  document.body.classList.remove('bad', 'busy', 'ok');
  if(cls) { void document.body.offsetWidth; document.body.classList.add(cls); }
  $('msg').textContent = text;
}
function draw() {
  const letters = /\D/.test(code);
  [...$('slots').children].forEach((s, i) => {
    s.className = i < code.length ? (letters ? 'on txt' : 'on') : i === code.length ? 'next' : '';
    s.textContent = letters ? code[i] || '' : '';
  });
  $('code').value = code;
}
function fail(text) {
  code = ''; busy = false; draw(); say(text, 'bad');
  navigator.vibrate?.(120);
  msgTimer = setTimeout(() => say('پینکۆدەکەت بنووسە'), 6000);
}
// ژمارەی کوردی/عەرەبی دەبنە ژمارەی ئاسایی
const clean = s => s.toLowerCase().replace(/\s/g, '').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6F0).slice(0, LEN);

function setCode(v) {
  if(busy) { $('code').value = code; return; }
  v = clean(v);
  if(!/^\d*$/.test(v) && !DEMO_WORDS.some(w => w.startsWith(v))) return fail('تەنها ژمارە بنووسە، یان وشەی demo');
  if(document.body.classList.contains('bad')) say('پینکۆدەکەت بنووسە');
  code = v; draw();
  if(DEMO_WORDS.includes(code)) startDemo();
  else if(code.length === LEN && /^\d+$/.test(code)) signIn();
}

async function signIn() {
  busy = true; say('چاوەڕێ بە...', 'busy');
  let data;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/app_login`, {
      method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_pin: code })
    });
    if(!r.ok) return fail('سێرڤەر وەڵام ناداتەوە — کەمێکی تر هەوڵ بدەوە');
    data = await r.json();
  } catch(e) {
    return fail(navigator.onLine ? 'پەیوەندی بە سێرڤەرەوە نەکرا' : 'ئینتەرنێت نییە — بۆ چوونەژوورەوە پێویستە');
  }
  if(data.error === 'locked') return fail('هەوڵی زۆر درا — ١٥ خولەک چاوەڕێ بکە');
  if(data.error) return fail('پینکۆد هەڵەیە، دووبارە هەوڵ بدەوە');
  sessionStorage.setItem('ms_token', data.token);
  sessionStorage.setItem('ms_current_user', JSON.stringify(data.user));
  enter('بەخێربێیت، ' + data.user.name);
}
function startDemo() {
  busy = true;
  sessionStorage.removeItem('ms_demo_db');
  sessionStorage.setItem('ms_demo', '1');
  enter('دیمۆ ئامادە دەکرێت...');
}
function enter(text) {
  say(text, 'ok');
  navigator.vibrate?.(20);
  setTimeout(() => location.replace('index.html'), 220);
}

// ── ڕووداوەکان ──
$('pad').addEventListener('click', e => {
  const b = e.target.closest('button');
  if(!b || busy) return;
  const k = b.dataset.k;
  if(k === 'abc') return $('code').focus();
  navigator.vibrate?.(8);
  setCode(k === 'del' ? code.slice(0, -1) : /\D/.test(code) ? k : code + k);
});
$('code').addEventListener('input', e => setCode(e.target.value));
$('code').addEventListener('focus', () => { if(touch) document.body.classList.add('typing'); });
$('code').addEventListener('blur', () => document.body.classList.remove('typing'));
addEventListener('keydown', e => {
  if(document.activeElement !== $('code') && !e.metaKey && !e.ctrlKey && (e.key.length === 1 || e.key === 'Backspace') && e.key !== ' ') $('code').focus();
  const b = document.querySelector(`.pad [data-k="${e.key === 'Backspace' ? 'del' : /^\d$/.test(e.key) ? e.key : '-'}"]`);
  if(b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 110); }
});
$('demoBtn').addEventListener('click', () => { if(!busy) startDemo(); });
if(!touch) $('code').focus();
draw();

// ── سیستەمەکە لە پشتەوە ئامادە بکە تا دوای پینکۆد دەستبەجێ بکرێتەوە ──
if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
addEventListener('load', () => ['style.css?v=4.0.0', 'app.js?v=4.0.0', 'invoices.js?v=4.0.0', 'demo.js?v=4.0.0'].forEach(href => {
  document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href }));
}));
