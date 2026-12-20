'use strict';
const assert=require('node:assert/strict');
const {T,root,site,run}=require('./pirate-fixture.cjs')('pirate-art');
const art=run('PirateArt');
for(let i=0;i<6;i++){assert.equal(art.prepare(),false);assert.equal(root.children.length,0)}
assert(art.prepare());
const m=art.build(root);
let calls=0,tri=0;
root.traverse(o=>{
  if(!o.isMesh)return;
  calls++;
  const g=o.geometry;
  tri+=(g.index||g.attributes.position).count/3;
  for(const a of ['position','normal','color'])assert(g.attributes[a].array.every(Number.isFinite));
});
assert(calls<=6&&tri<25000);
assert.equal(m.seats.length,4);
const p=new T.Vector3(),q=new T.Vector3(),ray=new T.Raycaster(),inv=new T.Matrix4();
m.move(0,1);root.updateMatrixWorld(true);
for(const a of m.seats){
  a.getWorldPosition(p);
  ray.set(q.copy(p).add(new T.Vector3(0,.25,0)),new T.Vector3(0,-1,0));
  assert(Math.abs(ray.intersectObject(m.boat,true)[0].distance-.25)<.001);
}
let lowest=Infinity,reach=0,rear=0,front=0;
const samples=[];
m.boat.traverse(o=>{
  if(!o.isMesh)return;
  const attr=o.geometry.attributes.position;
  for(let i=0;i<attr.count;i++){
    p.fromBufferAttribute(attr,i).applyMatrix4(o.matrix);
    samples.push([p.x,p.y-site.pivot]);
    rear=Math.min(rear,p.z);front=Math.max(front,p.z);
  }
});
for(let n=-88;n<=88;n++){
  const a=site.limit*n/88;
  m.move(a,1);root.updateMatrixWorld(true);
  inv.copy(root.matrixWorld).invert();
  m.axis.getWorldPosition(p).applyMatrix4(inv);
  assert(p.distanceTo(q.set(0,site.pivot,0))<1e-6);
  const c=Math.cos(a),s=Math.sin(a);
  for(const [x,y] of samples){
    lowest=Math.min(lowest,site.pivot+x*s+y*c);
    reach=Math.max(reach,Math.abs(x*c-y*s));
  }
}
assert(lowest>.2075+.18&&reach<5.12&&rear> -1.07&&front<1.17,[lowest,reach,rear,front].join());
for(let n=0;n<=48;n++){
  m.move(0,n/48);
  p.set(0,.487,-.073).applyQuaternion(m.bar.quaternion).add(m.bar.position);
  assert(p.z>=.566&&p.z<1.15);
}
console.log({calls,tri,clearance:lowest-.2075,reach,rear,front});
