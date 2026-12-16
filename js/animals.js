'use strict';
let lastTime = performance.now();
let animId = null;
const wildlife = [];
const swimmer = {group:new THREE.Group()};
scene.add(swimmer.group);
function prepareAnimal(mesh, kind) {
        const geometry = mesh.geometry;
        const pos = geometry.attributes.position;
        const motion = new THREE.BufferAttribute(new Float32Array(pos.count*3),3);
        const gesture = motion.clone();
        const blend = THREE.MathUtils.smoothstep;
        for(let i=0;i<pos.count;i++){
          const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
          const side=Math.sign(x), span=Math.abs(x);
          if(kind==='gull'){
            const wing=blend(span,.11,.83);
            motion.setXYZ(i,-x*.14*wing,-.56*wing,0);
          }else if(kind==='dolphin'){
            motion.setY(i,.22*blend(-z,.21,.91));
          }else if(kind==='turtle'){
            const fin=blend(span,.38,.87);
            motion.setXYZ(i,-.07*side*fin,.13*fin,.13*fin);
          }else if(kind==='rabbit'){
            motion.setX(i,.09*side*blend(y,.35,.92));
            gesture.setY(i,.055*blend(y,-.8,.4));
          }else if(kind==='fox'){
            motion.setZ(i,.17*blend(x,.12,.65)*blend(-y,.28,.75));
            gesture.setX(i,.09*blend(y,-.03,.71));
          }else{
            const leg=blend(-y,.33,.81);
            motion.setZ(i,.18*side*Math.sign(z)*leg);
            const head=blend(z,.1,.52)*blend(y,-.25,.23);
            gesture.setXYZ(i,0,-.48*head,.28*y*head);
          }
        }
        geometry.morphTargetsRelative=true;
        geometry.morphAttributes.position=[motion,gesture];
        geometry.computeBoundingBox();
        mesh.updateMorphTargets();
      }
function loadWildlife(){
        const loader=new THREE.GLTFLoader();
        const assets=[
          ['rabbit','小白兔_1024.glb',rabbits,.92],
          ['fox','狐狸_1024.glb',foxes,1.15],
          ['deer','鹿_1024.glb',deers,1.94],
          ['sheep','小綿羊_1024.glb',farmAnimals.filter(a=>a.species==='sheep'),1.08],
          ['turtle','海龜_最小.glb',[...turtles,swimmer],1.49],
          ['dolphin','海豚_1024.glb',dolphins,2.72],
          ['gull','海鷗_1024.glb',seagulls,1.94]
        ];
        function next(){
          if(!assets.length)return;
          const [kind,file,actors,size]=assets.shift();
          loadGlbSmart(loader,file,gltf=>{
            const source=gltf.scene.getObjectByProperty('isMesh',true);
            if(!source){next();return}
            const box=new THREE.Box3().setFromObject(source);
            const extent=box.getSize(new THREE.Vector3());
            const scale=size/Math.max(extent.x,extent.y,extent.z);
            // Only the deer by the village gets a skeleton in this trial.
            // Its material and skin stay separate from the herd and companion.
            let demo=null;
            if(kind==='deer' && typeof createIslandDeerRig==='function'){
              try { demo=createIslandDeerRig(source); }
              catch(error){ console.warn('Using original deer',error); }
            }
            prepareAnimal(source,kind);
            actors.forEach((actor,index)=>{
              const rig=index===0 ? demo : null;
              const mesh=rig ? rig.mesh : source.clone();
              const airborne=kind==='gull'||kind==='dolphin'||actor===swimmer;
              mesh.scale.setScalar(scale);
              mesh.position.y=airborne?0:-box.min.y*scale;
              if(index===0 && ['rabbit','fox','deer','turtle'].includes(kind)){
                const companion=rig ? source.clone() : mesh;
                if(rig){
                  companion.scale.copy(mesh.scale);
                  companion.position.copy(mesh.position);
                }
                companionModels.set(kind,companion);
                if(companionState.id===kind)buildCompanionMesh(kind);
              }
              const root=new THREE.Group();
              root.name='wildlife-'+kind;
              root.add(mesh);
              for(const child of actor.group.children)child.visible=false;
              actor.group.add(root);
              wildlife.push({actor,root,mesh,rig,kind,airborne,phase:index*1.7,last:-1,x:actor.x,z:actor.z});
            });
            next();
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

function updateWildlife(time){
        const orbit=time*.15;
        const tx=54+4.5*Math.cos(orbit),tz=43+4.5*Math.sin(orbit);
        swimmer.group.position.set(tx,-1.5+swimmingRoom(tx,tz,.9)*(1.41+.12*Math.sin(time*1.3)),tz);
        swimmer.group.rotation.y=-orbit;
        const compact=!highQuality||Math.min(innerWidth,innerHeight)<600;
        for(const item of wildlife){
          const {actor,root,mesh,kind,airborne,phase}=item;
          const p=actor.group.position;
          const distance=camera.position.distanceTo(p);
          const far=distance>(compact?30:48);
          root.visible=!state.inHouse && distance<(compact?78:120);
          if(!root.visible)continue;
          if(far && time-item.last<.15)continue;
          const delta=Math.max(.001,time-item.last);
          const speed=airborne?1:Math.hypot(actor.x-item.x,actor.z-item.z)/delta;
          item.last=time;
          item.x=actor.x;
          item.z=actor.z;
          const happy=actor.happyTimer>0;
          const wave=Math.sin(time*(happy?10:3)+phase);
          if(item.rig){
            // Leave the original actor and fallback model untouched. Only
            // remove the old visual hop from the skinned child's origin.
            root.position.y=treeGround(actor.x,actor.z)-p.y;
            const speedNow=delta>.28?0:Math.min(speed,4);
            item.rig.update({time,dt:delta,speed:speedNow,travel:speedNow*delta,
              graze:THREE.MathUtils.smoothstep(actor.neck.rotation.x,.20,.747),
              happy:happy?1:0,ground:treeGround,yaw:actor.group.rotation.y,x:actor.x,z:actor.z});
            continue;
          }
          const weights=mesh.morphTargetInfluences;
          if(!airborne&&kind!=='sheep'){
            const dx=.32*Math.sin(actor.group.rotation.y),dz=.32*Math.cos(actor.group.rotation.y);
            const slope=treeGround(p.x+dx,p.z+dz)-treeGround(p.x-dx,p.z-dz);
            const pitch=THREE.MathUtils.clamp(-Math.atan2(slope,.64),-.32,.32);
            root.rotation.x+=(pitch-root.rotation.x)*Math.min(1,delta*10);
          }
          switch(kind){
            case 'gull':
              weights[0]=(.48+.47*Math.sin(time*5+phase))*THREE.MathUtils.smoothstep(Math.sin(time*.83+phase),-.45,.28);
              root.rotation.z=-.14;
              break;
            case 'dolphin': weights[0]=Math.sin(time*7+phase);break;
            case 'turtle': weights[0]=wave*(airborne?1:.27);break;
            case 'rabbit':
              weights[0]=wave*(happy?1:.4);
              weights[1]=Math.sin(time*3+phase);
              break;
            case 'fox':
              weights[0]=wave;
              weights[1]=Math.sin(time*1.6+phase);
              root.position.y=Math.abs(Math.sin(actor.gaitPhase))*(speed>.15?.11:0);
              break;
            default:
              weights[0]=Math.min(1,speed*1.8)*Math.sin(actor.gaitPhase??(time*4+phase));
              const graze=kind==='deer'?actor.neck.rotation.x:(happy?1:.48+.45*Math.sin(time*1.6+phase));
              weights[1]=THREE.MathUtils.clamp(graze,0,1);
          }
        }
      }
