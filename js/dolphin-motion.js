'use strict';
// Pool-local X/Z coordinates, metres and seconds. The same steering law
// accepts partial thumb deflections and full keyboard strokes.
const DolphinMotion=(()=>{
  const {sin,cos,atan2,hypot,exp}=Math;
  const limit=DolphinBay.inside-DolphinBoats.radius;
  function fleet(){
    return DolphinBoats.spawn.map(([x,z,yaw])=>({x,z,yaw,vx:0,vz:0,bank:0}));
  }
  function steer(b,dx,dz,boost,dt){
    const strength=Math.min(1,hypot(dx,dz));
    const angle=strength>.03?atan2(dx,dz):b.yaw;
    const delta=atan2(sin(angle-b.yaw),cos(angle-b.yaw));
    const turn=delta*(1-exp(-dt*8.4));
    b.yaw+=turn;
    b.bank+=(-.083*sin(delta)-b.bank)*(1-exp(-dt*7));
    const target=(boost?4.78:3.08*strength)*Math.max(0,cos(delta));
    const k=1-exp(-dt*(target?4.8:3.6));
    b.vx+=(target*sin(b.yaw)-b.vx)*k;
    b.vz+=(target*cos(b.yaw)-b.vz)*k;
    b.x+=b.vx*dt;b.z+=b.vz*dt;
  }
  function step(run,dt,move,boost){
    const b=run.fleet[0];
    steer(b,move.x,move.z,boost,dt);
    const d=hypot(b.x,b.z);
    if(d>limit){b.x*=limit/d;b.z*=limit/d}
  }
  return {limit,fleet,step,steer};
})();
