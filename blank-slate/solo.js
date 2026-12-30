/* Installing it as an app, and working offline. */
window.Solo=(()=>{
const $=i=>document.getElementById(i);let prompt=null;
const app=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,android=/Android/.test(ua),firefox=/Firefox\//.test(ua),chromium='onbeforeinstallprompt'in window,mac=/Macintosh/.test(ua)&&!ios,safari=!chromium&&!firefox&&/Safari\//.test(ua);
const steps=()=>chromium&&prompt?'<div class="foot"><button class="slab" type="button" data-install>Install it</button></div>'
 :ios?'<p>In <b>Safari</b>, tap <b>Share</b>, then <b>Add to Home Screen</b>, then <b>Add</b>.</p>'
 :android?'<p>Open your browser menu and tap <b>Add to Home screen</b> or <b>Install app</b>.</p>'
 :safari&&mac?'<p>In the menu bar, choose <b>File</b>, <b>Add to Dock</b>, then <b>Add</b>.</p>'
 :firefox?'<p>Firefox can\'t install this everywhere. Open the same link in Chrome or Edge, or in Safari on a Mac.</p>'
 :'<p>Look for the install icon at the right of the address bar, or open the browser menu and choose <b>Install Blank Slate</b>. If it isn\'t there, it may already be installed.</p>';
function panel(){return app()?'':`<div id="inst"><h2 class="sec">Put it on this ${ios||android?'device':'computer'}</h2><p>It gets its own icon, opens full screen and works without the internet. ${chromium?'':'The installed app starts empty, so copy your code below first and paste it in there.'}</p>${steps()}</div>`}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;const i=$('inst');if(i)i.outerHTML=panel()});
addEventListener('appinstalled',()=>{prompt=null;const i=$('inst');if(i)i.remove()});
document.addEventListener('click',async e=>{if(!e.target.closest('[data-install]')||!prompt)return;const p=prompt;prompt=null;p.prompt();try{await p.userChoice}catch(x){}});
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
if(navigator.storage&&navigator.storage.persist&&app())navigator.storage.persist().catch(()=>{});
return{panel}})();
