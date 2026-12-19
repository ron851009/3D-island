'use strict';
const assert=require('node:assert/strict'),{setup}=require('./friends-fixture.cjs');
for(const [host,quick] of [['ron851009.github.io',false],['main.3d-island-27b.pages.dev',false],
                          ['3d-island-27b.pages.dev',true],['localhost',true]]){
  const {F,classes,c,state,advance}=setup('?friends=1',host);
  assert.equal(F.preview,quick);
  let open=0,closed=0,total=0;
  for(let i=0;i<2;i++)F.register({near:()=>true,begin(){assert.equal(++open,1);total++;return true},
    close(){closed++;open--},step(){return null}});
  for(const key of ['sittingSpot','buildMode','trainRiding','ferrisRiding','balloonRiding','sailing','gliding','inWater','inHouse','emote','cinematicTimer','whisperTimer']){
    state[key]=1;advance(4);state[key]=0;
  }
  for(const key of ['modal','photo-mode','open']){classes.add(key);advance(5);classes.clear()}
  state.fishingPhase='waiting';advance(4);state.fishingPhase='idle';
  c.document.hidden=true;advance(8);c.document.hidden=false;
  state.vel.x=1;advance(5);state.vel.x=0;
  assert.equal(open,0);advance(3);assert.equal(open,1);
  advance(1);assert.equal(total,1);
  F.travel();assert.equal(closed,1);assert.equal(open,0);
  advance(4);assert.equal(open,quick?1:0);
  advance(605);assert.equal(open,1);assert.equal(total,2);
  state.pos.x=0;advance(.1);assert.equal(open,0);
}
console.log('102 OK: exclusive visits, idle/away, interrupts, preview and production pacing');
