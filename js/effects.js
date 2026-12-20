'use strict';
// Reuse only glow materials and velocities. Hearts and expanding rings keep
// their own blend/texture and lifetime. Never hold an unbounded burst.
const spareGlows=[];
function reclaimParticle(p){
  scene.remove(p.sprite);
  if(p.glow && spareGlows.length<32){
    // Retire each scene node for good. A new node also preserves the
    // original depth tie-break when several glows overlap.
    p.sprite=null;
    spareGlows.push(p);
  }
  else p.sprite.material.dispose();
}
function spawnParticle(pos,vel,colorHex,size,life){
  if(fxParticles.length>90)return;
  let p=spareGlows.pop();
  if(!p){
    const mat=new THREE.SpriteMaterial({map:softGlowTex,transparent:true,
      depthWrite:false,blending:THREE.AdditiveBlending});
    p={glow:mat,sprite:null,vel:new THREE.Vector3()};
  }
  const sp=p.sprite=new THREE.Sprite(p.glow);
  sp.material.color.set(colorHex);
  sp.material.opacity=.9;
  sp.position.copy(pos);
  sp.scale.setScalar(size);
  p.vel.copy(vel);
  p.life=p.maxLife=life;
  p.size=size;
  scene.add(sp);
  fxParticles.push(p);
}
const atmosphereTint=new THREE.Color();
const vistaModalIds=['fete-book','fete-stage','gear-modal','map-modal','journal-modal','shop-modal','cook-modal','piano-modal','merchant-modal','pack-dialog'];
function isVistaBarBlockedByUI(){
 if(document.body.classList.contains('photo-mode')||document.body.classList.contains('cinematic')||document.body.classList.contains('build-mode'))return true;
 if(typeof victoryScreen!=='undefined'&&victoryScreen&&victoryScreen.style.display==='flex')return true;
 for(let i=0;i<vistaModalIds.length;i++){
  const el=document.getElementById(vistaModalIds[i]);
  if(el&&(el.classList.contains('open')||el.classList.contains('show')))return true;
 }
 return false;
}
const vistaRaycaster=new THREE.Raycaster();
if(vistaRaycaster.params&&vistaRaycaster.params.Line)vistaRaycaster.params.Line.threshold=0.95;
const vistaRayOrigin=new THREE.Vector3();
const vistaRayTarget=new THREE.Vector3();
const vistaRayDir=new THREE.Vector3();
const vistaLighthouseTarget=new THREE.Vector3(22, getTerrainHeight(22,-44)+12.0, -44);
// One decision per mesh across the two sightlines. Brief gaps in slats,
// foliage or spokes must not alternate between fading out and fading in.
const vistaHitSet=new Set();
const vistaFading=new Set();
const vistaSphere=new THREE.Sphere();
const vistaHits=[];
const vistaNearParts=[];
const vistaLooseMaterials=new WeakMap();
function vistaPart(o){
 if(o.isMesh && !o.isInstancedMesh && o.material?.visible &&
    o.material.opacity>0 && o.userData._vFade===undefined)vistaNearParts.push(o);
}
function vistaNearGroup(root,reach){
 if(!root?.visible || !root.parent)return;
 const p=root.position;
 if((p.x-state.pos.x)**2+(p.z-state.pos.z)**2>reach*reach)return;
 root.updateWorldMatrix(true,true);
 root.traverseVisible(vistaPart);
}
function vistaMovingAndRoutes(reach){
 if(state.pos.x>75&&!state.inHouse){
  vistaNearGroup(StallArt.root,reach+2);
  for(const s of DreamMarket.shops)vistaNearGroup(s.g,reach+2);
  if(state.pos.x>125||WishSite.radius(state.pos.x,state.pos.z)<32)StarRides.sightline(reach);
 }
 // These groups can replace their children on GLB load. Look only at nearby
 // live children. Single-piece bridge/deck meshes include the walking surface.
 const {x,y,z}=state.pos;
 for(const {actor,root} of wildlife){
  if(root.visible)vistaNearGroup(actor.group,reach+2);
 }
 // Shards are replaced on reset. Keep only live nearby parts for this frame.
 for(const shard of shards){
  if(shard.collected||!shard.group.visible||(x-shard.x)**2+(z-shard.z)**2>(reach+1)**2)continue;
  shard.group.updateWorldMatrix(true,true);
  vistaPart(shard.crystal);
  vistaPart(shard.ring);
 }
 for(const b of crossings){
  const dx=x-b.ax,dz=z-b.az,t=(dx*b.sin+dz*b.cos)/b.length;
  if(t>=-.035 && t<=1.035 && Math.abs(dx*b.cos-dz*b.sin)<b.halfAt(t*b.length)+.45 &&
     y>b.top(Math.max(0,Math.min(1,t)))-.68)continue;
  vistaNearGroup(b.root,reach+b.length+1);
 }
 const p=harborPier,dx=x-p.x,dz=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 if(y<p.top-.68 || Math.abs(dx*c-dz*s)>p.halfWidth+.45 || Math.abs(dx*s+dz*c)>p.halfLength+.45)
  vistaNearGroup(pierGroup,reach+7);
 if(y<27.1 || Math.abs(x-launchGroup.position.x)>3.85 || z<launchGroup.position.z-1.6 || z>launchGroup.position.z+11.65)
  vistaNearGroup(launchGroup,reach+13);
 if(!state.sailing)vistaNearGroup(boatGroup,reach+4);
 if(!state.balloonRiding)vistaNearGroup(hotAirBalloon,reach+8);
 if(!state.ferrisRiding)vistaNearGroup(ferrisGroup,reach+13);
 for(const st of window.__trainStations){
  if(y>=st.y-.65||(x-st.x)**2+(z-st.z)**2>(reach+9)**2)continue;
  st.root.updateWorldMatrix(true,true);
  if(st.deck)vistaPart(st.deck);
  else st.proxy?.traverseVisible(vistaPart);
  vistaNearParts.push(st.footings);
 }
 if(!state.trainRiding){
  vistaNearGroup(window.__trainEngine,reach+4);
  vistaNearGroup(window.__trainCarriage,reach+4);
  vistaNearGroup(window.__trainState.drawbar,reach+2);
 }
 // Blade pivots are local to their towers, unlike the world-space roots above.
 for(const pivot of [wmBlades,outerWindmillBlades]){
  if(!pivot?.visible || !pivot.parent?.visible)continue;
  const p=pivot.parent.position;
  if((x-p.x)**2+(z-p.z)**2>(reach+9)**2)continue;
  pivot.updateWorldMatrix(true,true);
  pivot.traverseVisible(vistaPart);
 }
}
// Occlusion needs a yes/no hit, not sorted intersections, UVs or face data.
// Only accelerate rigid, single-material triangle meshes. The regular Three
// path stays in charge of skins, morph targets, lines and custom raycasts.
const vistaRigidHit=(()=>{
 const entries=new WeakMap(),inverse=new THREE.Matrix4(),ray=new THREE.Ray();
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),hit=new THREE.Vector3();
 function partition(g,p,idx){
  const parts=[];
  for(let start=0;start<idx.count;start+=288){
   const end=Math.min(start+288,idx.count),box=new THREE.Box3();
   for(let i=start;i<end;i++)box.expandByPoint(a.fromBufferAttribute(p,idx.getX(i)));
   parts.push({start,end,box:box.expandByScalar(.00001)});
  }
  const entry={p,idx,pv:p.version,iv:idx.version,parts};
  entries.set(g,entry);
  return entry;
 }
 return obj=>{
  const g=obj.geometry,p=g.attributes?.position,idx=g.index,mat=obj.material;
  if(!idx || idx.count<1536 || !p || p.isInterleavedBufferAttribute || idx.isInterleavedBufferAttribute ||
     obj.raycast!==THREE.Mesh.prototype.raycast || obj.isSkinnedMesh || obj.isInstancedMesh ||
     g.morphAttributes.position || Array.isArray(mat) || g.drawRange.start!==0 || g.drawRange.count<idx.count){
   vistaHits.length=0;
   obj.raycast(vistaRaycaster,vistaHits);
   return vistaHits.length!==0;
  }
  ray.copy(vistaRaycaster.ray).applyMatrix4(inverse.copy(obj.matrixWorld).invert());
  if(g.boundingBox && !ray.intersectsBox(g.boundingBox))return false;
  let e=entries.get(g);
  if(!e || e.p!==p || e.idx!==idx || e.pv!==p.version || e.iv!==idx.version)e=partition(g,p,idx);
  for(const part of e.parts){
   if(!ray.intersectsBox(part.box))continue;
   for(let i=part.start;i<part.end;i+=3){
    a.fromBufferAttribute(p,idx.getX(i));
    b.fromBufferAttribute(p,idx.getX(i+1));
    c.fromBufferAttribute(p,idx.getX(i+2));
    if(!(mat.side===THREE.BackSide ? ray.intersectTriangle(c,b,a,true,hit) :
             ray.intersectTriangle(a,b,c,mat.side!==THREE.DoubleSide,hit)))continue;
    const d=vistaRaycaster.ray.origin.distanceTo(hit.applyMatrix4(obj.matrixWorld));
    if(d>=vistaRaycaster.near && d<=vistaRaycaster.far)return true;
   }
  }
  return false;
 };
})();
function vistaTest(list){
 const ray=vistaRaycaster.ray;
 for(const obj of list){
  if(obj.isSprite || vistaHitSet.has(obj))continue;
  // Distant batched instances retain their invisible source raycast anchor.
  if(!obj.visible && obj.userData.zoneLevel!==1)continue;
  const g=obj.geometry;
  if(!g.boundingSphere)g.computeBoundingSphere();
  vistaSphere.copy(g.boundingSphere).applyMatrix4(obj.matrixWorld);
  const r=vistaSphere.radius+(obj.isLine ? .95 : 0);
  if(ray.origin.distanceToSquared(vistaSphere.center)>(vistaRaycaster.far+r)**2 ||
     ray.distanceSqToPoint(vistaSphere.center)>r*r)continue;
  let parent=obj.parent;
  while(parent && parent.visible && parent!==scene)parent=parent.parent;
  if(parent!==scene)continue;
  if(vistaRigidHit(obj))vistaHitSet.add(obj);
 }
}
function vistaSightline(target,landmark){
 vistaRayDir.subVectors(target,vistaRayOrigin);
 const d=vistaRayDir.length();
 if(d<=(landmark?5:.5))return;
 vistaRaycaster.near=landmark ? .5 : .1;
 vistaRaycaster.far=d-(landmark?2:.07);
 vistaRaycaster.set(vistaRayOrigin,vistaRayDir.divideScalar(d));
 vistaTest(vistaOccluders);
 if(!landmark)vistaTest(vistaNearParts);
}
const vistaWallParts=new WeakSet();
function vistaWallPart(obj){
 if((!obj.isMesh&&!obj.isSprite)||!obj.material?.visible)return;
 vistaWallParts.add(obj);
 if(obj.userData._vFade===undefined)vistaNearParts.push(obj);
}
function vistaBlockedWallPart(obj){
 vistaWallPart(obj);
 if(vistaWallParts.has(obj))vistaHitSet.add(obj);
}
function vistaFadeWalls(){
 for(const root of cameraNearWalls){
  root.updateWorldMatrix(true,true);
  root.traverseVisible(cameraBlockedWalls.has(root)?vistaBlockedWallPart:vistaWallPart);
 }
}
function updateVistaOccluders(dt){
 vistaHitSet.clear();
 vistaNearParts.length=0;
 const enabled=state.started&&!state.inHouse&&state.cinematicTimer<=0;
 if(enabled){
  vistaRayOrigin.copy(camera.position);
  const seated=state.sittingSpot||state.ferrisRiding||state.trainRiding||state.sailing;
  vistaRayTarget.copy(state.pos);
  vistaRayTarget.y+=seated?1:1.49;
  vistaMovingAndRoutes(vistaRayTarget.distanceTo(vistaRayOrigin)+1);
  vistaFadeWalls();
  vistaSightline(vistaRayTarget,false);
  vistaRayTarget.y-=seated ? .42 : .60;
  vistaSightline(vistaRayTarget,false);
  if(Math.hypot(state.pos.x,state.pos.z-32)<18)vistaSightline(vistaLighthouseTarget,true);
 }
 const delta=dt>0?dt:1/60;
 const fadeOut=1-Math.exp(-10*delta),fadeIn=1-Math.exp(-6*delta),wallOut=1-Math.exp(-32*delta);
 for(const obj of vistaHitSet){
  if(obj.userData._vFade===undefined && !vistaLooseMaterials.has(obj)){
   // Train, boat, wheel and bridge parts can share a material. Keep its
   // textures, shader and original settings intact for every other user.
   const src=obj.material,mat=src.clone();
   mat.onBeforeCompile=src.onBeforeCompile;
   vistaLooseMaterials.set(obj,{src,mat,_vFade:1,_vOrigOpacity:src.opacity,_vMinOpacity:.22});
   obj.material=mat;
  }
  vistaFading.add(obj);
 }
 for(const obj of vistaFading){
  const loose=vistaLooseMaterials.get(obj),u=loose||obj.userData,mat=obj.material;
  let blocked=vistaHitSet.has(obj);
  // Restore the intact ride/deck on boarding, before the next render.
  const protectedPart=loose&&!vistaNearParts.includes(obj);
  const wall=vistaWallParts.has(obj);
  if(blocked)u._vHold=wall ? .32 : u._vIsTree ? .37 : .18;
  else if(enabled&&!protectedPart&&(u._vHold-=delta)>0){
   blocked=true;
   vistaHitSet.add(obj);
  }
  // A sightline through a double-sided roof can cross many layers.
  const target=blocked ? (wall ? .04 : u._vMinOpacity) : 1;
  const rate=blocked ? (wall ? wallOut : fadeOut) : fadeIn;
  u._vFade+=(target-u._vFade)*rate;
  if(protectedPart||!enabled||(!blocked&&u._vFade>.985)){
   u._vFade=1;
   if(loose){
    obj.material=loose.src;
    loose.mat.dispose();
    vistaLooseMaterials.delete(obj);
   }else{
    mat.opacity=u._vOrigOpacity;
    mat.transparent=u._vOrigTransparent;
    mat.depthWrite=u._vOrigDepthWrite;
   }
   vistaFading.delete(obj);
  }else{
   mat.transparent=true;
   mat.depthWrite=false;
   mat.opacity=u._vOrigOpacity*u._vFade;
  }
 }
}
function vistaFrame(){
const on=vOn.value,t=state.currentSkyMix;
bar.hidden=!state.started||state.inHouse||state.cinematicTimer>0||!!state.buildMode||isVistaBarBlockedByUI();
const mdOpenEl=document.getElementById("menu-dropdown");
if((bar.hidden||(mdOpenEl&&mdOpenEl.classList.contains("open")))&&vistaPanel.classList.contains("open"))closeVistaPanel();
qualityButtons.forEach(b=>{const v=String(Number(b.dataset.vistaQuality)===on);if(b.getAttribute('aria-pressed')!==v)b.setAttribute('aria-pressed',v)});
timeButtons.forEach(b=>{const v=String(b.dataset.vistaTime===state.skyMode);if(b.getAttribute('aria-pressed')!==v)b.setAttribute('aria-pressed',v)});
updateGardens69(state.pos.x,state.pos.z,on,state.inHouse);
meadow.visible=!!on&&Math.hypot(state.pos.x,state.pos.z-30)<49;
vNight.value=t;islandTreeNight.value=t;moonMesh.visible=!on;
skyDome.frustumCulled=!on;
skyCloudMat.opacity=on?.13:.88;
skyCloudMat.depthWrite=!on;
}
function updateAtmosphere(dt) {
        // The show borrows the night palette. Never write the player's sky
        // or weather selection, even for one frame during a journal save.
        if (state.sittingSpot?.parade) state.targetSkyMix = 1;
        else if (state.skyMode === 'sunset') state.targetSkyMix = 0.0;
        else if (state.skyMode === 'dusk') state.targetSkyMix = 0.52;
        else if (state.skyMode === 'night') state.targetSkyMix = 1.0;
        else state.targetSkyMix = Math.min(1, state.shardsCollected / TOTAL_SHARDS);
        state.currentSkyMix += (state.targetSkyMix - state.currentSkyMix) * Math.min(1, dt * 0.8);
        const t = state.currentSkyMix;
        goldenHour.rain += ((state.weatherMode==='rain'?1:0)-goldenHour.rain)*Math.min(1,dt*1.4);

        moonMesh.material.opacity = 0.1 + t * 0.9;
        if (vOn.value) {
          goldenHour.apply(t);
        } else {
          scene.fog.density=.00185;
          sunLight.color.setHex(0xffb56b);
          hemiLight.color.setHex(0xffcfa8);
          islandGilt.value.setHex(0);
          skyUniforms.uTopColor.value.copy(skySunset.top).lerp(skyNight.top, t);
          skyUniforms.uMidColor.value.copy(skySunset.mid).lerp(skyNight.mid, t);
          skyUniforms.uHorizonColor.value.copy(skySunset.horizon).lerp(skyNight.horizon, t);
          skyUniforms.uSunStrength.value = 1 - t * 0.85;
          skyUniforms.uSunDir.value.set(-0.6, 0.24 - t * 0.22, -0.76).normalize();

          scene.fog.color.copy(skySunset.fog).lerp(skyNight.fog, t);
          sunLight.intensity = 1.45 - t * 0.72;
          hemiLight.intensity = 0.88 - t * 0.32;
          rimLight.intensity = 0.52 - t * 0.22;
          rimLight.color.setHex(0xff9f68).lerp(atmosphereTint.setHex(0x6c8cff), t);
          starMat.opacity = 0.15 + t * 0.85;

          skyUniforms.uCloudLight.value.setHex(0xffe1a8).lerp(atmosphereTint.setHex(0x4c5d8c), t);
          skyUniforms.uCloudShadow.value.setHex(0xa65c7a).lerp(atmosphereTint.setHex(0x1b2244), t);
          oceanUniforms.uReflectColor.value.setHex(0xffe09c).lerp(atmosphereTint.setHex(0x9ec4ff), t);
        }

        oceanUniforms.uRain.value = goldenHour.rain;
        oceanUniforms.uNightMix.value = t;
        oceanUniforms.uShallowColor.value.setHex(0x45a3b5).lerp(atmosphereTint.setHex(0x1b4263), t);
        oceanUniforms.uDeepColor.value.setHex(0x1f557d).lerp(atmosphereTint.setHex(0x0d1c38), t);
        oceanUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
        islandWater.light(oceanUniforms);
        mountainUniforms.uNightMix.value = t;
        mountainUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
        grassUniforms.uNightMix.value = t;
        grassUniforms.uPlayerPos.value.copy(state.pos).y += .85;
        playerLanternLight.intensity = state.lampId==='none' ? 0 : 1.05 + t * 1.45;
        const lamps = vOn.value ? THREE.MathUtils.smoothstep(t,.055,.85) : t;
        for (let li = 0; li < trailLanternLights.length; li++) {
          trailLanternLights[li].intensity = 0.85 + lamps * 1.65;
        }
        lanternBulbMat.emissiveIntensity = 0.75 + lamps * 1.4;
        haloMat.opacity = vOn.value ? .11 + lamps*.55 : .18 + t*.34;
        fireflyMat.opacity = 0.18 + t * 0.82;

        if (state.lighthouseLit) {
          beamMat.opacity += (0.28 - beamMat.opacity) * Math.min(1, dt * 1.5);
          beaconLight.intensity += (2.8 - beaconLight.intensity) * Math.min(1, dt * 1.5);
          lanternCoreMat.emissiveIntensity += (2.2 - lanternCoreMat.emissiveIntensity) * Math.min(1, dt * 1.5);
          lanternHaloMat.opacity += (0.92 - lanternHaloMat.opacity) * Math.min(1, dt * 1.5);
          lanternHalo.scale.setScalar(13.5);
          beamPivot.rotation.y += dt * 0.65;
        } else {
          lanternHaloMat.opacity = 0.32 + t * 0.28;
          lanternHalo.scale.setScalar(6.5);
        }
      }
