const assert=require('node:assert/strict');
const {B,root,run,build,ground,THREE}=require('./dolphin-fixture.cjs')();
const P=run('WishPaths'),C=run('CarouselArt'),pool=build(B);
assert(Math.hypot(C.x-B.x,C.z-B.z)>C.radius+B.radius+1);
for(let i=0;i<720;i++){
  const a=i*Math.PI/360,r=B.radius+.17,x=B.x+r*Math.cos(a),z=B.z+r*Math.sin(a);
  assert(!P.paved(x,z),'parade, plaza or path overlap');
  assert(Math.abs(ground(x,z)-B.y)<.001);
}
assert(P.paved(B.gx,B.gz));
root.updateMatrixWorld(true);
const ray=new THREE.Raycaster(),point=new THREE.Vector3(),down=new THREE.Vector3(0,-1,0);
for(let i=-47;i<48;i++){
  ray.set(point.set(B.x+i*.1+.001,12,B.z+.02),down);
  const hits=ray.intersectObjects([pool.surface,pool.shore]);
  assert.equal(hits.length,1);
  assert(Math.abs(hits[0].point.y-B.y-B.water)<1e-6);
}
for(let i=1;i<=6;i++){
  ray.set(point.set(B.x+.05,12,B.z+5.18+i*.169),down);
  const hits=ray.intersectObject(pool.shore);
  assert.equal(hits.length,1);
  assert(Math.abs(hits[0].point.y-B.y)<.06);
}
assert(!pool.surface.castShadow);
console.log('Dolphin basin, path and carousel clearance, 720 perimeter probes, 95 water rays, 6 planks');
