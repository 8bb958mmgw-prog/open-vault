/* Shared by the vault and by bake/props.js: the lit banking hall that metal reflects, brushed steel, and rounded blocks. */
window.Metal=(()=>{
'use strict';
const TAU=Math.PI*2;
// a hall with real lamps in it. Lamps are brighter than white, so polished metal gets true highlights
function env(T3,ren){const s=new T3.Scene(),box=(w,h,d,x,y,z,c,k)=>{const m=new T3.Mesh(new T3.BoxGeometry(w,h,d),new T3.MeshBasicMaterial({color:new T3.Color(c).multiplyScalar(k),side:T3.DoubleSide}));m.position.set(x,y,z);s.add(m);return m};
 box(24,14,24,0,0,0,0x16241d,.55).material.side=T3.BackSide;
 box(24,.1,24,0,-6.9,0,0x2a1e10,.9);box(24,.1,24,0,6.9,0,0x0e1713,1);
 // in front and above: the lamps the door faces
 box(5.6,2.4,.1,-5.5,5.2,8.5,0xfff0d2,15).lookAt(0,0,0);box(2.2,4.6,.1,8.6,2.6,6.5,0xe8f3ff,7).lookAt(0,0,0);box(9,.34,.1,1,1.9,11.4,0xffe2ac,11);box(9,.22,.1,1,-1.3,11.4,0xffd08a,4);
 for(const x of[-9.5,-5.2,5.2,9.5])box(.5,9,.1,x,0,11.2,0xdfe9dd,x<0?2.4:1.5);
 box(.2,3.6,8,-11.6,1,2,0xffdca0,5);box(.2,1.2,9,11.6,-2.6,0,0xffb866,2.6);box(7,.1,3,0,6.6,2,0xfff6e4,6);box(6,.1,2,-3,-6.6,5,0xe9b264,1.5);
 const p=new T3.PMREMGenerator(ren),r=p.fromScene(s,.012,.1,60).texture;p.dispose();return r}
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h||w;return[c,c.getContext('2d')]};
function tex(T3,c,srgb=true){const t=new T3.CanvasTexture(c);if(srgb)t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;return t}
// rounded block, facing you. w across, h up, d deep, b the bevel
function block(T3,w,h,d,r=.02,b=.008,seg=4){const s=new T3.Shape(),X=w/2-b,Y=h/2-b;r=Math.max(.001,Math.min(r,X,Y)-0);s.moveTo(-X+r,-Y);s.lineTo(X-r,-Y);s.absarc(X-r,-Y+r,r,-Math.PI/2,0);s.lineTo(X,Y-r);s.absarc(X-r,Y-r,r,0,Math.PI/2);s.lineTo(-X+r,Y);s.absarc(-X+r,Y-r,r,Math.PI/2,Math.PI);s.lineTo(-X,-Y+r);s.absarc(-X+r,-Y+r,r,Math.PI,Math.PI*1.5);
 const g=new T3.ExtrudeGeometry(s,{depth:Math.max(.0005,d-2*b),bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:seg,curveSegments:Math.min(8,seg*2)});g.translate(0,0,-(d-2*b)/2);return g}
/* direction of the brushing, for a disc drawn flat. spots=[x,y,r] are the overlapping polished circles bank doors are finished with */
function brushed(T3,size,spots,strength=.9){const d=new Uint8Array(size*size*4),h=size/2,b=strength*255|0;for(let y=0;y<size;y++)for(let x=0;x<size;x++){const X=x-h+.5,Y=y-h+.5,l=Math.hypot(X,Y)||1,k=(y*size+x)*4;d[k]=127.5+X/l*127;d[k+1]=127.5+Y/l*127;d[k+2]=b;d[k+3]=255}
 for(const[a,c,r]of spots){const cx=h+a*h,cy=h+c*h,R=r*h;for(let y=Math.max(0,cy-R|0);y<Math.min(size,cy+R+1);y++)for(let x=Math.max(0,cx-R|0);x<Math.min(size,cx+R+1);x++){const X=x-cx+.5,Y=y-cy+.5,l=Math.hypot(X,Y);if(l>R)continue;const k=(y*size+x)*4,m=l||1;d[k]=127.5+X/m*127;d[k+1]=127.5+Y/m*127;d[k+2]=Math.min(1,l/(R*.16))*b}}
 const t=new T3.DataTexture(d,size,size,T3.RGBAFormat);t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
return{env,cvs,tex,block,brushed,TAU}})();
