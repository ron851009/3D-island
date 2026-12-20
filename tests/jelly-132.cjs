'use strict';
// Cost of the tower itself, excluding the reused player and family, with
// scene detach/re-entry between trips. No timing assumption about the host.
const assert=require('node:assert/strict');
const {T,ride:r,state,site,R,tick,event,run,cl,stamps}=require('./jelly-ride-fixture.cjs')();
const C=run('JellyCamera'),cam=new T.PerspectiveCamera(54,844/390,.1,512);
const cache=run('TideArt.staged');
function measure(){
  const ids=[],materials=new Set();let tris=0,bytes=0,calls=0;
  r.root.traverse(o=>{
    ids.push(o.uuid);assert(!o.isLight);
    if(!o.isMesh)return;
    const g=o.geometry;
    ids.push(g.uuid);materials.add(o.material.uuid);
    calls++;tris+=g.index.count/3;
    bytes+=g.index.array.byteLength;
    for(const a of Object.values(g.attributes))bytes+=a.array.byteLength;
    assert(!o.material.map&&!o.castShadow&&!o.material.transparent);
  });
  return {ids,tris,bytes,calls,materials:materials.size};
}
state.pos.x=-25;
for(let i=0;i<70;i++)tick();
assert(!r.model&&cache.size===0);
state.pos.x=site.gx;
for(let i=1;i<=7;i++){
  tick();assert.equal(cache.size,i);assert(!r.model);
}
tick();assert(r.model&&r.root.parent&&cache.size===0);
const initial=measure();
assert(initial.bytes<1600000&&initial.calls===7&&initial.materials===2&&initial.tris<28000);
let frames=0,poses=0;
const pose=r.model.pose;
r.model.pose=function(t,dt,trip,m,h){poses++;pose(t,dt,trip,m,h)};
for(let i=0;i<600;i++)tick();
assert.equal(poses,0);
for(let i=0;i<18;i++){
  R.begin(r,{party:i%3?'all':'solo',drop:!!(i%2)});
  assert(R.active);
  for(let j=0;j<910&&R.active;j++){
    if(j===295||j===519){event('pointerdown');event('pointerup')}
    tick();frames++;
    if(!R.active)break;
    C.view(R.active,cam,1/30);
    assert(Number.isFinite(cam.position.x+state.pos.y+cam.position.z));
    if(j===410)assert.deepEqual(measure(),initial);
  }
  assert(!R.active&&!cl.contains('jelly-riding')&&!cl.contains('jelly-landing'));
  assert.equal(r.model.car.position.y,0);
  state.inHouse=true;tick();assert(!r.root.parent);
  state.inHouse=false;state.pos.x=-25;tick();assert(!r.root.parent);
  state.pos.x=site.gx;tick();assert(r.root.parent);
  assert.deepEqual(measure(),initial);
}
assert.equal(stamps.length,18);assert.equal(frames,poses);assert.equal(cache.size,0);
console.log('18 rides,',frames,'frames, no idle poses, resources stable',JSON.stringify({...initial,ids:undefined}));
