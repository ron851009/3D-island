'use strict';
const assert=require('node:assert/strict');
const {site:s,T,run,root}=require('./parade-fixture.cjs')('parade-art');
const art=run('ParadeArt');
let n=0;
while(!art.prepare())assert(++n<=10);
assert.equal(n,10);
const model=art.build(root),unique=new Set();
let total=0,count=0;
root.traverse(o=>{
  assert(!o.isLight);
  if(!o.isMesh)return;
  const g=o.geometry;
  assert(!o.castShadow);
  assert(g.attributes.position.array.every(Number.isFinite));
  assert(g.attributes.normal.array.every(Number.isFinite));
  assert(g.index.array.every(x=>x<g.attributes.position.count));
  unique.add(g);total+=g.index.count/3;count++;
});
assert.equal(unique.size,10);assert(total<30000&&count===15);
const v=new T.Vector3(),u=new T.Vector3(),r=new T.Matrix4(),eye=new T.Vector3(s.gx,s.y,s.gz);
for(let t=0;t<s.lap;t+=.57){
  model.move(t);root.updateMatrixWorld(true);
  for(const {obj,toy,tires} of model.carts){
    obj.getWorldPosition(u);
    obj.getWorldDirection(v);
    assert(Math.abs(v.x*(u.x-s.x)+v.z*(u.z-s.z)+s.lane)<1e-5);
    for(const wheel of tires)assert(Math.abs(wheel.position.y-.31)<1e-6);
    r.copy(obj.matrixWorld).invert();
    for(const m of obj.children){
      const points=m.geometry.attributes.position;
      for(let i=0;i<points.count;i+=3){
        v.fromBufferAttribute(points,i).applyMatrix4(m.matrixWorld).applyMatrix4(r);
        assert(Math.abs(v.x)<2.19&&Math.abs(v.z)<1.04&&v.y>-.001&&v.y<3.21);
      }
    }
  }
}
for(const [i,t] of s.pass.entries()){
  model.move(t);
  const o=model.carts[i].obj;
  o.getWorldPosition(u);o.getWorldDirection(v);
  assert(v.dot(eye.clone().sub(u).normalize())>.999);
}
console.log('Three floats, deck orientation, wheel contact, track bounds, triangles',total);
