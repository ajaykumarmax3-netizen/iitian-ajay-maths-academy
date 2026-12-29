/* Only public static files. Never cache authentication, API requests or student data. */
const PREFIX = 'iitian-ajay-maths-public-';
const CACHE = PREFIX + 'v19';
const BASE = new URL(self.registration.scope);
const FILES = [
  'index.html','install-app.html','offline-formulas.html','math-assistant.html','math-lab.html',
  'maths-games.html','games-engine.js?v=2','games.js?v=3','games.css?v=3','sudoku-engine.js?v=1','sudoku.js?v=1',
  'geometry-visualizer.html','geometry-visualizer.js?v=1','geometry-visualizer.css?v=1',
  'math-lab-engine.js?v=1','math-lab.js?v=1','math-lab.css?v=1',
  'calculator.html','calculator-engine.js?v=1','calculator.js?v=1','calculator.css?v=1',
  'flashcards.html','flashcard-engine.js?v=1','flashcard-data.js?v=1','flashcards.js?v=1','flashcards.css?v=1',
  'search.html','search-engine.js?v=iaa1','search-public.js?v=1','search.js?v=1','search.css?v=1','chapters.js',
  'iaa-notes.html','concept-notes.html','concept-notes-data.js?v=1','concept-notes.js?v=1','concept-notes.css?v=1',
  'start-here.html','start-here.js?v=concept1','start-here.css?v=1',
  'academy-v2.css?v=a11y1','academy-tools.css?v=1','app.js?v=a11y1',
  'pwa.css?v=1','pwa.js?v=1','offline-formulas.js?v=search1','academy-library-data.js?v=latex1','academy-math.js?v=1','academy-math.css?v=1',
  'math-engine.js?v=1','math-assistant.js?v=1','academy-logo-128.webp','academy-logo.webp',
  'ajay-kumar-founder-480.webp','ajay-kumar-founder-720.webp','ajay-kumar-founder.webp',
  'favicon.png','manifest.webmanifest','app-icon-192.png','app-icon-512.png','app-icon-maskable.png'
];
const url = path => new URL(path, BASE).href;
const saved = new Set(FILES.map(url));
const publicOnline = new Set(['class11.html','class12.html','jee.html','resources.html','about.html','teacher-portfolio.html','learning-hub.html','privacy.html'].map(url));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Cache only explicitly listed immutable-in-this-release public resources.
    const responses = await Promise.all(FILES.map(async file => {
      const request = new Request(url(file), {cache:'reload',credentials:'omit',redirect:'error'});
      const response = await fetch(request);
      const type = response.headers.get('content-type') || '';
      const path = new URL(request.url).pathname;
      const expected = path.endsWith('.html') ? /text\/html/i :
        path.endsWith('.js') ? /javascript|ecmascript/i :
        path.endsWith('.css') ? /text\/css/i :
        path.endsWith('.webmanifest') ? /json|manifest/i :
        /image\//i;
      if (!response.ok || response.redirected || response.url !== request.url || !expected.test(type)) {
        throw new Error('Public resource is unavailable: ' + file);
      }
      return [request,response];
    }));
    await Promise.all(responses.map(([request,response]) => cache.put(request,response)));
  })());
});
self.addEventListener('activate',event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
// Do not force-reload students taking a test. New versions activate normally.
self.addEventListener('fetch',event => {
  const request = event.request;
  const target = new URL(request.url);
  if (request.method !== 'GET' || target.origin !== BASE.origin ||
      !target.pathname.startsWith(BASE.pathname) ||
      request.headers.has('authorization') || request.headers.has('range')) return;
  const navigation = request.mode === 'navigate';
  const root = target.href === BASE.href;
  const known = saved.has(target.href);
  const fallbackPage = navigation && publicOnline.has(target.href);
  if (!(known || (navigation && root) || fallbackPage)) return;
  // Never handle navigation to a script, nor a subresource request for HTML.
  if (navigation && !root && !fallbackPage && !target.pathname.endsWith('.html')) return;
  if (!navigation && target.pathname.endsWith('.html')) return;
  const fallback = fallbackPage ? url('install-app.html') : root ? url('index.html') : target.href;
  // Network first prevents stale content when online. No runtime cache writes.
  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(CACHE);
    const response = await cache.match(fallback);
    return response || Response.error();
  }));
});



