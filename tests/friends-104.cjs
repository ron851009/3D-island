'use strict';
const assert=require('node:assert/strict'),make=require('./ruins-fixture.cjs');
for(const hz of [20,30,60]){
  const {c,n,F,P,pos,state,until,wait,bench,saved}=make();
  until(()=>P.phase==='ask',14,hz);
  assert.match(P.line,/等一陣風/);
  assert.equal(P.prompt({type:'npc',npc:n}),null);
  until(()=>P.phase==='bench',16,hz);
  assert.equal(n.windSeat,1);
  assert(Math.abs(n.x-n.collider.x)<1e-7);assert(!state.sittingSpot);
  pos(-72.9,18.15);const act=P.prompt({spot:bench});
  assert(act.valid55());act.use();act.use();
  assert(state.sittingSpot.friend);
  assert(F.distance(n,state.pos)>.95);assert.equal(n.motion.easel.parent,c.scene);
  wait(2,hz);assert.equal(saved.length,0);
  if(hz===20){state.sittingSpot=null;wait(.3);assert.equal(saved.length,0)}
  else {wait(3,hz);assert.equal(saved.length,1);assert.match(P.line,/花瓣/)}
  wait(14,hz);assert(!n.windVisit&&!n.windSeat);assert(Math.abs(n.x-n.homeX)<.02);
  assert.equal(F.active,null);
}
const {F,pos,state,P,until,wait,saved,n}=make();
until(()=>P.phase==='ask');wait(38);assert(!F.active&&!n.windVisit);assert.equal(saved.length,0);
pos(-60,15);wait(.5);pos(-73,17);until(()=>P.phase==='ask');F.travel();pos(99,-80);wait(.1);
assert(!n.windVisit&&!F.active&&!state.sittingSpot);assert.equal(state.pos.x,99);
console.log('104 OK: r128 painter, collisions, two places, voluntary sit, ignore, stand, teleport, recovery');
