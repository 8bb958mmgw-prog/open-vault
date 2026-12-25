/* The vault. Outside: a round bank door with a wheel, a combination dial and a time lock. Inside: a room of deposit boxes, one for each topic.
   Everything is modelled here: no downloaded models. Units: the door has a radius of 1.1. The room runs back from the doorway to z = ZB. */
window.Vault=(()=>{
'use strict';
const TAU=Math.PI*2,K=window.Metal,cl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const RO=1.46,HX=-1.56,ZB=-6.2,NB=14;// outer edge of the frame, the hinge, the back wall of the room, bolts on the door
let n=14,names=[],kinds=[],have=[],off=[],hot=-1,dead=false,T3,ren,scene,cam,cv,W=1,H=1,dpr=1,quiet=false,onDead=()=>{};
let redraw=()=>{},door,wheel,dial,gears=[],bolts=[],glow,key,bars,barMax=53,post=null,ringLamps,ringOff,outside,room=null,lay='',mats,labC,labB,labT,labU,boxes=[],spot,boxLight,roomLights=[],strips=[],dust,poseKey='',props={},spotOld=true,warmed=false;
const eye={x:0,y:0,tx:0,ty:0};
const st={pull:0,ang:0,wheel:0,vw:0,dial:0,play:0,nudge:0,vn:0,t:0,bolt:[],lean:0,leanT:0,p:0,pT:0,fade:0,sel:-1,pts:[],shown:0};
let shot={x:0,y:0,s:100,cx:0,cy:0},goal={...shot},ins={x:0,y:0,s:100,cx:0,cy:0},insG={...ins},need=true,busy=0,running=false,last=0,raf=0,idle=0,covered=false;
const ang=i=>Math.PI/2-i*TAU/NB,cvs=K.cvs,tex=(c,b)=>K.tex(T3,c,b);
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4271);

/* ---------- surfaces ---------- */
// fine turning marks, very quiet: the brushing itself is in the way the light spreads
function spun(size,tone,marks){const[c,g]=cvs(size),h=size/2;g.fillStyle=`rgb(${tone},${tone+1},${tone})`;g.fillRect(0,0,size,size);for(let r=1;r<h*1.42;r+=marks){const k=rnd();g.strokeStyle=k<.5?`rgba(255,255,255,${.12*k})`:`rgba(0,0,0,${.13*(k-.4)})`;g.lineWidth=marks*(.4+rnd());g.beginPath();g.arc(h,h,r,0,TAU);g.stroke()}return tex(c)}
function boxesTex(){const[c,g]=cvs(1024,512);g.fillStyle='#7a5a22';g.fillRect(0,0,1024,512);const w=1024/24,h=512/9;for(let y=0;y<9;y++)for(let x=0;x<24;x++){const v=rnd(),X=x*w,Y=y*h;g.fillStyle=`rgb(${190+v*22|0},${142+v*24|0},${66+v*20|0})`;g.fillRect(X+1.5,Y+1.5,w-3,h-3)}return tex(c)}
// engraved ring on the frame: a banknote rosette cut into brass
const RS=2048,PX=RS/2/1.425;
function ringTex(){const[c,g]=cvs(RS),[d,b]=cvs(RS);g.fillStyle='#d2a24a';g.fillRect(0,0,RS,RS);b.fillStyle='#fff';b.fillRect(0,0,RS,RS);for(const x of[g,b]){x.translate(RS/2,RS/2);x.lineJoin='round'}
 const wave=(r,a,k,ph)=>{for(const x of[g,b]){x.beginPath();for(let i=0;i<=2520;i++){const t=i/2520*TAU,R=(r+a*Math.sin(k*t+ph))*PX;x[i?'lineTo':'moveTo'](Math.cos(t)*R,Math.sin(t)*R)}x.stroke()}};
 g.strokeStyle='rgba(60,32,2,.62)';b.strokeStyle='#4a4a4a';g.lineWidth=b.lineWidth=2.1;for(let j=0;j<6;j++){wave(1.232,.026,84,j*TAU/6);wave(1.338,.026,84,j*TAU/6)}
 g.lineWidth=b.lineWidth=5;b.strokeStyle='#222';for(const r of[1.198,1.266,1.304,1.372]){for(const x of[g,b]){x.beginPath();x.arc(0,0,r*PX,0,TAU);x.stroke()}}
 const t=tex(c),u=tex(d,false);return[t,u]}
/* ---------- the names on the boxes, cut into one sheet ---------- */
const LW=768,LH=288,LC=2,LS=4/3;// LS: how much larger the names are cut than they are laid out
function labels(){if(!labC)return;const g=labC[1],b=labB[1];for(let i=0;i<=n;i++){const x=(i%LC)*LW,y=(i/LC|0)*LH,o=off[i],k=i===n?3:kinds[i],lit=(have[i]||0);
  for(const q of[g,b]){q.save();q.beginPath();q.rect(x,y,LW,LH);q.clip()}
  const c=o?['#4b524e','#363c39']:k===2?['#e2a077','#bd7049']:k===3?['#dfe4e1','#a9b2ae']:['#f3d588','#cf9f46'];const q=g.createLinearGradient(x,y,x+LW*.3,y+LH);q.addColorStop(0,c[0]);q.addColorStop(1,c[1]);g.fillStyle=q;g.fillRect(x,y,LW,LH);b.fillStyle='#fff';b.fillRect(x,y,LW,LH);
  // border cut
  g.strokeStyle=o?'#1a1f1c':k===2?'#5b2a10':k===3?'#39423d':'#6a450e';b.strokeStyle='#333';g.lineWidth=b.lineWidth=5;for(const z of[g,b]){z.strokeRect(x+18,y+18,LW-36,LH-36);z.lineWidth=2;z.strokeRect(x+29,y+29,LW-58,LH-58)}
  const s=i===n?'MOCK PAPERS':names[i];let fs=178;g.font=`800 ${fs}px "Big Shoulders",sans-serif`;const w=g.measureText(s).width+s.length*6,mx=LW-96;const kx=Math.min(1,mx/w);if(kx<.72){fs*=.86}const f=`800 ${fs}px "Big Shoulders",sans-serif`;
  for(const z of[g,b]){z.font=f;z.textAlign='center';z.textBaseline='middle';z.letterSpacing='6px'}const w2=g.measureText(s).width,k2=Math.min(1,mx/w2);
  for(const z of[g,b]){z.save();z.translate(x+LW/2+3,y+LH/2+10);z.scale(k2,1)}
  g.fillStyle='rgba(255,246,214,.75)';g.fillText(s,0,4);g.fillStyle=o?'#0d110f':k===2?'#2c0f02':k===3?'#101815':'#2b1802';g.fillText(s,0,0);b.shadowColor='#000';b.shadowBlur=5;b.fillStyle='#000';b.fillText(s,0,0);
  for(const z of[g,b]){z.restore();z.restore()}}
 labT.needsUpdate=labU.needsUpdate=true}

/* ---------- building it ---------- */
const lathe=(p,seg,back)=>{const g=new T3.LatheGeometry((back?p:p.slice().reverse()).map(a=>new T3.Vector2(a[0],a[1])),seg||160);g.rotateX(Math.PI/2);return g};// profile is [radius, height towards you]
function planar(g,r){const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/r/2+.5,p.getY(i)/r/2+.5);return g}
const mesh=(p,g,m,x=0,y=0,z=0,cast)=>{const o=new T3.Mesh(g,m);o.position.set(x,y,z);if(cast){o.castShadow=o.receiveShadow=true}p.add(o);return o};
// a soft dark patch under a part, where light cannot reach
let shT;const shM={},under=(p,w,h,x,y,z,o=.8)=>{if(!shT){const[c,g]=cvs(128);g.filter='blur(11px)';g.fillStyle='#000';g.fillRect(26,26,76,76);shT=tex(c)}const m=new T3.Mesh(new T3.PlaneGeometry(w*1.62,h*1.62),shM[o]||(shM[o]=new T3.MeshBasicMaterial({map:shT,transparent:true,opacity:o,depthWrite:false})));m.position.set(x,y,z);m.renderOrder=1;p.add(m);return m};
// join parts that never move against each other into one mesh per material: hundreds of draw calls become a few dozen
function join(list){let nv=0,ni=0;for(const[g]of list){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),I=new Uint32Array(ni),v=new T3.Vector3(),nm=new T3.Matrix3();let a=0,b=0;
 for(const[g,m]of list){const p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv,c=p.count;nm.getNormalMatrix(m);for(let i=0;i<c;i++){v.fromBufferAttribute(p,i).applyMatrix4(m).toArray(P,(a+i)*3);v.fromBufferAttribute(q,i).applyMatrix3(nm).normalize().toArray(N,(a+i)*3);if(u){U[(a+i)*2]=u.getX(i);U[(a+i)*2+1]=u.getY(i)}}const x=g.index,k=x?x.count:c;for(let i=0;i<k;i++)I[b+i]=a+(x?x.getX(i):i);a+=c;b+=k}
 const o=new T3.BufferGeometry();o.setAttribute('position',new T3.BufferAttribute(P,3));o.setAttribute('normal',new T3.BufferAttribute(N,3));o.setAttribute('uv',new T3.BufferAttribute(U,2));o.setIndex(new T3.BufferAttribute(I,1));return o}
function fuse(root,moving){root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert(),sets=new Map();(function walk(o){for(const c of o.children){if(moving.has(c))continue;if(c.isMesh&&!c.isInstancedMesh){const k=[c.material.uuid,c.castShadow,c.receiveShadow,c.renderOrder].join();sets.has(k)||sets.set(k,[]);sets.get(k).push(c)}walk(c)}})(root);
 for(const l of sets.values()){if(l.length<2)continue;const a=l[0],m=new T3.Mesh(join(l.map(o=>[o.geometry,inv.clone().multiply(o.matrixWorld)])),a.material);m.castShadow=a.castShadow;m.receiveShadow=a.receiveShadow;m.renderOrder=a.renderOrder;for(const o of l)o.removeFromParent();root.add(m)}}
const fine=m=>{m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=max(vec3(0.),diffuseColor.rgb+(texture2D(map,vMapUv*3.7+.31).rgb-texture2D(map,vMapUv*3.7+.31,5.).rgb)*.42+(texture2D(map,vMapUv.yx*9.1).rgb-texture2D(map,vMapUv.yx*9.1,4.).rgb)*.2);')};m.customProgramCacheKey=()=>'fine';return m};
function makeMats(){const M=o=>new T3.MeshStandardMaterial(o),P=o=>new T3.MeshPhysicalMaterial(o);
 mats={M,P,chrome:M({color:0xe9eeec,metalness:1,roughness:.1}),steel:M({color:0xaab3af,metalness:1,roughness:.3}),gun:M({color:0x4d5753,metalness:1,roughness:.36}),dark:M({color:0x20272a,metalness:1,roughness:.42}),brass:M({color:0xe3ad4c,metalness:1,roughness:.17}),brassB:M({color:0xc9933c,metalness:1,roughness:.36}),copper:M({color:0xd98a5e,metalness:1,roughness:.24}),gold:M({color:0xffcb5c,metalness:1,roughness:.27,envMapIntensity:1.5,emissive:0x8a5508,emissiveIntensity:.5}),black:M({color:0x0a0d0c,metalness:.5,roughness:.45}),
  lampOn:new T3.MeshBasicMaterial({color:new T3.Color(0xffc766).multiplyScalar(3.4)}),lampOff:M({color:0x2a2216,metalness:.6,roughness:.25})}}
function build(){makeMats();const{M,P,chrome,steel,gun,dark,brass,brassB,black}=mats;outside=new T3.Group();scene.add(outside);const rb=(...a)=>K.block(T3,...a);
 // wall of polished marble
 const wt=new T3.TextureLoader().load('marble.webp',()=>{need=true;kick()});wt.colorSpace=T3.SRGBColorSpace;wt.wrapS=wt.wrapT=T3.RepeatWrapping;wt.repeat.set(4.6,4.6);wt.offset.set(.13,.37);wt.anisotropy=8;mats.marbleT=wt;
 const ws=new T3.Shape();ws.moveTo(-15,-15);ws.lineTo(15,-15);ws.lineTo(15,15);ws.lineTo(-15,15);const hole=new T3.Path();hole.absarc(0,0,1.3,0,TAU,true);ws.holes.push(hole);const wg=new T3.ShapeGeometry(ws,64),wu=wg.attributes.uv,wp=wg.attributes.position;for(let i=0;i<wu.count;i++)wu.setXY(i,wp.getX(i)/30+.5,wp.getY(i)/30+.5);
 mats.marble=P({map:wt,metalness:0,specularIntensity:.6,roughness:.2,envMapIntensity:.3,color:0xb4c4bb});fine(mats.marble);const wall=mesh(outside,wg,mats.marble,0,0,-.12);wall.receiveShadow=true;
 {const[c,g]=cvs(512),q=g.createRadialGradient(256,256,130,256,256,254);q.addColorStop(0,'rgba(0,0,0,.95)');q.addColorStop(.28,'rgba(0,0,0,.8)');q.addColorStop(.6,'rgba(0,0,0,.28)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,512,512);const m=mesh(outside,planar(new T3.RingGeometry(1.3,2.4,96,1),2.4),new T3.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false}),.05,-.1,-.115);m.renderOrder=1}
 for(const[y,h]of[[1.9,.022],[1.955,.008]])mesh(outside,rb(30,h,.02,.002,.003,1),brass,0,-y,-.115);
 // frame: machined steps
 const fr=mesh(outside,planar(lathe([[1.115,-.9],[1.115,-.03],[1.122,-.012],[1.128,.026],[1.135,.034],[1.158,.034],[1.165,.028],[1.17,.0],[1.4,.0],[1.404,.03],[1.41,.044],[1.42,.05],[1.445,.05],[1.456,.044],[1.462,.03],[1.462,-.14]]),1.5),P({color:0x8d9995,metalness:1,roughness:.3,anisotropy:.8,anisotropyMap:K.brushed(T3,256,[])}));fr.receiveShadow=true;
 const rt=ringTex(),pl=mesh(outside,planar(new T3.RingGeometry(1.165,1.404,200,1),1.425),M({map:rt[0],bumpMap:rt[1],bumpScale:3,metalness:1,roughness:.3}),0,0,.006);pl.receiveShadow=true;
 const bead=new T3.SphereGeometry(.0085,10,8),mt=new T3.Matrix4(),bd=new T3.InstancedMesh(bead,brass,264);for(let i=0;i<264;i++){const r=i<120?1.181:1.388,t=i<120?i/120*TAU:(i-120)/144*TAU;mt.makeTranslation(Math.cos(t)*r,Math.sin(t)*r,.009);bd.setMatrixAt(i,mt)}outside.add(bd);
 // one stud for each point in the course
 {const col=mesh(outside,new T3.BufferGeometry(),brass);outside.remove(col);const cg=new T3.TorusGeometry(.0185,.0055,8,20),sg=new T3.SphereGeometry(.0145,16,10);st.col=new T3.InstancedMesh(cg,brass,barMax);ringLamps=new T3.InstancedMesh(sg,mats.lampOn,barMax);ringOff=new T3.InstancedMesh(sg,mats.lampOff,barMax);for(const o of[st.col,ringLamps,ringOff]){o.frustumCulled=false;outside.add(o)}studs()}
 // hinge posts
 for(const y of[-.62,.62]){under(outside,.4,.6,HX,y,-.11,.8);mesh(outside,rb(.24,.5,.05,.03,.012),gun,HX,y,-.09,1);for(const q of[-.2,.2])for(const e of[-.085,.085])mesh(outside,new T3.CylinderGeometry(.013,.014,.014,6).rotateX(Math.PI/2),brass,HX+e,y+q,-.06);mesh(outside,new T3.CylinderGeometry(.075,.075,.34,36),steel,HX,y,.02,1);for(const d of[-.19,.19])mesh(outside,new T3.CylinderGeometry(.088,.088,.03,36),brass,HX,y+d,.02,1);mesh(outside,new T3.SphereGeometry(.06,24,12),brass,HX,y+.21,.02)}
 // the doorway: polished steps with a lamp in the reveal
 const bt=boxesTex(),tube=mesh(outside,new T3.CylinderGeometry(1.1,1.1,1.0,96,1,true).rotateX(Math.PI/2),M({color:0xa88642,side:T3.BackSide,metalness:1,roughness:.32}),0,0,-.62);for(const z of[-.3,-.62,-.94])mesh(outside,new T3.TorusGeometry(1.095,.014,10,96),brass,0,0,z);bt.dispose();
 {const[c,g]=cvs(512),q=g.createRadialGradient(256,256,100,256,256,256);q.addColorStop(0,'rgba(255,190,80,0)');q.addColorStop(.12,'rgba(255,196,92,.12)');q.addColorStop(.2,'rgba(255,220,140,1)');q.addColorStop(.27,'rgba(255,190,80,.34)');q.addColorStop(.5,'rgba(255,170,60,.12)');q.addColorStop(1,'rgba(255,160,40,0)');g.fillStyle=q;g.fillRect(0,0,512,512);glow=new T3.Mesh(new T3.PlaneGeometry(4.4,4.4),new T3.MeshBasicMaterial({map:tex(c),transparent:true,blending:T3.AdditiveBlending,depthWrite:false,opacity:0}));glow.position.z=.03;outside.add(glow)}
 // the door, hung from the hinge
 door=new T3.Group();door.position.set(HX,0,0);outside.add(door);const D=new T3.Group();D.position.x=-HX;door.add(D);
 const rim=P({color:0xa3b1b3,map:spun(1024,236,2.2),metalness:1,roughness:.27,anisotropy:.85,anisotropyMap:K.brushed(T3,256,[])});
 mesh(D,planar(lathe([[0,-.5],[.86,-.5],[.86,-.42],[.95,-.42],[.95,-.28],[1.03,-.28],[1.03,-.12],[1.09,-.12],[1.095,-.11],[1.095,.02],[1.09,.034],[1.078,.044],[1.0,.05],[.992,.046],[.985,.03],[.80,.03],[.794,.044],[.786,.056],[.775,.06],[.0,.06]],160,true),1.1),rim,0,0,0,1);
 // the face: overlapping polished circles, the finish real bank doors have
 const sp=[];for(let r=.312,j=0;r<.70;r+=.0445,j++){const c=Math.round(TAU*r/.046);for(let i=0;i<c;i++){const t=(i+(j%2)*.5)/c*TAU;sp.push([Math.cos(t)*r/.752,Math.sin(t)*r/.752,.0365/.752])}}
 const face=mesh(D,planar(lathe([[.0,.075],[.735,.075],[.748,.07],[.752,.05]]),.752),P({color:0xa3b1b3,metalness:1,roughness:.25,anisotropy:1,anisotropyMap:K.brushed(T3,1536,sp,.95)}),0,0,0);face.receiveShadow=true;
 for(const[r,w]of[[.29,.006],[.716,.005]])mesh(D,new T3.TorusGeometry(r,w,8,160),brass,0,0,.076);
 mesh(D,lathe([[.752,.056],[.755,.072],[.762,.08],[.77,.08],[.777,.072],[.78,.056]]),brass,0,0,0,1);mesh(D,lathe([[1.0,.046],[1.004,.058],[1.01,.064],[1.018,.064],[1.024,.056],[1.028,.044]]),brass);
 for(const y of[-.62,.62])mesh(D,rb(.75,.16,.1,.02,.012),steel,-1.2,y,-.33,1);
 // bolts: a polished rod in two bored blocks
 const rodG=lathe([[0,-.155],[.036,-.155],[.043,-.148],[.043,.09],[.0405,.093],[.0405,.101],[.043,.104],[.043,.128],[.04,.131],[.04,.137],[.043,.14],[.043,.15],[.036,.16],[.03,.163],[0,.163]],40).rotateY(Math.PI/2),grG=rb(.082,.168,.104,.018,.009,4),capG=lathe([[.0,.004],[.0585,.004],[.0605,-.004],[.0605,-.02]],36).rotateY(Math.PI/2),clG=new T3.TorusGeometry(.0475,.0075,12,36).rotateY(Math.PI/2),scG=new T3.CylinderGeometry(.0125,.0135,.008,6).rotateX(Math.PI/2),wsG=new T3.CylinderGeometry(.018,.018,.003,24).rotateX(Math.PI/2),kG=rb(.066,.036,.07,.008,.006,3);
 for(let i=0;i<NB;i++){const g=new T3.Group();g.rotation.z=ang(i);D.add(g);const rod=new T3.Group();const r=mesh(rod,rodG,chrome,1.01,0,0,1);r.receiveShadow=false;rod.position.z=.088;g.add(rod);bolts.push(rod);
  for(const x of[.835,.962]){under(g,.082,.168,x,0,.0335,.95);mesh(g,grG,gun,x,0,.078,1);for(const y of[-.064,.064]){mesh(g,wsG,steel,x,y,.1315);mesh(g,scG,brass,x,y,.136).rotation.z=(i*7+x*31+y*9)}mesh(g,clG,brass,x+(x<.9?-.043:.043),0,.088)}
  const kg=new T3.Group();kg.rotation.z=ang(i);for(const s of[-1,1])mesh(kg,kG,brassB,1.147,s*.067,.045,1);outside.add(kg)}
 // wheel
 wheel=new T3.Group();wheel.position.z=.2;wheel.scale.setScalar(.75);D.add(wheel);mesh(wheel,lathe([[.0,.082],[.03,.081],[.05,.074],[.058,.062],[.06,.052],[.066,.05],[.082,.046],[.09,.036],[.094,.012],[.104,.004],[.112,-.008],[.116,-.05],[.135,-.13]],64),brass,0,0,0,1);mesh(wheel,new T3.TorusGeometry(.3,.023,24,128),chrome,0,0,0,1);for(const s of[-1,1])mesh(wheel,new T3.TorusGeometry(.3,.0045,8,128),brass,0,0,s*.0225);
 under(D,.36,.36,0,0,.077,.9);
 const spG=lathe([[.0,0],[.024,0],[.02,.02],[.0145,.05],[.0135,.13],[.0155,.19],[.021,.215],[.021,.235]],24).rotateY(Math.PI/2),hG=lathe([[.0,0],[.03,0],[.034,.012],[.03,.026],[.019,.034],[.017,.046],[.0225,.07],[.025,.1],[.0225,.136],[.017,.154],[.02,.158],[.0275,.168],[.0305,.184],[.0265,.2],[.014,.211],[0,.214]],28).rotateY(Math.PI/2);
 for(let k=0;k<5;k++){const g=new T3.Group();g.rotation.z=k*TAU/5+Math.PI/2;mesh(g,spG,chrome,.07,0,0,1);mesh(g,hG,brass,.284,0,0,1);wheel.add(g)}
 // combination dial
 {const g=new T3.Group();g.position.set(0,.538,.075);D.add(g);const base=new T3.Mesh(lathe([[.0,.02],[.142,.02],[.15,.012],[.152,0]],64),black);g.add(base);const ring=new T3.Mesh(lathe([[.142,.018],[.146,.034],[.156,.034],[.162,.018],[.163,0]],64),brass);g.add(ring);
  const[c,x]=cvs(1024),face=()=>{x.setTransform(1,0,0,1,0,0);x.fillStyle='#0c100e';x.fillRect(0,0,1024,1024);x.translate(512,512);const q=x.createRadialGradient(-150,-190,30,0,0,512);q.addColorStop(0,'#2a332f');q.addColorStop(1,'#0a0d0c');x.fillStyle=q;x.beginPath();x.arc(0,0,510,0,TAU);x.fill();x.strokeStyle='#f4ecd4';x.fillStyle='#f8f1dc';x.textAlign='center';x.textBaseline='middle';x.font='700 66px "Big Shoulders",sans-serif';for(let i=0;i<100;i++){x.save();x.rotate(i/100*TAU);const L=i%10===0?64:i%5===0?48:30;x.lineWidth=i%10===0?7:i%5===0?5:3;x.beginPath();x.moveTo(0,-500);x.lineTo(0,-500+L);x.stroke();if(i%10===0)x.fillText(String(i),0,-388);x.restore()}
  x.strokeStyle='rgba(216,166,72,.8)';x.lineWidth=4;x.beginPath();x.arc(0,0,322,0,TAU);x.stroke()};face();const t=tex(c);redraw=()=>{face();t.needsUpdate=true};t.anisotropy=8;dial=new T3.Group();g.add(dial);const dm=M({map:t,metalness:.25,roughness:.42,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.18});const dk=new T3.Mesh(new T3.CircleGeometry(.14,80),dm);dk.position.z=.026;dial.add(dk);
  const kn=new T3.Mesh(lathe([[.0,.085],[.036,.085],[.044,.078],[.048,.03],[.056,.026],[.058,.02]],48),chrome);dial.add(kn);for(let i=0;i<22;i++){const r=new T3.Mesh(new T3.BoxGeometry(.004,.004,.044),dark);r.position.set(Math.cos(i/22*TAU)*.0475,Math.sin(i/22*TAU)*.0475,.054);dial.add(r)}
  const pt=new T3.Mesh(new T3.ConeGeometry(.011,.026,3),M({color:0xc22a2f,metalness:.3,roughness:.4,emissive:0x8a1015,emissiveIntensity:.5}));pt.rotation.z=Math.PI;pt.position.set(0,.166,.04);g.add(pt)}
 // time lock behind glass
 {const g=new T3.Group();g.position.set(0,-.538,.076);D.add(g);const w=new T3.Mesh(new T3.CircleGeometry(.142,48),new T3.MeshBasicMaterial({map:(()=>{const[c,x]=cvs(256),q=x.createRadialGradient(100,90,8,128,128,150);q.addColorStop(0,'#c98a2e');q.addColorStop(.45,'#6d420f');q.addColorStop(1,'#1c0f03');x.fillStyle=q;x.fillRect(0,0,256,256);return tex(c)})()}));g.add(w);const r=new T3.Mesh(lathe([[.138,.02],[.143,.045],[.157,.045],[.165,.02],[.166,-.01]],64),brass);g.add(r);
  const cog=(R,t,z,x,y,m,sp)=>{const s=new T3.Shape();for(let i=0;i<t*4;i++){const a=i/(t*4)*TAU,rr=i%4<2?R:R*.86;i?s.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):s.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}for(let k=0;k<5;k++){const h=new T3.Path(),a=k/5*TAU;h.absarc(Math.cos(a)*R*.5,Math.sin(a)*R*.5,R*.19,0,TAU,true);s.holes.push(h)}const o=new T3.Mesh(new T3.ExtrudeGeometry(s,{depth:.008,bevelEnabled:false,curveSegments:10}),m);o.position.set(x,y,z);g.add(o);const p=new T3.Mesh(new T3.CylinderGeometry(R*.1,R*.1,.018,12).rotateX(Math.PI/2),chrome);p.position.set(x,y,z+.006);g.add(p);gears.push([o,sp])};
  const gb=M({color:0xffd070,metalness:.75,roughness:.3,emissive:0x8a5510,emissiveIntensity:.55}),gs=M({color:0xe9efec,metalness:.7,roughness:.28,emissive:0x59605c,emissiveIntensity:.5});cog(.074,30,.004,-.048,.03,gb,.16);cog(.05,20,.014,.062,.052,gs,-.24);cog(.044,18,.004,.045,-.045,gb,.27);cog(.032,13,.014,-.03,-.082,gs,-.37);cog(.022,9,.022,.005,.005,gb,.54);
  const gl=new T3.Mesh(new T3.CircleGeometry(.139,48),new T3.MeshPhysicalMaterial({color:0xffffff,metalness:0,roughness:.04,transparent:true,opacity:.05,envMapIntensity:.7}));gl.position.z=.036;g.add(gl)}
 // screws on the face
 for(let i=0;i<8;i++){const t=(i+.5)/8*TAU;if(Math.abs(Math.sin(t))>.95)continue;const x=Math.cos(t)*.688,y=Math.sin(t)*.688;mesh(D,wsG,brass,x,y,.0765);mesh(D,scG,chrome,x,y,.081).rotation.z=i*2.1}
 fuse(wheel,new Set());fuse(dial,new Set());fuse(D,new Set([...bolts,wheel,dial,...gears.map(g=>g[0])]));fuse(outside,new Set([door]));
 // light outside
 key=new T3.DirectionalLight(0xfff0d4,2.9);key.position.set(-2.4,3.4,5.2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=4;key.shadow.bias=-.0005;key.shadow.normalBias=.01;key.shadow.autoUpdate=false;scene.add(key,key.target);
 const f=new T3.DirectionalLight(0xbfe0d2,.35);f.position.set(4,-1.5,4);scene.add(f);roomLights.fill=f;frustum(0);
 // names
 labC=cvs(LC*LW*LS,8*LH*LS);labB=cvs(LC*LW,8*LH);labC[1].scale(LS,LS);labT=tex(labC[0]);labU=tex(labB[0],false);
 spot=new T3.SpotLight(0xffe6bd,0,14,.95,.7,1.4);spot.castShadow=true;spot.shadow.mapSize.set(2048,2048);spot.shadow.bias=-.0008;spot.shadow.normalBias=.012;spot.shadow.radius=5;spot.shadow.autoUpdate=false;scene.add(spot,spot.target);
 boxLight=new T3.PointLight(0xffc979,0,2.6,1.5);scene.add(boxLight);
 // dust in the air
 {const N=130,p=new Float32Array(N*3);for(let i=0;i<N;i++){p[i*3]=(rnd()-.5)*4.6;p[i*3+1]=(rnd()-.5)*4;p[i*3+2]=ZB+.6+rnd()*4.4}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));const[c,x]=cvs(32),q=x.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'rgba(255,236,190,1)');q.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=q;x.fillRect(0,0,32,32);dust=new T3.Points(g,new T3.PointsMaterial({map:tex(c),size:.022,transparent:true,opacity:.5,depthWrite:false,blending:T3.AdditiveBlending}));scene.add(dust)}}
// tight shadows while the door is shut, widening little by little as it swings
function frustum(k){const s=key.shadow.camera;s.left=mix(-1.75,-6,k);s.right=mix(1.75,2.6,k);s.top=mix(1.75,3,k);s.bottom=mix(-1.75,-6,k);s.near=1;s.far=10;s.updateProjectionMatrix();key.shadow.needsUpdate=true}
function studs(){if(!ringLamps)return;const N=Math.max(1,off.length?st.pts.reduce((a,b,i)=>a+(off[i]?0:b),0):barMax),k=Math.min(N,Math.round(st.shown||0)),m=new T3.Matrix4();let a=0,b=0;for(let i=0;i<N;i++){const t=Math.PI/2-i/N*TAU;m.makeTranslation(Math.cos(t)*1.285,Math.sin(t)*1.285,.012);st.col.setMatrixAt(i,m);if(i<k)ringLamps.setMatrixAt(a++,m);else ringOff.setMatrixAt(b++,m)}st.col.count=N;ringLamps.count=a;ringOff.count=b;for(const o of[st.col,ringLamps,ringOff])o.instanceMatrix.needsUpdate=true}

/* ---------- the room ---------- */
let RM={};
function buildRoom(kind){lay=kind;if(room){scene.remove(room);room.traverse(o=>{if(o.geometry)o.geometry.dispose()})}room=new T3.Group();scene.add(room);boxes=[];strips=[];
 const{M,P,chrome,steel,gun,dark,brass,brassB,copper}=mats,rb=(...a)=>K.block(T3,...a),wideR=kind==='wide',cols=wideR?5:3,rows=wideR?3:5,BW=1,BH=.74,gw=cols*BW,gh=rows*BH,yc=wideR?.2:.32,hw=gw/2+(wideR?.62:.3),top=yc+gh/2+(wideR?.74:.86),bot=yc-gh/2-(wideR?1.0:1.15);
 RM={cols,rows,BW,BH,gw,gh,yc,hw,top,bot};
 const depth=-ZB-1.05,zc=ZB+depth/2;
 // floor, ceiling, back wall
 const ft=mats.marbleT.clone();ft.repeat.set(1,1);ft.offset.set(.21,.33);ft.needsUpdate=true;const fl=mesh(room,new T3.PlaneGeometry(hw*2,depth).rotateX(-Math.PI/2),fine(P({map:ft,metalness:0,specularIntensity:.22,color:0x8fa197,roughness:.12,envMapIntensity:.55})),0,bot,zc);fl.receiveShadow=true;
 mesh(room,rb(hw*2,.05,.03,.004,.006,2),brass,0,bot+.03,ZB+.16);mesh(room,rb(hw*2,.012,.03,.003,.003,1),brass,0,bot+.075,ZB+.16);
 mesh(room,new T3.PlaneGeometry(hw*2,depth).rotateX(Math.PI/2),M({color:0x26302b,metalness:.7,roughness:.45}),0,top,zc);
 const bw=mesh(room,new T3.PlaneGeometry(hw*2,top-bot),P({map:ft,metalness:0,specularIntensity:.22,roughness:.2,envMapIntensity:.5}),0,(top+bot)/2,ZB-.52);bw.receiveShadow=true;
 // surround of the box wall: marble skirting above, below and beside it
 const sm2=fine(P({map:ft,metalness:0,specularIntensity:.22,color:0xaebfb5,roughness:.55,envMapIntensity:.4}));const sur=(w,h,x,y)=>{if(w<=0||h<=0)return;const o=mesh(room,new T3.PlaneGeometry(w,h),sm2,x,y,ZB+.06);const u=o.geometry.attributes.uv,p=o.geometry.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,(p.getX(i)+x)/5+.5,(p.getY(i)+y)/5+.5);o.receiveShadow=true};
 const e=.05;sur(hw*2,top-(yc+gh/2)-e,0,(top+yc+gh/2+e)/2);sur(hw*2,yc-gh/2-e-bot,0,(bot+yc-gh/2-e)/2);for(const s of[-1,1])sur(hw-gw/2-e,gh+2*e,s*(hw+gw/2+e)/2,yc);
 // the steel grid that holds the boxes, with a brass moulding round it
 const hb=rb(gw+.1,.058,.16,.006,.008,3),vb=rb(.058,gh+.1,.158,.006,.008,3);for(let r=0;r<=rows;r++)mesh(room,hb,gun,0,yc-gh/2+r*BH,ZB+.02,1);for(let c=0;c<=cols;c++)mesh(room,vb,gun,-gw/2+c*BW,yc,ZB+.02,1);
 const O=.075;for(const s of[-1,1]){mesh(room,rb(gw+.26,.05,.13,.008,.018,5),brass,0,yc+s*(gh/2+O),ZB+.1,1);mesh(room,rb(.05,gh+.2,.13,.008,.018,5),brass,s*(gw/2+O),yc,ZB+.1,1)}
 // the boxes
 const cav=M({color:0x0a4632,roughness:.85,metalness:.05,side:T3.BackSide}),dw=BW-.075,dh=BH-.075,dG=rb(dw,dh,.075,.02,.016,5),pw=dw-.13,ph=pw*LH/LW,mo=(()=>{const s=new T3.Shape(),a=dw/2-.035,b=dh/2-.035;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();const h=new T3.Path(),c=a-.02,d=b-.02;h.moveTo(-c,-d);h.lineTo(-c,d);h.lineTo(c,d);h.lineTo(c,-d);h.closePath();s.holes.push(h);const g=new T3.ExtrudeGeometry(s,{depth:.004,bevelEnabled:true,bevelSize:.006,bevelThickness:.007,bevelSegments:3});return g})(),
  knG=lathe([[0,.05],[.03,.05],[.036,.045],[.038,.03],[.041,.012],[.052,.008],[.055,0]],40),scG=new T3.CylinderGeometry(.011,.011,.006,20).rotateX(Math.PI/2),lmG=new T3.SphereGeometry(.0165,16,10),lcG=new T3.TorusGeometry(.021,.0055,8,20),khG=lathe([[0,.012],[.026,.012],[.031,.006],[.032,0]],28),slG=rb(.007,.03,.004,.002,.0008,1),hiG=new T3.CylinderGeometry(.014,.014,.13,16);
 const grain=(()=>{const[c,g]=cvs(256);g.fillStyle='#e9e9e9';g.fillRect(0,0,256,256);for(let y=0;y<256;y++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rnd()*.16})`;g.fillRect(0,y,256,1)}const t=tex(c);t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(1,1.6);return t})();const fin={3:P({map:grain,color:0xe6b24e,metalness:1,roughness:.3,anisotropy:.7}),2:P({map:grain,color:0xe0946a,metalness:1,roughness:.3,anisotropy:.7}),1:P({map:grain,color:0xb9c6c4,metalness:1,roughness:.28,anisotropy:.7}),0:P({color:0x3b4440,metalness:1,roughness:.45})};mats.fin=fin;
 const labM=M({map:labT,bumpMap:labU,bumpScale:1.1,metalness:.9,roughness:.36});
 // Unit 3 fills three columns, Unit 2 two. On a phone Unit 2 goes underneath
 const u3=[],u2=[];for(let i=0;i<n;i++)(kinds[i]===3?u3:u2).push(i);u2.push(n);
 const cell=wideR?(k,j)=>k===3?[j%3,j/3|0]:[3+j%2,j/2|0]:(k,j)=>[j%3,(j/3|0)+(k===3?0:3)];
 const put=(i,k,j)=>{const[c,r]=cell(k,j),x=-gw/2+(c+.5)*BW,y=yc+gh/2-(r+.5)*BH,g=new T3.Group();g.position.set(x,y,ZB+.06);room.add(g);const cm=mesh(g,new T3.BoxGeometry(BW-.06,BH-.06,.56),cav,0,0,-.29);cm.receiveShadow=true;
  const hg=new T3.Group();hg.position.set(-dw/2,0,.035);g.add(hg);const d=new T3.Group();d.position.x=dw/2;hg.add(d);const body=mesh(d,dG,fin[3],0,0,0,1);mesh(d,mo,brass,0,0,.036);
  const lb=new T3.PlaneGeometry(pw,ph),u=lb.attributes.uv,ax=i%LC,ay=i/LC|0;for(let q=0;q<4;q++)u.setXY(q,(ax+u.getX(q))/LC,1-(ay+1-u.getY(q))/8);const ly=dh*.115;mesh(d,rb(pw+.03,ph+.03,.016,.01,.005,3),i===n?steel:kinds[i]===2?copper:brass,0,ly,.041);mesh(d,lb,labM,0,ly,.0497);for(const sx of[-1,1])for(const sy of[-1,1])mesh(d,scG,chrome,sx*(dw/2-.03),sy*(dh/2-.03),.039);
  const by=-dh/2+.105;const kn=mesh(d,knG,chrome,dw/2-.13,by,.037,1);mesh(d,khG,brass,dw/2-.235,by,.037);mesh(d,slG,mats.black,dw/2-.235,by,.05);for(const s of[-1,1])mesh(hg,hiG,steel,-.004,s*dh*.3,.03);
  const lamps=[];const N=i===n?0:st.pts[i]||0;for(let q=0;q<N;q++){const X=-dw/2+.1+q*Math.min(.068,(dw-.46)/Math.max(1,N-1));mesh(d,lcG,brass,X,by,.04);lamps.push([lmG,new T3.Matrix4().makeTranslation(X,by,.044)])}const lit=mesh(d,new T3.BufferGeometry(),mats.lampOn),dim=mesh(d,new T3.BufferGeometry(),mats.lampOff);fuse(hg,new Set([body,lit,dim]));
  boxes[i]={g,hg,d,body,lamps,lit,dim,lk:-1,x,y,open:0,to:0,prop:null}};
 u3.forEach((i,j)=>put(i,3,j));u2.forEach((i,j)=>put(i,2,j));
 // side walls of small boxes
 const sG=rb(.46,.3,.05,.012,.01,2),sk=lathe([[0,.03],[.016,.03],[.02,.02],[.02,0]],16),sn=Math.floor(depth/.5),sr=Math.floor((top-bot-.2)/.34),cnt=sn*sr*2,sideM=M({color:0xe0b064,metalness:1,roughness:.42,envMapIntensity:1.9,emissive:0x3a2406,emissiveIntensity:.5}),A=new T3.InstancedMesh(sG,sideM,cnt),B=new T3.InstancedMesh(sk,chrome,cnt),q=new T3.Quaternion(),m4=new T3.Matrix4(),v1=new T3.Vector3(1,1,1),col=new T3.Color();let z=0;for(const s of[-1,1]){q.setFromAxisAngle(new T3.Vector3(0,1,0),-s*Math.PI/2);mesh(room,new T3.PlaneGeometry(depth,top-bot).rotateY(-s*Math.PI/2),dark,s*hw,(top+bot)/2,zc);for(let a=0;a<sn;a++)for(let b=0;b<sr;b++){const Z=ZB+.42+a*.5,Y=bot+.3+b*.34;m4.compose(new T3.Vector3(s*(hw-.03),Y,Z),q,v1);A.setMatrixAt(z,m4);const h=rnd();A.setColorAt(z,col.setRGB(.72+h*.4,.72+h*.38,.72+h*.36));m4.compose(new T3.Vector3(s*(hw-.055),Y,Z-.13),q,v1);B.setMatrixAt(z,m4);z++}}A.count=B.count=z;A.castShadow=A.receiveShadow=true;room.add(A,B);
 // lamps in the ceiling, and a cornice
 const lm=new T3.MeshBasicMaterial({color:new T3.Color(0xffe2ae).multiplyScalar(5)});for(const X of wideR?[-1.5,1.5]:[-.8,.8]){strips.push(mesh(room,rb(.1,.03,depth-.7,.01,.006,2),lm,X,top-.03,zc));for(const s of[-1,1])mesh(room,rb(.018,.05,depth-.6,.004,.004,1),brass,X+s*.07,top-.03,zc)}
 mesh(room,rb(hw*2,.09,.12,.01,.02,4),brass,0,top-.05,ZB+.12);for(const Z of[ZB+1.7,ZB+3.4])mesh(room,rb(hw*2,.12,.14,.01,.02,4),gun,0,top-.06,Z);
 // gold bars, one for each point learned, along the foot of the wall
 const sh=new T3.Shape();sh.moveTo(-.078,0);sh.lineTo(.078,0);sh.lineTo(.058,.062);sh.lineTo(-.058,.062);const bg=new T3.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:3});bg.translate(0,.006,-.15);const bs=wideR?1:.82,rowN=[16,15,13,9],shy=yc-gh/2-(wideR?.52:.46);RM.shy=shy;bars=new T3.InstancedMesh(bg,mats.gold,barMax);let k=0;for(let r=0;r<rowN.length&&k<barMax;r++)for(let c=0;c<rowN[r]&&k<barMax;c++){const X=(c%2?1:-1)*Math.ceil(c/2);q.setFromAxisAngle(new T3.Vector3(0,1,0),(rnd()-.5)*.09);m4.compose(new T3.Vector3((X+(r%2?.5:0))*.184*bs,shy+.03+r*.076*bs,ZB+.3),q,new T3.Vector3(bs,bs,bs));bars.setMatrixAt(k++,m4)}bars.frustumCulled=false;bars.castShadow=bars.receiveShadow=true;room.add(bars);
 mesh(room,rb(wideR?3.5:2.85,.05,.46,.01,.014,3),brass,0,shy,ZB+.28,1);mesh(room,rb(wideR?3.4:2.75,.05,.4,.01,.012,3),gun,0,shy-.045,ZB+.25,1);for(const s of[-1,1])mesh(room,rb(.06,.17,.3,.01,.012,3),brass,s*(wideR?1.45:1.15),shy-.14,ZB+.2,1);
 spot.position.set(-hw*.45,top+.9,ZB+3.6);spot.target.position.set(.15,yc-.35,ZB);fuse(room,new Set(boxes.map(b=>b.hg)));warmed=false;later();labels();paint();spotOld=true}
// colour of each door and its lamps, from what is learned
function paint(){if(!room)return;boxes.forEach((b,i)=>{b.body.material=mats.fin[i===n?1:off[i]?0:kinds[i]];const k=off[i]?0:Math.round((have[i]||0)*b.lamps.length);if(k!==b.lk){b.lk=k;for(const[m,l]of[[b.lit,b.lamps.slice(0,k)],[b.dim,b.lamps.slice(k)]]){m.visible=l.length>0;if(m.visible){m.geometry.dispose();m.geometry=join(l)}}}});bars.count=Math.round(st.shown||0);spotOld=true}

/* ---------- state ---------- */
const total=()=>{let a=0,b=0;for(let i=0;i<n;i++)if(!off[i]){a+=(have[i]||0)*st.pts[i];b+=st.pts[i]}return b?a/b:0};
function set(o){if(o.names)names=o.names;if(o.kinds)kinds=o.kinds;if(o.pts)st.pts=o.pts;if(o.have)have=o.have.slice();const sw=o.off&&o.off.join()!==off.join();if(o.off)off=o.off.slice();if(dead||!ren)return;if(sw)labels();paint();studs();need=true;kick()}
function hotTo(i){if(hot===i)return;hot=i;if(dead||!ren)return;boxes.forEach((b,j)=>b.to=j===st.sel?1:j===i?.16:0);need=true;busy=Math.max(busy,.8);kick()}
// open one box and bring out what is inside. -1 shuts them all
function select(i){if(dead||!ren||st.sel===i)return;st.sel=i;boxes.forEach((b,j)=>b.to=j===i?1:0);if(i>=0&&i<=n){prop(i);const b=boxes[i];boxLight.position.set(b.x,b.y+.1,ZB+.35)}spotOld=true;busy=2;need=true;kick()}
function prop(i){const b=boxes[i];if(!b||b.prop||!window.Props)return;const g=new T3.Group();const o=window.Props.make(T3,K,mats,i);g.add(o);o.traverse(x=>{if(x.isMesh)x.castShadow=x.receiveShadow=true});b.g.add(g);b.prop=g;b.obj=o}
const soft=x=>{x=cl(x,0,1);return x*x*x*(x*(6*x-15)+10)};
function step(dt){st.t+=dt;const k=1-Math.exp(-dt*3.2);let mv=0;const go=(o,key,to,r)=>{const d=to-o[key];o[key]+=d*r;mv=Math.max(mv,Math.abs(d))};
 // wheel turns freely, then slows
 st.wheel+=st.vw*dt;st.vw*=Math.exp(-dt*(st.held?6:.85));if(Math.abs(st.vw)<.02)st.vw=0;if(st.vw)mv=1;
 // going in and out: p runs from 0 (door shut) to 1 (standing in the room)
 let tgt=st.pT;if(st.play>0){st.play-=dt;tgt=Math.max(tgt,.5);mv=1}
 if(st.p!==tgt){const sp=tgt>st.p?1/2.9:-1/1.7;st.p=sp>0?Math.min(tgt,st.p+sp*dt):Math.max(tgt,st.p+sp*dt);mv=1;if(sp>0&&st.p<.3&&st.vw>-6.5)st.vw+=(-6.5-st.vw)*(1-Math.exp(-dt*6))}
 if(st.fade>0){st.fade=Math.max(0,st.fade-dt*4.2);mv=1}
 const o=sm(0,.2,st.p),A=soft((st.p-.14)/.53);for(let i=0;i<NB;i++)st.bolt[i]=cl(sm(0,1,o*1.5-(i/NB)*.5),0,1);
 st.vn+=(-st.nudge*38-st.vn*7)*dt;st.nudge+=st.vn*dt;if(Math.abs(st.nudge)+Math.abs(st.vn)>.001)mv=Math.max(mv,.1);st.ang=A*1.94;st.pull=.17*sm(.13,.28,st.p);go(st,'lean',st.leanT,1-Math.exp(-dt*7));
 for(const[S,G]of[[shot,goal],[ins,insG]])for(const a of['x','y','s','cx','cy']){const d=G[a]-S[a];if(Math.abs(d)>(a==='x'||a==='y'?.0005:.05)){S[a]+=d*(1-Math.exp(-dt*4.6));mv=1}else S[a]=G[a]}
 for(const b of boxes){const d=b.to-b.open;if(Math.abs(d)>.001){b.open+=d*(1-Math.exp(-dt*(d>0?3.4:7)));mv=1;b.mv=1}else{b.open=b.to;if(b.mv){b.mv=0;spotOld=true}}}
 for(const a of['x','y']){const d=eye['t'+a]-eye[a];if(Math.abs(d)>.002){eye[a]+=d*(1-Math.exp(-dt*3));mv=Math.max(mv,.05)}}
 if(busy>0){busy-=dt;mv=Math.max(mv,.05)}return mv>.0015}
const flyOf=p=>soft((p-.37)/.63);
function pose(){const p=total(),u=flyOf(st.p);door.rotation.y=-(st.ang+Math.max(0,st.lean)*.2+Math.max(-.01,st.nudge));door.position.z=st.pull+Math.max(0,st.lean)*.02;wheel.rotation.z=st.wheel;dial.rotation.z=st.dial;for(let i=0;i<NB;i++)bolts[i].position.x=-.15*st.bolt[i];gears.forEach(([o,s])=>o.rotation.z=st.t*s);
 const pk=[st.ang,st.pull,st.lean,st.nudge,st.wheel,st.bolt[0],st.bolt[NB-1]].map(x=>x.toFixed(3)).join();if(pk!==poseKey){poseKey=pk;frustum(sm(0,.7,st.ang+Math.max(0,st.lean)*.2))}
 const op=sm(0,.9,st.ang);glow.material.opacity=(Math.max(p*.5+(p>0?.08:0),sm(.12,.3,st.p))*(.62+.05*Math.sin(st.t*1.3)))*(1-op);
 const inn=sm(.12,.5,st.p);key.intensity=2.9*(1-u);roomLights.fill.intensity=.35*(1-u*.4);spot.intensity=inn*12;outside.visible=u<.995;room.visible=st.p>.1;if(room.visible&&spotOld){spotOld=false;spot.shadow.needsUpdate=true}dust.visible=u>.4;
 if(room.visible){let sel=0;boxes.forEach((b,i)=>{b.hg.rotation.y=-b.open*1.95;if(b.prop){const q=sm(.25,1,b.open);b.prop.visible=q>.01;const s=.60*q;b.prop.scale.setScalar(Math.max(.001,s));b.prop.position.set(0,-.02+Math.sin(st.t*.9)*.012,mix(-.3,.42,q));b.prop.rotation.y=Math.sin(st.t*.42)*.42+(1-q)*2.4;b.prop.rotation.x=.12;sel=Math.max(sel,q)}else sel=Math.max(sel,b.open*.6)});boxLight.intensity=sel*1.6;if(hot>=0&&st.sel<0&&boxes[hot]){boxLight.position.set(boxes[hot].x,boxes[hot].y,ZB-.1)}dust.position.y=Math.sin(st.t*.1)*.2;dust.position.x=Math.sin(st.t*.07)*.25}}
/* outside, a long lens. Inside, a wide one. Going through the door blends the two */
const FI=()=>lay==='wide'?.42:.6;
function camera(){const D=9,u=flyOf(st.p),t0=H/shot.s/2/D,t1=FI(),d1=H/2/ins.s/t1,px=eye.x*mix(.42,.3,u),py=eye.y*mix(.3,.2,u);const tn=Math.exp(mix(Math.log(t0),Math.log(t1),u)),z=mix(D,ZB+.1+d1,u),x=mix(shot.x,ins.x,u),y=mix(shot.y,ins.y,u),cx=mix(shot.cx,ins.cx,u),cy=mix(shot.cy,ins.cy,u);
 cam.fov=2*Math.atan(tn)*180/Math.PI;cam.aspect=W/H;cam.near=Math.max(.05,(z-3.2)*.35);cam.position.set(x+px,y+py,z);cam.lookAt(x,y,z-mix(D,d1+.1,u));cam.setViewOffset(W,H,W/2-cx,H/2-cy,W,H);cam.updateProjectionMatrix()}
/* ---------- the picture: glow, film grain and a soft edge, over the whole frame ---------- */
function makePost(){const gl=ren.getContext();if(!ren.capabilities.isWebGL2||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;
 const o={type:T3.HalfFloatType,depthBuffer:false},main=new T3.WebGLRenderTarget(4,4,{type:T3.HalfFloatType,samples:4}),quick=new T3.WebGLRenderTarget(4,4,{type:T3.HalfFloatType,samples:4}),R=[];for(let i=0;i<3;i++)R.push([new T3.WebGLRenderTarget(4,4,o),new T3.WebGLRenderTarget(4,4,o)]);
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const V='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',S=(f,u)=>new T3.ShaderMaterial({vertexShader:V,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});
 const down=S('varying vec2 v;uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*p;vec3 s=min(texture2D(t,v+o).rgb,vec3(14.));float l=max(s.r,max(s.g,s.b));c+=k>0.?s*smoothstep(k,k*2.4,l):s;}gl_FragColor=vec4(c*.25,1.);}',{t:{value:null},p:{value:new T3.Vector2()},k:{value:0}});
 const blur=S('varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.2042;c+=(texture2D(t,v+d*1.407).rgb+texture2D(t,v-d*1.407).rgb)*.3045;c+=(texture2D(t,v+d*3.294).rgb+texture2D(t,v-d*3.294).rgb)*.0934;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new T3.Vector2()}});
 const mixM=S('varying vec2 v;uniform sampler2D t,a,b,c;uniform float n,f;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 s=texture2D(t,v).rgb;s+=texture2D(a,v).rgb*.16+texture2D(b,v).rgb*.16+texture2D(c,v).rgb*.2;vec2 q=v-.5;s*=mix(1.,smoothstep(.95,.25,length(q)),.5);s*=1.-f;gl_FragColor=vec4(s,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb+=(h(gl_FragCoord.xy+n)-.5)*.022;}',{t:{value:main.texture},a:{value:R[0][0].texture},b:{value:R[1][0].texture},c:{value:R[2][0].texture},n:{value:0},f:{value:0}});
 const q=new T3.Mesh(g,down);q.frustumCulled=false;const s2=new T3.Scene();s2.add(q);const c2=new T3.Camera(),run=(m,t)=>{q.material=m;ren.setRenderTarget(t);ren.render(s2,c2)};
 return{main,quick,size(w,h){w=Math.max(4,w|0);h=Math.max(4,h|0);if(w*h>2.6e6!==main.samples<4){main.dispose();main.samples=w*h>2.6e6?2:4}main.setSize(w,h);const k=Math.min(1,Math.min(qk,Math.sqrt(2.6e6/(W*H)))/dpr);quick.setSize(w*k|0,h*k|0);const f=Math.min(1,2/dpr);w=w*f|0;h=h*f|0;R.forEach((r,i)=>r.forEach(t=>t.setSize(Math.max(2,w>>(i*2>>0)+2),Math.max(2,h>>(i*2)+2))))},
  draw(to){const m=moving()?quick:main;ren.setRenderTarget(m);ren.render(scene,cam);if(to)return;mixM.uniforms.t.value=m.texture;let src=m;R.forEach((r,i)=>{down.uniforms.t.value=src.texture;down.uniforms.p.value.set(1/src.width,1/src.height);down.uniforms.k.value=i?0:1.05;run(down,r[0]);for(const x of[1,1.9]){blur.uniforms.t.value=r[0].texture;blur.uniforms.d.value.set(x/r[0].width,0);run(blur,r[1]);blur.uniforms.t.value=r[1].texture;blur.uniforms.d.value.set(0,x/r[0].height);run(blur,r[0])}src=r[0]});mixM.uniforms.n.value=quiet?0:st.t*60%97;mixM.uniforms.f.value=Math.sin(Math.min(1,st.fade)*Math.PI/2);run(mixM,null)}}}
/* sharpness: a still picture is always drawn at the full resolution of the screen, and never under 1480 lines. Only while things travel is it drawn a little lower, by as much as the device needs */
const walking=()=>st.p!==st.pT&&st.p>0&&st.p<1,far=(a,b)=>Math.abs(a.x-b.x)*b.s+Math.abs(a.y-b.y)*b.s+Math.abs(a.cx-b.cx)+Math.abs(a.cy-b.cy)>4||Math.abs(a.s/b.s-1)>.012,moving=()=>walking()||(st.p<1&&far(shot,goal))||(st.p>0&&far(ins,insG))||boxes.some(b=>Math.abs(b.to-b.open)>.03);
let qk=2,safe=false,weak=false,heavy=0;try{qk=+localStorage['cracked-it-q2']||2;weak=!!localStorage['cracked-it-weak']}catch(e){}
let noGpu=false;// noGpu: no graphics chip, so nothing beyond the screen's own resolution. weak: even that was too much at rest
const sharp=()=>{const d=window.devicePixelRatio||1,k=weak?Math.min(d,2):Math.min(3,Math.max(d,noGpu?0:1480/H));return Math.max(1,Math.min(k,safe?2:Math.sqrt(5.2e6/(W*H))))};
function draw(){camera();pose();if(post)post.draw();else ren.render(scene,cam);need=false}
let slow=0,stopT=false,pace=1/60,fly=[0,0],gap=.03,drew=false;
function tick(now){raf=0;if(stopT||dead)return;const raw=(now-last)/1000;last=now;
 // steady steps: follow the average speed of the screen, so one late frame slows the movement for a moment and never makes it jump
 pace+=(cl(raw,.004,.05)-pace)*.12;const dt=cl(raw,pace*.75,pace*1.25),fl=walking(),active=step(dt);idle+=dt;
 if(fl&&raw<.4){fly[0]+=raw;fly[1]++}else if(!fl&&fly[1]>20){const a=fly[0]/fly[1];fly=[0,0];if(a>.024&&qk>1.3){qk=Math.max(1.3,qk*.84);try{localStorage['cracked-it-q2']=qk}catch(e){}if(post)post.size(W*dpr,H*dpr);need=true}}
 // at rest only small things drift. A device that finds the full picture heavy draws it less often, never less sharply
 if(drew&&!active&&warmed&&raw<4&&!weak){heavy=raw>.11?heavy+1:0;if(heavy>3){weak=true;try{localStorage['cracked-it-weak']=1}catch(e){}size(innerWidth,innerHeight)}}
 if(drew&&!active&&raw<.4)gap=cl(gap+(raw>.03?.012:-.002),.03,.12);drew=false;
 if(need||active||(!quiet&&!covered&&idle>gap)){if(!covered||need||active){draw();idle=0;drew=!active}}
 if(active||need||(!quiet&&!covered))kick();else running=false}
function kick(){if(dead||!ren||stopT||document.hidden)return;if(!raf){if(!running){last=performance.now();running=true}raf=requestAnimationFrame(tick)}}
let was='';function size(w,h){const tall=w>=900||w>h*1.05?'wide':'tall';w=(cv&&cv.clientWidth)||w;h=(cv&&cv.clientHeight)||h;W=w;H=h;if(!ren)return;dpr=sharp();const id=[w,h,dpr].join();if(id===was){need=true;kick();return}was=id;ren.setPixelRatio(dpr);ren.setSize(w,h,false);if(post)post.size(w*dpr,h*dpr);const k=tall;if(k!==lay){const s=st.sel;st.sel=-1;buildRoom(k);if(s>=0){select(s);boxes[s].open=1}}need=true;kick()}
function look(g,now){Object.assign(goal,g);if(now||quiet)Object.assign(shot,goal);need=true;kick()}
// the view inside. i<0 is the whole wall, otherwise one box. b is the free space on the screen {l,t,r,b}
function inside(i,b,now){if(dead||!ren)return;const cx=(b.l+b.r)/2,cy=(b.t+b.b)/2;let g;if(i<0||!boxes[i]){const lo=RM.shy-.12,hi=RM.yc+RM.gh/2+.12,s=Math.min((b.r-b.l)/(RM.gw+.22),(b.b-b.t)/(hi-lo));g={x:0,y:(hi+lo)/2,s,cx,cy}}else g={x:boxes[i].x,y:boxes[i].y,s:Math.min((b.r-b.l)/1.12,(b.b-b.t)/.98),cx,cy};Object.assign(insG,g);if(now||quiet)Object.assign(ins,insG);select(i);need=true;kick()}
// where each box is on the screen, for the real links that sit over them
function rects(){const t=FI(),d=H/2/insG.s/t,k=insG.s*d/(d-.03);return boxes.map(b=>({x:insG.cx+(b.x-insG.x)*k-RM.BW*k/2,y:insG.cy-(b.y-insG.y)*k-RM.BH*k/2,w:RM.BW*k,h:RM.BH*k}))}
// walk in (1) or out (0). jump cuts there behind a short fade
function enter(v,jump){if(v&&!jump&&!quiet&&!warmed&&!st.p){warm();last=performance.now()}st.pT=v;if(jump||quiet){if(st.p!==v){st.p=v;if(!quiet)st.fade=1}}busy=Math.max(busy,.5);need=true;kick()}
// get everything ready while the door is still shut: build the objects, compile, then really draw the walk in once where nobody sees it, so textures, shapes and shadows are already on the graphics chip
let wt=0;function later(){clearTimeout(wt);wt=setTimeout(()=>{if(dead||!room||warmed)return;const go=()=>{if(!warmed&&!document.hidden)warm()};try{if(post)ren.setRenderTarget(post.main);const c=ren.compileAsync?ren.compileAsync(scene,cam):0;ren.setRenderTarget(null);c?c.then(go,go):go()}catch(e){go()}},900)}
function warm(){if(dead||!room||warmed)return;warmed=true;clearTimeout(wt);if(!post||st.p>0){need=true;return}try{for(const i of[1,2,6])if(boxes[i]){prop(i);boxes[i].prop.visible=false}const p=st.p,q=st.pT,a=st.ang;for(const[x,y]of[[.45,1],[.8,1],[1,1]]){st.p=x;st.pT=y;st.ang=x*1.9;camera();pose();post.draw(true)}st.p=p;st.pT=q;st.ang=a;poseKey='';ren.setRenderTarget(null);need=true;kick()}catch(e){console.warn(e)}}
function fail(){dead=true;if(raf)cancelAnimationFrame(raf);onDead()}
function init(o){cv=o.canvas;onDead=o.onDead||onDead;quiet=o.quiet;n=o.names.length;names=o.names;kinds=o.kinds;st.pts=o.pts;barMax=o.pts.reduce((a,b)=>a+b,0);have=o.have.slice();off=o.off.slice();st.shown=o.shown;st.bolt=Array(NB).fill(0);T3=window.THREE;
 try{if(o.dead||!T3)throw 0;ren=new T3.WebGLRenderer({canvas:cv,antialias:!window.WebGL2RenderingContext,powerPreference:'high-performance'});ren.outputColorSpace=T3.SRGBColorSpace;ren.toneMapping=T3.ACESFilmicToneMapping;ren.toneMappingExposure=1;ren.shadowMap.enabled=true;ren.shadowMap.type=T3.PCFSoftShadowMap;scene=new T3.Scene();scene.background=new T3.Color(0x040a08);cam=new T3.PerspectiveCamera(20,1,2,40);{const g=ren.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');noGpu=/swiftshader|llvmpipe|software|basic render/i.test(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'')}scene.environment=K.env(T3,ren);build();post=makePost()}catch(e){if(e)console.warn(String(e&&e.stack||e));fail();return}
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(raf)cancelAnimationFrame(raf);raf=0;running=false;st.lost=true;setTimeout(()=>{if(st.lost)fail()},6000)});
 cv.addEventListener('webglcontextrestored',()=>{st.lost=false;safe=true;was='';size(innerWidth,innerHeight);scene.environment=K.env(T3,ren);key.shadow.needsUpdate=spotOld=true;warmed=false;later();need=true;kick()});
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!quiet){eye.tx=e.clientX/W*2-1;eye.ty=1-e.clientY/H*2;kick()}},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){need=true;last=performance.now();kick()}})}
return{init,redial(){if(!dead&&ren){redraw();labels();need=true;kick()}},set,size,look,inside,enter,rects,select,hot:hotTo,st,ang,kick,total,RO,eye,get dead(){return dead},get shot(){return shot},get dpr(){return dpr},get ren(){return ren},
 shown(v){st.shown=v;if(!dead&&ren){studs();paint()}need=true;kick()},spin(v){st.vw=cl(v,-26,26);kick()},turn(d){st.wheel+=d;need=true;kick()},throwOpen(s){st.play=Math.max(st.play,s||5);busy=3;kick()},push(v){st.vn+=v;kick()},lean(v){st.leanT=v;kick()},dial(a){st.dial=a;need=true;kick()},cover(v){if(covered===v)return;covered=v;if(!v){need=true;kick()}},stop(){stopT=true},frame(dt){step(dt);draw()},settle(){for(let i=0;i<90;i++)step(.05);draw()},quiet(v){quiet=v;kick()},wake(){stopT=false;need=true;kick()}}})();
