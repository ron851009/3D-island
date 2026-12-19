const assert=require('node:assert/strict');
const {B,root,run,build,THREE}=require('./dolphin-fixture.cjs')('dolphin-boats');
const D=run('DolphinBoats'),{boats,seats}=build(D);
root.updateMatrixWorld(true);
let triangles=0;
assert.equal(new Set(seats).size,4);
for(const [i,boat] of boats.entries()){
  const g=boat.children[0].geometry;
  triangles+=g.index.count/3;
  for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite));
  const pos=g.attributes.position;
  for(let j=0;j<pos.count;j++)
    assert(Math.hypot(pos.getX(j),pos.getZ(j))<D.radius+.005,'detail outside bumper');
  const [x,z]=D.spawn[i];
  assert(Math.hypot(x,z)+D.radius<B.inside);
  for(let j=0;j<i;j++)assert(Math.hypot(x-D.spawn[j][0],z-D.spawn[j][1])>2*D.radius);
}
for(const seat of seats){
  const p=seat.getWorldPosition(new THREE.Vector3()),down=new THREE.Vector3(0,-1,0);
  const ray=new THREE.Raycaster(p.clone().addScaledVector(down,-.21),down);
  const hit=ray.intersectObject(seat.parent,true)[0];
  assert(Math.abs(p.y-hit.point.y)<.0001);
}
assert(seats[0].position.distanceTo(seats[3].position)>.62);
assert.equal(seats[3].parent,boats[0]);
assert(triangles<21000);
console.log('3 hulls and 4 cushion contacts, hull triangles',triangles);
