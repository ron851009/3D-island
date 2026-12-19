'use strict';
const assert=require('node:assert/strict'),make=require('./wild-fixture.cjs');
for(const id of ['fox0','blossomCat','turtle0','crab0']){
  const k=make(id),{book,wait,F,state,offer,pets,pos,at}=k;
  assert.equal(pets.filter(a=>a.islandFriend).length,20);
  const a=offer(),v=F.active,n=v.actor;
  assert.equal(v.key,id);assert.equal(!!a.alt,id==='fox0'||id==='blossomCat');
  a.use();wait(.7);
  if(id==='fox0'){
    at(()=>v.phase==='wait');assert(!book.read(id));
    pos(n.x+1,n.z);wait(.3);
  }else if(id==='crab0')assert(state.friendWave>0);
  else if(id==='blossomCat'){assert(n.greeting.rub>.35);assert(v.stroke)}
  else assert(Math.abs(n.flippers[0].rotation.y)>.01);
  at(()=>v.phase==='part');
  assert.equal(book.read(id).event,{fox0:'find',crab0:'play',blossomCat:'pet',turtle0:'rest'}[id]);
  wait(15);assert(!F.active);assert(!v.phase);assert(!state.friendWave);
  assert(!state.friendMemories.dialCat);
}
console.log('115 OK: fox lead and wait, separate blossom cat, turtle flippers, crab claw and wave');
