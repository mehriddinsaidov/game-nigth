/* Pool: eight-ball for two. A move is one shot {x,y (cue ball, when placing it), vx,vy}. The physics only uses
   + − × ÷ and sqrt, so every device replays a shot the same way: the host works out the result, and each screen
   animates it from the position before the shot. Table: length L, width 1; the break is from the left. */
(()=>{
const T=(s,v)=>window.T?window.T(s,v):String(s).replace(/\{(\w+)\}/g,(m,k)=>v&&k in v?v[k]:m);
const SPEED=1.6,L=2,W=1,R=.026,VMAX=4.2,DT=1/300,MU=.9,E_BALL=.96,E_RAIL=.78,STOP=.012,MAXT=20;
const POCKETS=[[-.012,-.012,.064],[L/2,-.034,.056],[L+.012,-.012,.064],[-.012,W+.012,.064],[L/2,W+.034,.056],[L+.012,W+.012,.064]];
const HEAD=L*.25,FOOT=[L*.73,W/2];
const COL={1:'#f2c230',2:'#2563c9',3:'#d8342f',4:'#6b3fb3',5:'#f07a1a',6:'#1d8a4a',7:'#8a2432',8:'#111'};
const SEAT=['#e63946','#2f6fdb'];
const grpOf=n=>n===8?'8':n<8?'s':'t';
const sq=x=>x*x;

/* ---------- physics ---------- */
function rack(){
  const order=[1,9,2,10,8,3,11,4,12,5,13,6,14,7,15]; // 8 in the middle, a solid and a stripe in the back corners
  const b=[{n:0,x:HEAD,y:W/2,in:false}];let k=0;
  for(let row=0;row<5;row++)for(let i=0;i<=row;i++){
    const x=FOOT[0]+row*R*2*.8662+0.0001*row,y=FOOT[1]+(i-row/2)*(R*2+.0006);
    b.push({n:order[k++],x,y,in:false});
  }
  return b;
}
function sim(balls,vx,vy){ // returns a stepper; balls are copied
  const B=balls.map(o=>({n:o.n,x:o.x,y:o.y,vx:0,vy:0,in:o.in}));
  B[0].vx=vx;B[0].vy=vy;
  const ev={first:null,pots:[],cue:false,rails:0,t:0};
  function stepOnce(){
    let moving=false;
    for(const b of B){if(b.in)continue;const sp2=b.vx*b.vx+b.vy*b.vy;if(sp2===0)continue;
      const sp=Math.sqrt(sp2),ns=sp-MU*DT;if(ns<=STOP){b.vx=0;b.vy=0;continue}
      const f=ns/sp;b.vx*=f;b.vy*=f;b.x+=b.vx*DT;b.y+=b.vy*DT;moving=true}
    for(let i=0;i<B.length;i++){const a=B[i];if(a.in)continue;
      for(let j=i+1;j<B.length;j++){const c=B[j];if(c.in)continue;
        if(a.vx===0&&a.vy===0&&c.vx===0&&c.vy===0)continue;
        const dx=c.x-a.x,dy=c.y-a.y,d2=dx*dx+dy*dy;if(d2>=4*R*R)continue;
        const d=Math.sqrt(d2)||1e-9,nx=dx/d,ny=dy/d,vn=(a.vx-c.vx)*nx+(a.vy-c.vy)*ny;
        const ov=(2*R-d)/2;a.x-=nx*ov;a.y-=ny*ov;c.x+=nx*ov;c.y+=ny*ov;
        if(vn>0){const imp=vn*(1+E_BALL)/2;a.vx-=imp*nx;a.vy-=imp*ny;c.vx+=imp*nx;c.vy+=imp*ny;
          if(ev.first===null&&(a.n===0||c.n===0))ev.first=a.n===0?c.n:a.n}}}
    for(const b of B){if(b.in)continue;
      for(const [px,py,pr] of POCKETS)if(sq(b.x-px)+sq(b.y-py)<pr*pr){pot(b);break}
      if(b.in)continue;
      const cx=b.y<.075||b.y>W-.075,mid=Math.abs(b.x-L/2)<.05,cy=b.x<.075||b.x>L-.075||mid;
      if(b.x<R&&!cx){b.x=R;b.vx=-b.vx*E_RAIL;ev.rails++}else if(b.x>L-R&&!cx){b.x=L-R;b.vx=-b.vx*E_RAIL;ev.rails++}
      if(b.y<R&&!cy){b.y=R;b.vy=-b.vy*E_RAIL;ev.rails++}else if(b.y>W-R&&!cy){b.y=W-R;b.vy=-b.vy*E_RAIL;ev.rails++}
      if(b.x<-R*1.5||b.x>L+R*1.5||b.y<-R*1.5||b.y>W+R*1.5)pot(b)}
    ev.t+=DT;
    return moving;
  }
  function pot(b){b.in=true;b.vx=0;b.vy=0;if(b.n===0)ev.cue=true;else ev.pots.push(b.n)}
  return{B,ev,step:stepOnce,run(){while(ev.t<MAXT&&stepOnce());return this}};
}
const snapBalls=B=>B.map(b=>({n:b.n,x:+b.x.toFixed(5),y:+b.y.toFixed(5),in:b.in}));
const free=(balls,x,y,skip)=>x>=R&&x<=L-R&&y>=R&&y<=W-R&&balls.every(b=>b.in||b.n===skip||sq(b.x-x)+sq(b.y-y)>=sq(2*R+.002));

/* ---------- rules ---------- */
const left=(s,g)=>s.balls.filter(b=>!b.in&&grpOf(b.n)===g).length;
function target(s,p){const g=s.grp[p];return !g?'open':left(s,g)===0?'8':g}
function judge(s,p,ev,B){
  const me=s.grp[p],tg=target(s,p),o=1-p,brk=s.brk;
  let foul='',lose=false,win=false;
  if(ev.cue)foul='Foul by @{p}: the cue ball went in.';
  else if(ev.first===null)foul='Foul by @{p}: no ball was hit.';
  else if(!brk){const fg=grpOf(ev.first);
    if(tg==='open'?fg==='8':tg==='8'?fg!=='8':fg!==tg)foul='Foul by @{p}: wrong ball hit first.'}
  const eight=ev.pots.includes(8);
  s.balls=snapBalls(B);
  if(eight){
    if(brk){const b=s.balls.find(x=>x.n===8);b.in=false;let x=FOOT[0];while(!free(s.balls,x,FOOT[1],8))x+=R*2.1;b.x=x;b.y=FOOT[1]}
    else if(foul||tg!=='8')lose=true;else win=true;
  }
  let msg='',again=false;
  if(!win&&!lose){
    const mine=ev.pots.filter(n=>n!==8);
    if(!foul&&!me&&!brk&&mine.length){const g=grpOf(mine[0]);s.grp[p]=g;s.grp[o]=g==='s'?'t':'s';msg=g==='s'?'@{p} takes solids.':'@{p} takes stripes.'}
    const g=s.grp[p];
    again=!foul&&(brk?mine.length>0:g?mine.some(n=>grpOf(n)===g):false);
    if(!msg&&again)msg=mine.length>1?'@{p} potted {k} balls and goes again.':'@{p} potted a ball and goes again.';
  }
  if(win){s.win=p;s.msg='@{p} potted the 8. Game over!'}
  else if(lose){s.win=o;s.msg=ev.cue&&eight?'@{p} potted the 8 with the cue ball. Game over.':'@{p} potted the 8 too early. Game over.'}
  else{
    if(foul){s.t=o;s.bih=true;s.msg=foul}
    else{s.bih=false;if(!again)s.t=o;s.msg=msg}
    const cue=s.balls[0];
    if(cue.in){cue.in=false;let x=HEAD,y=W/2;while(!free(s.balls,x,y,0))y+=R*2.1;cue.x=x;cue.y=y}
  }
  s.msg=s.msg.replace('{k}',ev.pots.filter(n=>n!==8).length).replace(/\{p\}/g,p);
  s.brk=false;
}

/* ---------- computer ---------- */
const LV={easy:{err:.045,sims:0,cand:3},normal:{err:.016,sims:5,cand:6},hard:{err:.004,sims:14,cand:14}};
function rot(vx,vy,a){const c=Math.cos(a),s=Math.sin(a);return[vx*c-vy*s,vx*s+vy*c]}
function clearPath(balls,ax,ay,bx,by,skip){
  const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy||1e-9;
  return balls.every(b=>{if(b.in||skip.includes(b.n))return true;const t=Math.max(0,Math.min(1,((b.x-ax)*dx+(b.y-ay)*dy)/l2));return sq(ax+dx*t-b.x)+sq(ay+dy*t-b.y)>sq(2*R-.002)});
}
function candidates(s,p,cue){
  const tg=target(s,p),out=[];
  for(const b of s.balls){if(b.in||b.n===0)continue;const g=grpOf(b.n);
    if(tg==='open'?g==='8':g!==tg)continue;
    for(const [px0,py0] of POCKETS){const px=Math.min(L-R,Math.max(R,px0)),py=Math.min(W-R,Math.max(R,py0));
      let ux=px-b.x,uy=py-b.y;const ul=Math.sqrt(ux*ux+uy*uy);ux/=ul;uy/=ul;
      const gx=b.x-ux*2*R,gy=b.y-uy*2*R;let ax=gx-cue.x,ay=gy-cue.y;const al=Math.sqrt(ax*ax+ay*ay);if(al<1e-6)continue;
      const cut=(ax*ux+ay*uy)/al;if(cut<.25)continue;
      if(!clearPath(s.balls,cue.x,cue.y,gx,gy,[0,b.n])||!clearPath(s.balls,b.x,b.y,px,py,[b.n]))continue;
      const pw=Math.min(VMAX,1.1+(al+ul)*1.15/cut);
      out.push({score:cut*3-al-ul,vx:ax/al*pw,vy:ay/al*pw,n:b.n})}}
  return out.sort((a,b)=>b.score-a.score);
}
function placeCue(s,p){ // ball in hand: line up the best straight shot
  const tg=target(s,p);let best=null;
  for(const b of s.balls){if(b.in||b.n===0)continue;const g=grpOf(b.n);if(tg==='open'?g==='8':g!==tg)continue;
    for(const [px,py] of POCKETS){let ux=b.x-px,uy=b.y-py;const ul=Math.sqrt(ux*ux+uy*uy);ux/=ul;uy/=ul;
      for(const d of [.25,.35,.18,.5]){const x=b.x+ux*(2*R+d),y=b.y+uy*(2*R+d);
        if(s.brk&&x>HEAD)continue;
        if(free(s.balls,x,y,0)&&clearPath(s.balls,b.x,b.y,px,py,[b.n])&&clearPath(s.balls,x,y,b.x,b.y,[0,b.n])){const sc=-ul-d;if(!best||sc>best.sc)best={x,y,sc}}}}}
  if(best)return best;
  for(let i=0;i<200;i++){const x=R+Math.random()*((s.brk?HEAD:L)-2*R),y=R+Math.random()*(W-2*R);if(free(s.balls,x,y,0))return{x,y}}
  return{x:s.balls[0].x,y:s.balls[0].y};
}
function botShot(s,p,lv){
  const C=LV[lv]||LV.normal;
  let cue={x:s.balls[0].x,y:s.balls[0].y},place=null;
  if(s.brk){place={x:HEAD,y:W/2+(Math.random()-.5)*.2};const [vx,vy]=rot(FOOT[0]-R*2-place.x,FOOT[1]-place.y,(Math.random()-.5)*.02);const l=Math.sqrt(vx*vx+vy*vy);return{x:place.x,y:place.y,vx:vx/l*VMAX,vy:vy/l*VMAX}}
  if(s.bih){place=placeCue(s,p);cue=place}
  const base=place?{...s,balls:s.balls.map(b=>b.n===0?{...b,x:cue.x,y:cue.y,in:false}:b)}:s;
  let cs=candidates(base,p,cue).slice(0,C.cand),pick=null;
  if(C.sims&&cs.length){let bestV=-1e9;
    for(const c of cs.slice(0,C.sims)){const t=JSON.parse(JSON.stringify(base)),r=sim(t.balls,c.vx,c.vy).run();judge(t,p,r.ev,r.B);
      const v=(t.win===p?1000:t.win===1-p?-1000:0)+(t.t===p&&!t.bih?100:0)-(t.bih&&t.t!==p?80:0)+c.score;if(v>bestV){bestV=v;pick=c}}}
  if(!pick)pick=cs[0];
  if(!pick){ // no clear pot: play a soft legal touch on the nearest target ball
    const tg=target(s,p);let nb=null,nd=1e9;
    for(const b of base.balls){if(b.in||b.n===0)continue;const g=grpOf(b.n);if(tg==='open'?g==='8':g!==tg)continue;const d=sq(b.x-cue.x)+sq(b.y-cue.y);if(d<nd&&clearPath(base.balls,cue.x,cue.y,b.x,b.y,[0,b.n])){nd=d;nb=b}}
    if(!nb)nb=base.balls.find(b=>!b.in&&b.n!==0&&b.n!==8)||base.balls.find(b=>!b.in&&b.n!==0);
    const dx=nb.x-cue.x,dy=nb.y-cue.y,l=Math.sqrt(dx*dx+dy*dy)||1;pick={vx:dx/l*Math.min(VMAX,1+l*1.2),vy:dy/l*Math.min(VMAX,1+l*1.2)};
  }
  const [vx,vy]=rot(pick.vx,pick.vy,(Math.random()-.5)*2*C.err);
  return place?{x:place.x,y:place.y,vx,vy}:{vx,vy};
}

/* ---------- look ---------- */
const st=document.createElement('style');st.textContent=`
.pl{display:grid;gap:10px;justify-items:center;width:100%}
.pl canvas{display:block;touch-action:none;border-radius:22px;box-shadow:0 18px 40px rgba(0,0,0,.45)}
.pl .bar{display:flex;gap:10px;align-items:center;width:100%;max-width:640px;flex-wrap:wrap;justify-content:center}
.pl .pw{flex:1;min-width:160px;display:flex;align-items:center;gap:10px;color:var(--mute,#a8c3b6);font:700 13px var(--fb,system-ui)}
.pl input[type=range]{flex:1;accent-color:#e8b33a;height:28px}
.pl .btn.hot{min-width:120px}
.pl .grp{display:inline-flex;gap:3px;margin-left:6px;vertical-align:middle}
.pl .grp i{width:10px;height:10px;border-radius:50%}
.pl .tip{margin:0;color:var(--mute,#a8c3b6);font-size:13px;text-align:center}`;
document.head.appendChild(st);

let cur=null,raf=0,aim=null,power=.6,place=null,anim=null,shown='',dragging=null,endSent='';
const vertical=()=>innerWidth<640&&innerHeight>innerWidth;
function geom(cv){const v=vertical(),pad=.07;const Wpx=cv.clientWidth;const u=v?Wpx/(W+2*pad):Wpx/(L+2*pad);
  return{v,pad,u,to(x,y){return v?[(W-y+pad)*u,(x+pad)*u]:[(x+pad)*u,(y+pad)*u]},from(px,py){return v?[py/u-pad,W+pad-px/u]:[px/u-pad,py/u-pad]}}}
function drawBall(g,b,x,y,r){
  g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.arc(x+r*.18,y+r*.25,r,0,7);g.fill();
  const c=b.n===0?'#f7f4ea':COL[b.n>8?b.n-8:b.n];
  if(b.n>8){g.fillStyle='#f7f4ea';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();g.fillStyle=c;g.fillRect(x-r,y-r*.55,r*2,r*1.1);g.restore()}
  else{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  if(b.n){g.fillStyle='#fff';g.beginPath();g.arc(x,y,r*.48,0,7);g.fill();g.fillStyle='#111';g.font=`800 ${Math.max(7,r*.62)|0}px Inter,system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillText(b.n,x,y+.5)}
  const sh=g.createRadialGradient(x-r*.35,y-r*.4,r*.05,x,y,r);sh.addColorStop(0,'rgba(255,255,255,.55)');sh.addColorStop(.35,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(0,0,0,.25)');
  g.fillStyle=sh;g.beginPath();g.arc(x,y,r,0,7);g.fill();
}
function paint(c,cv,balls,showAim){
  const G=geom(cv),dpr=devicePixelRatio||1,Wp=cv.clientWidth,Hp=cv.clientHeight;
  if(cv.width!==Math.round(Wp*dpr)){cv.width=Math.round(Wp*dpr);cv.height=Math.round(Hp*dpr)}
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  // rails and cloth
  g.fillStyle='#0a2c21';g.fillRect(0,0,Wp,Hp);
  const [x0,y0]=G.to(0,0),[x1,y1]=G.to(L,W),fx=Math.min(x0,x1),fy=Math.min(y0,y1),fw=Math.abs(x1-x0),fh=Math.abs(y1-y0);
  const cl=g.createRadialGradient(fx+fw/2,fy+fh/2,10,fx+fw/2,fy+fh/2,Math.max(fw,fh)*.7);cl.addColorStop(0,'#24945f');cl.addColorStop(1,'#16714a');g.fillStyle=cl;g.fillRect(fx,fy,fw,fh);
  g.fillStyle='#e8b33a';for(const t of [.125,.25,.375,.625,.75,.875]){for(const yy of [-.04,W+.04]){const [a,b]=G.to(t*L,yy);g.beginPath();g.arc(a,b,2.2,0,7);g.fill()}}
  for(const t of [.25,.5,.75]){for(const xx of [-.04,L+.04]){const [a,b]=G.to(xx,t*W);g.beginPath();g.arc(a,b,2.2,0,7);g.fill()}}
  g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1;g.beginPath();const [h1,h2]=G.to(HEAD,0),[h3,h4]=G.to(HEAD,W);g.moveTo(h1,h2);g.lineTo(h3,h4);g.stroke();
  const [fsx,fsy]=G.to(...FOOT);g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.arc(fsx,fsy,2,0,7);g.fill();
  g.fillStyle='#050d0a';for(const [px,py,pr] of POCKETS){const [a,b]=G.to(px,py);g.beginPath();g.arc(a,b,pr*G.u,0,7);g.fill()}
  const r=R*G.u;
  // aim guide
  if(showAim&&aim){const q=balls[0],[cx,cy]=[q.x,q.y],d=Math.sqrt(aim[0]*aim[0]+aim[1]*aim[1])||1,ux=aim[0]/d,uy=aim[1]/d;
    let hit=null,ht=3;for(const b of balls){if(b.in||b.n===0)continue;const bx=b.x-cx,by=b.y-cy,t=bx*ux+by*uy;if(t<=0)continue;const perp2=bx*bx+by*by-t*t;if(perp2>=4*R*R)continue;const tt=t-Math.sqrt(4*R*R-perp2);if(tt<ht){ht=tt;hit=b}}
    if(!hit){let tw=3;if(ux>0)tw=Math.min(tw,(L-R-cx)/ux);if(ux<0)tw=Math.min(tw,(R-cx)/ux);if(uy>0)tw=Math.min(tw,(W-R-cy)/uy);if(uy<0)tw=Math.min(tw,(R-cy)/uy);ht=tw}
    const gx=cx+ux*ht,gy=cy+uy*ht,[a,b]=G.to(cx,cy),[e,f]=G.to(gx,gy);
    g.setLineDash([6,6]);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;g.beginPath();g.moveTo(a,b);g.lineTo(e,f);g.stroke();g.setLineDash([]);
    g.strokeStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(e,f,r,0,7);g.stroke();
    if(hit){const nx=hit.x-gx,ny=hit.y-gy,nl=Math.sqrt(nx*nx+ny*ny)||1,[h,k]=G.to(hit.x,hit.y),[m,n]=G.to(hit.x+nx/nl*.22,hit.y+ny/nl*.22);
      g.strokeStyle='rgba(246,207,98,.9)';g.lineWidth=2;g.beginPath();g.moveTo(h,k);g.lineTo(m,n);g.stroke()}
    // cue stick
    const back=.05+power*.22,[s1,s2]=G.to(cx-ux*(R+back),cy-uy*(R+back)),[s3,s4]=G.to(cx-ux*(R+back+.9),cy-uy*(R+back+.9));
    g.lineCap='round';g.strokeStyle='#c99a5b';g.lineWidth=Math.max(4,r*.55);g.beginPath();g.moveTo(s1,s2);g.lineTo(s3,s4);g.stroke();
    g.strokeStyle='#f7f4ea';g.lineWidth=Math.max(4,r*.55);g.beginPath();g.moveTo(s1,s2);const [t1,t2]=G.to(cx-ux*(R+back+.02),cy-uy*(R+back+.02));g.lineTo(t1,t2);g.stroke();g.lineCap='butt'}
  for(const b of balls){if(b.in)continue;const [x,y]=G.to(b.x,b.y);drawBall(g,b,x,y,r)}
  if(showAim&&cur&&cur.s.bih){const [x,y]=G.to(balls[0].x,balls[0].y);g.strokeStyle='#f6cf62';g.lineWidth=2;g.setLineDash([3,4]);g.beginPath();g.arc(x,y,r*2.1,0,7);g.stroke();g.setLineDash([])}
}

function shownBalls(c){ // the table as it should look now: the animation, or the state (with a placed cue ball)
  if(anim)return anim.B;
  const b=c.s.balls.map(x=>({...x}));if(place&&c.s.bih&&canAct(c)){b[0].x=place[0];b[0].y=place[1];b[0].in=false}return b;
}
const canAct=c=>c.my&&!c.s.pend&&c.s.win<0&&!anim;
function frame(t){
  raf=-1;const c=cur;if(!c||!c.el.isConnected){raf=0;return}
  const cv=c.el.querySelector('.pl canvas');if(!cv){raf=0;return}
  if(anim){const steps=Math.min(90,Math.round((t-(anim.last||t))/1000/DT*SPEED)||5);anim.last=t;
    let moving=true;for(let i=0;i<steps&&moving;i++)moving=anim.step()&&anim.ev.t<MAXT;
    if(!moving){anim=null;sync(c)}}
  paint(c,cv,shownBalls(c),canAct(c));
  raf=requestAnimationFrame(frame);
}
function sync(c){ // after a shot has been shown
  const s=c.s;
  if(s.pend&&c.me===0&&c.my&&endSent!==c.gid+':'+s.n){endSent=c.gid+':'+s.n;c.send('end')}
  if(canAct(c)){const q=s.balls[0];place=s.bih?[q.x,q.y]:null;if(!aim){aim=[1,0]}}
  ui(c);
}
function shoot(){
  const c=cur;if(!c||!canAct(c)||!aim)return;
  const d=Math.sqrt(aim[0]*aim[0]+aim[1]*aim[1])||1,v=.25+power*(VMAX-.25),m={vx:+(aim[0]/d*v).toFixed(5),vy:+(aim[1]/d*v).toFixed(5)};
  if(c.s.bih&&place){m.x=+place[0].toFixed(5);m.y=+place[1].toFixed(5)}
  c.send(m);
}
function ui(c){
  const w=c.el.querySelector('.pl');if(!w)return;const s=c.s,act=canAct(c);
  w.querySelector('.go').disabled=!act;w.querySelector('input').disabled=!act;
  w.querySelector('.tip').textContent=anim?T('Shot in progress…'):act?(s.bih?(s.brk?T('Place the cue ball behind the line, aim, then shoot.'):T('Ball in hand: drag the cue ball anywhere, aim, then shoot.')):T('Drag on the table to aim, set the power, then shoot.')):'';
}

window.GAME={
  id:'pool',name:'Pool',minP:2,maxP:2,levels:true,
  botDelay:(lv,n,S)=>{const sh=S&&S.shot;return 900+(sh&&sh.dur?Math.min(9000,sh.dur*1000/SPEED):0)},
  rules:['Eight-ball for two. Drag on the table to aim, set the power, and tap Shoot (or press Space).',
    'The first player to pot a ball after the break takes that group: solids (1–7) or stripes (9–15).',
    'Pot one of your balls to shoot again. Clear your group, then pot the 8 to win.',
    'Fouls: the cue ball goes in, nothing is hit, or the first ball hit is not yours. After a foul the other player gets the cue ball in hand and can place it anywhere.',
    'Potting the 8 before your group is clear, or together with a foul, loses the game. The 8 potted on the break goes back on the spot.'],
  init(){return{n:0,balls:rack(),t:0,grp:[null,null],bih:true,brk:true,win:-1,pend:false,over:false,shot:null,msg:''}},
  actors(s){return s.over?[]:s.pend?[0]:[s.t]},
  apply(s,p,m){
    if(s.over)return null;
    if(s.pend){if(m!=='end'||p!==0)return null;s.pend=false;s.over=true;return s}
    if(p!==s.t||!m||typeof m!=='object')return null;
    let vx=+m.vx,vy=+m.vy;if(!isFinite(vx)||!isFinite(vy))return null;
    const sp=Math.sqrt(vx*vx+vy*vy);if(sp<.05)return null;if(sp>VMAX){vx*=VMAX/sp;vy*=VMAX/sp}
    if(s.bih&&m.x!=null){const x=+m.x,y=+m.y;if(!isFinite(x)||!isFinite(y)||!free(s.balls,x,y,0)||(s.brk&&x>HEAD))return null;s.balls[0].x=x;s.balls[0].y=y;s.balls[0].in=false}
    const from=snapBalls(s.balls),r=sim(from,vx,vy).run();
    s.n++;s.shot={n:s.n,p,from,vx,vy,dur:+r.ev.t.toFixed(2)};
    judge(s,p,r.ev,r.B);
    if(s.win>=0)s.pend=true;
    return s;
  },
  result(s){if(!s.over)return null;return{winners:[s.win],text:s.msg}},
  status(s,me){
    if(s.pend)return T('Last shot…');
    if(s.t!==me)return `@${s.t} is thinking…`;
    const tg=target(s,me);
    return tg==='open'?(s.brk?T('Your break.'):T('Your shot: the table is open.')):tg==='8'?T('Your shot: pot the 8.'):tg==='s'?T('Your shot: solids.'):T('Your shot: stripes.');
  },
  bot(s,p,lv){return s.pend?null:botShot(s,p,lv)},
  render(c){
    const s=c.s,key=c.gid+':'+c.me;
    let w=c.el.querySelector('.pl');
    if(!w||w.dataset.k!==key){
      c.el.innerHTML=`<div class="pl" data-k="${key}"><canvas aria-label="${T('Pool table')}"></canvas>
        <div class="bar"><label class="pw">${T('Power')}<input type="range" min="0" max="100" value="${power*100|0}" aria-label="${T('Power')}"></label><button type="button" class="btn hot go">${T('Shoot')}</button></div><p class="tip"></p></div>`;
      w=c.el.firstChild;const cv=w.querySelector('canvas');
      const size=()=>{const v=vertical(),pad=.07,ar=v?(L+2*pad)/(W+2*pad):(W+2*pad)/(L+2*pad);let wd=Math.min(innerWidth*.94,v?440:900);if(wd*ar>innerHeight*.66)wd=innerHeight*.66/ar;cv.style.width=wd+'px';cv.style.height=wd*ar+'px'};
      size();addEventListener('resize',size);
      const pt=e=>{const r=cv.getBoundingClientRect();return geom(cv).from(e.clientX-r.left,e.clientY-r.top)};
      const setAim=([x,y])=>{const q=shownBalls(cur)[0],dx=x-q.x,dy=y-q.y;if(dx*dx+dy*dy>R*R*.25)aim=[dx,dy]};
      cv.addEventListener('pointerdown',e=>{const c2=cur;if(!c2||!canAct(c2))return;cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);const p=pt(e),q=shownBalls(c2)[0];
        dragging=c2.s.bih&&sq(p[0]-q.x)+sq(p[1]-q.y)<sq(R*2.4)?'cue':'aim';if(dragging==='aim')setAim(p)});
      cv.addEventListener('pointermove',e=>{const c2=cur;if(!c2||!canAct(c2))return;const p=pt(e);
        if(dragging==='cue'){const x=Math.max(R,Math.min((c2.s.brk?HEAD:L-R),p[0])),y=Math.max(R,Math.min(W-R,p[1]));if(free(c2.s.balls,x,y,0))place=[x,y]}
        else if(dragging==='aim'||e.pointerType==='mouse')setAim(p)});
      for(const ev of ['pointerup','pointercancel'])cv.addEventListener(ev,()=>dragging=null);
      w.querySelector('input').addEventListener('input',e=>{power=+e.target.value/100});
      w.querySelector('.go').onclick=shoot;
    }
    cur=c;
    // a new shot arrived: replay it from the position before it
    const sk=c.gid+':'+(s.shot?s.shot.n:0);
    if(sk!==shown){const fresh=shown!==''&&s.shot;shown=sk;place=null;anim=fresh?sim(s.shot.from,s.shot.vx,s.shot.vy):null}
    if(!anim)sync(c);else ui(c);
    if(!raf)raf=requestAnimationFrame(frame);
    const nm=i=>c.esc(c.names[i]),gi=i=>{const g=s.grp[i];if(!g)return '';const ns=s.balls.filter(b=>!b.in&&grpOf(b.n)===g).map(b=>b.n);
      return `<span class="grp">${ns.length?ns.map(n=>`<i style="background:${COL[n>8?n-8:n]};${n>8?'box-shadow:inset 0 0 0 2px #f7f4ea':''}"></i>`).join(''):'<i style="background:#111;box-shadow:0 0 0 2px #e8b33a"></i>'}</span>`};
    c.ctl.innerHTML=`<div class="chips">${[0,1].map(i=>`<span class="chip ${c.acts.includes(i)&&!s.pend?'on':''}"><span class="dot" style="background:${SEAT[i]}"></span>${nm(i)}${s.grp[i]?' · '+T(s.grp[i]==='s'?'solids':'stripes'):''}${gi(i)}</span>`).join('')}</div>`;
  }
};
document.addEventListener('keydown',e=>{
  if(!cur||!cur.el.isConnected)return;const t=e.target;if(t&&(t.tagName==='INPUT'&&t.type!=='range'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
  if(document.querySelector('.nsh,.veil.show'))return;
  if(e.code==='Space'){e.preventDefault();shoot();return}
  if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&aim&&canAct(cur)&&t.type!=='range'){e.preventDefault();const a=(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?.05:.008);aim=rot(aim[0],aim[1],a)}
});
})();
