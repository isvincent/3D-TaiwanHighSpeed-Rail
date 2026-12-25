// 以 instancing 繪製的人物：走路、候車、上下車、坐下、揮手、掃地
import * as THREE from 'three';
import {B,M,rnd,canvas,tex} from './kit.js';
const pick=a=>a[rnd()*a.length|0],m4=new THREE.Matrix4,q=new THREE.Quaternion,e=new THREE.Euler,p=new THREE.Vector3,sc=new THREE.Vector3,base=new THREE.Matrix4;
const cap=(r,l,y,sx=1,sz=1)=>new THREE.CapsuleGeometry(r,l,4,10).scale(sx,1,sz).translate(0,y,0);
const G={torso:cap(.17,.3,.27,.78,1.15),leg:cap(.078,.62,-.39),arm:cap(.05,.46,-.27),head:new THREE.SphereGeometry(.115,16,12).scale(.95,1.14,.9),hair:new THREE.SphereGeometry(.126,16,10,0,7,0,1.75).scale(1,1.12,.96),shoe:new THREE.BoxGeometry(.25,.08,.1).translate(.05,-.8,0),hat:new THREE.CylinderGeometry(.12,.135,.08,16).translate(.01,.1,0),brim:new THREE.CylinderGeometry(.18,.18,.015,16).translate(.05,.065,0),bag:new THREE.BoxGeometry(.13,.36,.27).translate(-.24,.3,0),case:new THREE.BoxGeometry(.26,.56,.4).translate(0,.36,0),hand:new THREE.SphereGeometry(.05,8,6).translate(0,-.56,0),
 face:new THREE.PlaneGeometry(.19,.2).rotateY(Math.PI/2).translate(.113,.0,0)};
const faceT=tex(canvas(64,64,(g)=>{g.clearRect(0,0,64,64);g.fillStyle='#2a1e1a';for(const x of[20,44]){g.beginPath();g.ellipse(x,28,3.6,4.6,0,0,7);g.fill();g.fillRect(x-6,17,12,2.4)}g.strokeStyle='#a5543f';g.lineWidth=2.6;g.beginPath();g.arc(32,42,7,.35,2.8);g.stroke()}));
export class People{
  constructor(n){this.g=new THREE.Group;this.n=n;this.a=[];this.im={};const mat=()=>new THREE.MeshStandardMaterial({roughness:.8});
    for(const[k,geo,c]of[['torso','torso',n],['leg','leg',n*2],['arm','arm',n*2],['hand','hand',n*2],['head','head',n],['hair','hair',n],['shoe','shoe',n*2],['hat','hat',n],['brim','brim',n],['bag','bag',n],['case','case',n],['face','face',n]]){const m=new THREE.InstancedMesh(G[geo],k==='face'?new THREE.MeshBasicMaterial({map:faceT,transparent:true,depthWrite:false}):mat(),c);m.castShadow=k!=='face';m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.im[k]=m;this.g.add(m)}}
  add(o){const i=this.a.length;if(i>=this.n)return null;const h=o.h||1.56+rnd()*.24;const A={i,x:0,y:0,z:0,yaw:0,ph:rnd()*6,sp:1.15+rnd()*.4,vis:1,s:h/1.72,wave:0,pose:'stand',mv:0,...o};this.a.push(A);
    const C=(k,j,c)=>this.im[k].setColorAt(j,new THREE.Color(c));const sk=pick(['#eec7a4','#e0ae86','#d59d74','#f3d3b5']),top=o.c||pick(['#dfe3e6','#3d5a80','#c8553d','#e9c46a','#588157','#6d597a','#2b2d42','#a3b5c0','#d4a5a5','#ee964b','#28666e']),bot=o.b||pick(['#2b3440','#39455a','#5c5346','#1f2326','#7d7466','#445c74']);
    C('torso',i,top);C('head',i,sk);C('hair',i,o.hc||pick(['#1b1512','#241a15','#3a2a20','#4b3a2e','#77716c']));C('hat',i,o.hat===2?'#f2b81c':'#1f2a33');C('brim',i,o.hat===2?'#f2b81c':'#14191d');C('bag',i,pick(['#344955','#8d3b2f','#2f5d50','#b08a3c']));C('case',i,pick(['#c0392b','#2f6fae','#444b52','#d9a514','#7a9e7e']));
    for(const j of[0,1]){C('leg',i*2+j,bot);C('arm',i*2+j,top);C('hand',i*2+j,sk);C('shoe',i*2+j,pick(['#222','#eee','#5a3a28']))}for(const k in this.im)if(this.im[k].instanceColor)this.im[k].instanceColor.needsUpdate=true;return A}
  update(t){const Z=new THREE.Matrix4().makeScale(0,0,0),I=this.im;
    const put=(k,j,x,y,z,rz,rx=0,on=1)=>{if(!on){I[k].setMatrixAt(j,Z);return}m4.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,0,rz,'XYZ')),sc.set(1,1,1));m4.premultiply(base);I[k].setMatrixAt(j,m4)};
    for(const a of this.a){const i=a.i,v=a.vis,sit=a.pose==='sit',w=a.mv?Math.sin(a.ph)*.55:0,bob=a.mv?Math.abs(Math.cos(a.ph))*.03:Math.sin(t*1.6+i)*.004,hy=(sit?.5:.86)+bob;
      base.compose(p.set(a.x,a.y,a.z),q.setFromEuler(e.set(0,a.yaw,0)),sc.set(v*a.s,v*a.s,v*a.s));
      const bend=a.pose==='sweep'?-.16:0;put('torso',i,0,hy,0,bend);const nod=Math.sin(t*.7+i*2)*.07;put('head',i,-bend*.5,hy+.74,0,bend);put('hair',i,-.012-bend*.5,hy+.755,0,.22);put('face',i,-bend*.5,hy+.73,0,0);put('hat',i,-bend*.5,hy+.765,0,0,0,!!a.hat);put('brim',i,-bend*.5,hy+.765,0,0,0,!!a.hat);
      put('bag',i,0,hy+.02,0,0,0,!!a.bag);put('case',i,a.mv?-.62:-.1,0,a.mv?.24:.45,a.mv?.32:0,0,!!a.case);
      for(const j of[0,1]){const s=j?1:-1,l=sit?1.5:w*s;put('leg',i*2+j,sit?.02:0,hy+.02,s*.09,l);if(sit){put('shoe',i*2+j,.38,hy-.02+.42,s*.09,0)}else put('shoe',i*2+j,0,hy+.02,s*.09,l);
        let r=sit?.7:-w*s*.8,rx=s*-.07;if(a.wave>0&&j){r=0;rx=-(2.6+Math.sin(t*11)*.3)}else if(a.pose==='sweep')r=.55+Math.sin(t*2.4)*.35*s;else if(a.pose==='desk')r=.9+Math.sin(t*3+i+j)*.12;else if(a.pose==='phone'&&j)r=1.15;put('arm',i*2+j,0,hy+.5,s*.225,r,rx);put('hand',i*2+j,0,hy+.5,s*.225,r,rx)}
      if(a.wave>0)a.wave-=1/60}
    for(const k in I){I[k].count=k==='leg'||k==='arm'||k==='shoe'||k==='hand'?this.a.length*2:this.a.length;I[k].instanceMatrix.needsUpdate=true}}
  hit(ray){const r=[];for(const k of['torso','head','leg']){this.im[k].computeBoundingSphere();const h=ray.intersectObject(this.im[k])[0];if(h)r.push({d:h.distance,a:this.a[k==='leg'?h.instanceId>>1:h.instanceId]})}return r.sort((a,b)=>a.d-b.d)[0]}
  dispose(){for(const k in this.im)this.im[k].dispose()}
}
