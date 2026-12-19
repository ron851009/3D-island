const assert=require('node:assert/strict');
const {run,B}=require('./dolphin-fixture.cjs')('dolphin-boats','dolphin-motion');
const M=run('DolphinMotion'),stop={x:0,z:0};
function trial(hz,boost,dx,dz){
  const run={fleet:M.fleet().slice(0,1),t:0};
  const b=run.fleet[0];
  b.x=b.z=0;
  b.yaw=Math.atan2(dx,dz);
  for(let i=0;i<hz/2;i++){
    run.t+=1/hz;M.step(run,1/hz,{x:dx,z:dz},boost);
  }
  const speed=Math.hypot(b.vx,b.vz);
  assert(Math.abs(Math.atan2(b.x,b.z)-b.yaw)<1e-6);
  for(let i=0;i<hz;i++)M.step(run,1/hz,stop,false);
  assert(Math.hypot(b.vx,b.vz)<.16);
  return speed;
}
for(const hz of [10,24,30,60,120]){
  for(const a of [0,.94,Math.PI,-.98]){
    const dx=Math.sin(a),dz=Math.cos(a);
    const base=trial(hz,false,dx,dz);
    assert(trial(hz,true,dx,dz)>base*1.46);
    assert(trial(hz,false,dx*.5,dz*.5)<base*.56);
  }
  const r={fleet:M.fleet(),t:0};
  for(let j=0;j<hz*10;j++){
    r.t+=1/hz;
    M.step(r,1/hz,{x:Math.cos(r.t),z:Math.sin(r.t)},true);
    assert(Math.hypot(r.fleet[0].x,r.fleet[0].z)<=M.limit+1e-6);
  }
}
console.log('Heading, half travel, boost, coasting and containment at 10/24/30/60/120 Hz');
