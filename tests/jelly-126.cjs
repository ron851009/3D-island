'use strict';
const assert=require('node:assert/strict');
const k=require('./jelly-fixture.cjs')('pirate-site');
const {site:r,park,run,ground,floor,sandbox,read,T}=k;
const paths=run('WishPaths'),pirate=run('PirateSite'),outside=sandbox.marineWalls.length;
const forest=read('forest'),isles=read('islands');
Object.assign(sandbox,{islandTrees:[],woodGrainTex:null});
run(forest.slice(0,forest.indexOf('const pineSpots')));
run(isles.slice(isles.indexOf('const blossomBarkMat'),isles.indexOf('blossomTreeCoords.forEach')));
k.load('wish-garden');
const trees=sandbox.islandTrees.map(t=>new T.Box3().setFromObject(t.group));
assert.equal(trees.length,13);
pirate.reserve();k.R.add({...r,id:'jelly'});
const wall=sandbox.colliders.find(c=>c.tag==='jelly-deck');
assert(wall&&wall.maxY>=r.y+r.seatY+r.rise+1.45);
assert.equal(sandbox.marineWalls.length,outside);
let clearance=Infinity,samples=0;
for(let a=0;a<360;a++)for(let n=1;n<=8;n++){
  const d=n*r.radius/8,t=a*Math.PI/180;
  const {x,z}=r.world(Math.sin(t)*d,Math.cos(t)*d);
  assert(!paths.paved(x,z));
  assert(Math.abs(ground(x,z)-r.y)<.01);
  assert(Math.hypot(x-pirate.x,z-pirate.z)>5.79);
  assert(Math.hypot(x-92.65,z+89.2)>5.28+1);
  assert(Math.hypot(x-102.74,z+98)>4.78+1);
  clearance=Math.min(clearance,park.loop-paths.walk-park.radius(x,z));samples++;
}
assert(clearance>1.48);
for(let i=0;i<=90;i++)for(const u of [0,-.69,.69]){
  const {x,z}=r.world(u,4.91+(9.36-4.91)*i/90);
  assert(Math.abs(floor(x,z,r.y,true)-r.y)<.12);
  for(const c of sandbox.colliders)if(c.r)assert(Math.hypot(x-c.x,z-c.z)>c.r+.42);
}
// Lines from a rider's eye level to the sea, including the actual tree crowns.
const eye=new T.Vector3(r.x,r.y+r.rise+r.seatY+1,r.z);
for(let i=-26;i<=26;i++){
  const a=i*Math.PI/180,end=r.world(42*Math.sin(a),-42*Math.cos(a));
  const point=new T.Vector3(end.x,0,end.z);
  assert(ground(end.x,end.z)<0);
  const ray=new T.Ray(eye,point.clone().sub(eye).normalize());
  for(const tree of trees)assert(!ray.intersectsBox(tree));
  for(let j=0;j<=90;j++){
    const p=eye.clone().lerp(point,j/90);
    assert(p.y>ground(p.x,p.z)+.4);
  }
}
console.log('Western lawn',samples,'promenade clearance',clearance,'53 sea sightlines, 273 approach points');
