/* Room chat for online games. Every player keeps their last few messages in their room presence (key "ch"),
   and everyone merges what they see, so chat needs nothing beyond the room the game already uses.
   Chat.attach(room,{nick})  adds a chat button to the top bar (.nbar) and starts listening
   Chat.detach()             removes it and forgets the conversation */
window.Chat=(()=>{
const T=(s,v)=>window.T?window.T(s,v):String(s).replace(/\{(\w+)\}/g,(m,k)=>v&&k in v?v[k]:m);
const MAX=200,KEEP=15,LOG=150;
const clean=(s,n)=>String(s||'').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
const QUICK=['👍','😂','😮','🔥','🎉','GG'];
const COLS=['#1c7a52','#2f6fdb','#c2410c','#9333ea','#be123c','#0e7490'];
const color=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))|0;return COLS[Math.abs(h)%COLS.length]};
const emojiOnly=s=>/^(\p{Extended_Pictographic}|\p{Emoji_Component}|‍|️|\s){1,8}$/u.test(s)&&!/^[\d#*\s]+$/.test(s);

const st=document.createElement('style');st.textContent=`
.cbtn{position:relative}
.cbtn .cbadge{position:absolute;top:-5px;right:-5px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:var(--gold,#e8b33a);color:#1d1503;
  font:800 11px/20px var(--fb,system-ui);text-align:center;box-shadow:0 0 0 2px #0b3125}
.cbtn .cbadge:empty{display:none}
.chat{position:fixed;z-index:38;right:16px;bottom:16px;width:360px;height:min(540px,calc(100vh - 110px));display:grid;grid-template-rows:auto 1fr auto auto;
  background:#fff;color:var(--paper-ink,#0f1f19);border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.45);overflow:hidden;animation:cup .22s cubic-bezier(.2,1,.4,1)}
.chat header{display:flex;align-items:center;gap:10px;padding:12px 12px 10px 18px;border-bottom:1px solid #e3e9e5}
.chat h2{flex:1;font:800 20px var(--fd,system-ui);color:var(--paper-ink,#0f1f19)}
.chat header small{color:var(--paper-mute,#5c6d65);font:600 13px var(--fb,system-ui)}
.chat .cx{display:grid;place-items:center;width:40px;height:40px;border:0;border-radius:12px;background:var(--cream2,#f4f7f5);color:inherit;padding:0}
.chat .cx svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round}
.chat ol{list-style:none;margin:0;padding:12px 14px;overflow-y:auto;display:flex;flex-direction:column;gap:3px;overscroll-behavior:contain}
.chat li{max-width:84%;align-self:flex-start;display:grid;gap:1px}
.chat li b{font:700 12px var(--fb,system-ui);margin:8px 0 1px 12px}
.chat li span{padding:8px 13px;border-radius:18px;background:var(--cream2,#f4f7f5);font:500 15px/1.4 var(--fb,system-ui);overflow-wrap:anywhere;white-space:pre-wrap}
.chat li.me{align-self:flex-end}
.chat li.me span{background:linear-gradient(180deg,var(--gold2,#f6cf62),var(--gold,#e8b33a));color:#1d1503}
.chat li.big span{background:none!important;font-size:34px;line-height:1.1;padding:2px 4px}
.chat li.sys{align-self:center;max-width:100%;color:var(--paper-mute,#5c6d65);font:600 12px var(--fb,system-ui);margin:8px 0 4px}
.chat .empty{margin:auto;text-align:center;color:var(--paper-mute,#5c6d65);font-size:14px;padding:20px}
.chat .cq{display:flex;gap:6px;padding:8px 12px 0;overflow-x:auto;scrollbar-width:none}
.chat .cq button{flex:none;min-height:36px;min-width:44px;padding:0 10px;border-radius:999px;border:1px solid #e3e9e5;background:#fff;font:700 16px var(--fb,system-ui)}
.chat .cq button:hover{background:var(--cream2,#f4f7f5)}
.chat form{display:flex;gap:8px;padding:10px 12px calc(12px + env(safe-area-inset-bottom))}
.chat input{flex:1;min-height:46px;border-radius:999px;border:1.5px solid var(--wood,#dde4df);background:var(--cream2,#f4f7f5);color:inherit;padding:0 16px;font:500 16px var(--fb,system-ui)}
.chat input:focus-visible{outline:0;border-color:var(--accent,#1c7a52);background:#fff;box-shadow:0 0 0 4px rgba(28,122,82,.16)}
.chat .cs{display:grid;place-items:center;width:46px;height:46px;flex:none;border:0;border-radius:50%;background:var(--accent,#1c7a52);color:#fff;padding:0}
.chat .cs:disabled{opacity:.4;cursor:default}
.chat .cs svg{width:20px;height:20px;fill:currentColor}
.ctoast{position:fixed;z-index:37;top:84px;right:16px;max-width:min(320px,calc(100vw - 32px));display:grid;gap:2px;text-align:left;padding:10px 14px;border:0;border-radius:16px;
  background:#fff;color:var(--paper-ink,#0f1f19);box-shadow:0 14px 34px rgba(0,0,0,.4);font:500 14px/1.35 var(--fb,system-ui);animation:cup .22s cubic-bezier(.2,1,.4,1)}
.ctoast b{font-size:12px}.ctoast span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:700px){
  .chat{left:0;right:0;bottom:0;width:auto;height:min(72vh,560px);height:min(72dvh,560px);border-radius:24px 24px 0 0;box-shadow:0 -20px 50px rgba(0,0,0,.45)}
  .ctoast{top:76px;right:12px}}
@keyframes cup{from{transform:translateY(24px);opacity:0}}
@media(prefers-reduced-motion:reduce){.chat,.ctoast{animation:none}}`;
document.head.appendChild(st);

let room=null,off=null,mine=[],seq=0,log=[],seen=new Set(),names=new Map(),first=true,isOpen=false,unread=0,lastSend=0;
let btn=null,panel=null,toast=null,toastT=null;
const $=s=>panel.querySelector(s);

function build(){
  panel=document.createElement('section');panel.className='chat';panel.hidden=true;
  panel.setAttribute('aria-label',T('Chat'));
  panel.innerHTML=`<header><h2>${T('Chat')}</h2><small class="cn"></small><button type="button" class="cx" aria-label="${T('Close chat')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
<ol role="log" aria-live="polite"></ol>
<div class="cq" role="group" aria-label="${T('Quick replies')}">${QUICK.map(q=>`<button type="button">${q}</button>`).join('')}</div>
<form autocomplete="off"><input maxlength="${MAX}" placeholder="${T('Message')}" aria-label="${T('Message')}" enterkeyhint="send"><button class="cs" aria-label="${T('Send')}" disabled><svg viewBox="0 0 24 24"><path d="M3.4 20.4 21 12 3.4 3.6l-.1 6.5L15 12 3.3 13.9z"/></svg></button></form>`;
  $('.cx').onclick=close;
  $('.cq').onclick=e=>{const b=e.target.closest('button');if(b)send(b.textContent)};
  const inp=$('input');
  inp.oninput=()=>$('.cs').disabled=!clean(inp.value,MAX);
  $('form').onsubmit=e=>{e.preventDefault();if(send(inp.value)){inp.value='';$('.cs').disabled=true}};
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
  document.body.appendChild(panel);
  toast=document.createElement('button');toast.type='button';toast.className='ctoast';toast.hidden=true;
  toast.onclick=()=>open();
  document.body.appendChild(toast);
}
function makeBtn(){
  const b=document.createElement('button');b.type='button';b.className='nib cbtn';b.title=T('Chat');
  b.innerHTML=`<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z"/></svg><span class="cbadge"></span>`;
  b.onclick=()=>isOpen?close():open();
  return b;
}

function attach(r){
  detach();
  if(!panel)build();
  room=r;mine=[];seq=0;log=[];seen=new Set();names=new Map();first=true;unread=0;lastSend=0;
  const na=document.querySelector('.nbar .na');
  btn=makeBtn();
  if(na)na.prepend(btn);else{btn.style.cssText='position:fixed;top:12px;right:12px;z-index:30';document.body.appendChild(btn)}
  off=room.onPeers(onPeers);
  render();
}
function detach(){
  if(off)try{off()}catch(e){}
  off=null;room=null;log=[];
  if(btn)btn.remove();btn=null;
  if(panel){panel.hidden=true;isOpen=false}
  hideToast();
}

function onPeers(ch){
  if(!room)return;
  const now=new Map(),fresh=[];
  for(const p of ch.peers||[]){
    const pr=p.presence;
    if(p.sameTab||!pr||!pr.role)continue;
    const nm=clean(pr.nm,16)||T('Player');now.set(p.peer,nm);
    if(!first&&!names.has(p.peer))fresh.push({sys:T('{n} joined',{n:nm}),t:0});
    const list=Array.isArray(pr.ch)?pr.ch.slice(-KEEP):[];
    const msgs=[];
    for(const m of list){
      if(!m||typeof m!=='object')continue;
      const k=p.peer+':'+(+m.n||0);if(seen.has(k))continue;seen.add(k);
      const x=clean(m.x,MAX);if(x)msgs.push({who:p.peer,nm,x,t:+m.t||0});
    }
    msgs.sort((a,b)=>a.t-b.t);fresh.push(...msgs);
  }
  if(!first)for(const [id,nm] of names)if(!now.has(id))fresh.push({sys:T('{n} left',{n:nm})});
  first=false;names=now;
  if(!fresh.length)return render();
  log.push(...fresh);if(log.length>LOG)log=log.slice(-LOG);
  const said=fresh.filter(m=>!m.sys);
  if(!isOpen&&said.length){unread+=said.length;showToast(said[said.length-1])}
  render(true);
}

function send(text){
  const x=clean(text,MAX);
  if(!x||!room)return false;
  const t=Date.now();if(t-lastSend<300)return false;lastSend=t;
  mine.push({n:++seq,t,x});mine=mine.slice(-KEEP);
  room.presence({ch:mine}).catch(()=>{});
  log.push({who:'',nm:T('You'),x,t,me:true});if(log.length>LOG)log=log.slice(-LOG);
  render(true,true);
  return true;
}

function render(added,force){
  if(btn){
    btn.querySelector('.cbadge').textContent=unread?(unread>9?'9+':unread):'';
    btn.setAttribute('aria-label',unread?T('Chat ({n} new)',{n:unread}):T('Chat'));
    btn.setAttribute('aria-expanded',isOpen);
  }
  if(!panel||panel.hidden)return;
  const n=names.size+1;
  $('.cn').textContent=T(n===1?'Only you here':'{n} in the room',{n});
  const ol=$('ol');
  const atEnd=ol.scrollHeight-ol.scrollTop-ol.clientHeight<60;
  ol.textContent='';
  if(!log.length){const li=document.createElement('li');li.className='empty';li.textContent=T('No messages yet. Say hi!');ol.appendChild(li)}
  let prev=null;
  for(const m of log){
    const li=document.createElement('li');
    if(m.sys){li.className='sys';li.textContent=m.sys;prev=null;ol.appendChild(li);continue}
    li.className=(m.me?'me':'')+(emojiOnly(m.x)?' big':'');
    const key=m.me?'me':m.who;
    if(!m.me&&prev!==key){const b=document.createElement('b');b.textContent=m.nm;b.style.color=color(m.who);li.appendChild(b)}
    const sp=document.createElement('span');sp.textContent=m.x;li.appendChild(sp);
    prev=key;ol.appendChild(li);
  }
  if(!added||atEnd||force)ol.scrollTop=ol.scrollHeight;
}

function open(){
  if(!room)return;
  isOpen=true;unread=0;hideToast();panel.hidden=false;render();
  if(matchMedia('(pointer:fine)').matches)$('input').focus();
}
function close(){
  if(!panel)return;
  const had=panel.contains(document.activeElement);
  isOpen=false;panel.hidden=true;render();
  if(had&&btn)btn.focus();
}
function showToast(m){
  if(!toast)return;
  toast.innerHTML='';
  const b=document.createElement('b');b.textContent=m.nm;b.style.color=color(m.who);
  const s=document.createElement('span');s.textContent=m.x;
  toast.append(b,s);toast.hidden=false;
  toast.style.animation='none';void toast.offsetWidth;toast.style.animation='';
  clearTimeout(toastT);toastT=setTimeout(hideToast,4000);
}
function hideToast(){clearTimeout(toastT);if(toast)toast.hidden=true}

return{attach,detach,open,close,get attached(){return !!room}};
})();
