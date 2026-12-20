'use strict';
// Keep a world-up horizon. At phone widths a small, in-phase truck keeps
// all four seats in frame without orbiting the pivot or tracking vertical lift.
const PirateCamera=(()=>{
  const {x,y,z,yaw}=PirateSite,c=Math.cos(yaw),s=Math.sin(yaw);
  const aim=new THREE.Vector3();
  function view(run,cam){
    const a=cam.aspect,t=Math.tan(cam.fov*Math.PI/360)/cam.zoom;
    const narrow=THREE.MathUtils.clamp((1.32-a)/.58,0,1);
    const swing=run?1.32*narrow*Math.sin(run.angle):0;
    const w=5.56-narrow*1.59;
    const d=Math.max(3.49/t,(!run&&a>=1?7.18:w)/(a*t))+.98;
    // The selection sheet sits below the ship in portrait and to its right
    // in landscape. Keep the horizon parallel during boarding as well.
    const side=run?swing:a>=1?d*t*a*.40:0;
    const height=run?3.41-.67*narrow:a>=1?3.41:2.32-d*t*.358;
    aim.set(x+side*c,y+height,z-side*s);
    cam.position.set(aim.x+d*s,aim.y+d*(run?.166:a>=1?.21:.54),aim.z+d*c);
    cam.lookAt(aim);
    return aim;
  }
  return {view};
})();
