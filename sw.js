/* Catalyst — service worker: precache the app shell for offline use; cache Google Fonts at runtime. */
const VERSION = 'catalyst-v3';
const AUDIO = ['click', 'correct', 'wrong', 'step', 'solved', 'error', 'quiz-done', 'complete', 'bgm-study', 'bgm-quiz'].map((n) => 'assets/music/' + n + '.mp3');
const CORE = [
  './', 'index.html', 'manifest.webmanifest', 'css/styles.css',
  'js/core/util.js', 'js/core/icons.js', 'js/core/store.js', 'js/core/audio.js', 'js/data/elements.js', 'js/chem/sigfigs.js', 'js/chem/formula.js',
  'js/chem/units.js', 'js/chem/electrons.js', 'js/data/molecules.js', 'js/chem/naming.js', 'js/chem/calc.js', 'js/data/topics.js',
  'js/data/questions.js', 'js/data/library.js', 'js/data/connections.js', 'js/ui/components.js', 'js/ui/solvers.js', 'js/ui/views.js',
  'js/ui/practice.js', 'js/app.js',
  'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/maskable-512.png', 'assets/icons/apple-touch-icon.png', 'assets/icons/logo-mark.png',
  'assets/logo/catalyst-logo.jpg', 'assets/background/dashboard-bg.jpg',
  'assets/chemistry/9ad455cdb276cf6c379b5114251c8dac-removebg-preview.png', 'assets/chemistry/avogadros-number.png', 'assets/chemistry/dimensional-analysis.png',
  'assets/chemistry/intermolecular-forces.png', 'assets/chemistry/ionic-covalent-bonding.png', 'assets/chemistry/quantum-numbers-electron-configuration.png',
  'assets/chemistry/significant-figures.png', 'assets/chemistry/stoichiometry.png',
  'assets/illustrations/laboratory.png', 'assets/illustrations/molecule-illustration.png', 'assets/illustrations/student-learning.png'
].concat(AUDIO);

/** Serve a byte range from a cached full file (audio elements request ranges, especially on iOS). */
async function rangeResponse(req) {
  const c = await caches.open(VERSION);
  const plain = new Request(new URL(req.url).pathname);
  let res = await c.match(plain, { ignoreSearch: true });
  if (!res) {
    try { res = await fetch(plain); if (res.ok) await c.put(plain, res.clone()); else return fetch(req); }
    catch (e) { return Response.error(); }
  }
  const buf = await res.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  const size = buf.byteLength;
  let start = m && m[1] ? parseInt(m[1], 10) : 0;
  let end = m && m[2] ? parseInt(m[2], 10) : size - 1;
  if (m && !m[1] && m[2]) { start = Math.max(0, size - parseInt(m[2], 10)); end = size - 1; }
  end = Math.min(end, size - 1);
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': 'bytes ' + start + '-' + end + '/' + size, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' }
  });
}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Google Fonts: stale-while-revalidate
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(VERSION + '-fonts').then(async (c) => {
      const hit = await c.match(req);
      const net = fetch(req).then((res) => { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  if (req.headers.has('range')) { e.respondWith(rangeResponse(req)); return; }
  // Same-origin: stale-while-revalidate (instant from cache, refreshed in the background)
  e.respondWith(caches.open(VERSION).then(async (c) => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then((res) => { if (res && res.ok) c.put(req, res.clone()); return res; })
      .catch(() => hit || (req.mode === 'navigate' ? c.match('index.html') : Response.error()));
    return hit || net;
  }));
});
