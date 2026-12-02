/* Red Light, Green Light: hold to run while the light is green, let go when it turns. Moving on red sends you back
   to the start. The host draws the light schedule once; every device plays it on its own clock, moves its own runner
   and reports its position a few times a second. Computer runners are simulated on the host. */
(()=>{
const T=(s,v)=>window.T?window.T(s,v):String(s).replace(/\{(\w+)\}/g,(m,k)=>v&&k in v?v[k]:m);
const SEAT=['#e63946','#2f6fdb','#21a366','#e8b33a'];
const LEAD=3000,RUN=12000,STUN=900; // RUN: ms of running to cross the track
const LV={easy:{limit:75,green:[2000,5000],warn:900,red:[1500,3000],grace:260},
          normal:{limit:55,green:[1500,4000],warn:560,red:[1500,3000],grace:190},
          hard:{limit:42,green:[900,3000],warn:320,red:[1400,2800],grace:130}};
const BOT={easy:{late:.3,go:650},normal:{late:.15,go:380},hard:{late:.07,go:220}}; // late: share of red lights a computer runner is too slow for
const LS={get(k,d){try{const v=localStorage.getItem('gh-light-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('gh-light-'+k,JSON.stringify(v))}catch(e){}}};
const clk=ms=>{const x=Math.max(0,ms/1000);return (x/60|0)+':'+(x%60).toFixed(1).padStart(4,'0')};
const clkS=ms=>{const x=Math.max(0,Math.ceil(ms/1000));return (x/60|0)+':'+String(x%60).padStart(2,'0')};

function schedule(lv){
  const L=LV[lv],out=[];let t=0;const r=(a,b)=>a+Math.random()*(b-a)|0;
  while(t<(L.limit+15)*1000){const g=r(...L.green),rd=r(...L.red);out.push([g,L.warn,rd]);t+=g+L.warn+rd}
  return out;
}
/* light at e ms after the start: k = g (go), w (about to turn), r (stop) */
function light(s,e){
  let t=0;
  for(let i=0;i<s.sch.length;i++){const [g,w,r]=s.sch[i];
    if(e<t+g)return{k:'g',i,ws:t+g,rs:t+g+w,end:t+g};
    if(e<t+g+w)return{k:'w',i,ws:t+g,rs:t+g+w,end:t+g+w};
    if(e<t+g+w+r)return{k:'r',i,ws:t+g,rs:t+g+w,end:t+g+w+r};
    t+=g+w+r}
  return{k:'r',i:-1,ws:t,rs:t,end:Infinity};
}
const hashR=(a,b)=>(((a*7919+b*104729)>>>0)%1000)/1000;

const st=document.createElement('style');st.textContent=`
.rl{display:grid;gap:12px;width:min(94vw,560px);user-select:none;-webkit-user-select:none}
.rl .hd{display:flex;align-items:center;justify-content:space-between;gap:10px}
.rl .tl{display:flex;gap:8px;padding:8px 12px;border-radius:999px;background:#08221a;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.rl .tl i{width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,.08);transition:background .1s,box-shadow .1s}
.rl[data-l=r] .tl i:nth-child(1){background:#ff4d5a;box-shadow:0 0 18px #ff4d5a}
.rl[data-l=w] .tl i:nth-child(2){background:#ffd23f;box-shadow:0 0 18px #ffd23f}
.rl[data-l=g] .tl i:nth-child(3){background:#2fd27a;box-shadow:0 0 18px #2fd27a}
.rl .say{flex:1;text-align:center;font:800 clamp(22px,6vw,30px)/1 var(--fd,system-ui);letter-spacing:.04em;text-transform:uppercase;color:#fff}
.rl[data-l=g] .say{color:#2fd27a}.rl[data-l=w] .say{color:#ffd23f}.rl[data-l=r] .say{color:#ff4d5a}
.rl .pill{padding:6px 12px;border-radius:999px;background:var(--glass,rgba(255,255,255,.06));border:1px solid var(--line,rgba(255,255,255,.12));font:700 15px var(--fb,system-ui);color:var(--ink,#f2f7f4);white-space:nowrap}
.rl .pill.low{background:#e63946;border-color:#e63946;color:#fff}
.rl .tr{position:relative;height:min(50vh,440px);min-height:260px;border-radius:22px;background:#0a2c21;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 14px 30px rgba(0,0,0,.35);overflow:hidden;
  display:grid;grid-template-columns:repeat(var(--n),1fr);gap:8px;padding:34px 12px 26px;transition:box-shadow .15s}
.rl[data-l=r] .tr{box-shadow:0 0 0 2px rgba(255,77,90,.55),0 14px 30px rgba(0,0,0,.35)}
.rl .tr::before{content:attr(data-fin);position:absolute;left:0;right:0;top:6px;text-align:center;font:800 11px var(--fb,system-ui);letter-spacing:.2em;color:var(--gold2,#f6cf62)}
.rl .tr::after{content:attr(data-start);position:absolute;left:14px;bottom:6px;font:800 11px var(--fb,system-ui);letter-spacing:.2em;color:var(--mute,#a8c3b6)}
.rl .fin{position:absolute;left:12px;right:12px;top:26px;height:6px;border-radius:3px;background:repeating-linear-gradient(90deg,#fff 0 10px,#0f1f19 10px 20px)}
.rl .mk{position:absolute;left:12px;right:12px;border-top:1px dashed rgba(255,255,255,.12)}
.rl .ln{position:relative;border-radius:14px;background:rgba(255,255,255,.04)}
.rl .ln.me{background:rgba(232,179,58,.08);box-shadow:inset 0 0 0 1px rgba(232,179,58,.3)}
.rl .rn{position:absolute;left:50%;bottom:16px;width:clamp(34px,9vw,46px);aspect-ratio:1;margin-left:calc(clamp(34px,9vw,46px) / -2);border-radius:50%;background:var(--c);border:3px solid #fff;
  display:grid;place-items:center;color:#fff;font:800 clamp(15px,4vw,19px) var(--fd,system-ui);box-shadow:0 6px 14px rgba(0,0,0,.4);transition:transform .2s linear}
.rl .ln.me .rn{transition:none}
.rl .rn.run{animation:rlbob .3s infinite alternate}
.rl .rn.hit{animation:rlhit .5s}
.rl .rn.done{border-color:var(--gold2,#f6cf62);box-shadow:0 0 0 4px rgba(246,207,98,.35),0 6px 14px rgba(0,0,0,.4)}
.rl .rn small{position:absolute;top:100%;margin-top:2px;font:700 11px var(--fb,system-ui);color:var(--mute,#a8c3b6);white-space:nowrap}
.rl .note{min-height:22px;text-align:center;font:700 15px var(--fb,system-ui);color:#ff8f8f}
.rl .go{min-height:72px;border:0;border-radius:20px;background:linear-gradient(180deg,var(--gold2,#f6cf62),var(--gold,#e8b33a));color:#1d1503;font:800 22px var(--fd,system-ui);
  box-shadow:inset 0 -6px 0 rgba(0,0,0,.15),0 10px 22px rgba(0,0,0,.35);touch-action:none;-webkit-touch-callout:none}
.rl .go.on{transform:translateY(3px);box-shadow:inset 0 -2px 0 rgba(0,0,0,.15),0 4px 10px rgba(0,0,0,.35);background:linear-gradient(180deg,#5ee39c,#2fc475)}
.rl .go:disabled{opacity:.45}
.rl .go small{display:block;font:600 12px var(--fb,system-ui);opacity:.7}
@keyframes rlbob{to{margin-bottom:5px}}
@keyframes rlhit{0%,100%{filter:none}30%,70%{filter:brightness(2) saturate(0)}}
@media(prefers-reduced-motion:reduce){.rl .rn{transition:none}.rl .rn.run{animation:none}}`;
document.head.appendChild(st);

/* ---------- my runner, simulated on this device ---------- */
let cur=null,raf=0,held=false;const seen=new Map();
let mine=null; // {k,pos,cg,fin,stun,last,sent,sentAt}
const startAt=c=>{const k=c.gid;if(!seen.has(k))seen.set(k,Date.now()+Math.max(0,Math.min(LEAD,c.s.t0-c.s.ts)));return seen.get(k)};
function hold(on){held=on&&!!cur&&cur.my;const b=cur&&cur.el.querySelector('.go');if(b)b.classList.toggle('on',held)}
document.addEventListener('keydown',e=>{
  if((e.code!=='Space'&&e.key!=='ArrowUp')||!cur||e.ctrlKey||e.metaKey||e.altKey)return;
  const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
  if(document.querySelector('.nsh,.veil.show')||!cur.el.isConnected)return;
  e.preventDefault();if(!e.repeat)hold(true);
});
document.addEventListener('keyup',e=>{if(e.code==='Space'||e.key==='ArrowUp')hold(false)});
addEventListener('blur',()=>hold(false));
document.addEventListener('visibilitychange',()=>{if(document.hidden)hold(false)});

function step(){
  raf=0;const c=cur;if(!c||!c.el.isConnected)return;
  const s=c.s,L=LV[s.lv],now=Date.now(),e=now-startAt(c),w=c.el.querySelector('.rl');if(!w)return;
  const M=mine,P=s.p[c.me];
  if(M&&P&&!s.over&&!M.fin&&e>=0&&e<s.limit*1000){
    const dt=Math.min(100,now-M.last),li=light(s,e);
    if(held&&now>M.stun){
      if(li.k==='r'&&e-li.rs>L.grace){M.pos=0;M.cg++;M.stun=now+STUN;hold(false);
        const n=w.querySelector('.note');n.textContent=T('Caught moving! Back to the start.');n.dataset.t=now;
        const r=w.querySelector('.ln.me .rn');if(r){r.classList.remove('hit');void r.offsetWidth;r.classList.add('hit')}}
      else{M.pos=Math.min(100,M.pos+dt/RUN*100);if(M.pos>=100){M.fin=Math.round(e);hold(false)}}
    }
    if(M.fin&&!M.finSent){M.finSent=true;c.send('f:'+M.fin+':'+M.cg)}
    else if(Math.abs(M.pos-M.sent)>.01&&(now-M.sentAt>300||!held||M.pos===0)){M.sent=M.pos;M.sentAt=now;c.send('p:'+M.pos.toFixed(2)+':'+M.cg)}
  }
  if(M)M.last=now;
  paint(c,w,now,e);
  if(!s.over)raf=requestAnimationFrame(step);
}
function paint(c,w,now,e){
  const s=c.s,M=mine,pre=e<0,left=s.limit*1000-e,li=pre?{k:'r'}:light(s,e),out=left<=0||s.over;
  w.dataset.l=out?'r':li.k;
  w.querySelector('.say').textContent=pre?String(Math.ceil(-e/1000)):out?T('Stop'):li.k==='g'?T('Go!'):li.k==='w'?T('Careful…'):T('Freeze!');
  const tp=w.querySelector('.tm');tp.textContent='⏱ '+clkS(pre?s.limit*1000:left);tp.classList.toggle('low',!pre&&left<10000&&left>0);
  const me=w.querySelector('.ln.me .rn');
  if(me&&M){me.style.transform=`translateY(${-M.pos/100*(me.parentNode.offsetHeight-me.offsetHeight-16)}px)`;
    me.classList.toggle('run',held&&now>M.stun&&!M.fin&&!pre);me.classList.toggle('done',!!M.fin)}
  const n=w.querySelector('.note');if(n.dataset.t&&now-+n.dataset.t>1800){n.textContent='';delete n.dataset.t}
  const b=w.querySelector('.go');b.disabled=!c.my||pre||out||!!(M&&M.fin);
  b.innerHTML=M&&M.fin?T('Finished in {t}',{t:clk(M.fin)}):now<(M?M.stun:0)?T('Back to the start…'):`${T('Hold to run')}<small>${T('or hold Space')}</small>`;
  if(s.limit&&!s.over&&left<=0&&c.my&&!w.dataset.ts){w.dataset.ts=1;c.send('time')}
}

window.GAME={
  id:'light',name:'Red Light, Green Light',minP:1,maxP:4,defBots:0,simultaneous:true,
  levels:true,
  botDelay:()=>90,
  optShow(k,o,where){return true},
  record(o){
    if(o.bots>0)return '';
    const b=LS.get('best-'+o.level,0),nm=T({easy:'Easy',normal:'Normal',hard:'Hard'}[o.level]||'Normal');
    return b?T('Your best run on {l}: {t}',{l:nm,t:clk(b)}):T('No finished run on {l} yet.',{l:nm});
  },
  rules:['Hold the button (or Space) to run towards the finish. Let go to stop.',
    'Green means go. Yellow means the light is about to turn: get ready to stop.',
    'If you are still moving once the light is red, you are caught and go back to the start.',
    'Reach the finish before the time runs out. Harder levels give less warning and less time.',
    'Race: everyone gets the same lights. The first across the finish line wins.'],
  init(np,o={}){
    const lv=['easy','normal','hard'].includes(o.level)?o.level:'normal';
    const s={np,lv,limit:LV[lv].limit,sch:schedule(lv),ts:Date.now(),over:false,msg:'',
      p:Array.from({length:np},()=>({pos:0,cg:0,fin:0,lt:0,run:false}))};
    s.t0=s.ts+LEAD;return s;
  },
  actors(s){if(s.over)return[];const a=[];s.p.forEach((P,i)=>{if(!P.fin)a.push(i)});return a},
  apply(s,p,m){
    const P=s.p[p];if(s.over||!P||P.fin)return null;
    const now=Date.now(),e=now-s.t0;m=String(m);
    if(m==='wait')return s;
    if(m==='time'){if(e<s.limit*1000-800)return null;s.over=true;return s}
    let x;
    if((x=/^p:([\d.]+):(\d+)$/.exec(m))){P.pos=Math.max(0,Math.min(99.9,+x[1]));P.cg=+x[2];return s}
    if((x=/^f:(\d+):(\d+)$/.exec(m))){if(+x[1]>s.limit*1000+2000)return null;P.fin=Math.max(1,+x[1]);P.pos=100;P.cg=+x[2];if(s.p.every(Q=>Q.fin))s.over=true;return s}
    if(m.startsWith('bot:')){ // computer runner: m = bot:<level>
      const lv=m.slice(4),L=LV[s.lv],B=BOT[lv]||BOT.normal;if(e<0||e>s.limit*1000)return s;
      const dt=Math.min(300,P.lt?now-P.lt:0);P.lt=now;
      if(P.stun>now)return s;
      const li=light(s,e),u=hashR(li.i+1,p+1+s.ts%977),late=u>1-B.late,gs=li.ws-(s.sch[li.i]?s.sch[li.i][0]:0);
      const run=li.k==='g'?e-gs>B.go*(.7+hashR(li.i+3,p+7)*.6):late||e-li.ws<L.warn*(.3+u*.6);
      if(run&&li.k==='r'&&e-li.rs>L.grace){P.pos=0;P.cg++;P.stun=now+STUN+400;P.run=false;return s}
      if(li.k==='r'&&!run)P.run=false;
      if(run){P.run=true;P.pos=Math.min(100,P.pos+dt/RUN*100);if(P.pos>=100){P.fin=e;if(s.p.every(Q=>Q.fin))s.over=true}}
      return s;
    }
    return null;
  },
  result(s){
    if(!s.over)return null;
    if(s.np===1){const P=s.p[0];
      return P.fin?{winners:[0],title:T('You made it!'),text:T('Time {t} · caught {c} times.',{t:clk(P.fin),c:P.cg})}
        :{winners:[],title:T('Out of time'),text:T('You got {p}% of the way.',{p:Math.round(P.pos)})}}
    const fin=s.p.map((P,i)=>[P,i]).filter(([P])=>P.fin).sort((a,b)=>a[0].fin-b[0].fin);
    if(fin.length){const [P,i]=fin[0];return{winners:[i],text:T('@{w} crossed the line first, in {t}.',{w:i,t:clk(P.fin)})}}
    const far=Math.max(...s.p.map(P=>P.pos)),w=s.p.map((P,i)=>P.pos===far?i:-1).filter(i=>i>=0);
    return far>0?{winners:w,text:T('Nobody finished. Furthest: {p}%.',{p:Math.round(far)})}:{winners:[],draw:true,text:T('Nobody finished.')};
  },
  status(s,me){
    const P=s.p[me];
    if(P&&P.fin)return s.np>1?T('You finished! Waiting for the others…'):T('You finished!');
    return s.np>1?T('Race to the finish. Freeze when the light turns red.'):T('Run on green. Freeze on red.');
  },
  bot(s,p,lv){return s.p[p]&&!s.p[p].fin?'bot:'+lv:'wait'},
  render(c){
    const s=c.s,key=c.gid+':'+c.me;
    if(!mine||mine.k!==key){const P=s.p[c.me]||{pos:0,cg:0,fin:0};mine={k:key,pos:P.pos,cg:P.cg,fin:P.fin,finSent:!!P.fin,stun:0,last:Date.now(),sent:P.pos,sentAt:0};held=false}
    cur=c;
    let w=c.el.querySelector('.rl');
    if(!w||w.dataset.k!==key){
      c.el.innerHTML=`<div class="rl" data-k="${key}"><div class="hd"><div class="tl" aria-hidden="true"><i></i><i></i><i></i></div><div class="say" aria-live="assertive"></div><span class="pill tm"></span></div>
        <div class="tr" style="--n:${s.np}" data-fin="${T('FINISH')}" data-start="${T('START')}"><div class="fin"></div>${[25,50,75].map(p=>`<div class="mk" style="bottom:calc(26px + (100% - 60px) * ${p/100})"></div>`).join('')}
        ${s.p.map((_,i)=>`<div class="ln${i===c.me?' me':''}"><div class="rn" style="--c:${SEAT[i]}">${c.esc((c.names[i]||'?').trim().charAt(0).toUpperCase())}<small></small></div></div>`).join('')}</div>
        <div class="note" aria-live="polite"></div>
        <button type="button" class="go"></button></div>`;
      w=c.el.firstChild;
      const b=w.querySelector('.go');
      b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture&&b.setPointerCapture(e.pointerId);hold(true)});
      for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>hold(false));
      b.addEventListener('contextmenu',e=>e.preventDefault());
    }
    // everyone else's runner comes from the shared state
    w.querySelectorAll('.ln').forEach((ln,i)=>{const r=ln.querySelector('.rn'),P=s.p[i];r.querySelector('small').textContent=c.names[i];
      if(i===c.me)return;r.style.transform=`translateY(${-P.pos/100*(ln.offsetHeight-r.offsetHeight-16)}px)`;r.classList.toggle('done',!!P.fin);
      if(r.dataset.cg!==String(P.cg)){if(r.dataset.cg!=null){r.classList.remove('hit');void r.offsetWidth;r.classList.add('hit')}r.dataset.cg=P.cg}});
    if(s.over&&s.np===1&&s.p[0].fin&&w.dataset.saved!==c.gid){w.dataset.saved=c.gid;const k='best-'+s.lv,b=LS.get(k,0);if(!b||s.p[0].fin<b)LS.set(k,s.p[0].fin)}
    if(!raf)raf=requestAnimationFrame(step);
    c.ctl.innerHTML='';
  }
};
})();
