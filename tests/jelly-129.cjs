'use strict';
const assert=require('node:assert/strict');
const k=require('./jelly-fixture.cjs')('jelly-art','jelly-motion','jelly-camera');
const {T,site,root,run,sandbox}=k,m=k.build(run('JellyArt'));
const C=run('JellyCamera'),M=run('JellyMotion'),cam=new T.PerspectiveCamera(54,2,.05,500);
const state=sandbox.state={camYaw:site.yaw,camPitch:C.pitch};
const p=new T.Vector3(),ray=new T.Raycaster(),prev=new T.Vector3();
let frames=0,focus;
const displays=[[320,568],[375,667],[390,844],[402,874],[375,915],[430,932],[768,1024],[844,336],[874,348],[1024,768],[720,720]];
function size(w,h){
  cam.aspect=w/h;cam.zoom=Math.min(1,cam.aspect*2);
  cam.fov=cam.aspect>=1.2?54:cam.aspect<.75?62:58;cam.updateProjectionMatrix();
}
function init(drop){
  const r={t:0,booking:{drop},duration:30,prevYaw:C.homeYaw,prevPitch:.285};
  M.start(r);C.start(r);
  return r;
}
function frame(r,t,dt){
  r.t=t;M.step(r);m.move(r.height,r.lock);root.updateMatrixWorld(true);
  focus=C.view(r,cam,dt);cam.updateMatrixWorld(true);
  assert(Math.abs(cam.matrixWorld.elements[1])<1e-6);
  frames++;
}
for(const [w,h] of displays){
  size(w,h);
  for(const drop of [true,false]){
    const r=init(drop);let range;
    for(let i=0;i<=600;i++){
      frame(r,i/20,.05);
      if(i)assert(prev.distanceTo(cam.position)<.87,'camera jump at '+r.t);
      prev.copy(cam.position);
      if(r.t>28.55)continue;
      const d=cam.position.distanceTo(focus);
      range??=d;assert(Math.abs(range-d)<1e-7);
      if(i%5)continue;
      for(const seat of m.seats)for(const u of [-.34,.34])for(const y of [-.08,1.36]){
        p.set(u,y,.15).applyMatrix4(seat.matrixWorld).project(cam);
        assert(p.z<1&&p.z>0&&Math.abs(p.x)<.91&&Math.abs(p.y)<.88);
      }
      for(const x of [-2.76,2.76]){
        p.set(x,3.54,1.14).applyMatrix4(m.car.matrixWorld).project(cam);
        assert(Math.abs(p.x)<.99);
      }
      p.set(0,5.52,.46).applyMatrix4(m.car.matrixWorld).project(cam);
      assert(Math.abs(p.y)<.94);
      if(r.height===site.rise){
        p.set(0,site.rise+7.51,-1.71).applyMatrix4(root.matrixWorld).project(cam);
        assert(p.y<.98,[w,h,p.y]);
      }
    }
    assert(Math.abs(cam.position.distanceTo(p.set(site.gx,site.y+1.65,site.gz))-11.2)<1e-6);
  }
  const r=init(true);r.sea=true;
  for(let n=0;n<45;n++)frame(r,10+n/20,.05);
  ray.setFromCamera({x:0,y:0},cam);
  assert(!ray.intersectObject(root,true).length);
  assert(ray.ray.direction.y<-.32);
  assert(ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),p));
  assert(k.ground(p.x,p.z)<0,'expected sea in centre, ground '+k.ground(p.x,p.z));
}
for(const turn of [-1,0,1])for(const tilt of [-1,1]){
  state.camYaw=site.yaw+turn;state.camPitch=C.pitch+tilt;
  const r=init(false);
  for(let n=0;n<50;n++){size(...displays[n%displays.length]);frame(r,10+n/30,1/30)}
  for(const seat of m.seats){
    p.set(0,1.06,.085).applyMatrix4(seat.matrixWorld);
    const d=p.distanceTo(cam.position);
    ray.set(cam.position,p.clone().sub(cam.position).normalize());
    const hit=ray.intersectObject(root,true)[0];assert(!hit||hit.distance>=d-.001,hit?.object.name);
  }
}
for(const yaw of [site.yaw-.64,C.homeYaw,site.yaw+Math.PI]){
  const r=init(true);
  r.prevYaw=yaw;r.prevPitch=-.18;
  for(let j=0;j<=50;j++){
    frame(r,28.55+j*.029,.029);
    assert(cam.position.y>site.y+1.1);
  }
}
require('./park-seat-fixture.cjs')(k,m,m.guard,[0,13.2,site.rise]).then(poses=>console.log({poses,frames}));
