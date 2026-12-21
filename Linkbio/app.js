/* Linkbio — shared code: config, page renderer, public page, router and page loader.
   The editor (Editor.js) and the login pages (Login.js, Register.js) load only when needed. */

/* ---- CONFIG: publishable (anon) key only. Never put service_role here. ---- */
const CFG={url:'https://vvdqshbgngebqwwyuqpj.supabase.co',key:'sb_publishable_zGoR1CASdHr0w3FA0ugrsA_3c5EyjGN'};
const sb=supabase.createClient(CFG.url,CFG.key,{auth:{flowType:'pkce',persistSession:true,detectSessionInUrl:true}});
const $=s=>document.querySelector(s),app=$('#app');
const ICONS={link:'link',website:'globe',instagram:'instagram',facebook:'facebook',youtube:'youtube',x:'x',tiktok:'music-2',whatsapp:'message-circle',telegram:'send',snapchat:'ghost',email:'mail',phone:'phone',shop:'shopping-bag',star:'star',github:'github',linkedin:'linkedin',terminal:'terminal',stethoscope:'stethoscope',health:'heart-pulse'};
const BRAND={whatsapp:'#25D366',snapchat:'#FFD400',instagram:'#E1306C',tiktok:'#25F4EE',telegram:'#2AABEE',youtube:'#FF2D2D',facebook:'#1877F2',x:'#A1A1AA',email:'#EA4335',github:'#8b949e',linkedin:'#0A66C2'};
const SOCIALS=['instagram','tiktok','facebook','whatsapp','telegram','youtube','snapchat','x','website','email'];
const THEMES={titanium:['#1c1c1e','#a1a1a6','#f5f5f7'],midnight:['#0a1124','#3b82f6','#e5e7eb'],light:['#ffffff','#111111','#111111'],dark:['#111111','#ffffff','#ffffff'],stone:['#f4f4f5','#27272a','#18181b']};
/* Templates are recognised by their colors, so no database change is needed */
const BADGE_DEF='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><rect x="4.5" y="4.5" width="15" height="15" rx="4" fill="#1d9bf0"/><rect x="4.5" y="4.5" width="15" height="15" rx="4" fill="#1d9bf0" transform="rotate(45 12 12)"/><path d="M8.2 12.4l2.6 2.6 5-5.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BADGE_PG='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><defs><linearGradient id="pgb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14241d"/><stop offset="1" stop-color="#0a1410"/></linearGradient></defs><rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5" fill="url(#pgb)" stroke="#39d98a" stroke-width="1.3"/><path d="M2.6 8.4H21.4" stroke="#39d98a" stroke-opacity=".28" stroke-width=".8"/><circle cx="5.6" cy="5.5" r=".7" fill="#ff6b6b"/><circle cx="7.6" cy="5.5" r=".7" fill="#ffd166"/><circle cx="9.6" cy="5.5" r=".7" fill="#39d98a"/><path d="M9.6 11.2L6.8 14l2.8 2.8M14.4 11.2L17.2 14l-2.8 2.8M13 10.6l-2 6.8" fill="none" stroke="#39d98a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 19.2h8" stroke="#5ac8fa" stroke-opacity=".6" stroke-width=".9" stroke-linecap="round"/></svg>';
const SCENE_PG='<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="pgbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0e14"/><stop offset="1" stop-color="#0e1620"/></linearGradient><radialGradient id="pgg"><stop offset="0" stop-color="#39d98a" stop-opacity=".28"/><stop offset="1" stop-color="#39d98a" stop-opacity="0"/></radialGradient></defs><rect width="800" height="500" fill="url(#pgbg)"/><circle cx="650" cy="90" r="270" fill="url(#pgg)"/><path d="M0 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M40 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M80 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M120 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M160 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M200 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M240 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M280 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M320 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M360 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M400 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M440 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M480 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M520 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M560 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M600 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M640 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M680 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M720 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M760 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M800 0V500" stroke="#39d98a" stroke-opacity=".04"/><path d="M0 0H800" stroke="#39d98a" stroke-opacity=".04"/><path d="M0 40H800" stroke="#39d98a" stroke-opacity=".04"/><path d="M0 80H800" stroke="#39d98a" stroke-opacity=".04"/><path d="M0 120H800" stroke="#39d98a" stroke-opacity=".04"/><path d="M0 160H800" stroke="#39d98a" stroke-opacity=".04"/><path d="M0 200H800" stroke="#39d98a" stroke-opacity=".04"/><path d="M0 240H800" stroke="#39d98a" stroke-opacity=".04"/><path d="M0 280H800" stroke="#39d98a" stroke-opacity=".04"/><path d="M0 320H800" stroke="#39d98a" stroke-opacity=".04"/><path d="M0 360H800" stroke="#39d98a" stroke-opacity=".04"/><path d="M0 400H800" stroke="#39d98a" stroke-opacity=".04"/><path d="M0 440H800" stroke="#39d98a" stroke-opacity=".04"/><path d="M0 480H800" stroke="#39d98a" stroke-opacity=".04"/><rect x="60" y="34" width="470" height="262" rx="14" fill="#0e141c" stroke="#243447"/><path d="M60 48a14 14 0 0 1 14-14h442a14 14 0 0 1 14 14v22H60z" fill="#131c27"/><rect x="60" y="70" width="52" height="226" fill="#0c1219"/><path d="M60 70H530" stroke="#243447"/><circle cx="82" cy="52" r="5" fill="#ff6b6b" opacity=".85"/><circle cx="100" cy="52" r="5" fill="#ffd166" opacity=".85"/><circle cx="118" cy="52" r="5" fill="#39d98a" opacity=".85"/><rect x="150" y="40" width="96" height="30" rx="6" fill="#0e141c"/><path d="M150 70H246" stroke="#39d98a" stroke-width="2"/><text x="166" y="60" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="13" fill="#9fb3c8">app.js</text><text x="102" y="105" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11" fill="#3d5063">1</text><g class="pg-l" style="animation-delay:0.00s"><rect x="128" y="96" width="34" height="8" rx="4" fill="#c792ea" opacity=".9"/><rect x="169" y="96" width="52" height="8" rx="4" fill="#5ac8fa" opacity=".9"/><rect x="228" y="96" width="14" height="8" rx="4" fill="#9fb3c8" opacity=".9"/><rect x="249" y="96" width="70" height="8" rx="4" fill="#39d98a" opacity=".9"/></g><text x="102" y="126" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11" fill="#3d5063">2</text><g class="pg-l" style="animation-delay:0.55s"><rect x="128" y="117" width="120" height="8" rx="4" fill="#4a5b6c" opacity=".9"/></g><text x="102" y="147" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11" fill="#3d5063">3</text><g class="pg-l" style="animation-delay:1.10s"><rect x="128" y="138" width="30" height="8" rx="4" fill="#c792ea" opacity=".9"/><rect x="165" y="138" width="60" height="8" rx="4" fill="#5ac8fa" opacity=".9"/><rect x="232" y="138" width="14" height="8" rx="4" fill="#9fb3c8" opacity=".9"/><rect x="253" y="138" width="18" height="8" rx="4" fill="#9fb3c8" opacity=".9"/><rect x="278" y="138" width="26" height="8" rx="4" fill="#c792ea" opacity=".9"/></g><text x="102" y="168" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11" fill="#3d5063">4</text><g class="pg-l" style="animation-delay:1.65s"><rect x="146" y="159" width="26" height="8" rx="4" fill="#c792ea" opacity=".9"/><rect x="179" y="159" width="40" height="8" rx="4" fill="#9fb3c8" opacity=".9"/><rect x="226" y="159" width="10" height="8" rx="4" fill="#9fb3c8" opacity=".9"/><rect x="243" y="159" width="64" height="8" rx="4" fill="#5ac8fa" opacity=".9"/><rect x="314" y="159" width="14" height="8" rx="4" fill="#9fb3c8" opacity=".9"/><rect x="335" y="159" width="54" height="8" rx="4" fill="#39d98a" opacity=".9"/></g><text x="102" y="189" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11" fill="#3d5063">5</text><g class="pg-l" style="animation-delay:2.20s"><rect x="146" y="180" width="46" height="8" rx="4" fill="#5ac8fa" opacity=".9"/><rect x="199" y="180" width="14" height="8" rx="4" fill="#9fb3c8" opacity=".9"/><rect x="220" y="180" width="34" height="8" rx="4" fill="#f0b072" opacity=".9"/><rect x="261" y="180" width="14" height="8" rx="4" fill="#9fb3c8" opacity=".9"/><rect x="282" y="180" width="60" height="8" rx="4" fill="#39d98a" opacity=".9"/></g><text x="102" y="210" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11" fill="#3d5063">6</text><g class="pg-l" style="animation-delay:2.75s"><rect x="164" y="201" width="30" height="8" rx="4" fill="#c792ea" opacity=".9"/><rect x="201" y="201" width="70" height="8" rx="4" fill="#9fb3c8" opacity=".9"/><rect x="278" y="201" width="12" height="8" rx="4" fill="#9fb3c8" opacity=".9"/><rect x="297" y="201" width="40" height="8" rx="4" fill="#f0b072" opacity=".9"/></g><text x="102" y="231" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11" fill="#3d5063">7</text><g class="pg-l" style="animation-delay:3.30s"><rect x="146" y="222" width="14" height="8" rx="4" fill="#9fb3c8" opacity=".9"/></g><text x="102" y="252" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11" fill="#3d5063">8</text><g class="pg-l" style="animation-delay:3.85s"><rect x="128" y="243" width="14" height="8" rx="4" fill="#9fb3c8" opacity=".9"/></g><text x="102" y="273" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11" fill="#3d5063">9</text><g class="pg-l" style="animation-delay:4.40s"><rect x="128" y="264" width="40" height="8" rx="4" fill="#c792ea" opacity=".9"/><rect x="175" y="264" width="56" height="8" rx="4" fill="#5ac8fa" opacity=".9"/><rect x="238" y="264" width="14" height="8" rx="4" fill="#9fb3c8" opacity=".9"/><rect x="259" y="264" width="80" height="8" rx="4" fill="#39d98a" opacity=".9"/></g><rect class="pg-c" x="388" y="238" width="2.5" height="15" fill="#39d98a"/><rect x="496" y="86" width="14" height="3" rx="1.5" fill="#9fb3c8" opacity=".18"/><rect x="506" y="99" width="10" height="3" rx="1.5" fill="#9fb3c8" opacity=".18"/><rect x="516" y="112" width="14" height="3" rx="1.5" fill="#9fb3c8" opacity=".18"/><rect x="496" y="125" width="10" height="3" rx="1.5" fill="#9fb3c8" opacity=".18"/><rect x="506" y="138" width="14" height="3" rx="1.5" fill="#9fb3c8" opacity=".18"/><rect x="516" y="151" width="14" height="3" rx="1.5" fill="#9fb3c8" opacity=".18"/><rect x="496" y="164" width="14" height="3" rx="1.5" fill="#9fb3c8" opacity=".18"/><rect x="506" y="177" width="14" height="3" rx="1.5" fill="#9fb3c8" opacity=".18"/><rect x="516" y="190" width="6" height="3" rx="1.5" fill="#9fb3c8" opacity=".18"/><rect x="496" y="203" width="10" height="3" rx="1.5" fill="#9fb3c8" opacity=".18"/><rect x="506" y="216" width="6" height="3" rx="1.5" fill="#9fb3c8" opacity=".18"/><rect x="516" y="229" width="14" height="3" rx="1.5" fill="#9fb3c8" opacity=".18"/><rect x="496" y="242" width="6" height="3" rx="1.5" fill="#9fb3c8" opacity=".18"/><rect x="506" y="255" width="6" height="3" rx="1.5" fill="#9fb3c8" opacity=".18"/><rect x="378" y="150" width="364" height="168" rx="12" fill="#0a0f15" stroke="#39d98a" stroke-opacity=".35"/><path d="M378 162a12 12 0 0 1 12-12h340a12 12 0 0 1 12 12v18H378z" fill="#111922"/><circle cx="398" cy="165" r="4.5" fill="#ff6b6b" opacity=".85"/><circle cx="414" cy="165" r="4.5" fill="#ffd166" opacity=".85"/><circle cx="430" cy="165" r="4.5" fill="#39d98a" opacity=".85"/><text x="398" y="212" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="17" fill="#d7e0ea">$ npm run build</text><text x="398" y="238" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="17" fill="#39d98a">✓ compiled in 1.2s</text><text x="398" y="264" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="17" fill="#39d98a">✓ 0 errors, 0 warnings</text><text x="398" y="290" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="17" fill="#d7e0ea">$</text><rect class="pg-c" x="414" y="269" width="9" height="17" fill="#39d98a"/><text class="pg-f" x="600" y="64" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="46" fill="#39d98a" opacity=".14">{ }</text><text class="pg-f" x="690" y="122" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="38" fill="#39d98a" opacity=".14">=&gt;</text><text class="pg-f" x="24" y="330" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="34" fill="#39d98a" opacity=".14">&lt;/&gt;</text><rect y="430" width="800" height="70" fill="#0a0e14"/></svg>';
const BADGE_NS='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="Verified"><circle cx="12" cy="12" r="10.8" fill="#fff" stroke="#0f8b8d" stroke-width="1.4"/><path d="M3.6 18.8C4.8 16.2 8 15.4 12 15.4S19.2 16.2 20.4 18.8A10.8 10.8 0 0 1 3.6 18.8Z" fill="#0f8b8d"/><path d="M10.1 15.6L12 18.2l1.9-2.6" fill="#fff"/><ellipse cx="12" cy="11.4" rx="3.1" ry="3.4" fill="#fbd9c4"/><path d="M8.8 10.4C8.9 8.2 10.2 7.2 12 7.2s3.1 1 3.2 3.2C14.2 9.6 13.2 9.2 12 9.2s-2.2.4-3.2 1.2Z" fill="#5a3a2a"/><path d="M7.7 8.1L12 4.2l4.3 3.9c-.2.6-.8.9-1.4.9H9.1c-.6 0-1.2-.3-1.4-.9Z" fill="#fff" stroke="#0f8b8d" stroke-width="1" stroke-linejoin="round"/><path d="M12 5.3v2.4M10.8 6.5h2.4" stroke="#e5566d" stroke-width="1" stroke-linecap="round"/><path d="M8.9 16.6c-.9 1.6-.2 3 1.2 3" fill="none" stroke="#1b4b52" stroke-width=".8" stroke-linecap="round"/></svg>';
const SCENE_NS='<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="nsbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdebea"/><stop offset="1" stop-color="#eef7f6"/></linearGradient></defs><rect width="800" height="500" fill="url(#nsbg)"/><circle cx="110" cy="90" r="140" fill="#fff" opacity="0.35"/><circle cx="700" cy="60" r="160" fill="#fff" opacity="0.3"/><circle cx="430" cy="30" r="90" fill="#fff" opacity="0.25"/><path d="M130 210h10M135 205v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M267 214h10M272 209v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M602 147h10M607 142v10" stroke="#e5566d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M236 228h10M241 223v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M413 101h10M418 96v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M88 91h10M93 86v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M470 84h10M475 79v10" stroke="#e5566d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M20 127h10M25 122v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M184 105h10M189 100v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M218 296h10M223 291v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M655 124h10M660 119v10" stroke="#e5566d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M722 120h10M727 115v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M407 172h10M412 167v10" stroke="#e5566d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M439 104h10M444 99v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M285 53h10M290 48v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M632 320h10M637 315v10" stroke="#e5566d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M709 193h10M714 188v10" stroke="#e5566d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M378 176h10M383 171v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M338 114h10M343 109v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M736 110h10M741 105v10" stroke="#e5566d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M38 203h10M43 198v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M33 301h10M38 296v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M389 212h10M394 207v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M24 251h10M29 246v10" stroke="#e5566d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M200 120h10M205 115v10" stroke="#e5566d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M266 256h10M271 251v10" stroke="#0f8b8d" stroke-width="2" stroke-linecap="round" opacity=".14"/><path d="M0 110H800" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M0 130H800" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M0 150H800" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M0 170H800" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M0 190H800" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M0 210H800" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M0 230H800" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M0 250H800" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M0 270H800" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M0 290H800" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M0 310H800" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M0 330H800" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M0 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M20 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M40 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M60 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M80 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M100 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M120 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M140 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M160 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M180 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M200 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M220 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M240 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M260 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M280 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M300 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M320 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M340 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M360 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M380 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M400 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M420 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M440 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M460 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M480 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M500 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M520 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M540 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M560 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M580 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M600 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M620 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M640 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M660 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M680 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M700 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M720 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M740 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M760 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M780 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M800 110V340" stroke="#0f8b8d" stroke-opacity=".06"/><path d="M0 250H150L170 238L190 250H250L268 262L292 150L316 292L334 250H390L410 236L432 250H800" fill="none" stroke="#0f8b8d" stroke-width="10" stroke-linejoin="round" opacity=".14"/><path d="M0 250H150L170 238L190 250H250L268 262L292 150L316 292L334 250H390L410 236L432 250H800" fill="none" stroke="#0f8b8d" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="292" cy="150" r="5.5" fill="#e5566d"/><g transform="rotate(-6 150 150)"><rect x="90" y="62" width="120" height="164" rx="12" fill="#fff" stroke="#0f8b8d" stroke-width="4"/><rect x="128" y="52" width="44" height="22" rx="7" fill="#0f8b8d"/><path d="M150 98v40M130 118h40" stroke="#e5566d" stroke-width="10" stroke-linecap="round"/><rect x="106" y="160" width="88" height="6" rx="3" fill="#cfe6e5"/><rect x="106" y="176" width="58" height="6" rx="3" fill="#cfe6e5"/><rect x="106" y="192" width="74" height="6" rx="3" fill="#cfe6e5"/></g><g transform="rotate(-30 330 92)"><rect x="300" y="80" width="60" height="24" rx="12" fill="#fff" stroke="#0f8b8d" stroke-width="3"/><path d="M312 80H330V104H312A12 12 0 0 1 312 80Z" fill="#0f8b8d"/></g><path d="M440 118C418 100 410 88 418 78C426 68 438 72 440 82C442 72 454 68 462 78C470 88 462 100 440 118Z" fill="#e5566d" opacity=".92"/><g fill="none" stroke="#0f8b8d" stroke-width="7" stroke-linecap="round"><path d="M610 40C610 100 655 110 655 150"/><path d="M700 40C700 100 655 110 655 150"/><path d="M655 150C655 235 575 235 575 270"/></g><circle cx="610" cy="38" r="8" fill="#0f8b8d"/><circle cx="700" cy="38" r="8" fill="#0f8b8d"/><circle cx="575" cy="292" r="25" fill="#fff" stroke="#0f8b8d" stroke-width="6"/><circle cx="575" cy="292" r="11" fill="#0f8b8d"/><rect y="400" width="800" height="100" fill="#eef7f6"/></svg>';
const TPL={default:{name:'DEFAULT',desc:'The original look of the page',bg:'#0a1124',bt:'#3b82f6',tx:'#e5e7eb',shape:'rounded',base:true,tag:'',badge:BADGE_DEF},programmer:{name:'Programmer',desc:'Animated code cards, made for developers',bg:'#0a0e14',bt:'#39d98a',tx:'#d7e0ea',shape:'rounded',badge:BADGE_PG,scene:SCENE_PG},nurse:{name:'Nurse',desc:'Calm teal, soft round cards and a caring touch',bg:'#eef7f6',bt:'#0f8b8d',tx:'#12343b',shape:'round',badge:BADGE_NS,scene:SCENE_NS}};
const tplOf=d=>{const b=String(d.background_color||'').toLowerCase(),c=String(d.button_color||'').toLowerCase();return Object.keys(TPL).find(k=>TPL[k].bg===b&&TPL[k].bt===c)||null};
/* Messages: one calm glass banner. Kind is guessed from the words: ok (green), info (purple), err (soft amber). */
let toastT=0;
const TOAST_IC={ok:'<path d="M20 6 9 17l-5-5"/>',err:'<path d="M12 7.5v5.5"/><path d="M12 16.8v.01"/>',info:'<path d="M12 11v5.5"/><path d="M12 7.6v.01"/>'};
function toast(m,kind,ms){
  const t=$('#toast');if(!t)return;m=String(m||'').replace(/^✓\s*/,'');
  kind=kind||(/could not|couldn|failed|not allowed|not available|cannot|wrong|too big|too long|must be|^use a |^write |not a /i.test(m)?'err'
    :/copied|saved|updated|added|removed|deleted|is online|ready|uploaded/i.test(m)?'ok':'info');
  t.dataset.k=kind;
  t.innerHTML='<i class="tic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+TOAST_IC[kind]+'</svg></i><span></span>';
  t.lastChild.textContent=m;t.classList.remove('on');void t.offsetWidth;t.classList.add('on');
  clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),ms||(kind==='err'?3800:2200))}
const icon=n=>{const i=document.createElement('i');i.dataset.lucide=ICONS[n]||'link';return i};
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function safeUrl(u){try{const x=new URL(String(u).trim());return['http:','https:','mailto:','tel:'].includes(x.protocol)?x.href:null}catch{return null}}
const hex=(c,d)=>/^#[0-9a-f]{6}$/i.test(c)?c:d;
const lum=c=>{const n=parseInt(c.slice(1),16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255};

/* ---- Shared renderer: public page and live preview ---- */
function mapQ(q){q=(q||'').trim();const m=q.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/)||q.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);return m?m[1]+','+m[2]:q}
function subOf(u){
  try{const x=new URL(u);if(x.protocol==='mailto:'||x.protocol==='tel:')return decodeURIComponent(x.pathname);
    const h=x.hostname.replace(/^www\./,''),seg=x.pathname.split('/').filter(Boolean)[0]||'';
    if(h==='wa.me'||h==='api.whatsapp.com')return seg&&/^\d+$/.test(seg)?'+'+seg:'WhatsApp';
    if(['instagram.com','tiktok.com','t.me','x.com','twitter.com','snapchat.com','youtube.com','github.com'].includes(h)&&/^@?[\w.\-]{2,40}$/.test(seg))return '@'+seg.replace(/^@/,'');
    const t=h+(seg?'/'+seg:'');return t.length>32?t.slice(0,31)+'\u2026':t}catch{return''}}
function confirmOpen(root,u,title,color){
  const old=document.querySelector('.mod');if(old)old.remove();
  const m=el('div','mod'),sh=el('div','sh'),bx=el('div','bx'),hd=el('div','hd'),no=el('div','no'),
    cb=el('button','mb','Cancel'),go=el('button','mb go','Open');
  const kd=e=>{if(e.key==='Escape')close()};
  const close=()=>{m.remove();document.removeEventListener('keydown',kd)};
  /* lives outside the scrolling page so iPhone taps always land on the right button */
  m.style.cssText=root.style.cssText;m.style.setProperty('--b',color);if(!root.classList.contains('dk'))m.classList.add('lt');
  m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Open this link?');
  cb.type='button';go.type='button';cb.onclick=close;
  go.onclick=()=>{close();if(/^(mailto:|tel:)/i.test(u))location.href=u;else window.open(u,'_blank','noopener,noreferrer')};
  m.onclick=e=>{if(e.target===m)close()};
  document.addEventListener('keydown',kd);
  hd.dir='auto';
  hd.append(el('div','ht',title?'Open \u201c'+title+'\u201d?':'Open this link?'),el('div','hu',subOf(u)));
  bx.append(hd,go);no.append(cb);sh.append(bx,no);m.append(sh);document.body.append(m);sh.tabIndex=-1;sh.style.outline='none';sh.focus({preventScroll:true});
}
/* Put new children into parent but keep every old node whose content did not change.
   Kept nodes are never taken out of the page, so a map, a song or a photo never reloads. */
function patchKids(parent,news){
  const olds=[...parent.children],used=new Set();
  const plan=news.map(n=>{const o=n._k!=null&&olds.find(x=>!used.has(x)&&x._k===n._k);if(o){used.add(o);return o}return n});
  olds.forEach(x=>{if(!used.has(x))x.remove()});            /* drop what changed first, so kept parts never move */
  plan.forEach((want,i)=>{const cur=parent.children[i];if(cur!==want)parent.insertBefore(want,cur||null)})}
function renderBio(root,d,ed){
  const musK='mus:'+[d.music_url,d.music_title,d.music_artist,d.music_cover,ed?1:0].join('|');
  const oldMus=root.querySelector(':scope>.in>.mus'),keepMus=!!(oldMus&&oldMus._k===musK);
  if(window.__au&&!keepMus){window.__au.pause();window.__au=null}
  const bg=hex(d.background_color,'#ffffff'),bt=hex(d.button_color,'#111111'),tx=hex(d.text_color,'#111111');
  const dk=lum(bg)<.5;if(!ed)document.documentElement.style.background=bg;const tp0=tplOf(d),tp=tp0&&!TPL[tp0].base?tp0:null;root.className='bio'+(dk?' dk':'')+(ed?' ed':'')+(tp?' tpl t-'+tp:'');root.style.cssText=`--onbt:${lum(bt)>.55?'#111':'#fff'};--bg:${bg};--bt:${bt};--tx:${tx};--glow:${bt};--card:${dk?`color-mix(in srgb,${bg} 90%,#ffffff)`:'#ffffff'}`;
  const inn=el('div','in'),shape=['round','rounded','square'].includes(d.avatar_shape)?d.avatar_shape:'rounded';
  const cvu=d.cover_url&&safeUrl(d.cover_url);let cvEl=null;
  if(cvu||ed||tp){cvEl=el('div','cv'+(cvu||tp?'':' ph'));
    if(cvu){const im=el('img');im.src=cvu;im.alt='';cvEl.append(im)}else if(tp)cvEl.insertAdjacentHTML('beforeend',TPL[tp].scene);else cvEl.append(el('span','','Tap to add a cover photo'));
    if(ed){cvEl.style.cursor='pointer';cvEl.setAttribute('role','button');cvEl.setAttribute('aria-label','Change cover');cvEl.onclick=ed.cover}
    inn.classList.add('hascv')}
  const hdr=el('div','hdr');hdr.dir='ltr';
  if(d.avatar_url&&safeUrl(d.avatar_url)){const im=el('img','av '+shape);im.src=safeUrl(d.avatar_url);im.alt=ed?'Change picture':'';if(ed){im.style.cursor='pointer';im.onclick=ed.avatar}hdr.append(im)}
  else if(ed){const ph=el('div','av ph '+shape,((d.display_name||'?').trim()[0]||'?').toUpperCase());ph.style.fontSize='32px';ph.style.fontWeight='500';ph.setAttribute('role','button');ph.setAttribute('aria-label','Add picture');ph.onclick=ed.avatar;hdr.append(ph)}
  const cp=el('button','cp');cp.type='button';cp.setAttribute('aria-label','Copy link');
  const ci=n=>{const i=document.createElement('i');i.dataset.lucide=n;i.className=n==='check'?'i2':'i1';return i};
  cp.append(ci('link'),ci('check'));
  cp.onclick=e=>{e.preventDefault();const url=ed?pubUrl():location.origin+location.pathname+location.hash;
    navigator.clipboard.writeText(url).then(()=>{toast('Link copied');cp.classList.add('ok');setTimeout(()=>cp.classList.remove('ok'),1600)},()=>toast('Copy failed'))};
  hdr.append(cp);inn.append(hdr);
  const txt=(tag,val,ph,field,max)=>{
    const n=el(tag,'',val||'');n.dir='auto';
    if(ed){try{n.contentEditable='plaintext-only'}catch{n.contentEditable='true'}
      n.dataset.ph=ph;n.spellcheck=false;
      if(tag==='h1')n.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();n.blur()}};
      n.onblur=()=>ed.text(field,n.textContent.trim().slice(0,max))}
    return n};
  if(ed||d.display_name){const nm=el('div','nm');nm.dir='auto';nm.append(txt('h1',d.display_name,'Your name','display_name',60));
    nm.insertAdjacentHTML('beforeend',tp?TPL[tp].badge:BADGE_DEF);inn.append(nm)}
  if(ed||d.bio)inn.append(txt('p',d.bio,'Write about yourself','bio',280));
  {const vw=el('div','vw');vw.append(el('b','',fmtViews(d.view_count)),el('span','','View'));inn.append(vw)}

  if((d.links||[]).length)inn.append(el('div','sec','Links'));
  (d.links||[]).forEach((l,i)=>{const u=safeUrl(l.url);if(!u&&!ed)return;
    const a=el('a','lk '+(['pill','rounded','square','outline'].includes(d.button_style)?d.button_style:'rounded'));
    const rtl=/^[^A-Za-z\u0590-\u08FF]*[\u0590-\u08FF]/.test(l.title||'');a.dir=rtl?'rtl':'ltr';
    if(ed){a.href='#';a.onclick=e=>{e.preventDefault();ed.link(l)};if(l.is_active===false)a.style.opacity='.45'}
    else{a.href=u;a.rel='noopener noreferrer';a.onclick=e=>{e.preventDefault();confirmOpen(root,u,l.title,BRAND[l.icon]||bt)}}
    a.style.setProperty('--i',i);if(BRAND[l.icon])a.style.setProperty('--b',BRAND[l.icon]);
    const ic=el('span','ic');ic.append(icon(l.icon));
    const tx2=el('span','tx');tx2.append(el('span','t',l.title));const subt=subOf(u||l.url);if(subt)tx2.append(el('span','s',subt));
    const ch=document.createElement('i');ch.dataset.lucide=ed?'pencil':rtl?'chevron-left':'chevron-right';ch.className='ch';
    a.append(ic,tx2,ch);inn.append(a)});
  if(ed&&ed.addLink&&(d.links||[]).length<15){const b=el('button','addl','Add link');b.type='button';b.onclick=ed.addLink;inn.append(b)}
  const pcs=[1,2].map(n=>({n,img:safeUrl(d['promo'+n+'_img']||''),url:safeUrl(d['promo'+n+'_url']||'')})).filter(x=>x.img||ed);
  if(pcs.length){
    const pr=el('div','pair'+(pcs.length===1?' one':''));
    pcs.forEach(x=>{
      let c;
      if(!x.img){c=el('button','pc ph','Add image');c.type='button'}
      else{c=el(x.url&&!ed?'a':'div','pc');const im=el('img');im.src=x.img;im.alt='';im.loading='lazy';c.append(im)}
      if(ed)c.onclick=e=>{e.preventDefault();ed.promo(x.n)};
      else if(x.url){c.href=x.url;c.rel='noopener noreferrer';c.onclick=e=>{e.preventDefault();confirmOpen(root,x.url,'',bt)}}
      pr.append(c)});
    inn.append(pr)}
  const mq=mapQ(d.map_query||d.map_address);
  if(mq){
    const enc=encodeURIComponent(mq),mc=el('div','map'),mp=el('div','mp'),fr=document.createElement('iframe');
    fr.src='https://www.google.com/maps?q='+enc+'&hl=en&output=embed';fr.loading='lazy';fr.title='Map';fr.referrerPolicy='no-referrer-when-downgrade';
    const ov=el('a','mpo');ov.href='https://www.google.com/maps/search/?api=1&query='+enc;ov.target='_blank';ov.rel='noopener noreferrer';ov.setAttribute('aria-label','Open in Maps');mp.append(fr,ov);
    const bd=el('div','mb2');bd.dir='auto';bd.append(el('h3','',d.map_title||'Visit us'));
    if(d.map_address){const ad=el('div','ad'),pin=document.createElement('i');pin.dataset.lucide='map-pin';ad.append(pin,el('span','',d.map_address));bd.append(ad)}
    const act=el('div','act');
    const mk=(cls,href,ic,txt)=>{const a=el('a',cls);a.href=href;a.target='_blank';a.rel='noopener noreferrer';const i=document.createElement('i');i.dataset.lucide=ic;a.append(i,el('span','',txt));return a};
    const o=mk('mpri','https://www.google.com/maps/search/?api=1&query='+enc,'external-link','Open in Maps'),g=mk('msec','https://www.google.com/maps/dir/?api=1&destination='+enc,'navigation','Directions');
    act.append(o,g);bd.append(act);mc.append(mp,bd);
    if(!ed)[o,g,ov].forEach(a=>a.onclick=e=>{e.preventDefault();confirmOpen(root,a.href,d.map_title||'Visit us',bt)});
    if(ed)mc.onclick=e=>{e.preventDefault();ed.map()};
    inn.append(mc)}
  else if(ed){const b=el('button','addl','Add map');b.type='button';b.onclick=ed.map;inn.append(b)}
  const mu0=safeUrl(d.music_url||''),mus=mu0&&/^https?:/i.test(mu0)?mu0:null;
  if(mus&&keepMus){const ph=el('div','mus');ph._k=musK;inn.append(ph)}
  else if(mus){
    const lc=(n,c)=>{const i=document.createElement('i');i.dataset.lucide=n;if(c)i.className=c;return i};
    const mm=parseMusic(mus),yid=ytId(mm.base),S0=mm.s||0;
    const mc2=el('div','mus'),au=yid?ytAudio(mc2,yid,S0):new Audio(),hd=el('div','mh'),cvu2=safeUrl(d.music_cover||'');
    if(!yid){au.preload='auto';au.src=mm.base;if(S0){try{au.currentTime=S0}catch{}}}
    window.__au=au;hd.dir='auto';
    let cov;if(cvu2){cov=el('img','mcv');cov.src=cvu2;cov.alt=''}else{cov=el('div','mcv ph');cov.append(lc('music'))}
    const tx3=el('div','mtx');tx3.append(el('div','mtt',d.music_title||'Now playing'));if(d.music_artist)tx3.append(el('div','mta',d.music_artist));
    const wv=el('div','wv'),bars=[],rest=[.3,.5,.8,.55,.7,.45,.3],cur=rest.slice(),tg=rest.slice();
    for(let i=0;i<7;i++){const b=el('i');wv.append(b);bars.push(b)}
    const draw=()=>bars.forEach((b,i)=>b.style.transform='scaleY('+cur[i].toFixed(3)+')');draw();
    let raf=0,nt=0;
    const tick=ts=>{
      if(ts>=nt){nt=ts+90+Math.random()*90;for(let i=0;i<7;i++){const mid=1-Math.abs(i-3)/4;tg[i]=.16+Math.random()*(.5+mid*.34)}}
      for(let i=0;i<7;i++)cur[i]+=(tg[i]-cur[i])*.3;
      draw();raf=requestAnimationFrame(tick)};
    const start=()=>{if(raf||matchMedia('(prefers-reduced-motion:reduce)').matches)return;wv.classList.add('live');raf=requestAnimationFrame(tick)};
    const stop=()=>{cancelAnimationFrame(raf);raf=0;wv.classList.remove('live');for(let i=0;i<7;i++)cur[i]=rest[i];draw()};
    hd.append(cov,tx3,wv);
    const pr2=el('div','mpr'),t1=el('span','','0:00'),sk=document.createElement('input'),t2=el('span','','-0:00');
    sk.type='range';sk.min='0';sk.max='1000';sk.value='0';sk.className='sk';sk.setAttribute('aria-label','Seek');pr2.append(t1,sk,t2);
    const btn=(cls,lab,...ics)=>{const b=el('button',cls);b.type='button';b.setAttribute('aria-label',lab);b.append(...ics);return b};
    const rw=btn('sb','Back 10 seconds',lc('rewind')),pp=btn('pp','Play or pause',lc('play','iplay'),lc('pause','ipause')),ff=btn('sb','Forward 10 seconds',lc('fast-forward'));
    const ct=el('div','mc');ct.append(rw,pp,ff);mc2.append(hd,pr2,ct);
    let manual=false,seeking=false,lp=0;
    const fmt=x=>{if(!isFinite(x))return'0:00';x=Math.max(0,Math.floor(x));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')};
    const paint=()=>sk.style.setProperty('--p',(sk.value/10)+'%');
    /* the song plays only between start (S0) and end (segE) chosen by the owner, then loops */
    const segE=()=>{const dd=au.duration;let e=mm.e>S0?mm.e:dd;if(isFinite(dd)&&dd>0&&e>dd)e=dd;return e};
    const upd=()=>{const e=segE(),cu=Math.max(0,(au.currentTime||0)-S0);
      if(isFinite(e)&&e>S0){if(!seeking)sk.value=Math.min(1000,Math.round(cu/(e-S0)*1000));t2.textContent='-'+fmt(e-S0-cu)}
      t1.textContent=fmt(cu);paint()};
    let lastSk=0;const seek=v=>{lastSk=Date.now();au.currentTime=v};
    const chk=()=>{if(au.seeking||Date.now()-lastSk<1500)return;const c0=au.currentTime||0,e=segE();
      if(c0<S0-.4)seek(S0);
      else if(mm.e>S0&&isFinite(e)&&c0>=e-.1)seek(S0)};
    const ticker=()=>{if(!mc2.isConnected){clearInterval(lp);return}try{chk();upd()}catch{}};
    au.onended=()=>{seek(S0);au.play().catch(()=>{})};
    au.onloadedmetadata=()=>{if(S0&&!yid&&au.currentTime<S0)seek(S0);upd()};au.ondurationchange=upd;
    au.onplay=()=>{mc2.classList.add('on');clearInterval(lp);lp=setInterval(ticker,200)};
    au.onpause=()=>{mc2.classList.remove('on');clearInterval(lp);stop()};au.onplaying=start;au.onwaiting=stop;
    sk.oninput=()=>{seeking=true;paint();const e=segE();if(isFinite(e)&&e>S0)t1.textContent=fmt(sk.value/1000*(e-S0))};
    sk.onchange=()=>{const e=segE();if(isFinite(e)&&e>S0)au.currentTime=S0+sk.value/1000*(e-S0);seeking=false;manual=true;upd()};
    pp.onclick=()=>{manual=true;au.paused?au.play().catch(()=>{}):au.pause()};
    rw.onclick=()=>{manual=true;au.currentTime=Math.max(S0,(au.currentTime||0)-10)};
    ff.onclick=()=>{manual=true;const e=segE(),c0=au.currentTime||0;au.currentTime=isFinite(e)&&e>0?Math.min(e-.1,c0+10):c0+10};
    if(ed)mc2.onclick=e=>{if(e.target.closest('.mc,.mpr'))return;ed.music()};
    else{
      const evs=['pointerdown','pointerup','mousedown','touchstart','touchend','click','keydown'];
      const off=()=>evs.forEach(k=>document.removeEventListener(k,first,true));
      const arm=()=>evs.forEach(k=>document.addEventListener(k,first,true));
      let lastTry=0;
      /* keeps trying on every tap/hold/click until the song is really playing with sound */
      const first=e=>{
        if(manual||!mc2.isConnected){off();return}
        if(e.target&&e.target.closest&&e.target.closest('.mc,.mpr'))return;
        if(navigator.userActivation&&!navigator.userActivation.isActive)return;
        if(Date.now()-lastTry<250)return;lastTry=Date.now();
        au.muted=false;
        const pr=au.paused?au.play():Promise.resolve();
        Promise.resolve(pr).then(()=>setTimeout(()=>{if(!au.paused&&!au.muted)off()},500),()=>{})};
      let told=false;const st0=au.onplaying;au.onplaying=()=>{st0();if(au.muted&&!told){told=true;toast('Tap anywhere for sound')}};
      const startMuted=()=>{au.muted=true;arm();au.play().catch(()=>{})};
      if(yid)startMuted();else au.play().catch(startMuted);
      try{if('mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:d.music_title||'',artist:d.music_artist||'',artwork:cvu2?[{src:cvu2}]:[]})}catch{}
    }
    mc2._k=musK;inn.append(mc2)}
  else if(ed){const b=el('button','addl','Add music');b.type='button';b.onclick=ed.music;inn.append(b)}
  /* only the parts that changed are swapped */
  for(const x of inn.children)if(x._k==null)x._k=x.outerHTML;
  if(cvEl)cvEl._k=cvEl.outerHTML;
  let target=inn;const oldIn=root.querySelector(':scope>.in');
  if(oldIn){oldIn.className=inn.className;oldIn.dir=inn.dir;patchKids(oldIn,[...inn.children]);target=oldIn}
  target._k='in';
  patchKids(root,cvEl?[cvEl,target]:[target]);lucide.createIcons();
}

/* ---- Public page lock: viewport zoom, pinch, double-tap, selection ---- */
const VP=document.querySelector('meta[name=viewport]'),isPub=()=>document.documentElement.classList.contains('pub');
function setPub(on){if(!on)document.documentElement.style.background='';document.documentElement.classList.toggle('pub',on);VP.content=on?'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover':'width=device-width,initial-scale=1,viewport-fit=cover'}
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
document.addEventListener('dblclick',e=>{if(isPub())e.preventDefault()},{passive:false});
document.addEventListener('selectstart',e=>{if(isPub())e.preventDefault()});
document.addEventListener('wheel',e=>{if(isPub()&&e.ctrlKey)e.preventDefault()},{passive:false});
document.addEventListener('keydown',e=>{if(isPub()&&(e.ctrlKey||e.metaKey)&&['+','-','=','0'].includes(e.key))e.preventDefault()});
/* ---- Router: #username = public page, empty hash = dashboard ---- */
const loading=()=>app.replaceChildren(Object.assign(el('div','center'),{innerHTML:'<div class="spin"></div>'}));
let RT=0;
async function route(){
  RT++;
  delete document.body.dataset.v;setPub(false);document.documentElement.classList.remove('lv-lock','lv-on');document.querySelectorAll('#lv-ui,.mod').forEach(x=>x.remove());app.scrollTop=0;
  const u=decodeURIComponent(location.hash.slice(1)).trim();
  if(u==='/login'||u==='/register'){
    const{data:{session}}=await sb.auth.getSession();
    if(session){history.replaceState(null,'',location.pathname);return showDash(session.user)}
    return authPage(u.slice(1))}
  if(u)return showPublic(u);
  const{data:{session}}=await sb.auth.getSession();
  if(location.search.includes('code='))history.replaceState(null,'',location.pathname);
  session?showDash(session.user):authPage('login');
}
addEventListener('hashchange',route);
sb.auth.onAuthStateChange(e=>{if(e==='SIGNED_OUT')route()});

/* TEMPORARY college demo: shown views = real x DEMO_X, starting at 1K+. Set DEMO=false to show real numbers. DB is never changed. */
const DEMO=true,DEMO_X=25;
const fmtViews=n=>{n=Number(n)||0;if(DEMO){n=Math.max(1000,n*DEMO_X)}if(n<1000)return String(n);
  const f=(v,k)=>{const t=Math.floor(v*10)/10;return(t%1?t.toFixed(1):t+'')+k+(t%1?'':'+')};
  return(n>=1e6?f(n/1e6,'M'):f(n/1e3,'K'))};
async function countView(u){
  const k='vw:'+u.toLowerCase();
  try{if(localStorage.getItem(k))return null}catch{}
  try{const{data:{session}}=await sb.auth.getSession();if(session&&session.user.email===em(u))return null}catch{}
  const{data,error}=await sb.rpc('increment_view',{uname:u});
  if(error||data==null)return null;
  try{localStorage.setItem(k,'1')}catch{}
  return Number(data);
}
const memo={get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
async function showPublic(u){
  setPub(true);const tok=RT,ck='pub:'+u.toLowerCase(),c=memo.get(ck);
  /* seen before: show it at once, even with slow internet */
  if(c){document.title=(c.display_name||u)+' | Link Bio';renderBio(app,c)}else loading();
  let r,loc;try{[r,loc]=await Promise.all([sb.rpc('get_public_profile',{uname:u}),sb.rpc('get_public_location',{uname:u})])}catch{r={error:1}}
  if(tok!==RT)return;
  const{data,error}=r;
  if(error){if(!c)msg('No connection','Check your internet and try again.');return}
  if(!data){memo.del(ck);return msg('Page not found',`There is no online page called "${u}".`)}
  if(loc&&loc.data)Object.assign(data,loc.data);
  if(c)data.view_count=Math.max(Number(data.view_count)||0,Number(c.view_count)||0);
  memo.set(ck,data);
  document.title=(data.display_name||u)+' | Link Bio';if(JSON.stringify(c)!==JSON.stringify(data))renderBio(app,data);
  countView(u).then(n=>{if(n!=null){const v=app.querySelector('.vw b');if(v)v.textContent=fmtViews(n)}});
}
function msg(h,p){const d=el('div','center');const i=el('div');i.append(el('h1','',h),el('p','',p));d.append(i);app.replaceChildren(d)}

const em=u=>u.toLowerCase()+'@users.devmuhamad.com';
/* ---- Page loader: each page lives in its own .js/.css file and loads only when needed ---- */
const VER='14';
const BASE=/\/$|\.[a-z]+$/i.test(location.pathname)?location.pathname.replace(/[^/]*$/,''):location.pathname+'/';
const need=n=>need.c[n]||(need.c[n]=new Promise((ok,no)=>{
  const l=document.createElement('link'),s=document.createElement('script');let k=0;
  const d=()=>{if(++k===2)ok()},f=()=>{delete need.c[n];no(new Error('load '+n))};
  l.rel='stylesheet';l.href=BASE+n+'.css?v='+VER;s.src=BASE+n+'.js?v='+VER;
  l.onload=s.onload=d;l.onerror=s.onerror=f;document.head.append(l,s)}));need.c={};
async function authPage(w){
  loading();
  try{await need('Login');if(w==='register')await need('Register')}
  catch{return msg('Could not load the page','Check your internet connection and try again.')}
  w==='register'?showRegister():showLogin()}

/* ---- Music helpers: YouTube, start/end (stored in the URL hash as #s=..&e=..), video -> MP3 ---- */
function parseMusic(u){u=String(u||'');const i=u.indexOf('#');let s=0,e=0;
  if(i>=0){const p=new URLSearchParams(u.slice(i+1));s=Math.max(0,Number(p.get('s'))||0);e=Math.max(0,Number(p.get('e'))||0)}
  return{base:i<0?u:u.slice(0,i),s,e}}
function buildMusic(b,s,e){const p=[];if(s)p.push('s='+Math.round(s));if(e)p.push('e='+Math.round(e));return b+(p.length?'#'+p.join('&'):'')}
function parseT(v){v=String(v||'').trim();if(!v)return null;let m;
  if(/^\d+$/.test(v))return +v;
  if(m=v.match(/^(\d+):([0-5]?\d)$/))return +m[1]*60+ +m[2];
  if(m=v.match(/^(\d+):([0-5]?\d):([0-5]?\d)$/))return +m[1]*3600+ +m[2]*60+ +m[3];
  return false}
const fmtT=x=>x?Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0'):'';
function ytId(u){try{const x=new URL(String(u).trim());const h=x.hostname.replace(/^(www|m|music)\./,'');let id='';
  if(h==='youtu.be')id=x.pathname.split('/')[1]||'';
  else if(h==='youtube.com'||h==='youtube-nocookie.com'){if(x.pathname==='/watch')id=x.searchParams.get('v')||'';else{const m=x.pathname.match(/^\/(?:shorts|embed|live|v)\/([\w-]{11})/);id=m?m[1]:''}}
  return /^[\w-]{11}$/.test(id)?id:''}catch{return''}}
function ytStart(u){try{const x=new URL(String(u).trim()),t=x.searchParams.get('t')||x.searchParams.get('start')||'';
  const m=t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);return m?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):0}catch{return 0}}
let ytLoad=null;
function loadYT(){return ytLoad||(ytLoad=new Promise(res=>{
  if(window.YT&&YT.Player)return res();
  const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev&&prev();res()};
  const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';document.head.append(s)}))}
/* Wraps a hidden YouTube player so it behaves like an <audio> element */
function ytAudio(host,id,start){
  const a={paused:true,onplay:null,onpause:null,onplaying:null,onwaiting:null,onended:null,onloadedmetadata:null,ondurationchange:null,ontimeupdate:null};
  const w=document.createElement('div');w.className='yt';const slot=document.createElement('div');w.append(slot);host.append(w);
  let p=null,ready=false,want=false,pt=0,mu=false;
  loadYT().then(()=>{if(!w.isConnected)return;
    p=new YT.Player(slot,{width:'200',height:'200',videoId:id,playerVars:{playsinline:1,controls:0,disablekb:1,fs:0,rel:0,start:Math.floor(start||0)},events:{
      onReady:()=>{ready=true;if(mu)p.mute();a.onloadedmetadata&&a.onloadedmetadata();if(want)p.playVideo()},
      onStateChange:e=>{const s=e.data;
        if(s===1){a.paused=false;a.onplay&&a.onplay();a.onplaying&&a.onplaying()}
        else if(s===2){a.paused=true;a.onpause&&a.onpause()}
        else if(s===3){a.onwaiting&&a.onwaiting()}
        else if(s===0){a.paused=true;a.onended&&a.onended()}}}})});
  Object.defineProperties(a,{
    currentTime:{get:()=>ready?(p.getCurrentTime()||0):pt,set:v=>{pt=v;if(ready)p.seekTo(v,true)}},
    duration:{get:()=>ready?(p.getDuration()||NaN):NaN},
    seeking:{get:()=>false},
    muted:{get:()=>mu,set:v=>{mu=!!v;if(ready){try{mu?p.mute():p.unMute()}catch{}}}}});
  a.play=()=>{want=true;if(ready)p.playVideo();return Promise.resolve()};
  a.pause=()=>{want=false;if(ready){try{p.pauseVideo()}catch{}}};
  return a}

/* ---- Dashboard: the live editor lives in Editor.js / Editor.css ---- */
let S={p:null,links:[],soc:[]};
const pubUrl=()=>location.origin+location.pathname+'#'+S.p.username;
async function showDash(user){
  loading();
  try{await need('Editor')}catch{return msg('Could not load the editor','Check your internet connection and try again.')}
  startEditor(user)}

/* keep the app's files on the phone so it opens fast even with slow internet */
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register(BASE+'sw.js',{scope:BASE}).catch(()=>{}));
route();
