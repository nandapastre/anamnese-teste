/* Service worker: guarda o app no tablet para ele abrir e funcionar sem internet.
   Ao mudar qualquer arquivo do app, aumente a VERSAO para o tablet baixar a atualização. */
const VERSAO = 'anamnese-v17';
const ARQUIVOS = [
  './',
  'index.html',
  'ficha.html',
  'area.html',
  'estilo.css',
  'fonts.css',
  'config.js',
  'ficha.js',
  'ui.js',
  'cenas.js',
  'dados.js',
  'pin.js',
  'cripto.js',
  'vendor/jspdf.umd.min.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'fonts/allura-latin-400-normal.woff2',
  'fonts/cormorant-garamond-latin-400-italic.woff2',
  'fonts/cormorant-garamond-latin-400-normal.woff2',
  'fonts/cormorant-garamond-latin-500-italic.woff2',
  'fonts/cormorant-garamond-latin-500-normal.woff2',
  'fonts/cormorant-garamond-latin-600-normal.woff2',
  'fonts/manrope-latin-400-normal.woff2',
  'fonts/manrope-latin-500-normal.woff2',
  'fonts/manrope-latin-600-normal.woff2',
  'fonts/manrope-latin-700-normal.woff2'
];

const RECEBIDAS = 'anamnese-recebidas';
/* Alguns servidores (como o Cloudflare Pages) redirecionam "area.html" para "/area".
   O navegador não aceita uma resposta redirecionada vinda do cache numa navegação,
   então guardamos sempre uma cópia "limpa" da página final. */
const limpa = async r => (r && r.redirected)
  ? new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers })
  : r;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => Promise.all(ARQUIVOS.map(async u => {
    const r = await fetch(new Request(u, { cache: 'reload' }));
    if (!r.ok) throw new Error(u);
    await c.put(u, await limpa(r));
  }))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO && k !== RECEBIDAS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Primeiro responde com o que está guardado (rápido e funciona offline);
   se houver internet, atualiza a cópia guardada em segundo plano. */
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  /* Ficha compartilhada pelo WhatsApp (Compartilhar › Anamnese): guarda o arquivo
     trancado e abre a área. Ele só é importado depois que a esteticista digita o PIN. */
  if (req.method === 'POST' && url.origin === location.origin && url.pathname.endsWith('/receber-ficha')) {
    e.respondWith((async () => {
      try {
        const fd = await req.formData(), cache = await caches.open(RECEBIDAS);
        for (const f of fd.getAll('ficha')) if (f && f.size) await cache.put(new Request(`recebida/${Date.now()}-${Math.random().toString(36).slice(2)}`), new Response(await f.text()));
      } catch (err) {}
      return Response.redirect(new URL('area.html#receber', location.href).href, 303);
    })());
    return;
  }
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  e.respondWith(caches.open(VERSAO).then(async cache => {
    const guardado = await cache.match(req, { ignoreSearch: true });
    const rede = fetch(req, { cache: 'no-cache' }).then(async r => { if (r.ok) { const c = await limpa(r); cache.put(req, c.clone()); return c; } return r; }).catch(() => null);
    return (await limpa(guardado)) || (await rede) || (req.mode === 'navigate' ? limpa(await cache.match('index.html')) : Response.error());
  }));
});
