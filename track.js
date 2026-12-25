// 沿真實路線生成的高架橋、隧道、鋼軌與電車線（只生成相機附近的區段）
import * as THREE from 'three';
import {B,M} from './kit.js';
import {anchor,unanchor,smooth} from './geo.js';
import {LAY,ORDER} from './sim.js';
const L=400;
export class Track{
  constructor(scene,route){this.r=route;this.g=new THREE.Group;scene.add(this.g);this.ch=new Map}
  hw(s){let w=6.3;for(const k of ORDER){const d=Math.abs(s-this.r.st[k]);if(d<560)w=Math.max(w,6.3+(LAY[k].hw-6.3)*(1-smooth(215,540,d)))}return w}
  st(s){return ORDER.find(k=>Math.abs(s-this.r.st[k])<520)}
  make(i){const r=this.r,s0=i*L,s1=Math.min(r.len,s0+L),c=r.at((s0+s1)/2),b=new B,N=20,ds=(s1-s0)/N,A={};
    const P=(s,lat,y)=>{r.at(s,lat,A);return[A.x-c.x,A.y+y,A.z-c.z]};
    // prof(s) 回傳斷面折線 [lat,y][]
    const sweep=(m,prof,a=s0,e=s1,n=N,abs)=>{const k=prof(a).length;b.surf(m,(u,v)=>{const s=a+(e-a)*u,q=prof(s)[Math.round(v*(k-1))],o=P(s,q[0],0);o[1]=abs?q[1]:o[1]+q[1];return o},n,k-1,0,true)};
    const y0=r.at(s0).y,y1=r.at(s1).y,ym=(y0+y1)/2,hw=s=>this.hw(s);
    const segs=[];let cur=null;for(let j=0;j<N;j++){const s=s0+(j+.5)*ds,y=r.at(s).y,t=y<-6.5?'tun':y<4?'cut':'via';if(cur&&cur.t===t)cur.b=s0+(j+1)*ds;else segs.push(cur={t,a:s0+j*ds,b:s0+(j+1)*ds})}
    for(const g of segs){const n=Math.max(1,Math.round((g.b-g.a)/ds));
      sweep('slab',s=>[[-hw(s)+.4,-.42],[hw(s)-.4,-.42]],g.a,g.b,n);
      if(g.t==='via'){sweep('conc',s=>{const w=hw(s);return[[-w,.9],[-w,-.9],[-w*.52,-1.3],[-w*.42,-3.4],[w*.42,-3.4],[w*.52,-1.3],[w,-.9],[w,.9],[w-.3,.9],[w-.3,-.42]]},g.a,g.b,n);sweep('conc',s=>{const w=hw(s);return[[-w,.9],[-w+.3,.9],[-w+.3,-.42]]},g.a,g.b,n);
        for(let s=Math.ceil(g.a/35)*35;s<g.b;s+=35){const q=r.at(s),k=this.st(s),nr=k&&Math.abs(s-r.st[k])<175;if(nr)continue;const h=q.y-3.4,w=Math.min(3.2,hw(s)*.4);if(h<.8)continue;const x=q.x-c.x,z=q.z-c.z;if(hw(s)>10){for(const l of[-1,1]){const p=P(s,l*hw(s)*.36,0);b.box('conc',2.2,h,2.2,p[0],h/2,p[2],q.yaw)}b.box('conc',2.6,1.4,hw(s)*1.1,x,h-.7,z,q.yaw)}else{b.box('conc',2.4,h,w*1.35,x,h/2,z,q.yaw);b.box('conc',3,1.3,w*2.1,x,h-.65,z,q.yaw)}b.box('conc',5.5,.5,7,x,.1,z,q.yaw)}}
      else if(g.t==='cut'){sweep('concD',s=>[[-hw(s)-.2,1.2],[-hw(s)-.2,-3],[hw(s)+.2,-3],[hw(s)+.2,1.2]],g.a,g.b,n);for(const e of[-1,1]){const y=r.at(g.a).y;if(y<1)sweep('conc',s=>[[e*(hw(s)+.2),Math.max(1.1,r.at(s).y)],[e*(hw(s)+.6),1.1]],g.a,g.b,n,1)}}
      else{sweep('concD',s=>{const w=hw(s)+.3,o=[[-w,-.42]];const tall=Math.min(8.2,7.4);for(let a=0;a<=12;a++){const t=Math.PI*(1-a/12);o.push([Math.cos(t)*w,1.2+Math.sin(t)*(tall-1.2)])}o.push([w,-.42]);return o},g.a,g.b,n);
        for(const e of[-1,1])sweep('lit',s=>[[e*(hw(s)-.02),2.6],[e*(hw(s)-.02),2.72]],g.a,g.b,n);for(let s=Math.ceil(g.a/25)*25;s<g.b;s+=25)for(const e of[-1,1]){const p=P(s,e*(hw(s)-.25),0);b.box('lit',1.4,.16,.1,p[0],r.at(s).y+3.2,p[2],r.at(s).yaw)}}
      }
    // 隧道口
    for(let j=0;j<N;j++){const a=r.at(s0+j*ds).y,e=r.at(s0+(j+1)*ds).y;if((a+6.5)*(e+6.5)<0){const s=s0+(j+.5)*ds,q=r.at(s),w=hw(s);b.box('graniteG',1.6,3.2,w*2+4,q.x-c.x,.4,q.z-c.z,q.yaw)}}
    // 鋼軌、軌道板、電車線
    const lines=[];const kk=this.st((s0+s1)/2)||this.st(s0)||this.st(s1);const mains=s=>[1,-1].map(d=>d*2.25);
    const track=(f,a,e)=>{const n=Math.max(2,Math.round((e-a)/20));for(const o of[-.7175,.7175])sweep('rail',s=>{const l=f(s)+o;return[[l-.036,-.2],[l-.036,0],[l+.036,0],[l+.036,-.2]]},a,e,n);sweep('conc',s=>{const l=f(s);return[[l-1.2,-.42],[l-1.2,-.2],[l+1.2,-.2],[l+1.2,-.42]]},a,e,n);
      sweep('black',s=>[[f(s)-.012,5.32],[f(s)+.012,5.32]],a,e,n);sweep('black',s=>[[f(s)-.015,6.35],[f(s)+.015,6.35]],a,e,n)};
    for(const d of[1,-1])track(()=>d*2.25,s0,s1);
    if(kk){const S=r.st[kk],a=Math.max(s0,S-500),e=Math.min(s1,S+500);if(e>a)for(const t of LAY[kk].tracks)if(t!==2.25)for(const d of[1,-1])track(s=>{const w=1-smooth(200,500,Math.abs(s-S));return d*(2.25+(t-2.25)*w)},a,e)}
    for(let s=Math.ceil(s0/50)*50;s<s1;s+=50){const y=r.at(s).y;if(y<4&&y>-6.5||y>=4){const k=this.st(s);if(k&&Math.abs(s-r.st[k])<190)continue;const w=hw(s);for(const e of[-1,1]){const q=r.at(s),p=P(s,e*(w-.55),-.4),t=P(s,e*2.25,6.3),u=P(s,e*(w-.55),6.6),o=P(s,e*2.25,5.4),l=P(s,e*(w-.55),5.2);b.beam('steel',p,[p[0],p[1]+7.6,p[2]],.16,.12,8);b.beam('steel',u,t,.045);b.beam('steel',l,o,.04);b.beam('steel',l,t,.04)}}}
    const g=b.build();anchor(g,c.x,0,c.z);this.g.add(g);return g}
  update(s,on){const want=new Set;if(on)for(let i=Math.floor((s-2600)/L);i<=Math.floor((s+2600)/L);i++)if(i>=0&&i*L<this.r.len)want.add(i);
    let made=0;for(const i of[...want].sort((a,b)=>Math.abs(a*L+200-s)-Math.abs(b*L+200-s)))if(!this.ch.has(i)&&made<1){this.ch.set(i,this.make(i));made++}
    for(const[i,g]of this.ch)if(!want.has(i)){g.traverse(o=>o.geometry?.dispose());unanchor(g);this.g.remove(g);this.ch.delete(i)}}
}
