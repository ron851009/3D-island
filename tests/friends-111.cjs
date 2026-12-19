'use strict';
const assert=require('node:assert/strict'),make=require('./shore-fixture.cjs');
for(const id of ['grandpa','teahost']){
  const k=make(id),{F,book,at,load,wait,c,state,arrive,people}=k;
  load('friend-village');
  const meet=()=>{arrive();at(()=>F.active?.phase==='offer');return F.active};
  const v=meet(),first=v.line;
  assert(people[id].friendVisit);
  wait(17);assert(!F.active);assert(!book.read(id));assert(!people[id].friendVisit);
  for(const alt of [false,true]){
    const u=meet(),a=u.prompt(null);
    assert(a.label&&a.alt);a.use(alt);a.use(!alt);wait(1.5);
    if(id==='teahost'){assert(u.bite>.9);assert.equal(c.playerGroup.children.length,1)}
    wait(3);
    assert.equal(book.read(id).event,(id==='grandpa'?['sea','light']:['cake','tea'])[+alt]);
    assert.equal(c.playerGroup.children.length,0);
    wait(7);assert(!people[id].friendVisit);
    assert.notEqual(meet().line,first);F.travel();wait(6);
  }
  meet().prompt(null).use();wait(.6);state.pos.x+=4;wait(1);
  assert(!F.active);assert.equal(c.playerGroup.children.length,0);
  assert.equal(book.read(id).event,id==='grandpa'?'light':'tea');
}
console.log('111 OK: lighthouse, sea, tea, cake, remembered choice, interruption, cleanup');
