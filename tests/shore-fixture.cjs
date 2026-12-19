'use strict';
const ruins=require('./ruins-fixture.cjs'),{read}=require('./friends-fixture.cjs');
module.exports=(key='',notes={},search='?friends=1&spot='+key)=>{
  const k=ruins(search),{c,run,load,part,THREE:T,F,pos,state,frame}=k;
  load('friend-notes');load('village-evening');
  const book=run('FriendNotes');
  state.friendNotes=book.restore(notes);
  const v=read('village');
  run(v.slice(v.indexOf('function lighthouseKeeper614'),v.indexOf('function createVillagerNPC')));
  const make=id=>"createVillagerNPC({\n        id: '"+id+"'";
  run(part('village',make('grandpa'),make('painter'))+part('village',make('scholar'),"const shopX =").trim().slice(0,-1));
  const people=Object.fromEntries(run('npcs').map(n=>[n.id,n]));
  Object.assign(c,{ISLAND_STAMPS:[],FARM_KEY:"farm",cropSnacks:3,islandPost:{mark(){}},renderBuddyChips(){},
    camera:new T.PerspectiveCamera(62,390/844,.1,300),savePurchase:()=>true,
    teleportToSpot(name,x,z){F.travel();pos(x,z)},fish55:()=>true,findFishingWaterPoint:()=>({x:32,z:39,yaw:.5}),
    fishingRodGroup:new T.Group(),bobberGroup:new T.Group(),fishLine:new T.Group(),stopFishing(){state.fishingPhase='idle'},
    spawnExpandingRing(){},playerGroup:new T.Group(),audio:{playAnimalSound(){},playSplash(){}}});
  Object.assign(state,{befriendedSpecies:{},animalsFed:0,camYaw:0,facing:0,bobberPos:new T.Vector3()});
  function wild(){
    const A=k.withCat();load('creature-joints');
    run(read('coast').slice(read('coast').indexOf('const eyeBlackMat')));
    run(part('rides','const turtles =','const butterflies'));
    run(part('animals','for(const [actors,radius,height]','function clearTrail7'));
    return A;
  }
  function arrive(){F.start();return state.pos}
  const at=(check,t=20,hz=30)=>k.until(check,t,hz);
  return {...k,book,people,arrive,at,wild};
};
