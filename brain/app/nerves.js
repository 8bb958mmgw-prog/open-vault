/* The neurons behind the brain. They are grown once on a canvas, and each strand also stores how long a signal takes to
   reach it, so the shader can run impulses along thousands of branches for the price of two texture reads. */
window.Nerves=(()=>{
function grow(W,H){
 const big=W>=900,tw=W*2,th=H*2,k=Math.min(1,2048/Math.max(tw,th)),cw=Math.round(tw*k),ch=Math.round(th*k);
 const mk=()=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d',{willReadFrequently:true});x.scale(k,k);x.fillStyle='#000';x.fillRect(0,0,tw,th);x.lineCap='round';x.lineJoin='round';return[c,x]};
 const[A,a]=mk(),[B,b]=mk();let sd=big?77:41;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const cx=tw/2,cy=th/2,gap=big?205:158,cells=[],SPD=760;
 for(let n=0;n<5000&&cells.length<140;n++){const x=R()*tw,y=R()*th,far=Math.hypot((x-cx)/(big?270:165),(y-cy)/(big?220:170));if(far<1)continue;if(cells.every(c=>Math.hypot(c.x-x,c.y-y)>gap))cells.push({x,y,r:(big?6.5:4.6)*(.75+R()*.6),id:R(),far})}
 // one strand: a wandering path. ph gives the arrival time at each step
 const strand=(x,y,dir,len,w0,w1,ph0,dph,id,aim,bend,out)=>{const st=4.5;let turn=0;const n=Math.max(2,len/st|0);for(let i=0;i<n;i++){const f=i/n,w=w0+(w1-w0)*f;turn=turn*.84+(R()-.5)*bend*.72;dir+=turn;if(aim){let d=Math.atan2(aim.y-y,aim.x-x)-dir;d=Math.atan2(Math.sin(d),Math.cos(d));dir+=d*(.03+.13*f)}
   const nx=x+Math.cos(dir)*st,ny=y+Math.sin(dir)*st,ph=Math.min(.985,Math.max(.01,ph0+dph*i*st));
   b.strokeStyle=`rgb(255,${Math.round(ph*255)},${Math.round(id*255)})`;b.lineWidth=w*1.4+4.5;b.beginPath();b.moveTo(x,y);b.lineTo(nx,ny);b.stroke();
   for(const[m,al]of[[5.5,.055],[2.6,.13],[1,.75]]){a.strokeStyle=`rgba(255,255,255,${al*(aim&&m===1&&i%11===0?.35:1)})`;a.lineWidth=w*m;a.beginPath();a.moveTo(x,y);a.lineTo(nx,ny);a.stroke()}
   x=nx;y=ny;if(out)out(x,y,dir,i,n,ph,w);if(aim&&Math.hypot(aim.x-x,aim.y-y)<(aim.r||8))break}return[x,y,dir]};
 const branch=(x,y,dir,len,w,ph,id,dep)=>{const e=strand(x,y,dir,len,w,w*.62,ph,-1/SPD,id,null,.13,(X,Y,d,i,n,p,ww)=>{if(dep<2&&R()<.05){a.fillStyle='rgba(255,255,255,.5)';a.beginPath();a.arc(X+Math.sin(d)*ww*1.5,Y-Math.cos(d)*ww*1.5,.9,0,7);a.fill()}});
   if(dep<3&&w>.5){const q=ph-len/SPD,s=.28+R()*.38;branch(e[0],e[1],e[2]+s,len*(.62+R()*.3),w*.66,q,id,dep+1);if(R()<.86)branch(e[0],e[1],e[2]-s*(.7+R()*.6),len*(.55+R()*.3),w*.6,q,id,dep+1)}};
 cells.forEach((c,i)=>{const PH=.20; // signals gather in the dendrites, reach the body, then leave down the axon
   const into=c.far<(big?2.6:3.4)&&R()<.62;let aim;if(into){const t=Math.atan2(c.y-cy,c.x-cx)+(R()-.5)*.7;aim={x:cx+Math.cos(t)*(big?90:50),y:cy+Math.sin(t)*(big?70:50),r:14}}
   else{const o=cells.map((q,j)=>[Math.hypot(q.x-c.x,q.y-c.y),j]).filter(q=>q[1]!==i).sort((p,q)=>p[0]-q[0]).slice(0,4);aim=o.length?cells[o[R()*o.length|0][1]]:null}
   const ax=aim?Math.atan2(aim.y-c.y,aim.x-c.x):R()*6.28,L=aim?Math.hypot(aim.x-c.x,aim.y-c.y)*1.5:200;
   const n=4+(R()*3|0);for(let j=0;j<n;j++){const d=ax+.75+(6.283-1.5)*(j+.5)/n+(R()-.5)*.35;branch(c.x+Math.cos(d)*c.r*.7,c.y+Math.sin(d)*c.r*.7,d,(big?34:25)*(.8+R()*.6),c.r*.40,PH,c.id,0)}
   if(aim){const e=strand(c.x,c.y,ax+(R()-.5)*.9,L,c.r*.34,c.r*.20,PH,1/SPD,c.id,aim,.10);for(let j=0;j<3;j++){const E=strand(e[0],e[1],e[2]+(j-1)*.7,14+R()*10,.8,.6,Math.min(.9,PH+L/SPD*.8),1/SPD,c.id,null,.1);a.fillStyle='rgba(255,255,255,.8)';a.beginPath();a.arc(E[0],E[1],1.8,0,7);a.fill()}}
   b.fillStyle=`rgb(255,${Math.round(PH*255)},${Math.round(c.id*255)})`;b.beginPath();b.arc(c.x,c.y,c.r*2.6,0,7);b.fill();
   for(const[m,al]of[[2.6,.07],[1.8,.12],[1.35,.2]]){a.fillStyle=`rgba(255,255,255,${al})`;a.beginPath();a.arc(c.x,c.y,c.r*m,0,7);a.fill()}
   a.fillStyle='rgba(255,255,255,.62)';a.beginPath();for(let j=0;j<=9;j++){const t=j/9*6.283,r=c.r*(1+.16*Math.sin(t*3+c.id*9));a.lineTo(c.x+Math.cos(t)*r,c.y+Math.sin(t)*r)}a.fill();
   a.fillStyle='rgba(0,0,0,.5)';a.beginPath();a.arc(c.x,c.y,c.r*.5,0,7);a.fill();a.fillStyle='#fff';a.beginPath();a.arc(c.x+c.r*.1,c.y,c.r*.2,0,7);a.fill()});
 const p=a.getImageData(0,0,cw,ch),q=b.getImageData(0,0,cw,ch).data,d=p.data;for(let i=0;i<d.length;i+=4){if(q[i]<250)d[i]=0;d[i+1]=q[i+1];d[i+2]=q[i+2]}a.putImageData(p,0,0);
 B.width=B.height=1;return{canvas:A,w:tw,h:th};
}
return{grow}})();
