'use strict';
const assert=require('node:assert/strict');
const k=require('./parade-fixture.cjs')('parade-view');
const {sandbox,T,site:s,root,run,load}=k;
const view=run('ParadeView'),cam=new T.PerspectiveCamera(54,1,.1,100),p=new T.Vector3();
const seats=view.spots(root),r={t:0,duration:46,prevYaw:s.yaw,prevPitch:view.pitch,prevZoom:1,pan:0,lift:0,waveAt:5,ride:{id:'parade',model:{seats}}};
const state=sandbox.state={camYaw:s.yaw,camPitch:view.pitch,pos:new T.Vector3(s.gx,s.y,s.gz),sittingSpot:{parade:true},grounded:true,market:{family:{}}};
let frames=0;
function visible(x,h,z,tolerance=.93){
  p.set(x,s.y+h,z).project(cam);
  assert(p.z>0&&p.z<1&&Math.abs(p.y)<.945&&Math.abs(p.x)<tolerance,JSON.stringify([cam.aspect,r.t,p]));
}
for(const [w,h] of [[320,568],[375,667],[390,844],[430,932],[375,915],[768,1024],[844,390],[740,326],[1024,768],[1366,1024],[720,720]]){
  cam.aspect=w/h;cam.fov=w/h>=1.2?54:w/h<.75?62:58;
  const prev=cam.position.clone(),rot=cam.quaternion.clone();
  for(let j=0;j<=46*30;j++){
    r.t=j/30;cam.zoom=view.zoom(r,cam.aspect);cam.updateProjectionMatrix();
    view.view(r,cam,1/30);cam.updateMatrixWorld(true);
    assert(Math.abs(cam.matrixWorld.elements[1])<1e-6);
    if(j>0){
      assert(cam.position.distanceTo(prev)<.16);
      assert(rot.angleTo(cam.quaternion)<.017);
    }
    prev.copy(cam.position);rot.copy(cam.quaternion);
    if(r.t>3&&r.t<31.4){
      for(const u of [-1.65,0,1.65]){
        const a=s.point(u,s.stand);visible(a.x,1.85,a.z,.96);visible(a.x,0,a.z,.96);
      }
      for(const u of [-2.19,2.19]){
        const a=s.point(u,s.lane);visible(a.x,3.22,a.z);visible(a.x,0,a.z);
      }
    }
    if(r.t>35&&r.t<43.3)for(const u of [-8.31,8.31]){
      for(const offset of [-1.63,0,1.63]){
        const front=s.point(offset,s.stand);
        visible(front.x,1.85,front.z);visible(front.x,0,front.z);
      }
      const a=s.point(u,36);visible(a.x,18,a.z);
    }
    frames++;
  }
}
const members={};
for(const id of ['mom','dad','pup'])members[id]={mesh:new T.Group(),offset:0};
Object.assign(sandbox,{document:{getElementById(){return {}}},islandFete:{},familyMotion:{pose(a,m){a.last=m}}});
sandbox.testRides={active:r};
run(k.read('park-family').replace('StarRides.active','testRides.active'));
const party=run('ParkFamily');
for(const id of ['all','follow','solo']){
  r.party=id;r.t=6;
  assert(party.arrange(members,6,1/30,'pup'));
  for(const [name,a] of Object.entries(members)){
    assert.equal(a.mesh.visible,id==='all'||(id==='follow'&&name==='pup'));
    if(a.mesh.visible)assert.equal(a.last,name==='pup'?'sit':'wave');
  }
  party.unseat();for(const a of Object.values(members))assert(!a.mesh.visible);
}
console.log(frames,'camera samples, 11 viewports, three party sizes, steady horizon, fireworks framed');
