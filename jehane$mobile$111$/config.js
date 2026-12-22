// ڕێکخستنی هاوبەشی پەڕەی لۆگین و سیستەمەکە
const APP_VERSION = '4.0.0', APP_UPDATED = '2026-12-23';
addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-version]').forEach(e => { e.textContent = e.dataset.version + APP_VERSION; });
  document.querySelectorAll('[data-updated]').forEach(e => { e.textContent = APP_UPDATED; });
});

const SUPABASE_URL = 'https://kusewzjkdbjpyyeloxlh.supabase.co';
const SUPABASE_KEY = 'sb_publishable_bRFZSyHoSewSuxqIKUGwWA_l18kjF36';

// ?demo لە کۆتایی لینکەکە ڕاستەوخۆ دیمۆ دەکاتەوە
if(new URLSearchParams(location.search).has('demo')) sessionStorage.setItem('ms_demo', '1');
const DEMO = sessionStorage.getItem('ms_demo') === '1';
const SIGNED_IN = DEMO || !!sessionStorage.getItem('ms_token');

// دوای دەرچوون، دوگمەی گەڕانەوەی وێبگەڕ نابێت پەڕەی کۆن نیشان بداتەوە
addEventListener('pageshow', e => { if(e.persisted) location.reload(); });
