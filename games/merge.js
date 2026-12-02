/* Doubles: slide the tiles, equal numbers merge and double. Solo daily game, free play, or a live race
   where everyone gets the same tiles (spawns come from a shared seed, so a guest can show its own moves at once). */
(()=>{
const T=(s,v)=>window.T?window.T(s,v):String(s).replace(/\{(\w+)\}/g,(m,k)=>v&&k in v?v[k]:m);
const DIRS=['L','R','U','D'];
const LS={get(k,d){try{const v=localStorage.getItem('gh-merge-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('gh-merge-'+k,JSON.stringify(v))}catch(e){}}};
const today=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
function rng(seed,k){let t=(seed^Math.imul(k+1,0x9E3779B9))>>>0;return()=>{t=(t+0x6D2B79F5)>>>0;let x=Math.imul(t^t>>>15,1|t);x^=x+Math.imul(x^x>>>7,61|x);return((x^x>>>14)>>>0)/4294967296}}

/* ---------- board ---------- */
function lines(N,dir){ // cell indexes for each line, in the order tiles travel towards
  const L=[];
  for(let a=0;a<N;a++){const l=[];for(let b=0;b<N;b++){
    l.push(dir==='L'?a*N+b:dir==='R'?a*N+(N-1-b):dir==='U'?b*N+a:(N-1-b)*N+a)}L.push(l)}
  return L;
}
function slide(c,id,N,dir){ // pure: returns null when nothing moves
  const nc=Array(N*N).fill(0),ni=Array(N*N).fill(0),gone=[],mg=[];let gain=0,moved=false;
  for(const l of lines(N,dir)){
    const out=[];
    for(const i of l){if(!c[i])continue;const last=out[out.length-1];
      if(last&&!last.m&&last.v===c[i]){last.v*=2;last.m=true;gain+=last.v;gone.push([id[i],l[out.length-1]]);mg.push(last.id)}
      else out.push({v:c[i],id:id[i],m:false})}
    out.forEach((t,k)=>{nc[l[k]]=t.v;ni[l[k]]=t.id});
    for(const i of l)if(nc[i]!==c[i])moved=true;
  }
  return moved?{c:nc,id:ni,gone,mg,gain}:null;
}
const canMove=(c,N)=>c.some((v,i)=>!v||(i%N<N-1&&c[i+1]===v)||(i+N<N*N&&c[i+N]===v));
function spawn(P,seed){
  const r=rng(seed,P.k++),e=[];P.c.forEach((v,i)=>{if(!v)e.push(i)});
  if(!e.length)return;const i=e[Math.floor(r()*e.length)];P.c[i]=r()<.9?2:4;P.id[i]=P.nid++;P.nw=[P.id[i]];
}
function newBoard(N,seed){const P={c:Array(N*N).fill(0),id:Array(N*N).fill(0),nid:1,k:0,n:0,sc:0,top:2,done:false,hit:false,gone:[],mg:[],nw:[]};
  spawn(P,seed);const a=P.nw;spawn(P,seed);P.nw=a.concat(P.nw);P.top=Math.max(...P.c);return P}
function move(P,dir,s){ // mutates P; false when the move does nothing
  const r=slide(P.c,P.id,s.size,dir);if(!r)return false;
  P.c=r.c;P.id=r.id;P.gone=r.gone;P.mg=r.mg;P.nw=[];P.sc+=r.gain;P.n++;
  spawn(P,s.seed);P.top=Math.max(...P.c);if(P.top>=s.goal)P.hit=true;P.done=!canMove(P.c,s.size);
  return true;
}
const snap=P=>({c:P.c.slice(),id:P.id.slice(),nid:P.nid,k:P.k,n:P.n,sc:P.sc,top:P.top,done:P.done,hit:P.hit});

/* ---------- computer racers ---------- */
const lg=v=>v?Math.log2(v):0;
function heur(c,N){
  let empty=0,mono=0,smooth=0,mx=0;
  for(let i=0;i<N*N;i++){if(!c[i])empty++;else mx=Math.max(mx,c[i])}
  for(let a=0;a<N;a++){let r0=0,r1=0,c0=0,c1=0;
    for(let b=0;b<N-1;b++){
      const x=lg(c[a*N+b]),y=lg(c[a*N+b+1]);if(x>y)r0+=y-x;else r1+=x-y;
      const u=lg(c[b*N+a]),w=lg(c[(b+1)*N+a]);if(u>w)c0+=w-u;else c1+=u-w;
      if(x&&y)smooth-=Math.abs(x-y);if(u&&w)smooth-=Math.abs(u-w)}
    mono+=Math.max(r0,r1)+Math.max(c0,c1)}
  const corner=[0,N-1,N*N-N,N*N-1].some(i=>c[i]===mx)?lg(mx):0;
  return 2.7*Math.log(empty+1)*4+mono*1.2+smooth*.1+corner+lg(mx);
}
function chance(c,N,depth){
  const e=[];c.forEach((v,i)=>{if(!v)e.push(i)});if(!e.length)return heur(c,N);
  const pick=e.length>6?e.filter((_,k)=>k%Math.ceil(e.length/6)===0):e;let tot=0;
  for(const i of pick)for(const [v,p] of [[2,.9],[4,.1]]){const nc=c.slice();nc[i]=v;tot+=p*best(nc,N,depth)}
  return tot/pick.length;
}
function best(c,N,depth){
  let b=-1e9,any=false;
  for(const d of DIRS){const r=slide(c,c.map(()=>0),N,d);if(!r)continue;any=true;b=Math.max(b,depth>1?chance(r.c,N,depth-1):heur(r.c,N))}
  return any?b:-1e6;
}
function pickBot(P,N,lv){
  const ok=DIRS.map(d=>[d,slide(P.c,P.id,N,d)]).filter(x=>x[1]);if(!ok.length)return null;
  if(lv==='easy'&&Math.random()<.45)return ok[Math.random()*ok.length|0][0];
  let bd=null,bv=-1e9;
  for(const [d,r] of ok){const v=lv==='hard'?chance(r.c,N,2):heur(r.c,N)+(lv==='easy'?0:r.gain*.02);if(v>bv){bv=v;bd=d}}
  return bd;
}

/* ---------- look ---------- */
const PAL=[,['#f4f7f5','#0f1f19'],['#dcefe5','#0f1f19'],['#a6e0c2','#0f1f19'],['#5ccb98','#08261b'],['#21a366','#fff'],['#147a4f','#fff'],
  ['#1fa2c7','#fff'],['#2f6fdb','#fff'],['#5b4bd8','#fff'],['#9b3ad0','#fff'],['#e8b33a','#1d1503'],['#e63946','#fff'],['#0f1f19','#f6cf62']];
const pal=v=>PAL[Math.min(13,lg(v))]||PAL[1];
const st=document.createElement('style');st.textContent=`
.mgw{display:flex;gap:18px;align-items:flex-start;justify-content:center;flex-wrap:wrap;width:100%}
.mgm{display:grid;gap:10px;width:min(94vw,500px)}
.mgs{display:flex;gap:8px}
.mgs span{flex:1;display:grid;justify-items:center;gap:0;padding:6px 8px;border-radius:14px;background:#fff;color:var(--paper-mute,#5c6d65);font:700 11px var(--fb,system-ui);letter-spacing:.06em;text-transform:uppercase;box-shadow:0 8px 20px rgba(0,0,0,.25)}
.mgs b{font:800 22px/1.1 var(--fd,system-ui);color:var(--paper-ink,#0f1f19);letter-spacing:0;text-transform:none}
.mg{--g:clamp(6px,1.8vw,12px);position:relative;aspect-ratio:1;border-radius:22px;background:#0a2c21;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 18px 40px rgba(0,0,0,.45);
  container-type:inline-size;touch-action:none;user-select:none;-webkit-user-select:none;outline:0}
.mg:focus-visible{box-shadow:0 0 0 3px var(--gold2,#f6cf62),0 18px 40px rgba(0,0,0,.45)}
.mg .cell,.mg .t{position:absolute;left:var(--g);top:var(--g);width:calc((100% - (var(--n) + 1) * var(--g)) / var(--n));aspect-ratio:1;border-radius:clamp(8px,2.4cqw,14px);
  transform:translate(calc(var(--x) * (100% + var(--g))),calc(var(--y) * (100% + var(--g))))}
.mg .cell{background:rgba(255,255,255,.06)}
.mg .t{display:grid;place-items:center;font:800 calc(42cqw / var(--n)) var(--fd,system-ui);transition:transform .11s ease-out;box-shadow:0 3px 0 rgba(0,0,0,.18);z-index:2}
.mg .t.d3{font-size:calc(34cqw / var(--n))}.mg .t.d4{font-size:calc(27cqw / var(--n))}.mg .t.d5{font-size:calc(22cqw / var(--n))}
.mg .t.gone{z-index:1}
.mg .t.new>i{animation:mgin .18s .08s both ease-out}
.mg .t.pop>i{animation:mgpop .2s .06s ease-out}
.mg .t>i{font-style:normal;display:grid;place-items:center;width:100%;height:100%;border-radius:inherit;background:var(--bg);color:var(--ink)}
.mg .t.goal>i{box-shadow:0 0 0 3px #fff,0 0 22px rgba(246,207,98,.8)}
.mgr{display:grid;gap:10px;width:min(94vw,500px)}
@media(min-width:900px){.mgr{width:220px}}
.mgr .rv{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;align-items:center;padding:10px;border-radius:16px;background:var(--glass,rgba(255,255,255,.06));border:1px solid var(--line,rgba(255,255,255,.12))}
.mgr .rv.out{opacity:.6}
.mgr .mini{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:2px;width:64px;padding:3px;border-radius:8px;background:#0a2c21;grid-row:span 2}
.mgr .mini i{aspect-ratio:1;border-radius:2px;background:rgba(255,255,255,.08)}
.mgr .rv b{font:700 15px var(--fd,system-ui);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mgr .rv small{color:var(--mute,#a8c3b6);font-size:13px}
.mgh{margin:0;color:var(--mute,#a8c3b6);font-size:14px;text-align:center}
@keyframes mgin{from{transform:scale(0)}}
@keyframes mgpop{50%{transform:scale(1.14)}}
@media(prefers-reduced-motion:reduce){.mg .t{transition:none}}`;
document.head.appendChild(st);

/* ---------- input (one listener for the page; it acts on the latest render) ---------- */
let cur=null;const pending=[];
function view(c){ // my board plus moves I've sent that the host hasn't confirmed yet
  const P=c.s.p[c.me];if(!P)return null;
  const now=Date.now();
  for(let i=pending.length-1;i>=0;i--){const q=pending[i];if(q.gid!==c.gid||q.seat!==c.me||q.n<P.n||now-q.at>4000)pending.splice(i,1)}
  if(!pending.length)return P;
  const V=JSON.parse(JSON.stringify(P));
  for(const q of pending){if(q.n!==V.n||V.done)break;move(V,q.m,c.s)}
  return V;
}
function go(dir){
  const c=cur;if(!c||!c.my||!c.el.isConnected)return;
  const V=view(c);if(!V||V.done||!slide(V.c,V.id,c.s.size,dir))return;
  pending.push({gid:c.gid,seat:c.me,n:V.n,m:dir,at:Date.now()});
  c.send(dir);
  if(cur===c)draw(c);
}
document.addEventListener('keydown',e=>{
  const d={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D',a:'L',d:'R',w:'U',s:'D',A:'L',D:'R',W:'U',S:'D'}[e.key];
  if(!d||!cur||e.ctrlKey||e.metaKey||e.altKey)return;
  const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
  if(document.querySelector('.nsh,.veil.show')||!cur.el.isConnected||cur.el.closest('[hidden]'))return;
  e.preventDefault();go(d);
});

function tileEl(){const e=document.createElement('div');e.className='t';e.appendChild(document.createElement('i'));return e}
function place(e,i,N){e.style.setProperty('--x',i%N);e.style.setProperty('--y',i/N|0)}
function paint(e,v,goal){const [bg,ink]=pal(v);e.firstChild.style.setProperty('--bg',bg);e.firstChild.style.setProperty('--ink',ink);
  e.firstChild.textContent=v;const d=String(v).length;e.classList.toggle('d3',d===3);e.classList.toggle('d4',d===4);e.classList.toggle('d5',d>=5);e.classList.toggle('goal',v>=goal)}
function draw(c){
  const s=c.s,N=s.size,P=view(c);if(!P)return;
  const key=c.gid+':'+c.me+':'+N;
  let w=c.el.querySelector('.mgw');
  if(!w||w.dataset.k!==key){
    c.el.innerHTML=`<div class="mgw" data-k="${key}"><div class="mgm"><div class="mgs"><span>${T('Score')}<b class="sc"></b></span><span>${T(s.mode==='race'?'Top tile':'Best')}<b class="bs"></b></span></div>
      <div class="mg" tabindex="0" role="application" aria-label="${T('Board. Use the arrow keys to slide the tiles.')}" style="--n:${N}">${Array.from({length:N*N},(_,i)=>`<div class="cell" style="--x:${i%N};--y:${i/N|0}"></div>`).join('')}<div class="tl"></div></div></div><div class="mgr"></div></div>`;
    w=c.el.firstChild;
    const bd=w.querySelector('.mg');let p0=null;
    bd.addEventListener('pointerdown',e=>{p0={x:e.clientX,y:e.clientY,id:e.pointerId}});
    bd.addEventListener('pointerup',e=>{if(!p0||p0.id!==e.pointerId)return;const dx=e.clientX-p0.x,dy=e.clientY-p0.y;p0=null;
      if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;go(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U'))});
    bd.addEventListener('pointercancel',()=>p0=null);
  }
  const tl=w.querySelector('.tl'),fresh=tl.dataset.n!==String(P.n)||tl.dataset.g!==String(P.id.join());
  const els=new Map([...tl.children].filter(e=>!e.classList.contains('gone')).map(e=>[+e.dataset.id,e]));
  P.c.forEach((v,i)=>{if(!v)return;const id=P.id[i];let e=els.get(id);
    if(!e){e=tileEl();e.dataset.id=id;place(e,i,N);if(fresh&&P.nw.includes(id))e.classList.add('new');tl.appendChild(e)}
    else{els.delete(id);place(e,i,N);if(fresh&&P.mg.includes(id)){e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}}
    paint(e,v,s.goal)});
  if(fresh)for(const [gid,to] of P.gone||[]){const e=els.get(gid);if(!e)continue;els.delete(gid);e.classList.add('gone');place(e,to,N);setTimeout(()=>e.remove(),140)}
  for(const e of els.values())e.remove();
  tl.dataset.n=P.n;tl.dataset.g=P.id.join();
  w.querySelector('.sc').textContent=P.sc;
  w.querySelector('.bs').textContent=s.mode==='race'?P.top:Math.max(P.sc,s.mode==='daily'?(LS.get('daily',{}).date===s.date?LS.get('daily',{}).best||0:0):LS.get('best'+N,0));
  const rv=w.querySelector('.mgr');rv.hidden=s.np<2;
  if(s.np>1)rv.innerHTML=s.p.map((Q,i)=>i===c.me?'':`<div class="rv${Q.done?' out':''}"><div class="mini" style="--n:${N}">${Q.c.map(v=>`<i style="${v?'background:'+pal(v)[0]:''}"></i>`).join('')}</div><b>${c.esc(c.names[i])}</b><small>${Q.done?T('Out of moves · {s}',{s:Q.sc}):T('{s} pts · top {t}',{s:Q.sc,t:Q.top})}</small></div>`).join('');
}
function remember(c){ // local records: best score per size, today's daily progress and streak
  const s=c.s,P=s.p[c.me];if(!P||s.np>1)return;
  if(s.mode==='free'&&P.sc>LS.get('best'+s.size,0))LS.set('best'+s.size,P.sc);
  if(s.mode==='daily'&&P.n>0){
    const d=LS.get('daily',{});
    if(d.date!==s.date){const y=new Date();y.setDate(y.getDate()-1);d.streak=d.date===today(y)?(d.streak||0)+1:1;d.date=s.date;d.best=0}
    d.best=Math.max(d.best||0,P.sc);d.save=P.done?null:s;LS.set('daily',d);
  }
}

window.GAME={
  id:'merge',name:'Doubles',minP:1,maxP:4,defBots:0,simultaneous:true,
  levels:true,
  botDelay:(lv,n)=>({easy:900,normal:650,hard:480}[lv]||650)/Math.max(1,n),
  opts:[{key:'mode',label:'Mode',where:['cpu'],items:[['daily','Daily game'],['free','Free play']],def:'daily'},
        {key:'size',label:'Board size',items:[[4,'4×4'],[5,'5×5'],[6,'6×6']],def:4},
        {key:'goal',label:'Goal tile',items:[[512,'512'],[1024,'1024'],[2048,'2048']],def:2048}],
  optShow(k,o,where){
    if(where!=='cpu')return k!=='mode';
    const race=o.bots>0;
    if(k==='mode')return !race;
    if(k==='level')return race;
    if(k==='size'||k==='goal')return race||o.mode==='free';
    return true;
  },
  record(o){
    if(o.bots>0)return '';
    if(o.mode==='free'){const b=LS.get('best'+o.size,0);return b?T('Best on {n}×{n}: {b}',{n:o.size,b}):T('No {n}×{n} games yet.',{n:o.size})}
    const d=LS.get('daily',{}),t=d.date===today(),y=new Date();y.setDate(y.getDate()-1);
    const streak=t||d.date===today(y)?d.streak||0:0;
    const m=new Date();m.setHours(24,0,0,0);const left=Math.max(0,m-new Date()),h=left/3600000|0,mi=(left/60000|0)%60;
    return T('Streak {s} · today’s best {b} · new daily in {h}h {m}m',{s:streak,b:t?d.best||0:0,h,m:mi})+' · '+T('4×4 to 2048, no undo, same tiles for everyone today.');
  },
  rules:['Swipe on the board, or use the arrow keys or WASD, to slide every tile as far as it goes.',
    'Two tiles with the same number merge into one with double the value, and you score that value.',
    'After every move a new 2 (sometimes a 4) appears in an empty cell.',
    'Reach the goal tile to win. On your own you can keep going for a higher score; the game ends when no move is left.',
    'Daily game: everyone gets the same tiles today. Free play: pick the board size and goal, and undo your last moves.',
    'Race: everyone gets the same tiles. The first to reach the goal tile wins; if every board gets stuck, the highest score wins.'],
  init(np,o={}){
    const race=np>1,daily=!race&&o.mode!=='free';
    if(daily){const d=LS.get('daily',{});if(d.date===today()&&d.save&&d.save.p&&!d.save.p[0].done&&d.save.size===4)return d.save}
    const size=daily?4:[4,5,6].includes(+o.size)?+o.size:4,goal=daily?2048:[512,1024,2048].includes(+o.goal)?+o.goal:2048;
    const seed=daily?hash('doubles-'+today()):(Math.random()*4294967296)>>>0;
    return{size,goal,seed,np,mode:race?'race':daily?'daily':'free',date:daily?today():'',win:-1,u:[],p:Array.from({length:np},()=>newBoard(size,seed)),msg:''};
  },
  actors(s){if(s.win>=0)return[];const a=[];s.p.forEach((P,i)=>{if(!P.done)a.push(i)});return a},
  apply(s,p,m){
    const P=s.p[p];if(!P||P.done||s.win>=0)return null;
    if(m==='undo'){if(s.mode!=='free'||!s.u.length)return null;Object.assign(P,s.u.pop(),{gone:[],mg:[],nw:[]});return s}
    if(!DIRS.includes(m))return null;
    const before=s.mode==='free'?snap(P):null;
    if(!move(P,m,s))return null;
    if(before){s.u.push(before);if(s.u.length>20)s.u.shift()}
    if(s.mode==='race'&&P.hit)s.win=p;
    return s;
  },
  result(s){
    const g=s.goal;
    if(s.np===1){const P=s.p[0];if(!P.done)return null;
      return{winners:P.hit?[0]:[],title:P.hit?T('You reached {g}!',{g}):T('No moves left'),text:T('Score {s} · top tile {t}.',{s:P.sc,t:P.top})}}
    if(s.win>=0)return{winners:[s.win],text:T('@{w} reached {g} first.',{w:s.win,g})};
    if(!s.p.every(P=>P.done))return null;
    const top=Math.max(...s.p.map(P=>P.sc));
    return{winners:s.p.map((P,i)=>P.sc===top?i:-1).filter(i=>i>=0),text:T('Every board is stuck. Best score: {s}.',{s:top})};
  },
  status(s,me){
    const P=s.p[me],g=s.goal;
    if(!P)return T('Race to {g}!',{g});
    if(s.np>1)return P.done?T('No moves left. Waiting for the others…'):T('Race to {g}! Everyone has the same tiles.',{g});
    if(P.hit)return T('You reached {g}! Keep going for a higher score.',{g});
    return s.mode==='daily'?T('Daily game · reach {g}',{g}):T('Merge the tiles and reach {g}.',{g});
  },
  bot(s,p,lv){const P=s.p[p];return P?pickBot(P,s.size,lv):null},
  render(c){
    cur=c;draw(c);remember(c);
    const und=c.s.mode==='free'&&c.s.np===1;
    c.ctl.innerHTML=(und?`<button type="button" class="btn" id="mgU"${c.s.u.length&&c.my?'':' disabled'}>↶ ${T('Undo')}</button>`:'')+`<p class="mgh">${T('Swipe on the board or use the arrow keys.')}</p>`;
    const u=c.ctl.querySelector('#mgU');if(u)u.onclick=()=>{pending.length=0;c.send('undo')};
  }
};
})();
