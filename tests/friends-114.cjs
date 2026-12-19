'use strict';
const assert=require('node:assert/strict'),make=require('./wild-fixture.cjs');
const k=make('rabbit2'),{book,wait,c,offer,F,state,pets}=k;
for(const [kind,count] of [['rabbit',6],['deer',3]]){
  assert.equal(pets.filter(a=>a.islandFriend?.key.startsWith(kind)).length,count);
}
let action=offer();
assert.match(action.label,/跳/);assert(action.alt);
wait(15);assert(!F.active);assert(!book.read('rabbit2'));
action=offer();const total=c.cropSnacks;
c.savePurchase=()=>false;action.use(true);
assert.equal(c.cropSnacks,total);assert.equal(state.animalsFed,0);assert(!book.read('rabbit2'));
c.savePurchase=()=>true;action.use(true);action.use(true);wait(11);
assert.equal(c.cropSnacks,total-1);assert.equal(state.animalsFed,1);
assert.equal(book.read('rabbit2').food,'sunflower');assert(!book.read('rabbit1'));
c.cropSnacks=0;action=offer();assert.equal(action.alt,'');action.use();wait(3);
assert.equal(book.read('rabbit2').event,'play');assert(book.read('rabbit2').waiting);
assert(state.befriendedSpecies.rabbit);assert.equal(c.cropSnacks,0);
const d=make('deer0');d.arrive();d.at(()=>!!d.F.active);assert.equal(d.F.active.phase,'watch');
d.at(()=>d.F.active?.phase==='offer');d.F.active.prompt().use();d.wait(2);assert(!d.book.read('deer0'));
for(let i=1;i<=64;i++){d.pos(-5+i*.048,9);d.step()}
d.wait(1);assert.equal(d.book.read('deer0').event,'walk');assert(!d.book.read('deer1'));
console.log('114 OK: rabbit play, shy deer, moving together, ignore, repeat, hunger, zero stock, rollback');
