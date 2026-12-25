// 幾何積木、程序貼圖、標示牌
import * as THREE from 'three';
import {mergeGeometries} from './addons.js';
export const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(20070105);
export const FONT='"Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif';
export function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
export function tex(c,rep){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const noise=(g,w,h,a,n=2600)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${rnd()>.5?'255,255,255':'0,0,0'},${rnd()*a})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}};
const T={
  tile:tex(canvas(256,256,(g,w,h)=>{g.fillStyle='#d9d6cf';g.fillRect(0,0,w,h);noise(g,w,h,.07);g.strokeStyle='#b5b1a8';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke()}}),1),
  pave:tex(canvas(256,256,(g,w,h)=>{g.fillStyle='#c7c1b6';g.fillRect(0,0,w,h);noise(g,w,h,.12,5000);g.strokeStyle='#a59f94';g.lineWidth=2;for(let y=0;y<4;y++){g.strokeRect(-1,y*64,w+2,64);for(let x=0;x<3;x++){g.beginPath();g.moveTo(x*128+(y%2)*64,y*64);g.lineTo(x*128+(y%2)*64,y*64+64);g.stroke()}}}),1),
  conc:tex(canvas(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);noise(g,w,h,.1,6000);g.strokeStyle='rgba(0,0,0,.13)';g.lineWidth=2;g.strokeRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.16)';for(const x of[64,192])for(const y of[64,192]){g.beginPath();g.arc(x,y,3,0,7);g.fill()}}),1),
  rib:tex(canvas(64,64,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let x=0;x<64;x+=16){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,0,2,64);g.fillStyle='rgba(0,0,0,.07)';g.fillRect(x+8,0,8,64)}}),1),
  curt:tex(canvas(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let x=0;x<4;x++)for(let y=0;y<4;y++){g.fillStyle=`rgba(20,60,80,${.05+rnd()*.14})`;g.fillRect(x*64,y*64,64,64)}g.strokeStyle='#2c3538';g.lineWidth=4;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke()}}),1),
  roof:tex(canvas(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let x=0;x<128;x+=16){const q=g.createLinearGradient(x,0,x+16,0);q.addColorStop(0,'rgba(0,0,0,.45)');q.addColorStop(.4,'rgba(255,255,255,.1)');q.addColorStop(1,'rgba(0,0,0,.3)');g.fillStyle=q;g.fillRect(x,0,16,h)}g.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<128;y+=32)g.fillRect(0,y,w,3)}),1),
  solar:tex(canvas(128,128,(g,w,h)=>{g.fillStyle='#16294a';g.fillRect(0,0,w,h);g.strokeStyle='#8fa6c4';g.lineWidth=5;g.strokeRect(0,0,w,h);g.lineWidth=1;for(let i=0;i<8;i++){g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16,h);g.moveTo(0,i*16);g.lineTo(w,i*16);g.stroke()}}),1),
  bldg:tex(canvas(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);noise(g,w,h,.08);for(let x=0;x<4;x++)for(let y=0;y<4;y++){g.fillStyle=['#6b7d88','#7f8f97','#54666f','#8b979a'][rnd()*4|0];g.fillRect(x*64+12,y*64+16,40,32);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x*64+31,y*64+16,2,32);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x*64+8,y*64+50,48,4)}}),1),
  bldgE:tex(canvas(256,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let x=0;x<4;x++)for(let y=0;y<4;y++)if(rnd()>.45){g.fillStyle=['#ffd89a','#ffe9c4','#cfe2ff'][rnd()*3|0];g.fillRect(x*64+12,y*64+16,40,32)}}),1),
  wood:tex(canvas(128,128,(g,w,h)=>{g.fillStyle='#b98a5a';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.fillStyle=`rgba(80,45,15,${rnd()*.25})`;g.fillRect(0,rnd()*h,w,1+rnd()*2)}}),1),
  grass:tex(canvas(128,128,(g,w,h)=>{g.fillStyle='#6f9350';g.fillRect(0,0,w,h);noise(g,w,h,.2,5000)}),1)};
const S=(color,o={},scale=0)=>{const m=new THREE.MeshStandardMaterial({color,roughness:.8,metalness:0,...o});m.userData.uv=scale;return m};
const DS={side:THREE.DoubleSide};
export const M={
  white:S('#eef0ef',{...DS,roughness:.5}),cream:S('#e9e2d3',{map:T.conc},4),conc:S('#c9c7c1',{map:T.conc,roughness:.9,...DS},5),concD:S('#8d8d89',{map:T.conc,roughness:.92,...DS},5),
  grey:S('#8b9196',{roughness:.6}),dark:S('#3b4247',{roughness:.6}),black:S('#17191b',{...DS,roughness:.45}),steel:S('#c3c9cc',{metalness:.75,roughness:.32}),steelD:S('#59636a',{metalness:.6,roughness:.45}),
  granite:S('#a27a66',{map:T.conc,roughness:.75},3),graniteL:S('#c9b8a6',{map:T.conc,roughness:.75},3),graniteG:S('#77797a',{map:T.conc},2.4),
  glass:S('#9fc7cf',{metalness:.35,roughness:.06,transparent:true,opacity:.42,map:T.curt,depthWrite:false,...DS},12),glassG:S('#5f9d95',{metalness:.35,roughness:.08,transparent:true,opacity:.58,map:T.curt,depthWrite:false,...DS},12),
  clear:S('#cfe6ea',{metalness:.2,roughness:.05,transparent:true,opacity:.25,depthWrite:false,...DS}),tower:S('#7fa5b4',{metalness:.55,roughness:.16,map:T.curt},14),towerD:S('#3f5a66',{metalness:.6,roughness:.18,map:T.curt},14),
  roofW:S('#e6eaea',{metalness:.25,roughness:.42,map:T.rib,...DS},6),roofS:S('#aeb9c0',{metalness:.6,roughness:.36,map:T.rib,...DS},6),roofD:S('#5b666c',{metalness:.45,roughness:.5,map:T.rib,...DS},6),tile:S('#b4623a',{map:T.roof,roughness:.62,...DS},6),
  solar:S('#ffffff',{map:T.solar,metalness:.4,roughness:.25,...DS},2.4),floor:S('#ffffff',{map:T.tile,roughness:.35},4),plat:S('#d8d4ca',{map:T.tile,roughness:.6},4),pave:S('#ffffff',{map:T.pave},6),asphalt:S('#54575a',{roughness:.95}),
  yellow:S('#f2b81c'),orange:S('#e8630a'),red:S('#c23a2b'),green:S('#3f8f5a'),blue:S('#2f6fae'),wood:S('#ffffff',{map:T.wood},2),leather:S('#3a5a78'),
  leaf:S('#5a8a45',{roughness:.95}),leafD:S('#3f6e3a',{roughness:.95}),trunk:S('#75583e',{roughness:1}),grass:S('#ffffff',{map:T.grass,roughness:1},8),water:S('#5d93a5',{metalness:.5,roughness:.08}),
  lamp:S('#fff4dc',{emissive:'#ffe2ae',emissiveIntensity:.5}),lit:S('#ffffff',{...DS,emissive:'#fff6e6',emissiveIntensity:.75}),rail:S('#9b8f86',{...DS,metalness:.8,roughness:.35}),slab:S('#a8a69f',{...DS,roughness:.95}),
  bldg:S('#ffffff',{map:T.bldg,vertexColors:true,emissiveMap:T.bldgE,emissive:'#ffffff',emissiveIntensity:0}),bldgR:S('#ffffff',{vertexColors:true,roughness:.95})};
export const nightMats=[[M.lamp,.4,3.2],[M.lit,.6,1.25],[M.bldg,0,.8],[M.glass,0,.42],[M.glassG,0,.3],[M.tower,0,.32],[M.towerD,0,.25]];
for(const k of['glass','glassG','tower','towerD']){M[k].emissive=new THREE.Color('#ffd9a0');M[k].emissiveIntensity=0}
const V=(x,y,z)=>new THREE.Vector3(x,y,z),mat4=new THREE.Matrix4,qt=new THREE.Quaternion,eu=new THREE.Euler,ONE=V(1,1,1);
function wuv(g,s){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i+=3){const ax=Math.abs(n.getX(i)+n.getX(i+1)+n.getX(i+2)),ay=Math.abs(n.getY(i)+n.getY(i+1)+n.getY(i+2)),az=Math.abs(n.getZ(i)+n.getZ(i+1)+n.getZ(i+2));for(let j=i;j<i+3;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j);if(ay>=ax&&ay>=az)u.setXY(j,x/s,z/s);else if(ax>az)u.setXY(j,z/s,y/s);else u.setXY(j,x/s,y/s)}}}
export class B{
  constructor(){this.g={}}
  add(m,geo,x=0,y=0,z=0,ry=0,rx=0,rz=0,sc=ONE){if(geo.index)geo=geo.toNonIndexed();mat4.compose(V(x,y,z),qt.setFromEuler(eu.set(rx,ry,rz,'YXZ')),sc);geo.applyMatrix4(mat4);(this.g[m]||(this.g[m]=[])).push(geo);return this}
  box(m,w,h,d,x,y,z,ry,rx,rz){return this.add(m,new THREE.BoxGeometry(w,h,d),x,y,z,ry,rx,rz)}   // 中心定位
  slab(m,x0,x1,z0,z1,y0,y1){return this.box(m,x1-x0,y1-y0,z1-z0,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)}
  cyl(m,r1,r2,h,x,y,z,seg=14,rx=0,rz=0){return this.add(m,new THREE.CylinderGeometry(r1,r2,h,seg),x,y,z,0,rx,rz)}
  ball(m,r,x,y,z,sy=1,seg=12){return this.add(m,new THREE.SphereGeometry(r,seg,Math.max(6,seg*.7|0)),x,y,z,0,0,0,V(1,sy,1))}
  beam(m,a,b,r=.15,r2=r,seg=6){const A=V(...a),C=V(...b),d=C.clone().sub(A),l=d.length();const g=new THREE.CylinderGeometry(r2,r,l,seg).toNonIndexed();mat4.compose(A.add(C).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.divideScalar(l)),ONE);g.applyMatrix4(mat4);(this.g[m]||(this.g[m]=[])).push(g);return this}
  surf(m,f,nu,nv,th=0,flatN=false){const mk=(off)=>{const p=[],id=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);p.push(q[0],q[1]+off,q[2])}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;id.push(a,a+nu+1,a+1,a+1,a+nu+1,a+nu+2)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(id);if(flatN){const h=g.toNonIndexed();h.computeVertexNormals();return h}g.computeVertexNormals();return g};
    this.add(m,mk(0));if(th){this.add(m,mk(-th));const e=[];for(let i=0;i<nu;i++){e.push([i/nu,0,(i+1)/nu,0],[i/nu,1,(i+1)/nu,1])}for(let j=0;j<nv;j++){e.push([0,j/nv,0,(j+1)/nv],[1,j/nv,1,(j+1)/nv])}const p=[];for(const[a,b,c,d]of e){const q=f(a,b),r=f(c,d);p.push(...q,...r,q[0],q[1]-th,q[2],...r,r[0],r[1]-th,r[2],q[0],q[1]-th,q[2])}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();this.add(m,g)}return this}
  prism(m,pts,y0,h){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],-p[1])));return this.add(m,new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2),0,y0,0)}
  build(shadow=true){const g=new THREE.Group;for(const m in this.g){const a=this.g[m].map(q=>{for(const k in q.attributes)if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);q.groups=[];q.morphAttributes={};return q});const geo=mergeGeometries(a);if(!geo){console.warn('merge',m);continue}if(M[m].userData.uv)wuv(geo,M[m].userData.uv);const o=new THREE.Mesh(geo,M[m]);o.castShadow=shadow&&!M[m].transparent;o.receiveShadow=true;if(M[m].transparent)o.renderOrder=2;g.add(o)}return g}
}
export function sign(lines,w,h,o={}){const px=o.px||110,c=canvas(w*px|0,h*px|0,(g,W,H)=>{g.fillStyle=o.bg||'#22282b';g.fillRect(0,0,W,H);if(o.bar){g.fillStyle=o.bar;g.fillRect(0,H*.93,W,H*.07)}g.textAlign=o.al||'center';g.textBaseline='middle';const x=o.al==='left'?W*.05:W/2;let y=0;const tot=lines.reduce((a,l)=>a+l[1],0);for(const[t,s,col]of lines){const fh=H*.86*s/tot;g.fillStyle=col||o.fg||'#fff';let fs=fh*.78;g.font=`700 ${fs}px ${FONT}`;const mw=g.measureText(t).width;if(mw>W*.92){fs*=W*.92/mw;g.font=`700 ${fs}px ${FONT}`}g.fillText(t,x,H*.04+y+fh/2);y+=fh}});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex(c),roughness:.5,emissive:'#ffffff',emissiveMap:null,emissiveIntensity:0,side:o.ds?THREE.DoubleSide:THREE.FrontSide,transparent:!!o.tr}));if(o.glow!==0){m.material.emissiveMap=m.material.map;m.material.emissiveIntensity=o.glow||.45}return m}
// 會更新的顯示器
export class Screen{constructor(w,h,px,draw){this.c=canvas(w*px|0,h*px|0,()=>{});this.g=this.c.getContext('2d');this.t=tex(this.c);this.draw=draw;this.mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:this.t}));this.mesh.material.toneMapped=false}
  update(...a){this.draw(this.g,this.c.width,this.c.height,...a);this.t.needsUpdate=true}}
export {V};
