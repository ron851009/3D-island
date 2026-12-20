'use strict';
// Bisect the northern sector. Local +Z faces the plaza, X follows the swing.
// The two strips keep the promenade, the approach and the rear flower beds open.
const PirateSite=(()=>{
  const yaw=-4*Math.PI/180,s=Math.sin(yaw),c=Math.cos(yaw);
  const x=WishSite.x-9.8*s,z=WishSite.z-9.8*c,y=WishSite.y;
  const world=(u,v)=>({x:x+u*c+v*s,z:z+v*c-u*s});
  const gate=world(0,3.04),pivot=5.42,limit=44*Math.PI/180;
  function reserve(){
    for(const [width,back,front] of [[5.37,-1.26,1.45],[4.04,-2.32,-1.25]]){
      const p=world(0,(front+back)/2);
      TideArt.boxWall('pirate-deck',p.x,p.z,width,(front-back)/2,yaw,y-.2,y+pivot+1.22);
    }
  }
  return {x,y,z,yaw,gx:gate.x,gz:gate.z,world,reserve,pivot,limit};
})();
