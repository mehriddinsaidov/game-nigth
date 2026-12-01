(()=>{
const T=(s,v)=>window.T?window.T(s,v):s;
const KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],KG=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const BD=[[-1,-1],[-1,1],[1,-1],[1,1]],RD=[[-1,0],[1,0],[0,-1],[0,1]];
const side=ch=>ch==='.'?-1:ch<'a'?0:1;
const inb=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
const START='rnbqkbnrpppppppp'+'.'.repeat(32)+'PPPPPPPPRNBQKBNR';
function attacked(b,sq,by){
  const r=sq>>3,c=sq&7,up=by===0;
  const pr=r+(up?1:-1);for(const dc of [-1,1]){const cc=c+dc;if(inb(pr,cc)&&b[pr*8+cc]===(up?'P':'p'))return true}
  for(const [dr,dc] of KN){const rr=r+dr,cc=c+dc;if(inb(rr,cc)&&b[rr*8+cc]===(up?'N':'n'))return true}
  for(const [dr,dc] of KG){const rr=r+dr,cc=c+dc;if(inb(rr,cc)&&b[rr*8+cc]===(up?'K':'k'))return true}
  for(const [dirs,a,q] of [[BD,up?'B':'b',up?'Q':'q'],[RD,up?'R':'r',up?'Q':'q']])
    for(const [dr,dc] of dirs){let rr=r+dr,cc=c+dc;while(inb(rr,cc)){const ch=b[rr*8+cc];if(ch!=='.'){if(ch===a||ch===q)return true;break}rr+=dr;cc+=dc}}
  return false;
}
function pseudo(P){
  const b=P.b,t=P.t,out=[];
  for(let i=0;i<64;i++){
    const ch=b[i];if(side(ch)!==t)continue;
    const r=i>>3,c=i&7,ty=ch.toLowerCase();
    if(ty==='p'){
      const d=t===0?-1:1,sr=t===0?6:1,pr=t===0?0:7,add=(to,x)=>{if((to>>3)===pr)for(const p of 'qrbn')out.push({f:i,t:to,p,...x});else out.push({f:i,t:to,...x})};
      const one=i+d*8;
      if(inb(r+d,c)&&b[one]==='.'){add(one,{});if(r===sr&&b[one+d*8]==='.')out.push({f:i,t:one+d*8,dbl:1})}
      for(const dc of [-1,1]){const cc=c+dc;if(!inb(r+d,cc))continue;const to=(r+d)*8+cc;
        if(b[to]!=='.'&&side(b[to])===1-t)add(to,{});else if(to===P.ep)out.push({f:i,t:to,ep:1})}
    }else if(ty==='n'||ty==='k'){
      for(const [dr,dc] of ty==='n'?KN:KG){const rr=r+dr,cc=c+dc;if(!inb(rr,cc))continue;const to=rr*8+cc;if(side(b[to])!==t)out.push({f:i,t:to})}
    }else{
      const dirs=ty==='b'?BD:ty==='r'?RD:[...BD,...RD];
      for(const [dr,dc] of dirs){let rr=r+dr,cc=c+dc;while(inb(rr,cc)){const to=rr*8+cc,s=side(b[to]);if(s===t)break;out.push({f:i,t:to});if(s>=0)break;rr+=dr;cc+=dc}}
    }
  }
  const k=t===0?60:4,K=t===0?'K':'k',R=t===0?'R':'r',o=1-t;
  if(b[k]===K&&!attacked(b,k,o)){
    if(P.cs.includes(t===0?'K':'k')&&b[k+1]==='.'&&b[k+2]==='.'&&b[k+3]===R&&!attacked(b,k+1,o)&&!attacked(b,k+2,o))out.push({f:k,t:k+2,cas:1});
    if(P.cs.includes(t===0?'Q':'q')&&b[k-1]==='.'&&b[k-2]==='.'&&b[k-3]==='.'&&b[k-4]===R&&!attacked(b,k-1,o)&&!attacked(b,k-2,o))out.push({f:k,t:k-2,cas:1});
  }
  return out;
}
const RIGHTS={60:'KQ',63:'K',56:'Q',4:'kq',7:'k',0:'q'};
function make(P,m){
  const b=P.b.slice(),ch=b[m.f],cap=b[m.t];
  b[m.t]=ch;b[m.f]='.';
  if(m.ep)b[(m.f&~7)|(m.t&7)]='.';
  if(m.p)b[m.t]=P.t===0?m.p.toUpperCase():m.p;
  if(m.cas){if(m.t>m.f){b[m.f+1]=b[m.f+3];b[m.f+3]='.'}else{b[m.f-1]=b[m.f-4];b[m.f-4]='.'}}
  let cs=P.cs;for(const sq of [m.f,m.t])if(RIGHTS[sq])for(const x of RIGHTS[sq])cs=cs.replace(x,'');
  const pawn=ch==='P'||ch==='p';
  return{b,t:1-P.t,cs,ep:m.dbl?(m.f+m.t)/2:-1,hm:pawn||cap!=='.'||m.ep?0:P.hm+1,cap:cap!=='.'||!!m.ep};
}
const kingSq=(b,t)=>b.indexOf(t===0?'K':'k');
function legal(P){return pseudo(P).filter(m=>{const N=make(P,m);return !attacked(N.b,kingSq(N.b,P.t),N.t)})}
const inCheck=P=>attacked(P.b,kingSq(P.b,P.t),1-P.t);
/* ---- evaluation ---- */
const VAL={p:100,n:320,b:330,r:500,q:900,k:0};
const PST={
 p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
 n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
 b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
 r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
 q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
 k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]};
function evalP(P){let s=0,mat=0;for(let i=0;i<64;i++){const ch=P.b[i];if(ch==='.')continue;const w=ch<'a',ty=ch.toLowerCase(),idx=w?i:(7-(i>>3))*8+(i&7);const v=VAL[ty]+(ty==='k'?0:PST[ty][idx]);s+=w?v:-v;if(ty!=='p'&&ty!=='k')mat+=VAL[ty]}
  const end=mat<=1300,wk=P.b.indexOf('K'),bk=P.b.indexOf('k');
  if(!end){s+=PST.k[wk]-PST.k[(7-(bk>>3))*8+(bk&7)]}
  else{const cd=i=>Math.max(3-(i>>3),(i>>3)-4)+Math.max(3-(i&7),(i&7)-4),dist=Math.max(Math.abs((wk>>3)-(bk>>3)),Math.abs((wk&7)-(bk&7)));
    if(s>200)s+=cd(bk)*12-dist*4;else if(s<-200)s-=cd(wk)*12-dist*4;else s+=(cd(bk)-cd(wk))*6}
  return P.t===0?s:-s}
const mvv=(P,m)=>(P.b[m.t]!=='.'?VAL[P.b[m.t].toLowerCase()]*10-VAL[P.b[m.f].toLowerCase()]:0)+(m.p?800:0);
function qs(P,a,z,d){const sp=evalP(P);if(sp>=z||d<=0)return sp;if(sp>a)a=sp;
  const ms=pseudo(P).filter(m=>P.b[m.t]!=='.'||m.p).sort((x,y)=>mvv(P,y)-mvv(P,x));
  for(const m of ms){const N=make(P,m);if(attacked(N.b,kingSq(N.b,P.t),N.t))continue;const v=-qs(N,-z,-a,d-1);if(v>=z)return v;if(v>a)a=v}
  return a}
function search(P,d,a,z,ply){
  if(d<=0)return qs(P,a,z,4);
  const ms=legal(P);if(!ms.length)return inCheck(P)?-100000+ply:0;
  ms.sort((x,y)=>mvv(P,y)-mvv(P,x));
  let best=-1e9;for(const m of ms){const v=-search(make(P,m),d-1,-z,-a,ply+1);if(v>best)best=v;if(v>a)a=v;if(a>=z)break}
  return best}
/* ---- game state helpers ---- */
const toP=s=>({b:[...s.b],t:s.t,cs:s.cs,ep:s.ep,hm:s.hm});
const key=s=>s.b+s.t+s.cs+s.ep;
function material(b){const pcs=[...b].filter(ch=>ch!=='.'&&ch.toLowerCase()!=='k');if(!pcs.length)return true;if(pcs.length===1&&'nbNB'.includes(pcs[0]))return true;return false}
function outcome(s){
  const P=toP(s),ms=legal(P);
  if(!ms.length)return inCheck(P)?{winners:[1-s.t],text:'Checkmate!'}:{winners:[],draw:true,text:'Stalemate: no legal moves.'};
  if(s.hm>=100)return{winners:[],draw:true,text:'50 moves without a capture or pawn move.'};
  if(material(s.b))return{winners:[],draw:true,text:'Not enough pieces left to checkmate.'};
  if(s.rep.filter(k=>k===key(s)).length>=3)return{winners:[],draw:true,text:'The same position came up three times.'};
  return null;
}
const sqn=i=>'abcdefgh'[i&7]+(8-(i>>3));
const GL={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'},PN={q:'queen',r:'rook',b:'bishop',n:'knight',k:'king',p:'pawn'};
const st=document.createElement('style');st.textContent=`
.cb{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));width:min(94vw,520px);aspect-ratio:1;border:8px solid #3b2650;border-radius:10px;box-shadow:0 14px 30px rgba(0,0,0,.45)}
.cb button{border:0;padding:0;position:relative;display:grid;place-items:center;background:#eedfc5;font:clamp(26px,8.6vw,50px)/1 "Segoe UI Symbol","Noto Sans Symbols2","DejaVu Sans",serif}
.cb button.d{background:#9a6fb0}
.cb button.lm{box-shadow:inset 0 0 0 100px rgba(242,183,5,.35)}
.cb button.sel{box-shadow:inset 0 0 0 4px #fff}
.cb button.chk{box-shadow:inset 0 0 22px 6px #e63946}
.cb button.dest::after{content:"";position:absolute;width:28%;height:28%;border-radius:50%;background:rgba(30,10,40,.4)}
.cb button.dest.cap::after{width:86%;height:86%;background:none;border:5px solid rgba(30,10,40,.4)}
.cb .w{color:#fff;text-shadow:0 0 2px #000,0 0 2px #000,0 2px 2px rgba(0,0,0,.6)}
.cb .bk{color:#1a1024;text-shadow:0 0 2px rgba(255,255,255,.5)}
.cb .crd{position:absolute;font:700 10px/1 var(--fb,Nunito,sans-serif);opacity:.7;color:#2a1537}
.cb .crd.f{right:3px;bottom:2px}.cb .crd.rk{left:3px;top:2px}`;
document.head.appendChild(st);
let sel=-1,selKey='';
window.GAME={
  id:'chess',name:'Chess',minP:2,maxP:2,sides:['White (first)','Black (second)'],levels:true,botDelay:300,
  rules:['Standard chess rules: castling, en passant and pawn promotion are all included.','Tap a piece to see where it can move, then tap the square.','Checkmate wins. Stalemate, 50 moves without a capture or pawn move, threefold repetition and too little material are draws.'],
  init(){return{b:START,t:0,cs:'KQkq',ep:-1,hm:0,last:[],rep:[],msg:''}},
  actors(s){return outcome(s)?[]:[s.t]},
  apply(s,p,m){
    if(p!==s.t||!m)return null;const P=toP(s);
    const mv=legal(P).find(x=>x.f===+m.f&&x.t===+m.t&&(!x.p||x.p===(m.p||'q')));if(!mv)return null;
    const ch=s.b[mv.f],capt=s.b[mv.t]!=='.'?s.b[mv.t]:mv.ep?'p':'';
    const N=make(P,mv);s.b=N.b.join('');s.t=N.t;s.cs=N.cs;s.ep=N.ep;s.hm=N.hm;s.last=[mv.f,mv.t];
    s.rep=[...s.rep.slice(-99),key(s)];
    const chk=inCheck(toP(s));
    s.msg=`@${p}: ${PN[ch.toLowerCase()]} ${sqn(mv.f)}→${sqn(mv.t)}`+(capt?` takes ${PN[capt.toLowerCase()]}`:'')+(mv.cas?' (castled)':'')+(mv.p?`, promoted to ${PN[mv.p]}`:'')+(chk?'. Check!':'.');
    return s;
  },
  result:outcome,
  status(s,me){const chk=inCheck(toP(s));return s.t===me?(chk?'Your move. You are in check!':'Your move.'):`@${s.t} is thinking…`},
  bot(s,p,lv){
    const P=toP(s),ms=legal(P);
    if(lv==='easy'&&Math.random()<.35){const m=ms[Math.random()*ms.length|0];return{f:m.f,t:m.t,p:m.p}}
    const d=lv==='easy'?1:lv==='normal'?3:4;
    ms.sort((x,y)=>mvv(P,y)-mvv(P,x));
    let best=-1e9,bm=ms[0];
    for(const m of ms){const N=make(P,m);const nz=lv==='hard'?4:12;let v=-search(N,d-1,-1e9,-(best-nz-1),1)+Math.random()*nz;
      const k=N.b.join('')+N.t+N.cs+N.ep;if(s.rep.includes(k)&&v>-150)v-=60;
      if(v>best){best=v;bm=m}}
    return{f:bm.f,t:bm.t,p:bm.p};
  },
  render(c){
    const s=c.s,flip=c.me===1,P=toP(s),ms=c.my?legal(P):[];
    const k=c.gid+':'+s.rep.length;if(k!==selKey){selKey=k;sel=-1}
    const from=new Set(ms.map(m=>m.f)),dests=new Set(ms.filter(m=>m.f===sel).map(m=>m.t));
    const chk=inCheck(P)?kingSq(P.b,s.t):-1;
    let h='';
    for(let x=0;x<64;x++){const i=flip?63-x:x,ch=s.b[i],r=i>>3,cc=i&7;
      const g=ch==='.'?'':`<span class="${ch<'a'?'w':'bk'}">${GL[ch.toLowerCase()]||''}︎</span>`;
      const crd=((flip?r===0:r===7)?`<span class="crd f">${'abcdefgh'[cc]}</span>`:'')+((flip?cc===7:cc===0)?`<span class="crd rk">${8-r}</span>`:'');
      h+=`<button data-i="${i}" class="${(r+cc)%2?'d':''} ${s.last.includes(i)?'lm':''} ${sel===i?'sel':''} ${dests.has(i)?'dest':''} ${dests.has(i)&&ch!=='.'?'cap':''} ${i===chk?'chk':''}" aria-label="${sqn(i)}${ch==='.'?'':` ${T(PN[ch.toLowerCase()]||'')} (${T(ch<'a'?'white':'black')})`}">${g}${crd}</button>`}
    c.el.innerHTML=`<div class="cb">${h}</div>`;
    c.el.firstChild.onclick=async e=>{const b=e.target.closest('[data-i]');if(!b||!c.my)return;const i=+b.dataset.i;
      if(dests.has(i)){const f=sel;sel=-1;let p;
        if(ms.some(m=>m.f===f&&m.t===i&&m.p)){p=await c.ask(T('Promote pawn to…'),'',[{label:T('Queen'),val:'q',hot:1},{label:T('Rook'),val:'r'},{label:T('Bishop'),val:'b'},{label:T('Knight'),val:'n'}]);if(!p)return GAME.render(c)}
        c.send({f,t:i,p});return}
      sel=from.has(i)&&sel!==i?i:-1;GAME.render(c)};
    c.ctl.innerHTML=`<div class="chips">${[0,1].map(i=>`<span class="chip ${c.acts.includes(i)?'on':''}"><span class="dot" style="background:${i?'#1a1024':'#fff'};border:1px solid #888"></span>${c.esc(c.names[i])}</span>`).join('')}</div>`;
  },
  _test:{legal,make,pseudo,search,toP,evalP,qs}
};
})();
