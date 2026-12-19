// A top ray must see exactly one tread above the approach at each end.
// Count faces, not just meshes. Both colours used to share one buffer.
const assert=require('node:assert/strict');
const {scene,floor,ground,run,THREE}=require('./wish-fixture.cjs')('wish-bridge','wish-paths');
const b=run('wishBridge'),paths=run('WishPaths'),ray=new THREE.Raycaster();
const down=new THREE.Vector3(0,-1,0),v=new THREE.Vector3();
scene.updateMatrixWorld(true);
let samples=0,clearance=10;
for(const end of [0,1])for(let i=0;i<25;i++)for(let j=0;j<11;j++){
  const d=.018+j*.0443,s=end?b.length+d:-d,u=(i-12)*.1543+.0009;
  const x=b.ax+b.sin*s+b.cos*u,z=b.az+b.cos*s-b.sin*u;
  ray.set(v.set(x,12,z),down);
  const hits=ray.intersectObject(b.root,true);
  assert.equal(hits.length,1,'overlapping treads at end '+end+' x='+u);
  const top=hits[0].point.y;
  const path=ray.intersectObjects([paths.root,paths.access],true);
  const road=Math.max(ground(x,z),path[0]?.point.y??-100);
  clearance=Math.min(clearance,top-road);
  assert(Math.abs(floor(x,z,5.8,true)-top)<.0001);
  assert(b.top(end)-top<.22 && top>road+.024);
  samples++;
}
console.log('Single landing surface, road clearance and foot height',samples,clearance);
