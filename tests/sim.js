const load=require('./load.js');
const [,,name,games='20',lvA='normal',lvB='normal',np='2']=process.argv;
const G=load(name);const clone=o=>JSON.parse(JSON.stringify(o));
let res={},maxMs=0,tot=0,moves=0;
for(let g=0;g<+games;g++){
  let s=G.init(+np,{}),n=0;
  while(!G.result(s)&&n<3000){
    const a=G.actors(s);if(!a.length)throw new Error('no actors but no result');
    const p=a[0];const t0=Date.now();const m=G.bot(clone(s),p,p%2?lvB:lvA);const dt=Date.now()-t0;maxMs=Math.max(maxMs,dt);tot+=dt;moves++;
    const ns=G.apply(clone(s),p,m);if(!ns)throw new Error('bot made illegal move '+JSON.stringify(m)+' state '+JSON.stringify(s).slice(0,300));
    s=ns;n++;
  }
  const r=G.result(s);if(!r)throw new Error('game did not finish in 3000 moves');
  const k=r.draw?'draw':'win'+r.winners.join('+');res[k]=(res[k]||0)+1;
}
console.log(name,lvA,'vs',lvB,JSON.stringify(res),'avg ms/move',(tot/moves).toFixed(1),'max',maxMs,'moves/game',(moves/+games).toFixed(0));
