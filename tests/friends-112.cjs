'use strict';
const assert=require('node:assert/strict'),make=require('./shore-fixture.cjs');
for(const id of ['grandma','captain']){
  const k=make(id),{F,book,at,load,wait,c,state,arrive,people,pos,frame}=k;
  load('friend-village');load('friend-outings');
  const meet=()=>{arrive();at(()=>F.active?.phase==='offer');F.active.prompt().use();return F.active};
  const v=meet(),n=people[id];
  wait(1);
  if(id==='captain'){
    assert(v.casting&&n.angling);assert.equal(state.fishingPhase,'together');
    c.stopFishing();
  }else{
    assert(v.carrying);wait(3);assert(!book.read(id));k.classes.add('modal');frame();k.classes.delete('modal');
  }
  wait(6);assert(!F.active);assert(!book.read(id));
  meet();
  if(id==='grandma'){
    for(let i=1;i<=60;i++){pos(-16+i*.05,22);frame()}
    at(()=>!!book.read(id),4);assert.equal(book.read(id).event,'basket');
  }else{
    wait(3);assert(c.scene.getObjectByName('villager-silver').visible);
    wait(2);assert(!c.scene.getObjectByName('villager-silver'));
    assert.equal(book.read(id).fish,'silver');assert.equal(state.fishingPhase,'idle');
    wait(8);meet();wait(5);assert.equal(book.read(id).fish,'blue');
  }
  wait(10);assert(!v.casting&&!v.carrying&&!n.friendVisit);
}
console.log('112 OK: move with basket, no idle credit, two casts and release, alternate fish and retract');
