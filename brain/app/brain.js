/* The brain: real cortical surface and deep structures, lit like tissue under a fluorescence microscope. */
window.Brain=(function(){
'use strict';
const M=window.MESH_META,bin=Uint8Array.from(atob(window.MESH_B64),c=>c.charCodeAt(0)).buffer;window.MESH_B64='';
const T=THREE,R=a=>new Float32Array(a);
const uPaint=R(19),uGlow=R(19),uOff=R(19),uPal=[],uPalF=[];
for(let i=0;i<19;i++)uPal.push(new T.Vector3(.6,.7,.7));for(let i=0;i<7;i++)uPalF.push(new T.Vector3(.35,.42,.45));
const G={uPaint:{value:uPaint},uGlow:{value:uGlow},uOff:{value:uOff},uPal:{value:uPal},uPalF:{value:uPalF},uGlowF:{value:R(7)},uLens:{value:0},uFocus:{value:0},uTime:{value:0},uPtr:{value:new T.Vector3(0,0,0)},uAsp:{value:1},uOpen:{value:0},uPx:{value:1},uProg:{value:0}};
const NOISE=`
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const HEAD=`
attribute float aId,aFn,aB,aBf,aSulc,aCurv,aWall;
uniform float uPaint[19],uGlow[19],uOff[19],uGlowF[7],uLens;uniform vec3 uPal[19],uPalF[7];`;
const VS=HEAD+`
varying vec3 vP,vN,vV,vC;varying float vPaint,vGlow,vB,vSulc,vCurv,vWall,vOff;varying vec2 vS;
void main(){int id=int(aId+.5),fn=int(aFn+.5);
 vP=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;
 vC=mix(uPal[id],uPalF[fn],uLens);vPaint=mix(uPaint[id],fn==0?0.:1.,uLens);vGlow=mix(uGlow[id],uGlowF[fn],uLens);vOff=uOff[id]*(1.-uLens);
 vB=mix(aB,aBf,uLens);vSulc=aSulc;vCurv=aCurv;vWall=aWall;
 gl_Position=projectionMatrix*mv;vS=gl_Position.xy/gl_Position.w;}`;
const FS=`
precision highp float;
uniform float uFocus,uTime,uDis,uKind,uAsp,uCut,uLens,uOpen;uniform vec3 uPtr;
varying vec3 vP,vN,vV,vC;varying float vPaint,vGlow,vB,vSulc,vCurv,vWall,vOff;varying vec2 vS;
${NOISE}
float line(float s,float px){float w=fwidth(s);return (1.-smoothstep(px*.5,px*.5+1.,abs(fract(s-.5)-.5)/max(w,1e-4)))*smoothstep(.62,.22,w);}
void main(){
 if(uCut>.5&&vP.x<-.6)discard;
 vec3 n=vN/max(length(vN),1e-4),v=normalize(vV);
 vec3 hue=mix(vC,vec3(.40,.47,.50),vOff*.85);
 float dim=uFocus*(1.-min(vGlow,1.));
 float lit=.42+.58*vPaint+vGlow*.35;
 if(!gl_FrontFacing){ // the cut face
  vec3 c;
  if(uKind>1.5&&uKind<2.5){vec2 q=vec2(vP.y+50.,vP.z+33.);float r=length(q),a=atan(q.y,-q.x)+.10*sin(r*.35)+(vn(vec3(q*.10,1.))-.5)*.35;
   float k=a*2.4,f=abs(fract(k)-.5)*r/2.4*2.2,seg=floor(k);float w=max(0.,2.6-r*.055);
   float tree=smoothstep(w+.8,w-.3,f);float s2=fract(r*.17+seg*.37),tw=abs(s2-.5)/.17;float reach=smoothstep(9.5-r*.02,3.,f)*step(9.,r);
   tree=max(tree,smoothstep(1.0,.35,tw+f*.05)*reach*.8);tree=max(tree,smoothstep(8.5,6.,r));tree*=smoothstep(46.,38.,r);
   c=hue*.05+mix(hue,vec3(1.,.96,.9),.25)*tree*(.30+.42*lit);}
  else {float s=vn(vec3((vP.y+vP.z*.30)*.9,vP.z*.05,2.));c=hue*(.05+.34*s*s*lit)+vec3(.02);}
  gl_FragColor=vec4(c*mix(1.,.28,dim),1.);return;}
 float ndv=clamp(dot(n,v),0.,1.),rim=pow(1.-ndv,2.3);
 float key=dot(n,normalize(vec3(-.35,.75,.55)))*.5+.5;
 float crown=1.,l=0.,sul=0.;
 if(uKind<.5){crown=smoothstep(.70,.12,vSulc);sul=smoothstep(.55,.85,vSulc);l=line(vSulc*9.+vCurv*1.2,.9);}
 else if(uKind<2.5){vec3 q=vec3(abs(vP.x)*.42,vP.y+28.,(vP.z+20.)*1.25);float r=length(q)+vn(vP*.12)*3.2;float s=abs(sin(r*1.02));crown=.35+.65*smoothstep(.10,.9,s);l=smoothstep(.93,1.,s)*.55;sul=(1.-smoothstep(.0,.5,s))*.55;}
 else {crown=.75;l=line(vP.z*.22+vP.y*.10+sin(vP.y*.2)*.4,.8)*.7;}
 vec3 glass=vec3(.115,.165,.195);float fill=clamp(vPaint*.80+vGlow*.55+.10,0.,1.);
 vec3 body=mix(glass*(.7+.5*hue),hue,fill);
 vec3 deep=body*body*.12+vec3(.008,.013,.018);
 vec3 col=deep+body*(key*key*.34*crown+.03);
 col=mix(col,deep*.30,sul*.70);
 col+=hue*l*(.16+.34*crown*key);
 // light leaking from inside the tissue
 float in1=vn(vP*.045+vec3(0.,0.,uTime*.10)),in2=vn(vP*.11-vec3(uTime*.07,0.,0.));
 col+=hue*smoothstep(.50,.95,in1*.65+in2*.45)*(.13+.16*vPaint)*crown;
 col+=mix(hue,vec3(.80,.95,1.),.42)*rim*(.55+.25*lit);
 // edges between areas
 float bl=smoothstep(.50,.86,vB);col+=mix(hue,vec3(1.),.5)*bl*(.10+.22*vGlow)*(1.-sul*.6);
 if(uKind<.5){float w=smoothstep(.35,.7,vWall);vec3 cut=vec3(.030,.040,.048)+hue*0.+vec3(.16,.22,.24)*line((vP.y*.8+vP.z+sin(vP.y*.15)*4.)*.33,.8)*.55;col=mix(col,cut,w);}
 vec2 pd=(vS-uPtr.xy)*vec2(uAsp,1.);float lamp=uPtr.z*exp(-dot(pd,pd)*9.);col+=hue*lamp*(.10+.55*l+.25*crown*key);
 col+=hue*vGlow*(.10+.20*crown*key);
 col=mix(col,vec3(dot(col,vec3(.3,.5,.2)))*vec3(.55,.75,.85),dim*.80);col*=mix(1.,.55,dim);
 float al=mix(.60,.90,fill)+.10*crown*key;al=mix(al,.97,rim*.6+sul*.3);al=mix(al,.34+.4*rim+.22*l,dim*(1.-uOpen*.75));
 al*=1.-uDis;
 gl_FragColor=vec4(col,al);
}`;
/* cells: one point per real surface vertex, lit as points are learned */
const CVS=HEAD+`
attribute float aR,aR2;uniform float uTime,uPx,uFocus,uKeep;varying vec3 vC;varying float vA;
void main(){int id=int(aId+.5),fn=int(aFn+.5);vec3 c=mix(uPal[id],uPalF[fn],uLens);float pt=mix(uPaint[id],fn==0?0.:.9,uLens),gl=mix(uGlow[id],uGlowF[fn],uLens),off=uOff[id]*(1.-uLens);
 vec3 n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position+normal*.35,1.);float face=dot(n,normalize(-mv.xyz));
 float on=step(aR,.10+pt*.80);
 float wave=sin(dot(position,vec3(.045,.06,.05))+sin(position.y*.05+uTime*.3)*2.-uTime*1.1);
 float tw=.55+.45*sin(uTime*(.6+aR2*2.2)+aR*40.);
 float fire=pow(max(wave,0.),14.)*step(aR2,.35+.5*pt);
 float cr=smoothstep(.75,.15,aSulc)*(1.-aWall);
 vA=(on*(.42*tw+.18)+(1.-on)*.07+fire*(.25+.9*on)+gl*.18)*cr*smoothstep(.05,.45,face)*(1.-uFocus*(1.-min(gl,1.))*.9)*(1.-off*.8);
 vC=mix(c,vec3(1.,.98,.92),clamp(on*.28+fire*.4,0.,.75));
 float sz=(aR2*aR2*2.4+1.25)*(1.+on*.35+fire*.8);
 gl_Position=aR2>uKeep?vec4(2.,2.,2.,1.):projectionMatrix*mv;gl_PointSize=max(1.2,sz*uPx);}`;
const CFS=`precision mediump float;varying vec3 vC;varying float vA;uniform float uDis;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d);a=a*a*.75+smoothstep(.22,.08,d)*.5;gl_FragColor=vec4(vC*a*vA*(1.-uDis),0.);}`;
/* white matter: bundles between areas, with signals running down them */
const LVS=`attribute float aT,aPh,aId,aS;uniform vec3 uPal[19];uniform float uGlow[19],uPaint[19],uTime,uFocus,uProg,uOpen,uLens;varying vec3 vC,vP;varying float vA;
void main(){int id=int(aId+.5);vP=position;vC=uPal[id];float s=fract(aT*.8-uTime*(.10+aPh*.12)+aPh*7.);float p=(s-.5)*13.;p=exp(-p*p);float ends=smoothstep(0.,.10,aT)*smoothstep(1.,.90,aT);
 float show=step(aS,.30+.70*max(uPaint[id],uProg));float g=uGlow[id];
 vA=(show*(.13+.05*uOpen+p*(.65+.1*uOpen))+g*(.16+p*.7))*(ends*.8+.2)*(1.-uFocus*(1.-min(g,1.))*.85)*(1.-uLens*.8);vA*=mix(.22,1.,smoothstep(-26.,-4.,position.z+max(0.,abs(position.x)-13.)*4.));vC=mix(vC,vec3(1.),p*.45);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const LFS=`precision mediump float;varying vec3 vC,vP;varying float vA;uniform float uCut,uDis;void main(){if(uCut>.5&&vP.x<-.6)discard;gl_FragColor=vec4(vC*vA*(1.-uDis),0.);}`;
const PFS=`precision highp float;uniform float uDis,uCut;varying vec3 vP;flat varying float vF;flat varying float vG;void main(){if(uCut>.5&&vP.x<-.6)discard;gl_FragColor=vec4(vG/255.,vF/255.,1.,1.);}`;
const PVS=`attribute float aId,aFn;varying vec3 vP;flat varying float vF;flat varying float vG;void main(){vP=position;vG=aId;vF=aFn;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const QV='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';

const SAFE={yaw:-.30,pitch:.10,dist:480,ox:0,oy:0};let lost=false,lean=false,canvasEl;
let renderer,scene,cam,root,W=1,H=1,dprMax=1,q=1,bloomOn=true,left=[],parts=[],pre=[],cells=[],wires=[],sparks,rt,rb=[],rg,quad,qs,mats={},ready=false;
const view={yaw:-.30,pitch:.10,dist:480,ox:0,oy:0},goal={yaw:-.30,pitch:.10,dist:480,ox:0,oy:0};
const st={open:0,openT:0,lens:0,lensT:0,focus:0,focusT:0,sel:0,hover:0,selF:0,hoverF:0,progress:0,zoom:1,active:0,drag:false,vx:0,vy:0,seed:0,seedT:0,cover:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches};
const paintT=R(19),pulse=R(19),tint=new T.Vector3(.50,.24,.36),tintT=new T.Vector3(.50,.24,.36);
let onFrame=()=>{};
const sub=(o,n,C)=>new C(bin,o,n);
const add={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation};
function build(){
 for(const p of M.parts){
  const n=p.n,qz=sub(p.pos,n*3,Int16Array),pos=new Float32Array(n*3);for(let i=0;i<n*3;i++)pos[i]=qz[i]/M.scale;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));
  g.setIndex(new T.BufferAttribute(sub(p.idx,p.nf*3,Uint16Array),1));g.computeVertexNormals();
  const at=(nm,o,norm)=>g.setAttribute(nm,new T.BufferAttribute(typeof o==='number'?sub(o,n,Uint8Array):o,1,norm));
  const ctx=p.name==='cortex';
  if(ctx){at('aId',p.g);at('aFn',p.fn);at('aB',p.b,true);at('aBf',p.bf,true);at('aSulc',p.sulc,true);at('aCurv',p.curv,true);at('aWall',p.wall,true)}
  else{const z=new Uint8Array(n);at('aId',new Uint8Array(n).fill(p.grp));for(const k of['aFn','aB','aBf','aSulc','aCurv','aWall'])at(k,z)}
  const kind=ctx?0:p.name==='cerebellum'?2:3,whole=p.name==='cerebellum'||p.name==='brainstem';
  const un=Object.assign({uDis:{value:0},uKind:{value:kind},uCut:{value:0}},G);
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:un,vertexShader:VS,fragmentShader:FS,side:whole?T.DoubleSide:T.FrontSide,transparent:ctx,depthWrite:!ctx}));
  m.renderOrder=ctx?6:2;m.userData=p;
  m.userData.pick=new T.ShaderMaterial({uniforms:{uDis:{value:0},uCut:{value:0}},vertexShader:PVS,fragmentShader:PFS,side:whole?T.DoubleSide:T.FrontSide});
  m.userData.paint=m.material;m.userData.whole=whole;
  if(p.name==='putamen'||(!ctx&&p.side==='R'))m.userData.skip=true;
  root.add(m);parts.push(m);if(ctx&&p.side==='L')left.push(m);
  if(ctx){const d=new T.Mesh(g,new T.MeshBasicMaterial({colorWrite:false,side:T.FrontSide}));d.renderOrder=5;root.add(d);pre.push(d);
   const r=new Uint8Array(n),r2=new Uint8Array(n);for(let i=0;i<n;i++){r[i]=Math.random()*255;r2[i]=Math.random()*255}
   const cg=new T.BufferGeometry();for(const k of['position','normal','aId','aFn','aSulc','aWall'])cg.setAttribute(k,g.getAttribute(k));cg.setAttribute('aR',new T.BufferAttribute(r,1,true));cg.setAttribute('aR2',new T.BufferAttribute(r2,1,true));
   const c=new T.Points(cg,new T.ShaderMaterial(Object.assign({uniforms:Object.assign({uDis:{value:0},uKeep:{value:1}},G),vertexShader:CVS,fragmentShader:CFS},add)));c.renderOrder=7;c.frustumCulled=false;root.add(c);cells.push(c)}
 }
 fibres();
 // walkers for the firing signals
 const c=parts[0],nb=new Int32Array(c.userData.n*6).fill(-1),ct=new Uint8Array(c.userData.n),ix=c.geometry.index.array;
 for(let i=0;i<ix.length;i+=3)for(let k=0;k<3;k++){const a=ix[i+k],b=ix[i+(k+1)%3];if(ct[a]<6)nb[a*6+ct[a]++]=b}
 const N=150,pp=new Float32Array(N*3),pa=new Float32Array(N),pc=new Float32Array(N*3);
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(pp,3));sg.setAttribute('a',new T.BufferAttribute(pa,1));sg.setAttribute('c',new T.BufferAttribute(pc,3));
 const sm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,uniforms:{s:{value:1}},vertexShader:`attribute float a;attribute vec3 c;uniform float s;varying float vA;varying vec3 vC;void main(){vA=a;vC=c;vec4 m=modelViewMatrix*vec4(position,1.);m.z+=2.;gl_Position=projectionMatrix*m;gl_PointSize=s*(2.2+3.4*a);}`,fragmentShader:`varying float vA;varying vec3 vC;void main(){vec2 p=gl_PointCoord-.5;float d=length(p);gl_FragColor=vec4(mix(vC,vec3(1.),smoothstep(.3,.05,d))*smoothstep(.5,.08,d)*vA,0.);}`});
 sparks=new T.Points(sg,sm);sparks.frustumCulled=false;sparks.renderOrder=8;root.add(sparks);
 sparks.userData={nb,ct,w:Array.from({length:N},(_,i)=>({v:0,to:0,pv:-1,f:0,life:0,h:i&1,g:0}))};
}

function fibres(){
 const L=parts[0].geometry,Rr=parts[1].geometry,rnd=Math.random,P=g=>g.attributes.position.array,Nn=g=>g.attributes.normal.array,I=g=>g.attributes.aId.array,S=22;
 const mk=()=>({p:[],t:[],h:[],id:[],s:[]}),sets=[mk(),mk(),mk()];
 const pt=g=>{for(let k=0;k<60;k++){const v=rnd()*40962|0;if(I(g)[v]&&g.attributes.aWall.array[v]<60&&g.attributes.aSulc.array[v]<120)return{p:[P(g)[v*3],P(g)[v*3+1],P(g)[v*3+2]],n:[Nn(g)[v*3],Nn(g)[v*3+1],Nn(g)[v*3+2]],id:I(g)[v]}}return null};
 const run=(o,c,id)=>{const ph=rnd(),s=rnd();let a=null;for(let i=0;i<=S;i++){const t=i/S,n=c.length-1;let q=c.map(x=>x.slice());for(let r=n;r>0;r--)for(let j=0;j<r;j++)for(let k=0;k<3;k++)q[j][k]+=(q[j+1][k]-q[j][k])*t;const b=q[0];if(a){o.p.push(...a,...b);o.t.push((i-1)/S,t);o.h.push(ph,ph);o.id.push(id,id);o.s.push(s,s)}a=b}};
 const inn=(v,d)=>v.p.map((x,k)=>x-v.n[k]*d);
 for(let i=0;i<560;i++){const side=i&1,g=side?Rr:L,a=pt(g),b=pt(g);if(!a||!b)continue;const sx=side?1:-1,j=()=>(rnd()-.5)*7;const len=Math.hypot(a.p[1]-b.p[1],a.p[2]-b.p[2]);
  run(sets[side],[inn(a,2),inn(a,17),[sx*(25+j()),a.p[1]*.62+j()-4,16+j()+(a.p[2]>20?6:-6)],[sx*(25+j()),b.p[1]*.62+j()-4,16+j()+(b.p[2]>20?6:-6)],inn(b,17),inn(b,2)],rnd()<.5?a.id:b.id)}
 for(let i=0;i<260;i++){const a=pt(Rr);if(!a||Math.abs(a.p[1])>75)continue;const j=()=>(rnd()-.5)*5,y=a.p[1]*.42-4,z=26-Math.pow((y+4)/34,2)*17;const b=[-a.p[0]+j()*2,a.p[1]+j()*2,a.p[2]+j()*2];
  run(sets[2],[inn(a,2),inn(a,16),[18,y+j(),z+7],[0,y+j()*.4,z+j()*.4],[-18,y+j(),z+7],[b[0]*.8,b[1],b[2]*.85],b],a.id)}
 for(let i=0;i<170;i++){const a=pt(Rr);if(!a)continue;const j=()=>(rnd()-.5)*3;const w=(rnd()-.5)*13,x=2+rnd()*9;run(sets[2],[inn(a,2),inn(a,18),[24+j()*2,-14+j()*3,14+j()],[x+7,-18+w,-10+j()],[x,-26+w,-34],[x*.8,-35+w*.8,-60]],a.id)}
 sets.forEach((o,i)=>{const g=new T.BufferGeometry(),A=(n,d,s)=>g.setAttribute(n,new T.BufferAttribute(new Float32Array(d),s));A('position',o.p,3);A('aT',o.t,1);A('aPh',o.h,1);A('aId',o.id,1);A('aS',o.s,1);
  const m=new T.LineSegments(g,new T.ShaderMaterial(Object.assign({uniforms:Object.assign({uCut:{value:0},uDis:{value:0}},G),vertexShader:LVS,fragmentShader:LFS},add)));m.renderOrder=3;m.frustumCulled=false;m.userData.set=i;root.add(m);wires.push(m)})
}
function stepSparks(dt){
 const u=sparks.userData,g=sparks.geometry,pp=g.attributes.position.array,pa=g.attributes.a.array,pc=g.attributes.c.array;
 const n=st.reduced?0:Math.round(10+st.progress*110+(st.selF>.3?26:0));
 for(let i=0;i<u.w.length;i++){const w=u.w[i],cx=parts[st.open>.5?1:w.h],P=cx.geometry.attributes.position.array,ids=cx.geometry.attributes.aId.array;
  if(i>=n){pa[i]*=.9;continue}
  if(w.life<=0){let tr=0,v;const want=st.sel;do{v=Math.random()*cx.userData.n|0;tr++}while(tr<40&&(want&&i%3==0?ids[v]!==want:(!ids[v]||Math.random()>.12+uPaint[ids[v]])));w.v=v;w.pv=-1;w.to=v;w.f=1;w.life=1+Math.random()*2.2;w.g=ids[v];w.max=w.life;w.h=Math.random()<.5?0:1}
  w.life-=dt;w.f+=dt*22;
  while(w.f>=1){w.f-=1;const o=w.to;let nx=-1,best=-9;for(let k=0;k<u.ct[o];k++){const c=u.nb[o*6+k];if(c===w.v)continue;const ax=P[o*3]-P[w.v*3],ay=P[o*3+1]-P[w.v*3+1],az=P[o*3+2]-P[w.v*3+2],s=ax*(P[c*3]-P[o*3])+ay*(P[c*3+1]-P[o*3+1])+az*(P[c*3+2]-P[o*3+2])+Math.random()*1.4;if(s>best){best=s;nx=c}}w.v=o;w.to=nx<0?o:nx}
  for(let k=0;k<3;k++)pp[i*3+k]=P[w.v*3+k]*(1-w.f)+P[w.to*3+k]*w.f;
  const t=w.life/w.max;pa[i]=Math.sin(Math.PI*Math.min(1,Math.max(0,t)))*.95;const q=uPal[w.g];pc[i*3]=q.x*1.3;pc[i*3+1]=q.y*1.3;pc[i*3+2]=q.z*1.3;}
 g.attributes.position.needsUpdate=g.attributes.a.needsUpdate=g.attributes.c.needsUpdate=true;
}

/* ground: a slow, symmetrical inkblot, a different one for every topic */
const BG=`precision highp float;varying vec2 u;uniform vec2 r,c;uniform float t,s,foc;uniform vec3 k;`+NOISE+`
float f3(vec3 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}
void main(){vec2 p=(u-c)*vec2(r.x/r.y,1.);float sc=max(1.,.62*r.y/r.x);p*=1.55*sc;p.x=abs(p.x);
 vec3 q=vec3(p*1.7,s*3.7+t*.018);vec2 w=vec2(f3(q),f3(q+19.));
 float d=f3(vec3(p*1.25+w*1.5,s*1.3+t*.011));float env=exp(-dot(p*vec2(.72,.92),p*vec2(.72,.92))*1.25);
 float h=d*.95+env*.34-.60;
 float pool=smoothstep(-.03,.16,h),edge=smoothstep(.040,.0,abs(h-.012)),wet=smoothstep(.0,.30,h);
 vec3 g=vec3(.012,.019,.038);
 g+=mix(vec3(.034,.016,.074),vec3(.004,.044,.070),smoothstep(-.4,.5,p.y+w.x-.5))*env*.9;
 vec3 ink=k*.105+vec3(.006,.010,.014);
 g=mix(g,ink*(.9+1.5*w.y),pool*.9);g+=k*edge*.035*(.25+env);g+=k*wet*env*.075;
 float h2=f3(vec3(p*3.4+w*2.4,s*2.1+9.))+env*.10-.74;g+=k*smoothstep(.0,.02,h2)*.050;
 gl_FragColor=vec4(g,1.);}`;
const BLUR='precision mediump float;varying vec2 u;uniform sampler2D a;uniform vec2 d;uniform float first;void main(){vec3 c=vec3(0.);float w[5];w[0]=.227;w[1]=.194;w[2]=.121;w[3]=.054;w[4]=.016;for(int i=-4;i<=4;i++){vec3 x=texture2D(a,u+d*float(i)*1.35).rgb;if(first>.5)x=max(x-.20,0.)*1.35;c+=x*w[i<0?-i:i];}gl_FragColor=vec4(c,1.);}';
const COMP=`precision highp float;varying vec2 u;uniform sampler2D a,b,g,n;uniform float on,t,nt,na;uniform vec2 r,nw,ns,no;uniform vec3 k,tap;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// one layer of neurons: x strand, y arrival time, z which cell. An impulse is a sharp front with a fading tail
vec3 nerve(vec2 q,float slow,float ring){vec3 m=texture2D(n,q).rgb;if(m.x<.012)return vec3(0.);
 float cyc=fract(nt*slow+m.z*5.37)*(1.9+m.z*1.3),d=cyc-m.y;float fire=d>0.?exp(-d*11.)*smoothstep(0.,.055,d)*1.35:0.;fire+=ring;
 float hu=fract(m.z*7.13);vec3 col=hu<.45?vec3(.30,.86,1.):hu<.78?vec3(.64,.50,1.):vec3(1.,.62,.36);
 return m.x*((k*.30+vec3(.10,.16,.24))*.62+col*fire*1.35)+col*m.x*m.x*fire*.55;}
void main(){vec4 s=texture2D(a,u);vec3 c=texture2D(g,u).rgb;
 if(na>0.){vec2 px=(u-.5)*nw,q=(px-no)/ns+.5;float rd=length(px-tap.xy),ring=tap.z>0.?exp(-((rd-tap.z*430.)/46.)*((rd-tap.z*430.)/46.))*exp(-tap.z*2.2)*.9:0.;
  float top=1.-.55*smoothstep(.86,.93,u.y);c+=nerve(q,.115,ring)*na*top;c+=nerve((q-.5)*1.72+vec2(.83,.21)+no/ns*.45,.085,0.)*na*.30;}
 c=c*(1.-s.a)+s.rgb;vec3 bl=texture2D(b,u).rgb;c+=bl*on;
 c=c*(1.14+c*.10);c=c/(1.+max(c-.72,0.)*.75);
 float n=h(floor(u*r*.8)+floor(t*12.)*7.)-.5;c+=n*(.012+.055*sqrt(max(dot(c,vec3(.33)),0.)));
 vec2 e=(u-.5)*vec2(1.05,1.);c*=1.-.42*smoothstep(.32,.95,dot(e,e)*2.1);
 gl_FragColor=vec4(c,1.);}`;
function pass(mat,to){quad.material=mat;renderer.setRenderTarget(to);renderer.render(qs,qs.userData.c)}
/* Phones can take the graphics memory back at any moment. When that happens the picture is gone, so put it back:
   first give the browser a chance to restore it, then start again on a fresh canvas with lighter settings. */
function revive(){if(!lost)return true;lean=true;const old=canvasEl,c=old.cloneNode(false);old.replaceWith(c);for(const a of[left,parts,pre,cells,wires])a.length=0;grown=null;ready=false;st.q=0;
 try{init(c);lost=false;resize(W,H,st.home);return true}catch(e){ready=false;return false}}
function watch(c){let tries=0;const again=()=>{if(!lost||c!==canvasEl)return;if(document.hidden){setTimeout(again,600);return}if(!revive()&&tries++<6)setTimeout(again,700*tries)};
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(c!==canvasEl)return;lost=true;setTimeout(again,900)});
 c.addEventListener('webglcontextrestored',()=>{if(c!==canvasEl||!lost)return;setTimeout(()=>{if(lost&&c===canvasEl){lost=false;grown=null;size();plant();st.active=1}},0)})}
function init(canvas){
 canvasEl=canvas; // the surface needs WebGL 2. An older context would draw the sparks but not the brain
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!gl)throw new Error('no WebGL 2');
 renderer=new T.WebGLRenderer({canvas,context:gl,antialias:false,alpha:false});renderer.outputColorSpace=T.LinearSRGBColorSpace;T.ColorManagement.enabled=false;renderer.autoClear=false;renderer.setPixelRatio(1);
 scene=new T.Scene();cam=new T.PerspectiveCamera(24,1,50,2000);
 root=new T.Group();root.rotation.x=-Math.PI/2;const hold=new T.Group();hold.add(root);root.position.set(0,-6,-18);scene.add(hold);
 build();
 qs=new T.Scene();qs.userData.c=new T.Camera();quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;qs.add(quad);
 const sm=(fs,un)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:un,vertexShader:QV,fragmentShader:fs});const v2=()=>({value:new T.Vector2()});
 mats.bg=sm(BG,{r:v2(),c:v2(),t:{value:0},s:{value:0},foc:{value:0},k:{value:tint}});mats.blur=sm(BLUR,{a:{value:null},d:v2(),first:{value:0}});mats.comp=sm(COMP,{a:{value:null},b:{value:null},g:{value:null},on:{value:1},t:{value:0},r:v2(),n:{value:null},nt:{value:0},na:{value:0},nw:v2(),ns:v2(),no:v2(),k:{value:tint},tap:{value:new T.Vector3()}});
 const o={depthBuffer:false,generateMipmaps:false};rt=new T.WebGLRenderTarget(4,4,{samples:lean?0:4,generateMipmaps:false});rb=[new T.WebGLRenderTarget(4,4,o),new T.WebGLRenderTarget(4,4,o)];rg=new T.WebGLRenderTarget(4,4,o);
 ready=true;watch(canvas);
}
function size(){const w=Math.round(W*q),h=Math.round(H*q);renderer.setSize(w,h,false);rt.setSize(w,h);for(const b of rb)b.setSize(Math.max(2,w>>2),Math.max(2,h>>2));rg.setSize(Math.max(2,Math.round(W/3)),Math.max(2,Math.round(H/3)));mats.comp.uniforms.r.value.set(W*Math.min(q,1.5),H*Math.min(q,1.5));G.uPx.value=q*(W<700?1.0:1.3);sparks.material.uniforms.s.value=q*(W<700?1.3:1.7);bgAt=-1}
function resize(w,h,home){W=Math.max(1,w);H=Math.max(1,h);w=W;h=H;st.home=home;dprMax=Math.min(window.devicePixelRatio||1,lean?1.25:2);if(!st.q||st.q>dprMax)st.q=dprMax;q=st.q;cam.aspect=w/h;G.uAsp.value=w/h;size();plant();st.active=1}
// regrow only when the shape really changes, not when a phone hides its address bar
let grown=null,tapAt=-9;
function plant(){if(!window.Nerves||(grown&&grown.W===W&&Math.abs(grown.H-H)<grown.H*.22))return;const g=Nerves.grow(W,H),x=new T.CanvasTexture(g.canvas);x.generateMipmaps=false;x.minFilter=x.magFilter=T.LinearFilter;x.wrapS=x.wrapT=T.MirroredRepeatWrapping;if(grown)grown.x.dispose();grown={W,H,x};const u=mats.comp.uniforms;u.n.value=x;u.ns.value.set(g.w,g.h);u.na.value=1}
function tap(x,y){if(st.reduced)return;mats.comp.uniforms.tap.value.set(x-W/2,H/2-y,0);tapAt=drift;st.active=1}
function frameFit(f,scale,cx,cy){ // place the brain in a free rectangle
 if(!ready)return;f={x:f.x,y:f.y,w:Math.max(80,f.w),h:Math.max(60,f.h)};const t=Math.tan(cam.fov*Math.PI/360)*2;
 goal.dist=Math.max(158/(f.h/H),196/(f.w/H))/t/(scale||1);
 goal.ox=(f.x+f.w/2)-W/2;goal.oy=(f.y+f.h/2)-H/2;
}
const tmp=new T.Vector3(),tn=new T.Vector3();
function project(p,n){tmp.set(p[0],p[1],p[2]).applyMatrix4(root.matrixWorld);let f=1;if(n){tn.set(n[0],n[1],n[2]).transformDirection(root.matrixWorld);const c=cam.position;f=tn.x*(c.x-tmp.x)+tn.y*(c.y-tmp.y)+tn.z*(c.z-tmp.z);f/=Math.hypot(c.x-tmp.x,c.y-tmp.y,c.z-tmp.z)}tmp.project(cam);return{x:(tmp.x+1)/2*W,y:(1-tmp.y)/2*H,f}}

const angd=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
// pixels per millimetre at the middle of the brain
const ppm=()=>H/2/Math.tan(cam.fov*Math.PI/360)/(view.dist/st.zoom);
/* The finger holds the surface: the brain turns by exactly the angle the finger has covered, with no easing. */
const LIM=1.25;
function grab(){st.drag=true;st.vx=st.vy=0;goal.yaw=view.yaw;goal.pitch=view.pitch;st.active=1}
function turn(dx,dy){const R=ppm()*62;view.yaw-=dx/R/Math.max(.45,Math.cos(view.pitch));let dp=dy/R;const p=view.pitch+dp;if(Math.abs(p)>LIM&&p*dp>0)dp*=.25;view.pitch=Math.max(-1.45,Math.min(1.45,view.pitch+dp));goal.yaw=view.yaw;goal.pitch=view.pitch;st.active=1}
function drop(vx,vy){st.drag=false;if(!isFinite(vx+vy))vx=vy=0;const R=ppm()*62;st.vx=Math.max(-7,Math.min(7,-vx/R));st.vy=Math.max(-5,Math.min(5,vy/R));st.active=1}
let last=0,raf=0,idleAt=0,drift=0,bgAt=-1,slow=0,seen=0;
function tick(now){
 raf=requestAnimationFrame(tick);if(document.hidden||st.cover||lost||!ready)return;
 const busy=st.active>0||st.drag;if(!busy&&now-idleAt<30)return;idleAt=now;
 const gap=now-last,dt=Math.max(0,Math.min(.05,gap/1000||.016));last=now;
 // if a phone cannot keep up, drop sharpness before dropping frames
 if(busy&&gap<400){seen++;slow+=gap>25?1:gap<19?-.5:0;slow=Math.max(0,slow);if(slow>14&&seen>20){slow=0;seen=0;if(st.q>1.05){st.q=Math.max(1,st.q*.78);q=st.q;size()}else if(bloomOn)bloomOn=false;else for(const c of cells)c.material.uniforms.uKeep.value=.5}}
 draw(dt,now);
}
function draw(dt,now){
 if(!ready||lost)return;for(const p in view){if(!isFinite(goal[p]))goal[p]=SAFE[p];if(!isFinite(view[p]))view[p]=goal[p]}if(!isFinite(st.vx+st.vy))st.vx=st.vy=0;if(!(st.zoom>0))st.zoom=1;
 const k=st.reduced?1:1-Math.exp(-dt*5.2);let mv=0;
 if(!st.drag&&(st.vx||st.vy)){view.yaw+=st.vx*dt;view.pitch=Math.max(-1.45,Math.min(1.45,view.pitch+st.vy*dt));const f=Math.exp(-dt*3.1);st.vx*=f;st.vy*=f;if(Math.abs(st.vx)+Math.abs(st.vy)<.02||st.reduced)st.vx=st.vy=0;goal.yaw=view.yaw;goal.pitch=view.pitch;mv=1}
 if(!st.drag&&Math.abs(goal.pitch)>LIM)goal.pitch=LIM*Math.sign(goal.pitch);
 const e=(o,p,g,w)=>{const d=(p==='yaw'?angd(o[p],g):g-o[p]);o[p]+=d*(w||k);mv+=Math.abs(d)*(p==='dist'||p==='ox'||p==='oy'?.01:1)};
 if(!st.drag)for(const p of['yaw','pitch'])e(view,p,goal[p]);for(const p of['dist','ox','oy'])e(view,p,goal[p]);
 e(st,'open',st.openT,st.reduced?1:1-Math.exp(-dt*3.4));e(st,'lens',st.lensT);e(st,'focus',st.focusT);e(st,'selF',st.sel?1:0);
 for(let i=1;i<19;i++){const g=(i===st.sel||(st.set&&st.set[i])?1:0)+(i===st.hover&&i!==st.sel?.6:0);const d=Math.min(1.2,g+pulse[i])-uGlow[i];uGlow[i]+=d*Math.min(1,k*1.5);pulse[i]*=Math.exp(-dt*1.6);const w=paintT[i]-uPaint[i];uPaint[i]+=w*Math.min(1,dt*1.6);mv+=Math.abs(d)+Math.abs(w)+pulse[i]}
 for(let i=1;i<7;i++){const d=(i===st.hoverF?1:0)-G.uGlowF.value[i];G.uGlowF.value[i]+=d*k;mv+=Math.abs(d)}
 st.active=mv>.004?1:Math.max(0,st.active-dt*2);
 if(!st.reduced)drift+=dt;
 G.uFocus.value=st.focus;G.uLens.value=st.lens;G.uOpen.value=st.open;G.uTime.value=drift+20;G.uProg.value=st.progress;
 const still=st.drag||st.vx||st.reduced;st.sw=(st.sw||0)+((still?0:1)-(st.sw||0))*Math.min(1,dt*1.2);
 const y=view.yaw+Math.sin(drift*.32)*.05*st.sw,p=Math.max(-1.45,Math.min(1.45,view.pitch+Math.sin(drift*.23+1)*.022*st.sw)),d=Math.max(165,view.dist/st.zoom);cam.near=Math.max(6,d-210);cam.far=d+260;
 // yaw 0 looks at the left side, front of the brain to the left
 cam.position.set(-Math.cos(y)*Math.cos(p)*d,Math.sin(p)*d,Math.sin(y)*Math.cos(p)*d);cam.lookAt(0,0,0);
 cam.setViewOffset(W,H,-view.ox,-view.oy,W,H);cam.updateMatrixWorld();
 const o=st.open,mvL=m=>{m.visible=o<.985;m.position.x=-o*46;m.rotation.z=o*.22;if(m.material.uniforms)m.material.uniforms.uDis.value=o};
 mvL(left[0]);mvL(pre[0]);mvL(cells[0]);mvL(wires[0]);pre[0].visible=o<.4;
 for(const m of parts){const u=m.userData;if(u.skip)m.visible=false;else if(u.whole)m.material.uniforms.uCut.value=o>.6?1:0;else if(u.name!=='cortex')m.visible=true}
 wires[2].material.uniforms.uCut.value=o>.6?1:0;
 if(!still||!st.reduced)stepSparks(dt);
 render(dt);onFrame(now);
}
function render(dt){
 const t=Math.min(1,dt*2.2);tint.lerp(tintT,st.reduced?1:t);
 if(bgAt<0||bgAt++>2||st.seed!==st.seedT){bgAt=1;const m=mats.bg.uniforms;const ds=st.seedT-st.seed;st.seed=Math.abs(ds)<.002||st.reduced?st.seedT:st.seed+ds*t;m.r.value.set(W,H);m.c.value.set(.5+view.ox/W,.5-view.oy/H);m.t.value=drift;m.s.value=st.seed;pass(mats.bg,rg)}
 renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,cam);
 if(bloomOn){const b=mats.blur.uniforms,w=rb[0].width,h=rb[0].height;b.a.value=rt.texture;b.first.value=1;b.d.value.set(1/w,0);pass(mats.blur,rb[0]);b.first.value=0;b.a.value=rb[0].texture;b.d.value.set(0,1/h);pass(mats.blur,rb[1]);b.a.value=rb[1].texture;b.d.value.set(2.4/w,0);pass(mats.blur,rb[0]);b.a.value=rb[0].texture;b.d.value.set(0,2.4/h);pass(mats.blur,rb[1])}
 const c=mats.comp.uniforms;c.a.value=rt.texture;c.b.value=rb[1].texture;c.g.value=rg.texture;c.on.value=bloomOn?.85:0;c.t.value=st.reduced?0:drift;c.nt.value=drift+3.1;c.nw.value.set(W,H);c.no.value.set(view.ox-Math.sin(view.yaw+.3)*26,-view.oy-Math.sin(view.pitch)*22);const ta=drift-tapAt;c.tap.value.z=ta>0&&ta<2.4?ta:0;pass(mats.comp,null);
}
const pickRT=new T.WebGLRenderTarget(1,1);const px=new Uint8Array(4);
function pick(x,y){
 if(lost||!ready)return null;
 cam.setViewOffset(W,H,Math.round(x-view.ox),Math.round(y-view.oy),1,1);const v=[];
 for(const m of parts){m.material=m.userData.pick;m.material.uniforms.uCut.value=m.userData.whole&&st.open>.6?1:0;v.push(m.visible);if(!st.openT&&m.userData.name!=='cortex'&&!m.userData.whole)m.visible=false}
 if(st.openT)left[0].visible=false;const hid=[...pre,...cells,...wires,sparks],hv=hid.map(m=>m.visible);hid.forEach(m=>m.visible=false);
 renderer.setRenderTarget(pickRT);renderer.setClearColor(0,1);renderer.clear();renderer.render(scene,cam);
 renderer.readRenderTargetPixels(pickRT,0,0,1,1,px);renderer.setRenderTarget(null);hid.forEach((m,i)=>m.visible=hv[i]);
 parts.forEach((m,i)=>{m.material=m.userData.paint;m.visible=v[i]});
 cam.setViewOffset(W,H,-view.ox,-view.oy,W,H);
 return px[2]>200?{g:px[0],f:px[1]}:null;
}
const alive=()=>ready&&!lost;
function wake(){st.active=1}
function mood(c,seed){tintT.set(c[0],c[1],c[2]);st.seedT=seed}
return{init,resize,frameFit,project,pick,wake,view,goal,st,uPal,uPalF,uOff,paintT,pulse,uPaint,ppm,grab,turn,drop,mood,tap,alive,anchors:M.anchors,ptr:G.uPtr.value,start(){last=performance.now();raf=requestAnimationFrame(tick)},stop(){cancelAnimationFrame(raf)},draw,set onFrame(f){onFrame=f}};
})();
