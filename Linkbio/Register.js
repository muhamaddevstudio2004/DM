/* Linkbio — Register page. Needs Login.js (AuthUI) loaded first; index.html does that.
   Uses globals from index.html: sb, em, route */
(function () {
  'use strict';

  window.showRegister = function showRegister() {
    const U = AuthUI, IC = U.IC;
    const root = U.mount(
      '<main class="au-wrap">' + U.head('Create account', 'Make your own link page in a minute.') +
      '<form class="au-card" id="rf" novalidate><div class="au-grp">' +
      U.field({ id: 'ru', icon: 'user', ph: 'Choose a username', ac: 'username', max: 30 }) +
      U.field({ id: 'rp', icon: 'lock', ph: 'Password (8+ characters)', ac: 'new-password', type: 'password' }) +
      U.field({ id: 'rc', icon: 'lock', ph: 'Repeat password', ac: 'new-password', type: 'password', go: true }) +
      '</div><p class="au-hint" id="uh" aria-live="polite">3 to 30 letters or numbers. No spaces.</p>' +
      '<div class="au-meter" id="pm" data-l="0" aria-hidden="true"><i></i><i></i><i></i></div><p class="au-pl" id="pl" aria-live="polite"></p>' +
      '<p class="au-err" role="alert" aria-live="polite"></p>' + U.button('Create account') + '</form>' +
      '<p class="au-alt">Already have an account? <a href="#/login">Log in</a></p>' + U.footer() + '</main>');

    const form = root.querySelector('#rf'), uEl = root.querySelector('#ru'), pEl = root.querySelector('#rp'), cEl = root.querySelector('#rc'),
      uh = root.querySelector('#uh'), pm = root.querySelector('#pm'), pl = root.querySelector('#pl'), btn = root.querySelector('.au-btn');
    if (matchMedia('(hover:hover)').matches) uEl.focus();

    /* username hint + live availability check */
    let timer = 0, seq = 0, free = null;
    const hint = (text, cls, icon) => { uh.className = 'au-hint' + (cls ? ' ' + cls : ''); uh.innerHTML = (icon ? IC[icon] : '') + '<span></span>'; uh.lastChild.textContent = text; };
    const base = () => hint('3 to 30 letters or numbers. No spaces.');
    uEl.oninput = () => {
      clearTimeout(timer); free = null; const v = uEl.value.trim(), mine = ++seq;
      if (!v) return base();
      if (!U.USER_RE.test(v)) return hint('Use 3 to 30 letters or numbers only.', 'bad', 'x');
      hint('Checking…', 'wait');
      timer = setTimeout(async () => {
        try {
          const { data } = await sb.rpc('username_available', { uname: v });
          if (mine !== seq) return;
          free = !!data;
          data ? hint('Username is available', 'ok', 'check') : hint('This username is already taken', 'bad', 'x');
        } catch (_) { if (mine === seq) { free = null; base(); } }
      }, 400);
    };

    /* password strength: length + variety */
    pEl.oninput = () => {
      const v = pEl.value; let s = 0;
      if (v.length >= 8) s++;
      if (v.length >= 12 || (/[a-z]/.test(v) && /[A-Z]/.test(v))) s++;
      if (/\d/.test(v) && /[^A-Za-z0-9]/.test(v) || v.length >= 16) s++;
      if (!v) s = 0; else if (s < 1) s = 1;
      pm.dataset.l = s; pl.textContent = v ? ['', 'Weak', 'Good', 'Strong'][s] : '';
    };

    form.onsubmit = async e => {
      e.preventDefault();
      if (btn.disabled) return;
      const u = uEl.value.trim(), p = pEl.value, c = cEl.value;
      if (!U.USER_RE.test(u)) return U.fail(root, 'Username: use 3 to 30 letters or numbers. No spaces.');
      if (p.length < 8) return U.fail(root, 'Password: use at least 8 characters.');
      if (p !== c) return U.fail(root, 'The two passwords do not match.');
      root.querySelector('.au-err').textContent = '';
      U.busy(btn, true);
      try {
        const { data: ok } = await sb.rpc('username_available', { uname: u });
        if (!ok) { U.busy(btn, false); hint('This username is already taken', 'bad', 'x'); return U.fail(root, 'This username is not available. Try another one.'); }
        const { data, error } = await sb.auth.signUp({ email: em(u), password: p, options: { data: { username: u } } });
        if (error) {
          U.busy(btn, false);
          return U.fail(root, /already|database error|duplicate/i.test(error.message) ? 'This username is not available. Try another one.' : 'Could not create the account. ' + error.message);
        }
        if (!data.session) { U.busy(btn, false); return U.fail(root, 'Sign up is not ready yet. Turn off "Confirm email" in Supabase Auth settings, then try again.'); }
        U.done();
      } catch (_) {
        U.busy(btn, false); U.fail(root, 'No connection. Please try again.');
      }
    };
  };
})();
