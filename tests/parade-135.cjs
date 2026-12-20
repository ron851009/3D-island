'use strict';
const assert=require('node:assert/strict');
const k=require('./parade-fixture.cjs')('parade-art');
const {site:s,sandbox,root,run}=k,A=run('ParadeArt');
sandbox.DreamMarket={};const state=sandbox.state={market:{stamps:{}}};
const npc=require('./parade-cast-fixture.cjs')(k);
while(!A.prepare()){}
assert(npc.ready());
const model=A.build(root),guests=npc.build(model);
for(const n of guests.cast){
  assert.equal(n.motion.mesh.geometry,n.seller.motion.mesh.geometry);
  assert.notEqual(n.motion.mesh.skeleton,n.seller.motion.mesh.skeleton);
}
for(const fps of [15,30,60]){
  const r={t:0},messages=[];
  guests.start(r);
  for(const n of guests.cast)assert(n.seller.onParade&&!n.seller.group.visible);
  for(let j=0;j<=34*fps;j++){
    r.t=j/fps;model.move(r.t);
    for(let i=0;i<3;i++)if(j===Math.round((s.pass[i]-1)*fps)){
      assert(guests.tap(r));assert(!guests.tap(r));assert.equal(state.emote,'wave');
    }
    guests.pose(r,1/fps);
    for(let i=0;i<3;i++)if(j===Math.round(s.pass[i]*fps)){
      assert.equal(r.reply,i);messages.push(r.readout);
      const actor=guests.cast[i],motion=actor.motion;
      assert(actor.group.visible);
      assert(motion.joints.hand1.position.y>1.29);
      for(const d of [-1,1]){
        const f=motion.joints['boot'+d];
        assert(Math.abs(f.position.y-.18)<.002);
        assert(Math.abs(f.position.x-.137*d)<.001);
      }
      assert(Math.abs(motion.headG.rotation.y)<.6);
    }
  }
  assert.equal(new Set(messages).size,3);
  guests.stop();assert.equal(state.emote,null);
  guests.cast.forEach(({seller},i)=>assert(!seller.onParade&&seller.group.visible===(i===0)));
  if(fps===15)assert.match(messages[0],/餅乾/);else assert.match(messages[0],/又來/);
  state.market.stamps.parade={score:0};
}
console.log('Three market friends, skinned hands and planted feet, no duplicate customers, repeats, return');
