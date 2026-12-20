'use strict';
// Host touch, keyboard and visibility listeners for the real ride controller.
module.exports=kit=>{
  const {T,site,read,run,sandbox}=kit;
  const events={};
  function node(id){
    const pressed=new Set();
    return {addEventListener(type,cb){events[type]=cb},id,
      classList:{add:x=>pressed.add(x),remove:(...xs)=>xs.forEach(x=>pressed.delete(x)),contains:x=>pressed.has(x)}};
  }
  const elements={},by=id=>elements[id]??=node(id);
  const state={grounded:true,started:true,pos:new T.Vector3(site.gx,5.8,site.gz),
    vel:new T.Vector3(),camYaw:.27,camPitch:.4,camZoom:1.2,fishingPhase:'idle'};
  const stamps=[],toasts=[];
  Object.assign(sandbox,{state,window:node('window'),document:Object.assign(node('document'),
    {getElementById:by,body:node('body')}),free55:()=>true,
    DreamMarket:{stamp:(...args)=>{stamps.push(args);return 'stamp'}},
    input:{},cancelIslandTouches(){},playerGroup:new T.Group(),updateView(){},wakeView(){},
    showToast:t=>toasts.push(t),hudText:(e,t)=>e.textContent=t,audio:{playShardCollect(){}}});
  run(read('star-rides').replace('const StarRides=', 'const PadRides='));
  const R=run('PadRides'),event=(name,id=1)=>events[name]({preventDefault(){},pointerId:id,clientX:4,code:'KeyE'});
  R.rides.length=0;
  let clock=0;
  function tick(dt=1/30){clock+=dt;R.step(clock,dt,0)}
  return {by,state,R,tick,event,stamps,toasts};
};
