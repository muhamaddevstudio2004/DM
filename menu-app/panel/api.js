/* پەیوەندی لەگەڵ Supabase. ئەم کلیلە گشتییە: هەموو پاراستنەکە لە داتابەیسەکەدایە. */
const SB = 'https://ofhecgnugfphvripfapj.supabase.co', KEY = 'sb_publishable_IqUQU18Em6HtuB7f8fpIDg_WHXxNzqt', MAIL = '@menu.devmuhamad.com';
const fail = (code, more) => Object.assign(new Error(code), { code }, more);

/* چوونەژوورەوە: خاوەنکار لەسەر مۆبایلەکەی دەمێنێتەوە؛ گەشەپێدەر تەنها تا تابەکە کراوەیە */
const auth = {
  s: null, dev: false,
  /* لە ئەپی سەر شاشەدا، گەشەپێدەر تا 24 کاتژمێر دوای دوایین بەکارهێنان دەمێنێتەوە */
  box() { return this.dev ? [APP ? localStorage : sessionStorage, 'menu-dev'] : [localStorage, 'menu-owner:' + SLUG] },
  load() {
    this.dev = true; const [b, k] = this.box(); this.s = SLUG && APP ? null : keep.get(k, b); if (this.s && APP && Date.now() - this.s.u > 864e5) { keep.drop(k, b); this.s = null } this.dev = !!this.s;
    if (!this.s && SLUG) this.s = keep.get('menu-owner:' + SLUG);
    return !!this.s;
  },
  save(j) { this.s = { a: j.access_token, r: j.refresh_token, t: Date.now() + (j.expires_in - 90) * 1000, u: Date.now() }; const [b, k] = this.box(); keep.set(k, this.s, b) },
  forget() { const [b, k] = this.box(); keep.drop(k, b); keep.drop('menu-over', b); this.s = null; this.dev = false },
  async token() {
    if (!this.s) throw fail('signed_out');
    if (Date.now() < this.s.t) return this.s.a;
    return this.wait ||= (async () => {
      const go = async () => {
        const [b, k] = this.box(), now = keep.get(k, b); if (now && now.t > Date.now()) { this.s = now; return now.a }      // تابێکی تر نوێی کردووەتەوە
        try { this.save(await http('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: (now || this.s).r }, open: true })) } catch (e) { if (e.code === 'offline' || e.status >= 500) throw e; this.forget(); throw fail('signed_out') }
        return this.s.a;
      };
      try { return navigator.locks ? await navigator.locks.request('menu-refresh', go) : await go() } finally { this.wait = null }
    })();
  }
};
async function http(path, { method, body, open, type, headers = {} } = {}) {
  const h = { apikey: KEY, ...headers }; if (!open) h.authorization = 'Bearer ' + await auth.token();
  const raw = body instanceof Blob; if (body !== undefined) h['content-type'] = raw ? type || body.type : 'application/json';
  /* هێڵی خاو: لە چاوەڕوانیی بێکۆتایی نامێنێتەوە */
  const stop = new AbortController, clock = setTimeout(() => stop.abort(), raw ? 90000 : 25000); let r, t;
  try { r = await fetch(SB + path, { method: method || (body === undefined ? 'GET' : 'POST'), headers: h, signal: stop.signal, body: body === undefined ? undefined : raw ? body : JSON.stringify(body) }); t = await r.text() }
  catch { const slow = stop.signal.aborted; net.set(!slow || net.off); throw fail(slow ? 'slow' : 'offline') } finally { clearTimeout(clock) }
  net.set(false); let j = null; try { j = t ? JSON.parse(t) : null } catch {}
  if (!r.ok) { const word = j?.message || j?.error || ''; throw fail(ERRORS[word] ? word : j?.error_code || (r.status === 401 ? 'signed_out' : r.status === 429 ? 'over_request_rate_limit' : word || 'server'), { status: r.status }) }
  return j;
}
/* ───── ئینتەرنێت هەیە یان نا؟ ───── */
const net = {
  off: false, timer: 0,
  set(off) {
    if (off === this.off) return; this.off = off; document.documentElement.classList.toggle('offline', off); this.raise();
    clearInterval(this.timer); if (off) this.timer = setInterval(() => document.hidden || this.check(), 6000);
    else { toast('ئینتەرنێت گەڕایەوە'); dispatchEvent(new Event('netback')) }
  },
  raise() {      // لە سەرووی پەنجەرە کراوەکانیشەوە دەبینرێت
    const e = $('#net'); e.textContent = this.off ? 'ئینتەرنێت نییە' : '';
    try { e.popover = 'manual'; if (e.matches(':popover-open')) e.hidePopover(); if (this.off) e.showPopover() } catch {}
  },
  async check() { if (navigator.onLine === false) return this.set(true); const s = new AbortController, c = setTimeout(() => s.abort(), 8000); try { await fetch(SB + '/auth/v1/health', { headers: { apikey: KEY }, cache: 'no-store', signal: s.signal }); this.set(false) } catch { if (!s.signal.aborted) this.set(true) } finally { clearTimeout(c) } }
};
addEventListener('offline', () => net.set(true)); addEventListener('online', () => net.check()); document.addEventListener('visibilitychange', () => document.hidden || net.off && net.check());
const rpc = (f, a = {}) => http('/rest/v1/rpc/' + f, { body: a });
const rows = q => http('/rest/v1/' + q);
const server = (what, a = {}, open) => http('/functions/v1/menu-admin', { body: { do: what, ...a }, open });
const signIn = async (email, password, dev) => { const j = await http('/auth/v1/token?grant_type=password', { body: { email, password }, open: true }); auth.dev = dev; auth.save(j); return j };
async function signOut() { try { await http('/auth/v1/logout?scope=local', { method: 'POST' }) } catch {} keep.drop('menu-cache:' + SLUG); auth.forget() }
const upload = (path, blob) => http('/storage/v1/object/menu/' + path, { body: blob, headers: { 'cache-control': 'max-age=31536000' } });
const erase = paths => http('/storage/v1/object/menu', { method: 'DELETE', body: { prefixes: paths } });
/* وێنە لە کتێبخانەی هاوبەش (lib/) یان لە Supabase */
function imageURL(ref, s) {
  if (!ref) return '';
  if (ref.startsWith('lib/')) return `${ENGINE}img/food/${{ l: '', s: 'sm/', b: 'soft/', t: 'thumb/' }[s]}${ref.slice(4)}.webp`;
  return `${SB}/storage/v1/object/public/menu/${ref}${s ? `/${s}.webp` : ''}`;
}
const logoURL = (d, folder) => /^lib\//.test(d.logo) ? `${ENGINE}img/brand/${d.logo.slice(4)}.svg` : d.logo ? imageURL(d.logo) : `${SITE}${folder}/img/brand/logo.svg?v=2`;
