// Tone.js 音效：車站環境、進站提示、車門、列車行駛聲（旋律皆為自編）
let T,on=false,n={},ready=false;
const load=()=>window.Tone?Promise.resolve():new Promise(r=>{const s=document.createElement('script');s.src='lib/Tone.js';s.onload=r;document.head.appendChild(s)});
export const audio={get on(){return on},
 async toggle(v=!on){if(v&&!ready){await load();T=window.Tone;await T.start();const out=n.out=new T.Gain(.8).toDestination(),rev=new T.Reverb({decay:2.6,wet:.32}).connect(out);
   n.bell=new T.PolySynth(T.Synth,{oscillator:{type:'triangle'},envelope:{attack:.005,decay:.7,sustain:.05,release:1.2},volume:-12}).connect(rev);
   n.ui=new T.Synth({oscillator:{type:'sine'},envelope:{attack:.002,decay:.09,sustain:0,release:.05},volume:-20}).connect(out);
   n.run=new T.Noise('brown');n.rf=new T.Filter(300,'lowpass');n.rg=new T.Gain(0);n.run.chain(n.rf,n.rg,out);n.run.start();
   n.mot=new T.Oscillator({type:'sawtooth',frequency:60});n.mf=new T.Filter(500,'lowpass');n.mg=new T.Gain(0);n.mot.chain(n.mf,n.mg,out);n.mot.start();
   n.amb=new T.Noise('pink');n.af=new T.Filter(700,'bandpass');n.ag=new T.Gain(0);n.amb.chain(n.af,n.ag,rev);n.amb.start();
   n.rn=new T.Noise('white');n.rnf=new T.Filter(2600,'bandpass');n.rng=new T.Gain(0);n.rn.chain(n.rnf,n.rng,out);n.rn.start();
   n.pad=new T.PolySynth(T.Synth,{oscillator:{type:'sine'},envelope:{attack:1.6,decay:.8,sustain:.4,release:3},volume:-25}).connect(rev);
   n.horn=new T.PolySynth(T.Synth,{oscillator:{type:'sawtooth'},envelope:{attack:.05,decay:.1,sustain:.8,release:.35},volume:-16}).connect(new T.Filter(1300,'lowpass').connect(rev));
   const ch=[['C4','E4','G4','B4'],['A3','C4','E4','G4'],['F3','A3','C4','E4'],['G3','B3','D4','A4']];let i=0;n.loop=new T.Loop(t=>{n.pad.triggerAttackRelease(ch[i++%4],3.6,t)},5).start(0);T.getTransport().start();ready=true}
  on=v;if(ready)n.out.gain.rampTo(on?.8:0,.2);return on},
 ui(){if(on)n.ui.triggerAttackRelease('A5',.05)},
 chime(){if(!on)return;const t=T.now();['E5','G5','C6','G5'].forEach((k,i)=>n.bell.triggerAttackRelease(k,.4,t+i*.22))},
 depart(){if(!on)return;const t=T.now();['G4','C5','E5','G5','E5','C6'].forEach((k,i)=>n.bell.triggerAttackRelease(k,.35,t+i*.17))},
 door(){if(!on)return;const t=T.now();for(let i=0;i<4;i++)n.ui.triggerAttackRelease(i%2?'E6':'G6',.09,t+i*.16)},
 horn(){if(on)n.horn.triggerAttackRelease(['E4','G#4','B4'],.9)},
 gate(){if(on){const t=T.now();n.ui.triggerAttackRelease('B5',.06,t);n.ui.triggerAttackRelease('E6',.09,t+.09)}},
 set(speed,near,station,inside){if(!on||!ready)return;const k=Math.min(1,speed/83);n.rg.gain.rampTo(Math.min(.75,k*near*(inside?.34:.75)),.15);n.rf.frequency.rampTo(180+k*(inside?520:2300),.15);n.mg.gain.rampTo(near*(speed>.3?.018+.02*(1-k):0),.15);n.mot.frequency.rampTo(50+speed*5.4,.15);n.ag.gain.rampTo(station?.05:.012,.5)},
 rain(v){if(ready)n.rng.gain.rampTo(on?v*.09:0,.4)},
 duck(v){if(ready&&on)n.out.gain.rampTo(v?.38:.8,.3)}};
