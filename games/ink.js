/* Ink Trick: a colour name appears in a different ink; tap the ink colour, not the word.
   Time attack on your own (a streak raises the multiplier), or a race where the first right tap wins each word
   and a wrong tap locks you out of that word. The host makes every word, so everyone sees the same ones. */
(()=>{
const T=(s,v)=>window.T?window.T(s,v):String(s).replace(/\{(\w+)\}/g,(m,k)=>v&&k in v?v[k]:m);
const C=[['Red','#ff4d5a','#fff'],['Blue','#4d8dff','#fff'],['Green','#2fc475','#06281a'],['Yellow','#ffd23f','#1d1503'],['Purple','#b07cff','#fff'],['Orange','#ff9a3c','#1d1503']];
const SEAT=['#e63946','#2f6fdb','#21a366','#e8b33a'];
const LEAD=3000,PAUSE=900;
const LS={get(k,d){try{const v=localStorage.getItem('gh-ink-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('gh-ink-'+k,JSON.stringify(v))}catch(e){}}};
const mult=st=>Math.min(5,1+Math.floor(st/3));

function word(prev){
  let w,ink;
  do{w=Math.random()*6|0;ink=Math.random()<.12?w:(w+1+(Math.random()*5|0))%6}while(prev&&(w===prev.w||ink===prev.ink));
  const ch=[ink];if(w!==ink)ch.push(w);
  while(ch.length<4){const x=Math.random()*6|0;if(!ch.includes(x))ch.push(x)}
  ch.sort(()=>Math.random()-.5);
  return{w,ink,ch};
}
function next(s){s.qi++;s.q=word(s.q);s.lock=Array(s.np).fill(false);s.qts=Date.now();s.qa=s.qts+(s.race?PAUSE:0)}

const st=document.createElement('style');st.textContent=`
.ik{display:grid;gap:14px;width:min(94vw,540px)}
.ik .top{display:flex;justify-content:space-between;gap:8px;align-items:center}
.ik .pill{padding:6px 14px;border-radius:999px;background:var(--glass,rgba(255,255,255,.06));border:1px solid var(--line,rgba(255,255,255,.12));font:700 15px var(--fb,system-ui);color:var(--ink,#f2f7f4)}
.ik .pill.fire{background:rgba(232,179,58,.16);border-color:rgba(232,179,58,.5);color:var(--gold2,#f6cf62)}
.ik .pill.low{background:#e63946;border-color:#e63946;color:#fff}
.ik .card{position:relative;display:grid;place-items:center;min-height:clamp(120px,30vw,170px);border-radius:22px;background:#0a2c21;
  box-shadow:0 0 0 1px rgba(255,255,255,.08),0 14px 30px rgba(0,0,0,.35);transition:box-shadow .15s}
.ik .card.ok{box-shadow:0 0 0 4px #2fc475,0 14px 30px rgba(0,0,0,.35)}
.ik .card.no{box-shadow:0 0 0 4px #ff4d5a,0 14px 30px rgba(0,0,0,.35);animation:ikshake .3s}
.ik .card{container-type:inline-size}
.ik .wd{font:800 min(76px,calc(125cqw / var(--len,5)))/1 var(--fd,system-ui);white-space:nowrap;letter-spacing:.04em;text-transform:uppercase}
.ik .msg{display:grid;justify-items:center;gap:2px;text-align:center;color:var(--ink,#f2f7f4);font:700 18px var(--fd,system-ui)}
.ik .msg big{font:800 clamp(44px,13vw,72px)/1 var(--fd,system-ui);color:var(--gold2,#f6cf62)}
.ik .ch{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.ik .ch button{min-height:clamp(60px,15vw,76px);border:0;border-radius:18px;font:800 clamp(20px,5.5vw,26px) var(--fd,system-ui);
  box-shadow:inset 0 -5px 0 rgba(0,0,0,.18),0 8px 18px rgba(0,0,0,.3);transition:transform .08s,filter .12s;touch-action:manipulation}
.ik.plain .ch button{background:#fff!important;color:var(--paper-ink,#0f1f19)!important}
.ik .ch button:hover{filter:brightness(1.07)}
.ik .ch button:active{transform:translateY(2px) scale(.98)}
.ik .ch button:disabled{opacity:.4;cursor:default;transform:none;filter:none}
.ik .ch b{display:block;font:700 11px var(--fb,system-ui);opacity:.65;margin-bottom:-3px}
.ik .sb{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.ik .sb .chip b{font:800 16px var(--fd,system-ui)}
.ik .sb .chip.out{opacity:.5}
@keyframes ikshake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
@media(prefers-reduced-motion:reduce){.ik .card{transition:none}}`;
document.head.appendChild(st);

/* ---------- page side ---------- */
let cur=null,tick=null,flashT=null;const seen=new Map(),timeSent=new Set();
const local=(c,k,hostAt,hostTs)=>{const id=c.gid+':'+k;if(!seen.has(id))seen.set(id,Date.now()+Math.max(0,Math.min(LEAD,hostAt-hostTs)));return seen.get(id)};
const startAt=c=>local(c,'start',c.s.t0,c.s.ts);
const activeAt=c=>c.s.race?local(c,'q'+c.s.qi,c.s.qa,c.s.qts):startAt(c);
function tap(k){
  const c=cur;if(!c||!c.my||!c.el.isConnected)return;
  const s=c.s,now=Date.now();
  if(now<activeAt(c)||(s.dur&&now>startAt(c)+s.dur*1000)||(s.race&&s.lock[c.me]))return;
  c.send('t:'+s.qi+':'+s.q.ch[k]);
}
document.addEventListener('keydown',e=>{
  const k=['1','2','3','4'].indexOf(e.key);if(k<0||!cur||e.ctrlKey||e.metaKey||e.altKey)return;
  const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
  if(document.querySelector('.nsh,.veil.show')||!cur.el.isConnected)return;
  e.preventDefault();tap(k);
});
const clk=ms=>{const x=Math.max(0,Math.ceil(ms/1000));return (x/60|0)+':'+String(x%60).padStart(2,'0')};

function draw(c){
  const s=c.s,key=c.gid+':'+c.me;
  let w=c.el.querySelector('.ik');
  if(!w||w.dataset.k!==key){
    c.el.innerHTML=`<div class="ik${s.plain?' plain':''}" data-k="${key}"><div class="top"><span class="pill l"></span><span class="pill r"></span></div>
      <div class="card" aria-live="polite"></div><div class="ch">${[0,1,2,3].map(k=>`<button type="button" data-k="${k}"></button>`).join('')}</div><div class="sb"></div></div>`;
    w=c.el.firstChild;
    w.querySelector('.ch').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)tap(+b.dataset.k)});
  }
  const now=Date.now(),start=startAt(c),act=activeAt(c),left=s.dur?start+s.dur*1000-now:Infinity;
  const over=!!s.over||left<=0,pre=now<start,paused=!pre&&now<act,locked=s.race&&s.lock[c.me];
  const L=w.querySelector('.l'),Rr=w.querySelector('.r'),card=w.querySelector('.card');
  if(s.race){L.className='pill l';L.textContent=T('First to {g}',{g:s.goal});Rr.className='pill r';Rr.textContent=T('Word {n}',{n:s.qi+1})}
  else{const m=mult(s.streak);L.className='pill l'+(m>1?' fire':'');L.textContent=(m>1?'🔥 ':'')+'×'+m+' · '+s.sc;
    Rr.className='pill r'+(left<10000&&!pre&&left>0?' low':'');Rr.textContent='⏱ '+clk(pre?s.dur*1000:left)}
  let html;
  if(pre)html=`<div class="msg">${T('Get ready')}<big>${Math.ceil((start-now)/1000)}</big></div>`;
  else if(over)html=`<div class="msg">${s.race?T('Race over'):T("Time's up!")}<big>${s.race?Math.max(...s.sc):s.sc}</big></div>`;
  else if(paused&&s.last&&s.last.ok)html=`<div class="msg">${T('{n} got it!',{n:c.esc(c.names[s.last.p])})}<big style="color:${SEAT[s.last.p]}">+1</big></div>`;
  else if(paused)html=`<div class="msg">${T('Nobody got it.')}<big>…</big></div>`;
  else {const nm=T(C[s.q.w][0]);html=`<div class="wd" style="color:${C[s.q.ink][1]};--len:${Math.max(5,nm.length)}">${c.esc(nm)}</div>`}
  if(card.dataset.h!==html){card.innerHTML=html;card.dataset.h=html}
  w.querySelectorAll('.ch button').forEach((b,k)=>{const x=s.q.ch[k],[nm,bg,ink]=C[x];
    b.innerHTML=`<b>${k+1}</b>${c.esc(T(nm))}`;b.style.background=bg;b.style.color=ink;b.disabled=!c.my||pre||over||paused||locked});
  // flash the card for my last answer
  const L2=s.last;
  if(L2&&L2.p===c.me&&w.dataset.f!==String(L2.qi)){w.dataset.f=L2.qi;card.classList.remove('ok','no');void card.offsetWidth;card.classList.add(L2.ok?'ok':'no');
    clearTimeout(flashT);flashT=setTimeout(()=>card.classList.remove('ok','no'),450)}
  const sb=w.querySelector('.sb');
  sb.innerHTML=s.race?s.sc.map((v,i)=>`<span class="chip${i===c.me?' on':''}${s.lock[i]&&!paused?' out':''}"><span class="dot" style="background:${SEAT[i]}"></span>${c.esc(c.names[i])} <b>${v}</b></span>`).join('')
    :`<span class="chip">${T('Right')} <b>${s.ok}</b></span><span class="chip">${T('Wrong')} <b>${s.bad}</b></span><span class="chip">${T('Best streak')} <b>${s.top}</b></span>`;
  if(s.dur&&!s.over&&left<=0&&c.my&&!timeSent.has(key)){timeSent.add(key);c.send('time')}
}

window.GAME={
  id:'ink',name:'Ink Trick',minP:1,maxP:4,defBots:0,simultaneous:true,levels:true,
  botDelay:()=>120,
  opts:[{key:'dur',label:'Time',where:['cpu'],items:[[30,'30s'],[60,'60s'],[90,'90s']],def:60},
        {key:'goal',label:'Points to win',items:[[5,'5'],[10,'10'],[15,'15']],def:10},
        {key:'plain',label:'Buttons',items:[[0,'In colour'],[1,'Words only']],def:0}],
  optShow(k,o,where){
    const race=where==='host'||o.bots>0;
    if(k==='level')return where==='cpu'&&o.bots>0;
    if(k==='dur')return !race;
    if(k==='goal')return race;
    return true;
  },
  record(o){
    if(o.bots>0)return '';
    const b=LS.get(`best-${o.dur}-${o.plain}`,0);
    return b?T('Best for {d}s: {b}',{d:o.dur,b}):T('No best for {d}s yet.',{d:o.dur});
  },
  rules:['A colour name appears, written in a different colour of ink.',
    'Tap the colour of the ink, not the word. You can also press 1–4.',
    'Time attack: every right tap scores 10 times your multiplier. Three right in a row raise the multiplier, up to ×5; a wrong tap resets it.',
    'Race: the first right tap wins the word and a point. A wrong tap locks you out until the next word. The first to the target wins.',
    '“Words only” shows the colour names on plain buttons, so you have to read them too.'],
  init(np,o={}){
    const race=np>1,dur=race?0:[30,60,90].includes(+o.dur)?+o.dur:60,goal=[5,10,15].includes(+o.goal)?+o.goal:10;
    const s={np,race,dur,goal,plain:+o.plain===1,qi:-1,q:null,sc:race?Array(np).fill(0):0,streak:0,top:0,ok:0,bad:0,last:null,over:false,msg:''};
    s.ts=Date.now();s.t0=s.ts+LEAD;next(s);s.qi=0;s.qts=s.ts;s.qa=s.race?s.t0:s.t0;return s;
  },
  actors(s){return s.over?[]:Array.from({length:s.np},(_,i)=>i)},
  apply(s,p,m){
    if(s.over||p<0||p>=s.np)return null;
    if(m==='wait')return s;
    const now=Date.now();
    if(m==='time'){if(!s.dur||now<s.t0+s.dur*1000-600)return null;s.over=true;return s}
    const x=/^t:(\d+):([0-5])$/.exec(String(m));if(!x||+x[1]!==s.qi||now<s.qa-250)return null;
    if(s.dur&&now>s.t0+s.dur*1000+1000)return null;
    const ok=+x[2]===s.q.ink;
    if(!s.race){
      if(ok){s.ok++;s.streak++;s.top=Math.max(s.top,s.streak);s.sc+=10*mult(s.streak-1)}else{s.bad++;s.streak=0}
      s.last={qi:s.qi,p,ok};next(s);return s;
    }
    if(s.lock[p])return null;
    if(!ok){s.lock[p]=true;s.last={qi:s.qi,p,ok:false};if(s.lock.every(Boolean)){s.last={qi:s.qi,p:-1,ok:false};next(s)}return s}
    s.sc[p]++;s.last={qi:s.qi,p,ok:true};
    if(s.sc[p]>=s.goal)s.over=true;else next(s);
    return s;
  },
  result(s){
    if(!s.over)return null;
    if(!s.race)return{winners:[0],title:T("Time's up!"),text:T('Score {s} · {ok} right, {bad} wrong · best streak {t}.',{s:s.sc,ok:s.ok,bad:s.bad,t:s.top})};
    const top=Math.max(...s.sc);
    return{winners:s.sc.map((v,i)=>v===top?i:-1).filter(i=>i>=0),text:T('Points: {s}.',{s:s.sc.join('–')})};
  },
  status(s,me){
    if(s.race)return s.lock[me]?T('Wrong colour. Wait for the next word.'):T('Tap the ink colour first to win the word.');
    return T('Tap the colour of the ink, not the word.');
  },
  bot(s,p,lv){
    if(!s.race||s.lock[p])return 'wait';
    const now=Date.now(),react={easy:1700,normal:1150,hard:780}[lv]||1150,jit=((s.qi*7919+p*104729+s.qts)%997)/997;
    if(now<s.qa+react*(.6+jit*1.1))return 'wait';
    const acc={easy:.8,normal:.9,hard:.97}[lv]||.9;
    return 't:'+s.qi+':'+(Math.random()<acc?s.q.ink:s.q.w!==s.q.ink?s.q.w:(s.q.ink+1)%6);
  },
  render(c){
    cur=c;draw(c);
    clearInterval(tick);
    if(!c.s.over)tick=setInterval(()=>{if(cur!==c||!c.el.isConnected)return clearInterval(tick);draw(c)},200);
    const s=c.s;
    if(s.over&&!s.race&&c.el.dataset.saved!==c.gid){c.el.dataset.saved=c.gid;const k=`best-${s.dur}-${s.plain?1:0}`;if(s.sc>LS.get(k,0))LS.set(k,s.sc)}
    c.ctl.innerHTML='';
  }
};
})();
