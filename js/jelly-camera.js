'use strict';
// The family shot follows the carriage vertically without changing focal
// length. The sea view turns from that same eye, without crossing a guide.
const JellyCamera=(()=>{
  const {x,y,z,gx,gz,yaw}=JellySite,{sin,cos,atan2,exp}=Math;
  const {clamp,smoothstep}=THREE.MathUtils;
  const aim=new THREE.Vector3(),homeYaw=yaw+.61,pitch=.135;
  function start(r){
    r.look=r.turn=r.tilt=0;r.sea=false;
  }
  function view(r,cam,dt){
    const aspect=cam.aspect,t=Math.tan(cam.fov*Math.PI/360)/cam.zoom;
    const d=Math.max(3.37/t,3.24/(t*aspect))+1.14;
    if(!r){
      // Place the gondola in the clear half of the booking sheet.
      const wide=aspect>=1,range=wide?Math.max(d,6.73/(t*aspect)+.77):d;
      const side=wide?.40*range*t*aspect:0;
      aim.set(x+side*cos(yaw),y+2.72-(wide?0:.39*range*t),z-side*sin(yaw));
      cam.position.set(aim.x+range*sin(yaw),y+3.96,aim.z+range*cos(yaw));
      cam.lookAt(aim);return aim;
    }
    const left=r.duration-r.t,land=1-smoothstep(left,0,1.45);
    const a=1-exp(-dt*6),u=r.sea&&!r.aborted&&left>3.6?1:0;
    r.look+=clamp(u-r.look,-dt*.55,dt*.55);
    const pan=smoothstep(r.look,0,1)*smoothstep(left,.12,2.1);
    r.turn+=a*(clamp(state.camYaw-yaw,-.34,.34)-r.turn);
    r.tilt+=a*(clamp(state.camPitch-pitch,-.105,.092)-r.tilt);
    const angle=yaw+r.turn*(1-land)+land*atan2(sin(r.prevYaw-yaw),cos(r.prevYaw-yaw));
    // A walk-up player may have been looking up from just above the grass.
    // Keep the return eye above the boarding mat until terrain control resumes.
    const tilt=(pitch+r.tilt)*(1-land)+Math.max(-.045,r.prevPitch)*land;
    const distance=d+(11.2-d)*land,rad=distance*cos(tilt);
    // Leave a little headroom for the fixed star above the top stop.
    const crown=.65*smoothstep(aspect,.73,1.05)*r.height/JellySite.rise;
    const ax=x+(gx-x)*land,az=z+(gz-z)*land,ay=y+r.height+2.82+crown-1.17*land;
    cam.position.set(ax+rad*sin(angle),ay+distance*sin(tilt),az+rad*cos(angle));
    const bearing=angle+pan*(-1.046+.85*r.turn),down=tilt+.281*pan;
    aim.set(cam.position.x-distance*cos(down)*sin(bearing),cam.position.y-distance*sin(down),
      cam.position.z-distance*cos(down)*cos(bearing));
    cam.lookAt(aim);return aim;
  }
  return {view,start,pitch,homeYaw};
})();
