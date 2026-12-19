const assert=require('node:assert/strict');
const state={camZoom:1.8};
const {THREE,T,run}=require('./coast-fixture.cjs')(['coast-art','coast-ride'],{state});
const C=run('CoastRide'),r=C.ride,root=new THREE.Group();
root.position.set(T.x,T.y,T.z);
const m=r.model=r.build(root),eye=new THREE.Vector3(),q=new THREE.Quaternion();
const h=new THREE.Vector3(),right=h.clone();
const ray=new THREE.Raycaster(),platform=root.getObjectByName('star-tide-coast-platform');
assert(platform);
for(const [w,b,fps] of [[874,402,30],[402,874,60],[390,844,120],[932,430,120]]){
  const a={t:0},cam=new THREE.PerspectiveCamera(w>b?54:62,w/b,.05,500);
  state.camYaw=r.yaw;state.camPitch=r.pitch;m.start(a);
  let turn=0,displacement=0,loss=0;
  for(let i=0;i<r.duration*fps;i++){
    a.t=i/fps;m.pose(0,1/fps,a);
    if(a.speed>0)assert(m.gates.every(g=>g.rotation.x===0));
    C.view(a,cam,1/fps);
    root.updateMatrixWorld(true);cam.updateMatrixWorld(true);
    right.set(1,0,0).applyQuaternion(cam.quaternion);
    assert(Math.abs(right.y)<1e-6);
    if(i){
      displacement=Math.max(displacement,eye.distanceTo(cam.position)*fps);
      turn=Math.max(turn,q.angleTo(cam.quaternion)*fps);
    }
    q.copy(cam.quaternion);eye.copy(cam.position);
    for(const seat of m.seats){
      h.set(0,seat===m.seats[0]?.65:.87,0);seat.localToWorld(h);
      const atStation=a.s<12||a.s>101;
      if(atStation||a.s>55&&a.s<88){
        ray.set(eye,h.clone().sub(eye).normalize());ray.far=eye.distanceTo(h);
        if(ray.intersectObjects(atStation?[platform]:[m.roof,m.tunnel],false).length)loss++;
      }
      h.project(cam);assert(Math.abs(h.x)<.925&&Math.abs(h.y)<.86&&Math.abs(h.z)<1);
    }
  }
  m.stop(a);assert.equal(state.camZoom,1.8);assert(m.gates.every(g=>g.rotation.x>1));
  console.log('camera',w,b,{turn,displacement,loss});
  assert(turn<.55&&displacement<19&&loss===0);
}
console.log('PASS 83 locked restraints, level horizon, clear tunnel and framing');
