// ══════════════════════════════════════════════════════════════
//  INVOICE BUILDER — دروستکردنی وەصڵ (A4)
//  داتا لە خشتەی Supabase بە ناوی "invoices" پاشەکەوت دەبێت (id text, data jsonb).
//  ئەگەر خشتەکە نەبوو یان ئینتەرنێت نەبوو، لەسەر ئەم ئامێرە پاشەکەوت دەبێت
//  و کاتێک خشتە/ئینتەرنێت بەردەست بوو خۆکارانە sync دەکرێت.
// ══════════════════════════════════════════════════════════════
const INV_LS_KEY = (DEMO ? 'demo_' : '') + 'ms_invoices_v1';
const INV_LS_SETTINGS = (DEMO ? 'demo_' : '') + 'ms_invoice_settings_v1';
const INV_LS_PENDING = (DEMO ? 'demo_' : '') + 'ms_invoices_pending_v1';
const INV_SETTINGS_ID = '__settings__';

const INV_DEFAULT_SETTINGS = {
  logoText: '',
  logoImage: '',
  accent: '#E8891C',
  barTitle: 'پێداچوونەوەی پسووڵە',
  currency: 'usd',
  rate: 1500,
  sellerPhone: '',
  termsKu: 'مەرجی گەرەنتی: بەپێی ڕێنماییەکانی کۆمپانیای بەرهەمهێنەر، هەموو بەرهەمەکان گەرەنتی ١٢ مانگیان هەیە. لە کاتی هەبوونی هەر کێشەیەک، ئامێرەکە دەنێردرێتەوە بۆ بەشی سێرڤیسی فەرمی و پێویستە چاوەڕێ بکەیت تا کێشەکە چارەسەر دەکرێت. ئەو ئامێرانەی شکاون یان ئاویان تێچووە گەرەنتی نایانگرێتەوە.',
  termsAr: 'شروط الضمان: وفقاً لتعليمات الشركة المصنّعة، جميع المنتجات مشمولة بضمان لمدة ١٢ شهراً. في حال وجود أي مشكلة يتم إرسال الجهاز إلى مركز الخدمة الرسمي، ويجب الانتظار حتى يتم حل المشكلة. لا يشمل الضمان الأجهزة المكسورة أو التي تعرضت للماء.',
  termsEn: 'Warranty Terms: According to the manufacturer\'s instructions, all products come with a 12-month warranty. If there is any problem, the device will be sent to the official service center and you will have to wait until the problem is resolved. Broken or water-damaged devices are not covered.',
  extraNote: 'لە کاتی ڕادەستکردنی کاڵا بە لایەنی دووەم (شۆفێر یان نێردراو)، ئێمە بەرپرسیار نین لە هەر ڕووداوێکی نەخوازراو.'
};

let INVOICES = [];
let INV_SETTINGS = { ...INV_DEFAULT_SETTINGS };
let invRemoteOk = false;
let invEditing = null;
let invEditId = null;
let invLastLoad = 0;
let invLoading = null;
let invPreviewInv = null;
let invSettingsLogoDraft = '';

// ── localStorage helpers ──
function invLsGet(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch(e) { return def; } }
function invLsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) { console.error('invoice storage error', e); } }
function invPendingGet() { const p = invLsGet(INV_LS_PENDING, null); return (p && Array.isArray(p.upsert) && Array.isArray(p.del)) ? p : { upsert: [], del: [] }; }
function invMarkPending(type, id) {
  const p = invPendingGet();
  p.upsert = p.upsert.filter(x => x !== id);
  p.del = p.del.filter(x => x !== id);
  (type === 'del' ? p.del : p.upsert).push(id);
  invLsSet(INV_LS_PENDING, p);
}

function invEsc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function invEscBr(s) { return invEsc(s).replace(/\n/g, '<br>'); }

// ── بارکردن و sync ──
async function invFlushPending() {
  const p = invPendingGet();
  if(!p.upsert.length && !p.del.length) return;
  const all = invLsGet(INV_LS_KEY, []);
  const left = { upsert: [], del: [] };
  for(const id of p.upsert) {
    const inv = all.find(x => x.id === id);
    if(id !== INV_SETTINGS_ID && !inv) continue;
    const { error } = id === INV_SETTINGS_ID
      ? await sb.from('invoices').upsert({ id, data: invLsGet(INV_LS_SETTINGS, {}) })
      : await sb.rpc('app_save_invoice', { p_data: inv, p_force: true });
    if(error) { console.error('invoice sync error', error); left.upsert.push(id); }
  }
  for(const id of p.del) {
    const { error } = await sb.rpc('app_delete_invoice', { p_id: id });
    if(error) { console.error('invoice sync error', error); left.del.push(id); }
  }
  invLsSet(INV_LS_PENDING, left);
  if(p.upsert.length + p.del.length > left.upsert.length + left.del.length) scheduleRealtimeRefresh();
}

async function invLoad() {
  INVOICES = invLsGet(INV_LS_KEY, []);
  INV_SETTINGS = { ...INV_DEFAULT_SETTINGS, ...invLsGet(INV_LS_SETTINGS, {}) };
  if(!currentUser || !can('invoices','view')) return;
  if(!navigator.onLine) { invRemoteOk = false; return; }
  try {
    await invFlushPending();
    const { data, error } = await fetchAll(() => sb.from('invoices').select('id,data').order('id'));
    if(error) throw error;
    const waiting = invPendingGet(); // هێشتا نەنێردراوەکان لە ئامێرەکە دەمێننەوە
    const localOnly = INVOICES.filter(x => waiting.upsert.includes(x.id));
    invRemoteOk = true;
    const s = (data || []).find(r => r.id === INV_SETTINGS_ID);
    if(s && s.data) INV_SETTINGS = { ...INV_DEFAULT_SETTINGS, ...s.data };
    INVOICES = [...localOnly, ...(data || []).filter(r => r.id !== INV_SETTINGS_ID && r.data && !waiting.upsert.includes(r.id) && !waiting.del.includes(r.id)).map(r => ({ ...r.data, id: r.id }))];
    invLsSet(INV_LS_KEY, INVOICES);
    invLsSet(INV_LS_SETTINGS, INV_SETTINGS);
  } catch(e) {
    console.warn('invoices: Supabase table unavailable — using local storage', e);
    invRemoteOk = false;
  }
  invLastLoad = Date.now();
}

function invRefresh(force) {
  if(invLoading) return invLoading;
  if(!force && Date.now() - invLastLoad < 8000) return Promise.resolve();
  invLoading = invLoad().then(() => {
    invUpdateBadge();
    if(document.getElementById('page-invoices')?.classList.contains('active')) renderInvoices();
  }).finally(() => { invLoading = null; });
  return invLoading;
}

// دەگەڕێنێتەوە: وەڵامی سێرڤەر، یان null ئەگەر تەنها لەسەر ئامێرەکە پاشەکەوت کرا. هەڵەی سێرڤەر throw دەکرێت.
async function invPersist(inv) {
  let res = null;
  if(navigator.onLine) {
    const { data, error } = await sb.rpc('app_save_invoice', { p_data: inv });
    if(error && !isNetError(error)) throw error;
    if(!error) res = data;
  }
  const idx = INVOICES.findIndex(x => x.id === inv.id);
  if(idx > -1) INVOICES[idx] = inv; else INVOICES.unshift(inv);
  invLsSet(INV_LS_KEY, INVOICES);
  if(!res) invMarkPending('up', inv.id);
  return res;
}

async function invRemove(id) {
  let ok = false;
  if(navigator.onLine) {
    const { error } = await sb.rpc('app_delete_invoice', { p_id: id });
    if(error && !isNetError(error)) throw error;
    ok = !error;
  }
  INVOICES = INVOICES.filter(x => x.id !== id);
  invLsSet(INV_LS_KEY, INVOICES);
  if(!ok) invMarkPending('del', id);
  return ok;
}

async function invPersistSettings() {
  invLsSet(INV_LS_SETTINGS, INV_SETTINGS);
  if(invRemoteOk && navigator.onLine) {
    try {
      const { error } = await sb.from('invoices').upsert({ id: INV_SETTINGS_ID, data: INV_SETTINGS });
      if(error) throw error;
      return true;
    } catch(e) { console.error('invoice settings save error', e); }
  }
  invMarkPending('up', INV_SETTINGS_ID);
  return false;
}

// ── یارمەتیدەرەکان ──
function invNextNumber() {
  const nums = INVOICES.map(i => parseInt(i.number) || 0);
  return (nums.length ? Math.max(...nums) : 1000) + 1;
}
function invMoney(n, cur) {
  const v = Number(n || 0);
  if(cur === 'iqd') return Math.round(v).toLocaleString('en') + ' د.ع';
  return '$' + v.toLocaleString('en', { maximumFractionDigits: 2 });
}
function invMoneyPrint(n, cur) {
  const v = Number(n || 0);
  if(cur === 'iqd') return Math.round(v).toLocaleString('en') + ' د.ع';
  return '$ ' + v.toLocaleString('en', { maximumFractionDigits: 2 });
}
function invTotals(inv) {
  let sub = 0, pieces = 0, gifts = 0;
  (inv.items || []).forEach(it => {
    const q = Number(it.qty) || 0;
    if(it.gift) gifts += q;
    else { pieces += q; sub += q * (Number(it.price) || 0); }
  });
  const discount = Number(inv.discount) || 0;
  const total = Math.max(0, Math.round((sub - discount) * 100) / 100);
  const paid = Number(inv.paid) || 0;
  const remaining = Math.max(0, Math.round((total - paid) * 100) / 100);
  return { sub, pieces, gifts, qty: pieces + gifts, discount, total, paid, remaining };
}
function invAlt(total, inv) {
  const r = Number(inv.rate) || 0;
  if(!r) return '';
  return inv.currency === 'usd'
    ? Math.round(total * r).toLocaleString('en') + ' د.ع'
    : '$' + (total / r).toLocaleString('en', { maximumFractionDigits: 2 });
}
function invFmtDate(iso) {
  const d = new Date(iso);
  if(isNaN(d)) return '';
  const p = n => String(n).padStart(2, '0');
  let h = d.getHours();
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${p(d.getDate())}/${p(d.getMonth()+1)}/${d.getFullYear()} ${p(h)}:${p(d.getMinutes())} ${ap}`;
}
function invToLocalInput(iso) {
  const d = new Date(iso || Date.now());
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

// ── ژمارە بۆ وشە (کوردی) ──
const KU_ONES = ['سفر','یەک','دوو','سێ','چوار','پێنج','شەش','حەوت','هەشت','نۆ','دە','یازدە','دوازدە','سیازدە','چواردە','پازدە','شازدە','حەڤدە','هەژدە','نۆزدە'];
const KU_TENS = ['','','بیست','سی','چل','پەنجا','شەست','حەفتا','هەشتا','نەوەد'];
const KU_HUND = ['','سەد','دووسەد','سێسەد','چوارسەد','پێنسەد','شەشسەد','حەوتسەد','هەشتسەد','نۆسەد'];
function kuBelow1000(n) {
  const parts = [];
  const h = Math.floor(n / 100), r = n % 100;
  if(h) parts.push(KU_HUND[h]);
  if(r) {
    if(r < 20) parts.push(KU_ONES[r]);
    else {
      const t = Math.floor(r / 10), o = r % 10;
      parts.push(o ? KU_TENS[t] + ' و ' + KU_ONES[o] : KU_TENS[t]);
    }
  }
  return parts.join(' و ');
}
function kuNumberWords(n) {
  n = Math.floor(Math.abs(Number(n) || 0));
  if(n === 0) return 'سفر';
  const scales = [[1e9,'ملیار'],[1e6,'ملیۆن'],[1e3,'هەزار']];
  const parts = [];
  for(const [v, name] of scales) {
    if(n >= v) {
      const c = Math.floor(n / v);
      n = n % v;
      parts.push(c === 1 ? name : kuNumberWords(c) + ' ' + name);
    }
  }
  if(n) parts.push(kuBelow1000(n));
  return parts.join(' و ');
}
function invAmountWords(total, cur) {
  total = Number(total) || 0;
  if(cur === 'iqd') return kuNumberWords(Math.round(total)) + ' دینار';
  const whole = Math.floor(total + 1e-9);
  const cents = Math.round((total - whole) * 100);
  let out = kuNumberWords(whole) + ' دۆلار';
  if(cents) out += ' و ' + kuNumberWords(cents) + ' سەنت';
  return out;
}

// ══════════════════════════════════════════
//  لیستی وەصڵەکان
// ══════════════════════════════════════════
function invUpdateBadge() {
  const el = document.getElementById('appBadge-invoices');
  if(el) el.textContent = fmtN(INVOICES.filter(i => isInPeriod(i.date, 'month')).length);
}

function renderInvoicesPage() {
  renderInvoices();
  invRefresh(false);
}

function renderInvoices() {
  const body = document.getElementById('invBody');
  if(!body) return;

  // ئاگادارکردنەوەی پاشەکەوتکردنی ناوخۆیی
  const banner = document.getElementById('invLocalBanner');
  const isAdmin = currentUser && currentUser.role === 'admin';
  if(!invRemoteOk && isAdmin && navigator.onLine) {
    banner.innerHTML = `<div class="inv-local-banner"><i class="ti ti-info-circle"></i><div>
      وەصڵەکان ئێستا تەنها لەسەر ئەم ئامێرە پاشەکەوت دەکرێن. بۆ ئەوەی لە هەموو ئامێرەکاندا دەربکەون، خشتەی <b dir="ltr">invoices</b> لە Supabase دروست بکە
      (<span dir="ltr">id text primary key, data jsonb, created_at timestamptz default now()</span>) — دواتر وەصڵەکانی ئێستا خۆکارانە دەنێردرێن.
    </div></div>`;
  } else banner.innerHTML = '';

  // ئامار — ئەم مانگە
  const month = INVOICES.filter(i => isInPeriod(i.date, 'month'));
  let mUsd = 0, mIqd = 0, dUsd = 0, dIqd = 0;
  month.forEach(i => { const t = invTotals(i); if(i.currency === 'iqd') mIqd += t.total; else mUsd += t.total; });
  INVOICES.forEach(i => { const t = invTotals(i); if(i.currency === 'iqd') dIqd += t.remaining; else dUsd += t.remaining; });
  document.getElementById('invStatsGrid').innerHTML = `
    <div class="stat-card purple"><div class="stat-icon"><i class="ti ti-file-invoice"></i></div><div class="stat-value text-mono">${fmtN(month.length)}</div><div class="stat-label">وەصڵی ئەم مانگە</div><div class="stat-sub">کۆی گشتی: ${fmtN(INVOICES.length)} وەصڵ</div></div>
    <div class="stat-card green"><div class="stat-icon"><i class="ti ti-currency-dollar"></i></div><div class="stat-value text-mono" style="font-size:20px">${invMoney(mUsd,'usd')}</div><div class="stat-label">کۆی دۆلاری ئەم مانگە</div></div>
    <div class="stat-card blue"><div class="stat-icon"><i class="ti ti-cash"></i></div><div class="stat-value text-mono" style="font-size:18px">${fmtN(Math.round(mIqd))}</div><div class="stat-label">کۆی دیناری ئەم مانگە</div></div>
    <div class="stat-card red"><div class="stat-icon"><i class="ti ti-credit-card"></i></div><div class="stat-value text-mono" style="font-size:18px">${invMoney(dUsd,'usd')}</div><div class="stat-label">قەرزی ماوە لە وەصڵەکان</div><div class="stat-sub">${dIqd ? '+ ' + invMoney(dIqd,'iqd') : '&nbsp;'}</div></div>`;

  // فلتەر
  const q = (document.getElementById('invSearch').value || '').trim().toLowerCase();
  const period = document.getElementById('invPeriodFilter').value;
  const status = document.getElementById('invStatusFilter').value;
  const filtered = INVOICES.filter(inv => {
    if(period && !isInPeriod(inv.date, period)) return false;
    const t = invTotals(inv);
    if(status === 'debt' && t.remaining <= 0) return false;
    if(status === 'paid' && t.remaining > 0) return false;
    if(!q) return true;
    const hay = [inv.number, inv.docType, inv.customer?.name, inv.customer?.phone, inv.customer?.code, inv.customer?.address, inv.seller?.name,
      ...(inv.items || []).map(i => `${i.name||''} ${i.details||''} ${i.code||''}`)].join(' ').toLowerCase();
    return hay.includes(q);
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

  paintList(body, filtered, inv => {
    const t = invTotals(inv);
    const first = (inv.items || [])[0];
    const itemsLabel = first ? invEsc(first.name) + ((inv.items.length > 1) ? ` <span class="td-muted">+${inv.items.length - 1}</span>` : '') : '—';
    return `<tr style="cursor:pointer" onclick="invPreview('${inv.id}')">
      <td data-label="ژمارە" class="text-mono fw-700">#${invEsc(inv.number)}</td>
      <td data-label="جۆر"><span class="badge badge-purple">${invEsc(inv.docType || 'فرۆشتن')}</span></td>
      <td data-label="کڕیار"><b>${invEsc(inv.customer?.name || '—')}</b>${inv.customer?.code ? ` <span class="td-muted">#${invEsc(inv.customer.code)}</span>` : ''}</td>
      <td data-label="تەلەفۆن" class="td-muted">${invEsc(inv.customer?.phone || '—')}</td>
      <td data-label="کاڵاکان" style="max-width:220px;overflow:hidden;text-overflow:ellipsis">${itemsLabel}</td>
      <td data-label="کۆی گشتی" class="text-mono fw-700 color-primary">${invMoney(t.total, inv.currency)}</td>
      <td data-label="ماوە">${t.remaining > 0 ? `<span class="badge badge-red">${invMoney(t.remaining, inv.currency)}</span>` : '<span class="badge badge-green">دراوە</span>'}</td>
      <td data-label="بەروار" class="td-muted">${invFmtDate(inv.date)}</td>
      <td data-label="کردار">
        <div style="display:flex;gap:6px" onclick="event.stopPropagation()">
          <button class="btn btn-ghost btn-sm btn-icon" onclick="invPrint('${inv.id}')" title="چاپکردن"><i class="ti ti-printer"></i></button>
          <button class="btn btn-ghost btn-sm btn-icon" onclick="invOpenEditor('${inv.id}')" title="دەستکاری"><i class="ti ti-edit"></i></button>
          <button class="btn btn-ghost btn-sm btn-icon" onclick="invDuplicate('${inv.id}')" title="کۆپیکردن"><i class="ti ti-copy"></i></button>
          ${inv.customer?.phone ? `<button class="btn btn-ghost btn-sm btn-icon" onclick="invWhatsapp('${inv.id}')" title="WhatsApp"><i class="ti ti-brand-whatsapp" style="color:#25D366"></i></button>` : ''}
          <button class="btn btn-danger btn-sm btn-icon" onclick="invDelete('${inv.id}')" title="سڕینەوە"><i class="ti ti-trash"></i></button>
        </div>
      </td>
    </tr>`;
  }, { empty: `<tr><td colspan="9" style="white-space:normal;display:block"><div class="empty-state" style="width:100%"><i class="ti ti-file-invoice"></i><p>${INVOICES.length ? 'هیچ وەصڵێک نەدۆزرایەوە' : 'هێشتا هیچ وەصڵێک دروست نەکراوە — کلیک لە «وەصڵی نوێ» بکە'}</p></div></td></tr>` });
}

// ══════════════════════════════════════════
//  دروستکردن / دەستکاری
// ══════════════════════════════════════════
function invNewDraft() {
  return {
    id: crypto.randomUUID(),
    number: invNextNumber(),
    docType: 'فرۆشتن',
    posted: true,
    date: new Date().toISOString(),
    currency: INV_SETTINGS.currency || 'usd',
    rate: Number(INV_SETTINGS.rate) || 0,
    customer: { name: '', code: '', phone: '', address: '' },
    seller: { name: currentUser?.name || '', phone: INV_SETTINGS.sellerPhone || SETTINGS.store_phone || '' },
    items: [],
    discount: 0, paid: 0, notes: '',
    termsKu: INV_SETTINGS.termsKu, termsAr: INV_SETTINGS.termsAr, termsEn: INV_SETTINGS.termsEn, extraNote: INV_SETTINGS.extraNote,
    createdBy: currentUser?.name || null,
    createdAt: new Date().toISOString()
  };
}

function invOpenEditor(id) {
  if(!can('invoices', id ? 'edit' : 'add')) { toast('دەسەڵاتت نیە بۆ ئەم کردارە','error'); return; }
  invEditId = id || null;
  if(id) {
    const src = INVOICES.find(x => x.id === id);
    if(!src) { toast('وەصڵەکە نەدۆزرایەوە','error'); return; }
    invEditing = JSON.parse(JSON.stringify(src));
    invEditing.items = invEditing.items || [];
    invEditing.customer = invEditing.customer || { name:'', code:'', phone:'', address:'' };
    invEditing.seller = invEditing.seller || { name:'', phone:'' };
  } else {
    invEditing = invNewDraft();
  }
  invFillForm();
  document.getElementById('invEditorTitle').innerHTML = `<i class="ti ti-file-invoice" style="color:var(--primary)"></i> ${id ? 'دەستکاریکردنی وەصڵ #' + invEsc(invEditing.number) : 'وەصڵی نوێ'}`;
  invSetPane('edit');
  openModal('invEditorModal');
  if(!window.matchMedia('(max-width: 768px)').matches) setTimeout(() => document.getElementById(id ? 'invItemSearch' : 'invCustName').focus(), 150);
}

function invDuplicate(id) {
  if(!can('invoices','add')) { toast('دەسەڵاتت نیە بۆ ئەم کردارە','error'); return; }
  const src = INVOICES.find(x => x.id === id);
  if(!src) return;
  invEditId = null;
  invEditing = JSON.parse(JSON.stringify(src));
  invEditing.id = crypto.randomUUID();
  invEditing.number = invNextNumber();
  invEditing.date = new Date().toISOString();
  invEditing.createdAt = new Date().toISOString();
  invEditing.createdBy = currentUser?.name || null;
  invEditing.paid = 0;
  invEditing.posted = true;
  delete invEditing.updatedAt;
  invFillForm();
  document.getElementById('invEditorTitle').innerHTML = `<i class="ti ti-copy" style="color:var(--primary)"></i> وەصڵی نوێ (کۆپی #${invEsc(src.number)})`;
  invSetPane('edit');
  openModal('invEditorModal');
}

function invFillForm() {
  const e = invEditing;
  const set = (id, v) => { document.getElementById(id).value = v == null ? '' : v; };
  set('invDocType', e.docType || 'فرۆشتن');
  document.getElementById('invPosted').checked = !!e.posted;
  set('invNumber', e.number);
  set('invDate', invToLocalInput(e.date));
  set('invCurrency', e.currency || 'usd');
  set('invRate', e.rate || '');
  set('invSellerName', e.seller?.name);
  set('invSellerPhone', e.seller?.phone);
  set('invStoreName', INV_SETTINGS.logoText || SETTINGS.store_name || '');
  set('invCustName', e.customer?.name);
  set('invCustCode', e.customer?.code);
  document.getElementById('invCustCode').dataset.auto = e.customer?.code ? '0' : '1';
  document.getElementById('invCustCode').dataset.forName = (e.customer?.name || '').trim().toLowerCase();
  set('invCustPhone', e.customer?.phone);
  set('invCustAddress', e.customer?.address);
  set('invDiscount', e.discount || '');
  set('invPaid', e.paid || '');
  set('invNotes', e.notes);
  set('invTermsKu', e.termsKu);
  set('invTermsAr', e.termsAr);
  set('invTermsEn', e.termsEn);
  set('invExtraNote', e.extraNote);
  set('invItemSearch', '');
  document.getElementById('invItemResults').style.display = 'none';
  document.getElementById('invCustHint').style.display = 'none';

  // لیستی کڕیارانی پێشوو بۆ پێشنیارکردن
  const names = new Set();
  INVOICES.forEach(i => { if(i.customer?.name) names.add(i.customer.name.trim()); });
  (CACHE.sales || []).forEach(s => { if(s.customerName) names.add(s.customerName.trim()); });
  document.getElementById('invCustList').innerHTML = [...names].filter(Boolean).slice(0, 300).map(n => `<option value="${invEsc(n)}">`).join('');

  invRenderItems();
  invUpdateSummary();
}

function invReadForm() {
  const e = invEditing;
  if(!e) return;
  const v = id => document.getElementById(id).value;
  e.docType = v('invDocType');
  e.posted = document.getElementById('invPosted').checked;
  e.number = parseInt(v('invNumber')) || e.number;
  const d = new Date(v('invDate'));
  if(!isNaN(d)) e.date = d.toISOString();
  e.currency = v('invCurrency');
  e.rate = parseFloat(v('invRate')) || 0;
  e.seller = { name: v('invSellerName').trim(), phone: v('invSellerPhone').trim() };
  e.customer = { name: v('invCustName').trim(), code: v('invCustCode').trim(), phone: v('invCustPhone').trim(), address: v('invCustAddress').trim() };
  e.discount = parseFloat(v('invDiscount')) || 0;
  e.paid = parseFloat(v('invPaid')) || 0;
  e.notes = v('invNotes').trim();
  e.termsKu = v('invTermsKu');
  e.termsAr = v('invTermsAr');
  e.termsEn = v('invTermsEn');
  e.extraNote = v('invExtraNote');
}

function invStoreNameChanged(val) {
  INV_SETTINGS.logoText = (val || '').trim();
  try { invPersistSettings(); } catch(e) {}
}

function invFormChanged() {
  invReadForm();
  invUpdateSummary();
}

function invCurrencyChanged() {
  const oldCur = invEditing.currency;
  invReadForm();
  const newCur = invEditing.currency;
  const rate = Number(invEditing.rate) || 0;
  const hasMoney = invEditing.items.some(i => Number(i.price)) || invEditing.discount || invEditing.paid;
  if(newCur !== oldCur && hasMoney) {
    if(rate > 0 && confirm('نرخەکان بگۆڕدرێن بۆ دراوی نوێ بەپێی نرخی دۆلار (' + rate.toLocaleString('en') + ')؟')) {
      const conv = x => newCur === 'iqd' ? Math.round((Number(x)||0) * rate) : Math.round((Number(x)||0) / rate * 100) / 100;
      invEditing.items.forEach(it => { it.price = conv(it.price); });
      invEditing.discount = conv(invEditing.discount);
      invEditing.paid = conv(invEditing.paid);
      document.getElementById('invDiscount').value = invEditing.discount || '';
      document.getElementById('invPaid').value = invEditing.paid || '';
      invRenderItems();
      toast('نرخەکان گۆڕدران بۆ ' + (newCur === 'iqd' ? 'دینار' : 'دۆلار'), 'success');
    } else if(rate <= 0) {
      toast('تێبینی: نرخی دۆلار دیاری نەکراوە، بۆیە نرخەکان نەگۆڕدران', 'info');
    }
  }
  invUpdateSummary();
}

// کۆدی کڕیار: ئەگەر کڕیار پێشتر هەبووە هەمان کۆدی خۆی، ئەگینا کۆدێکی نوێی ٦ ژمارەیی کە دووبارە نەبێتەوە
function invNewCustomerCode() {
  const used = new Set(INVOICES.map(i => String(i.customer?.code || '')).filter(Boolean));
  let code, tries = 0;
  do { code = String(100000 + Math.floor(Math.random() * 900000)); tries++; } while(used.has(code) && tries < 50);
  return code;
}
function invCodeForCustomer(name, excludeId) {
  const n = (name || '').trim().toLowerCase();
  if(!n) return '';
  const prev = INVOICES.filter(i => i.id !== excludeId && (i.customer?.name || '').trim().toLowerCase() === n && i.customer?.code)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  return prev.length ? String(prev[0].customer.code) : invNewCustomerCode();
}

function invCustomerChanged() {
  invReadForm();
  const name = invEditing.customer.name.toLowerCase();
  const hint = document.getElementById('invCustHint');
  const codeEl = document.getElementById('invCustCode');
  const codeIsAuto = !codeEl.value.trim() || codeEl.dataset.auto === '1';
  if(!name) {
    hint.style.display = 'none';
    if(codeEl.dataset.auto === '1') { codeEl.value = ''; invReadForm(); }
    return;
  }
  if(codeIsAuto && !(codeEl.value.trim() && codeEl.dataset.forName === name)) {
    codeEl.value = invCodeForCustomer(name, invEditing.id);
    codeEl.dataset.auto = '1';
    codeEl.dataset.forName = name;
    invReadForm();
  }
  const prev = INVOICES.filter(i => i.id !== invEditing.id && (i.customer?.name || '').trim().toLowerCase() === name)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  if(!prev.length) { hint.style.display = 'none'; return; }
  const last = prev[0];
  const fill = (id, val) => { const el = document.getElementById(id); if(!el.value.trim() && val) el.value = val; };
  fill('invCustPhone', last.customer?.phone);
  fill('invCustAddress', last.customer?.address);
  invReadForm();
  let dUsd = 0, dIqd = 0;
  prev.forEach(i => { const t = invTotals(i); if(i.currency === 'iqd') dIqd += t.remaining; else dUsd += t.remaining; });
  const debts = [dUsd ? invMoney(dUsd,'usd') : '', dIqd ? invMoney(dIqd,'iqd') : ''].filter(Boolean).join(' + ');
  hint.innerHTML = `<i class="ti ti-info-circle"></i> ئەم کڕیارە ${prev.length} وەصڵی پێشووی هەیە (دوایینیان #${invEsc(last.number)} — ${invFmtDate(last.date)})${debts ? ` — <b style="color:var(--danger)">قەرزی ماوە: ${debts}</b>` : ''}`;
  hint.style.display = 'block';
  invUpdateSummary();
}

// ── کاڵاکان ──
function invRenderItems() {
  const el = document.getElementById('invItemsList');
  const items = invEditing.items;
  const curLabel = invEditing.currency === 'iqd' ? 'د.ع' : '$';
  document.querySelectorAll('.inv-cur-label').forEach(x => x.textContent = curLabel);
  if(!items.length) {
    el.innerHTML = '<div class="inv-empty-items"><i class="ti ti-package" style="font-size:26px;display:block;margin-bottom:6px;opacity:0.5"></i>هێشتا هیچ کاڵایەک زیاد نەکراوە — لە خانەی گەڕانی سەرەوە کاڵا هەڵبژێرە یان «ڕیزی دەستی» زیاد بکە</div>';
    return;
  }
  el.innerHTML = items.map((it, i) => `
    <div class="inv-item ${it.gift ? 'gift' : ''}" id="invItem-${i}">
      <div class="inv-item-head">
        <span class="inv-item-idx">${i+1}</span>
        <button type="button" class="inv-item-thumb ${it.image ? 'has-img' : ''}" onclick="invOpenGallery(${i})" title="وێنە: ئەپلۆد یان هەڵبژاردن">${it.image ? `<img src="${invEsc(it.image)}">` : '<i class="ti ti-camera-plus"></i>'}</button>
        <input class="form-control" style="flex:1" placeholder="ناوی کاڵا *" value="${invEsc(it.name)}" oninput="invItemChange(${i},'name',this.value)" onchange="invAutoImage(${i})">
        <button class="btn btn-ghost btn-sm btn-icon" type="button" onclick="invMoveItem(${i},-1)" title="بۆ سەرەوە" ${i===0?'disabled':''}><i class="ti ti-arrow-up"></i></button>
        <button class="btn btn-danger btn-sm btn-icon" type="button" onclick="invRemoveItem(${i})" title="لابردن"><i class="ti ti-trash"></i></button>
      </div>
      <div class="inv-item-grid">
        <div><label>کۆد</label><input class="form-control" value="${invEsc(it.code)}" placeholder="کۆد" oninput="invItemChange(${i},'code',this.value)"></div>
        <div><label>وردەکاری (IMEI / سیریاڵ / ڕەنگ)</label><input class="form-control" dir="auto" value="${invEsc(it.details)}" placeholder="نموونە: 358524549615950" oninput="invItemChange(${i},'details',this.value)"></div>
        <div><label>بڕ</label><input class="form-control" type="number" min="1" value="${invEsc(it.qty)}" oninput="invItemChange(${i},'qty',this.value)"></div>
        <div><label>نرخی یەکە (${curLabel})</label><input class="form-control" type="number" min="0" value="${it.gift ? '' : invEsc(it.price)}" ${it.gift ? 'disabled placeholder="دیاری"' : 'placeholder="0"'} oninput="invItemChange(${i},'price',this.value)"></div>
        <label class="inv-gift-check"><input type="checkbox" ${it.gift ? 'checked' : ''} onchange="invItemChange(${i},'gift',this.checked)"> دیاری</label>
        <div class="inv-line-total" id="invLine-${i}">${it.gift ? 'دیاری' : invMoney((Number(it.qty)||0)*(Number(it.price)||0), invEditing.currency)}</div>
      </div>
    </div>`).join('');
}

function invItemChange(idx, field, val) {
  const it = invEditing.items[idx];
  if(!it) return;
  if(field === 'qty') it.qty = Math.max(0, parseFloat(val) || 0);
  else if(field === 'price') it.price = parseFloat(val) || 0;
  else if(field === 'gift') { it.gift = !!val; invRenderItems(); invUpdateSummary(); return; }
  else it[field] = val;
  const lt = document.getElementById('invLine-' + idx);
  if(lt) lt.textContent = it.gift ? 'دیاری' : invMoney((Number(it.qty)||0)*(Number(it.price)||0), invEditing.currency);
  invUpdateSummary();
}

function invRemoveItem(idx) {
  invEditing.items.splice(idx, 1);
  invRenderItems();
  invUpdateSummary();
}

function invMoveItem(idx, dir) {
  const j = idx + dir;
  if(j < 0 || j >= invEditing.items.length) return;
  const arr = invEditing.items;
  [arr[idx], arr[j]] = [arr[j], arr[idx]];
  invRenderItems();
}

function invProductCurrency() { return SETTINGS.currency === 'usd' ? 'usd' : 'iqd'; }

function invConvertProductPrice(price) {
  const pc = invProductCurrency();
  const ic = invEditing.currency;
  const rate = Number(invEditing.rate) || 0;
  if(pc === ic || !rate) return Number(price) || 0;
  return ic === 'usd' ? Math.round((Number(price)||0) / rate * 100) / 100 : Math.round((Number(price)||0) * rate);
}

function invSearchProducts() {
  const input = document.getElementById('invItemSearch');
  const box = document.getElementById('invItemResults');
  const q = input.value.trim().toLowerCase();
  if(!q) { box.style.display = 'none'; return; }
  const res = (CACHE.products || []).filter(p =>
    [p.name, p.brand, p.model, p.barcode, p.category].join(' ').toLowerCase().includes(q)
  ).slice(0, 8);
  box.innerHTML = res.map(p => `
    <div class="inv-pick" onmousedown="event.preventDefault();invAddProduct('${p.id}')">
      ${p.imageUrl ? `<img src="${invEsc(p.imageUrl)}">` : '<div class="inv-ph"><i class="ti ti-photo"></i></div>'}
      <div class="inv-pick-info">
        <div class="inv-pick-name">${invEsc(p.name)}${p.model ? ' <span class="td-muted">• ' + invEsc(p.model) + '</span>' : ''}</div>
        <div class="inv-pick-sub">${invEsc(p.brand || '')} — ${fmt(p.sellPrice)} — ${p.qty} بەردەست${p.barcode ? ' — ' + invEsc(p.barcode) : ''}</div>
      </div>
      <i class="ti ti-plus" style="color:var(--primary)"></i>
    </div>`).join('') +
    `<div class="inv-pick" onmousedown="event.preventDefault();invAddCustomItem(true)">
      <div class="inv-ph"><i class="ti ti-pencil-plus"></i></div>
      <div class="inv-pick-info"><div class="inv-pick-name">زیادکردنی «${invEsc(input.value.trim())}» وەک کاڵای دەستی</div><div class="inv-pick-sub">کاڵایەک کە لە کۆگادا نییە</div></div>
    </div>`;
  box.style.display = 'block';
}

function invItemSearchKey(e) {
  if(e.key === 'Escape') {
    const box = document.getElementById('invItemResults');
    if(box.style.display === 'block') { e.stopPropagation(); box.style.display = 'none'; }
    return;
  }
  if(e.key !== 'Enter') return;
  e.preventDefault();
  e.stopPropagation();
  const raw = e.target.value.trim();
  if(!raw) return;
  const exact = (CACHE.products || []).find(p => p.barcode && p.barcode === raw);
  if(exact) { invAddProduct(exact.id); return; }
  const q = raw.toLowerCase();
  const first = (CACHE.products || []).find(p => [p.name, p.brand, p.model, p.barcode, p.category].join(' ').toLowerCase().includes(q));
  if(first) invAddProduct(first.id);
  else invAddCustomItem(true);
}

function invAddProduct(id) {
  const p = (CACHE.products || []).find(x => x.id === id);
  if(!p) return;
  invReadForm();
  const fullName = p.name + (p.model ? ' - ' + p.model : '');
  const existing = invEditing.items.find(i => i.productId === p.id && !i.details && !i.gift);
  if(existing) {
    existing.qty = (Number(existing.qty) || 0) + 1;
    toast('بڕی «' + p.name + '» زیادکرا (' + existing.qty + ')', 'success');
  } else {
    invEditing.items.push({
      productId: p.id, code: p.barcode || '', name: fullName, details: '',
      qty: 1, price: invConvertProductPrice(p.sellPrice), gift: false, image: p.imageUrl || ''
    });
    if(invProductCurrency() !== invEditing.currency) {
      if(invEditing.rate) toast('نرخ گۆڕدرا بۆ ' + (invEditing.currency === 'usd' ? 'دۆلار' : 'دینار') + ' بەپێی نرخی ' + Number(invEditing.rate).toLocaleString('en'), 'info');
      else toast('تێبینی: نرخی دۆلار دیاری نەکراوە — نرخی کاڵاکە بپشکنە', 'info');
    }
  }
  const input = document.getElementById('invItemSearch');
  input.value = '';
  document.getElementById('invItemResults').style.display = 'none';
  invRenderItems();
  invUpdateSummary();
  input.focus();
}

function invAddCustomItem(fromSearch) {
  invReadForm();
  const input = document.getElementById('invItemSearch');
  const name = fromSearch ? input.value.trim() : '';
  invEditing.items.push({ productId: null, code: '', name, details: '', qty: 1, price: 0, gift: false, image: '' });
  input.value = '';
  document.getElementById('invItemResults').style.display = 'none';
  invRenderItems();
  invUpdateSummary();
  const idx = invEditing.items.length - 1;
  setTimeout(() => {
    const card = document.getElementById('invItem-' + idx);
    if(!card) return;
    const target = name ? card.querySelector('.inv-item-grid input[type=number]:not([min="1"])') : card.querySelector('.inv-item-head input');
    if(target) target.focus();
  }, 50);
}

function invSetPaid(type) {
  invReadForm();
  const t = invTotals(invEditing);
  invEditing.paid = type === 'full' ? t.total : 0;
  document.getElementById('invPaid').value = invEditing.paid || '';
  invUpdateSummary();
}

function invResetTerms() {
  document.getElementById('invTermsKu').value = INV_SETTINGS.termsKu || '';
  document.getElementById('invTermsAr').value = INV_SETTINGS.termsAr || '';
  document.getElementById('invTermsEn').value = INV_SETTINGS.termsEn || '';
  document.getElementById('invExtraNote').value = INV_SETTINGS.extraNote || '';
  invFormChanged();
}

function invUpdateSummary() {
  const e = invEditing;
  if(!e) return;
  document.getElementById('invPostedRow').style.display = (e.docType || 'فرۆشتن') === 'فرۆشتن' ? '' : 'none';
  const t = invTotals(e);
  const alt = invAlt(t.total, e);
  const over = t.paid > t.total && t.total > 0;
  document.getElementById('invSummary').innerHTML = `
    <div class="inv-sum-row"><span class="td-muted">دانە</span><b>${t.pieces}</b></div>
    <div class="inv-sum-row"><span class="td-muted">بە دیاری</span><b>${t.gifts}</b></div>
    <div class="inv-sum-row"><span class="td-muted">کۆی پێش داشکاندن</span><b class="text-mono">${invMoney(t.sub, e.currency)}</b></div>
    ${t.discount ? `<div class="inv-sum-row"><span class="td-muted">داشکاندن</span><b class="text-mono color-red">− ${invMoney(t.discount, e.currency)}</b></div>` : ''}
    <div class="inv-sum-row" style="flex-direction:column;align-items:stretch">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span style="font-weight:700">کۆی گشتی</span>
        <span><span class="inv-sum-total">${invMoney(t.total, e.currency)}</span>${alt ? ` <span class="td-muted text-mono">(${alt})</span>` : ''}</span>
      </div>
      <div class="inv-words">${invAmountWords(t.total, e.currency)}</div>
    </div>
    <div class="inv-sum-row"><span class="td-muted">دراو</span><b class="text-mono color-green">${invMoney(t.paid, e.currency)}</b></div>
    <div class="inv-sum-row"><span style="font-weight:700">کۆی قەرز (ماوە)</span><b class="text-mono ${t.remaining ? 'color-red' : 'color-green'}">${invMoney(t.remaining, e.currency)}</b></div>
    ${over ? `<div style="font-size:11.5px;color:var(--warning);margin-top:6px"><i class="ti ti-alert-triangle"></i> بڕی دراو لە کۆی گشتی زیاترە</div>` : ''}`;
}

function invCloseEditor() {
  closeModal('invEditorModal');
}

async function invSave(andPrint) {
  if(!can('invoices', invEditId ? 'edit' : 'add')) { toast('دەسەڵاتت نیە بۆ ئەم کردارە','error'); return; }
  invReadForm();
  const e = invEditing;
  e.items = e.items.filter(i => (i.name || '').trim() || Number(i.price));
  if(!e.items.length) { toast('تکایە بەلایەنی کەم یەک کاڵا زیاد بکە','error'); invRenderItems(); return; }
  if(e.items.some(i => !(i.name || '').trim())) { toast('تکایە ناوی هەموو کاڵاکان بنووسە','error'); invRenderItems(); return; }
  if(e.items.some(i => !(Number(i.qty) > 0))) { toast('بڕی هەموو کاڵاکان دەبێت لە ٠ زیاتر بێت','error'); return; }
  if(e.customer.name && !e.customer.code) e.customer.code = invCodeForCustomer(e.customer.name, e.id);
  if(!(parseInt(e.number) > 0)) e.number = invNextNumber();
  const dupNum = INVOICES.find(x => x.id !== e.id && String(x.number) === String(e.number));
  if(dupNum) {
    if(!invEditId) e.number = invNextNumber();   // وەصڵی نوێ: خۆکارانە ژمارەی دواتر وەردەگرێت
    else if(!confirm('ژمارەی وەصڵ #' + e.number + ' پێشتر بەکارهاتووە. هەر پاشەکەوت بکرێت؟')) return;
  }

  if(e.items.some(i => Number(i.price) < 0) || Number(e.discount) < 0 || Number(e.paid) < 0) { toast('نرخ و پارە نابێت لە سفر کەمتر بن','error'); return; }
  if(e.items.some(i => !Number.isInteger(Number(i.qty)))) { toast('بڕ دەبێت ژمارەی تەواو بێت','error'); return; }
  const posts = e.posted && e.docType === 'فرۆشتن';
  if(posts) {
    if(e.currency !== invProductCurrency() && !(Number(e.rate) > 0)) { toast('نرخی دۆلار بنووسە','error'); return; }
    const left = invTotals(e).remaining;
    const prev = INVOICES.find(x => x.id === e.id);
    const sameDebt = prev && prev.posted && prev.customer?.name === e.customer.name && prev.currency === e.currency && invTotals(prev).remaining === left;
    if(left > 0 && !e.customer.name) { toast('پارەکە تەواو نەدراوە — ناوی کڕیار بنووسە بۆ تۆمارکردنی قەرز، یان «تەواو دراوە» دابگرە','error'); return; }
    if(left > 0 && !sameDebt && !confirm(`${invMoney(left, e.currency)} ماوە.\n\nوەک قەرز لەسەر «${e.customer.name}» تۆمار بکرێت؟\n\nئەگەر پارەکە دراوە: هەڵوەشاندنەوە، پاشان «تەواو دراوە» دابگرە.`)) return;
  }

  const btn1 = document.getElementById('invSaveBtn');
  const btn2 = document.getElementById('invSavePrintBtn');
  if(btn1) btn1.disabled = true; if(btn2) btn2.disabled = true;
  try {
    e.updatedAt = new Date().toISOString();
    e.updatedBy = currentUser?.name || null;
    const synced = await invPersist(JSON.parse(JSON.stringify(e)));
    if(synced) loadAllData().then(() => renderInvoices());
    if(synced?.status === 'frozen') toast('کاڵایەکی ئەم وەصڵە گەڕێندراوەتەوە، بۆیە کۆگا و فرۆشتن و قەرز نەگۆڕدران', 'info');
    else if(synced?.status === 'posted') toast('کۆگا و فرۆشتن نوێکرانەوە' + (synced.debt > 0 ? ' — قەرز: ' + fmt(synced.debt) : ''), 'success');

    // بیرهێنانەوەی دوایین نرخی دۆلار و دراو بۆ وەصڵی داهاتوو
    if((e.rate && Number(e.rate) !== Number(INV_SETTINGS.rate)) || e.currency !== INV_SETTINGS.currency) {
      if(e.rate) INV_SETTINGS.rate = e.rate;
      INV_SETTINGS.currency = e.currency;
      invPersistSettings();
    }

    toast(synced ? (invEditId ? 'وەصڵەکە نوێ کرایەوە' : 'وەصڵەکە پاشەکەوتکرا') : 'وەصڵەکە لەسەر ئەم ئامێرە پاشەکەوتکرا', 'success');
    // مۆدێل کراوە دەمێنێتەوە: ئێستا دەبێتە دەستکاری، تاوەکو بتوانیت بچیتە ڕاستەوخۆ و چاپی بکەیت
    invEditId = e.id;
    const titleEl = document.getElementById('invEditorTitle');
    if(titleEl) titleEl.innerHTML = `<i class="ti ti-file-invoice" style="color:var(--primary)"></i> دەستکاریکردنی وەصڵ #${invEsc(e.number)}`;
    invUpdateBadge();
    renderInvoices();
    if(andPrint) invPrint(e.id);
  } catch(err) {
    console.error(err);
    toast('وەصڵەکە پاشەکەوت نەکرا: ' + saleErrorText(err), 'error');
  } finally {
    if(btn1) btn1.disabled = false; if(btn2) btn2.disabled = false;
  }
}

async function invDelete(id) {
  if(!can('invoices','delete')) { toast('دەسەڵاتت نیە بۆ سڕینەوە','error'); return; }
  const inv = INVOICES.find(x => x.id === id);
  if(!inv) return;
  if(!confirm(`دڵنیایت لە سڕینەوەی وەصڵی #${inv.number}${inv.customer?.name ? ' — ' + inv.customer.name : ''}؟${inv.posted ? '\n\nکاڵاکانی دەگەڕێنەوە کۆگا، و فرۆشتن و قەرزەکەی دەسڕدرێنەوە.' : ''}`)) return;
  try { await invRemove(id); }
  catch(err) { toast('نەسڕایەوە: ' + saleErrorText(err), 'error'); return; }
  if(inv.posted && navigator.onLine) loadAllData();
  toast('وەصڵەکە سڕایەوە', 'info');
  invUpdateBadge();
  renderInvoices();
}

function invWhatsapp(id) {
  const inv = INVOICES.find(x => x.id === id);
  if(!inv || !inv.customer?.phone) return;
  const t = invTotals(inv);
  const store = INV_SETTINGS.logoText || SETTINGS.store_name || 'Mobile Store';
  const lines = (inv.items || []).map((it, i) => `${i+1}. ${it.name}${it.details ? ' (' + it.details + ')' : ''} × ${it.qty}${it.gift ? ' — دیاری' : ' — ' + invMoney((Number(it.qty)||0)*(Number(it.price)||0), inv.currency)}`).join('\n');
  const msg =
`سڵاو ${inv.customer.name || ''}
وەصڵی ${inv.docType || 'فرۆشتن'} #${inv.number} — ${invFmtDate(inv.date)}

${lines}

کۆی گشتی: ${invMoney(t.total, inv.currency)}${t.remaining ? `\nکۆی قەرز: ${invMoney(t.remaining, inv.currency)}` : ''}

${store}`;
  const cleaned = inv.customer.phone.replace(/\D/g,'').replace(/^964/,'').replace(/^0/,'');
  window.open(`https://wa.me/964${cleaned}?text=${encodeURIComponent(msg)}`, '_blank');
}

// ══════════════════════════════════════════
//  دیزاینی A4 (وەک وێنەکە)
// ══════════════════════════════════════════
function invBuildHTML(inv, autoPrint) {
  const S = INV_SETTINGS;
  const accent = S.accent || '#E8891C';
  const cur = inv.currency || 'usd';
  const t = invTotals(inv);
  const alt = invAlt(t.total, inv);

  // لۆگۆ
  let logoHTML;
  if(S.logoImage) {
    logoHTML = `<img src="${S.logoImage}" alt="logo">`;
  } else {
    const txt = (S.logoText || SETTINGS.store_name || 'Mobile Store').trim();
    const sp = txt.indexOf(' ');
    logoHTML = sp > 0
      ? `<span class="t"><span style="color:${accent}">${invEsc(txt.slice(0, sp))}</span> ${invEsc(txt.slice(sp + 1))}</span>`
      : `<span class="t" style="color:${accent}">${invEsc(txt)}</span>`;
  }

  const rateLine = inv.rate ? ` - $1 = ${Number(inv.rate).toLocaleString('en')} د.ع` : '';
  const sellerLine = [inv.seller?.name, inv.seller?.phone].filter(Boolean).join(' - ');
  const showQr = !!SETTINGS.receipt_show_qr && SETTINGS.receipt_qr_data;
  const qrHTML = showQr ? `<img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=0&data=${encodeURIComponent(SETTINGS.receipt_qr_data)}" alt="QR">` : '';

  const rows = (inv.items || []).map((it, i) => {
    const q = Number(it.qty) || 0, pr = Number(it.price) || 0;
    return `<tr>
      <td class="c-idx">${i+1}</td>
      <td class="c-img">${it.image ? `<img src="${invEsc(it.image)}">` : ''}</td>
      <td class="c-code" dir="ltr">${invEsc(it.code || '')}</td>
      <td class="c-name"><div dir="auto">${invEsc(it.name)}</div>${it.details ? `<div dir="auto" class="det">${invEsc(it.details)}</div>` : ''}</td>
      <td class="c-qty">${q} عدد</td>
      <td class="c-money" dir="ltr">${it.gift ? '<span class="gift">دیاری</span>' : invMoneyPrint(pr, cur)}</td>
      <td class="c-money" dir="ltr">${it.gift ? '—' : invMoneyPrint(q * pr, cur)}</td>
    </tr>`;
  }).join('');

  const terms = [
    inv.termsKu ? `<p>${invEscBr(inv.termsKu)}</p>` : '',
    inv.termsAr ? `<p dir="rtl">${invEscBr(inv.termsAr)}</p>` : '',
    inv.termsEn ? `<p class="en" dir="ltr">${invEscBr(inv.termsEn)}</p>` : '',
    inv.extraNote ? `<p>${invEscBr(inv.extraNote)}</p>` : ''
  ].join('');

  return `<!DOCTYPE html>
<html lang="ku" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=820">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">
<title>${invEsc(inv.docType || 'فرۆشتن')} #${invEsc(inv.number)}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Noto+Sans+Arabic:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  html, body { background:#e9edf3; -webkit-text-size-adjust:100%; text-size-adjust:100%; }
  body { font-family:'Inter','Noto Sans Arabic',Tahoma,sans-serif; color:#151515; margin:0; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  /* A4 page (794×1123 @96dpi) — ناوەڕۆک خۆکار بچووک دەبێتەوە بۆ یەک پەڕە */
  .sheet { position:relative; width:794px; height:1123px; background:#fff; margin:0 auto; padding:36px 40px; box-sizing:border-box; overflow:hidden; }
  .sheet-in { transform-origin:top center; }
  .terms, .terms p, .sum, td, th { -webkit-text-size-adjust:100%; text-size-adjust:100%; }
  a { color:inherit !important; text-decoration:none !important; }
  .lhead { display:flex; align-items:center; justify-content:space-between; gap:18px; margin:6px 0 30px; }
  .lhead .logo { flex:1; margin:0; }
  .lhead-qr { width:94px; flex:none; display:flex; justify-content:center; }
  .lhead-qr img { width:90px; height:90px; display:block; border:1px solid #e6e6e6; border-radius:8px; padding:4px; background:#fff; }
  .logo { text-align:center; }
  .logo .t { font-size:52px; font-weight:900; letter-spacing:0.5px; line-height:1; color:#111; }
  .logo img { max-height:88px; max-width:100%; object-fit:contain; }
  .top { display:flex; justify-content:space-between; align-items:flex-start; gap:24px; margin-bottom:18px; }
  .cust { text-align:right; }
  .cust .nm { font-size:20px; font-weight:600; }
  .cust .code { color:${accent}; font-size:15px; font-weight:600; margin-right:6px; }
  .cust .ln, .meta .ln { font-size:14px; margin-top:5px; }
  .meta { text-align:left; }
  .meta .no { font-size:20px; font-weight:600; }
  .box { border:1px solid #d6d6d6; border-radius:10px; overflow:hidden; margin-bottom:30px; }
  .bar { background:${accent}; color:#fff; font-weight:700; font-size:16px; padding:14px 18px; }
  .tbl-wrap { padding:10px 16px 12px; }
  table { width:100%; border-collapse:collapse; }
  th { color:${accent}; font-weight:600; font-size:14px; padding:8px 10px; text-align:center; border-bottom:2px solid #2a2a2a; border-left:1px solid #9a9a9a; }
  td { font-size:15px; padding:10px; text-align:center; vertical-align:middle; border-bottom:2px solid #2a2a2a; border-left:1px solid #9a9a9a; }
  th:last-child, td:last-child { border-left:none; }
  .c-idx { width:34px; }
  .c-img { width:48px; }
  .c-img img { width:34px; height:34px; object-fit:cover; border-radius:4px; display:block; margin:0 auto; }
  .c-code { width:90px; }
  .c-name { line-height:1.5; }
  .c-name .det { margin-top:2px; }
  .c-qty { width:80px; white-space:nowrap; }
  .c-money { width:96px; white-space:nowrap; font-weight:600; }
  .gift { color:${accent}; font-weight:700; }
  .sum { width:54%; margin-right:auto; margin-left:0; }
  .srow { display:flex; direction:ltr; align-items:center; gap:22px; padding:11px 0; border-bottom:1.5px solid #2a2a2a; }
  .srow .lb { width:92px; flex-shrink:0; font-size:14px; font-weight:600; text-align:left; direction:rtl; }
  .srow .vl { flex:1; direction:rtl; text-align:left; font-size:14px; }
  .srow .vl .gap { display:inline-block; width:14px; }
  .big { font-size:32px; font-weight:800; color:${accent}; line-height:1.1; }
  .alt { font-size:15px; color:${accent}; margin-left:4px; }
  .words { font-size:14px; margin-top:6px; }
  .debt { color:#d32f2f; font-weight:600; font-size:15px; }
  .paid { color:#2e7d32; font-weight:600; font-size:15px; }
  .notes { margin-top:18px; font-size:13px; line-height:1.7; border:1px dashed #bbb; border-radius:8px; padding:10px 14px; }
  .terms { margin-top:22px; font-size:11.5px; line-height:1.75; text-align:center; }
  .terms .lang { font-size:11px; margin-bottom:10px; text-align:center; }
  .terms p { margin-bottom:12px; text-align:center; }
  .terms p.en { text-align:center; }
  .sign { display:flex; justify-content:space-around; gap:30px; margin-top:44px; font-size:17px; font-weight:500; color:#333; }
  .sign div { min-width:200px; text-align:center; }
  @media print {
    html, body { background:#fff; }
    .sheet { margin:0; box-shadow:none; }
    @page { size:A4; margin:0; }
  }
</style>
</head>
<body>
 <div class="sheet"><div class="sheet-in">
  <div class="lhead">
    <div class="lhead-qr">${qrHTML}</div>
    <div class="logo">${logoHTML}</div>
    <div class="lhead-qr spacer"></div>
  </div>

  <div class="top">
    <div class="cust">
      ${sellerLine ? `<div class="nm" dir="auto">${invEsc(inv.seller?.name || '')}</div>${inv.seller?.phone ? `<div class="ln" dir="ltr" style="text-align:right">${invEsc(inv.seller.phone)}</div>` : ''}<div class="ln" style="color:#888;font-size:12px">لە لایەن (فرۆشیار)</div>` : ''}
    </div>
    <div class="meta">
      <div class="no">${invEsc(inv.docType || 'فرۆشتن')} <span dir="ltr">#${invEsc(inv.number)}</span></div>
      <div class="ln" dir="ltr">${invFmtDate(inv.date)}${rateLine}</div>
      ${(inv.customer?.name || inv.customer?.phone || inv.customer?.code) ? `<div class="ln"><b>کڕیار:</b> <bdi>${invEsc(inv.customer?.name || '')}</bdi>${inv.customer?.code ? ` <span class="code" dir="ltr">#${invEsc(inv.customer.code)}</span>` : ''}${inv.customer?.phone ? ` - <span dir="ltr">${invEsc(inv.customer.phone)}</span>` : ''}</div>` : ''}
      ${inv.customer?.address ? `<div class="ln" dir="auto">${invEsc(inv.customer.address)}</div>` : ''}
    </div>
  </div>

  <div class="box">
    <div class="bar">${invEsc(S.barTitle || 'پێداچوونەوەی پسووڵە')}</div>
    <div class="tbl-wrap">
      <table>
        <thead><tr>
          <th></th><th>وێنە</th><th>کۆد</th><th>کەرەستە</th><th>عدد</th><th>نرخ</th><th>گشتی</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </div>

  <div class="sum">
    <div class="srow">
      <div class="lb">گشتی عدد</div>
      <div class="vl">بە دیاری کردن: ${t.gifts}<span class="gap"></span>دانە: ${t.pieces}</div>
    </div>
    ${t.discount ? `<div class="srow"><div class="lb">داشکاندن</div><div class="vl"><span dir="ltr">${invMoney(t.discount, cur)}</span></div></div>` : ''}
    <div class="srow">
      <div class="lb">گشتی</div>
      <div class="vl">
        <div dir="ltr" style="white-space:nowrap"><span class="big">${invMoney(t.total, cur)}</span>${alt ? `<span class="alt">(${alt})</span>` : ''}</div>
        <div class="words">${invAmountWords(t.total, cur)}</div>
      </div>
    </div>
    ${t.paid ? `<div class="srow"><div class="lb">دراو</div><div class="vl"><span class="paid" dir="ltr">${invMoney(t.paid, cur)}</span></div></div>` : ''}
    ${t.remaining ? `<div class="srow"><div class="lb">کۆی قەرز</div><div class="vl"><span class="debt" dir="ltr">${invMoney(t.remaining, cur)}</span></div></div>` : ''}
  </div>

  ${inv.notes ? `<div class="notes"><b>تێبینی:</b> ${invEscBr(inv.notes)}</div>` : ''}

  ${terms ? `<div class="terms"><div class="lang">English / کوردی / عربي</div>${terms}</div>` : ''}

  <div class="sign">
    <div dir="auto">${invEsc(inv.seller?.name || '')}</div>
    <div dir="auto">${invEsc(inv.customer?.name || '')}</div>
  </div>
 </div></div>

  <script>
    (function(){
      function fit(){
        var inner = document.querySelector('.sheet-in'), sheet = document.querySelector('.sheet');
        if(!inner || !sheet) return;
        inner.style.transform = 'none';
        var cs = getComputedStyle(sheet);
        var avail = sheet.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        var need = inner.scrollHeight;
        var s = (need > avail && avail > 0) ? avail / need : 1;
        inner.style.transform = 'scale(' + s + ')';
      }
      window.__fit = fit;
      var go = function(){ fit(); ${autoPrint ? 'setTimeout(function(){ window.print(); }, 400);' : ''} };
      if(document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
      window.addEventListener('load', go);
    })();
  <\/script>
</body>
</html>`;
}

function invOpenPrintWindow(inv) {
  const html = invBuildHTML(inv, true);
  const w = window.open('', '_blank');
  if(!w) { toast('تکایە popup بلۆکەکە غەیری چالاک بکە', 'error'); return; }
  w.document.open();
  w.document.write(html);
  w.document.close();
}

function invPrint(id) {
  const inv = INVOICES.find(x => x.id === id);
  if(!inv) return;
  invOpenPrintWindow(inv);
}

// پێشبینین: پەڕەی A4 بە قەبارەی ڕاستەقینەی خۆی (820px) دروست دەکرێت و پاشان بە تەواوی بچووک دەکرێتەوە
// بۆ ئەوەی لە پانی شاشەکە جێگەی بێتەوە — هیچ نووسینێک تێکناچێت و هیچ شتێک نابڕدرێت
function invFitPreview() {
  const wrap = document.getElementById('invPreviewWrap');
  const frame = document.getElementById('invPreviewFrame');
  if(!wrap || !frame) return;
  const W = 794, H = 1123;
  const availP = wrap.clientWidth;
  if(!availP) { setTimeout(invFitPreview, 120); return; }
  const scale = Math.min(1, availP / W);
  frame.style.width = W + 'px';
  frame.style.height = H + 'px';
  frame.style.transform = `scale(${scale})`;
  wrap.style.height = Math.ceil(H * scale) + 'px';
  try { if(frame.contentWindow && frame.contentWindow.__fit) frame.contentWindow.__fit(); } catch(e){}
}

function invShowPreview(inv) {
  invPreviewInv = inv;
  const frame = document.getElementById('invPreviewFrame');
  frame.onload = () => {
    invFitPreview();
    try {
      const d = frame.contentDocument;
      if(d.fonts && d.fonts.ready) d.fonts.ready.then(invFitPreview);
      d.querySelectorAll('img').forEach(img => { if(!img.complete) img.addEventListener('load', invFitPreview); });
    } catch(e) {}
    setTimeout(invFitPreview, 500);
    setTimeout(invFitPreview, 1500);
  };
  openModal('invPreviewModal');
  frame.srcdoc = invBuildHTML(inv, false);
  requestAnimationFrame(invFitPreview);
}
window.addEventListener('resize', () => {
  if(document.getElementById('invPreviewModal')?.classList.contains('open')) invFitPreview();
});

function invPreview(id) {
  const inv = INVOICES.find(x => x.id === id);
  if(inv) invShowPreview(inv);
}

function invPreviewDraft() {
  invReadForm();
  invShowPreview(JSON.parse(JSON.stringify(invEditing)));
}

function invPrintFromPreview() {
  if(invPreviewInv) invOpenPrintWindow(invPreviewInv);
}

// ══════════════════════════════════════════
//  وۆرکسپەیسی وەصڵ — تابی دەستکاری / ڕاستەوخۆ
// ══════════════════════════════════════════
let invWorkInv = null;
function invSetPane(p) {
  const edit = document.getElementById('invEditPane');
  const live = document.getElementById('invLivePane');
  if(!edit || !live) return;
  document.querySelectorAll('#invEditorModal .inv-tab').forEach(t => t.classList.toggle('on', t.dataset.pane === p));
  if(p === 'live') {
    edit.style.display = 'none'; live.style.display = 'block';
    invRenderWork();
  } else {
    live.style.display = 'none'; edit.style.display = 'block';
  }
  const body = document.querySelector('#invEditorModal .modal-body');
  if(body) body.scrollTop = 0;
}
function invRenderWork() {
  invReadForm();
  const inv = JSON.parse(JSON.stringify(invEditing));
  invWorkInv = inv;
  const frame = document.getElementById('invWorkFrame');
  if(!frame) return;
  frame.onload = () => {
    invFitWork();
    try { const d = frame.contentDocument; if(d.fonts && d.fonts.ready) d.fonts.ready.then(invFitWork); } catch(e){}
    setTimeout(invFitWork, 400); setTimeout(invFitWork, 1200);
  };
  frame.srcdoc = invBuildHTML(inv, false);
  requestAnimationFrame(invFitWork);
}
function invFitWork() {
  const wrap = document.getElementById('invWorkPrevWrap');
  const frame = document.getElementById('invWorkFrame');
  if(!wrap || !frame) return;
  const W = 794, H = 1123;
  const avail = wrap.clientWidth;
  if(!avail) { setTimeout(invFitWork, 120); return; }
  const scale = Math.min(1, avail / W);
  frame.style.width = W + 'px';
  frame.style.height = H + 'px';
  frame.style.transform = `scale(${scale})`;
  wrap.style.height = Math.ceil(H * scale) + 'px';
  try { if(frame.contentWindow && frame.contentWindow.__fit) frame.contentWindow.__fit(); } catch(e){}
}
window.addEventListener('resize', () => {
  if(document.getElementById('invLivePane')?.style.display === 'block') invFitWork();
});
function invWorkPrint() {
  invReadForm();
  invOpenPrintWindow(JSON.parse(JSON.stringify(invEditing)));
}
function invEnsurePdfLibs() {
  const need = [];
  if(!window.jspdf) need.push('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
  if(!window.html2canvas) need.push('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
  return Promise.all(need.map(src => new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = src; s.async = true;
    s.onload = res; s.onerror = () => rej(new Error('load ' + src)); document.head.appendChild(s);
  })));
}
async function invWorkPDF(ev) {
  const btn = ev && (ev.currentTarget || (ev.target && ev.target.closest('button')));
  const orig = btn ? btn.innerHTML : '';
  if(btn) { btn.disabled = true; btn.innerHTML = '<div class="loading-spinner" style="width:16px;height:16px;border-width:2px"></div> دروستکردن...'; }
  invReadForm();
  const inv = JSON.parse(JSON.stringify(invEditing));
  let ifr = null;
  try {
    await invEnsurePdfLibs();
    ifr = document.createElement('iframe');
    ifr.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;height:1123px;border:0;background:#fff';
    document.body.appendChild(ifr);
    ifr.srcdoc = invBuildHTML(inv, false);
    await new Promise(r => { ifr.onload = r; setTimeout(r, 1800); });
    const doc = ifr.contentDocument;
    try { if(doc.fonts && doc.fonts.ready) await doc.fonts.ready; } catch(e){}
    try { if(ifr.contentWindow.__fit) ifr.contentWindow.__fit(); } catch(e){}
    await new Promise(r => setTimeout(r, 300));
    const sheet = doc.querySelector('.sheet') || doc.body;
    const canvas = await html2canvas(sheet, { scale: 2, useCORS: true, backgroundColor: '#ffffff', width: 794, height: 1123, windowWidth: 794, windowHeight: 1123 });
    if(ifr) { ifr.remove(); ifr = null; }
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
    const pw = pdf.internal.pageSize.getWidth();
    const ph = pdf.internal.pageSize.getHeight();
    const data = canvas.toDataURL('image/jpeg', 0.95);
    // تەواوی وەصڵەکە لە یەک پەڕەی A4 دا
    pdf.addImage(data, 'JPEG', 0, 0, pw, ph);
    pdf.save('invoice-' + (inv.number || Date.now()) + '.pdf');
  } catch(e) {
    console.error(e);
    if(ifr) try { ifr.remove(); } catch(_){}
    toast('ناتوانرا PDF دروستبکرێت — پەنجەرەی چاپکردن دەکرێتەوە (لەوێ Save as PDF بکە)', 'error');
    invOpenPrintWindow(inv);
  } finally {
    if(btn) { btn.disabled = false; btn.innerHTML = orig; }
  }
}

// ══════════════════════════════════════════
//  ڕێکخستنی وەصڵ
// ══════════════════════════════════════════
function invOpenSettings() {
  if(!can('invoices','edit')) { toast('دەسەڵاتت نیە بۆ ئەم کردارە','error'); return; }
  const S = INV_SETTINGS;
  const set = (id, v) => { document.getElementById(id).value = v == null ? '' : v; };
  set('invSetLogoText', S.logoText || SETTINGS.store_name || '');
  set('invSetAccent', S.accent || '#E8891C');
  set('invSetBarTitle', S.barTitle);
  set('invSetSellerPhone', S.sellerPhone);
  set('invSetCurrency', S.currency || 'usd');
  set('invSetRate', S.rate || '');
  set('invSetTermsKu', S.termsKu);
  set('invSetTermsAr', S.termsAr);
  set('invSetTermsEn', S.termsEn);
  set('invSetExtraNote', S.extraNote);
  invSettingsLogoDraft = S.logoImage || '';
  invRenderLogoPreview();
  openModal('invSettingsModal');
}

function invRenderLogoPreview() {
  document.getElementById('invSetLogoPreview').innerHTML = invSettingsLogoDraft
    ? `<img src="${invSettingsLogoDraft}">`
    : '<i class="ti ti-photo" style="font-size:22px;color:#aaa"></i>';
}

function invLogoSelected(event) {
  const file = event.target.files[0];
  event.target.value = '';
  if(!file) return;
  if(!file.type.startsWith('image/')) { toast('تکایە وێنەیەک هەڵبژێرە','error'); return; }
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      const maxW = 700;
      let w = img.width, h = img.height;
      if(w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      invSettingsLogoDraft = c.toDataURL('image/png');
      invRenderLogoPreview();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function invRemoveLogo() {
  invSettingsLogoDraft = '';
  invRenderLogoPreview();
}

async function invSaveSettings() {
  const v = id => document.getElementById(id).value;
  INV_SETTINGS = {
    ...INV_SETTINGS,
    logoText: v('invSetLogoText').trim(),
    logoImage: invSettingsLogoDraft,
    accent: v('invSetAccent') || '#E8891C',
    barTitle: v('invSetBarTitle').trim() || 'پێداچوونەوەی پسووڵە',
    sellerPhone: v('invSetSellerPhone').trim(),
    currency: v('invSetCurrency'),
    rate: parseFloat(v('invSetRate')) || 0,
    termsKu: v('invSetTermsKu'),
    termsAr: v('invSetTermsAr'),
    termsEn: v('invSetTermsEn'),
    extraNote: v('invSetExtraNote')
  };
  const btn = document.getElementById('invSetSaveBtn');
  btn.disabled = true;
  try {
    const synced = await invPersistSettings();
    toast(synced ? 'ڕێکخستنی وەصڵ پاشەکەوتکرا' : 'ڕێکخستنی وەصڵ لەسەر ئەم ئامێرە پاشەکەوتکرا', 'success');
    closeModal('invSettingsModal');
  } finally { btn.disabled = false; }
}

// ── پاراستنی وەصڵی نیوەچڵ: کلیک لە دەرەوەی مۆداڵ دایناخات ──
(function(){
  const m = document.getElementById('invEditorModal');
  if(m) m.addEventListener('click', e => { if(e.target === m) e.stopImmediatePropagation(); }, true);
})();

// ══════════════════════════════════════════
//  وێنەی کاڵا لە وەصڵ — ئەپلۆد و گەلەری
// ══════════════════════════════════════════
let invGalleryItemIdx = null;
let invGalleryTiles = [];

function invOpenGallery(idx) {
  invGalleryItemIdx = idx;
  const it = invEditing?.items?.[idx];
  document.getElementById('invGallerySearch').value = '';
  document.getElementById('invGalleryItemName').textContent = it && it.name ? '«' + it.name + '»' : '';
  invRenderGallery();
  openModal('invGalleryModal');
}

function invRenderGallery() {
  const q = (document.getElementById('invGallerySearch').value || '').trim().toLowerCase();
  const match = n => !q || (n || '').toLowerCase().includes(q);
  const mine = (INV_SETTINGS.gallery || []).filter(g => match(g.name)).map(g => ({ ...g, kind: 'mine' }));
  const seen = new Set();
  const prods = (CACHE.products || []).filter(p => p.imageUrl && match(p.name + ' ' + (p.model || '')) && !seen.has(p.imageUrl) && seen.add(p.imageUrl))
    .slice(0, 60).map(p => ({ name: p.name + (p.model ? ' ' + p.model : ''), url: p.imageUrl, kind: 'product' }));
  invGalleryTiles = [...mine, ...prods];
  let i = 0;
  const tile = t => {
    const k = i++;
    return `<div class="inv-gal-tile" onclick="invGalleryPickIdx(${k})">
      <div class="inv-gal-img"><img src="${invEsc(t.url)}" loading="lazy"></div>
      <div class="inv-gal-name">${invEsc(t.name)}</div>
      ${t.kind === 'mine' ? `<button class="inv-gal-del" title="سڕینەوە لە گەلەری" onclick="event.stopPropagation();invGalleryDelete('${t.id}')"><i class="ti ti-x"></i></button>` : ''}
    </div>`;
  };
  const section = (title, icon, arr, empty) => `
    <div class="inv-gal-title"><i class="ti ${icon}"></i> ${title} <span class="td-muted">(${arr.length})</span></div>
    ${arr.length ? `<div class="inv-gal-grid">${arr.map(tile).join('')}</div>` : `<div class="inv-gal-empty">${empty}</div>`}`;
  document.getElementById('invGalleryBody').innerHTML =
    section('وێنەکانی من', 'ti-photo-heart', mine, q ? 'هیچ ئەنجامێک نییە' : 'هێشتا هیچ وێنەیەکت ئەپلۆد نەکردووە — هەر وێنەیەک ئەپلۆد بکەیت لێرە دەمێنێتەوە بۆ جارانی داهاتوو') +
    section('وێنەی کاڵاکانی کۆگا', 'ti-package', prods, 'هیچ کاڵایەکی وێنەدار نییە');
}

function invGalleryPickIdx(k) {
  const t = invGalleryTiles[k];
  if(t) invGalleryPick(t.url);
}

function invGalleryPick(url) {
  const it = invEditing?.items?.[invGalleryItemIdx];
  if(it) it.image = url || '';
  closeModal('invGalleryModal');
  invRenderItems();
}

async function invGalleryDelete(id) {
  if(!confirm('ئەم وێنەیە لە گەلەری بسڕدرێتەوە؟ (لەو وەصڵانەی پێشتر بەکارهاتووە نامێنێتەوە)')) return;
  INV_SETTINGS.gallery = (INV_SETTINGS.gallery || []).filter(g => g.id !== id);
  invRenderGallery();
  await invPersistSettings();
}

function invResizeImage(file, maxSize, quality) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = e => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        let w = img.width, h = img.height;
        const scale = Math.min(1, maxSize / Math.max(w, h));
        w = Math.round(w * scale); h = Math.round(h * scale);
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        c.toBlob(b => resolve({ blob: b, dataUrl: c.toDataURL('image/jpeg', quality) }), 'image/jpeg', quality);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

async function invGalleryUpload(event) {
  const file = event.target.files[0];
  event.target.value = '';
  if(!file) return;
  if(!file.type.startsWith('image/')) { toast('تکایە وێنەیەک هەڵبژێرە', 'error'); return; }
  const status = document.getElementById('invGalleryStatus');
  status.style.display = 'flex';
  try {
    let url = '';
    const big = await invResizeImage(file, 600, 0.82);
    if(navigator.onLine) {
      try {
        const fileName = `invoices/${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`;
        const { error } = await sb.storage.from('images').upload(fileName, big.blob, { contentType: 'image/jpeg', upsert: false });
        if(error) throw error;
        const { data } = sb.storage.from('images').getPublicUrl(fileName);
        url = data?.publicUrl || '';
      } catch(e) { console.warn('invoice image upload failed, keeping it locally', e); }
    }
    if(!url) url = (await invResizeImage(file, 320, 0.75)).dataUrl;

    const it = invEditing?.items?.[invGalleryItemIdx];
    const name = (it && it.name ? it.name : file.name.replace(/\.[^.]+$/, '')).slice(0, 80);
    INV_SETTINGS.gallery = [{ id: crypto.randomUUID(), name, url, createdAt: new Date().toISOString() }, ...(INV_SETTINGS.gallery || [])].slice(0, 120);
    invPersistSettings();
    toast('وێنەکە ئەپلۆد کرا و لە گەلەری پاشەکەوتکرا', 'success');
    invGalleryPick(url);
  } catch(err) {
    console.error(err);
    toast('کێشە لە ئەپلۆدکردنی وێنە: ' + (err.message || err), 'error');
  } finally {
    status.style.display = 'none';
  }
}

// ئەگەر ناوی کاڵا لەگەڵ وێنەیەکی گەلەری یان کۆگا یەکبگرێتەوە، خۆکارانە وێنەکەی دابنێ
function invAutoImage(idx) {
  const it = invEditing?.items?.[idx];
  if(!it || it.image) return;
  const name = (it.name || '').trim().toLowerCase();
  if(name.length < 3) return;
  const hit = (INV_SETTINGS.gallery || []).find(g => {
    const gn = (g.name || '').trim().toLowerCase();
    return gn.length >= 3 && (name.includes(gn) || gn.includes(name));
  }) || (CACHE.products || []).filter(p => p.imageUrl).map(p => ({ name: p.name, url: p.imageUrl })).find(p => {
    const pn = (p.name || '').trim().toLowerCase();
    return pn.length >= 3 && (name.includes(pn) || pn.includes(name));
  });
  if(hit) {
    it.image = hit.url;
    invRenderItems();
    toast('وێنەی گونجاو بە خۆکاری دانرا', 'info');
  }
}

// قوفڵکردنی پاشبنەما کاتێک مۆداڵی وەصڵ کراوەیە — پاتێرنی سادە و دڵنیا بۆ هەموو ئامێرەکان:
// مۆداڵەکە flex column ـە، هێدەر و فوتەر جێگیر دەمێننەوە، تەنها ناوەڕۆک سکرۆڵ دەبێت.
(function(){
  const ids = ['invEditorModal','invSettingsModal','invPreviewModal','invGalleryModal'];
  const html = document.documentElement;
  const sync = () => {
    const anyOpen = ids.some(id => document.getElementById(id)?.classList.contains('open'));
    html.classList.toggle('inv-modal-open', anyOpen);
  };
  ids.forEach(id => {
    const el = document.getElementById(id);
    if(el) new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ['class'] });
  });
})();

window.addEventListener('online', () => setTimeout(() => invRefresh(true), 1500));

invRefresh(true);
