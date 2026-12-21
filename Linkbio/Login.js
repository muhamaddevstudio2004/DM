/* Linkbio — Login page + small shared helpers (AuthUI) used by Register.js too.
   Loaded on demand by index.html (see `need()`), so public pages never download it.
   Uses globals from index.html: sb, app, em, route */
(function () {
  'use strict';

  const svg = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const IC = {
    user: svg('<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
    lock: svg('<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
    eye: svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
    eyeOff: svg('<path d="M10.7 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.9 3.9M6.6 6.7A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 4.4-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="m2 2 20 20"/>'),
    check: svg('<path d="M20 6 9 17l-5-5"/>'),
    x: svg('<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>'),
    link: svg('<path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><path d="M8 12h8"/>')
  };

  /* ---- helpers shared with Register.js ---- */
  const AuthUI = {
    IC,
    /* put the page inside #app; returns the .au root */
    mount(html) {
      app.className = ''; app.removeAttribute('style');
      document.documentElement.style.background = '';
      app.innerHTML = '<div class="au"><div class="au-bg" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div>' + html + '</div>';
      app.scrollTop = 0;
      const root = app.firstElementChild;
      root.querySelectorAll('.au-eye').forEach(b => {
        b.onclick = () => {
          const inp = b.parentNode.querySelector('input'), show = inp.type === 'password';
          inp.type = show ? 'text' : 'password';
          b.innerHTML = show ? IC.eyeOff : IC.eye;
          b.setAttribute('aria-pressed', show ? 'true' : 'false');
          b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
          inp.focus();
        };
      });
      return root;
    },
    head(title, sub) {
      return '<div class="au-logo">' + IC.link + '</div><h1 class="au-h">' + title + '</h1><p class="au-s">' + sub + '</p>';
    },
    /* o: {id, icon, ph, ac, type, max, go} — static strings only, never user data */
    field(o) {
      const pw = o.type === 'password';
      return '<div class="au-f"><span class="au-i">' + IC[o.icon] + '</span>' +
        '<input id="' + o.id + '" type="' + (o.type || 'text') + '" placeholder="' + o.ph + '" aria-label="' + o.ph + '" autocomplete="' + o.ac + '"' +
        (o.max ? ' maxlength="' + o.max + '"' : '') +
        (pw ? '' : ' autocapitalize="none" autocorrect="off" spellcheck="false"') +
        ' enterkeyhint="' + (o.go ? 'go' : 'next') + '" required>' +
        (pw ? '<button type="button" class="au-eye" aria-label="Show password" aria-pressed="false">' + IC.eye + '</button>' : '') + '</div>';
    },
    button(label) {
      return '<button class="au-btn" type="submit"><span class="au-bt">' + label + '</span><i class="au-sp" aria-hidden="true"></i></button>';
    },
    footer() {
      return '<p class="au-ft">Made by <a href="https://devmuhamad.com">DevMuhamad.com</a></p>';
    },
    busy(btn, on) { btn.disabled = on; btn.classList.toggle('ld', on); },
    /* show an error under the form and shake the card */
    fail(root, msg) {
      const e = root.querySelector('.au-err'), c = root.querySelector('.au-card');
      e.textContent = msg;
      c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake');
      return false;
    },
    /* after login or sign up: leave the auth route and open the dashboard */
    done() { history.replaceState(null, '', location.pathname); route(); },
    USER_RE: /^[A-Za-z0-9]{3,30}$/
  };
  window.AuthUI = AuthUI;

  /* ---- Login page ---- */
  window.showLogin = function showLogin() {
    const U = AuthUI;
    const root = U.mount(
      '<main class="au-wrap">' + U.head('Welcome back', 'Log in to edit your link page.') +
      '<form class="au-card" id="lf" novalidate><div class="au-grp">' +
      U.field({ id: 'lu', icon: 'user', ph: 'Username', ac: 'username', max: 30 }) +
      U.field({ id: 'lp', icon: 'lock', ph: 'Password', ac: 'current-password', type: 'password', go: true }) +
      '</div><p class="au-err" role="alert" aria-live="polite"></p>' + U.button('Log in') + '</form>' +
      '<p class="au-alt">New here? <a href="#/register">Create an account</a></p>' + U.footer() + '</main>');

    const form = root.querySelector('#lf'), uEl = root.querySelector('#lu'), pEl = root.querySelector('#lp'), btn = root.querySelector('.au-btn');
    if (matchMedia('(hover:hover)').matches) uEl.focus();

    form.onsubmit = async e => {
      e.preventDefault();
      if (btn.disabled) return;
      const u = uEl.value.trim(), p = pEl.value;
      if (!U.USER_RE.test(u)) return U.fail(root, 'Username: use 3 to 30 letters or numbers. No spaces.');
      if (p.length < 8) return U.fail(root, 'Password: use at least 8 characters.');
      root.querySelector('.au-err').textContent = '';
      U.busy(btn, true);
      try {
        const { error } = await sb.auth.signInWithPassword({ email: em(u), password: p });
        if (error) { U.busy(btn, false); return U.fail(root, 'Username or password is wrong.'); }
        U.done();
      } catch (_) {
        U.busy(btn, false); U.fail(root, 'No connection. Please try again.');
      }
    };
  };
})();
