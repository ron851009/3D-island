'use strict';
// Drive the envelope, never the angle directly. One cycle is a ~4.25 m
// pendulum with the finite-amplitude correction to the small-angle period.
const PirateMotion=(()=>{
  const duration=30,omega=Math.sqrt(9.81/4.25),launch=1.45,settle=1.45;
  const {limit}=PirateSite;
  function ease(x){
    return x<=0?0:x>=1?1:x*x*x*(10+x*(6*x-15));
  }
  function start(run){
    run.power=run.angle=run.phase=run.lock=run.amplitude=run.brakeAngle=0;
    run.aborted=false;run.brake=0;run.until=duration;
  }
  function dock(run){
    if(run.aborted)return;
    run.aborted=true;
    run.brake=run.t;
    run.until=Math.min(duration-settle,run.t+(run.amplitude>0?3.9:0));
    run.duration=Math.min(duration,run.until+settle);
    run.startLock=run.t>=duration-settle?1:run.lock;
  }
  function step(run,dt,held){
    const t=run.t,offset=t-launch,land=duration-t-settle;
    const left=run.until-t,coast=run.until-run.brake;
    run.lock=ease((t-.1)/1.19)*ease((land+1.31)/1.18);
    if(run.aborted)run.lock=Math.min(run.lock,run.startLock*ease((left+1.31)/1.18));
    run.returning=run.aborted||land<=5.8;
    // Smooth pressure on the same time scale at 10 and 120 Hz. Only the
    // integration of the phase is subdivided, never geometry or poses.
    const n=Math.max(1,Math.ceil(dt*120-1e-7)),h=dt/n;
    for(let i=n-1;i>=0;i--){
      const time=t-i*h;
      if(!run.aborted&&time<=duration-settle-5.8)
        run.power+=((held?1:0)-run.power)*(1-Math.exp(-h/2.8));
      if(time<=launch)continue;
      const max=limit*(.34+.66*ease(run.power));
      const a=run.aborted?run.brakeAngle:max*ease((time-launch)/5.1)*ease((duration-settle-time)/5.8);
      const k=a*a;
      run.phase+=Math.min(time-launch,h)*omega/(1+k/16+11*k*k/3072);
      run.amplitude=a;
    }
    if(!run.aborted)run.brakeAngle=run.amplitude;
    const fade=run.aborted&&coast>0?ease(left/coast):1;
    run.angle=offset>0&&left>0&&run.amplitude?run.amplitude*fade*Math.sin(run.phase):0;
  }
  return {duration,start,step,dock};
})();
