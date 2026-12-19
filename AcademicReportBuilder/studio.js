/*! Studio Academic 1.0 — the Report and Seminar systems in one place. DevMuhamad.com */
(function(){
/* each system's own code is in its own file (studio-report.js / studio-seminar.js): only the open one is downloaded */
var APPS = {};
/* ================= Studio Academic: one home for the Report and Seminar systems =================
   One system runs per page (they share names such as S, view, renderEd), so choosing the other kind
   reopens the page with ?app=… — the home, the choice and the hand-over all live here. */
var SA = window.SA = {v: "5.6"};
SA.def = function (k, o) { APPS[k] = o };

/* all the CSS lives in studio-report.css / studio-seminar.css (sections marked  /*@@sa:name@@*\/ ). It is read once and handed out as <style> text,
   exactly as before, because codes.js builds the PDF / Word pages from those <style> elements. */
function cssURL() { return "studio-" + APP + ".css?v=" + SA.v }
function cssParse(txt) {
  var o = {}, p = String(txt || "").split(/\/\*@@sa:([\w-]+)@@\*\/\n/);
  for (var i = 1; i + 1 < p.length; i += 2) o[p[i]] = p[i + 1].slice(0, -1);
  return o;
}
SA.css = function () {
  if (SA._css) return SA._css;
  var t = {};
  function load(url) {
    try {
      var x = new XMLHttpRequest(); x.open("GET", url, false); x.send();
      if (x.status !== 200 && x.status !== 0) return false;
      t = cssParse(x.responseText);
      return !!t.common;
    } catch (e) { return false }
  }
  if (!load(cssURL())) load(cssURL());
  /* no copy from the internet or the browser (offline after the browser cache was cleared): the service worker's copy is used (cssLate) */
  if (!t.common) SA._cssLate = true;
  return SA._css = t;
};
/* offline fallback: the stylesheet comes from the service worker; then the same text is put in the same <style> elements */
function cssLate(els) {
  var d = document, u = cssURL();
  try { d.write('<link rel="stylesheet" id="sa-css-late" href="' + u + '">') } catch (e) {}
  try {
    fetch(u).then(function (r) { if (!r.ok) throw 0; return r.text() }).then(function (txt) {
      var o = cssParse(txt); if (!o.common) return;
      for (var k in o) SA._css[k] = o[k];
      els.forEach(function (x) { x[0].textContent = o[x[1]] || "" });
      var l = d.getElementById("sa-css-late"); if (l) l.remove();
    }).catch(function () {});
  } catch (e) {}
}
/* the service worker does not see the page's own CSS read above, so a copy is handed to it once the page is ready (for offline use) */
function cssKeep() {
  try {
    var sw = navigator.serviceWorker; if (!sw || !window.fetch) return;
    var done = false, go = function () { if (done || !sw.controller) return; done = true; fetch(cssURL()).catch(function () {}) };
    if (sw.controller) go(); else sw.addEventListener("controllerchange", go);
  } catch (e) {}
}
addEventListener("load", function () { setTimeout(cssKeep, 2500) });
var LS = {
  g: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v } catch (x) { return d } },
  s: function (k, v) { try { localStorage.setItem(k, v) } catch (x) {} },
  r: function (k) { try { localStorage.removeItem(k) } catch (x) {} }
};
var KEYS = {report: "academic-report-builder-v1", seminar: "academic-seminar-builder-v1", poster: "academic-poster-builder-v1", cv: "acvb2"};
var UIK = {report: "rb-ui-lang", seminar: "sb-ui-lang", poster: "pb-ui-lang", cv: "cv-ui-lang"};
var SYS = ["report", "seminar", "poster", "cv"];
var Q = (function () { try { return new URLSearchParams(location.search) } catch (x) { return {get: function () { return null }} } })();
var APP = (function () {
  var a = Q.get("app");
  if (SYS.indexOf(a) < 0) a = LS.g("sa-app", "report");
  return SYS.indexOf(a) < 0 ? "report" : a;
})();
var OTHERS = SYS.filter(function (k) { return k !== APP });
var DO = Q.get("do");
SA.app = APP;
LS.s("sa-app", APP);

/* one interface language for both systems */
(function () {
  var ok = function (v) { return v === "en" || v === "ckb" || v === "ar" };
  var l = LS.g("sa-ui-lang", "");
  if (!ok(l)) { [APP].concat(OTHERS).some(function (k) { var a = LS.g(UIK[k], ""); if (ok(a)) { l = a; return true } }) }
  if (ok(l)) { LS.s("sa-ui-lang", l); SYS.forEach(function (k) { LS.s(UIK[k], l) }) }
})();
function lang() {
  try { if (typeof UIL === "string") return UIL } catch (x) {}
  var l = LS.g("sa-ui-lang", "");
  if (l === "ckb" || l === "ar") return l;
  if (l === "en") return "en";
  var n = (navigator.language || "").toLowerCase();
  return n.indexOf("ar") === 0 ? "ar" : (n.indexOf("ckb") === 0 || n.indexOf("ku") === 0) ? "ckb" : "en";
}

/* v5.6: the interface font of Kurdish and Arabic (Noto Sans Arabic) is asked for at once when the interface is Kurdish
   or Arabic, and quietly after the page has opened when it is English, so switching language never waits for a font */
(function () {
  var dir = "/AcademicReportBuilder/fonts/", files = ["NotoSansArabic-arabic.woff2?v=1", "NotoSansArabic-latin.woff2?v=1"];
  function pre() { try { files.forEach(function (f) { var l = document.createElement("link"); l.rel = "preload"; l.as = "font"; l.type = "font/woff2"; l.crossOrigin = "anonymous"; l.href = dir + f; document.head.appendChild(l) }) } catch (x) {} }
  function warm() { try { if (document.fonts && document.fonts.load) ["400", "700"].forEach(function (w) { document.fonts.load(w + ' 16px "Noto Sans Arabic"', "\u06A9\u0648\u0631\u062F\u06CC Ab").catch(function () {}) }) } catch (x) {} }
  try { if (lang() !== "en") pre(); else window.addEventListener("load", function () { setTimeout(warm, 1200) }) } catch (x) {}
})();

/* ---------- words ---------- */
var W = {
  en: {brand: "Studio Academic", morn: "Good morning", noon: "Good afternoon", eve: "Good evening",
    hi: "What are you making today?", sub: "Academic reports, seminars, posters and CVs — written, designed and ready to print.",
    create: "Create", report: "Report", seminar: "Seminar", poster: "Poster", cv: "CV", ctip: "One A4 page, ready to send for jobs",
    rtip: "AI, lab report or paste", stip: "AI or paste text", ptip: "AI or paste text — one page, ready to print", cont: "Continue", untitled: "Untitled",
    step: "Step {k} of 3", steps: ["Content", "Design", "Download"], pages: "{n} pages", slides: "{n} slides",
    more: "More ways to start", write: "Write it myself", writeSub: "Open the editor and type your own content", open: "Open saved file", openSub: "PDF · Word · PowerPoint",
    x2r: "Make slides from this report", x2s: "Make a report from this seminar",
    code: "Free to make. You need a code to download.", dev: "Developed by", lang: "Interface language", help: "How to use", legal: "Terms & Privacy",
    intro: "Academic reports, seminars and posters, ready in minutes", chips: ["AI writing", "Reports", "Seminars", "Posters"],
    load: ["Loading fonts", "Preparing editor", "Ready"], opening: "Opening…"},
  ckb: {brand: "ستۆدیۆی ئەکادیمی", morn: "بەیانیت باش", noon: "ڕۆژت باش", eve: "ئێوارەت باش",
    hi: "ئەمڕۆ چی دروست دەکەیت؟", sub: "ڕاپۆرت، سیمینار، پۆستەر و CVـی ئەکادیمی؛ نووسراو، دیزاینکراو و ئامادەی چاپ.",
    create: "دروستکردن", report: "ڕاپۆرت", seminar: "سیمینار", poster: "پۆستەر", cv: "CV", ctip: "یەک لاپەڕەی A4، ئامادە بۆ ناردن بۆ کار",
    rtip: "لاب ڕاپۆرت، لکاندن یان AI", stip: "لکاندنی دەق یان AI", ptip: "لکاندنی دەق یان AI — یەک لاپەڕە، ئامادەی چاپ", cont: "بەردەوامبوون", untitled: "بێ ناونیشان",
    step: "هەنگاوی {k} لە 3", steps: ["ناوەڕۆک", "دیزاین", "داگرتن"], pages: "{n} لاپەڕە", slides: "{n} سلاید",
    more: "ڕێگاکانی تری دەستپێکردن", write: "خۆم دەینووسم", writeSub: "دەستکاریکەر بکەرەوە و ناوەڕۆکی خۆت بنووسە", open: "کردنەوەی فایلی پاشەکەوتکراو", openSub: "PDF · Word · PowerPoint",
    x2r: "سلاید لەم ڕاپۆرتە دروست بکە", x2s: "ڕاپۆرت لەم سیمینارە دروست بکە",
    code: "دروستکردن بەخۆڕاییە. بۆ داگرتن کۆدت پێویستە.", dev: "پەرەپێدراوە لەلایەن", lang: "زمانی ڕووکار", help: "چۆن بەکاری بهێنم؟", legal: "مەرج و تایبەتمەندی",
    intro: "ڕاپۆرت، سیمینار و پۆستەری ئەکادیمی، ئامادە لە چەند خولەکێکدا", chips: ["نووسینی AI", "ڕاپۆرت", "سیمینار", "پۆستەر"],
    load: ["بارکردنی فۆنتەکان", "ئامادەکردنی دەستکاریکەر", "ئامادەیە"], opening: "دەکرێتەوە…"},
  ar: {brand: "الاستوديو الأكاديمي", morn: "صباح الخير", noon: "مساء الخير", eve: "مساء الخير",
    hi: "ماذا ستُنشئ اليوم؟", sub: "تقارير وسمنارات وملصقات وسير ذاتية أكاديمية؛ مكتوبة ومصممة وجاهزة للطباعة.",
    create: "إنشاء", report: "تقرير", seminar: "سمنار", poster: "ملصق", cv: "سيرة ذاتية", ctip: "صفحة A4 واحدة جاهزة للإرسال إلى العمل",
    rtip: "ذكاء اصطناعي أو تقرير مختبر أو لصق", stip: "ذكاء اصطناعي أو لصق نص", ptip: "ذكاء اصطناعي أو لصق نص — صفحة واحدة جاهزة للطباعة", cont: "متابعة", untitled: "بدون عنوان",
    step: "الخطوة {k} من 3", steps: ["المحتوى", "التصميم", "التنزيل"], pages: "{n} صفحات", slides: "{n} شرائح",
    more: "طرق أخرى للبدء", write: "سأكتبه بنفسي", writeSub: "افتح المحرر واكتب المحتوى بنفسك", open: "فتح ملف محفوظ", openSub: "PDF · Word · PowerPoint",
    x2r: "أنشئ شرائح من هذا التقرير", x2s: "أنشئ تقريراً من هذا السمنار",
    code: "الإنشاء مجاني. تحتاج إلى رمز للتنزيل.", dev: "تطوير", lang: "لغة الواجهة", help: "كيفية الاستخدام", legal: "الشروط والخصوصية",
    intro: "تقارير وسمنارات وملصقات أكاديمية جاهزة في دقائق", chips: ["كتابة بالذكاء الاصطناعي", "تقارير", "سمنارات", "ملصقات"],
    load: ["تحميل الخطوط", "تجهيز المحرر", "جاهز"], opening: "جارٍ الفتح…"}
};
function T() { return W[lang()] || W.en }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c] }) }

/* ---------- icons ---------- */
var CAP = "<svg viewBox='0 0 32 32' aria-hidden='true'><path d='M16 5 2 12l14 7 14-7z'/><path d='M8 16.2v5.1c0 1.7 3.6 3.4 8 3.4s8-1.7 8-3.4v-5.1l-8 4z'/><path d='M28 13v8' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'/><circle cx='28' cy='22.6' r='1.8'/></svg>";
var IP = {
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.6 2.8 2.6 15.2 0 18M12 3c-2.6 2.8-2.6 15.2 0 18",
  help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17h.01",
  next: "M9 5l7 7-7 7", plus: "M12 5v14M5 12h14",
  doc: "M7 3h7l5 5v13H7zM14 3v5h5M10 12h6M10 16h6",
  slide: "M3 5h18v12H3zM12 17v4M8 21h8M7 9h6M7 12.5h4",
  pen: "M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10zM14 7l3 3",
  upl: "M12 16V4m-5 5 5-5 5 5M5 20h14",
  swap: "M4 8h13l-3.5-3.5M20 16H7l3.5 3.5",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16v4M17 18h4",
  check: "M5 12.5l4.2 4.2L19 7",
  poster: "M6 3h12v18H6zM9 6.5h6M9 9.5h6M9 13h2.5v4H9zM13.5 13H15M13.5 15.5H15",
  cv: "M5 3h14v18H5zM9.5 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7 13.5c.5-1.4 1.4-2 2.5-2s2 .6 2.5 2M14 7h3M14 10h3M8 16.5h9M8 19h6"
};
function ic(n, c) { return "<svg class='sa-i" + (c ? " " + c : "") + "' viewBox='0 0 24 24' aria-hidden='true'><path d='" + IP[n] + "'/></svg>" }

/* ---------- what each system holds right now ---------- */
function stepOf() {
  try { var L = (window.__wzLast && __wzLast()) || {c: "sections"}, c = innerWidth >= (APP === "poster" || APP === "cv" ? 900 : 760) && L.c == "dl" ? "appearance" : L.c; return {sections: 0, appearance: 1, dl: 2}[c] || 0 } catch (x) { return 0 }
}
function metaNow() {
  try {
    if (APP === "poster") return {has: typeof hasPoster === "function" ? !!hasPoster() : false, t: String((S.info && S.info.title) || "").trim(), k: stepOf(), n: (S.sections || []).length, ts: Date.now()};
    if (APP === "cv") { var cd = S.data[S.cl] || S.data.en; return {has: typeof hasCV === "function" ? !!hasCV() : false, t: String(cd.name || "").trim(), k: stepOf(), n: (cd.sections || []).filter(function (x) { return x.show !== false }).length, ts: Date.now()} }
    var has = typeof reportHasContent === "function" ? !!reportHasContent() : false;
    return {has: has, t: String((S.info && S.info.title) || "").trim(), k: stepOf(), n: (S.pages || []).length, ts: Date.now()};
  } catch (x) { return null }
}
function saveMeta() { var m = metaNow(); if (m) LS.s("sa-meta-" + APP, JSON.stringify(m)) }
function metaOther(k) {
  try { var m = JSON.parse(LS.g("sa-meta-" + k, "null")); if (m && typeof m === "object") return m } catch (x) {}
  try { /* opened before the Studio: read the saved work itself */
    var d = JSON.parse(LS.g(KEYS[k], "null"));
    if (k === "cv") { if (!d || !d.data) return null; var c = d.data[d.cl] || d.data.en || {}, nm = String(c.name || "").trim(); return {has: !d.banner || !!(nm && nm !== "Your Full Name" && nm !== "ناوی تەواوی تۆ"), t: nm, k: -1, n: (c.sections || []).length, ts: 0} }
    if (!d || !d.info) return null;
    var t = String(d.info.title || "").trim();
    if (k === "poster") return {has: !!(d.ready && !d.demo && Array.isArray(d.sections) && d.sections.length), t: t, k: -1, n: (d.sections || []).length, ts: 0};
    return {has: !!t, t: t, k: -1, n: (d.pages || []).length, ts: 0};
  } catch (x) { return null }
}

/* ---------- file hand-over between the two systems (IndexedDB) ---------- */
function idb(fn) {
  return new Promise(function (res, rej) {
    try {
      var r = indexedDB.open("studio-academic", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("kv") };
      r.onerror = function () { rej(r.error) };
      r.onsuccess = function () { var db = r.result; try { fn(db, function (v) { db.close(); res(v) }, function (e) { db.close(); rej(e) }) } catch (e) { db.close(); rej(e) } };
    } catch (e) { rej(e) }
  });
}
function stash(f) {
  return f.arrayBuffer().then(function (buf) {
    return idb(function (db, ok, bad) {
      var tx = db.transaction("kv", "readwrite"); tx.objectStore("kv").put({n: f.name, t: f.type, m: f.lastModified, b: buf, at: Date.now()}, "file");
      tx.oncomplete = function () { ok(true) }; tx.onerror = function () { bad(tx.error) };
    });
  });
}
function unstash() {
  return idb(function (db, ok, bad) {
    var tx = db.transaction("kv", "readwrite"), st = tx.objectStore("kv"), g = st.get("file"), v = null;
    g.onsuccess = function () { v = g.result; st.delete("file") };
    tx.oncomplete = function () { ok(v && Date.now() - v.at < 6e5 ? new File([v.b], v.n, {type: v.t, lastModified: v.m}) : null) };
    tx.onerror = function () { bad(tx.error) };
  });
}
/* which system made this file? (each one hides its own mark in the files it writes) */
function kindOf(buf, name) {
  var u = new Uint8Array(buf), n = String(name || "").toLowerCase(), s = "";
  try { s = new TextDecoder("latin1").decode(u) } catch (x) {}
  var zip = u[0] === 0x50 && u[1] === 0x4B, pdf = u[0] === 0x25 && u[1] === 0x50 && u[2] === 0x44 && u[3] === 0x46;
  if (zip) {
    if (s.indexOf("docProps/seminar.bin") >= 0) return "seminar";
    if (s.indexOf("docProps/report.bin") >= 0) return "report";
  } else if (pdf) {
    /* a saved draft (its mark sits at the start of the file): a Poster draft opens in the Poster, a Report / Seminar draft never in the Poster */
    var hd = s.slice(0, 400);
    if (hd.indexOf("APDRF1:") >= 0) return "poster";
    if (hd.indexOf("ACDRF1:") >= 0) return "cv";
    if (hd.indexOf("ABDRF1:") >= 0) return APP === "poster" || APP === "cv" ? "report" : null;
    var a = s.lastIndexOf("SBLD1:"), b = s.lastIndexOf("RBLD1:"), c = s.lastIndexOf("PBLD1:"), v = s.lastIndexOf("CBLD1:");
    if (v > a && v > b && v > c) return "cv";
    if (c > a && c > b) return "poster"; if (a > b) return "seminar"; if (b > a) return "report";
  }
  if (/\.pptx?$/.test(n)) return "seminar";
  if (/\.docx?$/.test(n)) return "report";
  return null;
}
function feed(f) {
  try { openUF() } catch (x) { return }
  var inp = document.getElementById("ufi"); if (!inp || !f) return;
  try { var dt = new DataTransfer(); dt.items.add(f); inp.files = dt.files; inp.dispatchEvent(new Event("change", {bubbles: true})) } catch (x) {}
}

/* ---------- actions inside the running system ---------- */
function tap(attrs, inEd) {
  var host = inEd ? document.getElementById("ed") : document.body; if (!host) return;
  var b = document.createElement("button"); b.type = "button"; b.style.display = "none";
  for (var k in attrs) b.setAttribute(k, attrs[k]);
  host.appendChild(b); b.click(); if (b.isConnected) b.remove();
}
function run(a, f) {
  if (APP === "poster" || APP === "cv") {   /* the Poster and the CV: the editor opens directly (the CV has no AI: Create opens its editor) */
    if (a === "create") { try { if (APP === "cv") act("edit"); else openUR() } catch (x) {} }
    else if (a === "write" || a === "cont") { try { act("edit") } catch (x) {} }
    else if (a === "open" && f) feed(f);
    return;
  }
  if (a === "create") { try { openUR() } catch (x) {} }
  else if (a === "write") tap({"data-a": "go", "data-v": "pages"}, true);
  else if (a === "cont") tap({"data-wz": "cont"});
  else if (a === "open" && f) feed(f);
}
/* the other system: the page is reopened with it, and the step is done there */
function go(app, a, f) {
  if (app === APP) { run(a, f); return }
  if (go.busy) return; go.busy = true;
  saveMeta();
  var p = f ? stash(f).catch(function () {}) : Promise.resolve();
  p.then(function () {
    LS.s("sa-app", app);
    location.replace(location.pathname + "?app=" + app + (a ? "&do=" + a : ""));
  });
}
SA.go = go;

/* ---------- V4.6: "Your file is ready" — the same window as the Report and the Seminar, for the CV and the Poster ----------
   Each file gets its own button: on phones it opens the share sheet (save to Files, send on WhatsApp…), on computers it downloads.
   Only the Close button closes it, and only after a second tap (a new code is needed to download again). */
SA.showFiles = function (items) {
  var old = document.getElementById("dlres"); if (old) old.remove();
  var L = lang(), one = items.length === 1;
  var TX = {ckb: [one ? "فایلەکەت ئامادەیە" : "فایلەکانت ئامادەن", one ? "لەسەر دوگمەکە دابگرە بۆ شەیرکردن، پاشەکەوتکردن یان ناردنی فایلەکە" : "لەسەر هەر دوگمەیەک دابگرە بۆ شەیرکردن، پاشەکەوتکردن یان ناردنی فایلەکە", "داخستن", "دڵنیایت؟ دووبارە دابگرە"],
    ar: [one ? "ملفك جاهز" : "ملفاتك جاهزة", one ? "اضغط على الزر لمشاركة الملف أو حفظه أو إرساله" : "اضغط على كل زر لمشاركة الملف أو حفظه أو إرساله", "إغلاق", "هل أنت متأكد؟ اضغط مرة أخرى"],
    en: [one ? "Your file is ready" : "Your files are ready", one ? "Tap the button to share, save or send the file" : "Tap each button to share, save or send the file", "Close", "Sure? Tap again"]}[L] || null;
  var T = TX || ["Your file is ready", "Tap the button to share, save or send the file", "Close", "Sure? Tap again"];
  var mobile = function () { try { return matchMedia("(pointer:coarse)").matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) } catch (x) { return false } };
  var saveOne = function (blob, name) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href) }, 60000);
  };
  var shareOne = function (blob, name) {
    if (mobile() && navigator.share && navigator.canShare && typeof File === "function") {
      var f = null; try { f = new File([blob], name, {type: blob.type || (/\.png$/i.test(name) ? "image/png" : "application/pdf")}) } catch (x) {}
      if (f && navigator.canShare({files: [f]})) return navigator.share({files: [f], title: name}).catch(function (x) { if (!(x && x.name === "AbortError")) saveOne(blob, name) });
    }
    saveOne(blob, name); return Promise.resolve();
  };
  var o = document.createElement("div"); o.id = "dlres"; o.dir = L === "en" ? "ltr" : "rtl";
  o.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(15,42,82,.5);display:flex;align-items:center;justify-content:center;padding:18px";
  o.innerHTML = '<div style="background:var(--card,#fff);color:var(--fg,#0f2a52);border-top:4px solid var(--yl,#d8bb74);border-radius:14px;max-width:380px;width:100%;box-sizing:border-box;padding:22px 20px 16px;text-align:center;box-shadow:0 16px 44px rgba(15,42,82,.3)"><h3 style="margin:0 0 6px;color:var(--ac,#143a7b);font-size:19px">' + esc(T[0]) + '</h3><p style="margin:0 0 16px;font-size:14px;color:var(--mut,#51627f)">' + esc(T[1]) + '</p><div id="dlb"></div><button type="button" id="dlx" style="width:100%;min-height:42px;margin-top:6px;border:0;background:transparent;color:var(--mut,#51627f);font-size:14px">' + esc(T[2]) + '</button></div>';
  document.body.appendChild(o);
  var box = o.querySelector("#dlb");
  items.forEach(function (it) {
    var bt = document.createElement("button"); bt.type = "button";
    bt.style.cssText = "width:100%;min-height:48px;margin-bottom:10px;border-radius:10px;background:var(--ac,#143a7b);color:var(--yl,#d8bb74);border:1px solid var(--ac,#143a7b);font-weight:700;font-size:16px;display:flex;align-items:center;justify-content:center;gap:8px";
    bt.innerHTML = "<svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14'/></svg><span>" + (/\.png$/i.test(it.name) ? "PNG" : "PDF") + "</span>";
    bt.onclick = function () { try { shareOne(it.blob, it.name) } catch (x) {} };
    box.appendChild(bt);
  });
  var xb = o.querySelector("#dlx"), xt = 0;
  xb.onclick = function () {
    if (!xb.dataset.arm) { xb.dataset.arm = 1; var h = xb.textContent; xb.textContent = T[3]; xb.style.color = "#b00020"; xb.style.fontWeight = "700"; xt = setTimeout(function () { if (xb.isConnected) { delete xb.dataset.arm; xb.textContent = h; xb.style.color = ""; xb.style.fontWeight = "" } }, 3000); return }
    clearTimeout(xt); o.remove();
  };
  return o;
};

/* ---------- splash (first visit intro / switching systems) ---------- */
function splash(out, intro) {
  var t = T(), rtl = lang() !== "en", el = document.createElement("div");
  el.id = "sa-sp"; el.className = "pz " + (intro ? "intro" : "quick") + (out ? " in" : ""); el.dir = rtl ? "rtl" : "ltr"; el.setAttribute("aria-hidden", "true");
  /* a page being written: the same mark as the loading screen in index.html */
  var h = "<div class='pz-m'><div class='pz-k'><i class='pz-b'></i><div class='pz-f'><i class='pz-h'></i><i class='pz-r'></i><i></i><i></i><i></i><i></i></div></div>";
  if (intro) {
    h += "<h1 class='pz-t'>" + esc(t.brand) + "</h1><p class='pz-s'>" + esc(t.intro) + "</p></div>" +
      "<div class='pz-pb'><div class='pz-tr'><i></i></div><div class='pz-st'>" + esc(t.load[0]) + "</div></div><div class='pz-v'>v" + SA.v + "</div>";
  } else h += "<div class='pz-q'>" + esc(t.opening) + "</div></div>";
  el.innerHTML = h;
  (document.body || document.documentElement).appendChild(el);
  if (out) { requestAnimationFrame(function () { el.classList.remove("in") }); return el }
  var done = false, tm = [];
  function close() {
    if (done) return; done = true; tm.forEach(clearTimeout); el.classList.add("out");
    setTimeout(function () { if (el.isConnected) el.remove() }, 520);
  }
  el.addEventListener("click", close); el.addEventListener("touchstart", close, {passive: true});
  if (intro) {
    var st = el.querySelector(".pz-st");
    tm.push(setTimeout(function () { st.textContent = t.load[1] }, 950));
    tm.push(setTimeout(function () { st.textContent = t.load[2] }, 1900));
    tm.push(setTimeout(close, 2650));
  }
  el._close = close; return el;
}

/* ---------- Home ---------- */
var home = null, langOpen = false;
/* the Poster's own page uses the class "poster", so the Home marks the Poster's cards with "sa-po" */
function kc(k) { return k === "poster" ? "sa-po" : k === "cv" ? "sa-cv" : k }
function tile(k) {
  var t = T(), r = k === "report", p = k === "poster", cv = k === "cv";
  var art = cv ? "<span class='sa-art'><i class='cvp b'></i><i class='cvp f'><span class='cv-hd'><b></b><span><s></s><s class='sh'></s></span></span><u></u><s></s><s></s><s class='sh'></s><u></u><s></s><s class='sh'></s></i></span>"
    : r
    ? "<span class='sa-art'><i class='pg b'></i><i class='pg f'><u></u><s></s><s></s><s class='sh'></s><s></s></i></span>"
    : p ? "<span class='sa-art'><i class='po b'></i><i class='po f'><u></u><span class='po-c'><span><s></s><s></s><s class='sh'></s></span><span><b></b><s></s><s class='sh'></s></span></span><em></em></i></span>"
    : "<span class='sa-art'><i class='sl b'></i><i class='sl f'><u></u><s></s><s class='sh'></s><em><b></b><b></b><b></b></em></i></span>";
  return "<button type='button' class='sa-tile " + kc(k) + "' data-sa='" + k + ":create'><i class='sa-sh'></i>" +
    art +
    "<span class='sa-tt'><b>" + esc(t[k]) + "</b><small><bdi dir='ltr'>" + (r ? "PDF · Word" : p ? "PDF · PNG" : cv ? "PDF · A4" : "PDF · PowerPoint") + "</bdi></small><em>" + esc(r ? t.rtip : p ? t.ptip : cv ? t.ctip : t.stip) + "</em></span>" +
    "<span class='sa-go'><span>" + esc(t.create) + "</span>" + ic("next") + "</span></button>";
}
function card(k, m, live) {
  var t = T(), r = k === "report", n = m.n || 0;
  var bar = m.k >= 0 ? "<span class='sa-bar'>" + [0, 1, 2].map(function (i) { return "<i" + (i <= m.k ? " class='on'" : "") + "></i>" }).join("") + "</span><span class='sa-st'>" + esc(t.step.replace("{k}", m.k + 1)) + " · " + esc(t.steps[m.k]) + "</span>" : "";
  return "<div class='sa-cw'><button type='button' class='sa-card " + kc(k) + "' " + (live && k !== "poster" && k !== "cv" ? "data-wz='cont'" : "data-sa='" + k + ":cont'") + ">" +
    "<span class='sa-ci'>" + ic(r ? "doc" : k === "poster" ? "poster" : k === "cv" ? "cv" : "slide") + "</span><span class='sa-ct'><small>" + esc(t[k]) + "</small><b dir='auto'>" + esc(m.t || t.untitled) + "</b><span class='sa-pr'>" + bar + "</span></span>" +
    "<span class='sa-ch'>" + ic("next") + "</span></button>" +
    "</div>";
}
function render() {
  if (!home) { home = document.createElement("div"); home.id = "sa-home"; document.body.appendChild(home); bind() }
  var t = T(), L = lang(), hr = new Date().getHours();
  var greet = hr < 12 ? t.morn : hr < 17 ? t.noon : t.eve;
  var mine = metaNow(), cards = "";
  if (mine && mine.has) cards += card(APP, mine, true);
  OTHERS.forEach(function (k) { var o = metaOther(k); if (o && o.has) cards += card(k, o, false) });
  var code = !!(window.ACodes && ACodes.shopActive && !ACodes.shopActive());
  var LN = [["en", "English", "EN"], ["ckb", "کوردی", "کو"], ["ar", "العربية", "ع"]], cur = LN.filter(function (x) { return x[0] === L })[0] || LN[0];
  var badge = ""; try { badge = window.ACodes && ACodes.homeBadge ? ACodes.homeBadge() : "" } catch (x) {}
  var mu = ""; try { mu = window.ACodes && ACodes.multiCard ? ACodes.multiCard() : "" } catch (x) {}
  /* v5.6: no entrance animation, so the cards and their pictures are there at once */
  if (!render.n) render.n = 1;
  home.dir = L === "en" ? "ltr" : "rtl"; home.lang = L === "ckb" ? "ckb" : L;
  home.innerHTML =
    "<header class='sa-hero'><div class='sa-in'>" +
      "<div class='sa-top'><span class='sa-brand'><span class='sa-mk'>" + CAP + "</span><b>" + esc(t.brand) + "</b></span>" +
        "<span class='sa-lang'><button type='button' class='sa-pill' data-sa='lang' aria-haspopup='true' aria-expanded='" + langOpen + "' aria-label='" + esc(t.lang) + "'>" + ic("globe") + "<span>" + cur[2] + "</span></button>" +
          "<span class='sa-menu' role='group' aria-label='" + esc(t.lang) + "'" + (langOpen ? "" : " hidden") + "><small class='sa-mh'>" + esc(t.lang) + "</small>" + LN.map(function (x) { return "<button type='button' data-sa='ui:" + x[0] + "' class='" + (x[0] === L ? "on" : "") + "'><span class='sa-lb'>" + x[2] + "</span><span class='sa-ln'>" + x[1] + "</span>" + (x[0] === L ? ic("check") : "") + "</button>" }).join("") + "</span></span>" +
        "<button type='button' class='sa-pill sa-q' data-sa='help' aria-label='" + esc(t.help) + "' title='" + esc(t.help) + "'>" + ic("help") + "</button></div>" +
      "<div class='sa-hi'><small>" + esc(greet) + "</small><h1>" + esc(t.hi) + "</h1><p>" + esc(t.sub) + "</p></div>" + mu +
    "</div></header>" +
    "<main class='sa-in sa-body'>" +
      "<section class='sa-create'><h2>" + ic("plus") + esc(t.create) + "</h2><div class='sa-tiles'>" + tile("report") + tile("seminar") + tile("poster") + tile("cv") + "</div></section>" +
      (cards ? "<section class='sa-sec'><h2>" + esc(t.cont) + "</h2>" + cards + "</section>" : "") +
      "<section class='sa-sec'><h2>" + esc(t.more) + "</h2><div class='sa-list'>" +
        "<div class='sa-row sa-wr'><div class='sa-wh'><span class='sa-ri'>" + ic("pen") + "</span><span class='sa-rt'><b>" + esc(t.write) + "</b><small>" + esc(t.writeSub) + "</small></span></div><div class='sa-wbs'>" +
          "<button type='button' class='sa-wb report' data-sa='report:write'><span class='sa-wi'>" + ic("doc") + "</span><span class='sa-wl'>" + esc(t.report) + "</span>" + ic("next", "sa-wa") + "</button>" +
          "<button type='button' class='sa-wb seminar' data-sa='seminar:write'><span class='sa-wi'>" + ic("slide") + "</span><span class='sa-wl'>" + esc(t.seminar) + "</span>" + ic("next", "sa-wa") + "</button>" +
          "<button type='button' class='sa-wb sa-po' data-sa='poster:write'><span class='sa-wi'>" + ic("poster") + "</span><span class='sa-wl'>" + esc(t.poster) + "</span>" + ic("next", "sa-wa") + "</button>" +
          "<button type='button' class='sa-wb sa-cv' data-sa='cv:write'><span class='sa-wi'>" + ic("cv") + "</span><span class='sa-wl'>" + esc(t.cv) + "</span>" + ic("next", "sa-wa") + "</button></div></div>" +
        "<button type='button' class='sa-row' data-sa='open'><span class='sa-ri'>" + ic("upl") + "</span><span class='sa-rt'><b>" + esc(t.open) + "</b><small>" + esc(t.openSub) + "</small></span><span class='sa-ch'>" + ic("next") + "</span></button>" +
      "</div></section>" +
      (badge ? "<div class='sa-badge'>" + badge + "</div>" : "") +
      (code ? "<p class='sa-code'>" + ic("lock") + "<span>" + esc(t.code) + "</span></p>" : "") +
      "<footer class='sa-foot ftr'>" + esc(t.dev) + " <a href='https://DevMuhamad.com' target='_blank' rel='noopener noreferrer'>DevMuhamad.com</a><span>" + esc(t.brand) + " " + SA.v + "</span></footer>" +
      "<p class='sa-legal' style='margin:4px 0 0;text-align:center;font-size:12px'><a href='legal.html?app=" + encodeURIComponent(APP) + "' style='color:var(--mu);text-decoration:underline;text-underline-offset:3px;opacity:.85'>" + esc(t.legal || "Terms & Privacy") + "</a></p>" +
    "</main>" +
    "<input type='file' id='sa-file' hidden accept='.pdf,.docx,.pptx,.doc,.ppt,application/pdf,application/msword,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation'>";
  /* the print-shop code card sits as a small chip under the greeting, where it is seen at once */
  try { var abb = home.querySelector(".sa-badge .abb"), hi = home.querySelector(".sa-hi"); if (abb && hi) hi.appendChild(abb) } catch (x) {}
}
function bind() {
  home.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-sa]");
    if (!b) { if (langOpen && !(ev.target.closest && ev.target.closest(".sa-lang"))) { langOpen = false; render() } return }
    var v = b.getAttribute("data-sa"), p = v.split(":");
    if (v === "lang") { langOpen = !langOpen; render(); return }
    if (p[0] === "ui") { langOpen = false; try { setUI(p[1]) } catch (x) { LS.s("sa-ui-lang", p[1]); render() } return }
    if (v === "help") { try { openHelp() } catch (x) {} return }
    if (v === "open") { var inp = home.querySelector("#sa-file"); if (inp) inp.click(); return }
    if (SYS.indexOf(p[0]) >= 0) go(p[0], p[1]);
  });
  home.addEventListener("change", function (ev) {
    var inp = ev.target; if (inp.id !== "sa-file") return;
    var f = inp.files && inp.files[0]; inp.value = ""; if (!f) return;
    f.arrayBuffer().then(function (buf) { go(kindOf(buf, f.name) || APP, "open", f) }, function () { go(APP, "open", f) });
  });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && langOpen) { langOpen = false; render() } });
}
SA.render = render;

/* ---------- modern Create (while the AI writes), Download and Find images ---------- */
var GW = {
  en: {r: "Creating your report", s: "Creating your seminar", p: "Creating your poster", hint: "Keep this page open until it is ready.",
    st: ["Planning the sections…", "Writing the introduction…", "Writing the main content…", "Adding tables and examples…", "Checking the language…", "Almost ready…"]},
  ckb: {r: "ڕاپۆرتەکەت دروست دەکرێت", s: "سیمینارەکەت دروست دەکرێت", p: "پۆستەرەکەت دروست دەکرێت", hint: "تکایە ئەم پەڕەیە دامەخە تا ئامادە دەبێت.",
    st: ["بەشەکان ڕێک دەخرێن…", "پێشەکی دەنووسرێت…", "ناوەڕۆکی سەرەکی دەنووسرێت…", "خشتە و نموونە زیاد دەکرێن…", "زمانەکە پشکنین دەکرێت…", "خەریکە ئامادە دەبێت…"]},
  ar: {r: "جارٍ إنشاء تقريرك", s: "جارٍ إنشاء السمينار", p: "جارٍ إنشاء الملصق", hint: "يرجى إبقاء هذه الصفحة مفتوحة حتى يصبح جاهزاً.",
    st: ["تنظيم الأقسام…", "كتابة المقدمة…", "كتابة المحتوى الرئيسي…", "إضافة الجداول والأمثلة…", "مراجعة اللغة…", "أوشك على الانتهاء…"]}
};
var SVG_SPARK = "<svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'><path d='M12 2.5l1.9 5.1 5.1 1.9-5.1 1.9L12 16.5l-1.9-5.1L5 9.5l5.1-1.9z'/><path d='M18.5 14l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z' opacity='.75'/></svg>";
var SVG_FIND = "<svg viewBox='0 0 24 24' aria-hidden='true'><rect x='3' y='5' width='13' height='11' rx='2'/><path d='m3 13 3.5-3.5 3 3 2-2L16 15'/><circle cx='17.5' cy='16.5' r='3.5'/><path d='m20 19 2 2'/></svg>";
var SVG_OK = "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M5 12.5l4.5 4.5L19 7.5'/></svg>";
var SVG_WARN = "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M12 8v5'/><path d='M12 16.5v.5'/><circle cx='12' cy='12' r='9'/></svg>";
function trx(s) { try { return typeof window.tr === "function" ? window.tr(s) : s } catch (x) { return s } }

/* the AI is writing: a calm full-screen card with the steps, a moving bar and the time */
var gen = null;
function genOn() {
  if (gen) return;
  var L = lang(), w = GW[L] || GW.en, el = document.createElement("div");
  el.id = "sa-gen"; el.dir = L === "en" ? "ltr" : "rtl"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite");
  el.innerHTML = "<div class='g-card'><div class='g-orb'><i class='g-glow'></i><i class='g-ring'></i><i class='g-ring2'></i><span class='g-core'>" + SVG_SPARK + "</span></div>" +
    "<h3>" + esc(APP === "report" ? w.r : APP === "poster" ? w.p : w.s) + "</h3><p class='g-step'><span>" + esc(w.st[0]) + "</span></p>" +
    "<div class='g-dots'>" + w.st.map(function (_, i) { return "<b" + (i ? "" : " class='on'") + "></b>" }).join("") + "</div>" +
    "<div class='g-bar'><i></i></div><div class='g-meta'><span>" + esc(w.hint) + "</span><span class='g-time'>0:00</span></div></div>";
  document.body.appendChild(el);
  gen = {el: el, t0: Date.now(), k: 0, w: w};
}
function genTick() {
  if (!gen) return;
  var s = Math.floor((Date.now() - gen.t0) / 1000), k = Math.min(gen.w.st.length - 1, Math.floor(s / 7));
  var tm = gen.el.querySelector(".g-time"); if (tm) tm.textContent = Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
  if (k !== gen.k) {
    gen.k = k;
    var p = gen.el.querySelector(".g-step"); if (p) p.innerHTML = "<span>" + esc(gen.w.st[k]) + "</span>";
    [].forEach.call(gen.el.querySelectorAll(".g-dots b"), function (b, i) { b.className = i <= k ? "on" : "" });
  }
}
function genOff() { if (!gen) return; var el = gen.el; gen = null; el.style.transition = "opacity .3s"; el.style.opacity = "0"; setTimeout(function () { el.remove() }, 320) }

/* Find images: the small message at the bottom becomes a card with an icon, the count and a bar */
function fiDecorate(t, m) {
  if (!t) return;
  m = String(m == null ? t.textContent : m);
  var F = trx("Finding images…"), A = trx("Images added"), st = "";
  if (m.indexOf(F) === 0 || m.indexOf("Finding images") === 0) st = "run";
  else if (m.indexOf(A) === 0) st = "ok";
  else if ([trx("No images found. Tap a placeholder to add one."), trx("Could not reach the image service"), trx("No image suggestions in this seminar")].indexOf(m) >= 0 || m.indexOf(trx("Image links could not be opened").split(".")[0]) === 0) st = "warn";
  if (!st) { if (t.classList.contains("sa-fi")) t.className = ""; return }
  var was = t.getAttribute("data-st");
  t.className = "sa-fi is-" + st + (was !== st ? " sa-in" : ""); t.setAttribute("data-st", st);
  var title = m, sub = "", pct = -1;
  if (st === "run") {
    var c = m.slice(F.length).trim().match(/(\d+)\s*\/\s*(\d+)/);
    title = F; if (c) { sub = c[1] + " / " + c[2]; pct = Math.round(100 * (+c[1]) / Math.max(1, +c[2])) }
  } else { var i = m.indexOf(" · "); if (i > 0) { title = m.slice(0, i); sub = m.slice(i + 3) } }
  t.innerHTML = "<span class='sa-ti'>" + (st === "ok" ? SVG_OK : st === "warn" ? SVG_WARN : SVG_FIND) + "</span><span class='sa-tt'><b dir='auto'>" + esc(title) + "</b>" +
    (sub ? "<small dir='auto'>" + esc(sub) + "</small>" : "") +
    (st === "run" ? "<span class='sa-tb" + (pct < 0 ? " sa-ind" : "") + "'><i style='width:" + Math.max(6, pct) + "%'></i></span>" : "") + "</span>";
}

/* the files are ready: each file gets its own coloured tile */
function dlDecorate(o) {
  if (!o || o.classList.contains("sa-dl")) return;
  o.classList.add("sa-dl");
  [].forEach.call(o.querySelectorAll("#dlb button"), function (b) {
    var s = b.textContent || "";
    var k = /pptx|powerpoint/i.test(s) ? "pptx" : /docx|word/i.test(s) ? "docx" : /pdf/i.test(s) ? "pdf" : /png/i.test(s) ? "png" : "";
    if (k) { b.classList.add("sa-" + k); b.setAttribute("data-ft", k.toUpperCase()) }
  });
}

/* the download code card: "checking" and "wrong code" states (codes.js only changes the text and the button) */
function codeDecorate(o) {
  if (!o || o.__sa) return;
  var dc = o.querySelector(".dc"), ok = o.querySelector("#dlgok"), er = o.querySelector("#dlge"), inp = o.querySelector("#dlgc");
  if (!dc || !ok || !er) return;
  o.__sa = 1;
  try { buyDecorate(o) } catch (x) {}
  var last = "";
  var upd = function () {
    var busy = !!ok.disabled, txt = (er.textContent || "").trim(), red = false;
    try { red = /176,\s*0,\s*32/.test(getComputedStyle(er).color) || /b00020/i.test(er.style.color || "") } catch (x) {}
    var st = busy ? "chk" : (txt && red ? "bad" : "");
    var was = dc.getAttribute("data-st") || "";
    if (st !== was || (st === "bad" && txt !== last)) {
      dc.setAttribute("data-st", st); dc.removeAttribute("data-typed");
      if (st === "bad") { dc.classList.remove("sa-shake"); void dc.offsetWidth; dc.classList.add("sa-shake"); try { navigator.vibrate && navigator.vibrate(60) } catch (x) {} }
    }
    last = txt;
  };
  try {
    new MutationObserver(upd).observe(er, {childList: true, characterData: true, subtree: true, attributes: true});
    new MutationObserver(upd).observe(ok, {attributes: true, attributeFilter: ["disabled"]});
  } catch (x) {}
  if (inp) inp.addEventListener("input", function () { if (dc.getAttribute("data-st") === "bad") dc.setAttribute("data-typed", "1") });
  upd();
}


/* ---------- Download code card: buy a code (prices, savings, WhatsApp) ----------
   Change prices here only. p = price in IQD. */
var BUY = [
  {k: "1", n: 1, p: 5000},
  {k: "10", n: 10, p: 25000, feat: true},
  {k: "m", days: 30, p: 100000}
];
var BT = {
  en: {h: "No code? Buy one", c1: "1 code", c10: "10 codes", cm: "Monthly", s1: "For one download", s10: "Only 2,500 per code", t10: "You save 25,000 IQD", sm: "Unlimited downloads for 30 days", bm: "Unlimited", b10: "Save 50%", tm: "Best value above 20 downloads", cur: "IQD", wa: "Buy on WhatsApp", note: "These prices change every year and are not fixed.", app: {report: "Report", seminar: "Seminar", cv: "CV"}, msg: "Hello, I would like to buy: {p} ({a})."},
  ckb: {h: "کۆدت نییە؟ کۆد بکڕە", c1: "1 کۆد", c10: "10 کۆد", cm: "مانگانە", s1: "بۆ یەک داونڵۆند", s10: "هەر کۆدێک تەنها 2,500 دینار", t10: "25,000 دینار پاشەکەوت دەکەیت", sm: "داونڵۆندی بێ سنوور بۆ 30 ڕۆژ", bm: "بێ سنوور", b10: "50% پاشەکەوت", tm: "هەرزانترینە بۆ زیاتر لە 20 داونڵۆند", cur: "دینار", wa: "کڕین لە واتسئەپ", note: "ئەم نرخانە ساڵانە گۆڕانکارییان بەسەردا دێت و ستاندارد نین.", app: {report: "ڕاپۆرت", seminar: "سیمینار", cv: "CV"}, msg: "سڵاو، دەمەوێت ئەمە بکڕم: {p} ({a})."},
  ar: {h: "ليس لديك رمز؟ اشترِ رمزًا", c1: "رمز واحد", c10: "10 رموز", cm: "شهري", s1: "لتنزيل واحد", s10: "2,500 د.ع فقط لكل رمز", t10: "توفّر 25,000 د.ع", sm: "تنزيلات غير محدودة لمدة 30 يومًا", bm: "غير محدود", b10: "وفّر 50%", tm: "الأوفر لأكثر من 20 تنزيلًا", cur: "د.ع", wa: "الشراء عبر واتساب", note: "هذه الأسعار تتغير سنويًا وليست ثابتة.", app: {report: "تقرير", seminar: "سمنار", cv: "سيرة ذاتية"}, msg: "مرحبًا، أريد شراء: {p} ({a})."}
};
function btx() { var L = "en"; try { L = lang() } catch (x) {} return BT[L] || BT.en }
function buyMoney(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",") }
var WA_IC = "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M20.5 11.6a8.6 8.6 0 0 1-12.7 7.6L3.5 20.5l1.3-4.2a8.6 8.6 0 1 1 15.7-4.7z'/><path d='M9 8.6c.2-.5.5-.5.8-.5h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.6 1 1.4 1.8 2.5 2.4.2.1.4.1.5 0l.6-.7c.2-.2.3-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .6-.3 1.4-1.3 1.7-.8.3-1.9.2-3.6-.7a9.6 9.6 0 0 1-3.6-3.9c-.6-1.2-.5-2.3-.2-2.8z' class='f'/></svg>";
function buyTitle(b, T) { return b.k === "m" ? T.cm : b.n === 1 ? T.c1 : T.c10 }
function buyDecorate(o) {
  var dc = o.querySelector(".dc"), ok = o.querySelector("#dlgok");
  if (!dc || !ok || dc.querySelector(".sa-buy")) return;
  var T = btx(), sel = "10";
  var row = function (b) {
    var sub = b.k === "m" ? T.sm : b.n === 1 ? T.s1 : T.s10;
    var badge = b.k === "m" ? "<i class='sb-bg sb-bm'>" + esc(T.bm) + "</i>" : b.feat ? "<i class='sb-bg'>" + esc(T.b10) + "</i>" : "";
    return "<button type='button' class='sb-p" + (b.feat ? " feat" : "") + (b.k === "m" ? " mon" : "") + "' role='radio' aria-checked='" + (b.k === sel) + "' data-pk='" + b.k + "'>" +
      "<span class='sb-r' aria-hidden='true'></span>" +
      "<span class='sb-t'><b><span>" + esc(buyTitle(b, T)) + "</span>" + badge + "</b><small>" + esc(sub) + "</small>" + (b.k === "m" ? "<small class='sb-tip'>" + esc(T.tm) + "</small>" : b.feat ? "<small class='sb-tip sb-sv'>" + esc(T.t10) + "</small>" : "") + "</span>" +
      "<span class='sb-pr'><b dir='ltr'>" + buyMoney(b.p) + "</b><small>" + esc(T.cur) + "</small></span></button>";
  };
  var s = document.createElement("section");
  s.className = "sa-buy"; s.setAttribute("aria-label", T.h);
  s.innerHTML = "<div class='sb-h'><i></i><b>" + esc(T.h) + "</b><i></i></div>" +
    "<div class='sb-list' role='radiogroup' aria-label='" + esc(T.h) + "'>" + BUY.map(row).join("") + "</div>" +
    "<button type='button' class='sb-wa'>" + WA_IC + "<span><b>" + esc(T.wa) + "</b><small></small></span></button>" +
    "<p class='sb-note'><svg viewBox='0 0 24 24' aria-hidden='true'><circle cx='12' cy='12' r='9'/><path d='M12 11v5M12 7.6v.2'/></svg><span>" + esc(T.note) + "</span></p>";
  ok.parentNode.insertBefore(s, ok.nextSibling);
  var label = function () {
    var b = BUY.filter(function (x) { return x.k === sel })[0] || BUY[0];
    return buyTitle(b, T) + " — " + buyMoney(b.p) + " " + T.cur;
  };
  var paint = function () {
    [].forEach.call(s.querySelectorAll(".sb-p"), function (x) { x.setAttribute("aria-checked", String(x.getAttribute("data-pk") === sel)) });
    s.querySelector(".sb-wa small").textContent = label();
  };
  paint();
  s.addEventListener("click", function (ev) {
    var p = ev.target.closest && ev.target.closest(".sb-p");
    if (p) { ev.preventDefault(); sel = p.getAttribute("data-pk"); paint(); return }
    var w = ev.target.closest && ev.target.closest(".sb-wa");
    if (!w) return;
    ev.preventDefault();
    var msg = T.msg.replace("{p}", label()).replace("{a}", T.app[APP] || APP);
    /* the WhatsApp number comes from the system's own WhatsApp button; only the message is changed */
    var url = "", ow = window.open, orig = o.querySelector("#dlgwa");
    if (orig) { try { window.open = function (u) { url = String(u || ""); return null }; orig.click() } catch (x) {} finally { window.open = ow } }
    if (!/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(url)) url = "https://wa.me/9647509628683";
    url = /[?&]text=/.test(url) ? url.replace(/([?&]text=)[^&]*/, "$1" + encodeURIComponent(msg)) : url + (url.indexOf("?") < 0 ? "?" : "&") + "text=" + encodeURIComponent(msg);
    try { window.open(url, "_blank") } catch (x) { location.href = url }
  });
}

/* ---------- the download progress: one calm card for the whole download (PDF, then Word or PowerPoint) ----------
   The system's own loader keeps working underneath (hidden); this card mirrors its title and status, moves the
   percentage smoothly between the real steps, and stays open between the PDF and the Word file. */
var DLS = null, DLN = 0;
function dlFiles() {
  if (APP === "cv" || APP === "poster") return ["PDF"];
  var two = APP === "report" ? Array.isArray(window.__dlc) : true;
  return APP === "report" ? (two ? ["PDF", "Word"] : null) : ["PDF", "PowerPoint"];
}
function dlSession(L, title) {
  var isWord = /word/i.test(title), isPpt = /powerpoint/i.test(title);
  var S = DLS;
  if (S && S.closing) { clearTimeout(S.closing); S.closing = 0; }
  if (!S) {
    var files = dlFiles(), L2 = lang(), el = document.createElement("div"), gid = "saG" + (++DLN);
    if (!files) files = [isWord ? "Word" : isPpt ? "PowerPoint" : "PDF"];
    el.id = "sa-dl"; el.dir = L2 === "en" ? "ltr" : "rtl"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite");
    el.innerHTML = "<div class='d-card'><span class='d-kick'></span>" +
      "<div class='d-ring'><i class='d-glow'></i><svg viewBox='0 0 140 140' aria-hidden='true'><defs><linearGradient id='" + gid + "' x1='0' y1='0' x2='1' y2='1'><stop offset='0' class='s1'/><stop offset='.55' class='s2'/><stop offset='1' class='s3'/></linearGradient></defs>" +
      "<circle class='d-trk' cx='70' cy='70' r='60'/><circle class='d-arc' cx='70' cy='70' r='60' stroke='url(#" + gid + ")'/></svg>" +
      "<div class='d-mid'><b class='d-num'>0</b><span class='d-pc'>%</span></div>" +
      "<svg class='d-ok' viewBox='0 0 52 52' aria-hidden='true'><path d='M15 27.5l7.5 7.5L38 19'/></svg></div>" +
      "<h3 class='d-ttl'></h3><p class='d-st'><span>&nbsp;</span></p>" +
      "<div class='d-files'>" + files.map(function (f, i) { return "<span class='d-f" + (i ? "" : " on") + "' data-k='" + f.toLowerCase() + "'><i>" + (f === "PDF" ? "PDF" : f === "Word" ? "W" : "P") + "</i><b>" + f + "</b><s></s></span>" }).join("") + "</div></div>";
    document.body.appendChild(el);
    S = DLS = {el: el, files: files, phase: 0, shown: 0, target: 0, last: 0, step: 4, t: Date.now(), raf: 0, done: false, closing: 0};
    var arc = el.querySelector(".d-arc"), num = el.querySelector(".d-num"), C = 2 * Math.PI * 60;
    arc.style.strokeDasharray = C; arc.style.strokeDashoffset = C;
    var tick = function () {
      if (!S.el.isConnected) return;
      var goal = S.target;
      if (!S.done && S.target < 99) {   /* between two real steps the card keeps moving gently, never past the next step */
        var cap = Math.min(99, S.target + Math.max(2, S.step) * .9), k = 1 - Math.exp(-(Date.now() - S.t) / 1600);
        goal = S.target + (cap - S.target) * k;
      }
      S.shown += (goal - S.shown) * (S.done ? .2 : .09);
      if (Math.abs(goal - S.shown) < .05) S.shown = goal;
      var v = Math.max(0, Math.min(100, S.shown));
      arc.style.strokeDashoffset = C * (1 - v / 100);
      num.textContent = Math.round(v);
      S.raf = requestAnimationFrame(tick);
    };
    S.raf = requestAnimationFrame(tick);
  } else {
    var idx = S.files.map(function (f) { return f.toLowerCase() }).indexOf(isWord ? "word" : isPpt ? "powerpoint" : "pdf");
    if (idx > 0) { S.phase = idx; S.pdone = false; S.el.classList.remove("is-done"); S.done = false; dlChips(); }
  }
  S.L = L;
  return S;
}
function dlChips() {
  var S = DLS; if (!S) return;
  [].forEach.call(S.el.querySelectorAll(".d-f"), function (c, i) { c.className = "d-f" + (i < S.phase || (i === S.phase && S.pdone) ? " ok" : i === S.phase ? " on" : "") });
}
function dlMap(p) {   /* PDF and Word in one go: the PDF is the long part */
  var S = DLS, n = S.files.length; if (n < 2) return p;
  var a = S.phase === 0 ? 0 : 82, b = S.phase === 0 ? 82 : 100;
  if (APP !== "report") return p;
  return a + (b - a) * p / 100;
}
function dlSet(p, done) {
  var S = DLS; if (!S) return;
  var v = Math.max(0, Math.min(100, dlMap(+p || 0)));
  if (v < S.target && !done) return;
  if (v > S.target) { S.step = Math.max(1.5, v - S.target); S.target = v; S.t = Date.now(); }
  if (done) {
    var last = S.phase >= S.files.length - 1 || APP !== "report";
    if (last) { S.target = 100; S.done = true; S.phase = S.files.length - 1; S.el.classList.add("is-done"); }
    S.pdone = true; dlChips();
  }
}
function dlText() {
  var S = DLS; if (!S || !S.L) return;
  var e = S.L.el, q = function (c) { var x = e.querySelector(c); return x ? (x.textContent || "").trim() : "" };
  var k = q(".ld-kick"), t = q(".ld-ttl"), s = q(".ld-st");
  var K = S.el.querySelector(".d-kick"), T = S.el.querySelector(".d-ttl"), P = S.el.querySelector(".d-st");
  if (k && K.textContent !== k) K.textContent = k;
  if (t && T.textContent !== t) T.textContent = t;
  if (s && P.getAttribute("data-t") !== s) { P.setAttribute("data-t", s); P.innerHTML = "<span></span>"; P.firstChild.textContent = s; }
}
function dlRelease() {
  var S = DLS; if (!S || S.closing) return;
  S.closing = setTimeout(function () {
    if (DLS !== S) return;
    DLS = null; S.el.classList.add("out");
    setTimeout(function () { cancelAnimationFrame(S.raf); S.el.remove() }, 380);
  }, S.done ? 450 : 260);
}
function dlWrap(L, title) {
  try {
    var S = dlSession(L, String(title || ""));
    L.el.classList.add("sa-hide");
    var u = L.update, d = L.done, rm = L.el.remove;
    L.update = function (p, lb) { var r = u.apply(this, arguments); try { if (APP !== "report" && DLS && DLS.files.length > 1 && /powerpoint/i.test(String(lb || "")) && DLS.phase < 1) { DLS.phase = 1; DLS.pdone = false; dlChips() } dlSet(p); dlText() } catch (x) {} return r };
    L.done = function () { var r = d.apply(this, arguments); try { dlSet(100, true); dlText() } catch (x) {} return r };
    L.el.remove = function () { try { rm.call(this) } catch (x) {} try { if (DLS && DLS.L === L) dlRelease() } catch (x) {} };
    try { new MutationObserver(function () { try { if (DLS && DLS.L === L) dlText() } catch (x) {} }).observe(L.el, {childList: true, characterData: true, subtree: true}) } catch (x) {}
    dlText();
  } catch (x) { try { L.el.classList.remove("sa-hide") } catch (y) {} }
  return L;
}

/* the admin panel is drawn in its own shadow root (codes.js): its new look is added there */
/* the admin panel css lives in studio.css (section "adm") */
function admStyle() {
  try {
    var a = document.getElementById("adm"), r = a && a.shadowRoot;
    if (!r || r.getElementById("sa-adm")) return;
    var st = document.createElement("style"); st.id = "sa-adm"; st.textContent = SA.css().adm || ""; r.appendChild(st);
  } catch (x) {}
}

/* the height of the step bar, so "Live / Design options" sticks right under it */
function wzhWatch() {
  var h = document.getElementById("wzh"); if (!h || h.__sa) return; h.__sa = 1;
  var set = function () { try { var v = Math.round(h.getBoundingClientRect().height); if (v > 0) document.documentElement.style.setProperty("--sa-wzh", v + "px") } catch (x) {} };
  set();
  try { new ResizeObserver(set).observe(h) } catch (x) { addEventListener("resize", set) }
}

/* ---------- edit cards: the card scrolls, not the text box ----------
   While a long text box is not being typed in, it shows its whole text, so a swipe moves the card itself.
   Every card that can scroll also gets a visible scroll bar that can be dragged. */
function taFull(t) {
  if (!t || document.activeElement === t || t.closest("#isheet.kb,#lsh.kb")) return;
  /* measured without touching the box (so it never triggers itself again); it only ever grows to show all the text */
  if (t.scrollHeight <= t.clientHeight + 1) return;
  var cs = getComputedStyle(t), extra = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
  if (cs.boxSizing !== "border-box") extra = -((parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0));
  t.style.maxHeight = "none"; t.style.height = (t.scrollHeight + extra + 2) + "px";
}
function taWatch() {
  [].forEach.call(document.querySelectorAll("#isheet .sh-bd textarea,#lsh .lbd textarea"), function (t) {
    if (!t.__saw) {
      t.__saw = 1;
      t.addEventListener("blur", function () { setTimeout(function () { taFull(t) }, 60) });
      try { new MutationObserver(function () { taFull(t) }).observe(t, {attributes: true, attributeFilter: ["style"]}) } catch (x) {}
    }
    taFull(t);
  });
}
var SB_SEL = "#isheet .sh-bd,#lsh .lbd,#ur .ur-main,#hw .hw-sheet,#upf .uf-sheet";
function sbAttach(el) {
  if (el.__sab) return; el.__sab = 1;
  var host = el.parentElement; if (!host) return;
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  var bar = document.createElement("div"); bar.className = "sa-sb"; bar.setAttribute("aria-hidden", "true");
  bar.innerHTML = "<i></i>"; host.appendChild(bar);
  var th = bar.firstChild, drag = null;
  var upd = function () {
    if (!el.isConnected) { bar.remove(); return }
    var max = el.scrollHeight - el.clientHeight;
    if (max < 4 || el.clientHeight < 60) { bar.classList.remove("on"); return }
    var hr = host.getBoundingClientRect(), r = el.getBoundingClientRect();
    var top = r.top - hr.top + 6, h = el.clientHeight - 12;
    var tH = Math.max(40, h * el.clientHeight / el.scrollHeight), tY = (h - tH) * (el.scrollTop / max);
    bar.style.top = (top + host.scrollTop) + "px"; bar.style.height = h + "px";
    bar.style.left = (r.right - hr.left - 18) + "px";
    th.style.height = tH + "px"; th.style.transform = "translateY(" + tY + "px)";
    bar.classList.add("on");
  };
  var raf = 0, kick = function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; upd() }) };
  el.addEventListener("scroll", function () { kick(); bar.classList.add("act"); clearTimeout(bar.__t); bar.__t = setTimeout(function () { if (!drag) bar.classList.remove("act") }, 900) }, {passive: true});
  try { new ResizeObserver(kick).observe(el); if (el.firstElementChild) new ResizeObserver(kick).observe(el.firstElementChild) } catch (x) {}
  addEventListener("resize", kick);
  var move = function (y) {
    var max = el.scrollHeight - el.clientHeight, h = el.clientHeight - 12, tH = parseFloat(th.style.height) || 40;
    el.scrollTop = drag.s + (y - drag.y) * max / Math.max(1, h - tH);
  };
  bar.addEventListener("pointerdown", function (ev) {
    ev.preventDefault(); ev.stopPropagation();
    var tr = th.getBoundingClientRect();
    if (ev.clientY < tr.top || ev.clientY > tr.bottom) {   /* a tap on the track jumps there */
      var br = bar.getBoundingClientRect(), max = el.scrollHeight - el.clientHeight;
      el.scrollTop = Math.max(0, Math.min(max, (ev.clientY - br.top - tr.height / 2) / Math.max(1, br.height - tr.height) * max));
    }
    drag = {y: ev.clientY, s: el.scrollTop}; bar.classList.add("act", "drag");
    try { bar.setPointerCapture(ev.pointerId) } catch (x) {}
  });
  bar.addEventListener("pointermove", function (ev) { if (drag) { ev.preventDefault(); move(ev.clientY) } });
  var end = function () { if (!drag) return; drag = null; bar.classList.remove("drag"); clearTimeout(bar.__t); bar.__t = setTimeout(function () { bar.classList.remove("act") }, 900) };
  bar.addEventListener("pointerup", end); bar.addEventListener("pointercancel", end);
  bar.addEventListener("click", function (ev) { ev.stopPropagation() });
  upd(); setTimeout(upd, 120); setTimeout(upd, 450);
  el.__sbUpd = kick;
}
function sbWatch() {
  [].forEach.call(document.querySelectorAll(SB_SEL), function (el) { sbAttach(el); if (el.__sbUpd) el.__sbUpd() });
}

function polish() {
  if (polish.done) return; polish.done = true;
  try { presInit() } catch (x) {}
  /* the download progress card: a ring that fills with the percentage */
  if (typeof window.mkLoader === "function") {
    var ml = window.mkLoader;
    window.mkLoader = function () {
      var L = ml.apply(this, arguments);
      try { dlWrap(L, (arguments[0] || {}).title) } catch (x) {}
      try {
        L.el.classList.add("sa-ld"); L.el.style.setProperty("--p", "0");
        var u = L.update, d = L.done;
        L.update = function (p) { var r = u.apply(this, arguments); L.el.style.setProperty("--p", String(Math.max(0, Math.min(100, Math.round(+p || 0))))); return r };
        L.done = function () { var r = d.apply(this, arguments); L.el.style.setProperty("--p", "100"); return r };
      } catch (x) {}
      return L;
    };
  }
  if (typeof window.toast === "function") {
    var tt = window.toast;
    window.toast = function (m) { var r = tt.apply(this, arguments); try { fiDecorate(document.getElementById("tst"), m) } catch (x) {} return r };
  }
  try {
    new MutationObserver(function (ms) {
      ms.forEach(function (mu) { [].forEach.call(mu.addedNodes, function (n) {
        if (n.id === "dlres") dlDecorate(n);
        if (n.id === "dlg") codeDecorate(n);
        if (/^(isheet|lsh|ur|hw|upf)$/.test(n.id || "")) { setTimeout(function () { sbWatch(); taWatch() }, 30); setTimeout(function () { sbWatch(); taWatch() }, 250) }
        if (n.id === "adm") { admStyle(); setTimeout(admStyle, 0); setTimeout(admStyle, 300) }
        if (n.id === "upf") [].forEach.call(n.querySelectorAll(".uf-chips span"), function (c) { var k = (c.textContent || "").trim().toLowerCase(); c.setAttribute("data-k", /ppt/.test(k) ? "pptx" : /word|doc/.test(k) ? "word" : /pdf/.test(k) ? "pdf" : "") });
      }) });
    }).observe(document.body, {childList: true});
  } catch (x) {}
  /* a light check twice a second: the AI writing card, and Find images started from its button */
  var lastFind = "";
  setInterval(function () {
    try {
      var dg = document.getElementById("dlg"); if (dg && !dg.__sa) codeDecorate(dg);
      admStyle();
      wzhWatch();
      sbWatch(); taWatch();
      presInject();
      var g = document.getElementById("aiGo");
      if (g && g.disabled && document.getElementById("ur")) { genOn(); genTick() } else genOff();
      var fb = document.querySelector("[data-a=autoimg]:disabled span");
      var ft = fb ? fb.textContent : "";
      if (ft && ft !== lastFind && ft.indexOf(trx("Finding images…")) === 0 && typeof window.toast === "function") window.toast(ft);
      lastFind = ft;
    } catch (x) {}
  }, 500);
}


/* ---------- Seminar: Present lives in studio-seminar.js (the Report never downloads it) ---------- */
function presInit() { if (SA.pres) SA.pres.init() }
function presInject() { if (SA.pres) SA.pres.inject() }

/* ---------- start: before the system's own code ---------- */
SA.head = function () {
  var d = document;
  /* the system file did not arrive (very bad connection): fetch it once more, then reload once */
  if (!APPS[APP]) {
    try {
      var x = new XMLHttpRequest(); x.open("GET", "studio-" + APP + ".js?v=" + SA.v, false); x.send();
      if (x.status === 200) { var s0 = d.createElement("script"); s0.text = x.responseText; d.head.appendChild(s0) }
    } catch (e) {}
    if (!APPS[APP]) { try { if (!sessionStorage.getItem("sa-js-retry")) { sessionStorage.setItem("sa-js-retry", "1"); location.reload(); return } } catch (e) {} }
  }
  try { sessionStorage.removeItem("sa-js-retry") } catch (e) {}
  var A = APPS[APP];
  window.APP_VERSION = A.ver;
  d.documentElement.setAttribute("data-sapp", APP); d.documentElement.removeAttribute("data-sa");
  var m = d.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", A.theme);
  A.head.forEach(function (src) { var s = d.createElement("script"); s.text = src; d.head.appendChild(s) });
  var T = SA.css(), els = []; A.css.concat(["common"]).forEach(function (n, i) { var s = d.createElement("style"); if (A.cssIds[i]) s.id = A.cssIds[i]; s.textContent = T[n] || ""; d.head.appendChild(s); els.push([s, n]) });
  if (SA._cssLate) cssLate(els);
};
/* ---------- start: the system itself, then the Home on top of it ---------- */
SA.body = function () {
  var A = APPS[APP], d = document;
  if (APP !== "report") { var x = d.getElementById("bdocx"); if (x) x.remove() }
  var first = false, force = /[?&]intro(=|&|$)/.test(location.search || "");
  if ((!navigator.webdriver || force) && (force || !LS.g("sa-intro", ""))) { LS.s("sa-intro", "1"); first = true }
  if (first) splash(false, true);
  A.body.forEach(function (src) { var s = d.createElement("script"); s.text = src; d.body.appendChild(s) });
  hook();
  /* the address is kept clean: the chosen system is remembered */
  try { var u = new URL(location.href); u.searchParams.delete("app"); u.searchParams.delete("do"); history.replaceState(history.state, "", u.pathname + u.search + u.hash) } catch (x) {}
  /* the chosen step opens before the first frame is drawn, so the page appears already on it */
  if (DO === "open") unstash().catch(function () { return null }).then(function (f) { run(DO, f) });
  else if (DO) { try { run(DO) } catch (x) {} }
};
function hook() {
  /* the system's Home becomes the Studio Home */
  if (typeof window.homeUI === "function") window.homeUI = function () { render(); return "" };
  /* the language is shared by both systems */
  if (typeof window.setUI === "function") {
    var su = window.setUI;
    window.setUI = function (l) { LS.s("sa-ui-lang", l); OTHERS.forEach(function (k) { LS.s(UIK[k], l) }); var r = su.apply(this, arguments); try { if (view === "home") render() } catch (x) {} return r };
  }
  /* the bar above the editor: Studio mark + the kind of work; tap it to go Home */
  if (typeof window.statics === "function") {
    var st = window.statics;
    window.statics = function () { var r = st.apply(this, arguments); brand(); return r };
  }
  brand();
  var lg = document.getElementById("lg");
  if (lg) {
    lg.setAttribute("role", "button"); lg.tabIndex = 0;
    var toHome = function () { try { if (view !== "home") { if (APP === "poster" || APP === "cv") { view = "home"; CTAB = "info"; CUR = -1; window.render() } else { view = "home"; contentTab = "info"; curP = -1; renderEd() } window.scrollTo(0, 0) } } catch (x) {} };
    lg.addEventListener("click", toHome);
    lg.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); toHome() } });
  }
  addEventListener("pagehide", saveMeta);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") saveMeta() });
  try { if (view === "home") { if (APP === "poster" || APP === "cv") window.render(); else renderEd() } } catch (x) {}
  try { polish() } catch (x) {}
}
function brand() {
  var lg = document.getElementById("lg"); if (!lg) return; var t = T();
  lg.innerHTML = "<span class='lg-mark'>" + CAP.replace("<svg ", "<svg class='ic cap' ") + "</span><span class='lg-t'><span class='sa-lgb'>" + esc(t.brand) + "</span><span class='sa-lgk'>" + esc(t[APP]) + "</span></span>";
  lg.setAttribute("aria-label", t.brand + " · " + t[APP]);
}


/* ---------- V3.2: faster opening + works without internet (service worker), and the browser keeps the saved work ---------- */
(function () {
  try {
    var h = location.hostname;
    if ("serviceWorker" in navigator && (location.protocol === "https:" || h === "localhost" || h === "127.0.0.1")) {
      var rg = function () { try { navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () {}); } catch (x) {} };
      if (document.readyState === "complete") setTimeout(rg, 1500); else addEventListener("load", function () { setTimeout(rg, 1500); }, { once: true });
    }
  } catch (x) {}
  try {
    var ua = navigator.userAgent || "";
    if (navigator.storage && navigator.storage.persist && navigator.storage.persisted && !/Firefox\//.test(ua))
      navigator.storage.persisted().then(function (p) { if (!p) return navigator.storage.persist(); }).catch(function () {});
  } catch (x) {}
})();


/* ---------- the open system's own code (and Present for the Seminar): only this one is downloaded ---------- */
SA._h = {lang: lang, esc: esc};
try { document.write('<script src="studio-' + APP + '.js?v=' + SA.v + '"><\/script>') } catch (x) {}

})();
