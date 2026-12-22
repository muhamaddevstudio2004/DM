if('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
}

// ══════════════════════════════════════════════════════════════
//  INDEXEDDB — ئۆفلاین پاشەکەوتکردن
// ══════════════════════════════════════════════════════════════
const IDB_NAME = 'MobileStoreDB';
const IDB_VERSION = 2;
const IDB_STORES = [
  'products','sales','repairs','debts',
  'plans','expenses','settings','categories','sync_queue','users'
];



let idb = null;

function openIDB() {
  return new Promise((resolve, reject) => {
    if(idb) { resolve(idb); return; }
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      IDB_STORES.forEach(store => {
        if(!db.objectStoreNames.contains(store)) {
          db.createObjectStore(store, { keyPath: 'id', autoIncrement: false });
        }
      });
    };
    req.onsuccess = e => { idb = e.target.result; resolve(idb); };
    req.onerror = e => reject(e.target.error);
  });
}

async function idbGetAll(store) {
  const db = await openIDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = e => reject(e.target.error);
  });
}

async function idbPutAll(store, items) {
  if(!items || !items.length) return;
  const db = await openIDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    const os = tx.objectStore(store);
    items.forEach(item => os.put(item));
    tx.oncomplete = resolve;
    tx.onerror = e => reject(e.target.error);
  });
}

async function idbClear(store) {
  const db = await openIDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).clear();
    tx.oncomplete = resolve;
    tx.onerror = e => reject(e.target.error);
  });
}

async function idbPut(store, item) {
  const db = await openIDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).put(item);
    tx.oncomplete = resolve;
    tx.onerror = e => reject(e.target.error);
  });
}

async function idbDelete(store, id) {
  const db = await openIDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).delete(id);
    tx.oncomplete = resolve;
    tx.onerror = e => reject(e.target.error);
  });
}

// Sync Queue — کاتێک ئۆفلاینە، کردارەکان پاشەکەوت دەبن
async function addToSyncQueue(action) {
  const db = await openIDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('sync_queue', 'readwrite');
    tx.objectStore('sync_queue').put({
      id: Date.now() + Math.random(),
      ...action,
      createdAt: new Date().toISOString()
    });
    tx.oncomplete = resolve;
    tx.onerror = e => reject(e.target.error);
  });
}

async function getSyncQueue() {
  return await idbGetAll('sync_queue');
}

async function clearSyncQueue() {
  await idbClear('sync_queue');
}


// ══════════════════════════════════════════════════════════════
//  ONLINE / OFFLINE DETECTION
// ══════════════════════════════════════════════════════════════
let isOnline = navigator.onLine;

window.addEventListener('online', async () => {
  isOnline = true;
  setConnStatus('loading');
  toast('ئینتەرنێت گەڕایەوە — sync دەکرێت...', 'info');
  await loadAllData();
  invRefresh(true);
  renderPage(getCurrentPage());
  updateInfoConnStatus();
  subscribeRealtime();
});


window.addEventListener('offline', () => {
  isOnline = false;
  setConnStatus('offline');
  toast('ئینتەرنێت نییە — ئۆفلاین مۆد چالاکبوو', 'info');
});

window.addEventListener('offline', () => {
  document.getElementById('offlineBanner').classList.add('show');
  updateInfoConnStatus();

});
window.addEventListener('online', () => {
  document.getElementById('offlineBanner').classList.remove('show');
});

let realtimeSubscribed = false;
let realtimeDebounceTimer = null;

function scheduleRealtimeRefresh() {
  clearTimeout(realtimeDebounceTimer);
  realtimeDebounceTimer = setTimeout(async () => {
    if(!isOnline) return;
    await loadAllData();
    invRefresh(true);
    // فۆرمێکی کراوە یان نووسینێکی نیوەچڵ تێک مەدە
    if(!document.querySelector('.modal-overlay.open')) renderPage(getCurrentPage());
    buildNotifications();
  }, 400);
}

function subscribeRealtime() {
  if(realtimeSubscribed) return;
  realtimeSubscribed = true;
  setInterval(refreshIfVisible, 60000);
  document.addEventListener('visibilitychange', refreshIfVisible);
}

let serverRev = null;
async function refreshIfVisible() {
  if(document.hidden || !isOnline || !currentUser) return;
  const before = serverRev;
  if(await checkSession() && (serverRev !== before || (await getSyncQueue()).length)) scheduleRealtimeRefresh();
}

// false when the server no longer accepts this login (expired, PIN changed, account disabled)
async function checkSession() {
  const { data, error } = await sb.rpc('app_me');
  if(error) return true; // network problem: keep the screen as it is
  if(!data) { await logoutUser(); return false; }
  serverRev = data.rev;
  delete data.rev;
  const changed = data.role !== currentUser.role ||
                  JSON.stringify(data.permissions) !== JSON.stringify(currentUser.permissions);
  currentUser = safeRows(data);
  sessionStorage.setItem('ms_current_user', JSON.stringify(currentUser));
  applyRolePermissions();
  if(changed) toast('دەسەڵاتەکانت نوێکرانەوە', 'info');
  return true;
}


function getCurrentPage() {
  const activePage = document.querySelector('.page.active');
  if(activePage) return activePage.id.replace('page-','');
  const active = document.querySelector('.nav-item.active');
  return active ? active.dataset.page : 'dashboard';
}

// پرۆسەکردنی sync queue کاتێک ئۆنلاین دەبێتەوە
// هەڵەی پەیوەندی (نەک هەڵەیەک کە سێرڤەر گەڕاندبێتیەوە)
function isNetError(err) {
  return !navigator.onLine || (!err?.code && /fetch|load failed|network|offline/i.test(err?.message || ''));
}

let syncRunning = null;
function processSyncQueue() {
  syncRunning = syncRunning || runSyncQueue().finally(() => { syncRunning = null; });
  return syncRunning;
}

async function runSyncQueue() {
  const queue = await getSyncQueue();
  if(!queue.length) return;

  let done = 0, short = [];
  // فرۆشتنی ئۆفلاینی وەشانی پێشوو: ڕیزەکانی هەمان پسووڵە دەکرێنەوە بە یەک فرۆشتن
  const legacy = {};
  queue.filter(a => a.type === 'insert' && a.table === 'sales').forEach(a => {
    const g = a.data.sale_group_id || a.data.id;
    (legacy[g] = legacy[g] || { ids: [], rows: [] }).ids.push(a.id);
    legacy[g].rows.push(a.data);
  });
  const isLegacyStock = a => a.type === 'update' && a.table === 'products' && Object.keys(a.data).join() === 'qty';
  const jobs = queue.filter(a => !(a.type === 'insert' && a.table === 'sales')).map(a => ({ ...a, ids: [a.id] }));
  Object.entries(legacy).forEach(([g, l]) => jobs.push({ type: 'rpc', fn: 'app_sell', ids: l.ids, args: { p_force: true, p: {
    group_id: g, created_at: new Date(Math.floor(l.ids[0])).toISOString(), created_by: l.rows[0].created_by,
    items: l.rows.map(r => ({ id: r.id, product_id: r.product_id, name: r.product_name, qty: r.qty, unit_price: r.unit_price })) } } }));

  for(const job of jobs) {
    try {
      let res = {};
      if(isLegacyStock(job)) { /* کۆگا ئێستا لەگەڵ فرۆشتنەکە لە سێرڤەر کەم دەبێتەوە */ }
      else if(job.type === 'rpc') res = await sb.rpc(job.fn, job.args);
      else if(job.type === 'insert') res = await sb.from(job.table).insert(job.data);
      else if(job.type === 'update') res = await sb.from(job.table).update(job.data).eq('id', job.id);
      else if(job.type === 'delete') res = await sb.from(job.table).delete().eq('id', job.id);
      if(res.error && res.error.code !== '23505') throw res.error; // 23505: پێشتر گەیشتووە
      short = short.concat(res.data?.short || []);
      for(const id of job.ids) await idbDelete('sync_queue', id);
      if(!isLegacyStock(job)) done++;
    } catch(err) { console.error('Sync error:', err); }
  }

  if(done) toast(`${done} کرداری ئۆفلاین نێردرا`, 'success');
  if(short.length) toast('⚠ لەم کاڵایانە زیاتر لە بڕی کۆگا فرۆشراوە: ' + short.map(escText).join('، '), 'error');
  const left = (await getSyncQueue()).length;
  if(left && navigator.onLine) toast(`${left} کردار هێشتا نەنێردراوە`, 'error');
}
function escText(s) { return safeRows(String(s)); }

// ══════════════════════════════════════════════════════════════
//  SUPABASE CONNECTION
// ══════════════════════════════════════════════════════════════
const SUPABASE_URL = 'https://kusewzjkdbjpyyeloxlh.supabase.co';
const SUPABASE_KEY = 'sb_publishable_bRFZSyHoSewSuxqIKUGwWA_l18kjF36';
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
  global: {
    fetch: (url, options = {}) => {
      const headers = new Headers(options.headers);
      const token = sessionStorage.getItem('ms_token');
      if(token) headers.set('x-app-token', token);
      return fetch(url, { ...options, headers, cache: 'no-store' });
    }
  }
});


// In-memory cache of data (loaded from Supabase, kept in sync after every change)
let CACHE = { products: [], sales: [], repairs: [], debts: [] };
let SETTINGS = { store_name:'Mobile Store', store_phone:'', store_address:'', primary_color:'#6C63FF', theme_mode:'dark' };
const USER_COLS = 'id,name,role,active,permissions,created_at';
// Stored text goes into innerHTML, so swap the characters that could become markup.
const SAFE_CHARS = { '<':'‹', '>':'›', '"':'”', "'":'’', '`':'ˋ' };
function safeRows(v) {
  if(typeof v === 'string') return v.replace(/[<>"'`]/g, c => SAFE_CHARS[c]);
  if(Array.isArray(v)) return v.map(safeRows);
  if(v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k,x]) => [k, safeRows(x)]));
  return v;
}


function setConnStatus(state) {
  const dot = document.getElementById('fabConnDot');
  if(dot) {
    dot.style.background = state === 'online' ? 'var(--success)'
      : state === 'offline' ? 'var(--danger)' : 'var(--warning)';
  }
  updateInfoConnStatus();
}

// Map DB row (snake_case) <-> App object (camelCase)
function productFromDb(r) { return { id: r.id, name: r.name, brand: r.brand || '', model: r.model, category: r.category, buyPrice: Number(r.buy_price), sellPrice: Number(r.sell_price), qty: r.qty, notes: r.notes, barcode: r.barcode || null, imageUrl: r.image_url || null, createdAt: r.created_at }; }
function saleFromDb(r) { return { id: r.id, saleGroupId: r.sale_group_id || null, productId: r.product_id, productName: r.product_name, productModel: r.product_model || '', invoiceId: r.invoice_id || null, unitPrice: Number(r.unit_price), buyPrice: Number(r.buy_price||0), qty: r.qty, total: Number(r.total), profit: Number(r.profit), returned: r.returned||false, returnedAt: r.returned_at, customerName: r.customer_name||'', customerPhone: r.customer_phone||'', warranty: r.warranty||'', invoiceNotes: r.invoice_notes||'', createdAt: r.created_at, createdBy: r.created_by }; }
function debtFromDb(r) { return { id: r.id, customerName: r.customer_name, phone: r.phone, amount: Number(r.amount), paidAmount: Number(r.paid_amount), source: r.source, notes: r.notes, dueDate: r.due_date, status: r.status, createdAt: r.created_at, createdBy: r.created_by }; }
function repairFromDb(r) { return { id: r.id, customerName: r.customer_name, phone: r.phone, device: r.device, deviceType: r.device_type, problem: r.problem, cost: Number(r.cost), status: r.status, notes: r.notes, imageUrl: r.image_url || null, completedAt: r.completed_at || null, createdAt: r.created_at, createdBy: r.created_by }; }

const PAGE_ROWS = 1000;
async function fetchAll(build) {
  const rows = [];
  for(;;) {
    const { data, error } = await build().range(rows.length, rows.length + PAGE_ROWS - 1);
    if(error) return { data: null, error };
    rows.push(...data);
    if(data.length < PAGE_ROWS) return { data: rows, error: null };
  }
}
const newest = q => q.order('created_at', { ascending: false }).order('id');
const LOADERS = {
  products: () => fetchAll(() => newest(sb.rpc('app_products'))),
  sales: () => fetchAll(() => newest(sb.rpc('app_sales'))),
  repairs: () => fetchAll(() => newest(sb.from('repairs').select('*'))),
  debts: () => fetchAll(() => newest(sb.from('debts').select('*'))),
  plans: () => fetchAll(() => newest(sb.from('plans').select('*'))),
  expenses: () => fetchAll(() => newest(sb.from('expenses').select('*')))
};

async function reloadTable(table) {
  try {
    let query;
    switch(table) {
      case 'products': query = LOADERS.products(); break;
      case 'repairs': query = LOADERS.repairs(); break;
      case 'debts': query = LOADERS.debts(); break;
      case 'plans': query = LOADERS.plans(); break;
      case 'expenses': query = LOADERS.expenses(); break;
      case 'categories': query = sb.from('categories').select('*').order('name',{ascending:true}); break;
      case 'users': query = sb.from('users').select(USER_COLS).order('created_at',{ascending:false}); break;
      case 'settings': query = sb.from('settings').select('*').eq('id',1).single(); break;
      default: return false;
    }
    const res = await query;
    if(res.error) throw res.error;
    const data = safeRows(res.data);

    if(table==='products') CACHE.products = (data||[]).map(productFromDb);
    else if(table==='repairs') CACHE.repairs = (data||[]).map(repairFromDb);
    else if(table==='debts') CACHE.debts = (data||[]).map(debtFromDb);
    else if(table==='plans') CACHE.plans = (data||[]).map(r=>({id:r.id,title:r.title,content:r.content,status:r.status,createdAt:r.created_at,createdBy:r.created_by}));
    else if(table==='expenses') CACHE.expenses = (data||[]).map(r=>({id:r.id,title:r.title,amount:Number(r.amount),category:r.category,note:r.note,createdAt:r.created_at,createdBy:r.created_by}));
    else if(table==='categories') CACHE.categories = data||[];
    else if(table==='users') { CACHE.users = data||[]; USERS = CACHE.users; }
    else if(table==='settings') { CACHE.settings = data || SETTINGS; SETTINGS = CACHE.settings; }

    // sync لە IDB بکە لە پشتەوە بەبێ چاوەڕوانی (خێراترە)
    if(table==='settings') {
      idbClear('settings').then(()=>idbPut('settings', SETTINGS));
    } else {
      idbClear(table).then(()=>idbPutAll(table, CACHE[table]));
    }
    return true;
  } catch(err) {
    console.error(`reloadTable(${table}) error:`, err);
    return false;
  }
}


async function loadAllData() {
  setConnStatus('loading');

  // ئەگەر ئۆفلاینە، لە IDB بخوێنەرەوە
  if(!isOnline) {
    try {
      CACHE.products = await idbGetAll('products');
      CACHE.sales = await idbGetAll('sales');
      CACHE.expenses = await idbGetAll('expenses');
      CACHE.repairs = await idbGetAll('repairs');
      CACHE.debts = await idbGetAll('debts');
      CACHE.plans = await idbGetAll('plans');
      CACHE.categories = await idbGetAll('categories');
      CACHE.users = await idbGetAll('users');
      const settingsArr = await idbGetAll('settings');
      if(settingsArr.length) { SETTINGS = settingsArr[0]; }
      setConnStatus('offline');
      return true;
    } catch(err) {
      console.error('IDB load error:', err);
      setConnStatus('offline');
      return false;
    }
  }

  if(!currentUser) { setConnStatus('online'); return true; } // پێش چوونەژوورەوە هیچ داتایەک نییە

  // کرداری ئۆفلاین یەکەم جار دەنێردرێت، پاشان داتای نوێ دەخوێنرێتەوە
  await processSyncQueue();

  // ئۆنلاینە — لە Supabase بخوێنەرەوە
  try {
const [pRes, sRes, rRes, dRes, plRes, stRes, exRes, catRes, usrRes] = await Promise.all([
  LOADERS.products(), LOADERS.sales(), LOADERS.repairs(), LOADERS.debts(), LOADERS.plans(),
  sb.from('settings').select('*').eq('id',1).single(),
  LOADERS.expenses(),
    sb.from('categories').select('*').order('name', { ascending: true }),
  sb.from('users').select(USER_COLS).order('created_at', { ascending: false })
]);




    if(pRes.error) throw pRes.error;
    if(sRes.error) throw sRes.error;
    if(rRes.error) throw rRes.error;
    if(plRes.error) throw plRes.error;
    if(usrRes.error) throw usrRes.error;

    [pRes, sRes, rRes, dRes, plRes, stRes, exRes, catRes, usrRes].forEach(r => { r.data = safeRows(r.data); });

    CACHE.products = (pRes.data || []).map(productFromDb);
    CACHE.sales = (sRes.data || []).map(saleFromDb);
    CACHE.repairs = (rRes.data || []).map(repairFromDb);
    CACHE.debts = (dRes.data || []).map(debtFromDb);
    CACHE.plans = (plRes.data || []).map(r => ({
      id: r.id, title: r.title, content: r.content,
      status: r.status, createdAt: r.created_at, createdBy: r.created_by
    }));

CACHE.expenses = (exRes.data || []).map(r => ({
  id: r.id, title: r.title, amount: Number(r.amount),
  category: r.category, note: r.note, createdAt: r.created_at, createdBy: r.created_by
}));


    CACHE.settings = stRes.data || SETTINGS;
    SETTINGS = CACHE.settings;
    if(catRes.error) throw catRes.error;
        CACHE.users = usrRes.data || [];
    USERS = CACHE.users;
    CACHE.categories = catRes.data || [];

    // پاشەکەوتکردن لە IDB بۆ ئۆفلاین
    await idbClear('products'); await idbPutAll('products', CACHE.products);
    await idbClear('sales'); await idbPutAll('sales', CACHE.sales);
    await idbClear('repairs'); await idbPutAll('repairs', CACHE.repairs);
    await idbClear('debts'); await idbPutAll('debts', CACHE.debts);
    await idbClear('plans'); await idbPutAll('plans', CACHE.plans);
    await idbClear('categories'); await idbPutAll('categories', CACHE.categories);
        await idbClear('users'); await idbPutAll('users', CACHE.users);
    await idbClear('settings'); await idbPut('settings', SETTINGS);
    await idbClear('expenses'); 
await idbPutAll('expenses', CACHE.expenses);


    setConnStatus('online');
    return true;
  } catch(err) {
    console.error('Supabase load error:', err);

    // ئەگەر Supabase کار نەکرد، لە IDB بخوێنەرەوە
    try {
      CACHE.products = await idbGetAll('products');
      CACHE.sales = await idbGetAll('sales');
      CACHE.expenses = await idbGetAll('expenses');
      CACHE.repairs = await idbGetAll('repairs');
      CACHE.debts = await idbGetAll('debts');
      CACHE.plans = await idbGetAll('plans');
      CACHE.categories = await idbGetAll('categories');
      CACHE.users = await idbGetAll('users');
      const settingsArr = await idbGetAll('settings');
      if(settingsArr.length) { SETTINGS = settingsArr[0]; }
      setConnStatus('offline');
      toast('داتای کاش بەکارهێنراوە', 'info');
      return true;
    } catch(idbErr) {
      setConnStatus('offline');
      toast('کێشە لە پەیوەندیکردن', 'error');
      return false;
    }
  }
}




// DB accessor that mimics the old localStorage-based DB object, but reads from CACHE
const DB = {
  get(key) { return CACHE[key] || []; },
};

// ══════════════════════════════════════════
//  NAVIGATION
// ══════════════════════════════════════════

const pageNames = { 
  apps:'سەرەکی', dashboard:'داشبۆرد', inventory:'کاڵا', sales:'فرۆشتن', 
  repairs:'چاکسازی', debts:'قەرزەکان', reports:'ڕاپۆرتەکان', 
  plans:'پلانەکان', expenses:'خەرجییەکان', barcode:'بارکۆد', invoices:'دروستکردنی وەصڵ', settings:'ڕێکخستن'
};
function navigate(el, page) {
  page = page || el.dataset.page;
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  const ni = document.querySelector(`.nav-item[data-page="${page}"]`);
  if(ni) ni.classList.add('active');
  document.getElementById('page-'+page)?.classList.add('active');
  document.getElementById('headerPageTitle').textContent = pageNames[page]||'';
  document.getElementById('homeBtn').classList.toggle('show', page !== 'apps');
  closeSidebar();
 if(page === 'sales') {
    saleCatFilter = '';
    const searchBox = document.getElementById('quickSaleSearch');
    if(searchBox) searchBox.value = '';
    setSaleTab('sell');
  } else if(scanModeOn) {
    toggleScanMode();
  }

  Object.values(LISTS).forEach(L => { L.n = 0; });
  renderPage(page);
  scroller.scrollTop = 0;
}
function renderPage(p) {
  if(p==='apps') renderAppsHome();
  else if(p==='dashboard') renderDashboard();
  else if(p==='inventory') renderInventory();
  else if(p==='sales') renderSales();
  else if(p==='repairs') renderRepairs();
  else if(p==='debts') renderDebts();
  else if(p==='reports') renderReports();
  else if(p==='plans') renderPlans();
  else if(p==='settings') renderSettings();
  else if(p==='expenses') renderExpenses();
  else if(p==='barcode') renderBarcodePage();
  else if(p==='invoices') renderInvoicesPage();

}
// ══════════════════════════════════════════
//  SIDEBAR / THEME
// ══════════════════════════════════════════
function closeSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebarOverlay')?.classList.remove('open');
}
let isDark = true;
async function toggleTheme() {
  isDark = !isDark;
  document.body.classList.toggle('light', !isDark);
  const ico = isDark ? 'ti-sun' : 'ti-moon';
  const lbl = isDark ? 'ڕووناک' : 'تاریک';
  renderDashboard();
  try { await sb.from('settings').update({ theme_mode: isDark?'dark':'light' }).eq('id',1); } catch(e){}
}


// ══════════════════════════════════════════
//  TOAST
// ══════════════════════════════════════════
function toast(msg, type='info') {
  const icons = { success:'ti-circle-check', error:'ti-circle-x', info:'ti-info-circle' };
  const c = document.createElement('div');
  c.className = `toast ${type}`;
  c.innerHTML = `<i class="ti ${icons[type]||icons.info}"></i> ${msg}`;
  document.getElementById('toastContainer').appendChild(c);
  setTimeout(()=>c.remove(), 3200);
}

// ══════════════════════════════════════════
//  MODALS
// ══════════════════════════════════════════
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
document.querySelectorAll('.modal-overlay').forEach(m=>m.addEventListener('click',e=>{ if(e.target===m) m.classList.remove('open'); }));

// ══════════════════════════════════════════
//  NOTIFICATIONS
// ══════════════════════════════════════════
function buildNotifications() {
  const products = DB.get('products');
  const repairs = DB.get('repairs');
  const debts = DB.get('debts');
  const notifs = [];
  const hadNotifs = document.getElementById('notifDot').style.display === 'block';
  products.filter(p=>p.qty<=5).forEach(p=>notifs.push({
	icon:'ti-alert-triangle', bg:'var(--warning-light)', color:'var(--warning)',
	text:`<b>${p.name}</b> — کاڵای کەمماو (${p.qty} دانە بەردەستە)`, time:'ئێستا'
  }));
  repairs.filter(r=>r.status==='waiting_parts'||r.status==='under_repair').forEach(r=>notifs.push({
	icon:'ti-tool', bg:'var(--info-light)', color:'var(--info)',
	text:`<b>${r.customerName}</b> — ${r.device} — ${repairStatusLabel(r.status)}`, time:'چاکسازی'
  }));
  debts.filter(isOverdue).forEach(d=>notifs.push({
	icon:'ti-credit-card', bg:'var(--danger-light)', color:'var(--danger)',
	text:`<b>${d.customerName}</b> — قەرزی تێپەڕیوو (${fmt(debtRemaining(d))})`, time:'قەرز'
  }));
  const list = document.getElementById('notifList');
  list.innerHTML = notifs.length ? notifs.map(n=>`
	<div class="notif-item">
	  <div class="notif-icon" style="background:${n.bg};color:${n.color}"><i class="ti ${n.icon}"></i></div>
	  <div class="notif-text"><p>${n.text}</p><span>${n.time}</span></div>
	</div>`).join('') : '<div style="padding:20px;text-align:center;color:var(--text3);font-size:13px">هیچ ئاگادارکردنەوەیەک نیە</div>';
  document.getElementById('notifDot').style.display = notifs.length ? 'block' : 'none';
  // badges
  const pendingRepairs = repairs.filter(r=>!['completed','delivered'].includes(r.status)).length;
  const repairBadgeEl = document.getElementById('repairBadge');
  if(repairBadgeEl) {
    repairBadgeEl.textContent = pendingRepairs;
    repairBadgeEl.style.display = pendingRepairs ? 'inline-flex' : 'none';
  }
  const pendingDebts = debts.filter(d=>d.status==='pending').length;
  const debtBadgeEl = document.getElementById('debtBadge');
  if(debtBadgeEl) {
    debtBadgeEl.textContent = pendingDebts;
    debtBadgeEl.style.display = pendingDebts ? 'inline-flex' : 'none';
  }
  const hasNotifs = notifs.length > 0;
  if(hasNotifs && !hadNotifs) playAlert();

}

function toggleNotif() {
  buildNotifications();
  playAlert();
  document.getElementById('notifPanel').classList.toggle('open');
}
document.addEventListener('click',e=>{
  if(!e.target.closest('[onclick="toggleNotif()"]')&&!e.target.closest('#notifPanel'))
	document.getElementById('notifPanel').classList.remove('open');
});

// ══════════════════════════════════════════
//  SEARCH
// ══════════════════════════════════════════
function globalSearchFn(q) {
  const box = document.getElementById('searchResults');
if(!q.trim()) {
  const products = DB.get('products').slice(0,3);
  const repairs = DB.get('repairs').filter(r=>can('repairs','view') && !['completed','delivered'].includes(r.status)).slice(0,2);
  const debts = DB.get('debts').filter(d=>can('debts','view') && d.status==='pending').slice(0,2);
  let html = '';
products.forEach(p=>html+=`<div class="search-result-item" onclick="navigate(null,'inventory')"><span class="search-result-tag tag-product">کاڵا</span>${p.name} — ${p.brand}${p.model?' ('+p.model+')':''} <span class="td-muted" style="margin-right:auto">${fmt(p.sellPrice)}</span></div>`);
  repairs.forEach(r=>html+=`<div class="search-result-item" onclick="navigate(null,'repairs')"><span class="search-result-tag tag-repair">چاکسازی</span>${r.customerName} — ${r.device} <span class="td-muted" style="margin-right:auto">${repairStatusLabel(r.status)}</span></div>`);
  debts.forEach(d=>html+=`<div class="search-result-item" onclick="navigate(null,'debts')"><span class="search-result-tag" style="background:var(--danger-light);color:var(--danger)">قەرز</span>${d.customerName} <span class="td-muted" style="margin-right:auto">${fmt(debtRemaining(d))}</span></div>`);
  box.innerHTML = html || '<div style="padding:14px;text-align:center;font-size:13px;color:var(--text3)">هیچ داتایەک نیە</div>';
  box.classList.add('open');
  return;
}

q = q.trim().toLowerCase();
const has = (...v) => v.some(x => String(x||'').toLowerCase().includes(q));
const products = DB.get('products').filter(p=>has(p.name,p.brand,p.model,p.barcode));

  const repairs = DB.get('repairs').filter(r=>can('repairs','view') && has(r.customerName,r.device,r.phone));
  const sales = DB.get('sales').filter(s=>can('sales','view') && has(s.productName,s.customerName,s.customerPhone));
  const debts = DB.get('debts').filter(d=>can('debts','view') && has(d.customerName,d.phone));
  let html = '';
products.slice(0,4).forEach(p=>html+=`<div class="search-result-item" onclick="navigate(null,'inventory')"><span class="search-result-tag tag-product">کاڵا</span>${p.name} — ${p.brand}${p.model?' ('+p.model+')':''}</div>`);
  repairs.slice(0,3).forEach(r=>html+=`<div class="search-result-item" onclick="navigate(null,'repairs')"><span class="search-result-tag tag-repair">چاکسازی</span>${r.customerName} — ${r.device}</div>`);
  sales.slice(0,3).forEach(s=>html+=`<div class="search-result-item" onclick="navigate(null,'sales')"><span class="search-result-tag tag-sale">فرۆشتن</span>${s.productName}</div>`);
  debts.slice(0,3).forEach(d=>html+=`<div class="search-result-item" onclick="navigate(null,'debts')"><span class="search-result-tag" style="background:var(--danger-light);color:var(--danger)">قەرز</span>${d.customerName} — ${fmt(debtRemaining(d))}</div>`);
  box.innerHTML = html || '<div style="padding:14px;text-align:center;font-size:13px;color:var(--text3)">هیچ ئەنجامێک نەدۆزرایەوە</div>';
  box.classList.add('open');
}

// ══════════════════════════════════════════
//  لیستە درێژەکان — بەش بەش دروست دەکرێن
//  سەرەتا چەند ڕیزێک، و کاتێک نزیک دەبیتەوە لە کۆتایی ئەوانی تر زیاد دەبن
// ══════════════════════════════════════════
const LISTS = {};
const scroller = document.querySelector('.main');
const listWatch = new IntersectionObserver(es => es.forEach(e => {
  if(e.isIntersecting) moreRows(e.target.dataset.list);
}), { root: scroller, rootMargin: '1200px 0px' });

// opts: step = چەند ڕیز لە هەر جارێک، manual = تەنها بە دوگمە، empty = دەقی لیستی بەتاڵ
function paintList(el, items, row, opts = {}) {
  const key = el.id, step = opts.step || 30;
  const n = Math.min(items.length, Math.max(step, LISTS[key]?.n || 0));
  LISTS[key] = { el, items, row, step, n, manual: !!opts.manual };
  el.innerHTML = items.length ? items.slice(0, n).map((x, i) => row(x, i)).join('') : (opts.empty || '');
  labelCells(el);
  paintMore(key);
}

function moreRows(key) {
  const L = LISTS[key];
  if(!L || L.n >= L.items.length) return;
  const from = L.n;
  L.n = Math.min(L.items.length, from + L.step);
  if(L.grow) L.grow();
  else {
    L.el.insertAdjacentHTML('beforeend', L.items.slice(from, L.n).map((x, i) => L.row(x, from + i)).join(''));
    labelCells(L.el);
  }
  paintMore(key);
}

function paintMore(key) {
  const L = LISTS[key];
  let btn = document.querySelector(`.list-more[data-list="${key}"]`);
  if(!btn) {
    btn = document.createElement('button');
    btn.className = 'btn btn-ghost list-more';
    btn.dataset.list = key;
    btn.onclick = () => moreRows(key);
    (L.el.closest('.table-wrap') || L.el).after(btn);
  }
  listWatch.unobserve(btn);
  const left = L.items.length - L.n;
  btn.style.display = left > 0 ? '' : 'none';
  btn.textContent = `زیاتر نیشان بدە (${fmtN(left)} ماوە)`;
  if(left > 0 && !L.manual) listWatch.observe(btn); // دووبارە observe: ئەگەر هێشتا نزیک بێت، بەشی داهاتووش دێت
}

// لە مۆبایل هەر خانەیەک ناونیشانی ستوونەکەی لەگەڵدایە
function labelCells(el) {
  const heads = el.closest('table')?.tHead?.rows[0]?.cells;
  if(!heads) return;
  el.querySelectorAll('tr:not([data-l])').forEach(tr => {
    tr.dataset.l = 1;
    [...tr.cells].forEach((td, i) => { if(!td.dataset.label && td.colSpan === 1 && heads[i]) td.dataset.label = heads[i].textContent; });
  });
}

function closeSearch() { document.getElementById('searchResults').classList.remove('open'); }

// ══════════════════════════════════════════
//  HELPERS
// ══════════════════════════════════════════
const fmt = n => {
  const num = Number(n||0).toLocaleString('en');
  return SETTINGS.currency === 'usd' 
    ? '$' + num 
    : num + ' د.ع';
}

const fmtN = n => Number(n||0).toLocaleString('en');
function repairStatusLabel(s) {
  return {received:'وەرگیراو',under_repair:'لەژێر چاکسازی',waiting_parts:'چاوەڕوانی پارچە',completed:'تەواوبوو',delivered:'دراوەتەوە'}[s]||s;
}
function repairStatusBadge(s) {
  const map = { received:'badge-blue', under_repair:'badge-yellow', waiting_parts:'badge-red', completed:'badge-green', delivered:'badge-gray' };
  return `<span class="badge ${map[s]||'badge-gray'}">${repairStatusLabel(s)}</span>`;
}
const KU_DAYS = ['یەکشەممە','دووشەممە','سێشەممە','چوارشەممە','پێنجشەممە','هەینی','شەممە'];
const KU_MONTHS = ['کانوونی دووەم','شوبات','ئازار','نیسان','ئایار','حوزەیران','تەممووز','ئاب','ئەیلوول','تشرینی یەکەم','تشرینی دووەم','کانوونی یەکەم'];
function kuDate(v, style) {
  const d = new Date(v);
  if(isNaN(d)) return '';
  if(style === 'weekday') return KU_DAYS[d.getDay()];
  if(style === 'numeric') return `${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()}`;
  const day = `${d.getDate()}ی ${KU_MONTHS[d.getMonth()]}`;
  return style === 'day' ? day : style === 'long' ? `${KU_DAYS[d.getDay()]}، ${day}ی ${d.getFullYear()}` : `${day} ${d.getFullYear()}`;
}
function dateStr(iso) { return kuDate(iso); }

// قەرز تەنها دوای تەواوبوونی ڕۆژی مۆڵەتەکە بە تێپەڕیوو دادەنرێت
function isOverdue(d) {
  if(d.status !== 'pending' || !d.dueDate) return false;
  const n = new Date(), p = x => String(x).padStart(2,'0');
  return d.dueDate.slice(0,10) < `${n.getFullYear()}-${p(n.getMonth()+1)}-${p(n.getDate())}`;
}

// تەنها کەسێک کە ڕاپۆرت یان داشبۆرد دەبینێت، نرخی کڕین و قازانج دەبینێت
function canCost() { return can('reports','view') || can('dashboard','view'); }

const isRepairDone = r => r.status === 'completed' || r.status === 'delivered';

// یەک یاسای حیساب بۆ هەموو پەڕەکان: چاکسازی تەنها کاتێک تەواو دەبێت دەبێتە داهات
function calcFinance(period) {
  const sum = (a, f) => a.reduce((t, x) => t + (Number(f(x)) || 0), 0);
  const sales = (CACHE.sales||[]).filter(s => !s.returned && isInPeriod(s.createdAt, period));
  const repairs = (CACHE.repairs||[]).filter(r => isRepairDone(r) && isInPeriod(r.completedAt || r.createdAt, period));
  const expenses = (CACHE.expenses||[]).filter(e => isInPeriod(e.createdAt, period));
  const saleTotal = sum(sales, s => s.total), saleProfit = sum(sales, s => s.profit);
  const repairTotal = sum(repairs, r => r.cost), expenseTotal = sum(expenses, e => e.amount);
  return { sales, repairs, expenses, saleTotal, saleProfit, repairTotal, expenseTotal,
           revenue: saleTotal + repairTotal, net: saleProfit + repairTotal - expenseTotal };
}
function isInPeriod(iso, period) {
  const d = new Date(iso), now = new Date();
  if(period==='today') { return d.toDateString()===now.toDateString(); }
  if(period==='week') { const w=new Date(now); w.setDate(now.getDate()-7); return d>=w; }
  if(period==='month') { return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear(); }
  if(period==='year') { return d.getFullYear()===now.getFullYear(); }
  return true;
}



let editPlanId = null;

function openPlanModal(id) {
  editPlanId = id || null;
  document.getElementById('planModalTitle').textContent = id ? 'دەستکاریکردنی پلان' : 'پلانی نوێ';
  if(id) {
    const p = CACHE.plans.find(x=>x.id===id);
    if(p) { document.getElementById('planTitle').value=p.title; document.getElementById('planContent').value=p.content; }
  } else {
    document.getElementById('planTitle').value='';
    document.getElementById('planContent').value='';
  }
  openModal('planModal');
}

async function savePlan() {
  if(!can('plans', editPlanId ? 'edit' : 'add')) { toast('دەسەڵاتت نیە بۆ ئەم کردارە','error'); return; }
  const title = document.getElementById('planTitle').value.trim();
  const content = document.getElementById('planContent').value.trim();
  if(!title||!content) { toast('تکایە خانەی پێویستەکان پڕبکەرەوە','error'); return; }
  const btn = document.getElementById('planSaveBtn');
  btn.disabled = true;
  try {
    if(editPlanId) {
      const { error } = await sb.from('plans').update({ title, content }).eq('id', editPlanId);
      if(error) throw error;
      toast('پلانەکە نوێ کرایەوە','success');
   } else {
      const { error } = await sb.from('plans').insert({ title, content, status:'active', created_by: currentUser?.name || null });
      if(error) throw error;
      toast('پلانی نوێ زیادکرا','success');
    }

    await loadAllData();
    closeModal('planModal'); renderPlans();
  } catch(err) {
    toast('کێشە ڕوویدا: '+(err.message||err),'error');
  } finally { btn.disabled=false; }
}

async function deletePlan(id) {
  if(!can('plans','delete')) { toast('دەسەڵاتت نیە بۆ سڕینەوە','error'); return; }
  if(!confirm('دڵنیایت لە سڕینەوەی ئەم پلانە؟')) return;
  try {
    const { error } = await sb.from('plans').delete().eq('id', id);
    if(error) throw error;
    await loadAllData(); toast('پلانەکە سڕایەوە','info'); renderPlans();
  } catch(err) { toast('کێشە: '+(err.message||err),'error'); }
}

async function togglePlanStatus(id) {
  const p = CACHE.plans.find(x=>x.id===id);
  if(!p) return;
  const newStatus = p.status==='active' ? 'done' : 'active';
  try {
    const { error } = await sb.from('plans').update({ status: newStatus }).eq('id', id);
    if(error) throw error;
    await loadAllData(); renderPlans();
    toast(newStatus==='done' ? 'پلانەکە تەواوبوو ✓' : 'پلانەکە دووبارە چالاکبوو','success');
  } catch(err) { toast('کێشە: '+(err.message||err),'error'); }
}

function renderPlans() {
  const plans = CACHE.plans || [];
  const el = document.getElementById('plansList');
  if(!plans.length) {
    el.innerHTML = '<div class="empty-state"><i class="ti ti-notebook"></i><p>هیچ پلانێک نیە</p></div>';
    return;
  }
  el.innerHTML = plans.map(p=>`
    <div class="card mb-16" style="${p.status==='done'?'opacity:0.6':''}">
      <div class="card-body">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:15px;font-weight:700;${p.status==='done'?'text-decoration:line-through;color:var(--text2)':''}">${p.title}</span>
            ${p.status==='done' ? '<span class="badge badge-green">تەواوبوو</span>' : '<span class="badge badge-blue">چالاک</span>'}
          </div>
          <div style="display:flex;gap:6px">
            <button class="btn btn-ghost btn-sm" onclick="togglePlanStatus('${p.id}')">
              <i class="ti ${p.status==='done'?'ti-refresh':'ti-circle-check'}"></i>
              ${p.status==='done'?'دووبارە چالاک بکە':'تەواوکرا'}
            </button>
            <button class="btn btn-ghost btn-sm btn-icon" onclick="openPlanModal('${p.id}')"><i class="ti ti-edit"></i></button>
            <button class="btn btn-danger btn-sm btn-icon" onclick="deletePlan('${p.id}')"><i class="ti ti-trash"></i></button>
          </div>
        </div>
        <div style="font-size:13.5px;line-height:1.9;color:var(--text2);white-space:pre-wrap;background:var(--bg);border-radius:10px;padding:14px">${p.content}</div>
        <div style="font-size:11px;color:var(--text3);margin-top:10px">${dateStr(p.createdAt)}</div>
      </div>
    </div>`).join('');
}

// ══════════════════════════════════════════
//  SETTINGS
// ══════════════════════════════════════════
function openSettingsSection(el) {
  const tab = el.dataset.s;
  document.getElementById('settingsMenu').style.display = 'none';
  document.getElementById('settingsBackBtn').style.display = 'block';
  document.querySelectorAll('.settings-section').forEach(s=>{
    s.style.display = s.dataset.section===tab ? 'block' : 'none';
  });
  if(tab === 'info') setTimeout(() => updateInfoConnStatus(), 80);
  if(tab === 'backup') setTimeout(() => renderDataUsage(), 80);
  if(tab === 'employees') setTimeout(() => renderEmployees(), 80);
}



function closeSettingsSection() {
  document.getElementById('settingsMenu').style.display = 'block';
  document.getElementById('settingsBackBtn').style.display = 'none';
  document.querySelectorAll('.settings-section').forEach(s=> s.style.display='none');
}


function renderSettings() {
  document.getElementById('setStoreName').value = SETTINGS.store_name || '';
  document.getElementById('setStorePhone').value = SETTINGS.store_phone || '';
  document.getElementById('setStoreAddress').value = SETTINGS.store_address || '';
  document.getElementById('setImageSize').value = SETTINGS.image_size || 40;
  document.getElementById('setPrimaryColor').value = SETTINGS.primary_color || '#6C63FF';
  document.getElementById('setThemeMode').value = SETTINGS.theme_mode || 'dark';
  document.getElementById('oldAppPin').value = '';
  document.getElementById('newAppPin').value = '';
  document.getElementById('oldResetPin').value = '';
  document.getElementById('newResetPin').value = '';
  document.getElementById('setSecondaryColor').value = SETTINGS.secondary_color || '#00D9A6';
document.getElementById('setFontSize').value = SETTINGS.font_size || 'medium';
document.getElementById('setDensity').value = SETTINGS.density || 'normal';
document.getElementById('setBgPattern').value = SETTINGS.bg_pattern || 'default';
document.getElementById('setBgColor').value = SETTINGS.bg_color || '#080d1a';
document.getElementById('setCurrency').value = SETTINGS.currency || 'iqd';

const currLabel = SETTINGS.currency === 'usd' ? '($)' : '(د.ع)';
document.querySelectorAll('.currency-label')
  .forEach(el => el.textContent = currLabel);

  renderCategoryList();  
  updateAutoPrintUI();
  updateInfoConnStatus();

  // ڕێکخستنی وەصڵە
  // ڕێکخستنی وەصڵە
  document.getElementById('rcHeaderText').value = SETTINGS.receipt_header_text || '';
  document.getElementById('rcPhoneText').value = SETTINGS.receipt_phone_text || '';
  document.getElementById('rcAddressText').value = SETTINGS.receipt_address_text || '';
  document.getElementById('rcDatePosition').value = SETTINGS.receipt_date_position || 'top';
  document.getElementById('rcShowNumber').checked = SETTINGS.receipt_show_number !== false;
  document.getElementById('rcFooterText').value = SETTINGS.receipt_footer_text || 'سوپاس بۆ کڕینت 🙏';
  document.getElementById('rcQrData').value = SETTINGS.receipt_qr_data || '';
  document.getElementById('rcPaperWidth').value = SETTINGS.receipt_paper_width || '80';
  document.getElementById('rcShowQrToggle').classList.toggle('on', !!SETTINGS.receipt_show_qr);
}

function toggleRcQr() {
  document.getElementById('rcShowQrToggle').classList.toggle('on');
}

async function saveStoreInfo() {
  const store_name = document.getElementById('setStoreName').value.trim();
  const store_phone = document.getElementById('setStorePhone').value.trim();
  const store_address = document.getElementById('setStoreAddress').value.trim();
  if(!store_name) { toast('ناوی دوکان پێویستە','error'); return; }
  const btn = document.getElementById('saveStoreBtn');
  btn.disabled = true;
  try {
    const { error } = await sb.from('settings').update({ store_name, store_phone, store_address }).eq('id',1);
    if(error) throw error;
    await loadAllData();
    updateStoreName();
    toast('زانیاری دوکان پاشەکەوتکرا','success');
  } catch(err) {
    toast('کێشە ڕوویدا: '+(err.message||err),'error');
  } finally { btn.disabled=false; }
}

const PIN_ERRORS = { wrong:'کۆدی ئێستا هەڵەیە', locked:'هەوڵی زۆر درا، ١٥ خولەک چاوەڕێ بکە', denied:'دەسەڵاتت نییە', format:'کۆدی نوێ دەبێت ٤ ژمارە بێت', unset:'سەرەتا کۆدی سڕینەوە دابنێ لە ڕێکخستن' };
function pinErrorText(code, error) {
  if(error && /pin_in_use/.test(error.message)) return 'ئەم پینکۆدە پێشتر بەکارهاتووە';
  if(error && /pin_format/.test(error.message)) return PIN_ERRORS.format;
  if(error && /last_admin/.test(error.message)) return 'ناتوانرێت دوایین بەڕێوەبەر لاببرێت';
  return PIN_ERRORS[code] || ('کێشە ڕوویدا: ' + (error?.message || code));
}

async function changePinWith(fn, oldId, newId, btnId, done) {
  const p_old = document.getElementById(oldId).value.trim();
  const p_new = document.getElementById(newId).value.trim();
  if(!/^\d{4}$/.test(p_new)) { toast(PIN_ERRORS.format,'error'); return; }
  const btn = document.getElementById(btnId);
  btn.disabled = true;
  try {
    const { data, error } = await sb.rpc(fn, { p_old, p_new });
    if(error || data !== 'ok') { toast(pinErrorText(data, error),'error'); return; }
    toast(done,'success');
    document.getElementById(oldId).value=''; document.getElementById(newId).value='';
  } finally { btn.disabled=false; }
}

function changeAppPin() { return changePinWith('app_change_my_pin','oldAppPin','newAppPin','changeAppPinBtn','پینکۆدەکەت گۆڕدرا'); }
function changeResetPin() { return changePinWith('app_set_reset_pin','oldResetPin','newResetPin','changeResetPinBtn','کۆدی سڕینەوە گۆڕدرا'); }

function renderCategoryList() {
  const cats = CACHE.categories || [];
  const el = document.getElementById('categoryList');
  if(!cats.length) { el.innerHTML = '<div style="font-size:12.5px;color:var(--text3)">هیچ کاتیگۆریەک نیە</div>'; return; }
  el.innerHTML = cats.map(c => `
    <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--bg);border-radius:8px;margin-bottom:8px">
      <span style="flex:1;font-size:13.5px;font-weight:500" id="catLabel-${c.id}">${c.name}</span>
      <button class="btn btn-ghost btn-sm btn-icon" onclick="editCategory('${c.id}','${c.name.replace(/'/g,"\\'")}')"><i class="ti ti-edit"></i></button>
      <button class="btn btn-danger btn-sm btn-icon" onclick="deleteCategory('${c.id}','${c.name.replace(/'/g,"\\'")}')"><i class="ti ti-trash"></i></button>
    </div>`).join('');
}

async function addCategory() {
  const input = document.getElementById('newCategoryName');
  const name = input.value.trim();
  if(!name) { toast('ناوی کاتیگۆری بنووسە','error'); return; }

  // پشکنینی دووبارەبوون
  const exists = (CACHE.categories||[]).some(c => c.name.trim().toLowerCase() === name.toLowerCase());
  if(exists) { toast('ئەم ناوە پێشتر تۆمارکراوە','error'); return; }

  const btn = document.getElementById('addCategoryBtn');
  btn.disabled = true;
  try {
    const { error } = await sb.from('categories').insert({ name });
    if(error) {
      if(error.code === '23505') { // unique constraint violation
        toast('ئەم ناوە پێشتر تۆمارکراوە','error');
      } else {
        throw error;
      }
      return;
    }
    toast('کاتیگۆری زیادکرا','success');
    input.value = '';
    await loadAllData();
    renderCategoryList();
  } catch(err) {
    toast('کێشە: '+(err.message||err),'error');
  } finally { btn.disabled = false; }
}

async function editCategory(id, oldName) {
  const newName = prompt('ناوی نوێی کاتیگۆری بنووسە:', oldName);
  if(!newName || !newName.trim() || newName.trim()===oldName) return;

  const trimmedName = newName.trim();

  // پشکنینی دووبارەبوون (بێجگە لە خۆی)
  const exists = (CACHE.categories||[]).some(c => c.id !== id && c.name.trim().toLowerCase() === trimmedName.toLowerCase());
  if(exists) { toast('ئەم ناوە پێشتر تۆمارکراوە','error'); return; }

  try {
    const { error: catErr } = await sb.rpc('app_rename_category', { p_id: id, p_name: trimmedName });
    if(catErr) {
      if(catErr.code === '23505') { toast('ئەم ناوە پێشتر تۆمارکراوە','error'); return; }
      throw catErr;
    }
    toast('کاتیگۆری نوێ کرایەوە','success');
    await loadAllData();
    renderCategoryList(); renderInventory();
  } catch(err) {
    toast('کێشە: '+(err.message||err),'error');
  }
}


async function deleteCategory(id, name) {
  const usedCount = CACHE.products.filter(p=>p.category===name).length;
  const msg = usedCount > 0
    ? `${usedCount} کاڵا ئەم کاتیگۆریەیان بەکاردەهێنێت. دڵنیایت لە سڕینەوە؟`
    : 'دڵنیایت لە سڕینەوەی ئەم کاتیگۆریە؟';
  if(!confirm(msg)) return;
  try {
    const { error } = await sb.from('categories').delete().eq('id', id);
    if(error) throw error;
    toast('کاتیگۆری سڕایەوە','info');
    await loadAllData();
    renderCategoryList();
  } catch(err) {
    toast('کێشە: '+(err.message||err),'error');
  }
}

async function saveDesignSettings() {
  const primary_color = document.getElementById('setPrimaryColor').value;
  const secondary_color = document.getElementById('setSecondaryColor').value;
  const theme_mode = document.getElementById('setThemeMode').value;
  const font_size = document.getElementById('setFontSize').value;
  const density = document.getElementById('setDensity').value;
  const bg_pattern = document.getElementById('setBgPattern').value;
  const image_size = parseInt(document.getElementById('setImageSize').value) || 40;
  const btn = document.getElementById('saveDesignBtn');
  btn.disabled = true;
  try {
 const bg_color = document.getElementById('setBgColor').value;
const { error } = await sb.from('settings').update({
  primary_color, secondary_color, theme_mode, font_size, density, bg_pattern, bg_color, image_size
}).eq('id',1);


if(error) throw error;
await loadAllData();
applyDesignSettings();
renderDashboard();
renderInventory();   // ✅ ئەمە زیاد بکە
renderRepairs();     // ✅ ئەمە زیاد بکە
toast('ڕێکخستنی دیزاین پاشەکەوتکرا','success');
  } catch(err) {
    toast('کێشە ڕوویدا: '+(err.message||err),'error');
  } finally { btn.disabled=false; }
}

function applyDesignSettings() {
const primary = SETTINGS.primary_color || '#6C63FF';
const r = parseInt(primary.slice(1,3),16);
const g = parseInt(primary.slice(3,5),16);
const b = parseInt(primary.slice(5,7),16);
document.documentElement.style.setProperty('--primary', primary);
document.documentElement.style.setProperty('--primary-light', `rgba(${r},${g},${b},0.15)`);
document.documentElement.style.setProperty('--primary-glow', `rgba(${r},${g},${b},0.3)`);

  document.documentElement.style.setProperty('--secondary', SETTINGS.secondary_color || '#00D9A6');
document.documentElement.style.setProperty('--success', SETTINGS.secondary_color || '#00D9A6');
document.documentElement.style.setProperty('--bg', SETTINGS.bg_color || '#080d1a');

  isDark = (SETTINGS.theme_mode || 'dark') !== 'light';
  document.body.classList.toggle('light', !isDark);
  const ico = isDark ? 'ti-sun' : 'ti-moon';
  
  document.body.classList.remove('font-small','font-medium','font-large');
  document.body.classList.add('font-' + (SETTINGS.font_size || 'medium'));

  document.body.classList.remove('density-compact');
  if((SETTINGS.density||'normal') === 'compact') document.body.classList.add('density-compact');

  document.body.classList.remove('bg-default','bg-aurora','bg-dots','bg-none');
  document.body.classList.add('bg-' + (SETTINGS.bg_pattern || 'default'));
}

async function exportDataJSON() {
  const { data, error } = await sb.rpc('app_backup');
  if(error) { toast('کێشە لە دابەزاندن: ' + (isNetError(error) ? 'ئینتەرنێت نییە' : error.message),'error'); return; }
  const blob = new Blob([JSON.stringify(data)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `jehane-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('داتا دابگیرا','success');
}

async function importDataJSON(event) {
  const file = event.target.files[0];
  event.target.value = '';
  if(!file) return;
  let data;
  try { data = JSON.parse(await file.text()); } catch(e) {}
  if(data?.format !== 'jehane-backup') { toast('ئەم فایلە باکئەپی ئەم سیستەمە نییە، یان وەشانی کۆنە','error'); return; }
  if(!confirm(`باکئەپی ${kuDate(data.exported_at)} بگەڕێتەوە؟\n\nتەنها ئەو شتانە زیاد دەکرێنەوە کە ئێستا نەماون. هیچ داتایەکی ئێستات ناگۆڕدرێت و ناسڕدرێتەوە.`)) return;
  const { data: n, error } = await sb.rpc('app_restore', { p: data });
  if(error) { toast('کێشە لە گەڕاندنەوە: ' + error.message,'error'); return; }
  await loadAllData();
  invRefresh(true);
  renderSettings();
  const total = Object.values(n).reduce((a,x)=>a+x,0);
  toast(total ? `${total} تۆمار گەڕێندرانەوە` : 'هیچ شتێک کەم نەبوو', 'success');
}

function renderDataUsage() {
  const products = CACHE.products?.length || 0;
  const sales = CACHE.sales?.length || 0;
  const repairs = CACHE.repairs?.length || 0;
  const debts = CACHE.debts?.length || 0;
  const plans = CACHE.plans?.length || 0;
  const expenses = CACHE.expenses?.length || 0;
  const total = products + sales + repairs + debts + plans + expenses;

  const estBytes = products*300 + sales*200 + repairs*400 + debts*250 + plans*500 + expenses*200;
const estKB = (estBytes / 1024).toFixed(1).toLocaleString('en');
  const pct = Math.min((estBytes / (500*1024*1024)) * 100, 100).toFixed(3);

  const rows = [
    { label:'کاڵاکان',      icon:'ti-package',       color:'var(--primary)', count:products },
    { label:'فرۆشتنەکان',  icon:'ti-shopping-cart', color:'var(--success)', count:sales    },
    { label:'چاکسازییەکان', icon:'ti-tool',          color:'var(--warning)', count:repairs  },
    { label:'قەرزەکان',    icon:'ti-credit-card',   color:'var(--danger)',  count:debts    },
    { label:'پلانەکان',    icon:'ti-notebook',      color:'var(--info)',    count:plans    },
    { label:'خەرجییەکان',  icon:'ti-wallet',        color:'var(--danger)',  count:expenses },
  ];

  document.getElementById('dataUsageInfo').innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px">
      ${rows.map(r=>`
        <div style="display:flex;align-items:center;gap:8px;padding:8px 12px;background:var(--bg);border-radius:8px">
          <i class="ti ${r.icon}" style="color:${r.color};font-size:16px"></i>
          <div>
            <div style="font-size:11px;color:var(--text3)">${r.label}</div>
            <div style="font-size:14px;font-weight:700">${r.count.toLocaleString()}</div>
          </div>
        </div>`).join('')}
    </div>
    <div style="background:var(--bg);border-radius:10px;padding:12px 14px;margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;margin-bottom:8px">
        <span style="font-size:12px;color:var(--text2)">تەخمینی بەکارهێنانی کۆگا</span>
<span style="font-size:12px;font-weight:700" dir="ltr">${estKB} KB / 500 MB</span>
      </div>
      <div style="height:8px;background:var(--border);border-radius:4px;overflow:hidden">
        <div style="height:100%;width:${pct}%;background:var(--success);border-radius:4px;transition:width 0.5s ease"></div>
      </div>
<div style="font-size:11px;color:var(--text3);margin-top:6px"><span dir="ltr">${pct}%</span> بەکارهێنراوە — <span dir="ltr">${total.toLocaleString()}</span> کۆی ریکۆرد</div>
    </div>
    <div style="background:var(--success-light);border:1px solid rgba(0,217,166,0.2);border-radius:8px;padding:10px 12px;font-size:12px;color:var(--text2);display:flex;align-items:center;gap:8px">
      <i class="ti ti-circle-check" style="color:var(--success)"></i>
ئەم داتابەیسە بەنزیکەی بەرگەی سەروو چەندین ساڵ دەگرێت - بۆگەورەکردنی داتاکەت پەیوەندی بکە بە Dev.Muhamad@ 07509628683
    </div>`;
}

// ══════════════════════════════════════════
//  DASHBOARD
// ══════════════════════════════════════════
let chartInstances = {};
function destroyChart(id) { if(chartInstances[id]){ chartInstances[id].destroy(); delete chartInstances[id]; } }
function renderAppsHome() {
  document.getElementById('appsGreetDate').textContent = kuDate(new Date(),'long');
  document.getElementById('appsGreetName').textContent = 'بەخێربێیت' + (currentUser ? ' ' + currentUser.name : '');

  const products = DB.get('products');
  const sales = DB.get('sales');
  const repairs = DB.get('repairs');
  const debts = DB.get('debts');
  const plans = CACHE.plans || [];
  const expenses = CACHE.expenses || [];

  document.getElementById('appBadge-inventory').textContent = fmtN(products.length);
  document.getElementById('appBadge-sales').textContent = fmtN(sales.filter(s=>isInPeriod(s.createdAt,'today')).length);
  document.getElementById('appBadge-repairs').textContent = fmtN(repairs.filter(r=>!['completed','delivered'].includes(r.status)).length);
  document.getElementById('appBadge-debts').textContent = fmtN(debts.filter(d=>d.status==='pending').length);
  document.getElementById('appBadge-expenses').textContent = fmtN(expenses.filter(e=>isInPeriod(e.createdAt,'month')).length);
  document.getElementById('appBadge-plans').textContent = fmtN(plans.filter(p=>p.status!=='done').length);
}
function renderDashboard() {
  document.getElementById('dashDate').textContent = kuDate(new Date(),'long');
  const products = DB.get('products');
  const sales = DB.get('sales');
  const repairs = DB.get('repairs');

  const activeSales = sales.filter(s=>!s.returned);
  const todaySales = activeSales.filter(s=>isInPeriod(s.createdAt,'today'));
  const monthSales = activeSales.filter(s=>isInPeriod(s.createdAt,'month'));
  const totalProfit = activeSales.reduce((a,s)=>a+(s.profit||0),0);
  const monthProfit = monthSales.reduce((a,s)=>a+(s.profit||0),0);
  const pendingRepairs = repairs.filter(r=>!['completed','delivered'].includes(r.status)).length;
  const totalStock = products.reduce((a,p)=>a+p.qty,0);
  const lowStock = products.filter(p=>p.qty<=5).length;
  const totalPendingDebt = DB.get('debts').filter(d=>d.status==='pending').reduce((a,d)=>a+debtRemaining(d),0);

  // بەراوردی مانگی ڕابردوو
const now = new Date();
const lastMonthDate = new Date(now.getFullYear(), now.getMonth()-1, 1);
const lastMonthSales = activeSales.filter(s=>{
  const d = new Date(s.createdAt);
  return d.getMonth()===lastMonthDate.getMonth() && d.getFullYear()===lastMonthDate.getFullYear();
});
const lastMonthTotal = lastMonthSales.reduce((a,s)=>a+s.total,0);
const lastMonthProfit = lastMonthSales.reduce((a,s)=>a+(s.profit||0),0);
const curMonthTotal = monthSales.reduce((a,s)=>a+s.total,0);

function calcPct(cur, prev) {
  if(prev === 0) return cur > 0 ? 100 : 0;
  return Math.round(((cur - prev) / prev) * 100);
}
const salesPct = calcPct(curMonthTotal, lastMonthTotal);
const profitPct = calcPct(monthProfit, lastMonthProfit);
function trendBadge(pct) {
  if(pct === 0) return '';
  const up = pct > 0;
  return `<span style="font-size:10.5px;font-weight:700;color:${up?'var(--success)':'var(--danger)'};margin-right:6px">
    <i class="ti ti-trending-${up?'up':'down'}"></i> ${up?'+':''}${pct}%
  </span>`;
}

  // ✅ ئەمانە بردرانە ئێرە — پێش innerHTML
  const fin = calcFinance('month');
  const monthExpenses = fin.expenseTotal;
  const netProfit = fin.net;

  document.getElementById('dashStats').innerHTML = `
	<div class="stat-card purple">
	  <div class="stat-icon"><i class="ti ti-package"></i></div>
	  <div class="stat-value text-mono">${fmtN(products.length)}</div>
	  <div class="stat-label">کۆی کاڵاکان</div>
	  <div class="stat-sub">کۆی حەدەد: ${fmtN(totalStock)}</div>
	</div>
<div class="stat-card green">
  <div class="stat-icon"><i class="ti ti-cash"></i></div>
  <div class="stat-value text-mono">${fmtN(monthSales.reduce((a,s)=>a+s.total,0))} ${trendBadge(salesPct)}</div>
  <div class="stat-label">فرۆشتنی مانگانە</div>
<div class="stat-sub">ئەمڕۆ: ${fmt(todaySales.reduce((a,s)=>a+s.total,0))}</div>
</div>
<div class="stat-card blue">
  <div class="stat-icon"><i class="ti ti-trending-up"></i></div>
  <div class="stat-value text-mono">${fmtN(totalProfit)}</div>
  <div class="stat-label">کۆی قازانج</div>
<div class="stat-sub">ئەم مانگە: ${fmt(monthProfit)} ${trendBadge(profitPct)}</div>
</div>
	<div class="stat-card yellow">
	  <div class="stat-icon"><i class="ti ti-tool"></i></div>
	  <div class="stat-value text-mono">${pendingRepairs}</div>
	  <div class="stat-label">چاکسازی چاوەڕوان</div>
	  <div class="stat-sub">کۆی: ${repairs.length} چاکسازی</div>
	</div>
	<div class="stat-card red">
	  <div class="stat-icon"><i class="ti ti-alert-triangle"></i></div>
	  <div class="stat-value text-mono">${lowStock}</div>
	  <div class="stat-label">کاڵای کەمماو</div>
	  <div class="stat-sub">کمتر یان ٥ دانە</div>
	</div>
	<div class="stat-card red">
	  <div class="stat-icon"><i class="ti ti-wallet"></i></div>
	  <div class="stat-value text-mono" style="font-size:20px">${fmtN(monthExpenses)}</div>
	  <div class="stat-label">خەرجی مانگانە</div>
	</div>
	<div class="stat-card ${netProfit>=0?'green':'red'}">
	  <div class="stat-icon"><i class="ti ti-trending-${netProfit>=0?'up':'down'}"></i></div>
	  <div class="stat-value text-mono" style="font-size:20px">${fmtN(netProfit)}</div>
	  <div class="stat-label">قازانجی ڕاستەقینە</div>
	  <div class="stat-sub">ئەم مانگە: فرۆشتن + چاکسازی − خەرجی</div>
	</div>
  
	<div class="stat-card red">
	  <div class="stat-icon"><i class="ti ti-credit-card"></i></div>
	  <div class="stat-value text-mono" style="font-size:20px">${fmtN(totalPendingDebt)}</div>
	  <div class="stat-label">کۆی قەرزی چاوەڕوان</div>
	</div>`;

  // Charts
  const gc = isDark ? {grid:'rgba(255,255,255,0.05)',text:'#5A6478'} : {grid:'rgba(0,0,0,0.06)',text:'#9AA3B5'};

  // Daily chart
  destroyChart('chartDaily');
  const days7 = Array.from({length:7},(_,i)=>{
	const d=new Date(); d.setDate(d.getDate()-6+i);
	return { label: kuDate(d,'weekday'), date: d.toDateString() };
  });
  const dailyData = days7.map(d=>activeSales.filter(s=>new Date(s.createdAt).toDateString()===d.date).reduce((a,s)=>a+s.total,0));
  chartInstances['chartDaily'] = new Chart(document.getElementById('chartDaily'), {
	type:'line',
	data:{ labels:days7.map(d=>d.label), datasets:[{ data:dailyData, borderColor:'#6C63FF', backgroundColor:'rgba(108,99,255,0.1)', borderWidth:2.5, tension:0.4, fill:true, pointBackgroundColor:'#6C63FF', pointRadius:4 }] },
	options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{
	  x:{ grid:{color:gc.grid}, ticks:{color:gc.text,font:{size:11}} },
	  y:{ grid:{color:gc.grid}, ticks:{color:gc.text,font:{size:11}, callback:v=>fmtN(v)} }
	}}
  });

  // Monthly chart
  destroyChart('chartMonthly');
  const months = KU_MONTHS;
  const monthlyData = Array.from({length:12},(_,i)=>activeSales.filter(s=>new Date(s.createdAt).getMonth()===i&&new Date(s.createdAt).getFullYear()===new Date().getFullYear()).reduce((a,s)=>a+s.total,0));
  chartInstances['chartMonthly'] = new Chart(document.getElementById('chartMonthly'), {
	type:'bar',
	data:{ labels:months, datasets:[{ data:monthlyData, backgroundColor:'rgba(0,217,166,0.7)', borderRadius:6, borderSkipped:false }] },
	options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{
	  x:{ grid:{display:false}, ticks:{color:gc.text,font:{size:10}} },
	  y:{ grid:{color:gc.grid}, ticks:{color:gc.text,font:{size:11}, callback:v=>fmtN(v)} }
	}}
  });

  // Profit chart
  destroyChart('chartProfit');
  const profitMonthly = Array.from({length:12},(_,i)=>activeSales.filter(s=>new Date(s.createdAt).getMonth()===i&&new Date(s.createdAt).getFullYear()===new Date().getFullYear()).reduce((a,s)=>a+(s.profit||0),0));
  chartInstances['chartProfit'] = new Chart(document.getElementById('chartProfit'), {
	type:'line',
	data:{ labels:months, datasets:[{ data:profitMonthly, borderColor:'#F7B731', backgroundColor:'rgba(247,183,49,0.08)', borderWidth:2.5, tension:0.4, fill:true, pointBackgroundColor:'#F7B731', pointRadius:3 }] },
	options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{
	  x:{ grid:{display:false}, ticks:{color:gc.text,font:{size:10}} },
	  y:{ grid:{color:gc.grid}, ticks:{color:gc.text,font:{size:11}, callback:v=>fmtN(v)} }
	}}
  });

  // Top products chart
  destroyChart('chartTop');
  const topMap = {};
  activeSales.forEach(s=>{ topMap[s.productName]=(topMap[s.productName]||0)+s.qty; });
  const topArr = Object.entries(topMap).sort((a,b)=>b[1]-a[1]).slice(0,6);
  chartInstances['chartTop'] = new Chart(document.getElementById('chartTop'), {
	type:'doughnut',
	data:{ labels:topArr.map(x=>x[0]), datasets:[{ data:topArr.map(x=>x[1]), backgroundColor:['#6C63FF','#00D9A6','#F7B731','#FF6B6B','#38BDF8','#A78BFA'], borderWidth:0, hoverOffset:6 }] },
	options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{position:'bottom', labels:{color:gc.text,font:{size:11},padding:12}}} }
  });

  // Low stock
  const lowP = products.filter(p=>p.qty<=5);
  paintList(document.getElementById('lowStockBody'), lowP, p=>`
	<tr class="low-stock-row">
	  <td><b>${p.name}</b> <span class="td-muted">${p.brand}</span></td>
	  <td><span class="badge badge-red">${p.qty} دانە</span></td>
	  <td>${p.category}</td>
	  <td class="text-mono">${fmt(p.sellPrice)}</td>
	</tr>`, { step: 5, manual: true, empty: '<tr><td colspan="4"><div class="empty-state" style="padding:20px"><p>هیچ کاڵایەکی کەمماو نییە</p></div></td></tr>' });

  // Recent sales
  const recent = [...activeSales].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,8);
  paintList(document.getElementById('recentSalesBody'), recent, s=>`
	<tr>
	  <td><b>${s.productName}</b>${s.productModel?`<div class="td-muted" style="font-size:11.5px">${s.productModel}</div>`:''}</td>
	  <td class="td-muted">${s.qty}</td>
	  <td class="text-mono color-primary">${fmt(s.total)}</td>
	  <td class="text-mono color-green">${fmt(s.profit)}</td>
	  <td class="td-muted">${dateStr(s.createdAt)}</td>
	</tr>`, { empty: '<tr><td colspan="5"><div class="empty-state" style="padding:20px"><i class="ti ti-receipt"></i><p>هیچ فرۆشتنێک نیە</p></div></td></tr>' });

  buildNotifications();
}

// ══════════════════════════════════════════
//  INVENTORY
// ══════════════════════════════════════════
let editProductId = null;
function renderInventory() {
  const products = DB.get('products');
  // Stats
  const totalVal = products.reduce((a,p)=>a+p.sellPrice*p.qty,0);
  const totalCost = products.reduce((a,p)=>a+p.buyPrice*p.qty,0);
  const lowP = products.filter(p=>p.qty<=5);
  document.querySelectorAll('.cost-col').forEach(th=>th.style.display = canCost() ? '' : 'none');
  document.getElementById('invStats').innerHTML = `
	<div class="stat-card purple"><div class="stat-icon"><i class="ti ti-package"></i></div><div class="stat-value text-mono">${products.length}</div><div class="stat-label">کۆی کاڵاکان</div></div>
	<div class="stat-card blue"><div class="stat-icon"><i class="ti ti-stack-2"></i></div><div class="stat-value text-mono">${fmtN(products.reduce((a,p)=>a+p.qty,0))}</div><div class="stat-label">کۆی حەدەد</div></div>
	<div class="stat-card green"><div class="stat-icon"><i class="ti ti-coin"></i></div><div class="stat-value text-mono" style="font-size:18px">${fmtN(totalVal)}</div><div class="stat-label">نرخی فرۆشتنی گشتی</div></div>
	${canCost() ? `<div class="stat-card yellow"><div class="stat-icon"><i class="ti ti-trending-up"></i></div><div class="stat-value text-mono" style="font-size:18px">${fmtN(totalVal-totalCost)}</div><div class="stat-label">قازانجی ئەگەری</div></div>` : ''}
	<div class="stat-card red"><div class="stat-icon"><i class="ti ti-alert-triangle"></i></div><div class="stat-value text-mono">${lowP.length}</div><div class="stat-label">کاڵای کەمماو</div></div>`;

  // Category options
  const cats = [...new Set(products.map(p=>p.category))];
  const catSel = document.getElementById('catFilter');
  const curCat = catSel.value;
  catSel.innerHTML = '<option value="">هەموو کاتیگۆریەکان</option>' + cats.map(c=>`<option${c===curCat?' selected':''}>${c}</option>`).join('');
  renderProducts();
}
function renderProducts() {
  const products = DB.get('products');
  const q = document.getElementById('productSearch').value.toLowerCase();
  const cat = document.getElementById('catFilter').value;
  const stock = document.getElementById('stockFilter').value;
  const filtered = products.filter(p=>{
    const matchQ = !q || p.name.toLowerCase().includes(q)||p.brand.toLowerCase().includes(q)||p.category.toLowerCase().includes(q)||(p.model||'').toLowerCase().includes(q)||(p.barcode||'').includes(q);
    const matchCat = !cat || p.category===cat;
    const matchStock = !stock || (stock==='low'?p.qty<=5:p.qty>5);
    return matchQ && matchCat && matchStock;
  });
  const body = document.getElementById('productBody');
  paintList(body, filtered, (p,i)=>{
    const profit = p.sellPrice - p.buyPrice;
    const profitPct = p.buyPrice ? Math.round((profit/p.buyPrice)*100) : 0;
    const low = p.qty<=5;
return `<tr>
      <td data-label="#" class="td-muted">${i+1}</td>
<td data-label="وێنە">${p.imageUrl ? `<img src="${p.imageUrl}" loading="lazy" decoding="async" style="width:${SETTINGS.image_size||40}px;height:${SETTINGS.image_size||40}px;border-radius:8px;object-fit:cover;cursor:pointer" onclick="showFullscreenImage('${p.imageUrl}')">` : `<i class="ti ti-photo" style="color:var(--text3);font-size:20px"></i>`}</td>

      <td data-label="ناوی کاڵا"><div style="font-weight:600">${p.name}</div>
      <div class="td-muted" style="font-size:11.5px">${p.model||''}</div></td>
      <td data-label="براند" class="td-muted">${p.brand}</td>
      <td data-label="کاتیگۆری"><span class="badge badge-purple">${p.category}</span></td>
      ${canCost() ? `<td data-label="نرخی کڕین" class="text-mono td-muted">${fmt(p.buyPrice)}</td>` : ''}
      <td data-label="نرخی فرۆشتن" class="text-mono fw-700">${fmt(p.sellPrice)}</td>
      ${canCost() ? `<td data-label="قازانج" class="text-mono ${profit<0?'color-red':'color-green'}">${fmt(profit)} <span class="td-muted">(${profitPct}%)</span></td>` : ''}
      <td data-label="بڕ"><span class="badge ${low?'badge-red':'badge-green'}">${p.qty}</span></td>
      <td data-label="کردار">
        <div style="display:flex;gap:6px">
          <button class="btn btn-ghost btn-sm btn-icon" onclick="editProduct('${p.id}')"><i class="ti ti-edit"></i></button>
             <button class="btn btn-ghost btn-sm btn-icon" onclick="duplicateProduct('${p.id}')" title="کۆپیکردن"><i class="ti ti-copy"></i></button>
          <button class="btn btn-danger btn-sm btn-icon" onclick="deleteProduct('${p.id}')"><i class="ti ti-trash"></i></button>
        </div>
      </td>
    </tr>`;
  }, { empty: '<tr><td colspan="10"><div class="empty-state"><i class="ti ti-package"></i><p>هیچ کاڵایەک نەدۆزرایەوە</p></div></td></tr>' });
}


let openedProductQty = null;
function openProductModal(id) {
  selectedImageFile.product = null;
  window._removedExistingImage_product = false;

  editProductId = id||null;
  document.getElementById('pBuyPrice').placeholder = id && !canCost() ? 'نەگۆڕدراو' : '0';
  document.getElementById('productModalTitle').textContent = id ? 'دەستکاریکردنی کاڵا' : 'کاڵای نوێ زیاد بکە';

  // ✅ یەکەم جار کاتیگۆریەکان پڕبکەرەوە
  const catSelect = document.getElementById('pCategory');
  catSelect.innerHTML = '<option value="">هەڵبژێرە...</option>' +
    (CACHE.categories||[]).map(c=>`<option value="${c.name}">${c.name}</option>`).join('');

  if(id) {
    const p = DB.get('products').find(x=>x.id===id);
    if(p) {
      document.getElementById('pName').value=p.name;
      document.getElementById('pBrand').value=p.brand;
      document.getElementById('pModel').value=p.model||'';
      document.getElementById('pCategory').value=p.category;
      document.getElementById('pBuyPrice').value=canCost()?p.buyPrice:'';
      document.getElementById('pSellPrice').value=p.sellPrice;
      document.getElementById('pQty').value=p.qty;
      openedProductQty = p.qty;
      document.getElementById('pNotes').value=p.notes||'';
      document.getElementById('pBarcode').value=p.barcode||'';
    }
    if(p && p.imageUrl) {
      document.getElementById('pImagePreview').innerHTML = `<img src="${p.imageUrl}" style="width:100%;height:100%;object-fit:cover">`;
      document.getElementById('pImageRemoveBtn').style.display = 'inline-flex';
    } else {
      document.getElementById('pImagePreview').innerHTML = '<i class="ti ti-photo" style="font-size:24px;color:var(--text3)"></i>';
      document.getElementById('pImageRemoveBtn').style.display = 'none';
    }
  } else {
    ['pName','pBrand','pModel','pBuyPrice','pSellPrice','pQty','pNotes','pBarcode'].forEach(fid=>document.getElementById(fid).value='');
    document.getElementById('pCategory').value='';
    document.getElementById('pImagePreview').innerHTML = '<i class="ti ti-photo" style="font-size:24px;color:var(--text3)"></i>';
    document.getElementById('pImageRemoveBtn').style.display = 'none';
  }

  openModal('productModal');
}

function suggestProductInfo(name) {
  name = name.trim().toLowerCase();
  if(name.length < 3) return; // پێویستە بەلایەنی کەم ٣ پیت بنووسرێت

  // تەنها لە کاتی زیادکردنی کاڵای نوێ کاردەکات (نەک edit)
  if(editProductId) return;

  const products = CACHE.products || [];
  // گەڕان بۆ کاڵایەک کە ناوی یەکسان یان نزیکە
  const match = products.find(p => {
    const pname = p.name.toLowerCase();
    return pname.includes(name) || name.includes(pname.split(' ')[0]);
  });

  if(match) {
    const brandField = document.getElementById('pBrand');
    const catField = document.getElementById('pCategory');
    // تەنها پڕی بکەرەوە ئەگەر بەتاڵ بێت (نەک زۆرداری بکات)
    if(!brandField.value.trim()) brandField.value = match.brand;
    if(!catField.value) catField.value = match.category;
  }
}


function editProduct(id) { openProductModal(id); }
async function saveProduct() {
  if(!can('inventory', editProductId ? 'edit' : 'add')) { toast(editProductId ? 'دەسەڵاتت نیە بۆ دەستکاریکردنی کاڵا' : 'دەسەڵاتت نیە بۆ زیادکردنی کاڵا','error'); return; }
  const name=document.getElementById('pName').value.trim();
  const brand=document.getElementById('pBrand').value.trim();
  const cat=document.getElementById('pCategory').value;
  const buyRaw=document.getElementById('pBuyPrice').value.trim();
  const buyHidden=!canCost() && editProductId && !buyRaw; // نرخی کڕین نابینێت، بۆیە دەستکاری ناکرێت
  const buy=parseFloat(buyRaw)||0;
  const sell=parseFloat(document.getElementById('pSellPrice').value)||0;
  const qty=parseInt(document.getElementById('pQty').value)||0;
  const barcode=document.getElementById('pBarcode').value.trim()||null;
  if(!name||!cat||!sell) { toast('تکایە خانەی پێویستەکان پڕبکەرەوە','error'); return; }
  if(buy<0||sell<0||qty<0) { toast('نرخ و بڕ نابێت لە سفر کەمتر بن','error'); return; }
  if(barcode) {
    const other = CACHE.products.find(p=>p.barcode===barcode && p.id!==editProductId);
    if(other) { toast('ئەم بارکۆدە هی کاڵایەکی ترە: ' + other.name,'error'); return; }
  }
  if(!buyHidden && buy>sell && !confirm(`نرخی فرۆشتن (${fmt(sell)}) لە نرخی کڕین (${fmt(buy)}) کەمترە و زیان دەکەیت. هەر پاشەکەوت بکرێت؟`)) return;
  const before = editProductId ? CACHE.products.find(p=>p.id===editProductId) : null;
  let image_url = editProductId ? (DB.get('products').find(x=>x.id===editProductId)?.imageUrl || null) : null;
  const btn = document.getElementById('pSaveBtn');
  btn.disabled = true;
  try {
    if(selectedImageFile.product) {
      image_url = await uploadImageToSupabase(selectedImageFile.product, 'products');
    } else if(window._removedExistingImage_product) {
      image_url = null;
    }

    const model = document.getElementById('pModel').value;
    const notes = document.getElementById('pNotes').value;

    const row = { name, brand, model, category: cat, sell_price: sell, notes, barcode, image_url };
    if(!buyHidden) row.buy_price = buy;
    if(editProductId) {
      // بڕ تەنها کاتێک دەنێردرێت کە خۆت گۆڕیبێتت، تا فرۆشتنی هاوکات تێک نەدات
      if(!before || qty !== openedProductQty) row.qty = qty;
      const { error } = await sb.from('products').update(row).eq('id', editProductId);
      if(error) throw error;
      const p = CACHE.products.find(p=>p.id===editProductId);
      if(p) Object.assign(p, { name, brand, model, category:cat, sellPrice:sell, notes, barcode, imageUrl:image_url }, buyHidden ? {} : { buyPrice: buy }, 'qty' in row ? { qty } : {});
      renderInventory();
      toast('کاڵاکە نوێ کرایەوە','success');
    } else {
      const id = crypto.randomUUID();
      const { error } = await sb.from('products').insert({ id, ...row, qty });
      if(error) throw error;
      CACHE.products.unshift(productFromDb({ id, ...row, qty, buy_price: canCost() ? buy : null, created_at: new Date().toISOString() }));
      renderInventory();
      toast('کاڵای نوێ زیادکرا','success');
    }
    closeModal('productModal');
    buildNotifications();
    reloadTable('products');
  } catch(err) {
    console.error(err);
    toast(err.code === '23505' ? 'ئەم بارکۆدە پێشتر بۆ کاڵایەکی تر بەکارهاتووە' : 'کێشە ڕوویدا: ' + (err.message||err), 'error');
    reloadTable('products');
  } finally {
    btn.disabled = false;
  }
}



async function deleteProduct(id) {
  if(!can('inventory','delete')) { toast('دەسەڵاتت نیە بۆ سڕینەوەی کاڵا','error'); return; }
  if(!confirm('دڵنیایت لە سڕینەوەی ئەم کاڵایە؟')) return;
  const backup = CACHE.products.find(p=>p.id===id);
  CACHE.products = CACHE.products.filter(p=>p.id!==id);
  renderInventory();
  try {
    const { error } = await sb.from('products').delete().eq('id', id);
    if(error) throw error;
    toast('کاڵاکە سڕایەوە','info');
    reloadTable('products');
  } catch(err) {
    console.error(err);
    toast('کێشە لە سڕینەوە: ' + (err.message||err), 'error');
    if(backup) { CACHE.products.unshift(backup); renderInventory(); }
  }
}

let eodSummaryText = '';

function showEndOfDaySummary() {
  const fin = calcFinance('today');
  const completedRepairs = fin.repairs;
  const totalSales = fin.saleTotal, totalProfit = fin.saleProfit, repairRevenue = fin.repairTotal;
  const totalExpenses = fin.expenseTotal, netProfit = fin.net;

  const dateLabel = kuDate(new Date(),'long');
  const store = SETTINGS.store_name || 'Mobile Store';

  document.getElementById('eodBody').innerHTML = `
    <div style="text-align:center;margin-bottom:16px">
      <div style="font-size:13px;color:var(--text2)">${dateLabel}</div>
      <div style="font-size:16px;font-weight:700;margin-top:4px">${store}</div>
    </div>
    <div style="display:grid;gap:10px">
      <div style="display:flex;align-items:center;justify-content:space-between;padding:12px;background:var(--card);border-radius:10px">
        <span style="display:flex;align-items:center;gap:8px"><i class="ti ti-shopping-cart" style="color:var(--primary);font-size:18px"></i> کۆی فرۆشتن</span>
        <b class="text-mono color-primary">${fmt(totalSales)}</b>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;padding:12px;background:var(--card);border-radius:10px">
        <span style="display:flex;align-items:center;gap:8px"><i class="ti ti-trending-up" style="color:var(--success);font-size:18px"></i> قازانجی فرۆشتن</span>
        <b class="text-mono color-green">${fmt(totalProfit)}</b>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;padding:12px;background:var(--card);border-radius:10px">
        <span style="display:flex;align-items:center;gap:8px"><i class="ti ti-tool" style="color:var(--warning);font-size:18px"></i> چاکسازی تەواوبوو</span>
        <b class="text-mono">${completedRepairs.length} دانە (${fmt(repairRevenue)})</b>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;padding:12px;background:var(--card);border-radius:10px">
        <span style="display:flex;align-items:center;gap:8px"><i class="ti ti-wallet" style="color:var(--danger);font-size:18px"></i> خەرجی ڕۆژانە</span>
        <b class="text-mono color-red">${fmt(totalExpenses)}</b>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;padding:14px;background:var(--primary-light);border-radius:10px;margin-top:6px">
        <span style="font-weight:700;display:flex;align-items:center;gap:8px"><i class="ti ti-report-money" style="color:var(--primary);font-size:20px"></i> قازانجی ڕاستەقینەی ڕۆژ</span>
        <b class="text-mono" style="font-size:16px;color:var(--primary)">${fmt(netProfit)}</b>
      </div>
    </div>`;

  eodSummaryText = 
`📊 کورتەی ڕۆژی ${dateLabel}
🏪 ${store}

🛒 کۆی فرۆشتن: ${fmt(totalSales)}
📈 قازانجی فرۆشتن: ${fmt(totalProfit)}
🔧 چاکسازی تەواوبوو: ${completedRepairs.length} دانە (${fmt(repairRevenue)})
💸 خەرجی ڕۆژانە: ${fmt(totalExpenses)}

💰 قازانجی ڕاستەقینە: ${fmt(netProfit)}`;

  openModal('eodModal');
}

function shareEodWhatsapp() {
  const url = `https://wa.me/?text=${encodeURIComponent(eodSummaryText)}`;
  window.open(url, '_blank');
}

function duplicateProduct(id) {
  const p = DB.get('products').find(x=>x.id===id);
  if(!p) return;

  openProductModal(); // وەک کاڵای نوێ دەکرێتەوە (editProductId = null)

  document.getElementById('productModalTitle').textContent = 'کاڵای نوێ (کۆپی)';
  document.getElementById('pName').value = p.name;
  document.getElementById('pBrand').value = p.brand;
  document.getElementById('pModel').value = p.model || '';
  document.getElementById('pCategory').value = p.category;
  document.getElementById('pBuyPrice').value = canCost() ? p.buyPrice : '';
  document.getElementById('pSellPrice').value = p.sellPrice;
  document.getElementById('pQty').value = p.qty;
  document.getElementById('pNotes').value = p.notes || '';
  // بارکۆد و وێنە کۆپی ناکرێن — کاڵای نوێیە و پێویستی بە بارکۆدی جیاوازە
}


// ══════════════════════════════════════════
//  SALES
// ══════════════════════════════════════════
let saleCart = [];
let salePeriod = 'today';
let saleCatFilter = '';
let a4Items = [];
function populateQuickSaleCategories() {
  const products = DB.get('products');
  const cats = [...new Set(products.map(p=>p.category))];
  const counts = {};
  products.forEach(p=>{ if(p.qty>0) counts[p.category] = (counts[p.category]||0)+1; });
  const totalCount = products.filter(p=>p.qty>0).length;
  const wrap = document.getElementById('quickSaleCatPills');
  wrap.innerHTML = `<div class="sale-cat-pill ${!saleCatFilter?'active':''}" onclick="setSaleCatFilter('')">هەموو <span class="cnt">${totalCount}</span></div>` +
    cats.map(c=>`<div class="sale-cat-pill ${saleCatFilter===c?'active':''}" onclick="setSaleCatFilter('${c.replace(/'/g,"\\'")}')">${c} <span class="cnt">${counts[c]||0}</span></div>`).join('');
}

function setSaleCatFilter(cat) {
  saleCatFilter = cat;
  populateQuickSaleCategories();
  applySaleFilters();
}


function buildQtyControlsHTML(p) {
  const inCart = saleCart.find(c=>c.id===p.id);
  if(!inCart) return '';
  return `<div class="spc-qty-row">
    <div class="spc-qty-btn" onclick="event.stopPropagation();adjustCart('${p.id}',-1)"><i class="ti ti-minus"></i></div>
    <div class="spc-qty-val">${inCart.qty}</div>
    <div class="spc-qty-btn" onclick="event.stopPropagation();adjustCart('${p.id}',1)"><i class="ti ti-plus"></i></div>
    <div class="spc-qty-btn spc-remove" onclick="event.stopPropagation();removeFromCart('${p.id}')"><i class="ti ti-x"></i></div>
  </div>`;
}

function buildSaleCardHTML(p) {
  const inCart = saleCart.find(c=>c.id===p.id);
  return `<div class="sale-product-card ${inCart?'in-cart':''}" data-id="${p.id}" onclick="onSaleCardClick(event,'${p.id}')">
    ${p.imageUrl
      ? `<img class="spc-img" src="${p.imageUrl}" loading="lazy" decoding="async">`
      : `<div class="spc-img spc-noimg"><i class="ti ti-photo"></i></div>`}
    <div class="spc-name">${p.name}</div>
    <div class="spc-details">${p.brand}${p.model?' • '+p.model:''}</div>
    <div class="spc-cat"><span class="badge badge-purple">${p.category}</span></div>
    <div class="spc-price">${fmt(p.sellPrice)} — <span id="stock-${p.id}">${p.qty}</span> بەردەست</div>
    <div class="spc-qty-container" id="qtyC-${p.id}">${buildQtyControlsHTML(p)}</div>
  </div>`;
}


function onSaleCardClick(e, id) {
  const inCart = saleCart.find(c=>c.id===id);
  if(!inCart) addToCart(id);
}

function saleGridItems() {
  const q = (document.getElementById('quickSaleSearch').value||'').trim().toLowerCase();
  return DB.get('products').filter(p =>
    (p.qty > 0 || saleCart.some(c => c.id === p.id)) &&
    (!saleCatFilter || p.category === saleCatFilter) &&
    (!q || [p.name, p.brand, p.model, p.barcode].some(x => String(x||'').toLowerCase().includes(q))));
}

// کارتە ماوەکان دووبارە بەکاردەهێنرێنەوە تا وێنەکانیان دووبارە بار نەبن
function paintSaleGrid() {
  const L = LISTS.quickSaleGrid, grid = L.el;
  const old = new Map([...grid.children].filter(c => c.dataset.id).map(c => [c.dataset.id, c]));
  const tpl = document.createElement('template');
  grid.replaceChildren(...L.items.slice(0, L.n).map(p => {
    const sig = [p.name, p.brand, p.model, p.category, p.sellPrice, p.imageUrl].join('|');
    let card = old.get(p.id);
    if(!card || card.dataset.sig !== sig) {
      tpl.innerHTML = buildSaleCardHTML(p).trim();
      card = tpl.content.firstChild;
      card.dataset.sig = sig;
    }
    return card;
  }));
  if(!L.items.length) grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><p>هیچ کاڵایەک نەدۆزرایەوە</p></div>';
  L.items.slice(0, L.n).forEach(p => updateSaleCardUI(p.id));
}

function applySaleFilters(keep) {
  const items = saleGridItems(), step = 24;
  const n = Math.min(items.length, Math.max(step, keep ? LISTS.quickSaleGrid?.n || 0 : 0));
  LISTS.quickSaleGrid = { el: document.getElementById('quickSaleGrid'), items, step, n, grow: paintSaleGrid };
  paintSaleGrid();
  paintMore('quickSaleGrid');
}

function setSaleTab(tab) {
  document.querySelectorAll('#saleTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  document.getElementById('salePane').style.display = tab === 'sell' ? '' : 'none';
  document.getElementById('saleHistoryPane').style.display = tab === 'history' ? '' : 'none';
  scroller.scrollTop = 0;
}

// ══════════════════════════════════════════
//  USB / BLUETOOTH BARCODE SCANNER MODE
// ══════════════════════════════════════════
let scanModeOn = false;

function toggleScanMode() {
  scanModeOn = !scanModeOn;
  const btn = document.getElementById('scanModeBtn');
  const status = document.getElementById('scanModeStatus');
  const input = document.getElementById('quickSaleSearch');
  btn.classList.toggle('active', scanModeOn);
  if(scanModeOn) {
    status.style.display = 'flex';
    input.placeholder = 'چاوەڕوانی سکانی بارکۆدە...';
    input.focus();
    toast('دۆخی سکانەر چالاککرا', 'success');
  } else {
    status.style.display = 'none';
    input.placeholder = 'گەڕان بۆ زیادکردنی کاڵا بۆ فرۆشتن...';
  }
}

function playScanBeep(success) {
  try {
    const ctx = new (window.AudioContext||window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.value = success ? 1500 : 260;
    gain.gain.setValueAtTime(0.16, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (success?0.12:0.22));
    osc.start();
    osc.stop(ctx.currentTime + (success?0.12:0.22));
    if(!success && navigator.vibrate) navigator.vibrate(120);
  } catch(e) {}
}

function flashSaleSearch(success) {
  const input = document.getElementById('quickSaleSearch');
  input.classList.remove('scan-flash-success','scan-flash-error');
  void input.offsetWidth;
  input.classList.add(success ? 'scan-flash-success' : 'scan-flash-error');
  setTimeout(()=>input.classList.remove('scan-flash-success','scan-flash-error'), 350);
}

function handleSaleSearchKeydown(e) {
  if(e.key !== 'Enter') return;
  const raw = e.target.value.trim();
  if(!raw) return;

  // تەنها ئەگەر شێوازەکە وەک بارکۆد بێت کار دەکات، ئەگینا وەک گەڕانی ئاسایی بەجێدەهێڵرێت
  const isBarcodeLike = /^[0-9A-Za-z\-]{4,}$/.test(raw) && /\d/.test(raw);
  if(!isBarcodeLike) return;

  e.preventDefault();
  const product = CACHE.products.find(p => p.barcode === raw);

  if(!product) {
    flashSaleSearch(false);
    playScanBeep(false);
    toast('بارکۆد نەدۆزرایەوە: ' + raw, 'error');
  } else if(product.qty <= 0) {
    flashSaleSearch(false);
    playScanBeep(false);
    toast('کاڵا لە کۆگا نەماوە: ' + product.name, 'error');
  } else {
    const added = addToCart(product.id, true);
    if(added) {
      flashSaleSearch(true);
      playScanBeep(true);
      toast('✓ ' + product.name + ' زیادکرا', 'success');
    } else {
      flashSaleSearch(false);
      playScanBeep(false);
      toast('⚠ زیاتر لە بڕی بەردەست هەڵناگیرێت: ' + product.name + ' (' + product.qty + ' دانە بەردەستە)', 'error');
    }
  }
  e.target.value = '';
  applySaleFilters();
  if(scanModeOn) e.target.focus();
}

document.addEventListener('click', function(e) {
  if(!scanModeOn) return;
  if(getCurrentPage() !== 'sales') return;
  if(e.target.closest('.modal-overlay.open')) return;
  const input = document.getElementById('quickSaleSearch');
  if(input && document.activeElement !== input) {
    setTimeout(()=>input.focus(), 60);
  }
});

function updateSaleCardUI(id) {
  const card = document.querySelector(`.sale-product-card[data-id="${id}"]`);
  if(!card) return;
  const inCart = saleCart.find(c=>c.id===id);
  card.classList.toggle('in-cart', !!inCart);
  const qtyContainer = document.getElementById('qtyC-'+id);
  const p = DB.get('products').find(x=>x.id===id);
  if(qtyContainer && p) qtyContainer.innerHTML = buildQtyControlsHTML(p);
  const stockEl = document.getElementById('stock-'+id);
  if(stockEl && p) stockEl.textContent = p.qty;
}


function syncSaleGrid() {
  populateQuickSaleCategories();
  applySaleFilters(true);
}

function updateSaleStickyBar() {
  const bar = document.getElementById('saleStickyBar');
  if(!saleCart.length) { bar.style.display='none'; return; }
  bar.style.display='flex';
  const total = saleCart.reduce((a,i)=>a+i.unitPrice*i.qty,0);
  const qty = saleCart.reduce((a,i)=>a+i.qty,0);
  document.getElementById('saleStickyCount').textContent = qty + ' کاڵا';
  document.getElementById('saleStickyTotal').textContent = fmt(total);
}

function setSalePeriod(el) {
  document.querySelectorAll('#salePeriodTabs .period-tab').forEach(t=>t.classList.remove('active'));
  el.classList.add('active');
  salePeriod = el.dataset.p;
  renderSales();
}
let openSaleGroups = new Set();

function toggleSaleGroup(gid) {
  if(openSaleGroups.has(gid)) openSaleGroups.delete(gid);
  else openSaleGroups.add(gid);
  renderSalesTableOnly();
}
function groupSalesRows(list) {
  const map = {};
  list.forEach(s => {
    const gid = s.saleGroupId || s.id;
    if(!map[gid]) map[gid] = [];
    map[gid].push(s);
  });
  return Object.entries(map)
    .map(([gid, items]) => ({ gid, items }))
    .sort((a,b)=> new Date(b.items[0].createdAt) - new Date(a.items[0].createdAt));
}

function printGroupReceipt(gid) {
  const items = DB.get('sales').filter(s => (s.saleGroupId||s.id) === gid && !s.returned);
  if(!items.length) { toast('هەموو کاڵاکانی ئەم پسووڵەیە گەڕاونەتەوە','error'); return; }
  const total = items.reduce((a,s)=>a+s.total,0);
  printReceipt(items.map(s=>({
    product_name: s.productName, qty: s.qty, unit_price: s.unitPrice, total: s.total, profit: s.profit
  })), total);
}

function printGroupA4(gid) {
  const items = DB.get('sales').filter(s => (s.saleGroupId||s.id) === gid && !s.returned);
  if(!items.length) { toast('هەموو کاڵاکانی ئەم پسووڵەیە گەڕاونەتەوە','error'); return; }
  openA4InvoiceModal(items.map(s=>({
    id: s.id, product_name: s.productName, qty: s.qty, unit_price: s.unitPrice, buy_price: s.buyPrice,
    customerName: s.customerName, customerPhone: s.customerPhone, warranty: s.warranty, invoiceNotes: s.invoiceNotes
  })), {});
}
function renderSales() {
  syncSaleGrid();
  renderSalesTableOnly();
}

function renderSalesTableOnly() {
  const sales = DB.get('sales');
  const filtered = sales.filter(s=>isInPeriod(s.createdAt,salePeriod));
  const q = document.getElementById('saleSearch').value.toLowerCase();
  const shown = filtered.filter(s=>!q||s.productName.toLowerCase().includes(q));
  const active = filtered.filter(s=>!s.returned);
  const totalRev = active.reduce((a,s)=>a+s.total,0);
  const totalProf = active.reduce((a,s)=>a+(s.profit||0),0);
  const totalQty = active.reduce((a,s)=>a+s.qty,0);
  document.getElementById('saleStats').innerHTML = `
	<div class="stat-card green"><div class="stat-icon"><i class="ti ti-cash"></i></div><div class="stat-value text-mono" style="font-size:20px">${fmtN(totalRev)}</div><div class="stat-label">کۆی فرۆشتن</div></div>
	<div class="stat-card purple"><div class="stat-icon"><i class="ti ti-shopping-cart"></i></div><div class="stat-value text-mono">${active.length}</div><div class="stat-label">ژمارەی فرۆشتن</div></div>
	<div class="stat-card yellow"><div class="stat-icon"><i class="ti ti-package"></i></div><div class="stat-value text-mono">${fmtN(totalQty)}</div><div class="stat-label">کۆی کاڵای فرۆشراو</div></div>`;

  const body = document.getElementById('saleBody');
  const groups = groupSalesRows(shown);

  paintList(body, groups, (g, gi) => {
    const items = g.items;
const isMulti = items.length > 1;
const isOpen = openSaleGroups.has(g.gid);
const activeItems = items.filter(s=>!s.returned);
const groupTotal = activeItems.reduce((a,s)=>a+s.total,0);
const groupProfit = activeItems.reduce((a,s)=>a+(s.profit||0),0);
const groupQty = activeItems.reduce((a,s)=>a+s.qty,0);
const anyReturned = items.some(s=>s.returned);
const allReturned = items.every(s=>s.returned);
const first = items[0];

    const headerRow = `
      <tr style="${allReturned?'opacity:0.5':''}${isMulti?';cursor:pointer':''}" ${isMulti?`onclick="toggleSaleGroup('${g.gid}')"`:''}>
        <td data-label="#" class="td-muted">${gi+1}</td>
        <td data-label="کاڵا">
          ${isMulti ? `<i class="ti ti-chevron-${isOpen?'down':'left'}" style="margin-left:6px;color:var(--text3)"></i>` : ''}
          <b>${isMulti ? `پسووڵە (${items.length} کاڵا)` : first.productName}</b>
          ${anyReturned ? '<span class="badge badge-red">گەڕاوەتەوە</span>' : ''}
          ${!isMulti ? `<div class="td-muted" style="font-size:11.5px">${(()=>{const p=DB.get('products').find(x=>x.id===first.productId);return p&&p.model?p.model:'';})()}</div>` : ''}
        </td>
        <td data-label="بڕ" class="td-muted">${groupQty}</td>
        <td data-label="نرخی یەکە" class="text-mono td-muted">${isMulti ? '—' : fmt(first.unitPrice)}</td>
        <td data-label="کۆی نرخ" class="text-mono fw-700 color-primary">${fmt(groupTotal)}</td>
        <td data-label="کارمەند" class="td-muted">${first.createdBy||'—'}</td>
        <td data-label="بەروار" class="td-muted">${dateStr(first.createdAt)}</td>
        <td data-label="کردار">
          <div style="display:flex;gap:6px" onclick="event.stopPropagation()">
            <button class="btn btn-ghost btn-sm btn-icon" onclick="printGroupReceipt('${g.gid}')" title="چاپی خێرا">
              <i class="ti ti-printer"></i>
            </button>
            <button class="btn btn-ghost btn-sm" onclick="printGroupA4('${g.gid}')" title="وەصڵی A4" style="padding:6px 10px">
              <i class="ti ti-file-invoice"></i> A4
            </button>
            ${!isMulti && !first.returned ? `<button class="btn btn-danger btn-sm" onclick="returnSale('${first.id}')">گەڕاندنەوە</button>` : ''}
          </div>
        </td>
      </tr>`;
    if(!isMulti || !isOpen) return headerRow;

const detailRows = items.map(s => `
      <tr style="background:var(--bg);${s.returned?'opacity:0.5':''}">
        <td data-label="#"></td>
        <td data-label="کاڵا" style="padding-right:24px">↳ ${s.productName} ${s.returned?'<span class="badge badge-red">گەڕاوەتەوە</span>':''}
          <div class="td-muted" style="font-size:11.5px">${(()=>{const p=DB.get('products').find(x=>x.id===s.productId);return p&&p.model?p.model:'';})()}</div>
        </td>
        <td data-label="بڕ" class="td-muted">${s.qty}</td>
        <td data-label="نرخی یەکە" class="text-mono td-muted">${fmt(s.unitPrice)}</td>
        <td data-label="کۆی نرخ" class="text-mono">${fmt(s.total)}</td>
        <td data-label="کارمەند" class="td-muted">${s.createdBy||'—'}</td>
        <td data-label="بەروار" class="td-muted">${dateStr(s.createdAt)}</td>
        <td data-label="کردار">
          <div style="display:flex;gap:6px">
            ${!s.returned ? `<button class="btn btn-danger btn-sm" onclick="returnSale('${s.id}')">گەڕاندنەوە</button>` : ''}
          </div>
        </td>
      </tr>`).join('');
    return headerRow + detailRows;
  }, { empty: '<tr><td colspan="8"><div class="empty-state"><i class="ti ti-shopping-cart"></i><p>هیچ فرۆشتنێک نیە</p></div></td></tr>' });
}


function openSaleModal() {
  saleCart = [];
  document.getElementById('saleProductSearch').value = '';
  renderSaleProducts();
  renderSaleCart();
  openModal('saleModal');
}
function filterSaleProducts() { renderSaleProducts(); }
function renderSaleProducts() {
  const q = document.getElementById('saleProductSearch').value.toLowerCase();
  const products = DB.get('products').filter(p=>p.qty>0&&(!q||p.name.toLowerCase().includes(q)||p.brand.toLowerCase().includes(q)));
  const el = document.getElementById('saleProductList');
  el.innerHTML = products.slice(0,10).map(p=>{
	const inCart = saleCart.find(c=>c.id===p.id);
	return `<div class="product-pick-item ${inCart?'selected':''}" onclick="addToCart('${p.id}')">
	  <div><div style="font-size:13px;font-weight:600">${p.name}</div><div style="font-size:11.5px;color:var(--text2)">${p.brand} — ${fmt(p.sellPrice)}</div></div>
	  <div style="display:flex;align-items:center;gap:8px">
		<span class="badge badge-blue">${p.qty} بەردەست</span>
		${inCart?`<i class="ti ti-check color-green" style="font-size:18px"></i>`:''}
	  </div>
	</div>`;
  }).join('') || '<div style="padding:14px;text-align:center;color:var(--text3);font-size:13px">هیچ کاڵایەک نەدۆزرایەوە</div>';
}
function addToCart(id, silent) {
  const p = DB.get('products').find(x=>x.id===id);
  if(!p) return false;
  const ex = saleCart.find(c=>c.id===id);
  if(ex) {
    if(ex.qty<p.qty) { ex.qty++; }
    else { if(!silent) toast('کاڵا بەسەر چووە','error'); return false; }
  }
  else saleCart.push({id, name:p.name, model:p.model||'', qty:1, unitPrice:p.sellPrice, buyPrice:p.buyPrice, maxQty:p.qty});
  updateSaleCardUI(id); updateSaleStickyBar();
  return true;
}
function renderSaleCart() {
  const c = document.getElementById('saleCart');
  if(!saleCart.length) { c.innerHTML=''; document.getElementById('saleTotalBox').style.display='none'; return; }
  c.innerHTML = saleCart.map(item=>`
	<div class="cart-item">
	  <div class="cart-item-name">${item.name}</div>
	  <div class="cart-qty-ctrl">
		<div class="qty-btn" onclick="adjustCart('${item.id}',-1)"><i class="ti ti-minus"></i></div>
		<div class="qty-display">${item.qty}</div>
		<div class="qty-btn" onclick="adjustCart('${item.id}',1)"><i class="ti ti-plus"></i></div>
	  </div>
	  <div class="text-mono" style="font-size:13px;min-width:100px;text-align:left">${fmt(item.unitPrice*item.qty)}</div>
	  <div class="qty-btn" onclick="removeFromCart('${item.id}')" style="color:var(--danger)"><i class="ti ti-x"></i></div>
	</div>`).join('');
  const total = saleCart.reduce((a,i)=>a+i.unitPrice*i.qty,0);
  const profit = saleCart.reduce((a,i)=>a+(i.unitPrice-i.buyPrice)*i.qty,0);
  const totalQty = saleCart.reduce((a,i)=>a+i.qty,0);
  document.getElementById('saleTotalBox').style.display='block';
  document.getElementById('saleTotalVal').textContent = fmtN(total) + ' د.ع';
  document.getElementById('saleProfitVal').textContent = fmtN(profit) + ' د.ع';
  document.getElementById('saleTotalQty').textContent = totalQty;
}
function adjustCart(id, delta) {
  const item = saleCart.find(c=>c.id===id);
  if(!item) return;
  const newQty = item.qty + delta;
  if(newQty <= 0) { removeFromCart(id); return; }
  item.qty = Math.min(newQty, item.maxQty);
  updateSaleCardUI(id); updateSaleStickyBar();
}


function removeFromCart(id) {
  saleCart = saleCart.filter(c=>c.id!==id);
  updateSaleCardUI(id); updateSaleStickyBar();
}


function saleErrorText(err) {
  const m = err.message || String(err);
  let x;
  if((x = m.match(/stock:(.*):(\d+)/))) return `لە «${escText(x[1])}» تەنها ${x[2]} دانە ماوە`;
  if((x = m.match(/missing:(.*)/))) return `«${escText(x[1])}» لە کۆگا سڕاوەتەوە`;
  if(/denied/.test(m)) return 'دەسەڵاتت نیە بۆ ئەم کردارە';
  if(/edit_invoice/.test(m)) return 'ئەم فرۆشتنە هی وەصڵێکە — نرخەکە لە بەشی وەصڵ بگۆڕە';
  if(/debt_name/.test(m)) return 'بۆ تۆمارکردنی قەرز ناوی کڕیار بنووسە';
  if(/debt_paid/.test(m)) return 'کڕیار پارەی بۆ قەرزی ئەم وەصڵە داوەتەوە — سەرەتا قەرزەکە لە بەشی قەرزەکان بسڕەوە';
  if(/^rate$/.test(m)) return 'نرخی دۆلار بنووسە';
  if(isNetError(err)) return 'ئینتەرنێت نییە';
  return m;
}

async function completeSale() {
  if(!can('sales','add')) { toast('دەسەڵاتت نیە بۆ فرۆشتن','error'); return; }
  if(!saleCart.length) { toast('تکایە کاڵایەک هەڵبژێرە','error'); return; }
  const btn = document.getElementById('saleCompleteBtn');
  if(btn.disabled) return;
  btn.disabled = true;
  try {
    const cart = saleCart.map(i => ({ ...i, saleId: crypto.randomUUID() }));
    const now = new Date().toISOString();
    const sale = {
      group_id: crypto.randomUUID(), created_at: now, created_by: currentUser?.name || null,
      items: cart.map(i => ({ id: i.saleId, product_id: i.id, name: i.name, qty: i.qty, unit_price: i.unitPrice }))
    };

    let offline = !isOnline;
    if(!offline) {
      const { error } = await sb.rpc('app_sell', { p: sale });
      if(error) {
        if(!isNetError(error)) throw error;
        offline = true; // هەمان group_id دووبارە تۆمار ناکرێت، تەنانەت ئەگەر داواکارییەکە گەیشتبێت
      }
    }
    if(offline) await addToSyncQueue({ type: 'rpc', fn: 'app_sell', args: { p: sale, p_force: true } });

    const rows = cart.map(i => ({
      id: i.saleId, saleGroupId: sale.group_id, productId: i.id, productName: i.name, productModel: i.model || '',
      unitPrice: i.unitPrice, buyPrice: i.buyPrice, qty: i.qty, total: i.unitPrice * i.qty,
      profit: canCost() ? (i.unitPrice - i.buyPrice) * i.qty : 0, returned: false,
      customerName: '', customerPhone: '', warranty: '', invoiceNotes: '', createdBy: sale.created_by, createdAt: now
    }));
    CACHE.sales = [...rows, ...CACHE.sales];
    cart.forEach(i => {
      const p = CACHE.products.find(x => x.id === i.id);
      if(p) p.qty = Math.max(0, p.qty - i.qty);
    });
    idbPutAll('sales', rows);
    idbPutAll('products', CACHE.products);

    const total = rows.reduce((a, r) => a + r.total, 0);
    toast(offline ? 'ئۆفلاین — فرۆشتن پاشەکەوتکرا و کاتێک ئینتەرنێت گەڕایەوە دەنێردرێت' : `فرۆشتن تۆمارکرا — کۆی: ${fmt(total)}`, offline ? 'info' : 'success');
    if(SETTINGS.auto_print) printReceipt(rows.map(r => ({ product_name: r.productName, qty: r.qty, unit_price: r.unitPrice, total: r.total })), total);
    saleCart = [];
    updateSaleStickyBar();
    renderSales();
    buildNotifications();
  } catch(err) {
    console.error(err);
    toast('فرۆشتن تۆمار نەکرا: ' + saleErrorText(err), 'error');
    // بڕی نوێی کۆگا وەربگرە و سەبەتەکە لەگەڵی بگونجێنە
    await reloadTable('products');
    saleCart.forEach(i => { i.maxQty = CACHE.products.find(p => p.id === i.id)?.qty || 0; i.qty = Math.min(i.qty, i.maxQty); });
    saleCart = saleCart.filter(i => i.qty > 0);
    syncSaleGrid(); updateSaleStickyBar();
  } finally {
    btn.disabled = false;
  }
}
async function returnSale(id) {
  if(!can('sales','edit')) { toast('دەسەڵاتت نیە بۆ گەڕاندنەوە','error'); return; }
  const s = DB.get('sales').find(x=>x.id===id);
  if(!s) return;
  if(!confirm(`دڵنیایت لە گەڕاندنەوەی "${s.productName}"؟ کاڵاکە دەگەڕێتەوە دوکان.${s.invoiceId ? ' ئەگەر قەرزی هەبێت، قەرزەکەش کەم دەبێتەوە.' : ''}`)) return;
  try {
    const { data, error } = await sb.rpc('app_return_sale', { p_id: id });
    if(error) throw error;
    await loadAllData();
    toast(data === 'ok' ? 'کاڵاکە گەڕایەوە دوکان و نوێ کرایەوە' : 'ئەم فرۆشتنە پێشتر گەڕێندراوەتەوە', data === 'ok' ? 'success' : 'info');
    renderSales(); renderInventory(); renderDashboard();
  } catch(err) {
    console.error(err);
    toast('کێشە لە گەڕاندنەوە: ' + saleErrorText(err), 'error');
  }
}


// ══════════════════════════════════════════
//  REPAIRS
// ══════════════════════════════════════════
let editRepairId = null;
function renderRepairs() {
  const repairs = DB.get('repairs');
  const pending = repairs.filter(r=>!['completed','delivered'].includes(r.status)).length;
  const completed = repairs.filter(r=>r.status==='completed'||r.status==='delivered').length;
  const revenue = repairs.filter(isRepairDone).reduce((a,r)=>a+(parseFloat(r.cost)||0),0);
  document.getElementById('repairStats').innerHTML = `
	<div class="stat-card yellow"><div class="stat-icon"><i class="ti ti-clock"></i></div><div class="stat-value text-mono">${pending}</div><div class="stat-label">چاکسازی چاوەڕوان</div></div>
	<div class="stat-card green"><div class="stat-icon"><i class="ti ti-circle-check"></i></div><div class="stat-value text-mono">${completed}</div><div class="stat-label">تەواوبووەکان</div></div>
	<div class="stat-card purple"><div class="stat-icon"><i class="ti ti-tool"></i></div><div class="stat-value text-mono">${repairs.length}</div><div class="stat-label">کۆی چاکسازییەکان</div></div>
	<div class="stat-card blue"><div class="stat-icon"><i class="ti ti-cash"></i></div><div class="stat-value text-mono" style="font-size:20px">${fmtN(revenue)}</div><div class="stat-label">داهاتی چاکسازی</div></div>`;

  const q = document.getElementById('repairSearch').value.toLowerCase();
  const sf = document.getElementById('repairStatusFilter').value;
  const filtered = repairs.filter(r=>(!q||(r.customerName+r.device+r.phone).toLowerCase().includes(q))&&(!sf||r.status===sf));
  const sorted = [...filtered].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  const body = document.getElementById('repairBody');

  paintList(body, sorted, (r,i)=>`<tr>
<td data-label="وێنە">${r.imageUrl ? `<img src="${r.imageUrl}" loading="lazy" decoding="async" style="width:${SETTINGS.image_size||40}px;height:${SETTINGS.image_size||40}px;border-radius:8px;object-fit:cover;cursor:pointer" onclick="showFullscreenImage('${r.imageUrl}')">` : `<i class="ti ti-photo" style="color:var(--text3);font-size:20px"></i>`}</td>
  <td data-label="#" class="td-muted">${i+1}</td>
  <td data-label="کڕیار"><b>${r.customerName}</b></td>
  <td data-label="ژمارە" class="td-muted">${r.phone}</td>
  <td data-label="ئامێر">${r.device} <span class="td-muted">(${r.deviceType})</span></td>
  <td data-label="کێشە" class="td-muted" style="max-width:150px;overflow:hidden;text-overflow:ellipsis">${r.problem}</td>
  <td data-label="هزینە" class="text-mono color-primary">${fmt(r.cost)}</td>
  <td data-label="ستاتوس">${repairStatusBadge(r.status)}</td>
  <td data-label="بەروار" class="td-muted">${dateStr(r.createdAt)}</td>
  <td data-label="کردار">
<div style="display:flex;gap:6px">
<button class="btn btn-ghost btn-sm btn-icon" onclick="whatsappRepair('${r.id}')" title="WhatsApp"><i class="ti ti-brand-whatsapp" style="color:#25D366"></i></button>
  <button class="btn btn-ghost btn-sm btn-icon" onclick="viewRepair('${r.id}')"><i class="ti ti-eye"></i></button>
  <button class="btn btn-ghost btn-sm btn-icon" onclick="printRepair('${r.id}')" title="چاپکردن"><i class="ti ti-printer"></i></button>
  <button class="btn btn-ghost btn-sm btn-icon" onclick="editRepair('${r.id}')"><i class="ti ti-edit"></i></button>
  <button class="btn btn-danger btn-sm btn-icon" onclick="deleteRepair('${r.id}')"><i class="ti ti-trash"></i></button>
  
</div>

  </td>
</tr>`, { empty: `<tr><td colspan="9"><div class="empty-state"><i class="ti ti-tool"></i><p>هیچ چاکسازییەک نیە</p></div></td></tr>` });
}
function openRepairModal(id) {
  editRepairId = id||null;
  document.getElementById('repairModalTitle').textContent = id ? 'دەستکاریکردنی چاکسازی' : 'چاکسازی نوێ';
  if(id) {
	const r = DB.get('repairs').find(x=>x.id===id);
	if(r) { document.getElementById('rName').value=r.customerName; document.getElementById('rPhone').value=r.phone; document.getElementById('rDevice').value=r.device; document.getElementById('rDeviceType').value=r.deviceType; document.getElementById('rProblem').value=r.problem; document.getElementById('rCost').value=r.cost||''; document.getElementById('rStatus').value=r.status; document.getElementById('rNotes').value=r.notes||''; }
  } else { ['rName','rPhone','rDevice','rProblem','rCost','rNotes'].forEach(x=>document.getElementById(x).value=''); document.getElementById('rStatus').value='received'; }
  openModal('repairModal');
}
function editRepair(id) { openRepairModal(id); }
async function saveRepair() {
  if(!can('repairs', editRepairId ? 'edit' : 'add')) { toast('دەسەڵاتت نیە بۆ ئەم کردارە','error'); return; }
  const name=document.getElementById('rName').value.trim();
  const phone=document.getElementById('rPhone').value.trim();
  const device=document.getElementById('rDevice').value.trim();
  const problem=document.getElementById('rProblem').value.trim();
  if(!name||!phone||!device||!problem) { toast('تکایە خانەی پێویستەکان پڕبکەرەوە','error'); return; }

  let image_url = editRepairId ? (DB.get('repairs').find(x=>x.id===editRepairId)?.imageUrl || null) : null;
  const btn = document.getElementById('rSaveBtn');
  btn.disabled = true;
  try {
  if(selectedImageFile.repair) image_url = await uploadImageToSupabase(selectedImageFile.repair, 'repairs');
  else if(window._removedExistingImage_repair) image_url = null;
  const data = {
    customer_name: name, phone, device, device_type: document.getElementById('rDeviceType').value,
    problem, cost: parseFloat(document.getElementById('rCost').value)||0,
    status: document.getElementById('rStatus').value, notes: document.getElementById('rNotes').value,
    image_url
  };
    if(editRepairId) {
      const idx = CACHE.repairs.findIndex(r=>r.id===editRepairId);
      if(idx>-1) { CACHE.repairs[idx] = { ...CACHE.repairs[idx], customerName:name, phone, device, deviceType:data.device_type, problem, cost:data.cost, status:data.status, notes:data.notes, imageUrl:image_url }; renderRepairs(); }
      const { error } = await sb.from('repairs').update(data).eq('id', editRepairId);
      if(error) throw error;
      toast('چاکسازیەکە نوێ کرایەوە','success');
    } else {
      const { data: inserted, error } = await sb.from('repairs').insert({...data, created_by: currentUser?.name || null}).select().single();
      if(error) throw error;
      CACHE.repairs.unshift(repairFromDb(inserted));
      renderRepairs();
      toast('چاکسازی نوێ زیادکرا','success');
    }
    closeModal('repairModal'); buildNotifications();
    reloadTable('repairs');
  } catch(err) {
    console.error(err);
    toast('کێشە ڕوویدا: ' + (err.message||err), 'error');
  } finally {
    btn.disabled = false;
  }
}

async function deleteRepair(id) {
  if(!can('repairs','delete')) { toast('دەسەڵاتت نیە بۆ سڕینەوە','error'); return; }
  if(!confirm('دڵنیایت لە سڕینەوەی ئەم چاکسازییە؟')) return;
  const backup = CACHE.repairs.find(r=>r.id===id);
  CACHE.repairs = CACHE.repairs.filter(r=>r.id!==id);
  renderRepairs();
  try {
    const { error } = await sb.from('repairs').delete().eq('id', id);
    if(error) throw error;
    toast('چاکسازیەکە سڕایەوە','info'); buildNotifications();
    reloadTable('repairs');
  } catch(err) {
    toast('کێشە لە سڕینەوە: ' + (err.message||err), 'error');
    if(backup) { CACHE.repairs.unshift(backup); renderRepairs(); }
  }
}

function viewRepair(id) {
  const r = DB.get('repairs').find(x=>x.id===id);
  if(!r) return;
  const steps = ['received','under_repair','waiting_parts','completed','delivered'];
  const stepLabels = ['وەرگیراو','لەژێر چاکسازی','چاوەڕوانی پارچە','تەواوبوو','دراوەتەوە'];
  const stepIcons = ['ti-inbox','ti-tool','ti-clock','ti-circle-check','ti-package-export'];
  const curIdx = steps.indexOf(r.status);
  document.getElementById('repairDetailBody').innerHTML = `
	<div style="display:grid;gap:10px;margin-bottom:20px">
	  <div style="display:flex;gap:10px">
		<div style="flex:1;background:var(--card);border:1px solid var(--card-border);border-radius:10px;padding:12px">
		  <div style="font-size:11px;color:var(--text3);margin-bottom:4px">کڕیار</div>
		  <div style="font-weight:700">${r.customerName}</div>
		  <div style="font-size:12px;color:var(--text2)">${r.phone}</div>
		</div>
		<div style="flex:1;background:var(--card);border:1px solid var(--card-border);border-radius:10px;padding:12px">
		  <div style="font-size:11px;color:var(--text3);margin-bottom:4px">ئامێر</div>
		  <div style="font-weight:700">${r.device}</div>
		  <div style="font-size:12px;color:var(--text2)">${r.deviceType}</div>
		</div>
	  </div>
	  <div style="background:var(--card);border:1px solid var(--card-border);border-radius:10px;padding:12px">
		<div style="font-size:11px;color:var(--text3);margin-bottom:4px">کێشە</div>
		<div style="font-size:13px">${r.problem}</div>
	  </div>
	  ${r.notes?`<div style="background:var(--card);border:1px solid var(--card-border);border-radius:10px;padding:12px"><div style="font-size:11px;color:var(--text3);margin-bottom:4px">تێبینی</div><div style="font-size:13px">${r.notes}</div></div>`:''}
	  <div style="display:flex;gap:10px">
		<div style="flex:1;background:var(--primary-light);border:1px solid rgba(108,99,255,0.2);border-radius:10px;padding:12px;text-align:center">
		  <div style="font-size:11px;color:var(--text2);margin-bottom:4px">هزینە</div>
		  <div class="text-mono" style="font-weight:700;color:var(--primary)">${fmt(r.cost)}</div>
		</div>
		<div style="flex:1;background:var(--card);border:1px solid var(--card-border);border-radius:10px;padding:12px;text-align:center">
		  <div style="font-size:11px;color:var(--text2);margin-bottom:4px">بەروار</div>
		  <div style="font-weight:600;font-size:13px">${dateStr(r.createdAt)}</div>
		</div>
	  </div>
	</div>
	<div style="font-size:13px;font-weight:600;margin-bottom:12px">ستاتوسی چاکسازی</div>
	<div class="status-steps">
	  ${steps.map((s,i)=>`
		<div class="status-step ${i<curIdx?'done':i===curIdx?'current':''}" onclick="updateRepairStatus('${r.id}','${s}')">
		  <div class="step-dot"><i class="ti ${stepIcons[i]}"></i></div>
		  <div class="step-label">${stepLabels[i]}</div>
		</div>`).join('')}
	</div>`;
  openModal('repairDetailModal');
}
async function updateRepairStatus(id, status) {
  try {
	const { error } = await sb.from('repairs').update({ status }).eq('id', id);
	if(error) throw error;
	await loadAllData();
	toast('ستاتوسەکە نوێ کرایەوە','success');
	viewRepair(id); renderRepairs(); buildNotifications();
  } catch(err) {
	console.error(err);
	toast('کێشە لە نوێکردنەوەی ستاتوس: ' + (err.message||err), 'error');
  }
}

// ══════════════════════════════════════════
//  DEBTS
// ══════════════════════════════════════════
let editDebtId = null;
let payDebtId = null;

function debtRemaining(d) { return Math.max(0, d.amount - d.paidAmount); }

function renderDebts() {
  const debts = DB.get('debts');
  const pending = debts.filter(d=>d.status==='pending');
  const totalPending = pending.reduce((a,d)=>a+debtRemaining(d),0);
  const totalPaid = debts.reduce((a,d)=>a+d.paidAmount,0);
  const overdue = pending.filter(isOverdue).length;

  document.getElementById('debtStats').innerHTML = `
	<div class="stat-card red"><div class="stat-icon"><i class="ti ti-credit-card"></i></div><div class="stat-value text-mono" style="font-size:18px">${fmtN(totalPending)}</div><div class="stat-label">کۆی قەرزی چاوەڕوان</div></div>
	<div class="stat-card green"><div class="stat-icon"><i class="ti ti-cash"></i></div><div class="stat-value text-mono" style="font-size:18px">${fmtN(totalPaid)}</div><div class="stat-label">کۆی دراوەتەوە</div></div>
	<div class="stat-card purple"><div class="stat-icon"><i class="ti ti-users"></i></div><div class="stat-value text-mono">${pending.length}</div><div class="stat-label">کڕیاری قەرزدار</div></div>
	<div class="stat-card yellow"><div class="stat-icon"><i class="ti ti-alert-triangle"></i></div><div class="stat-value text-mono">${overdue}</div><div class="stat-label">بەرواری مۆڵەت تێپەڕیوو</div></div>`;

  const q = document.getElementById('debtSearch').value.toLowerCase();
  const sf = document.getElementById('debtStatusFilter').value;
  const filtered = debts.filter(d=>(!q||(d.customerName+d.phone).toLowerCase().includes(q))&&(!sf||d.status===sf));
  const sorted = [...filtered].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  const body = document.getElementById('debtBody');
  paintList(body, sorted, (d,i)=>{
	const remaining = debtRemaining(d);
	const overdueNow = isOverdue(d);
return `<tr>
  <td data-label="#" class="td-muted">${i+1}</td>
  <td data-label="کڕیار"><b>${d.customerName}</b></td>
  <td data-label="ژمارە" class="td-muted">${d.phone}</td>
  <td data-label="کۆی قەرز" class="text-mono">${fmt(d.amount)}</td>
  <td data-label="دراوەتەوە" class="text-mono color-green">${fmt(d.paidAmount)}</td>
  <td data-label="ماوە" class="text-mono color-red fw-700">${fmt(remaining)}</td>
  <td data-label="بەرواری مۆڵەت" class="td-muted">${d.dueDate ? dateStr(d.dueDate) : '—'} ${overdueNow?'<span class="badge badge-red">تێپەڕیوو</span>':''}</td>
  <td data-label="ستاتوس">${d.status==='paid' ? '<span class="badge badge-green">دراوەتەوە</span>' : '<span class="badge badge-yellow">چاوەڕوان</span>'}</td>
  <td data-label="کردار">
    <div style="display:flex;gap:6px">
    ${d.status==='pending' ? `<button class="btn btn-ghost btn-sm btn-icon" onclick="whatsappDebt('${d.id}')" title="WhatsApp"><i class="ti ti-brand-whatsapp" style="color:#25D366"></i></button>` : ''}
      ${d.status==='pending' ? `<button class="btn btn-success btn-sm" onclick="openPayDebtModal('${d.id}')">پارەدانەوە</button>` : ''}
      <button class="btn btn-danger btn-sm btn-icon" onclick="deleteDebt('${d.id}')"><i class="ti ti-trash"></i></button>
    </div>
  </td>
</tr>`;
  }, { empty: `<tr><td colspan="9"><div class="empty-state"><i class="ti ti-credit-card"></i><p>هیچ قەرزێک نیە</p></div></td></tr>` });
}

function openDebtModal() {
  editDebtId = null;
  ['dName','dPhone','dAmount','dDueDate','dNotes'].forEach(id=>document.getElementById(id).value='');
  openModal('debtModal');
}

async function saveDebt() {
  if(!can('debts','add')) { toast('دەسەڵاتت نیە بۆ ئەم کردارە','error'); return; }
  const name = document.getElementById('dName').value.trim();
  const phone = document.getElementById('dPhone').value.trim();
  const amount = parseFloat(document.getElementById('dAmount').value)||0;
  if(!name||!phone||!amount) { toast('تکایە خانەی پێویستەکان پڕبکەرەوە','error'); return; }

  const btn = document.getElementById('dSaveBtn');
  btn.disabled = true;

  const newDebt = {
    id: crypto.randomUUID(),
    customerName: name, phone, amount, paidAmount: 0,
    source: 'other',
    notes: document.getElementById('dNotes').value,
    dueDate: document.getElementById('dDueDate').value || null,
    status: 'pending',
    createdAt: new Date().toISOString(),
    createdBy: currentUser?.name || null
  };

  try {
    if(!isOnline) throw new Error('offline');

    const { data: inserted, error } = await sb.from('debts').insert({
      id: newDebt.id,
      customer_name: name, phone, amount, paid_amount: 0,
      source: 'other', notes: newDebt.notes,
      due_date: newDebt.dueDate,
      status: 'pending', created_by: newDebt.createdBy
    }).select().single();

    if(error) throw error;

    CACHE.debts.unshift(debtFromDb(inserted));
    idbPut('debts', debtFromDb(inserted));
    renderDebts();
    toast('قەرزی نوێ زیادکرا','success');
    closeModal('debtModal');
    buildNotifications();
    reloadTable('debts');

  } catch(err) {
    console.error(err);

    // ئەگەر هۆکارەکە کێشەی ئینتەرنێت/fetch بوو، بە شێوەی ئۆفلاین پاشەکەوتی بکە
    const isNetworkError = isNetError(err);

    if(isNetworkError) {
      await idbPut('debts', newDebt);
      await addToSyncQueue({
        type: 'insert', table: 'debts',
        data: {
          id: newDebt.id, customer_name: name, phone, amount, paid_amount: 0,
          source: 'other', notes: newDebt.notes, due_date: newDebt.dueDate,
          status: 'pending', created_by: newDebt.createdBy
        }
      });
      CACHE.debts.unshift(newDebt);
      renderDebts();
      toast('ئینتەرنێت نییە — قەرزەکە پاشەکەوتکرا لە مۆبایل، کاتێک ئینتەرنێت گەڕایەوە خۆکارانە sync دەکرێت', 'info');
      closeModal('debtModal');
      buildNotifications();
    } else {
      toast('کێشە ڕوویدا: ' + (err.message||err), 'error');
    }
  } finally {
    btn.disabled = false;
  }
}




// ئەگەر بەکارهێنەر لە فوڵ سکرین دەرچوو، سیستەم بە خۆکاری دووبارە نایکاتەوە
// (تەنها بە Ctrl + Enter دەکرێتەوە)
let fullscreenUserExited = false;

function setFullscreenIcon(cls) {
  const ic = document.getElementById('fullscreenIcon');
  if(ic) ic.className = cls;
}

function toggleFullscreen() {
  if(!document.fullscreenElement) {
    fullscreenUserExited = false;
    document.documentElement.requestFullscreen().catch(()=>{});
    setFullscreenIcon('ti ti-minimize');
  } else {
    fullscreenUserExited = true;
    document.exitFullscreen().catch(()=>{});
    setFullscreenIcon('ti ti-maximize');
  }
}

document.addEventListener('fullscreenchange', function() {
  if(!document.fullscreenElement) {
    fullscreenUserExited = true;
    setFullscreenIcon('ti ti-maximize');
  } else {
    setFullscreenIcon('ti ti-minimize');
  }
});

document.addEventListener('keydown', function(e) {
  if(e.key !== 'Enter') return;
  if(document.getElementById('productModal').classList.contains('open')) saveProduct();
  else if(document.getElementById('repairModal').classList.contains('open')) saveRepair();
  else if(document.getElementById('debtModal').classList.contains('open')) saveDebt();
  else if(document.getElementById('payDebtModal').classList.contains('open')) confirmPayDebt();
  else if(document.getElementById('planModal').classList.contains('open')) savePlan();
});

document.getElementById('globalSearch').addEventListener('keydown', function(e) {
  if(e.key === 'Enter') {
    const first = document.querySelector('.search-result-item');
    if(first) first.click();
  }
});

document.addEventListener('keydown', function(e) {
  if(e.ctrlKey && e.key === 'f') {
    e.preventDefault();
    navigate(null, 'sales');
    setTimeout(() => document.getElementById('quickSaleSearch').focus(), 300);
  }

  if(e.ctrlKey && e.key === 'p') {
  e.preventDefault();
  navigate(null, 'plans');
  setTimeout(() => openPlanModal(), 300);
}

  if(e.ctrlKey && e.key === 'k') {
    e.preventDefault();
    navigate(null, 'inventory');
    setTimeout(() => openProductModal(), 300);
  }
  if(e.ctrlKey && e.key === 'm') {
    e.preventDefault();
    navigate(null, 'repairs');
    setTimeout(() => openRepairModal(), 300);
  }
  if(e.ctrlKey && e.key === 'q') {
    e.preventDefault();
    navigate(null, 'debts');
    setTimeout(() => openDebtModal(), 300);
  }
  if(e.ctrlKey && e.key === 'g') {
  e.preventDefault();
  document.getElementById('globalSearch').focus();
  }
if(e.ctrlKey && e.key === 'Enter') {
  e.preventDefault();
  toggleFullscreen();
}

if(e.key === 'Escape') {
  const openModals = Array.from(document.querySelectorAll('.modal-overlay.open'));
  if(openModals.length) {
    // تەنها سەرەوەترین مۆداڵ دادەخرێت (بۆ نموونە گەلەری سەر وەصڵ)
    const top = openModals[openModals.length - 1];
    if(top.id === 'barcodeScanModal') closeBarcodeScanner();
    else if(top.id === 'stocktakeModal') closeStocktakeModal();
    else closeModal(top.id);
  } else {
    if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
  }
}

});


function openPayDebtModal(id) {
  payDebtId = id;
  const d = DB.get('debts').find(x=>x.id===id);
  if(!d) return;
  const remaining = debtRemaining(d);
  document.getElementById('payDebtInfo').innerHTML = `
	<div style="background:var(--card);border:1px solid var(--card-border);border-radius:10px;padding:14px">
	  <div style="font-weight:700;margin-bottom:4px">${d.customerName}</div>
	  <div style="font-size:12px;color:var(--text2);margin-bottom:8px">${d.phone}</div>
	  <div style="display:flex;justify-content:space-between;font-size:13px">
		<span class="td-muted">کۆی قەرز:</span><span class="text-mono">${fmt(d.amount)}</span>
	  </div>
	  <div style="display:flex;justify-content:space-between;font-size:13px;margin-top:4px">
		<span class="td-muted">ماوەی پارەدانەوە:</span><span class="text-mono color-red fw-700">${fmt(remaining)}</span>
	  </div>
	</div>`;
  document.getElementById('payAmount').value = remaining;
  document.getElementById('payAmount').max = remaining;
  openModal('payDebtModal');
}

async function confirmPayDebt() {
  if(!can('debts','edit')) { toast('دەسەڵاتت نیە بۆ ئەم کردارە','error'); return; }
  const d = DB.get('debts').find(x=>x.id===payDebtId);
  if(!d) return;
  const payAmt = parseFloat(document.getElementById('payAmount').value)||0;
  const remaining = debtRemaining(d);
  if(payAmt<=0 || payAmt>remaining) { toast('بڕی پارە دروست نیە','error'); return; }

  const btn = document.getElementById('payDebtBtn');
  btn.disabled = true;
  try {
	const newStatus = payAmt >= remaining ? 'paid' : 'pending';
	const { data: res, error } = await sb.rpc('app_pay_debt', { p_id: d.id, p_amount: payAmt });
	if(error) throw error;
	if(res !== 'ok') {
	  await loadAllData(); renderDebts(); closeModal('payDebtModal');
	  toast('ئەم قەرزە لە شوێنێکی تر گۆڕدراوە — دووبارە بیپشکنە','error'); return;
	}
	toast(newStatus==='paid' ? 'قەرزەکە بە تەواوی دراوەتەوە' : 'پارەدانەوە تۆمارکرا','success');
	await loadAllData();
	closeModal('payDebtModal'); renderDebts(); buildNotifications();
  } catch(err) {
	console.error(err);
	toast('کێشە ڕوویدا: ' + (err.message||err), 'error');
  } finally {
	btn.disabled = false;
  }
}

async function deleteDebt(id) {
  if(!can('debts','delete')) { toast('دەسەڵاتت نیە بۆ سڕینەوە','error'); return; }
  if(!confirm('دڵنیایت لە سڕینەوەی ئەم قەرزە؟')) return;
  try {
	const { error } = await sb.from('debts').delete().eq('id', id);
	if(error) throw error;
	await loadAllData();
	toast('قەرزەکە سڕایەوە','info'); renderDebts(); buildNotifications();
  } catch(err) {
	console.error(err);
	toast('کێشە لە سڕینەوە: ' + (err.message||err), 'error');
  }
}

function playAlert() {
  const sound = document.getElementById('alertSound');
  sound.currentTime = 0;
  sound.play().catch(()=>{});
}

// ══════════════════════════════════════════
//  REPORTS
// ══════════════════════════════════════════
let reportPeriod = 'month';
function setReportPeriod(el) {
  document.querySelectorAll('.page#page-reports .period-tab').forEach(t=>t.classList.remove('active'));
  el.classList.add('active');
  reportPeriod = el.dataset.p;
  renderReports();
}
function renderReports() {
  const sales = DB.get('sales').filter(s=>isInPeriod(s.createdAt,reportPeriod) && !s.returned);
  const repairs = DB.get('repairs').filter(r=>isInPeriod(r.completedAt||r.createdAt,reportPeriod));
  const fin = calcFinance(reportPeriod);
  const totalProfit = fin.saleProfit, repairRev = fin.repairTotal, totalRev = fin.revenue;
  document.getElementById('reportStats').innerHTML = `
	<div class="stat-card green"><div class="stat-icon"><i class="ti ti-cash"></i></div><div class="stat-value text-mono" style="font-size:20px">${fmtN(totalRev)}</div><div class="stat-label">کۆی داهات</div></div>
	<div class="stat-card blue"><div class="stat-icon"><i class="ti ti-trending-up"></i></div><div class="stat-value text-mono" style="font-size:20px">${fmtN(totalProfit)}</div><div class="stat-label">قازانجی فرۆشتن</div></div>
	<div class="stat-card purple"><div class="stat-icon"><i class="ti ti-shopping-cart"></i></div><div class="stat-value text-mono">${sales.length}</div><div class="stat-label">ژمارەی فرۆشتن</div></div>
	<div class="stat-card yellow"><div class="stat-icon"><i class="ti ti-tool"></i></div><div class="stat-value text-mono">${fmtN(repairRev)}</div><div class="stat-label">داهاتی چاکسازی (تەواوبوو)</div></div>
	<div class="stat-card red"><div class="stat-icon"><i class="ti ti-wallet"></i></div><div class="stat-value text-mono" style="font-size:20px">${fmtN(fin.expenseTotal)}</div><div class="stat-label">خەرجی</div></div>
	<div class="stat-card ${fin.net>=0?'green':'red'}"><div class="stat-icon"><i class="ti ti-report-money"></i></div><div class="stat-value text-mono" style="font-size:20px">${fmtN(fin.net)}</div><div class="stat-label">قازانجی ڕاستەقینە</div></div>`;

  // Cat chart
  destroyChart('rptCatChart');
  const catMap = {};
  sales.forEach(s=>{ const p=DB.get('products').find(x=>x.id===s.productId); const cat=p?p.category:'تر'; catMap[cat]=(catMap[cat]||0)+s.total; });
  const catArr = Object.entries(catMap).sort((a,b)=>b[1]-a[1]);
  const gc = isDark ? {grid:'rgba(255,255,255,0.05)',text:'#5A6478'} : {grid:'rgba(0,0,0,0.06)',text:'#9AA3B5'};
  chartInstances['rptCatChart'] = new Chart(document.getElementById('rptCatChart'), {
	type:'doughnut',
	data:{ labels:catArr.map(x=>x[0])||['هیچ'], datasets:[{ data:catArr.map(x=>x[1])||[1], backgroundColor:['#6C63FF','#00D9A6','#F7B731','#FF6B6B','#38BDF8','#A78BFA','#FB923C'], borderWidth:0, hoverOffset:4 }] },
	options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{position:'bottom',labels:{color:gc.text,font:{size:11},padding:10}}} }
  });

  // Profit chart
  destroyChart('rptProfitChart');
  const days14 = Array.from({length:14},(_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);return d;});
  const dProfit = days14.map(d=>sales.filter(s=>new Date(s.createdAt).toDateString()===d.toDateString()).reduce((a,s)=>a+(s.profit||0),0));
  chartInstances['rptProfitChart'] = new Chart(document.getElementById('rptProfitChart'), {
	type:'bar',
	data:{ labels:days14.map(d=>`${d.getDate()}/${d.getMonth()+1}`), datasets:[{ data:dProfit, backgroundColor:'rgba(0,217,166,0.7)', borderRadius:5, borderSkipped:false }] },
	options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{
	  x:{grid:{display:false},ticks:{color:gc.text,font:{size:10}}},
	  y:{grid:{color:gc.grid},ticks:{color:gc.text,font:{size:10},callback:v=>fmtN(v)}}
	}}
  });

  // Sales report table
  const saleMap = {};
  sales.forEach(s=>{ if(!saleMap[s.productName]) saleMap[s.productName]={total:0,profit:0,qty:0,count:0}; saleMap[s.productName].total+=s.total; saleMap[s.productName].profit+=s.profit||0; saleMap[s.productName].qty+=s.qty; saleMap[s.productName].count++; });
  const saleArr = Object.entries(saleMap).sort((a,b)=>b[1].total-a[1].total);
  paintList(document.getElementById('rptSalesBody'), saleArr, ([name,d])=>`<tr>
	<td><b>${name}</b></td>
	<td class="text-mono color-primary">${fmt(d.total)}</td>
	<td class="text-mono color-green">${fmt(d.profit)}</td>
	<td class="td-muted">${d.count} جار</td>
  </tr>`, { step: 8, manual: true, empty: '<tr><td colspan="4"><div class="empty-state" style="padding:20px"><p>هیچ فرۆشتنێک نیە</p></div></td></tr>' });

  // Repair report table
  const sorted = [...repairs].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  paintList(document.getElementById('rptRepairBody'), sorted, r=>`<tr>
	<td><b>${r.customerName}</b></td>
	<td>${r.device}</td>
	<td class="text-mono color-primary">${fmt(r.cost)}</td>
	<td>${repairStatusBadge(r.status)}</td>
	<td class="td-muted">${dateStr(r.createdAt)}</td>
  </tr>`, { step: 8, manual: true, empty: '<tr><td colspan="5"><div class="empty-state" style="padding:20px"><p>هیچ چاکسازییەک نیە</p></div></td></tr>' });
}

// ══════════════════════════════════════════
//  RESET ALL DATA
// ══════════════════════════════════════════


function openResetAllModal() {
  document.getElementById('resetPin').value = '';
  openModal('resetAllModal');
}

async function confirmResetAll() {
  const pin = document.getElementById('resetPin').value.trim();
  if(pin.length !== 4) { toast('تکایە کۆدێکی ٤ ژمارەیی بنووسە','error'); return; }
  if(!confirm('دڵنیایت؟ ئەم کردارە هەموو داتاکان دەسڕێتەوە و ناگەڕێتەوە!')) return;

  const btn = document.getElementById('resetAllBtn');
  btn.disabled = true;
  try {
	const { data, error } = await sb.rpc('app_reset_all', { p_pin: pin });
	if(error) throw error;
	if(data !== 'ok') { toast(pinErrorText(data),'error'); return; }


	await loadAllData();
	closeModal('resetAllModal');
	toast('هەموو داتاکان سڕانەوە','success');
renderDashboard(); renderInventory(); renderSales(); renderRepairs(); renderDebts(); renderReports(); renderPlans(); renderExpenses();
	navigate(null, 'dashboard');
  } catch(err) {
	console.error(err);
	toast('کێشە لە سڕینەوە: ' + (err.message||err), 'error');
  } finally {
	btn.disabled = false;
  }
}

function updateStoreName() {
  const el = document.getElementById('sidebarStoreName');
  if(el && SETTINGS.store_name) {
    el.textContent = SETTINGS.store_name;
  }
}

// ══════════════════════════════════════════
//  INIT
// ══════════════════════════════════════════
async function init() {
  // یەکەم جار خێرا لە IndexedDB بخوێنەرەوە
  try {
    const cachedProducts = currentUser ? await idbGetAll('products') : [];
    if(cachedProducts.length) {
      CACHE.products = cachedProducts;
      CACHE.sales = await idbGetAll('sales');
      CACHE.repairs = await idbGetAll('repairs');
      CACHE.debts = await idbGetAll('debts');
      CACHE.plans = await idbGetAll('plans');
      CACHE.categories = await idbGetAll('categories');
      CACHE.expenses = await idbGetAll('expenses');
      const settingsArr = await idbGetAll('settings');
      if(settingsArr.length) SETTINGS = settingsArr[0];
            CACHE.users = await idbGetAll('users');
      if(CACHE.users.length) USERS = CACHE.users;


      updateStoreName();
      applyDesignSettings();
      renderDashboard();
      buildNotifications();
      document.getElementById('loadingOverlay').style.display = 'none';
    }
  } catch(e) { console.error('cache preload error', e); }

  if(currentUser && isOnline && !(await checkSession())) return;
  const ok = await loadAllData();
  updateStoreName();
  renderPage(getCurrentPage());
  buildNotifications();
    applyRolePermissions();
  document.getElementById('loadingOverlay').style.display = 'none';
  if (!ok) {
    toast('نەتوانرا پەیوەندی بە داتابەیس بکرێت. تکایە بەستنەوەی Supabase و خشتەکان بپشکنە.', 'error');
  } else {
    subscribeRealtime();
  }
}

const PERM_SECTIONS = ['dashboard','inventory','sales','repairs','debts','plans','expenses','reports','barcode','invoices'];
const PERM_LABELS = {dashboard:'داشبۆرد',inventory:'کاڵا',sales:'فرۆشتن',repairs:'چاکسازی',debts:'قەرزەکان',plans:'پلانەکان',expenses:'خەرجییەکان',reports:'ڕاپۆرتەکان',barcode:'بارکۆد',invoices:'دروستکردنی وەصڵ'};

function can(section, action) {
  if(!currentUser) return false;
  if(currentUser.role === 'admin') return true;
  return !!(currentUser.permissions && currentUser.permissions[section] && currentUser.permissions[section][action]);
}

function applyRolePermissions() {
  const isAdmin = currentUser && currentUser.role === 'admin';
  const settingsNav = document.querySelector('.nav-item[data-page="settings"]');
  if(settingsNav) settingsNav.style.display = isAdmin ? '' : 'none';
  const settingsCard = document.getElementById('appCard-settings');
  if(settingsCard) settingsCard.style.display = isAdmin ? '' : 'none';

  PERM_SECTIONS.forEach(sec => {
    const nav = document.querySelector('.nav-item[data-page="'+sec+'"]');
    if(nav) nav.style.display = can(sec,'view') ? '' : 'none';
    const card = document.getElementById('appCard-'+sec);
    if(card) card.style.display = can(sec,'view') ? '' : 'none';
  });
  const label = document.getElementById('sidebarUserLabel');
  if(label) {
    if(currentUser) {
      const icon = currentUser.role === 'admin' ? 'ti-shield-star' : 'ti-user';
      const roleLabel = currentUser.role === 'admin' ? 'بەڕێوەبەر' : 'کارمەند';
      label.innerHTML = `<i class="ti ${icon}" style="margin-left:4px;font-size:12px;vertical-align:-1px"></i> ${currentUser.name} (${roleLabel})`;
    } else {
      label.textContent = 'سیستەمی بەڕێوەبردن';
    }
  }

  // ✅ ئەگەر بەشی چالاک شاراوەیە، بگۆڕە بۆ یەکەم بەشی دیارە
  const activeNav = document.querySelector('.nav-item.active');
  if(activeNav && activeNav.style.display === 'none') {
    const firstVisible = document.querySelector('.sidebar-nav .nav-item:not([style*="display: none"])');
    if(firstVisible) navigate(firstVisible);
  }

  // ئەگەر داشبۆرد دووبارە دیار بووەوە، دووبارە ڕێندەری بکە بۆ نیشاندان/شاردنەوەی قازانج
  if(document.getElementById('page-dashboard')?.classList.contains('active')) {
    renderDashboard();
  }
}

let USERS = [];
let currentUser = null;

// ئەگەر پێشتر چوونەژوورەوە کراوە لەم session-دا، دیسان پینکۆد نەخوازێت
// قوفڵکردنی سکرۆڵی پاشبنەما تا پاسۆرد دەنووسرێت
(function lockScrollWhilePin(){
  const lock = document.getElementById('lockOverlay');
  if(!lock) return;
  const sync = () => {
    const visible = lock.style.display !== 'none' && getComputedStyle(lock).display !== 'none';
    document.documentElement.classList.toggle('app-locked', visible);
    if(visible) window.scrollTo(0, 0);
  };
  lock.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  lock.addEventListener('wheel', e => e.preventDefault(), { passive: false });
  new MutationObserver(sync).observe(lock, { attributes: true, attributeFilter: ['style', 'class'] });
  sync();
})();

(function restoreSession(){
  const saved = sessionStorage.getItem('ms_current_user');
  if(saved && sessionStorage.getItem('ms_token')) {
    currentUser = JSON.parse(saved);
    document.getElementById('lockOverlay').style.display = 'none';
    applyRolePermissions(); // ✅ زوو جێبەجێی بکە — پێش چوونەژوورەوەی داتا، بۆ لابردنی گلیچ
  }
})();


let pinBusy = false;
async function checkPin(val) {
  const errEl = document.getElementById('pinError');
  if(val.length < 4) { errEl.textContent = ''; return; }
  if(pinBusy) return;
  pinBusy = true;
  try {
    const { data, error } = await sb.rpc('app_login', { p_pin: val });
    if(error || data.error) {
      errEl.textContent = error ? 'پەیوەندی نییە بە سێرڤەر' : data.error === 'locked' ? PIN_ERRORS.locked : 'پینکۆد هەڵەیە';
      document.getElementById('pinInput').value = '';
      return;
    }
    sessionStorage.setItem('ms_token', data.token);
    currentUser = safeRows(data.user);
    sessionStorage.setItem('ms_current_user', JSON.stringify(currentUser));
    document.getElementById('pinInput').value = '';
    document.getElementById('lockOverlay').style.display = 'none';
    applyRolePermissions();
    try { document.documentElement.requestFullscreen().catch(()=>{}); } catch(e) {}
    await loadAllData();
    updateStoreName();
    renderPage(getCurrentPage());
    buildNotifications();
    subscribeRealtime();
    invRefresh(true);
  } finally { pinBusy = false; }
}


async function logoutUser() {
  try { await sb.rpc('app_logout'); } catch(e) {}
  sessionStorage.removeItem('ms_token');
  sessionStorage.removeItem('ms_current_user');
  currentUser = null;
  // nothing from the shop stays readable on a shared device (the unsent queue is kept)
  try {
    for(const store of IDB_STORES) if(store !== 'sync_queue') await idbClear(store);
    const unsent = invPendingGet();
    if(!unsent.upsert.length && !unsent.del.length) localStorage.removeItem(INV_LS_KEY);
  } catch(e) { console.error(e); }
  location.reload();
}


(async function preload(){
  try {
    const { data } = await sb.from('settings').select('*').eq('id',1).single();
    if(data) SETTINGS = safeRows(data);
    applyDesignSettings();
  } catch(e) { console.error('preload error', e); }
})();

// ── FAB ──
let fabOpen = false;
function toggleFab() {
  fabOpen = !fabOpen;
  document.getElementById('fabMenu').classList.toggle('open', fabOpen);
  document.getElementById('fabIcon').className = fabOpen ? 'ti ti-x' : 'ti ti-dots-vertical';
}
function fabAction(type) {
  toggleFab();
  if(type === 'help') {
    openHelpModal();
  } else if(type === 'conn') {
    const isAdmin = currentUser && currentUser.role === 'admin';
    if(isAdmin) {
      navigate(null,'settings');
      setTimeout(()=>{
        const el = document.querySelector('.settings-menu-item[data-s="info"]');
        if(el) openSettingsSection(el);
      }, 250);
    } else {
      showConnQuickStatus();
    }
  } else if(type === 'logout') {
    if(confirm('دڵنیایت لە دەرچوون؟')) logoutUser();
  }
}

function showConnQuickStatus() {
  const label = isOnline ? 'پەیوەستە ✓ — هەموو داتاکان sync دەکرێن' : 'ئۆفلاین ✗ — داتاکان کاتێک ئینتەرنێت گەڕایەوە sync دەکرێن';
  const type = isOnline ? 'success' : 'error';
  toast(label, type);
}
// داخستنی FAB کاتێک دەرەوەی کلیک دەکرێت
document.addEventListener('click', e => {
  if(fabOpen && !e.target.closest('#fabBtn') && !e.target.closest('#fabMenu')) {
    toggleFab();
  }
});
// ══════════════════════════════════════════
//  EXPENSES
// ══════════════════════════════════════════
let editExpenseId = null;
let expensePeriod = 'month';

function setExpensePeriod(el) {
  document.querySelectorAll('#expensePeriodTabs .period-tab')
    .forEach(t=>t.classList.remove('active'));
  el.classList.add('active');
  expensePeriod = el.dataset.p;
  renderExpenses();
}

function openExpenseModal(id) {
  editExpenseId = id || null;
  document.getElementById('expenseModalTitle').textContent = 
    id ? 'دەستکاریکردنی خەرجی' : 'خەرجی نوێ';
  if(id) {
    const e = (CACHE.expenses||[]).find(x=>x.id===id);
    if(e) {
      document.getElementById('exTitle').value = e.title;
      document.getElementById('exAmount').value = e.amount;
      document.getElementById('exCategory').value = e.category;
      document.getElementById('exNote').value = e.note||'';
    }
  } else {
    document.getElementById('exTitle').value = '';
    document.getElementById('exAmount').value = '';
    document.getElementById('exCategory').value = 'تر';
    document.getElementById('exNote').value = '';
  }
  openModal('expenseModal');
}

async function saveExpense() {
  if(!can('expenses', editExpenseId ? 'edit' : 'add')) { toast('دەسەڵاتت نیە بۆ ئەم کردارە','error'); return; }
  const title = document.getElementById('exTitle').value.trim();
  const amount = parseFloat(document.getElementById('exAmount').value)||0;
  const category = document.getElementById('exCategory').value;
  const note = document.getElementById('exNote').value.trim();
  if(!title||!amount) { toast('تکایە خانەی پێویستەکان پڕبکەرەوە','error'); return; }

  const btn = document.getElementById('exSaveBtn');
  btn.disabled = true;
  try {
    if(editExpenseId) {
      const { error } = await sb.from('expenses')
        .update({ title, amount, category, note })
        .eq('id', editExpenseId);
      if(error) throw error;
      toast('خەرجییەکە نوێ کرایەوە','success');
} else {
      const { error } = await sb.from('expenses')
        .insert({ title, amount, category, note, created_by: currentUser?.name || null });
      if(error) throw error;
      toast('خەرجی نوێ زیادکرا','success');
    }

    await loadAllData();
    closeModal('expenseModal');
    renderExpenses();
    renderDashboard();
  } catch(err) {
    toast('کێشە ڕوویدا: '+(err.message||err),'error');
  } finally { btn.disabled = false; }
}

async function deleteExpense(id) {
  if(!can('expenses','delete')) { toast('دەسەڵاتت نیە بۆ سڕینەوە','error'); return; }
  if(!confirm('دڵنیایت لە سڕینەوەی ئەم خەرجییە؟')) return;
  try {
    const { error } = await sb.from('expenses').delete().eq('id', id);
    if(error) throw error;
    await loadAllData();
    toast('خەرجییەکە سڕایەوە','info');
    renderExpenses();
    renderDashboard();
  } catch(err) {
    toast('کێشە: '+(err.message||err),'error');
  }
}

function renderExpenses() {
  const expenses = CACHE.expenses || [];
  const filtered = expenses.filter(e=>isInPeriod(e.createdAt, expensePeriod));
  const q = document.getElementById('expenseSearch').value.toLowerCase();
  const cat = document.getElementById('expenseCatFilter').value;
  const shown = filtered.filter(e=>
    (!q||e.title.toLowerCase().includes(q)||e.category.toLowerCase().includes(q)) &&
    (!cat||e.category===cat)
  );

  // Stats
  const fin = calcFinance(expensePeriod);
  const totalExp = fin.expenseTotal, totalRev = fin.revenue, netProfit = fin.net;

  document.getElementById('expenseStats').innerHTML = `
    <div class="stat-card red">
      <div class="stat-icon"><i class="ti ti-wallet"></i></div>
      <div class="stat-value text-mono" style="font-size:18px">${fmtN(totalExp)}</div>
      <div class="stat-label">کۆی خەرجی</div>
    </div>
    <div class="stat-card green">
      <div class="stat-icon"><i class="ti ti-cash"></i></div>
      <div class="stat-value text-mono" style="font-size:18px">${fmtN(totalRev)}</div>
      <div class="stat-label">کۆی داهات</div>
    </div>
    ${canCost() ? `<div class="stat-card ${netProfit>=0?'blue':'red'}">
      <div class="stat-icon"><i class="ti ti-trending-${netProfit>=0?'up':'down'}"></i></div>
      <div class="stat-value text-mono" style="font-size:18px">${fmtN(netProfit)}</div>
      <div class="stat-label">قازانجی ڕاستەقینە</div>
      <div class="stat-sub">فرۆشتن + چاکسازی − خەرجی</div>
    </div>` : ''}
    <div class="stat-card purple">
      <div class="stat-icon"><i class="ti ti-receipt"></i></div>
      <div class="stat-value text-mono">${filtered.length}</div>
      <div class="stat-label">ژمارەی خەرجییەکان</div>
    </div>`;

  // Charts
  destroyChart('expenseCatChart');
  destroyChart('expenseDailyChart');
  const gc = isDark ? 
    {grid:'rgba(255,255,255,0.05)',text:'#5A6478'} : 
    {grid:'rgba(0,0,0,0.06)',text:'#9AA3B5'};

  // Category chart
  const catMap = {};
  filtered.forEach(e=>{ catMap[e.category]=(catMap[e.category]||0)+e.amount; });
  const catArr = Object.entries(catMap).sort((a,b)=>b[1]-a[1]);
  chartInstances['expenseCatChart'] = new Chart(
    document.getElementById('expenseCatChart'), {
    type:'doughnut',
    data:{
      labels: catArr.map(x=>x[0])||['هیچ'],
      datasets:[{
        data: catArr.map(x=>x[1])||[1],
        backgroundColor:['#FF6B6B','#F7B731','#6C63FF','#38BDF8','#00D9A6'],
        borderWidth:0, hoverOffset:4
      }]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{legend:{position:'bottom',labels:{color:gc.text,font:{size:11},padding:10}}}
    }
  });

  // Daily chart
  const days7 = Array.from({length:7},(_,i)=>{
    const d=new Date(); d.setDate(d.getDate()-6+i);
    return { label:kuDate(d,'weekday'), date:d.toDateString() };
  });
  const dailyData = days7.map(d=>
    filtered.filter(e=>new Date(e.createdAt).toDateString()===d.date)
            .reduce((a,e)=>a+e.amount,0)
  );
  chartInstances['expenseDailyChart'] = new Chart(
    document.getElementById('expenseDailyChart'), {
    type:'bar',
    data:{
      labels: days7.map(d=>d.label),
      datasets:[{
        data: dailyData,
        backgroundColor:'rgba(255,107,107,0.7)',
        borderRadius:6, borderSkipped:false
      }]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{legend:{display:false}},
      scales:{
        x:{grid:{display:false},ticks:{color:gc.text,font:{size:10}}},
        y:{grid:{color:gc.grid},ticks:{color:gc.text,font:{size:10},
          callback:v=>fmtN(v)}}
      }
    }
  });

  // Table
  const sorted = [...shown].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  const body = document.getElementById('expenseBody');
  paintList(body, sorted, (e,i)=>`<tr>
    <td data-label="#" class="td-muted">${i+1}</td>
    <td data-label="ناو"><b>${e.title}</b></td>
    <td data-label="کاتیگۆری">
      <span class="badge badge-red">${e.category}</span>
    </td>
    <td data-label="بڕ" class="text-mono color-red fw-700">${fmt(e.amount)}</td>
    <td data-label="تێبینی" class="td-muted">${e.note||'—'}</td>
    <td data-label="بەروار" class="td-muted">${dateStr(e.createdAt)}</td>
    <td data-label="کردار">
      <div style="display:flex;gap:6px">
        <button class="btn btn-ghost btn-sm btn-icon" 
          onclick="openExpenseModal('${e.id}')">
          <i class="ti ti-edit"></i>
        </button>
        <button class="btn btn-danger btn-sm btn-icon" 
          onclick="deleteExpense('${e.id}')">
          <i class="ti ti-trash"></i>
        </button>
      </div>
    </td>
  </tr>`, { empty: `<tr><td colspan="7"><div class="empty-state">
    <i class="ti ti-wallet"></i>
    <p>هیچ خەرجییەک نیە</p>
  </div></td></tr>` });
}

function openHelpModal() {
  closeSidebar();
  // گەڕانەوە بۆ tab-ی یەکەم
  document.querySelectorAll('.help-tab').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.help-content').forEach(c=>c.style.display='none');
  document.querySelector('.help-tab[data-tab="overview"]').classList.add('active');
  document.getElementById('help-overview').style.display='block';
  openModal('helpModal');
}

function switchHelpTab(el) {
  document.querySelectorAll('.help-tab').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.help-content').forEach(c=>c.style.display='none');
  el.classList.add('active');
  document.getElementById('help-' + el.dataset.tab).style.display='block';
}

function printReceipt(items, total, isPreview) {
  const store = SETTINGS.store_name || 'Mobile Store';
  const phone = SETTINGS.receipt_phone_text || '';
  const address = SETTINGS.receipt_address_text || '';
  const now = new Date().toLocaleString('ku');
  const profit = items.reduce((a,i)=>a+i.profit,0);
  const headerText = SETTINGS.receipt_header_text || '';
  const footerText = SETTINGS.receipt_footer_text || 'سوپاس بۆ کڕینت 🙏';
  const datePos = SETTINGS.receipt_date_position || 'top';
  const showNumber = SETTINGS.receipt_show_number !== false;
  const receiptNumber = 'R-' + Date.now().toString().slice(-6);
  const paperWidth = SETTINGS.receipt_paper_width === '58' ? 260 : 320;
  const showQr = !!SETTINGS.receipt_show_qr && SETTINGS.receipt_qr_data;
  const qrImgUrl = showQr ? `https://api.qrserver.com/v1/create-qr-code/?size=100x100&margin=0&data=${encodeURIComponent(SETTINGS.receipt_qr_data)}` : '';

  const rows = items.map(i=>`
    <tr>
      <td>${i.product_name}</td>
      <td style="text-align:center">${i.qty}</td>
      <td style="text-align:left">${Number(i.unit_price).toLocaleString()}</td>
      <td style="text-align:left">${Number(i.total).toLocaleString()}</td>
    </tr>`).join('');

  const html = `
    <!DOCTYPE html>
    <html lang="ku" dir="rtl">
    <head>
      <meta charset="UTF-8">
      <meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">
      <title>پسوولە</title>
      <style>
        * { margin:0; padding:0; box-sizing:border-box; }
        body {
          font-family: 'Noto Sans Arabic', Tahoma, sans-serif;
          font-size: 13px;
          color: #000;
          padding: 20px;
          max-width: 320px;
          margin: 0 auto;
        }
        a { color:#000 !important; text-decoration:none !important; }
        .header { text-align:center; margin-bottom:16px; }
        .header h1 { font-size:18px; font-weight:900; margin-bottom:4px; letter-spacing:0.3px; }
        .header p { font-size:11px; color:#444; line-height:1.7; }
        .divider {
          border:none;
          border-top: 1px dashed #000;
          margin: 10px 0;
        }
        table { width:100%; border-collapse:collapse; }
        thead th {
          font-size:11px;
          padding: 6px 4px;
          border-bottom: 1px solid #000;
          text-align:right;
        }
        tbody td {
          padding: 7px 4px;
          font-size:12px;
          border-bottom: 1px dashed #ccc;
          vertical-align:middle;
        }
        .total-box {
          margin-top:12px;
          background:#f5f5f5;
          border-radius:6px;
          padding:10px 12px;
        }
        .total-row {
          display:flex;
          justify-content:space-between;
          padding: 4px 0;
          font-size:13px;
        }
        .total-row.main {
          font-size:15px;
          font-weight:900;
          border-top:2px solid #000;
          margin-top:6px;
          padding-top:8px;
        }
        .footer {
          text-align:center;
          margin-top:16px;
          font-size:11px;
          color:#555;
          line-height:1.8;
        }
        .footer .thanks {
          font-size:14px;
          font-weight:700;
          color:#000;
          margin-bottom:4px;
        }
        @media print {
          body { padding:10px; }
          @page { margin:8mm; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        ${headerText ? `<p style="font-size:13px;font-weight:700;margin-bottom:8px">${headerText}</p>` : ''}
        <h1>${store}</h1>
        ${phone ? `<p>${phone}</p>` : ''}
        ${address ? `<p>${address}</p>` : ''}
        ${showNumber || datePos === 'top' ? `<p style="font-size:10px;color:#888;margin-top:4px">${showNumber ? receiptNumber : ''}${showNumber && datePos==='top' ? '  •  ' : ''}${datePos === 'top' ? now : ''}</p>` : ''}
      </div>

      <hr class="divider">

      <table>
        <thead>
          <tr>
            <th>کاڵا</th>
            <th style="text-align:center">بڕ</th>
            <th style="text-align:left">نرخ</th>
            <th style="text-align:left">کۆ</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      <div class="total-box">
        <div class="total-row">
          <span>ژمارەی کاڵا:</span>
          <span>${items.reduce((a,i)=>a+i.qty,0)} دانە</span>
        </div>
        <div class="total-row main">
          <span>کۆی گشتی:</span>
          <span>${Number(total).toLocaleString()} د.ع</span>
        </div>
      </div>

      <hr class="divider">

      ${datePos === 'bottom' ? `<p style="text-align:center;font-size:10px;color:#888;margin-bottom:8px">${now}</p>` : ''}
      <div class="footer">
        <div class="thanks">${footerText}</div>
        <p>پسوولەکە بپارێزە</p>
      </div>
      ${showQr ? `<div style="text-align:center;margin-top:12px"><img src="${qrImgUrl}" style="width:64px;height:64px"></div>` : ''}


      ${isPreview ? '' : `<script>
        window.onload = function() {
          window.print();
          setTimeout(()=>window.close(), 1000);
        }
      <\/script>`}
    </body>
    </html>`;


// مۆبایل — پرینت دەکرێت بەبێ popup
if(/Mobi|Android/i.test(navigator.userAgent)) {
  const w = window.open('about:blank');
  if(w) { w.document.write(html); w.document.close(); }
  return;
}

  const blob = new Blob([html], {type: 'text/html'});
const url = URL.createObjectURL(blob);
const win = window.open(url, '_blank', 'width=400,height=600');
if(!win) {
  toast('تکایە popup بلۆکەکە غەیری چالاک بکە', 'error');
  return;
}
setTimeout(()=> URL.revokeObjectURL(url), 5000);

}

function reprintSale(id) {
  const s = DB.get('sales').find(x=>x.id===id);
  if(!s) return;
  printReceipt([{
    product_name: s.productName,
    qty: s.qty,
    unit_price: s.unitPrice,
    total: s.total,
    profit: s.profit
  }], s.total);
}
function reprintSaleA4(id) {
  const s = DB.get('sales').find(x=>x.id===id);
  if(!s) return;
  openA4InvoiceModal([{
    id: s.id,
    product_name: s.productName,
    qty: s.qty,
    unit_price: s.unitPrice,
    buy_price: s.buyPrice,
    customerName: s.customerName, customerPhone: s.customerPhone, warranty: s.warranty, invoiceNotes: s.invoiceNotes
  }], {});
}
async function toggleAutoPrint() {
  const current = SETTINGS.auto_print || false;
  const newVal = !current;
  try {
    await sb.from('settings').update({ auto_print: newVal }).eq('id',1);
    await loadAllData();
    updateAutoPrintUI();
    toast(newVal ? 'چاپکردنی ئۆتۆماتیک چالاکبوو' : 'چاپکردنی ئۆتۆماتیک ناچالاکبوو', 'info');
  } catch(err) {
    toast('کێشە: '+(err.message||err),'error');
  }
}

function updateAutoPrintUI() {
  const isOn = SETTINGS.auto_print || false;
  const toggle = document.getElementById('autoPrintToggle');
  if(toggle) toggle.classList.toggle('on', isOn);
}

function printRepair(id) {
  const r = DB.get('repairs').find(x=>x.id===id);
  if(!r) return;
  const store = SETTINGS.store_name || 'Mobile Store';
  const phone = SETTINGS.receipt_phone_text || '';
  const address = SETTINGS.receipt_address_text || '';
  const now = new Date().toLocaleString('ku');
  const headerText = SETTINGS.receipt_header_text || '';
  const footerText = SETTINGS.receipt_footer_text || 'سوپاس بۆ کڕینت';
  const datePos = SETTINGS.receipt_date_position || 'top';
  const showNumber = SETTINGS.receipt_show_number !== false;
  const receiptNumber = 'RP-' + Date.now().toString().slice(-6);
  const showQr = !!SETTINGS.receipt_show_qr && SETTINGS.receipt_qr_data;
  const qrImgUrl = showQr ? `https://api.qrserver.com/v1/create-qr-code/?size=100x100&margin=0&data=${encodeURIComponent(SETTINGS.receipt_qr_data)}` : '';

  const html = `
    <!DOCTYPE html>
    <html lang="ku" dir="rtl">
    <head>
      <meta charset="UTF-8">
      <meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">
      <title>پسووڵەی چاکسازی</title>
      <style>
        * { margin:0; padding:0; box-sizing:border-box; }
        body { font-family:'Noto Sans Arabic',Tahoma,sans-serif; font-size:13px; color:#000; padding:20px; max-width:320px; margin:0 auto; }
        a { color:#000 !important; text-decoration:none !important; }
        .header { text-align:center; margin-bottom:16px; }
        .header h1 { font-size:18px; font-weight:900; margin-bottom:4px; letter-spacing:0.3px; }
        .header p { font-size:11px; color:#444; line-height:1.7; }
        .divider { border:none; border-top:1px dashed #000; margin:10px 0; }
        .row { display:flex; justify-content:space-between; padding:7px 0; border-bottom:1px dashed #ddd; font-size:13px; }
        .row .label { color:#555; }
        .row .val { font-weight:700; }
        .footer { text-align:center; margin-top:16px; font-size:11px; color:#555; line-height:1.8; }
        .footer .thanks { font-size:14px; font-weight:700; color:#000; margin-bottom:4px; }
        @media print { body { padding:10px; } @page { margin:8mm; } }
      </style>
    </head>
    <body>
      <div class="header">
        ${headerText ? `<p style="font-size:13px;font-weight:700;margin-bottom:8px">${headerText}</p>` : ''}
        <h1>${store}</h1>
        ${phone ? `<p>${phone}</p>` : ''}
        ${address ? `<p>${address}</p>` : ''}
        ${showNumber || datePos === 'top' ? `<p style="font-size:10px;color:#888;margin-top:4px">${showNumber ? receiptNumber : ''}${showNumber && datePos==='top' ? '  •  ' : ''}${datePos === 'top' ? now : ''}</p>` : ''}
      </div>
      <hr class="divider">
      <div style="text-align:center;font-size:14px;font-weight:700;margin-bottom:12px">پسووڵەی چاکسازی</div>
      <div class="row"><span class="label">ناوی کڕیار:</span><span class="val">${r.customerName}</span></div>
      <div class="row"><span class="label">ژمارە:</span><span class="val">${r.phone}</span></div>
      <div class="row"><span class="label">ئامێر:</span><span class="val">${r.device} (${r.deviceType})</span></div>
      <div class="row"><span class="label">کێشە:</span><span class="val" style="max-width:180px;text-align:left">${r.problem}</span></div>
      ${r.notes ? `<div class="row"><span class="label">تێبینی:</span><span class="val" style="max-width:180px;text-align:left">${r.notes}</span></div>` : ''}
      <div class="row"><span class="label">بەرواری وەرگرتن:</span><span class="val">${kuDate(r.createdAt,'numeric')}</span></div>
      <hr class="divider">
      <div class="row"><span class="label">هزینەی چاکسازی:</span><span class="val" style="font-size:16px">${Number(r.cost).toLocaleString()} د.ع</span></div>
      <hr class="divider">
        ${datePos === 'bottom' ? `<p style="text-align:center;font-size:10px;color:#888;margin-bottom:8px">${now}</p>` : ''}
      <div class="footer">
        <div class="thanks">${footerText}</div>
      </div>
      ${showQr ? `<div style="text-align:center;margin-top:12px"><img src="${qrImgUrl}" style="width:64px;height:64px"></div>` : ''}
      <script>
        window.onload = function() { window.print(); setTimeout(()=>window.close(), 1000); }
      <\/script>
    </body>
    </html>`;

  if(/Mobi|Android/i.test(navigator.userAgent)) {
    const w = window.open('about:blank');
    if(w) { w.document.write(html); w.document.close(); }
    return;
  }
  const blob = new Blob([html], {type:'text/html'});
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank', 'width=400,height=600');
  if(!win) { toast('تکایە popup بلۆکەکە غەیری چالاک بکە','error'); return; }
  setTimeout(()=> URL.revokeObjectURL(url), 5000);
}

function whatsappRepair(id) {
  const r = DB.get('repairs').find(x=>x.id===id);
  if(!r) return;
  const store = SETTINGS.store_name || 'Mobile Store';
  const phone = SETTINGS.receipt_phone_text || SETTINGS.store_phone || '';
  const status = repairStatusLabel(r.status);

  const message = 
`سڵاو ${r.customerName}

${r.status === 'completed' || r.status === 'delivered' 
  ? `ئامێرەکەت ئامادەیە وەریبگریت` 
  : `نوێترین زانیاری چاکسازیەکەت:`}

ئامێر: ${r.device}
کێشە: ${r.problem}
ستاتوس: ${status}
هزینە: ${Number(r.cost).toLocaleString()} د.ع

${store}${phone ? `\n${phone}` : ''}`;

  const cleaned = r.phone.replace(/\D/g,'').replace(/^0/,'');
  const url = `https://wa.me/964${cleaned}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
}


function whatsappDebt(id) {
  const d = DB.get('debts').find(x=>x.id===id);
  if(!d) return;
  const store = SETTINGS.store_name || 'Mobile Store';
  const phone = SETTINGS.store_phone || '';
  const remaining = debtRemaining(d);
  const isOverdue = d.dueDate && new Date(d.dueDate) < new Date();

  const message =
`سڵاو ${d.customerName} 👋

${isOverdue 
  ? `یادەوەریت دەکەمەوە بەرواری قەرزەکەت تێپەڕیوە ⚠️` 
  : `یادەوەریت دەکەمەوە قەرزەکەت:`}

💰 کۆی قەرز: ${Number(d.amount).toLocaleString()} د.ع
✅ دراوەتەوە: ${Number(d.paidAmount).toLocaleString()} د.ع
🔴 ماوە: ${Number(remaining).toLocaleString()} د.ع${d.dueDate ? `\n📅 بەروار: ${kuDate(d.dueDate,'numeric')}` : ''}

🏪 ${store}${phone ? `\n📞 ${phone}` : ''}`;

  const cleaned = d.phone.replace(/\D/g,'').replace(/^0/,'');
  const url = `https://wa.me/964${cleaned}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
}

function updateInfoConnStatus() {
  const label = document.getElementById('infoConnLabel');
  if(!label) return;

  const iconBoxes = document.querySelectorAll(
    '#page-settings [data-section="info"] .ti-world, ' +
    '#page-settings [data-section="info"] .ti-database'
  );
  const dot = document.querySelector(
    '#page-settings [data-section="info"] [style*="width:40px"][style*="height:40px"]'
  );

  // دۆخی پەیوەندی
  const connEl = document.getElementById('connStatus');
  const isLoading = connEl && connEl.classList.contains('loading');

  if(isLoading) {
    label.textContent = 'پەیوەندی دەکرێت...';
    label.style.cssText = 'color:#F7B731; font-size:14px; font-weight:800;';
    iconBoxes.forEach(i => {
      i.style.color = '#F7B731';
      i.style.fontSize = '30px';
      const box = i.closest('div');
      if(box) box.style.background = 'rgba(247,183,49,0.25)';
    });
    if(dot) {
      dot.style.background = '#F7B731';
      dot.style.boxShadow = '0 0 8px rgba(247,183,49,0.8)';
    }
  } else if(isOnline) {
    label.textContent = 'پەیوەستە ✓';
    label.style.cssText = 'color:#00D9A6; font-size:14px; font-weight:800;';
    iconBoxes.forEach(i => {
      i.style.color = '#00D9A6';
      i.style.fontSize = '30px';
      const box = i.closest('div');
      if(box) box.style.background = 'rgba(0,217,166,0.25)';
    });
    if(dot) {
      dot.style.background = '#00D9A6';
      dot.style.boxShadow = '0 0 8px rgba(0,217,166,0.8)';
    }
  } else {
    label.textContent = 'ئۆفلاین ✗';
    label.style.cssText = 'color:#FF6B6B; font-size:14px; font-weight:800;';
    iconBoxes.forEach(i => {
      i.style.color = '#FF6B6B';
      i.style.fontSize = '30px';
      const box = i.closest('div');
      if(box) box.style.background = 'rgba(255,107,107,0.25)';
    });
    if(dot) {
      dot.style.background = '#FF6B6B';
      dot.style.boxShadow = '0 0 8px rgba(255,107,107,0.8)';
    }
  }
}

async function saveCurrency() {
  const currency = document.getElementById('setCurrency').value;
  try {
    const { error } = await sb.from('settings')
      .update({ currency })
      .eq('id', 1);
    if(error) throw error;
    await loadAllData();
    renderPage(getCurrentPage());
    renderDashboard();
    toast('دراوی سیستەم پاشەکەوتکرا', 'success');
  } catch(err) {
    toast('کێشە: ' + (err.message||err), 'error');
  }
  renderSettings();
}

async function saveReceiptSettings() {
  const payload = {
    receipt_header_text: document.getElementById('rcHeaderText').value.trim(),
    receipt_phone_text: document.getElementById('rcPhoneText').value.trim(),
    receipt_address_text: document.getElementById('rcAddressText').value.trim(),
    receipt_date_position: document.getElementById('rcDatePosition').value,
    receipt_show_number: document.getElementById('rcShowNumber').checked,
    receipt_footer_text: document.getElementById('rcFooterText').value.trim(),
    receipt_show_qr: document.getElementById('rcShowQrToggle').classList.contains('on'),
    receipt_qr_data: document.getElementById('rcQrData').value.trim(),
    receipt_paper_width: document.getElementById('rcPaperWidth').value
  };
  const btn = document.getElementById('saveReceiptBtn');
  btn.disabled = true;
  try {
    const { error } = await sb.from('settings').update(payload).eq('id', 1);
    if(error) throw error;
    await loadAllData();
    toast('ڕێکخستنی وەصڵ پاشەکەوتکرا', 'success');
  } catch(err) {
    toast('کێشە: ' + (err.message||err), 'error');
  } finally {
    btn.disabled = false;
  }
}
function openA4InvoiceModal(items, prefill) {
  a4Items = items.map(i => ({
    id: i.id || null,
    name: i.product_name || i.productName,
    qty: i.qty,
    unitPrice: i.unit_price != null ? i.unit_price : i.unitPrice,
    buyPrice: i.buy_price != null ? i.buy_price : (i.buyPrice || 0),
    originalUnitPrice: i.unit_price != null ? i.unit_price : i.unitPrice
  }));

  // ئەگەر پێشتر زانیاری کڕیار بۆ ئەم فرۆشتنە پاشەکەوتکرابوو، خۆکارانە پڕی بکەرەوە
  const savedItem = items.find(i => i.customer_name || i.customerName || i.customer_phone || i.customerPhone);
  const savedCustomerName = savedItem ? (savedItem.customer_name || savedItem.customerName || '') : '';
  const savedCustomerPhone = savedItem ? (savedItem.customer_phone || savedItem.customerPhone || '') : '';
  const savedWarranty = savedItem ? (savedItem.warranty || '') : '';
  const savedNotes = savedItem ? (savedItem.invoice_notes || savedItem.invoiceNotes || '') : '';

  document.getElementById('a4CustomerName').value = (prefill && prefill.customerName) || savedCustomerName;
  document.getElementById('a4CustomerPhone').value = (prefill && prefill.customerPhone) || savedCustomerPhone;
  document.getElementById('a4Warranty').value = savedWarranty;
  document.getElementById('a4Notes').value = savedNotes;
  renderA4ItemsList();
  openModal('invoiceA4Modal');
}
function renderA4ItemsList() {
  const el = document.getElementById('a4ItemsList');
  el.innerHTML = a4Items.map((item, idx) => `
    <div class="cart-item">
      <div class="cart-item-name">${item.name}</div>
      <div class="text-mono td-muted" style="min-width:40px;text-align:center">${item.qty} دانە</div>
      <input class="form-control" style="max-width:110px;padding:6px 8px" type="number" min="0" value="${item.unitPrice}" onchange="updateA4Item(${idx},'unitPrice',this.value)">
      <div class="text-mono" style="min-width:90px;text-align:left" id="a4LineTotal-${idx}">${fmt(item.qty*item.unitPrice)}</div>
    </div>`).join('');
  updateA4Total();
}
function updateA4Item(idx, field, val) {
  a4Items[idx][field] = parseFloat(val)||0;
  document.getElementById('a4LineTotal-'+idx).textContent = fmt(a4Items[idx].qty*a4Items[idx].unitPrice);
  updateA4Total();
}

function updateA4Total() {
  const total = a4Items.reduce((a,i)=>a+i.qty*i.unitPrice,0);
  document.getElementById('a4TotalVal').textContent = fmt(total);
}

async function syncA4CustomerInfoToDB() {
  const customerName = document.getElementById('a4CustomerName').value.trim();
  const customerPhone = document.getElementById('a4CustomerPhone').value.trim();
  const warranty = document.getElementById('a4Warranty').value.trim();
  const invoiceNotes = document.getElementById('a4Notes').value.trim();

  const ids = a4Items.filter(i => i.id).map(i => i.id);
  if(!ids.length) return false;

  const { error } = await sb.rpc('app_set_sale_info', { p: { ids, customer_name: customerName, customer_phone: customerPhone, warranty, invoice_notes: invoiceNotes } });

  if(error) { console.error('sync customer info error', error); return false; }

  ids.forEach(id => {
    const idx = CACHE.sales.findIndex(s=>s.id===id);
    if(idx>-1) {
      CACHE.sales[idx].customerName = customerName;
      CACHE.sales[idx].customerPhone = customerPhone;
      CACHE.sales[idx].warranty = warranty;
      CACHE.sales[idx].invoiceNotes = invoiceNotes;
    }
  });
  return true;
}

async function syncA4PriceChangesToDB() {
  const changed = a4Items.filter(i => i.id && (i.unitPrice !== i.originalUnitPrice));
  let priceChanged = false;
  if(changed.length) {
    const { error } = await sb.rpc('app_set_sale_prices', { p: changed.map(i => ({ id: i.id, price: i.unitPrice })) });
    if(error) throw new Error(saleErrorText(error));
    for(const item of changed) {
      const s = CACHE.sales.find(s=>s.id===item.id);
      if(s) {
        s.unitPrice = item.unitPrice;
        s.total = item.qty * item.unitPrice;
        s.profit = canCost() ? (item.unitPrice - (item.buyPrice||0)) * item.qty : 0;
      }
      item.originalUnitPrice = item.unitPrice;
    }
    priceChanged = true;
  }

  const customerInfoChanged = await syncA4CustomerInfoToDB();

  if(priceChanged || customerInfoChanged) {
    renderSales();
    renderDashboard();
  }
  return priceChanged || customerInfoChanged;
}
async function saveA4Changes() {
  const priceChanged = a4Items.some(i => i.id && i.unitPrice !== i.originalUnitPrice);
  if(priceChanged && !can('sales','edit')) {
    toast('دەسەڵاتت نیە بۆ گۆڕینی نرخی فرۆشتن','error');
    return;
  }
  try {
    const hadChanges = await syncA4PriceChangesToDB();
    toast(hadChanges ? 'نرخ و زانیارییەکان پاشەکەوتکران' : 'هیچ گۆڕانکارییەک نەکراوە', hadChanges ? 'success' : 'info');
    closeModal('invoiceA4Modal');
  } catch(err) {
    console.error(err);
    toast('کێشە: ' + (err.message||err), 'error');
  }
}
async function printA4Invoice() {
  const priceChanged = a4Items.some(i => i.id && i.unitPrice !== i.originalUnitPrice);
  if(priceChanged && !can('sales','edit')) {
    toast('دەسەڵاتت نیە بۆ گۆڕینی نرخی فرۆشتن','error');
    return;
  }
  const win = window.open('about:blank', '_blank', 'width=800,height=900');
  if(!win) { toast('تکایە popup بلۆکەکە غەیری چالاک بکە','error'); return; }
  try {
    win.document.write('<div style="font-family:sans-serif;padding:40px;text-align:center;color:#666">چاوەڕوانبە، وەصڵ ئامادە دەکرێت...</div>');
    win.document.close();
  } catch(e) {}

  try {
    await syncA4PriceChangesToDB();
  } catch(err) {
    console.error(err);
    toast('کێشە لە نوێکردنەوەی نرخ: ' + (err.message||err), 'error');
  }
  const store = SETTINGS.store_name || 'Mobile Store';
  const phone = SETTINGS.receipt_phone_text || SETTINGS.store_phone || '';
  const address = SETTINGS.receipt_address_text || SETTINGS.store_address || '';
  const now = new Date().toLocaleString('ku');
  const invoiceNumber = 'INV-' + Date.now().toString().slice(-8);
  const customerName = document.getElementById('a4CustomerName').value.trim() || '—';
  const customerPhone = document.getElementById('a4CustomerPhone').value.trim() || '—';
  const warranty = document.getElementById('a4Warranty').value.trim();
  const notes = document.getElementById('a4Notes').value.trim();
  const total = a4Items.reduce((a,i)=>a+i.qty*i.unitPrice,0);

    const rows = a4Items.map((i,idx) => `
    <tr>
      <td style="text-align:center">${idx+1}</td>
      <td>${i.name}</td>
      <td style="text-align:center">${i.qty}</td>
      <td style="text-align:left">${Number(i.unitPrice).toLocaleString()}</td>
      <td style="text-align:left">${Number(i.qty*i.unitPrice).toLocaleString()}</td>
    </tr>`).join('');

  const showQr = !!SETTINGS.receipt_show_qr && SETTINGS.receipt_qr_data;
  const qrImgUrl = showQr ? `https://api.qrserver.com/v1/create-qr-code/?size=140x140&margin=0&data=${encodeURIComponent(SETTINGS.receipt_qr_data)}` : '';
  const qrBlockHTML = showQr ? `
    <div class="qr-box">
      <img src="${qrImgUrl}" alt="QR">
      <div class="qr-label">سکان بکە</div>
    </div>` : '<div></div>';

  const html = `
    <!DOCTYPE html>
    <html lang="ku" dir="rtl">
    <head>
      <meta charset="UTF-8">
      <title>وەصڵ - ${invoiceNumber}</title>
      <style>
        * { margin:0; padding:0; box-sizing:border-box; }
        body { font-family:'Noto Sans Arabic',Tahoma,sans-serif; color:#000; padding:30px; }
        .inv-header { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:3px solid #000; padding-bottom:16px; margin-bottom:20px; }
        .inv-header h1 { font-size:26px; font-weight:900; }
        .inv-header p { font-size:12px; color:#444; margin-top:4px; line-height:1.7; }
        .inv-meta { text-align:left; font-size:13px; }
        .inv-meta div { margin-bottom:4px; }
        .cust-box { display:flex; gap:20px; margin-bottom:20px; }
        .cust-box .box { flex:1; border:1px solid #ccc; border-radius:8px; padding:12px 16px; }
        .cust-box .box label { font-size:11px; color:#666; display:block; margin-bottom:4px; }
        .cust-box .box .val { font-size:14px; font-weight:700; }
        table { width:100%; border-collapse:collapse; margin-bottom:20px; }
        thead th { background:#f0f0f0; font-size:12.5px; padding:10px 8px; border:1px solid #ccc; text-align:right; }
        tbody td { padding:9px 8px; font-size:13px; border:1px solid #ddd; }
        .totals { display:flex; justify-content:flex-end; margin-bottom:24px; }
        .totals table { width:280px; }
        .totals td { padding:8px 12px; font-size:14px; border:none; }
        .totals .grand td { font-size:18px; font-weight:900; border-top:2px solid #000; }
        .warranty-box { background:#f8f8f8; border:1px dashed #999; border-radius:8px; padding:12px 16px; margin-bottom:16px; font-size:12.5px; }
        .sign-row { display:flex; justify-content:flex-end; gap:30px; margin-top:0; flex:1; }
        .sign-box { width:150px; text-align:center; }
        .sign-line { border-top:1px solid #000; margin-top:50px; padding-top:6px; font-size:12px; color:#555; }
        .footer-row { display:flex; align-items:flex-end; justify-content:space-between; gap:20px; margin-top:50px; }
        .qr-box {
          display:flex; flex-direction:column; align-items:center; gap:6px;
          background:#fafafa; border:1px solid #e5e5e5; border-radius:12px;
          padding:12px 16px;
        }
        .qr-box img { width:88px; height:88px; border-radius:6px; }
        .qr-label { font-size:10px; color:#888; font-weight:600; letter-spacing:0.3px; }
        @media print { @page { size:A4; margin:15mm; } }
      </style>
    </head>
    <body>
      <div class="inv-header">
        <div>
          <h1>${store}</h1>
          ${phone ? `<p>📞 ${phone}</p>` : ''}
          ${address ? `<p>📍 ${address}</p>` : ''}
        </div>
        <div class="inv-meta">
          <div><b>ژمارەی وەصڵ:</b> ${invoiceNumber}</div>
          <div><b>بەروار:</b> ${now}</div>
        </div>
      </div>

      <div class="cust-box">
        <div class="box"><label>ناوی کڕیار</label><div class="val">${customerName}</div></div>
        <div class="box"><label>ژمارەی تەلەفۆن</label><div class="val">${customerPhone}</div></div>
      </div>

      <table>
        <thead><tr>
          <th>#</th><th>کاڵا</th><th style="text-align:center">بڕ</th><th style="text-align:left">نرخی یەکە</th><th style="text-align:left">کۆ</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>

      <div class="totals">
        <table>
          <tr class="grand"><td>کۆی گشتی</td><td style="text-align:left">${Number(total).toLocaleString()} د.ع</td></tr>
        </table>
      </div>

       ${warranty ? `<div class="warranty-box"><b>مەرجی گەرەنتی:</b> ${warranty}</div>` : ''}
      ${notes ? `<div class="warranty-box"><b>تێبینی:</b> ${notes}</div>` : ''}

      <div class="footer-row">
        ${qrBlockHTML}
        <div class="sign-row">
          <div class="sign-box"><div class="sign-line">واژووی فرۆشیار</div></div>
          <div class="sign-box"><div class="sign-line">شوێنی مۆر</div></div>
          <div class="sign-box"><div class="sign-line">واژووی کڕیار</div></div>
        </div>
      </div>

      <script>
        window.onload = function(){ window.print(); setTimeout(()=>window.close(),1000); }
      <\/script>
    </body>
    </html>`;

  try {
    win.document.open();
    win.document.write(html);
    win.document.close();
  } catch(e) { console.error(e); }

  closeModal('invoiceA4Modal');
}
function previewReceiptSettings() {
  printReceipt([{
    product_name: 'کاڵای نموونە',
    qty: 2,
    unit_price: 15000,
    total: 30000,
    profit: 5000
  }], 30000, true);
}

// ══════════════════════════════════════════
//  BARCODE SCANNER
// ══════════════════════════════════════════
let barcodeReader = null;
let barcodeScanTarget = null; // 'pBarcode' یان 'sale'

function openBarcodeScanner(target) {
  barcodeScanTarget = target;
  document.getElementById('barcodeScanStatus').innerHTML = 
    '<i class="ti ti-camera"></i> کامێرا چاوەڕوانە...';
  openModal('barcodeScanModal');
  startBarcodeScanner();
}

function closeBarcodeScanner() {
  stopBarcodeScanner();
  closeModal('barcodeScanModal');
}

function startBarcodeScanner() {
  const video = document.getElementById('barcodeVideo');
  
  try {
    barcodeReader = new ZXing.BrowserMultiFormatReader();
    barcodeReader.decodeFromVideoDevice(null, video, (result, err) => {
      if(result) {
        const code = result.getText();
        handleBarcodeResult(code);
      }
    });
    document.getElementById('barcodeScanStatus').innerHTML = 
      '<span style="color:var(--success)"><i class="ti ti-circle-check"></i> ئامادەیە — بارکۆد بەرامبەر کامێرا بگرە</span>';
  } catch(err) {
    document.getElementById('barcodeScanStatus').innerHTML = 
      '<span style="color:var(--danger)"><i class="ti ti-x"></i> کامێرا نەکرایەوە: ' + err.message + '</span>';
  }
}

function stopBarcodeScanner() {
  if(barcodeReader) {
    barcodeReader.reset();
    barcodeReader = null;
  }
}

function handleBarcodeResult(code) {
  stopBarcodeScanner();
  closeModal('barcodeScanModal');
  
  // ئەگەر کاتی فرۆشتنە
  if(barcodeScanTarget === 'sale') {
    const product = CACHE.products.find(p => p.barcode === code);
    if(product) {
      addToCart(product.id);
      toast('✓ ' + product.name + ' زیادکرا', 'success');
    } else {
      toast('بارکۆد نەدۆزرایەوە: ' + code, 'error');
    }
    return;
  }
  
  // ئەگەر کاتی زیادکردنی کاڵایە
  document.getElementById(barcodeScanTarget).value = code;
  toast('بارکۆد سکانکرا: ' + code, 'success');
}

// ══════════════════════════════════════════
//  IMAGE UPLOAD
// ══════════════════════════════════════════
let selectedImageFile = { product: null, repair: null };
let selectedImagePreviewUrl = { product: null, repair: null };

function handleImageSelect(event, type) {
  const file = event.target.files[0];
  if(!file) return;

  if(!file.type.startsWith('image/')) {
    toast('تکایە وێنەیەک هەڵبژێرە', 'error');
    return;
  }

  selectedImageFile[type] = file;
  const previewUrl = URL.createObjectURL(file);
  selectedImagePreviewUrl[type] = previewUrl;

  const previewId = type === 'product' ? 'pImagePreview' : 'rImagePreview';
  const removeBtnId = type === 'product' ? 'pImageRemoveBtn' : 'rImageRemoveBtn';
  document.getElementById(previewId).innerHTML = `<img src="${previewUrl}" style="width:100%;height:100%;object-fit:cover">`;
  document.getElementById(removeBtnId).style.display = 'inline-flex';
}

function removeSelectedImage(type) {
  selectedImageFile[type] = null;
  if(selectedImagePreviewUrl[type]) {
    URL.revokeObjectURL(selectedImagePreviewUrl[type]);
    selectedImagePreviewUrl[type] = null;
  }
  const previewId = type === 'product' ? 'pImagePreview' : 'rImagePreview';
  const removeBtnId = type === 'product' ? 'pImageRemoveBtn' : 'rImageRemoveBtn';
  const fileInputId = type === 'product' ? 'pImageFile' : 'rImageFile';
  document.getElementById(previewId).innerHTML = '<i class="ti ti-photo" style="font-size:24px;color:var(--text3)"></i>';
  document.getElementById(removeBtnId).style.display = 'none';
  document.getElementById(fileInputId).value = '';
  // ئەگەر وێنەی پێشوو هەبوو دەبێت وا بکەین کە بزانین لابردراوە (لای دواوە بەکاردێت)
  window['_removedExistingImage_' + type] = true;
}

async function compressImage(file, maxWidth = 900, quality = 0.7) {
  return new Promise((resolve) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = e => { img.src = e.target.result; };
    img.onload = () => {
      let w = img.width, h = img.height;
      if(w > maxWidth) { h = h * (maxWidth / w); w = maxWidth; }
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      canvas.toBlob(blob => resolve(blob), 'image/jpeg', quality);
    };
    reader.readAsDataURL(file);
  });
}

async function uploadImageToSupabase(file, folder) {
  const compressed = await compressImage(file);
  const fileName = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`;
  const { error } = await sb.storage.from('images').upload(fileName, compressed, {
    contentType: 'image/jpeg', upsert: false
  });
  if(error) throw error;
  const { data } = sb.storage.from('images').getPublicUrl(fileName);
  return data.publicUrl;
}

function showFullscreenImage(url) {
  if(!url) return;
  document.getElementById('fullscreenImg').src = url;
  openModal('imageFullscreenModal');
}

document.addEventListener('click', function(e) {
  // ئەگەر هێشتا قوفڵەکە کراوەیە (پینکۆد داخل نەکراوە)، هیچ مەکە
  if(document.getElementById('lockOverlay').style.display !== 'none') return;
  if(fullscreenUserExited) return;
  
  if(!document.fullscreenElement && document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(()=>{});
  }
}, true);

let editEmployeeId = null;

function openEmployeeModal(id) {
  editEmployeeId = id || null;
  document.getElementById('employeeModalTitle').textContent = id ? 'دەستکاریکردنی کارمەند' : 'کارمەندی نوێ';
  let perms = {};
  if(id) {
    const u = CACHE.users.find(x=>x.id===id);
    if(u) {
      document.getElementById('empName').value = u.name;
      document.getElementById('empPin').value = '';
      document.getElementById('empRole').value = u.role;
      document.getElementById('empActive').checked = u.active !== false;
      perms = u.permissions || {};
    }
  } else {
    document.getElementById('empName').value = '';
    document.getElementById('empPin').value = '';
    document.getElementById('empRole').value = 'employee';
    document.getElementById('empActive').checked = true;
  }
  document.getElementById('empPermGrid').innerHTML = PERM_SECTIONS.map(sec=>{
    const p = perms[sec] || {};
    if(sec === 'dashboard') {
      return `<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:var(--card);border:1px solid var(--card-border);border-radius:8px;margin-bottom:8px;flex-wrap:wrap;gap:8px">
        <span style="font-size:13px;font-weight:600;min-width:70px">${PERM_LABELS[sec]}</span>
        <div style="display:flex;gap:12px;flex-wrap:wrap">
          <label style="display:flex;align-items:center;gap:4px;font-size:11.5px"><input type="checkbox" data-sec="${sec}" data-act="view" ${p.view?'checked':''}> بینین</label>
        </div>
      </div>`;
    }
    return `<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:var(--card);border:1px solid var(--card-border);border-radius:8px;margin-bottom:8px;flex-wrap:wrap;gap:8px">
      <span style="font-size:13px;font-weight:600;min-width:70px">${PERM_LABELS[sec]}</span>
      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <label style="display:flex;align-items:center;gap:4px;font-size:11.5px"><input type="checkbox" data-sec="${sec}" data-act="view" ${p.view?'checked':''}> بینین</label>
        <label style="display:flex;align-items:center;gap:4px;font-size:11.5px"><input type="checkbox" data-sec="${sec}" data-act="add" ${p.add?'checked':''}> زیادکردن</label>
        <label style="display:flex;align-items:center;gap:4px;font-size:11.5px"><input type="checkbox" data-sec="${sec}" data-act="edit" ${p.edit?'checked':''}> دەستکاری</label>
        <label style="display:flex;align-items:center;gap:4px;font-size:11.5px"><input type="checkbox" data-sec="${sec}" data-act="delete" ${p.delete?'checked':''}> سڕینەوە</label>
      </div>
    </div>`;
  }).join('');

  openModal('employeeModal');
}

async function saveEmployee() {
  const name = document.getElementById('empName').value.trim();
  const pin = document.getElementById('empPin').value.trim();
  const role = document.getElementById('empRole').value;
  const active = document.getElementById('empActive').checked;
  if(!name || (pin ? !/^\d{4}$/.test(pin) : !editEmployeeId)) { toast('ناو و پینکۆدی ٤ ژمارە پێویستە','error'); return; }


  const permissions = {};
  document.querySelectorAll('#empPermGrid input[type=checkbox]').forEach(cb=>{
    const sec = cb.dataset.sec, act = cb.dataset.act;
    if(!permissions[sec]) permissions[sec] = {};
    permissions[sec][act] = cb.checked;
  });

  const btn = document.getElementById('empSaveBtn');
  btn.disabled = true;
  try {
    if(editEmployeeId) {
      const { error } = await sb.from('users').update({ name, role, active, permissions, ...(pin ? { pin } : {}) }).eq('id', editEmployeeId);
      if(error) throw error;
      toast('کارمەندەکە نوێ کرایەوە','success');
    } else {
      const { error } = await sb.from('users').insert({ name, pin, role, active, permissions });
      if(error) throw error;
      toast('کارمەندی نوێ زیادکرا','success');
    }
    await loadAllData();
    closeModal('employeeModal');
    renderEmployees();
  } catch(err) {
    toast(pinErrorText(null, err),'error');
  } finally { btn.disabled=false; }
}

async function deleteEmployee(id) {
  if(!confirm('دڵنیایت لە سڕینەوەی ئەم کارمەندە؟')) return;
  try {
    const { error } = await sb.from('users').delete().eq('id', id);
    if(error) throw error;
    await loadAllData();
    toast('کارمەندەکە سڕایەوە','info');
    renderEmployees();
  } catch(err) { toast(pinErrorText(null, err),'error'); }
}

function renderEmployees() {
  const users = CACHE.users || [];
  const el = document.getElementById('employeesList');
  if(!el) return;
  if(!users.length) { el.innerHTML = '<div style="font-size:12.5px;color:var(--text3)">هیچ کارمەندێک نیە</div>'; return; }
  el.innerHTML = users.map(u=>`
    <div style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--card);border:1px solid var(--card-border);border-radius:10px;margin-bottom:8px">
      <div style="width:38px;height:38px;border-radius:50%;background:var(--primary-light);display:flex;align-items:center;justify-content:center;font-size:16px;color:var(--primary)"><i class="ti ti-user"></i></div>
      <div style="flex:1">
        <div style="font-weight:700;font-size:13.5px">${u.name} ${u.role==='admin'?'<span class="badge badge-purple">بەڕێوەبەر</span>':''} ${u.active===false?'<span class="badge badge-red">ناچالاک</span>':''}</div>
      </div>
      <button class="btn btn-ghost btn-sm btn-icon" onclick="openEmployeeModal('${u.id}')"><i class="ti ti-edit"></i></button>
      <button class="btn btn-danger btn-sm btn-icon" onclick="deleteEmployee('${u.id}')"><i class="ti ti-trash"></i></button>
    </div>`).join('');
}

// ══════════════════════════════════════════
//  BARCODE
// ══════════════════════════════════════════
let bcSelected = new Set();
let bcCurrentGenId = null;

function renderBarcodePage() {
  const products = DB.get('products');
  const q = document.getElementById('bcSearch').value.toLowerCase();
  const filter = document.getElementById('bcFilter').value;

  const filtered = products.filter(p => {
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || (p.model||'').toLowerCase().includes(q) || (p.barcode||'').includes(q);
    const matchF = !filter || (filter==='has' ? !!p.barcode : !p.barcode);
    return matchQ && matchF;
  });

  const body = document.getElementById('barcodeListBody');
  paintList(body, filtered, p => `
    <div class="barcode-list-item">
      <input type="checkbox" class="bc-check" data-id="${p.id}" 
        ${bcSelected.has(p.id) ? 'checked' : ''} 
        onchange="toggleBarcodeSelect('${p.id}', this.checked)"
        style="width:18px;height:18px;cursor:pointer;flex-shrink:0">
      ${p.imageUrl ? `<img src="${p.imageUrl}" loading="lazy" decoding="async">` : `<div style="width:40px;height:40px;border-radius:8px;background:var(--bg);display:flex;align-items:center;justify-content:center;flex-shrink:0"><i class="ti ti-photo" style="color:var(--text3)"></i></div>`}
      <div class="barcode-list-info">
        <div class="barcode-list-name">${p.name} <span class="td-muted" style="font-weight:400">${p.brand}</span></div>
        ${p.barcode 
          ? `<div class="barcode-list-code">${p.barcode}</div>` 
          : `<div class="barcode-no-code">هیچ بارکۆدێکی نییە</div>`}
      </div>
      <button class="btn btn-ghost btn-sm" onclick="openGenBarcodeModal('${p.id}')">
        <i class="ti ${p.barcode ? 'ti-refresh' : 'ti-plus'}"></i> ${p.barcode ? 'گۆڕین' : 'دروستکردن'}
      </button>
    </div>`, { empty: '<div class="empty-state"><i class="ti ti-barcode"></i><p>هیچ کاڵایەک نەدۆزرایەوە</p></div>' });

  updateBcSelectedCount();
}

function toggleBarcodeSelect(id, checked) {
  if(checked) bcSelected.add(id);
  else bcSelected.delete(id);
  updateBcSelectedCount();
}

function selectAllBarcodes(select) {
  // هەموو ئەنجامەکان، نەک تەنها ئەوانەی ئێستا لەسەر شاشەن
  (LISTS.barcodeListBody?.items || []).forEach(p => select ? bcSelected.add(p.id) : bcSelected.delete(p.id));
  document.querySelectorAll('.bc-check').forEach(cb => { cb.checked = select; });
  updateBcSelectedCount();
}

function updateBcSelectedCount() {
  document.getElementById('bcSelectedCount').textContent = `${bcSelected.size} کاڵا هەڵبژێردراوە`;
}

function openGenBarcodeModal(id) {
  bcCurrentGenId = id;
  const p = DB.get('products').find(x=>x.id===id);
  if(!p) return;
  document.getElementById('genBarcodeProductName').textContent = `${p.name} — ${p.brand}`;
  document.getElementById('genBarcodeMethod').value = 'auto';
  openModal('genBarcodeModal');
}

function isBarcodeTaken(code, excludeId) {
  return CACHE.products.some(p => p.barcode === code && p.id !== excludeId);
}

function generateAutoBarcode(excludeId) {
  // کۆدێکی ١٢ ژمارەیی بەپێی کات و ژمارەی هەڕەمەکی — دووبارە هەوڵ دەدات ئەگەر پێشتر بەکارهاتبێت
  let code, attempts = 0;
  do {
    const ts = Date.now().toString().slice(-9);
    const rnd = Math.floor(Math.random()*900+100);
    code = `2${ts}${rnd}`.slice(0,13);
    attempts++;
  } while(isBarcodeTaken(code, excludeId) && attempts < 10);
  return code;
}
async function confirmGenerateBarcode() {
  const method = document.getElementById('genBarcodeMethod').value;
  const p = DB.get('products').find(x=>x.id===bcCurrentGenId);
  if(!p) return;

  const newBarcode = method === 'id' ? p.id.replace(/-/g,'').slice(0,13) : generateAutoBarcode(p.id);

  if(isBarcodeTaken(newBarcode, p.id)) {
    toast('ئەم بارکۆدە پێشتر بۆ کاڵایەکی تر بەکارهاتووە', 'error');
    return;
  }

  const btn = document.getElementById('genBarcodeBtn');
  btn.disabled = true;
  try {
    const { error } = await sb.from('products').update({ barcode: newBarcode }).eq('id', p.id);
    if(error) throw error;
    const idx = CACHE.products.findIndex(x=>x.id===p.id);
    if(idx>-1) CACHE.products[idx].barcode = newBarcode;
    toast('بارکۆد دروستکرا: ' + newBarcode, 'success');
    closeModal('genBarcodeModal');
    renderBarcodePage();
    reloadTable('products');
  } catch(err) {
    toast('کێشە: ' + (err.message||err), 'error');
  } finally {
    btn.disabled = false;
  }
}
async function bulkGenerateBarcodes() {
  const missing = CACHE.products.filter(p => !p.barcode);
  if(!missing.length) { toast('هەموو کاڵاکان بارکۆدیان هەیە', 'info'); return; }
  if(!confirm(`بارکۆد بۆ ${missing.length} کاڵا دروست بکرێت؟`)) return;

  let successCount = 0;
  for(const p of missing) {
    const code = generateAutoBarcode(p.id);
    try {
      const { error } = await sb.from('products').update({ barcode: code }).eq('id', p.id);
      if(error) throw error;
      p.barcode = code; // نوێکردنەوەی CACHE بۆ ئەوەی هەمان کۆد دووبارە بەکارنەهێنرێتەوە لە پاشماوەی loop
      successCount++;
    } catch(err) {
      console.error('bulk barcode error for', p.id, err);
    }
  }
  toast(`${successCount} بارکۆد دروستکرا`, 'success');
  renderBarcodePage();
  reloadTable('products');
}

function getBcSelectedProducts() {
  return DB.get('products').filter(p => bcSelected.has(p.id) && p.barcode);
}

function buildBarcodeLabelHTML(p, forPrint) {
  const showName = document.getElementById('bcShowName').checked;
  const showPrice = document.getElementById('bcShowPrice').checked;
  const showBrand = document.getElementById('bcShowBrand').checked;
  const svgId = `bc-svg-${p.id}${forPrint?'-print':''}`;
  let textLines = '';
  if(showName) textLines += `<div>${p.name}</div>`;
  if(showBrand) textLines += `<div>${p.brand}${p.category?' • '+p.category:''}</div>`;
  if(showPrice) textLines += `<div><b>${fmt(p.sellPrice)}</b></div>`;
  return `<div class="barcode-label-item">
    <svg id="${svgId}"></svg>
    <div class="barcode-label-text">${textLines}</div>
  </div>`;
}

function renderBarcodeSVGs(products, forPrint) {
  products.forEach(p => {
    const svgId = `bc-svg-${p.id}${forPrint?'-print':''}`;
    const el = document.getElementById(svgId);
    if(!el) return;
    try {
      JsBarcode(el, p.barcode, {
        format: 'CODE128', width: 1.6, height: 40,
        displayValue: true, fontSize: 12, margin: 4
      });
    } catch(e) { console.error('barcode render error', e); }
  });
}

function previewBarcodeLabels() {
  const selected = getBcSelectedProducts();
  if(!selected.length) { toast('تکایە کاڵایەک هەڵبژێرە کە بارکۆدی هەبێت', 'error'); return; }

  const cols = document.getElementById('bcCols').value;
  const grid = document.getElementById('barcodePreviewGrid');
  grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  grid.innerHTML = selected.map(p => buildBarcodeLabelHTML(p, false)).join('');
  openModal('previewBarcodeModal');
  setTimeout(() => renderBarcodeSVGs(selected, false), 50);
}

function printBarcodeLabels() {
  const selected = getBcSelectedProducts();
  if(!selected.length) { toast('تکایە کاڵایەک هەڵبژێرە کە بارکۆدی هەبێت', 'error'); return; }

  const cols = document.getElementById('bcCols').value;
  const size = document.getElementById('bcLabelSize').value;
  const showName = document.getElementById('bcShowName').checked;
  const showPrice = document.getElementById('bcShowPrice').checked;
  const showBrand = document.getElementById('bcShowBrand').checked;

  const barH = size==='small' ? 30 : size==='large' ? 55 : 42;
  const fontSize = size==='small' ? 10 : size==='large' ? 14 : 12;

  // دروستکردنی بارکۆدەکان وەک وێنە (base64) پێش کردنەوەی پەنجەرەی چاپ
  const tempSvgs = selected.map(p => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    JsBarcode(svg, p.barcode, { format:'CODE128', width:1.6, height:barH, displayValue:true, fontSize, margin:4 });
    return { id: p.id, svgHtml: svg.outerHTML };
  });

  const labelsHTML = selected.map((p) => {
    const svgObj = tempSvgs.find(s=>s.id===p.id);
    let textLines = '';
    if(showName) textLines += `<div>${p.name}</div>`;
    if(showBrand) textLines += `<div>${p.brand}${p.category?' • '+p.category:''}</div>`;
    if(showPrice) textLines += `<div style="font-weight:700">${fmt(p.sellPrice)}</div>`;
    return `<div class="lbl">
      ${svgObj.svgHtml}
      <div class="lbl-text">${textLines}</div>
    </div>`;
  }).join('');

  const html = `
    <!DOCTYPE html>
    <html lang="ku" dir="rtl">
    <head>
      <meta charset="UTF-8">
      <title>چاپکردنی بارکۆد</title>
      <style>
        * { margin:0; padding:0; box-sizing:border-box; }
        body { font-family: Tahoma, sans-serif; padding:10px; }
        .grid {
          display:grid;
          grid-template-columns: repeat(${cols}, 1fr);
          gap:8px;
        }
        .lbl {
          border:1px dashed #999;
          border-radius:4px;
          padding:8px;
          text-align:center;
          page-break-inside: avoid;
        }
        .lbl svg { max-width:100%; }
        .lbl-text { font-size:${fontSize}px; color:#000; margin-top:4px; line-height:1.4; }
        @media print { @page { margin:8mm; } }
      </style>
    </head>
    <body>
      <div class="grid">${labelsHTML}</div>
      <script>
        window.onload = function() { window.print(); setTimeout(()=>window.close(), 1000); }
      <\/script>
    </body>
    </html>`;

  if(/Mobi|Android/i.test(navigator.userAgent)) {
    const w = window.open('about:blank');
    if(w) { w.document.write(html); w.document.close(); }
    return;
  }
  const blob = new Blob([html], {type:'text/html'});
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank', 'width=500,height=700');
  if(!win) { toast('تکایە popup بلۆکەکە غەیری چالاک بکە', 'error'); return; }
  setTimeout(()=> URL.revokeObjectURL(url), 5000);
}
// ══════════════════════════════════════════
//  STOCKTAKING
// ══════════════════════════════════════════
let stocktakeReader = null;
let stocktakeCounts = {};

function openStocktakeModal() {
  stocktakeCounts = {};
  renderStocktakeList();
  openModal('stocktakeModal');
  startStocktakeScanner();
}

function closeStocktakeModal() {
  stopStocktakeScanner();
  closeModal('stocktakeModal');
}

function startStocktakeScanner() {
  const video = document.getElementById('stocktakeVideo');
  try {
    stocktakeReader = new ZXing.BrowserMultiFormatReader();
    stocktakeReader.decodeFromVideoDevice(null, video, (result, err) => {
      if(result) handleStocktakeScan(result.getText());
    });
  } catch(err) {
    toast('کامێرا نەکرایەوە: ' + err.message, 'error');
  }
}

function stopStocktakeScanner() {
  if(stocktakeReader) { stocktakeReader.reset(); stocktakeReader = null; }
}

function handleStocktakeScan(code) {
  const product = CACHE.products.find(p => p.barcode === code);
  if(!product) { toast('بارکۆد نەدۆزرایەوە: ' + code, 'error'); return; }
  stocktakeCounts[product.id] = (stocktakeCounts[product.id]||0) + 1;
  renderStocktakeList();
  toast('✓ ' + product.name + ' (' + stocktakeCounts[product.id] + ')', 'success');
}

function renderStocktakeList() {
  const ids = Object.keys(stocktakeCounts);
  const el = document.getElementById('stocktakeList');
  if(!ids.length) {
    el.innerHTML = '<div style="text-align:center;color:var(--text3);font-size:12.5px;padding:20px">هێشتا هیچ کاڵایەک سکان نەکراوە</div>';
    return;
  }
  el.innerHTML = ids.map(id => {
    const p = CACHE.products.find(x=>x.id===id);
    if(!p) return '';
    const counted = stocktakeCounts[id];
    const diff = counted - p.qty;
    const diffColor = diff===0 ? 'var(--success)' : diff>0 ? 'var(--info)' : 'var(--danger)';
    const diffLabel = diff===0 ? 'وەک خۆی ✓' : diff>0 ? '+'+diff+' زیادە' : diff+' کەمە';
    return `<div class="barcode-list-item">
      <div class="barcode-list-info">
        <div class="barcode-list-name">${p.name}</div>
        <div class="td-muted" style="font-size:11.5px">سیستەم: ${p.qty} — ژماردن: ${counted}</div>
      </div>
      <span class="badge" style="background:${diffColor}20;color:${diffColor}">${diffLabel}</span>
    </div>`;
  }).join('');
}

async function finishStocktake() {
  stopStocktakeScanner();
  const ids = Object.keys(stocktakeCounts);
  if(!ids.length) { toast('هیچ کاڵایەک سکان نەکراوە','error'); return; }

  const diffs = ids.filter(id => {
    const p = CACHE.products.find(x=>x.id===id);
    return p && stocktakeCounts[id] !== p.qty;
  });

  if(!diffs.length) { toast('هیچ کەموکووڕیەک نەدۆزرایەوە — کۆگا ڕاستە','success'); closeModal('stocktakeModal'); return; }
  if(!confirm(`${diffs.length} کاڵا جیاوازیان هەیە. بڕی سیستەم بگۆڕدرێت بۆ ژمارەی ڕاستەقینەی سکانکراو؟`)) return;

  try {
    for(const id of diffs) {
      const { error } = await sb.from('products').update({ qty: stocktakeCounts[id] }).eq('id', id);
      if(error) throw error;
    }
    await loadAllData();
    toast('کۆگا ڕاستکرایەوە','success');
    closeModal('stocktakeModal');
    renderInventory();
  } catch(err) {
    toast('کێشە: '+(err.message||err),'error');
  }
}

// دوگمە بازنەییەکە لە کاتی خوێندنەوەدا دەشاردرێتەوە، و دوای دوو شاشە دوگمەی «بۆ سەرەوە» دێت
(function watchScroll() {
  const fab = document.getElementById('fabBtn'), top = document.getElementById('toTop');
  let last = 0, queued = false;
  scroller.addEventListener('scroll', () => {
    if(queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const y = scroller.scrollTop;
      top.classList.toggle('show', y > scroller.clientHeight * 2);
      if(Math.abs(y - last) < 8) return;
      fab.classList.toggle('fab-hidden', y > last && y > 40 && !fabOpen);
      last = y;
    });
  }, { passive: true });
})();
init();
