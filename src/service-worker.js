const CACHE_NAME = 'easytimer-shell-v112';
const APP_SHELL = [
    './',
    './index.html',
    './about.html',
    './faq.html',
    './imprint.html',
    './privacy.html',
    './audience.html',
    './js/audience.js?v=112',
    './js/info.js?v=112',
    './js/header.mjs?v=112',
    './css/styles.css?v=112',
    './js/app.js?v=112',
    './js/editor-active-lock.mjs',
    './js/editor-domain.mjs',
    './js/editor-draft-recovery.mjs',
    './js/editor-launch-service.mjs',
    './js/editor-native-import.mjs',
    './js/editor-execution-import.mjs',
    './js/editor-phase-fields.mjs',
    './js/editor-phase-drag.mjs',
    './js/editor-phase-dndkit-vendor.mjs',
    './js/editor-planner-service.mjs',
    './js/editor-portability.mjs',
    './js/editor-runtime-bridge.mjs',
    './js/editor-storage-lock.mjs',
    './js/editor-storage.mjs',
    './js/editor-template-draft.mjs',
    './js/editor-template-draft-recovery-service.mjs',
    './js/editor-template-import.mjs',
    './js/editor-template-integration.mjs',
    './js/editor-workspace.mjs',
    './js/execution-runtime.mjs',
    './js/facilitator-panel-model.mjs',
    './js/facilitator-panel.mjs',
    './js/nano-view.mjs',
    './js/disc-view.mjs',
    './js/audience-view.mjs',
    './js/signals.mjs',
    './js/stopwatch.mjs',
    './js/stopwatch-view.mjs',
    './js/recovery.mjs',
    './js/recovery.mjs?v=56',
    './js/saved-timers.mjs',
    './js/templates.mjs?v=37',
    './js/timer.mjs?v=54',
    './js/session.mjs?v=54',
    './js/session.mjs',
    './js/time-visuals.mjs?v=54',
    './manifest.webmanifest',
    './THIRD_PARTY_NOTICES.txt',
    './assets/branding/favicon.ico',
    './assets/branding/apple-touch-icon.png',
    './assets/branding/android-chrome-192x192.png',
    './assets/branding/android-chrome-512x512.png',
    './assets/branding/stopwatch-header-standard-96.png',
    './assets/branding/stopwatch-header-dark-96.png',
    './assets/toolbox/noxpoll.svg',
    './assets/toolbox/planning-poker.png'
];

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL.map(url => new Request(url, { cache: 'reload' })))));
    self.skipWaiting();
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys
                .filter(key => key.startsWith('easytimer-') && key !== CACHE_NAME)
                .map(key => caches.delete(key))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;

    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;

    if (event.request.mode === 'navigate') {
        event.respondWith(
            fetch(event.request).catch(async () => {
                const pages = ['about.html', 'faq.html', 'imprint.html', 'privacy.html', 'audience.html'];
                const page = pages.find(name => url.pathname === new URL(name, self.registration.scope).pathname);
                if (page) return (await caches.match(new URL(page, self.registration.scope).href)) || Response.error();
                return caches.match('./index.html');
            })
        );
        return;
    }

    event.respondWith(
        caches.match(event.request).then(cached => cached || fetch(event.request))
    );
});
