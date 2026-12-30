(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],M=$('#main'),KEY='blank-slate-1',calm=matchMedia('(prefers-reduced-motion: reduce)');
const D=window.COURSE,P=D.p,BY=Object.fromEntries(P.map(p=>[p.id,p]));
const SEC={e:{who:'locke',n:'Locke',s:'Epistemology',paper:1,full:'John Locke',why:'He said the mind starts as white paper and experience does the writing. So epistemology is his.'},m:{who:'hume',n:'Hume',s:'Moral philosophy',paper:1,full:'David Hume',why:'He said morality comes from feeling and not from reason, and that you can\'t get an ought from an is.'},
 g:{who:'hick',n:'Hick',s:'Metaphysics of God',paper:2,full:'John Hick',why:'He said a world with suffering in it is a place for making souls, and gave us two travellers on the road to the Celestial City.'},d:{who:'descartes',n:'Descartes',s:'Metaphysics of mind',paper:2,full:'René Descartes',why:'He could doubt his body but not his mind, and concluded that they are two different things.'}};
const SK={1:'Knowing it',2:'Using it',3:'Judging it'},WK={3:'3 mark',5:'5 mark',12:'12 mark',25:'25 mark'},MIN={3:5,5:9,12:21,25:45},GAPS=[1,2,4,9,20,45],EX=[['Paper 1','Epistemology and Moral philosophy',new Date(2027,4,12)],['Paper 2','Metaphysics of God and Metaphysics of mind',new Date(2027,4,19)]];
const BANDS={3:[['3','Full, correct and precise, with little or nothing that doesn\'t belong.'],['2','Correct on the main thing, but a bit imprecise or padded.'],['1','Some relevant pieces, not joined up.']],
5:[['5','Full, clear and precise. Each step links to the next, and nothing is padding.'],['4','Clear, with the links in place, but slightly imprecise.'],['3','The main content is there and there is an attempt at links, but not full or precise.'],['2','One or two relevant points. The logic isn\'t clear.'],['1','Fragments.']],
12:[['10 to 12','Precise, detailed and fully joined up. Everything is relevant and the technical language is exact.'],['7 to 9','Clear, correct and joined up, with a little that doesn\'t earn its place.'],['4 to 6','Mostly correct and makes sense, but relevance slips and detail is missing.'],['1 to 3','Some relevant points that don\'t come together.']],
25:[['21 to 25','You argue for one view from start to finish. Strongest objections, strongest replies, and you say which ones matter most and why.'],['16 to 20','A clear argument for most of the essay, balanced and well supported, but the weighing is less sharp.'],['11 to 15','There is an argument and a conclusion, but it is unclear or lopsided in places.'],['6 to 10','Views are set side by side more than argued. The conclusion doesn\'t really follow.'],['1 to 5','Little argument. Mostly scattered points.']]};
/* ---- saving ---- */
let S={},stuck=false;const fresh=()=>({v:1,q:{},w:{},k:{},a:{},m:[],g:0});
const good=o=>o&&typeof o==='object'&&!Array.isArray(o)&&o.v===1&&['q','w','k','a'].every(k=>o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k]));
try{const o=JSON.parse(localStorage.getItem(KEY)||'null');S=good(o)?{...fresh(),...o}:fresh()}catch(e){S=fresh()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));stuck=false}catch(e){stuck=true}}
addEventListener('storage',e=>{if(e.key!==KEY||!e.newValue)return;try{const o=JSON.parse(e.newValue);if(good(o)){for(const k of['q','w','k'])for(const i in o[k]){const a=S[k][i],b=o[k][i];if(!a||(k==='w'?b>a:(b[2]||0)>=(a[2]||0)))S[k][i]=b}}}catch(x){}});
const day=(d=new Date())=>Math.floor((d-d.getTimezoneOffset()*6e4)/864e5);
/* ---- progress ---- */
const wmax=w=>+w[0];
function pt(p){let u=0;p.M.forEach((_,i)=>{const s=S.q[p.id+'.'+i];if(s&&s[0]>0)u++});let w=0;p.W.forEach((x,i)=>{w+=Math.min(1,(S.w[p.id+'.'+i]||0)/wmax(x))});return(u+w/p.W.length*4)/10}
const of=s=>P.filter(p=>p.id[0]===s),prog=s=>{const a=of(s);return a.reduce((t,p)=>t+pt(p),0)/a.length};
/* ---- text ---- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<em>$1</em>');
const strip=s=>s.replace(/\*/g,'');
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pimg=(i,c='')=>`<img src="${ART['prop'+i]}" alt="" class="${c}">`;
/* a score: one pill each, in fives. hot = the newest one */
function tally(n,total=n,o={}){const per=o.per||60,w=6,h=17;let x=0,y=0,s='',W=0;for(let i=0;i<total;i++){if(i&&i%per===0){x=0;y+=h+7}s+=`<rect class="${i<n?(o.hot&&i===n-1?'on hot':'on'):''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;x+=w+4+(i%5===4?5:0);W=Math.max(W,x-4)}return`<svg class="tally" viewBox="0 0 ${W} ${y+h}" width="${W}" height="${y+h}" aria-hidden="true">${s}</svg>`}
/* a day each, a week per column */
function days(n){let s='';for(let i=0;i<n;i++)s+=`<circle class="${i?'on':'on hot'}" cx="${(i/7|0)*15+5}" cy="${i%7*15+5}" r="4.4"/>`;const w=Math.ceil(n/7)*15-5;return`<svg class="tally" viewBox="0 0 ${w} 100" width="${w}" height="100" aria-hidden="true">${s}</svg>`}
const ring=v=>`<svg class="ring" viewBox="0 0 38 38" aria-hidden="true">${v>.9995?'<circle class="on" cx="19" cy="19" r="16"/><path class="ok" d="M12.5 19.5l4.5 4.5 8.5-9.5"/>':`<circle cx="19" cy="19" r="16"/>${v>0?`<circle class="on" cx="19" cy="19" r="16" pathLength="100" stroke-dasharray="${Math.max(3,v*100).toFixed(1)} 100"/>`:''}`}</svg>`;
const circle=()=>'<svg class="tick" viewBox="0 0 26 26" aria-hidden="true"><path pathLength="1" d="M8 13.5l3.6 3.6 6.6-7.6"/></svg><span class="vh">Right answer</span>';
const cnt=(L,n=L.filter(q=>pt(q)>.9995).length)=>n;
/* ---- pages ---- */
let page='',R=null,G=null,A=null,Mk=null,timer=0,leave=null;
const scene=(i,t,h)=>`<div class="page sc sc${i}"><header><h1>${t}</h1><img src="${ART['big'+i]}" alt="" width="560" height="560"></header><div>${h}</div></div>`;
const cls=s=>SEC[s].who;
function show(html,name,where){clearInterval(timer);if(leave){leave();leave=null}Slate.unmount();M.className=name;document.body.classList.toggle('deep',name!=='home');M.innerHTML=html;if(name!=='home'){void M.offsetWidth;M.classList.add('in')}document.body.classList.remove('typing');
 $$('#ledge a').forEach(a=>{const on=a.dataset.for.split(' ').includes(where||name);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});M.scrollTop=0}
const title=t=>document.title=t?t+' · Blank Slate':'Blank Slate';
const when=n=>n<0?'is over':n===0?'is today':n===1?'is tomorrow':'in '+n+' days';
function next(){// the most useful thing to do now
 const t=day();let due=0;for(const k in S.q){const s=S.q[k];if(s[1]<=t)due++}if(due>=5)return['round-due',`${due} questions are due again today`,'Go over them'];
 const f=P.find(p=>pt(p)===0&&p.id[0]===(S.at||'e')[0])||P.find(p=>pt(p)===0);if(f)return[f.id,Object.keys(S.q).length?'Next one you haven\'t started':'Start here',f.t];
 const w=[...P].sort((a,b)=>pt(a)-pt(b))[0];if(pt(w)>.9995)return['mock-1','All four are finished','Sit a whole paper'];return[w.id,'Your weakest point',w.t]}
const ORD='emgd';let from=null;
function tone(s){S.at=s;for(const k of ORD)document.body.classList.toggle('t-'+cls(k),k===s)}
/* words marked data-ck are written on the slate itself, so they blow away with the rest */
function letter(){Slate.words(x=>{for(const e of $$('[data-ck]',M)){const r=e.getBoundingClientRect(),c=getComputedStyle(e);if(!r.width||!e.textContent)continue;x.font=`${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;x.fillStyle=c.getPropertyValue('--ck').trim()||'#f7f4ea';x.textAlign=c.textAlign==='right'||c.textAlign==='center'?c.textAlign:'left';const m=x.measureText(e.textContent),a=m.fontBoundingBoxAscent||parseFloat(c.fontSize)*.8,d=m.fontBoundingBoxDescent||parseFloat(c.fontSize)*.2;
 const X=x.textAlign==='right'?r.right:x.textAlign==='center'?r.left+r.width/2:r.left;x.fillText(e.textContent,X,r.top+(r.height-a-d)/2+a)}})}
/* the first screen: one slate, four philosophers, all of the course */
function home(){title('');const n=next(),d=EX.map(e=>day(e[2])-day()),i=d[0]>=0?0:1;
 const by=k=>{const p=prog(k);return SEC[k].n+(p===0?'':p>.9995?', finished':', '+Math.max(1,Math.round(p*100))+'%')};
 show(`<div class="stage"><div class="world"></div><div class="mast"><div><h1 class="word" data-ck>Blank Slate</h1><p class="all"><span data-ck>All of AQA A-level Philosophy</span><span data-ck>4 sections, ${P.length} points</span></p></div><a class="until" href="#exams">${d[i]>=0?`<b data-ck>${d[i]>1?d[i]+' days':d[i]?'Tomorrow':'Today'}</b><span data-ck>${d[i]>1?'until ':''}Paper ${i+1}</span>`:'<b data-ck>Done</b><span data-ck>Both papers are over</span>'}</a></div>
 ${[...ORD].map(k=>`<a class="who ${cls(k)}" data-k="${k}" href="#${k}"><b data-ck>${SEC[k].s}</b><span data-ck>${by(k)}</span></a>`).join('')}
 <a class="next" href="#${n[0]}"><span data-ck>${esc(n[1])}</span><b>${esc(n[2])}</b></a></div>`,'home');
 const w=$('.world'),now=Object.fromEntries([...ORD].map(k=>[k,prog(k)])),first=!from&&!S.fc,old=first?{e:1,m:1,g:1,d:1}:from||now;if(first){S.fc=1;save()}let L=[],hit=[];
 const set=()=>{const b=M.getBoundingClientRect(),W=b.width,H=b.height,led=$('#ledge').offsetHeight,wide=W>H*1.05,mh=$('.mast').getBoundingClientRect().bottom,nh=$('.next').offsetHeight,lo=H-led-nh+4,lh=$('.who').offsetHeight;L=[];
  if(wide){const flatw=H<520,top=flatw?mh-30:H<700?mh-52:mh-20,a=lo-top,s=Math.min((a-lh-10)*(flatw?.98:.86),W*.27),o='emgd',cw=Math.min(W/4,Math.max(s*1.2,W*.215)),x0=(W-cw*4)/2;
   [...o].forEach((k,i)=>{const x=x0+cw*(i+.5),up=i%2?0:1,y=top+a*(.40+(up?0:.055)),ly=lo-lh-10;L.push({k,x,y,s:s*({g:.98,m:1.06}[k]||1),cut:lo-6,edge:90,lx:x,ly,lw:cw*.98,z:up})})}
  else{const top=mh+2,a=lo-top,row=a/2,s=Math.min((row-lh+6)*.98,W*.50);[['e',.285,0],['d',.735,0],['m',.265,1],['g',.735,1]].forEach(([k,fx,q])=>{const x=W*fx,y=top+row*q+s*.55+(k==='d'?8:k==='g'?4:0)+Math.max(0,row-lh-s*1.06)*.5;L.push({k,x,y,s:s*(k==='g'?1.05:1),cut:top+row*(q+1)+(q?4:34),edge:70,lx:W*(fx<.5?.25:.75),ly:top+row*(q+1)-lh-5,lw:W*.5,z:0})})}
  L.sort((a,b)=>wide?a.z-b.z:0);for(const l of L){const e=$(`.who[data-k="${l.k}"]`);e.style.cssText=`left:${l.lx-l.lw/2}px;top:${l.ly}px;width:${l.lw}px`}
  const f=L.map(l=>({who:cls(l.k),x:l.x,y:l.y,s:l.s,cut:l.cut,edge:l.edge,p:now[l.k],from:old[l.k],wait:first?2.4:0,slow:first?1.1:1.5,w:[l.lx-l.lw*.56,l.ly-13,l.lw*1.12,lh+27]}));if(wide){const all=f.map(q=>q.w);f.forEach(q=>delete q.w);f[3].ws=all}
  Slate.mount(w,f,{keep:true});letter()};
 set();if(first)for(const k in old)old[k]=now[k];from=now;Slate.re=set;
 const at=(x,y)=>{let b=null,m=1e9;for(const l of L){const v=Math.hypot((x-l.x)/l.s,(y-l.y)/l.s/1.25);if(v<m){m=v;b=l}}return m<.75?b:null};
 /* a finger rubs the chalk off. It draws itself back */
 let q=null,far=0;w.onpointerdown=e=>{q=[e.clientX,e.clientY,e.timeStamp];far=0;try{w.setPointerCapture(e.pointerId)}catch(x){}};
 w.onpointermove=e=>{if(!q)return;const E=e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e];for(const c of E){const dt=Math.max(4,c.timeStamp-q[2])/1e3,dx=c.clientX-q[0],dy=c.clientY-q[1],l=Math.hypot(dx,dy);if(l<1)continue;far+=l;const n=Math.min(8,Math.ceil(l/22));for(let i=1;i<=n;i++)Slate.smear(q[0]+dx*i/n,q[1]+dy*i/n,dx/dt,dy/dt,38,.9);q=[c.clientX,c.clientY,c.timeStamp]}};
 w.onpointerup=e=>{if(q&&far<9){const l=at(e.clientX,e.clientY);if(l)location.hash=l.k}q=null};w.onpointercancel=()=>{q=null}}
/* what each of them says. Quotations are real, the rest are in their manner */
const SAYS={e:{q:['Let us then suppose the mind to be, as we say, white paper, void of all characters, without any ideas: how comes it to be furnished?','John Locke, 1689'],
 y:['Written down, and it stays down.','Experience has taught you well.','That idea was not innate. You earned it.','A solid answer. Primary, you might say.'],n:['Rub it out. We start again.','The slate forgives you.','Nobody is born knowing that one.']},
m:{q:['Reason is, and ought only to be the slave of the passions.','David Hume, 1739'],
 y:['I feel approval. That is all there is to it.','You and right answers: constantly conjoined.','A pleasing sentiment, that.','Agreed. Now, billiards?'],n:['Custom misled you. It does that.','You got an ought from an is there.','I feel a little disapproval.']},
g:{q:['This world was never meant to be comfortable. It is where souls get made.','John Hick\'s idea'],
 y:['Another step up the road.','The Celestial City is a bit closer.','Verified, and not eschatologically.','That is how souls get made.'],n:['Growing takes a bit of struggle.','A rough stretch of road. Keep walking.','You\'ll know for certain in the end.']},
d:{q:['I think, therefore I am.','René Descartes, 1637'],
 y:['Clear and distinct.','Not even the demon could doubt that.','You think, therefore you pass.','Indubitable.'],n:['The demon got you that time.','Doubt everything. Especially that.','Were you dreaming?']}};
const said={};const line=(s,k)=>{const a=SAYS[s][k],i=(said[s+k]===undefined?Math.random()*a.length|0:said[s+k]+1)%a.length;said[s+k]=i;return a[i]};
let page0='';
function section(s){const x=SEC[s],p=prog(s),L=of(s),Q=SAYS[s].q;tone(s);save();title(x.s);
 show(`<div class="page side ${x.who}" style="max-width:none"><header class="lft"><div class="hero"><i></i></div><div class="capt"><h1 class="ck">${x.s}</h1><p>with ${x.full}, Paper ${x.paper}</p></div><blockquote class="quote"><p>${Q[0].split(' ').map((w,i)=>`<span style="--i:${i}">${w}</span>`).join(' ')}</p><cite>${Q[1]}</cite></blockquote></header>
 <div><div class="row" style="margin:6px 0 16px"><a class="slab" href="#round-${s}">Answer some questions</a></div><p class="lead">${p===0?`${x.n} is only white chalk so far. Every question you get right puts some of his colour in.`:p>.9995?`${x.n} is finished. Keep him that way: questions still come back, and a wrong one rubs some colour out.`:`${x.n} is ${Math.max(1,Math.round(p*100))}% in colour. ${cnt(L)} of ${L.length} points are finished.`}</p>
 <ol class="pts">${L.map(q=>`<li><a href="#${q.id}">${ring(pt(q))}<b>${esc(q.t)}</b><span class="vh">${Math.round(pt(q)*100)} percent done</span></a></li>`).join('')}</ol><p class="lead">${x.why}</p></div></div>`,'section');
 Slate.mount($('.hero'),[{who:x.who,el:$('.hero'),fs:.80,fy:.47,edge:110,over:20,p}],{keep:true});rub($('.hero'))}
/* the face on an inner page can be rubbed too, without stopping the page from scrolling */
function rub(e){let q=null;e.onpointermove=v=>{if(v.pointerType==='mouse'&&!v.buttons){q=null;return}const c=[v.clientX,v.clientY,v.timeStamp];if(q){const dt=Math.max(4,c[2]-q[2])/1e3;Slate.smear(c[0],c[1],(c[0]-q[0])/dt,(c[1]-q[1])/dt,34,.85)}q=c};e.onpointerup=e.onpointercancel=()=>{q=null}}
const face=(s,cap='')=>`<div class="face ${SEC[s].who}"><i></i><div class="cap">${cap}</div></div>`;
const mountFace=(s,o={})=>{const wide=innerWidth>innerHeight&&innerWidth>=760,cap=$('.face .cap'),ch=wide&&cap?cap.offsetHeight+(innerHeight<520?0:24):0;Slate.mount($('.face'),[{who:SEC[s].who,el:$('.face i'),fs:wide?.76:.84,fy:wide?.45:.50,edge:wide?80:46,over:wide?-ch:6,p:prog(s)}],{keep:true});rub($('.face'))};
const args=p=>p.A.map(a=>`<section class="arg"><h3>${esc(a[0])}</h3><ol>${a.slice(1,-1).map((t,i)=>`<li><span>P${i+1}</span><div>${md(t)}</div></li>`).join('')}<li class="so"><span>So</span><div>${md(a[a.length-1])}</div></li></ol></section>`).join('');
function point(id){const p=BY[id],s=id[0],x=SEC[s],L=of(s),i=L.indexOf(p);tone(s);save();title(p.t);
 show(`<div class="page side pt ${x.who}" style="max-width:none">${face(s,`<a class="lnk" href="#${s}">${x.s}</a>`)}<article><h1>${esc(p.t)}</h1><div class="txt">${p.N.map(n=>'<p>'+md(n)+'</p>').join('')}</div>${args(p)}
 ${p.E.length?`<h2 class="sec">For and against</h2><ul class="ev">${p.E.map(e=>`<li class="${e[0]==='+'?'':'m'}"><span aria-hidden="true">${e[0]==='+'?'+':'\u2212'}</span><div><span class="vh">${e[0]==='+'?'In support: ':'Against: '}</span>${md(e[1])}</div></li>`).join('')}</ul>`:''}
 <h2 class="sec">What gets the last marks</h2><div class="txt">${p.X.map(t=>'<p>'+md(t)+'</p>').join('')}</div>
 <h2 class="sec">Key terms</h2><dl class="terms">${p.K.map(k=>`<dt>${esc(k[0])}</dt><dd>${md(k[1])}</dd>`).join('')}</dl>
 <h2 class="sec">Practise this</h2><div class="row"><a class="slab" href="#round-${id}">${p.M.length} quick questions</a></div>
 <ul class="pts" style="margin-top:14px">${p.W.map((w,j)=>`<li><a href="#write-${id}-${j}"><b style="font-size:19px;color:var(--who)">${w[0]}m</b><span>${esc(w[1])}${S.w[id+'.'+j]!==undefined?` <b style="font-size:17px;color:var(--who)">Best ${S.w[id+'.'+j]}/${w[0]}</b>`:''}</span></a></li>`).join('')}</ul>
 ${p.P.length?`<h2 class="sec">It has come up before</h2><ul class="past">${p.P.map(q=>`<li><span>${q[0]}</span><div>${esc(q[2])}, ${q[1]} marks</div></li>`).join('')}</ul>`:''}
 <nav class="row" style="margin-top:34px;justify-content:space-between">${i?`<a class="lnk" href="#${L[i-1].id}">Back: ${esc(L[i-1].t)}</a>`:'<span></span>'}${i<L.length-1?`<a class="lnk" href="#${L[i+1].id}">Next: ${esc(L[i+1].t)}</a>`:''}</nav></article></div>`,'point','section');
 mountFace(s)}
/* ---- practice ---- */
const st=k=>S.q[k]||[0,0,0,0];
function strength(){const r={};const add=(k,g,t)=>{r[k]=r[k]||[0,0];r[k][0]+=g;r[k][1]+=t};
 for(const k in S.q){const[a,b]=k.split('.'),p=BY[a];if(!p||!p.M[b])continue;add('q'+p.M[b][0],S.q[k][3],S.q[k][2])}
 for(const k in S.w){const[a,b]=k.split('.'),p=BY[a];if(!p||!p.W[b])continue;add('w'+p.W[b][0],S.w[k],+p.W[b][0])}
 return Object.entries(r).filter(x=>x[1][1]).map(([k,v])=>[k[0]==='q'?SK[k[1]]:WK[k.slice(1)]+' answers',v[0]/v[1],k]).sort((a,b)=>a[1]-b[1])}
let F={s:'all',k:'q'};
function practice(){title('Practise');const st=strength(),opt=(n,l,v)=>l.map(([k,t,c])=>`<label class="${c||''}"><input type="radio" name="${n}" value="${k}" ${v===k?'checked':''}><span>${t}</span></label>`).join('');
 show(scene(1,'Practise',`<form>
 <fieldset class="pickset"><legend>On</legend><div class="opts">${opt('s',[['all','Everything'],...Object.entries(SEC).map(([k,s])=>[k,s.s,s.who]),['p1','Paper 1'],['p2','Paper 2']],F.s)}</div></fieldset>
 <fieldset class="pickset"><legend>What kind</legend><div class="opts">${opt('k',[['q','Quick questions'],['q1','Knowing it'],['q2','Using it'],['q3','Judging it'],['w3','3 marks'],['w5','5 marks'],['w12','12 marks'],['w25','25 marks'],['k','Key terms']],F.k)}</div></fieldset>
 <button class="slab" type="submit">Start</button></form>
 <h2 class="sec">How you're doing</h2>${st.length?`<p style="margin-bottom:8px">Weakest first.</p><ul class="str">${st.map(x=>`<li><span>${x[0]}</span><div class="bar" role="img" aria-label="${Math.round(x[1]*100)} percent"><i style="width:${Math.max(3,x[1]*100)}%"></i></div></li>`).join('')}</ul>`:'<p>Nothing yet. Answer a few questions and this shows what to work on first.</p>'}
 <p style="margin-top:22px"><a class="lnk" href="#exams">Sit a whole timed paper instead</a></p>`),'practice','practice');
 $('form').onsubmit=e=>{e.preventDefault();F={s:$('[name=s]:checked').value,k:$('[name=k]:checked').value};const h='round-'+F.s+'-'+F.k;R=null;location.hash==='#'+h?route():location.hash=h}}
const inSec=(p,s)=>!s||s==='all'||(s==='p1'?'em':s==='p2'?'gd':s).includes(p.id[0])&&s.length<3&&(!/^[emgd]\d/.test(s)||p.id===s);
const pool=s=>BY[s]?[BY[s]]:P.filter(p=>s==='all'||s==='due'||(s==='p1'?'em':s==='p2'?'gd':s).includes(p.id[0]));
function build(s,k){const t=day(),Q=[];
 if(k[0]==='q'){for(const p of pool(s))p.M.forEach((m,i)=>{if(k[1]&&m[0]!==k[1])return;const id=p.id+'.'+i,x=S.q[id];Q.push([id,x?(x[1]<=t?x[0]*.1:5+x[0]):3])});let L=mix(Q);if(s==='due')L=L.filter(q=>S.q[q[0]]&&S.q[q[0]][1]<=t);L.sort((a,b)=>a[1]-b[1]);return L.slice(0,BY[s]?6:10).map(q=>q[0]).sort(()=>Math.random()-.5)}
 if(k==='k'){for(const p of pool(s))p.K.forEach((_,i)=>{const id=p.id+'.'+i,x=S.k[id];Q.push([id,x?(x[1]<=t?x[0]*.1:5+x[0]):3])});return mix(Q).sort((a,b)=>a[1]-b[1]).slice(0,12).map(q=>q[0])}
 for(const p of pool(s))p.W.forEach((w,i)=>{if(w[0]===k.slice(1))Q.push([p.id+'.'+i,S.w[p.id+'.'+i]===undefined?0:1+S.w[p.id+'.'+i]/w[0]])});return mix(Q).sort((a,b)=>a[1]-b[1]).slice(0,1).map(q=>q[0])}
function round(s,k='q'){const key=s+'-'+k;if(k[0]==='w'){const w=build(s,k)[0];if(!w)return practice();return location.replace('#write-'+w.replace('.','-'))}
 if(!R||R.key!==key||R.done){const q=build(s,k);if(!q.length)return practice();R={key,s,k,q,i:0,ok:0,first:q.length,redo:{}}}
 k==='k'?card():ask()}
function ask(){const id=R.q[R.i],[a,b]=id.split('.'),p=BY[a],m=p.M[b],s=a[0],x=SEC[s];tone(s);title('Practise');R.o=R.o&&R.oi===R.i?R.o:mix(m.slice(2,6).map((t,i)=>[t,!i]));R.oi=R.i;
 show(`<div class="page side qz ${x.who}" style="max-width:none">${face(s,`<p class="say" aria-live="polite"></p>${tally(R.ok,R.q.length,{hot:R.hot,per:15})}<span class="vh">${R.ok} right so far</span>`)}<div><div class="qbar"><span class="from">Question ${R.i+1} of ${R.q.length}</span><a class="lnk" href="#practice">Stop</a></div>
 <h1 class="q" >${md(m[1])}</h1><ol class="an">${R.o.map((o,i)=>`<li><button type="button" data-i="${i}"><span aria-hidden="true">${'ABCD'[i]}</span><span>${md(o[0])}</span></button></li>`).join('')}</ol><div id="ex" aria-live="polite"></div></div></div>`,'round','practice');R.hot=false;
 mountFace(s,{still:R.i>0&&R.lw===s});R.lw=s;
 $$('.an button').forEach(b0=>b0.onclick=()=>answer(b0,id,p,m))}
function mark(id,ok){const t=day(),x=S.q[id]||[0,0,0,0];S.q[id]=[ok?Math.min(6,x[0]+1):0,t+(ok?GAPS[Math.min(5,x[0])]:1),x[2]+1,x[3]+(ok?1:0)];save()}
function answer(b,id,p,m){const o=R.o[+b.dataset.i],s=p.id[0];if(b.disabled)return;const ok=o[1],be=prog(s);if(!R.redo[id])mark(id,ok);else if(ok)mark(id,true);
 $$('.an button').forEach((c,i)=>{c.disabled=true;c.classList.add(R.o[i][1]?'good':'no');if(R.o[i][1])c.insertAdjacentHTML('beforeend',circle(c))});if(!ok)b.classList.add('bad');
 const r=b.getBoundingClientRect();if(ok){R.ok++;R.hot=true;Dust.puff(r.left+Math.min(r.width/2,200),r.top+r.height/2,34,1.1)}else if(!R.redo[id]){R.redo[id]=1;R.q.push(id)}
 const af=prog(s);Slate.progress(cls(s),af);Slate.react(cls(s),ok?1:-1);
 $('.face .tally').outerHTML=tally(R.ok,R.q.length,{hot:ok,per:15});$('.say').innerHTML=esc(line(s,ok?'y':'n')).split(' ').map((w,i)=>`<span style="--i:${i}">${w}</span>`).join(' ');
 $('#ex').innerHTML=`<div class="ex"><b>${ok?(af>be?'Right. More of his colour goes in.':'Right.'):'Not this one. It comes back at the end.'}</b>${md(m[6])} <a class="lnk" style="display:inline;min-height:0" href="#${p.id}">Read the notes</a></div><div class="foot"><button class="slab" type="button" id="nx">${R.i<R.q.length-1?'Next question':'Finish'}</button></div>${stuck?'<p>This browser won\'t let the app save, so progress is lost when you close it.</p>':''}`;
 const n=$('#nx');n.onclick=()=>{R.i++;R.i<R.q.length?ask():finish()};n.focus({preventScroll:true});const e=$('#ex').getBoundingClientRect(),lim=innerHeight-$('#ledge').offsetHeight-44;if(e.bottom>lim)M.scrollBy({top:Math.min(e.bottom-lim+6,r.top-60),behavior:calm.matches?'auto':'smooth'})}
function finish(){R.done=true;const n=R.first,x=SEC[R.lw],s=R.lw,lost=Object.keys(R.redo).length;title('Round finished');
 show(`<div class="page side qz ${x.who}" style="max-width:none">${face(s,`<p>${x.n}</p>`)}<div><h1 style="font-size:44px;margin:8px 0 10px">${lost?`${n-lost} of ${n} first time`:`All ${n} right`}</h1>${tally(n-lost,n)}<p class="lead">${lost?`You got the other ${lost===1?'one':lost} right in the end. ${lost===1?'It comes':'They come'} back tomorrow.`:'Each one comes back later, a bit further apart every time, so it stays in your head.'}</p>
 <div class="foot"><button class="slab" type="button" id="ag">Another round</button><a class="lnk" href="#practice">Change what it's on</a></div></div></div>`,'round','practice');mountFace(s,{still:true});
 $('#ag').onclick=()=>{R=null;route()}}
function card(){if(R.i>=R.q.length){R.done=true;show(`<div class="page"><h1 style="font-size:44px;margin-bottom:10px">Key terms done</h1><p class="lead">${R.ok} of ${R.q.length} known. The rest come back tomorrow.</p><div class="foot"><button class="slab" type="button" id="ag">Another set</button><a class="lnk" href="#practice">Back to practice</a></div></div>`,'round','practice');$('#ag').onclick=()=>{R=null;route()};return}
 const id=R.q[R.i],[a,b]=id.split('.'),p=BY[a],k=p.K[b],x=SEC[a[0]];title('Key terms');
 show(`<div class="page ${x.who}"><div class="qbar"><span class="from">Term ${R.i+1} of ${R.q.length}</span><a class="lnk" href="#practice">Stop</a></div><h1 class="vh">Key terms</h1><button class="card" type="button" id="flip"><b>${esc(k[0])}</b><span>Say what it means, then tap to check.</span></button><div id="kn" class="foot" hidden><button class="slab" type="button" data-k="1">I knew it</button><button class="slab" type="button" data-k="0">I didn't</button></div><p><a class="lnk" href="#${a}">${esc(p.t)}</a></p></div>`,'round','practice');
 $('#flip').onclick=e=>{const c=e.currentTarget;c.innerHTML=`<b>${esc(k[0])}</b><span>${md(k[1])}</span>`;$('#kn').hidden=false};
 $$('[data-k]').forEach(b=>b.onclick=()=>{const ok=b.dataset.k==='1',v=S.k[id]||[0,0,0],t=day();S.k[id]=[ok?v[0]+1:0,t+(ok?GAPS[Math.min(5,v[0])]:1),v[2]+1];save();if(ok)R.ok++;R.i++;card()})}
/* ---- written ---- */
const ans=(w)=>w[3].split('¶').map(t=>{const m=t.trim().match(/^\[(AO\d)\]\s*(.*)$/s);return`<p>${m?`<span class="ao">${m[1]}</span>`:''}${md(m?m[2]:t.trim())}</p>`}).join('');
const marking=(w,best,tag='')=>`<h2 class="sec">Mark it</h2><p style="margin-bottom:6px">Tick what your answer has.</p><ul class="chk">${w[2].split(';').map(c=>`<li><label><input type="checkbox"><span>${md(c.trim())}</span></label></li>`).join('')}</ul>
 <h3 style="font-size:22px;margin:20px 0 4px">What each mark looks like</h3><ul class="bands">${BANDS[w[0]].map(b=>`<li><span>${b[0]}</span><div>${b[1]}</div></li>`).join('')}</ul>
 <h3 style="font-size:22px;margin:22px 0 6px" id="mk${tag}">Your mark, out of ${w[0]}</h3><div class="marks" role="group" aria-labelledby="mk${tag}">${Array.from({length:+w[0]+1},(_,i)=>`<button type="button" aria-pressed="${best===i}" data-m="${i}">${i}</button>`).join('')}</div>`;
let drafts={};
function write(a,b){const p=BY[a],w=p&&p.W[b];if(!w)return practice();const id=a+'.'+b,s=a[0],x=SEC[s];tone(s);title(w[0]+' marks');
 show(`<div class="page side qz ${x.who}" style="max-width:none">${face(s,`<p>${w[0]} marks</p><p style="font-size:17px">About ${MIN[w[0]]} minutes</p>`)}<div><div class="qbar"><span class="from">${w[0]==='25'?'5 for AO1, 20 for AO2':'All AO1: explain, don\'t judge'}</span><a class="lnk" href="#${a}">Notes</a></div><h1 class="q" >${esc(w[1])}</h1>
 <label class="vh" for="tx">Your answer</label><textarea id="tx" placeholder="Type your answer, or write it on paper.">${esc(drafts[id]||'')}</textarea><div class="foot"><button class="slab" type="button" id="sh">Show the mark scheme</button></div><div id="mark"></div></div></div>`,'write','practice');mountFace(s);
 const t=$('#tx');t.oninput=()=>{drafts[id]=t.value};typing(t);
 $('#sh').onclick=e=>{e.target.parentNode.hidden=true;$('#mark').innerHTML=marking(w,S.w[id])+`<p id="said" aria-live="polite" class="ex"></p><h2 class="sec">A full mark answer</h2><div class="ans">${ans(w)}</div><div class="foot"><a class="slab" id="an" href="#round-${R&&R.wk||s}-w${w[0]}">Another ${w[0]} mark question</a><a class="lnk" href="#practice">Back to practice</a></div>`;
  $$('.marks button').forEach(m=>m.onclick=()=>{const v=+m.dataset.m,be=prog(s);$$('.marks button').forEach(q=>q.setAttribute('aria-pressed',q===m));const o=S.w[id];S.w[id]=o===undefined?v:Math.max(o,v);save();const af=prog(s);Slate.progress(x.who,af);const r=m.getBoundingClientRect();Dust.puff(r.left+23,r.top+23,20,.8);
   $('#said').innerHTML=`<b>Saved: ${v} out of ${w[0]}.</b>${o!==undefined&&o>v?`Your best is still ${o}.`:af>be?`More of ${x.n} is out of the stone.`:''}`});
  $('#mark').scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'start'})}}
function typing(t){t.addEventListener('focus',()=>{if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('typing')});t.addEventListener('blur',()=>setTimeout(()=>{const f=document.activeElement;if(!f||!/^(TEXTAREA|INPUT)$/.test(f.tagName))document.body.classList.remove('typing')},350))}
/* ---- timed papers ---- */
function paper(kind){const secs=kind==='1'?'em':kind==='2'?'gd':kind,Q=[];for(const s of secs){const used={},L=of(s);for(const n of['3','5','5','12','25']){let c=[];for(const p of L)if(!used[p.id])p.W.forEach((w,i)=>{if(w[0]===n)c.push(p.id+'.'+i)});const q=c[Math.random()*c.length|0];used[q.split('.')[0]]=1;Q.push(q)}}return Q}
const T=q=>{const[a,b]=q.split('.');return BY[a].W[b]};
function mock(kind){if(kind&&(!S.mock||S.mock.kind!==kind)){const q=paper(kind);S.mock={kind,q,a:{},got:{},start:Date.now(),mins:kind.length===1&&'12'.includes(kind)?180:90,i:0};save()}
 const m=S.mock;if(!m)return exams();if(m.q.some(q=>{const[a,b]=q.split('.');return!BY[a]||!BY[a].W[b]})){delete S.mock;save();return exams()}m.end?mockMark():mockWrite()}
const mname=k=>k==='1'||k==='2'?'Paper '+k:SEC[k].s;
function mockWrite(){const m=S.mock,q=m.q[m.i],w=T(q),x=SEC[q[0]];title(mname(m.kind));
 show(`<div class="page ${x.who}"><div class="qbar"><span class="clock" id="ck" role="timer"></span><button class="lnk" type="button" id="end">Finish and mark</button></div><p class="from">${mname(m.kind)}, question ${m.i+1} of ${m.q.length}</p><h1 class="q" >${esc(w[1])}</h1><p style="margin-bottom:10px">${w[0]} marks</p><label class="vh" for="tx">Your answer</label><textarea id="tx" style="min-height:min(46vh,420px)" placeholder="Type here, or write on paper.">${esc(m.a[q]||'')}</textarea>
 <div class="foot" style="justify-content:space-between">${m.i?'<button class="lnk" type="button" id="pv">Previous</button>':'<span></span>'}${m.i<m.q.length-1?'<button class="slab" type="button" id="nx">Next question</button>':'<button class="slab" type="button" id="nx">Finish and mark</button>'}</div><div id="sure" class="ex" hidden><b>Stop the clock and mark it?</b>You can't go back to writing after this.<div class="foot"><button class="slab" type="button" id="yes">Yes, mark it</button><button class="lnk" type="button" id="no">Keep writing</button></div></div><p style="margin-top:22px"><button class="lnk" type="button" id="bin">Throw this paper away</button></p></div>`,'mock','exams');
 const t=$('#tx');typing(t);let sv=0;t.oninput=()=>{m.a[q]=t.value;clearTimeout(sv);sv=setTimeout(save,400)};leave=()=>{clearTimeout(sv);save()};
 const tick=()=>{const l=m.mins*60-Math.floor((Date.now()-m.start)/1000),a=Math.abs(l),c=$('#ck');if(!c)return;c.textContent=(l<0?'Over by ':'')+(a>=3600?Math.floor(a/3600)+':':'')+String(Math.floor(a/60)%60).padStart(2,'0')+':'+String(a%60).padStart(2,'0')};tick();timer=setInterval(tick,1000);
 const sure=()=>{$('#sure').hidden=false;$('#sure').scrollIntoView({block:'center'});$('#yes').focus()};$('#end').onclick=sure;$('#nx').onclick=()=>{if(m.i<m.q.length-1){m.i++;save();mockWrite()}else sure()};if($('#pv'))$('#pv').onclick=()=>{m.i--;save();mockWrite()};
 $('#yes').onclick=()=>{m.end=Date.now();m.i=0;save();mockMark()};$('#no').onclick=()=>{$('#sure').hidden=true};
 $('#bin').onclick=e=>{if(e.target.dataset.go){delete S.mock;leave=null;save();location.hash='exams'}else{e.target.dataset.go=1;e.target.textContent='Tap again to throw it away'}}}
function mockMark(){const m=S.mock,done=m.q.every(q=>m.got[q]!==undefined),tot=m.q.reduce((t,q)=>t+ +T(q)[0],0);title('Mark it');
 if(done&&m.i>=m.q.length){const g=m.q.reduce((t,q)=>t+m.got[q],0),a1=m.q.reduce((t,q)=>t+(+T(q)[0]<25?m.got[q]:0),0),e25=m.q.filter(q=>T(q)[0]==='25'),ge=e25.reduce((t,q)=>t+m.got[q],0);
  if(!m.saved){m.saved=1;S.m.unshift([m.kind,g,tot,Date.now()]);S.m=S.m.slice(0,30);save()}
  show(`<div class="page"><h1 class="big">${g}/${tot}</h1><p class="lead">${mname(m.kind)}, in ${Math.max(1,Math.round((m.end-m.start)/6e4))} minutes. Short answers: ${a1} of ${tot-25*e25.length}. Essays: ${ge} of ${25*e25.length}.</p><div class="foot"><a class="slab" href="#exams" id="fin">Done</a></div></div>`,'mock','exams');$('#fin').onclick=()=>{delete S.mock;save()};return}
 const q=m.q[m.i=Math.min(m.i,m.q.length-1)],w=T(q),x=SEC[q[0]];
 show(`<div class="page ${x.who}"><p class="from">Marking question ${m.i+1} of ${m.q.length}, ${w[0]} marks</p><h1 class="q" >${esc(w[1])}</h1><h2 class="sec" style="margin-top:14px">Your answer</h2><div class="ans">${(m.a[q]||'').trim()?m.a[q].split(/\n+/).map(t=>`<p>${esc(t)}</p>`).join(''):'<p>Nothing typed. If it is on paper, mark that.</p>'}</div>
 <details><summary>A full mark answer</summary><div class="ans">${ans(w)}</div></details>${marking(w,m.got[q])}<div class="foot" style="justify-content:space-between">${m.i?'<button class="lnk" type="button" id="pv">Previous</button>':'<span></span>'}<button class="slab" type="button" id="nx" ${m.got[q]===undefined?'disabled':''}>${m.i<m.q.length-1?'Next question':'See the total'}</button></div></div>`,'mock','exams');
 $$('.marks button').forEach(b=>b.onclick=()=>{const v=+b.dataset.m;$$('.marks button').forEach(z=>z.setAttribute('aria-pressed',z===b));m.got[q]=v;S.w[q]=Math.max(S.w[q]||0,v);save();$('#nx').disabled=false});
 $('#nx').onclick=()=>{m.i++;save();mockMark()};if($('#pv'))$('#pv').onclick=()=>{m.i--;save();mockMark()}}
addEventListener('pagehide',()=>{if(leave)leave()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&leave)leave()});
/* ---- exams ---- */
function exams(){title('Exams');const t=day(),d=EX.map(e=>day(e[2])-t),f=e=>e.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),n=Math.max(0,d[0]),yrs={};for(const p of P)for(const q of p.P)(yrs[q[0]]=yrs[q[0]]||[]).push([p,q]);
 show(scene(3,'Exams',`<div class="days"><span class="big">${n}</span> <span class="d" style="font-size:24px;display:block;margin-top:6px">days until Paper 1</span>${n>0&&n<=400?days(n):''}</div>
 <div class="papers" style="margin-top:20px">${EX.map((e,i)=>`<p><b class="d" style="font-size:22px;display:block">${e[0]}: ${e[1]}</b>${f(e[2])}, morning. 3 hours, 100 marks, half of the A-level.</p>`).join('')}<p>Each paper has two sections, and each section asks for 3, 5, 5, 12 and 25 marks. There is no choice of question. Only the 25 mark essay has marks for judging (AO2).</p></div>
 <h2 class="sec">Sit one against the clock</h2>${S.mock?`<p>You have ${mname(S.mock.kind)} ${S.mock.end?'waiting to be marked':'under way'}.</p><div class="foot" style="margin-bottom:12px"><a class="slab" href="#mock">Carry on with it</a></div>`:`<div class="foot"><a class="slab" href="#mock-1">Paper 1</a><a class="slab" href="#mock-2">Paper 2</a></div><p style="margin:16px 0 2px">Or one section, in 90 minutes:</p><div class="row">${Object.entries(SEC).map(([k,s])=>`<a class="lnk ${s.who}" href="#mock-${k}">${s.s}</a>`).join('')}</div>`}
 ${S.m.length?`<h3 style="font-size:22px;margin:22px 0 4px">Your marks</h3><ul class="past">${S.m.slice(0,8).map(x=>`<li><span>${x[1]}/${x[2]}</span><div>${mname(x[0])}, ${new Date(x[3]).toLocaleDateString('en-GB',{day:'numeric',month:'long'})}</div></li>`).join('')}</ul>`:''}
 <h2 class="sec">What has come up</h2><p style="margin-bottom:6px">The topics of real questions. The full papers are on AQA's website.</p>${Object.keys(yrs).sort().reverse().map(y=>`<details><summary>${y.replace('P','Paper ')}</summary><ul class="past">${yrs[y].sort((a,b)=>'emgd'.indexOf(a[0].id[0])-'emgd'.indexOf(b[0].id[0])||a[1][1]-b[1][1]).map(([p,q])=>`<li><span>${q[1]}m</span><div><a href="#${p.id}">${esc(q[2])}</a></div></li>`).join('')}</ul></details>`).join('')}
 ${window.Solo?Solo.panel():''}
 <h2 class="sec">Move your progress</h2><p>Devices don't share progress by themselves. Copy this code on one, and paste it in on the other.</p><div class="foot"><button class="slab" type="button" id="cp">Copy my code</button></div><p id="cps" aria-live="polite"></p><label for="code" style="display:block;margin:18px 0 6px;font-weight:700">Paste a code here</label><textarea id="code" spellcheck="false" autocomplete="off"></textarea><div class="foot"><button class="slab" type="button" id="ld">Use this code</button></div><p id="lds" aria-live="polite" class="ex"></p>`),'exams','exams');
 $('#cp').onclick=async()=>{const c=code();let ok=false;try{await navigator.clipboard.writeText(c);ok=true}catch(e){const a=$('#code');a.value=c;a.focus();a.select();try{ok=document.execCommand('copy')}catch(x){}}$('#cps').textContent=ok?'Copied.':'It is in the box below. Select it and copy it.'};
 $('#ld').onclick=()=>{const o=uncode($('#code').value);if(!o){$('#lds').innerHTML='<b>That code doesn\'t work.</b>It may have been cut short. Copy it again with the button.';return}
  const n=[0,0];for(const k in o.q){if(!S.q[k]||(o.q[k][2]||0)>=(S.q[k][2]||0)){S.q[k]=o.q[k];n[0]++}}for(const k in o.w){S.w[k]=Math.max(S.w[k]||0,o.w[k]);n[1]++}for(const k in o.k)if(!S.k[k]||o.k[k][2]>=S.k[k][2])S.k[k]=o.k[k];for(const k in o.a){const a=S.a[k]||[0,0],b=o.a[k];if(b[1]>a[1])S.a[k]=b}S.g=Math.max(S.g||0,o.g||0);const seen=new Set(S.m.map(x=>x[3]));S.m=[...S.m,...(Array.isArray(o.m)?o.m:[]).filter(x=>!seen.has(x[3]))].sort((a,b)=>b[3]-a[3]).slice(0,30);save();$('#lds').innerHTML=`<b>Done.</b>Brought in ${n[0]} questions and ${n[1]} written marks. Nothing here was lost.`};
 for(const t of $$('textarea'))typing(t)}
function code(){const{mock,...o}=S;return'BS1.'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))))}
function uncode(c){try{const t=c.replace(/\s/g,'');if(!t.startsWith('BS1.'))return null;const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(4)),x=>x.charCodeAt(0))));if(!good(o))return null;
 for(const k of['q','k'])for(const i in o[k])if(!/^[emgd]\d+\.\d+$/.test(i)||!Array.isArray(o[k][i])||o[k][i].some(n=>typeof n!=='number'))delete o[k][i];for(const i in o.w){const[a,b]=i.split('.');if(!BY[a]||!BY[a].W[b]||typeof o.w[i]!=='number'||o.w[i]<0||o.w[i]>+BY[a].W[b][0])delete o.w[i]}
 for(const i in o.a)if(!Array.isArray(o.a[i])||o.a[i].some(n=>typeof n!=='number'))delete o.a[i];if(typeof o.g!=='number')o.g=0;o.m=(Array.isArray(o.m)?o.m:[]).filter(x=>Array.isArray(x)&&/^[12emgd]$/.test(x[0])&&x.slice(1).every(n=>typeof n==='number'));return o}catch(e){return null}}
/* ---- argument lab ---- */
function lab(k){title('Arguments');if(!k){return show(scene(2,'Argument lab',`<p class="lead">Descartes watched wax melt to find out what he really knew. This does the same to arguments: hold them up to the heat and see what is left. The questions never run out.</p>
 <ul class="pts" style="margin-top:12px">${Lab.kinds.map(([i,n])=>{const a=S.a[i];return`<li><a href="#lab-${i}">${ring(a?a[0]/a[1]:0)}<b>${n}</b>${a?`<span class="vh">${a[0]} of ${a[1]} right</span>`:''}</a></li>`}).join('')}</ul>`),'lab','lab')}
 A=A&&A.k===k?A:{k,ok:0,n:0};const q=A.q=Lab.next(k);
 show(`<div class="page descartes qz"><div class="qbar"><span class="from">${q.k}</span>${tally(A.ok%20,Math.max(5,Math.ceil((A.ok%20+1)/5)*5),{hot:A.hot,per:20})}<a class="lnk" href="#lab">Stop</a></div><h1 class="q" >${esc(q.q)}</h1>
 ${q.say?`<blockquote class="arg" style="font:600 20px/1.35 var(--disp);margin:10px 0 14px">${esc(q.say)}</blockquote>`:q.p?`<section class="arg" style="margin:10px 0 14px"><ol>${q.p.map((t,i)=>`<li><span>P${i+1}</span><div>${esc(t)}</div></li>`).join('')}<li class="so"><span>So</span><div>${esc(q.c)}</div></li></ol></section>`:''}
 <ol class="an">${q.o.map((o,i)=>`<li><button type="button" data-i="${i}"><span aria-hidden="true">${'ABCD'[i]}</span><span>${esc(o[0])}</span></button></li>`).join('')}</ol><div id="ex" aria-live="polite"></div></div>`,'lab','lab');A.hot=false;
 $$('.an button').forEach(b=>b.onclick=()=>{const ok=q.o[+b.dataset.i][1];$$('.an button').forEach((c,i)=>{c.disabled=true;c.classList.add(q.o[i][1]?'good':'no');if(q.o[i][1])c.insertAdjacentHTML('beforeend',circle(c))});if(!ok)b.classList.add('bad');A.n++;const ks=Lab.kinds.find(z=>z[1]===q.k)||{'Analytic or synthetic':1}[q.k];for(const z of new Set([k,(Lab.kinds.find(z=>z[1]===q.k)||['sort'])[0]])){const a=S.a[z]||[0,0];S.a[z]=[a[0]+(ok?1:0),a[1]+1]}save();
  if(ok){A.ok++;A.hot=true;const r=b.getBoundingClientRect();Dust.puff(r.left+Math.min(r.width/2,200),r.top+r.height/2,34,1.1)}
  $('#ex').innerHTML=`<div class="ex"><b>${ok?'Right.':'No.'}</b>${esc(q.e)}</div><div class="foot"><button class="slab" type="button" id="nx">Next</button></div>`;const n=$('#nx');n.onclick=()=>lab(k);n.focus({preventScroll:true});const e=$('#ex').getBoundingClientRect(),lim=innerHeight-$('#ledge').offsetHeight-44;if(e.bottom>lim)M.scrollBy({top:e.bottom-lim+6,behavior:calm.matches?'auto':'smooth'})})}
/* ---- whose idea ---- */
const WI={L:'e',H:'m',K:'g',D:'d'};
function game(){title('Whose idea?');show(scene(4,'Whose idea?',`<p class="lead">A claim appears. Tap the philosopher whose idea it is before it fades away. It gets faster. Three misses and it's over.</p><p class="lead">${S.g?`Your best is ${S.g}.`:''}</p><div class="foot"><button class="slab" type="button" id="st">Start</button></div>`),'game','game');$('#st').onclick=()=>{G={q:mix(D.g),i:0,ok:0,miss:0};play()}}
function play(){const c=G.q[G.i%G.q.length],t=Math.max(5,13-G.ok*.35);
 show(`<div class="page gpage"><h1 class="vh">Whose idea?</h1><div class="qbar"><span>${tally(G.ok,Math.max(5,G.ok),{per:30,hot:G.hot})}</span><span class="from">${G.miss?G.miss+(G.miss>1?' misses':' miss'):''}</span><a class="lnk" href="#game">Stop</a></div><div class="claim" style="--t:${t}s"><span><p>${esc(c[1])}</p><s class="rubber"></s></span>${pimg(4)}</div>
 <div class="gfour">${['e','m','g','d'].map(k=>`<button type="button" class="${SEC[k].who}" data-k="${k}"><i></i><b>${SEC[k].n}</b></button>`).join('')}</div><div id="ex" aria-live="polite"></div></div>`,'game','game');
 Slate.mount($('.gfour'),$$('.gfour button').map(b=>({who:cls(b.dataset.k),el:$('i',b),p:1,fs:.80,fy:.52,edge:20})),{still:true});
 const cl=$('.claim');let over=false;if(!calm.matches){void cl.offsetWidth;cl.classList.add('run');$('.claim p').addEventListener('animationend',()=>pick(null),{once:true})}
 function pick(k){if(over)return;over=true;const right=WI[c[0]],ok=k===right;cl.classList.remove('run');Slate.set(true,{dim:.4,al:.55});Slate.set(cls(right),{dim:1,al:1});$$('.gfour button').forEach(b=>b.disabled=true);
  if(ok){G.ok++;G.hot=true;const r=$(`[data-k=${right}]`).getBoundingClientRect();Dust.puff(r.left+r.width/2,r.top+r.height/2,40,1.3)}else{G.miss++;G.hot=false}
  const end=G.miss>=3;let rec=false;if(end&&G.ok>(S.g||0)){S.g=G.ok;rec=true;save()}G.i++;
  $('#ex').innerHTML=`<div class="ex ${cls(right)}"><b>${ok?`Yes, ${SEC[right].n}.`:k?`No, that was ${SEC[right].n}.`:`Too slow. It was ${SEC[right].n}.`}</b><em>${esc(c[2])}</em>. <a class="lnk" style="display:inline;min-height:0" href="#${c[3]}">${esc(BY[c[3]].t)}</a></div>${end?`<p class="ex"><b>You got ${G.ok}.${rec?' That\'s your best yet.':''}</b></p>`:''}<div class="foot"><button class="slab" type="button" id="nx">${end?'Play again':'Next claim'}</button></div>`;
  const n=$('#nx');n.onclick=()=>{if(end)G={q:mix(D.g),i:0,ok:0,miss:0};play()};n.focus({preventScroll:true});const e=$('#ex').getBoundingClientRect(),lim=innerHeight-$('#ledge').offsetHeight-44;if(e.bottom>lim)M.scrollBy({top:e.bottom-lim+6,behavior:calm.matches?'auto':'smooth'})}
 $$('.gfour button').forEach(b=>b.onclick=()=>pick(b.dataset.k));$$('.gfour button').forEach(b=>b.addEventListener('keydown',e=>{const i='emgd'.indexOf(b.dataset.k);if(e.key==='ArrowRight')$$('.gfour button')[(i+1)%4].focus();if(e.key==='ArrowLeft')$$('.gfour button')[(i+3)%4].focus()}))}
/* ---- search ---- */
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['\u2019]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/ +/g,' ').trim(),STOP=new Set('the a an of and or is are to in on for by it that what how does do with from be not why who can i my'.split(' '));
let IX=null;const stem=w=>w.length>4?w.replace(/(ies)$/,'y').replace(/(ing|ed|es|s)$/,''):w;
function index(){IX={v:new Map(),d:[]};P.forEach((p,i)=>{const f=[[p.t,9],[(D.s[p.id]||[]).join(' '),8],[p.K.map(k=>k[0]).join(' '),6],[p.A.map(a=>a.join(' ')).join(' '),2],[p.N.join(' '),1.6],[p.E.map(e=>e[1]).join(' '),1.2],[p.K.map(k=>k[1]).join(' '),1]],m=new Map();for(const[t,w]of f){const c=new Map();for(const x of norm(strip(t)).split(' ')){if(!x||STOP.has(x))continue;const s=stem(x);c.set(s,(c.get(s)||0)+1)}for(const[s,n]of c)m.set(s,(m.get(s)||0)+w*(1+Math.log(n)))}IX.d.push(m);for(const s of m.keys())IX.v.set(s,(IX.v.get(s)||0)+1)})}
function lev(a,b,mx){if(Math.abs(a.length-b.length)>mx)return 9;let p=Array.from({length:b.length+1},(_,i)=>i),pp;for(let i=1;i<=a.length;i++){const c=[i];let lo=i;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],pp[j-2]+1);lo=Math.min(lo,c[j])}if(lo>mx)return 9;pp=p;p=c}return p[b.length]}
const OFF={'existentialism':1,'sartre':1,'nietzsche':1,'rawls':1,'justice':1,'marx':1,'aesthetics':1,'politics':1,'political philosophy':1,'situation ethics':1,'natural law':1,'buddhism':1,'logic gates':1,'hegel':1,'heidegger':1,'wittgenstein':1,'religious experience':1,'miracles':1,'pascal':1,'pascals wager':1,'abortion':1,'euthanasia':1,'war':1,'plato cave':1,'allegory of the cave':1,'forms':1,'theory of forms':1};
function find(q){if(!IX)index();const n=norm(q);if(!n)return{r:[]};let ws=n.split(' ');const k=ws.filter(w=>!STOP.has(w));ws=k.length?k:ws;const sc=new Array(P.length).fill(0),hit=new Array(P.length).fill(0),used=[];
 ws.forEach((w,wi)=>{const s=stem(w);let c=[];if(IX.v.has(s))c=[[s,1]];if(s.length>1)for(const v of IX.v.keys())if(v!==s&&v.startsWith(s)&&(wi===ws.length-1||s.length>3))c.push([v,.5]);if(!c.length&&s.length>3){const mx=s.length>9?3:s.length>6?2:1,f=w=>w.replace(/ph/g,'f').replace(/y/g,'i').replace(/^eu/,'u'),fs=f(s);let b=9,l=[];for(const v of IX.v.keys()){if(v.length<4)continue;const d=Math.min(lev(s,v,mx),lev(fs,f(v),mx)+.1);if(d<b){b=d;l=[v]}else if(d===b&&d<9)l.push(v)}c=l.map(v=>[v,.45/b])}
  used.push(...c.slice(0,12).map(x=>x[0]));P.forEach((p,i)=>{let b=0;for(const[v,m]of c){const x=IX.d[i].get(v);if(x)b=Math.max(b,x*m*Math.log(1+P.length/IX.v.get(v)))}if(b){sc[i]+=b;hit[i]++}})});
 P.forEach((p,i)=>{for(const a of D.s[p.id]||[]){const x=norm(a);if(x===n)sc[i]+=60;else if(n.length>3&&(' '+n+' ').includes(' '+x+' '))sc[i]+=22}if(norm(p.t)===n)sc[i]+=40;sc[i]*=(hit[i]/ws.length)**1.6});
 const r=P.map((p,i)=>[p,sc[i],hit[i]]).filter(x=>x[1]>0&&x[2]>=Math.min(ws.length,Math.max(1,ws.length-1))).sort((a,b)=>b[1]-a[1]),top=r.length?r[0][1]:0;
 const terms=[];for(const p of P)for(const t of p.K){const x=norm(t[0]);if(x===n||n.length>2&&x.startsWith(n)||used.length&&ws.every((w,i)=>x.split(' ').some(y=>stem(y)===stem(w)||used.includes(stem(y)))))terms.push([p,t,x===n?0:1])}
 return{r:r.filter(x=>x[1]>top*.12).slice(0,12),t:terms.sort((a,b)=>a[2]-b[2]).filter((x,i,a)=>a.findIndex(y=>norm(y[1][0])===norm(x[1][0]))===i).slice(0,3),used:[...new Set(used)],off:OFF[n]}}
function snip(p,used){const S0=[...p.N,...p.E.map(e=>e[1])].map(strip).join(' ').match(/[^.?!]+[.?!]+(?=\s|$)/g)||[p.N[0]];let b=S0[0],m=-1;for(const s of S0){const w=norm(s).split(' ').map(stem),h=used.filter(u=>w.includes(u)).length;if(h>m&&s.length>30){m=h;b=s}}b=b.trim();if(b.length>210)b=b.slice(0,200).replace(/\s\S*$/,'')+'...';return esc(b).replace(/[A-Za-z\u00c0-\u017f']+/g,w=>used.includes(stem(norm(w)))?`<mark>${w}</mark>`:w)}
let lastQ='';
function search(){title('Search');show(scene(0,'Search',`<div class="sheet"><label for="find">What are you looking for?</label><input id="find" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="zombies, Kant, lying" value="${esc(lastQ)}"></div><div id="res" aria-live="polite"></div>`),'search','search');
 const i=$('#find'),go=()=>{lastQ=i.value;const o=find(i.value),n=i.value.trim();$('#res').innerHTML=!n?`<p class="lead" style="margin-top:22px">Try a philosopher, a term, an example like "bent stick", or just part of a word. Typos are fine.</p>`:(o.off?`<p class="lead" style="margin-top:20px"><b>That isn't on AQA A-level Philosophy (7172).</b> ${o.r.length?'These are the closest things that are.':''}</p>`:'')+(o.t&&o.t.length?`<dl class="terms" style="margin-top:20px">${o.t.map(([p,t])=>`<div class="${cls(p.id[0])}"><dt>${esc(t[0])}</dt><dd>${md(t[1])}</dd></div>`).join('')}</dl>`:'')+(o.r.length?`<ul class="res" style="margin-top:14px">${o.r.map(([p])=>`<li class="${cls(p.id[0])}"><a href="#${p.id}"><b>${esc(p.t)}</b><p>${snip(p,o.used)}</p></a><div class="rule" style="height:5px"></div></li>`).join('')}</ul>`:o.off?'':`<p class="lead" style="margin-top:20px">Nothing found for "${esc(n)}". Try one word, or a philosopher's name.</p>`)};
 i.oninput=go;i.onkeydown=e=>{if(e.key==='Enter')i.blur()};typing(i);go();if(matchMedia('(pointer:fine)').matches)i.focus()}
/* ---- where to ---- */
function route(){const h=location.hash.slice(1),[a,b,c]=h.split('-');page0=page;page=a;
 const go=()=>{Slate.re=null;M.classList.remove('off');
 if(SEC[a]&&!b)section(a);else if(BY[a]&&!b)point(a);else if(a==='practice')practice();
 else if(a==='round'&&(b==='all'||b==='due'||b==='p1'||b==='p2'||SEC[b]||BY[b]))round(b,/^(q[123]?|k|w(3|5|12|25))$/.test(c||'q')?c||'q':'q');
 else if(a==='write'&&BY[b])write(b,c);else if(a==='mock')mock(/^[12emgd]$/.test(b||'')?b:'');else if(a==='exams')exams();else if(a==='lab')lab(Lab.kinds.some(k=>k[0]===b)?b:'');else if(a==='game')game();else if(a==='search')search();else home()};
 const big=a=>SEC[a]||!a||a==='home';if(live&&!calm.matches&&(big(a)||big(page0))&&page0!==a){M.classList.add('off');Slate.turn(go)}else go();live=true}
let live=false;
addEventListener('hashchange',()=>{route();const f=()=>{const h=$('h1',M);if(h){h.tabIndex=-1;h.focus({preventScroll:true})}};M.classList.contains('off')?setTimeout(f,420):f()});
if(matchMedia('(display-mode: standalone)').matches&&/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1||navigator.standalone===true)document.body.classList.add('solo');
/* an installed iPad app can be told it is shorter than the screen: paint the difference */
const tall=()=>{const s=document.body.classList.contains('solo')?Math.max(0,Math.min(80,(innerWidth>innerHeight?Math.min(screen.width,screen.height):Math.max(screen.width,screen.height))-innerHeight)):0;document.documentElement.style.background=s?'#14100c':''};tall();addEventListener('resize',tall);
/* Your-screen page for faults that only show on a real device */
if(location.hash==='#screen'){document.body.classList.add('ready');$('#load').remove();const g=getComputedStyle(document.documentElement);show(`<div class="page"><h1>This screen</h1><p class="code">window ${innerWidth} x ${innerHeight}<br>screen ${screen.width} x ${screen.height} at ${devicePixelRatio}<br>safe top ${g.getPropertyValue('--sat')} bottom ${g.getPropertyValue('--sab')}<br>app ${document.body.classList.contains('solo')}<br>slate ${Slate.live} ${Slate.why}</p></div>`,'exams')}
else{const wait=Promise.all([Slate.load(ART),document.fonts?Promise.all(['600 40px "Libre Caslon Condensed"','400 18px "Alegreya Sans"','400 24px "Reenie Beanie"'].map(f=>document.fonts.load(f))).catch(()=>{}):0,...$$('#ledge img').map(i=>i.decode?i.decode().catch(()=>{}):0)]);
 Promise.race([wait,new Promise(r=>setTimeout(r,10000))]).then(()=>{Slate.rise();route();document.body.classList.add('ready');$('#load').classList.add('off');setTimeout(()=>$('#load')&&$('#load').remove(),900)})}
window.BLANK={find,paper,prog,pt,build,code,uncode,get S(){return S},T,P};
})();
