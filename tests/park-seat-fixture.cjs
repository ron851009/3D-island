'use strict';
// Measure the skinned vertices in chair coordinates after posing, including
// the fallback family while the main models are still loading.
const assert=require('node:assert/strict');
module.exports=async function checkSeats(k,m,restraint,positions){
  const {ctx,run:actor,glb,avatar,tailor,rail,motion,rider,girl}=require('./train-seat.cjs');
  const {T,root,run}=k;
  Object.assign(k.sandbox,{IslandRail:rail,CoastArt:{prepare(){}}});
  k.load('coast-ride');
  m.move(0,1);root.updateMatrixWorld(true);
  restraint.geometry.computeBoundingBox();
  const guard=restraint.geometry.boundingBox.clone().applyMatrix4(restraint.matrix);
  const padded=guard.translate(m.seats[0].position.clone().negate());
  const place=run('CoastRide.seatHero'),p=new T.Vector3(),q=new T.Quaternion(),inv=new T.Matrix4();
  let poses=0;
  function verify(cut){
    const live=avatar.live,mesh=live?.mesh||girl.mesh,id=(live?'live':'fallback')+' '+(cut||'denim');
    tailor.fit(mesh,cut,!!live);
    for(const a of positions){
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
  return poses;
};
