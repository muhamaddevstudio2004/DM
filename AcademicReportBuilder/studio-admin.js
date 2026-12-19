/*! Studio Academic — Admin panel 3.0 (its own file: loaded only when the panel is opened). DevMuhamad.com
   The only admin panel. One colour, one style: Dashboard (which system is downloaded most, the last downloads, warnings),
   the codes (devices, activity, phone and note, payments), a simple "Create codes" (once, several times or for a time),
   and Settings (payments, app errors, server status, security, backup, auto-lock, password).
   It talks to the same Supabase through codes.js (rpc). */
(function () {
"use strict";
if (window.SA_ADMIN) return;
var APPS = [["report", "ڕاپۆرت"], ["seminar", "سیمینار"], ["poster", "پۆستەر"], ["cv", "CV"]];
var AN = {report: "ڕاپۆرت", seminar: "سیمینار", poster: "پۆستەر", cv: "CV"};
var X = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[m] }) };
var LS = {g: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v } catch (x) { return d } }, s: function (k, v) { try { localStorage.setItem(k, v) } catch (x) {} }};
var KU = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
var N = function (n) { return String(n).replace(/\d/g, function (d) { return KU[+d] }) };
var pad = function (n) { return String(n).padStart(2, "0") };
var fd = function (i) { var d = new Date(i); return isNaN(d) ? "" : d.getFullYear() + "/" + pad(d.getMonth() + 1) + "/" + pad(d.getDate()) };
var ft = function (i) { var d = new Date(i); return isNaN(d) ? "" : fd(i) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) };
var ago = function (i) {
  var s = (Date.now() - new Date(i).getTime()) / 1000; if (!(s >= 0)) return ft(i);
  if (s < 60) return "ئێستا"; if (s < 3600) return N(Math.floor(s / 60)) + " خولەک لەمەوبەر"; if (s < 86400) return N(Math.floor(s / 3600)) + " کاتژمێر لەمەوبەر";
  if (s < 7 * 86400) return N(Math.floor(s / 86400)) + " ڕۆژ لەمەوبەر"; return fd(i);
};
var left = function (iso) {
  var ms = new Date(iso) - Date.now(); if (!(ms > 0)) return "بەسەرچوو";
  var m = Math.floor(ms / 6e4), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60);
  if (d >= 365) return N(Math.floor(d / 365)) + " ساڵ" + (d % 365 >= 30 ? " و " + N(Math.floor(d % 365 / 30)) + " مانگ" : "");
  if (d >= 60) return N(Math.floor(d / 30)) + " مانگ";
  return d > 0 ? N(d) + " ڕۆژ" + (h ? " و " + N(h) + " کاتژمێر" : "") : h > 0 ? N(h) + " کاتژمێر و " + N(m % 60) + " خولەک" : N(m) + " خولەک";
};
var fc = function (c) { c = String(c || ""); return c.length === 8 ? c.slice(0, 4) + "-" + c.slice(4) : c };
var dur = function (days) {
  days = +days; if (!(days > 0)) return "";
  if (days < 1) return N(Math.round(days * 24)) + " کاتژمێر";
  if (days % 365 === 0) return N(days / 365) + " ساڵ";
  if (days % 30 === 0 && days >= 30) return N(days / 30) + " مانگ";
  return N(Math.round(days)) + " ڕۆژ";
};
/* the CV uses the Report's codes: its downloads are told apart by the mark "cv" at the end of the device info */
var sysOf = function (ev) { var p = String(ev && ev.info || "").split("|"); if (ev && ev.app === "report" && p[3] === "cv") return "cv"; return ev && ev.app || "report" };
var devOf = function (info) {
  var p = String(info || "").split("|"), k = p[0] === "mobile" ? "مۆبایل" : p[0] === "tablet" ? "تابلێت" : p[0] === "desktop" ? "کۆمپیوتەر" : "ئامێر";
  return {k: p[0] === "desktop" ? "pc" : "ph", t: k + (p[1] && p[1] !== "?" ? " · " + p[1] : "") + (p[2] && p[2] !== "?" ? " · " + p[2] : "")};
};

/* ---------- icons ---------- */
var ICP = {
  dash: '<path d="M4 13h6V4H4zM14 20h6v-9h-6zM14 4v4h6V4zM4 20h6v-4H4z"/>',
  keys: '<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 9.2-9.2M17 6l3 3M15 8l2 2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>', back: '<path d="m15 18-6-6 6-6"/>', next: '<path d="m9 18 6-6-6-6"/>',
  ref: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>', copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
  wa: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5z"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', dl: '<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14"/>',
  ph: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>', pc: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  doc: '<path d="M7 3h7l5 5v13H7zM14 3v5h5M10 12h6M10 16h6"/>', slide: '<path d="M3 5h18v12H3zM12 17v4M8 21h8M7 9h6M7 12.5h4"/>',
  poster: '<path d="M6 3h12v18H6zM9 6.5h6M9 9.5h6M9 13h2.5v4H9zM13.5 13H15M13.5 15.5H15"/>', cv: '<path d="M5 3h14v18H5zM9.5 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7 13.5c.5-1.4 1.4-2 2.5-2s2 .6 2.5 2M14 7h3M14 10h3M8 16.5h9M8 19h6"/>',
  pause: '<path d="M8 5v14M16 5v14"/>', play: '<path d="M7 5v14l12-7z"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', once: '<path d="M20 6 9 17l-5-5"/>',
  srch: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', out: '<path d="M15 4h4v16h-4M10 17l5-5-5-5M15 12H3"/>', bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  old: '<path d="M4 4h16v16H4zM4 9h16M9 9v11"/>', up: '<path d="m6 15 6-6 6 6"/>', rst: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', shop: '<path d="M3 9l1.5-5h15L21 9M3 9h18M3 9v11h18V9M9 20v-6h6v6"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>', bug: '<path d="M8 2l1.9 1.9M16 2l-1.9 1.9M9 7.1V6a3 3 0 0 1 6 0v1.1M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6zM12 20v-9M6.5 13H3M21 13h-3.5M6 17l-3 2M18 17l3 2M6 9 3 7M18 9l3-2"/>',
  srv: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', warn: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>', all: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>', users: '<path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20"/><circle cx="10" cy="8" r="3.5"/><path d="M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 4.6a3.5 3.5 0 0 1 0 6.8"/>',
  shield: '<path d="M12 3 4 6v6c0 4.4 3.4 8.3 8 9 4.6-.7 8-4.6 8-9V6z"/><path d="m9 12 2 2 4-4"/>', db: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6M4 11.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>'
};
var ic = function (n, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICP[n] + '</svg>' };
var SYSIC = {report: "doc", seminar: "slide", poster: "poster", cv: "cv"};

/* ---------- styles (inside the panel only: nothing else on the page is touched) ---------- */
var CSS = ':host{all:initial}\n' +
'#w{position:fixed;inset:0;z-index:2147483000;font-family:"Vazirmatn","Noto Sans Arabic",system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--fg);background:var(--bg);direction:rtl;text-align:right;line-height:1.5;-webkit-tap-highlight-color:transparent;' +
'--ac:#1e3a8a;--ac2:#3b5bdb;--acs:rgba(30,58,138,.08);--acm:rgba(30,58,138,.16);--g:#d6b25e;--fg:#0f1b3d;--mut:#5c6a87;--bd:#e3e8f3;--card:#fff;--bg:#f3f5fb;--ok:#15803d;--okb:#e8f6ee;--wn:#b45309;--wnb:#fdf3e3;--bad:#b91c1c;--badb:#fdecec;--us:#1d4ed8;--usb:#e8eefc}\n' +
'*{box-sizing:border-box}button{font:inherit;color:inherit;cursor:pointer;border:0;background:none;-webkit-tap-highlight-color:transparent}input{font:inherit;color:inherit}\n' +
'.app{max-width:960px;margin:0 auto;height:100%;display:flex;flex-direction:column}\n' +
'.top{flex:none;display:flex;align-items:center;gap:12px;padding:calc(12px + env(safe-area-inset-top,0px)) 16px 12px;background:linear-gradient(135deg,#1e3a8a,#172554);color:#fff}\n' +
'.top .mk{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.14);color:var(--g)}\n' +
'.top .tt{flex:1;min-width:0}.top b{display:block;font-size:17px;font-weight:800}.top small{display:block;font-size:12px;opacity:.75}\n' +
'.tb{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.12);color:#fff}.tb:active{transform:scale(.95)}.tb.sp svg{animation:sp .8s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}\n' +
'.main{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px 14px 24px;display:grid;grid-auto-rows:max-content;gap:14px;align-content:start}\n' +
'.nav{flex:none;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:var(--card);border-top:1px solid var(--bd);padding:6px 8px calc(6px + env(safe-area-inset-bottom,0px))}\n' +
'.ni{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 0;font-size:12px;font-weight:700;color:var(--mut);border-radius:14px}\n' +
'.ni i{display:grid;place-items:center;width:50px;height:32px;border-radius:16px;font-style:normal}.ni.on{color:var(--ac)}.ni.on i{background:var(--acm)}\n' +
'.ni.mid i{background:var(--ac);color:#fff;width:56px}.ni.mid.on i{background:var(--ac2)}\n' +
'.card{background:var(--card);border:1px solid var(--bd);border-radius:20px;padding:16px;box-shadow:0 1px 2px rgba(15,27,61,.04),0 8px 24px -18px rgba(15,27,61,.25)}\n' +
'.ch{display:flex;align-items:center;gap:8px;margin:0 0 12px}.ch h4{flex:1;margin:0;font-size:15.5px;font-weight:800;color:var(--fg)}.ch small{color:var(--mut);font-size:12.5px}\n' +
'.lnk{font-size:13px;font-weight:700;color:var(--ac);padding:6px 10px;border-radius:10px;background:var(--acs)}\n' +
'.hero{background:linear-gradient(140deg,#1e3a8a 0%,#2643a8 55%,#172554 100%);color:#fff;border:0;position:relative;overflow:hidden}\n' +
'.hero:after{content:"";position:absolute;inset-inline-start:-60px;top:-60px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(214,178,94,.35),transparent 70%)}\n' +
'.hero .hl{font-size:13px;opacity:.8;font-weight:700}.hero .big{font-size:44px;font-weight:900;line-height:1.35;margin:2px 0 0}.hero .hs{font-size:13px;opacity:.85}\n' +
'.spark{display:flex;align-items:flex-end;gap:3px;height:54px;margin-top:14px;direction:ltr}.spark i{flex:1;border-radius:4px 4px 2px 2px;background:rgba(255,255,255,.28);min-height:3px}.spark i.t{background:var(--g)}\n' +
'.sl{display:grid;gap:10px}.sy{display:flex;align-items:center;gap:12px;width:100%;padding:10px;border-radius:16px;background:var(--bg);text-align:right}.sy:active{transform:scale(.99)}\n' +
'.sy .si{flex:none;width:42px;height:42px;border-radius:13px;display:grid;place-items:center;background:var(--acm);color:var(--ac)}.sy.top1 .si{background:var(--ac);color:var(--g)}\n' +
'.sy .sb{flex:1;min-width:0;display:grid;gap:6px}.sy .sr{display:flex;align-items:center;gap:8px}.sy .sr b{flex:1;font-size:14.5px;font-weight:800}.sy .sr em{font-style:normal;font-weight:900;font-size:16px;color:var(--ac)}.sy .sr small{font-size:12px;color:var(--mut)}\n' +
'.br{height:8px;border-radius:6px;background:var(--acs);overflow:hidden}.br i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,var(--ac2),var(--ac))}\n' +
'.cro{flex:none;font-size:11px;font-weight:800;color:#7a5a12;background:#fbf1d8;padding:2px 8px;border-radius:999px}\n' +
'.kp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}@media(min-width:700px){.kp{grid-template-columns:repeat(4,minmax(0,1fr))}}\n' +
'.kc{background:var(--card);border:1px solid var(--bd);border-radius:18px;padding:14px;text-align:right;display:grid;gap:4px}.kc span{font-size:12.5px;color:var(--mut);font-weight:700;display:flex;align-items:center;gap:6px}.kc b{font-size:26px;font-weight:900;color:var(--fg);line-height:1.15}.kc small{font-size:12px;color:var(--mut)}\n' +
'.kc span i{display:grid;place-items:center;width:26px;height:26px;border-radius:8px;background:var(--acs);color:var(--ac);font-style:normal}\n' +
'.ev{display:grid;gap:8px}.er{display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;background:var(--bg);width:100%;text-align:right}\n' +
'.er .ei{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:var(--card);border:1px solid var(--bd);color:var(--ac)}\n' +
'.er .eb{flex:1;min-width:0}.er .eb b{display:block;font-size:14px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.er .eb small{display:block;font-size:12px;color:var(--mut)}\n' +
'.er .et{flex:none;font-size:11.5px;color:var(--mut);text-align:left}.tag{display:inline-block;font-size:11px;font-weight:800;padding:1px 8px;border-radius:999px;background:var(--acm);color:var(--ac);margin-inline-start:6px;vertical-align:1px}\n' +
'.mono{direction:ltr;unicode-bidi:isolate;font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:.04em}\n' +
'.empty{text-align:center;color:var(--mut);font-size:14px;padding:22px 10px;border:2px dashed var(--bd);border-radius:16px}\n' +
/* codes list */
'.srch{position:relative}.srch input{width:100%;height:50px;border:1.5px solid var(--bd);border-radius:16px;background:var(--card);padding:0 46px 0 14px;font-size:15px;outline:0}.srch input:focus{border-color:var(--ac);box-shadow:0 0 0 4px var(--acs)}.srch svg{position:absolute;right:14px;top:15px;color:var(--mut)}\n' +
'.chips{display:flex;gap:6px;overflow-x:auto;padding:2px 0 4px;scrollbar-width:none}.chips::-webkit-scrollbar{display:none}\n' +
'.chip{flex:none;min-height:38px;padding:0 14px;border-radius:999px;border:1.5px solid var(--bd);background:var(--card);font-size:13px;font-weight:700;color:var(--mut);display:inline-flex;align-items:center;gap:6px}.chip em{font-style:normal;font-size:11.5px;opacity:.8}\n' +
'.chip.on{background:var(--ac);border-color:var(--ac);color:#fff}\n' +
'.cl{display:grid;gap:8px}.cr{display:flex;align-items:center;gap:12px;width:100%;padding:12px;border-radius:16px;background:var(--card);border:1px solid var(--bd);text-align:right}.cr:active{transform:scale(.995)}\n' +
'.dot{flex:none;width:10px;height:10px;border-radius:50%;background:var(--c)}.k-ok{--c:var(--ok);--cb:var(--okb)}.k-us{--c:var(--us);--cb:var(--usb)}.k-ex{--c:var(--bad);--cb:var(--badb)}.k-pa{--c:var(--wn);--cb:var(--wnb)}\n' +
'.cr .cb{flex:1;min-width:0;display:grid;gap:3px}.cr .cb b{font-size:14.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cr .cb small{font-size:12px;color:var(--mut)}\n' +
'.pill{flex:none;font-size:11.5px;font-weight:800;padding:3px 10px;border-radius:999px;background:var(--cb);color:var(--c)}\n' +
'.more{width:100%;min-height:46px;border-radius:14px;background:var(--acs);color:var(--ac);font-weight:800}\n' +
/* create */
'.stp{display:flex;align-items:center;gap:8px}.stp button{width:52px;height:52px;border-radius:16px;background:var(--acs);color:var(--ac);font-size:24px;font-weight:800}.stp input{flex:1;min-width:0;height:52px;border:1.5px solid var(--bd);border-radius:16px;text-align:center;font-size:22px;font-weight:900;outline:0;background:var(--card)}\n' +
'.qk{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}\n' +
'.ty{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ty.three{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.ty.three .to{padding:14px 6px}.ty.three .to small{font-size:11.5px}.to{display:grid;gap:6px;justify-items:center;text-align:center;padding:16px 10px;border-radius:18px;border:2px solid var(--bd);background:var(--card)}\n' +
'.to i{display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:var(--acs);color:var(--ac);font-style:normal}.to b{font-size:15px;font-weight:800}.to small{font-size:12px;color:var(--mut);line-height:1.5}\n' +
'.to.on{border-color:var(--ac);background:var(--acs)}.to.on i{background:var(--ac);color:#fff}\n' +
'.dr{display:grid;grid-template-columns:110px 1fr;gap:8px}.dr input{height:52px;border:1.5px solid var(--bd);border-radius:16px;text-align:center;font-size:20px;font-weight:900;outline:0;background:var(--card);width:100%}\n' +
'.un{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:4px;border-radius:16px;background:var(--acs)}.un button{min-height:44px;border-radius:12px;font-weight:800;font-size:13.5px;color:var(--ac)}.un button.on{background:var(--ac);color:#fff}\n' +
'.fl{display:block;font-size:13px;font-weight:800;color:var(--mut);margin:14px 0 8px}.fl:first-child{margin-top:0}\n' +
'.ti{width:100%;height:50px;border:1.5px solid var(--bd);border-radius:16px;padding:0 14px;font-size:15px;outline:0;background:var(--card)}.ti:focus,.stp input:focus,.dr input:focus{border-color:var(--ac);box-shadow:0 0 0 4px var(--acs)}\n' +
'.sum{display:flex;align-items:center;gap:10px;padding:14px;border-radius:16px;background:var(--acs);color:var(--ac);font-weight:800;font-size:14px}\n' +
'.pb{width:100%;min-height:56px;border-radius:18px;background:linear-gradient(135deg,var(--ac2),var(--ac));color:#fff;font-size:16px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 14px 26px -14px rgba(30,58,138,.9)}.pb:disabled{opacity:.6}\n' +
'.sb2{width:100%;min-height:50px;border-radius:16px;background:var(--card);border:1.5px solid var(--bd);color:var(--ac);font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px}\n' +
'.sb2.dg{color:var(--bad);border-color:#f1c4c4}.two{display:grid;grid-template-columns:1fr 1fr;gap:8px}\n' +
'.nc{display:grid;gap:8px}.nci{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;background:var(--bg);border:1px dashed var(--bd)}.nci b{flex:1;font-size:18px;font-weight:900}\n' +
'.ib{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:var(--card);border:1px solid var(--bd);color:var(--ac)}\n' +
'.ok{border:2px solid #b7e2c6;background:var(--okb)}.ok .ch h4{color:var(--ok)}\n' +
/* sheet */
'.sh{position:fixed;inset:0;z-index:5;background:rgba(15,27,61,.45);display:flex;align-items:flex-end;justify-content:center;animation:fi .15s}@keyframes fi{from{opacity:0}}\n' +
'.shc{width:100%;max-width:620px;max-height:90%;overflow-y:auto;background:var(--bg);border-radius:24px 24px 0 0;padding:10px 16px calc(18px + env(safe-area-inset-bottom,0px));animation:su .22s cubic-bezier(.2,.8,.2,1)}@keyframes su{from{transform:translateY(40px)}}\n' +
'@media(min-width:700px){.sh{align-items:center}.shc{border-radius:24px;max-height:86%}}\n' +
'.grab{width:44px;height:5px;border-radius:3px;background:#cbd3e4;margin:2px auto 12px}\n' +
'.shh{display:flex;align-items:center;gap:10px;margin-bottom:12px}.shh b{flex:1;font-size:17px;font-weight:800}\n' +
'.cbig{display:grid;justify-items:center;gap:8px;padding:18px 12px;border-radius:20px;background:var(--card);border:1px solid var(--bd);text-align:center}\n' +
'.cbig .cv{font-size:26px;font-weight:900;color:var(--fg)}.cbig .nm{font-size:15px;font-weight:800}\n' +
'.kv{display:flex;justify-content:space-between;gap:12px;padding:11px 0;border-bottom:1px solid var(--bd);font-size:14px}.kv:last-child{border:0}.kv span{color:var(--mut)}.kv b{font-weight:800;text-align:left}\n' +
'.acts{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}\n' +
'.lg{display:grid;gap:14px;justify-items:center;text-align:center;padding:28px 18px;margin:auto;max-width:420px;width:100%}\n' +
'.lg .lk{width:76px;height:76px;border-radius:24px;display:grid;place-items:center;background:linear-gradient(140deg,var(--ac2),var(--ac));color:var(--g);box-shadow:0 18px 30px -16px rgba(30,58,138,.9)}\n' +
'.lg h3{margin:0;font-size:20px}.lg p{margin:0;color:var(--mut);font-size:13.5px}.pw{position:relative;width:100%}.pw input{width:100%;height:54px;border:1.5px solid var(--bd);border-radius:16px;padding:0 50px 0 14px;font-size:17px;outline:0;background:var(--card);text-align:center}.pw button{position:absolute;right:6px;top:6px;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;color:var(--mut)}\n' +
'.msg{min-height:20px;font-size:13px;color:var(--bad);margin:0}\n' +
'.toast{position:fixed;left:50%;bottom:calc(86px + env(safe-area-inset-bottom,0px));transform:translate(-50%,20px);opacity:0;pointer-events:none;background:#0f1b3d;color:#fff;font-weight:700;font-size:13.5px;padding:10px 16px;border-radius:14px;transition:.2s;z-index:9;max-width:90%;text-align:center}.toast.on{opacity:1;transform:translate(-50%,0)}.toast.bad{background:var(--bad)}\n' +
'.st{display:grid;gap:10px}.srow{display:flex;align-items:center;gap:12px;width:100%;padding:14px;border-radius:16px;background:var(--card);border:1px solid var(--bd);text-align:right}.srow i{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:var(--acs);color:var(--ac);font-style:normal;flex:none}.srow div{flex:1;min-width:0}.srow b{display:block;font-size:14.5px}.srow small{display:block;font-size:12px;color:var(--mut)}\n' +
'.seg{display:flex;gap:4px;padding:4px;border-radius:14px;background:var(--acs)}.seg button{flex:1;min-height:40px;border-radius:11px;font-weight:800;font-size:13px;color:var(--ac)}.seg button.on{background:var(--ac);color:#fff}\n' +
'.chart{display:flex;align-items:flex-end;gap:3px;height:120px;direction:ltr;padding-top:8px}.chart div{flex:1;display:flex;flex-direction:column-reverse;gap:1px;height:100%}.chart i{display:block;border-radius:3px;min-height:0}\n' +
'.lgd{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:12px;color:var(--mut);margin-top:10px}.lgd span{display:inline-flex;align-items:center;gap:5px}.lgd i{width:10px;height:10px;border-radius:3px;display:inline-block}\n' +
'.cax{display:flex;justify-content:space-between;font-size:11px;color:var(--mut);margin-top:4px;direction:ltr}\n' +
/* warnings, details, payments, errors */
'.al{display:flex;align-items:center;gap:12px;width:100%;padding:13px 14px;border-radius:18px;background:var(--wnb);border:1px solid #f3d9b1;color:var(--wn);text-align:right}.al.bad{background:var(--badb);border-color:#f3c7c7;color:var(--bad)}.al i{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:rgba(255,255,255,.7);font-style:normal}.al div{flex:1;min-width:0}.al b{display:block;font-size:14px;font-weight:800}.al small{display:block;font-size:12px;opacity:.85}\n' +
'.sec{margin-top:10px}.sec .ch{margin-bottom:8px}.dv{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--bd)}.dv:last-child{border:0}.dv i{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:var(--acs);color:var(--ac);font-style:normal}.dv div{flex:1;min-width:0}.dv b{display:block;font-size:13.5px;font-weight:800}.dv small{display:block;font-size:11.5px;color:var(--mut)}\n' +
'.on1{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--ok);margin-inline-start:6px;vertical-align:1px}\n' +
'.mini{display:flex;align-items:center;gap:6px}.mini button{width:36px;height:36px;border-radius:11px;background:var(--acs);color:var(--ac);font-size:18px;font-weight:800}.mini b{min-width:54px;text-align:center;font-size:14px}\n' +
'.xbtn{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;color:var(--bad);background:var(--badb)}\n' +
'.ld{color:var(--mut);font-size:13px;text-align:center;padding:12px}\n' +
'.ta{width:100%;min-height:90px;border:1.5px solid var(--bd);border-radius:16px;padding:12px 14px;font:inherit;font-size:15px;outline:0;background:var(--card);resize:vertical}.ta:focus{border-color:var(--ac);box-shadow:0 0 0 4px var(--acs)}\n' +
'.mt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.mt div{background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:12px;text-align:right}.mt span{display:block;font-size:12px;color:var(--mut);font-weight:700}.mt b{display:block;font-size:15px;font-weight:900;margin-top:2px;line-height:1.35}\n' +
'.bars{display:flex;align-items:flex-end;gap:8px;height:90px;direction:ltr;margin-top:10px}.bars div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;height:100%}.bars i{display:block;width:100%;border-radius:6px 6px 3px 3px;background:linear-gradient(180deg,var(--ac2),var(--ac));min-height:3px}.bars i.t{background:linear-gradient(180deg,#e7c877,var(--g))}.bars small{font-size:10.5px;color:var(--mut)}\n' +
'.erx{display:block;width:100%;text-align:right;padding:11px 12px;border-radius:14px;background:var(--card);border:1px solid var(--bd)}.erx b{display:block;font-size:13px;font-weight:800;color:var(--bad);direction:ltr;text-align:left;word-break:break-word;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.erx small{display:block;font-size:11.5px;color:var(--mut);margin-top:4px}\n' +
'.stt{display:flex;align-items:center;gap:12px}.stt i{flex:none;width:12px;height:12px;border-radius:50%;background:var(--ok);box-shadow:0 0 0 5px var(--okb)}.stt.q-bad i{background:var(--bad);box-shadow:0 0 0 5px var(--badb)}.stt.q-wn i{background:var(--wn);box-shadow:0 0 0 5px var(--wnb)}.stt div{flex:1}.stt b{display:block;font-size:14.5px}.stt small{display:block;font-size:12px;color:var(--mut)}\n' +
'.cnt{flex:none;min-width:24px;height:24px;padding:0 7px;border-radius:999px;background:var(--bad);color:#fff;font-size:12px;font-weight:800;display:grid;place-items:center}\n';
/* one colour: the systems are told apart by shades of it */
var SHADE = {report: "#1e3a8a", seminar: "#3b5bdb", poster: "#7c95e8", cv: "#d6b25e"};

function open(o) {
  o = o || {};
  if (document.getElementById("sa-admin")) return;
  var rpc = o.rpc;
  var host = document.createElement("div"); host.id = "sa-admin";
  var root = host.attachShadow ? host.attachShadow({mode: "open"}) : host;
  root.innerHTML = "<style>" + CSS + "</style><div id='w'><div class='app' id='app'></div><div class='toast' id='toast'></div></div>";
  document.body.appendChild(host);
  try { document.documentElement.classList.add("ov-lock") } catch (x) {}
  var W = root.getElementById("w"), A = root.getElementById("app"), TO = root.getElementById("toast");
  var pw = "", R = [], REV = null, DAILY = null, LOG = [], ERR = null, KA = null, PAY = null, DET = {}, tab = "dash", q = "", flt = "all", lim = 40, busy = false, upd = null, made = null, tk = 0, idle = 0, toT = 0;
  var CF = {n: 1, type: "once", amt: 1, unit: "d", dev: 1, uses: 10, apps: ["report", "seminar", "poster"], t: ""};
  try { var sv = JSON.parse(LS.g("sa-adm-cf", "null")); if (sv && typeof sv === "object") { ["type", "unit"].forEach(function (k) { if (typeof sv[k] === "string") CF[k] = sv[k] }); ["amt", "dev", "uses"].forEach(function (k) { if (+sv[k] > 0) CF[k] = +sv[k] }); if (Array.isArray(sv.apps) && sv.apps.length) CF.apps = sv.apps.filter(function (a) { return AN[a] && a !== "cv" }) } } catch (x) {}
  var LOCK = +LS.g("adm-lock", "5");
  var toast = function (t, bad) { TO.textContent = t; TO.className = "toast on" + (bad ? " bad" : ""); clearTimeout(toT); toT = setTimeout(function () { TO.className = "toast" }, 2400) };
  var close = function () { clearInterval(tk); clearTimeout(idle); document.removeEventListener("keydown", key); host.remove(); try { document.documentElement.classList.remove("ov-lock") } catch (x) {} };
  var key = function (ev) { if (ev.key === "Escape") { var s = root.querySelector(".sh"); if (s) s.remove(); else close() } };
  var bump = function () { clearTimeout(idle); if (pw && LOCK > 0) idle = setTimeout(close, LOCK * 6e4) };
  document.addEventListener("keydown", key);
  ["click", "input", "keydown", "touchstart"].forEach(function (n) { root.addEventListener(n, bump, true) });
  var AE = {bad: "پاسۆردەکە هەڵەیە.", limit: "هەوڵی زۆر درا. کەمێک چاوەڕێ بکە.", net: "پەیوەندی بە ئینتەرنێتەوە نییە.", cfg: "سیستەمەکە ڕێکنەخراوە.", sql: "فایلی SQL لە Supabase جێبەجێ نەکراوە.", amount: "بڕی پارەکە دروست نییە.", apps: "لانیکەم یەک سیستەم هەڵبژێرە.", short: "پاسۆرد دەبێت لانیکەم ٨ پیت بێت.", missing: "کۆدەکە نەدۆزرایەوە."};
  var aerr = function (x) { return AE[x && x.error] || (x && x.error) || AE.net };
  var copy = function (t) {
    return (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { return true }, function () {
      try { var a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); var k = document.execCommand("copy"); a.remove(); return k } catch (y) { return false }
    });
  };
  var doCopy = function (t, m) { copy(t).then(function (k) { toast(k ? (m || "کۆپی کرا ✓") : "کۆپی نەکرا", !k) }) };
  var site = location.origin + "/AcademicReportBuilder/";
  var waMsg = function (codes, c) {
    var how = c ? (c.kind === "single" ? "بۆ یەکجار داگرتن" : c.kind === "multi" ? "بۆ " + N(c.max_uses || 1) + " جار داگرتن" : c.kind === "timed" ? "بۆ ماوەی " + (c.hours ? N(c.hours) + " کاتژمێر" : dur(c.days)) + (c.expires_at ? " (تا " + ft(c.expires_at) + ")" : "") : "پەراوگە") : "";
    return "سڵاو 👋\nکۆدی داگرتنی ستۆدیۆی ئەکادیمی:\n" + codes.map(fc).join("\n") + (how ? "\n" + how : "") + "\n\n" + site;
  };
  var waNum = function (p) { var d = String(p || "").replace(/[^0-9]/g, ""); if (d.indexOf("00") === 0) d = d.slice(2); if (d.charAt(0) === "0") d = "964" + d.slice(1); return d.length >= 10 && d.length <= 15 ? d : "" };
  var wa = function (t, ph) { try { window.open("https://wa.me/" + waNum(ph) + "?text=" + encodeURIComponent(t), "_blank") } catch (x) {} };
  var mon = function (a, cur) { return N(Number(a || 0).toLocaleString("en-US")) + (cur === "USD" ? " $" : " دینار") };
  var sumTxtM = function (o) { if (!o || typeof o !== "object") return N(0); var k = Object.keys(o).filter(function (c) { return +o[c] }); return k.length ? k.map(function (c) { return mon(o[c], c) }).join(" · ") : N(0) };

  /* ---------- data ---------- */
  var dlOnly = function (l) { return l && l.ok && Array.isArray(l.items) ? l.items.filter(function (e) { return !e.action || e.action === "download" }) : [] };
  var load = function () {
    return rpc("admin_list", {p_pw: pw}).then(function (x) {
      if (!x || !x.ok) { toast(aerr(x), true); return false }
      R = x.items || []; REV = x.rev || null; DAILY = Array.isArray(x.daily) ? x.daily : null;
      return Promise.all([rpc("admin_log", {p_pw: pw}).then(function (l) { LOG = dlOnly(l) }), loadErr(), loadKA()]).then(function () { upd = new Date(); return true });
    });
  };
  var loadErr = function () { return rpc("admin_errors", {p_pw: pw}).then(function (x) { ERR = x && x.ok && Array.isArray(x.items) ? x.items.filter(function (e) { return !(e && e.msg === "ping" && e.src === "check") }) : null }, function () {}) };
  var loadKA = function () { return rpc("keepalive_status", {p_pw: pw}).then(function (x) { KA = x && x.ok ? x : null }, function () {}) };
  var loadPay = function () { return rpc("admin_payments", {p_pw: pw}).then(function (x) { PAY = x && x.ok ? x : {err: aerr(x)} }, function () { PAY = {err: AE.net} }) };
  var kaState = function () { if (!KA) return null; var h = KA.hours; if (h == null) return {k: "bad", t: "سێرڤەر هێشتا هیچ پشکنینێکی نییە"}; if (h > 48) return {k: "bad", t: "سێرڤەر " + N(h) + " کاتژمێرە نەپشکنراوە"}; if (h > 30) return {k: "wn", t: "دوایین پشکنین " + N(h) + " کاتژمێر لەمەوبەر"}; return {k: "ok", t: "سێرڤەر باشە"} };
  var refresh = function () {
    if (busy) return; busy = true; var b = root.getElementById("rf"); if (b) b.classList.add("sp");
    load().then(function () { busy = false; render() }, function () { busy = false; render(); toast(AE.net, true) });
  };
  var st = function (c) {
    if (!c) return {k: "ex", t: "—"};
    var now = Date.now(), e = c.expires_at ? new Date(c.expires_at).getTime() : null, ex = e !== null && e <= now, soon = e !== null && !ex && e - now < 3 * 864e5;
    if (c.revoked) return {k: "pa", t: "ڕاگیراو"};
    if (c.kind === "single") { if (c.used_at) return {k: "us", t: "بەکارهێنراو"}; if (ex) return {k: "ex", t: "بەسەرچوو"}; return {k: "ok", t: "ئامادە", soon: soon} }
    if (c.kind === "multi") { if ((c.uses || 0) >= (c.max_uses || 1)) return {k: "us", t: "تەواوبوو"}; if (ex) return {k: "ex", t: "بەسەرچوو"}; return {k: "ok", t: N(c.uses || 0) + "/" + N(c.max_uses || 1), soon: soon} }
    if (c.kind === "shop" && !c.activated_at) return {k: "us", t: "چالاک نەکراوە"};
    if (ex) return {k: "ex", t: "بەسەرچوو"}; return {k: "ok", t: "چالاک", soon: soon};
  };
  var durC = function (c) { return c.hours ? N(c.hours) + " کاتژمێر" : dur(c.days) };
  var kindL = function (c) { return c.kind === "single" ? "یەکجار" : c.kind === "multi" ? N(c.max_uses || 1) + " داگرتن" : c.kind === "timed" ? (durC(c) || "بۆ ماوەیەک") : "پەراوگە" + (c.days ? " · " + dur(c.days) : "") };
  var nameOf = function (c) { return c ? (c.title || c.group_title || "") : "" };
  var byCode = function (l) { for (var i = 0; i < R.length; i++) if (R[i].code === l) return R[i]; return null };
  var dayKey = function (d) { var x = new Date(d); return x.getFullYear() + "-" + pad(x.getMonth() + 1) + "-" + pad(x.getDate()) };
  /* downloads per system in the last 30 days (the CV's are inside the Report's numbers, so they are moved out using the log) */
  var stats = function () {
    var r = 0, s = 0, p = 0, today = 0, days = [], tk0 = dayKey(Date.now());
    if (DAILY) DAILY.forEach(function (z) { r += +z.r || 0; s += +z.s || 0; p += +z.p || 0; var t = (+z.r || 0) + (+z.s || 0) + (+z.p || 0); days.push({d: z.d, t: t, r: +z.r || 0, s: +z.s || 0, p: +z.p || 0}); if (z.d && dayKey(z.d) === tk0) today = t });
    var since = Date.now() - 30 * 864e5, cv = 0, cvDay = {};
    LOG.forEach(function (ev) { if (sysOf(ev) === "cv" && new Date(ev.at).getTime() >= since) { cv++; var k = dayKey(ev.at); cvDay[k] = (cvDay[k] || 0) + 1 } });
    if (!DAILY) { LOG.forEach(function (ev) { if (new Date(ev.at).getTime() < since) return; var a = sysOf(ev); if (a === "seminar") s++; else if (a === "poster") p++; else if (a === "report") r++; if (dayKey(ev.at) === tk0) today++ }); r += cv }
    var srvC = DAILY && DAILY.length && DAILY[0].c != null;
    if (srvC) { cv = 0; DAILY.forEach(function (z, i) { var k = +z.c || 0; cv += k; days[i].c = Math.min(days[i].r, k); days[i].r -= days[i].c }) }
    else days.forEach(function (z) { z.c = Math.min(z.r, cvDay[dayKey(z.d)] || 0); z.r -= z.c });
    var rep = Math.max(0, r - cv);
    return {total: rep + s + p + cv, today: today, sys: {report: rep, seminar: s, poster: p, cv: cv}, days: days};
  };

  /* ---------- screens ---------- */
  var top = function (sub) {
    return "<div class='top'><span class='mk'>" + ic("dash", 22) + "</span><div class='tt'><b>پەنێلی بەڕێوەبەر</b><small>" + X(sub || "") + "</small></div>" +
      (pw ? "<button class='tb' id='rf' data-a='rf' aria-label='نوێکردنەوە'>" + ic("ref") + "</button>" : "") + "<button class='tb' data-a='close' aria-label='داخستن'>" + ic("x") + "</button></div>";
  };
  var nav = function () {
    var T = [["dash", "dash", "داشبۆرد"], ["codes", "keys", "کۆدەکان"], ["make", "plus", "دروستکردن"], ["set", "gear", "ڕێکخستن"]];
    return "<nav class='nav'>" + T.map(function (t) { return "<button class='ni" + (tab === t[0] ? " on" : "") + (t[0] === "make" ? " mid" : "") + "' data-a='tab' data-v='" + t[0] + "'><i>" + ic(t[1], 21) + "</i>" + t[2] + "</button>" }).join("") + "</nav>";
  };
  var evRow = function (ev) {
    var c = byCode(ev.code), d = devOf(ev.info), a = sysOf(ev);
    return "<button class='er' data-a='code' data-v='" + X(ev.code || "") + "'><span class='ei'>" + ic(SYSIC[a] || "dl", 19) + "</span><span class='eb'><b>" + X(c ? (nameOf(c) || fc(c.code)) : fc(ev.code || "—")) + "<span class='tag'>" + X(AN[a] || a) + "</span></b><small>" + X(d.t) + (ev.action === "activate" ? " · چالاککردن" : "") + "</small></span><span class='et'>" + X(ago(ev.at)) + "</span></button>";
  };
  var dash = function () {
    var S = stats(), mx = Math.max(1, S.sys.report, S.sys.seminar, S.sys.poster, S.sys.cv);
    var rank = APPS.map(function (a) { return a[0] }).sort(function (x, y) { return S.sys[y] - S.sys[x] });
    var dm = Math.max(1, Math.max.apply(null, S.days.map(function (z) { return z.t }).concat([1])));
    var act = R.filter(function (c) { return st(c).k === "ok" }).length, ready1 = R.filter(function (c) { return c.kind === "single" && st(c).k === "ok" }).length;
    var soon = R.filter(function (c) { var s = st(c); return s.k === "ok" && s.soon && c.kind !== "single" }).length;
    var used30 = R.filter(function (c) { return c.kind === "single" && c.used_at && Date.now() - new Date(c.used_at) < 30 * 864e5 }).length;
    var money = REV && REV.month ? Object.keys(REV.month).map(function (k) { return N(Number(REV.month[k]).toLocaleString("en-US")) + " " + (k === "IQD" ? "دینار" : k) }).join(" · ") : "";
    var h = "", ks = kaState();
    if (ERR && ERR.length) h += "<button class='al bad' data-a='errs'><i>" + ic("bug", 19) + "</i><div><b>" + N(ERR.length) + " هەڵە لە بەرنامەکە تۆمارکراوە</b><small>دوایین: " + X(ago(ERR[0].at)) + " · دەست لێ بدە بۆ بینین</small></div>" + ic("back", 18) + "</button>";
    if (ks && ks.k !== "ok") h += "<button class='al" + (ks.k === "bad" ? " bad" : "") + "' data-a='tab' data-v='set'><i>" + ic("srv", 19) + "</i><div><b>" + X(ks.t) + "</b><small>بۆ وردەکاری بڕۆ ڕێکخستن</small></div>" + ic("back", 18) + "</button>";
    h += "<section class='card hero'><div class='hl'>دابەزاندن لە ٣٠ ڕۆژی ڕابردوو</div><div class='big'>" + N(S.total) + "</div><div class='hs'>ئەمڕۆ: " + N(S.today) + (upd ? " · نوێکرایەوە " + X(ago(upd)) : "") + "</div>" +
      (S.days.length ? "<div class='spark'>" + S.days.map(function (z, i) { return "<i" + (i === S.days.length - 1 ? " class='t'" : "") + " style='height:" + Math.max(4, Math.round(z.t / dm * 100)) + "%' title='" + X(fd(z.d)) + ": " + z.t + "'></i>" }).join("") + "</div>" : "") + "</section>";
    h += "<section class='card'><div class='ch'><h4>کام سیستەم زیاتر داگیراوە؟</h4><button class='lnk' data-a='last' data-v='all'>دوایین ١٠</button></div><div class='sl'>" +
      rank.map(function (a, i) {
        var v = S.sys[a], pc = S.total ? Math.round(v / S.total * 100) : 0;
        return "<button class='sy" + (i === 0 && v > 0 ? " top1" : "") + "' data-a='last' data-v='" + a + "'><span class='si'>" + ic(SYSIC[a], 21) + "</span><span class='sb'><span class='sr'><b>" + X(AN[a]) + "</b>" + (i === 0 && v > 0 ? "<span class='cro'>یەکەم</span>" : "") + "<small>" + N(pc) + "٪</small><em>" + N(v) + "</em></span><span class='br'><i style='width:" + Math.round(v / mx * 100) + "%'></i></span></span></button>";
      }).join("") + "</div><p style='margin:10px 2px 0;font-size:12px;color:var(--mut)'>دەست لە سیستەمێک بدە بۆ بینینی دوایین ١٠ داگرتنی.</p></section>";
    h += "<div class='kp'>" +
      "<div class='kc'><span><i>" + ic("bolt", 15) + "</i>کۆدی چالاک</span><b>" + N(act) + "</b><small>لە کۆی " + N(R.length) + " کۆد</small></div>" +
      "<div class='kc'><span><i>" + ic("once", 15) + "</i>کۆدی یەکجاری ئامادە</span><b>" + N(ready1) + "</b><small>هێشتا بەکارنەهاتوون</small></div>" +
      "<div class='kc'><span><i>" + ic("dl", 15) + "</i>یەکجاری بەکارهاتوو</span><b>" + N(used30) + "</b><small>لە ٣٠ ڕۆژی ڕابردوو</small></div>" +
      "<div class='kc'><span><i>" + ic("clock", 15) + "</i>" + (money ? "داهاتی ئەم مانگە" : "خەریکە تەواو دەبن") + "</span><b>" + (money ? X(money) : N(soon)) + "</b><small>" + (money ? "لە پارەدانە تۆمارکراوەکان" : "لە ٣ ڕۆژی داهاتوودا") + "</small></div></div>";
    h += "<button class='srow' data-a='grow'><i>" + ic("trend", 20) + "</i><div><b>ئامارەکانی گەشە</b><small>بەکارهێنەر، گەڕانەوە و هەفتەکان · کورتە بۆ کڕیار و شریک</small></div>" + ic("back", 18) + "</button>";
    if (S.days.length) {
      h += "<section class='card'><div class='ch'><h4>هەموو ڕۆژەکان</h4><small>٣٠ ڕۆژ</small></div><div class='chart'>" + S.days.map(function (z) {
        var f = function (v, c) { return v ? "<i style='height:" + (v / dm * 100) + "%;background:" + c + "'></i>" : "" };
        return "<div title='" + X(fd(z.d)) + "'>" + f(z.r, SHADE.report) + f(z.s, SHADE.seminar) + f(z.p, SHADE.poster) + f(z.c, SHADE.cv) + "</div>";
      }).join("") + "</div><div class='cax'><span>" + X(fd(S.days[0].d)) + "</span><span>ئەمڕۆ</span></div><div class='lgd'>" + APPS.map(function (a) { return "<span><i style='background:" + SHADE[a[0]] + "'></i>" + a[1] + "</span>" }).join("") + "</div></section>";
    }
    h += "<section class='card'><div class='ch'><h4>دوایین داگرتنەکان</h4><button class='lnk' data-a='last' data-v='all'>هەمووی</button></div>" + (LOG.length ? "<div class='ev'>" + LOG.slice(0, 5).map(evRow).join("") + "</div>" : "<div class='empty'>هێشتا هیچ داگرتنێک تۆمار نەکراوە.</div>") + "</section>";
    return h;
  };
  var FL = [["all", "هەموو"], ["ok", "چالاک"], ["us", "بەکارهێنراو"], ["ex", "بەسەرچوو"], ["pa", "ڕاگیراو"], ["once", "یەکجار"], ["multi", "چەند جار"], ["time", "بۆ ماوەیەک"], ["shop", "پەراوگە"]];
  var match = function (c) {
    var s = st(c);
    if (flt === "once" && c.kind !== "single") return false; if (flt === "multi" && c.kind !== "multi") return false; if (flt === "time" && c.kind !== "timed") return false; if (flt === "shop" && c.kind !== "shop") return false;
    if (["ok", "us", "ex", "pa"].indexOf(flt) >= 0 && s.k !== flt) return false;
    if (q) { var t = (String(c.code) + " " + fc(c.code) + " " + nameOf(c) + " " + (c.phone || "") + " " + (c.note || "")).toLowerCase(); if (t.indexOf(q.toLowerCase().replace(/\s+/g, "")) < 0 && t.indexOf(q.toLowerCase()) < 0) return false }
    return true;
  };
  var codes = function () {
    var L = R.slice().sort(function (a, b) { return new Date(b.created_at || 0) - new Date(a.created_at || 0) }).filter(match);
    var cnt = function (f) { var o = flt; flt = f; var n = R.filter(match).length; flt = o; return n };
    var h = "<div class='srch'>" + ic("srch") + "<input id='q' type='search' placeholder='گەڕان بە کۆد یان ناو' value='" + X(q) + "' autocomplete='off'></div>" +
      "<div class='chips'>" + FL.map(function (f) { return "<button class='chip" + (flt === f[0] ? " on" : "") + "' data-a='flt' data-v='" + f[0] + "'>" + f[1] + " <em>" + N(cnt(f[0])) + "</em></button>" }).join("") + "</div>";
    if (!L.length) return h + "<div class='empty'>هیچ کۆدێک نییە.</div>";
    h += "<div class='cl'>" + L.slice(0, lim).map(function (c) {
      var s = st(c), nm = nameOf(c), sub = [kindL(c)];
      if (c.kind === "single") sub.push(c.used_at ? "بەکارهێنرا " + ago(c.used_at) : "دروستکرا " + ago(c.created_at));
      else if (c.kind === "multi") sub.push(N(c.uses || 0) + "/" + N(c.max_uses || 1) + " داگیراوە");
      else if (c.expires_at && s.k === "ok") sub.push("ماوە: " + left(c.expires_at)); else if (c.uses) sub.push(N(c.uses) + " داگرتن");
      return "<button class='cr k-" + s.k + "' data-a='code' data-v='" + X(c.code) + "'><span class='dot'></span><span class='cb'><b>" + (nm ? X(nm) + " · " : "") + "<span class='mono'>" + X(fc(c.code)) + "</span></b><small>" + X(sub.join(" · ")) + "</small></span><span class='pill'>" + X(s.t) + "</span></button>";
    }).join("") + "</div>" + (L.length > lim ? "<button class='more' data-a='more'>زیاتر (" + N(L.length - lim) + ")</button>" : "");
    return h;
  };
  var daysOf = function () { var a = Math.max(1, +CF.amt || 1); return CF.unit === "h" ? a / 24 : CF.unit === "m" ? a * 30 : CF.unit === "y" ? a * 365 : a };
  var UNITS = [["h", "کاتژمێر"], ["d", "ڕۆژ"], ["m", "مانگ"], ["y", "ساڵ"]];
  var unitL = function () { for (var i = 0; i < UNITS.length; i++) if (UNITS[i][0] === CF.unit) return UNITS[i][1]; return "" };
  var sumTxt = function () { return N(CF.n) + " کۆد · " + (CF.type === "once" ? "هەر یەکە بۆ یەکجار داگرتن" : CF.type === "multi" ? "هەر یەکە بۆ " + N(CF.uses) + " جار داگرتن" : "هەر یەکە بۆ ماوەی " + N(CF.amt) + " " + unitL() + " · لەسەر " + N(CF.dev) + " ئامێر") };
  var make = function () {
    var h = "";
    if (made) {
      h += "<section class='card ok'><div class='ch'><h4>" + N(made.codes.length) + " کۆد دروستکرا ✓</h4><button class='ib' data-a='mk-x' aria-label='داخستن'>" + ic("x", 18) + "</button></div><div class='nc'>" +
        made.codes.map(function (c) { return "<div class='nci'><b class='mono'>" + X(fc(c)) + "</b><button class='ib' data-a='cp' data-v='" + X(c) + "' aria-label='کۆپی'>" + ic("copy", 18) + "</button></div>" }).join("") +
        "</div><div class='two' style='margin-top:10px'><button class='sb2' data-a='cpall'>" + ic("copy", 18) + "کۆپی هەمووی</button><button class='sb2' data-a='waall'>" + ic("wa", 18) + "واتساپ</button></div></section>";
    }
    var sum = sumTxt();
    h += "<section class='card'><label class='fl'>١. چەند کۆد دروست بکەم؟</label><div class='stp'><button data-a='n' data-v='-1' aria-label='کەمکردن'>−</button><input id='n' type='number' inputmode='numeric' min='1' max='50' value='" + CF.n + "'><button data-a='n' data-v='1' aria-label='زیادکردن'>+</button></div>" +
      "<div class='qk'>" + [1, 5, 10, 20, 50].map(function (v) { return "<button class='chip" + (CF.n === v ? " on" : "") + "' data-a='nset' data-v='" + v + "'>" + N(v) + "</button>" }).join("") + "</div></section>";
    h += "<section class='card'><label class='fl'>٢. کۆدەکە چۆن کار بکات؟</label><div class='ty three'>" +
      "<button class='to" + (CF.type === "once" ? " on" : "") + "' data-a='ty' data-v='once'><i>" + ic("once", 22) + "</i><b>یەکجار</b><small>تەنها یەک داگرتن</small></button>" +
      "<button class='to" + (CF.type === "multi" ? " on" : "") + "' data-a='ty' data-v='multi'><i>" + ic("dl", 22) + "</i><b>چەند جار</b><small>یەک کۆد بۆ چەند داگرتنێک، نموونە ٧/١٠</small></button>" +
      "<button class='to" + (CF.type === "time" ? " on" : "") + "' data-a='ty' data-v='time'><i>" + ic("clock", 22) + "</i><b>بۆ ماوەیەک</b><small>بێسنوور تا ماوەکە تەواو دەبێت</small></button></div>";
    if (CF.type === "multi") {
      h += "<label class='fl'>هەر کۆدێک چەند جار داگرتنی پێ بکرێت؟</label><div class='stp'><button data-a='uses' data-v='-1' aria-label='کەمکردن'>−</button><input id='uses' type='number' inputmode='numeric' min='1' max='100000' value='" + CF.uses + "'><button data-a='uses' data-v='1' aria-label='زیادکردن'>+</button></div>" +
        "<div class='qk'>" + [2, 5, 10, 20, 50, 100].map(function (v) { return "<button class='chip" + (CF.uses === v ? " on" : "") + "' data-a='useset' data-v='" + v + "'>" + N(v) + " جار</button>" }).join("") + "</div>" +
        "<p style='margin:8px 2px 0;font-size:12px;color:var(--mut)'>لەسەر هەر ئامێرێک کار دەکات و تا ساڵێک دەمێنێت. بەکارهێنەر دوای هەر داگرتنێک دەبینێت چەندی ماوە (نموونە ٧/١٠).</p>";
    }
    if (CF.type === "time") {
      h += "<label class='fl'>ماوەکە</label><div class='dr'><input id='amt' type='number' inputmode='numeric' min='1' max='999' value='" + CF.amt + "' aria-label='ژمارە'><div class='un'>" + UNITS.map(function (u) { return "<button class='" + (CF.unit === u[0] ? "on" : "") + "' data-a='unit' data-v='" + u[0] + "'>" + u[1] + "</button>" }).join("") + "</div></div>" +
        "<div class='qk'>" + [[2, "h", "٢ کاتژمێر"], [1, "d", "١ ڕۆژ"], [2, "d", "٢ ڕۆژ"], [7, "d", "١ هەفتە"], [1, "m", "١ مانگ"], [1, "y", "١ ساڵ"], [2, "y", "٢ ساڵ"]].map(function (p) { return "<button class='chip" + (CF.amt === p[0] && CF.unit === p[1] ? " on" : "") + "' data-a='pre' data-v='" + p[0] + "|" + p[1] + "'>" + p[2] + "</button>" }).join("") + "</div>" +
        "<label class='fl'>لەسەر چەند ئامێر کار بکات؟</label><div class='stp'><button data-a='dev' data-v='-1' aria-label='کەمکردن'>−</button><input id='dev' type='number' inputmode='numeric' min='1' max='50' value='" + CF.dev + "'><button data-a='dev' data-v='1' aria-label='زیادکردن'>+</button></div>" +
        "<p style='margin:8px 2px 0;font-size:12px;color:var(--mut)'>ماوەکە لە کاتی دروستکردنەوە دەست پێدەکات.</p>";
    }
    h += "</section>";
    h += "<section class='card'><label class='fl'>٣. ناو (ئارەزوومەندانە)</label><input class='ti' id='tt' type='text' dir='auto' maxlength='60' placeholder='بۆ نموونە: ناوی کڕیار' value='" + X(CF.t) + "'></section>";
    h += "<div class='sum'>" + ic("keys", 20) + "<span id='sum'>" + X(sum) + "</span></div><button class='pb' data-a='mk' id='mkb'>" + ic("plus", 20) + "دروستکردنی کۆد</button>";
    return h;
  };
  var settings = function () {
    var ks = kaState();
    return (ks ? "<section class='card'><div class='stt q-" + ks.k + "'><i></i><div><b>" + X(ks.t) + "</b><small>" + (KA.last ? "دوایین پشکنین: " + X(ago(KA.last)) + " · " : "") + N(KA.runs_7d || 0) + " پشکنین لە ٧ ڕۆژدا</small></div>" + ic("srv", 20) + "</div></section>" : "") +
      "<section class='card'><div class='ch'><h4>داخستنی خۆکار</h4><small>کاتێک دەستت لێ نادەیت</small></div><div class='seg'>" + [[0, "هەرگیز"], [5, "٥ خولەک"], [15, "١٥ خولەک"], [30, "٣٠ خولەک"]].map(function (v) { return "<button class='" + (LOCK === v[0] ? "on" : "") + "' data-a='lock' data-v='" + v[0] + "'>" + v[1] + "</button>" }).join("") + "</div></section>" +
      "<section class='card'><div class='ch'><h4>گۆڕینی پاسۆرد</h4></div><div class='pw'><input id='npw' type='password' dir='ltr' autocomplete='new-password' placeholder='پاسۆردی نوێ (لانیکەم ٨ پیت)' style='text-align:center'></div><button class='sb2' style='margin-top:10px' data-a='spw'>" + ic("lock", 18) + "گۆڕین</button></section>" +
      "<div class='st'><button class='srow' data-a='pays'><i>" + ic("cash", 20) + "</i><div><b>پارەدانەکان</b><small>" + (REV && REV.month ? "ئەم مانگە: " + X(sumTxtM(REV.month)) : "هەموو پارەدانە تۆمارکراوەکان") + "</small></div>" + ic("back", 18) + "</button>" +
      "<button class='srow' data-a='errs'><i>" + ic("bug", 20) + "</i><div><b>هەڵەکانی بەرنامە</b><small>" + (ERR ? (ERR.length ? "دوایین: " + X(ago(ERR[0].at)) : "هیچ هەڵەیەک نییە ✓") : "…") + "</small></div>" + (ERR && ERR.length ? "<span class='cnt'>" + N(ERR.length) + "</span>" : "") + ic("back", 18) + "</button>" +
      "<button class='srow' data-a='sec'><i>" + ic("shield", 20) + "</i><div><b>سەلامەتی</b><small>هەوڵە هەڵەکانی چوونەژوورەوە و پاراستن</small></div>" + ic("back", 18) + "</button>" +
      "<button class='srow' data-a='bk'><i>" + ic("db", 20) + "</i><div><b>داگرتنی باکئەپ</b><small>" + (LS.g("adm-bk", "") ? "دوایین باکئەپ: " + X(ago(new Date(+LS.g("adm-bk", "")).toISOString())) : "هەموو کۆد، ئامێر و پارەدانەکان وەک فایل") + "</small></div>" + ic("back", 18) + "</button>" +
      "<button class='srow' data-a='out'><i>" + ic("out", 20) + "</i><div><b>دەرچوون</b><small>پەنێلەکە دادەخرێت</small></div>" + ic("back", 18) + "</button></div>";
  };
  var render = function () {
    if (!pw) return login();
    var y = 0, m0 = root.querySelector(".main"); if (m0) y = m0.scrollTop;
    var sub = tab === "dash" ? "داشبۆرد" : tab === "codes" ? N(R.length) + " کۆد" : tab === "make" ? "دروستکردنی کۆد" : "ڕێکخستن";
    A.innerHTML = top(sub) + "<main class='main'>" + (tab === "dash" ? dash() : tab === "codes" ? codes() : tab === "make" ? make() : settings()) + "</main>" + nav();
    var m1 = root.querySelector(".main"); if (m1 && render.keep) m1.scrollTop = y; render.keep = false;
  };
  var sheet = function (title, body) {
    var s = document.createElement("div"); s.className = "sh";
    s.innerHTML = "<div class='shc' role='dialog' aria-modal='true'><div class='grab'></div><div class='shh'><b>" + X(title) + "</b><button class='ib' data-a='shx' aria-label='داخستن'>" + ic("x", 18) + "</button></div>" + body + "</div>";
    s.addEventListener("click", function (ev) { if (ev.target === s) s.remove() });
    W.appendChild(s); return s;
  };
  var lastSheet = function (a) {
    var L = LOG.filter(function (ev) { return a === "all" || sysOf(ev) === a }).slice(0, 10);
    sheet(a === "all" ? "دوایین ١٠ داگرتن" : "دوایین ١٠ داگرتنی " + AN[a], L.length ? "<div class='ev'>" + L.map(evRow).join("") + "</div>" : "<div class='empty'>هێشتا هیچ داگرتنێک نییە.</div>");
  };
  var tmd = function (c) { return c.kind === "timed" || c.kind === "shop" };
  var codeSheet = function (l) {
    var c = byCode(l); if (!c) { toast("ئەم کۆدە نەدۆزرایەوە", true); return }
    var s = st(c), allA = ["report", "seminar", "poster"].every(function (a) { return (c.apps || []).indexOf(a) >= 0 });
    var apps = (c.apps || []).map(function (a) { return a === "report" ? "ڕاپۆرت + CV" : AN[a] || a }).join("، ");
    var kv = function (k, v) { return v ? "<div class='kv'><span>" + k + "</span><b>" + v + "</b></div>" : "" };
    var dn = [c.r30 ? "ڕاپۆرت " + N(c.r30) : "", c.s30 ? "سیمینار " + N(c.s30) : "", c.p30 ? "پۆستەر " + N(c.p30) : ""].filter(Boolean).join(" · ");
    var b = "<div class='cbig k-" + s.k + "'><span class='pill'>" + X(s.t) + "</span><div class='cv mono'>" + X(fc(c.code)) + "</div>" + (nameOf(c) ? "<div class='nm'>" + X(nameOf(c)) + "</div>" : "") + "</div>" +
      "<div class='two' style='margin:10px 0'><button class='sb2' data-a='cp' data-v='" + X(c.code) + "'>" + ic("copy", 18) + "کۆپی</button><button class='sb2' data-a='wa1' data-v='" + X(c.code) + "'>" + ic("wa", 18) + (waNum(c.phone) ? "ناردن بۆ کڕیار" : "واتساپ") + "</button></div>" +
      "<section class='card'>" + kv("جۆر", X(kindL(c))) + (allA ? "" : kv("سیستەم", X(apps))) + kv("دروستکراوە", "<bdi>" + X(ft(c.created_at)) + "</bdi>") +
      (c.kind === "single" ? kv("بەکارهێنراوە", c.used_at ? "<bdi>" + X(ft(c.used_at)) + "</bdi>" : "نەخێر") : c.kind === "multi" ? kv("داگرتن", N(c.uses || 0) + " لە " + N(c.max_uses || 1) + " · " + N(Math.max(0, (c.max_uses || 1) - (c.uses || 0))) + " ماوە") + "<div class='br' style='margin:2px 0 8px'><i style='width:" + Math.min(100, Math.round((c.uses || 0) / (c.max_uses || 1) * 100)) + "%'></i></div>" : kv("چالاککرا", c.activated_at ? "<bdi>" + X(ft(c.activated_at)) + "</bdi>" : "")) +
      kv(s.k === "ex" ? "بەسەرچوو لە" : "تەواو دەبێت", c.expires_at ? "<bdi>" + X(ft(c.expires_at)) + "</bdi>" + (s.k === "ok" ? " · " + X(left(c.expires_at)) : "") : "") +
      kv("داگرتن (٣٠ ڕۆژ)", X(dn)) + kv("کۆی داگرتن", c.uses ? N(c.uses) : "") + kv("دوایین داگرتن", c.last_use ? X(ago(c.last_use)) : "") +
      kv("ژمارەی مۆبایل", c.phone ? "<bdi dir='ltr'>" + X(c.phone) + "</bdi>" : "") + kv("تێبینی", c.note ? X(c.note) : "") + kv("دوایین پارەدان", c.last_paid ? X(ago(c.last_paid)) : "") + "</section>";
    if (tmd(c)) b += "<section class='card sec'><div class='ch'><h4>ماوە</h4><small>" + (c.expires_at ? X(left(c.expires_at)) : c.kind === "shop" && !c.activated_at ? N(c.days || 0) + " ڕۆژ دوای چالاککردن" : "") + "</small></div><div class='chips'>" +
      [[-1, "−١", "ڕۆژ"], [1, "+١", "ڕۆژ"], [7, "+١", "هەفتە"], [30, "+١", "مانگ"], [365, "+١", "ساڵ"]].map(function (e) { return "<button class='chip' data-a='ext' data-v='" + e[0] + "'><bdi dir='ltr'>" + e[1] + "</bdi> " + e[2] + "</button>" }).join("") + "</div></section>";
    b += "<div id='det'><div class='ld'>وردەکاری بار دەکرێت…</div></div>";
    b += "<div class='acts' style='margin-top:10px'>" +
      (c.revoked ? "<button class='sb2' data-a='rev' data-v='0'>" + ic("play", 18) + "چالاککردنەوە</button>" : "<button class='sb2' data-a='rev' data-v='1'>" + ic("pause", 18) + "ڕاگرتن</button>") +
      "<button class='sb2' data-a='ren'>" + ic("edit", 18) + "ناو</button>" +
      "<button class='sb2' data-a='info'>" + ic("ph", 18) + "مۆبایل و تێبینی</button>" +
      (tmd(c) ? "<button class='sb2' data-a='pay'>" + ic("cash", 18) + "تۆمارکردنی پارە</button>" : "") +
      (allA ? "" : "<button class='sb2' data-a='alla'>" + ic("all", 18) + "بۆ هەموو سیستەمەکان</button>") +
      "<button class='sb2 dg' data-a='del'>" + ic("trash", 18) + "سڕینەوە</button></div>";
    var sh = sheet("کۆد", b); sh.dataset.code = c.code;
    var fill = function () { var d = DET[c.code], el = sh.querySelector("#det"); if (el && d) el.innerHTML = detHtml(byCode(c.code) || c, d) };
    if (DET[c.code]) fill();
    rpc("admin_code_detail", {p_pw: pw, p_code: c.code}).then(function (x) { if (x && x.ok) { DET[c.code] = x; if (sh.isConnected) fill() } else if (!DET[c.code]) { var el = sh.querySelector("#det"); if (el) el.innerHTML = "" } }, function () { var el = sh.querySelector("#det"); if (el && !DET[c.code]) el.innerHTML = "" });
  };
  /* devices, the code's own activity and its payments (admin_code_detail) */
  var detHtml = function (c, d) {
    var h = "", dv = Array.isArray(d.devices) ? d.devices : [], lg = Array.isArray(d.log) ? d.log : [], py = Array.isArray(d.payments) ? d.payments : [];
    if (tmd(c) || dv.length) {
      h += "<section class='card sec'><div class='ch'><h4>ئامێرەکان</h4>" + (tmd(c) ? "<span class='mini'><button data-a='mdv' data-v='-1' aria-label='کەمکردن'>−</button><b>" + N(dv.length) + " / " + N(c.max_devices || 1) + "</b><button data-a='mdv' data-v='1' aria-label='زیادکردن'>+</button></span>" : "<small>" + N(dv.length) + "</small>") + "</div>" +
        (dv.length ? dv.map(function (z) { var o = devOf(z.info); return "<div class='dv'><i>" + ic(o.k, 18) + "</i><div><b>" + X(o.t) + (z.active ? "<span class='on1' title='چالاک'></span>" : "") + "</b><small>یەکەمجار " + X(fd(z.created_at)) + (z.last_seen ? " · دوایین جار " + X(ago(z.last_seen)) : "") + "</small></div></div>" }).join("") : "<div class='empty' style='padding:14px'>هێشتا لەسەر هیچ ئامێرێک بەکارنەهاتووە.</div>") +
        (dv.length && tmd(c) ? "<button class='sb2' style='margin-top:10px' data-a='rst'>" + ic("rst", 18) + "سڕینەوەی ئامێرەکان</button>" : "") + "</section>";
    }
    var ev = lg.filter(function (e) { return e.action === "download" || e.action === "activate" }).slice(0, 8);
    if (ev.length) h += "<section class='card sec'><div class='ch'><h4>دوایین چالاکی</h4><small>" + N(lg.length) + "</small></div>" + ev.map(function (e) { var a = sysOf(e), o = devOf(e.info); return "<div class='dv'><i>" + ic(e.action === "activate" ? "bolt" : SYSIC[a] || "dl", 18) + "</i><div><b>" + (e.action === "activate" ? "چالاککردن" : "داگرتنی " + X(AN[a] || a)) + "</b><small>" + X(o.t) + "</small></div><small style='color:var(--mut);font-size:11.5px'>" + X(ago(e.at)) + "</small></div>" }).join("") + "</section>";
    if (py.length) h += "<section class='card sec'><div class='ch'><h4>پارەدانەکان</h4><small>" + N(py.length) + "</small></div>" + py.map(function (z) { return "<div class='dv'><i>" + ic("cash", 18) + "</i><div><b>" + X(mon(z.amount, z.currency)) + (z.days ? " · +" + X(dur(z.days)) : "") + "</b><small>" + X(fd(z.paid_at)) + (z.note ? " · " + X(z.note) : "") + "</small></div><button class='xbtn' data-a='pdel' data-v='" + X(z.id) + "' aria-label='سڕینەوە'>" + ic("trash", 16) + "</button></div>" }).join("") + "</section>";
    return h;
  };
  var infoSheet = function (l, c) {
    var s = sheet("مۆبایل و تێبینی", "<label class='fl'>ژمارەی مۆبایلی کڕیار</label><input class='ti' id='iph' type='tel' dir='ltr' inputmode='tel' maxlength='20' placeholder='0750 123 4567' value='" + X(c && c.phone || "") + "' style='text-align:left'>" +
      "<p style='margin:6px 2px 0;font-size:12px;color:var(--mut)'>دوگمەی واتساپ ڕاستەوخۆ بۆ ئەم ژمارەیە دەنێرێت.</p><label class='fl'>تێبینی</label><textarea class='ta' id='int' maxlength='300' dir='auto' placeholder='بۆ نموونە: پارەی داوە، قوتابیی قۆناغی ٤…'>" + X(c && c.note || "") + "</textarea><button class='pb' style='margin-top:12px' data-a='iok'>پاشەکەوتکردن</button>");
    s.querySelector("[data-a=iok]").addEventListener("click", function (e2) {
      e2.stopPropagation(); var ph = s.querySelector("#iph").value.trim(), nt = s.querySelector("#int").value.trim();
      if (ph && !waNum(ph)) { toast("ژمارەکە تەواو نییە", true); return }
      s.remove(); rpc("admin_set_info", {p_pw: pw, p_code: l, p_phone: ph, p_note: nt}).then(function (x) { return after(x, "هەڵگیرا ✓") }).then(function (k) { if (k) codeSheet(l) });
    });
  };
  var paySheet = function (l, c) {
    var cur = LS.g("adm-cur", "IQD") === "USD" ? "USD" : "IQD", days = 30, last = LS.g("adm-amt-" + cur, "");
    var D = [[0, "بێ زیادکردن"], [30, "١ مانگ"], [90, "٣ مانگ"], [180, "٦ مانگ"], [365, "١ ساڵ"]];
    var s = sheet("تۆمارکردنی پارە", "<div class='cbig' style='padding:12px'><div class='nm'>" + X(nameOf(c) || fc(l)) + "</div>" + (c.expires_at ? "<small style='color:var(--mut)'>ئێستا تا " + X(fd(c.expires_at)) + "</small>" : "") + "</div>" +
      "<label class='fl'>بڕی پارە</label><div class='dr'><div class='un' style='grid-template-columns:1fr 1fr' id='pcu'><button data-c='IQD'>دینار</button><button data-c='USD'>$</button></div><input id='pam' type='number' inputmode='decimal' min='0' step='any' value='" + X(last) + "' placeholder='0'></div>" +
      "<label class='fl'>ماوە زیاد بکرێت</label><div class='chips' id='pdy'>" + D.map(function (d) { return "<button class='chip' data-d='" + d[0] + "'>" + d[1] + "</button>" }).join("") + "</div>" +
      "<label class='fl'>تێبینی (ئارەزوومەندانە)</label><input class='ti' id='pnt' type='text' dir='auto' maxlength='200'><p class='msg' id='per' style='margin-top:8px'></p><button class='pb' data-a='pok'>" + ic("cash", 20) + "تۆمارکردن</button>");
    var paint = function () {
      s.querySelectorAll("#pcu button").forEach(function (x) { x.className = x.getAttribute("data-c") === cur ? "on" : "" });
      s.querySelectorAll("#pdy button").forEach(function (x) { x.className = "chip" + (+x.getAttribute("data-d") === days ? " on" : "") });
    };
    paint();
    s.querySelector("#pcu").addEventListener("click", function (e) { var x = e.target.closest("button"); if (!x) return; e.stopPropagation(); cur = x.getAttribute("data-c"); var a = s.querySelector("#pam"); if (!a.value) a.value = LS.g("adm-amt-" + cur, ""); paint() });
    s.querySelector("#pdy").addEventListener("click", function (e) { var x = e.target.closest("button"); if (!x) return; e.stopPropagation(); days = +x.getAttribute("data-d"); paint() });
    setTimeout(function () { var a = s.querySelector("#pam"); if (a) a.focus() }, 60);
    s.querySelector("[data-a=pok]").addEventListener("click", function (e2) {
      e2.stopPropagation(); var a = parseFloat(s.querySelector("#pam").value), er = s.querySelector("#per"), bt = e2.currentTarget;
      if (!(a >= 0)) { er.textContent = AE.amount; return }
      bt.disabled = true; er.textContent = "";
      rpc("admin_pay", {p_pw: pw, p_code: l, p_amount: a, p_days: days, p_note: s.querySelector("#pnt").value.trim(), p_currency: cur}).then(function (x) {
        bt.disabled = false; if (!x || !x.ok) { er.textContent = aerr(x); return }
        LS.s("adm-cur", cur); LS.s("adm-amt-" + cur, String(a)); s.remove(); PAY = null; delete DET[l];
        after(x, "پارەکە تۆمارکرا ✓").then(function (k) { if (k) codeSheet(l) });
      }, function () { bt.disabled = false; er.textContent = AE.net });
    });
  };
  var paysSheet = function () {
    var s = sheet("پارەدانەکان", "<div id='pyb'><div class='ld'>بار دەکرێت…</div></div>");
    var fill = function () {
      var el = s.querySelector("#pyb"); if (!el) return;
      if (!PAY || PAY.err) { el.innerHTML = "<div class='empty'>" + X(PAY && PAY.err || AE.net) + "</div>"; return }
      var it = PAY.items || [], ms = PAY.months || [], tot = function (o) { var v = 0; if (o) Object.keys(o).forEach(function (k) { v += k === "USD" ? (+o[k] || 0) * 1500 : (+o[k] || 0) }); return v }, mx = Math.max(1, Math.max.apply(null, ms.map(function (m) { return tot(m.sum) }).concat([1])));
      el.innerHTML = "<div class='mt'><div><span>ئەم مانگە</span><b>" + X(sumTxtM(PAY.month)) + "</b></div><div><span>مانگی پێشوو</span><b>" + X(sumTxtM(PAY.last)) + "</b></div><div><span>هەمووی</span><b>" + X(sumTxtM(PAY.all)) + "</b></div></div>" +
        (ms.length ? "<section class='card sec'><div class='ch'><h4>٦ مانگی دوایی</h4></div><div class='bars'>" + ms.map(function (m, i) { return "<div title='" + X(sumTxtM(m.sum)) + "'><i" + (i === ms.length - 1 ? " class='t'" : "") + " style='height:" + Math.max(3, Math.round(tot(m.sum) / mx * 100)) + "%'></i><small>" + X(String(m.m).slice(5)) + "</small></div>" }).join("") + "</div></section>" : "") +
        "<section class='card sec'><div class='ch'><h4>هەموو پارەدانەکان</h4><small>" + N(it.length) + "</small></div>" +
        (it.length ? it.map(function (z) { return "<div class='dv'><i>" + ic("cash", 18) + "</i><div><b>" + X(mon(z.amount, z.currency)) + " · " + X(z.title || fc(z.code)) + "</b><small>" + X(fd(z.paid_at)) + (z.days ? " · +" + X(dur(z.days)) : "") + (z.note ? " · " + X(z.note) : "") + "</small></div><button class='ib' data-a='code' data-v='" + X(z.code) + "' aria-label='کۆدەکە'>" + ic("next", 16) + "</button></div>" }).join("") : "<div class='empty'>هێشتا هیچ پارەدانێک تۆمار نەکراوە. لە ناو کۆدێکی ماوەدار «تۆمارکردنی پارە» دابگرە.</div>") + "</section>";
    };
    if (PAY) fill(); loadPay().then(fill);
  };
  var errSheet = function () {
    var L = ERR || [];
    var s = sheet("هەڵەکانی بەرنامە", (L.length ? "<p style='margin:0 2px 10px;font-size:12.5px;color:var(--mut)'>ئەمانە ئەو هەڵانەن کە لە مۆبایلی بەکارهێنەران ڕوویانداوە. دەست لە هەر یەکێک بدە بۆ کۆپیکردنی.</p><div class='ev'>" +
      L.slice(0, 100).map(function (e, i) { return "<button class='erx' data-a='cpe' data-v='" + i + "'><b>" + X(e.msg || "?") + "</b><small>" + X([AN[e.app] || e.app, e.ver ? "v" + e.ver : "", e.src, devOf(e.device).t, ago(e.at)].filter(Boolean).join(" · ")) + "</small></button>" }).join("") +
      "</div><div class='two' style='margin-top:12px'><button class='sb2' data-a='cpea'>" + ic("copy", 18) + "کۆپی هەمووی</button><button class='sb2 dg' data-a='errclr'>" + ic("trash", 18) + "سڕینەوە</button></div>" : "<div class='empty'>هیچ هەڵەیەک تۆمار نەکراوە ✓</div>"));
    return s;
  };
  var secSheet = function () {
    var s = sheet("سەلامەتی", "<div id='scb'><div class='ld'>بار دەکرێت…</div></div>");
    rpc("admin_security", {p_pw: pw}).then(function (x) {
      var el = s.querySelector("#scb"); if (!el) return;
      if (!x || !x.ok) { el.innerHTML = "<div class='empty'>" + X(aerr(x)) + "</div>"; return }
      var f24 = +x.fails24 || 0, f1 = +x.fails1h || 0, weak = x.pw_cost != null && +x.pw_cost < 10, top = Array.isArray(x.top) ? x.top : [];
      var k = f1 >= 20 ? "bad" : f24 > 0 || weak ? "wn" : "ok";
      var t = f1 >= 20 ? "هەوڵی زۆر بۆ چوونەژوورەوە لەم کاتژمێرەدا" : f24 > 0 ? N(f24) + " هەوڵی هەڵە لە ٢٤ کاتژمێردا" : "هیچ هەوڵێکی هەڵە نییە ✓";
      var row = function (icn, b, sm) { return "<div class='dv'><i>" + ic(icn, 18) + "</i><div><b>" + b + "</b>" + (sm ? "<small>" + sm + "</small>" : "") + "</div></div>" };
      el.innerHTML = "<section class='card'><div class='stt q-" + k + "'><i></i><div><b>" + X(t) + "</b><small>" + (x.last ? "دوایین هەوڵی هەڵە: " + X(ago(x.last)) : "تا ئێستا هیچ هەوڵێکی هەڵە تۆمار نەکراوە") + "</small></div>" + ic("shield", 20) + "</div></section>" +
        "<div class='mt sec'><div><span>پاسۆردی هەڵە</span><b>" + N(f24) + "</b></div><div><span>ژمارەی IP</span><b>" + N(+x.ips24 || 0) + "</b></div><div><span>کۆدی هەڵە</span><b>" + N(+x.codes24 || 0) + "</b></div></div>" +
        (top.length ? "<section class='card sec'><div class='ch'><h4>ئەو IP یانەی هەوڵیان دا</h4><small>٢٤ کاتژمێر</small></div>" + top.map(function (z) { return row("warn", "<span dir='ltr'>" + X(z.ip) + "</span>", N(+z.n || 0) + " هەوڵ · " + X(ago(z.last))) }).join("") + "</section>" : "") +
        (weak ? "<button class='al' style='margin-top:10px' data-a='pwgo'><i>" + ic("lock", 19) + "</i><div><b>پاسۆردەکەت نوێ بکەرەوە</b><small>پاسۆردێکی نوێ (لانیکەم ٨ پیت) بە پاراستنی بەهێزتر هەڵدەگیرێت</small></div>" + ic("back", 18) + "</button>" : "") +
        "<section class='card sec'><div class='ch'><h4>پاراستنەکان</h4></div>" +
        row("lock", "٦ هەوڵ لە ١٠ خولەکدا", "بۆ هەر IP یەک، پاشان دادەخرێت") +
        row("lock", "٢٠ هەوڵ لە ڕۆژێکدا", "بۆ هەر IP یەک") +
        row("shield", "٦٠ هەوڵ لە کاتژمێرێکدا", "بۆ هەموو IP یەکان پێکەوە · ئێستا " + N(f1) + "/" + N(+x.cap1h || 60)) +
        row("keys", "پاسۆرد بە bcrypt پارێزراوە", x.pw_cost != null ? "بەهێزی: " + N(+x.pw_cost) + (weak ? " (پێشنیار: ١٠)" : " ✓") : "") +
        row("db", "داتابەیس داخراوە", "تەنها لە ڕێگەی فەنکشنە پارێزراوەکانەوە") + "</section>";
    }, function () { var el = s.querySelector("#scb"); if (el) el.innerHTML = "<div class='empty'>" + X(AE.net) + "</div>" });
  };
  var MET = null;
  var growSheet = function () {
    var s = sheet("ئامارەکانی گەشە", "<div id='grb'><div class='ld'>بار دەکرێت…</div></div>");
    var bar = function (label, v, mx, col) { return "<div style='margin:8px 0'><div style='display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px'><b>" + label + "</b><span style='color:var(--mut)'>" + N(v) + "</span></div><div class='br'><i style='width:" + Math.round(v / Math.max(1, mx) * 100) + "%" + (col ? ";background:" + col : "") + "'></i></div></div>" };
    rpc("admin_metrics", {p_pw: pw}).then(function (x) {
      var el = s.querySelector("#grb"); if (!el) return;
      if (!x || !x.ok) { el.innerHTML = "<div class='empty'>" + X(aerr(x)) + "</div>"; return }
      MET = x;
      var u = x.users || {}, d = x.downloads || {}, c = x.codes || {}, ap = x.apps || {}, pf = x.platforms || {};
      var W = Array.isArray(x.weeks) ? x.weeks : [], f0 = 0;
      while (f0 < W.length && !(+W[f0].users || +W[f0].downloads)) f0++;
      W = W.slice(Math.max(0, Math.min(f0, W.length - 4)));
      var wm = Math.max(1, Math.max.apply(null, W.map(function (z) { return +z.users || 0 }).concat([1])));
      var ret = u.all ? Math.round((+u.returning || 0) / u.all * 100) : 0;
      var apMax = Math.max(1, Math.max.apply(null, APPS.map(function (a) { return +ap[a[0]] || 0 }).concat([1])));
      var pfAll = Object.keys(pf).reduce(function (t, k) { return t + (+pf[k] || 0) }, 0) || 1;
      var PF = [["ios", "iPhone / iPad"], ["android", "Android"], ["desktop", "کۆمپیوتەر"], ["other", "تر"]].filter(function (z) { return +pf[z[0]] });
      var rv = x.revenue && x.revenue.all;
      el.innerHTML =
        "<section class='card hero'><div class='hl'>بەکارهێنەر (ئامێری جیاواز)</div><div class='big'>" + N(+u.all || 0) + "</div><div class='hs'>" + (x.since ? "دەستپێک: " + X(fd(x.since)) + " · " : "") + N(+u.d7 || 0) + " لە ٧ ڕۆژی دوایی</div></section>" +
        "<div class='mt sec'><div><span>چالاک (٣٠ ڕۆژ)</span><b>" + N(+u.d30 || 0) + "</b></div><div><span>گەڕاونەتەوە</span><b>" + N(+u.returning || 0) + " <small style='font-size:12px;color:var(--mut)'>(" + N(ret) + "٪)</small></b></div><div><span>داگرتن</span><b>" + N(+d.all || 0) + "</b></div></div>" +
        (W.length ? "<section class='card sec'><div class='ch'><h4>بەکارهێنەری هەفتانە</h4><small>" + N(W.length) + " هەفتە</small></div><div class='bars'>" + W.map(function (z, i) { return "<div title='" + X(z.w) + " · " + (+z.users || 0) + " / " + (+z.downloads || 0) + "'><small style='font-size:11px;font-weight:800'>" + N(+z.users || 0) + "</small><i" + (i === W.length - 1 ? " class='t'" : "") + " style='height:" + Math.max(3, Math.round((+z.users || 0) / wm * 72)) + "%'></i><small>" + X(String(z.w).slice(5).replace("-", "/")) + "</small></div>" }).join("") + "</div><p style='margin:8px 2px 0;font-size:12px;color:var(--mut)'>ژمارەی سەرەوە: ئامێری جیاواز لەو هەفتەیەدا · داگرتن: " + W.map(function (z) { return N(+z.downloads || 0) }).join("، ") + "</p></section>" : "") +
        "<section class='card sec'><div class='ch'><h4>داگرتن بەپێی سیستەم</h4></div>" + APPS.filter(function (a) { return +ap[a[0]] }).sort(function (p1, p2) { return (+ap[p2[0]] || 0) - (+ap[p1[0]] || 0) }).map(function (a) { return bar(X(a[1]), +ap[a[0]], apMax, SHADE[a[0]]) }).join("") + "</section>" +
        (PF.length ? "<section class='card sec'><div class='ch'><h4>ئامێرەکان</h4></div>" + PF.map(function (z) { return bar(X(z[1]) + " · " + N(Math.round(+pf[z[0]] / pfAll * 100)) + "٪", +pf[z[0]], pfAll) }).join("") + "</section>" : "") +
        "<div class='mt sec'><div><span>کۆدی چالاک</span><b>" + N(+c.active || 0) + "</b></div><div><span>کۆدی پارەدراو</span><b>" + N(+c.paid || 0) + "</b></div><div><span>نوێکراوەتەوە</span><b>" + N(+c.renewed || 0) + "</b></div></div>" +
        (rv && Object.keys(rv).length ? "<div class='mt sec' style='grid-template-columns:1fr'><div><span>کۆی داهاتی تۆمارکراو</span><b>" + X(sumTxtM(rv)) + "</b></div></div>" : "") +
        "<button class='pb' style='margin-top:14px' data-a='growcp'>" + ic("copy", 20) + "کۆپیکردنی کورتە بۆ کڕیار (ئینگلیزی)</button>" +
        "<p style='margin:8px 2px 0;font-size:12px;color:var(--mut);text-align:center'>تاقیکردنەوەکانی خۆت (selftest) ناژمێردرێن.</p>";
    }, function () { var el = s.querySelector("#grb"); if (el) el.innerHTML = "<div class='empty'>" + X(AE.net) + "</div>" });
  };
  var growTxt = function (x) {
    var u = x.users || {}, d = x.downloads || {}, c = x.codes || {}, ap = x.apps || {}, pf = x.platforms || {};
    var en = function (n) { return Number(n || 0).toLocaleString("en-US") };
    var dt = function (i) { try { return new Date(i).toLocaleDateString("en-GB", {day: "numeric", month: "short", year: "numeric"}) } catch (e) { return String(i).slice(0, 10) } };
    var pct = function (a, b) { return b ? Math.round(a / b * 100) + "%" : "0%" };
    var NM = {report: "Report", seminar: "Seminar", poster: "Poster", cv: "CV"};
    var apl = Object.keys(ap).sort(function (a, b) { return ap[b] - ap[a] }).map(function (k) { return (NM[k] || k) + " " + en(ap[k]) }).join(" · ");
    var pfT = Object.keys(pf).reduce(function (t, k) { return t + (+pf[k] || 0) }, 0), PN = {ios: "iOS", android: "Android", desktop: "Desktop", other: "Other"};
    var pfl = Object.keys(pf).sort(function (a, b) { return pf[b] - pf[a] }).map(function (k) { return (PN[k] || k) + " " + pct(+pf[k], pfT) }).join(" · ");
    var days = x.since ? Math.max(1, Math.round((Date.now() - new Date(x.since)) / 864e5)) : 0;
    var W = (x.weeks || []).map(function (z) { return +z.users || 0 }), f0 = 0; while (f0 < W.length && !W[f0]) f0++; W = W.slice(f0);
    var rv = x.revenue && x.revenue.all ? Object.keys(x.revenue.all).map(function (k) { return en(x.revenue.all[k]) + " " + k }).join(" + ") : "";
    return ["Studio Academic — growth summary (" + dt(x.at || Date.now()) + ")",
      x.since ? "Live since: " + dt(x.since) + " (" + days + " days)" : "",
      "Users (unique devices): " + en(u.all) + " total · " + en(u.d30) + " in the last 30 days · " + en(u.d7) + " in the last 7 days",
      "Returning users: " + en(u.returning) + " (" + pct(+u.returning || 0, +u.all || 0) + ")",
      "Downloads: " + en(d.all) + " total · " + en(d.d7) + " in the last 7 days",
      apl ? "Downloads by system: " + apl : "",
      pfl ? "Devices: " + pfl : "",
      "Codes: " + en(c.all) + " created · " + en(c.active) + " active · " + en(c.paid) + " paid · " + en(c.renewed) + " renewed",
      rv ? "Revenue recorded: " + rv : "",
      W.length ? "Weekly users (oldest to newest): " + W.join(", ") : "",
      "Web app: https://devmuhamad.com/AcademicReportBuilder/"].filter(Boolean).join("\n");
  };
  var bkBusy = false;
  var doBackup = function () {
    if (bkBusy) return; bkBusy = true; toast("باکئەپ ئامادە دەکرێت…");
    rpc("admin_backup", {p_pw: pw}).then(function (x) {
      bkBusy = false;
      if (!x || !x.ok) { toast(aerr(x), true); return }
      var d = new Date(), p2 = function (n) { return (n < 10 ? "0" : "") + n };
      var name = "studio-academic-backup-" + d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()) + "-" + p2(d.getHours()) + p2(d.getMinutes()) + ".json";
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(x, null, 1)], {type: "application/json"})); a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href) }, 60000);
      LS.s("adm-bk", String(Date.now())); render.keep = true; render();
      toast("باکئەپ داگیرا ✓ · " + N((x.codes || []).length) + " کۆد");
    }, function () { bkBusy = false; toast(AE.net, true) });
  };
  var errTxt = function (e) { return [e.msg, e.src, e.stack, "app: " + (e.app || "") + " v" + (e.ver || ""), "device: " + (e.device || ""), "at: " + ft(e.at)].filter(Boolean).join("\n") };
  var sure = function (title, label, run, note) {
    var s = sheet(title, "<p style='margin:0 2px 14px;color:var(--mut);font-size:13.5px'>" + X(note || "ئەم کردارە ناگەڕێتەوە.") + "</p><div class='two'><button class='pb' style='background:var(--bad);box-shadow:none' data-a='yes'>" + X(label) + "</button><button class='sb2' data-a='shx'>پاشگەزبوونەوە</button></div>");
    s.querySelector("[data-a=yes]").addEventListener("click", function (ev) { ev.stopPropagation(); s.remove(); run() });
  };
  var after = function (x, okMsg) { if (!x || !x.ok) { toast(aerr(x), true); return Promise.resolve(false) } return load().then(function () { render.keep = true; render(); toast(okMsg); return true }) };
  var withCode = function (fn) { var s = root.querySelector(".sh[data-code]"); var l = s && s.dataset.code; if (s) s.remove(); if (l) fn(l, byCode(l)) };

  /* ---------- create ---------- */
  var doMake = function () {
    var b = root.getElementById("mkb"); if (!b || b.disabled) return;
    var n = Math.max(1, Math.min(50, Math.round(+CF.n) || 1)), once = CF.type === "once", multi = CF.type === "multi", tm = !once && !multi;
    var hrs = tm && CF.unit === "h" ? Math.max(1, Math.round(+CF.amt) || 1) : null, days = tm ? (hrs ? Math.ceil(hrs / 24) : Math.round(daysOf())) : 365;
    if (tm && days > 3650) { toast("ماوەکە زۆر درێژە (زۆرترین ١٠ ساڵ).", true); return }
    b.disabled = true; b.innerHTML = ic("ref", 20) + "دروستدەکرێت…";
    LS.s("sa-adm-cf", JSON.stringify({type: CF.type, unit: CF.unit, amt: CF.amt, dev: CF.dev, uses: CF.uses, apps: CF.apps}));
    var body = {p_pw: pw, p_kind: once ? "single" : multi ? "multi" : "timed", p_apps: ["report", "seminar", "poster"], p_count: n, p_days: days, p_max_devices: tm ? Math.max(1, Math.min(50, Math.round(+CF.dev) || 1)) : 1, p_title: String(CF.t || "").trim()};
    if (hrs) body.p_hours = hrs;
    if (multi) body.p_max_uses = Math.max(1, Math.min(100000, Math.round(+CF.uses) || 1));
    rpc("admin_make", body).then(function (x) {
      if (!x || !x.ok || !Array.isArray(x.codes)) { toast(aerr(x), true); render(); return }
      made = {codes: x.codes}; CF.t = ""; load().then(function () { render(); toast(N(x.codes.length) + " کۆد دروستکرا ✓") });
    }, function () { toast(AE.net, true); render() });
  };
  var sumUpd = function () {
    var e = root.getElementById("sum"); if (!e) return;
    e.textContent = sumTxt();
  };

  /* ---------- events ---------- */
  root.addEventListener("input", function (ev) {
    var t = ev.target, id = t.id;
    if (id === "q") { q = t.value; lim = 40; var p = t.selectionStart; render.keep = true; render(); var i = root.getElementById("q"); if (i) { i.focus(); try { i.setSelectionRange(p, p) } catch (x) {} } return }
    if (id === "n") { CF.n = Math.max(1, Math.min(50, Math.round(+t.value) || 1)); sumUpd(); return }
    if (id === "amt") { CF.amt = Math.max(1, Math.min(999, Math.round(+t.value) || 1)); sumUpd(); return }
    if (id === "dev") { CF.dev = Math.max(1, Math.min(50, Math.round(+t.value) || 1)); sumUpd(); return }
    if (id === "uses") { CF.uses = Math.max(1, Math.min(100000, Math.round(+t.value) || 1)); sumUpd(); return }
    if (id === "tt") { CF.t = t.value; return }
  });
  root.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-a]"); if (!b) return;
    var a = b.getAttribute("data-a"), v = b.getAttribute("data-v");
    switch (a) {
      case "close": close(); break;
      case "rf": refresh(); break;
      case "tab": tab = v; render(); break;
      case "last": lastSheet(v); break;
      case "code": { var s0 = root.querySelector(".sh"); if (s0) s0.remove(); if (v) codeSheet(v); break }
      case "shx": { var s1 = b.closest(".sh"); if (s1) s1.remove(); break }
      case "flt": flt = v; lim = 40; render(); break;
      case "more": lim += 60; render.keep = true; render(); break;
      case "n": CF.n = Math.max(1, Math.min(50, (+CF.n || 1) + (+v))); render.keep = true; render(); break;
      case "nset": CF.n = +v; render.keep = true; render(); break;
      case "ty": CF.type = v; render.keep = true; render(); break;
      case "unit": CF.unit = v; render.keep = true; render(); break;
      case "pre": { var p = v.split("|"); CF.amt = +p[0]; CF.unit = p[1]; render.keep = true; render(); break }
      case "dev": CF.dev = Math.max(1, Math.min(50, (+CF.dev || 1) + (+v))); render.keep = true; render(); break;
      case "uses": CF.uses = Math.max(1, Math.min(100000, (+CF.uses || 1) + (+v))); render.keep = true; render(); break;
      case "useset": CF.uses = +v; render.keep = true; render(); break;
      case "app": { var i = CF.apps.indexOf(v); if (i >= 0) { if (CF.apps.length > 1) CF.apps.splice(i, 1) } else CF.apps.push(v); render.keep = true; render(); break }
      case "mk": doMake(); break;
      case "mk-x": made = null; render(); break;
      case "cp": doCopy(fc(v)); break;
      case "cpall": if (made) doCopy(made.codes.map(fc).join("\n"), N(made.codes.length) + " کۆد کۆپی کرا ✓"); break;
      case "waall": if (made) wa(waMsg(made.codes, byCode(made.codes[0]))); break;
      case "wa1": { var cw = byCode(v); wa(waMsg([v], cw), cw && cw.phone); break }
      case "info": withCode(function (l, c) { infoSheet(l, c) }); break;
      case "pay": withCode(function (l, c) { if (c) paySheet(l, c) }); break;
      case "alla": withCode(function (l) { rpc("admin_set_apps", {p_pw: pw, p_code: l, p_apps: ["report", "seminar", "poster"]}).then(function (x) { return after(x, "ئێستا بۆ هەموو سیستەمەکانە ✓") }).then(function (k) { if (k) codeSheet(l) }) }); break;
      case "mdv": withCode(function (l, c) { if (!c) return; var nn = Math.max(1, Math.min(50, (c.max_devices || 1) + (+v))); if (nn === c.max_devices) { codeSheet(l); return } rpc("admin_set_max_devices", {p_pw: pw, p_code: l, p_n: nn}).then(function (x) { return after(x, N(nn) + " ئامێر ✓") }).then(function (k) { if (k) codeSheet(l) }) }); break;
      case "pdel": withCode(function (l) { sure("ئەم پارەدانە بسڕدرێتەوە؟", "سڕینەوە", function () { rpc("admin_pay_delete", {p_pw: pw, p_id: +v}).then(function (x) { PAY = null; delete DET[l]; return after(x, "سڕایەوە ✓") }).then(function (k) { if (k) codeSheet(l) }) }, "ماوەی کۆدەکە کەم ناکرێتەوە؛ ئەگەر پێویست بوو بە «−١ ڕۆژ» کەمی بکەرەوە.") }); break;
      case "pays": paysSheet(); break;
      case "errs": errSheet(); break;
      case "sec": secSheet(); break;
      case "grow": growSheet(); break;
      case "growcp": if (MET) doCopy(growTxt(MET), "کورتەکە کۆپی کرا ✓"); break;
      case "bk": doBackup(); break;
      case "pwgo": { var s3 = b.closest(".sh"); if (s3) s3.remove(); tab = "set"; render(); var n3 = root.getElementById("npw"); if (n3) { n3.focus(); n3.scrollIntoView({block: "center"}) } break }
      case "cpe": { var e1 = (ERR || [])[+v]; if (e1) doCopy(errTxt(e1), "هەڵەکە کۆپی کرا ✓"); break }
      case "cpea": if (ERR && ERR.length) doCopy(ERR.map(errTxt).join("\n\n———\n\n"), N(ERR.length) + " هەڵە کۆپی کرا ✓"); break;
      case "errclr": { var se = b.closest(".sh"); sure("هەموو هەڵەکان بسڕدرێنەوە؟", "سڕینەوە", function () { rpc("admin_errors_clear", {p_pw: pw}).then(function (x) { if (x && x.ok) { if (se) se.remove(); ERR = []; render.keep = true; render(); toast("سڕانەوە ✓") } else toast(aerr(x), true) }) }); break }
      case "rev": withCode(function (l) { rpc("admin_set_revoked", {p_pw: pw, p_codes: [l], p_revoked: v === "1"}).then(function (x) { return after(x, v === "1" ? "ڕاگیرا ✓" : "چالاک کرایەوە ✓") }).then(function (k) { if (k) codeSheet(l) }) }); break;
      case "ext": withCode(function (l) { rpc("admin_extend", {p_pw: pw, p_code: l, p_days: +v}).then(function (x) { return after(x, (+v > 0 ? "+" : "−") + N(Math.abs(+v)) + " ڕۆژ ✓") }).then(function (k) { if (k) codeSheet(l) }) }); break;
      case "rst": withCode(function (l) { sure("ئامێرەکانی ئەم کۆدە بسڕدرێنەوە؟", "سڕینەوە", function () { rpc("admin_reset_devices", {p_pw: pw, p_code: l}).then(function (x) { return after(x, "ئامێرەکان سڕانەوە ✓") }).then(function (k) { if (k) codeSheet(l) }) }) }); break;
      case "del": withCode(function (l) { sure("ئەم کۆدە بسڕدرێتەوە؟", "سڕینەوە", function () { rpc("admin_delete", {p_pw: pw, p_codes: [l]}).then(function (x) { if (made) made.codes = made.codes.filter(function (z) { return z !== l }); return after(x, "سڕایەوە ✓") }) }) }); break;
      case "ren": withCode(function (l, c) {
        var s = sheet("ناوی کۆد", "<input class='ti' id='rn' type='text' dir='auto' maxlength='60' value='" + X(c ? c.title || "" : "") + "' placeholder='بۆ نموونە: ناوی کڕیار'><button class='pb' style='margin-top:12px' data-a='rnok'>پاشەکەوتکردن</button>");
        var inp = s.querySelector("#rn"); setTimeout(function () { inp.focus() }, 60);
        s.querySelector("[data-a=rnok]").addEventListener("click", function (e2) { e2.stopPropagation(); var t = inp.value.trim(); s.remove(); rpc("admin_set_title", {p_pw: pw, p_code: l, p_group: "", p_title: t}).then(function (x) { return after(x, "هەڵگیرا ✓") }).then(function (k) { if (k) codeSheet(l) }) });
      }); break;
      case "lock": LOCK = +v; LS.s("adm-lock", String(LOCK)); bump(); render(); toast("هەڵگیرا ✓"); break;
      case "spw": { var np = root.getElementById("npw"), val = np ? np.value : ""; if (val.length < 8) { toast(AE.short, true); break } rpc("admin_set_password", {p_pw: pw, p_new: val}).then(function (x) { if (x && x.ok) { pw = val; np.value = ""; toast("پاسۆرد گۆڕدرا ✓") } else toast(aerr(x), true) }); break }
      case "out": pw = ""; close(); break;
      case "eye": { var pi = root.getElementById("pw"); if (pi) pi.type = pi.type === "password" ? "text" : "password"; break }
    }
  });
  var login = function () {
    A.innerHTML = top("ستۆدیۆی ئەکادیمی") + "<main class='main' style='display:flex'><div class='lg'><span class='lk'>" + ic("lock", 34) + "</span><h3>چوونەژوورەوە</h3><p>بۆ بینینی داشبۆرد و دروستکردنی کۆد، پاسۆردەکەت بنووسە.</p>" +
      "<div class='pw'><input id='pw' type='password' dir='ltr' autocomplete='current-password' placeholder='پاسۆرد'><button data-a='eye' aria-label='پیشاندانی پاسۆرد'>" + ic("eye") + "</button></div><p class='msg' id='msg'></p><button class='pb' id='go'>چوونەژوورەوە</button></div></main>";
    var inp = root.getElementById("pw"), msg = root.getElementById("msg"), go = root.getElementById("go"), wait = false;
    var go2 = function () {
      if (wait || !inp.value) return; wait = true; go.disabled = true; msg.style.color = "var(--mut)"; msg.textContent = "پشکنین…";
      var p = inp.value;
      rpc("admin_list", {p_pw: p}).then(function (x) {
        wait = false; go.disabled = false; msg.style.color = "";
        if (!x || !x.ok) { msg.textContent = aerr(x); return }
        pw = p; R = x.items || []; REV = x.rev || null; DAILY = Array.isArray(x.daily) ? x.daily : null;
        Promise.all([rpc("admin_log", {p_pw: pw}).then(function (l) { LOG = dlOnly(l) }, function () {}), loadErr(), loadKA()]).then(function () { upd = new Date(); bump(); render() });
        tk = setInterval(function () { var ae = root.activeElement; if (!root.querySelector(".sh") && !(ae && /INPUT|TEXTAREA/.test(ae.tagName)) && tab !== "make") load().then(function () { render.keep = true; render() }) }, 6e4);
      }, function () { wait = false; go.disabled = false; msg.textContent = AE.net });
    };
    go.onclick = go2; inp.onkeydown = function (ev) { if (ev.key === "Enter") go2() }; setTimeout(function () { inp.focus() }, 60);
  };
  render();
}
window.SA_ADMIN = {open: open, v: "3.2"};
})();
