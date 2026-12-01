const vm=require('vm'),fs=require('fs'),path=require('path');
module.exports=function(name){
  const ctx={document:{createElement:()=>({}),head:{appendChild(){}}},window:{},console,Math,JSON};
  vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'..','games',name+'.js'),'utf8'),ctx);
  return ctx.window.GAME;
};
