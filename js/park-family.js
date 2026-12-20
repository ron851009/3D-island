'use strict';
// The same three actors participate on rides and at home. Keep their normal
// follow preference untouched, even after disembarking or warping away.
const ParkFamily=window.ParkFamily=(()=>{
  const {sin,cos}=Math,spot=new THREE.Vector3(),dir=new THREE.Vector3();
  const picture=document.getElementById('star-picture');
  let posing=false;
  const tilted=new Set();
  function unseat(){
    for(const a of tilted){
      a.mesh.rotation.set(0,state.facing,0);a.mesh.visible=false;
      a.trip='';a.path=null;
    }
    tilted.clear();
  }
  function frame(active,groupShot){
    // A lawn portrait belongs to one explicit photo session. The saved
    // ride invitation must never recruit people just for crossing the lawn.
    posing=!!(active&&groupShot);
    picture.hidden=!(active&&DreamMarket.total()>=5&&!state.market.family.noFrame);
  }
  function arrange(group,t,dt,follow){
    const trip=StarRides.active,flight=state.balloonRiding,wheel=state.ferrisRiding;
    const p=state.pos,riding=trip||wheel||flight;
    if(posing&&(riding||!state.grounded||state.inWater||(p.x-160)**2+(p.z+65.5)**2>=4.72**2))posing=false;
    if(state.inHouse||state.buildMode||islandFete.active){posing=false;return false}
    if(!riding&&!posing)return false;
    const party=trip?.party;
    const all=party?party==='all':posing||state.market.family.go;
    if(party==='solo')follow=null;
    if(!party&&!all&&!follow)return false;
    const yaw=posing?-.21:state.facing;
    function put(a,x,y,z,angle,mode,chair){
      a.mesh.position.set(x,y,z);
      if(chair){
        chair.getWorldQuaternion(a.mesh.quaternion);
        tilted.add(a);
      }else a.mesh.rotation.y=angle;
      a.mesh.visible=true;
      a.mode=mode;a.trip='park';a.stuck=0;
      familyMotion.pose(a,mode,t+a.offset,dt,0,.12*sin(t*1.337+a.offset));
    }
    for(const id of ['dad','mom','pup']){
      const a=group[id],dog=id==='pup',side=id==='mom'?1:-1;
      if(!all&&id!==follow){a.mesh.visible=false;a.trip='';continue}
      if(wheel||trip){
        const next=dog?0:side;
        const chairs=trip?.ride.model.seats;
        if(trip?.ride.id==='parade'){
          const anchor=chairs[dog?3:side<0?1:2];
          anchor.getWorldPosition(spot);anchor.getWorldDirection(dir);
          const delay=trip.t-trip.waveAt-(side<0?.26:.52);
          const mode=dog?'sit':delay>=0&&delay<1.56?'wave':'idle';
          put(a,spot.x,spot.y,spot.z,Math.atan2(dir.x,dir.z),mode);
          tilted.add(a);
          continue;
        }
        if(trip?.ride.id==='coaster'||trip?.ride.id==='carousel'||trip?.ride.id==='dolphin'||trip?.ride.id==='pirate'||trip?.ride.id==='jelly'){
          const chair=chairs[dog?3:side<0?1:2];
          chair.updateWorldMatrix(true,false);
          // Different knee lengths and support heights on the loaded rigs.
          if(dog)spot.set(0,-.002,a.portrait?.126:0);
          else if(!a.portrait)spot.set(0,side<0?-.35:-.28,.042);
          else spot.set(0,side<0?-.332:-.35,side<0?-.092:-.101);
          chair.localToWorld(spot);
          put(a,spot.x,spot.y,spot.z,0,dog?'sit':'seat',chair);
          continue;
        }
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
        put(a,u,getWalkableHeight(u,v),v,yaw-x*.191,dog?'sit':'wave');
      }
    }
    if(posing){playerGroup.rotation.y=yaw;state.facing=yaw}
    return true;
  }
  return {frame,arrange,unseat,get posing(){return posing}};
})();
