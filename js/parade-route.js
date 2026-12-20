'use strict';
// Local X points along the promenade. +Z faces the plaza, so the shortest
// path out to the sea runs along -Z. No rail or gate across a footpath.
const ParadeRoute=(()=>{
  const {x,y,z,loop}=WishSite,angle=WishPaths.angles[0],yaw=-Math.PI/2-angle;
  const {sin,cos}=Math,tau=2*Math.PI,stand=11.85,lane=loop,lap=44,duration=46;
  function point(side,r,a=angle){
    return {x:x+r*cos(a)-side*sin(a),z:z+r*sin(a)+side*cos(a)};
  }
  const {x:gx,z:gz}=point(0,stand);
  // Integral of a positive periodic velocity. All three carts slow together,
  // with constant arc spacing even if the renderer skips the middle of a pass.
  const pass=[6.5,17.5,28.5];
  function phase(t,i){
    const q=(Math.min(lap,Math.max(0,t))-pass[i])*tau/lap;
    return q-.21*sin(4*q);
  }
  function place(cart,t,i){
    const q=phase(t,i),a=angle+q;
    cart.position.set(lane*cos(a),.034,lane*sin(a));
    cart.rotation.y=yaw-q;
    return q;
  }
  return {x,y,z,gx,gz,angle,stand,lane,yaw,reach:2.32,lap,duration,pass,point,phase,place};
})();
