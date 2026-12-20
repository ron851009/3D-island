'use strict';
// Between the two western spokes. The open front looks at the plaza and
// the reverse view looks out across the channel, between the two guides.
const JellySite=(()=>{
  const yaw=77*Math.PI/180,c=Math.cos(yaw),s=Math.sin(yaw);
  const x=WishSite.x-9.36*s,z=WishSite.z-9.36*c,y=WishSite.y;
  const world=(u,v)=>({x:x+u*c+v*s,z:z-u*s+v*c});
  const gate=world(0,4.91);
  const rise=22,seatY=1.34,radius=3.54;
  return {x,y,z,yaw,gx:gate.x,gz:gate.z,radius,reach:2.19,top:y+rise+8,rise,seatY,world};
})();
