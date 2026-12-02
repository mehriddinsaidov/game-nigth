/* Memory: flip two cards a turn and find the pairs. Solo against the clock, or take turns with friends or the computer;
   a pair earns another go. Computer players only "remember" cards that were turned face up, and forget by level. */
(()=>{
const T=(s,v)=>window.T?window.T(s,v):String(s).replace(/\{(\w+)\}/g,(m,k)=>v&&k in v?v[k]:m);
const SYM=['🐨','🐸','🐙','🦊','🐼','🦁','🐯','🐵','🦉','🐢','🦋','🐳','🦄','🐝','🐧','🦜'];
const COL=['#e63946','#2f6fdb','#21a366','#e8b33a'];
const MEM={easy:3,normal:8,hard:1e9};
const LS={get(k,d){try{const v=localStorage.getItem('gh-memory-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('gh-memory-'+k,JSON.stringify(v))}catch(e){}}};
const clock=ms=>{const s=Math.max(0,Math.round(ms/1000));return (s/60|0)+':'+String(s%60).padStart(2,'0')};

function pickBot(s,lv){
  const n=s.deck.length,open=i=>s.own[i]<0;
  const known=new Map();for(const i of s.log.slice(-MEM[lv]))if(open(i))known.set(i,s.deck[i]);
  const up=s.miss?[]:s.up,rnd=a=>a[Math.random()*a.length|0];
  const all=[];for(let i=0;i<n;i++)if(open(i)&&!up.includes(i))all.push(i);
  const fresh=all.filter(i=>!known.has(i));
  if(lv==='easy'&&Math.random()<.25)return rnd(all);
  if(up.length===1){
    const a=up[0];for(const [i,v] of known)if(i!==a&&v===s.deck[a])return i;
    return rnd(fresh.length?fresh:all);
  }
  const bySym={};for(const [i,v] of known)(bySym[v]=bySym[v]||[]).push(i);
  for(const v in bySym)if(bySym[v].length>1)return bySym[v][0];
  return rnd(fresh.length?fresh:all);
}

const st=document.createElement('style');st.textContent=`
.mm{display:grid;grid-template-columns:repeat(var(--c),1fr);gap:clamp(6px,1.8vw,12px);width:min(94vw,var(--w))}
.mm button{position:relative;aspect-ratio:3/4;padding:0;border:0;background:none;perspective:700px;border-radius:14px}
.mm button:focus-visible{outline:3px solid var(--gold2,#f6cf62);outline-offset:3px}
.mm .in{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .32s cubic-bezier(.3,1.3,.5,1)}
.mm .up .in,.mm .own .in{transform:rotateY(180deg)}
.mm .fc,.mm .bk{position:absolute;inset:0;display:grid;place-items:center;border-radius:14px;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 6px 16px rgba(0,0,0,.3)}
.mm .bk{background:repeating-linear-gradient(45deg,#1c7a52 0 6px,#17694a 6px 12px);border:3px solid #fff}
.mm .bk::after{content:"";width:34%;aspect-ratio:1;border-radius:50%;border:3px solid rgba(246,207,98,.85);box-shadow:inset 0 0 0 5px rgba(246,207,98,.25)}
.mm .fc{background:#fff;transform:rotateY(180deg);font-size:calc(min(94vw,var(--w)) / var(--c) * .5);line-height:1}
.mm .own .fc{box-shadow:0 0 0 4px var(--oc),0 6px 16px rgba(0,0,0,.3)}
.mm .own.got .fc{animation:mmgot .45s .15s ease-out}
.mm .miss .fc{box-shadow:0 0 0 4px rgba(255,255,255,.55),0 6px 16px rgba(0,0,0,.3);filter:saturate(.6)}
.mm.can button:not(.up):not(.own):hover .bk{filter:brightness(1.15)}
.mm button.own,.mm button.up{cursor:default}
@keyframes mmgot{40%{transform:rotateY(180deg) scale(1.12)}}
@media(max-width:560px){.mm.c6{--c:4!important;--w:94vw!important}.mm.c6 button{aspect-ratio:1}.mm.c6 .fc{font-size:calc(94vw / 4 * .45)}}
@media(prefers-reduced-motion:reduce){.mm .in{transition:none}}`;
document.head.appendChild(st);

let tick=null,hideT=null;
window.GAME={
  id:'memory',name:'Memory',minP:1,maxP:4,defBots:0,botDelay:850,
  levels:true,
  opts:[{key:'cards',label:'Board size',items:[[12,'12 cards'],[16,'16 cards'],[24,'24 cards']],def:16}],
  optShow(k,o,where){return k==='level'?where==='cpu'&&o.bots>0:true},
  record(o){
    if(o.bots>0)return '';
    const b=LS.get('best'+o.cards,null);
    return b?T('Best with {n} cards: {m} moves · {t}',{n:o.cards,m:b.m,t:clock(b.ms)}):T('No best with {n} cards yet. Find every pair in as few moves as you can.',{n:o.cards});
  },
  rules:['All cards start face down. On your turn, flip two cards.',
    'If they match, you keep the pair and go again. If not, they turn back over and the next player goes.',
    'Remember where you saw each picture.',
    'On your own: find every pair in as few moves and as little time as you can.',
    'With others: when every pair is found, the player with the most pairs wins.'],
  init(np,o={}){
    const n=[12,16,24].includes(+o.cards)?+o.cards:16,pick=SYM.slice().sort(()=>Math.random()-.5).slice(0,n/2);
    const deck=[];for(let i=0;i<n/2;i++)deck.push(i,i);
    for(let i=n-1;i>0;i--){const j=Math.random()*(i+1)|0;[deck[i],deck[j]]=[deck[j],deck[i]]}
    return{np,sym:pick,deck,own:Array(n).fill(-1),up:[],miss:false,log:[],t:0,sc:Array(np).fill(0),moves:0,t0:0,t1:0,got:-1,msg:''};
  },
  actors(s){return s.own.every(o=>o>=0)?[]:[s.t]},
  apply(s,p,m){
    m=+m;
    if(p!==s.t||!Number.isInteger(m)||m<0||m>=s.deck.length||s.own[m]>=0)return null;
    if(s.miss){s.up=[];s.miss=false}
    if(s.up.includes(m)||s.up.length>1)return null;
    if(!s.t0)s.t0=Date.now();
    s.up.push(m);s.log.push(m);if(s.log.length>60)s.log=s.log.slice(-60);s.got=-1;s.msg='';
    if(s.up.length<2)return s;
    s.moves++;
    const [a,b]=s.up;
    if(s.deck[a]===s.deck[b]){
      s.own[a]=s.own[b]=p;s.sc[p]++;s.up=[];s.got=s.deck[a];
      if(s.own.every(o=>o>=0))s.t1=Date.now();
      else if(s.np>1)s.msg=`@${p} found a pair and goes again.`;
    }else{s.miss=true;s.t=(p+1)%s.np}
    return s;
  },
  result(s){
    if(!s.own.every(o=>o>=0))return null;
    if(s.np===1)return{winners:[0],title:T('All pairs found!'),text:T('{m} moves · {t}.',{m:s.moves,t:clock(s.t1-s.t0)})};
    const top=Math.max(...s.sc),w=s.sc.map((v,i)=>v===top?i:-1).filter(i=>i>=0);
    const text=T('Pairs: {p}.',{p:s.sc.join('–')});
    return w.length===s.np?{winners:[],draw:true,text}:{winners:w,text};
  },
  status(s,me){
    if(s.t!==me)return `@${s.t} is thinking…`;
    return s.up.length===1&&!s.miss?T('Now flip a second card.'):s.np>1?T('Your turn: flip two cards.'):T('Flip two cards and find the pairs.');
  },
  bot(s,p,lv){return pickBot(s,lv)},
  render(c){
    const s=c.s,n=s.deck.length,cols=n===24?6:4,key=c.gid+':'+n;
    let g=c.el.querySelector('.mm');
    if(!g||g.dataset.k!==key){
      c.el.innerHTML=`<div class="mm c${cols}" data-k="${key}" style="--c:${cols};--w:${cols===6?'720px':'480px'}" role="grid">${s.deck.map((_,i)=>`<button type="button" data-i="${i}"><span class="in"><span class="bk"></span><span class="fc"></span></span></button>`).join('')}</div>`;
      g=c.el.firstChild;
      g.addEventListener('keydown',e=>{
        const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-(+g.style.getPropertyValue('--c')||cols),ArrowDown:+g.style.getPropertyValue('--c')||cols}[e.key];
        if(d==null)return;e.preventDefault();
        const cs=getComputedStyle(g).gridTemplateColumns.split(' ').length,step=Math.abs(d)===1?d:Math.sign(d)*cs;
        const b=[...g.children],i=b.indexOf(document.activeElement),j=Math.min(b.length-1,Math.max(0,(i<0?0:i)+step));b[j].focus();
      });
    }
    g.onclick=e=>{const b=e.target.closest('[data-i]');if(b&&c.my)c.send(+b.dataset.i)};
    g.classList.toggle('can',!!c.my);
    const btns=g.children;
    for(let i=0;i<n;i++){
      const b=btns[i],o=s.own[i],up=s.up.includes(i),shown=o>=0||up;
      b.classList.toggle('up',up);b.classList.toggle('own',o>=0);b.classList.toggle('miss',up&&s.miss);
      b.classList.toggle('got',o>=0&&s.got===s.deck[i]&&!b.dataset.seen);if(o>=0)b.dataset.seen=1;else delete b.dataset.seen;
      if(o>=0)b.style.setProperty('--oc',s.np>1?COL[o]:'#21a366');
      const fc=b.querySelector('.fc');if(shown&&!fc.textContent)fc.textContent=s.sym[s.deck[i]];
      b.setAttribute('aria-label',shown?s.sym[s.deck[i]]+(o>=0?' · '+T('matched'):''):T('Card {n}, face down',{n:i+1}));
      if(!shown)setTimeout(()=>{if(!b.classList.contains('up')&&!b.classList.contains('own'))b.querySelector('.fc').textContent=''},350);
    }
    // a pair that didn't match turns back over after a moment, even before the next card is flipped
    clearTimeout(hideT);
    if(s.miss){
      const mk=s.up.join()+':'+s.moves,hide=()=>{g.dataset.hid='1';for(const i of s.up)btns[i]&&btns[i].classList.remove('up','miss')};
      if(g.dataset.miss!==mk){g.dataset.miss=mk;g.dataset.hid='';g.dataset.mt=Date.now()}
      if(g.dataset.hid)hide();else hideT=setTimeout(hide,Math.max(0,1300-(Date.now()-+g.dataset.mt)));
    }
    // scores, moves and the clock
    const done=s.own.every(o=>o>=0);
    if(s.np===1){
      const el=s.t0?Date.now()-s.t0:0;
      c.ctl.innerHTML=`<div class="chips"><span class="chip">${T('Moves')} <b>${s.moves}</b></span><span class="chip">${T('Time')} <b id="mmClock">${clock(done?s.t1-s.t0:el)}</b></span><span class="chip">${T('Pairs')} <b>${s.sc[0]}/${n/2}</b></span></div>`;
      clearInterval(tick);
      if(s.t0&&!done)tick=setInterval(()=>{const k=document.getElementById('mmClock');if(!k||!g.isConnected)return clearInterval(tick);k.textContent=clock(Date.now()-s.t0)},500);
      if(done&&!g.dataset.saved){g.dataset.saved=1;const b=LS.get('best'+n,null),ms=s.t1-s.t0;
        if(!b||s.moves<b.m||(s.moves===b.m&&ms<b.ms))LS.set('best'+n,{m:s.moves,ms})}
    }else{
      clearInterval(tick);
      c.ctl.innerHTML=`<div class="chips">${s.sc.map((v,i)=>`<span class="chip ${c.acts.includes(i)?'on':''}"><span class="dot" style="background:${COL[i]}"></span>${c.esc(c.names[i])} <b>${v}</b></span>`).join('')}</div>`;
    }
  }
};
})();
