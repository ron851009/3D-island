'use strict';
// Pool-local X/Z coordinates, metres and seconds. The same steering law
// accepts partial thumb deflections and full keyboard strokes.
const DolphinMotion=(()=>{
  const {sin,cos,atan2,hypot,exp}=Math;
  const limit=DolphinBay.inside-DolphinBoats.radius;
  function fleet(){
    return DolphinBoats.spawn.map(([x,z,yaw])=>({x,z,yaw,vx:0,vz:0,bank:0,recoil:0}));
  }
  function steer(b,dx,dz,boost,dt){
    if(b.recoil>0){
      b.recoil=Math.max(0,b.recoil-dt);
      b.x+=b.vx*dt;b.z+=b.vz*dt;return;
    }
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
  const diameter=2*DolphinBoats.radius;
  // Equal masses, no tangential impulse. Correct even a resting overlap,
  // but only rebound on approach so touching boats cannot gain energy.
  function collide(a,b){
    let nx=b.x-a.x,nz=b.z-a.z;
    const d=hypot(nx,nz);
    if(d>=diameter)return 0;
    if(d<1e-8){nx=1;nz=0}else{nx/=d;nz/=d}
    const gap=(diameter-d)*.5;
    a.x-=nx*gap;a.z-=nz*gap;b.x+=nx*gap;b.z+=nz*gap;
    const closing=nx*(a.vx-b.vx)+nz*(a.vz-b.vz);
    if(closing<=0)return 0;
    const impulse=.885*closing;
    a.vx-=impulse*nx;a.vz-=impulse*nz;
    b.vx+=impulse*nx;b.vz+=impulse*nz;
    if(closing>.62)a.recoil=b.recoil=.147;
    return closing;
  }
  function wall(b){
    const d=hypot(b.x,b.z);
    if(d<=limit)return 0;
    const nx=b.x/d,nz=b.z/d;
    b.x=nx*limit;b.z=nz*limit;
    const into=b.vx*nx+b.vz*nz;
    if(into<=0)return 0;
    b.vx-=1.67*into*nx;b.vz-=1.67*into*nz;
    if(into>.64)b.recoil=.132;
    return into;
  }
  function resolve(run){
    const f=run.fleet;
    // Iterations matter only when a third bumper or the rim constrains a pair.
    for(let k=0;k<9;k++){
      let contact=false;
      for(let i=0;i<f.length;i++){
        const a=f[i];
        for(let j=i+1;j<f.length;j++){
          const b=f[j];
          if((a.x-b.x)**2+(a.z-b.z)**2>=diameter*diameter-1e-9)continue;
          contact=true;
          const speed=collide(a,b);
          if(speed>.62)run.splash?.((a.x+b.x)*.5,(a.z+b.z)*.5,speed,i===0,true);
        }
      }
      for(let i=0;i<f.length;i++){
        const b=f[i],speed=wall(b);
        if(speed>.64)run.splash?.(b.x*1.26,b.z*1.26,speed,i===0,false);
      }
      if(!contact)break;
    }
  }
  // Each invited parent steers toward a different, slowly moving waypoint.
  // Take turns coming over for a nudge. Empty craft only drift after contact.
  function pilot(run){
    const t=run.t,player=run.fleet[0];
    for(let i=1;i<=2;i++){
      if(!run.drivers[i])continue;
      const b=run.fleet[i],dad=i===1,phase=dad?t*.69-2.09:2.09-t*.57;
      const r=2.83+.39*sin(t*.85+i);
      const visit=Math.max(0,Math.cos(t*.56+(dad?-2.17:Math.PI-2.17)))**5;
      const x=r*sin(phase)*(1-visit)+player.x*visit;
      const z=r*cos(phase)*(1-visit)+player.z*visit;
      const dx=x-b.x,dz=z-b.z;
      const speed=(dad?.687:.574)/Math.max(.91,hypot(dx,dz));
      b.dx=dx*speed;b.dz=dz*speed;
    }
  }
  function step(run,dt,move,boost){
    const n=Math.max(1,Math.ceil(dt*90)),h=dt/n;
    for(let tick=0;tick<n;tick++){
      const f=run.fleet;
      steer(f[0],move?.x||0,move?.z||0,boost,h);
      for(let i=1;i<f.length;i++){
        const b=f[i];
        steer(b,b.dx||0,b.dz||0,false,h);
      }
      resolve(run);
    }
  }
  return {limit,fleet,pilot,step,steer,collide,wall,resolve};
})();
