// 離線快取。增減檔案時更新 FILES；改了 lib/ 裡的檔案時把 VERSION 加一。
const VERSION='1',APP='hsr3d-app-'+VERSION,MAP='hsr3d-map',MAX=1500;
const FILES=["./",
  "index.html",
  "manifest.webmanifest",
  "css/style.css",
  "js/addons.js",
  "js/audio.js",
  "js/cab.js",
  "js/data.js",
  "js/exhibit.js",
  "js/exterior.js",
  "js/extra.js",
  "js/geo.js",
  "js/interior.js",
  "js/kit.js",
  "js/main.js",
  "js/people.js",
  "js/pwa.js",
  "js/sim.js",
  "js/tiles.js",
  "js/track.js",
  "js/train.js",
  "js/voice.js",
  "lib/Tone.js",
  "lib/gsap.min.js",
  "lib/rapier.js",
  "lib/three-addons.js",
  "lib/three.js",
  "data/ctx_banqiao.json",
  "data/ctx_changhua.json",
  "data/ctx_chiayi.json",
  "data/ctx_hsinchu.json",
  "data/ctx_miaoli.json",
  "data/ctx_nangang.json",
  "data/ctx_taichung.json",
  "data/ctx_tainan.json",
  "data/ctx_taipei.json",
  "data/ctx_taoyuan.json",
  "data/ctx_yunlin.json",
  "data/ctx_zuoying.json",
  "data/route.json",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png"];
// 只保存政府開放圖資與公開地形；其他底圖交給瀏覽器自己處理
const TILE=u=>u.hostname==='wmts.nlsc.gov.tw'||(u.hostname==='s3.amazonaws.com'&&u.pathname.startsWith('/elevation-tiles-prod/'));

self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
// 同一個 github.io 網域可能有別的專案，只清自己的快取
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('hsr3d-app-')&&n!==APP).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));

let puts=0;
async function save(c,req,res){try{await c.put(req,res);if(++puts%100===0){const k=await c.keys();await Promise.all(k.slice(0,Math.max(0,k.length-MAX)).map(r=>c.delete(r)))}}catch{}}
async function tile(e){const c=await caches.open(MAP),hit=await c.match(e.request.url);if(hit)return hit;const r=await fetch(e.request);if(r.ok&&r.type==='cors')e.waitUntil(save(c,e.request.url,r.clone()));return r}
async function lib(req){const c=await caches.open(APP);return await c.match(req,{ignoreSearch:true})||fetch(req)}
// 有網路就用最新檔案，斷線或等超過 5 秒改用快取
async function app(e,key){const c=await caches.open(APP);
  const net=fetch(e.request).then(r=>{if(r.ok&&!r.redirected)e.waitUntil(c.put(key,r.clone()));return r});
  net.catch(()=>{});
  const hit=await c.match(key,{ignoreSearch:true});if(!hit)return net;
  return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(r,5000,hit))])}

self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(TILE(u)){e.respondWith(tile(e));return}
  if(u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  const p=u.href.slice(self.registration.scope.length).split(/[?#]/)[0];
  if(q.mode==='navigate'){if(p===''||p==='index.html')e.respondWith(app(e,self.registration.scope));return}
  if(!FILES.includes(p))return;
  e.respondWith(p.startsWith('lib/')?lib(q):app(e,u.origin+u.pathname))});

self.addEventListener('message',e=>{const l=e.data&&e.data.warm;if(!Array.isArray(l))return;
  e.waitUntil((async()=>{const c=await caches.open(MAP),q=l.filter(x=>{try{return TILE(new URL(x))}catch{return false}}).slice(0,400);
    const run=async()=>{for(let u;u=q.shift();)try{if(await c.match(u))continue;const r=await fetch(u,{mode:'cors',cache:'force-cache'});if(r.ok)await save(c,u,r)}catch{}};
    await Promise.all([run(),run(),run(),run()])})())});
