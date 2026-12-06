const CACHE_NAME = 'sadiq-almuzarea-v23-shell';
const FONT_CACHE_NAME = 'sadiq-almuzarea-v23-fonts';

const CORE_SHELL = [
  '/',
  '/index.html',
  '/css/base.css',
  '/css/components.css',
  '/css/screens-live.css',
  '/js/config.js',
  '/js/ui-core.js',
  '/js/audio-tts.js',
  '/js/farm-weather.js',
  '/js/chat-voice-log.js',
  '/js/live-studio.js',
  '/js/main.js',
  '/manifest.json'
];

const ICON_ASSETS = [
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/icon.svg',
  '/apple-touch-icon.png',
  '/favicon.ico'
];

async function purgeLegacyCaches() {
  try {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((k) => k !== CACHE_NAME && k !== FONT_CACHE_NAME)
        .map((k) => caches.delete(k).catch(() => false))
    );
  } catch (_) {}
}

async function safeCachePut(cacheName, request, response) {
  if (!response || !response.ok) return;
  try {
    const cache = await caches.open(cacheName);
    await cache.put(request, response.clone());
  } catch (err) {
    // Handle QuotaExceededError gracefully: clear font cache & retry once
    try {
      await caches.delete(FONT_CACHE_NAME);
      const cache = await caches.open(cacheName);
      await cache.put(request, response.clone());
    } catch (_) {
      // Never crash SW on low-storage phones
    }
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      await purgeLegacyCaches();
      try {
        const cache = await caches.open(CACHE_NAME);
        // Cache core files individually so a single failure or tight quota never aborts SW install
        for (const asset of [...CORE_SHELL, ...ICON_ASSETS]) {
          try {
            const resp = await fetch(asset, { cache: 'reload' });
            if (resp && resp.ok) {
              await cache.put(asset, resp);
            }
          } catch (_) {}
        }
      } catch (_) {}
    })()
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await purgeLegacyCaches();
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CLEAR_ALL_CACHES') {
    event.waitUntil(
      (async () => {
        try {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
          const cache = await caches.open(CACHE_NAME);
          for (const asset of [...CORE_SHELL, ...ICON_ASSETS]) {
            try {
              const resp = await fetch(asset, { cache: 'reload' });
              if (resp && resp.ok) await cache.put(asset, resp);
            } catch (_) {}
          }
        } catch (_) {}
      })()
    );
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never cache dynamic API calls or live weather/geocoding requests
  if (
    url.pathname.startsWith('/api/') ||
    url.hostname.includes('open-meteo.com') ||
    url.hostname.includes('bigdatacloud.net') ||
    url.hostname.includes('nominatim.openstreetmap.org') ||
    url.hostname.includes('googleapis.com')
  ) {
    return;
  }

  // Same-origin app shell & icons: Network-first when online, cache fallback when offline
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((networkResp) => {
          if (networkResp && networkResp.ok) {
            safeCachePut(CACHE_NAME, req, networkResp.clone());
          }
          return networkResp;
        })
        .catch(async () => {
          const cached = await caches.match(req);
          if (cached) return cached;
          if (req.mode === 'navigate') {
            return (await caches.match('/index.html')) || (await caches.match('/'));
          }
          return new Response('', { status: 503, statusText: 'Offline' });
        })
    );
    return;
  }

  // Google Fonts: Cache-first with quota protection
  if (url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req)
          .then((resp) => {
            if (resp && resp.ok) {
              safeCachePut(FONT_CACHE_NAME, req, resp.clone());
            }
            return resp;
          })
          .catch(() => new Response('', { status: 200 }));
      })
    );
  }
});
