/* Shared shell: top bar, setup screen, computer opponents, online rooms, status line and end screen.
   A game defines window.GAME = {id,name,minP,maxP,sides?,levels?,rules,init,actors,apply,result,bot,status,render}. */
(()=>{
const GM=window.GAME,Nav=window.Nav,NET=window.Net;
const safeResult=s=>{try{return GM.result(s)}catch(e){return null}};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s||'').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯]/g,'').trim().slice(0,16);
const clone=o=>JSON.parse(JSON.stringify(o));
const K=k=>'gh-'+GM.id+'-'+k;
const load=(k,d)=>{try{const v=localStorage.getItem(K(k));return v==null?d:JSON.parse(v)}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(K(k),JSON.stringify(v))}catch(e){}};
let nick='';try{nick=localStorage.getItem('gh-nick')||''}catch(e){}
const opts=Object.assign({level:'normal',bots:GM.defBots??1,side:0,how:'cpu'},load('opts',{}));
if(!['cpu','host','join'].includes(opts.how))opts.how='cpu';
const LEVELS=Array.isArray(GM.levels)?GM.levels:[['easy','Easy'],['normal','Normal'],['hard','Hard']];
if(GM.levels&&!LEVELS.some(([v])=>v===opts.level))opts.level='normal';
for(const o of GM.opts||[])if(!o.items.some(([v])=>v==opts[o.key]))opts[o.key]=o.def;
const gameOpts=()=>Object.fromEntries((GM.opts||[]).map(o=>[o.key,opts[o.key]]));
const extraSegs=w=>(GM.opts||[]).filter(o=>!o.where||o.where.includes(w)).map(o=>seg(o.key,o.label,o.items,opts[o.key])).join('');
const botSeg=()=>GM.maxP>2?seg('bots','Opponents',[...(GM.minP===1?[[0,'Just me']]:[]),...Array.from({length:GM.maxP-1},(_,i)=>[i+1,`${i+1} opponent${i?'s':''}`])],opts.bots):'';
const minGuests=Math.max(1,GM.minP-1);
let botI=0,mode='menu',S=null,names=[],kinds=[],peers=[],me=0,gid='',botT=null;
let room=null,roomCode='',peersNow=[],myPeer=null,last={},moves=[],mvN=Date.now(),HG=null,hostHere=false,joining=false;
let fxSeen=null,tallied=null,endClosed=null,wins=load('wins',{w:0,l:0,d:0});
const BOTN=['Mira','Tobi','Zane'];
const T=window.T||(s=>s),tokN=window.I18N?I18N.tok:(s,nm)=>String(s||'').replace(/@(\d)/g,(_,k)=>nm[+k]||'Someone');
const GN=T(GM.name);
const HREF='/play.html?g='+GM.id;
const recent=()=>{try{let r=JSON.parse(localStorage.getItem('gh-recent'))||[];r=[HREF,...r.filter(h=>h!==HREF&&typeof h==='string')].slice(0,4);localStorage.setItem('gh-recent',JSON.stringify(r))}catch(e){}};

document.title=GN+' · '+T('Game Night');
const seg=(key,label,items,cur)=>`<div class="optw" data-opt="${key}"><p class="optl">${T(label)}</p><div class="seg" data-key="${key}" role="group" aria-label="${esc(T(label))}">${items.map(([v,t])=>`<button type="button" class="btn" data-v="${v}" aria-pressed="${v==cur}">${esc(T(t))}</button>`).join('')}</div></div>`;
const sideSeg=()=>GM.sides?seg('side','You play',[[0,GM.sides[0]],[1,GM.sides[1]],[2,'Random']],opts.side):'';
const HOW=[['cpu','♠','Vs computer','Play right now'],['host','♥','Invite a friend','Create an online game'],['join','♣','Join a friend','Enter their code']];
document.body.innerHTML=`<div class="wrap">
<section id="start" class="setup">
 <h2 class="q" id="howQ">${T('How do you want to play?')}</h2>
 <div class="how" role="radiogroup" aria-labelledby="howQ">${HOW.map(([k,ic,t,s])=>`<button type="button" class="hc" role="radio" data-how="${k}"><i aria-hidden="true">${ic}</i><span><b>${T(t)}</b><small>${T(s)}</small></span></button>`).join('')}</div>
 <div class="panel opts">
  <div data-for="cpu">
   ${GM.minP===1?botSeg():''}
   ${GM.levels?seg('level','Difficulty',LEVELS,opts.level):''}
   ${extraSegs('cpu')}
   ${GM.minP===1?'':botSeg()}
   ${sideSeg()}
   <p class="rec" id="record"></p>
  </div>
  <div data-for="host">
   <p class="mute">${GM.maxP>2?T('Create a game and send the 4-letter code to up to {n} friends.',{n:GM.maxP-1}):T('Create a game and send the 4-letter code to a friend.')}</p>
   <label>${T('Your name')} <input id="nick" maxlength="16" autocomplete="nickname" placeholder="${T('e.g. Ali')}"></label>
   ${GM.maxP===2?sideSeg():''}
   ${extraSegs('host')}
  </div>
  <div data-for="join">
   <div class="row"><label>${T('Code')} <input id="codeIn" class="code-in" placeholder="${T('CODE')}" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
   <label>${T('Your name')} <input id="nick2" maxlength="16" autocomplete="nickname" placeholder="${T('e.g. Ali')}"></label></div>
  </div>
  <p class="mute" id="netWhy"></p>
  <p class="note" id="onNote" aria-live="polite"></p>
 </div>
 <p class="rlink"><a href="#" id="rulesLink">${esc(T('New to {g}? Read the rules',{g:GN}))}</a></p>
 <div class="cta"><button type="button" class="btn hot" id="goBtn"></button></div>
</section>
<section class="panel lobby" id="lobby" hidden>
 <div id="lobFull">
  <p class="mute">${T('Game code')}</p>
  <div class="coderow"><div class="code" id="codeOut"></div><div class="row"><button type="button" class="btn" id="copyBtn">${T('Copy')}</button><button type="button" class="btn" id="shareBtn" hidden>${T('Share')}</button></div></div>
  <ul id="players"></ul><p class="mute" id="lobbyNote"></p>
  <div class="row"><button type="button" class="btn hot" id="startBtn">${T('Start game')}</button></div>
 </div>
 <div class="lobmini" id="lobMini"><b id="codeMini"></b><span id="plMini"></span></div>
</section>
<section id="game" hidden style="display:grid;gap:10px"><div class="status" id="status"><div><p id="stMain"></p><small id="stSub"></small></div></div><div id="board"></div><div class="row" id="controls"></div></section>
</div>
<canvas id="fx" hidden></canvas>
<div class="veil" id="ask"><div class="box"><h2 id="askT"></h2><p id="askP"></p><div class="picks" id="askB"></div></div></div>
<div class="veil" id="end"><div class="box" role="dialog" aria-modal="true" aria-labelledby="endT"><h2 id="endT"></h2><p id="endP"></p><div class="endb">
 <button type="button" class="btn hot big" id="againBtn">${T('Play again')}</button>
 <div class="row"><button type="button" class="btn" id="setBtn"></button><a class="btn" href="/" id="homeBtn">${T('All games')}</a></div>
 <button type="button" class="lnk" id="viewBtn">${T('View the board')}</button></div></div></div>`;

/* ---------- top bar and menu ---------- */
const rulesSheet=()=>Nav.rules(T('How to play')+' · '+GN,GM.rules.map(r=>esc(T(r))));
const inGame=()=>mode==='local'&&S&&!safeResult(S);
const othersHere=()=>peersNow.some(p=>!p.sameTab&&p.presence&&p.presence.role);
const online=()=>mode==='host'||mode==='guest';
function leaveAsk(){
  if(inGame())return Nav.confirm(T('Leave this game?'),T('Your progress in this game will be lost.'),T('Leave game'),T('Keep playing'));
  if(online()&&othersHere())return Nav.confirm(T('Leave the room?'),T('The game ends for everyone in the room.'),T('Leave'),T('Keep playing'));
  return null;
}
function openMenu(){
  const setup=Nav.step==='setup';
  Nav.menu({title:GN,lang:setup,items:[
    {icon:'↻',label:T('New game'),hidden:!(mode==='local'||(mode==='host'&&S)),onClick:newAsk},
    {icon:'⚙',label:online()?T('Leave room'):T('Change settings'),hidden:setup,onClick:()=>Nav.back()},
    {icon:'?',label:T('How to play'),onClick:rulesSheet},
    {icon:'⌂',label:T('All games'),href:'/',onClick:async()=>{const a=leaveAsk();if(!a||await a){leaveRoom();location.href='/'}}}
  ]});
}
async function newAsk(){
  const busy=mode==='host'?S&&!safeResult(S):inGame();
  if(busy&&!await Nav.confirm(T('Start a new game?'),T('The current game will be lost.'),T('New game'),T('Keep playing')))return;
  mode==='host'?hostStart():newGame();
}
const bar=Nav.bar({title:GN,back:()=>Nav.back(),actions:[{icon:'?',label:T('How to play'),onClick:rulesSheet},{icon:'⋯',label:T('More'),onClick:openMenu}]});
document.querySelector('.wrap').prepend(bar);
$('rulesLink').onclick=e=>{e.preventDefault();rulesSheet()};

/* ---------- setup screen ---------- */
document.querySelectorAll('.seg[data-key]').forEach(el=>el.addEventListener('click',e=>{
  const b=e.target.closest('[data-v]');if(!b)return;const key=el.dataset.key;
  opts[key]=/^\d+$/.test(b.dataset.v)?+b.dataset.v:b.dataset.v;save('opts',opts);
  document.querySelectorAll(`.seg[data-key="${key}"] [data-v]`).forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===b.dataset.v));
  renderSetup();
}));
const hows=[...document.querySelectorAll('.hc')];
function setHow(h,focus){
  opts.how=h;save('opts',opts);$('onNote').textContent='';
  for(const b of hows){const on=b.dataset.how===h;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus()}
  document.querySelectorAll('.opts [data-for]').forEach(d=>d.hidden=d.dataset.for!==h);
  renderSetup();
}
hows.forEach(b=>b.onclick=()=>setHow(b.dataset.how));
document.querySelector('.how').addEventListener('keydown',e=>{
  const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();
  const i=hows.findIndex(b=>b.dataset.how===opts.how);setHow(hows[(i+d+hows.length)%hows.length].dataset.how,true);
});
$('nick').value=$('nick2').value=nick;
$('nick').oninput=()=>$('nick2').value=$('nick').value;$('nick2').oninput=()=>$('nick').value=$('nick2').value;
$('codeIn').addEventListener('keydown',e=>{if(e.key==='Enter')go()});
function go(){
  if(opts.how==='cpu')return startLocal();
  if(opts.how==='host'){const a='abcdefghjkmnpqrstuvwxyz';let c='';for(let i=0;i<4;i++)c+=a[Math.random()*a.length|0];return enterRoom(c,'host')}
  const c=$('codeIn').value.trim().toLowerCase();
  if(!/^[a-z]{4}$/.test(c)){$('onNote').textContent=T('Enter the 4-letter code from your friend.');$('codeIn').focus();return}
  enterRoom(c,'guest');
}
$('goBtn').onclick=go;
function renderSetup(){
  const on=opts.how!=='cpu';
  $('goBtn').textContent=joining?T('Connecting…'):T(opts.how==='cpu'?'Start game':opts.how==='host'?'Create game':'Join game');
  $('goBtn').disabled=on&&(!NET||joining);
  $('netWhy').textContent=on&&!NET?T("Online play isn't available in this browser."):'';
  $('record').textContent=GM.record?GM.record(opts):T('Your record: {t}',{t:tally()});
  if(GM.optShow)document.querySelectorAll('.optw').forEach(w=>{const f=w.closest('[data-for]');w.hidden=!GM.optShow(w.dataset.opt,opts,f&&f.dataset.for)});
}

/* ---------- effects ---------- */
function confetti(){
  const c=$('fx');if(!c.getContext||typeof matchMedia!=='function'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const x=c.getContext('2d'),dp=devicePixelRatio||1,W=c.width=innerWidth*dp,H=c.height=innerHeight*dp;c.hidden=false;
  const cols=['#d9a93b','#f3d27a','#e63946','#f7eedb','#21a366'];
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
    const nm=HG.names.slice(0,GM.maxP).map(n=>clean(n)||T('Player'));
    if(nm.length<GM.minP)return null;
    const m=HG.peers.indexOf(myPeer);
    return{s:HG.s,names:nm.map((n,i)=>i===m?T('You'):n),me:m,gid:String(HG.gid)};
  }
  if(!S||mode==='menu')return null;
  return{s:S,names:names.map((n,i)=>i===me?T('You'):n),me,gid};
}
/* real-time games set GM.netRate (ms) so the host shares the game at most that often, plus once after the last change */
let pubAt=0,pubT=null;
function share(){if(mode==='host'&&room){pubAt=Date.now();room.presence({role:'host',nm:nick,g:{gid,s:S,names,peers}}).catch(()=>{})}}
function after(){
  if(mode==='host'&&room){
    const wait=GM.netRate?GM.netRate-(Date.now()-pubAt):0;
    if(wait<=0||(S&&GM.result(S))){clearTimeout(pubT);pubT=null;share()}
    else if(!pubT)pubT=setTimeout(()=>{pubT=null;share()},wait);
  }
  render();
  if(GM.simultaneous){if(botT)return}else{clearTimeout(botT);botT=null}
  if((mode==='local'||mode==='host')&&S&&!GM.result(S)){
    const bots=GM.actors(S).filter(i=>kinds[i]==='bot');
    const wait=typeof GM.botDelay==='function'?GM.botDelay(opts.level,bots.length,S):GM.botDelay||650;
    if(bots.length)botT=setTimeout(()=>{botT=null;if(!S||GM.result(S))return;
      const live=GM.actors(S).filter(i=>kinds[i]==='bot');if(!live.length)return;
      const s=live[botI++%live.length];let m=null;try{m=GM.bot(clone(S),s,opts.level)}catch(e){console.error(e)}if(m!=null)apply(s,m)},wait);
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
function newGame(){gid=Date.now()+'';S=GM.init(kinds.length,gameOpts());endClosed=null;recent();after()}
function startLocal(){
  const n=GM.maxP>2?Math.max(GM.minP,Math.min(GM.maxP,1+(+opts.bots||0))):2;
  me=GM.sides&&n===2?(opts.side===2?(Math.random()<.5?0:1):opts.side):0;
  kinds=Array.from({length:n},(_,i)=>i===me?'me':'bot');
  let k=0;names=kinds.map(t=>t==='me'?(nick||T('You')):(n>2?BOTN[k++]:T('Computer')));
  peers=kinds.map(()=>'');mode='local';
  if(Nav.step!=='play')Nav.go('play');
  newGame();
}
function teardown(){leaveRoom();clearTimeout(botT);botT=null;S=null;mode='menu';$('end').classList.remove('show');Nav.closeAll();render()}
const tok=(t,V)=>tokN(T(t),V.names,V.me);
const tally=()=>T('Wins {w} · losses {l}',wins)+(wins.d?T(' · draws {d}',wins):'');
function render(){
  $('start').hidden=mode!=='menu';
  $('lobby').hidden=!online();
  bar.set({sub:online()&&roomCode?T('Game code')+' '+roomCode.toUpperCase():mode==='local'&&GM.levels&&(!GM.optShow||GM.optShow('level',opts,'cpu'))?T((LEVELS.find(([v])=>v===opts.level)||[,''])[1]):''});
  if(mode==='menu')renderSetup();
  renderLobby();
  const V=view();
  $('game').hidden=!V;
  if(!V){$('end').classList.remove('show');return}
  const s=V.s;let acts=[],r=null;
  try{acts=GM.actors(s);r=GM.result(s)}catch(e){return}
  const my=!r&&V.me>=0&&acts.includes(V.me);
  $('stMain').textContent=r?(r.title||(r.draw?T('Draw.'):V.me>=0&&r.winners.includes(V.me)?T('You won!'):V.me>=0?T('You lost.'):T('{n} won.',{n:V.names[r.winners[0]]}))):tok(GM.status(s,V.me,V.names,acts),V);
  $('stMain').className=my?'turn':'';
  $('stSub').textContent=tok(s.msg,V);
  try{GM.render({el:$('board'),ctl:$('controls'),s,me:V.me,names:V.names,acts,my,over:!!r,send,ask,esc,gid:V.gid})}catch(e){console.error(e)}
  if(r){
    if(fxSeen!==V.gid){fxSeen=V.gid;if(V.me>=0&&r.winners.includes(V.me))confetti()}
    if(tallied!==V.gid&&V.me>=0){tallied=V.gid;if(r.draw)wins.d++;else if(r.winners.includes(V.me))wins.w++;else wins.l++;save('wins',wins)}
    if(endClosed!==V.gid){
      $('endT').textContent=r.title||(r.draw?T('Draw'):V.me>=0&&r.winners.includes(V.me)?T('You win!'):V.me>=0?T('You lose'):T('{n} wins',{n:V.names[r.winners[0]]}));
      $('endP').textContent=tok(r.text||'',V)+(mode==='guest'?T(' Waiting for the host to start the next round.'):'');
      $('againBtn').hidden=mode==='guest';
      $('setBtn').textContent=online()?T('Leave room'):T('Change settings');
      if(!$('end').classList.contains('show')){$('end').classList.add('show');($('againBtn').hidden?$('setBtn'):$('againBtn')).focus()}
    }
  }else $('end').classList.remove('show');
}
const closeEnd=()=>{const V=view();endClosed=V&&V.gid;$('end').classList.remove('show')};
$('againBtn').onclick=()=>mode==='host'?hostStart():newGame();
$('viewBtn').onclick=closeEnd;
$('setBtn').onclick=()=>{closeEnd();Nav.back()};
$('homeBtn').onclick=()=>leaveRoom();
$('end').addEventListener('click',e=>{if(e.target.id==='end')closeEnd()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('end').classList.contains('show'))closeEnd()});

/* ---------- screens ---------- */
Nav.steps({base:'setup',
  show(s){if(s==='setup'&&mode!=='menu')teardown();else render();if(s==='setup')scrollTo(0,0)},
  guard(from,to){
    if(to!=='setup')return mode!=='menu';
    const a=leaveAsk();return a||true;
  }});

/* ---------- online ---------- */
function renderLobby(){
  if(!online())return;
  const code=roomCode.toUpperCase();
  $('codeOut').textContent=code;$('codeMini').textContent=code;
  const ul=$('players');ul.innerHTML='';const nms=[];
  for(const p of peersNow){if(!p.presence||!p.presence.role)continue;const n=(clean(p.presence.nm)||T('Player'))+(p.sameTab?T(' (you)'):'');nms.push(n);const li=document.createElement('li');li.textContent=n+(p.presence.role==='host'?T(' · host'):'');ul.appendChild(li)}
  $('plMini').textContent=nms.join(', ');
  const guests=peersNow.filter(p=>!p.sameTab&&p.presence&&p.presence.role==='guest').length;
  const playing=mode==='host'?S&&!GM.result(S):HG&&HG.s&&!safeResult(HG.s);
  const started=mode==='host'?!!S:!!(HG&&HG.s);
  $('lobFull').hidden=!!started;$('lobMini').hidden=!started;
  $('lobby').classList.toggle('collapsed',!!started);
  $('startBtn').hidden=mode!=='host'||!!playing;
  $('startBtn').disabled=guests<minGuests;
  $('shareBtn').hidden=!navigator.share;
  $('lobbyNote').textContent=mode==='host'
    ?(playing?T('Game in progress.'):guests?(guests>GM.maxP-1?(GM.maxP>2?T('Only {n} friends can play; the first to join get the seats.',{n:GM.maxP-1}):T('Only 1 friend can play; the first to join gets the seat.')):T('Ready when you are.')):T('Send this code to your friend. Waiting for them to join…'))
    :(!hostHere?T('Waiting for the host…'):playing?T('Game in progress.'):T('Waiting for the host to start the game.'));
}
$('copyBtn').onclick=async()=>{
  const c=roomCode.toUpperCase();let ok=false;
  try{await navigator.clipboard.writeText(c);ok=true}catch(e){try{const t=document.createElement('textarea');t.value=c;document.body.appendChild(t);t.select();ok=document.execCommand('copy');t.remove()}catch(e2){}}
  if(ok){$('copyBtn').textContent=T('Copied!');setTimeout(()=>$('copyBtn').textContent=T('Copy'),1600)}
};
$('shareBtn').onclick=()=>{const c=roomCode.toUpperCase();navigator.share({title:GN,text:T('Join my {g} game on Game Night. Code: {c}.',{g:GN,c}),url:location.origin+HREF}).catch(()=>{})};
async function enterRoom(code,role){
  if(!NET||joining)return;
  nick=clean($('nick').value)||(role==='host'?T('Host'):T('Friend'));try{localStorage.setItem('gh-nick',nick)}catch(e){}
  joining=true;$('onNote').textContent='';render();
  try{room=await NET.join(GM.id+'-'+code,role)}catch(e){
    joining=false;
    $('onNote').textContent=e&&e.type==='peer-unavailable'?T('No game found with that code. Make sure your friend created a {g} game and keeps the page open.',{g:GN}):e&&e.type==='network'?T("Couldn't reach the game servers. Try switching between Wi-Fi and mobile data."):T("Couldn't connect. Please try again.");
    return render()}
  joining=false;$('onNote').textContent='';
  if(Nav.step!=='setup'||mode!=='menu'){room.leave();room=null;return}
  mode=role;roomCode=code;S=null;HG=null;last={};moves=[];peersNow=[];myPeer=null;
  room.onPeers(onPeers);
  room.presence(role==='host'?{role,nm:nick}:{role,nm:nick,mv:[]}).catch(()=>{});
  if(window.Chat)Chat.attach(room);
  recent();Nav.go('room');scrollTo(0,0);
}
function leaveRoom(){if(window.Chat)Chat.detach();if(room)room.leave().catch(()=>{});room=null;HG=null;peersNow=[];roomCode=''}
function hostStart(){
  const guests=peersNow.filter(p=>!p.sameTab&&p.presence&&p.presence.role==='guest').slice(0,GM.maxP-1);
  if(guests.length<minGuests)return;
  const seats=[{k:'me',p:myPeer,n:nick||T('Host')},...guests.map(p=>({k:'remote',p:p.peer,n:clean(p.presence.nm)||T('Friend')}))];
  if(GM.sides&&seats.length===2&&(opts.side===1||(opts.side===2&&Math.random()<.5)))seats.reverse();
  kinds=seats.map(x=>x.k);peers=seats.map(x=>x.p||'');names=seats.map(x=>x.n);me=kinds.indexOf('me');
  newGame();
}
function onPeers(ch){
  if(!online())return;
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
$('startBtn').onclick=hostStart;
setHow(opts.how);
window.__shell={startLocal,apply,get S(){return S},set opts(o){Object.assign(opts,o)},get mode(){return mode},view,send,enterRoom,hostStart,get me(){return me}};
render();
})();
