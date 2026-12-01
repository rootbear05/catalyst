/* Catalyst — app shell: router, navigation, theming, PWA. */
(function () {
  'use strict';
  const C = window.Catalyst;
  const U = C.util, V = C.views;
  const main = document.getElementById('main');

  const NAV = [
    { href: '#/', icon: 'home', label: 'Home', match: (r) => r === '' },
    { href: '#/learn', icon: 'book', label: 'Learn', match: (r) => r.startsWith('learn') },
    { href: '#/solve', icon: 'flask', label: 'Solve', match: (r) => r.startsWith('solve') },
    { href: '#/practice', icon: 'quiz', label: 'Practice', match: (r) => r.startsWith('practice') || r.startsWith('quiz') || r.startsWith('daily') },
    { href: '#/tools', icon: 'tools', label: 'Tools', match: (r) => r.startsWith('tools') || r.startsWith('library') || r.startsWith('map') || r.startsWith('progress') || r.startsWith('about'), mobileOnly: true }
  ];
  const SIDE_EXTRA = [
    { href: '#/tools/calculator', icon: 'calc', label: 'Calculator', match: (r) => r === 'tools/calculator' },
    { href: '#/tools/balancer', icon: 'scale', label: 'Balancer', match: (r) => r === 'tools/balancer' },
    { href: '#/tools/converter', icon: 'ruler', label: 'Converter', match: (r) => r === 'tools/converter' },
    { href: '#/library', icon: 'library', label: 'Library', match: (r) => r.startsWith('library') },
    { href: '#/map', icon: 'map', label: 'Concept Map', match: (r) => r.startsWith('map') },
    { href: '#/progress', icon: 'chart', label: 'Progress', match: (r) => r.startsWith('progress') },
    { href: '#/about', icon: 'gear', label: 'About', match: (r) => r.startsWith('about') }
  ];

  function parseHash() {
    const raw = decodeURIComponent((location.hash || '#/').slice(1)).replace(/^\/+/, '');
    const [path, qs] = raw.split('?');
    const query = {};
    if (qs) qs.split('&').forEach((kv) => { const [k, v] = kv.split('='); if (k) query[k] = v == null ? '' : v; });
    return { path: path.replace(/\/+$/, ''), parts: path.split('/').filter(Boolean), query };
  }

  function resolve(h) {
    const p = h.parts, q = h.query;
    if (!p.length) return V.dashboard();
    switch (p[0]) {
      case 'learn': return p[1] ? V.topic({ id: p[1], section: p[2], query: q }) : V.learn();
      case 'solve': return p[1] ? V.solver({ id: p[1], query: q }) : V.solveHub();
      case 'tools':
        if (p[1] === 'calculator') return V.calculator();
        if (p[1] === 'balancer') return V.balancer({ query: q });
        if (p[1] === 'converter') return V.converter();
        return V.tools();
      case 'library': return V.library({ tab: p[1], query: q });
      case 'practice': return p[1] ? V.practiceTopic({ id: p[1] }) : V.practiceHub();
      case 'quiz': return V.quiz({ query: q });
      case 'daily': return V.daily();
      case 'map': return V.map({ query: q });
      case 'progress': return V.progress();
      case 'about': return V.about();
    }
    return V.notFound();
  }

  function renderNav(path) {
    const item = (n, cls) => '<a href="' + n.href + '" class="' + cls + (n.match(path) ? ' on' : '') + '"' + (n.match(path) ? ' aria-current="page"' : '') + '>' + C.icon(n.icon) + '<span>' + n.label + '</span></a>';
    document.getElementById('bottom-nav').innerHTML = NAV.map((n) => item(n, 'bn-item')).join('');
    document.getElementById('side-nav').innerHTML = NAV.filter((n) => !n.mobileOnly).map((n) => item(n, 'sn-item')).join('') + '<div class="sn-sep" role="separator"></div>' + SIDE_EXTRA.map((n) => item(n, 'sn-item')).join('');
  }

  /** Every place where the user answers questions gets the quiz music. */
  function isQuizScene(p) {
    return p[0] === 'quiz' || p[0] === 'daily' || p[0] === 'practice' || (p[0] === 'learn' && p[2] === 'practice');
  }

  let lastPath = null;
  function route() {
    const h = parseHash();
    let view;
    try { view = resolve(h); } catch (e) { console.error(e); view = { title: 'Error', html: '<div class="alert alert-error">Something went wrong loading this page: ' + U.esc(e.message) + '</div>' }; }
    main.innerHTML = '<div class="page">' + view.html + '</div>';
    document.title = view.title === 'Catalyst' ? 'Catalyst — Chemistry Learning & Solver' : view.title + ' · Catalyst';
    renderNav(h.path);
    if (C.audio) { C.audio.setScene(isQuizScene(h.parts) ? 'quiz' : 'study'); C.audio.sync(); }
    if (view.mount) { try { view.mount(main); } catch (e) { console.error(e); } }
    // icons placeholders declared in static HTML
    U.$$('[data-icon]').forEach((el) => { if (!el.firstChild) el.innerHTML = C.icon(el.dataset.icon); });
    const samePage = lastPath && lastPath.split('/').slice(0, 2).join('/') === h.path.split('/').slice(0, 2).join('/') && h.parts[0] === 'learn';
    if (!samePage) window.scrollTo(0, 0);
    else { const tb = U.$('.tabs', main); if (tb && tb.getBoundingClientRect().top < 0) tb.scrollIntoView({ block: 'start' }); }
    if (!samePage) main.focus({ preventScroll: true });
    lastPath = h.path;
  }

  // ---------- theme ----------
  function applyTheme() {
    const t = C.store.get().theme || 'system';
    const root = document.documentElement;
    if (t === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', t);
    const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    // Android app: status-bar icons dark on the light theme, light on the dark theme
    const bars = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SystemBars;
    if (bars && bars.setStyle) { try { const p = bars.setStyle({ style: dark ? 'DARK' : 'LIGHT' }); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
    U.$$('.theme-toggle').forEach((b) => { b.innerHTML = C.icon(dark ? 'sun' : 'moon') + '<span class="tt-label">' + (dark ? 'Light mode' : 'Dark mode') + '</span>'; b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode'); });
  }
  function toggleTheme() {
    const t = C.store.get().theme;
    const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    C.store.setTheme(dark ? 'light' : 'dark'); applyTheme();
  }

  // ---------- global delegated events ----------
  document.addEventListener('click', (e) => {
    const t = e.target;
    const mb = t.closest('[data-mode]');
    if (mb) {
      const m = mb.dataset.mode; C.ui.setMode(m);
      U.$$('[data-mode]').forEach((b) => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-checked', b.dataset.mode === m); });
      U.$$('.solver').forEach((s) => { if (s._res) U.$('.result', s).innerHTML = C.ui.solution(s._res, m); });
      return;
    }
    const sb = t.closest('[data-act="next-step"], [data-act="all-steps"]');
    if (sb) { C.ui.handleStepClick(sb); return; }
    if (t.closest('[data-action="toggle-theme"]')) toggleTheme();
  });

  matchMedia('(prefers-color-scheme: dark)').addEventListener && matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  window.addEventListener('hashchange', route);

  // ---------- PWA ----------
  C.app = { route, applyTheme, installPrompt: null };
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); C.app.installPrompt = e; });
  // Not needed inside the Android app (files are bundled), and it would keep stale copies after updates.
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !window.Capacitor) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch((err) => console.warn('Service worker registration failed', err)));
  }

  // ---------- boot ----------
  applyTheme();
  route();
  const splash = document.getElementById('splash');
  setTimeout(() => { splash.classList.add('hide'); setTimeout(() => splash.remove(), 500); }, 450);
})();
