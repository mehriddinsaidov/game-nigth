(()=>{
const T=(s,v)=>window.T?window.T(s,v):s;
/* Ludo on a 15x15 board. Token position r: -1 base, 0..50 main track (relative to own start), 51..55 home column, 56 finished. */
const PATH=[];{const add=(r,c)=>PATH.push([r,c]);
  for(let c=1;c<=5;c++)add(6,c);for(let r=5;r>=0;r--)add(r,6);add(0,7);add(0,8);for(let r=1;r<=5;r++)add(r,8);
  for(let c=9;c<=14;c++)add(6,c);add(7,14);add(8,14);for(let c=13;c>=9;c--)add(8,c);for(let r=9;r<=14;r++)add(r,8);
  add(14,7);add(14,6);for(let r=13;r>=9;r--)add(r,6);for(let c=5;c>=0;c--)add(8,c);add(7,0);add(6,0)}
const START=[0,13,26,39],SAFE=new Set([0,8,13,21,26,34,39,47]);
const HOME=[[[7,1],[7,2],[7,3],[7,4],[7,5]],[[1,7],[2,7],[3,7],[4,7],[5,7]],[[7,13],[7,12],[7,11],[7,10],[7,9]],[[13,7],[12,7],[11,7],[10,7],[9,7]]];
const BASE=[[1,1],[1,10],[10,10],[10,1]],FIN=[[7,6.2],[6.2,7],[7,7.8],[7.8,7]];
const COL=['#e63946','#21a366','#f2b705','#2f6fdb'],CNAME=['Red','Green','Yellow','Blue'];
const colorsFor=n=>n===2?[0,2]:n===3?[0,1,2]:[0,1,2,3];
const abs=(s,p,r)=>(START[s.col[p]]+r)%52;
function movable(s,p,d){return s.pos[p].map((r,i)=>(r===-1?d===6:r+d<=56)?i:-1).filter(i=>i>=0)}
function cell(s,p,i){const r=s.pos[p][i],c=s.col[p];
  if(r===-1){const [br,bc]=BASE[c];return[br+(i>>1)*2+.5,bc+(i&1)*2+.5]}
  if(r>=56){const [fr,fc]=FIN[c];return[fr+.5,fc+.5]}
  if(r>50){const [hr,hc]=HOME[c][r-51];return[hr+.5,hc+.5]}
  const [tr,tc]=PATH[abs(s,p,r)];return[tr+.5,tc+.5];
}
function after(s,p,i){ // returns {cap,home}
  const r=s.pos[p][i];let cap=0;
  if(r<=50){const a=abs(s,p,r);if(!SAFE.has(a))for(let q=0;q<s.n;q++)if(q!==p)s.pos[q].forEach((rr,j)=>{if(rr>=0&&rr<=50&&abs(s,q,rr)===a){s.pos[q][j]=-1;cap++}})}
  return{cap,home:r===56};
}
const st=document.createElement('style');st.textContent=`
.ld{width:min(94vw,540px);aspect-ratio:1;border-radius:14px;overflow:hidden;box-shadow:0 14px 30px rgba(0,0,0,.45);background:#fff}
.ld svg{width:100%;height:100%;display:block}
.ld .tk{cursor:default}.ld .tk.can{cursor:pointer}
.ld .tk.can circle.o{stroke:#fff;stroke-width:.14;animation:bob .8s ease-in-out infinite alternate}
@keyframes bob{to{transform:translateY(-.15px)}}
.ldbar{display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap}
.die{width:64px;height:64px;border-radius:14px;background:#fff;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:8px;box-shadow:0 4px 0 #bbb,0 8px 16px rgba(0,0,0,.4);border:0}
.die i{width:11px;height:11px;border-radius:50%;background:#1a1024;place-self:center;visibility:hidden}
.die i.v{visibility:visible}
.die.roll{animation:spin .4s ease-out}@keyframes spin{from{transform:rotate(-200deg) scale(.6)}}
.die.can{outline:4px solid var(--y);outline-offset:3px;cursor:pointer}`;
document.head.appendChild(st);
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
let lastRoll='';
window.GAME={
  id:'ludo',name:'Ludo',minP:2,maxP:4,defBots:3,botDelay:700,levels:false,
  rules:['Each player has 4 tokens in their base. Roll a 6 to bring a token out onto your start square.','Move one token by the number you roll. Go once around the board, then up your coloured home column. You need the exact number to finish.','Land on an opponent\'s token to send it back to base, unless it is on a start or star square.','Rolling a 6, capturing, or bringing a token home gives you another roll.','First to bring all 4 tokens home wins.'],
  init(n){const s={n,col:colorsFor(n),pos:Array.from({length:n},()=>[-1,-1,-1,-1]),t:0,die:0,rolls:0,win:-1,msg:''};return s},
  actors(s){return s.win>=0?[]:[s.t]},
  apply(s,p,m){
    if(s.win>=0||p!==s.t||!m)return null;
    if(m.t==='roll'){
      if(s.die)return null;s.die=1+(Math.random()*6|0);s.rolls++;
      if(!movable(s,p,s.die).length){s.msg=`@${p} rolled ${s.die} and can't move.`;s.die=0;s.t=(p+1)%s.n;}
      else s.msg=`@${p} rolled ${s.die}.`;
      return s;
    }
    if(m.t==='move'){
      const i=+m.i;if(!s.die||!movable(s,p,s.die).includes(i))return null;
      const d=s.die,r=s.pos[p][i];s.pos[p][i]=r===-1?0:r+d;
      const a=after(s,p,i);
      s.msg=`@${p} ${r===-1?'brought a token out':'moved '+d}`+(a.cap?` and sent ${a.cap} token${a.cap>1?'s':''} home!`:a.home?' and reached home!':'.');
      if(s.pos[p].every(x=>x===56)){s.win=p;s.die=0;return s}
      if(!(d===6||a.cap||a.home))s.t=(p+1)%s.n;else s.msg+=' Roll again.';
      s.die=0;return s;
    }
    return null;
  },
  result(s){return s.win>=0?{winners:[s.win],text:`@${s.win} brought all 4 tokens home.`}:null},
  status(s,me){const nm=CNAME[s.col[s.t]];return s.t===me?(s.die?'Tap a glowing token to move it.':'Your turn: roll the die.'):`@${s.t} (${nm}) is playing…`},
  bot(s,p){
    if(!s.die)return{t:'roll'};
    const opts=movable(s,p,s.die);let best=-1e9,bi=opts[0];
    for(const i of opts){const c=JSON.parse(JSON.stringify(s));const r=c.pos[p][i];c.pos[p][i]=r===-1?0:r+s.die;const a=after(c,p,i);const nr=c.pos[p][i];
      let v=a.cap*100+(a.home?80:0)+(r===-1?60:0)+(nr<=50&&SAFE.has(abs(c,p,nr))?20:0)+(nr>50?25:0)+nr*.5+Math.random()*3;
      if(nr<=50&&!SAFE.has(abs(c,p,nr))){const ap=abs(c,p,nr);for(let q=0;q<s.n;q++)if(q!==p)for(const rr of c.pos[q])if(rr>=0&&rr<=50){const back=(ap-abs(c,q,rr)+52)%52;if(back>=1&&back<=6)v-=30}}
      if(v>best){best=v;bi=i}}
    return{t:'move',i:bi};
  },
  render(c){
    const s=c.s;let g='';
    for(let k=0;k<4;k++){const [br,bc]=[[0,0],[0,9],[9,9],[9,0]][k];
      g+=`<rect x="${bc}" y="${br}" width="6" height="6" fill="${COL[k]}"/><rect x="${bc+.7}" y="${br+.7}" width="4.6" height="4.6" rx=".6" fill="#fff"/>`;
      for(let i=0;i<4;i++)g+=`<circle cx="${BASE[k][1]+(i&1)*2+.5}" cy="${BASE[k][0]+(i>>1)*2+.5}" r=".62" fill="${COL[k]}" opacity=".25"/>`}
    PATH.forEach(([r,cc],i)=>{const k=START.indexOf(i);g+=`<rect x="${cc}" y="${r}" width="1" height="1" fill="${k>=0?COL[k]:'#fff'}" stroke="#bbb" stroke-width=".04"/>`;if(SAFE.has(i)&&k<0)g+=`<text x="${cc+.5}" y="${r+.72}" font-size=".7" text-anchor="middle" fill="#bbb">★</text>`});
    HOME.forEach((h,k)=>h.forEach(([r,cc])=>{g+=`<rect x="${cc}" y="${r}" width="1" height="1" fill="${COL[k]}" stroke="#fff" stroke-width=".04"/>`}));
    g+=`<polygon points="6,6 7.5,7.5 6,9" fill="${COL[0]}"/><polygon points="6,6 9,6 7.5,7.5" fill="${COL[1]}"/><polygon points="9,6 9,9 7.5,7.5" fill="${COL[2]}"/><polygon points="6,9 9,9 7.5,7.5" fill="${COL[3]}"/>`;
    const can=c.my&&s.die?new Set(movable(s,s.t,s.die)):new Set();
    const spots={};
    for(let p=0;p<s.n;p++)for(let i=0;i<4;i++){const [y,x]=cell(s,p,i);const k=y.toFixed(1)+','+x.toFixed(1);spots[k]=(spots[k]||0)+1;
      const off=s.pos[p][i]>=0?(spots[k]-1)*.18:0;const cl=COL[s.col[p]&3]||'#888';const mine=p===s.t&&can.has(i);
      g+=`<g class="tk ${mine?'can':''}" data-i="${i}" data-p="${p}"><circle cx="${x+off}" cy="${y+off}" r=".42" fill="#00000055" transform="translate(.05 .08)"/><circle class="o" cx="${x+off}" cy="${y+off}" r=".4" fill="${cl}" stroke="#1a1024" stroke-width=".07"/><circle cx="${x+off}" cy="${y+off}" r=".18" fill="#fff" opacity=".6"/></g>`}
    c.el.innerHTML=`<div class="ld"><svg viewBox="0 0 15 15" role="img" aria-label="${T('Ludo board')}">${g}</svg></div>`;
    c.el.querySelector('svg').onclick=e=>{const t=e.target.closest('.tk.can');if(t&&c.my)c.send({t:'move',i:+t.dataset.i})};
    const d=s.die,rk=c.gid+':'+s.rolls;const anim=s.die&&rk!==lastRoll;lastRoll=rk;
    const face=d||((s.msg.match(/rolled (\d)/)||[])[1]|0);
    c.ctl.innerHTML=`<div class="ldbar"><div class="chips">${[...Array(s.n).keys()].map(p=>`<span class="chip ${c.acts.includes(p)?'on':''}"><span class="dot" style="background:${COL[s.col[p]]}"></span>${c.esc(c.names[p])} · ${s.pos[p].filter(x=>x===56).length}/4</span>`).join('')}</div>
      <button class="die ${anim?'roll':''} ${c.my&&!d?'can':''}" id="ldDie" aria-label="${c.my&&!d?T('Roll the die'):face?T('Die showing {n}',{n:face}):T('Die')}">${[...Array(9).keys()].map(k=>`<i class="${(PIPS[face]||[]).includes(k)?'v':''}"></i>`).join('')}</button></div>`;
    document.getElementById('ldDie').onclick=()=>{if(c.my&&!s.die)c.send({t:'roll'})};
  }
};
})();
