(()=>{
const T=(s,v)=>window.T?window.T(s,v):s;
/* Battleship, classic fleet: 1x4, 2x3, 3x2, 4x1 on a 10x10 grid; ships may not touch, even at corners.
   shots[p] is the board of shots fired AT player p: '.' unknown, 'o' miss, 'x' hit, 'X' sunk. */
const SIZES=[4,3,3,2,2,2,1,1,1,1];
const nb=i=>{const r=i/10|0,c=i%10,o=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;if(rr>=0&&rr<10&&cc>=0&&cc<10)o.push(rr*10+cc)}return o};
function fleet(){
  for(;;){const occ=new Set(),blk=new Set(),ships=[];let ok=true;
    for(const L of SIZES){let placed=false;
      for(let t=0;t<300&&!placed;t++){const h=Math.random()<.5,r=Math.random()*(h?10:11-L)|0,c=Math.random()*(h?11-L:10)|0;
        const cells=[...Array(L).keys()].map(k=>h?r*10+c+k:(r+k)*10+c);
        if(cells.some(x=>blk.has(x)))continue;
        cells.forEach(x=>{occ.add(x);blk.add(x);nb(x).forEach(y=>blk.add(y))});ships.push(cells);placed=true}
      if(!placed){ok=false;break}}
    if(ok)return ships;}
}
const sunk=(ship,sh)=>ship.every(i=>sh[i]==='x'||sh[i]==='X');
const allSunk=(ships,sh)=>ships.every(s=>sunk(s,sh));
const set=(str,i,ch)=>str.slice(0,i)+ch+str.slice(i+1);
const st=document.createElement('style');st.textContent=`
.bs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px;width:min(100%,820px)}
.bs h3{text-align:center;margin-bottom:6px;font-size:20px}
.bsg{display:grid;grid-template-columns:repeat(11,1fr);gap:2px;aspect-ratio:1;width:100%;max-width:400px;margin:0 auto}
.bsg span{display:grid;place-items:center;font-size:11px;color:var(--mute)}
.bsg button{border:0;padding:0;border-radius:4px;background:#1d3e6e;position:relative;display:grid;place-items:center;font:800 clamp(10px,2.6vw,16px)/1 var(--fb,Nunito,sans-serif)}
.bsg button.sh{background:#8c97a8}
.bsg button.o::after{content:"";width:24%;height:24%;border-radius:50%;background:#9fc3ff}
.bsg button.x{background:#e63946}.bsg button.x::after{content:"✕";color:#fff}
.bsg button.X{background:#6d1c24}.bsg button.X::after{content:"✕";color:#ffb4b4}
.bsg.aim button.can:hover{background:#2f6fdb;outline:2px solid var(--y)}
.bsg button.lst{outline:3px solid var(--y);outline-offset:-3px}
.bs .wait{opacity:.55}`;
document.head.appendChild(st);
window.GAME={
  id:'battleship',name:'Battleship',minP:2,maxP:2,levels:true,botDelay:650,
  rules:['Each fleet has 1 four-deck ship, 2 three-deck ships, 3 two-deck ships and 4 single ships. Ships never touch, even at the corners.','Before the battle, shuffle your fleet until you like it, then tap Ready.','Take turns firing at the enemy grid. A hit lets you fire again. When a ship sinks, the squares around it are marked as empty.','Sink the whole enemy fleet to win.'],
  init(){return{ph:'setup',ready:[false,false],fl:[fleet(),fleet()],shots:['.'.repeat(100),'.'.repeat(100)],t:Math.random()<.5?0:1,last:[-1,-1],win:-1,msg:''}},
  actors(s){if(s.win>=0)return[];if(s.ph==='setup')return[0,1].filter(p=>!s.ready[p]);return[s.t]},
  apply(s,p,m){
    if(!m||s.win>=0)return null;
    if(s.ph==='setup'){
      if(s.ready[p])return null;
      if(m.t==='shuffle'){s.fl[p]=fleet();return s}
      if(m.t==='ready'){s.ready[p]=true;if(s.ready[0]&&s.ready[1]){s.ph='play';s.msg=`Battle stations! @${s.t} fires first.`}else s.msg=`@${p} is ready.`;return s}
      return null;
    }
    if(m.t!=='fire'||p!==s.t)return null;
    const o=1-p,i=+m.i;if(!(i>=0&&i<100)||s.shots[o][i]!=='.')return null;
    const ship=s.fl[o].find(sh=>sh.includes(i));s.last[o]=i;
    if(!ship){s.shots[o]=set(s.shots[o],i,'o');s.t=o;s.msg=`@${p} fired at ${'ABCDEFGHIJ'[i%10]}${(i/10|0)+1}: miss.`;return s}
    s.shots[o]=set(s.shots[o],i,'x');
    if(sunk(ship,s.shots[o])){for(const x of ship){s.shots[o]=set(s.shots[o],x,'X');for(const y of nb(x))if(s.shots[o][y]==='.')s.shots[o]=set(s.shots[o],y,'o')}
      s.msg=`@${p} sank a ${ship.length}-deck ship!`;if(allSunk(s.fl[o],s.shots[o]))s.win=p;else s.msg+=' Fire again.'}
    else s.msg=`@${p} hit a ship at ${'ABCDEFGHIJ'[i%10]}${(i/10|0)+1}! Fire again.`;
    return s;
  },
  result(s){return s.win>=0?{winners:[s.win],text:`@${s.win} sank the whole fleet.`}:null},
  status(s,me){if(s.ph==='setup')return me>=0&&!s.ready[me]?'Shuffle your fleet, then tap Ready.':'Waiting for the other player to get ready…';return s.t===me?'Your turn: fire at the enemy grid.':`@${s.t} is aiming…`},
  bot(s,p,lv){
    if(s.ph==='setup')return{t:'ready'};
    const sh=s.shots[1-p],free=[...sh].map((ch,i)=>ch==='.'?i:-1).filter(i=>i>=0);
    const hits=[...sh].map((ch,i)=>ch==='x'?i:-1).filter(i=>i>=0);
    if(hits.length&&lv!=='easy'){
      let cand=[];
      if(hits.length>1){const h=hits[1]-hits[0]===1||(hits.every(x=>(x/10|0)===(hits[0]/10|0)));
        const sorted=hits.slice().sort((a,b)=>a-b),a=sorted[0],b=sorted[sorted.length-1];
        cand=h?[a%10>0?a-1:-1,b%10<9?b+1:-1]:[a-10,b+10];}
      else{const x=hits[0];cand=[x%10>0?x-1:-1,x%10<9?x+1:-1,x-10,x+10]}
      cand=cand.filter(i=>i>=0&&i<100&&sh[i]==='.');if(cand.length)return{t:'fire',i:cand[Math.random()*cand.length|0]};
    }
    if(lv==='easy'&&hits.length&&Math.random()<.5){const x=hits[0];const c=[x-1,x+1,x-10,x+10].filter(i=>i>=0&&i<100&&sh[i]==='.'&&Math.abs((i%10)-(x%10))<=1);if(c.length)return{t:'fire',i:c[0]}}
    if(lv==='hard'){ // probability density of remaining ships
      const left=s.fl[1-p].filter(x=>!sunk(x,sh)).map(x=>x.length),score=Array(100).fill(0);
      for(const L of left)for(let r=0;r<10;r++)for(let c=0;c<10;c++)for(const h of [1,0]){const cells=[...Array(L).keys()].map(k=>h?(c+k<10?r*10+c+k:-1):(r+k<10?(r+k)*10+c:-1));if(cells.some(x=>x<0||sh[x]!=='.'))continue;cells.forEach(x=>score[x]++)}
      let bi=free[0];for(const i of free)if(score[i]>score[bi]||score[i]===score[bi]&&Math.random()<.3)bi=i;return{t:'fire',i:bi};
    }
    const par=lv==='normal'?free.filter(i=>((i/10|0)+i%10)%2===0):free;const pool=par.length?par:free;
    return{t:'fire',i:pool[Math.random()*pool.length|0]};
  },
  render(c){
    const s=c.s,me=c.me<0?0:c.me,o=1-me;
    const head=`<span></span>${'ABCDEFGHIJ'.split('').map(x=>`<span>${x}</span>`).join('')}`;
    const grid=(p,own,aim)=>{let h=head;const sh=s.shots[p];
      for(let r=0;r<10;r++){h+=`<span>${r+1}</span>`;for(let cc=0;cc<10;cc++){const i=r*10+cc,ch=sh[i];const ship=own&&s.fl[p].some(x=>x.includes(i));
        const cls=(ch==='x'?'x':ch==='X'?'X':ch==='o'?'o':ship?'sh':'')+(aim&&ch==='.'?' can':'')+(s.last[p]===i?' lst':'');
        h+=`<button data-i="${i}" class="${cls}" aria-label="${'ABCDEFGHIJ'[cc]}${r+1}${ch==='x'||ch==='X'?' '+T('hit'):ch==='o'?' '+T('miss'):ship?' '+T('your ship'):''}"></button>`}}
      return h};
    const left=p=>s.fl[p].filter(x=>!sunk(x,s.shots[p])).length;
    const aim=c.my&&s.ph==='play';
    c.el.innerHTML=`<div class="bs"><div><h3>${T('Your fleet · {n} left',{n:left(me)})}</h3><div class="bsg">${grid(me,true,false)}</div></div><div class="${s.ph==='setup'?'wait':''}"><h3>${T('Enemy waters · {n} left',{n:left(o)})}</h3><div class="bsg ${aim?'aim':''}" id="bsE">${grid(o,!!c.over,aim)}</div></div></div>`;
    document.getElementById('bsE').onclick=e=>{const b=e.target.closest('[data-i]');if(b&&aim&&b.classList.contains('can'))c.send({t:'fire',i:+b.dataset.i})};
    c.ctl.innerHTML=s.ph==='setup'&&c.my?`<button class="btn" id="bsSh">${T('Shuffle fleet')}</button><button class="btn hot" id="bsRd">${T('Ready')}</button>`:'';
    const a=document.getElementById('bsSh');if(a){a.onclick=()=>c.send({t:'shuffle'});document.getElementById('bsRd').onclick=()=>c.send({t:'ready'})}
  }
};
})();
