// 十二座車站外觀：依實景照片與圖資輪廓重建。局部座標 +X 沿軌道向南、+Z 為南下方向右側、地面 y=0
import * as THREE from 'three';
import {B,M,sign,canvas,tex,rnd} from './kit.js';
import {LAY} from './sim.js';
import {lerp,smooth} from './geo.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
const NAME={nangang:['南港車站','Nangang Station'],taipei:['臺北車站','Taipei Main Station'],banqiao:['板橋車站','Banqiao Station'],taoyuan:['高鐵桃園站','THSR Taoyuan Station'],hsinchu:['高鐵新竹站','THSR Hsinchu Station'],miaoli:['高鐵苗栗站','THSR Miaoli Station'],taichung:['高鐵台中站','THSR Taichung Station'],changhua:['高鐵彰化站','THSR Changhua Station'],yunlin:['高鐵雲林站','THSR Yunlin Station'],chiayi:['高鐵嘉義站','THSR Chiayi Station'],tainan:['高鐵台南站','THSR Tainan Station'],zuoying:['高鐵左營站','THSR Zuoying Station']};
// 高架月台層：柱列、月台側牆與雨棚
function deck(b,k,o={}){const L=LAY[k],h=L.hw;for(let x=-160;x<=160;x+=20){for(const s of[-1,1])b.box('conc',1.7,8.8,1.9,x,4.4,s*h*.42);b.box('conc',1.7,1.6,h*1.7,x,8,0)}
  for(const s of[-1,1]){b.box(o.wall||'conc',330,2.6,.35,0,13.2,s*(h+.02));if(o.fin)for(let x=-162;x<=162;x+=6)b.box(o.fin,.35,3.4,.5,x,13.2,s*(h+.3))}}
function canopy(b,k,o={}){const L=LAY[k],y=o.y||19.2,len=o.len||300;for(const[c,w]of L.plats)for(const s of c?[-1,1]:[1]){const z=s*c;for(let x=-len/2+6;x<=len/2-6;x+=o.step||12){if(o.gap&&x>o.gap[0]&&x<o.gap[1])continue;if(o.tree){b.cyl('white',.28,.36,3.6,x,15,z);for(const dx of[-4,4])for(const dz of[-3.6,3.6])b.beam('white',[x,16.6,z],[x+dx,y-.2,z+dz],.17,.1)}else{b.cyl(o.col||'steel',.22,.26,y-13.2,x,(y+13.2)/2,z+s*1.2);b.beam(o.col||'steel',[x,y-1.9,z+s*1.2],[x,y+.1,z-s*4.2],.12);b.beam(o.col||'steel',[x,y-1.9,z+s*1.2],[x,y+.7,z+s*5.2],.12)}}
    for(const[xa,xb]of o.gap?[[-len/2,o.gap[0]],[o.gap[1],len/2]]:[[-len/2,len/2]])b.surf(o.roof||'roofS',(u,v)=>{const q=v*2-1;return[lerp(xa,xb,u),y+(o.arch?1.6*(1-q*q):q*s*.5+Math.abs(q)*.35),z+q*(w/2+2.2)]},o.arch?20:2,8,.18);b.box('lit',len-10,.06,.35,0,y-.25,z)}}
const glassBox=(b,m,x0,x1,z0,z1,y0,y1)=>{b.box(m,x1-x0,y1-y0,.12,(x0+x1)/2,(y0+y1)/2,z0);b.box(m,x1-x0,y1-y0,.12,(x0+x1)/2,(y0+y1)/2,z1);b.box(m,.12,y1-y0,z1-z0,x0,(y0+y1)/2,(z0+z1)/2);b.box(m,.12,y1-y0,z1-z0,x1,(y0+y1)/2,(z0+z1)/2)};
const treeCol=(b,x,z,h,r=6,m='white')=>{b.cyl(m,.42,.55,h*.52,x,h*.26,z);for(let i=0;i<8;i++){const a=i*PI/4+.39,q=i%2?r:r*.62;b.beam(m,[x,h*.5,z],[x+cos(a)*q,h+(i%2?.2:0),z+sin(a)*q],.24,.13)}};
const label=(g,k,w,x,y,z,ry,o)=>{const m=sign([[NAME[k][0],2],[NAME[k][1],1]],w,w*.2,{bg:'rgba(0,0,0,0)',fg:o?.fg||'#2a2f33',tr:true,...o});m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=3;g.add(m)};

export const EXT={
nangang(b,g){ // 潤泰南港車站大樓：玻璃雙塔與帶狀裙樓
  b.slab('graniteL',-58,156,-88,40,0,6);b.slab('tower',-56,154,-86,38,6,24);for(const y of[6,12,18,24])b.slab('white',-59,157,-90,42,y-.5,y+.7);
  b.slab('roofD',-56,154,-86,38,24.7,25.2);for(let x=-40;x<150;x+=26){b.slab('grey',x,x+12,8,22,25,28)}b.slab('grass',-50,150,24,36,25.2,25.7);
  const tw=(x0,x1,z0,z1,h)=>{b.slab('tower',x0,x1,z0,z1,24,h);const n=9;for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n);for(const z of[z0-.5,z1+.5])b.box('white',.7,h-26,1,x,(h+26)/2,z)}for(let i=0;i<=4;i++){const z=lerp(z0,z1,i/4);for(const x of[x0-.5,x1+.5])b.box('white',1,h-26,.7,x,(h+26)/2,z)}for(let y=36;y<h;y+=12)b.slab('steelD',x0-.4,x1+.4,z0-.4,z1+.4,y,y+.6);b.slab('white',x0-1.5,x1+1.5,z0-1.5,z1+1.5,h,h+1.4);b.slab('grey',x0+16,x1-16,z0+10,z1-10,h+1,h+8);b.beam('steel',[(x0+x1)/2,h+8,(z0+z1)/2],[(x0+x1)/2,h+20,(z0+z1)/2],.3)};
  tw(70,155,-54,-13,139);tw(-56,29,-53,-12,84);
  b.slab('white',-30,60,-100,-88,7,7.8);for(let x=-28;x<=58;x+=10.75)b.cyl('steel',.35,.35,7,x,3.5,-98);glassBox(b,'glass',-20,50,-89.4,-88.4,.2,6);
  label(g,'nangang',34,15,15,-86.4,PI,{fg:'#ffffff'})},
taipei(b,g){ // 仿閩南式盝頂大屋：149×110 公尺、高 48 公尺
  const X=74.5,Z=55,cz=-5;b.slab('granite',-X,X,cz-Z,cz+Z,0,31);b.slab('graniteL',-X-1.5,X+1.5,cz-Z-1.5,cz+Z+1.5,0,1.1);
  const wall=(n,len,f)=>{for(let i=0;i<=n;i++){const t=-len/2+len*i/n;f('col',t)}for(let i=0;i<n;i++)f('win',-len/2+len*(i+.5)/n,len/n)};
  for(const s of[-1,1]){wall(24,146,(q,t,w)=>{if(q==='col')b.box('graniteL',1.5,24,1.8,t,18,cz+s*(Z+.9));else for(let y=9;y<30;y+=4.4)b.box('towerD',w-2,3.1,.3,t,y+1.5,cz+s*(Z+.12))});
    wall(18,107,(q,t,w)=>{if(q==='col')b.box('graniteL',1.8,24,1.5,s*(X+.9),18,cz+t);else for(let y=9;y<30;y+=4.4)b.box('towerD',.3,3.1,w-2,s*(X+.12),y+1.5,cz+t)});
    for(const e of[-46,0,46]){b.box('graniteL',17,1.1,8,e,7.2,cz+s*(Z+4));for(const q of[-7,7])b.box('granite',1.5,7,1.5,e+q,3.5,cz+s*(Z+7));b.box('glass',12,5.6,.2,e,3.2,cz+s*(Z+.4));b.box('lit',14,.15,5,e,6.6,cz+s*(Z+4));
      b.box('graniteL',8,1.1,17,s*(X+4),7.2,cz+e*.7);b.box('glass',.2,5.6,12,s*(X+.4),3.2,cz+e*.7)}}
  // 盝頂：四面曲坡，中央平頂與天窗
  const ring=(t,a)=>{const sx=lerp(X+8,50,t),sz=lerp(Z+8,30,t),y=31.5+15*Math.pow(t,1.5);const q=((a%1)+1)%1*4,i=q|0,f=q-i,c=[[-1,-1],[1,-1],[1,1],[-1,1]],p=c[i%4],n=c[(i+1)%4];const lift=Math.pow(Math.abs(f*2-1),6)*2.8*(1-t);return[lerp(p[0],n[0],f)*sx,y+lift,cz+lerp(p[1],n[1],f)*sz]};
  b.surf('tile',(u,v)=>ring(v,u),96,14,.9);b.slab('tile',-50,50,cz-30,cz+30,46,46.8);
  for(const s of[-1,1]){b.box('granite',104,2.2,2.2,0,47.4,cz+s*31);b.box('granite',2.2,2.2,64,s*51,47.4,cz)}
  for(let c=0;c<4;c++)for(let i=0;i<14;i++){const p=ring(i/14,c/4),n=ring((i+1)/14,c/4);b.beam('granite',[p[0],p[1]+.5,p[2]],[n[0],n[1]+.5,n[2]],.8)}
  b.slab('steelD',-24,24,cz-24,cz+24,46.8,47.6);b.surf('glass',(u,v)=>[lerp(-23,23,u),47.6+5*sin(PI*u)*sin(PI*v),cz+lerp(-23,23,v)],14,14);
  b.slab('graniteL',-X-7.5,X+7.5,cz-Z-7.5,cz+Z+7.5,30.6,31.4);
  for(const s of[-1,1]){const m=sign([['臺 北 車 站',1]],34,5,{bg:'rgba(0,0,0,0)',fg:'#e9c46a',tr:true,glow:.5});m.position.set(0,27.6,cz+s*(Z+2));m.rotation.y=s>0?0:PI;g.add(m);const c=sign([['12',1],['9　　3',1],['6',1]],4.4,4.4,{bg:'#f7f4ea',fg:'#222'});c.position.set(0,22,cz+s*(Z+2));c.rotation.y=s>0?0:PI;g.add(c)}
  for(const x of[-12,0,12])b.cyl('steel',.12,.18,22,x,11,-94)},
banqiao(b,g){ // 雙塔辦公大樓、中央玻璃帷幕與弧形迴廊裙樓
  const cz=74;b.slab('graniteL',-90,58,34,122,0,16);b.slab('cream',-92,60,32,124,16,17.6);
  for(const s of[-1,1]){const x0=-16+s*38-24,x1=x0+48;b.slab('cream',x0,x1,52,100,17,104);
    for(let y=22;y<102;y+=3.9){for(const z of[51.85,100.15])for(let i=0;i<9;i++)b.box('towerD',3.3,2.1,.25,x0+4+i*5,y,z);for(const x of[x0-.15,x1+.15])for(let i=0;i<8;i++)b.box('towerD',.25,2.1,3.6,x,y,56+i*5.7)}
    for(let i=0;i<=9;i++){b.box('graniteL',.9,87,.9,x0+1.3+i*5.05,60,51.6);b.box('graniteL',.9,87,.9,x0+1.3+i*5.05,60,100.4)}
    b.slab('graniteL',x0-1.4,x1+1.4,50.6,101.4,104,106);b.slab('cream',x0+4,x1-4,56,96,106,112);b.surf('roofD',(u,v)=>{const a=1-Math.abs(u*2-1),q=1-Math.abs(v*2-1);return[lerp(x0+3,x1-3,u),112+Math.min(a,q)*9,lerp(55,97,v)]},8,8,.5)}
  b.slab('towerD',-31,-1,58,94,17,108);b.slab('steelD',-32,0,57,95,108,110);for(let y=22;y<108;y+=8)b.slab('steel',-31.3,-.7,57.7,94.3,y,y+.4);
  // 前方弧形迴廊與兩端圓亭
  for(let i=0;i<=26;i++){const a=PI*(.12+.76*i/26),x=-16-cos(a)*96,z=62-sin(a)*46;b.cyl('graniteL',.9,1,9,x,4.5,z,12);if(i<26){const a2=PI*(.12+.76*(i+1)/26),x2=-16-cos(a2)*96,z2=62-sin(a2)*46;const L=Math.hypot(x2-x,z2-z);b.box('cream',L+1,2.4,6,(x+x2)/2,10.2,(z+z2)/2,-Math.atan2(z2-z,x2-x));b.box('graniteL',L+1,.6,7,(x+x2)/2,11.7,(z+z2)/2,-Math.atan2(z2-z,x2-x))}}
  for(const s of[-1,1]){const x=-16+s*92,z=46;for(let i=0;i<12;i++){const a=i*PI/6;b.cyl('graniteL',.8,.9,12,x+cos(a)*11,6,z+sin(a)*11)}b.cyl('cream',13,13,3,x,13.5,z,36);b.cyl('graniteL',14,14,.7,x,15.3,z,36);b.ball('roofD',10,x,15,z,.5,28);b.cyl('glass',8.5,8.5,12,x,6,z,28)}
  b.slab('glass',-40,8,31.5,32.5,.3,14);label(g,'banqiao',40,-16,111.5,49.8,PI,{fg:'#fff',bg:'rgba(30,40,46,.82)'});label(g,'banqiao',24,-16,13,30.8,PI)},
taoyuan(b,g){ // 地下車站的地面大廳：白色斜鰭列柱環繞玻璃盒
  const x0=-44,x1=79,z0=-43,z1=31;glassBox(b,'glass',x0+5,x1-5,z0+5,z1-5,.2,10.6);
  b.slab('white',x0,x1,z0,z1,11,11.9);b.slab('roofD',x0+3,x1-3,z0+3,z1-3,11.9,12.3);
  for(let x=x0+8;x<x1-10;x+=11.5)for(const z of[-30,-14,2])b.surf('glass',(u,v)=>[x+u*8,12.3+1.8*sin(PI*u),z+v*12],6,2);
  const fin=(x,z,dx,dz)=>{const o=1.5;b.beam('white',[x+dx*o,0,z+dz*o],[x,11.2,z],.26,.34,4)};
  for(let x=x0+1.5;x<=x1-1;x+=4){fin(x,z0+1,.6,-1);fin(x,z1-1,.6,1)}for(let z=z0+4;z<=z1-3;z+=4){fin(x0+1,z,-1,.6);fin(x1-1,z,1,.6)}
  for(let x=x0;x<=x1;x+=6)b.box('steel',.25,.5,z1-z0,x,10.7,(z0+z1)/2);
  for(const[z,s]of[[z0+4,-1],[z1-4,1]])for(const x of[-15,17,49]){b.slab('dark',x-7,x+7,z-1.4,z+1.4,3.4,4.3);b.slab('clear',x-6,x+6,z+s*1.2,z+s*1.3,0,3.4);const m=sign([[`${NAME.taoyuan[0]}　入口`,1.4],['Entrance',.8]],12,.86,{bg:'#23292c'});m.position.set(x,3.85,z+s*1.45);m.rotation.y=s>0?0:PI;g.add(m)}
  b.slab('red',84,104,-30,18,0,.3);for(let i=0;i<4;i++)b.cyl('conc',4,4,5,-62+0*i,2.5,-30+i*16,24);
  label(g,'taoyuan',22,17,9.2,z0-.6,PI);label(g,'taoyuan',22,17,9.2,z1+.6,0)},
hsinchu(b,g){ // 姚仁喜設計：一片落地、一片揚起的風之屋頂（長 100、寬 70、高 26 公尺）
  deck(b,'hsinchu',{wall:'conc'});canopy(b,'hsinchu',{roof:'roofS',len:300,y:18.9,gap:[-26,42]});
  const cx=8,F=(u,v)=>{const zf=lerp(47,-34,smooth(.5,.95,u))+(-7*sin(PI*Math.min(1,u*1.5))),zb=-(lerp(47,-34,smooth(.5,.95,1-u))-7*sin(PI*Math.min(1,(1-u)*1.5)));const y=.4+25.4*Math.pow(sin(PI*lerp(.004,.996,u)),.72);const z=lerp(zb,zf,v);return[cx-54+108*u,y-2.4*Math.pow(v*2-1,2)*sin(PI*u),z]};
  b.surf('roofS',F,48,24,.55);
  for(const v of[0,1])for(let i=0;i<48;i++){const p=F(i/48,v),q=F((i+1)/48,v);b.beam('white',[p[0],p[1]-.4,p[2]],[q[0],q[1]-.4,q[2]],.45)}
  for(let i=5;i<=43;i+=3){const u=i/48;let l=null;for(let j=0;j<=10;j++){const p=F(u,j/10),q=[p[0],p[1]-2.1,p[2]];if(j){b.beam('steel',l[1],q,.13);b.beam('steel',j%2?l[0]:l[1],j%2?q:[p[0],p[1]-.5,p[2]],.09)}l=[[p[0],p[1]-.5,p[2]],q]}}
  for(const s of[-1,1]){b.surf('glass',(u,v)=>{const a=PI*u;return[cx+s*8+cos(a)*30,.2+v*lerp(9,15.5,sin(a)),s*(17.5+sin(a)*19)]},40,6);for(let i=0;i<=20;i++){const a=PI*i/20;b.beam('steel',[cx+s*8+cos(a)*30,.2,s*(17.5+sin(a)*19)],[cx+s*8+cos(a)*30,.2+lerp(9,15.5,sin(a)),s*(17.5+sin(a)*19)],.13)}
    b.surf('graniteG',(u,v)=>[cx+s*(8+30+u*24),v*9.5,s*(18+10*(1-u)*(1-u))],14,1,.3);b.surf('graniteG',(u,v)=>[cx+s*(8-30-u*14),v*8,s*(18+6*(1-u))],10,1,.3);
    b.surf('cream',(u,v)=>{const a=PI*lerp(.28,.72,u);return[cx+s*8+cos(a)*(28+v*11),4.6+.5*v,s*(17.5+sin(a)*(18+v*9))]},16,2,.35)}
  b.slab('conc',46,120,17.3,30,0,8.5);b.slab('conc',-104,-50,-30,-17.3,0,8.5);
  label(g,'hsinchu',22,84,6.4,30.2,0);label(g,'hsinchu',18,cx+8,14.2,38.5,0)},
miaoli(b,g){ // 多層飛簷與成對白柱
  deck(b,'miaoli',{wall:'conc',fin:'conc'});canopy(b,'miaoli',{roof:'solar',y:19,col:'white'});
  const x0=-12,x1=74;for(const s of[1,-1]){const z0=17.5,z1=39;b.slab('conc',x0+4,x1-4,s>0?z0:-z1,s>0?z1:-z0,8.6,9.6);
    const zf=s*z1;b.box('glassG',x1-x0-8,16.5,.14,(x0+x1)/2,9,zf);for(let y=4;y<18;y+=3.4)b.box('graniteG',x1-x0-8,.7,.5,(x0+x1)/2,y,zf);
    for(let x=x0+3;x<=x1-3;x+=8){for(const o of[-.7,.7])b.box('white',.55,19.5,.9,x+o,9.75,s*(z1+4.6));b.box('white',2.4,.5,6,x,18.2,s*(z1+2.5))}
    for(const x of[x0+4,x1-4]){b.box('graniteG',.5,17.5,z1-z0,x,8.8,s*(z0+z1)/2)}
    const roof=(y,z0,z1,o,m)=>b.surf(m,(u,v)=>{const q=Math.abs(u*2-1);return[lerp(x0-o,x1+o,u),y+1.5*v+.9*Math.pow(q,8),s*lerp(z1,z0,v)]},24,3,.55);
    roof(19.6,15,z1+8,7,'roofD');roof(23.6,0,z1-6,4,'solar');for(let x=x0+3;x<=x1-3;x+=8){b.box('white',.5,3.6,.5,x,22,s*(z1-8));b.box('steel',.3,.45,28,x,21.2,s*28)}b.box('glass',x1-x0,2.6,.12,(x0+x1)/2,22.4,s*(z1-9))
    for(const x of[4,31,58]){b.box('dark',12,.8,3,x,4.1,s*(z1+.8));b.box('clear',10,3.6,.1,x,1.9,s*(z1+1.4))}}
  b.slab('white',x0+6,x1-6,-1,1,26,26.6);label(g,'miaoli',24,31,16.3,44.4,0);label(g,'miaoli',24,31,16.3,-44.4,PI)},
taichung(b,g){ // 梭形大屋頂與外露鋼桁架，全站最長
  deck(b,'taichung',{wall:'conc'});const cx=1,L=178;
  const W=u=>6+33*Math.pow(Math.max(0,sin(PI*lerp(.03,.97,u))),.62),F=(u,v)=>{const q=v*2-1,w=W(u);return[cx+(u*2-1)*L,21.5+6.2*Math.pow(sin(PI*lerp(.04,.96,u)),.7)-3.6*q*q+(q>0?1.4*q:0),q*w]};
  b.surf('roofD',F,72,18,.5);b.surf('glass',(u,v)=>{const p=F(lerp(.1,.9,u),lerp(.46,.54,v));return[p[0],p[1]+.7,p[2]]},50,2);
  for(let i=3;i<=69;i+=3){const u=i/72;for(const s of[0,1]){const e=F(u,s),m=F(u,s?.8:.2),c=F(u,s?.62:.38);b.beam('steel',[e[0],e[1]-.4,e[2]],[m[0],m[1]-2.6,m[2]],.16);b.beam('steel',[m[0],m[1]-2.6,m[2]],[c[0],c[1]-2.4,c[2]],.16);b.beam('steel',[m[0],m[1]-2.6,m[2]],[m[0],m[1]-.5,m[2]],.12);const zz=(s?1:-1)*20.5;b.beam('white',[m[0],13.4,zz],[m[0],m[1]-2.6,m[2]],.3,.22);b.beam('steel',[m[0],13.4,zz],[e[0],e[1]-.5,e[2]],.17)}for(let j=6;j<12;j++){const p=F(u,j/18),q=F(u,(j+1)/18);b.beam('steel',[p[0],p[1]-2.4,p[2]],[q[0],q[1]-2.4,q[2]],.15);b.beam('steel',[p[0],p[1]-(j%2?.4:2.4),p[2]],[q[0],q[1]-(j%2?2.4:.4),q[2]],.1)}}
  for(const s of[-1,1]){b.surf('conc',(u,v)=>[cx+lerp(-165,165,u),lerp(9.2,14.6,v),s*(22.2+v*3.6)],2,1,.5);if(s<0)b.box('glassG',300,8.2,.15,cx,4.6,s*21.6);else{b.box('glassG',89,8.2,.15,-104.5,4.6,21.6);b.box('glassG',41,8.2,.15,130.5,4.6,21.6);for(const q of[-60,110])b.box('glassG',.15,8.2,24,q,4.6,33.6)}for(let x=-150;x<=150;x+=12){b.box('concD',1.6,9.2,1.8,x+cx,4.6,s*23)}}
  // 正面大廳與白色百葉雨庇、高架下客道
  b.slab('conc',-60,110,24,46,9,9.8);b.box('glassG',168,8.6,.15,25,4.5,46);for(let x=-58;x<=108;x+=8.3)b.box('steelD',.35,9,.5,x,4.5,46.3);
  for(let i=0;i<13;i++){const z=47+i*1.15;b.box('white',150,.14,.8,25,9.6+i*.17,z,0,.5)}for(let x=-46;x<=96;x+=17.8){b.beam('white',[x,3.4,47],[x,11.6,61],.22);b.beam('white',[x,9.4,47],[x,11.6,61],.18);b.cyl('white',.3,.3,10,x,5,54)}
  b.slab('asphalt',-120,170,49,60,.02,.12);label(g,'taichung',36,25,12.6,25.2+22.6,0,{fg:'#1d2a30'})},
changhua(b,g){ // 花卉意象：花瓣列柱、花朵天窗與弧形玻璃溫室
  deck(b,'changhua',{wall:'conc'});canopy(b,'changhua',{y:19,roof:'roofS',col:'white'});
  const x0=-77,x1=61,z0=17.4,z1=61;const H=(u,v)=>11.2+3.6*v+1.2*sin(PI*u);
  b.surf('roofW',(u,v)=>[lerp(x0-5,x1+5,u),H(u,v)+1,lerp(z0,z1+8,v)],20,8,.6);
  b.surf('glass',(u,v)=>[lerp(x0,x1,u),v*H(u,.84),z1-3*sin(PI*v*.9)],30,5);for(const x of[x0,x1])b.surf('glass',(u,v)=>[x,v*H(0,u),lerp(z0,z1,u)],10,4);
  for(let x=x0+2;x<=x1;x+=8.5){b.cyl('white',.26,.3,H((x-x0)/138,1)+.6,x,H((x-x0)/138,1)/2,z1+4.6);b.beam('steel',[x,.2,z1],[x,H(.5,.84),z1-1],.12)}
  for(let i=0;i<18;i++)b.box('white',x1-x0+8,.12,.36,(x0+x1)/2,15.7+.1*i*.25,z1+1+i*.42);
  // 花瓣柱與花形天窗
  for(let i=0;i<6;i++)for(const z of[29,46]){const x=-62+i*22,h=H((x-x0)/138,(z-z0)/50)+.6;for(let k=0;k<6;k++){const a=k*PI/3;b.surf('white',(u,v)=>{const r=.55+6.4*Math.pow(v,3.2),w=(u-.5)*lerp(.62,1.02,v);return[x+cos(a+w)*r,v*h,z+sin(a+w)*r]},6,14)}
    b.cyl('steelD',3.5,3.5,.7,x,h+1.2,z,24);b.cyl('glass',3.1,3.1,.9,x,h+1.5,z,24);for(let k=0;k<6;k++){const a=k*PI/3;b.ball('yellow',.5,x+cos(a)*2.1,h+1.95,z+sin(a)*2.1,.4,8)}}
  for(let i=0;i<9;i++)for(let j=0;j<3;j++)b.slab(['grass','leaf','red','yellow','green'][(i+j*2)%5],-70+i*15,-58+i*15,118+j*12,127+j*12,0,.35);
  label(g,'changhua',24,-8,9.6,z1+1.2,0)},
yunlin(b,g){ // 37 組姿態各異的波浪柱列，取自虎斑與雲
  deck(b,'yunlin',{wall:'conc'});canopy(b,'yunlin',{roof:'solar',y:19,col:'white'});
  const Z=x=>-(38+26*Math.pow(Math.abs(x)/150,2.0)-0),x0=-150,x1=150;
  for(let i=0;i<37;i++){const x=lerp(x0,x1,i/36),z=Z(x),t=sin(i*.62)*3.2,h=10.6+2.2*sin(i*.35+.6);const A=[x-t*.4,0,z-1.5],C=[x+t,h,z-7.5],D=[x-t*.6,h*.55,z-.4];b.beam('conc',A,C,.62,.42,4);b.beam('conc',[x+1.5+t*.3,0,z-1.2],[x+t+.4,h,z-7],.5,.36,4);b.beam('conc',C,[x,h+.6,z+14],.42,.42,4)}
  b.surf('roofW',(u,v)=>{const x=lerp(x0-3,x1+3,u),i=(x-x0)/300*36;return[x,lerp(11.4+2.2*sin(i*.35+.6),12.8,v),lerp(Z(x)-9,-16.5,v)]},72,5,.4);
  b.surf('solar',(u,v)=>{const x=lerp(-118,118,u),i=(x-x0)/300*36;return[x,lerp(11.4+2.2*sin(i*.35+.6),12.8,lerp(.3,.85,v))+.35,lerp(Z(x)-9,-16.5,lerp(.3,.85,v))]},60,4);
  b.surf('glass',(u,v)=>{const x=lerp(-95,95,u);return[x,v*11,Z(x)+3]},40,3);for(const x of[-95,95])b.surf('glass',(u,v)=>[x,v*11,lerp(Z(x)+3,-17,u)],6,3);
  b.slab('conc',-95,95,16.8,22,0,9);label(g,'yunlin',24,0,8.6,-36.6,PI)},
chiayi(b,g){tree(b,g,'chiayi',{x0:-54,x1:74,z0:22,z1:96,roof:'roofS'})},
tainan(b,g){tree(b,g,'tainan',{x0:-56,x1:62,z0:36,z1:95,roof:'roofD',bridge:true})},
zuoying(b,g){ // 白色翼形大屋頂覆蓋全月台
  const hw=26;for(const s of[-1,1])b.box('conc',200,.3,8,0,.2,s*30);
  const F=(u,v)=>{const q=v*2-1;return[lerp(-104,112,u),21+7.5*smooth(-1.1,1,q)+2.2*u+1.5*Math.pow(Math.abs(q),6)*(q<0?1:-1),q*38+3]};
  b.surf('roofW',F,30,18,1.3);for(let i=0;i<30;i+=1){const p=F(i/30,1),q=F((i+1)/30,1);b.beam('white',[p[0],p[1]-.6,p[2]],[q[0],q[1]-.6,q[2]],1.1)}
  for(let x=-92;x<=100;x+=16){for(const s of[-1,1]){const z=s*27.6;b.cyl('white',.75,.85,19,x,9.5,z,16);b.beam('white',[x,17,z],[x,s>0?26.5:20.6,z+s*9],.4,.3);b.beam('white',[x,17,z],[x+7,s>0?24.6:21,z-s*3],.3)}}
  for(const s of[-1,1]){for(let i=0;i<22;i++)b.box('grey',188,.32,.5,4,10.6+i*.46,s*28.6);b.box('tower',188,3.2,.4,4,18.6-1,s*28.4)}
  b.slab('cream',-80,88,29,72,0,9);b.slab('white',-82,90,28,74,9,9.8);b.box('glassG',150,6.8,.2,4,4,72.3);for(let x=-78;x<=86;x+=10.2)b.box('graniteL',1,9,.9,x,4.5,72.6);
  for(let x=-76;x<=84;x+=9.4){b.surf('white',(u,v)=>{const a=PI*v;return[x+u*9.2,5.6+2.2*sin(a),82-cos(a)*5]},1,12,.12);b.cyl('white',.16,.2,6,x,3,77.3);b.cyl('white',.16,.2,6,x,3,86.7)}
  b.slab('steelD',-100,108,-26,26,8.7,9.3);label(g,'zuoying',32,4,16,29.4,0,{fg:'#fff',bg:'rgba(40,50,56,.85)'});label(g,'zuoying',22,4,7.4,73.4,0)}
};
function tree(b,g,k,o){ // 嘉義與台南：斜面大屋頂、樹枝狀白柱、斜玻璃牆、橢圓天窗
  deck(b,k,{wall:'conc'});canopy(b,k,{tree:true,step:20,roof:'roofD',y:19.4});const{x0,x1,z0,z1}=o,cx=(x0+x1)/2,cz=(z0+z1)/2,hx=(x1-x0)/2+9,hz=(z1-z0)/2+9;
  const Y=(x,z)=>{const a=Math.abs(x-cx)/hx,c=Math.abs(z-cz)/hz;return 9.6+5.6*(1-Math.max(a*.95,c*.8))+(a>.82?(a-.82)*7*(1-c*.3):0)};
  b.surf(o.roof,(u,v)=>{const x=lerp(cx-hx,cx+hx,u),z=lerp(cz-hz,cz+hz,v);return[x,Y(x,z),z]},28,20,.9,true);
  for(const[z,s]of[[z1,1],[z0,-1]]){if(s<0&&!o.bridge)continue;b.surf('glassG',(u,v)=>{const x=lerp(x0+3,x1-3,u);return[x,v*(Y(x,z)-.6),z-s*(5-5*v)]},30,3);for(let x=x0+3;x<=x1-3;x+=6)b.beam('steelD',[x,0,z-s*5],[x,Y(x,z)-.6,z],.14)}
  for(const[x,s]of[[x0,-1],[x1,1]])b.surf('glassG',(u,v)=>{const z=lerp(z0+4,z1-4,u);return[x-s*(4-4*v),v*(Y(x,z)-.6),z]},16,3);
  for(const x of[x0+1,cx-22,cx+22,x1-1])for(const z of[z0+3,cz,z1-1])treeCol(b,x,z,Y(x,z)-.5,8);
  b.surf('steel',(u,v)=>{const a=u*2*PI;return[cx+cos(a)*19,Y(cx,cz)-.8+v*2.6,cz+sin(a)*11]},40,1);b.surf('glass',(u,v)=>{const a=u*2*PI;return[cx+cos(a)*19*v,Y(cx,cz)+1.8+1.5*(1-v*v),cz+sin(a)*11*v]},40,6);
  for(const x of[cx-28,cx+28])for(const z of[z1+2])b.box('dark',11,.8,2.4,x,3.8,z-3);
  if(o.bridge){b.slab('conc',cx-8,cx+8,17,z0+2,8.6,9.3);b.box('glass',.12,3.4,z0-16,cx-7.6,11,(z0+18)/2);b.box('glass',.12,3.4,z0-16,cx+7.6,11,(z0+18)/2);b.slab('roofS',cx-9,cx+9,16,z0+2,12.8,13.2)}else b.slab('conc',cx-30,cx+30,17,z0+4,8.6,9.4);
  label(g,k,20,cx,6.7,z1+1.2,0,{fg:'#fff',bg:'rgba(28,48,48,.8)'})}
// 每站正面方向、大廳範圍、廣場起點
export const HALL={nangang:{f:-1,x:[-52,52],z:[-26,26],cx:15,fz:89,h:24},taipei:{f:-1,x:[-52,52],z:[-26,26],cx:0,fz:62,h:48},banqiao:{f:-1,x:[-52,52],z:[-26,26],cx:-16,fz:-14,h:110},taoyuan:{f:-1,x:[-36,72],z:[-26,26],cx:17,fz:45,h:12},hsinchu:{f:1,x:[-44,60],z:[-17,36],cx:8,fz:50,h:26},miaoli:{f:1,x:[-8,70],z:[-17,38],cx:31,fz:48,h:25},taichung:{f:1,x:[-60,110],z:[-21,45],cx:25,fz:62,h:27},changhua:{f:1,x:[-72,56],z:[-17,58],cx:-8,fz:68,h:17},yunlin:{f:-1,x:[-70,70],z:[-34,17],cx:0,fz:50,h:19},chiayi:{f:1,x:[-48,68],z:[-17,90],cx:10,fz:100,h:16},tainan:{f:1,x:[-50,56],z:[-17,89],cx:3,fz:100,h:16},zuoying:{f:1,x:[-80,88],z:[-26,26],cx:4,fz:90,h:28}};
export function buildExterior(k){const g=new THREE.Group,b=new B;EXT[k](b,g);g.add(b.build());return g}
export {NAME};
