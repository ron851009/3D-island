'use strict';
const assert=require('node:assert/strict'),make=require('./ruins-fixture.cjs');
function start(mem={}){
  const k=make('?friends=1&spot=cat',mem),A=k.withCat();
  k.pos(-80.2,12.85);
  return {...k,A};
}
function step(k,dir){
  const {A,until,frame,pos}=k;
  until(()=>A.phase==='pause'||A.phase==='back');A.prompt(null).use();
  until(()=>A.phase==='walk');
  for(let i=1;i<=55;i++){pos(-80.2+dir*i*.025,12.85-i*.067);frame()}
  until(()=>A.phase==='part');
}
const k=start();step(k,1);
const mark=k.state.friendMemories.dialCat;assert(mark&&mark.z<10.5);
assert.equal(k.saved.length,2);assert.deepEqual(Object.keys(mark).sort(),['scene','x','z']);
const {F,A,state,cats,until,wait,saved}=start(JSON.parse(k.saved.at(-1)));
until(()=>A.phase==='welcome');until(()=>A.phase==='back');
assert(F.distance(A.cat,state.pos)<1);assert(!cats[0].greeting);
until(()=>A.phase==='lead');until(()=>A.phase==='wait');wait(1);
assert(A.cat.greeting.sit>.98);
assert(F.distance(A.cat,mark)<.52);
assert.equal(saved.length,0);assert.deepEqual(state.friendMemories.dialCat,JSON.parse(k.saved.at(-1)).dialCat);
wait(15);assert(!F.active);assert.equal(saved.length,0);
const nope=start();nope.until(()=>nope.A.phase==='pause');nope.A.prompt(null).use();
nope.until(()=>nope.A.phase==='walk');nope.pos(-76,9);nope.frame();
assert(!nope.F.active&&!nope.state.friendMemories.dialCat);
const again=start({dialCat:mark});step(again,-1);
assert(again.state.friendMemories.dialCat.x<-81);
console.log('107 OK: actual walk, separate identity, revisit, lead back to previous spot, turn and wait, reject position jumps');
