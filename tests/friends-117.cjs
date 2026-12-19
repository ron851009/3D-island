'use strict';
const assert=require('node:assert/strict'),make=require('./wild-fixture.cjs');
function world(key,normal=false){
  const k=make(key,{},normal?'':undefined);
  k.load('friend-outings');k.load('friend-stargaze');
  return k;
}
const k=world('grandpa'),{load,arrive,F,at,step,state,people,pets,c,book,wait}=k;
const homes=new Set(pets.map(a=>a.islandFriend?.key||a.id));
assert.equal(homes.size,21);
for(const [id,home] of book.homes){
  const a=pets.find(a=>(a.islandFriend?.key||a.id)===id);
  assert.equal(a.homeX,home.x,id);assert.equal(a.homeZ,home.z,id);
}
people.grandpa.outing={direction:1};
const keeper=people.grandpa;
c.makeFriendPath(keeper,.51,{x:12,z:16}).place(14,28.75);
arrive();assert(F.awaitingActor(keeper));assert.equal(keeper.z,16);assert.equal(keeper.collider.z,16);
at(()=>F.active?.phase==='offer');
const option=F.active.prompt(null);
option.use(true);wait(1);k.classes.add('modal');step();
assert(!F.active&&!book.read('grandpa'));option.use();wait(6);
assert(!people.grandpa.friendVisit);k.classes.clear();
arrive();at(()=>F.active?.phase==='offer');F.active.prompt().use(true);wait(4.5);
assert.equal(book.read('grandpa').event,'light');
assert.equal(Object.keys(state.friendNotes.friends).length,1);
const el={style:{}};
for(const [w,h] of [[320,568],[390,844],[844,390],[932,430]]){
  c.innerWidth=w;c.innerHeight=h;
  const camera=c.camera;
  camera.aspect=w/h;camera.updateProjectionMatrix();
  camera.position.copy(state.pos);camera.position.y+=2.8;camera.position.z+=5;
  camera.lookAt(state.pos.x,state.pos.y+1,state.pos.z);camera.updateMatrixWorld();
  assert(F.active.caption(el));assert(parseFloat(el.style.left)<w-35);
  assert(parseFloat(el.style.top)<h*.6);
}
F.travel();k.pos(26,77);wait(1);assert(!people.grandpa.friendVisit);
const regular=world('',true);
assert(!regular.F.preview);
regular.pos(-12,163.5);regular.wait(30);assert(!regular.F.active);
regular.at(()=>regular.F.active?.phase==='offer',13);
assert.equal(regular.F.active.key,'teahost');
const first=regular.F.active.prompt();regular.wait(12);
assert(!regular.F.active);assert(!regular.book.read('teahost'));
first.use();assert(!regular.book.read('teahost'));
regular.F.travel();regular.pos(-5,9);regular.wait(45);
assert(!regular.F.active);assert.equal(regular.saved.length,0);
regular.c.document.hidden=true;regular.F.tick(850);regular.c.document.hidden=false;
regular.wait(5);assert(!regular.F.active);
// The walk and poses own one original root per animal. No cloned rigs or per-frame props.
const count=regular.scene.children.length;
regular.pos(380,380);let nearby=0;
for(const a of regular.pets){
  if(a.islandFriend){
    const check=a.islandFriend.near;
    a.islandFriend.near=(...args)=>{nearby++;return check(...args)};
  }
}
for(let i=0;i<18000;i++)regular.F.tick(1/30);
assert.equal(nearby,0);assert.equal(regular.scene.children.length,count);
assert(!regular.F.active);regular.pos(-5,9);regular.at(()=>regular.F.active,6);
assert(regular.F.active.actor);assert.equal(regular.saved.length,0);
const cat=world('cat');cat.arrive();cat.at(()=>cat.F.active?.phase==='pause');assert.equal(cat.F.active.cat.id,'dialCat');
const painter=world('painter');painter.arrive();painter.at(()=>painter.P.phase==='ask');
assert.equal(painter.P.actor.id,'painter');
console.log('117 OK: all 21 identities, pause and resume, self-contained links, quiet play, rejected stale input, four views, 18,000 distant ticks');
