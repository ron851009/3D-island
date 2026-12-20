'use strict';
// Sample the finished body pose, including the blink and the hand-to-mouth
// motion. Neither opening a menu nor swapping an outfit restarts the face.
const GirlFace=(()=>{
  const {sin,exp,max,min,PI}=Math;
  const mood={value:new THREE.Vector3(0,.58,0)},emotion={value:new THREE.Vector4()};
  // Smile, jaw opening, rounded lips, brow height, eye opening, lid curvature.
  const calm=   [.58,0,0,0,.04,0],
        smile=  [.84,.02,0,.19,.12,.72],
        portrait=[.96,.61,0,.32,.26,.58],
        awe=    [.08,.81,1,.91,.87,0],
        focus=  [.14,0,0,-.72,-.26,0],
        delight=[.97,.78,0,.57,.54,.71],
        laugh=  [1,.92,0,.17,-.14,1],
        tender= [.94,.04,0,.07,-.09,1],
        asleep= [.39,0,0,-.09,0,0],
        taste=  [.65,.02,0,.15,0,.98],
        exert=  [.35,.32,.88,-.17,-.12,0],
        calling=[.58,.97,1,.32,0,.88],
        curious=[.74,.03,0,.51,.54,.25];
  let lastTally,joy=0,flight=0,lids=0;

  function tick(girl,t,dt,live){
    const j=girl.j,mode=girl.action,spot=state.sittingSpot?.villa;
    const outing=islandFete.visit,ride=StarRides.active?.ride.id;
    const tally=state.fishCaught+state.bottlesRead+state.shardsCollected+state.market.stand.sold;
    joy=tally>lastTally ? 1.7 : max(0,joy-dt);
    lastTally=tally;
    flight=state.balloonRiding ? flight+dt : 0;
    let p=calm,shut=0,bite=0;
    if(mode==='sleep'){
      p=asleep;shut=1;
    }else if(ParkFamily.posing||(outing?.id==='photo'&&!outing.pose)){
      p=portrait;
    }else if(state.fishingPhase==='biting'){
      p=awe;
    }else if(state.fishingPhase==='waiting'){
      p=focus;
    }else if(DreamMarket.eating||mode==='eat'||VillaLife.serving||spot==='tea'){
      // Same phase as the snack, picnic and dinner animations respectively.
      bite=DreamMarket.eating ? sin(PI*DreamMarket.eating/1.4) :
        mode==='eat' ? .5+.5*sin(t*6) : .5+.5*sin(t*3.57);
      p=taste;shut=bite>.68 ? 1 : 0;
    }else if(state.balloonRiding){
      p=flight<2.3 ? awe : sin(flight*1.15)>.22 ? delight : smile;
    }else if(ride==='parade'){
      const r=StarRides.active;
      p=r.t-r.replyAt<2.3?delight:r.t>=33&&r.t<43.5?awe:mode==='wave'?calling:smile;
    }else if(ride==='jelly'){
      const r=StarRides.active,s=r.stage;
      p=r.aborted?smile:s==='board'?curious:s==='fall'?awe:s==='brake'?laugh:
        s==='pause'||s==='low'?delight:s==='view'?tender:s==='lift'&&r.height>12?awe:smile;
      shut=p===laugh&&r.speed< -6?1:0;
    }else if(ride==='pirate'){
      const r=StarRides.active,tilt=Math.abs(r.angle);
      p=r.t<1.45?curious:tilt>.57?delight:tilt>.34?awe:
        r.amplitude>.48&&!r.returning&&tilt<.19?laugh:smile;
      shut=p===laugh&&tilt<.065?1:0;
    }else if(ride==='dolphin'){
      const r=StarRides.active,b=r.fleet[0];
      p=r.challenge&&r.t-r.lastStar<.69?delight:r.t-r.hitTime<.64?laugh:r.t<1.48?curious:
        Math.hypot(b.vx,b.vz)>3.45?delight:smile;
      shut=p===laugh&&r.t-r.hitTime<.19?1:0;
    }else if(ride==='carousel'){
      const r=StarRides.active;
      p=r.t-r.chime<.94?delight:r.t<1.7?curious:r.t>23?smile:
        sin(4*r.angle)<-.62?laugh:sin(r.t*1.02)>.55?awe:smile;
      shut=p===laugh&&sin(4.72*t)>.43?1:0;
    }else if(ride==='coaster'){
      const r=StarRides.active,s=r.s;
      p=r.t-r.chime<.87?delight:s<32?curious:s<46?awe:s<68?laugh:
        s<CoastArt.to?awe:s<101?delight:smile;
      shut=p===laugh&&sin(t*4.72)>.57?1:0;
    }else if(state.sittingSpot?.friend){
      p=tender;
    }else if(mode==='hug'||mode==='pet'){
      p=tender;shut=mode==='hug'||sin(t*2.55)>.12 ? 1 : 0;
    }else if(ride==='whale'||ride==='tea'||mode==='dance'||mode==='play'||spot==='swing'||spot==='horse'){
      p=laugh;shut=sin(t*(mode==='dance'?5.55:3.44))>.15 ? 1 : 0;
    }else if(joy>0||DreamMarket.receiving){
      p=delight;shut=joy>1.05&&joy<1.51 ? 1 : 0;
    }else if(skyCallState.active){
      p=calling;shut=skyCallState.t<.72*skyCallState.maxT ? 1 : 0;
    }else if(spot==='star'||outing?.id==='sparks'||outing?.id==='stars'){
      p=sin(.91*t)>.42 ? awe : smile;
    }else if(mode==='wave'||mode==='glide'||mode==='jump'){
      p=delight;
    }else if(state.ferrisRiding||ride==='cruise'||state.trainRiding||mode==='walk'||mode==='sit'){
      p=smile;
    }else if(mode==='run'||mode==='swim'){
      p=exert;
    }else if(mode==='work'||mode==='water'){
      p=focus;
    }else if(document.body.classList.contains('photo-mode')){
      p=portrait;
    }else if(state.lanternHeld||sin(.662*t+.38)>.62){
      p=curious;
    }

    const m=mood.value,e=emotion.value,k=1-exp(-dt*11);
    // Avoid catching a half-blink when saving a posed portrait.
    const blink=p===portrait ? 0 : THREE.MathUtils.smoothstep(1-j.eyes.scale.y,.024,.899);
    lids+=(shut-lids)*(1-exp(-dt*22));
    m.x=max(blink,lids);
    m.y+=(p[0]-m.y)*k;
    let open=p[1];
    if(p===taste)open+=.57*bite;
    else if(p===laugh)open+=.08*sin(11*t);
    else if(p===exert)open+=.10*sin(5*t);
    else if(p===awe)open+=.07*sin(3*t);
    m.z+=(open-m.z)*k;
    e.x+=((p===taste ? .84*bite : p[2])-e.x)*k;
    e.y+=(p[3]-e.y)*k;
    e.z+=(p[4]-e.z)*k;
    e.w+=(p[5]-e.w)*k;
    // While the imported mesh is loading, the built-in character has
    // articulated eyes and a mouth, but no separate brows or cheek texture.
    if(!live){
      j.eyes.scale.y=max(.034,(1-m.x)*(1+.25*e.z));
      j.mouth.scale.set(.72+.28*m.y-.31*e.x,min(1.15,.11+1.09*m.z),1);
    }
  }
  return {mood,emotion,tick};
})();
