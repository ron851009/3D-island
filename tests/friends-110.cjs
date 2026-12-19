'use strict';
const assert=require('node:assert/strict'),create=require('./shore-fixture.cjs');
const k=create('grandpa'),{state,people,F,c,wait,arrive}=k;
const n=people.grandpa,p=c.makeFriendPath(n,.49,{x:12,z:16});
let departures=0,ended=0;
const visit={key:'grandpa',actor:n,landing:{name:'灣',x:10,z:20.5},
  area:q=>q.z<27&&q.x>4,near:()=>true,begin:()=>p.route(state.pos,2),
  step(dt){p.walk(1.4,dt)},close(){ended++;F.after(visit)},leave(){departures++;return true}};
F.register(visit);arrive();assert.equal(state.pos.x,10);
wait(5);assert.equal(F.active,visit);assert(F.distance(n,state.pos)<2.1);
assert.equal(n.collider.x,n.x);assert.equal(n.group.position.z,n.z);
state.fishingPhase='waiting';wait(1);assert(!F.active);assert.equal(departures,1);
assert.equal(ended,1);F.travel();wait(3);assert(!F.active);
state.fishingPhase='idle';wait(3);assert.equal(F.active,visit);
F.travel();assert(!F.active);assert.equal(ended,2);
c.colliders.push({x:13,z:17,minY:0,maxY:20,r:.8});
assert(!p.route({x:13,z:17}));
assert(p.route({x:12,z:16}));
console.log('110 OK: regional gates, route, body and collider, blocked endpoint, fishing, exit and resume');
