'use strict';
const assert=require('node:assert/strict');
const k=require('./pirate-fixture.cjs')('pirate-art','pirate-camera');
const {T,root,site,run}=k,cam=new T.PerspectiveCamera(54,2,.05,500);
const m=k.build(run('PirateArt')),camera=run('PirateCamera');
const p=new T.Vector3();
let frames=0,maxSide=0;
function screens(){
  for(const [w,h] of [[375,667],[320,568],[390,844],[430,932],[375,915],[768,1024],[844,390],[740,326],[1024,768],[1366,1024],[720,720]]){
    cam.aspect=w/h;cam.zoom=Math.min(1,2*cam.aspect);
    cam.fov=cam.aspect>=1.2?54:cam.aspect<.75?62:58;cam.updateProjectionMatrix();
    for(let n=-44;n<=44;n++){
      const angle=site.limit*n/44;
      m.move(angle,1);root.updateMatrixWorld(true);camera.view({angle},cam);cam.updateMatrixWorld(true);
      assert(Math.abs(cam.matrixWorld.elements[1])<1e-6);
      for(const chair of m.seats)for(const z of [-.28,.24])for(const x of [-.31,.31])for(const y of [0,1.39]){
        p.set(x,y,z).applyMatrix4(chair.matrixWorld).project(cam);
        assert(p.z>0&&p.z<1&&Math.abs(p.y)<.91&&Math.abs(p.x)<.92,JSON.stringify({w,h,n,p}));
        maxSide=Math.max(maxSide,Math.abs(p.x));
      }
      // Include the handles above the illuminated compass, even in landscape.
      p.set(0,site.pivot+.856,.874).applyMatrix4(root.matrixWorld).project(cam);
      assert(Math.abs(p.y)<.97,JSON.stringify({w,h,n,top:p.y}));
      frames++;
    }
  }
}
(async()=>{
  screens();
  const poses=await require('./park-seat-fixture.cjs')(k,m,m.bar,[-site.limit,0,site.limit]);
  console.log({poses,frames,maxSide});
})().catch(e=>{console.error(e);process.exitCode=1});
