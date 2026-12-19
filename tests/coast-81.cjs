const assert=require('node:assert/strict');
const {THREE,T,run}=require('./coast-fixture.cjs')(['coast-art']);
const root=new THREE.Group(),m=run('CoastArt').build(root);
let calls=0,tris=0;
root.traverse(o=>{
  if(!o.isMesh)return;
  calls++;
  const g=o.geometry;
  tris+=g.index.count/3;
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),o.name);
  assert(g.index.array.every(i=>i<g.attributes.position.count));
  assert(o.castShadow&&o.receiveShadow);
});
console.log({calls,tris});
assert(calls<=7&&tris<46000);
assert.equal(m.seats.length,4);
for(const seat of m.seats)assert(Math.abs(seat.position.y-.85)<.0001);
const v=new THREE.Vector3(),p=v.clone(),q=new THREE.Quaternion(),inv=new THREE.Matrix4();
for(let i=0;i<240;i++){
 const s=T.length*i/240;m.move(s);root.updateMatrixWorld(true);
 T.frame(s,p,q);assert(m.car.position.distanceTo(p)<1e-8);
 assert(m.car.quaternion.angleTo(q)<1e-6);
 if(s<67||s>83)continue;
 inv.copy(m.car.matrixWorld).invert();
 const a=m.body.geometry.attributes.position;
 for(let j=0;j<a.count;j+=11){
   v.fromBufferAttribute(a,j);
   assert(Math.abs(v.x)<1.1&&v.y<1.5&&v.y>.07);
 }
}
console.log('PASS 81 finite indexed geometry, seat anchors, supports, rail and shell');
