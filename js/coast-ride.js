'use strict';
// Sample squared velocity by distance, then invert the time table. A delayed
// frame cannot run the train off the rails or skip the station brake.
const CoastRide=(()=>{
  const track=CoastTrack,{length,x,y,z,gx,gz}=track;
  const count=460,ds=length/count,dispatch=1.36,arrival=1.12;
  const times=new Float64Array(count+1),speeds=new Float64Array(count+1);
  function timetable(){
    const p=new THREE.Vector3();
    let prev=track.point(0,p).y;
    for(let i=1;i<=count;i++){
      const s=i*ds,h=track.point(s,p).y,prior=speeds[i-1];
      // Chain lift, gravity and distance-dependent rolling resistance.
      const free=prior+2*9.81*(prev-h)-ds*(.72+.012*prior);
      speeds[i]=s<37?Math.min(3.72**2,prior+4.4*ds):
        Math.min(14.4**2,Math.max(3.72**2,free));
      prev=h;
    }
    // The final bend leads straight into the unloading platform. Propagate
    // speed limits backwards so braking starts BEFORE the tight curve.
    speeds[count]=0;
    for(let i=count-1;i>=0;i--){
      const left=length-i*ds,brake=left<7?1.84:4.25;
      const limit=left<7?1.54:left<13?4.7:left<28?8.22:14.4;
      speeds[i]=Math.min(speeds[i],limit**2,speeds[i+1]+2*brake*ds);
    }
    for(let i=0;i<=count;i++){
      speeds[i]=Math.sqrt(speeds[i]);
      if(i)times[i]=times[i-1]+2*ds/(speeds[i-1]+speeds[i]);
    }
  }
  timetable();
  const stopAt=dispatch+times[count],duration=stopAt+arrival;
  function sample(t,result){
    if(t<=dispatch||t>=stopAt){
      result.speed=0;result.s=t<=dispatch?0:length;return;
    }
    const time=t-dispatch;
    let i=0,j=count;
    while(i+1<j){const k=(i+j)>>1;if(times[k]<=time)i=k;else j=k}
    const dt=time-times[i];
    result.speed=speeds[i]+(speeds[j]-speeds[i])*dt/(times[j]-times[i]);
    result.s=i*ds+(speeds[i]+result.speed)*dt*.5;
  }
  function stage(s){
    return s<.01?'準備出發':s<33?'迎風爬坡':s<45?'雲端看海':s<CoastArt.from?'逐浪俯衝':
      s<CoastArt.to?'星光隧道':s<102?'海灣飛彎':'回到月台';
  }
  function build(root){
    const model=CoastArt.build(root);
    function pose(clock,dt,run){
      if(!run)return;
      sample(run.t,run);
      model.move(run.s);
      run.hint=stage(run.s);
    }
    function stop(){model.move(0)}
    return Object.assign(model,{pose,stop});
  }
  const ride={id:'coaster',name:'海岸小飛車',label:'🎢 搭乘海岸小飛車',action:'鳴笛',
    x,y,z,gx,gz,reach:2.57,yaw:-1.16,pitch:.23,range:5.7,duration,build};
  StarRides.add(ride);
  return {ride,sample,stopAt,dispatch,stage};
})();
