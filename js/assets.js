'use strict';
const modelFiles=new Set(["balloon.glb","cat.glb","cottage.glb","ferris.glb","lighthouse.glb","protagonist.glb","小白兔_1024.glb","小綿羊_1024.glb","海豚_1024.glb","海鷗_1024.glb","海龜_最小.glb","狐狸_1024.glb","鹿_1024.glb","pine-a.glb","pine-b.glb","pine-c.glb","pine-d.glb","leaf-a.glb","leaf-b.glb","leaf-c.glb","palm-a.glb","palm-b.glb","rock-a.glb","rock-b.glb","rock-c.glb","rock-d.glb","rock-e.glb","plant-a.glb","plant-b.glb","plant-c.glb","plant-d.glb","plant-e.glb","plant-f.glb"]);
const modelQueue=[];
let runningLoads=0,modelsReady=false;
function loadGlbSmart(loader,filename,onLoad,onProgress,onError){
  if(!modelFiles.has(filename))console.warn('Unlisted asset',filename);
  modelQueue.push({filename,loader,onLoad,onProgress,onError});
  if(modelsReady)pumpModels();
}
function pumpModels(){
  while(runningLoads<4 && modelQueue.length){
    const {filename,loader,onLoad,onProgress,onError}=modelQueue.shift();
    runningLoads++;
    const finish=fn=>value=>{
      try{if(fn)fn(value)}finally{runningLoads--;pumpModels()}
    };
    const ready=finish(onLoad),failed=finish(onError);
    loader.load('./'+filename,ready,onProgress,()=>loader.load('./models/'+filename,ready,onProgress,failed));
  }
}
function startModels(){
  modelsReady=true;
  const priority=f=>f==='protagonist.glb'?0:f==='ferris.glb'?1:/^plant-/.test(f)?3:2;
  modelQueue.sort((a,b)=>priority(a.filename)-priority(b.filename));
  pumpModels();
}
// Persistent terrain, travel targets and gameplay remain independent of scenery.
const detailZones=[], farGroups=new Map(), gardenStreams=[], islandSectors=[];
function detailZone(x,z,build,clear=()=>{}){
  detailZones.push({x,z,build,clear,root:null});
}
function sectorAt(x,z){
  if(!islandSectors.length){
    for(const {id,wx,wz} of MAP_LANDMARKS)islandSectors.push({id,x:wx,z:wz});
    islandSectors.push({id:'home',x:-88,z:86},{id:'tea',x:-12,z:166});
  }
  let best,dist=Infinity;
  for(const s of islandSectors){
    const d=(x-s.x)**2+(z-s.z)**2;
    if(d<dist){best=s;dist=d}
  }
  return best;
}
function releaseDetail(root, textures=false){
  scene.remove(root);
  const owned=new Set();
  root.traverse(o=>{
    if(!o.isMesh)return;
    if(o.isInstancedMesh)owned.add(o);
    owned.add(o.geometry);
    for(const m of [].concat(o.material)){
      owned.add(m);
      if(textures)for(const v of Object.values(m))if(v?.isTexture)owned.add(v);
    }
  });
  owned.forEach(m=>m.dispose?.());
}
function streamGarden(kind,sites,build){
  gardenStreams.push({kind,sites,build,active:null,pending:false,retry:0});
}
function gardenDemand(g,wanted){
  g.wanted=wanted;
  if(!wanted){
    if(g.active){
      gardens69.splice(gardens69.indexOf(g.active),1);
      releaseDetail(g.active.mesh,true);
      g.active=null;
    }
    return;
  }
  if(g.active||g.pending||performance.now()<g.retry)return;
  g.pending=true;
  const fail=()=>{g.pending=false;g.retry=performance.now()+15000;console.warn('Plant unavailable',g.kind)};
  loadGlbSmart(new THREE.GLTFLoader(),'plant-'+g.kind+'.glb',asset=>{
    g.pending=false;
    if(!g.wanted){releaseDetail(asset.scene,true);return}
    const record=g.build(asset);
    if(!record){releaseDetail(asset.scene,true);fail();return}
    // The cloned material retains the loaded maps until the last site leaves.
    releaseDetail(asset.scene);
    g.active=record;
    gardens69.push(record);
    scene.add(record.mesh);
  },undefined,fail);
}
function streamScenery(x,z,preload=false){
  const compact=Math.min(innerWidth,innerHeight)<600;
  const radius=(compact?78:105)+(state.balloonRiding?35:0);
  const look=preload?0:Math.min(state.gliding?2.6:1.6,36/Math.max(1,Math.hypot(state.vel.x,state.vel.z)));
  const ax=x+look*state.vel.x,az=z+look*state.vel.z;
  const near=(p,r)=>(p.x-x)**2+(p.z-z)**2<r*r ||
    (p.x-ax)**2+(p.z-az)**2<r*r ||
    (!preload&&(p.x-camera.position.x)**2+(p.z-camera.position.z)**2<r*r);
  for(const zone of detailZones){
    if(near(zone,radius+(zone.root?30:0))){
      if(!zone.root){
        zone.root=new THREE.Group();
        zone.root.name='detail-'+sectorAt(zone.x,zone.z).id;
        zone.build(zone.root);
        scene.add(zone.root);
      }
    }else if(!preload&&zone.root){
      zone.clear();
      releaseDetail(zone.root);
      zone.root=null;
    }
  }
  for(const g of gardenStreams){
    const range=(g.active||g.pending)?93:61;
    if(g.sites.some(p=>near(p,range)))gardenDemand(g,true);
    else if(!preload)gardenDemand(g,false);
  }
}
// Partition repeated models so distant sectors can drop their GPU instance buffers.
// Source meshes share immutable geometry/maps and retain their original raycast anchors.
function batchFar(key,mesh){
  mesh.updateWorldMatrix(true,false);
  const e=mesh.matrixWorld.elements;
  key=sectorAt(e[12],e[14]).id+'/'+key;
  if(!farGroups.has(key))farGroups.set(key,{items:[],batch:null});
  farGroups.get(key).items.push(mesh);
}
function updateDetails(){
  if(state.inHouse)return;
  streamScenery(state.pos.x,state.pos.z);
  const {x,z}=camera.position;
  const far=(Math.min(innerWidth,innerHeight)<600?145:205)+(state.gliding||state.balloonRiding?65:0);
  for(const group of farGroups.values()){
    const {items}=group;
    let count=0,changed=false;
    for(const obj of items){
      const e=obj.matrixWorld.elements,d=(e[12]-x)**2+(e[14]-z)**2;
      const level=d<(obj.userData.zoneLevel===0?40:34)**2||obj.userData._vFade<1?0:
        d<(far+(obj.userData.zoneLevel===1?16:0))**2?1:2;
      if(level!==obj.userData.zoneLevel)changed=true;
      obj.userData.zoneLevel=level;
      obj.visible=level===0;
      if(level===1)count++;
    }
    if(!changed)continue;
    if(!count){
      if(group.batch){
        scene.remove(group.batch);
        group.batch.dispose?.();
        group.batch.material.dispose();
        group.batch=null;
      }
      continue;
    }
    if(!group.batch){
      const first=items[0],mat=first.material.clone();
      mat.onBeforeCompile=first.material.onBeforeCompile;
      const batch=group.batch=new THREE.InstancedMesh(first.geometry,mat,items.length);
      batch.receiveShadow=first.receiveShadow;
      batch.frustumCulled=false;
      batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(batch);
    }
    const b=group.batch;
    b.count=0;
    for(const obj of items)if(obj.userData.zoneLevel===1)b.setMatrixAt(b.count++,obj.matrixWorld);
    b.instanceMatrix.needsUpdate=true;
  }
}
function regionalTick(actor,d,time){
  actor.group.visible=d<(Math.min(innerWidth,innerHeight)<600?82:120);
  if(!actor.group.visible)return false;
  if(d>35&&time>=actor.zoneTime&&time-actor.zoneTime<.12)return false;
  actor.zoneTime=time;
  return true;
}
