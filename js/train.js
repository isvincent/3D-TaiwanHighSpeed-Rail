// 700T 型列車：放樣車體、車窗與塗裝貼圖、集電弓、滑動車門；全部以 instancing 繪製
import * as THREE from 'three';
import {mergeGeometries} from './addons.js';
import {canvas,tex,M,B} from './kit.js';
import {O,lerp} from './geo.js';
import {CARS} from './sim.js';
const SEC=[[0,.25],[1.35,.25],[1.62,.5],[1.69,1.05],[1.69,2.05],[1.62,2.75],[1.42,3.22],[1.05,3.5],[.55,3.64],[0,3.68]];
const ip=(a,x)=>{for(let i=1;i<a.length;i++)if(x<=a[i][0]){const t=(x-a[i-1][0])/(a[i][0]-a[i-1][0]),s=t*t*(3-2*t)*.5+t*.5;return lerp(a[i-1][1],a[i][1],s)}return a.at(-1)[1]};
const TOP=[[0,.92],[.5,1.22],[1.5,1.6],[3,2],[4.3,2.38],[5.8,2.95],[7.2,3.36],[8.8,3.6],[10,3.68]],WID=[[0,.2],[.25,.45],[.8,.66],[2,.82],[4,.93],[6.5,.99],[8,1]],BOT=[[0,.55],[.6,.36],[2,.27],[4,.25]];
// 斷面點：q 0..1 由底部中央經右側到車頂中央；side ±1
function pt(d,q,side,out=0){const f=q*(SEC.length-1),i=Math.min(SEC.length-2,f|0),t=f-i,z=lerp(SEC[i][0],SEC[i+1][0],t),y=lerp(SEC[i][1],SEC[i+1][1],t),w=ip(WID,d),tp=ip(TOP,d),b=ip(BOT,d),k=(y-.25)/3.43;return[z*w*side*(1+out*.6),b+k*(tp-b)+out*.5*k]}
function loft(L,nose){const xs=nose?[0,.12,.3,.6,1,1.5,2.1,2.8,3.5,4.2,5,5.8,6.6,7.4,8.2,9,10,L]:[0,L],n=SEC.length-1,p=[],uv=[],id=[],row=(n*2+1);
  for(const d of xs)for(let k=0;k<row;k++){const s=k<=n?1:-1,q=k<=n?k/n:(2*n-k)/n,[z,y]=nose?pt(d,q,s):[SEC[Math.round(q*n)][0]*s,SEC[Math.round(q*n)][1]];p.push(L/2-d,y,z);uv.push(1-d/L,y/3.75)}
  for(let i=0;i<xs.length-1;i++)for(let k=0;k<row-1;k++){const a=i*row+k,b=a+row;id.push(a,a+1,b,b,a+1,b+1)}
  // 兩端封面
  const cap=(i,fl)=>{const c=p.length/3,o=i*row*3;p.push(p[o],1.4,0);uv.push(fl?.999:.001,.9);for(let k=0;k<row-1;k++)fl?id.push(c,i*row+k+1,i*row+k):id.push(c,i*row+k,i*row+k+1)};cap(0,1);cap(xs.length-1,0);
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();return g}
function patch(d0,d1,q0,q1,out,nu=10,nv=16){const p=[],id=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const d=lerp(d0,d1,i/nu),a=j/nv*2-1,q=lerp(q1,q0,Math.abs(a)**1.0*(.55+.45*Math.sin(Math.PI*Math.min(1,.25+i/nu*.9)))),[z,y]=pt(d,q,a<0?-1:1,out);p.push(13.5-d,y+out,z)}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;id.push(a,a+1,b,b,a+1,b+1)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();return g}
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
function paint(L,nose,em){const W=2048,H=280,X=m=>(m+L/2)/L*W,Y=y=>H-y/3.75*H;return tex(canvas(W,H,g=>{
  g.fillStyle=em?'#000':'#f3f2ee';g.fillRect(0,0,W,H);
  if(!em){g.fillStyle='#9a9c9c';g.fillRect(0,Y(.42),W,H);g.fillStyle='rgba(0,0,0,.05)';g.fillRect(0,Y(3.35),W,2);
    g.fillStyle='#e8630a';g.fillRect(0,Y(1.08),W,Y(.72)-Y(1.08));g.fillStyle='#1c1c1e';g.fillRect(0,Y(1.17),W,Y(1.09)-Y(1.17));
    if(nose){g.fillStyle='#e8630a';g.beginPath();g.moveTo(X(1),Y(1.08));g.bezierCurveTo(X(7),Y(1.1),X(10),Y(1.45),X(13.5),Y(1.0));g.lineTo(X(13.5),Y(.2));g.lineTo(X(10),Y(.3));g.lineTo(X(1),Y(.72));g.fill();g.strokeStyle='#1c1c1e';g.lineWidth=6;g.beginPath();g.moveTo(X(1),Y(1.13));g.bezierCurveTo(X(7),Y(1.15),X(10),Y(1.5),X(13.5),Y(1.03));g.stroke()}}
  const win=(x)=>{g.fillStyle=em?'#ffe3b0':'#20292e';rr(g,X(x-.42),Y(2.32),X(.42)-X(-.42),Y(1.55)-Y(2.32),12);if(!em){g.fillStyle='rgba(170,205,220,.28)';rr(g,X(x-.36),Y(2.27),X(.25)-X(0),Y(1.85)-Y(2.27),8)}};
  const x1=nose?1.5:9;for(let x=-9;x<=x1+.01;x+=1.04)win(x);
  for(const d of nose?[-12.1,3.2]:[-10.6,10.6]){g.fillStyle=em?'#ffedc8':'#5b5146';g.fillRect(X(d-.5),Y(2.62),X(.5)-X(-.5),Y(.5)-Y(2.62));if(!em){g.strokeStyle='#8c8c8a';g.lineWidth=3;g.strokeRect(X(d-.5),Y(2.62),X(.5)-X(-.5),Y(.5)-Y(2.62))}}
  if(!em&&!nose){g.fillStyle='#161616';g.fillRect(X(-9.75),Y(2.6),X(.8)-X(0),Y(2.35)-Y(2.6));g.fillStyle='#ff8a2a';g.fillRect(X(-9.65),Y(2.52),X(.6)-X(0),4)}
}))}
export const DOORN=[-12.1,3.2];
export class Trains{
  constructor(scene,max=44){this.max=max;const mk=(geo,mat,n,cast=true)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=cast;m.receiveShadow=cast;m.count=0;m.renderOrder=3;scene.add(m);return m};
    const std=(L,n)=>new THREE.MeshStandardMaterial({map:paint(L,n),emissiveMap:paint(L,n,1),emissive:'#fff',emissiveIntensity:.25,roughness:.32,metalness:.12});
    this.mm=std(25,false);this.mn=std(27,true);
    const mid=loft(24.6,false);const nose=loft(27,true);
    this.mid=mk(mid,this.mm,max*10);this.nose=mk(nose,this.mn,max*2);
    this.ws=mk(patch(4.35,7.5,.62,1,.035),new THREE.MeshStandardMaterial({color:'#0d1216',roughness:.06,metalness:.6,side:THREE.DoubleSide}),max*2,false);
    const hl=mergeGeometries([1,-1].map(s=>new THREE.SphereGeometry(.21,10,8).scale(1.9,.55,1).translate(13.5-3.3,1.86,s*.98)));this.hl=mk(hl,new THREE.MeshBasicMaterial({color:'#fff'}),max*2,false);
    const g=new THREE.BoxGeometry(.9,2.9,2.7).translate(-12.55,1.9,0);this.gang=mk(g,M.black,max*12,false);
    const b=new B;for(const x of[-8.7,8.7])for(const z of[-.75,.75])for(const o of[-1.25,1.25])b.cyl('steelD',.43,.43,.14,x+o,.43,z,14,Math.PI/2);for(const x of[-8.7,8.7])b.box('black',3.6,.4,2.3,x,.45,0);const bg=b.build();this.bog=bg.children.map(m=>mk(m.geometry,m.material,max*12,false));
    const p=new B;p.box('white',5,.42,1.9,0,3.82,0);p.box('grey',1.6,.2,1.2,0,4.05,0);p.beam('steelD',[-.6,4.1,0],[.7,4.75,0],.05);p.beam('steelD',[.7,4.75,0],[-.1,5.28,0],.04);p.box('black',.25,.05,1.7,-.1,5.3,0);this.pan=p.build().children.map(m=>mk(m.geometry,m.material,max*2));
    const dc=tex(canvas(64,140,(g,w,h)=>{g.fillStyle='#f3f2ee';g.fillRect(0,0,w,h);g.fillStyle='#e8630a';g.fillRect(0,h-38,w,24);g.fillStyle='#1c1c1e';g.fillRect(0,h-44,w,6);g.fillStyle='#232d32';g.beginPath();g.roundRect(14,18,36,46,8);g.fill();g.strokeStyle='#888';g.strokeRect(1,1,w-2,h-2)}));
    this.door=mk(new THREE.BoxGeometry(1.02,2.12,.05),new THREE.MeshStandardMaterial({map:dc,roughness:.35}),1200,false);
    this.m=new THREE.Matrix4;this.q=new THREE.Quaternion;this.e=new THREE.Euler;this.p=new THREE.Vector3;this.sc=new THREE.Vector3;this.pos=[]}
  all(){return[this.mid,this.nose,this.ws,this.hl,this.gang,this.door,...this.bog,...this.pan]}
  // list：Sim 狀態；route；cam：世界座標相機 {x,y,z}
  update(list,route,cam,night,hideId){let nm=0,nn=0,ng=0,nd=0,np=0;const A={},{m,q,e,p,sc}=this;this.pos.length=0;
    const C1=new THREE.Color(night>.4?'#fff7e0':'#f4f8ff'),C2=new THREE.Color('#ff2414');
    for(const t of list.slice(0,this.max)){route.at(t.s,t.lat,A);const dist=Math.hypot(A.x-cam.x,A.y-cam.y,A.z-cam.z),k=Math.min(85,Math.max(1,dist/3200));t.dist=dist;t.k=k;t.wx=A.x;t.wy=A.y;t.wz=A.z;this.pos.push(t);
      const cars=k>1.6?[0,5,6,11]:[0,1,2,3,4,5,6,7,8,9,10,11];
      for(const c of cars){const off=k>1.6?[39,12.5,-12.5,-39][cars.indexOf(c)]*k*1.02:CARS[c];const f=c===0?1:c===11?-1:1;
        route.at(t.s+off,k>1.6?t.dir*2.25*k:(t.latf?t.latf(t.s+off):t.lat),A);const y=k>1.6?Math.max(A.y,2):A.y;
        e.set(0,A.yaw+(f<0?Math.PI:0),k>1.6?0:Math.atan(A.pitch)*f,'YXZ');q.setFromEuler(e);p.set(A.x-O.x,y+.35*(k>1.6?1:0),A.z-O.z);const kw=k>1.6?k*Math.min(10,Math.max(1,k/8)):k;sc.set(k,kw,kw);m.compose(p,q,sc);
        const end=c===0||c===11;if(t.id===hideId&&end&&(t.dir>0?c===0:c===11)&&t.hideNose){continue}
        if(end){this.nose.setMatrixAt(nn,m);this.ws.setMatrixAt(nn,m);this.hl.setMatrixAt(nn,m);this.hl.setColorAt(nn,(t.dir>0)===(c===0)?C1:C2);nn++}else this.mid.setMatrixAt(nm++,m);
        if(k<=1.6){this.gang.setMatrixAt(ng,m);for(const b of this.bog)b.setMatrixAt(ng,m);ng++;
          if(c===3||c===8){for(const b of this.pan)b.setMatrixAt(np,m);np++}
          if(dist<900&&nd<1190){const dx=end?DOORN:[-10.6,10.6];for(const x of dx)for(const s of[1,-1]){const o=t.door&&t.openSide*f===s?t.door*.98:0;const dm=new THREE.Matrix4().makeTranslation(x-o*(o?1:0),1.56,s*(1.685+(o?.03:0)));dm.premultiply(m);this.door.setMatrixAt(nd++,dm)}}}}}
    const set=(M_,n)=>{M_.count=n;M_.instanceMatrix.needsUpdate=true};set(this.mid,nm);set(this.nose,nn);set(this.ws,nn);set(this.hl,nn);if(this.hl.instanceColor)this.hl.instanceColor.needsUpdate=true;set(this.gang,ng);this.bog.forEach(b=>set(b,ng));this.pan.forEach(b=>set(b,np));set(this.door,nd);
    this.mm.emissiveIntensity=this.mn.emissiveIntensity=.12+night*.95}
}
