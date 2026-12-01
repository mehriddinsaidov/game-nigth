/* Shared shell: menu, computer opponents, online rooms, status line and end screen.
   A game defines window.GAME = {id,name,minP,maxP,sides?,levels?,rules,init,actors,apply,result,bot,status,render}. */
(()=>{
const GM=window.GAME;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s||'').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯]/g,'').trim().slice(0,16);
const clone=o=>JSON.parse(JSON.stringify(o));
const K=k=>'gh-'+GM.id+'-'+k;
const load=(k,d)=>{try{const v=localStorage.getItem(K(k));return v==null?d:JSON.parse(v)}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(K(k),JSON.stringify(v))}catch(e){}};
let nick='';try{nick=localStorage.getItem('gh-nick')||''}catch(e){}
const opts=Object.assign({level:'normal',bots:GM.defBots||1,side:0},load('opts',{}));
let mode='menu',S=null,names=[],kinds=[],peers=[],me=0,gid='',botT=null;
let room=null,roomCode='',peersNow=[],myPeer=null,last={},moves=[],mvN=Date.now(),HG=null,hostHere=false,joining=false;
let fxSeen=null,tallied=null,endClosed=null,wins=load('wins',{w:0,l:0,d:0});
const BOTN=['Mira','Tobi','Zane'];

document.title=GM.name+' · Game Night';
const seg=(id,label,items,cur)=>`<p class="optl">${label}</p><div class="seg" id="${id}">${items.map(([v,t])=>`<button class="btn" data-v="${v}" aria-pressed="${v==cur}">${esc(t)}</button>`).join('')}</div>`;
document.body.innerHTML=`<div class="wrap">
<header><div class="row"><a class="btn" href="/">← All games</a><h1>${esc(GM.name)}</h1></div>
<div class="row"><button class="btn" id="menuBtn" hidden>Menu</button><button class="btn" id="newBtn" hidden>New game</button></div>
<span class="tally" id="tally"></span></header>
<section id="start" class="who">
 <div class="panel"><h3>Computer</h3><p class="mute">Play right now against the computer.</p>
  ${GM.levels?seg('lvSeg','Difficulty',[['easy','Easy'],['normal','Normal'],['hard','Hard']],opts.level):''}
  ${GM.maxP>2?seg('nbSeg','Opponents',Array.from({length:GM.maxP-1},(_,i)=>[i+1,`${i+1} opponent${i?'s':''}`]),opts.bots):''}
  ${GM.sides?seg('sdSeg','You play',[[0,GM.sides[0]],[1,GM.sides[1]],[2,'Random']],opts.side):''}
  <div class="row"><button class="btn hot" id="soloBtn">Start game</button></div></div>
 <div class="panel"><h3>Friends online</h3><p class="mute">Create a game and send the 4-letter code${GM.maxP>2?` to up to ${GM.maxP-1} friends`:' to a friend'}.</p>
  <p class="mute" id="netWhy"></p>
  <label>Your name <input id="nick" maxlength="16" autocomplete="nickname" placeholder="e.g. Ali"></label>
  <div class="row"><button class="btn hot" id="createBtn">Create game</button></div>
  <label>Got a code? <input id="codeIn" class="code-in" placeholder="CODE" maxlength="4"></label>
  <div class="row"><button class="btn" id="joinBtn">Join game</button></div></div>
 <p class="note" id="onNote" aria-live="polite"></p>
</section>
<section class="panel" id="lobby" hidden><p class="mute">Game code</p><div class="code" id="codeOut"></div><ul id="players"></ul><p class="mute" id="lobbyNote"></p><div class="row"><button class="btn hot" id="startBtn">Start game</button></div></section>
<section id="game" hidden style="display:grid;gap:10px"><div class="status" id="status"><div><p id="stMain"></p><small id="stSub"></small></div></div><div id="board"></div><div class="row" id="controls"></div></section>
<details id="help"><summary>How to play</summary><ul>${GM.rules.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></details>
</div>
<canvas id="fx" hidden></canvas>
<div class="veil" id="ask"><div class="box"><h2 id="askT"></h2><p id="askP"></p><div class="picks" id="askB"></div></div></div>
<div class="veil" id="end"><div class="box"><h2 id="endT"></h2><p id="endP"></p><div class="row" style="justify-content:center"><button class="btn hot" id="againBtn">Play again</button><button class="btn" id="closeBtn">Close</button></div></div></div>`;

for(const [id,key,num] of [['lvSeg','level',0],['nbSeg','bots',1],['sdSeg','side',1]]){
  const el=$(id);if(!el)continue;
  el.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;opts[key]=num?+b.dataset.v:b.dataset.v;save('opts',opts);el.querySelectorAll('[data-v]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
}
$('nick').value=nick;

/* ---------- effects ---------- */
function confetti(){
  const c=$('fx');if(!c.getContext||typeof matchMedia!=='function'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const x=c.getContext('2d'),dp=devicePixelRatio||1,W=c.width=innerWidth*dp,H=c.height=innerHeight*dp;c.hidden=false;
  const cols=['#e63946','#f2b705','#21a366','#2f6fdb','#ffffff'];
  const ps=Array.from({length:180},()=>({x:W*(.3+Math.random()*.4),y:H*.5,vx:(Math.random()-.5)*W*.025,vy:-(Math.random()*.028+.012)*H,r:Math.random()*6,vr:(Math.random()-.5)*.35,s:(7+Math.random()*9)*dp,c:cols[Math.random()*5|0]}));
  const t0=performance.now();
  (function f(t){x.clearRect(0,0,W,H);for(const p of ps){p.vy+=H*.0007;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()}
    if(t-t0<3500)requestAnimationFrame(f);else{x.clearRect(0,0,W,H);c.hidden=true}})(t0);
}
let askDone=null;
function ask(title,sub,options){
  return new Promise(res=>{
    $('askT').textContent=title;$('askP').textContent=sub||'';
    const box=$('askB');box.innerHTML='';
    const close=()=>{$('ask').classList.remove('show');askDone=null};
    for(const o of options){const b=document.createElement('button');b.textContent=o.label;if(o.hot)b.className='hot';b.onclick=()=>{close();res(o.val)};box.appendChild(b)}
    askDone=()=>{close();res(null)};
    $('ask').classList.add('show');box.querySelector('button').focus();
  });
}
$('ask').addEventListener('click',e=>{if(e.target.id==='ask'&&askDone)askDone()});

/* ---------- running a game ---------- */
function view(){
  if(mode==='guest'){
    if(!HG||!HG.s||typeof HG.s!=='object'||!Array.isArray(HG.names)||!Array.isArray(HG.peers))return null;
    const nm=HG.names.slice(0,GM.maxP).map(n=>clean(n)||'Player');
    if(nm.length<GM.minP)return null;
    const m=HG.peers.indexOf(myPeer);
    return{s:HG.s,names:nm.map((n,i)=>i===m?'You':n),me:m,gid:String(HG.gid)};
  }
  if(!S||mode==='menu')return null;
  return{s:S,names:names.map((n,i)=>i===me?'You':n),me,gid};
}
function after(){
  if(mode==='host'&&room)room.presence({role:'host',nm:nick,g:{gid,s:S,names,peers}}).catch(()=>{});
  render();
  clearTimeout(botT);
  if((mode==='local'||mode==='host')&&S&&!GM.result(S)){
    const bots=GM.actors(S).filter(i=>kinds[i]==='bot');
    if(bots.length)botT=setTimeout(()=>{const s=bots[0];let m=null;try{m=GM.bot(clone(S),s,opts.level)}catch(e){console.error(e)}if(m!=null)apply(s,m)},GM.botDelay||650);
  }
}
function apply(seat,m){
  if(!S||GM.result(S)||!GM.actors(S).includes(seat))return;
  let ns=null;try{ns=GM.apply(clone(S),seat,m)}catch(e){console.error(e);ns=null}
  if(!ns)return;S=ns;after();
}
function send(m){
  if(mode==='guest'){if(!room)return;moves.push({n:++mvN,m});moves=moves.slice(-6);room.presence({role:'guest',nm:nick,mv:moves}).catch(()=>{});return}
  apply(me,m);
}
function newGame(){gid=Date.now()+'';S=GM.init(kinds.length,{});endClosed=null;after()}
function startLocal(){
  const n=GM.maxP>2?Math.min(GM.maxP,1+opts.bots):2;
  me=GM.sides&&n===2?(opts.side===2?(Math.random()<.5?0:1):opts.side):0;
  kinds=Array.from({length:n},(_,i)=>i===me?'me':'bot');
  let k=0;names=kinds.map(t=>t==='me'?(nick||'You'):(n>2?BOTN[k++]:'Computer'));
  peers=kinds.map(()=>'');mode='local';newGame();
}
const tok=(t,nm)=>String(t||'').replace(/@(\d)/g,(_,k)=>nm[+k]||'Someone');
function render(){
  $('start').hidden=mode!=='menu';
  $('lobby').hidden=!(mode==='host'||mode==='guest');
  $('menuBtn').hidden=mode==='menu';
  $('newBtn').hidden=!(mode==='local'||(mode==='host'&&S));
  $('tally').textContent=`Wins ${wins.w} · losses ${wins.l}`+(wins.d?` · draws ${wins.d}`:'');
  renderLobby();renderNet();
  const V=view();
  $('game').hidden=!V;
  if(!V){$('end').classList.remove('show');return}
  const s=V.s;let acts=[],r=null;
  try{acts=GM.actors(s);r=GM.result(s)}catch(e){return}
  const my=!r&&V.me>=0&&acts.includes(V.me);
  $('stMain').textContent=r?(r.draw?'Draw.':V.me>=0&&r.winners.includes(V.me)?'You won!':V.me>=0?'You lost.':`${V.names[r.winners[0]]} won.`):tok(GM.status(s,V.me,V.names,acts),V.names);
  $('stMain').className=my?'turn':'';
  $('stSub').textContent=tok(s.msg,V.names);
  try{GM.render({el:$('board'),ctl:$('controls'),s,me:V.me,names:V.names,acts,my,over:!!r,send,ask,esc,gid:V.gid})}catch(e){console.error(e)}
  if(r){
    if(fxSeen!==V.gid){fxSeen=V.gid;if(V.me>=0&&r.winners.includes(V.me))confetti()}
    if(tallied!==V.gid&&V.me>=0){tallied=V.gid;if(r.draw)wins.d++;else if(r.winners.includes(V.me))wins.w++;else wins.l++;save('wins',wins);$('tally').textContent=`Wins ${wins.w} · losses ${wins.l}`+(wins.d?` · draws ${wins.d}`:'')}
    if(endClosed!==V.gid){
      $('endT').textContent=r.draw?'Draw':V.me>=0&&r.winners.includes(V.me)?'You win!':V.me>=0?'You lose':`${V.names[r.winners[0]]} wins`;
      $('endP').textContent=tok(r.text||'',V.names)+(mode==='guest'?' Waiting for the host to start the next round.':'');
      $('againBtn').hidden=mode==='guest';
      $('end').classList.add('show');
    }
  }else $('end').classList.remove('show');
}
$('soloBtn').onclick=startLocal;
$('newBtn').onclick=()=>mode==='host'?hostStart():newGame();
$('againBtn').onclick=()=>mode==='host'?hostStart():newGame();
$('closeBtn').onclick=()=>{const V=view();endClosed=V&&V.gid;$('end').classList.remove('show')};
$('menuBtn').onclick=()=>{leaveRoom();clearTimeout(botT);S=null;mode='menu';$('end').classList.remove('show');render()};

/* ---------- online ---------- */
const NET=window.Net;
function renderNet(){
  if(mode!=='menu')return;
  $('createBtn').disabled=$('joinBtn').disabled=!NET||joining;
  $('netWhy').textContent=NET?'':"Online play isn't available in this browser.";
}
function renderLobby(){
  if(!(mode==='host'||mode==='guest'))return;
  $('codeOut').textContent=roomCode.toUpperCase();
  const ul=$('players');ul.innerHTML='';
  for(const p of peersNow){if(!p.presence||!p.presence.role)continue;const li=document.createElement('li');li.textContent=(clean(p.presence.nm)||'Player')+(p.sameTab?' (you)':'')+(p.presence.role==='host'?' · host':'');ul.appendChild(li)}
  const guests=peersNow.filter(p=>!p.sameTab&&p.presence&&p.presence.role==='guest').length;
  const playing=mode==='host'?S&&!GM.result(S):HG&&HG.s&&!safeResult(HG.s);
  $('startBtn').hidden=mode!=='host'||!!playing;
  $('startBtn').disabled=guests<GM.minP-1;
  $('lobbyNote').textContent=mode==='host'
    ?(playing?'Game in progress.':guests?(guests>GM.maxP-1?`Only ${GM.maxP-1} friend${GM.maxP>2?'s':''} can play; the first to join get the seats.`:'Ready when you are.'):'Send this code to your friend. Waiting for them to join…')
    :(!hostHere?'Waiting for the host…':playing?'Game in progress.':'Waiting for the host to start the game.');
}
const safeResult=s=>{try{return GM.result(s)}catch(e){return null}};
async function enterRoom(code,role){
  if(!NET||joining)return;
  nick=clean($('nick').value)||(role==='host'?'Host':'Friend');try{localStorage.setItem('gh-nick',nick)}catch(e){}
  joining=true;$('onNote').textContent='Connecting…';render();
  try{room=await NET.join(GM.id+'-'+code,role)}catch(e){
    joining=false;
    $('onNote').textContent=e&&e.type==='peer-unavailable'?'No game found with that code. Make sure your friend created a '+GM.name+' game and keeps the page open.':e&&e.type==='network'?"Couldn't reach the game servers. Try switching between Wi-Fi and mobile data.":"Couldn't connect. Please try again.";
    return render()}
  joining=false;$('onNote').textContent='';mode=role;roomCode=code;S=null;HG=null;last={};moves=[];peersNow=[];myPeer=null;
  room.onPeers(onPeers);
  room.presence(role==='host'?{role,nm:nick}:{role,nm:nick,mv:[]}).catch(()=>{});
  render();
}
function leaveRoom(){if(room)room.leave().catch(()=>{});room=null;HG=null;peersNow=[];roomCode=''}
function hostStart(){
  const guests=peersNow.filter(p=>!p.sameTab&&p.presence&&p.presence.role==='guest').slice(0,GM.maxP-1);
  if(guests.length<GM.minP-1)return;
  const seats=[{k:'me',p:myPeer,n:nick||'Host'},...guests.map(p=>({k:'remote',p:p.peer,n:clean(p.presence.nm)||'Friend'}))];
  if(GM.sides&&seats.length===2&&(opts.side===1||(opts.side===2&&Math.random()<.5)))seats.reverse();
  kinds=seats.map(x=>x.k);peers=seats.map(x=>x.p||'');names=seats.map(x=>x.n);me=kinds.indexOf('me');
  newGame();
}
function onPeers(ch){
  peersNow=ch.peers;
  const mp=peersNow.find(p=>p.sameTab);if(mp)myPeer=mp.peer;
  if(mode==='host'){
    for(const p of peersNow){
      if(p.sameTab||!p.presence||p.presence.role!=='guest')continue;
      const mv=Array.isArray(p.presence.mv)?p.presence.mv:[];
      const mx=mv.reduce((a,m)=>Math.max(a,+m.n||0),0);
      if(!(p.peer in last)||!S){last[p.peer]=Math.max(last[p.peer]||0,mx);continue}
      const seat=peers.indexOf(p.peer);
      for(const m of mv.filter(m=>+m.n>last[p.peer]).sort((a,b)=>a.n-b.n)){last[p.peer]=+m.n;if(seat>=0)apply(seat,m.m)}
    }
  }else if(mode==='guest'){
    const h=peersNow.find(p=>p.presence&&p.presence.role==='host');
    hostHere=!!h;HG=h&&h.presence.g&&typeof h.presence.g==='object'?h.presence.g:null;
  }
  render();
}
$('createBtn').onclick=()=>{const a='abcdefghjkmnpqrstuvwxyz';let c='';for(let i=0;i<4;i++)c+=a[Math.random()*a.length|0];enterRoom(c,'host')};
$('joinBtn').onclick=()=>{const c=$('codeIn').value.trim().toLowerCase();if(!/^[a-z]{4}$/.test(c)){$('onNote').textContent='Enter the 4-letter code from your friend.';return}enterRoom(c,'guest')};
$('codeIn').addEventListener('keydown',e=>{if(e.key==='Enter')$('joinBtn').click()});
$('startBtn').onclick=hostStart;
window.__shell={startLocal,apply,get S(){return S},set opts(o){Object.assign(opts,o)},get mode(){return mode},view,send,enterRoom,hostStart,get me(){return me}};
render();
})();
