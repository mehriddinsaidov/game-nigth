/* Shared navigation for every page: a sticky top bar, bottom sheets (a centred dialog on desktop),
   a confirm dialog, and screen steps kept in browser history so the phone Back button goes back one screen.
   Nav.bar({title,sub,back,logo,actions})   back: a URL or a function; actions: [{icon,label,onClick}|{html}]
   Nav.sheet({title,body,actions,onClose})  body: HTML string or node; actions: [{label,hot,onClick,keep}]
   Nav.menu({title,items,lang,note})        items: [{label,icon,onClick,href,hidden}]
   Nav.rules(title,list)                    Nav.confirm(title,body,ok,cancel) → Promise<boolean>
   Nav.steps({base,show,guard})             Nav.go(step), Nav.back(), Nav.step */
window.Nav=(()=>{
const T=(s,v)=>window.T?window.T(s,v):s;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const st=document.createElement('style');st.textContent=`
.nbar{position:sticky;top:14px;z-index:20;display:flex;align-items:center;gap:10px;min-height:58px;padding:7px 8px;margin:-8px 0 0;border-radius:14px;
  background:rgba(12,58,37,.92);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:inset 0 0 0 1px var(--line,rgba(243,210,122,.45)),0 8px 18px rgba(0,0,0,.35)}
.nbar .nt{flex:1;display:grid;min-width:0}
.nbar h1{font-size:clamp(20px,4.6vw,28px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.15}
.nbar .ns{color:var(--mute,#cfe0cf);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nbar .ns:empty{display:none}
.nbar .na{display:flex;align-items:center;gap:6px;flex:none}
.nbar .logo{width:38px;height:38px;flex:none;border-radius:9px;box-shadow:0 2px 6px rgba(0,0,0,.4)}
.nib{display:inline-grid;place-items:center;width:44px;height:44px;flex:none;border-radius:50%;padding:0;border:2px solid var(--wood,#7a4a24);
  background:linear-gradient(#fffaf0,var(--cream2,#efe2c4));color:var(--paper-ink,#2b1d12);font:900 20px/1 var(--fb,system-ui);text-decoration:none;box-shadow:0 2px 0 var(--wood2,#4e2c12)}
.nib:active{transform:translateY(1px);box-shadow:none}
.nib svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.nsh{position:fixed;inset:0;z-index:40;display:grid;align-items:end;justify-items:center;background:rgba(6,24,15,.72);animation:nfade .18s}
.nsh .sb{width:100%;max-width:560px;max-height:86vh;overflow:auto;background:linear-gradient(var(--cream,#f7eedb),var(--cream2,#efe2c4));color:var(--paper-ink,#2b1d12);
  border-radius:18px 18px 0 0;padding:10px 20px calc(18px + env(safe-area-inset-bottom));display:grid;gap:12px;box-shadow:inset 0 0 0 6px var(--cream,#f7eedb),inset 0 0 0 8px var(--gold,#d9a93b),0 -10px 40px rgba(0,0,0,.5);animation:nup .22s ease-out}
.nsh .sb::before{content:"";justify-self:center;width:44px;height:5px;border-radius:3px;background:#cdb98e}
.nsh h2{color:var(--paper-ink,#2b1d12);font-size:24px}
.nsh p{margin:0;color:var(--paper-mute,#6f5a43)}
.nsh ul{margin:0;padding-left:22px;display:grid;gap:8px}
.nsh li::marker{color:var(--gold3,#9c7420)}
.nsh .sa{display:grid;gap:10px;margin-top:4px}
.nsh .sa .btn{min-height:50px;font-size:16px}
.nsh .nm{display:grid;gap:4px;margin:0 -6px}
.nsh .nm a,.nsh .nm button{display:flex;align-items:center;gap:14px;min-height:52px;padding:0 12px;border:0;border-radius:10px;background:none;color:inherit;font:800 17px var(--fb,system-ui);text-align:left;text-decoration:none}
.nsh .nm a:hover,.nsh .nm button:hover{background:rgba(156,116,32,.14)}
.nsh .nm i{font-style:normal;width:26px;text-align:center;color:var(--gold3,#9c7420);font-size:19px}
.nsh .nm .hot{background:linear-gradient(var(--gold2,#f3d27a),var(--gold,#d9a93b))}
.nsh .lng{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 6px 0;border-top:1px dashed #cdb98e;font-weight:800}
.nsh .lng .lang{--lang-bd:var(--wood,#7a4a24)}
@media(min-width:600px){.nsh{align-items:center;padding:20px}.nsh .sb{max-width:440px;border-radius:18px;padding:22px 24px}.nsh .sb::before{display:none}}
@media(max-width:560px){.nbar{top:8px;gap:6px;padding:6px}}
@keyframes nup{from{transform:translateY(40px);opacity:.4}}@keyframes nfade{from{opacity:0}}
@media(prefers-reduced-motion:reduce){.nsh,.nsh .sb{animation:none}}`;
document.head.appendChild(st);

const ICON={back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',close:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'};
const node=h=>{if(h instanceof Node)return h;const d=document.createElement('div');d.innerHTML=h;return d};

/* ---------- top bar ---------- */
function bar(o={}){
  const el=document.createElement('header');el.className='nbar';
  const b=o.back;
  el.innerHTML=(b?(typeof b==='string'?`<a class="nib" href="${esc(b)}" aria-label="${esc(T('Back'))}">${ICON.back}</a>`:`<button type="button" class="nib nback" aria-label="${esc(T('Back'))}">${ICON.back}</button>`):'')+
    (o.logo?`<img class="logo" src="/logo.svg" alt="">`:'')+
    `<div class="nt"><h1></h1><span class="ns"></span></div><div class="na"></div>`;
  if(typeof b==='function')el.querySelector('.nback').onclick=b;
  const na=el.querySelector('.na');
  for(const a of o.actions||[]){
    if(a.html!=null){na.appendChild(node(a.html).firstElementChild||node(a.html));continue}
    const x=document.createElement('button');x.type='button';x.className='nib';x.textContent=a.icon;x.setAttribute('aria-label',a.label);x.title=a.label;if(a.id)x.id=a.id;x.onclick=a.onClick;na.appendChild(x);
  }
  el.set=p=>{if('title' in p)el.querySelector('h1').textContent=p.title;if('sub' in p)el.querySelector('.ns').textContent=p.sub||''};
  el.set({title:o.title||'',sub:o.sub||''});
  return el;
}

/* ---------- sheets ---------- */
const open=[];
function sheet(o={}){
  const prevFocus=document.activeElement;
  const el=document.createElement('div');el.className='nsh';
  el.innerHTML=`<div class="sb" role="dialog" aria-modal="true"${o.title?' aria-labelledby="nsh-t'+open.length+'"':''}>${o.title?`<h2 id="nsh-t${open.length}">${esc(o.title)}</h2>`:''}</div>`;
  const sb=el.firstChild;
  if(o.body!=null){const b=node(o.body);if(b.tagName==='DIV'&&!b.className&&!(o.body instanceof Node))while(b.firstChild)sb.appendChild(b.firstChild);else sb.appendChild(b)}
  const acts=o.actions||[{label:T('Close')}];
  const done=v=>{if(!el.isConnected)return;el.remove();const i=open.indexOf(api);if(i>=0)open.splice(i,1);if(o.onClose)o.onClose(v);if(prevFocus&&prevFocus.focus&&prevFocus.isConnected)prevFocus.focus()};
  const api={el,close:done};
  if(acts.length){const sa=document.createElement('div');sa.className='sa';
    for(const a of acts){const x=document.createElement('button');x.type='button';x.className='btn'+(a.hot?' hot':'');x.textContent=a.label;x.onclick=()=>{if(a.onClick)a.onClick();if(!a.keep)done(a.value)};sa.appendChild(x)}
    sb.appendChild(sa)}
  el.addEventListener('click',e=>{if(e.target===el)done()});
  document.body.appendChild(el);open.push(api);
  const f=sb.querySelector(o.focus||'.sa .btn.hot,.sa .btn,button,a,input');if(f)f.focus();
  return api;
}
document.addEventListener('keydown',e=>{
  if(!open.length)return;
  if(e.key==='Escape'){e.preventDefault();open[open.length-1].close();return}
  if(e.key==='Tab'){const sb=open[open.length-1].el.firstChild,fs=[...sb.querySelectorAll('a[href],button:not([disabled]),input,select')].filter(x=>x.offsetParent);if(!fs.length)return;
    const a=fs[0],z=fs[fs.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
});
const closeAll=()=>{while(open.length)open[open.length-1].close()};

function menu(o={}){
  const box=document.createElement('div');
  const nm=document.createElement('nav');nm.className='nm';
  let s=null;
  for(const it of (o.items||[]).filter(x=>x&&!x.hidden)){
    const x=document.createElement(it.href?'a':'button');
    if(it.href)x.href=it.href;else x.type='button';
    if(it.hot)x.className='hot';
    x.innerHTML=`<i aria-hidden="true">${esc(it.icon||'')}</i><span>${esc(it.label)}</span>`;
    x.onclick=e=>{if(it.onClick){e.preventDefault();s.close();it.onClick()}};
    nm.appendChild(x);
  }
  box.appendChild(nm);
  if(o.note){const p=document.createElement('p');p.textContent=o.note;box.appendChild(p)}
  if(o.lang&&window.I18N){const l=document.createElement('div');l.className='lng';l.innerHTML=`<span>${esc(T('Language'))}</span>${I18N.switcher()}`;box.appendChild(l)}
  s=sheet({title:o.title||T('More'),body:box,actions:[{label:T('Close')}],focus:'.nm a,.nm button'});
  return s;
}
function rules(title,list){
  return sheet({title,body:`<ul>${list.map(r=>`<li>${r}</li>`).join('')}</ul>`,actions:[{label:T('Close'),hot:true}]});
}
function confirm(title,body,ok,cancel){
  return new Promise(res=>{
    let v=false;
    sheet({title,body:body?`<p>${esc(body)}</p>`:'',actions:[{label:cancel||T('Cancel'),hot:true},{label:ok||T('OK'),onClick:()=>{v=true}}],onClose:()=>res(v)});
  });
}

/* ---------- steps in history ---------- */
let cfg=null,cur='',idx=0,forced=false;
const url=s=>location.pathname+location.search+(s===cfg.base?'':'#'+s);
function steps(o){
  cfg=o;cur=o.base;idx=0;
  history.replaceState({nav:cur,i:0},'',url(cur));
  cfg.show(cur);
}
function go(s){
  if(!cfg||s===cur)return;
  idx++;cur=s;history.pushState({nav:s,i:idx},'',url(s));cfg.show(s);
}
function back(){
  if(!cfg||idx<=0){location.href='/';return}
  history.back();
}
addEventListener('popstate',async e=>{
  if(!cfg)return;
  const d=e.state&&e.state.nav?e.state:{nav:cfg.base,i:0};
  const to=d.nav,ti=+d.i||0;
  const restore=()=>{if(ti<idx)history.pushState({nav:cur,i:idx},'',url(cur));else history.replaceState({nav:cur,i:idx},'',url(cur))};
  if(open.length){closeAll();restore();return}
  if(forced){forced=false}
  else if(cfg.guard&&to!==cur){
    let ok=cfg.guard(cur,to);
    if(ok&&typeof ok.then==='function'){
      restore();
      if(await ok){forced=true;history.go(ti-idx)}
      return;
    }
    if(ok===false){restore();return}
  }
  cur=to;idx=ti;cfg.show(to);
});

return{bar,sheet,menu,rules,confirm,steps,go,back,closeAll,get step(){return cur}};
})();
