(function(){
'use strict';
const canvas=document.getElementById('engine3d'),ctx=canvas.getContext('2d'),wrap=canvas.parentElement;
let yaw=-0.66,pitch=0.34,zoom=1,drag=null,faces=[],W=920,H=560,scale=1;
const offsets=[0,180,540,360],xs=[-2.85,-0.95,0.95,2.85];
function transform(p){const x=p[0],y=p[1]-1.8,z=p[2];const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);const xx=x*cy-z*sy,zz=x*sy+z*cy;return [xx,y*cp-zz*sp,y*sp+zz*cp]}
function project(p){const v=transform(p),f=14/(14-v[2]);return [W/2+v[0]*scale*f,H*.54-v[1]*scale*f,v[2]]}
function poly(points,color,stroke,alpha){let q=points.map(project);faces.push({q,depth:q.reduce((s,p)=>s+p[2],0)/q.length,color,stroke:stroke||'rgba(8,20,26,.55)',alpha:alpha===undefined?1:alpha})}
function box(x0,x1,y0,y1,z0,z1,colors){const v=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],cs=colors||['#425c64','#658088','#7d969b','#344d56','#9badad','#293f47'];[[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]].forEach((f,i)=>poly(f.map(j=>v[j]),cs[i]))}
function cylinder(cx,cy,cz,r,h,color1,color2,alpha){const n=20;for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;let pts=[[cx+r*Math.cos(a),cy,cz+r*Math.sin(a)],[cx+r*Math.cos(b),cy,cz+r*Math.sin(b)],[cx+r*Math.cos(b),cy+h,cz+r*Math.sin(b)],[cx+r*Math.cos(a),cy+h,cz+r*Math.sin(a)]];poly(pts,i%4<2?color1:color2,'rgba(20,39,44,.45)',alpha)}let top=[];for(let i=0;i<n;i++){let a=i*2*Math.PI/n;top.push([cx+r*Math.cos(a),cy+h,cz+r*Math.sin(a)])}poly(top,color1,'rgba(18,38,43,.7)',alpha)}
function rod(a,b,r,c1,c2){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)||1;let ux=-dy/len,uy=dx/len,uz=0,ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;let vx=(dy*uz-dz*uy)/len,vy=(dz*ux-dx*uz)/len,vz=(dx*uy-dy*ux)/len,n=10;for(let i=0;i<n;i++){let t=i*2*Math.PI/n,s=(i+1)*2*Math.PI/n;let p=(v,k)=>[v[0]+r*(ux*Math.cos(k)+vx*Math.sin(k)),v[1]+r*(uy*Math.cos(k)+vy*Math.sin(k)),v[2]+r*(uz*Math.cos(k)+vz*Math.sin(k))];poly([p(a,t),p(a,s),p(b,s),p(b,t)],i%3?c1:c2,'rgba(15,30,36,.5)')}}
function draw(){const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height){requestAnimationFrame(draw);return}const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}W=w;H=h;scale=Math.min(W/11.6,H/7.5)*zoom;ctx.clearRect(0,0,W,H);let grad=ctx.createRadialGradient(W*.5,H*.4,0,W*.5,H*.5,W*.7);grad.addColorStop(0,'#233c46');grad.addColorStop(1,'#071820');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);faces=[];
// Structural block, open on its near side so the mechanism remains visible.
box(-4.05,4.05,-.05,.38,-1.15,1.15,['#354d56','#445f67','#233940','#657f86','#6b858c','#344c54']);
box(-4.05,-3.82,.38,3.35,-1.1,1.1);box(3.82,4.05,.38,3.35,-1.1,1.1);box(-4.05,4.05,.38,3.35,-1.12,-.92,['#3e5962','#5e777c','#354e56','#8aa0a2','#607b80','#455c62']);
// Crankshaft and bearings.
rod([-4.3,.85,0],[4.3,.85,0],.12,'#849da1','#cad6d5');
let a=parseFloat(document.getElementById('angle').textContent)||0;
xs.forEach((x,i)=>{const local=(a+offsets[i])%720,theta=(local%360)*Math.PI/180,down=(1-Math.cos(theta))/2,py=3.05-1.32*down,k=[x,.85+.36*Math.cos(theta),.36*Math.sin(theta)];
// Crank webs are connected to the moving crankpin.
rod([x-.24,.85,0],[x-.24,k[1],k[2]],.13,'#b9c9c8','#e0e9e7');rod([x+.24,.85,0],[x+.24,k[1],k[2]],.13,'#7c969a','#c4d2d0');rod([x-.25,k[1],k[2]],[x+.25,k[1],k[2]],.105,'#9cb1b2','#e1e9e7');
rod([x,py+.05,0],k,.10,'#a4b6b7','#e5eae6');cylinder(x,py-.16,0,.61,.53,'#c9d5d3','#879da0',1);cylinder(x,py+.30,0,.612,.045,'#435b60','#718b8d',1);cylinder(x,py+.41,0,.614,.04,'#485e62','#7c9292',1);
// Light cylinder sleeves expose the pistons.
for(let j=0;j<20;j++){let t=j*2*Math.PI/20,u=(j+1)*2*Math.PI/20;if(Math.sin((t+u)/2)>0.20)continue;poly([[x+.68*Math.cos(t),1.5,.68*Math.sin(t)],[x+.68*Math.cos(u),1.5,.68*Math.sin(u)],[x+.68*Math.cos(u),3.85,.68*Math.sin(u)],[x+.68*Math.cos(t),3.85,.68*Math.sin(t)]],'#9db3b2','rgba(166,191,188,.65)',.22)}
let phase=Math.floor(local/180);if(phase===2&&local%180<25){cylinder(x,3.50,0,.23,.20,'#fff6ac','#ffa449',.85)}
});
// Cylinder head, valve cover, bolts and inlet manifold.
box(-4.16,4.16,3.83,4.20,-1.18,1.18,['#6d858b','#789298','#405b61','#a6babc','#82999c','#526c72']);box(-3.95,3.95,4.22,4.73,-.80,.80,['#263e47','#3d5961','#304b52','#708b90','#536f76','#263f47']);
xs.forEach(x=>{cylinder(x,4.74,0,.12,.13,'#c8d7d4','#839a9a');rod([x,4.74,-.55],[x,5.03,-.55],.06,'#c6d5d1','#eef3ec');cylinder(x,4.92,-.55,.105,.16,'#374f56','#6b8689')});
rod([-4.0,4.94,-.78],[4.0,4.94,-.78],.16,'#3b8a7b','#70c9b2');xs.forEach(x=>rod([x,4.94,-.78],[x,4.55,-.70],.095,'#398c7c','#6fd3b9'));
// Mounting feet and fasteners.
box(-3.6,-2.7,-.30,-.02,-1.43,1.43);box(2.7,3.6,-.30,-.02,-1.43,1.43);
faces.sort((a,b)=>a.depth-b.depth);faces.forEach(f=>{ctx.globalAlpha=f.alpha;ctx.beginPath();f.q.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle=f.stroke;ctx.lineWidth=Math.max(.65,dpr*.6);ctx.stroke()});ctx.globalAlpha=1;
ctx.fillStyle='#a5c6c7';ctx.font=`${Math.max(11,14*dpr)}px Arial`;ctx.fillText('MODELO 3D ILUSTRATIVO · H₂',18*dpr,26*dpr);requestAnimationFrame(draw)}
wrap.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};wrap.classList.add('dragging');wrap.setPointerCapture(e.pointerId)});wrap.addEventListener('pointermove',e=>{if(!drag)return;yaw+=(e.clientX-drag.x)*.009;pitch=Math.max(-.4,Math.min(1.15,pitch+(e.clientY-drag.y)*.007));drag={x:e.clientX,y:e.clientY}});function release(){drag=null;wrap.classList.remove('dragging')}wrap.addEventListener('pointerup',release);wrap.addEventListener('pointercancel',release);wrap.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.65,Math.min(1.8,zoom*(e.deltaY<0?1.1:.9)))},{passive:false});document.getElementById('zoomIn').onclick=()=>{zoom=Math.min(1.8,zoom*1.15)};document.getElementById('zoomOut').onclick=()=>{zoom=Math.max(.65,zoom/1.15)};document.getElementById('resetView').onclick=()=>{yaw=-.66;pitch=.34;zoom=1};requestAnimationFrame(draw);
})();