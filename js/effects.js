'use strict';
function spawnParticle(pos, vel, colorHex, size, life) {
        if (fxParticles.length > 90) return;
        const mat = new THREE.SpriteMaterial({
          map: softGlowTex,
          color: colorHex,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        });
        const sp = new THREE.Sprite(mat);
        sp.position.copy(pos);
        sp.scale.setScalar(size);
        scene.add(sp);
        fxParticles.push({ sprite: sp, vel: vel.clone(), life, maxLife: life, size });
      }
const vColor=new THREE.Color();
const vistaModalIds=['map-modal','journal-modal','shop-modal','cook-modal','piano-modal','merchant-modal'];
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
const vistaHitSet=new Set();
function updateVistaOccluders(dt){
 vistaHitSet.clear();
 if(state.started&&!state.inHouse&&state.cinematicTimer<=0&&vistaOccluders.length>0){
  vistaRayOrigin.copy(camera.position);
  vistaRayTarget.set(state.pos.x, state.pos.y+1.85, state.pos.z);
  vistaRayDir.subVectors(vistaRayTarget, vistaRayOrigin);
  const distToPlayer=vistaRayDir.length();
  if(distToPlayer>0.5){
   vistaRayDir.divideScalar(distToPlayer);
   vistaRaycaster.near=0.1;
   vistaRaycaster.far=distToPlayer;
   vistaRaycaster.set(vistaRayOrigin, vistaRayDir);
   const hits=vistaRaycaster.intersectObjects(vistaOccluders, false);
   // A second sightline catches objects hiding the torso but not the head.
   vistaRayTarget.y-=0.96;
   vistaRayDir.subVectors(vistaRayTarget,vistaRayOrigin);
   vistaRaycaster.far=vistaRayDir.length();
   vistaRaycaster.set(vistaRayOrigin,vistaRayDir.normalize());
   vistaRaycaster.intersectObjects(vistaTreeOccluders,false,hits);
   for(let i=0;i<hits.length;i++)vistaHitSet.add(hits[i].object);
  }
  if(Math.hypot(state.pos.x, state.pos.z-32)<18){
   vistaRayDir.subVectors(vistaLighthouseTarget, vistaRayOrigin);
   const distToLh=vistaRayDir.length();
   if(distToLh>5){
    vistaRayDir.divideScalar(distToLh);
    vistaRaycaster.near=0.5;
    vistaRaycaster.far=distToLh-2.0;
    vistaRaycaster.set(vistaRayOrigin, vistaRayDir);
    const lhHits=vistaRaycaster.intersectObjects(vistaOccluders, false);
    for(let i=0;i<lhHits.length;i++)vistaHitSet.add(lhHits[i].object);
   }
  }
 }
 const step=Math.min(1, (dt||0.016)*8.0);
 for(let i=0;i<vistaOccluders.length;i++){
  const obj=vistaOccluders[i];
  if(obj.userData._vFade===1&&!vistaHitSet.has(obj))continue;
  const mat=obj.material;
  const targetFade=vistaHitSet.has(obj)?obj.userData._vMinOpacity:1.0;
  obj.userData._vFade+=(targetFade-obj.userData._vFade)*step;
  if(Math.abs(obj.userData._vFade-1.0)<0.015&&targetFade===1.0){
   obj.userData._vFade=1.0;
   mat.opacity=obj.userData._vOrigOpacity;
   mat.transparent=obj.userData._vOrigTransparent;
   mat.depthWrite=obj.userData._vOrigDepthWrite;
  }else{
   mat.transparent=true;
   mat.depthWrite=false;
   mat.opacity=obj.userData._vOrigOpacity*obj.userData._vFade;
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
vNight.value=t;islandTreeNight.value=t;moonMesh.visible=!on;skyCloudMat.opacity=on?.13:.88;
scene.fog.density=on?.0062:.00185;
sunLight.color.setHex(0xffb56b);hemiLight.color.setHex(0xffcfa8);
if(!on)return;
skyUniforms.uSunDir.value.set(-.30,.228,-1).normalize();
oceanUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
mountainUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
sunLight.color.setHex(0xffc382).lerp(vColor.setHex(0x739aff),t);
hemiLight.color.setHex(0xffdfcc).lerp(vColor.setHex(0x7c99ee),t);
rimLight.color.setHex(0xffb47a).lerp(vColor.setHex(0x8fb8ff),t);
rimLight.intensity=0.56-0.14*t;
scene.fog.color.setHex(0xf7b19b).lerp(vColor.setHex(0x293a6a),t);
hemiLight.intensity=1.02-.40*t;sunLight.intensity=1.63-.95*t;
}
function updateAtmosphere(dt) {
        if (state.skyMode === 'sunset') state.targetSkyMix = 0.0;
        else if (state.skyMode === 'dusk') state.targetSkyMix = 0.52;
        else if (state.skyMode === 'night') state.targetSkyMix = 1.0;
        else state.targetSkyMix = Math.min(1, state.shardsCollected / TOTAL_SHARDS);
        state.currentSkyMix += (state.targetSkyMix - state.currentSkyMix) * Math.min(1, dt * 0.8);
        const t = state.currentSkyMix;

        skyUniforms.uTopColor.value.copy(skySunset.top).lerp(skyNight.top, t);
        skyUniforms.uMidColor.value.copy(skySunset.mid).lerp(skyNight.mid, t);
        skyUniforms.uHorizonColor.value.copy(skySunset.horizon).lerp(skyNight.horizon, t);
        skyUniforms.uSunStrength.value = 1 - t * 0.85;
        skyUniforms.uSunDir.value.set(-0.6, 0.24 - t * 0.22, -0.76).normalize();

        scene.fog.color.copy(skySunset.fog).lerp(skyNight.fog, t);
        sunLight.intensity = 1.45 - t * 0.72;
        hemiLight.intensity = 0.88 - t * 0.32;
        rimLight.intensity = 0.52 - t * 0.22;
        rimLight.color.setHex(0xff9f68).lerp(new THREE.Color(0x6c8cff), t);
        starMat.opacity = 0.15 + t * 0.85;
        moonMesh.material.opacity = 0.1 + t * 0.9;

        // V5 Atmosphere sync: painterly sky clouds, ocean shader, distant mountains, grass & lanterns
        skyUniforms.uCloudLight.value.setHex(0xffe1a8).lerp(new THREE.Color(0x4c5d8c), t);
        skyUniforms.uCloudShadow.value.setHex(0xa65c7a).lerp(new THREE.Color(0x1b2244), t);
        oceanUniforms.uNightMix.value = t;
        oceanUniforms.uShallowColor.value.setHex(0x45a3b5).lerp(new THREE.Color(0x1b4263), t);
        oceanUniforms.uDeepColor.value.setHex(0x1f557d).lerp(new THREE.Color(0x0d1c38), t);
        oceanUniforms.uReflectColor.value.setHex(0xffe09c).lerp(new THREE.Color(0x9ec4ff), t);
        oceanUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
        mountainUniforms.uNightMix.value = t;
        mountainUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
        grassUniforms.uNightMix.value = t;
        grassUniforms.uPlayerPos.value.copy(state.pos).add(new THREE.Vector3(0, 0.85, 0));
        playerLanternLight.intensity = 1.05 + t * 1.45;
        for (let li = 0; li < trailLanternLights.length; li++) {
          trailLanternLights[li].intensity = 0.85 + t * 1.65;
        }
        lanternBulbMat.emissiveIntensity = 0.75 + t * 1.4;
        haloMat.opacity = 0.18 + t * 0.34;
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
