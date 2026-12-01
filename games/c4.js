(()=>{
const T=(s,v)=>window.T?window.T(s,v):s;
const W=7,H=6;
function drop(b,c){for(let r=H-1;r>=0;r--)if(b[r*W+c]==='.')return r*W+c;return -1}
function winAt(b,i){const ch=b[i];if(ch==='.')return null;const r=i/W|0,c=i%W;
  for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){const cells=[i];
    for(const s of [1,-1]){let rr=r+dr*s,cc=c+dc*s;while(rr>=0&&rr<H&&cc>=0&&cc<W&&b[rr*W+cc]===ch){cells.push(rr*W+cc);rr+=dr*s;cc+=dc*s}}
    if(cells.length>=4)return cells}
  return null}
// heuristic from 'R' (seat 0) view
const WINS=[];for(let r=0;r<H;r++)for(let c=0;c<W;c++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){const cells=[];for(let k=0;k<4;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||rr>=H||cc<0||cc>=W)break;cells.push(rr*W+cc)}if(cells.length===4)WINS.push(cells)}
function evalB(b){let s=0;for(const w of WINS){let a=0,o=0;for(const i of w){if(b[i]==='R')a++;else if(b[i]==='Y')o++}if(a&&o)continue;if(a)s+=[0,1,4,25,1000][a];if(o)s-=[0,1,4,25,1000][o]}for(let r=0;r<H;r++){if(b[r*W+3]==='R')s+=3;else if(b[r*W+3]==='Y')s-=3}return s}
const ORDER=[3,2,4,1,5,0,6];
function nega(b,d,a,z,p,last){ // value from p's view
  if(last>=0&&winAt(b,last))return -100000-d;
  if(!b.includes('.'))return 0;
  if(d===0)return (p===0?1:-1)*evalB(b);
  let best=-1e9;
  for(const c of ORDER){const i=drop(b,c);if(i<0)continue;const nb=b.slice(0,i)+'RY'[p]+b.slice(i+1);const v=-nega(nb,d-1,-z,-a,1-p,i);if(v>best)best=v;if(v>a)a=v;if(a>=z)break}
  return best}
const st=document.createElement('style');st.textContent=`
.c4{background:#2f6fdb;padding:10px;border-radius:20px;display:grid;grid-template-columns:repeat(7,1fr);gap:6px;width:min(94vw,520px);box-shadow:0 10px 0 #1d4aa0,0 18px 30px rgba(0,0,0,.4)}
.c4 button{aspect-ratio:1;border-radius:50%;border:0;padding:0;background:#1a1030;box-shadow:inset 0 4px 6px rgba(0,0,0,.5)}
.c4 button.R{background:radial-gradient(circle at 35% 30%,#ff7b85,#e63946 60%,#a71e2a)}
.c4 button.Y{background:radial-gradient(circle at 35% 30%,#ffe27a,#f2b705 60%,#b38500)}
.c4 button.new{animation:fall .35s cubic-bezier(.4,1.6,.6,1)}
.c4 button.win{outline:4px solid #fff;outline-offset:-4px}
.c4.can button:hover{filter:brightness(1.25)}
@keyframes fall{from{transform:translateY(-220%)}}`;
document.head.appendChild(st);
window.GAME={
  id:'c4',name:'Connect Four',minP:2,maxP:2,sides:['Red (first)','Yellow (second)'],levels:true,botDelay:450,
  rules:['Take turns dropping discs into a column. Red goes first.','Discs fall to the lowest free space.','Connect four of your discs in a row, column or diagonal to win. A full board is a draw.'],
  init(){return{b:'.'.repeat(42),t:0,last:-1,msg:''}},
  actors(s){return (s.last>=0&&winAt(s.b,s.last))||!s.b.includes('.')?[]:[s.t]},
  apply(s,p,m){m=+m;if(p!==s.t||!(m>=0&&m<W))return null;const i=drop(s.b,m);if(i<0)return null;s.b=s.b.slice(0,i)+'RY'[p]+s.b.slice(i+1);s.last=i;s.t=1-p;s.msg='';return s},
  result(s){if(s.last>=0&&winAt(s.b,s.last))return{winners:[s.b[s.last]==='R'?0:1],text:'Four in a row!'};if(!s.b.includes('.'))return{winners:[],draw:true,text:'The board is full.'};return null},
  status(s,me){return s.t===me?'Your turn: tap a column.':`@${s.t} is thinking…`},
  bot(s,p,lv){
    const cols=ORDER.filter(c=>drop(s.b,c)>=0);
    if(lv==='easy'&&Math.random()<.35)return cols[Math.random()*cols.length|0];
    const d=lv==='easy'?2:lv==='normal'?4:7;
    let best=-1e9,mv=[];
    for(const c of cols){const i=drop(s.b,c);const nb=s.b.slice(0,i)+'RY'[p]+s.b.slice(i+1);const v=-nega(nb,d-1,-1e9,1e9,1-p,i);if(v>best+.5){best=v;mv=[c]}else if(Math.abs(v-best)<=.5)mv.push(c)}
    return mv[Math.random()*mv.length|0];
  },
  render(c){
    const w=(c.s.last>=0&&winAt(c.s.b,c.s.last))||[];
    c.el.innerHTML=`<div class="c4 ${c.my?'can':''}">${[...c.s.b].map((v,i)=>`<button data-c="${i%W}" class="${v==='R'?'R':v==='Y'?'Y':''} ${i===c.s.last?'new':''} ${w.includes(i)?'win':''}" aria-label="${T('Column {n}',{n:i%W+1})}"></button>`).join('')}</div>`;
    c.el.firstChild.onclick=e=>{const b=e.target.closest('[data-c]');if(b&&c.my)c.send(+b.dataset.c)};
    c.ctl.innerHTML=`<div class="chips">${[0,1].map(i=>`<span class="chip ${c.acts.includes(i)?'on':''}"><span class="dot" style="background:${i?'#f2b705':'#e63946'}"></span>${c.esc(c.names[i])}</span>`).join('')}</div>`;
  }
};
})();
