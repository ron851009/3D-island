'use strict';
// Cache one source per model. Floating pieces follow their existing zone lifetime.
const harborSources=new Map(), teaLights=[], teaPosts=[], lotusSites=[];
let teaStructure,teaService;
function waterMesh(kind,width,height,depth){
  const src=harborSources.get(kind);
  const m=featureMesh(src,kind,height);
  const b=src.geometry.boundingBox;
  if(width)m.scale.x=width/(b.max.x-b.min.x);
  if(depth)m.scale.z=depth/(b.max.z-b.min.z);
  if(kind.endsWith('lamp')){
    m.material.emissiveMap=m.material.map;
    m.material.emissive.setHex(0xffc275);
    m.material.emissiveIntensity=.85;
    m.castShadow=false;
  }
  return m;
}
function fillWaterSite(g,kind,shared){
  if(!harborSources.has(kind)||g.getObjectByName(kind))return;
  const flower=kind==='lotus';
  const m=flower?waterMesh(kind,1.32,.55,1.13):waterMesh(kind,.61,.56,.61);
  m.position.y-=flower ? .046 : .055;
  // Each detail zone owns its disposable geometry, sharing only the texture.
  const first=shared || (flower?lotusSites[0]?.getObjectByName(kind):waterLanterns[0]?.group.getObjectByName(kind));
  m.geometry=first?.geometry||m.geometry.clone();
  // Late replacements retire the fallback buffers, never shared maps.
  if(g.children.length)releaseDetail(g);
  g.clear();
  g.add(m);
}
function loadHarbor(){
  for(const kind of ['pier','sailboat','pavilion','tea-set','paper-lamp','lotus','water-lamp']){
    const file=kind+'.glb';
    modelFiles.add(file);
    loadGlbSmart(new THREE.GLTFLoader(),file,asset=>{
      const src=asset.scene.getObjectByProperty('isMesh',true);
      if(!src?.material?.map)return;
      src.geometry.computeBoundingBox();
      const size=src.geometry.boundingBox.getSize(new THREE.Vector3());
      if(!size.toArray().every(n=>Number.isFinite(n)&&n>0))return;
      harborSources.set(kind,src);
      if(kind==='lotus')for(const site of lotusSites)fillWaterSite(site,kind);
      else if(kind==='water-lamp')for(const s of waterLanterns)fillWaterSite(s.group,kind);
      else mountHarbor(kind);
    },undefined,()=>console.warn('Using original harbor scenery',kind));
  }
}
// Test the hull centre and both ends against the oriented dock footprint.
function clearOfPier(x,z,yaw){
  if(nearMarineWall(x,z,yaw))return false;
  // The mast is taller than the navigable clearance under either timber arch.
  const fx=Math.sin(yaw),fz=Math.cos(yaw);
  for(let i=-1;i<=1;i++){
    const px=x+1.72*i*fx,pz=z+1.72*i*fz;
    for(let j=1;j<crossings.length;j++){
      const b=crossings[j];
      const s=(px-b.ax)*b.sin+(pz-b.az)*b.cos;
      if(distToSeg(px,pz,b.ax,b.az,b.bx,b.bz)<b.halfAt(s)+1.1)return false;
    }
    for(const marker of seaBuoys){
      const p=marker.group.position;
      if((px-p.x)**2+(pz-p.z)**2<1.8**2)return false;
    }
  }
  const p=harborPier,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  if(Math.abs(x-p.x)>10||Math.abs(z-p.z)>10)return true;
  for(let i=-1;i<=1;i++){
    const dx=x-p.x+1.72*i*fx,dz=z-p.z+1.72*i*fz;
    const across=Math.max(0,Math.abs(dx*c-dz*s)-p.halfWidth);
    const along=Math.max(0,Math.abs(dx*s+dz*c)-p.halfLength);
    if(across*across+along*along<1.17)return false;
  }
  return true;
}
function mountHarbor(kind){
  const floor=teaDeck.centerY+teaDeck.thickness/2;
  const {group,old}=teaStructure;
  if(kind==='pavilion'){
    const m=waterMesh(kind,11.4,7.65,11.8);
    m.position.y+=floor-.092*7.65;
    group.remove(...old);
    old.length=0;
    group.add(registerVistaOccluder(m,false,.24));
    for(const ix of teaPosts){
      const post=colliders[ix];
      post.r=.34;
    }
    // Leave all four approaches clear between the corner rails.
    for(const s of [-1,1])for(const t of [-1,1]){
      for(const side of [false,true]){
        colliders.push({type:'box',x:teaDeck.x+s*(side?4.66:3.12),
          z:teaDeck.z+t*(side?3.12:4.81),hx:side?.09:1.43,hz:side?1.43:.09,
          minY:teaDeck.y,maxY:teaDeck.y+floor+.96});
      }
    }
    for(const light of teaLights){
      light.position.set(Math.sign(light.position.x)*2.73,floor+(.528-.092)*7.65-.41,Math.sign(light.position.z)*3.54);
    }
  }else if(kind==='tea-set'){
    const m=waterMesh(kind,2.2,1.18,1.4);
    m.position.y+=floor;
    group.remove(...teaService);
    teaService.length=0;
    group.add(m);
  }else if(kind==='paper-lamp'){
    const shop=window.__seasideShop;
    for(const light of [...teaLights,shop.shLantern]){
      const h=light===shop.shLantern ? .49 : .85;
      const lamp=waterMesh(kind,null,h,null);
      lamp.position.y-=h/2;
      light.material=light.material.clone();
      light.material.visible=false;
      light.scale.setScalar(1);
      light.add(lamp);
    }
  }else if(kind==='sailboat'){
    const m=waterMesh(kind,5.36,5.5,2.16);
    // Lift the boom and sail together, keeping the waterline and seats fixed.
    const geo=m.geometry=m.geometry.clone(), pos=geo.attributes.position;
    const b=geo.boundingBox;
    for(let i=0;i<pos.count;i++){
      const y=pos.getY(i),f=(y-b.min.y)/(b.max.y-b.min.y);
      pos.setY(i,y+smoothstep(.305,.37,f)*.93/m.scale.y);
    }
    geo.computeBoundingBox();geo.computeBoundingSphere();geo.computeVertexNormals();
    m.rotation.y=Math.PI/2;
    m.position.y-=.53;
    boatSeatAnchor.position.set(0,.68,-1.69);
    boatGroup.clear();
    boatGroup.add(m,boatSeatAnchor);
  }else if(kind==='pier'){
    const m=waterMesh(kind,2.95,2.85,11.2);
    m.position.y+=.08-.675*2.85;
    pierGroup.clear();
    pierGroup.add(m);
    for(const side of [-1,1]){
      const p=pierGroup.position,angle=harborPier.yaw;
      colliders.push({type:'box',x:p.x+side*1.32*Math.cos(angle),
        z:p.z-side*1.32*Math.sin(angle),hx:.085,hz:5.06,rot:angle,
        minY:harborPier.top-.14,maxY:harborPier.top+.87});
    }
  }
}

// The passage lies on the last leg from Twin Shoal towards Shipwreck Cove.
// Local X runs along the navigable channel. The two feet stand astride it.
const seaGate={x:111,z:21.5,yaw:.33};
const wreckSite={x:125.75,z:22.6,yaw:-.27};
const starMooring={x:50,z:54,yaw:-.44};
const marineWalls=[];
function seaBox(site,tag,x,z,hx,hz,minY,maxY,blocksBoat=true,cameraRoot=null){
  const cos=Math.cos(site.yaw),sin=Math.sin(site.yaw);
  const box={type:'box',tag,rot:site.yaw,x:site.x+cos*x+sin*z,z:site.z+cos*z-sin*x,
    hx,hz,minY,maxY,solidCam:false};
  if(cameraRoot)addCameraWall(cameraRoot,box);
  else colliders.push(box);
  if(blocksBoat)marineWalls.push({...box,cos,sin});
}
function overTideChest(tide,x,z){
  return (x-tide.x)**2+(z-tide.z)**2<3.34**2;
}
// Three discs cover the moving hull including the bow and the stern.
function nearMarineWall(x,z,yaw){
  const dx=1.72*Math.sin(yaw),dz=1.72*Math.cos(yaw);
  const tide=window.__v42Tide;
  // Never close off a boat caught between the rising sandbar and the shore.
  if(tide?.isLow && tide.chestReady && overTideChest(tide,x,z) &&
     !overTideChest(tide,boatState.x,boatState.z))return true;
  for(const b of marineWalls){
    if(Math.abs(x-b.x)>10||Math.abs(z-b.z)>10)continue;
    if(b.r){
      if(hullNearPoint(x,z,yaw,b.x,b.z,b.r+1.1))return true;
      continue;
    }
    for(let k=-1;k<=1;k++){
      const a=x-b.x+k*dx,d=z-b.z+k*dz;
      const u=Math.max(0,Math.abs(a*b.cos-d*b.sin)-b.hx);
      const v=Math.max(0,Math.abs(d*b.cos+a*b.sin)-b.hz);
      if(u*u+v*v<1.21)return true;
    }
  }
  return false;
}

// Support a level chest on sloping beaches, as well as on the tea deck.
// Sample the actual terrain triangles so the downhill corners do not float.
function chestSite(group,x,z,yaw,scale,base={}){
  const c=Math.cos(yaw),s=Math.sin(yaw),r=.68*scale,d=.48*scale;
  const deck=Math.abs(x-teaDeck.x)<teaDeck.half && Math.abs(z-teaDeck.z)<teaDeck.half;
  let lo=Infinity,hi=-Infinity;
  for(const a of [-r,0,r])for(const b of [-d,0,d]){
    const y=deck?teaDeck.y+teaDeck.centerY+teaDeck.thickness/2:treeGround(x+c*a+s*b,z+c*b-s*a);
    lo=Math.min(lo,y);hi=Math.max(hi,y);
  }
  group.position.set(x,hi,z);
  group.rotation.y=yaw;
  group.updateMatrix();
  // Relocation keeps the loaded artwork and one contact, even after
  // several days in a suspended phone tab.
  if(base.slab){
    group.remove(base.slab);
    base.slab.geometry.dispose();
    base.slab.material.dispose();
    base.slab=null;
  }
  if(hi-lo>.055){
    const h=hi-lo+.11;
    const slab=new THREE.Mesh(new THREE.CylinderGeometry(1,1.13,h,9),
      new THREE.MeshStandardMaterial({color:0xc5a471,map:terrainDetailTex,roughness:1,flatShading:true}));
    slab.scale.set(r*1.31,1,d*1.31);
    slab.position.y=-h/2;
    slab.receiveShadow=true;
    group.add(slab);
    base.slab=slab;
  }
  if(!base.contact){
    base.contact={type:'box',tag:'treasure',gate:group};
    colliders.push(base.contact);
  }
  Object.assign(base.contact,{x,z,rot:yaw,hx:r,hz:d,minY:lo-.13,maxY:hi+1.01*scale});
  return hi;
}

// Keep every gameplay anchor live while its visual loads. If the file cannot
// be decoded, leave the small native model, lights and interactions in place.
function treasureModel(id,host,old,{scale=1,pivot=null,beacon=null}={}){
  const file=id+'.glb';
  modelFiles.add(file);
  const fail=()=>console.warn('Keeping native scenery',file);
  loadGlbSmart(new THREE.GLTFLoader(),file,asset=>{
    const pieces=[];
    let valid=true;
    asset.scene.traverse(m=>{
      if(!m.isMesh)return;
      const g=m.geometry;
      g.computeBoundingSphere();
      if(!m.material?.map||!g.attributes.uv||!(g.boundingSphere?.radius>0)||
          !Number.isFinite(g.boundingSphere.radius))valid=false;
      pieces.push(m);
    });
    const isLid=m=>m.material.name.startsWith('Lid');
    if(!valid||!pieces.length||(pivot&&(!pieces.some(isLid)||pieces.every(isLid)))){
      releaseDetail(asset.scene,true);
      return fail();
    }
    const art=asset.scene;
    art.name=id;
    art.scale.setScalar(scale);
    const glass=m=>m.material.name.endsWith('Glass');
    for(const m of pieces){
      m.castShadow=!glass(m);
      m.receiveShadow=true;
      if(pivot&&isLid(m)){
        // Vertices are supplied in chest space. Translate to the existing
        // animated hinge, preserving the angle even after a late download.
        m.position.sub(pivot.position);
        pivot.add(m);
        if(m.material.name==='LidPadlock'){
          window.__treasureChest.padlock=m;
          m.visible=!state.chestOpened;
        }
      }
      if(!id.endsWith('-chest'))registerVistaOccluder(m,false,.19);
    }
    if(beacon)beacon.position.set(0,11.13,-.52);
    host.add(art);
    const trash=new Set();
    for(const obj of old){
      obj.parent?.remove(obj);
      obj.traverse(m=>{
        if(m.geometry)trash.add(m.geometry);
        if(m.material)trash.add(m.material);
      });
    }
    trash.forEach(o=>o.dispose());
  },undefined,fail);
}

// Static trees keep their original groups, yaw, collisions and petal emitters.
const islandTrees=[];
let sakuraSource=null;
// These four permanent routes use the same base-colour JPEG and the default
// glTF sampler. Share the decode (also for concurrent requests), never the
// materials. Streamed / disposable decorations do not participate.
let routeTimber;
function timberTexture(parser){
  return {name:'island-route-timber',loadTexture(index){
    const {images,textures,materials,extensionsUsed}=parser.json;
    const image=images?.[0],tex=textures?.[index];
    if(index!==0 || !window.crypto?.subtle || extensionsUsed?.length ||
       tex?.source!==0 || tex.sampler!=null || tex.name || textures.length!==1 ||
       image?.mimeType!=='image/jpeg' || image.bufferView==null ||
       !materials?.every(m=>{
         const p=m.pbrMetallicRoughness,base=p?.baseColorTexture;
         return base?.index===0 && !base.texCoord && !base.extensions &&
           !p.metallicRoughnessTexture && !m.normalTexture && !m.occlusionTexture && !m.emissiveTexture;
       }))return null;
    return parser.getDependency('bufferView',image.bufferView).then(async bytes=>{
      // A replaced GLB or a browser without digest support uses its own map.
      let key;
      try{
        const hash=await crypto.subtle.digest('SHA-256',bytes);
        key=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
      }catch(_){return parser.loadTexture(index)}
      if(key!=='0d83c02b25a0f482a9ef2b67cc9305ea482b08f7ae0a7821c832fce0fa80912a')return parser.loadTexture(index);
      if(!routeTimber){
        routeTimber=parser.loadTexture(index).catch(err=>{routeTimber=null;throw err});
      }
      const texture=await routeTimber;
      parser.associations.set(texture,{type:'textures',index});
      return texture;
    });
  }};
}
// A failed download must leave the traversable, lightweight scenery intact.
// Only the proxy meshes belong to these holders. The transform, wave phase,
// movement and collisions stay on the persistent game objects.
function loadRoute(file,holders) {
  modelFiles.add(file);
  const fallback=()=>console.warn('Using local route scenery',file);
  const loader=new THREE.GLTFLoader();
  if(file!=='buoy.glb')loader.register(timberTexture);
  loadGlbSmart(loader,file,asset=>{
    let count=0,valid=true;
    asset.scene.traverse(o=>{
      if(!o.isMesh)return;
      count++;
      const g=o.geometry,m=o.material;
      g.computeBoundingSphere();
      if(!m?.map || !g.attributes.uv || !Number.isFinite(g.boundingSphere?.radius) ||
         g.boundingSphere.radius<=0)valid=false;
      o.receiveShadow=true;
      o.castShadow=file!=='buoy.glb' && !m?.name?.endsWith('Glass');
    });
    if(!valid || !count)return fallback();
    const retired=new Set();
    for(const holder of holders){
      const mesh=asset.scene.clone();
      mesh.name=file.slice(0,-4);
      holder.traverse(o=>{
        if(!o.isMesh)return;
        retired.add(o.geometry);
        if(o.userData.privateMaterial)retired.add(o.material);
      });
      holder.clear();
      holder.add(mesh);
    }
    retired.forEach(resource=>resource.dispose());
  },undefined,fallback);
}

// Fit the temporary boards and the permanent side guards to the same route.
// Segmenting the guards keeps the space below the bridge and above its rails open.
function buildCrossing(b) {
  const {ax,az,width,length,yaw,top}=b;
  // Keep the two short approach treads in place when the GLB replaces the proxy.
  const tread=new THREE.BoxGeometry(width,.42,landingDepth);
  for(const end of [0,1]){
    const s=end ? length+landingDepth/2 : -landingDepth/2;
    const plank=new THREE.Mesh(tread,woodMat);
    plank.position.set(ax+b.sin*s,top(end)-landingRise-.21,az+b.cos*s);
    plank.rotation.y=yaw;
    plank.receiveShadow=true;
    scene.add(plank);
  }
  const root=b.root=new THREE.Group();
  root.name='route-'+b.file.slice(0,-4);
  root.rotation.y=yaw;
  root.position.set(ax,top(0),az);
  const n=Math.ceil(length/.68),step=length/n;
  const board=new THREE.BoxGeometry(width,.16,step+.07);
  for(let i=0;i<n;i++){
    const a=top(i/n),c=top((i+1)/n);
    const mesh=new THREE.Mesh(board,woodMat);
    mesh.rotation.x=-Math.atan2(c-a,step);
    mesh.position.set(0,(a+c)*.5-top(0)-.082,(i+.5)*step);
    mesh.receiveShadow=true;
    root.add(mesh);
  }
  const rope=b===crossings[0],sideX=rope?1.3:1.76;
  // Stop a swimmer's head at the underside. The top of each thin guard
  // stays below the lowest plank in reach, including on the uphill approach.
  const slices=Math.ceil(length/1.6),dz=length/slices;
  for(let i=0;i<slices;i++){
    const lo=i*dz,hi=lo+dz,mid=(lo+hi)*.5;
    const low=Math.min(top(i/slices),top((i+1)/slices));
    colliders.push({type:'box',tag:'bridge-deck',rot:yaw,hx:width*.5,hz:dz*.5,
      x:ax+b.sin*mid,z:az+b.cos*mid,minY:low-.46,maxY:low-.30});
  }
  const from=rope ? .285 : b===crossings[1] ? 1.45 : .54;
  const segments=rope?12:10,span=(length-2*from)/segments;
  const post=new THREE.BoxGeometry(.16,1.31,.16),rail=new THREE.BoxGeometry(.11,.13,1);
  for(const side of [-1,1]){
    const x=side*sideX;
    for(let j=0;j<=segments;j++){
      const z=from+j*span,y=top(z/length);
      const peg=new THREE.Mesh(post,woodDarkMat);
      peg.position.set(x,y-top(0)+.55,z);
      root.add(peg);
      if(j===segments)break;
      const end=top((z+span)/length),mid=z+.5*span;
      const bar=new THREE.Mesh(rail,rope?ropeMat:woodDarkMat);
      bar.scale.z=Math.hypot(span,end-y);
      bar.position.set(x,.5*(y+end)-top(0)+1.06,mid);
      bar.rotation.x=-Math.atan2(end-y,span);
      root.add(bar);
      const rise=rope?1.72-.68*Math.sin(Math.PI*j/segments):1.18;
      colliders.push({type:'box',tag:'bridge-rail',rot:yaw,hx:rope ? .087 : .105,hz:span*.5,
        x:ax+b.cos*x+b.sin*mid,z:az+b.cos*mid-b.sin*x,
        minY:Math.min(y,end)-.44,maxY:Math.max(y,end)+rise,solidCam:false});
    }
    for(const z of [from,length-from]){
      const y=top(z/length);
      colliders.push({tag:'bridge-post',x:ax+b.cos*x+b.sin*z,z:az+b.cos*z-b.sin*x,
        minY:y-.23,maxY:y+(rope?1.98:1.5),r:rope ? .254 : .16});
    }
  }
  // The six pairs of piles sit below the deck. Keep headroom between them.
  if(!rope)for(let j=0;j<=segments;j+=2){
    const z=from+j*span,y=top(z/length);
    for(const x of [-1.46,1.46]){
      colliders.push({tag:'bridge-pile',x:ax+b.cos*x+b.sin*z,z:az+b.cos*z-b.sin*x,
        minY:-3.45,maxY:y-.41,r:.175});
    }
    colliders.push({type:'box',tag:'bridge-brace',rot:yaw,hx:1.48,hz:.17,
      x:ax+b.sin*z,z:az+b.cos*z,minY:y-3.44,maxY:y-.44});
  }
  scene.add(root);
  if(b.file==='starlight-walk')TideArt.fence(root,b);
  else loadRoute(b.file,[root]);
}

// Assign the brush at import once. Instances and occluders copy this callback.
function islandBrush(file,materialName=''){
  if(file==='island-train.glb'||file==='island-stations.glb')return materialName?.endsWith('Glass')?lampTone:propTone;
  if(file==='star-whale.glb')return materialName==='Starlight'?whaleLightTone:whaleTone;
  if(file==='jellyfish.glb')return materialName==='Bell'?bellTone:materialName==='Heart'?heartTone:veilTone;
  if(file==='pearl-shell.glb')return pearlTone;
  if(file==='tide-gate.glb')return propTone;
  if(['rope-bridge.glb','flower-bridge.glb','harbor-arch.glb','launch-deck.glb','buoy.glb',
      'starship.glb','sea-arch.glb','shipwreck.glb','wreck-chest.glb','tide-chest.glb','daily-chest.glb'].includes(file))
    return materialName.endsWith('Glass')?lampTone:propTone;
  const key=file.replace(/\.glb$/,'');
  if(key.startsWith('sakura-')||key==='lotus')return bloomTone;
  if(key.startsWith('cypress-')||key.startsWith('pine-'))return pineTone;
  if(key.startsWith('mill-')||key==='village-well')return millTone;
  if(key.endsWith('-lamp'))return lampTone;
  if(key==='village-arch'||key.startsWith('rock-'))return stoneTone;
  if(key.startsWith('village-')||key==='tea-set'||key==='pier')return woodTone;
  if(key.startsWith('palm-'))return palmTone;
  if(key.startsWith('leaf-'))return broadTone;
  if(key.startsWith('plant-'))return plantTone69;
  if(key==='pavilion')return slateTone;
  if(key==='sailboat')return boatTone;
  if(key==='balloon')return fabricTone;
  if(key==='protagonist')return heroTone;
  if(['lighthouse','cottage','ferris'].includes(key))return houseTone;
  if(key==='cat'||/^(小白兔|小綿羊|海豚|海鷗|海龜|狐狸|鹿)_/.test(key))return animalTone;
  return null;
}
function prepareIslandArt(file,asset){
  const tone=islandBrush(file);
  if(!tone||!asset?.scene)return;
  asset.scene.traverse(o=>{
    if(!o.isMesh)return;
    for(const m of [].concat(o.material)){
      if(!m?.isMeshStandardMaterial)continue;
      if(m.map)m.map.encoding=THREE.sRGBEncoding;
      m.roughness=1;
      m.metalness=0;
      m.normalMap=m.roughnessMap=m.metalnessMap=null;
      m.onBeforeCompile=islandBrush(file,m.name);
    }
  });
}
function propTone(shader){tuneTree(shader,'prop')}
function featureMesh(src,name,height){
  const mesh=src.clone();
  mesh.name=name;
  mesh.material=src.material.clone();
  mesh.material.metalness=0;
  mesh.material.roughness=1;
  mesh.material.onBeforeCompile=src.material.onBeforeCompile;
  mesh.castShadow=mesh.receiveShadow=true;
  const b=src.geometry.boundingBox;
  mesh.scale.setScalar(height/(b.max.y-b.min.y));
  mesh.position.set(0,-b.min.y*mesh.scale.y,0);
  return mesh;
}
// Placed furniture owns its materials and procedural geometry. The bench
// and sakura borrow GLB vertex buffers from the island; their maps, like
// the wood and stone textures, also outlive individual placements.
const borrowedBuildGeometry=new WeakSet();
function clearBuildParts(group){
  const owned=new Set();
  group.traverse(obj=>{
    if(!obj.isMesh)return;
    if(!borrowedBuildGeometry.has(obj.geometry))owned.add(obj.geometry);
    owned.add(obj.material);
  });
  group.clear();
  for(const resource of owned)resource.dispose();
}
function fitBuildSakura(group){
  if(!sakuraSource)return;
  const tree=featureMesh(sakuraSource,'sakura-a',4.12);
  tree.scale.x*=.86;
  borrowedBuildGeometry.add(tree.geometry);
  clearBuildParts(group);
  group.add(tree);
}
function mountIslandTrees(kind,src){
  for(const {group,kind:key,height} of islandTrees){
    if(kind!==key)continue;
    const tree=featureMesh(src,key,height);
    const {x,z}=group.position,h=height*group.scale.y;
    const b=src.geometry.boundingBox;
    group.position.y=treeGround(x,z)-.045*h;
    fitPineBase(tree,group,b.max.y-b.min.y,b.min.y,h,0);
    for(const old of group.children){
      for(const list of [vistaOccluders,vistaTreeOccluders]){
        const at=list.indexOf(old);
        if(at>=0)list.splice(at,1);
      }
    }
    group.clear();
    group.add(registerVistaOccluder(tree,true,.18));
    batchFar(key,tree);
  }
  if(kind==='sakura-a'){
    sakuraSource=src;
    for(const entry of [...placedBuilds,...indoorBuilds]){
      if(entry.type==='sakura')fitBuildSakura(entry.mesh);
    }
    if(state.selectedBuildId==='sakura'&&buildGhostHolder.children.length)refreshBuildGhost();
  }
}
function mountMill(tower,rotor,pivot,h,base){
  if(!pivot?.parent)return;
  const parent=pivot.parent;
  const body=featureMesh(tower,'mill-tower',h);
  const sails=featureMesh(rotor,'mill-rotor',h*.89);
  body.position.y+=base;
  sails.position.y-=h*.445;
  // Measured shaft centre in tower-height units. Only the hub overlaps it.
  const axis=new THREE.Vector3(-.008*h,base+.703*h,.284*h);
  for(const old of parent.children.slice()){
    if(old!==pivot&&old!==wmFoundation)parent.remove(old);
  }
  parent.add(registerVistaOccluder(body,false,.22));
  pivot.clear();
  pivot.position.copy(axis);
  pivot.add(sails);
}
function loadIslandFeatures(){
  const mills={};
  const kinds=new Set(islandTrees.map(t=>t.kind));
  kinds.add('sakura-a');
  kinds.add('mill-tower');
  kinds.add('mill-rotor');
  for(const kind of kinds){
    const file=kind+'.glb';
    modelFiles.add(file);
    loadGlbSmart(new THREE.GLTFLoader(),file,asset=>{
      const src=asset.scene.getObjectByProperty('isMesh',true);
      if(!src?.material?.map)return;
      src.geometry.computeBoundingBox();
      const size=src.geometry.boundingBox.getSize(new THREE.Vector3());
      if(!size.toArray().every(n=>Number.isFinite(n)&&n>0))return;
      if(!kind.startsWith('mill-'))return mountIslandTrees(kind,src);
      mills[kind]=src;
      const tower=mills['mill-tower'],rotor=mills['mill-rotor'];
      if(tower&&rotor){
        mountMill(tower,rotor,wmBlades,9.55,.76);
        mountMill(tower,rotor,outerWindmillBlades,11.2,-.12);
      }
    },undefined,()=>console.warn('Using original scenery',kind));
  }
}

// Static village fixtures share geometry and textures. Retain the original
// scene objects until their corresponding GLB has loaded and passed validation.
const villageFixtures=new Map();
let benchTemplate=null;
function fitBuildBench(group){
  if(!benchTemplate)return;
  const model=benchTemplate.clone(true);
  model.scale.set(2.15/2.25,1,.78/.93);
  model.traverse(m=>{
    if(!m.isMesh)return;
    borrowedBuildGeometry.add(m.geometry);
    m.material=m.material.clone();
    m.material.onBeforeCompile=woodTone;
  });
  clearBuildParts(group);
  group.add(model);
}
function villageFixture(kind,parent,options={}){
  if(!villageFixtures.has(kind))villageFixtures.set(kind,[]);
  const {keep=[],...params}=options;
  villageFixtures.get(kind).push({parent,old:parent.children.filter(o=>!keep.includes(o)),...params});
}
function loadVillageFixtures(){
  for(const [kind,sites] of villageFixtures){
    const file='village-'+kind+'.glb';
    modelFiles.add(file);
    loadGlbSmart(new THREE.GLTFLoader(),file,asset=>{
      const source=asset.scene;
      let count=0;
      source.traverse(m=>{if(m.isMesh&&m.material.map)count++});
      if(!count)return;
      const size=new THREE.Box3().setFromObject(source).getSize(new THREE.Vector3());
      if(![size.x,size.y,size.z].every(n=>Number.isFinite(n)&&n>0))return;
      for(const site of sites){
        const {parent,old,width,height,depth,x=0,y=0,z=0,angle=0}=site;
        const inst=source.clone(true);
        const scale=height?height/size.y:width/size.x;
        inst.scale.multiply(new THREE.Vector3(width?width/size.x:scale,scale,depth?depth/size.z:scale));
        const bounds=new THREE.Box3().setFromObject(inst);
        const center=bounds.getCenter(new THREE.Vector3());
        inst.position.sub(new THREE.Vector3(center.x,bounds.min.y,center.z));
        inst.position.x+=site.pivotX||0;
        inst.position.z+=site.pivotZ||0;
        const groundOffset=site.halo?treeGround(parent.position.x,parent.position.z)-parent.position.y:0;
        if(site.halo)site.halo.position.set(.76,1.81+groundOffset,0);
        if(site.light)site.light.position.copy(site.halo.position);
        const mount=new THREE.Group();
        mount.name='village-'+kind;
        mount.position.set(x,y+groundOffset,z);
        mount.rotation.y=angle;
        mount.add(inst);
        // Adjust in local metres, including GLB node transforms.
        inst.updateMatrixWorld(true);
        inst.traverse(m=>{
          if(!m.isMesh)return;
          if(kind==='arch'||kind==='fence'||kind==='bench'){
            const g=m.geometry=m.geometry.clone(), pos=g.attributes.position;
            const inv=m.matrixWorld.clone().invert(), v=new THREE.Vector3();
            for(let i=0;i<pos.count;i++){
              v.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);
              if(kind==='bench'){
                // Only the legs follow the slope. Seats and rest anchors stay level.
                const a=parent.rotation.y;
                const wx=parent.position.x+v.x*Math.cos(a)+v.z*Math.sin(a);
                const wz=parent.position.z+v.z*Math.cos(a)-v.x*Math.sin(a);
                v.y+=(treeGround(wx,wz)-parent.position.y)*Math.max(0,1-v.y/.44);
              }else if(kind==='fence'){
                const wx=parent.position.x+x+v.x*Math.cos(angle);
                const wz=parent.position.z+z-v.x*Math.sin(angle);
                v.y+=treeGround(wx,wz)-parent.position.y-y-.10;
              }
              else {
                const floor=treeGround(archX+v.x*cosA+v.z*sinA,archZ-v.x*sinA+v.z*cosA);
                v.y-=(archBaseY-floor+.08)*Math.max(0,1-v.y/3.3);
              }
              v.applyMatrix4(inv);
              pos.setXYZ(i,v.x,v.y,v.z);
            }
            g.computeVertexNormals();
            g.computeBoundingBox();
            g.computeBoundingSphere();
          }
          m.castShadow=m.receiveShadow=true;
          registerVistaOccluder(m,false,.22);
          m.material.metalness=0;m.material.roughness=1;
        });
        parent.add(mount);
        for(const child of old)parent.remove(child);
        old.length=0;
        if(kind==='bench'&&!benchTemplate){
          benchTemplate=mount;
          for(const entry of [...placedBuilds,...indoorBuilds]){
            if(entry.type==='bench')fitBuildBench(entry.mesh);
          }
          if(state.selectedBuildId==='bench'&&buildGhostHolder.children.length)refreshBuildGhost();
        }
      }
    },undefined,()=>console.warn('Using original scenery',kind));
  }
}

const modelFiles=new Set(["balloon.glb","cat.glb","cottage.glb","ferris.glb","lighthouse.glb","protagonist.glb","小白兔_1024.glb","小綿羊_1024.glb","海豚_1024.glb","海鷗_1024.glb","海龜_最小.glb","狐狸_1024.glb","鹿_1024.glb","pine-a.glb","pine-b.glb","pine-c.glb","pine-d.glb","leaf-a.glb","leaf-b.glb","leaf-c.glb","palm-a.glb","palm-b.glb","rock-a.glb","rock-b.glb","rock-c.glb","rock-d.glb","rock-e.glb","plant-a.glb","plant-b.glb","plant-c.glb","plant-d.glb","plant-e.glb","plant-f.glb"]);
const modelQueue=[],distantModels=[];
const modelBounds=new THREE.Sphere();
// Retain the live hosts, collisions, quest state and fallback art. Only
// schedule the one-off GLB upgrade when a destination is approaching or
// visible. Once enqueued it cannot be requested again by another path.
function requestDistant(wanted,urgent){
  if(urgent){
    // A visible island might already be queued behind the village when
    // the player selects it on the map. Promote that request in place.
    const first=job=>job.filename==='protagonist.glb'?-1:job.sites&&wanted(job)?0:1;
    modelQueue.sort((a,b)=>first(a)-first(b));
  }
  for(let i=distantModels.length-1;i>=0;--i){
    const job=distantModels[i];
    if(!wanted(job))continue;
    distantModels.splice(i,1);
    if(urgent)modelQueue.splice(modelQueue[0]?.filename==='protagonist.glb'?1:0,0,job);
    else modelQueue.push(job);
  }
  pumpModels();
}
let runningLoads=0,modelsReady=false;
function loadGlbSmart(loader,filename,onLoad,onProgress,onError){
  if(!modelFiles.has(filename))console.warn('Unlisted asset',filename);
  const job={filename,loader,onLoad,onProgress,onError};
  // Continue loading one portrait at a time, ahead of off-screen upgrades.
  if(modelsReady && filename.startsWith('family-'))modelQueue.unshift(job);
  else modelQueue.push(job);
  if(modelsReady)pumpModels();
  return job;
}
const familyRevisions={'family-dad.glb': '254cfb83f83f', 'family-mom.glb': '657e25aff507', 'family-pup.glb': 'e6aedf762097'};
function pumpModels(){
  while(runningLoads<4 && modelQueue.length){
    const {filename,loader,onLoad,onProgress,onError}=modelQueue.shift();
    runningLoads++;
    const finish=fn=>value=>{
      try{if(fn)fn(value)}finally{runningLoads--;pumpModels()}
    };
    const place=finish(asset=>onLoad?.(asset)),failed=finish(onError);
    const ready=asset=>{
      prepareIslandArt(filename,asset);
      islandArrival.land(filename,asset,()=>place(asset));
    };
    const url=familyRevisions[filename]?filename+'?v='+familyRevisions[filename]:
      filename==='protagonist.glb'?filename+'?v=f649f7beb9de':/^(cypress-b|sakura-[abc])\.glb$/.test(filename)?filename+'?v=61031':filename;
    loader.load('./'+url,ready,onProgress,()=>loader.load('./models/'+url,ready,onProgress,failed));
  }
}
function startModels(){
  const bay=MAP_LANDMARKS.find(l=>l.id==='jellyfish');
  const jellyBay={x:bay.wx,z:bay.wz};
  const sites={
    'sea-arch':seaGate,shipwreck:wreckSite,'wreck-chest':window.__treasureChest,
    'star-whale':whaleGroup.position,'tide-gate':jellyBay,jellyfish:jellyBay,
    ferris:{x:wheelBase.x,y:wheelBase.y+12,z:wheelBase.z},
    starship:starMooring,pier:harborPier,sailboat:boatState,'tide-chest':window.__v42Tide,
    'daily-chest':dailySpot,pavilion:teaDeck,'tea-set':teaDeck,lotus:teaDeck,'water-lamp':teaDeck
  };
  // Upgrade shared scenery when *any* of its actual locations is visible.
  // The original stations, deck, collision volumes and ride anchors remain live.
  const shared={'island-stations':window.__trainStations};
  for(const b of crossings){
    if(!b.file.endsWith('.glb'))continue;
    sites[b.file.slice(0,-4)]={x:(b.ax+b.bx)/2,z:(b.az+b.bz)/2,y:5};
  }
  for(const t of islandTrees){
    if(t.kind.startsWith('sakura-')){
      (shared[t.kind] ||= []).push(t.group.getWorldPosition(new THREE.Vector3()));
    }
  }
  for(let i=modelQueue.length-1;i>=0;i--){
    const job=modelQueue[i],id=job.filename.slice(0,-4);
    const locations=shared[id]||(sites[id]?[sites[id]]:null);
    if(!locations?.length)continue;
    job.sites=locations;
    job.radius=sites[id]===teaDeck||sites[id]===jellyBay?32:
      id==='ferris'?22:id==='island-stations'?11:id.startsWith('sakura-')?9:14;
    distantModels.push(job);
    modelQueue.splice(i,1);
  }
  modelsReady=true;
  const priority=f=>f==='protagonist.glb'?0:
    /^(cottage|village-.+|cat|小白兔_1024)\.glb$/.test(f)?1:
    /^plant-/.test(f)?3:2;
  modelQueue.sort((a,b)=>priority(a.filename)-priority(b.filename));
  pumpModels();
}
// Persistent terrain, travel targets and gameplay remain independent of scenery.
const detailZones=[], farGroups=new Map(), gardenStreams=[], islandSectors=[];
function detailZone(x,z,build,clear=()=>{},publish=null){
  // Only builders with a publish step may run ahead of the player. Their
  // groups stay out of the scene, animation lists and hull tests until entry.
  detailZones.push({x,z,build,clear,publish,root:null,stage:null});
}
function prepareDetail(zone,finish){
  let job=zone.stage;
  if(!job){
    const root=new THREE.Group(),items=[];
    root.name='detail-'+sectorAt(zone.x,zone.z).id;
    job=zone.stage={root,items,steps:zone.build(root,items)};
  }
  // A normal approach advances one small batch per rendered frame. A
  // teleport, forced camera jump or a very late turn must show the full set.
  while(job.steps){
    if(job.steps.next().done)job.steps=null;
    if(!finish)return;
  }
  if(finish){
    zone.publish?.(job.items,job.root);
    zone.root=job.root;
    scene.add(zone.root);
    zone.stage=null;
  }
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
  // A conservative disk rejects whole beds without testing every plant.
  const bounds=new THREE.Box3();
  for(const p of sites)bounds.expandByPoint(p);
  const center=bounds.getCenter(new THREE.Vector3());
  const radius=center.distanceTo(bounds.max)+.01;
  gardenStreams.push({kind,sites,center,radius,build,active:null,pending:false,ready:null,job:null,retry:0});
}
function gardenFailed(g){
  g.pending=false;g.job=null;g.retry=performance.now()+15000;
  console.warn('Plant unavailable',g.kind);
}
function gardenDemand(g,wanted){
  g.wanted=wanted;
  if(!wanted){
    // Cancel only work that has not started. In-flight requests can still
    // serve an immediate return, or dispose their own resources on arrival.
    if(g.job){
      const at=modelQueue.indexOf(g.job);
      if(at>=0){modelQueue.splice(at,1);g.pending=false;g.job=null}
    }
    if(g.ready){releaseDetail(g.ready.scene,true);g.ready=null}
    if(g.active){
      gardens69.splice(gardens69.indexOf(g.active),1);
      releaseDetail(g.active.mesh,true);
      g.active=null;
    }
    return;
  }
  if(g.active||g.pending||g.ready||performance.now()<g.retry)return;
  g.pending=true;
  g.job=loadGlbSmart(new THREE.GLTFLoader(),'plant-'+g.kind+'.glb',asset=>{
    g.pending=false;g.job=null;
    if(!g.wanted){releaseDetail(asset.scene,true);return}
    g.ready=asset;
  },undefined,()=>gardenFailed(g));
}
// At most one prefetched bed per frame. A teleport or fast approach may
// need several visible beds now: finish them all before selection and draw.
function mountGardens(x,z){
  let next=null,best=Infinity,mounted=false;
  for(const g of gardenStreams){
    if(!g.ready)continue;
    let d=Infinity;
    for(const p of g.sites)d=Math.min(d,(p.x-x)**2+(p.z-z)**2);
    // Maximum draw radius is 39 m. Keep a margin for the selection step.
    if(d<43*43){mountGarden(g);mounted=true}
    else if(d<best){next=g;best=d}
  }
  if(!mounted && next)mountGarden(next);
}
function mountGarden(g){
  const asset=g.ready;
  g.ready=null;
  const record=g.build(asset);
  if(!record){releaseDetail(asset.scene,true);gardenFailed(g);return}
  // The cloned material retains the loaded maps until the last site leaves.
  releaseDetail(asset.scene);
  g.active=record;
  gardens69.push(record);
  scene.add(record.mesh);
}
function streamScenery(x,z,preload=false){
  const compact=Math.min(innerWidth,innerHeight)<600;
  const radius=(compact?78:105)+(state.balloonRiding?35:0);
  const speed=Math.hypot(state.vel.x,state.vel.z);
  const look=preload?0:Math.min(state.gliding?2.6:1.6,36/Math.max(1,speed));
  const ax=x+look*state.vel.x,az=z+look*state.vel.z;
  // The seated player has zero velocity. Predict along the actual hull
  // heading, including coast-down, without writing into the physics state.
  const lead=!preload&&state.sailing?Math.min(36,Math.max(0,boatState.speed)*1.6):0;
  const bx=lead?x+lead*Math.sin(boatState.yaw):x;
  const bz=lead?z+lead*Math.cos(boatState.yaw):z;
  const ahead=(p,r)=>lead>0 && (p.x-bx)**2+(p.z-bz)**2<r*r;
  const near=(p,r)=>(p.x-x)**2+(p.z-z)**2<r*r ||
    (p.x-ax)**2+(p.z-az)**2<r*r ||
    (!preload&&(p.x-camera.position.x)**2+(p.z-camera.position.z)**2<r*r);
  if(distantModels.length||(preload&&modelQueue.length)){
    // The normal look-ahead includes gliding. A map jump supplies its
    // destination before the player moves and takes priority in the queue.
    // The cover only needs nearby or visible scenery. Restore the full
    // predictive radius on entry, including instant map travel.
    const reach=islandArrival.roomy||preload ? radius+4 : 19;
    requestDistant(job=>job.sites.some(p=>near(p,reach+job.radius)),preload);
    // Only use a free load slot for speculative work. Visible assets and
    // map destinations keep their normal priority and the four-load cap.
    if(lead && runningLoads<4){
      const job=distantModels.find(candidate=>candidate.sites.some(p=>ahead(p,radius+candidate.radius+4)));
      if(job)requestDistant(candidate=>candidate===job,false);
    }
  }
  // Give a turn across the edge of a sector some runway too. This margin
  // applies only to detached generator work, never to visibility, collision
  // or network demand. A map jump still builds the destination immediately.
  const margin=preload||!state.started||state.inHouse?0:
    Math.min(24,1.2*(state.sailing?Math.max(0,boatState.speed):speed));
  let next=null,priority=Infinity;
  for(const zone of detailZones){
    if(near(zone,radius+(zone.root?30:0))){
      if(!zone.root)prepareDetail(zone,true);
    }else if(zone.root){
      if(!preload){
        zone.clear();
        releaseDetail(zone.root);
        zone.root=null;
      }
    }else if(zone.publish && (ahead(zone,radius)||(margin>0&&near(zone,radius+margin)))){
      if(!zone.stage||zone.stage.steps){
        const d=(zone.x-x)**2+(zone.z-z)**2;
        if(d<priority){priority=d;next=zone}
      }
    }else if(zone.stage && (preload || (!margin&&!state.sailing) || !near(zone,radius+38))){
      // Turning around or abandoning a trip cannot leak a hidden batch.
      releaseDetail(zone.stage.root);
      zone.stage=null;
    }
  }
  if(next)prepareDetail(next,false);
  for(const g of gardenStreams){
    // Even at full quality the flower and foliage draw radii are 26/39.
    const range=g.active||g.pending||g.ready ? 93 : islandArrival.roomy||preload ? 61 :
      'cde'.includes(g.kind) ? 32 : 45;
    let wanted=false;
    if(near(g.center,range+g.radius)||ahead(g.center,range+g.radius)){
      for(const p of g.sites)if(near(p,range)||ahead(p,range)){wanted=true;break}
    }
    if(wanted)gardenDemand(g,true);
    else if(!preload)gardenDemand(g,false);
  }
}
// Lock only local transforms known to be fixed. Moving parents still propagate.
function fixedLocal(obj){
  obj.updateMatrix();
  obj.matrixAutoUpdate=false;
}

// r128 tests geometry.boundingSphere in both the camera and shadow passes.
// Use only on fixed instances with private geometry. If several batches share
// the geometry, include ALL of them in the same local-space bound.
const fixedInstanceBounds=new WeakSet();
function boundFixedInstances(...batches){
  const geo=batches[0].geometry, bounds=new THREE.Box3();
  const part=new THREE.Box3(), matrix=new THREE.Matrix4();
  geo.computeBoundingBox();
  for(const mesh of batches){
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);
      bounds.union(part.copy(geo.boundingBox).applyMatrix4(matrix));
    }
  }
  if(bounds.isEmpty())return;
  geo.boundingSphere=bounds.expandByScalar(.05).getBoundingSphere(new THREE.Sphere());
  for(const mesh of batches){
    mesh.frustumCulled=true;
    fixedInstanceBounds.add(mesh);
    fixedLocal(mesh);
  }
}

// These batches receive light but never cast into the shadow map. Their
// source objects and independent sightline tests stay live off camera.
const sceneryView=new THREE.Frustum(),sceneryClip=new THREE.Matrix4();
function updateSceneryView(){
  camera.updateMatrixWorld();
  sceneryView.setFromProjectionMatrix(sceneryClip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  if(distantModels.length)requestDistant(job=>job.sites.some(p=>{
    modelBounds.center.set(p.x,p.y??4,p.z);
    modelBounds.radius=job.radius;
    return sceneryView.intersectsSphere(modelBounds);
  }),false);
  islandVisibility.update(sceneryView);
}
function updateFarVisibility(group){
  const batch=group.batch;
  if(!batch)return;
  // The level list is independent of the last view. Keep the stable source
  // order and only refresh transforms when the visible selection changes.
  const {sources,drawn,bounds}=group;
  let n=0,dirty=false;
  for(let i=0;i<sources.length;i++){
    if(!batch.castShadow && !sceneryView.intersectsSphere(bounds[i]))continue;
    const obj=sources[i];
    if(drawn[n]!==obj){
      drawn[n]=obj;
      batch.setMatrixAt(n,obj.matrixWorld);
      dirty=true;
    }
    n++;
  }
  drawn.length=batch.count=n;
  batch.visible=n>0;
  if(dirty)batch.instanceMatrix.needsUpdate=true;
}

// Partition repeated models so distant sectors can drop their GPU instance buffers.
// Source meshes share immutable geometry/maps and retain their original raycast anchors.
function batchFar(key,mesh){
  fixedLocal(mesh);
  if(mesh.parent?.parent===scene)fixedLocal(mesh.parent);
  mesh.updateWorldMatrix(true,false);
  const e=mesh.matrixWorld.elements;
  key=sectorAt(e[12],e[14]).id+'/'+key;
  if(!farGroups.has(key))farGroups.set(key,{items:[],batch:null,bounds:[],sources:[],drawn:[]});
  farGroups.get(key).items.push(mesh);
}
function updateDetails(){
  WishGarden.view(camera.position);
  if(state.inHouse){
    streamScenery(state.pos.x,state.pos.z);
    // Keep outdoor distance levels frozen, but use the indoor camera for visibility.
    updateSceneryView();
    for(const group of farGroups.values())updateFarVisibility(group);
    return;
  }
  streamScenery(state.pos.x,state.pos.z);
  updateSceneryView();
  cullGardenInstances();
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
    if(!changed){
      updateFarVisibility(group);
      continue;
    }
    group.sources.length=group.drawn.length=0;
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
      // A nearby tree can be fading while other trees enter this batch.
      const u=first.userData;
      if(u._vFade<1){
        mat.opacity=u._vOrigOpacity;
        mat.transparent=u._vOrigTransparent;
        mat.depthWrite=u._vOrigDepthWrite;
      }
      mat.onBeforeCompile=first.material.onBeforeCompile;
      const batch=group.batch=new THREE.InstancedMesh(first.geometry,mat,items.length);
      batch.receiveShadow=first.receiveShadow;
      batch.frustumCulled=false;
      fixedLocal(batch);
      if(!batch.geometry.boundingSphere)batch.geometry.computeBoundingSphere();
      batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(batch);
    }
    const b=group.batch;
    for(const obj of items)if(obj.userData.zoneLevel===1){
      const i=group.sources.push(obj)-1;
      // The shared geometry may differ slightly from the individually
      // fitted base. Test the actual submitted shape, with an edge margin.
      const bound=group.bounds[i]||(group.bounds[i]=new THREE.Sphere());
      bound.copy(b.geometry.boundingSphere).applyMatrix4(obj.matrixWorld);
      bound.radius+=.5;
    }
    updateFarVisibility(group);
  }
}
function regionalTick(actor,d,time){
  actor.group.visible=d<(Math.min(innerWidth,innerHeight)<600?82:120);
  if(!actor.group.visible)return false;
  if(d>35&&time>=actor.zoneTime&&time-actor.zoneTime<.12)return false;
  actor.zoneTime=time;
  return true;
}
