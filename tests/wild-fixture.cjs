'use strict';
const k=require('./shore-fixture.cjs');
module.exports=(id,previous,search)=>{
  const w=k(id,previous,search),{c,run,load,F,state,arrive,pos}=w;
  w.wild();load('friend-village');load('friend-wild');load('friend-keepsake');
  const pets=run('[...rabbits,...foxes,...deers,...turtles,...crabs,...cats]');
  const step=(dt=1/30)=>{
    w.frame(dt);
    for(const a of pets)if(!a.id)a.islandFriend?.pose(dt);
  };
  function at(check,seconds=18){
    for(let i=0;i<seconds*30&&!check();i++)step();
    if(!check())throw Error(id+' timeout '+F.active?.phase+' '+JSON.stringify(state.pos));
  }
  function wait(seconds){for(let i=0;i<seconds*30;i++)step()}
  function offer(){
    arrive();at(()=>F.active?.phase==='offer');
    return F.active.prompt();
  }
  return {...w,pets,step,wait,at,offer};
};
