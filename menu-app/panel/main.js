/* دەرگا: چوونەژوورەوە، دانانی وشەی نهێنی بۆ یەکەم جار، و کۆدی دووەمی گەشەپێدەر */
const look = SLUG && keep.get('menu-look:' + SLUG);
const door = (title, inner) => { document.querySelectorAll('dialog').forEach(d => d.close()); app.innerHTML = `<main class="door"><div class="brand">${look?.logo ? `<img src="${esc(look.logo)}" alt="" width="120" height="120">` : ''}<h1>${esc(title)}</h1></div>${inner}</main>` };
const secret = (name, word, auto) => `<label>${word}<span class="pw"><input type="password" name="${name}" autocomplete="${auto}" autocapitalize="none" autocorrect="off" spellcheck="false" required maxlength="72"><button type="button" class="round" data-eye aria-label="پیشاندانی وشەکە">${icon('eye')}</button></span></label>`;
app.addEventListener('click', e => { const b = e.target.closest('[data-eye]'); if (b) { const i = $('input', b.parentNode); i.type = i.type === 'password' ? 'text' : 'password' } });

async function start(message) {
  if (look) useTheme(look.theme);
  if (hash.get('setup') || hash.get('dev')) return setup();
  if (!auth.load()) return login(message);
  /* خاوەنکار: مینۆکە دەستبەجێ لە مۆبایلەکەوە دەکرێتەوە، پاشان لە پشتەوە نوێ دەبێتەوە */
  const had = !auth.dev && keep.get('menu-cache:' + SLUG);
  if (!had) app.innerHTML = '<div class="center"><span class="spin"></span></div>';
  try { if (had) { await openMenu(had); await refresh().catch(e => { if (['signed_out', 'not_allowed'].includes(e.code)) throw e; if (!net.off) toast(sayError(e)) }) } else await enter() } catch (e) { if (['signed_out', 'not_allowed'].includes(e.code)) { auth.forget(); keep.drop('menu-cache:' + SLUG); return login(message || sayError(e)) } app.innerHTML = `<div class="center"><p>${esc(sayError(e))}</p><button class="big soft" id="again">دووبارە</button></div>`; $('#again').onclick = () => start(); addEventListener('netback', () => { if ($('#again')) start() }, { once: true }) }
}
async function enter() {
  $('#toast').classList.remove('on');
  if (!auth.dev && SLUG) { const [r] = await rows(`${FIELDS}slug=eq.${SLUG}`); if (r) return openMenu(r) }
  const me = await rpc('me');
  if (me.dev) { auth.dev = true; keep.set('menu-staff', true); return devHome() }
  if (me.devAccount) return secondStep();
  if (me.restaurant) return openMenu(me.restaurant);
  throw fail('not_allowed');
}
function login(message) {
  let dev = !SLUG; const put = () => {
    door(dev ? 'گەشەپێدەر' : look ? look.name[0] : 'پەنێلی مینۆ', `<form>${message ? `<p class="alert">${esc(message)}</p>` : ''}${dev ? '<label>ئیمەیڵ<input type="email" name="mail" dir="ltr" autocomplete="username" required></label>' : `<input type="text" name="mail" autocomplete="username" value="${esc(SLUG + MAIL)}" hidden>`}${secret('pass', 'وشەی نهێنی', 'current-password')}<button class="big go">چوونەژوورەوە</button></form>${SLUG ? `<button class="link" id="who">${dev ? 'خاوەنکارم' : 'گەشەپێدەر'}</button>` : ''}`);
    const f = $('form'); message = ''; if ($('#who')) $('#who').onclick = () => { dev = !dev; put() };
    f.onsubmit = e => { e.preventDefault(); busy($('button.go', f), async () => { await signIn(f.mail.value.trim(), f.pass.value, dev); await enter() }) };
  }; put();
}
/* لینکی یەکجارە: خاوەنکار یان گەشەپێدەر خۆی وشەی نهێنی دادەنێت */
function setup() {
  const dev = hash.get('dev'), token = dev || hash.get('setup');
  door(dev ? 'دروستکردنی هەژماری گەشەپێدەر' : look ? look.name[0] : 'بەخێربێیت', `<form><p class="say">وشەیەکی نهێنی هەڵبژێرە کە تەنها خۆت بیزانیت. لانیکەم 10 پیت، وەک سێ وشەی ڕەمەکی بە دوای یەکدا.</p>${dev ? '<label>ئیمەیڵ<input type="email" name="mail" dir="ltr" autocomplete="username" required></label>' : `<input type="text" name="mail" autocomplete="username" value="${esc(SLUG + MAIL)}" hidden>`}${secret('pass', 'وشەی نهێنی نوێ', 'new-password')}<p class="tell" id="t1" aria-live="polite"></p>${secret('twice', 'دووبارە بینووسەرەوە', 'new-password')}<p class="tell" id="t2" aria-live="polite"></p><button class="big go">دانان و چوونەژوورەوە</button></form>`);
  const f = $('form'), tell = (e, bad, good) => { e.textContent = bad || good; e.classList.toggle('ok', !bad) };
  f.addEventListener('input', () => { const p = f.pass.value, q = f.twice.value; if (p) tell($('#t1'), weak(p), '✓ باشە'); else $('#t1').textContent = ''; if (q) tell($('#t2'), p === q ? '' : 'هێشتا وەک یەک نین', '✓ وەک یەکن'); else $('#t2').textContent = '' });
  f.onsubmit = e => { e.preventDefault(); busy($('button.go', f), async () => {
    const p = f.pass.value, bad = weak(p); if (bad) return toast(bad); if (p !== f.twice.value) return toast('هەردوو وشەکە وەک یەک نین');
    const r = await server('claim', { token, password: p, ...(dev ? { email: f.mail.value.trim() } : {}) }, true);
    hash.delete('dev'); hash.delete('setup'); history.replaceState(null, '', location.pathname + location.search); await signIn(r.email, p, !!dev); await enter();
  }) };
}
/* کۆدی 6 ژمارەیی بۆ گەشەپێدەر */
async function secondStep() {
  const all = (await http('/auth/v1/user')).factors || [], have = all.find(x => x.factor_type === 'totp' && x.status === 'verified'); let id = have?.id, extra = '';
  if (!have) {
    for (const x of all) await http('/auth/v1/factors/' + x.id, { method: 'DELETE' }).catch(() => {});
    const n = await http('/auth/v1/factors', { body: { factor_type: 'totp', friendly_name: 'panel ' + Date.now(), issuer: 'DevMuhamad Menu' } }); id = n.id;
    extra = `<p class="say">بۆ ئەوەی کەس بە وشەی نهێنی تەنها نەیەتە ژوورەوە، مۆبایلەکەت هەر جارێک کۆدێکی 6 ژمارەیی دەدات. ئەمە تەنها یەک جار دادەنرێت.</p><a class="big soft" href="${esc(n.totp.uri)}">زیادکردن بۆ Passwords یان Authenticator</a><details><summary>ئەگەر دوگمەکە کاری نەکرد</summary><p class="hint">لە ئەپی Google Authenticator «Enter a setup key» هەڵبژێرە و ئەمە دابنێ:</p><p class="link-box" dir="ltr">${esc(n.totp.secret)}</p><button type="button" class="link" id="cp">کۆپی</button></details>`;
    var key = n.totp.secret;
  }
  door('کۆدی دڵنیایی', `<form>${extra}<label>کۆدی 6 ژمارەیی<input name="code" class="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9٠-٩۰-۹]{6}" maxlength="6" dir="ltr" required></label><button class="big go">دڵنیاکردنەوە</button></form><button class="link" id="off">بە هەژمارێکی تر</button>`);
  if ($('#cp')) $('#cp').onclick = async () => { await copyText(key); toast('کۆپی کرا') };
  $('#off').onclick = async () => { await signOut(); login() };
  const f = $('form'); if (have) f.code.focus(); f.code.oninput = () => { f.code.value = digits(f.code.value).replace(/\D/g, ''); if (f.code.value.length === 6 && have) f.requestSubmit() };
  f.onsubmit = e => { e.preventDefault(); busy($('button.go', f), async () => { try { const c = await http(`/auth/v1/factors/${id}/challenge`, { method: 'POST', body: {} }); auth.dev = true; auth.save(await http(`/auth/v1/factors/${id}/verify`, { body: { challenge_id: c.id, code: digits(f.code.value) } })) } catch (x) { f.code.value = ''; throw x } await enter() }) };
}
if (navigator.onLine === false) net.set(true);
start();
/* پەنێلەکە و وێنەکانی لەسەر مۆبایل دەمێننەوە، بۆیە بێ ئینتەرنێتیش دەکرێتەوە */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => setTimeout(() => r.active.postMessage({ keep: performance.getEntriesByType('resource').map(e => e.name) }), 2500)).catch(() => {});
