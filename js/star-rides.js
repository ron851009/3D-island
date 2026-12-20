'use strict';
// Fixed world orbit lets children control a ride without spinning the camera.
const StarRides=(()=>{
  const {at,group,art,wood,honey,cream,gold,blue,rose,sin,cos,tau}=TideArt;
  const by=id=>typeof document!=='undefined'&&document.getElementById(id);
  const rides=[],h=by('ride-pad'),pad=by('ride-go'),status=by('ride-score');
  const cap=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const seat=new THREE.Vector3(),look=new THREE.Vector3();
  const palette=[0x429bc6,0xf29c92,0x52b4a7,0xa788c7,0xf2bd62,0x6881c5];
  let active=null,held=false,pointer=null,px=0;
  let west=89;
  function add(config){
    rides.push(config);
    if(Number.isFinite(config.gx)&&Number.isFinite(config.reach))west=Math.min(west,config.gx-config.reach);
    if(config.radius)colliders.push({x:config.x,z:config.z,r:config.radius,minY:5.5,maxY:config.top,tag:config.id+'-deck',solidCam:false});
  }
  function available(r){
    if(!state.grounded||!free55()||state.inHouse||state.inWater)return false;
    if(r.id==='cruise'&&Math.abs(state.pos.x-170)<1.4&&state.pos.z>=-48&&state.pos.z< -36.71&&Math.abs(state.pos.y-baySteps(state.pos.z))<.48)return true;
    return Math.abs(state.pos.y-5.8)<1.4&&
      Math.hypot(state.pos.x-r.gx,state.pos.z-r.gz)<r.reach;
  }
  function prompt(){
    if(active||!state.started||state.pos.x<west||DreamMarket.open)return;
    for(const r of rides)if(r.model&&available(r))
      return {type:'starRide',ride:r,valid55:()=>available(r),label:r.label};
  }
  function load(r){
    const root=new THREE.Group();root.name=r.name;root.position.set(r.x,r.y??5.8,r.z);
    r.root=root;r.clock=0;r.last=-1;r.model=r.build(root);
    r.model.pose(0,0,null);
  }
  function step(t,dt,move){
    if(active&&!state.sittingSpot?.star)leave(false,true);
    let built=false;
    for(const r of rides){
      const d=(state.pos.x-r.x)**2+(state.pos.z-r.z)**2;
      if(active?.ride!==r&&(state.inHouse||d>(r.streamRadius??118)**2)){
        if(r.root?.parent)scene.remove(r.root);
        continue;
      }
      if(!r.model){
        if(built||(!r.localBuild&&!BayWorkshop.ready(r.id)))continue;
        built=true;
        if(r.prepare&&!r.prepare())continue;
        load(r);
      }
      if(!r.root.parent)scene.add(r.root);
      const run=active?.ride===r?active:null;
      if(!run&&(r.staticAtRest||d>52*52))continue;
      if(!run&&d>25*25&&t-r.last<.135)continue;
      const delta=run?Math.min(dt,run.duration-run.t):Math.min(.15,t-r.last);
      r.last=t;r.clock+=delta;
      if(run)run.t+=delta;
      r.model.pose(r.clock,delta,run,move,held);
      if(!run)continue;
      const chair=r.model.seats[0];
      chair.getWorldPosition(seat);chair.getWorldDirection(look);
      const spot=state.sittingSpot;
      spot.x=seat.x;spot.y=seat.y;spot.z=seat.z;
      spot.facing=Math.atan2(look.x,look.z);
      state.pos.copy(seat);state.facing=spot.facing;
      state.inWater=state.gliding=false;state.grounded=true;state.vel.set(0,0,0);
      hudText(status,run.readout??(Math.ceil(run.duration-run.t)+' 秒　'+run.hint));
      hudText(pad,run.action);
      if(run.t>=run.duration-1e-6)leave(true);
    }
  }
  function begin(r,booking){
    if(!r.model||!available(r)||active||DreamMarket.open)return;
    if(r.choose&&!booking)return r.choose();
    if(state.fishingPhase!=='idle')stopFishing(true);
    cancelIslandTouches();input.jumpHeld=false;state.emote=null;state.nearestInteract=null;
    state.sittingSpot={star:true,name:r.name};
    active={ride:r,booking,duration:r.duration,t:0,score:0,action:r.action,hint:r.name,prevYaw:state.camYaw,prevPitch:state.camPitch};
    state.vel.set(0,0,0);state.camYaw=r.yaw;state.camPitch=r.pitch??.33;
    state._smoothCamTarget=null;
    release();r.model.start?.(active);
    h.hidden=false;document.body.classList.add('star-riding');
    updateView();wakeView();
  }
  function leave(finished=false,warped=false){
    if(!active)return;
    if(!finished&&!warped&&active.ride.model.dock){
      active.ride.model.dock(active);release();return;
    }
    const run=active,r=run.ride;active=null;
    release();r.model.stop?.(run);
    h.hidden=true;document.body.classList.remove('star-riding');
    if(state.sittingSpot?.star)state.sittingSpot=null;
    if(!warped){
      state.pos.set(r.gx,getWalkableHeight(r.gx,r.gz,5.8,true),r.gz);
      state.camYaw=run.prevYaw;state.camPitch=run.prevPitch;
      state.facing=Math.atan2(r.gx-r.x,r.gz-r.z);
      state._smoothCamTarget=null;state.vel.set(0,0,0);
      state.nearestInteract=null;state.grounded=true;state.inWater=false;
    }
    if(r.id==='coaster'||r.id==='carousel'||r.id==='dolphin'||r.id==='pirate'||r.id==='jelly')playerGroup.rotation.set(0,state.facing,0);
    updateView();wakeView();
    if(finished&&!run.aborted){
      if(r.model.finishSound)r.model.finishSound();
      else audio.playShardCollect(4);
      const award=DreamMarket.stamp(r.id,run.score,run.together);
      const result=run.challenge?run.hint+(award?' · '+award:''):award||r.name+'　'+run.hint;
      showToast(result,run.challenge?4250:3350);
    }
  }
  function release(){held=false;pointer=null;pad.classList.remove('pressed')}
  function down(){
    if(!active||held||active.aborted)return;
    held=true;pad.classList.add('pressed');active.ride.model.tap?.(active);
  }
  if(pad){
    pad.addEventListener('pointerdown',e=>{
      if(!active||active.aborted||pointer!==null)return;
      e.preventDefault();px=e.clientX;pointer=e.pointerId;pad.setPointerCapture?.(pointer);down();
    });
    pad.addEventListener('pointermove',e=>{
      if(active&&pointer===e.pointerId){
        active.ride.model.drag?.(active,e.clientX-px);
        px=e.clientX;
      }
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(type,e=>{if(e.pointerId===pointer)release()});
    pad.addEventListener('contextmenu',e=>e.preventDefault());
    window.addEventListener('blur',release);
    window.addEventListener('orientationchange',release);
    document.addEventListener('visibilitychange',release);
    window.addEventListener('keydown',e=>{
      if(!active||e.repeat)return;
      if(e.code==='KeyE'){e.preventDefault();down()}
      if(e.code==='ArrowLeft'||e.code==='ArrowRight')active.ride.model.drag?.(active,e.code==='ArrowRight'?38:-38);
    });
    window.addEventListener('keyup',e=>{if(e.code==='KeyE')release()});
  }
  function star(p,x,y,z,s,color=gold){
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      p.line(color,x,y,z,x+s*sin(a),y+s*cos(a),z,.37*s,.32*s);
      p.ball(color,x+s*sin(a),y+s*cos(a),z,.187*s,.187*s,.163*s);
    }
    p.ball(cream,x,y,z+.128*s,.32*s,.32*s,.09*s);
  }
  function deck(p,r,paint){
    const {tube,ring,block,ball}=p;
    tube(wood,0,.134,0,r,.268,r-.092,64);
    tube(paint,0,.32,0,r-.1,.19,r-.13,64);ring(gold,0,.247,0,r-.081,.057,64);
    ring(cream,0,.416,0,r-.22,.073,64);
    for(let i=0;i<48;i++){
      const a=tau*i/48,x=sin(a),z=cos(a);
      block(i%2?cream:gold,x*(r-.36),.419,z*(r-.36),.266,.015,.135,0,a);
      if(i%2===0){
        tube(blue,x*r,.682,z*r,.055,1.1,.055,10);
        ball(gold,x*r,1.24,z*r,.102,.117,.102);
      }
    }
    for(const y of [.56,1.07])ring(cream,0,y,0,r,.044,48);
  }
  function whales(root){
    const seats=[],pods=[],arms=[],tokens=[],bubbles=[];
    root.add(art('wave-platform',p=>{
      const {ring,tube,block,ball,line}=p;
      deck(p,5.92,0x59bfc4);
      for(const r of [1.7,2.1,4.65,5.05])ring(0xbde8df,0,.414,0,r,.046,52);
      tube(blue,0,2.35,0,.534,4.19,.36,32);
      for(let i=0;i<12;i++){
        const a=i*tau/12,x=sin(a),z=cos(a);
        line(cream,.533*x,.59,.533*z,.363*x,4.37,.363*z,.089);
        ball(i%2?cream:0x78bfda,.84*x,.716,.84*z,.401,.39,.401);
        ball(i%2?cream:gold,.682*x,4.78,.682*z,.215,.284,.215);
        line(0x68d1d5,0,5.11,0,x,5.65,z,.084);
        ball(0xbce8f5,x,5.65,z,.125,.191,.125);
      }
      for(const y of [1.1,1.29,3.98,4.24])ring(gold,0,y,0,y<3?.56:.43,.076);
      tube(0x5594bd,0,4.68,0,.967,.59,.23,32);
      ball(blue,0,5.18,0,.375,.535,.375);
      tube(gold,0,5.81,0,.048,.93);star(p,0,6.19,0,.555);
    }));
    const arm=art('wave-arm',({block})=>{
      block(cream,0,0,0,.125,1,.125);
      for(const j of [-1,1])block(blue,.077*j,0,0,.032,1,.098);
    });
    const xAxis=new THREE.Vector3(0,1,0),dir=new THREE.Vector3();
    for(let i=0;i<6;i++){
      const color=palette[i],pod=group(root,0,0,0);
      pod.add(art('little-whale-'+i,p=>{
        const {ball,block,tube,ring,line}=p;
        ball(color,0,0,0,.764,.452,1.19);
        ball(cream,0,-.117,.28,.747,.324,.981);
        ball(color,0,.137,.778,.713,.492,.672);
        ball(cream,0,-.027,1.04,.645,.26,.466);
        ball(color,0,.166,-.86,.425,.331,.445);
        ball(color,0,.362,-1.122,.257,.243,.315,0,0,.6);
        for(const s of [-1,1]){
          ball(color,s*.314,.567,-1.17,.429,.112,.251,s*.36,.15*s);
          ball(color,s*.718,-.056,.043,.364,.134,.234,-.48*s,.35*s);
          ball(0x243347,s*.55,.224,1.15,.074,.104,.088);
          ball(cream,s*.57,.259,1.211,.03,.034,.029);
          ball(0xf69589,s*.653,.119,1.02,.04,.041,.106);
          line(gold,s*.435,.33,-.5,s*.435,.695,-.5,.061);
          line(gold,s*.435,.695,-.5,s*.435,.661,.406,.061);
        }
        for(let j=-4;j<5;j++)ball(wood,j*.061,.01+.0028*j*j,1.501-.0022*j*j,.042,.013,.012);
        block(honey,0,.439,-.107,.85,.098,.71);
        block(cream,0,.496,-.107,.791,.082,.66);
        block(rose,0,.644,-.474,.848,.453,.135);
        star(p,0,.613,-.551,.124);
      }));
      seats.push(group(pod,0,.535,-.196));pods.push(pod);arms.push(at(root,arm.clone()));
    }
    const token=art('whale-star',p=>{star(p,0,0,0,.314);p.ring(cream,0,0,0,.434,.023,28,0)});
    const bubble=art('foam',({ring,ball})=>{
      ring(0xb9f6ff,0,0,0,.155,.016,22,0);ball(cream,-.061,.072,0,.031,.045,.021,-.47);
    });
    for(let j=0;j<6;j++){tokens.push(at(root,token.clone()));bubbles.push(at(root,bubble.clone()))}
    let base=-Math.PI/2;
    function start(run){run.lift=0;run.slot=0;run.origin=base}
    function pose(t,dt,run){
      if(run){
        run.lift=cap(run.lift+(held?1:-1)*dt*.78);
        run.action=held?'放開下降':'按住升高';
        // Three orbits. A target lies on the route every half lap.
        base=run.origin+run.t*tau/10;
        for(let k=0;k<6;k++){
          const a=run.origin+(k+.7)*Math.PI,l=k%2?.055:.947;
          const star=tokens[k];star.visible=k>=run.slot;
          star.position.set(4.17*sin(a),2.21+3.13*l,4.17*cos(a));
          star.rotation.y=state.camYaw;star.rotation.z=.17*sin(4*t);
          if(k===run.slot&&run.t>=(k+.7)*5){
            if(Math.abs(l-run.lift)<.27){run.score++;audio.playShardCollect(k+1)}
            run.slot++;
          }
        }
        run.hint='★ '+run.score+'/6'+(run.slot===6?'　返航':run.slot%2?'　下一顆在低處':'　下一顆在高處');
      }else base+=dt*.114;
      for(let i=0;i<6;i++){
        if(!run)tokens[i].visible=false;
        const a=base+i*tau/6;
        const h=run&&!i?run.lift:.43+.337*sin(t*.982+i*2.09);
        const p=pods[i],s=sin(a),c=cos(a);
        p.position.set(4.17*s,1.27+3.13*h,4.17*c);
        p.rotation.y=a+Math.PI/2;
        const y=2.34;
        dir.set(p.position.x,p.position.y-y,p.position.z);
        const arm=arms[i];
        arm.position.copy(dir).multiplyScalar(.5);arm.position.y+=y;
        arm.scale.y=dir.length();arm.quaternion.setFromUnitVectors(xAxis,dir.normalize());
        const b=bubbles[i],u=(t*.6+i*.273)%1;
        b.position.set(4.84*s,1.15+3.83*u,4.84*c);b.rotation.y=state.camYaw;b.scale.setScalar(.4+sin(Math.PI*u));
      }
    }
    return {pose,seats,start};
  }
  add({id:'whale',name:'飛鯨逐浪',label:'🐳 搭乘飛鯨逐浪',action:'按住升高',x:175,z:-66,gx:167.85,gz:-65.5,reach:3.95,radius:5.94,top:11.98,yaw:-1.23,pitch:.41,duration:30,build:whales});
  function sightline(reach){
    for(const r of rides){
      const root=r.root;
      if(r.id==='jelly'&&(active?.ride===r||JellyRide.picking()))continue;
      if(r.id==='pirate'&&(active?.ride===r||PirateRide.picking()))continue;
      if(r.id==='dolphin'&&(active?.ride===r||DolphinRide.picking()))continue;
      if(r.id==='carousel'&&(active?.ride===r||Carousel.picking()))continue;
      if(!root?.parent||Math.hypot(state.pos.x-r.x,state.pos.z-r.z)>reach+(r.radius||25))continue;
      root.updateWorldMatrix(true,true);
      if(!r.shields){
        r.shields=[];
        root.traverse(o=>{
          if(o.isMesh&&/wave-platform|rose-garden|petal-cup-|little-whale-|starlit-arch|star-lantern-pier|coast-platform|coast-gallery|coast-shell|carousel-|dolphin-basin|dolphin-hull-|pirate-|jelly-/.test(o.name))r.shields.push(o);
        });
      }
      for(const o of r.shields){
        if(active?.ride===r&&o.parent===r.model.seats[0].parent)continue;
        vistaPart(o);
      }
    }
  }
  return {sightline,add,step,prompt,begin,leave,deck,star,palette,cap,rides,get active(){return active}};
})();
