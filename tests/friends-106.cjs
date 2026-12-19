'use strict';
const assert=require('node:assert/strict'),make=require('./ruins-fixture.cjs');
for(const hz of [20,30,60]){
  const {withCat,F,until,pos,cats,state,wait,c,frame}=make('?friends=1&spot=cat'),A=withCat();
  assert(F.catLanding);assert.equal(A.cat,cats[1]);pos(-80.2,12.85);
  until(()=>A.phase==='pause',9,hz);wait(1,hz);
  assert.equal(c.audio.calls,1);assert(A.cat.greeting.sit>.96);
  until(()=>A.phase==='nuzzle',5,hz);wait(.56,hz);
  assert(A.cat.greeting.rub>.6);assert(F.distance(A.cat,state.pos)<.77);
  const action=A.prompt(null);assert(action.valid55());action.use();action.use();
  assert(state.befriendedSpecies.cat);assert.equal(c.cropSnacks,5);assert(!cats[0].befriended);
  until(()=>A.phase==='walk',3,hz);
  for(let i=0;i<2*hz;i++){pos(-80.2,12.85-(i+1)*2/hz);frame(1/hz)}
  until(()=>A.phase==='part',3,hz);
  assert(F.distance(state.pos,A.cat)<2.36);
  wait(5);assert.equal(F.active,null);
}
const {withCat,F,until,pos,wait,c,state}=make();const a=withCat();pos(-80.2,12.85);
until(()=>a.phase==='rest');wait(19);
assert(!F.active&&!state.friendMemories.dialCat&&!state.befriendedSpecies.cat);
assert.equal(c.audio.calls,1);assert.equal(c.cropSnacks,5);
F.travel();a.cat.snackFollowing=true;wait(5);assert.equal(F.active,null);
console.log('106 OK: quiet approach, real cat loop, sit, head rub, single call, pet without spending, walk and release');
// Exercise both actions from the real interaction code. A refused farm write
// must not remove a snack. A double tap on an offered snack spends only one.
{
  const k=make(),{c,run,part,cats}=k;k.withCat();
  Object.assign(c,{animal55:()=>true,spawnHearts(){},spawnBurst(){},showToast(){},updateFriendCounter:()=>0,
    FARM_KEY:'farm',savePurchase:()=>false});
  run(part('ui','function canOfferSnack','rekindleBtn.addEventListener'));
  const target={species:'cat',obj:cats[0]};
  c.petIslandAnimal(target,false);assert.equal(c.cropSnacks,5);assert(!target.obj.snackFollowing);
  c.petIslandAnimal(target,true);assert.equal(c.cropSnacks,5);assert(!target.obj.snackFollowing);
  c.savePurchase=()=>true;
  c.petIslandAnimal(target,true);c.petIslandAnimal(target,true);
  assert.equal(c.cropSnacks,4);assert.equal(c.state.animalsFed,1);assert(target.obj.snackFollowing);
}
