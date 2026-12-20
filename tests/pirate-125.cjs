'use strict';
// Count the ride only. Actors, the island and the HUD are shared game assets.
// Check the scene graph as well as draw calls so an invisible duplicate fails.
const assert=require('node:assert/strict');
const k=require('./pirate-fixture.cjs')('pirate-art','pirate-camera','pirate-motion');
const {T,site,read,run,sandbox}=k;
const {state,R,tick,event,stamps}=require('./pirate-pad.cjs')(k);
sandbox.DreamMarket.registerRide=()=>{};
Object.assign(sandbox,{islandFamily:{status:{}},ParkFamily:{unseat(){}},audio:{audible:()=>false}});
run(read('pirate-ride').replace(/\bStarRides\b/g,'PadRides'));
const r=run('PirateRide.ride'),camera=run('PirateCamera'),cam=new T.PerspectiveCamera(54,844/390,.1,512);
const staged=run('TideArt.staged');
function stats(){
  let calls=0,triangles=0,bytes=0;
  const ids=[],materials=new Set();
  r.root.traverse(o=>{
    ids.push(o.uuid);
    if(!o.isMesh)return;
    const g=o.geometry;
    ids.push(g.uuid);
    materials.add(o.material);
    calls++;triangles+=g.index.count/3;
    bytes+=g.index.array.byteLength;
    for(const a of Object.values(g.attributes))bytes+=a.array.byteLength;
    assert(!o.castShadow&&!o.material.map);
  });
  return {calls,triangles,bytes,materials:materials.size,ids};
}
state.pos.x=0;
for(let i=0;i<20;i++)tick();
assert(!r.root&&staged.size===0);
state.pos.x=site.gx;
for(let i=1;i<=6;i++){
  tick();assert(!r.model);assert.equal(staged.size,i);
}
tick();assert(r.root.parent&&r.model&&staged.size===0);
const base=stats();
assert(base.calls===6&&base.materials===2&&base.triangles<25000&&base.bytes<2e6);
let poses=0;
const original=r.model.pose;
r.model.pose=function(t,dt,trip,m,h){poses++;original(t,dt,trip,m,h)};
for(let n=0;n<600;n++)tick();
assert.equal(poses,0);
let frames=0;
for(let i=0;i<18;i++){
  R.begin(r,{party:i%2?'solo':'all'});
  event('pointerdown');
  for(let j=0;R.active&&j<915;j++){
    if(j===512)event('pointercancel');
    tick();frames++;
    if(!R.active)break;
    camera.view(R.active,cam);
    assert(Number.isFinite(cam.position.y+state.pos.x+state.pos.y+state.pos.z));
    if(j===320)assert.deepEqual(stats(),base);
  }
  assert(!R.active);
  assert.equal(r.model.axis.rotation.z,0);
  state.pos.x=0;tick();assert(!r.root.parent);
  state.pos.x=site.gx;tick();assert(r.root.parent);
  assert.deepEqual(stats(),base);
}
assert.equal(stamps.length,18);assert.equal(poses,frames);assert.equal(staged.size,0);
console.log('18 trips,',frames,'frames, static when idle, re-entry reuse',JSON.stringify({...base,ids:undefined}));
