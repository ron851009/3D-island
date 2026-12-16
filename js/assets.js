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
// Only cosmetic scenery can be unloaded. Physics and interactive anchors stay resident.
const detailZones=[],farGroups=new Map();
function detailZone(x,z,build){detailZones.push({x,z,build,root:null})}
function batchFar(key,mesh){
  if(!farGroups.has(key))farGroups.set(key,{items:[],batch:null});
  mesh.updateWorldMatrix(true,false);
  farGroups.get(key).items.push(mesh);
}
function updateDetails(){
  const {x,z}=camera.position;
  for(const zone of detailZones){
    const d=Math.hypot(zone.x-x,zone.z-z);
    if(!zone.root && d<110){
      zone.root=new THREE.Group();
      zone.build(zone.root);
      scene.add(zone.root);
    }else if(zone.root && d>135){
      scene.remove(zone.root);
      const owned=new Set();
      zone.root.traverse(o=>{if(o.isMesh){owned.add(o.geometry);owned.add(o.material)}});
      owned.forEach(m=>m.dispose());
      zone.root=null;
    }
  }
  for(const group of farGroups.values()){
    const {items}=group;
    if(!group.batch){
      const first=items[0],mat=first.material.clone();
      mat.onBeforeCompile=first.material.onBeforeCompile;
      const batch=group.batch=new THREE.InstancedMesh(first.geometry,mat,items.length);
      batch.castShadow=first.castShadow;
      batch.receiveShadow=first.receiveShadow;
      batch.frustumCulled=false;
      batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(batch);
    }
    const b=group.batch;
    let count=0;
    for(const obj of items){
      const e=obj.matrixWorld.elements;
      obj.visible=(e[12]-x)**2+(e[14]-z)**2<36**2 || obj.userData._vFade<1;
      if(!obj.visible)b.setMatrixAt(count++,obj.matrixWorld);
    }
    b.count=count;
    b.visible=count>0;
    b.instanceMatrix.needsUpdate=true;
  }
}
