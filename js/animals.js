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
            prepareAnimal(source,kind);
            actors.forEach((actor,index)=>{
              const mesh=source.clone();
              const airborne=kind==='gull'||kind==='dolphin'||actor===swimmer;
              mesh.scale.setScalar(scale);
              mesh.position.y=airborne?0:-box.min.y*scale;
              if(index===0 && ['rabbit','fox','deer','turtle'].includes(kind)){
                companionModels.set(kind,mesh);
                if(companionState.id===kind)buildCompanionMesh(kind);
              }
              const root=new THREE.Group();
              root.name='wildlife-'+kind;
              root.add(mesh);
              for(const child of actor.group.children)child.visible=false;
              actor.group.add(root);
              wildlife.push({actor,root,mesh,kind,airborne,phase:index*1.7,last:-1,x:actor.x,z:actor.z});
            });
            next();
          },undefined,()=>{console.warn('Animal fallback',file);next()});
        }
        next();
      }
const animalProbe=new THREE.Vector3();
function updateWildlife(time){
        const orbit=time*.15;
        swimmer.group.position.set(45+5*Math.cos(orbit),-.09+.12*Math.sin(time*1.3),38+5*Math.sin(orbit));
        swimmer.group.rotation.y=-orbit;
        const compact=!highQuality||Math.min(innerWidth,innerHeight)<600;
        const obstacles=furniture54(placedBuilds);
        for(const item of wildlife){
          const {actor,root,mesh,kind,airborne,phase}=item;
          const p=actor.group.position;
          const distance=camera.position.distanceTo(p);
          const far=distance>(compact?30:48);
          root.visible=!state.inHouse && distance<(compact?78:120);
          if(!root.visible)continue;
          if(!airborne){
            const ground=getTerrainHeight(actor.x,actor.z);
            const lift=kind==='sheep'?p.y-PASTURE_Y:p.y-ground;
            animalProbe.set(actor.x,ground,actor.z);
            push54(animalProbe,null,colliders);
            push54(animalProbe,null,obstacles);
            const floor=getTerrainHeight(animalProbe.x,animalProbe.z);
            if(floor>.08 && Math.abs(floor-ground)<.7){
              actor.x=animalProbe.x;
              actor.z=animalProbe.z;
              p.set(actor.x,floor+lift,actor.z);
            }
          }
          if(far && time-item.last<.15)continue;
          const delta=Math.max(.001,time-item.last);
          const speed=airborne?1:Math.hypot(actor.x-item.x,actor.z-item.z)/delta;
          item.last=time;
          item.x=actor.x;
          item.z=actor.z;
          const happy=actor.happyTimer>0;
          const wave=Math.sin(time*(happy?10:3)+phase);
          const weights=mesh.morphTargetInfluences;
          if(!airborne){
            const dx=.32*Math.sin(actor.yaw), dz=.32*Math.cos(actor.yaw);
            const slope=getTerrainHeight(p.x+dx,p.z+dz)-getTerrainHeight(p.x-dx,p.z-dz);
            root.rotation.x=THREE.MathUtils.clamp(-Math.atan2(slope,.64),-.32,.32);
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
