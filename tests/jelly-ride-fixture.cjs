'use strict';
module.exports=()=>{
  const k=require('./jelly-fixture.cjs')('jelly-art','jelly-motion','jelly-camera');
  const {run,T,site,read,sandbox}=k;
  const pad=require('./pirate-pad.cjs')(k);
  const {state,tick,R}=pad;
  const members={},labels=[],tones=[],market=sandbox.DreamMarket;
  market.registerRide=()=>{};
  market.sheet={launch(){market.open=true;labels.length=0},close(){market.open=false},page(){},
    panel:{contains:b=>labels.includes(b)},button(title,click){
      const b={title,click,classList:{add(){}},setAttribute(k,v){this[k]=v}};
      labels.push(b);return b;
    }};
  state.market={stand:{sold:0},family:{go:false},stamps:{}};
  Object.assign(sandbox,{familyMotion:{pose(){}},islandFamily:{status:{follow:'pup'}},
    islandFete:{},VillaLife:{},audio:{audible:()=>true,levels:{effects:true},_playTone:hz=>tones.push(hz)}});
  for(const file of ['jelly-ride','park-family','expressions'])run(read(file).replace(/\bStarRides\b/g,'PadRides'));
  const ride=run('JellyRide.ride'),crew=run('ParkFamily'),face=run('GirlFace');
  for(const id of ['dad','mom','pup'])members[id]={mesh:new T.Group(),offset:0};
  const click=label=>labels.find(o=>o.title.startsWith(label)).click();
  return {...k,...pad,click,labels,members,ride,crew,face,tones,cl:sandbox.document.body.classList};
};
