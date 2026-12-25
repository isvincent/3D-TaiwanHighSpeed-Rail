// 模擬時刻表與列車動力學（班次為依停站型態推算的示意班次，非官方時刻表）
import {smooth,clamp} from './geo.js';
export const ORDER=['nangang','taipei','banqiao','taoyuan','hsinchu','miaoli','taichung','changhua','yunlin','chiayi','tainan','zuoying'];
const side={tracks:[2.25,7.1],plats:[[12.37,7]],stop:7.1,out:1,hw:17},isl={tracks:[2.25,14.95],plats:[[8.6,9.16]],stop:2.25,out:1,hw:17.6},
 tc={tracks:[2.25,6.9,19.14],plats:[[13.02,8.7]],stop:6.9,out:1,hw:22},term={tracks:[6.12,10.72,23.06],plats:[[0,8.7],[16.89,8.8]],stop:6.12,out:-1,hw:26};
export const LAY={nangang:term,taipei:isl,banqiao:isl,taoyuan:side,hsinchu:side,miaoli:side,taichung:tc,changhua:side,yunlin:side,chiayi:side,tainan:side,zuoying:term};
export const DOORX=[-10.6,10.6],CARL=25,NOSEL=27,NCAR=12,TLEN=304;
// 車廂中心相對列車中心的距離（1 車在南端、12 車在北端）
export const CARS=[...Array(12)].map((_,i)=>i===0?138.5:i===11?-138.5:112.5-(i-1)*25);
const PAT={A:{n:'直達車',set:'nangang taipei banqiao taichung zuoying',c:1},B:{n:'半直達車',set:'nangang taipei banqiao taoyuan hsinchu taichung chiayi tainan zuoying',c:6},C:{n:'各站停車',set:ORDER.join(' '),c:8},D:{n:'半直達車',set:'nangang taipei banqiao taichung chiayi tainan zuoying',c:2}};
export const fmt=(t,sec)=>{t=((t%86400)+86400)%86400;const p=v=>String(v|0).padStart(2,'0');return p(t/3600)+':'+p(t/60%60)+(sec?':'+p(t%60):'')};
export class Sim{
  constructor(route){this.r=route;this.st=route.st;this.cache={};this.trips=[];
    for(let h=6;h<=22;h++)[['A',0],['B',10],['C',20],['D',37]].forEach(([p,m],k)=>{for(const dir of[1,-1]){const id=String(PAT[p].c*100+((h-6)*4+k)*2%100+(dir>0?1:2)).padStart(4,'0');this.trips.push(this.mk(id,p,dir,h*3600+m*60+(dir<0?300:0)))}})}
  limit(s){const st=this.st;if(s<st.banqiao+2500)return Math.abs(s-st.taipei-600)<500?85:115;if(s<30500)return 210;if(Math.abs(s-st.zuoying)<4000)return 170;return 300}
  run(a,b){const k=a+'>'+b;if(this.cache[k])return this.cache[k];const s0=this.st[a],s1=this.st[b],dir=Math.sign(s1-s0),L=Math.abs(s1-s0),n=Math.ceil(L/50),ds=L/n,v=new Float64Array(n+1),t=new Float64Array(n+1);
    for(let i=0;i<=n;i++)v[i]=this.limit(s0+dir*i*ds)/3.6*.975;v[0]=v[n]=0;
    const acc=x=>x<33?.5:Math.max(.09,.5*33/x-(x/83)**2*.05);
    for(let i=1;i<=n;i++)v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+2*acc(v[i-1])*ds));for(let i=n-1;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*.52*ds));
    for(let i=1;i<=n;i++)t[i]=t[i-1]+2*ds/(v[i]+v[i-1]);return this.cache[k]={s0,dir,L,n,ds,v,t,T:t[n]}}
  mk(id,p,dir,t0){let stops=PAT[p].set.split(' ');if(dir<0)stops=stops.reverse();const tl=[];let t=t0;stops.forEach((k,i)=>{const arr=i?t:t0-240,dep=i===stops.length-1?t+240:i?t+(k==='taipei'||k==='taichung'?95:65):t0;tl.push({k,arr,dep});if(i<stops.length-1)t=dep+this.run(k,stops[i+1]).T});return{id,p,type:PAT[p].n,dir,stops,tl,t0:t0-240,t1:tl.at(-1).dep,set:new Set(stops)}}
  latAt(dir,s,set){for(const k of ORDER){const d=Math.abs(s-this.st[k]);if(d<520){const L=LAY[k];if(set&&!set.has(k)&&L.stop!==6.12)return dir*2.25;return dir*(2.25+(L.stop-2.25)*(1-smooth(200,500,d)))}}return dir*2.25}
  state(tr,T){if(T<tr.t0||T>tr.t1)return null;const tl=tr.tl;for(let i=0;i<tl.length;i++){const q=tl[i];if(T<=q.dep){if(T>=q.arr){const s=this.st[q.k];return{tr,id:tr.id,dir:tr.dir,s,v:0,at:q.k,dwell:1,next:tl[i+1]?.k,left:q.dep-T,lat:this.latAt(tr.dir,s,tr.set),door:Math.min(smooth(3,6,T-q.arr),smooth(7,11,q.dep-T))}}
        const pq=tl[i-1],r=this.run(pq.k,q.k),e=T-pq.dep;let a=0,b=r.n;while(b-a>1){const m=(a+b)>>1;r.t[m]<=e?a=m:b=m}const f=clamp((e-r.t[a])/(r.t[b]-r.t[a]),0,1),dt=e-r.t[a],ac=(r.v[b]**2-r.v[a]**2)/2/r.ds,v=r.v[a]+ac*dt,d=a*r.ds+Math.min(r.ds,r.v[a]*dt+.5*ac*dt*dt),s=r.s0+r.dir*d;
        return{tr,id:tr.id,dir:tr.dir,s,v,ac,at:null,prev:pq.k,next:q.k,left:q.arr-T,remain:r.L-d,lat:this.latAt(tr.dir,s,tr.set),door:0}}}return null}
  all(T){const o=[];for(const t of this.trips){const s=this.state(t,T);if(s)o.push(s)}return o}
  board(k,T,n=6,dir){const o=[];for(const t of this.trips){if(dir&&t.dir!==dir)continue;const i=t.tl.findIndex(q=>q.k===k);if(i<0||i===t.tl.length-1)continue;const q=t.tl[i];if(q.dep>T)o.push({id:t.id,dir:t.dir,type:t.type,dep:q.dep,arr:q.arr,to:t.stops.at(-1),stops:t.stops})}return o.sort((a,b)=>a.dep-b.dep).slice(0,n)}
}
