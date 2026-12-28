const cache='harvest-1.1.0'
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['/','/app.js','/tour.js','/style.css','/garden.jpg','/brunch.jpg','/logo.jpg','/vendor/qr.js','/grain.svg'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true})))}
self.onpush=e=>{const d=e.data.json();e.waitUntil(self.registration.showNotification('Harvest',{body:d.message,icon:'/icon.svg',data:d.url}))}
self.onnotificationclick=e=>{e.notification.close();e.waitUntil(self.clients.openWindow(e.notification.data))}

