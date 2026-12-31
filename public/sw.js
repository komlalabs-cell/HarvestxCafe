const cache='harvest-1.3.3'
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['/','/app.js','/tour.js','/oats-shape.js','/style.css','/garden.jpg','/brunch.jpg','/logo.jpg','/vendor/qr.js','/grain.svg','/plaster.webp'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>k.startsWith('harvest-')&&k!==cache).map(k=>caches.delete(k)))
 await self.clients.claim()
})())
self.onfetch=e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true})))}
self.onpush=e=>{const d=e.data.json();e.waitUntil(self.registration.showNotification('Harvest',{body:d.message,icon:'/icon.svg',data:d.url}))}
self.onnotificationclick=e=>{e.notification.close();e.waitUntil(self.clients.openWindow(e.notification.data))}

