/* Speed Math: pick the right answer to quick sums. Solo against the clock, or a race where everyone gets the same
   questions (the host makes them). Each question gets one answer; a right answer scores 100 plus a streak bonus.
   A guest sees its own answers at once; the host's copy catches up a moment later. */
(()=>{
const T=(s,v)=>window.T?window.T(s,v):String(s).replace(/\{(\w+)\}/g,(m,k)=>v&&k in v?v[k]:m);
const COL=['#e63946','#2f6fdb','#21a366','#e8b33a'],BTN=['#2f6fdb','#21a366','#e8b33a','#e63946'],INK=['#fff','#fff','#1d1503','#fff'];
const LEAD=3000,GRACE=1500;
const LS={get(k,d){try{const v=localStorage.getItem('gh-math-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('gh-math-'+k,JSON.stringify(v))}catch(e){}}};
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const SIGN={'+':'+','-':'−','*':'×','/':'÷'};

function question(lv){
  const ops=lv==='easy'?['+','-']:lv==='normal'?['+','-','*']:['+','-','*','/'];
  const op=ops[Math.random()*ops.length|0],big=lv==='easy'?20:lv==='normal'?50:100;
  let a,b,ans;
  if(op==='+'){a=R(2,big);b=R(2,big);ans=a+b}
  else if(op==='-'){a=R(5,big+10);b=R(1,a-1);ans=a-b}
  else if(op==='*'){a=R(2,lv==='hard'?12:10);b=R(2,lv==='hard'?15:10);ans=a*b}
  else{b=R(2,12);ans=R(2,12);a=b*ans}
  const near=op==='*'?[a*(b+1),a*(b-1),ans+10,ans-10,ans+1,ans-1]:op==='/'?[ans+1,ans-1,ans+2,ans*2,ans-2]:[ans+1,ans-1,ans+10,ans-10,ans+2,ans-2,ans+11];
  const ch=[ans];for(const x of near.sort(()=>Math.random()-.5))if(x>=0&&!ch.includes(x)&&ch.length<4)ch.push(x);
  while(ch.length<4){const x=ans+R(3,15);if(!ch.includes(x))ch.push(x)}
  ch.sort(()=>Math.random()-.5);
  return{a,op,b,ans,ch};
}
const player=()=>({i:0,sc:0,ok:0,streak:0,at:0,last:null});
function round(s){
  s.q=Array.from({length:s.n},()=>question(s.lv));s.p=Array.from({length:s.np},player);
  s.ts=Date.now();s.t0=s.ts+LEAD;s.done=false;
}
function answer(P,q,k){const ok=q.ch[k]===q.ans,gain=ok?100+10*Math.min(P.streak,5):0;
  P.sc+=gain;P.streak=ok?P.streak+1:0;if(ok)P.ok++;P.last={qi:P.i,k,ok,gain};P.i++}
function endRound(s){
  s.done=true;
  const top=Math.max(...s.p.map(P=>P.sc)),w=s.p.map((P,i)=>P.sc===top?i:-1).filter(i=>i>=0);
  if(s.np>1){if(w.length===1)s.rw[w[0]]++;s.msg=w.length===1?`@${w[0]} won round ${s.rd}.`:`Round ${s.rd} is a tie.`}
  if(s.np===1||s.need===1||Math.max(...s.rw)>=s.need||s.rd>=s.need*2+1)s.over=true;
}
const expired=(s,extra=0)=>s.dur&&Date.now()>s.t0+s.dur*1000+extra;

const st=document.createElement('style');st.textContent=`
.sm{display:grid;gap:14px;width:min(94vw,560px);justify-items:stretch}
.sm .top{display:flex;justify-content:space-between;gap:8px}
.sm .pill{padding:6px 14px;border-radius:999px;background:var(--glass,rgba(255,255,255,.06));border:1px solid var(--line,rgba(255,255,255,.12));font:700 15px var(--fb,system-ui);color:var(--ink,#f2f7f4)}
.sm .pill.low{background:#e63946;border-color:#e63946;color:#fff}
.sm .qa{position:relative;display:grid;place-items:center;min-height:clamp(110px,24vw,150px);border-radius:22px;background:#0a2c21;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 14px 30px rgba(0,0,0,.35)}
.sm .q{font:800 clamp(40px,11vw,68px)/1 var(--fd,system-ui);color:#fff;letter-spacing:.01em;text-align:center}
.sm .q i{font-style:normal;color:var(--gold2,#f6cf62)}
.sm .fb{position:absolute;top:10px;right:14px;font:800 17px var(--fd,system-ui);opacity:0}
.sm .fb.ok{color:#5ce39b}.sm .fb.no{color:#ff8f8f}
.sm .fb.show{animation:smfb 1.1s ease-out}
.sm .ans{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.sm .ans button{min-height:clamp(64px,16vw,84px);border:0;border-radius:18px;font:800 clamp(26px,7vw,36px) var(--fd,system-ui);color:#fff;
  box-shadow:inset 0 -5px 0 rgba(0,0,0,.18),0 8px 18px rgba(0,0,0,.3);transition:transform .08s,filter .12s;touch-action:manipulation}
.sm .ans button:hover{filter:brightness(1.08)}
.sm .ans button:active{transform:translateY(2px) scale(.98)}
.sm .ans button:disabled{opacity:.45;cursor:default;transform:none;filter:none}
.sm .ans b{display:block;font:700 12px var(--fb,system-ui);opacity:.7;margin-bottom:-4px}
.sm .wait{display:grid;place-items:center;gap:4px;text-align:center;color:var(--ink,#f2f7f4)}
.sm .wait big{font:800 clamp(48px,14vw,80px)/1 var(--fd,system-ui);color:var(--gold2,#f6cf62)}
.sm .rv{display:grid;gap:8px}
.sm .rv div{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:8px 12px;border-radius:14px;background:var(--glass,rgba(255,255,255,.06));border:1px solid var(--line,rgba(255,255,255,.12))}
.sm .rv span{font:600 15px var(--fb,system-ui);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sm .rv small{color:var(--mute,#a8c3b6);font-size:13px}
.sm .rv em{grid-column:1/-1;height:5px;border-radius:3px;background:rgba(255,255,255,.08);overflow:hidden}
.sm .rv em i{display:block;height:100%;background:var(--c);border-radius:3px}
.sm .rv .rw{color:var(--gold2,#f6cf62);letter-spacing:1px;font-size:12px}
@media(prefers-reduced-motion:reduce){.sm .fb.show{opacity:1}}
@keyframes smfb{0%{opacity:0;transform:translateY(6px)}15%{opacity:1;transform:none}75%{opacity:1}100%{opacity:0;transform:translateY(-6px)}}`;
document.head.appendChild(st);

/* ---------- client side: guest prediction, clock, keyboard ---------- */
let cur=null,tick=null;const pending=[],seen=new Map(),timeSent=new Set();
const rkey=c=>c.gid+':'+c.s.rd;
function startAt(c){const k=rkey(c);if(!seen.has(k))seen.set(k,Date.now()+Math.max(0,Math.min(LEAD,c.s.t0-c.s.ts)));return seen.get(k)}
function mine(c){
  const s=c.s,P=s.p[c.me];if(!P)return null;const now=Date.now(),k=rkey(c);
  for(let i=pending.length-1;i>=0;i--){const q=pending[i];if(q.k!==k||q.seat!==c.me||q.qi<P.i||now-q.at>4000)pending.splice(i,1)}
  if(!pending.length)return P;
  const V=JSON.parse(JSON.stringify(P));
  for(const q of pending.slice().sort((a,b)=>a.qi-b.qi)){if(q.qi!==V.i||V.i>=s.n)break;answer(V,s.q[V.i],q.k2)}
  return V;
}
function pick(k2){
  const c=cur;if(!c||!c.my||c.s.done||!c.el.isConnected)return;
  const s=c.s,V=mine(c),t=Date.now(),start=startAt(c);
  if(!V||V.i>=s.n||t<start||(s.dur&&t>start+s.dur*1000))return;
  pending.push({k:rkey(c),seat:c.me,qi:V.i,k2,at:t});
  c.send('a:'+V.i+':'+k2);
  if(cur===c)draw(c);
}
document.addEventListener('keydown',e=>{
  const k=['1','2','3','4'].indexOf(e.key);if(k<0||!cur||e.ctrlKey||e.metaKey||e.altKey)return;
  const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
  if(document.querySelector('.nsh,.veil.show')||!cur.el.isConnected)return;
  e.preventDefault();pick(k);
});
const clk=ms=>{const x=Math.max(0,Math.ceil(ms/1000));return (x/60|0)+':'+String(x%60).padStart(2,'0')};

function draw(c){
  const s=c.s,key=rkey(c)+':'+c.me;
  let w=c.el.querySelector('.sm');
  if(!w||w.dataset.k!==key){
    c.el.innerHTML=`<div class="sm" data-k="${key}"><div class="top"><span class="pill qn"></span><span class="pill ck"></span></div>
      <div class="qa"><div class="q"></div><div class="fb" aria-live="polite"></div></div>
      <div class="ans">${[0,1,2,3].map(k=>`<button type="button" data-k="${k}" style="background:${BTN[k]};color:${INK[k]}"></button>`).join('')}</div><div class="rv"></div></div>`;
    w=c.el.firstChild;
    w.querySelector('.ans').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)pick(+b.dataset.k)});
  }
  const V=mine(c),start=startAt(c),now=Date.now(),left=s.dur?start+s.dur*1000-now:Infinity;
  const pre=now<start,out=!V||V.i>=s.n||left<=0||s.done;
  w.querySelector('.qn').textContent=T('Q {i}/{n}',{i:Math.min(s.n,(V?V.i:0)+1),n:s.n});
  const ck=w.querySelector('.ck');ck.textContent=s.dur?'⏱ '+clk(pre?s.dur*1000:left):T('Score {s}',{s:V?V.sc:0});ck.classList.toggle('low',s.dur&&!pre&&left<10000&&left>0);
  const q=w.querySelector('.q'),bs=[...w.querySelectorAll('.ans button')];
  if(pre){q.innerHTML=`<div class="wait"><small>${T('Get ready')}</small><big>${Math.ceil((start-now)/1000)}</big></div>`}
  else if(out){q.innerHTML=`<div class="wait"><small>${s.done?T('Round over'):left<=0?T("Time's up!"):T('All done!')}</small><big>${V?V.sc:0}</big></div>`}
  else{const x=s.q[V.i];const txt=`${x.a} ${SIGN[x.op]} ${x.b} = <i>?</i>`;if(q.dataset.t!==txt){q.innerHTML=txt;q.dataset.t=txt}}
  if(pre||out)q.dataset.t='';
  bs.forEach((b,k)=>{const x=!pre&&!out?s.q[V.i]:null;b.innerHTML=x?`<b>${k+1}</b>${x.ch[k]}`:'&nbsp;';b.disabled=!x||!c.my});
  const fb=w.querySelector('.fb');
  if(V&&V.last&&fb.dataset.q!==String(V.last.qi)){fb.dataset.q=V.last.qi;const L=V.last,x=s.q[L.qi];
    fb.textContent=L.ok?`✓ +${L.gain}`:`✗ ${x.a} ${SIGN[x.op]} ${x.b} = ${x.ans}`;fb.className='fb '+(L.ok?'ok':'no');void fb.offsetWidth;fb.classList.add('show')}
  const rv=w.querySelector('.rv');rv.hidden=s.np<2;
  if(s.np>1){const order=s.p.map((P,i)=>i).sort((a,b)=>(i=>i===c.me&&V?V.sc:s.p[i].sc)(b)-(i=>i===c.me&&V?V.sc:s.p[i].sc)(a));
    rv.innerHTML=order.map(i=>{const P=i===c.me&&V?V:s.p[i];return `<div><span class="dot" style="background:${COL[i]}"></span><span>${c.esc(c.names[i])}${s.need>1?` <small class="rw">${'★'.repeat(s.rw[i])}</small>`:''}</span><small>${T('{s} pts · {i}/{n}',{s:P.sc,i:P.i,n:s.n})}</small><em><i style="--c:${COL[i]};width:${P.i/s.n*100}%"></i></em></div>`}).join('')}
  // the clock ends the round for everyone: whoever's clock runs out first asks the host to check
  if(s.dur&&!s.done&&left<=0&&c.my&&!timeSent.has(key)){timeSent.add(key);c.send('time')}
}

window.GAME={
  id:'math',name:'Speed Math',minP:1,maxP:4,defBots:0,simultaneous:true,levels:true,
  botDelay:()=>250,
  opts:[{key:'lv',label:'Sums',items:[['easy','Easy · + −'],['normal','Medium · + − ×'],['hard','Hard · + − × ÷']],def:'normal'},
        {key:'n',label:'Questions',items:[[10,'10'],[15,'15'],[20,'20'],[30,'30']],def:15},
        {key:'dur',label:'Clock',items:[[30,'30s'],[60,'60s'],[90,'90s'],[120,'2 min'],[0,'Off']],def:60},
        {key:'bo',label:'Match',items:[[1,'Single game'],[3,'Best of 3']],def:1}],
  optShow(k,o,where){
    if(k==='level')return where==='cpu'&&o.bots>0;
    if(k==='bo')return where==='host'||o.bots>0;
    return true;
  },
  record(o){
    if(o.bots>0)return '';
    const b=LS.get(`best-${o.lv}-${o.n}-${o.dur}`,0);
    return b?T('Best with these settings: {b}',{b:b.toLocaleString()}):T('No best score with these settings yet.');
  },
  rules:['A sum appears with four answers. Tap the right one, or press 1–4.',
    'Each question gets one answer. A right answer scores 100, plus 10 for every right answer in a row before it (up to 50 extra).',
    'A wrong answer scores nothing and ends your streak. The right answer is shown so you can learn it.',
    'The round ends when you have answered every question or the clock runs out.',
    'Race: everyone gets the same questions at the same time. The highest score wins the round.'],
  init(np,o={}){
    const lv=['easy','normal','hard'].includes(o.lv)?o.lv:'normal',n=[10,15,20,30].includes(+o.n)?+o.n:15,dur=[30,60,90,120,0].includes(+o.dur)?+o.dur:60;
    const s={np,lv,n,dur,need:np>1&&+o.bo===3?2:1,rd:1,rw:Array(np).fill(0),over:false,msg:''};round(s);return s;
  },
  actors(s){return s.over?[]:s.done?[0]:s.p.map((_,i)=>i)},
  apply(s,p,m){
    if(s.over)return null;
    if(s.done){if(m!=='next'||p!==0)return null;s.rd++;s.msg='';round(s);return s}
    if(m==='wait')return s;
    if(m==='time'){if(!s.dur||!expired(s,-600))return null;endRound(s);return s}
    const x=/^a:(\d+):([0-3])$/.exec(String(m));if(!x)return null;
    const P=s.p[p],qi=+x[1];
    if(!P||qi!==P.i||P.i>=s.n||Date.now()<s.t0-400||expired(s,GRACE))return null;
    answer(P,s.q[qi],+x[2]);P.at=Date.now();
    if(s.p.every(Q=>Q.i>=s.n))endRound(s);
    return s;
  },
  result(s){
    if(!s.over)return null;
    if(s.np===1){const P=s.p[0];return{winners:[0],title:P.i>=s.n?T('Finished!'):T("Time's up!"),text:T('Score {s} · {ok} of {n} right.',{s:P.sc,ok:P.ok,n:s.n})}}
    const v=s.need===1?s.p.map(P=>P.sc):s.rw,top=Math.max(...v),w=v.map((x,i)=>x===top?i:-1).filter(i=>i>=0);
    const text=s.need===1?T('Scores: {s}.',{s:s.p.map(P=>P.sc).join(' – ')}):T('Rounds won: {s}.',{s:s.rw.join('–')});
    return w.length===s.np?{winners:[],draw:true,text}:{winners:w,text};
  },
  status(s,me){
    if(s.done)return me===0?'Round over. Start the next one when you are ready.':'Round over. Waiting for @0 to start the next round.';
    const P=s.p[me];
    if(P&&P.i>=s.n)return s.np>1?T('All done! Waiting for the others…'):T('All done!');
    return s.np>1?T('Race! Everyone gets the same questions.'):T('Pick the right answer as fast as you can.');
  },
  bot(s,p,lv){
    const P=s.p[p],now=Date.now();if(!P||P.i>=s.n||now<s.t0)return 'wait';
    const q=s.q[P.i],hard=q.op==='*'||q.op==='/'?1.35:1,base={easy:4300,normal:2900,hard:1800}[lv]||2900;
    if(now-Math.max(P.at,s.t0)<base*hard*(.75+((P.i*7919+p*104729)%100)/200))return 'wait';
    const acc={easy:.7,normal:.86,hard:.95}[lv]||.86,right=q.ch.indexOf(q.ans);
    return 'a:'+P.i+':'+(Math.random()<acc?right:[0,1,2,3].filter(k=>k!==right)[Math.random()*3|0]);
  },
  render(c){
    cur=c;draw(c);
    clearInterval(tick);
    if(!c.s.done)tick=setInterval(()=>{if(cur!==c||!c.el.isConnected)return clearInterval(tick);draw(c)},250);
    const s=c.s;
    if(s.over&&s.np===1&&!c.el.dataset.saved){c.el.dataset.saved=rkey(c);const k=`best-${s.lv}-${s.n}-${s.dur}`;if(s.p[0].sc>LS.get(k,0))LS.set(k,s.p[0].sc)}
    if(!s.over)delete c.el.dataset.saved;
    c.ctl.innerHTML=s.done&&!s.over&&c.my?`<button type="button" class="btn hot" id="smNext">${T('Next round')}</button>`:'';
    const nb=c.ctl.querySelector('#smNext');if(nb)nb.onclick=()=>c.send('next');
  }
};
})();
