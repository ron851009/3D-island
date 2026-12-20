'use strict';
const assert=require('node:assert/strict');
const k=require('./pirate-fixture.cjs')('pirate-art','pirate-camera');
const {ctx,run:actor,glb,avatar,tailor,rail,motion,rider,girl}=require('./train-seat.cjs');
const {T,root,site,run}=k,cam=new T.PerspectiveCamera(54,2,.05,500);
const m=k.build(run('PirateArt')),camera=run('PirateCamera');
Object.assign(k.sandbox,{IslandRail:rail,CoastArt:{prepare(){}}});
k.load('coast-ride');
m.move(0,1);root.updateMatrixWorld(true);
m.bar.geometry.computeBoundingBox();
const guard=m.bar.geometry.boundingBox.clone().applyMatrix4(m.bar.matrix);
const padded=guard.translate(m.seats[0].position.clone().negate());
const place=run('CoastRide.seatHero'),p=new T.Vector3(),q=new T.Quaternion(),inv=new T.Matrix4();
let poses=0,frames=0,maxSide=0;
function verify(cut){
  const live=avatar.live,mesh=live?.mesh||girl.mesh,id=(live?'live':'fallback')+' '+(cut||'denim');
  tailor.fit(mesh,cut,!!live);
  for(const a of [-site.limit,0,site.limit]){
    m.move(a,1);root.updateMatrixWorld(true);
    place(m,rider);
    motion.pose(girl,'seat',1,1/30);live?.tick(1,1/30);
    rider.updateMatrixWorld(true);
    const chair=m.seats[0];
    assert(rider.quaternion.angleTo(chair.getWorldQuaternion(q))<1e-6);
    inv.copy(chair.matrixWorld).invert().multiply(mesh.matrixWorld);
    let low=Infinity,sole=Infinity,bar=Infinity;
    for(let i=0;i<mesh.geometry.attributes.position.count;i++){
      mesh.boneTransform(i,p).applyMatrix4(inv);
      sole=Math.min(sole,p.y);
      if(Math.abs(p.x)<.30&&p.z>-.279&&p.z<.177)low=Math.min(low,p.y);
      if(Math.abs(p.x)<.39)bar=Math.min(bar,padded.distanceToPoint(p));
    }
    assert(low<=.002&&low>-.035,id+' contact '+low);
    assert(sole>-.621,id+' floor '+sole);
    assert(bar>.015,id+' guard '+bar);
    poses++;
  }
}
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
  for(const [i,id] of ['dad','mom','pup'].entries()){
    const a=actor('familyArt').make(id);
    const offset=[-.35,-.28,-.002][i],z=i===2?0:.042;
    for(const t of [1.45,6.2,13.3,21,28.4]){
      motion.pose(a,i===2?'sit':'seat',t,.5);
      a.mesh.position.set(0,offset,z);a.mesh.updateMatrixWorld(true);
      inv.copy(a.mesh.matrixWorld);
      let gap=Infinity;
      for(let j=0;j<a.mesh.geometry.attributes.position.count;j++){
        a.mesh.boneTransform(j,p).applyMatrix4(inv);
        gap=Math.min(gap,padded.distanceToPoint(p));
      }
      assert(gap>.018,id+' guard clearance '+gap);
    }
  }
  const cuts=[undefined,'regatta','harvest','blossom','postman','parkdress'];
  for(const cut of cuts)verify(cut);
  ctx.install(await glb('protagonist.glb'));
  assert(avatar.live);
  for(const cut of cuts)verify(cut);
  console.log({poses,frames,maxSide});
})().catch(e=>{console.error(e);process.exitCode=1});
