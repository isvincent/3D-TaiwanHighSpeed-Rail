// 四元樹圖磚地面：遠看有地形起伏，靠近後壓平讓車站與道路貼齊
import * as THREE from 'three';
import {K,H,X0,Y0,anchor,unanchor,O} from './geo.js';
const NL='https://wmts.nlsc.gov.tw/wmts/',ES='https://server.arcgisonline.com/ArcGIS/rest/services/';
export const LAYERS={
  map:{name:'電子地圖',max:19,url:(z,x,y)=>z<7?`${ES}World_Street_Map/MapServer/tile/${z}/${y}/${x}`:`${NL}EMAP/default/GoogleMapsCompatible/${z}/${y}/${x}`},
  sat:{name:'衛星影像',max:19,url:(z,x,y)=>z<14?`${ES}World_Imagery/MapServer/tile/${z}/${y}/${x}`:`${NL}PHOTO2/default/GoogleMapsCompatible/${z}/${y}/${x}`}};
const DEM=(z,x,y)=>`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
const demCache=new Map();
function dem(z,x,y){const k=z+'/'+x+'/'+y;if(!demCache.has(k))demCache.set(k,new Promise(r=>{const i=new Image;i.crossOrigin='';i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const d=g.getImageData(0,0,256,256).data,N=33,o=new Float32Array(N*N);for(let a=0;a<N;a++)for(let b=0;b<N;b++){const q=(Math.min(255,a*8)*256+Math.min(255,b*8))*4;o[a*N+b]=Math.max(0,d[q]*256+d[q+1]+d[q+2]/256-32768)}r(o)};i.onerror=()=>r(null);i.src=DEM(z,x,y)}));return demCache.get(k)}
const flat=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
let live=0;const Q=[];
function pump(){while(live<14&&Q.length){Q.sort((a,b)=>a.pr-b.pr);const j=Q.shift();if(j.n.dead){continue}live++;j.go().finally(()=>{live--;pump()})}}
export class Tiles{
  constructor(scene,key){this.L=LAYERS[key];this.key=key;this.g=new THREE.Group();scene.add(this.g);this.nodes=new Map();this.frame=0;this.ghost=false;this.active=false;this.relief=1;this.y=0}
  node(z,x,y){const k=z+'/'+x+'/'+y;let n=this.nodes.get(k);if(!n){const s=2*H/2**z*K;n={k,z,x,y,s,cx:((x+.5)/2**z*2*H-H-X0)*K,cz:-((H-(y+.5)/2**z*2*H)-Y0)*K,st:0,used:0};this.nodes.set(k,n)}n.used=this.frame;return n}
  load(n,pr){if(n.st)return;n.st=1;Q.push({n,pr,go:()=>new Promise(res=>{const im=new Image;im.crossOrigin='';const fail=()=>{n.st=3;res()};
      im.onload=async()=>{const h=n.z<=12?await dem(n.z,n.x,n.y):null;if(n.dead)return res();const t=new THREE.Texture(im);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;
        let geo=flat;if(h){geo=new THREE.PlaneGeometry(1,1,32,32).rotateX(-Math.PI/2);const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,h[i]/n.s);geo.computeVertexNormals()}
        const m=n.m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:t,color:this.key==='sat'?new THREE.Color(1.2,1.14,1.04):'#fff'}));m.scale.set(n.s,n.s,n.s);m.visible=false;m.receiveShadow=true;n.hi=!!h;this.style(n);anchor(m,n.cx,this.y,n.cz);this.g.add(m);n.st=2;res()};
      let alt=this.key==='sat';im.onerror=()=>{if(alt&&!navigator.onLine){alt=false;im.src=LAYERS.map.url(n.z,n.x,n.y)}else fail()};im.src=this.L.url(n.z,n.x,n.y)})});pump()}
  style(n){const m=n.m.material;m.transparent=this.ghost;m.opacity=this.ghost?.34:1;m.depthWrite=!this.ghost;m.needsUpdate=true}
  setGhost(v){if(v===this.ghost)return;this.ghost=v;for(const n of this.nodes.values())if(n.m)this.style(n)}
  update(cam,frustum,relief){this.frame++;this.pend=0;this.relief=relief;this.y=this.active?0:-.4;const cx=cam.x+O.x,cz=cam.z+O.z,cy=Math.abs(cam.y),box=new THREE.Box3;
    const vis=n=>{box.min.set(n.cx-n.s/2-O.x,-50,n.cz-n.s/2-O.z);box.max.set(n.cx+n.s/2-O.x,4000,n.cz+n.s/2-O.z);return frustum.intersectsBox(box)};
    const dist=n=>Math.hypot(Math.max(0,Math.abs(cx-n.cx)-n.s/2),cy,Math.max(0,Math.abs(cz-n.cz)-n.s/2));
    const show=[];
    const visit=n=>{const d=dist(n);if(n.st===0)this.load(n,d/n.s);if(n.st<2)this.pend++;
      if(n.z<this.L.max&&d<n.s*(n.z<9?3:2.3)&&vis(n)){const c=[0,1,2,3].map(i=>this.node(n.z+1,n.x*2+(i&1),n.y*2+(i>>1)));for(const k of c)if(!k.st)this.load(k,dist(k)/k.s);
        if(c.every(k=>k.st>=2)&&c.some(k=>k.m)){c.forEach(visit);return}this.pend++}
      if(n.m)show.push(n)};
    for(let x=105;x<=108;x++)for(let y=54;y<=56;y++)visit(this.node(7,x,y));
    for(const n of this.nodes.values())if(n.m)n.m.visible=false;
    for(const n of show){n.m.visible=true;n.m.position.y=this.y;n.m.scale.y=n.s*Math.max(relief,.0001)}
    if(this.nodes.size>700){const a=[...this.nodes.values()].filter(n=>n.used<this.frame-120&&n.z>8).sort((p,q)=>p.used-q.used).slice(0,150);for(const n of a)this.drop(n)}}
  drop(n){n.dead=true;if(n.m){unanchor(n.m);this.g.remove(n.m);n.m.material.map.dispose();n.m.material.dispose();if(n.m.geometry!==flat)n.m.geometry.dispose()}this.nodes.delete(n.k)}
}
