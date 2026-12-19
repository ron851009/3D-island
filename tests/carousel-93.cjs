'use strict';
// Simulate all three saddles and both aspect ratios with real r128 projection.
const assert=require('node:assert/strict');
const {sandbox,run,THREE:T}=require('./wish-fixture.cjs')('wish-bridge','wish-paths','carousel-art');
let notes=0,muted=false,entry;
const state={camZoom:1.45,camPitch:.132,camYaw:1.39,currentSkyMix:.65};
Object.assign(sandbox,{state,DreamMarket:{registerRide:r=>entry=r},islandFamily:{status:{}},
  audio:{audible:()=>!muted,levels:{effects:true},_playTone(){notes++}}});
run(require('node:fs').readFileSync(require('node:path').join(__dirname,'../js/carousel.js'),'utf8'));
const C=run('Carousel'),R=run('StarRides'),r=C.ride,root=new T.Group();
assert(R.rides.includes(r)&&entry===r);
root.position.set(r.x,r.y,r.z);
const m=r.model=r.build(root),point=new T.Vector3();
const cam=new T.PerspectiveCamera(54,874/402,.2,960),check=p=>{
  point.copy(p).project(cam);
  assert(Math.abs(point.x)<.98&&Math.abs(point.y)<.83&&point.z<1&&point.z>0,JSON.stringify(point));
};
const v=new T.Vector3();
for(const hz of [10,24,30,60,120]){
  let a=0;
  for(let i=0;i<=hz*r.duration;i++){
    const b=C.phase(i/hz);assert(b>=a&&b-a<.05/hz);a=b;
  }
  assert.equal(a,1);
}
for(let index=0;index<3;index++){
  const a={ride:r,t:0,score:0,booking:{index,party:'all'}};
  m.start(a);
  assert.equal(state.camZoom,1);assert.equal(m.seats[0],m.chairs[index]);
  for(let i=0;i<=250;i++){
    a.t=i/10;m.pose(a.t,.1,a);
    root.updateMatrixWorld(true);
    const p=m.seats[0].getWorldPosition(v);
    assert(Math.abs(Math.hypot(p.x-r.x,p.z-r.z)-3.561)<.0001);
    assert(p.y>=r.y+1.6349&&p.y<=r.y+2.046);
    for(const portrait of [false,true]){
      cam.aspect=portrait?402/874:874/402;
      cam.fov=portrait?62:54;
      cam.zoom=C.zoom(cam.aspect,a);
      cam.updateProjectionMatrix();
      C.view(a,cam,.1);cam.updateMatrixWorld();
      for(const [k,chair] of m.seats.entries()){
        chair.getWorldPosition(v);check(v);
        v.y+=[.87,1.08,1.06,.57][k];check(v);
      }
      assert(Math.abs(cam.matrixWorld.elements[1])<1e-7);
    }
    if(a.action.includes('敲星鈴')){m.tap(a);m.tap(a)}
  }
  assert.equal(a.score,3);m.stop(a);
  assert.equal(state.camZoom,1.45);assert(!m.holder.visible);
  muted=true;
}
assert.equal(notes,6);
console.log('Carousel phase, world seats, both viewports, bells, mute, solo reset');
