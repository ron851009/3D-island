const assert=require('node:assert/strict');
const {ground,site,THREE,run}=require('./wish-fixture.cjs')('wish-bridge','wish-paths');
const paths=run('WishPaths'),{x,z,loop}=site;
const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0),eye=down.clone();
paths.root.updateMatrixWorld(true);paths.access.updateMatrixWorld(true);
function check(mesh,X,Z){
  assert(paths.paved(X,Z));
  ray.set(eye.set(X,10,Z),down);
  const hit=ray.intersectObject(mesh,true)[0];
  assert(hit&&hit.point.y>ground(X,Z)&&hit.point.y<ground(X,Z)+.12,'pavement '+X+' '+Z);
}
for(let i=0;i<360;i++){
  const a=(i+.3)*Math.PI/180;
  for(const r of [loop-1.53,loop,loop+1.53])check(paths.root,x+r*Math.cos(a),z+r*Math.sin(a));
}
for(const a of paths.angles)for(let r=.1;r<=loop;r+=.12)check(paths.root,x+r*Math.cos(a),z+r*Math.sin(a));
for(let i=1;i<paths.approach.length;i++){
  const prev=paths.approach[i-1],a=paths.approach[i];
  assert(Math.hypot(a.x-149,a.z+80)>2.46&&Math.hypot(a.x-146,a.z+75)>4.7);
  check(paths.access,(prev.x+a.x)*.5,(prev.z+a.z)*.5);
}
// Usable grass inside the loop for the four future attractions.
for(const [u,v,r] of [[8.8,.1,5],[-3.6,8.8,4.8],[-9.4,-2.1,4.7],[1,-9.8,4.4]]){
  for(let i=0;i<360;i++){
    const a=i*Math.PI/180;
    assert(!paths.paved(x+u+r*Math.cos(a),z+v+r*Math.sin(a)));
  }
}
console.log('Promenade surface, four spokes, plaza, approach and reserved lawns');
