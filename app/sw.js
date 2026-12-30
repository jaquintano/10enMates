// Al publicar cambios, sube VERSION: los móviles se actualizan solos la próxima vez que abran con internet.
const VERSION = 2;
// GitHub Pages comparte el almacenamiento entre todas las webs del mismo usuario.
// Por eso la caché lleva prefijo propio y solo se borran versiones antiguas de ESTA app.
const PREFIX = 'mates10-', CACHE = PREFIX + 'v' + VERSION;
const FILES = ['./', 'css/style.css', 'icons/192.png', 'icons/512.png', 'icons/maskable.png', 'index.html', 'js/app.js', 'js/c1.js', 'js/c2.js', 'js/c3.js', 'js/lib.js', 'js/state.js', 'js/visuals.js', 'manifest.webmanifest', 'vendor/fonts/KaTeX_AMS-Regular.woff2', 'vendor/fonts/KaTeX_Caligraphic-Bold.woff2', 'vendor/fonts/KaTeX_Caligraphic-Regular.woff2', 'vendor/fonts/KaTeX_Fraktur-Bold.woff2', 'vendor/fonts/KaTeX_Fraktur-Regular.woff2', 'vendor/fonts/KaTeX_Main-Bold.woff2', 'vendor/fonts/KaTeX_Main-BoldItalic.woff2', 'vendor/fonts/KaTeX_Main-Italic.woff2', 'vendor/fonts/KaTeX_Main-Regular.woff2', 'vendor/fonts/KaTeX_Math-BoldItalic.woff2', 'vendor/fonts/KaTeX_Math-Italic.woff2', 'vendor/fonts/KaTeX_SansSerif-Bold.woff2', 'vendor/fonts/KaTeX_SansSerif-Italic.woff2', 'vendor/fonts/KaTeX_SansSerif-Regular.woff2', 'vendor/fonts/KaTeX_Script-Regular.woff2', 'vendor/fonts/KaTeX_Size1-Regular.woff2', 'vendor/fonts/KaTeX_Size2-Regular.woff2', 'vendor/fonts/KaTeX_Size3-Regular.woff2', 'vendor/fonts/KaTeX_Size4-Regular.woff2', 'vendor/fonts/KaTeX_Typewriter-Regular.woff2', 'vendor/fonts/outfit-latin-wght-normal.woff2', 'vendor/katex.min.css', 'vendor/katex.min.js'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
