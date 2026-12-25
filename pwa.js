// PWA：註冊離線快取、安裝按鈕、連線狀態提示
const $=s=>document.querySelector(s),btn=$('#inst'),st=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let ask=null,tm;
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>e.classList.remove('on'),4200)};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;btn.hidden=false});
addEventListener('appinstalled',()=>{ask=null;btn.hidden=true;toast('安裝完成，可以從主畫面或應用程式清單開啟。')});
if(ios&&!st())btn.hidden=false;
btn.addEventListener('click',async()=>{
  if(ask){const a=ask;ask=null;a.prompt();const r=await a.userChoice;btn.hidden=r.outcome==='accepted';return}
  $('#dbody').innerHTML='<h2>加入主畫面</h2><p>iPhone 和 iPad 請用 Safari 開啟這個網站，再依序操作：</p><ol><li>點「分享」圖示。</li><li>選「加入主畫面」。</li><li>點「加入」。</li></ol>';
  $('#dlg').classList.remove('wide');if(!$('#dlg').open)$('#dlg').showModal()});
addEventListener('offline',()=>toast('目前離線。車站和列車可以繼續看，沒看過的底圖與 Google 地圖要等連線後才會出現。'));
addEventListener('online',()=>toast('已恢復連線。'));
if('serviceWorker'in navigator&&isSecureContext){
  const go=async()=>{try{await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});const r=await navigator.serviceWorker.ready;
    // 第一次開啟時，底圖在快取啟用前就載入了，補存一次
    if(!localStorage.getItem('hsr3d-warm'))setTimeout(()=>{r.active.postMessage({warm:performance.getEntriesByType('resource').map(x=>x.name)});localStorage.setItem('hsr3d-warm','1')},6000)}catch(e){console.warn('離線功能未啟用',e)}};
  document.readyState==='complete'?go():addEventListener('load',go)}
