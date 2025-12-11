// Service Worker for Progressive Web App
const CACHE_NAME = 'vibestream-v4';
const STATIC_CACHE = 'vibestream-static-v4';
const DYNAMIC_CACHE = 'vibestream-dynamic-v4';

// ... (static assets list remains same) ...

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }

    // Skip chrome-extension and other non-http(s) requests
    if (!url.protocol.startsWith('http')) {
        return;
    }

    // Handle API requests - NETWORK ONLY (bypass cache)
    if (url.hostname === 'api.jamendo.com' || url.pathname.includes('/api/')) {
        console.log('[Service Worker] API request (bypassing cache):', url.href);
        event.respondWith(fetch(request).catch(err => {
            console.error('[Service Worker] API Fetch failed:', err);
            throw err;
        }));
        return;
    }

    // Handle Mock Data - NETWORK FIRST 
    if (url.pathname.includes('mock-data.js')) {
        event.respondWith(networkFirstStrategy(request));
        return;
    }

    // Handle audio streaming
    if (request.destination === 'audio' || url.pathname.includes('.mp3') || url.pathname.includes('.ogg')) {
        event.respondWith(fetch(request));
        return;
    }

    // ... rest of handlers ...


    // Handle images with cache first strategy
    if (request.destination === 'image') {
        event.respondWith(cacheFirstStrategy(request));
        return;
    }

    // Default: Cache first for static assets, network first for others
    if (STATIC_ASSETS.includes(url.pathname)) {
        event.respondWith(cacheFirstStrategy(request));
    } else {
        event.respondWith(networkFirstStrategy(request));
    }
});

/**
 * Cache First Strategy
 * Try cache first, fallback to network
 */
async function cacheFirstStrategy(request) {
    try {
        const cache = await caches.open(DYNAMIC_CACHE);
        const cachedResponse = await cache.match(request);

        if (cachedResponse) {
            return cachedResponse;
        }

        const networkResponse = await fetch(request);

        // Cache successful responses
        if (networkResponse.ok) {
            cache.put(request, networkResponse.clone());
        }

        return networkResponse;
    } catch (error) {
        console.error('[Service Worker] Fetch failed:', error);

        // Return offline page for navigation requests
        if (request.mode === 'navigate') {
            return caches.match('/index.html');
        }

        throw error;
    }
}

/**
 * Network First Strategy
 * Try network first, fallback to cache
 */
async function networkFirstStrategy(request) {
    try {
        const networkResponse = await fetch(request);

        // Cache successful responses
        if (networkResponse.ok) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse.clone());
        }

        return networkResponse;
    } catch (error) {
        console.log('[Service Worker] Network failed, trying cache:', request.url);

        const cachedResponse = await caches.match(request);

        if (cachedResponse) {
            return cachedResponse;
        }

        // Return offline page for navigation requests
        if (request.mode === 'navigate') {
            return caches.match('/index.html');
        }

        throw error;
    }
}

/**
 * Background Sync for failed requests
 */
self.addEventListener('sync', (event) => {
    console.log('[Service Worker] Background sync:', event.tag);

    if (event.tag === 'sync-downloads') {
        event.waitUntil(syncDownloads());
    }
});

async function syncDownloads() {
    console.log('[Service Worker] Syncing downloads...');
    // Implementation for syncing failed downloads
}

/**
 * Push Notifications (for future use)
 */
self.addEventListener('push', (event) => {
    console.log('[Service Worker] Push received');

    const options = {
        body: event.data ? event.data.text() : 'New content available',
        icon: '/icons/icon-192.png',
        badge: '/icons/badge-72.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now()
        }
    };

    event.waitUntil(
        self.registration.showNotification('VibeStream', options)
    );
});

/**
 * Notification click handler
 */
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    event.waitUntil(
        clients.openWindow('/')
    );
});

// Log service worker messages
self.addEventListener('message', (event) => {
    console.log('[Service Worker] Message received:', event.data);

    if (event.data.action === 'skipWaiting') {
        self.skipWaiting();
    }
});

console.log('[Service Worker] Loaded');
