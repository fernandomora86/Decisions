'use strict';
/* Mude a versão sempre que publicar arquivos novos. */
const VERSAO = 'radar-v6';
const ARQUIVOS = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png', '/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('radar-') && k !== VERSAO).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (e.request.mode === 'navigate') {
    /* Página: tenta a rede (pega atualização); sem internet, usa a cópia salva. */
    e.respondWith(fetch(e.request).then((r) => {
      if (r.ok && url.pathname === '/') { const copia = r.clone(); e.waitUntil(caches.open(VERSAO).then((c) => c.put('/', copia))); }
      return r;
    }).catch(() => caches.match('/')));
    return;
  }
  if (ARQUIVOS.includes(url.pathname)) e.respondWith(caches.match(url.pathname).then((r) => r || fetch(e.request)));
});
