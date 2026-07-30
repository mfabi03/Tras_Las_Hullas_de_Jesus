// sw.js - Service Worker para offline
const CACHE_NAME = 'huellas-v1';
const urlsToCache = [
    '/',
    '/index.html',
    // Si tienes otros archivos, agrégalos aquí
];

// Instalación: guarda los archivos en caché
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Cache abierto');
                return cache.addAll(urlsToCache);
            })
    );
});

// Activación: limpia cachés viejos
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

// Intercepta peticiones: sirve desde caché si está offline
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Si encuentra en caché, lo devuelve
                if (response) {
                    return response;
                }
                // Si no, intenta ir a la red
                return fetch(event.request)
                    .then(response => {
                        // Guarda en caché para la próxima
                        if (!response || response.status !== 200) {
                            return response;
                        }
                        const responseToCache = response.clone();
                        caches.open(CACHE_NAME)
                            .then(cache => {
                                cache.put(event.request, responseToCache);
                            });
                        return response;
                    })
                    .catch(() => {
                        // Si falla todo, muestra página offline
                        return caches.match('/offline.html');
                    });
            })
    );
});