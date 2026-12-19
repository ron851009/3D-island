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
    const smooth=THREE.MathUtils.smoothstep;
    function start(run){
      run.prevZoom=state.camZoom;state.camZoom=1;
      run.drag=run.tilt=run.stars=0;
      run.chime=run.whistle=-2;
    }
    // Optional call-and-response, one gold star at each landmark.
    function cue(s){return s>=10&&s<22?1:s>=35&&s<47?2:s>=67&&s<89?4:0}
    function tap(run){
      if(run.t-run.whistle<.74)return;
      run.whistle=run.t;
      const bit=cue(run.s);
      if(bit&&!(run.stars&bit)){
        run.stars|=bit;run.chime=run.t;run.score++;
      }
      if(audio.audible()&&audio.levels.effects&&!audio.field?.one('whistle',.065,0,1.21+run.score*.06))
        audio._playTone(659+run.score*55,.29,'sine',.065,audio.sfxGain);
    }
    function pose(clock,dt,run){
      if(!run)return;
      sample(run.t,run);
      model.move(run.s);
      model.lock(smooth(run.t,.14,1.02)*(1-smooth(run.t,stopAt+.12,stopAt+.96)));
      const bit=cue(run.s),ready=bit&&!(run.stars&bit);
      run.action=run.t-run.chime<.88?'★ 收到了！':ready?'★ 快鳴笛！':'鳴笛';
      run.hint=stage(run.s)+'　★ '+run.score+'/3';
    }
    function stop(run){
      if(run?.prevZoom!==undefined)state.camZoom=run.prevZoom;
      if(run&&typeof ParkFamily!=='undefined')ParkFamily.unseat();
      model.move(0);model.lock(0);
    }
    return Object.assign(model,{pose,stop,start,tap});
  }
  const ride={id:'coaster',name:'海岸小飛車',label:'🎢 搭乘海岸小飛車',action:'鳴笛',
    x,y,z,gx,gz,reach:2.57,yaw:-1.93,pitch:.223,range:4.72,duration,build,prepare:CoastArt.prepare,staticAtRest:true};
  StarRides.add(ride);
  // Keep the wardrobe-specific seat support shared with the island train.
  // The seat origin is the cushion centre. Its front seam supports the knees.
  const anchor={position:new THREE.Vector3(),quaternion:new THREE.Quaternion(),
    userData:{seatEdge:new THREE.Vector3(0,0,.181)}};
  function seatHero(model,rider){
    const chair=model.seats[0];
    chair.getWorldPosition(anchor.position);chair.getWorldQuaternion(anchor.quaternion);
    IslandRail.seatRider(anchor,rider);
  }
  const focus=new THREE.Vector3();
  // Deliberately keep the horizon level through banked turns. Two gentle
  // pans, independent of track heading, line up the view through the tunnel.
  function view(run,cam,dt){
    const smooth=THREE.MathUtils.smoothstep,t=run.t;
    const pan=smooth(t,8.1,15.7)-smooth(t,17.85,24.1);
    const low=smooth(t,14.2,15.9)-smooth(t,17.49,19.7);
    const manual=state.camYaw-ride.yaw-run.drag,k=1-Math.exp(-dt*10);
    run.drag+=Math.atan2(Math.sin(manual),Math.cos(manual))*k;
    run.tilt+=(state.camPitch-ride.pitch-run.tilt)*k;
    const yaw=ride.yaw+1.78*pan+run.drag;
    const portrait=cam.aspect<1;
    const dip=portrait?.081*(smooth(t,15.4,16.1)-smooth(t,16.26,17.08)):0;
    const pitch=THREE.MathUtils.clamp(ride.pitch-.218*low-dip+run.tilt,-.125,1.09);
    // Come inside the neighbouring wheel's rail at the station in portrait.
    const station=1-smooth(t,3.6,6.9)+smooth(t,20.25,23.1);
    const reach=portrait?7.95-2.2*low-1.8*station:ride.range;
    const car=ride.model.car;
    focus.set(.152,1.176,.221).applyQuaternion(car.quaternion).add(car.position);
    focus.x+=x;focus.y+=y;focus.z+=z;
    const h=reach*Math.cos(pitch);
    cam.position.set(focus.x+h*Math.sin(yaw),focus.y+reach*Math.sin(pitch),focus.z+h*Math.cos(yaw));
    cam.lookAt(focus);
    return focus;
  }
  return {ride,sample,stopAt,dispatch,stage,seatHero,view};
})();
