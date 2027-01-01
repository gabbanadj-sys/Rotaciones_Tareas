// Deja la app disponible sin conexión.
// Los archivos de la app se piden siempre a la web y, si no hay red, salen de la copia guardada.
// La IA pesa mucho: se guarda la primera vez que se usa y ya no se vuelve a descargar.
const APP='p3c-app',IA='p3c-ia-1',LISTA=["./", "index.html", "manifest.webmanifest", "icono-192.png", "archivo-latin-400.woff2", "archivo-latin-ext-400.woff2", "archivo-latin-600.woff2", "archivo-latin-ext-600.woff2", "archivo-latin-700.woff2", "archivo-latin-ext-700.woff2"],PESA=/\.(bin|woff2)$|\/ort\.(js|wasm)$/;
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>Promise.all(LISTA.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('p3c-')&&n!==APP&&n!==IA).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
if(PESA.test(u.pathname)){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok){const c=x.clone();e.waitUntil(caches.open(IA).then(k=>k.put(r,c)).catch(()=>{}))}return x})));return}
const guardada=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):null));
e.respondWith((async()=>{try{const x=await fetch(r,{cache:'no-cache'});if(x.ok){const c=x.clone();e.waitUntil(caches.open(APP).then(k=>k.put(r,c)).catch(()=>{}))}return x}catch(_){return await guardada()||Response.error()}})())});
