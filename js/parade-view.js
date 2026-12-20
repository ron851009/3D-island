'use strict';
// A fixed horizon behind the family. Follow the light going up without
// turning to chase the floats. Physical eye distance never depends on aspect.
const ParadeView=(()=>{
  const {yaw,x,y,z,gx,gz,stand,point}=ParadeRoute;
  const {sin,cos,exp,atan2}=Math;
  const {smoothstep,clamp,lerp}=THREE.MathUtils;
  const aim=new THREE.Vector3(),pitch=.285;
  const axis=yaw+Math.PI;
  function spots(root){
    return [[0,0],[-1.255,-.084],[1.255,-.084],[.623,.61]].map(([u,v])=>{
      const p=point(u,stand+v);
      // Path, verge and the centre medallion have different surface heights.
      return TideArt.group(root,p.x-x,u===0?.056:Math.abs(u)>1?.005:.022,p.z-z,axis+u*.126);
    });
  }
  function zoom(r,aspect){
    const frame=Math.min(1,1.46*aspect);
    return lerp(frame,r.prevZoom,1-smoothstep(r.duration-r.t,.15,1.52));
  }
  function view(r,cam,dt){
    const t=r.t,left=r.duration-t;
    const show=smoothstep(t,0,2.66)*smoothstep(left,0,2.56)*
      (r.aborted?smoothstep(left,0,1.6):1);
    const high=smoothstep(t,31.36,34.88);
    const a=1-exp(-dt*5.4);
    r.pan+=a*(clamp(state.camYaw-yaw,-.097,.097)-r.pan);
    r.lift+=a*(clamp(state.camPitch-pitch,-.054,.064)-r.lift);
    const angle=yaw+atan2(sin(r.prevYaw-yaw),cos(r.prevYaw-yaw))*(1-show);
    const home=clamp(r.prevPitch,-.045,1.36);
    const d=lerp(11.2*cos(home),4.67+2.02*high,show);
    const h=lerp(1.65+11.2*sin(home),2.66-.47*high,show);
    cam.position.set(gx+d*sin(angle),y+h,gz+d*cos(angle));
    const tilt=lerp(home,.157-.259*high+r.lift*(1-.64*high),show);
    const side=angle+r.pan*show;
    aim.set(cam.position.x-d*sin(side),cam.position.y-d*Math.tan(tilt),cam.position.z-d*cos(side));
    cam.lookAt(aim);return aim;
  }
  return {spots,view,zoom,pitch};
})();
