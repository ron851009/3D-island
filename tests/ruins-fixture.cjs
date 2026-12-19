'use strict';
const {setup,read}=require('./friends-fixture.cjs');
module.exports=(search,memories={})=>{
  const base=setup(search),{c,run,load,THREE:T,state,F}=base;
  const identity=o=>o,scene=new T.Scene(),saved=[];
  Object.assign(c,{scene,colliders:[],marineWalls:[],vistaOccluders:[],vistaTreeOccluders:[],placedBuilds:[],indoorBuilds:[],
    balloonState:{y:1,targetY:0},stoneBrickTex:null,terrainDetailTex:null,woodGrainTex:null,softGlowTex:null,
    registerVistaOccluder:identity,boundFixedInstances(){},shadeRoot(){},softenCrown(){},islandTrees:[],canopyZones:[],
    farmWoodMat:new T.MeshBasicMaterial(),villageFixture(){},detailZone(x,z,fn){fn(scene)},
    camera:new T.PerspectiveCamera(55,390/844,.1,500),innerWidth:390,innerHeight:844,
    audio:{playAnimalSound(){}},saveJournalProgress(){saved.push(JSON.stringify(state.friendMemories));return true}});
  state.friendMemories=memories;
  load('terrain');load('physics');load('village-parts');load('keeper-motion');load('village-trio');
  const part=(name,a,b)=>{const src=read(name);let i=src.indexOf(a),j=src.indexOf(b,i+1);
    if(i<0||j<=i)throw Error(a);return src.slice(i,j)};
  run(part('sky','function wrapAngle','function updateCompass'));
  run(part('state','function clearLine55','function altar55'));
  run(part('storage','function restoreFriends','function saveJournalProgress'));
  const src=read('islands');
  run(src.slice(0,src.indexOf('const FARM_X')));
  run(part('islands','const restSpots','addScenicBench(34,'));
  run('const npcs=[];'+part('village','function createVillagerNPC','createVillagerNPC({')+
    part('village',"createVillagerNPC({\n        id: 'painter'","createVillagerNPC({\n        id: 'scholar'"));
  c.colliders.push({x:-70,z:12,r:1});
  load('friend-path');load('friend-art');load('friend-painter');
  const P=run('PetalVisit'),n=P.actor,cats=run('cats'),bench=run('restSpots[0]');
  const refresh=run('contactGrid7.refresh');
  const pos=(x,z)=>state.pos.set(x,c.getWalkableHeight(x,z),z);
  let time=0;
  function frame(dt=1/30){
    time+=dt;refresh();F.tick(dt);P.leave(dt);
    n.motion.update(n,F.distance(n,state.pos),time,dt);
    return time;
  }
  function until(check,seconds=20,hz=30){
    for(let i=0;i<seconds*hz;i++){if(check())return;frame(1/hz)}
    if(!check())throw Error('timeout '+P.phase+' '+n.x+' '+n.z+' '+JSON.stringify(state.pos));
  }
  function wait(t,hz=30){for(let i=0;i<Math.round(t*hz);i++)frame(1/hz)}
  return {...base,scene,saved,part,frame,until,wait,pos,bench,P,n,cats};
};
