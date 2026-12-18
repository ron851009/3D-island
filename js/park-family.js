'use strict';
// The same three actors participate on rides and at home. Keep their normal
// follow preference untouched, even after disembarking or warping away.
const ParkFamily=window.ParkFamily=(()=>{
  const {sin,cos}=Math,spot=new THREE.Vector3(),dir=new THREE.Vector3();
  const picture=document.getElementById('star-picture');
  let portrait=false,posing=false;
  function frame(active){
    if(!active){portrait=false;posing=false}
    picture.hidden=!(active&&DreamMarket.total()===5&&!state.market.family.noFrame);
  }
  function arrange(group,t,dt,follow){
    const trip=StarRides.active,flight=state.balloonRiding,wheel=state.ferrisRiding;
    const p=state.pos,atLawn=(p.x-160)**2+(p.z+65.5)**2<4.72**2&&state.grounded&&!state.inWater;
    const all=state.market.family.go||portrait;
    if(!(trip||wheel||flight||atLawn&&all)||!all&&!follow||state.inHouse||state.buildMode||islandFete.active){
      posing=false;return false;
    }
    const yaw=portrait?-.21:state.facing;
    function put(a,x,y,z,angle,mode){
      a.mesh.position.set(x,y,z);a.mesh.rotation.y=angle;a.mesh.visible=true;
      a.mode=mode;a.trip='park';a.stuck=0;
      familyMotion.pose(a,mode,t+a.offset,dt,0,.12*sin(t*1.337+a.offset));
    }
    for(const id of ['dad','mom','pup']){
      const a=group[id],dog=id==='pup',side=id==='mom'?1:-1;
      if(!all&&id!==follow){a.mesh.visible=false;a.trip='';continue}
      if(wheel||trip){
        const next=dog?0:side;
        const chairs=trip?.ride.model.seats;
        const chair=wheel?ferrisGondolas[(state.ferrisGondolaIdx+next+8)%8].userData.seatAnchor:
          chairs[trip.ride.id==='cruise'?(dog?3:side<0?1:2):dog?3:side<0?chairs.length-1:1];
        chair.getWorldPosition(spot);chair.getWorldDirection(dir);
        const angle=wheel?ferrisGroup.rotation.y:Math.atan2(dir.x,dir.z);
        if(dog&&wheel){spot.x+=.544*cos(angle);spot.z-=.544*sin(angle)}
        put(a,spot.x,spot.y-(dog?0:.444),spot.z,angle,dog?'sit':'seat');
      }else if(flight){
        spot.set(dog?.559:.377*side,dog?.16:.461,dog?.443:-.593);hotAirBalloon.localToWorld(spot);
        put(a,spot.x,spot.y,spot.z,yaw,dog?'sit':'idle');
      }else{
        const x=dog?.66:side*1.006,z=dog?.478:-.417;
        const u=p.x+x*cos(yaw)+z*sin(yaw),v=p.z+z*cos(yaw)-x*sin(yaw);
        put(a,u,getWalkableHeight(u,v),v,yaw-x*.191,dog?'sit':portrait?'wave':'idle');
      }
    }
    posing=portrait&&atLawn;
    if(posing){playerGroup.rotation.y=yaw;state.facing=yaw}
    return true;
  }
  return {frame,arrange,photo(){portrait=true},get posing(){return posing}};
})();
