(()=>{
const T=(s,v)=>window.T?window.T(s,v):s;
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const line=b=>LINES.find(l=>b[l[0]]!=='.'&&b[l[0]]===b[l[1]]&&b[l[1]]===b[l[2]]);
function mm(b,p,a=-9,z=9){ // score from p's view
  const l=line(b);if(l)return -1;if(!b.includes('.'))return 0;
  let best=-9;
  for(let i=0;i<9;i++)if(b[i]==='.'){const nb=b.slice(0,i)+'XO'[p]+b.slice(i+1);const v=-mm(nb,1-p,-z,-a);if(v>best)best=v;if(best>a)a=best;if(a>=z)break}
  return best;
}
const st=document.createElement('style');st.textContent=`
.ttt{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:min(92vw,380px);aspect-ratio:1}
.ttt button{border:0;border-radius:18px;background:rgba(0,0,0,.28);display:grid;place-items:center;padding:0;transition:background .15s}
.ttt button.can:hover{background:rgba(255,255,255,.12)}
.ttt button.win{background:rgba(242,183,5,.28)}
.ttt svg{width:70%;height:70%}
.ttt .x{stroke:var(--r);stroke-width:13;stroke-linecap:round}.ttt .o{stroke:#5aa0ff;stroke-width:12;fill:none}
.ttt .new svg{animation:pop .3s ease-out}`;
document.head.appendChild(st);
const X='<svg viewBox="0 0 100 100"><path class="x" d="M20 20L80 80M80 20L20 80"/></svg>',O='<svg viewBox="0 0 100 100"><circle class="o" cx="50" cy="50" r="31"/></svg>';
window.GAME={
  id:'ttt',name:'Tic-tac-toe',minP:2,maxP:2,sides:['X (first)','O (second)'],levels:true,botDelay:500,
  rules:['Players take turns placing X and O. X always goes first.','Get three in a row across, down or diagonally to win.','If the board fills up with no line, it is a draw.'],
  init(){return{b:'.........',t:0,last:-1,msg:''}},
  actors(s){return line(s.b)||!s.b.includes('.')?[]:[s.t]},
  apply(s,p,m){m=+m;if(p!==s.t||!(m>=0&&m<9)||s.b[m]!=='.')return null;s.b=s.b.slice(0,m)+'XO'[p]+s.b.slice(m+1);s.last=m;s.t=1-p;s.msg='';return s},
  result(s){const l=line(s.b);if(l)return{winners:[s.b[l[0]]==='X'?0:1],text:'Three in a row!'};if(!s.b.includes('.'))return{winners:[],draw:true,text:'Nobody got three in a row.'};return null},
  status(s,me,nm){return s.t===me?`Your turn: place ${'XO'[me]}.`:`@${s.t}'s turn (${'XO'[s.t]})…`},
  bot(s,p,lv){
    const free=[...s.b].map((c,i)=>c==='.'?i:-1).filter(i=>i>=0);
    if(lv==='easy'&&Math.random()<.6||lv==='normal'&&Math.random()<.2)return free[Math.random()*free.length|0];
    let best=-9,mv=[];for(const i of free){const nb=s.b.slice(0,i)+'XO'[p]+s.b.slice(i+1);const v=-mm(nb,1-p);if(v>best){best=v;mv=[i]}else if(v===best)mv.push(i)}
    return mv[Math.random()*mv.length|0];
  },
  render(c){
    const l=line(c.s.b)||[];
    c.el.innerHTML=`<div class="ttt">${[...c.s.b].map((v,i)=>`<button data-i="${i}" class="${c.my&&v==='.'?'can':''} ${l.includes(i)?'win':''} ${i===c.s.last?'new':''}" aria-label="${T('Square {n}',{n:i+1})}${v==='X'?': X':v==='O'?': O':''}">${v==='X'?X:v==='O'?O:''}</button>`).join('')}</div>`;
    c.el.firstChild.onclick=e=>{const b=e.target.closest('[data-i]');if(b&&c.my)c.send(+b.dataset.i)};
    c.ctl.innerHTML='';
  }
};
})();
