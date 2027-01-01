'use strict';
// Runs before the page is drawn. New visitors get English; people who chose Kurdish or Arabic before keep their choice,
// and the page waits a moment so they never see it change.
{let l='';try{l=localStorage.getItem('fbs-lang')||''}catch{}
if(l==='ku'||l==='ar'){const r=document.documentElement;r.lang=l==='ar'?'ar-IQ':'ckb';r.dir='rtl';r.className='wait';setTimeout(()=>r.className='',2500)}}
