'use strict';
let lastTime = performance.now();
let animId = null;
const wildlife = [];
const swimmer = {group:new THREE.Group()};
scene.add(swimmer.group);

// Only the imported rig sleeps. The actor still moves and handles contact,
// and explicit world queries still work. On reveal the normal auto-updated
// group propagates the current transform to every bone before drawing.
class WildlifeRigGroup extends THREE.Group {
  updateMatrixWorld(force){
    if(this.visible)super.updateMatrixWorld(force);
  }
}

// Bind separately for each actor. The imported texture and skin buffers are
// shared, but every animal owns its pose, bones and playback clock.
function mountWildlife(kind,actors,gltf){
  const source=gltf.scene.getObjectByProperty('isMesh',true);
  if(!source)return;
  if(['rabbit','fox','deer','turtle','cat'].includes(kind)){
    companionModels.set(kind,()=>makeAnimalRig(kind,source,.78));
    if(companionState.id===kind)buildCompanionMesh(kind);
  }
  actors.forEach((actor,index)=>{
    const airborne=kind==='gull'||kind==='dolphin'||actor===swimmer;
    const scale=kind==='cat' && index>0 ? 10/11 : 1;
    let rig;
    try {
      rig=makeAnimalRig(kind,source,scale,airborne);
    } catch(error) {
      // Keep this actor's original animated procedural model on screen.
      console.warn('Using original '+kind,error);
      return;
    }
    const mesh=rig.mesh,root=new WildlifeRigGroup();
    root.name='wildlife-'+kind;
    if(kind==='cat'){
      mesh.traverse(part=>{
        if(part.isMesh && !Array.isArray(part.material))registerVistaOccluder(part,false,.25);
      });
    }
    root.add(mesh);
    for(const child of actor.group.children)child.visible=false;
    actor.group.add(root);
    const pose={phase:index*1.7,scale,airborne,ground:airborne||kind==='sheep'?null:actor.walkSurface||treeGround,greeting:actor.greeting};
    const head=airborne||kind==='turtle'?null:mesh.getObjectByName('Head');
    if(kind==='cat'&&actor.greeting)actor.greetingHead=head;
    const attention=head?{head,earL:mesh.getObjectByName('Ear.L'),earR:mesh.getObjectByName('Ear.R'),
      scan:0,target:null,glance:0,turn:0,doze:0,shelter:0}:null;
    wildlife.push({actor,root,mesh,rig,kind,airborne,pose,attention,last:-1,x:actor.x,z:actor.z});
  });
}
function loadWildlife(){
  const loader=new THREE.GLTFLoader();
  const queue=[
    ['rabbit',rabbits],['fox',foxes],['deer',deers],
    ['sheep',farmAnimals.filter(a=>a.species==='sheep')],
    ['turtle',[...turtles,swimmer]],['dolphin',dolphins],['gull',seagulls]
  ];
  function next(){
    if(!queue.length)return;
    const [kind,actors]=queue.shift();
    const file=islandAnimalArt[kind].file;
    loadGlbSmart(loader,file,gltf=>{
      try{mountWildlife(kind,actors,gltf)}
      finally{next()}
    },undefined,()=>{console.warn('Animal fallback',file);next()});
  }
  next();
}
// Ground motion belongs to the simulation. Visibility, mesh loading and
// animation LOD must never change an actor's position or collision radius.
for(const [actors,radius,height] of [
  [rabbits,.5,1.52],[foxes,.8,1.48],[deers,1.23,2.36],
  [cats,.69,1.23],[crabs,.51,.45],[turtles,.91,.68]
]){
  for(const a of actors){
    a.radius7=radius;
    a.height7=height;
    if(a.yaw!==undefined)a.group.rotation.y=a.yaw;
  }
}
function clearTrail7(a,x,y,z){
  for(const c of contacts7){
    if(y<=c.maxY && y+a.height7>=c.minY && overlapsFoot7(x,z,c,a.radius7))return false;
  }
  return true;
}
function walkTrail7(a,distance,minY){
  const ground=treeGround(a.x,a.z);
  collectContacts7(a,false,distance+a.radius7);
  // Try a tangent before turning around. Keep the preferred side when
  // following a target behind a post so left/right probes don't alternate.
  const side=a.avoidSide7||1;
  for(let i=0;i<12;i++){
    const yaw=a.yaw+Math.ceil(i/2)*(i%2?side:-side)*Math.PI/6;
    const x=a.x+Math.sin(yaw)*distance,z=a.z+Math.cos(yaw)*distance;
    const y=treeGround(x,z);
    if(y<minY||Math.abs(y-ground)>distance*.94||!clearTrail7(a,x,y,z))continue;
    if(distance>.1&& !clearTrail7(a,(a.x+x)*.5,(ground+y)*.5,(a.z+z)*.5))continue;
    if(i)a.avoidSide7=i%2?side:-side;
    a.yaw=wrapAngle(yaw);
    a.x=x;
    a.z=z;
    return;
  }
}
function turnTrail7(a,dt){
  const r=a.group.rotation;
  r.y+=Math.max(-7*dt,Math.min(7*dt,wrapAngle(a.yaw-r.y)));
}
function scuttle7(cr,step){
  collectContacts7(cr,false,step+cr.radius7);
  const y=treeGround(cr.x,cr.z);
  const x=cr.x+cr.dir*step,next=treeGround(x,cr.z);
  if(Math.abs(x-cr.homeX)>4.2||next<.05||Math.abs(next-y)>step*.94||!clearTrail7(cr,x,next,cr.z)){
    cr.dir*=-1;
  }else cr.x=x;
}

// Layer a glance on top of the authored pose. All five land rigs reset
// their head rotation each update. Never steer the root, feet or companion.
function listenToIsland(item,p){
  const a=item.attention,{time,dt,yaw,phase,speed,happy,graze}=item.pose;
  if(a.scan<=time){
    a.scan=time+.36+.09*Math.sin(phase);
    let best=31;
    a.target=null;
    const notice=q=>{
      const x=q.x-p.x,z=q.z-p.z,d=x*x+z*z;
      if(d<best&&d>.16&&Math.abs(q.y-p.y)<1.33&&Math.abs(wrapAngle(Math.atan2(x,z)-yaw))<1.38){
        best=d;a.target=q
      }
    };
    notice(state.pos);
    for(const n of npcs)if(n.group.visible)notice(n.group.position);
    for(const n of islandFamily.actors)if(n.mesh.visible)notice(n.mesh.position)
  }
  const ease=Math.min(1,dt*5);
  const quiet=!happy&&!(item.actor.guideTimer>0)&&!item.actor.fleeing&&speed<.28;
  const idle=quiet?Math.max(0,1-1.5*graze):0;
  const focus=idle&&a.target&&p.distanceToSquared(a.target)<32;
  const turn=focus?wrapAngle(Math.atan2(a.target.x-p.x,a.target.z-p.z)-yaw):0;
  const rest=state.currentSkyMix>.77&&!focus&&state.weatherMode!=='rain';
  a.turn+=(THREE.MathUtils.clamp(turn,-.53,.53)-a.turn)*ease;
  a.glance+=((focus?idle:0)-a.glance)*ease;
  a.doze+=((rest?idle*THREE.MathUtils.smoothstep(Math.sin(.91*time+phase),-.25,.81):0)-a.doze)*ease;
  a.shelter+=((quiet&&state.weatherMode==='rain'?1:0)-a.shelter)*ease;
  const r=a.head.rotation;
  r.y+=(a.turn-r.y)*a.glance*.86;
  r.x+=.20*a.doze+.071*a.shelter*idle-.104*a.glance;
  r.z+=.077*a.doze+.057*a.glance*Math.sin(time*2.9+phase);
  // Only ears with an absolute z rotation supplied by the original rig.
  if(item.kind==='cat'||item.kind==='rabbit'||item.kind==='sheep'){
    const fold=.21*a.shelter+.089*a.doze;
    if(a.earL)a.earL.rotation.z-=fold;
    if(a.earR)a.earR.rotation.z+=fold
  }
}
function updateWildlife(time){
  const orbit=time*.15;
  const tx=54+4.5*Math.cos(orbit),tz=43+4.5*Math.sin(orbit);
  swimmer.group.position.set(tx,-1.5+swimmingRoom(tx,tz,.9)*(1.41+.12*Math.sin(time*1.3)),tz);
  swimmer.group.rotation.y=-orbit;
  const compact=!highQuality||Math.min(innerWidth,innerHeight)<600;
  for(const item of wildlife){
    const {actor,root,rig,kind,airborne,pose}=item;
    const p=actor.group.position;
    const distance=camera.position.distanceTo(p);
    const far=distance>(compact?30:48);
    root.visible=!state.inHouse && distance<(compact?78:120);
    if(!root.visible){item.last=-1;continue}
    // Parent transforms also drive interaction tests and procedural fallbacks.
    // Cancel their old whole-body hops only for the visible skinned child.
    if(!airborne && kind!=='turtle'){
      root.position.y=(kind==='sheep'?PASTURE_Y:(actor.walkSurface||treeGround)(actor.x,actor.z))-p.y;
    }
    if(far && item.last>=0 && time-item.last<.15)continue;
    const delta=item.last<0?1/60:Math.max(.001,time-item.last);
    const travel=airborne||item.last<0||delta>.28?0:Math.hypot(actor.x-item.x,actor.z-item.z);
    item.last=time;
    item.x=actor.x;
    item.z=actor.z;
    pose.time=time;
    pose.dt=Math.min(.25,delta);
    pose.travel=Math.min(5*delta,travel);
    pose.speed=airborne?1:pose.travel/delta;
    pose.x=p.x;
    pose.z=p.z;
    pose.yaw=actor.group.rotation.y;
    pose.pitch=actor.group.rotation.x;
    pose.happy=actor.happyTimer>0?1:0;
    pose.graze=kind==='deer'?THREE.MathUtils.smoothstep(actor.neck.rotation.x,.20,.747):
      kind==='sheep'?THREE.MathUtils.smoothstep(Math.sin(time*1.4+pose.phase),-.3,.65):
      kind==='fox'?THREE.MathUtils.smoothstep(Math.sin(time*1.35+pose.phase),.44,.88):0;
    rig.update(pose);
    if(item.attention&&distance<24&&!(actor.greeting?.ears>.05))listenToIsland(item,p);
  }
}

// The follower has a separate pose from the wild animal. Measure actual
// displacement, excluding teleports. On a bridge use the walkable deck, not
// the seabed or terrain beneath it, as the reference for all four feet.
// A full sprint or ride is faster than a small animal can walk. Limit only
// its animation cadence while it catches up, never the follow path or perks.
// Project the companion onto a clear patch at foot height. This uses the
// existing grid, including furniture and grotto walls. Never move the player.
const buddyRadius={deer:.78,fox:.52,rabbit:.34,cat:.45,turtle:.56,crab:.37,butterfly:.32};
const buddyFoot=new THREE.Vector3();
function buddyFloor(x,z){
  return Math.max(WATER_LEVEL+.08,getWalkableHeight(x,z,state.pos.y,true));
}
function guideCompanion(b,tx,tz,dt){
  const radius=buddyRadius[b.id]||.45;
  const height=b.id==='deer'?1.64:b.id==='butterfly'?2.22:1.09;
  const fromX=b.x,fromZ=b.z,dx=tx-b.x,dz=tz-b.z,dist=Math.hypot(dx,dz);
  // Teleports and disembarking must not sweep across the entire island.
  const jump=dist>22;
  const k=jump?1:dist>.25?1-Math.exp(-dt*(b.id==='deer'?6:4.7)):0;
  const steps=jump?1:Math.max(1,Math.ceil(dist*k/.32));
  let travel=0;
  for(let i=0;i<steps;i++){
    const x=b.x+dx*k/steps,z=b.z+dz*k/steps;
    const near=buddyFoot.set(x,buddyFloor(x,z),z);
    collectContacts7(near,false,radius+.44);
    for(let pass=0;pass<4;pass++){
      const a=near.x,c=near.z;
      push54(near,null,contacts7,radius+.003,height);
      if(a===near.x&&c===near.z)break;
      near.y=buddyFloor(near.x,near.z);
    }
    if(!jump)travel+=Math.hypot(near.x-b.x,near.z-b.z);
    b.x=near.x;b.z=near.z;
  }
  if(travel>.001){
    const angle=Math.atan2(b.x-fromX,b.z-fromZ);
    b.yaw+=THREE.MathUtils.clamp(wrapAngle(angle-b.yaw),-8*dt,8*dt);
    b.hopPhase+=dt*11;
  }
  return travel;
}
const buddyPace={deer:4.6,cat:3.45,rabbit:3.15,crab:1.52};
const buddyPose={phase:1.25,graze:0,happy:0,airborne:false,pitch:0};
function poseCompanion(time,dt,travel,floor){
  const buddy=companionState;
  if(!buddy.rig)return;
  const pose=buddyPose;
  pose.time=time;
  pose.dt=Math.max(.001,dt);
  pose.x=buddy.x;
  pose.z=buddy.z;
  pose.yaw=buddy.yaw;
  pose.scale=buddy.id==='butterfly'?1:.78;
  pose.travel=Math.min(travel,pose.dt*(buddyPace[buddy.id]||8));
  pose.speed=pose.travel/pose.dt;
  pose.ground=Math.abs(treeGround(buddy.x,buddy.z)-floor)<.04?treeGround:null;
  pose.airborne=buddy.id==='butterfly'||(buddy.id==='turtle' && floor<=WATER_LEVEL+.09);
  if(buddy.id==='turtle'){
    const mesh=buddy.rig.mesh;
    mesh.position.y=pose.airborne?0:-mesh.geometry.boundingBox.min.y*mesh.scale.y;
    if(pose.airborne)pose.ground=null;
  }
  buddy.rig.update(pose);
}
