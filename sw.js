// Service Worker for Dermatest
const CACHE_NAME = 'dermatest-v6';
const urlsToCache = [
  './',
  './index.html',
  './shop.html',
  './cart.html',
  './checkout.html',
  './blog.html',
  './about.html',
  './privacy.html',
  './contact.html',
  './terms.html',
  './404.html',
  './500.html',
  './styles.css',
  './fonts.css',
  './font-loader.js',
  './script.js',
  './utils.js',
  './media-widget.js',
  './error-handler.js',
  './performance-monitor.js',
  './manifest.json',
  './robots.txt',
  './images/placeholder.jpg',
  './images/icon-192.svg',
  './images/icon-512.svg'
];

// Install event - cache resources
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return Promise.allSettled(urlsToCache.map(u => cache.add(new URL(u, self.registration.scope).toString())))
      })
  );
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached version or fetch from network
        return response || fetch(event.request);
      })
      .catch(() => {
        // If both cache and network fail, return placeholder for images
        if (event.request.destination === 'image') {
          return caches.match(new URL('./images/placeholder.jpg', self.registration.scope).toString());
        }
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});