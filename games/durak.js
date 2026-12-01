(()=>{
const T=(s,v)=>window.T?window.T(s,v):s;
/* Podkidnoy Durak with a 36-card deck. Cards are two characters: rank (6789TJQKA) + suit (s h d c). */
const RK='6789TJQKA',SU='shdc',SYM={s:'♠',h:'♥',d:'♦',c:'♣'},RN={T:'10',J:'J',Q:'Q',K:'K',A:'A'};
const rk=c=>RK.indexOf(c[0]),su=c=>c[1],okCard=c=>typeof c==='string'&&c.length===2&&RK.includes(c[0])&&SU.includes(c[1]);
const beats=(d,a,tr)=>(su(d)===su(a)&&rk(d)>rk(a))||(su(d)===tr&&su(a)!==tr);
const cost=(c,tr)=>rk(c)+(su(c)===tr?20:0);
const rn=c=>(RN[c[0]]||c[0])+SYM[c[1]];
function nextActive(s,i){for(let k=1;k<=s.n;k++){const j=(i+k)%s.n;if(!s.out[j])return j}return -1}
function startBout(s,att){
  s.att=att;s.def=nextActive(s,att);s.table=[];s.ph='atk';
  s.thr=[att];for(let k=1;k<s.n;k++){const j=(s.def+k)%s.n;if(j!==att&&j!==s.def&&!s.out[j]&&!s.thr.includes(j))s.thr.push(j)}
  s.ti=0;s.lim=Math.min(6,s.hands[s.def].length);
}
function endBout(s,taken){
  const cards=s.table.flatMap(x=>x.d?[x.a,x.d]:[x.a]);
  if(taken){s.hands[s.def].push(...cards);s.msg=`@${s.def} took ${cards.length} card${cards.length>1?'s':''}.`}
  else{s.disc+=cards.length;s.msg=`Beaten off! ${cards.length} cards go to the discard pile.`}
  s.table=[];
  for(const p of [...s.thr,s.def])while(s.hands[p].length<6&&s.deck.length)s.hands[p].push(s.deck.pop());
  for(let i=0;i<s.n;i++)if(!s.out[i]&&!s.hands[i].length&&!s.deck.length){s.out[i]=true;s.msg+=` @${i} is out of cards and safe.`}
  const act=[...Array(s.n).keys()].filter(i=>!s.out[i]);
  if(act.length<=1){s.done=true;s.loser=act.length?act[0]:-1;return}
  let nx=taken?nextActive(s,s.def):(s.out[s.def]?nextActive(s,s.def):s.def);
  startBout(s,nx);
}
function advance(s){
  if(s.table.length>=s.lim||!s.hands[s.def].length)return endBout(s,false);
  while(s.ti<s.thr.length&&!s.hands[s.thr[s.ti]].length)s.ti++;
  if(s.ti>=s.thr.length)endBout(s,false);
}
const ranksOn=s=>new Set(s.table.flatMap(x=>x.d?[x.a[0],x.d[0]]:[x.a[0]]));
function canThrow(s,c){return s.table.length<s.lim&&s.hands[s.def].length>0&&(!s.table.length||ranksOn(s).has(c[0]))}
const sortHand=(h,tr)=>h.slice().sort((a,b)=>(su(a)===tr)-(su(b)===tr)||SU.indexOf(su(a))-SU.indexOf(su(b))||rk(a)-rk(b));
const st=document.createElement('style');st.textContent=`
.dk{display:grid;gap:14px;width:min(100%,760px);justify-items:center}
.dk .opps{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.dk .op{background:rgba(0,0,0,.25);border:2px solid transparent;border-radius:16px;padding:8px 12px;text-align:center;min-width:110px}
.dk .op.on{border-color:var(--y)}.dk .op.out{opacity:.5}
.dk .op b{display:block}.dk .op small{color:var(--mute);font-size:12px}
.dk .role{display:inline-block;margin-top:4px;padding:0 8px;border-radius:999px;font-size:12px;font-weight:800;background:rgba(255,255,255,.12)}
.dk .role.a{background:var(--r)}.dk .role.d{background:var(--b)}
.dk .mid{display:flex;gap:18px;align-items:center;justify-content:center;flex-wrap:wrap;min-height:130px}
.dk .deck{position:relative;width:132px;height:112px}
.dk .deck .tc{position:absolute;left:52px;top:12px;transform:rotate(90deg)}
.dk .deck .bk{position:absolute;left:0;top:0}
.dk .deck .n{position:absolute;left:0;bottom:-22px;width:100%;text-align:center;font-size:13px;color:var(--mute)}
.dk .tbl{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;min-height:112px;align-items:center}
.dk .pair{position:relative;width:74px;height:112px}
.dk .pair .dc{position:absolute;left:18px;top:22px;transform:rotate(8deg)}
.dk .pair .un{box-shadow:0 0 0 3px var(--y),0 4px 10px rgba(0,0,0,.4)}
.pc{width:62px;height:88px;border-radius:9px;background:#fffdf7;border:1px solid #ccc;box-shadow:0 4px 10px rgba(0,0,0,.4);display:grid;grid-template-rows:auto 1fr;padding:4px 6px;color:#1b1b1b;font:800 17px/1 var(--fb,Nunito,sans-serif);text-align:left}
.pc.red{color:#d0202e}
.pc .s{font-size:30px;text-align:center;align-self:center}
.pc.tr{background:linear-gradient(#fffdf7,#fff1c4)}
.pc.back{background:repeating-linear-gradient(45deg,#7b3fd0 0 6px,#5a2aa0 6px 12px);border:3px solid #fff}
.dk .hand{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;padding-top:12px;max-width:100%}
.dk .hand button{border:0;padding:0;background:none;transition:transform .15s}
.dk .hand button.ok{transform:translateY(-10px)}.dk .hand button.ok .pc{box-shadow:0 0 0 3px var(--y),0 8px 14px rgba(0,0,0,.45)}
.dk .hand button.no{filter:brightness(.6);cursor:not-allowed}
.dk .tinfo{font-size:14px;color:var(--mute)}`;
document.head.appendChild(st);
const cardH=(c,tr,cls='')=>okCard(c)?`<span class="pc ${'hd'.includes(su(c))?'red':''} ${su(c)===tr?'tr':''} ${cls}"><span>${RN[c[0]]||c[0]}</span><span class="s">${SYM[su(c)]}</span></span>`:'';
window.GAME={
  id:'durak',name:'Durak',minP:2,maxP:4,defBots:2,botDelay:800,levels:false,
  rules:['A 36-card deck (6 to Ace). The bottom card sets the trump suit, and everyone holds 6 cards.','The attacker plays a card. The defender must beat it with a higher card of the same suit or with any trump, or take every card on the table.','After a beat, the attacker (then the other players) can throw in more cards whose rank is already on the table, up to 6 or the defender\'s hand size.','If every attack is beaten, the cards are discarded and the defender attacks next. If the defender takes, they skip their attack.','Players refill to 6 from the deck. Run out of cards once the deck is empty and you are safe. The last player holding cards is the durak (the fool) and loses.'],
  init(n){
    const deck=[];for(const s of SU)for(const r of RK)deck.push(r+s);
    for(let i=deck.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[deck[i],deck[j]]=[deck[j],deck[i]]}
    const s={n,deck,tc:deck[0],tr:su(deck[0]),hands:Array.from({length:n},()=>[]),out:Array(n).fill(false),table:[],disc:0,done:false,loser:-1,msg:''};
    for(let k=0;k<6;k++)for(const h of s.hands)h.push(s.deck.pop());
    let first=0,low=99;s.hands.forEach((h,i)=>h.forEach(c=>{if(su(c)===s.tr&&rk(c)<low){low=rk(c);first=i}}));
    startBout(s,first);s.msg=low<99?`@${first} has the lowest trump and attacks first.`:'';
    return s;
  },
  actors(s){return s.done?[]:s.ph==='def'?[s.def]:[s.thr[s.ti]]},
  apply(s,p,m){
    if(s.done||!m)return null;
    const h=s.hands[p];
    if(s.ph==='atk'&&p===s.thr[s.ti]){
      if(m.t==='play'){const c=m.c;if(!h.includes(c)||!canThrow(s,c))return null;h.splice(h.indexOf(c),1);s.table.push({a:c,d:null});s.ph='def';s.msg=`@${p} ${s.table.length>1?'threw in':'attacks with'} ${rn(c)}.`;return s}
      if(m.t==='pass'){if(!s.table.length)return null;s.msg=`@${p} ${p===s.att?'is done':'passes'}.`;s.ti++;advance(s);return s}
      return null;
    }
    if(s.ph==='def'&&p===s.def){
      const u=s.table.find(x=>!x.d);if(!u)return null;
      if(m.t==='beat'){const c=m.c;if(!h.includes(c)||!beats(c,u.a,s.tr))return null;h.splice(h.indexOf(c),1);u.d=c;s.ph='atk';s.ti=0;s.msg=`@${p} beat ${rn(u.a)} with ${rn(c)}.`;advance(s);return s}
      if(m.t==='take'){endBout(s,true);return s}
    }
    return null;
  },
  result(s){if(!s.done)return null;if(s.loser<0)return{winners:[],draw:true,text:'Everyone ran out of cards at the same time.'};return{winners:[...Array(s.n).keys()].filter(i=>i!==s.loser),text:`@${s.loser} is the durak!`}},
  status(s,me){
    if(s.ph==='def')return s.def===me?'Beat the card, or take.':`@${s.def} is defending…`;
    const a=s.thr[s.ti];
    if(a===me)return s.table.length?'Throw in a matching card, or tap Done.':'Your attack: play any card.';
    return `@${a} is ${s.table.length?'deciding whether to throw in':'attacking'}…`;
  },
  bot(s,p){
    const h=s.hands[p],tr=s.tr;
    if(s.ph==='def'){
      const u=s.table.find(x=>!x.d);const ok=h.filter(c=>beats(c,u.a,tr)).sort((a,b)=>cost(a,tr)-cost(b,tr));
      if(!ok.length)return{t:'take'};
      const c=ok[0];if(su(c)===tr&&rk(c)>=6&&s.deck.length>8&&s.table.length<=2)return{t:'take'};
      return{t:'beat',c};
    }
    const ok=h.filter(c=>canThrow(s,c)).sort((a,b)=>cost(a,tr)-cost(b,tr));
    if(!s.table.length)return{t:'play',c:ok[0]};
    const c=ok.find(c=>s.deck.length===0||(su(c)!==tr&&rk(c)<=4));
    return c?{t:'play',c}:{t:'pass'};
  },
  render(c){
    const s=c.s,tr=s.tr,me=c.me,n=s.n;
    const order=[];for(let k=1;k<=n;k++){const j=((me<0?k-1:me+k)%n);if(j!==me)order.push(j)}
    const role=i=>s.out[i]?`<span class="role">${T('Safe')}</span>`:i===s.def?`<span class="role d">${T('Defending')}</span>`:i===s.att?`<span class="role a">${T('Attacking')}</span>`:'';
    const ops=order.map(i=>`<div class="op ${c.acts.includes(i)?'on':''} ${s.out[i]?'out':''}"><b>${c.esc(c.names[i])}</b><small>${T(s.hands[i].length+' cards')}</small><br>${role(i)}</div>`).join('');
    const deck=`<div class="deck">${s.deck.length?cardH(s.tc,tr,'tc'):''}${s.deck.length>1?'<span class="pc back bk"></span>':''}<span class="n">${s.deck.length?T('Deck {n}',{n:s.deck.length}):T('Deck empty')}</span></div>`;
    const tbl=s.table.length?s.table.map(x=>`<div class="pair">${cardH(x.a,tr,x.d?'':'un')}${x.d?`<span class="dc">${cardH(x.d,tr)}</span>`:''}</div>`).join(''):`<span class="tinfo">${s.ph==='atk'?T('Table is empty'):''}</span>`;
    const h=me>=0?sortHand(s.hands[me],tr):[];
    const u=s.table.find(x=>!x.d);
    const ok=x=>c.my&&(s.ph==='def'?u&&beats(x,u.a,tr):canThrow(s,x));
    const hand=h.map(x=>`<button data-c="${okCard(x)?x:''}" class="${c.my?(ok(x)?'ok':'no'):''}" aria-label="${rn(x)}">${cardH(x,tr)}</button>`).join('');
    c.el.innerHTML=`<div class="dk"><div class="opps">${ops}</div><p class="tinfo">${T('Trump:')} <b style="color:${'hd'.includes(tr)?'#ff6b78':'#fff'}">${SYM[tr]}</b> · ${T('discarded {n}',{n:s.disc})}</p><div class="mid">${deck}<div class="tbl">${tbl}</div></div>${me>=0?`<div class="op ${c.my?'on':''}" style="min-width:0">${role(me)||`<b>${T('Your hand')}</b>`}</div>`:''}<div class="hand">${hand}</div></div>`;
    c.el.querySelector('.hand').onclick=e=>{const b=e.target.closest('[data-c]');if(!b||!c.my||!b.classList.contains('ok'))return;c.send({t:s.ph==='def'?'beat':'play',c:b.dataset.c})};
    const btn=[];
    if(c.my&&s.ph==='def')btn.push(`<button class="btn" id="dkTake">${T('Take the cards')}</button>`);
    if(c.my&&s.ph==='atk'&&s.table.length)btn.push(`<button class="btn hot" id="dkDone">${T(me===s.att?'Done':'Pass')}</button>`);
    c.ctl.innerHTML=btn.join('');
    const t=document.getElementById('dkTake');if(t)t.onclick=()=>c.send({t:'take'});
    const d=document.getElementById('dkDone');if(d)d.onclick=()=>c.send({t:'pass'});
  }
};
})();
