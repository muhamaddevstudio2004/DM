// هەڵگرتنی پارێزراو (AES-GCM) + هاوکاتکردن + ئامرازە بچووکەکان
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const isoDay = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtDay = s => s ? s.split('-').reverse().join('/') : '';
const dayDiff = s => Math.round((new Date(s + 'T00:00') - new Date(isoDay() + 'T00:00')) / 864e5);
function addPeriod(day, every) { // ٣١ی مانگ نابێتە مانگی دواتر
  const [y, m, d] = day.split('-').map(Number), t = new Date(y, m - 1 + (every === 'month' ? 1 : 12), 1);
  t.setDate(Math.min(d, new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate()));
  return isoDay(t);
}

// ── ژمارە ──
const latin = s => String(s ?? '').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6F0).replace(/٫/g, '.').replace(/٬/g, ',');
const num = v => { const n = parseFloat(latin(v).replace(/[,\s]/g, '')); return isFinite(n) && n > 0 ? n : 0; };
const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const cash = (n, cur = 'IQD') => cur === 'USD' ? '$' + nf.format(n) : '\u2066' + nf.format(Math.round(n)) + ' IQD\u2069';
const phoneIntl = p => { let d = latin(p).replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0')) d = '964' + d.slice(1); else if (/^7\d{9}$/.test(d)) d = '964' + d; return d; };
const waLink = (p, text) => { const d = phoneIntl(p); return 'https://wa.me/' + (d.length >= 10 ? d : '') + '?text=' + encodeURIComponent(text); };

// پیتە هاوشێوەکانی کوردی و عەرەبی یەک دەگرێتەوە تا گەڕان بە هەر شێوەیەک بیدۆزێتەوە
const norm = s => latin(s).toLowerCase().replace(/[\u064B-\u0652\u0640\u200c-\u200f]/g, '')
  .replace(/ك/g, 'ک').replace(/[يىێ]/g, 'ی').replace(/[هةەھ]/g, 'ە').replace(/ڕ/g, 'ر').replace(/ڵ/g, 'ل').replace(/[ۆؤ]/g, 'و').replace(/وو/g, 'و')
  .replace(/[صث]/g, 'س').replace(/[أإآا]/g, 'ا').replace(/ئا/g, 'ا').replace(/[^\p{L}\p{N}.$+]+/gu, ' ').trim();

// تەنها لینکی ناو ماڵپەڕەکە یان https
const safeUrl = u => { u = String(u ?? '').trim(); if (!u) return ''; if (/^\/(?!\/)/.test(u)) return u; if (/^[\w-]+(\.[\w-]+)+/.test(u)) u = 'https://' + u; try { return new URL(u).protocol === 'https:' ? u : ''; } catch { return ''; } };
const absUrl = u => u.startsWith('/') ? 'https://devmuhamad.com' + u : u;

// ── کۆدکردن ──
const b64 = buf => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(pin, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(salt), iterations: 600000 }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return { iv: b64(iv), data: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)))) };
}
const open_ = async (key, box) => JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.data))));
const newSalt = () => b64(crypto.getRandomValues(new Uint8Array(16)));

// کلیلی کراوە (نادەرهێندراو) لە IndexedDB، تا کاتی دیاریکراو
const idb = fn => new Promise((ok, no) => {
  const r = indexedDB.open('employee', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('k');
  r.onerror = () => no(r.error);
  r.onsuccess = () => { const db = r.result, t = db.transaction('k', 'readwrite'), q = fn(t.objectStore('k')); t.oncomplete = () => { db.close(); ok(q.result); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; };
});

const TABLES = ['systems', 'receipts', 'orders', 'prices', 'settings'];
// یەکخستنی دوو کۆپی: بۆ هەر تۆمارێک نوێترینەکە دەمێنێتەوە
function mergeInto(a, b) {
  let changed = false;
  for (const t of TABLES) for (const [id, r] of Object.entries(b?.[t] || {})) {
    const mine = a[t][id];
    if (!mine || r.u > mine.u) { a[t][id] = r; changed = true; }
  }
  return changed;
}

const Vault = {
  KEY: 'emp_vault', state: null, key: null, salt: '', prev: null, onRemote: () => {}, queue: Promise.resolve(),
  exists() { return !!localStorage.getItem(this.KEY); },
  raw() { return JSON.parse(localStorage.getItem(this.KEY)); },
  seed() {
    const add = (t, list) => list.forEach(x => { if (!this.state[t][x.id]) this.state[t][x.id] = { ...x, u: 1 }; });
    add('systems', SEED_SYSTEMS); add('prices', SEED_PRICES);
    add('settings', [{ id: 'main', biz: 'DevMuhamad.com', phone: '07509628683', rate: RATE_DEFAULT, rateDay: '2026-12-22', hours: 12 }]);
  },
  fix() { for (const t of TABLES) this.state[t] ||= {}; this.state.local ||= {}; this.seed(); },
  async rename() { // تەنها ئەو ناوانەی خۆت نەتگۆڕیون
    if (this.state.local.ku) return;
    for (const s of this.list('systems')) {
      const key = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s.id + '|' + (s.alias || ''))), 'AES-GCM', false, ['decrypt']);
      for (const box of RENAME) { let x; try { x = await open_(key, box); } catch { continue; } if (s.name === x.o) Object.assign(s, { alias: s.alias + ' ' + x.o, name: x.n, u: s.u + 1 }); break; }
    }
    this.state.local.ku = 1; await this.save(); Sync.soon();
  },
  async create(pin) {
    this.salt = newSalt(); this.key = await deriveKey(pin, this.salt); this.state = {}; this.fix();
    await this.save(); await this.remember(); navigator.storage?.persist?.();
  },
  async unlock(pin) {
    const v = this.raw(), key = await deriveKey(pin, v.salt);
    this.state = await open_(key, v); this.key = key; this.salt = v.salt; this.fix(); await this.remember();
  },
  async check(pin) { try { await open_(await deriveKey(pin, this.salt), this.raw()); return true; } catch { return false; } },
  async resume() {
    try {
      const k = await idb(s => s.get('key')), v = this.raw();
      if (!k || k.exp < Date.now() || k.salt !== v.salt) return false;
      this.state = await open_(k.key, v); this.key = k.key; this.salt = v.salt; this.exp = k.exp; this.fix(); return true;
    } catch { return false; }
  },
  async remember() {
    const h = this.state.settings.main.hours;
    this.exp = Date.now() + h * 36e5;
    try { await idb(s => h ? s.put({ key: this.key, salt: this.salt, exp: Date.now() + h * 36e5 }, 'key') : s.delete('key')); } catch { /* وێبگەڕی تایبەت */ }
  },
  async lock() { try { await this.queue; } catch {} try { await idb(s => s.delete('key')); } catch {} location.reload(); },
  save() { // یەک لە دوای یەک، تا نووسینێک ئەوەی تر نەسڕێتەوە
    const go = async () => { const box = await seal(this.key, this.state); localStorage.setItem(this.KEY, JSON.stringify({ v: 1, salt: this.salt, ...box })); };
    return this.queue = this.queue.catch(() => {}).then(go);
  },
  async put(table, rec) {
    rec.u = Math.max(Date.now(), (this.state[table][rec.id]?.u || 0) + 1); this.state[table][rec.id] = rec;
    await this.save(); Sync.soon(); return rec;
  },
  del(table, id) { return this.put(table, { id, del: true }); },
  list(table) { return Object.values(this.state[table]).filter(r => !r.del); },
  get(table, id) { const r = this.state[table][id]; return r && !r.del ? r : null; },
  get set() { return this.state.settings.main; },
  async changePin(pin) {
    this.prev = { salt: this.salt, key: this.key };
    const salt = newSalt(), key = await deriveKey(pin, salt);
    await this.queue.catch(() => {}); this.salt = salt; this.key = key; await this.save(); await this.remember(); Sync.soon();
  },
};
// ئەگەر لە تابێکی تردا گۆڕانکاری کرا
addEventListener('storage', async e => {
  if (e.key !== Vault.KEY || !Vault.key) return;
  if (!e.newValue) return location.reload();
  const v = JSON.parse(e.newValue);
  if (v.salt !== Vault.salt) return location.reload();
  try { if (mergeInto(Vault.state, await open_(Vault.key, v))) Vault.onRemote(); } catch {}
});

// ── هاوکاتکردن لەگەڵ Supabase ی خۆت (ئارەزوومەندانە) ──
const isSecretKey = k => { if (/^sb_secret_/.test(k)) return true; try { return JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'; } catch { return false; } };
const supaRef = u => (/^https:\/\/([a-z0-9]{20})\.supabase\.co/.exec(u || '') || [])[1] || '';
const cleanSupa = u => { const r = supaRef(String(u || '').trim()); return r ? `https://${r}.supabase.co` : ''; };

const Sync = {
  token: '', exp: 0, timer: 0, busy: null, again: false, status: '', needPin: false, onStatus: () => {},
  get cfg() { return Vault.state?.local.sync; },
  say(s) { this.status = s; this.onStatus(); },
  soon() { if (!this.cfg) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.run(), 2500); },
  async auth(cfg, grant, body) {
    const r = await fetch(`${cfg.url}/auth/v1/token?grant_type=${grant}`, { method: 'POST', headers: { apikey: cfg.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.msg || j.error_description || 'auth'), { auth: r.status < 500 });
    this.token = j.access_token; this.exp = Date.now() + (j.expires_in - 60) * 1000; cfg.refresh = j.refresh_token;
  },
  async connect(url, key, email, password) { const cfg = { url, key, email }; await this.auth(cfg, 'password', { email, password }); Vault.state.local.sync = cfg; await Vault.save(); },
  async rest(method, query, body) {
    const c = this.cfg;
    if (Date.now() > this.exp) { await this.auth(c, 'refresh_token', { refresh_token: c.refresh }); await Vault.save(); }
    const r = await fetch(`${c.url}/rest/v1/employee_vault${query}`, { method, cache: 'no-store', headers: { apikey: c.key, Authorization: 'Bearer ' + this.token, 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: body && JSON.stringify(body) });
    if (r.status === 409) return [];
    if (!r.ok) throw Object.assign(new Error((await r.json().catch(() => ({}))).message || r.status), { code: r.status });
    return r.json();
  },
  run(pin) {
    if (!this.cfg) return Promise.resolve();
    if (this.busy) { this.again = true; return this.busy; }
    return this.busy = this.once(pin).finally(() => { this.busy = null; if (this.again) { this.again = false; this.soon(); } });
  },
  async once(pin) {
    this.say('busy');
    try {
      for (let i = 0; i < 4; i++) {
        const [row] = await this.rest('GET', '?select=salt,iv,data,rev');
        let changed = false;
        if (row) {
          let key = row.salt === Vault.salt ? Vault.key : row.salt === Vault.prev?.salt ? Vault.prev.key : null;
          if (!key) {
            if (!pin) { this.needPin = true; return this.say('pin'); }
            key = await deriveKey(pin, row.salt);
          }
          let remote;
          try { remote = await open_(key, row); } catch { this.needPin = true; return this.say('pin'); }
          if (key !== Vault.key && key !== Vault.prev?.key) { Vault.key = key; Vault.salt = row.salt; await Vault.remember(); }
          this.needPin = false;
          changed = mergeInto(Vault.state, remote); await Vault.save();
          if (changed) Vault.onRemote();
        }
        const shared = Object.fromEntries(TABLES.map(t => [t, Vault.state[t]]));
        const box = { salt: Vault.salt, ...(await seal(Vault.key, shared)), updated_at: new Date().toISOString() };
        const done = row ? await this.rest('PATCH', `?rev=eq.${row.rev}`, { ...box, rev: row.rev + 1 }) : await this.rest('POST', '', { ...box, rev: 1 });
        if (done.length) { Vault.prev = null; this.at = Date.now(); return this.say('ok'); }
      }
      this.say('err');
    } catch (e) { console.warn('sync', e); this.say(e.auth ? 'auth' : e.code === 404 ? 'table' : navigator.onLine ? 'err' : 'off'); }
  },
};
