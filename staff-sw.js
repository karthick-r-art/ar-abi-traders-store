/* Staff order page only (scope /staff): keeps the last good copy on the phone so the app opens with a weak or no signal.
   Page, code and prices files: newest from the internet, saved copy after 2 seconds. Pictures: saved copy first.
   Orders never pass through here. */
const C="staff-v1", FB="https://www.gstatic.com/firebasejs/10.12.2/";
const CORE=["/staff","/staff.webmanifest","/assets/css/staff.css",...["firebase-init","i18n","icons","art","data","photos","catalog","staff","bill-view"].map(f=>`/assets/js/${f}.js`),"/assets/img/icon-192.png","/assets/img/staff-192.png","/assets/img/logo-bill.png","/assets/img/van-bill.png","/assets/img/logo-bill-203.png","/assets/img/van-bill-203.png","/assets/img/qr-bill.png",FB+"firebase-app.js",FB+"firebase-firestore.js",FB+"firebase-auth.js"];
self.addEventListener("install",e=>{ self.skipWaiting(); e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{}))))); });
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("staff-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request, u=new URL(r.url); if(r.method!=="GET") return;
  const own=u.origin===location.origin, nav=r.mode==="navigate"; if(!own&&!r.url.startsWith(FB)) return;
  const key=nav?"/staff":r;
  e.respondWith(caches.open(C).then(async c=>{
    const old=await c.match(key);
    if(old&&(!own||/\.(png|jpe?g|webp|svg|woff2?)$/.test(u.pathname))) return old;
    const net=fetch(r).then(x=>{ if(x.ok&&x.type!=="opaque"&&!x.redirected) c.put(key,x.clone()); return x; });
    if(!old) return net;
    net.catch(()=>{}); return Promise.race([net.catch(()=>old),new Promise(f=>setTimeout(()=>f(old),2000))]);
  }));
});
