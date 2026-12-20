'use strict';
const assert=require('node:assert/strict');
const {T,run,site,root}=require('./jelly-fixture.cjs')('jelly-art');
const art=run('JellyArt');
for(let i=0;i<7;i++){assert(!art.prepare());assert(!root.children.length)}
assert(art.prepare());
const m=art.build(root),p=new T.Vector3(),q=new T.Vector3();
let tris=0,calls=0;
assert.equal(run('TideArt.staged.size'),0);
root.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry;
  for(const id of ['position','normal','color'])assert(g.attributes[id].array.every(Number.isFinite));
  g.computeBoundingBox();assert(!g.boundingBox.isEmpty());
  assert(!o.castShadow);
  calls++;tris+=g.index.count/3;
});
assert(calls===7&&tris<28000,tris);
const box=key=>root.getObjectByName('star-tide-jelly-'+key).geometry.boundingBox;
const bell=box('bell'),car=box('cabin');
assert(car.min.y>.29&&bell.min.z> -1.29&&bell.max.y+site.rise<27.65);
assert(box('tower').max.y<=site.top-site.y);
const ray=new T.Raycaster();
for(const h of [0,4.7,12.8,site.rise]){
  m.move(h,1);root.updateMatrixWorld(true);
  for(const seat of m.seats){
    seat.getWorldPosition(p);
    assert(Math.abs(p.y-h-site.y-site.seatY)<1e-6);
    ray.set(q.copy(p).add(new T.Vector3(0,.28,0)),new T.Vector3(0,-1,0));
    assert(Math.abs(ray.intersectObject(root,true)[0].distance-.28)<1e-4);
    for(const x of [-.32,.32]){
      q.set(x,.028,0).applyMatrix4(seat.matrixWorld);
      ray.set(q,new T.Vector3(0,1,0));
      const roof=ray.intersectObject(root,true)[0];
      assert(roof&&roof.distance>1.62,roof?.distance);
    }
  }
}
for(let j=0;j<=50;j++){
  m.move(0,j/50);
  p.set(0,.487,-.076).applyQuaternion(m.guard.quaternion).add(m.guard.position);
  assert(p.z>1.2&&p.z<1.78);
}
const lit=root.getObjectByName('star-tide-jelly-glow').material;
run('WishArt.lighting(0)');const day=lit.emissiveIntensity;
run('WishArt.lighting(1)');assert(lit.emissiveIntensity>day+.6);
console.log('7 staged parts,',tris,'triangles. Rail, roof, four cushions and light cycle OK');
