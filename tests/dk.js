const G=require('./load.js')('durak');const cl=o=>JSON.parse(JSON.stringify(o));
for(let g=0;g<500;g++){const n=2+g%3;let s=G.init(n);let k=0;
 while(!G.result(s)){const p=G.actors(s)[0];s=G.apply(cl(s),p,G.bot(cl(s),p));if(!s)throw 'illegal';
  const all=[...s.deck,...s.hands.flat(),...s.table.flatMap(x=>x.d?[x.a,x.d]:[x.a])];if(all.length+s.disc!==36||new Set(all).size!==all.length)throw 'cards broken '+all.length+' '+s.disc;
  if(s.table.length>6)throw 'table>6';if(++k>5000)throw 'loop'}}
console.log('durak: 500 games, card counts always 36, no duplicates, table never over 6');
