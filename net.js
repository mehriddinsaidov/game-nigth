/* Online rooms over public MQTT relays: every player publishes one "presence" object; the host's carries the game state. */
window.Net=(()=>{
  const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
  if(typeof mqtt==='undefined'||!mqtt.connect)return null;
  return{join(name,role){return new Promise((res,rej)=>{
    const myId=Math.random().toString(36).slice(2,12),base='gamehub/v1/'+name,mine=base+'/p/'+myId;
    let me={},n=0,handlers=[],done=false,left=false,beat=null,fireT=null,connectedAny=false;
    const seen=new Map(),clients=[];
    const list=()=>[...seen].map(([id,s])=>({peer:id,sameTab:id===myId,presence:s.p}));
    const fire=()=>{if(fireT)return;fireT=setTimeout(()=>{fireT=null;const ps=list();handlers.forEach(h=>h({peers:ps}))},0)};
    const pub=()=>{n++;const msg=JSON.stringify({n,t:Date.now(),p:me});seen.set(myId,{n,p:{...me},at:Date.now()});fire();
      for(const c of clients)if(c.connected)c.publish(mine,msg,{retain:true,qos:0})};
    const onMsg=(topic,buf)=>{
      const id=topic.slice(base.length+3);if(!id||id===myId)return;
      const s=String(buf||'');
      if(!s){if(seen.delete(id))fire();return}
      let d;try{d=JSON.parse(s)}catch(e){return}
      if(!d||typeof d!=='object'||!d.p||typeof d.p!=='object'||Math.abs(Date.now()-(+d.t||0))>90000)return;
      const old=seen.get(id);
      if(old&&old.n>=+d.n&&old.t===d.t){old.at=Date.now();return}
      if(old&&+d.t<old.t)return;
      seen.set(id,{n:+d.n,t:+d.t,p:d.p,at:Date.now()});fire();
      if(!done&&role==='guest'&&d.p.role==='host')ok();
    };
    const api={peers:list,onPeers(h){handlers.push(h);fire();return()=>{handlers=handlers.filter(x=>x!==h)}},
      presence(patch){for(const k in patch){if(patch[k]===null)delete me[k];else me[k]=patch[k]}pub();return Promise.resolve()},
      leave(){left=true;clearInterval(beat);for(const c of clients){try{if(c.connected)c.publish(mine,'',{retain:true,qos:0});c.end(false)}catch(e){}}return Promise.resolve()}};
    function ok(){if(done)return;done=true;
      beat=setInterval(()=>{if(left)return;pub();const now=Date.now();let ch=false;for(const [id,s] of seen)if(id!==myId&&now-s.at>35000){seen.delete(id);ch=true}if(ch)fire()},10000);
      res(api)}
    const fail=type=>{if(done)return;done=true;left=true;for(const c of clients)try{c.end(true)}catch(e){};const e=new Error(type);e.type=type;rej(e)};
    BROKERS.forEach((url,i)=>{
      let c;try{c=mqtt.connect(url,{clientId:'gh_'+myId+'_'+i,clean:true,keepalive:30,reconnectPeriod:3000,connectTimeout:10000,will:{topic:mine,payload:'',retain:true,qos:0}})}catch(e){return}
      clients.push(c);
      c.on('connect',()=>{
        c.subscribe(base+'/p/+',{qos:0});
        if(!connectedAny){connectedAny=true;if(role==='host')ok();else setTimeout(()=>fail('peer-unavailable'),8000)}
        if(n)c.publish(mine,JSON.stringify({n,t:Date.now(),p:me}),{retain:true,qos:0});
      });
      c.on('message',onMsg);c.on('error',()=>{});
    });
    setTimeout(()=>{if(!connectedAny)fail('network')},12000);
  })}};
})();
