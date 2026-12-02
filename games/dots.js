(()=>{
const T=(s,v)=>window.T?window.T(s,v):s;
const COL=['#e63946','#2f6fdb','#21a366','#e8b33a'];
const INK=['#fff','#fff','#fff','#1d1503'];

/* Geometry for an n×n board of boxes. Horizontal edges come first (row r, col c → r*n+c),
   then vertical edges (row r, col c → HN+r*(n+1)+c). */
const GC={};
function geo(n){
  if(GC[n])return GC[n];
  const HN=(n+1)*n,E=HN+n*(n+1),boxE=[],edgeB=Array.from({length:E},()=>[]);
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)boxE.push([r*n+c,(r+1)*n+c,HN+r*(n+1)+c,HN+r*(n+1)+c+1]);
  boxE.forEach((es,b)=>es.forEach(e=>edgeB[e].push(b)));
  return GC[n]={n,HN,E,boxE,edgeB};
}

/* ---------- computer players ---------- */
const sides=(d,g,b)=>{const x=g.boxE[b];return d[x[0]]+d[x[1]]+d[x[2]]+d[x[3]]};
const freeE=(d,g)=>{const f=[];for(let i=0;i<g.E;i++)if(!d[i])f.push(i);return f};
const completing=(d,g,f)=>f.filter(e=>g.edgeB[e].some(b=>sides(d,g,b)===3));
const safeE=(d,g,f)=>f.filter(e=>g.edgeB[e].every(b=>sides(d,g,b)<2));
function greedy(d,g){ // boxes the next player can take in a row from here
  let got=0;
  for(;;){let hit=-1;for(let i=0;i<g.E&&hit<0;i++)if(!d[i]&&g.edgeB[i].some(b=>sides(d,g,b)===3))hit=i;
    if(hit<0)return got;d[hit]=1;for(const b of g.edgeB[hit])if(sides(d,g,b)===4)got++}
}
/* Double-dealing: with the last two boxes of a chain on offer and nothing safe left, draw the far side
   instead of taking them. The opponent gets two boxes but then has to open the next chain for us. */
function dealMove(d,g,comp){
  const open=new Set(comp);if(open.size!==1)return null;
  const m=comp[0],bs=g.edgeB[m];
  const X=bs.find(b=>sides(d,g,b)===3),Y=bs.find(b=>b!==X);
  if(X==null||Y==null||sides(d,g,Y)!==2)return null;
  const m2=g.boxE[Y].find(e=>!d[e]&&e!==m);
  const Z=g.edgeB[m2].find(b=>b!==Y);
  if(Z!=null&&sides(d,g,Z)>1)return null;
  const dd=d.slice();dd[m]=dd[m2]=1;
  if(safeE(dd,g,freeE(dd,g)).length)return null;
  let rest=0;for(let b=0;b<g.boxE.length;b++)if(sides(dd,g,b)<4)rest++;
  return rest>=3?m2:null;
}
function pickBot(s,lv){
  const g=geo(s.n),d=s.e.map(x=>x>=0?1:0),f=freeE(d,g),rnd=a=>a[Math.random()*a.length|0];
  const comp=completing(d,g,f),safe=safeE(d,g,f);
  if(lv==='easy')return comp.length&&Math.random()<.7?rnd(comp):Math.random()<.5&&safe.length?rnd(safe):rnd(f);
  if(comp.length){
    if(lv==='expert'){
      if(comp.length>1){const other=comp.filter(e=>dealMove(d,g,[e])==null);if(other.length&&other.length<comp.length)return rnd(other)}
      const x=dealMove(d,g,comp);if(x!=null)return x}
    return rnd(comp)}
  if(safe.length)return rnd(safe);
  if(lv==='normal')return rnd(f);
  let best=1e9,mv=[];
  for(const e of f){const dd=d.slice();dd[e]=1;const v=greedy(dd,g);if(v<best){best=v;mv=[e]}else if(v===best)mv.push(e)}
  return rnd(mv);
}

/* ---------- rounds and match ---------- */
function fresh(s){const g=geo(s.n);s.e=Array(g.E).fill(-1);s.b=Array(s.n*s.n).fill(-1);s.sc=Array(s.np).fill(0);s.t=s.first;s.last=-1;s.done=false}
function endRound(s){
  const top=Math.max(...s.sc),w=s.sc.map((v,i)=>v===top?i:-1).filter(i=>i>=0);
  s.done=true;
  if(w.length===1)s.rw[w[0]]++;
  s.msg=w.length===1?`@${w[0]} won round ${s.rd}.`:`Round ${s.rd} is a tie.`;
  if(s.need===1||Math.max(...s.rw)>=s.need||s.rd>=s.need*2+2)s.over=true;
}

const st=document.createElement('style');st.textContent=`
.db{width:min(94vw,560px);max-height:72vh;aspect-ratio:1;display:block;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.db .bg{fill:#0a2c21;stroke:rgba(255,255,255,.1);stroke-width:2}
.db .slot{stroke:rgba(255,255,255,.13);stroke-width:4;stroke-dasharray:2 12;stroke-linecap:round}
.db .ln{stroke-width:11;stroke-linecap:round}
.db .ln.new{animation:dbdraw .35s ease-out}
.db .hit{cursor:pointer}
.db .hit polygon{fill:transparent}
.db .hit line{stroke-width:11;stroke-linecap:round;opacity:0;transition:opacity .1s}
.db .hit:hover line,.db .hit:focus-visible line{opacity:.55}
.db .hit:focus{outline:none}
.db .bx{transform-box:fill-box;transform-origin:center}
.db .bx.pop{animation:dbpop .4s cubic-bezier(.2,1.5,.4,1)}
.db text{font:800 40px var(--fd,system-ui);text-anchor:middle;dominant-baseline:central;pointer-events:none}
.db .dot{fill:#fff;pointer-events:none}
.chip b.sc{font:800 15px var(--fd,system-ui);margin-left:2px}
.chip .rw{color:var(--gold2,#f6cf62);letter-spacing:1px;font-size:12px}
.chip.on .rw{color:var(--gold3,#a6780f)}
@keyframes dbdraw{from{stroke-dasharray:0 100;opacity:.3}to{stroke-dasharray:100 0}}
@keyframes dbpop{from{transform:scale(.3);opacity:0}}`;
document.head.appendChild(st);

window.GAME={
  id:'dots',name:'Dots and Boxes',minP:2,maxP:4,defBots:1,botDelay:550,
  levels:[['easy','Easy'],['normal','Normal'],['hard','Hard'],['expert','Expert']],
  opts:[{key:'size',label:'Board size',items:[[3,'3×3'],[5,'5×5'],[7,'7×7']],def:5},
        {key:'bo',label:'Match',items:[[1,'Single game'],[3,'Best of 3'],[5,'Best of 5']],def:1}],
  rules:['Players take turns drawing one line between two neighbouring dots.',
    'Draw the fourth side of a box to claim it, then draw again.',
    'When every box is claimed, the player with the most boxes wins the round.',
    'In a best-of-3 match the first to win 2 rounds wins; in best of 5, the first to win 3.',
    'Tip: avoid drawing the third side of a box. That hands it to the next player.'],
  init(np,o={}){
    const n=[3,5,7].includes(+o.size)?+o.size:5,need={3:2,5:3}[+o.bo]||1;
    const s={n,np,need,rd:1,first:0,rw:Array(np).fill(0),over:false,msg:''};fresh(s);return s;
  },
  actors(s){return s.over?[]:s.done?[0]:[s.t]},
  apply(s,p,m){
    if(s.over)return null;
    if(s.done){if(m!=='next'||p!==0)return null;s.rd++;s.first=(s.first+1)%s.np;fresh(s);s.msg=`Round ${s.rd}. @${s.t} starts.`;return s}
    const g=geo(s.n);m=+m;
    if(p!==s.t||!Number.isInteger(m)||m<0||m>=g.E||s.e[m]>=0)return null;
    s.e[m]=p;s.last=m;let got=0;
    for(const b of g.edgeB[m])if(s.b[b]<0&&g.boxE[b].every(e=>s.e[e]>=0)){s.b[b]=p;got++}
    s.sc[p]+=got;
    if(!got){s.t=(p+1)%s.np;s.msg='';return s}
    if(s.b.every(x=>x>=0))endRound(s);
    else s.msg=got===1?`@${p} closed a box and goes again.`:`@${p} closed 2 boxes and goes again.`;
    return s;
  },
  result(s){
    if(!s.over)return null;
    const v=s.need===1?s.sc:s.rw,top=Math.max(...v),w=v.map((x,i)=>x===top?i:-1).filter(i=>i>=0);
    const text=s.need===1?`Boxes: ${s.sc.join('–')}.`:`Rounds won: ${s.rw.join('–')}.`;
    return w.length===1?{winners:w,text}:{winners:[],draw:true,text};
  },
  status(s,me){
    if(s.done)return me===0?'Round over. Start the next one when you are ready.':'Round over. Waiting for @0 to start the next round.';
    return s.t===me?'Your turn: draw a line.':`@${s.t} is thinking…`;
  },
  bot(s,p,lv){return s.done?'next':pickBot(s,lv)},
  render(c){
    const s=c.s,g=geo(s.n),U=100,P=34,W=s.n*U+P*2;
    const X=col=>P+col*U,ends=e=>e<g.HN?[X(e%s.n),X(e/s.n|0),X(e%s.n+1),X(e/s.n|0)]:(e-=g.HN,[X(e%(s.n+1)),X(e/(s.n+1)|0),X(e%(s.n+1)),X((e/(s.n+1)|0)+1)]);
    const lastBoxes=s.last>=0?g.edgeB[s.last].filter(b=>s.b[b]>=0&&s.e[s.last]===s.b[b]):[];
    const canPlay=c.my&&!s.done;
    let h=`<rect class="bg" x="2" y="2" width="${W-4}" height="${W-4}" rx="26"/>`;
    s.b.forEach((o,b)=>{if(o<0)return;const r=b/s.n|0,cc=b%s.n;
      h+=`<g class="bx${lastBoxes.includes(b)?' pop':''}"><rect x="${X(cc)+9}" y="${X(r)+9}" width="${U-18}" height="${U-18}" rx="16" fill="${COL[o]}" opacity=".9"/><text x="${X(cc)+U/2}" y="${X(r)+U/2+2}" fill="${INK[o]}">${c.esc((c.names[o]||'?').trim().charAt(0).toUpperCase())}</text></g>`});
    for(let e=0;e<g.E;e++){const [x1,y1,x2,y2]=ends(e);
      h+=s.e[e]>=0?`<line class="ln${e===s.last?' new':''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${COL[s.e[e]]}" pathLength="100"/>`:`<line class="slot" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`}
    if(canPlay)for(let e=0;e<g.E;e++){if(s.e[e]>=0)continue;const [x1,y1,x2,y2]=ends(e),mx=(x1+x2)/2,my=(y1+y2)/2,hz=y1===y2;
      const pts=hz?`${x1},${y1} ${mx},${my-U/2} ${x2},${y2} ${mx},${my+U/2}`:`${x1},${y1} ${mx+U/2},${my} ${x2},${y2} ${mx-U/2},${my}`;
      h+=`<g class="hit" data-e="${e}" role="button" aria-label="${T('Line {n}',{n:e+1})}"><polygon points="${pts}"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${COL[c.me]}"/></g>`}
    for(let r=0;r<=s.n;r++)for(let cc=0;cc<=s.n;cc++)h+=`<circle class="dot" cx="${X(cc)}" cy="${X(r)}" r="8"/>`;
    c.el.innerHTML=`<svg class="db" viewBox="0 0 ${W} ${W}" role="img" aria-label="${T('Dots and Boxes')}">${h}</svg>`;
    c.el.firstChild.onclick=e=>{const t=e.target.closest('[data-e]');if(t&&canPlay)c.send(+t.dataset.e)};
    const star=i=>s.need>1?`<span class="rw" aria-label="${T('Rounds won: {n}',{n:s.rw[i]})}">${'★'.repeat(s.rw[i])+'☆'.repeat(Math.max(0,s.need-s.rw[i]))}</span>`:'';
    c.ctl.innerHTML=`<div class="chips">${s.sc.map((v,i)=>`<span class="chip ${!s.done&&c.acts.includes(i)?'on':''}"><span class="dot" style="background:${COL[i]}"></span>${c.esc(c.names[i])} <b class="sc">${v}</b>${star(i)}</span>`).join('')}</div>`+
      (s.done&&!s.over&&c.my?`<button type="button" class="btn hot" id="dbNext">${T('Next round')}</button>`:'');
    const nb=c.ctl.querySelector('#dbNext');if(nb)nb.onclick=()=>c.send('next');
  }
};
})();
