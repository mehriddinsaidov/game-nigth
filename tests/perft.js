const G=require('./load.js')('chess');const {legal,make}=G._test;
function fromFen(f){const [pos,t,cs,ep]=f.split(' ');let b=[];for(const ch of pos.replace(/\//g,''))if(/\d/.test(ch))for(let i=0;i<+ch;i++)b.push('.');else b.push(ch);
 const e=ep==='-'?-1:(8-ep[1])*8+'abcdefgh'.indexOf(ep[0]);return{b,t:t==='w'?0:1,cs:cs==='-'?'':cs,ep:e,hm:0}}
function perft(P,d){if(d===0)return 1;const ms=legal(P);if(d===1)return ms.length;let n=0;for(const m of ms)n+=perft(make(P,m),d-1);return n}
const tests=[['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -',[20,400,8902,197281]],
 ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -',[48,2039,97862]],
 ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -',[14,191,2812,43238]],
 ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -',[6,264,9467]],
 ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ -',[44,1486,62379]]];
for(const [f,exp] of tests){const P=fromFen(f);const got=exp.map((_,i)=>perft(P,i+1));console.log(JSON.stringify(got)===JSON.stringify(exp)?'OK  ':'FAIL',got.join(','),'expected',exp.join(','))}
