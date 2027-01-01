// Written into the app by tools/build_phone.py, which fills in FILES: [path, SHA-256 of the file].
const FILES = [["app.js", "8b1cf45c67c4bd9e9c0c84bcd0ee49626ab668d38afd1dcd01bbbcb47afd0762"], ["costing.js", "0df00866f8bb4e7e951d0ce637b03cb75a47cee90aa7ed7e0d4e414d23398688"], ["drawings.js", "62b46b5259b10038c1e9a2a0e401de8fd61cb94b817ee471fdbe85c794824788"], ["hometests.js", "c81eb263b19b2178b8cfe8282fbde2e6543387ee50a5ee30ec6f37dc30990489"], ["i18n.js", "1743dea47ad3ab38bf6da82300d8f34a68e1a65d9506b200b3069b1fdbe7c8c9"], ["img/logo-outline-lg.png", "30a699fa769f06a2aa7e9abd78c66931063e50eff9d0eaf6f34e67ee88d8b893"], ["index.html", "4d56446474da8b772fec46d399d78bc091332c2c3b7247ec645f53f1cb1c4aa0"], ["leafscan.js", "28439c67079fd786aa7903d1338eab4baecdf57d98252d6a1ca60556fb655cde"], ["manifest.webmanifest", "a6922449da877ff734573ec3347c4b1a0410ed4754061489087a2e65ada71c6f"], ["ph/alerts.js", "e349a2c979b96f4107617e1a0ed5434f40c2381f2825fca07379047b8e6ea754"], ["ph/catalog.js", "b73bef81100ab4f961fdb18a776d458f20b23877b2bfcff3cd0454372d2d3c19"], ["ph/costs.js", "5ad7de6fa84b1b6200a91069bebf8d0c83d885ade5a8a4d4610c5d36dbb6000f"], ["ph/country.js", "65d0dff81627f5f556d788fbb02b009dfd9bc7381b9ebf80267731b420a2d5e4"], ["ph/diagnose.js", "64bb767376f25ebefe93128a0fe634f5574644a092e759030a4796e550769601"], ["ph/prices.js", "c9c66492b97b27ad2599e33e90155f8418179ccbd2a879753df1b7bede1d6a87"], ["ph/stores.js", "df049574edb26d6cf8d35653a6dcea5701722670b7a45a8525ed7e00d6854ca9"], ["ph/varieties.js", "2612a4c9eb2260051699f63cc160c0a6764535aaae4cf3b58ccad9a012cce8b7"], ["ph/weather.js", "124523340a9be49b0dc898e3ef108e7905ecd4c3246441400ee5fc2b1df23ad9"], ["phone/alfa-slab.woff2", "88c63745a91fb0bccf4e4bf56de55688b7437338b53ee995d6c478c491a558fb"], ["phone/icon-180.png", "aac79e502cba86c6d61f2df61fd1a54a8a8df8cce726651d5a8c0e55c45960b9"], ["phone/icon-192.png", "cb734f15d67a1770301bea5c796a403c2a9f3f6eb335cae324cc019fccf9c790"], ["phone/icon-512.png", "041ea67e0977f2f0d6164ef67c6966b6ac3114eda476febbe2628aade972c80b"], ["phone/icon-mask.png", "b04dfee314a90a93e836dba216927969a6d801f409801d41d280b53f38f3f308"], ["phone/lexend-ext.woff2", "5e81e8de23ebe1e9dba70e0e4142dcd0afa03dbcfae89f89c7fcdd46ef434623"], ["phone/lexend.woff2", "e6f75d57fd1401527221ae151f60fd8e9579e8158ee0dbb73a0a82dfc7f0dd89"], ["phone/phone.js", "fbd3ae6968b65cbc743d164a96c558981590e23321a4e90ac244a6b193c22ebf"], ["prices.js", "f7a883fc1199d6759aa248ee2369a8c5ad96e02fa980dbd37b066fb1ccde93cf"]], NAME = 'green-hand-58d33c188d13';
const at = p => new URL(p, registration.scope).href;
const hash = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('');
async function fill() {
  const c = await caches.open(NAME), old = (await caches.keys()).filter(k => k.startsWith('green-hand-') && k !== NAME);
  await Promise.all(FILES.map(async ([p, h]) => {
    // Use a file the phone already has when it did not change, to save data.
    for (const k of [NAME, ...old]) { const r = await (await caches.open(k)).match(at(p)); if (r && await hash(await r.clone().arrayBuffer()) === h) { if (k !== NAME) await c.put(at(p), r); return } }
    const r = await fetch(at(p), {cache: 'no-store'}); if (!r.ok) throw Error(p);
    const b = await r.arrayBuffer(); if (await hash(b) !== h) throw Error('not the same version: ' + p); // the host is still updating; the phone tries again later
    await c.put(at(p), new Response(b, {headers: {'Content-Type': r.headers.get('Content-Type') || ''}}));
  }));
}
addEventListener('install', e => e.waitUntil(fill()));
addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('green-hand-') && k !== NAME) await caches.delete(k); await clients.claim() })()));
addEventListener('message', e => { if (e.data === 'use') skipWaiting() });
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(registration.scope)) return;
  const p = e.request.mode === 'navigate' ? 'index.html' : u.pathname.slice(new URL(registration.scope).pathname.length);
  e.respondWith((async () => await (await caches.open(NAME)).match(at(p)) || fetch(e.request))());
});
