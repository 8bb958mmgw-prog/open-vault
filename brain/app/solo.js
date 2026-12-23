/* The stand-alone site: opening the letter, installing it as an app, working offline.
   The letter is stored encrypted. Its key is the part of the link after #, which browsers never send to a server. */
window.Solo=(()=>{
const $=i=>document.getElementById(i),K='better-brain-key',RE=/k-([A-Za-z0-9_-]{22})(?![A-Za-z0-9_-])/;
let key='',prompt=null,B=null;
try{key=localStorage.getItem(K)||''}catch(e){}
const inUrl=RE.exec(location.hash);if(inUrl)key=inUrl[1];
const app=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,android=/Android/.test(ua),
 firefox=/Firefox\//.test(ua),chromium='onbeforeinstallprompt'in window,mac=/Macintosh/.test(ua)&&!ios,safari=!chromium&&!firefox&&/Safari\//.test(ua);
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
// true once the letter is open for reading, false when the key is missing or wrong
async function unlock(k){const n=$('sealed');if(!k||!n)return false;try{const o=JSON.parse(n.textContent),c=await crypto.subtle.importKey('raw',bytes(k),'AES-GCM',false,['decrypt']),
  t=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(o.iv)},c,bytes(o.data))));
  document.querySelector('#gift span').textContent=t.button;$('letter').setAttribute('aria-label',t.label);
  document.querySelector('#letter article').replaceChildren(...t.lines.map((x,i)=>{const p=document.createElement('p');p.textContent=x;if(i===t.lines.length-1)p.className='sig';return p}));
  key=k;try{localStorage.setItem(K,k)}catch(e){}$('gift').hidden=false;dispatchEvent(new Event('resize'));
  // the home address carries the key, so Safari's Add to Dock and Add to Home Screen keep the letter
  if(!location.hash||RE.test(location.hash)){try{history.replaceState(history.state,'',location.pathname+location.search+'#k-'+k)}catch(e){}}
  return true}catch(e){return false}}
const steps=()=>app()?'':chromium&&prompt?'<div class="acts"><button class="btn" type="button" data-install>Install it</button></div>'
 :ios?'<p>In <b>Safari</b>, go back to the brain first, then tap <b>Share</b>, <b>Add to Home Screen</b> and <b>Add</b>.</p>'
 :android?'<p>Open your browser menu and tap <b>Add to Home screen</b> or <b>Install app</b>.</p>'
 :safari&&mac?'<p>Go back to the brain first. Then, in the menu bar, choose <b>File</b>, <b>Add to Dock</b> and <b>Add</b>.</p>'
 :firefox?'<p>Firefox cannot install this one everywhere. Open the same link in Chrome or Edge, or in Safari on a Mac.</p>'
 :'<p>Look for the install icon at the right of the address bar, or open the browser menu and choose <b>Install Your Better Brain</b>. If it is not there, it may already be installed.</p>';
const where=ios||android?'phone':'computer';
function panel(){return app()?'':`<div class="body" id="inst"><h3 class="sec">Put it on this ${where}</h3><p>It opens in its own window with its own icon, and works without the internet. ${chromium?'':'The app starts empty, so copy your code below first and paste it in there.'}</p>${steps()}</div>`}
async function install(){if(!prompt)return;const p=prompt;prompt=null;p.prompt();try{await p.userChoice}catch(e){}chip()}
function chip(){const c=$('app');if(c)c.hidden=app()||!(prompt||safari&&mac)}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;chip()});
addEventListener('appinstalled',()=>{prompt=null;chip();const i=$('inst');if(i)i.remove()});
document.addEventListener('click',e=>{const t=e.target.closest('[data-install]');if(t)install();else if(e.target.closest('#app')){if(prompt)install();else{location.hash='exams';setTimeout(()=>{const i=$('inst');if(i)i.scrollIntoView({block:'start'})},500)}}});
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
if(navigator.storage&&navigator.storage.persist&&app())navigator.storage.persist().catch(()=>{});
addEventListener('hashchange',()=>{const m=RE.exec(location.hash);if(m&&m[1]!==key)unlock(m[1])});
return{ready(b){B=b;unlock(key);chip()},hash:()=>key&&!$('gift').hidden?'#k-'+key:'',tail:()=>key&&!$('gift').hidden?'k-'+key:'',take(v){const m=RE.exec(v);if(m)unlock(m[1])},panel}})();
