/* The living slate. Four portraits made of chalk grains on one canvas behind the whole app.
   Every frame: the faces are drawn (they breathe, look and blink), then the slate, then the grains that a finger has knocked loose. */
(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)'),Q=new URLSearchParams(location.search);
/* where things are in each picture, in its own 1200 by 1500 pixels: head centre and height, eyes, brows, mouth corners */
const F={
locke:{c:[620,440,560],e:[[456,447,26,17],[604,448,40,18]],b:[[450,405],[606,402]],m:[[482,612],[598,620]],a:[1,.66,.24]},
hume:{c:[600,330,540],e:[[552,315,32,12],[674,313,28,13]],b:[[550,278],[690,264]],m:[[556,464],[690,464]],a:[1,.38,.32]},
hick:{c:[600,510,640],e:[[416,506,34,16],[594,500,38,15]],b:[[400,410],[600,395]],m:[[415,703],[598,700]],a:[.35,.9,.55]},
descartes:{c:[640,440,560],e:[[594,418,32,15],[744,418,28,13]],b:[[590,378],[745,382]],m:[[594,566],[725,572]],a:[.36,.62,1]}};
const HD='precision highp float;float sst(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}\n';
const VQ='attribute vec2 q;uniform vec4 R;uniform vec2 V;varying vec2 u;void main(){u=q;vec2 p=(R.xy+q*R.zw)/V*2.-1.;gl_Position=vec4(p.x,-p.y,0.,1.);}';
const FACE=HD+`varying vec2 u;uniform sampler2D A,D,N;uniform vec2 look,gaze,ed,V;uniform float t,P,al,bl,sm,bw,cut,dim;uniform vec4 E0,E1,B,M;uniform vec3 ac;uniform vec4 R;
vec3 dat(vec2 p){vec2 v=clamp(p,.002,.998);return vec3(texture2D(D,vec2(v.x,v.y/3.)).r,texture2D(D,vec2(v.x,(v.y+1.)/3.)).r,texture2D(D,vec2(v.x,(v.y+2.)/3.)).r);}
float hump(vec2 p,vec2 c,float r){vec2 q=(p-c)/r;return exp(-dot(q,q));}
void main(){vec2 S=vec2(1200.,1500.),p=u*S;
p.y+=sin(t)*4.*sst(500.,1100.,p.y);
float d=texture2D(D,vec2(u.x,min(u.y,.996)/3.)).r-.45;vec2 k=look*72.;d=texture2D(D,vec2(u.x-k.x*d/1200.,min(u.y-k.y*d/1500.,.996)/3.)).r-.45;p-=k*d;
p.y+=bw*(hump(p,B.xy,58.)*(bw<0.?-.2:1.)+hump(p,B.zw,58.))*15.;
p.y+=sm*(hump(p,M.xy,50.)+hump(p,M.zw,50.))*15.;p.x+=sm*(hump(p,M.xy,60.)-hump(p,M.zw,60.))*7.;
float lid=0.;vec2 sp=p;
for(int i=0;i<2;i++){vec4 e=i==0?E0:E1;vec2 q=(p-e.xy)/e.zw;float l=length(q);
 if(l<1.02)sp=p-gaze*e.zw*vec2(.34,.22)*(1.-sst(.45,1.,l));
 float w=1.-sst(1.,1.35,abs(q.x));float top=-1.35*sqrt(max(0.,1.-q.x*q.x*.5)),y0=mix(top,1.0*sqrt(max(0.,1.-q.x*q.x*.55)),bl);
 if(bl>.01&&w>0.&&q.y>top-.3&&q.y<y0){sp=vec2(p.x,e.y+e.w*(top-.35-(q.y-top)*.28));lid=w*(.14+.10*q.y);}
 if(bl>.01&&w>0.&&abs(q.y-y0)<.20)lid=max(lid,w*.85*min(1.,bl*3.));}
vec2 v=sp/S;vec3 c=texture2D(A,clamp(v,.001,.999)).rgb*(1.-lid);vec3 g=dat(p/S);
float n=texture2D(N,gl_FragCoord.xy/256.).r;
float L=dot(c,vec3(.3,.59,.11));vec3 mo=min(1.,pow(L,1.08)*1.16)*mix(ac*.62+.36,vec3(1.,.99,.955),sst(.25,.85,L)*.80);float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));mo=mix(mo,c*1.05,.30+.32*sst(.25,.8,sat));
float on=1.-sst(-.05,.05,g.b+(n-.5)*.10-(P*1.2-.1));c=mix(mo,c,on);
c+=ac*exp(-pow((g.b-(P*1.2-.1))/.03,2.))*L*.35*step(.004,P)*step(P,.995);
float py=R.y+u.y*R.w,f=1.-sst(cut-ed.x,cut,py+(n-.5)*ed.x*.8);
float x=sst(0.,.03,u.x)*sst(0.,.03,1.-u.x)*sst(0.,.02,u.y);f*=x*al;
gl_FragColor=vec4(c*f*dim,g.g*f);}`;
/* where the felt has been across, to leave room for a name */
const WIPE=HD+`varying vec2 u;uniform sampler2D N;uniform vec4 R;uniform float al;void main(){vec2 p=u*R.zw;float a=texture2D(N,vec2(p.x/900.,p.y/170.)+R.xy*.01).r,b=texture2D(N,vec2(p.x/1400.,p.y/60.)).b;
float y=abs(u.y-.5)*2.+(a-.5)*.34,x=min(u.x,1.-u.x)*R.z/R.w+(b-.5)*.5;float w=(1.-sst(.62,1.,y))*sst(.0,.5,x);w*=.80+.17*b;gl_FragColor=vec4(vec3(.055,.06,.058)*w*(b*b)*1.3,w*al);}`;
const WORD=HD+`varying vec2 u;uniform sampler2D A,N;uniform float al,px;void main(){vec4 c=texture2D(A,vec2(u.x,u.y));vec2 g=gl_FragCoord.xy/px;float a=texture2D(N,g/150.).r,b=texture2D(N,vec2(g.x+g.y*.6,g.y-g.x*.6)*vec2(.0028,.018)).r;
float k=sst(.02,.42,a*.75+b*.55-.12);k=.30+.70*k;gl_FragColor=c*k*al;}`;
const VS=HD+`varying vec2 u;uniform sampler2D C,X,N,Z;uniform vec2 V,lt;uniform vec4 sc;uniform float G,px,t,qt;
vec4 dst(vec2 q){vec4 d=texture2D(X,q);d.xy=(d.xy-.502)*2.;return d;}
void main(){vec2 q=vec2(u.x,u.y);vec4 d=dst(q);vec2 g=q*V/px;float n=texture2D(N,g/256.*1.7).r,big=texture2D(N,g/900.).r;
float a=max(d.z,clamp(G*1.7-big*.7,0.,1.));float gone=sst(0.,.16,a*1.25-n);
vec2 w=d.xy*a*.05;vec4 c=texture2D(C,vec2(q.x,1.-q.y)),s=c;
if(a>.01){s=(c+texture2D(C,vec2(q.x,1.-q.y)-w*vec2(1.,-1.)*.6)+texture2D(C,vec2(q.x,1.-q.y)-w*vec2(1.,-1.)*1.3)+texture2D(C,vec2(q.x,1.-q.y)+vec2(.006,.004)*a)+texture2D(C,vec2(q.x,1.-q.y)-vec2(.005,.007)*a))*.2;c=mix(c,vec4(s.rgb*.20,s.a*.55),gone);}
vec3 z=texture2D(Z,(q-.5)*sc.xy+.5+sc.zw).rgb*.46;
z=mix(z,vec3(.046,.056,.057),qt);vec2 l=(q-lt)*vec2(V.x/V.y,1.);float r=.72+.75*exp(-dot(l,l)*2.6);z*=r;z*=.55+.45*sst(1.25,.35,1.);
vec2 e=min(q,1.-q);z*=.62+.38*sst(0.,.22,min(e.x*V.x/V.y*1.4,e.y));
gl_FragColor=vec4(z*(1.-c.a*.88)+c.rgb,1.);}`;
const GV=`precision highp float;attribute vec4 h;uniform sampler2D C,X,N;uniform vec2 V;uniform float G,px,t;varying vec3 c;varying float r;
void main(){vec2 q=h.xy;vec4 d=texture2D(X,q);d.xy=(d.xy-.502)*2.;float big=texture2D(N,q*V/px/900.).r;float a=max(d.z,clamp(G*1.7-big*.7,0.,1.));
vec4 s=texture2D(C,vec2(q.x,1.-q.y));c=s.rgb;float L=max(c.r,max(c.g,c.b));r=h.w;gl_PointSize=0.;gl_Position=vec4(3.,3.,0.,1.);
if(a>.015&&L>.10&&a*1.25>h.z*.8){vec2 p=q*V/px;float w=a*a*(3.-2.*a);
vec2 k=vec2(sin(p.y*.021+t*.9+h.w*2.)+sin(p.y*.047-t*.6),cos(p.x*.019-t*.8+h.z*2.)+cos(p.x*.043+t*.7));
vec2 o=d.xy*w*(60.+230.*h.w*h.w)+k*w*(5.+26.*h.z)+vec2(0.,w*w*(6.+90.*h.w*h.z));
if(G>0.){vec2 m=(q-vec2(.5,.45))*V/px;float gg=clamp(G*1.7-big*.7,0.,1.);gg*=gg;o+=(normalize(m+.01)*(30.+210.*h.w)+vec2(-m.y,m.x)*(.25+.55*h.z)+vec2(0.,-60.*h.z))*gg;}
p+=o;c*=.75+.5*h.z;c=min(c*1.12,1.);vec2 z=p*px/V*2.-1.;gl_Position=vec4(z.x,-z.y,0.,1.);gl_PointSize=px*(1.3+2.3*h.w*h.w*h.w)*(1.-.2*w);}}`;
const GF='precision highp float;varying vec3 c;varying float r;void main(){vec2 p=gl_PointCoord-.5;float a=atan(p.y,p.x);if(length(p)>.40+.10*sin(a*3.+r*20.))discard;gl_FragColor=vec4(c,1.);}';
let cv,gl,Pg={},T={},bq,bg,NG=0,fb,ft,xt,wt,W=0,H=0,px=1,ok=false,why='',ready=false,faces=[],wipes=[],raf=0,last=0,tm=0,sn=0,lt=[.25,.1],G=0,Gt=0,swap=null,Gd=0,q=1,slow=0,frames=0,ims={},scroll=null,wordA=0,hasW=false,quiet=0;
/* the loose dust, kept as a coarse grid */
let gw=0,gh=0,vx,vy,am,bx,buf,stir=0;
const mk=(v,f)=>{const s=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));return o};const p=gl.createProgram();gl.attachShader(p,s(gl.VERTEX_SHADER,v));gl.attachShader(p,s(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,v===GV?'h':'q');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
const tex=(im,wrap,fil)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const pr=(a,b)=>gl.texParameteri(gl.TEXTURE_2D,a,b);pr(gl.TEXTURE_WRAP_S,wrap||gl.CLAMP_TO_EDGE);pr(gl.TEXTURE_WRAP_T,wrap||gl.CLAMP_TO_EDGE);pr(gl.TEXTURE_MIN_FILTER,fil||gl.LINEAR);pr(gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(im){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);if(fil===gl.LINEAR_MIPMAP_LINEAR)gl.generateMipmap(gl.TEXTURE_2D)}return t};
const img=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>r(i));i.onerror=j;i.src=s});
function init(){gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,premultipliedAlpha:true,preserveDrawingBuffer:Q.has('keep'),powerPreference:'high-performance'});if(!gl)throw Error('no webgl');
 if(gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)<3)throw Error('no vertex textures');
 gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
 Pg={face:mk(VQ,FACE),wipe:mk(VQ,WIPE),word:mk(VQ,WORD),vs:mk(VQ,VS),gr:mk(GV,GF)};
 for(const k in F){T[k]=tex(ims[k]);T[k+'-d']=tex(ims[k+'-d'])}T.n=tex(ims.grain,gl.REPEAT);T.z=tex(ims.slate,gl.CLAMP_TO_EDGE);
 bq=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bq);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);bg=gl.createBuffer();
 fb=gl.createFramebuffer();ft=xt=wt=null;W=0;size()}
function size(){const w=innerWidth,h=Math.max(innerHeight,document.documentElement.clientHeight),d=Math.min(devicePixelRatio||1,2.5)*q,nw=Math.round(w*d),nh=Math.round(h*d);if(!gl||nw===W&&nh===H)return false;W=cv.width=nw;H=cv.height=nh;px=W/w;cv.style.height=h+'px';
 if(ft)gl.deleteTexture(ft);ft=tex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ft,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('framebuffer');
 gw=w>h?96:52;gh=Math.max(16,Math.round(gw*h/w));vx=new Float32Array(gw*gh);vy=new Float32Array(gw*gh);am=new Float32Array(gw*gh);bx=new Float32Array(gw*gh);buf=new Uint8Array(gw*gh*4);if(xt)gl.deleteTexture(xt);xt=tex();push();
 NG=+Q.get('grains')||Math.min(170000,Math.round(w*h*.42));let s=7;const R=()=>{s=(s*16807)%2147483647;return s/2147483647},a=new Float32Array(NG*4);for(let i=0;i<NG*4;i++)a[i]=R();gl.bindBuffer(gl.ARRAY_BUFFER,bg);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return true}
function push(){for(let i=0,j=0;i<gw*gh;i++){buf[j++]=128+Math.max(-1,Math.min(1,vx[i]))*127;buf[j++]=128+Math.max(-1,Math.min(1,vy[i]))*127;buf[j++]=Math.min(1,am[i])*255;buf[j++]=255}gl.bindTexture(gl.TEXTURE_2D,xt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gw,gh,0,gl.RGBA,gl.UNSIGNED_BYTE,buf)}
/* a finger, a breath or a slap: x and y in page pixels, push in pixels a second */
function smear(x,y,dx,dy,r=46,a=1){if(!gw||calm.matches)return;const c=innerWidth/gw,cx=x/c,cy=y/c,R=r/c,m=Math.ceil(R*2);const k=1/900;for(let j=Math.max(0,cy-m|0);j<Math.min(gh,cy+m+1);j++)for(let i=Math.max(0,cx-m|0);i<Math.min(gw,cx+m+1);i++){const X=(i+.5-cx)/R,Y=(j+.5-cy)/R,w=Math.exp(-(X*X+Y*Y)*1.4)*a,o=j*gw+i;if(w<.02)continue;vx[o]+=(dx*k+X*.28-vx[o])*Math.min(1,w*.75);vy[o]+=(dy*k+Y*.28-vy[o])*Math.min(1,w*.75);am[o]=Math.min(1,am[o]+w*.75)}stir=1;wake()}
function flow(dt){if(!stir)return;const e=Math.exp(-dt/.95),l=dt*.16;let mx=0;const b=Math.min(.22,dt*4);for(const f of[vx,vy,am]){for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const o=j*gw+i;bx[o]=f[o]+b*((f[i?o-1:o]+f[i<gw-1?o+1:o]+f[j?o-gw:o]+f[j<gh-1?o+gw:o])*.25-f[o])}f.set(bx)}
 for(let i=0;i<am.length;i++){am[i]=Math.max(0,am[i]*e-l*.5);if(am[i]>mx)mx=am[i];else if(am[i]===0){vx[i]*=.9;vy[i]*=.9}}if(mx<.012){am.fill(0);vx.fill(0);vy.fill(0);stir=0}push()}
const quad=(p,x,y,w,h)=>{gl.uniform4f(p.u.R,x,y,w,h);gl.uniform2f(p.u.V,W,H);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)},bind=(i,t,l)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);if(l)gl.uniform1i(l,i)};
const use=n=>{const p=Pg[n];gl.useProgram(p.p);return p};
const mouse={x:-1,y:-1,t:-9};
function place(f){if(!f.el)return f;const r=f.el.getBoundingClientRect(),c=F[f.who].c;f.x=r.left+r.width*(f.fx||.5);f.s=Math.min(r.height*(f.fs||.86),r.width*1.0);f.y=r.top+r.height*(f.fy||.50);f.cut=r.bottom+(f.over||0);return f}
const ease=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-dt*k));
function live(f,dt,i){/* the small things that make a face look inhabited */
 f.nb-=dt;if(f.nb<0){f.bt=0;f.nb=2.4+Math.random()*4.2;if(Math.random()<.18)f.nb=.28}
 if(f.bt>=0){f.bt+=dt;const x=f.bt/.30;f.bl=x<.35?x/.35:x<.5?1:Math.max(0,1-(x-.5)/.5);if(x>=1)f.bt=-1}else f.bl=0;
 let gx,gy;const on=tm-mouse.t<2.6;if(on){gx=(mouse.x-f.x)/(f.s*1.3);gy=(mouse.y-f.y)/(f.s*1.2)}else{f.ns-=dt;if(f.ns<0){f.ns=1.1+Math.random()*3;const r=Math.random();if(r<.5){f.ix=0;f.iy=0}else{f.ix=(Math.random()-.5)*1.5;f.iy=(Math.random()-.5)*.6}}gx=f.ix;gy=f.iy}
 gx=Math.max(-1,Math.min(1,gx));gy=Math.max(-1,Math.min(1,gy));f.gx=ease(f.gx,gx,on?14:22,dt);f.gy=ease(f.gy,gy,on?14:22,dt);
 let lx=gx*.75+Math.sin(tm*.43+i*2.1)*.22,ly=gy*.55+Math.sin(tm*.31+i)*.12;
 if(f.rt>0){f.rt-=dt;const w=Math.min(1,f.rt*2);if(f.rk<0)lx+=Math.sin(f.rt*15)*.85*w;else ly+=Math.sin(f.rt*10)*.5*w}
 f.lx=ease(f.lx,lx,3.4,dt);f.ly=ease(f.ly,ly,3.4,dt);const r=f.rt>0?f.rk:0;f.sm=ease(f.sm,r>0?1:r<0?-.75:f.mood||0,7,dt);f.bw=ease(f.bw,r>0?.85:r<0?-1:0,8,dt);if(f.wait>0)f.wait-=dt;else f.p=ease(f.p,f.to,f.slow||1.5,dt);if(Math.abs(f.p-f.to)<.0005)f.p=f.to;f.al=ease(f.al,f.at,6,dt);f.dim=ease(f.dim,f.dt,6,dt)}
function draw(dt){size();const still=calm.matches;gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.enableVertexAttribArray(0);gl.bindBuffer(gl.ARRAY_BUFFER,bq);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 let p=use('face');gl.uniform1i(p.u.N,2);bind(2,T.n);
 faces.forEach((f,i)=>{place(f);if(!still)live(f,dt,i);else{f.p=f.to;f.al=f.at;f.dim=f.dt;f.gx=f.gy=f.lx=f.ly=f.bl=0}const c=F[f.who],k=f.s/c.c[2]*px,x=f.x*px-c.c[0]*k,y=f.y*px-c.c[1]*k;if(f.al<.004||y>H||y+1500*k<0)return;
  bind(0,T[f.who],p.u.A);bind(1,T[f.who+'-d'],p.u.D);const u=p.u;gl.uniform2f(u.look,f.lx,f.ly);gl.uniform2f(u.gaze,f.gx,f.gy);gl.uniform1f(u.t,still?0:tm*1.25+i*1.7);gl.uniform1f(u.P,f.p);gl.uniform1f(u.al,f.al);gl.uniform1f(u.bl,f.bl);gl.uniform1f(u.sm,f.sm);gl.uniform1f(u.bw,f.bw);gl.uniform1f(u.dim,f.dim);gl.uniform1f(u.cut,(f.cut||1e5)*px);gl.uniform2f(u.ed,(f.edge||60)*px,0);gl.uniform4f(u.E0,...c.e[0]);gl.uniform4f(u.E1,...c.e[1]);gl.uniform4f(u.B,...c.b[0],...c.b[1]);gl.uniform4f(u.M,...c.m[0],...c.m[1]);gl.uniform3f(u.ac,...c.a);quad(p,x,y,1200*k,1500*k);
  for(const w of f.ws||(f.w?[f.w]:[])){gl.enable(gl.BLEND);p=use('wipe');bind(2,T.n,p.u.N);gl.uniform1f(p.u.al,f.al);quad(p,...w.map(v=>v*px));p=use('face');gl.uniform1i(p.u.N,2)}});
 if(hasW){p=use('word');bind(0,wt,p.u.A);bind(2,T.n,p.u.N);gl.uniform1f(p.u.al,wordA=1);gl.uniform1f(p.u.px,px);quad(p,0,0,W,H)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.disable(gl.BLEND);p=use('vs');bind(0,ft,p.u.C);bind(1,xt,p.u.X);bind(2,T.n,p.u.N);bind(3,T.z,p.u.Z);const a=(W/H)/(1024/1755),sx=a>1?1:a,sy=a>1?1/a:1;gl.uniform4f(p.u.sc,sx,sy,0,a>1?-.12:0);gl.uniform2f(p.u.lt,lt[0],lt[1]);quiet=ease(quiet,document.body.classList.contains('deep')?.62:0,5,dt);gl.uniform1f(p.u.qt,quiet);gl.uniform1f(p.u.G,G);gl.uniform1f(p.u.px,px);quad(p,0,0,W,H);
 if((stir||G>0)&&!still){p=use('gr');bind(0,ft,p.u.C);bind(1,xt,p.u.X);bind(2,T.n,p.u.N);gl.uniform2f(p.u.V,W,H);gl.uniform1f(p.u.G,G);gl.uniform1f(p.u.px,px);gl.uniform1f(p.u.t,tm);gl.bindBuffer(gl.ARRAY_BUFFER,bg);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.enable(gl.BLEND);gl.drawArrays(gl.POINTS,0,NG)}
 if(!ok){const b=new Uint8Array(4);gl.readPixels(W>>1,H>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);const s=b[0]+b[1]+b[2];if(b[3]!==255&&s===0||s>760&&!faces.length)throw Error('drew nothing');ok=true;document.body.classList.add('live')}frames++}
function loop(t){raf=0;if(document.hidden||!gl||gl.isContextLost())return;let dt=Math.max(0,Math.min(.05,(t-last)/1e3));const busy=stir||G>0||tm-mouse.t<3||faces.some(f=>f.rt>0||Math.abs(f.p-f.to)>.001||Math.abs(f.al-f.at)>.01);
 if(!busy&&t-last<30){raf=requestAnimationFrame(loop);return}
 if(t-last>42&&t-last<400&&busy){if(++slow>26&&q>.55){q*=.82;slow=0}}else slow=Math.max(0,slow-.5);
 last=t;tm+=dt;if(Gd){G+=dt*(Gd>0?3.4:-1.05);if(Gd>0&&G>=1){G=1;Gd=-1;const s=swap;swap=null;if(s)s()}else if(Gd<0&&G<=0){G=0;Gd=0}}
 flow(dt);lt[0]=ease(lt[0],tm-mouse.t<3?mouse.x/innerWidth:.22+.16*Math.sin(tm*.16),2,dt);lt[1]=ease(lt[1],tm-mouse.t<3?mouse.y/innerHeight:.12+.05*Math.sin(tm*.11),2,dt);
 try{draw(dt)}catch(e){dead(e);return}if(!calm.matches||G>0||frames<4)raf=requestAnimationFrame(loop)}
const wake=()=>{if(gl&&!raf&&!document.hidden){last=performance.now()-16;raf=requestAnimationFrame(loop)}};
function dead(e){why=String(e&&e.message||e);gl=null;if(raf)cancelAnimationFrame(raf);raf=0;if(cv)cv.remove();document.body.classList.remove('live');document.body.classList.add('flat');if(swap){const s=swap;swap=null;s()}flat()}
/* no graphics: the same portraits as still pictures */
function flat(){document.querySelectorAll('.still').forEach(e=>e.remove());if(gl)return;faces.forEach(f=>{const host=f.el||f.host;if(!host||!ims[f.who])return;const c=F[f.who];let x,y,s=f.s;const r=host.getBoundingClientRect();if(f.el){place(f);s=f.s}x=f.x-r.left;y=f.y-r.top;const k=s/c.c[2],i=new Image;i.src=ims[f.who].src;i.alt='';i.className='still';i.style.cssText=`left:${x-c.c[0]*k}px;top:${y-c.c[1]*k}px;width:${1200*k}px;height:${1500*k}px;filter:${f.to<.02?'grayscale(1)':`saturate(${Math.min(1,.35+f.to)})`}`;host.append(i)})}
const API={F,smear,
 async load(ART){cv=document.createElement('canvas');cv.id='slate';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);const L=[...Object.keys(F).flatMap(k=>[k,k+'-d']),'grain','slate'];
  await Promise.all(L.map(async k=>{ims[k]=await img(ART[k])}));
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(raf)cancelAnimationFrame(raf);raf=0});cv.addEventListener('webglcontextrestored',()=>{try{init();if(API.re)API.re();wake()}catch(e){dead(e)}});
  if(Q.has('nogl')){dead('asked');return}
  try{init();draw(0)}catch(e){dead(e)}ready=true;
  addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.t=tm;if(calm.matches)return;wake()},{passive:true});addEventListener('pointerdown',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.t=tm},{passive:true});
  let z=0;addEventListener('resize',()=>{clearTimeout(z);z=setTimeout(()=>{if(API.re)API.re();if(!gl)flat();wake();if(calm.matches&&gl)draw(0)},120)});document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});wake()},
 /* faces: [{who,el}|{who,x,y,s,cut,w}], p is how much is coloured in, from is where it starts */
 mount(host,L,o={}){const old=o.keep?faces:[];faces=L.map((f,i)=>{const was=old.find(q=>q.who===f.who);return{lx:0,ly:0,gx:0,gy:0,ix:0,iy:0,ns:Math.random(),nb:1+Math.random()*3+i*.4,bt:-1,bl:0,sm:0,bw:0,rt:0,dim:1,dt:1,at:1,al:1,...(was?{lx:was.lx,ly:was.ly}:{}),host,...f,p:f.from===undefined?f.p||0:f.from,to:f.p||0}});if(gl){frames=0;if(calm.matches)draw(0);wake()}else flat()},
 words(fn){if(!gl)return;if(!fn){hasW=false;return}const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.scale(px,px);fn(x);if(wt)gl.deleteTexture(wt);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);wt=tex(c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);hasW=true;wake()},
 unmount(){faces=[];hasW=false;API.re=null;document.querySelectorAll('.still').forEach(e=>e.remove());wake()},
 /* everything on the slate goes up in dust, fn changes the page, and the dust settles into the new picture */
 turn(fn){if(!gl||calm.matches){fn();if(gl)draw(0);return}if(swap){const s=swap;swap=null;s()}swap=fn;Gd=1;wake()},
 progress(who,p){for(const f of faces)if(f.who===who)f.to=p;gl?wake():flat()},
 react(who,k){for(const f of faces)if(f.who===who){f.rk=k;f.rt=k>0?1.7:1.1}wake()},
 set(who,o){for(const f of faces)if(who===true||f.who===who){if(o.al!==undefined)f.at=o.al;if(o.dim!==undefined)f.dt=o.dim}if(calm.matches&&gl)draw(0);wake()},
 finish(){if(swap){const s=swap;swap=null;s()}G=0;Gd=0;stir=0;if(am){am.fill(0);push()}for(const f of faces){f.p=f.to;f.al=f.at}},
 get live(){return!!gl},get why(){return why},get busy(){return stir||G>0},get state(){return{G,q,W,H,faces,frames,NG}},step(dt){if(gl){tm+=dt;flow(dt);draw(dt)}},rise(){if(gl&&!calm.matches){G=1;Gd=-1}},G(v){G=v;Gd=0},grab(){return cv}};
window.Slate=API;
const Dust=window.Dust={puff(x,y,n,v){for(let i=0;i<3;i++)smear(x+(i-1)*18,y,(Math.random()-.5)*600*v,-500*v,24+n*.5,.7)}};
})();
