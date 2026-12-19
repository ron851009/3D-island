'use strict';
const DolphinRide=(()=>{
  const {x,y,z,gx,gz,water,radius}=DolphinBay;
  const {sin,cos}=Math;
  const {clamp}=THREE.MathUtils;
  function prepare(){return DolphinBay.prepare()&&DolphinBoats.prepare()}
  function build(root){
    const pool=DolphinBay.build(root),{boats,seats}=DolphinBoats.build(root);
    const idle=DolphinMotion.fleet(),spray=dolphinSpray(root);
    function place(fleet,t){
      for(let i=0;i<boats.length;i++){
        const b=fleet[i],pod=boats[i];
        pod.position.set(b.x,water+.023*sin(2.55*t+i*2.1),b.z);
        pod.rotation.set(.017*sin(2.11*t+i),b.yaw,b.bank+.012*sin(2.36*t+i*3),'YXZ');
      }
    }
    function start(run){
      run.fleet=DolphinMotion.fleet();
      spray.start(run);
      run.prevZoom=state.camZoom;state.camZoom=1;
      run.party='solo';run.together=false;
      run.focus=new THREE.Vector3();
      run.readout='左手滑動轉向';
      document.body.classList.add('dolphin-riding');
    }
    function stop(run){
      spray.clear();
      document.body.classList.remove('dolphin-riding');
      cancelIslandTouches();state.camZoom=run.prevZoom;
      place(idle,ride.clock);
    }
    function pose(t,dt,run,move,boost){
      pool.wave(t);
      if(run){
        DolphinMotion.step(run,dt,move,boost);
        spray.update(run,dt);
        run.action=boost?'加速中':'按住加速';
        run.readout=run.t<3?'左手滑動轉向':'🐬 自由遊玩';
      }
      place(run?.fleet||idle,t);
    }
    return {pose,start,stop,seats,boats};
  }
  const ride={id:'dolphin',name:'海豚碰碰船',label:'🐬 搭乘海豚碰碰船',action:'按住加速',
    x,y,z,gx,gz,reach:3.36,radius,top:y+3.36,yaw:0,pitch:.65,duration:Infinity,
    build,prepare,localBuild:true,streamRadius:72};
  StarRides.add(ride);
  // The orbit is independent of heading. Screen-up always drives away
  // from the lens, even after the player rotates the camera.
  function view(run,cam,dt){
    const b=run.fleet[0],yaw=state.camYaw,d=7.35;
    const pitch=state.camPitch=clamp(state.camPitch,.22,1.27);
    const zoom=state.camZoom;
    const pull=clamp(.54+.46*(zoom-1),.38,.96),focus=run.focus;
    const k=run.t<=dt?1:1-Math.exp(-dt*6);
    focus.x+=(x+b.x*pull-focus.x)*k;
    focus.z+=(z+b.z*pull-focus.z)*k;
    focus.y=y+water+.51;
    cam.position.set(focus.x+d*cos(pitch)*sin(yaw),focus.y+d*sin(pitch),focus.z+d*cos(pitch)*cos(yaw));
    cam.lookAt(focus);
    return focus;
  }
  function zoom(aspect){return state.camZoom*Math.min(1,aspect*1.35)}
  return {ride,view,zoom};
})();
