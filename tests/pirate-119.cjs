'use strict';
const assert=require('node:assert/strict');
const {site:s,run,sandbox,ground,floor,read}=require('./pirate-fixture.cjs')();
const walk=run('WishPaths'),park=run('WishSite'),outside=sandbox.marineWalls.length;
s.reserve();
const walls=sandbox.colliders.filter(c=>c.tag==='pirate-deck');
assert.equal(walls.length,2);
assert.equal(sandbox.marineWalls.length,outside);
const hit=run(read('physics').split('function overlapsFoot7')[1].split('\n}')[0].replace(/^/,'function overlapsFoot7')+'\n}\noverlapsFoot7');
let checks=0,margin=Infinity;
for(const box of walls)for(let j=-20;j<=20;j++)for(let k=-12;k<=12;k++){
  const p=s.world(box.hx*j/20,(box.x-s.x)*Math.sin(s.yaw)+(box.z-s.z)*Math.cos(s.yaw)+box.hz*k/12);
  assert(Math.abs(ground(p.x,p.z)-s.y)<.01);
  assert(!walk.paved(p.x,p.z));
  margin=Math.min(margin,park.loop-walk.walk-park.radius(p.x,p.z));
  assert(Math.hypot(p.x-102.74,p.z+98)>4.78+1);
  assert(Math.hypot(p.x-92.65,p.z+89.2)>5.28+1);
  checks++;
}
for(let i=0;i<=720;i++){
  const a=i*Math.PI/360,r=park.loop-walk.walk;
  assert(!walls.some(b=>hit(park.x+r*Math.cos(a),park.z+r*Math.sin(a),b)));
}
for(let i=0;i<=120;i++)for(const dx of [-.46,0,.46]){
  const {x,z}=s.world(dx,3.04+6.76*i/120);
  assert(!walls.some(b=>hit(x,z,b)));
  assert(Math.abs(floor(x,z,s.y,true)-s.y)<.17);
}
assert(margin>1);
console.log('119 north lawn',s.x,s.z,'boarding',s.gx,s.gz,'samples',checks,'lane clearance',margin);
