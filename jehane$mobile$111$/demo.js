// ══════════════════════════════════════════════════════════════
//  دیمۆ — داتای نموونەیی لەناو وێبگەڕدا
//  هەمان ڕووکاری Supabase هەیە، بەڵام هیچ داواکارییەک نانێرێت:
//  هەموو شتێک لە یادگەی ئەم تابەدایە و بە داخستنی دەسڕێتەوە.
// ══════════════════════════════════════════════════════════════
const DEMO_USER = { id: 'demo-admin', name: 'دیمۆ', role: 'admin', permissions: {} };

function demoSeed() {
  let s = 20260704;
  const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[int(0, a.length - 1)];
  const now = Date.now(), DAY = 864e5, ago = (d, m = 0) => new Date(now - d * DAY - m * 6e4).toISOString();
  const day = d => { const x = new Date(now + d * DAY), p = n => String(n).padStart(2, '0'); return `${x.getFullYear()}-${p(x.getMonth()+1)}-${p(x.getDate())}`; };
  const id = () => crypto.randomUUID();

  const people = ['کاروان ئەحمەد','شیلان ڕەشید','هێمن عەلی','ژیان عومەر','ئاراس مەحموود','دلنیا حەسەن','ڕێبوار سالار','سۆزان کەریم','بەختیار نەوزاد','شنە فەرهاد','ئاکۆ جەمال','نیاز تەها','هاوڕێ سەعید','بێریڤان ئازاد','زانا قادر','تارا لوقمان','سەرهەنگ وریا','لانە شوان','ڕەوەند ئومێد','چرا هیوا','دانا فوئاد','هەڵاڵە نەبەز','گۆران ستار','شادی مەریوان'];
  const phone = n => `0750000${String(1000 + n * 37).slice(-4)}`;
  const cust = () => { const i = int(0, people.length - 1); return { name: people[i], phone: phone(i) }; };
  const staff = ['ئارام', 'شاگوڵ', 'دیار', 'دیمۆ'];

  // وێنەی سادەی کاڵا (بە SVG)
  const shapes = {
    'مۆبایل': '<rect x="68" y="30" width="64" height="140" rx="13" fill="#fff"/><rect x="74" y="40" width="52" height="112" rx="5" fill="C"/><circle cx="100" cy="161" r="4" fill="C"/>',
    'تابلێت': '<rect x="44" y="34" width="112" height="132" rx="11" fill="#fff"/><rect x="53" y="44" width="94" height="106" rx="4" fill="C"/>',
    'هێدفۆن': '<path d="M50 118v-18a50 50 0 0 1 100 0v18" fill="none" stroke="#fff" stroke-width="12"/><rect x="38" y="106" width="28" height="48" rx="12" fill="#fff"/><rect x="134" y="106" width="28" height="48" rx="12" fill="#fff"/>',
    'چارجەر': '<rect x="60" y="66" width="80" height="78" rx="16" fill="#fff"/><path d="M82 66V42M118 66V42" stroke="#fff" stroke-width="10"/><path d="m106 80-20 28h14l-6 24 22-30h-14z" fill="C"/>',
    'کەیس': '<rect x="62" y="28" width="76" height="144" rx="18" fill="none" stroke="#fff" stroke-width="10"/><rect x="74" y="42" width="30" height="30" rx="9" fill="#fff"/>',
    'پاوەربانک': '<rect x="56" y="40" width="88" height="120" rx="16" fill="#fff"/><rect x="72" y="60" width="56" height="12" rx="6" fill="C"/><rect x="72" y="80" width="40" height="12" rx="6" fill="C"/><rect x="72" y="100" width="24" height="12" rx="6" fill="C"/>',
    'سمارت واچ': '<path d="M80 60V26h40v34M80 140v34h40v-34" fill="#fff"/><rect x="62" y="58" width="76" height="84" rx="22" fill="#fff"/><circle cx="100" cy="100" r="26" fill="C"/>',
    'شووشەی پاراستن': '<path d="M100 28l54 20v44c0 38-24 64-54 80-30-16-54-42-54-80V48z" fill="#fff"/><path d="m78 98 16 16 30-32" fill="none" stroke="C" stroke-width="10"/>'
  };
  const img = (cat, c) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="${c}"/>${shapes[cat].replaceAll('"C"', `"${c}"`)}</svg>`);
  const colors = ['#2563EB','#0F766E','#7C3AED','#DB2777','#EA580C','#334155','#0891B2','#4D7C0F'];

  // [ناو, براند, مواسەفەکان, کڕین, فرۆشتن] بە هەزار دینار
  const list = {
    'مۆبایل': [['iPhone 13','Apple',['128GB','256GB'],520,585],['iPhone 14','Apple',['128GB','256GB'],680,755],['iPhone 14 Pro Max','Apple',['256GB'],1050,1150],['iPhone 15','Apple',['128GB','256GB'],870,955],['iPhone 15 Pro','Apple',['256GB'],1180,1290],['iPhone 15 Pro Max','Apple',['256GB','512GB'],1380,1500],['iPhone 16','Apple',['128GB','256GB'],1080,1175],['iPhone 16 Pro Max','Apple',['256GB','512GB'],1720,1860],['Galaxy A16','Samsung',['128GB'],175,205],['Galaxy A26','Samsung',['128GB','256GB'],270,310],['Galaxy A56','Samsung',['256GB'],420,475],['Galaxy S24','Samsung',['256GB'],760,845],['Galaxy S24 Ultra','Samsung',['256GB','512GB'],1180,1295],['Galaxy S25 Ultra','Samsung',['256GB'],1480,1610],['Redmi 14C','Xiaomi',['128GB'],125,150],['Redmi Note 14','Xiaomi',['128GB','256GB'],210,245],['Redmi Note 14 Pro','Xiaomi',['256GB'],330,380],['Poco X7','Xiaomi',['256GB'],340,390],['Honor X8c','Honor',['256GB'],265,305],['Honor 200','Honor',['256GB'],460,520]],
    'تابلێت': [['iPad 10','Apple',['64GB','256GB'],480,540],['iPad Air','Apple',['128GB'],820,900],['Galaxy Tab A9','Samsung',['64GB'],185,220],['Galaxy Tab S9 FE','Samsung',['128GB'],470,530],['Redmi Pad SE','Xiaomi',['128GB'],215,250]],
    'هێدفۆن': [['AirPods 3','Apple',['سپی'],190,225],['AirPods Pro 2','Apple',['USB-C'],285,330],['Galaxy Buds FE','Samsung',['ڕەش','سپی'],85,110],['Buds 6 Play','Xiaomi',['ڕەش','سپی'],16,25],['Tune 520BT','JBL',['شین','ڕەش'],52,70],['Bass 13','Lenovo',['ڕەش'],9,16]],
    'چارجەر': [['20W USB-C','Apple',['ئۆرجیناڵ'],22,32],['25W Fast','Samsung',['ئۆرجیناڵ'],14,22],['45W Super Fast','Samsung',['ئۆرجیناڵ'],27,38],['65W GaN','Baseus',['3 دەروازە'],30,42],['Car 40W','Baseus',['2 دەروازە'],11,18],['کێبڵی USB-C','Anker',['1m','2m'],6,11],['کێبڵی Lightning','Anker',['1m'],8,14],['MagSafe','Apple',['وایەرلێس'],45,60]],
    'کەیس': [['کەیسی سیلیکۆن iPhone 15','Generic',['ڕەش','شین','پەمەیی'],3,8],['کەیسی شەفاف iPhone 16','Generic',['شەفاف'],2,6],['کەیسی MagSafe iPhone 15 Pro','Generic',['ڕەش'],6,13],['کەیسی S24 Ultra','Generic',['ڕەش','سەوز'],3,8],['کەیسی A56','Generic',['شەفاف'],2,5],['کەیسی چەرم Note 14','Generic',['قاوەیی'],4,9]],
    'پاوەربانک': [['10000mAh','Xiaomi',['22.5W'],19,28],['20000mAh','Xiaomi',['33W'],32,44],['10000mAh MagGo','Anker',['وایەرلێس'],62,80],['20000mAh','Baseus',['65W'],52,68]],
    'سمارت واچ': [['Watch SE','Apple',['40mm','44mm'],290,335],['Watch Series 10','Apple',['42mm','46mm'],510,570],['Galaxy Watch 7','Samsung',['44mm'],240,285],['Redmi Watch 5','Xiaomi',['ڕەش'],62,82],['Smart Band 9','Xiaomi',['ڕەش'],36,50]],
    'شووشەی پاراستن': [['شووشەی iPhone 15','Generic',['9H'],1,5],['شووشەی iPhone 16 Pro Max','Generic',['9H'],1.5,6],['شووشەی S24 Ultra','Generic',['UV'],4,12],['شووشەی A56','Generic',['9H'],1,4],['شووشەی تایبەتمەندی iPhone','Generic',['Privacy'],2.5,8]]
  };
  const T = { categories: [], products: [], sales: [], repairs: [], debts: [], plans: [], expenses: [], invoices: [], users: [], settings: [] };
  let k = 0;
  for(const [cat, rows] of Object.entries(list)) {
    T.categories.push({ id: id(), name: cat, created_at: ago(400) });
    for(const [name, brand, models, buy, sell] of rows) models.forEach((model, i) => {
      k++;
      const extra = i * Math.round(buy * 0.09), c = colors[k % colors.length];
      T.products.push({ id: id(), name, brand, model, category: cat, buy_price: (buy + extra) * 1000, sell_price: (sell + extra) * 1000,
        qty: k % 13 === 0 ? int(0, 3) : buy > 300 ? int(6, 14) : int(12, 60), notes: '', barcode: '2000' + String(10000000 + k * 7919), image_url: img(cat, c), created_at: ago(30 + k * 2) });
    });
  }

  // یەک ساڵ فرۆشتن، بە زیادبوونی هێواش
  const cheap = T.products.filter(p => p.buy_price < 100000), dear = T.products.filter(p => p.buy_price >= 100000);
  const minutesToday = new Date().getHours() * 60 + new Date().getMinutes();
  for(let d = 364; d >= 0; d--) {
    const n = d === 0 ? 7 : int(1, 2 + Math.round((365 - d) / 110)) + (d < new Date().getDate() ? 2 : 0);
    for(let j = 0; j < n; j++) {
      const g = id(), who = rnd() < 0.35 ? cust() : null, by = pick(staff);
      const at = d === 0 ? ago(0, int(1, Math.max(1, Math.min(600, minutesToday - 1)))) : ago(d, int(-200, 300));
      const items = rnd() < 0.3 ? [pick(dear), pick(cheap)] : [rnd() < 0.42 ? pick(dear) : pick(cheap)];
      items.forEach(p => {
        const q = p.buy_price < 20000 ? int(1, 3) : 1, ret = d > 2 && rnd() < 0.015;
        T.sales.push({ id: id(), sale_group_id: g, product_id: p.id, product_name: p.name, product_model: p.model, unit_price: p.sell_price, buy_price: p.buy_price, qty: q,
          total: p.sell_price * q, profit: (p.sell_price - p.buy_price) * q, returned: ret, returned_at: ret ? ago(d - 1) : null, created_by: by, created_at: at,
          customer_name: who?.name || null, customer_phone: who?.phone || null, warranty: null, invoice_notes: null, invoice_id: null });
      });
    }
  }

  const faults = [['شکانی شاشە',85],['گۆڕینی باتری',35],['چارج ناکات',20],['دەنگی سپیکەر نییە',18],['کامێرای پشتەوە کار ناکات',45],['کەوتۆتە ناو ئاو',60],['سۆفتوێر گیری کردووە',15],['دوگمەی پاوەر',22],['شووشەی پشتەوە شکاوە',40]];
  for(let i = 0; i < 72; i++) {
    const c = cust(), [f, price] = pick(faults), d = i < 5 ? 0 : Math.round(i * 2.6);
    const st = d < 1 ? pick(['received','under_repair','completed']) : d < 7 ? pick(['received','under_repair','waiting_parts','completed']) : pick(['delivered','delivered','delivered','completed']);
    const done = st === 'completed' || st === 'delivered', at = ago(d, d ? int(0, 300) : int(1, Math.max(1, Math.min(500, minutesToday - 1))));
    T.repairs.push({ id: id(), customer_name: c.name, phone: c.phone, device: pick(list['مۆبایل'])[0], device_type: 'مۆبایل', problem: f, cost: (price + int(0, 4) * 5) * 1000, status: st, notes: '', image_url: null, created_by: pick(staff), created_at: at, completed_at: done ? (d > 1 ? ago(d - 1) : at) : null });
  }
  for(let i = 0; i < 42; i++) {
    const c = cust(), amount = int(3, 60) * 10000, st = rnd(), paid = st < 0.35 ? amount : st < 0.7 ? Math.round(amount * rnd() / 5000) * 5000 : 0, d = i * 3 + 1;
    T.debts.push({ id: id(), customer_name: c.name, phone: c.phone, amount, paid_amount: paid, source: 'other', notes: pick(['','بەشە پارەی مۆبایل','ئەکسسوار','لە کۆتایی مانگ دەیداتەوە']), due_date: day(int(-12, 40) - (i > 30 ? 10 : 0)), status: paid >= amount ? 'paid' : 'pending', created_by: pick(staff), created_at: ago(d), invoice_id: null, invoice_paid: 0 });
  }
  for(let m = 0; m < 12; m++) [['کرێی دوکان','کرێی دوکان',600],['مووچەی کارمەندان','مووچەی کارمەند',1350],['کارەبا','تر',int(90, 160)],['ئینتەرنێت','تر',45],['گواستنەوەی کاڵا','گواستنەوە',int(30, 90)],['پاککردنەوە و خزمەتگوزاری','تر',int(20, 45)]]
    .forEach(([title, category, a], i) => T.expenses.push({ id: id(), title, amount: a * 1000, category, note: '', created_by: 'دیمۆ', created_at: ago(m * 30.4 + 2 + i * 0.7) }));
  T.expenses.push({ id: id(), title: 'نان و چای کارمەندان', amount: 15000, category: 'تر', note: '', created_by: 'ئارام', created_at: ago(0, 1) });
  [['داواکاری کاڵای نوێ','iPhone 16 — 10 دانە\nGalaxy A56 — 15 دانە\nکەیس و شووشە بۆ هەردووکیان','active'],['ئۆفەری کۆتایی هەفتە','لەگەڵ هەر مۆبایلێک شووشەی پاراستن بە دیاری','active'],['پەیوەندی بە کڕیارە قەرزدارەکان','ئەوانەی مۆڵەتیان تێپەڕیوە','active'],['ڕێکخستنەوەی ڤیترین','بەشی سمارت واچ بگوازرێتەوە بۆ پێشەوە','done'],['ژماردنی کۆگا','هەموو سەرەتای مانگێک','done']]
    .forEach(([title, content, status], i) => T.plans.push({ id: id(), title, content, status, created_by: 'دیمۆ', created_at: ago(i * 4 + 1) }));

  const perm = secs => Object.fromEntries(secs.map(x => [x, { view: true, add: true, edit: true, delete: false }]));
  T.users.push({ ...DEMO_USER, active: true, created_at: ago(400) },
    { id: id(), name: 'ئارام', role: 'employee', active: true, permissions: perm(['sales','inventory','repairs']), created_at: ago(300) },
    { id: id(), name: 'شاگوڵ', role: 'employee', active: true, permissions: perm(['sales','debts','invoices']), created_at: ago(200) },
    { id: id(), name: 'دیار', role: 'employee', active: false, permissions: perm(['repairs']), created_at: ago(150) });
  T.settings.push({ id: 1, store_name: 'دوکانی دیمۆ', store_phone: '07500000000', store_address: 'هەولێر — شەقامی نموونە', primary_color: '#0061fe', secondary_color: '#00a884', theme_mode: 'light', font_size: 'medium', density: 'normal', bg_pattern: 'default', bg_color: '#080d1a', image_size: 44, currency: 'iqd', auto_print: false,
    receipt_header_text: '', receipt_phone_text: '', receipt_address_text: '', receipt_date_position: 'top', receipt_footer_text: 'سوپاس بۆ کڕینت', receipt_show_number: true, receipt_show_qr: false, receipt_qr_data: '', receipt_paper_width: '80' });
  T.invoices.push({ id: '__settings__', data: { logoText: 'دوکانی دیمۆ', currency: 'usd', rate: 1500, accent: '#0061fe', sellerPhone: '07500000000' }, created_at: ago(400) });

  const jobs = [];
  for(let i = 0; i < 38; i++) {
    const c = cust(), p = pick(dear), a = pick(cheap), iqd = rnd() < 0.3, price = x => iqd ? x : Math.round(x / 1500 * 100) / 100;
    const items = [p, ...(rnd() < 0.6 ? [a] : [])].map((x, n) => ({ productId: x.id, code: x.barcode, name: `${x.name} - ${x.model}`, details: n ? '' : 'IMEI 35' + String(int(1e6, 9e6)) + String(int(1e5, 9e5)), qty: 1, price: price(x.sell_price), gift: false, image: x.image_url }));
    const total = items.reduce((t, x) => t + x.price, 0), when = ago((37 - i) * 2.5, 30);
    jobs.push({ id: id(), number: 1001 + i, docType: 'فرۆشتن', posted: true, date: when, currency: iqd ? 'iqd' : 'usd', rate: 1500, customer: { name: c.name, code: String(int(100000, 999999)), phone: c.phone, address: pick(['هەولێر','سلێمانی','دهۆک','کەرکووک']) }, seller: { name: pick(staff), phone: '07500000000' },
      items, discount: 0, paid: rnd() < 0.75 ? total : Math.round(total * 0.6), notes: '', createdBy: 'دیمۆ', createdAt: when });
  }
  return { T, jobs };
}

function createDemoClient() {
  const KEY = 'ms_demo_db';
  let T, rev = 1, timer;
  const save = () => { rev++; clearTimeout(timer); timer = setTimeout(() => { try { sessionStorage.setItem(KEY, JSON.stringify(T)); } catch(e) {} }, 400); };
  const err = (message, code = 'P0001') => { const e = new Error(message); e.code = code; return e; };
  const now = () => new Date().toISOString();
  const by = (t, id) => T[t].find(x => x.id === id);
  const isDone = s => s === 'completed' || s === 'delivered';

  const unpost = inv => {
    T.sales.filter(s => s.invoice_id === inv && !s.returned).forEach(s => { const p = by('products', s.product_id); if(p) p.qty += s.qty; });
    T.sales = T.sales.filter(s => s.invoice_id !== inv || s.returned);
  };
  const RPC = {
    app_me: () => ({ ...DEMO_USER, rev }), app_logout: () => null, ping: () => 'ok',
    app_change_my_pin: () => 'ok', app_set_reset_pin: () => 'ok',
    app_products: () => T.products, app_sales: () => T.sales,
    app_sell({ p, p_force }) {
      if(T.sales.some(s => s.sale_group_id === p.group_id)) return { status: 'dup' };
      for(const i of p.items) {
        const x = by('products', i.product_id);
        if(!x && !p_force) throw err('missing:' + i.name);
        if(x && x.qty < i.qty && !p_force) throw err(`stock:${x.name}:${x.qty}`);
      }
      const at = p_force ? p.created_at : now();
      T.sales.unshift(...p.items.map(i => {
        const x = by('products', i.product_id), buy = x ? x.buy_price : i.unit_price;
        if(x) x.qty = Math.max(0, x.qty - i.qty);
        return { id: i.id, sale_group_id: p.group_id, product_id: x?.id || null, product_name: x?.name || i.name, product_model: x?.model || null, unit_price: i.unit_price, buy_price: buy, qty: i.qty, total: i.unit_price * i.qty, profit: (i.unit_price - buy) * i.qty, returned: false, returned_at: null, created_by: DEMO_USER.name, created_at: at, invoice_id: null };
      }));
      return { status: 'ok', short: [] };
    },
    app_return_sale({ p_id }) {
      const s = by('sales', p_id);
      if(!s) return 'missing';
      if(s.returned) return 'already';
      s.returned = true; s.returned_at = now();
      const p = by('products', s.product_id); if(p) p.qty += s.qty;
      const d = s.invoice_id && T.debts.find(d => d.invoice_id === s.invoice_id);
      if(d) { d.amount = Math.max(d.paid_amount, d.amount - s.total); if(d.amount <= d.paid_amount) d.status = 'paid'; }
      return 'ok';
    },
    app_set_sale_prices({ p }) {
      if(p.some(x => by('sales', x.id)?.invoice_id)) throw err('edit_invoice');
      p.forEach(x => { const s = by('sales', x.id); if(s) Object.assign(s, { unit_price: x.price, total: x.price * s.qty, profit: (x.price - s.buy_price) * s.qty }); });
      return 'ok';
    },
    app_set_sale_info({ p: { ids, ...info } }) { ids.forEach(i => Object.assign(by('sales', i) || {}, info)); return 'ok'; },
    app_pay_debt({ p_id, p_amount }) {
      const d = by('debts', p_id);
      if(!d) return 'missing';
      if(!(p_amount > 0) || p_amount > d.amount - d.paid_amount) return 'amount';
      d.paid_amount += p_amount; if(d.paid_amount >= d.amount) d.status = 'paid';
      return 'ok';
    },
    app_rename_category({ p_id, p_name }) {
      const c = by('categories', p_id); if(!c) return 'missing';
      T.products.forEach(p => { if(p.category === c.name) p.category = p_name; });
      c.name = p_name; return 'ok';
    },
    app_save_invoice({ p_data: v, p_force }) {
      const put = () => { const r = by('invoices', v.id); if(r) r.data = structuredClone(v); else T.invoices.push({ id: v.id, data: structuredClone(v), created_at: now() }); };
      if(T.sales.some(s => s.invoice_id === v.id && s.returned)) { put(); return { status: 'frozen' }; }
      const post = v.posted && (v.docType || 'فرۆشتن') === 'فرۆشتن', d = T.debts.find(d => d.invoice_id === v.id), extra = d ? d.paid_amount - d.invoice_paid : 0;
      const snap = JSON.stringify([T.products, T.sales]);
      try {
        const oldBuy = Object.fromEntries(T.sales.filter(s => s.invoice_id === v.id).map(s => [s.product_name, s.buy_price]));
        unpost(v.id);
        if(!post) {
          if(d && extra > 0) throw err('debt_paid');
          T.debts = T.debts.filter(x => x !== d); put(); return { status: 'saved' };
        }
        const cur = T.settings[0].currency === 'usd' ? 'usd' : 'iqd', ic = v.currency === 'iqd' ? 'iqd' : 'usd', rate = Number(v.rate) || 0;
        if(ic !== cur && !rate) throw err('rate');
        const f10 = cur === 'usd' ? 100 : 1, round = x => Math.round(x * f10) / f10, k = ic === cur ? 1 : cur === 'iqd' ? rate : 1 / rate;
        const price = i => i.gift ? 0 : Number(i.price) || 0, sub = v.items.reduce((t, i) => t + price(i) * i.qty, 0);
        const f = sub > 0 ? Math.max(0, sub - (Number(v.discount) || 0)) / sub : 1;
        let total = 0;
        for(const i of v.items) {
          const x = by('products', i.productId), q = Number(i.qty);
          if(x && x.qty < q && !p_force) throw err(`stock:${x.name}:${x.qty}`);
          const conv = x && (ic === 'usd' ? Math.round(x.sell_price / rate * 100) / 100 : Math.round(x.sell_price * rate));
          const unit = x && k !== 1 && price(i) === conv ? x.sell_price : round(price(i) * k), line = round(unit * q * f), buy = x ? oldBuy[i.name] ?? x.buy_price : line / q;
          T.sales.push({ id: crypto.randomUUID(), sale_group_id: v.id, invoice_id: v.id, product_id: x?.id || null, product_name: i.name, product_model: null, unit_price: line / q, buy_price: buy, qty: q, total: line, profit: x ? line - buy * q : 0, returned: false, returned_at: null, created_by: v.createdBy, created_at: v.date, customer_name: v.customer?.name || null, customer_phone: v.customer?.phone || null });
          if(x) x.qty = Math.max(0, x.qty - q);
          total += line;
        }
        const p0 = Number(v.paid) || 0, paid = p0 >= Math.round(sub * f * 100) / 100 ? total : Math.min(total, round(p0 * k));
        if(d) { const a = Math.max(total, extra); Object.assign(d, { customer_name: v.customer?.name || d.customer_name, phone: v.customer?.phone || '', amount: a, invoice_paid: paid, paid_amount: Math.min(a, paid + extra), status: paid + extra >= total ? 'paid' : 'pending' }); }
        else if(paid < total) {
          if(!v.customer?.name) throw err('debt_name');
          T.debts.push({ id: crypto.randomUUID(), customer_name: v.customer.name, phone: v.customer.phone || '', amount: total, paid_amount: paid, invoice_paid: paid, source: 'invoice', notes: 'وەصڵ #' + v.number, due_date: null, status: 'pending', created_by: DEMO_USER.name, created_at: v.date, invoice_id: v.id });
        }
        put();
        return { status: 'posted', debt: Math.max(0, total - paid - extra), short: [] };
      } catch(e) { [T.products, T.sales] = JSON.parse(snap); throw e; }
    },
    app_delete_invoice({ p_id }) {
      if(T.debts.some(d => d.invoice_id === p_id && d.paid_amount > d.invoice_paid)) throw err('debt_paid');
      unpost(p_id);
      T.sales.forEach(s => { if(s.invoice_id === p_id) s.invoice_id = null; });
      T.debts = T.debts.filter(d => d.invoice_id !== p_id); T.invoices = T.invoices.filter(i => i.id !== p_id);
      return 'ok';
    },
    app_reset_all: () => { ['sales','repairs','debts','products','plans','expenses'].forEach(t => { T[t] = []; }); return 'ok'; },
    app_backup: () => ({ format: 'jehane-backup', version: 2, exported_at: now(), tables: T }),
    app_restore({ p }) {
      return Object.fromEntries(['categories','products','invoices','sales','repairs','debts','plans','expenses'].map(t => {
        const add = (p.tables[t] || []).filter(r => !by(t, r.id)); T[t].push(...structuredClone(add)); return [t, add.length];
      }));
    }
  };
  const READS = ['app_me','app_products','app_sales','app_backup','ping','app_logout'];

  // دروستکەری داواکاری، بە هەمان شێوازی supabase-js
  class Q {
    constructor(o) { this.o = { op: 'select', f: [], ord: [], ...o }; }
    select() { if(this.o.op !== 'select') this.o.ret = true; return this; }
    insert(d) { this.o.op = 'insert'; this.o.d = d; return this; }
    upsert(d) { this.o.op = 'upsert'; this.o.d = d; return this; }
    update(d) { this.o.op = 'update'; this.o.d = d; return this; }
    delete() { this.o.op = 'delete'; return this; }
    eq(c, v) { this.o.f.push(r => r[c] === v); return this; }
    neq(c, v) { this.o.f.push(r => r[c] !== v); return this; }
    in(c, v) { this.o.f.push(r => v.includes(r[c])); return this; }
    order(c, x) { this.o.ord.push([c, x?.ascending === false ? -1 : 1]); return this; }
    range(a, b) { this.o.r = [a, b]; return this; }
    single() { this.o.one = true; return this; }
    run() {
      const o = this.o, match = r => o.f.every(f => f(r));
      let rows;
      if(o.rpc) {
        const data = RPC[o.rpc](structuredClone(o.args || {}));
        if(!READS.includes(o.rpc)) save();
        if(!Array.isArray(data)) return structuredClone(data);
        rows = data;
      } else if(o.op === 'select') rows = T[o.t].filter(match);
      else {
        save();
        if(o.op === 'delete') { T[o.t] = T[o.t].filter(r => !match(r)); return null; }
        const fix = r => { if(o.t === 'repairs') r.completed_at = isDone(r.status) ? r.completed_at || now() : null; if(o.t === 'users') delete r.pin; return r; };
        if(o.op === 'update') { T[o.t].filter(match).forEach(r => fix(Object.assign(r, structuredClone(o.d)))); return null; }
        rows = [].concat(o.d).map(d => {
          if(o.t === 'products' && d.barcode && T.products.some(p => p.barcode === d.barcode)) throw err('duplicate', '23505');
          if(o.t === 'categories' && T.categories.some(c => c.name === d.name)) throw err('duplicate', '23505');
          const old = d.id != null && by(o.t, d.id);
          if(old && o.op === 'insert') throw err('duplicate', '23505');
          if(old) return Object.assign(old, structuredClone(d));
          const row = fix({ id: crypto.randomUUID(), created_at: now(), ...structuredClone(d) });
          T[o.t].unshift(row); return row;
        });
        if(!o.ret) return null;
      }
      if(o.ord.length) rows = [...rows].sort((a, b) => { for(const [c, d] of o.ord) { if(a[c] < b[c]) return -d; if(a[c] > b[c]) return d; } return 0; });
      if(o.r) rows = rows.slice(o.r[0], o.r[1] + 1);
      return structuredClone(o.one ? rows[0] || null : rows);
    }
    then(ok, bad) {
      return Promise.resolve().then(() => { try { return { data: this.run(), error: null }; } catch(error) { return { data: null, error }; } }).then(ok, bad);
    }
  }

  try { T = JSON.parse(sessionStorage.getItem(KEY)); } catch(e) {}
  if(!T) {
    const seed = demoSeed();
    T = seed.T;
    seed.jobs.forEach(j => RPC.app_save_invoice({ p_data: j, p_force: true }));
    T.products.forEach((p, i) => { if(p.qty < 6 && i % 13 !== 12) p.qty += 8; });
    save();
  }

  const files = {};
  return {
    from: t => new Q({ t }),
    rpc: (rpc, args) => new Q({ rpc, args }),
    storage: { from: () => ({
      upload: async (path, blob) => { files[path] = URL.createObjectURL(blob); return { error: null }; },
      getPublicUrl: path => ({ data: { publicUrl: files[path] } })
    }) }
  };
}

function exitDemo(restart) {
  ['ms_demo_db', ...(restart ? [] : ['ms_demo'])].forEach(k => sessionStorage.removeItem(k));
  Object.keys(localStorage).filter(k => k.startsWith('demo_')).forEach(k => localStorage.removeItem(k));
  indexedDB.deleteDatabase('MobileStoreDemoDB');
  location.replace(restart ? 'index.html' : 'login.html');
}

if(DEMO) {
  // لە دیمۆدا هیچ پەیامێک بۆ کەس نانێردرێت
  const open = window.open.bind(window);
  window.open = (url, ...a) => {
    if(/wa\.me/.test(url)) { toast('لە دیمۆدا WhatsApp نانێردرێت', 'info'); return null; }
    return open(url, ...a);
  };
  document.querySelector('.main').insertAdjacentHTML('afterbegin', `<div class="demo-bar">
    <span><b>دیمۆ</b> داتای نموونەیی</span>
    <button onclick="exitDemo(true)">لە سەرەتاوە</button><button onclick="exitDemo()">دەرچوون</button></div>`);
  document.querySelector('.header').insertAdjacentHTML('beforeend', '<span class="demo-chip">DEMO</span>');
}
