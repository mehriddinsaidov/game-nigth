(()=>{
const T=(s,v)=>window.T?window.T(s,v):s;
/* Russian draughts: 8x8, men capture backwards too, flying kings, captures are mandatory and chain. */
const DIRS=[[-1,-1],[-1,1],[1,-1],[1,1]];
const inb=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
const own=(ch,p)=>p===0?(ch==='w'||ch==='W'):(ch==='b'||ch==='B');
const isK=ch=>ch==='W'||ch==='B';
function caps(b,p,king,capt,path,out){
  const cur=path[path.length-1],r0=cur>>3,c0=cur&7;let any=false;
  for(const [dr,dc] of DIRS){
    if(king){
      let r=r0+dr,c=c0+dc;
      while(inb(r,c)&&b[r*8+c]==='.'){r+=dr;c+=dc}
      if(!inb(r,c))continue;const q=r*8+c;
      if(!own(b[q],1-p)||capt.includes(q))continue;
      let r2=r+dr,c2=c+dc;const lands=[];
      while(inb(r2,c2)&&b[r2*8+c2]==='.'){lands.push(r2*8+c2);r2+=dr;c2+=dc}
      if(!lands.length)continue;any=true;
      const subs=lands.map(l=>{const o=[];caps(b,p,true,[...capt,q],[...path,l],o);return o});
      const cont=subs.filter(o=>o.some(m=>m.capt.length>capt.length+1));
      for(const o of (cont.length?cont:subs))out.push(...o);
    }else{
      const r=r0+dr,c=c0+dc,r2=r0+2*dr,c2=c0+2*dc;
      if(!inb(r2,c2))continue;const q=r*8+c,l=r2*8+c2;
      if(!own(b[q],1-p)||capt.includes(q)||b[l]!=='.')continue;
      any=true;const prom=(p===0&&r2===0)||(p===1&&r2===7);
      caps(b,p,prom,[...capt,q],[...path,l],out);
    }
  }
  if(!any&&capt.length)out.push({path,capt,king});
}
function gen(bs,p){
  const b=[...bs],out=[];
  for(let i=0;i<64;i++)if(own(b[i],p)){const bb=b.slice();bb[i]='.';caps(bb,p,isK(b[i]),[],[i],out)}
  if(out.length)return out;
  for(let i=0;i<64;i++)if(own(b[i],p)){
    const r0=i>>3,c0=i&7,k=isK(b[i]);
    for(const [dr,dc] of DIRS){
      if(!k&&dr!==(p===0?-1:1))continue;
      let r=r0+dr,c=c0+dc;
      while(inb(r,c)&&b[r*8+c]==='.'){out.push({path:[i,r*8+c],capt:[],king:k});if(!k)break;r+=dr;c+=dc}
    }
  }
  return out;
}
function doMove(bs,p,m){
  const b=[...bs],f=m.path[0],t=m.path[m.path.length-1],ch=b[f];b[f]='.';
  for(const q of m.capt)b[q]='.';
  const r=t>>3;const king=isK(ch)||m.king||(p===0&&r===0)||(p===1&&r===7);
  b[t]=p===0?(king?'W':'w'):(king?'B':'b');return b.join('');
}
function evalB(bs,p){let s=0;for(let i=0;i<64;i++){const ch=bs[i];if(ch==='.')continue;const r=i>>3,c=i&7;
  let v=isK(ch)?320:100;if(!isK(ch))v+=(ch==='w'?7-r:r)*5;if(c>1&&c<6&&r>1&&r<6)v+=6;
  s+=own(ch,p)?v:-v}return s}
function ab(bs,p,d,a,z){
  const ms=gen(bs,p);if(!ms.length)return -100000-d;
  if(d<=0&&!ms[0].capt.length)return evalB(bs,p);
  if(d<=-4)return evalB(bs,p);
  ms.sort((x,y)=>y.capt.length-x.capt.length);
  let best=-1e9;
  for(const m of ms){const v=-ab(doMove(bs,p,m),1-p,d-1,-z,-a);if(v>best)best=v;if(v>a)a=v;if(a>=z)break}
  return best;
}
const init=()=>{let b='';for(let r=0;r<8;r++)for(let c=0;c<8;c++)b+=(r+c)%2===1?(r<3?'b':r>4?'w':'.'):'.';return b};
const st=document.createElement('style');st.textContent=`
.ck{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));width:min(94vw,520px);aspect-ratio:1;border:8px solid #5a3a1c;border-radius:10px;box-shadow:0 14px 30px rgba(0,0,0,.45)}
.ck button{border:0;padding:0;position:relative;display:grid;place-items:center;background:#f0d9b5}
.ck button.d{background:#8a5a33}
.ck button.lm{box-shadow:inset 0 0 0 100px rgba(242,183,5,.28)}
.ck button.sel{box-shadow:inset 0 0 0 4px #fff}
.ck button.dest::after{content:"";width:30%;height:30%;border-radius:50%;background:rgba(255,255,255,.55)}
.ck .pc{width:78%;height:78%;border-radius:50%;display:grid;place-items:center;font:400 clamp(14px,4vw,26px)/1 var(--fb,Nunito,sans-serif)}
.ck .pw{background:radial-gradient(circle at 35% 30%,#fff,#e9e2d4 55%,#b8ad97);box-shadow:0 3px 0 #8f846d;color:#8a5a33}
.ck .pb{background:radial-gradient(circle at 35% 30%,#5b5b5b,#262626 55%,#0d0d0d);box-shadow:0 3px 0 #000;color:#f2b705}
.ck .mv .pc{outline:3px solid var(--y);outline-offset:2px}
.ck .cap{opacity:.35}`;
document.head.appendChild(st);
let sel=-1,selKey='';
window.GAME={
  id:'checkers',name:'Checkers',minP:2,maxP:2,sides:['White (first)','Black (second)'],levels:true,botDelay:600,
  rules:['Russian draughts on the dark squares. White moves first.','Men move one square diagonally forward. Kings fly any distance along a diagonal.','Captures are mandatory, can go backwards, and chain: keep jumping while you can. A man that reaches the far row becomes a king, even in the middle of a capture.','You win when your opponent has no pieces or no legal moves. 40 moves in a row with only kings and no captures is a draw.'],
  init(){return{b:init(),t:0,quiet:0,last:[],msg:''}},
  actors(s){return gen(s.b,s.t).length&&s.quiet<40?[s.t]:[]},
  apply(s,p,m){
    if(p!==s.t||!m||!Array.isArray(m.path))return null;
    const ms=gen(s.b,p),key=m.path.join('-');
    const f=+m.path[0],t=+m.path[m.path.length-1];
    const mv=ms.find(x=>x.path.join('-')===key)||ms.filter(x=>x.path[0]===f&&x.path[x.path.length-1]===t).sort((a,b)=>b.capt.length-a.capt.length)[0];
    if(!mv)return null;
    const man=!isK(s.b[f]);
    s.b=doMove(s.b,p,mv);s.quiet=mv.capt.length||man?0:s.quiet+1;s.last=mv.path;s.t=1-p;
    s.msg=mv.capt.length?`@${p} captured ${mv.capt.length} piece${mv.capt.length>1?'s':''}.`:'';
    return s;
  },
  result(s){if(s.quiet>=40)return{winners:[],draw:true,text:'40 moves without a capture.'};if(!gen(s.b,s.t).length)return{winners:[1-s.t],text:[...s.b].some(ch=>own(ch,s.t))?'No legal moves left.':'All pieces captured.'};return null},
  status(s,me){const must=gen(s.b,s.t)[0];return s.t===me?(must&&must.capt.length?'Your turn: you must capture.':'Your turn.'):`@${s.t} is thinking…`},
  bot(s,p,lv){
    const ms=gen(s.b,p);if(lv==='easy'&&Math.random()<.4)return{path:ms[Math.random()*ms.length|0].path};
    const d=lv==='easy'?1:lv==='normal'?3:5;
    let best=-1e9,cand=[];
    for(const m of ms){const v=-ab(doMove(s.b,p,m),1-p,d,-1e9,1e9)+Math.random()*3;if(v>best){best=v;cand=[m]}}
    return{path:cand[0].path};
  },
  render(c){
    const s=c.s,flip=c.me===1,ms=c.my?gen(s.b,s.t):[];
    const key=c.gid+':'+s.last.join('-')+':'+s.t;if(key!==selKey){selKey=key;sel=-1}
    const from=new Set(ms.map(m=>m.path[0])),dests=new Set(ms.filter(m=>m.path[0]===sel).map(m=>m.path[m.path.length-1]));
    let h='';
    for(let k=0;k<64;k++){const i=flip?63-k:k,ch=s.b[i],r=i>>3,cc=i&7,dark=(r+cc)%2===1;
      const pc=ch==='.'?'':`<span class="pc ${own(ch,0)?'pw':'pb'}">${isK(ch)?'♛':''}</span>`;
      h+=`<button data-i="${i}" class="${dark?'d':''} ${s.last.includes(i)?'lm':''} ${sel===i?'sel':''} ${dests.has(i)?'dest':''} ${from.has(i)?'mv':''}" aria-label="${'abcdefgh'[cc]}${8-r}${ch==='.'?'':' '+T(own(ch,0)?'white':'black')}${isK(ch)?' '+T('king§draughts'):''}">${pc}</button>`}
    c.el.innerHTML=`<div class="ck">${h}</div>`;
    c.el.firstChild.onclick=e=>{const b=e.target.closest('[data-i]');if(!b||!c.my)return;const i=+b.dataset.i;
      if(dests.has(i)){const m=ms.filter(x=>x.path[0]===sel&&x.path[x.path.length-1]===i).sort((a,b)=>b.capt.length-a.capt.length)[0];sel=-1;c.send({path:m.path});return}
      sel=from.has(i)?i:-1;c.el.innerHTML='';GAME.render(c)};
    const cnt=p=>[...s.b].filter(ch=>own(ch,p)).length;
    c.ctl.innerHTML=`<div class="chips">${[0,1].map(i=>`<span class="chip ${c.acts.includes(i)?'on':''}"><span class="dot" style="background:${i?'#222':'#f3ecdf'}"></span>${c.esc(c.names[i])} · ${cnt(i)}</span>`).join('')}</div>`;
  }
};
})();
