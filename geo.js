// 地理座標、浮動原點與高鐵路線。世界座標：X 向東、Z 向南、Y 向上，單位公尺。
export const D2R=Math.PI/180,K=Math.cos(24*D2R),R=6378137,H=Math.PI*R;
const my=la=>R*Math.log(Math.tan(Math.PI/4+la*D2R/2));
export const X0=R*121*D2R,Y0=my(24);
export const ll2w=(lon,lat)=>[(R*lon*D2R-X0)*K,-(my(lat)-Y0)*K];
export const w2ll=(x,z)=>[(x/K+X0)/R/D2R,(2*Math.atan(Math.exp((-z/K+Y0)/R))-Math.PI/2)/D2R];
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};

// 浮動原點：全臺 350 公里範圍內，GPU 仍只處理相機附近的小數字，近看不抖動
export const O={x:0,z:0,items:new Set(),cb:[]};
export function anchor(obj,x,y,z){obj.userData.w=[x,y,z];obj.position.set(x-O.x,y,z-O.z);O.items.add(obj);return obj}
export function unanchor(obj){O.items.delete(obj)}
export function rebase(x,z){const dx=x-O.x,dz=z-O.z;O.x=x;O.z=z;for(const o of O.items){const w=o.userData.w;o.position.set(w[0]-x,w[1],w[2]-z)}for(const f of O.cb)f(dx,dz)}

export class Route{
  constructor(j){this.step=j.step;this.p=j.p;this.n=j.p.length/3;this.len=(this.n-1)*j.step;this.st=j.st;this.tun=j.tun}
  // 回傳中心線位置；yaw 為 three.js 的 rotation.y（車頭朝 +X），lat>0 為南下方向右側
  at(s,lat=0,o={}){
    const p=this.p,n=this.n;let f=clamp(s/this.step,0,n-1.0001),i=f|0,t=f-i;
    const g=(k,c)=>p[clamp(k,0,n-1)*3+c],h=(c)=>{const a=g(i-1,c),b=g(i,c),d=g(i+1,c),e=g(i+2,c),m0=(d-a)/2,m1=(e-b)/2,t2=t*t,t3=t2*t;
      return[(2*t3-3*t2+1)*b+(t3-2*t2+t)*m0+(3*t2-2*t3)*d+(t3-t2)*m1,((6*t2-6*t)*b+(3*t2-4*t+1)*m0+(6*t-6*t2)*d+(3*t2-2*t)*m1)/this.step]};
    const X=h(0),Z=h(1),Y=h(2),l=Math.hypot(X[1],Z[1])||1,tx=X[1]/l,tz=Z[1]/l;
    o.x=X[0]-tz*lat;o.z=Z[0]+tx*lat;o.y=Y[0];o.tx=tx;o.tz=tz;o.yaw=-Math.atan2(tz,tx);o.pitch=Math.atan2(Y[1],1);return o}
  nearest(x,z){let b=1e30,k=0;for(let i=0;i<this.n;i++){const dx=this.p[i*3]-x,dz=this.p[i*3+1]-z,d=dx*dx+dz*dz;if(d<b){b=d;k=i}}return[k*this.step,Math.sqrt(b)]}
  inTunnel(s){return this.tun.some(t=>s>t[0]&&s<t[1])}
}
