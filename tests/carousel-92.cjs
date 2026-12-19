const assert=require('node:assert/strict');
const {site,run,THREE,ground}=require('./wish-fixture.cjs')('wish-bridge','wish-paths','carousel-art');
const C=run('CarouselArt'),P=run('WishPaths'),root=new THREE.Group();
root.position.set(C.x,C.y,C.z);
for(let i=0;i<720;i++){
  const a=i*Math.PI/360,r=C.radius+.23,x=C.x+r*Math.sin(a),z=C.z+r*Math.cos(a);
  assert(!P.paved(x,z),'overlaps paving');
  assert(Math.abs(ground(x,z)-C.y)<.001);
}
assert(P.paved(C.gx,C.gz));
let ticks=0;
while(!C.prepare())assert(++ticks<10);
const model=C.build(root),refs=new Set();
let tris=0,calls=0;
root.traverse(o=>{
  if(!o.isMesh)return;
  calls++;
  const g=o.geometry;refs.add(g);tris+=g.index.count/3;
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  assert(g.boundingSphere.radius>0);
  for(let i=0,n=g.attributes.normal;i<n.count;i++){
    assert(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.98,o.name+' normal');
  }
});
assert(calls<=11&&refs.size===8&&tris<50000);
assert.equal(run('TideArt.staged.size'),0);
for(let i=0;i<3;i++){
  model.select(i);model.move(-i*Math.PI/3,0);root.updateMatrixWorld(true);
  assert.equal(model.pods[i].children[0].geometry,model.pods[i+3].children[0].geometry);
  assert.equal(model.holder.parent,model.pods[i]);
  assert.equal(new Set(model.seats).size,4);
  const p=model.seats[0].getWorldPosition(new THREE.Vector3());
  assert(Math.abs(Math.atan2(p.x-C.x,p.z-C.z)-C.gate)<1e-6);
  const ray=new THREE.Raycaster(p.clone().add(new THREE.Vector3(0,.4,0)),new THREE.Vector3(0,-1,0));
  assert(Math.abs(ray.intersectObject(model.pods[i],true)[0].point.y-p.y)<.0001);
}
console.log('Carousel geometry, saddles, road clearance',ticks,calls,refs.size,tris);
