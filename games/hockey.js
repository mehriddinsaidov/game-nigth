/* Air Hockey: real-time, two players. Seat 0 (the host, or you against the computer) runs the physics and sends a
   'tick' every frame with its mallet target; seat 1 only sends its mallet target. Each player sees their own goal at
   the bottom. Table units: width 1, height H. Seat 0 defends the bottom goal, seat 1 the top. */
(()=>{
const T=(s,v)=>window.T?window.T(s,v):String(s).replace(/\{(\w+)\}/g,(m,k)=>v&&k in v?v[k]:m);
const H=1.7,RP=.042,RM=.07,GW=.17,MAXP=3.2,MALLET=5,E_WALL=.9,E_HIT=.95,FRIC=.72,SERVE=900,START=1500;
const SEAT=['#e63946','#2f6fdb'];
const BOT={easy:{spd:1.4,react:.35,err:.09},normal:{spd:2.3,react:.2,err:.05},hard:{spd:3.4,react:.08,err:.02}};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const half=(p,x,y)=>[clamp(x,RM,1-RM),p===0?clamp(y,H/2+RM,H-RM):clamp(y,RM,H/2-RM)];

function face(s,serveTo){ // puck back on the table; serveTo: seat whose half gets it, or -1 for centre
  s.pk={x:.5,y:serveTo<0?H/2:serveTo===0?H*.75:H*.25,vx:0,vy:0};
}
function step(s,dt){
  const P=s.pk;
  // mallets slide towards their targets, no faster than MALLET
  for(let i=0;i<2;i++){const M=s.m[i],[tx,ty]=half(i,M.tx,M.ty),dx=tx-M.x,dy=ty-M.y,d=Math.hypot(dx,dy),mx=MALLET*dt,k=d>mx?mx/d:1;
    M.vx=dx*k/dt;M.vy=dy*k/dt;M.x+=dx*k;M.y+=dy*k}
  if(s.now<s.wait)return;
  P.x+=P.vx*dt;P.y+=P.vy*dt;
  const f=Math.pow(FRIC,dt);P.vx*=f;P.vy*=f;
  for(let i=0;i<2;i++){const M=s.m[i],dx=P.x-M.x,dy=P.y-M.y,d=Math.hypot(dx,dy)||1e-6;
    if(d<RP+RM){const nx=dx/d,ny=dy/d;P.x=M.x+nx*(RP+RM);P.y=M.y+ny*(RP+RM);
      const rvx=P.vx-M.vx,rvy=P.vy-M.vy,vn=rvx*nx+rvy*ny;
      if(vn<0){P.vx-=(1+E_HIT)*vn*nx;P.vy-=(1+E_HIT)*vn*ny}
      s.hit=s.now}}
  const sp=Math.hypot(P.vx,P.vy);if(sp>MAXP){P.vx*=MAXP/sp;P.vy*=MAXP/sp}
  if(P.x<RP){P.x=RP;P.vx=Math.abs(P.vx)*E_WALL}else if(P.x>1-RP){P.x=1-RP;P.vx=-Math.abs(P.vx)*E_WALL}
  const mouth=Math.abs(P.x-.5)<GW-RP*.3;
  if(P.y<RP&&!mouth){P.y=RP;P.vy=Math.abs(P.vy)*E_WALL}
  if(P.y>H-RP&&!mouth){P.y=H-RP;P.vy=-Math.abs(P.vy)*E_WALL}
  if(P.y<-RP||P.y>H+RP){ // goal
    const by=P.y<0?0:1;s.sc[by]++;s.last=by;s.goalAt=s.now;
    if(s.sc[by]>=s.goal){s.over=true;return}
    face(s,1-by);s.wait=s.now+SERVE;
  }
}

function botTarget(s,p,lv){
  const B=BOT[lv]||BOT.normal,P=s.pk,M=s.m[p],own=p===1?0:H,dir=p===1?1:-1; // dir: towards the rival goal
  const inMine=p===1?P.y<=H/2+RP:P.y>=H/2-RP,coming=(P.vy*dir)<0;
  // aim a little off the puck so the hit sends it towards the rival goal
  const gx=.5+((s.now/997|0)%3-1)*.08,gy=p===1?H+.1:-.1;
  let tx,ty;
  if(inMine&&(!coming||Math.abs(P.vy)<1.2)){
    const ax=P.x-gx,ay=P.y-gy,al=Math.hypot(ax,ay)||1;
    tx=P.x+ax/al*(RP+RM*.6)-ax/al*.12;ty=P.y+ay/al*(RP+RM*.6)-ay/al*.12; // strike through the puck
    const wall=Math.abs(P.y-(p===1?0:H))<RM+RP+.03,dd=Math.hypot(M.x-P.x,M.y-P.y),slow=Math.hypot(P.vx,P.vy)<.35;
    if((dd<RP+RM+.025&&s.now-s.hit<220)||(dd<RP+RM+.008&&slow)){tx=.5+(M.x-.5)*.5;ty=own+dir*.25} // just hit it, or pinning it: pull back, then strike again
    else if(!wall&&(M.y-P.y)*dir>0){tx=P.x+(P.x<.5?.12:-.12);ty=P.y-dir*.1} // behind the puck: get round it first
  }else{
    const lead=Math.abs(P.vy)>.05?clamp((own+dir*.18-P.y)/P.vy,0,.6)*B.react*2:0;
    tx=clamp(P.x+P.vx*lead,.5-GW-.05,.5+GW+.05)*.75+.5*.25;ty=own+dir*.2;
  }
  tx+=(((s.now/313|0)*7919+p)%100/100-.5)*B.err*2;
  // the computer's hand is slower than yours
  const dx=tx-M.x,dy=ty-M.y,d=Math.hypot(dx,dy),mx=B.spd*.06,k=d>mx?mx/d:1;
  return[M.x+dx*k,M.y+dy*k];
}

const st=document.createElement('style');st.textContent=`
.ah{display:grid;gap:10px;justify-items:center;width:100%}
.ah canvas{display:block;border-radius:26px;box-shadow:0 0 0 8px #0a2c21,0 0 0 9px rgba(255,255,255,.08),0 20px 44px rgba(0,0,0,.5);touch-action:none;cursor:none;background:#f3f8f5}
.ah .sc{display:flex;gap:10px;align-items:center;font:800 26px var(--fd,system-ui);color:#fff}
.ah .sc span{display:inline-flex;align-items:center;gap:8px;padding:4px 14px;border-radius:999px;background:var(--glass,rgba(255,255,255,.06));border:1px solid var(--line,rgba(255,255,255,.12))}
.ah .sc small{font:600 13px var(--fb,system-ui);color:var(--mute,#a8c3b6);max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ah .tip{margin:0;color:var(--mute,#a8c3b6);font-size:13px;text-align:center}`;
document.head.appendChild(st);

/* ---------- page side ---------- */
let cur=null,raf=0,got=0,keys={},aim=null,sentAt=0,lastFrame=0;
const view=c=>c.me===1; // seat 1 sees the table turned round
function toTable(c,cv,ex,ey){const r=cv.getBoundingClientRect();let x=(ex-r.left)/r.width,y=(ey-r.top)/r.height*H;if(view(c)){x=1-x;y=H-y}return[x,y]}
document.addEventListener('keydown',e=>{const k={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',a:'l',d:'r',w:'u',s:'d',A:'l',D:'r',W:'u',S:'d'}[e.key];
  if(!k||!cur)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
  if(document.querySelector('.nsh,.veil.show')||!cur.el.isConnected)return;e.preventDefault();keys[k]=true});
document.addEventListener('keyup',e=>{const k={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',a:'l',d:'r',w:'u',s:'d',A:'l',D:'r',W:'u',S:'d'}[e.key];if(k)keys[k]=false});
addEventListener('blur',()=>{keys={}});

function frame(t){
  raf=-1; // a render during this frame must not start a second loop
  const c=cur;if(!c||!c.el.isConnected){raf=0;return}
  const cv=c.el.querySelector('canvas');if(!cv){raf=0;return}
  const dt=Math.min(.05,lastFrame?(t-lastFrame)/1000:0);lastFrame=t;
  const s=c.s,me=c.me,over=!!s.over;
  if(aim&&!over){ // keyboard moves the aim point
    const kx=(keys.r?1:0)-(keys.l?1:0),ky=(keys.d?1:0)-(keys.u?1:0),f=view(c)?-1:1;
    if(kx||ky){const v=2.6*dt;aim=half(me,aim[0]+kx*v*f,aim[1]+ky*v*f)}
  }
  if(c.my&&aim&&!over){
    if(me===0){c.send('t:'+aim[0].toFixed(4)+':'+aim[1].toFixed(4))}        // host: physics step + my aim
    else if(performance.now()-sentAt>66){sentAt=performance.now();c.send('m:'+aim[0].toFixed(4)+':'+aim[1].toFixed(4))}
  }else if(me===0&&!over&&c.my){c.send('t')}
  paint(c,cur.s,cv);
  raf=cur.s.over?0:requestAnimationFrame(frame);
}
function paint(c,s,cv){
  const dpr=devicePixelRatio||1,W=cv.clientWidth,Hp=cv.clientHeight;
  if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(Hp*dpr)}
  const g=cv.getContext('2d'),u=W,flip=view(c);
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,Hp);
  const X=x=>(flip?1-x:x)*u,Y=y=>(flip?H-y:y)*u;
  // table
  g.fillStyle='#f3f8f5';g.fillRect(0,0,W,Hp);
  g.fillStyle='rgba(15,61,46,.05)';for(let y=12;y<Hp;y+=18)for(let x=(y/18%2)*9+6;x<W;x+=18){g.beginPath();g.arc(x,y,1.1,0,7);g.fill()}
  g.lineWidth=3;g.strokeStyle='rgba(232,179,58,.9)';g.beginPath();g.moveTo(0,Hp/2);g.lineTo(W,Hp/2);g.stroke();
  g.beginPath();g.arc(W/2,Hp/2,.17*u,0,7);g.stroke();
  for(const p of [0,1]){const y=p===0?H:0;g.strokeStyle=SEAT[p];g.globalAlpha=.55;g.beginPath();g.arc(X(.5),Y(y),.24*u,0,7);g.stroke();g.globalAlpha=1;
    g.fillStyle='#0f1f19';g.fillRect(X(.5)-GW*u,Y(y)-(Y(y)>Hp/2?5:0),GW*2*u,5)}
  // puck: guests move it on from the last update so it doesn't stutter between them
  const P=s.pk;let px=P.x,py=P.y;
  if(c.me!==0&&!s.over&&performance.now()>0){const k=Math.min(.12,(performance.now()-got)/1000);if(!(s.wait>s.now)){px=clamp(P.x+P.vx*k,RP,1-RP);py=P.y+P.vy*k}}
  const sp=Math.hypot(P.vx,P.vy);
  if(sp>1.2){g.fillStyle='rgba(15,31,25,.12)';for(let i=1;i<=3;i++){g.beginPath();g.arc(X(px-P.vx*.018*i),Y(py-P.vy*.018*i),RP*u*(1-i*.15),0,7);g.fill()}}
  g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.arc(X(px)+2,Y(py)+3,RP*u,0,7);g.fill();
  g.fillStyle='#0f1f19';g.beginPath();g.arc(X(px),Y(py),RP*u,0,7);g.fill();
  g.strokeStyle='#e8b33a';g.lineWidth=2;g.beginPath();g.arc(X(px),Y(py),RP*u*.6,0,7);g.stroke();
  // mallets: my own follows my aim at once
  for(const i of [0,1]){let mx=s.m[i].x,my=s.m[i].y;if(i===c.me&&aim&&c.me!==0){const a=half(i,aim[0],aim[1]);mx=a[0];my=a[1]}
    const x=X(mx),y=Y(my),r=RM*u;
    g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.arc(x+2,y+4,r,0,7);g.fill();
    const gr=g.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r);gr.addColorStop(0,'#fff');gr.addColorStop(.25,SEAT[i]);gr.addColorStop(1,i?'#1d4aa0':'#a71e2a');
    g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();
    g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(x,y,r*.42,0,7);g.fill()}
  // countdown and goal banners
  const now=s.now+(c.me!==0?performance.now()-got:0);
  if(s.wait>now||(s.goalAt&&now-s.goalAt<SERVE)){
    const txt=s.goalAt&&now-s.goalAt<SERVE?(s.last===c.me?T('Goal!'):T('Goal for {n}',{n:c.names[s.last]})):String(Math.max(1,Math.ceil((s.wait-now)/1000)));
    g.font=`800 ${Math.round(u*.11)}px Outfit,system-ui`;g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='rgba(15,31,25,.75)';const w=g.measureText(txt).width+u*.12;g.beginPath();g.roundRect?g.roundRect(W/2-w/2,Hp/2-u*.09,w,u*.18,u*.09):g.rect(W/2-w/2,Hp/2-u*.09,w,u*.18);g.fill();
    g.fillStyle='#fff';g.fillText(txt,W/2,Hp/2+2);
  }
}

window.GAME={
  id:'hockey',name:'Air Hockey',minP:2,maxP:2,levels:true,simultaneous:true,netRate:50,
  botDelay:()=>60,
  opts:[{key:'goal',label:'First to',items:[[5,'5'],[7,'7'],[10,'10']],def:7}],
  rules:['Drag your mallet with a finger or the mouse. The arrow keys or WASD work too.',
    'Hit the puck into your rival’s goal at the far end. You can’t cross the centre line.',
    'After a goal, the puck goes to the player who let it in.',
    'The first to the target score wins.'],
  init(np,o={}){
    const s={goal:[5,7,10].includes(+o.goal)?+o.goal:7,sc:[0,0],over:false,msg:'',now:Date.now(),last:-1,goalAt:0,hit:0,
      m:[{x:.5,y:H-.2,tx:.5,ty:H-.2,vx:0,vy:0},{x:.5,y:.2,tx:.5,ty:.2,vx:0,vy:0}]};
    face(s,Math.random()<.5?0:1);s.wait=s.now+START;return s;
  },
  actors(s){return s.over?[]:[0,1]},
  apply(s,p,m){
    if(s.over)return null;m=String(m);
    if(m==='wait')return s;
    let x;
    if((x=/^m:([\d.]+):([\d.]+)$/.exec(m))){const M=s.m[p];[M.tx,M.ty]=half(p,+x[1],+x[2]);return p===0?null:s}
    if(p!==0||!(x=/^t(?::([\d.]+):([\d.]+))?$/.exec(m)))return null;
    if(x[1]!=null){const M=s.m[0];[M.tx,M.ty]=half(0,+x[1],+x[2])}
    const now=Date.now();let dt=Math.min(.05,Math.max(0,(now-s.now)/1000));s.now=now;
    const n=Math.max(1,Math.ceil(dt/.004));for(let i=0;i<n&&!s.over;i++)step(s,dt/n);
    return s;
  },
  result(s){
    if(!s.over)return null;const w=s.sc[0]>s.sc[1]?0:1;
    return{winners:[w],text:T('Final score {a}–{b}.',{a:s.sc[0],b:s.sc[1]})};
  },
  status(s,me){return T('First to {g}. Defend your goal at the bottom.',{g:s.goal})},
  bot(s,p,lv){if(s.over)return 'wait';const [x,y]=botTarget(s,p,lv);return 'm:'+x.toFixed(4)+':'+y.toFixed(4)},
  render(c){
    const s=c.s,key=c.gid+':'+c.me;got=performance.now();
    let w=c.el.querySelector('.ah');
    if(!w||w.dataset.k!==key){
      c.el.innerHTML=`<div class="ah" data-k="${key}"><div class="sc"></div><canvas aria-label="${T('Air hockey table')}"></canvas><p class="tip">${T('Drag your mallet. Arrow keys or WASD work too.')}</p></div>`;
      w=c.el.firstChild;const cv=w.querySelector('canvas');
      const size=()=>{const maxW=Math.min(innerWidth*.94,460),maxH=innerHeight*.68;const wd=Math.max(200,Math.min(maxW,maxH/H));cv.style.width=wd+'px';cv.style.height=wd*H+'px'};
      size();addEventListener('resize',size);
      const M=s.m[c.me];aim=[M.x,M.y];
      const move=e=>{if(e.pointerType!=='mouse'&&!(e.buttons||e.pressure))return;aim=half(cur.me,...toTable(cur,cv,e.clientX,e.clientY))};
      cv.addEventListener('pointermove',move);cv.addEventListener('pointerdown',e=>{cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);aim=half(cur.me,...toTable(cur,cv,e.clientX,e.clientY))});
    }
    const sc=w.querySelector('.sc'),order=c.me===1?[1,0]:[0,1];
    sc.innerHTML=order.map(i=>`<span><i class="dot" style="background:${SEAT[i]}"></i>${s.sc[i]}<small>${c.esc(c.names[i])}</small></span>`).join('<b>:</b>');
    cur=c;
    if(!raf){lastFrame=0;raf=requestAnimationFrame(frame)}
    if(s.over){const cv=w.querySelector('canvas');paint(c,s,cv)}
    c.ctl.innerHTML='';
  }
};
})();
