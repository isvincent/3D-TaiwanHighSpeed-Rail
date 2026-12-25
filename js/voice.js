// 瀏覽器語音朗讀。找不到中文語音或瀏覽器沒有真的發聲時，改用字幕計時，導覽不會卡住
let vs=[];const get=()=>{vs=speechSynthesis?.getVoices?.()||[]};if('speechSynthesis'in window){get();speechSynthesis.onvoiceschanged=get}
export const voice={on:true,rate:1,tok:0,
 list(){return vs.filter(v=>/^(zh|cmn)/i.test(v.lang))},
 pick(en){const p=en?vs.filter(v=>/^en/i.test(v.lang)):vs.filter(v=>/zh[-_]TW|cmn[-_]Hant/i.test(v.lang)).concat(this.list());return p.find(v=>v.name===this.name)||p.find(v=>/HsiaoChen|HsiaoYu|Natural|Google/i.test(v.name))||p[0]},
 stop(){this.tok++;if('speechSynthesis'in window)speechSynthesis.cancel()},
 est(t){const en=/^[\x00-\x7f\s]+$/.test(t);return(en?t.length/14:t.length/4.6)/this.rate*1000+500},
 say(text,{onend,onpart}={}){this.stop();const my=this.tok,en=/^[\x00-\x7f\s]+$/.test(text),parts=text.match(/[^。！？!?]+[。！？!?]*/g)||[text];let i=0;const next=()=>{if(my!==this.tok)return;if(i>=parts.length){onend?.();return}const p=parts[i++].trim();if(!p)return next();onpart?.(p,i,parts.length);const est=this.est(p),t0=performance.now();let done=0;const fin=()=>{if(done||my!==this.tok)return;const el=performance.now()-t0;if(el<est*.35){done=1;clearTimeout(wd);setTimeout(next,est-el);return}done=1;clearTimeout(wd);setTimeout(next,160)};
    const wd=setTimeout(()=>{if(!done&&my===this.tok){done=1;speechSynthesis?.cancel?.();next()}},this.on?est*2.4+2500:est);
    if(this.on&&'speechSynthesis'in window){const u=new SpeechSynthesisUtterance(p);const v=this.pick(en);if(v)u.voice=v;u.lang=v?.lang||(en?'en-US':'zh-TW');u.rate=this.rate;u.onend=fin;u.onerror=fin;this.u=u;speechSynthesis.speak(u)}};next()}};
