/* Installing it as an app and working offline. */
window.Solo=(()=>{
const $=i=>document.getElementById(i);let prompt=null;
const app=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,ua=navigator.userAgent,own=!!document.querySelector('link[rel=manifest]'),ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,android=/Android/.test(ua),
 firefox=/Firefox\//.test(ua),chromium='onbeforeinstallprompt'in window,mac=/Macintosh/.test(ua)&&!ios,safari=!chromium&&!firefox&&/Safari\//.test(ua);
const steps=()=>prompt?'<div class="acts"><button class="btn br" type="button" data-install>Install it</button></div>'
 :ios?'<p>In <b>Safari</b>, tap <b>Share</b>, then <b>Add to Home Screen</b>, then <b>Add</b>.</p>'
 :android?'<p>Open your browser menu and tap <b>Add to Home screen</b> or <b>Install app</b>.</p>'
 :safari&&mac?'<p>In the menu bar choose <b>File</b>, then <b>Add to Dock</b>, then <b>Add</b>.</p>'
 :firefox?'<p>Firefox cannot install this one everywhere. Open the same link in Chrome or Edge.</p>'
 :'<p>Click the install icon at the right of the address bar, or open the browser menu and choose <b>Install Cracked It</b>. If it is not there, it may already be installed.</p>';
const panel=()=>!own||app()?'':`<div class="box" id="inst"><h4>Put it on this ${ios||android?'phone':'computer'}</h4><p>It opens in its own window with its own icon, and works without the internet.${chromium?'':' The app starts empty, so copy your backup code first and paste it in there.'}</p>${steps()}</div>`;
async function install(){if(!prompt)return;const p=prompt;prompt=null;p.prompt();try{await p.userChoice}catch(e){}chip()}
function chip(){const c=$('app');if(c)c.hidden=!own||app()||!(prompt||safari&&mac)}
if(own){addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;chip()});
addEventListener('appinstalled',()=>{prompt=null;chip();const i=$('inst');if(i)i.remove()});
document.addEventListener('click',e=>{if(e.target.closest('[data-install]'))install();else if(e.target.closest('#app')){if(prompt)install();else location.hash='exams/app'}});
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
if(navigator.storage&&navigator.storage.persist&&app())navigator.storage.persist().catch(()=>{})}
return{chip,panel,own}})();
