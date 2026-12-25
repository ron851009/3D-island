'use strict';
loadWildlife();
const flightLabel = document.getElementById('flight-label');
let viewMode = '';
let lastViewInput = 0;
function wakeView(){
        islandPower.wake();
        if(!viewMode)return;
        lastViewInput = performance.now();
        document.body.classList.remove('quiet','immersed');
      }
for(const event of ['pointerdown','keydown','wheel','resize','touchstart']){
        window.addEventListener(event,wakeView,{capture:true,passive:true});
      }
window.addEventListener('pointermove',event=>{
        if(event.buttons || event.pointerType==='touch')wakeView();
      },{capture:true,passive:true});
function currentView(){
        if(!state.started || state.buildMode || state.cinematicTimer>0)return '';
        if(state.balloonRiding)return 'flight';
        if(state.ferrisRiding)return 'wheel';
        if(state.trainRiding)return 'train';
        if(state.sailing)return 'boat';
        if(state.sittingSpot)return state.sittingSpot.name || 'bench';
        return state.emote==='sit'?'ground':'';
      }
function restText(name){
        if(StarRides.active?.ride.id==='parade')return [name,StarRides.active.aborted?'離場中':'提早離開'];
        if(StarRides.active?.ride.id==='jelly')return [name,StarRides.active.aborted?'返回中':'提早返回'];
        if(StarRides.active?.ride.id==='pirate')return [name,StarRides.active.aborted?'靠岸中':'提早靠岸'];
        if(StarRides.active?.ride.id==='dolphin')return [name,StarRides.active.challenge?'放棄挑戰':'⚓ 靠岸'];
        if(state.sittingSpot?.star)return [name,'提早離開'];
        if(state.sittingSpot?.villa)return [state.sittingSpot.name,state.sittingSpot.leave||'站起來'];
        if(state.sittingSpot?.station)return ['🚂 在'+state.sittingSpot.station.name+'候車','站起來'];
        if(name.includes('吊床'))return ['🏝️ 在吊床上吹海風','離開吊床'];
        if(name.includes('床'))return ['🛏️ 在床上小憩','起床'];
        if(name.includes('沙發'))return ['🛋️ 在沙發上休息','站起來'];
        if(name.includes('鞦韆'))return ['🌿 悠閒地盪鞦韆','離開鞦韆'];
        if(name.includes('溫泉'))return ['♨️ 享受露天溫泉','離開溫泉'];
        if(name.includes('茶屋'))return ['🍵 在水上茶屋品茶','離席'];
        if(name.includes('營火'))return ['🔥 在營火旁取暖','站起來'];
        if(name.includes('野餐'))return ['🧺 在野餐墊上休息','站起來'];
        if(state.inHouse)return ['🏠 在家中休息','站起來'];
        if(name==='ground')return ['🍃 席地休息','站起來'];
        if(state.skyMode==='auto'){
          if(oceanUniforms.uNightMix.value>=.75)return ['🌙 欣賞島嶼夜色','站起來'];
          if(oceanUniforms.uNightMix.value>=.35)return ['🌆 欣賞暮色','站起來'];
        }
        if(state.skyMode==='dusk')return ['🌆 欣賞暮色','站起來'];
        if(state.skyMode==='night')return ['🌙 欣賞島嶼夜色','站起來'];
        return ['🌅 正在欣賞夕陽','站起來'];
      }
function updateView(){
        const mode=currentView();
        const classes=document.body.classList;
        if(mode!==viewMode){
          viewMode=mode;
          if(!mode)statusChipEl.classList.remove('show');
          classes.toggle('viewing',!!mode);
          const steering=mode==='boat'||StarRides.active?.ride.id==='dolphin';
          classes.toggle('steering',steering);
          classes.toggle('flying',mode==='flight');
          classes.remove('quiet','immersed');
          if(mode && !steering)hideFloatingJoystick();
          lastViewInput=performance.now();
        }
        if(!mode)return;
        if(mode==='flight'){
          hudText(flightLabel,balloonState.targetY>30?'🎈 升空中':'🎈 降落中');
        }
        const now=performance.now();
        if(state.sittingSpot?.friend&&PetalVisit.line||state.sittingSpot?.star||state.ferrisRiding&&DreamMarket.wheelNote||state.fishingPhase!=='idle'||(mode==='boat' && (input.joyX||input.joyY))||joyTouchId!==null||mouseDragging||camTouchId!==null||
           classes.contains('photo-mode')||document.querySelector('.open:not(#wish-card)')){
          lastViewInput=now;
        }
        classes.toggle('quiet',now-lastViewInput>=3000);
        classes.toggle('immersed',now-lastViewInput>=5000);
      }
// Keep the HUD responsive without replacing identical text nodes each frame.
function hudText(element,value){
  if(element.textContent!==value)element.textContent=value;
}
const scarfAnchor30=new THREE.Vector3(),scarfStep30=new THREE.Vector3();
// Scratch vectors have a single owner during animate. Nothing stored on
// a rider, vehicle or active particle refers back to them.
const particlePoint=new THREE.Vector3(),particleVelocity=new THREE.Vector3();
const travelDirection=new THREE.Vector3(),travelPoint=new THREE.Vector3();
const orbitEye=new THREE.Vector3(),bannerPoint=new THREE.Vector3();
const cloudNight=new THREE.Color(0x52608a),cloudGlow=new THREE.Color(0x28355c);
let gearPausedMs=0;
let onSkyIsland=false;
// Only decorations without shadow casters. Use the final camera, including
// cinematic and instant map views. Keep orbit time advancing while hidden.
const motionBounds=new THREE.Sphere();
function inMotionView(x,y,z,radius){
  motionBounds.center.set(x,y,z);
  motionBounds.radius=radius;
  return sceneryView.intersectsSphere(motionBounds);
}
function updateDistantMotion(elapsed,dt){
  for(const cl of skyCloudSea){
    cl.angle+=cl.speed*dt;
    const p=cl.group.position;
    p.set(Math.cos(cl.angle)*cl.dist,cl.baseY+Math.sin(elapsed*.35+cl.phase)*1.4,Math.sin(cl.angle)*cl.dist);
    cl.group.visible=inMotionView(p.x,p.y,p.z,cl.radius+1);
    if(cl.group.visible)cl.group.lookAt(0,cl.baseY,0);
  }
  for(const sb of skySeabirds){
    sb.ang+=sb.speed*dt;
    const x=sb.cx+Math.cos(sb.ang)*sb.orbitR,z=sb.cz+Math.sin(sb.ang)*sb.orbitR;
    // Includes the entire vertical excursion and both wings at full span.
    sb.group.visible=inMotionView(x,sb.orbitY,z,5);
    if(!sb.group.visible)continue;
    sb.group.position.set(x,sb.orbitY+Math.sin(elapsed*.9+sb.phase)*1.8,z);
    sb.group.rotation.y=-sb.ang;
    sb.fly(elapsed,sb.phase,sb.flapSp);
  }
  // The crystals share a fixed cavern origin and lie within 7 m of it.
  if(crystalClusters.length){
    const p=crystalClusters[0].mesh.parent.position;
    if(inMotionView(p.x,p.y,p.z,20)){
      for(const cc of crystalClusters)cc.mat.emissiveIntensity=.55+Math.sin(elapsed*2.1+cc.phase)*.30;
    }
  }
  // Collision uses the fixed mooring / drift envelope, never the animated Y.
  for(const wl of waterLanterns){
    if(!inMotionView(wl.baseX,WATER_LEVEL,wl.baseZ,4))continue;
    const p=wl.group.position;
    p.x=wl.baseX+Math.sin(elapsed*.5+wl.phase)*.35;
    p.z=wl.baseZ+Math.cos(elapsed*.45+wl.phase)*.35;
    p.y=baySurface(p.x,p.z,elapsed)+.04;
    wl.group.rotation.y=Math.sin(elapsed*.7+wl.phase)*.3;
  }
  for(const b of seaBuoys){
    const p=b.group.position;
    if(!inMotionView(p.x,WATER_LEVEL,p.z,5))continue;
    p.y=WATER_LEVEL+Math.sin(elapsed*2.1+b.phase)*.14;
    b.group.rotation.z=Math.sin(elapsed*1.6+b.phase)*.08;
  }
}

function animate(now) {
        animId = requestAnimationFrame(animate);
        if(islandPower.skip(now))return;
        if(window.islandGear?.active){
          // Keep the waves, poses and moving platforms on the island clock.
          gearPausedMs+=Math.max(0,now-lastTime);
          lastTime=now;
          window.islandGear.render(now);
          return
        }
        // Use the raw rAF timestamp, independent of the physics timestep cap.
        const measure = typeof islandPerf !== 'undefined' && islandPerf.beginFrame(now);
        let mark;
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        contactGrid7.refresh();
        const elapsed = (now-gearPausedMs) * 0.001;

        // Animate GPU ocean ripples & painterly sky clouds
        oceanUniforms.uTime.value = elapsed;
        if (typeof skyCloudMat !== 'undefined') {
          const nightT = oceanUniforms.uNightMix.value || 0;
          skyCloudMat.color.setHex(0xfff0e2).lerp(cloudNight,nightT);
          skyCloudMat.emissive.setHex(0xffae78).lerp(cloudGlow,nightT);
          skyCloudMat.emissiveIntensity = 0.30 - nightT * 0.12;
        }
        for (let i = 0; i < skyHaloRings.length; i++) {
          const hr = skyHaloRings[i];
          hr.group.position.y = hr.baseY + Math.sin(elapsed * 1.3 + hr.phase) * 0.38;
          hr.group.rotation.y += hr.speed * dt;
          hr.group.rotation.z = Math.sin(elapsed * 0.8 + hr.phase) * 0.18;
        }
        skyUniforms.uTime.value = elapsed;

        // Animate windmill & gently sailing boat
        wmBlades.rotation.z -= dt * 0.95;
        // V12: Docked & Drivable Wooden Sailboat + Campfire Flicker + Crop Auto-Growth
        boatGroup.position.set(boatState.x, 0.14 + Math.sin(elapsed * 1.6) * 0.11, boatState.z);
        boatGroup.rotation.y = boatState.yaw;
        boatGroup.rotation.z = Math.sin(elapsed * 1.4) * (state.sailing ? 0.08 : 0.045);

        if (campfireFlame && campfireHalo) {
          const fl = 0.88 + Math.sin(elapsed * 11) * 0.14 + Math.cos(elapsed * 17) * 0.08;
          campfireFlame.scale.set(1, fl, 1);
          campfireHalo.material.opacity = 0.52 + Math.sin(elapsed * 8) * 0.14;
          if (Math.random() < dt * 3.5) {
            spawnParticle(
              particlePoint.set(19 + (Math.random() - 0.5) * 0.45, getTerrainHeight(19, 57) + 0.65, 57 + (Math.random() - 0.5) * 0.45),
              particleVelocity.set((Math.random() - 0.5) * 0.5, 1.5 + Math.random() * 0.9, (Math.random() - 0.5) * 0.5),
              0xffb84d, 0.35, 0.9
            );
          }
        }
        farmPlots.forEach((p) => {
          if (p.stage === 2 && p.growTimer > 0) {
            p.growTimer -= dt;
            if (p.growTimer <= 0) {
              p.stage = 3;
              p.variant = rollBloomVariant();
              rebuildPlotVisual(p);
              saveFarmProgress();
              spawnBurst(new THREE.Vector3(p.x, FARM_Y + 0.7, p.z), p.variant !== 'normal' ? 0x7df9ff : 0xffe066, 14, 3.4);
            }
          }
        });

        // Animate grass wind & shimmering north waterfall + mist spray
        grassUniforms.uTime.value = elapsed;
        waterfallUniforms.uTime.value = elapsed;
        // Animate circling seagulls
        seagulls.forEach((g) => {
          const a = elapsed * g.speed + g.phase;
          const nx = g.cx + Math.cos(a) * g.radius;
          const nz = g.cz + Math.sin(a) * g.radius;
          const ny = g.height + Math.sin(elapsed * 0.9 + g.phase) * 1.4;
          g.group.position.set(nx, ny, nz);
          g.group.rotation.y = -a;
          const flap = Math.sin(elapsed * 7.2 + g.phase * 2) * 0.48;
          g.wL.rotation.z = flap;
          g.wR.rotation.z = -flap;
        });

        // Occasional distant seagull call during sunset
        if (state.started && state.currentSkyMix < 0.65 && Math.random() < dt * 0.085) {
          audio.playSeagull();
        }

        // Animate drifting twilight fireflies
        const ffAttr = fireflyGeo.attributes.position;
        for (let i = 0; i < fireflyCount; i++) {
          const b = fireflyBase[i];
          ffAttr.setXYZ(
            i,
            b.x + Math.sin(elapsed * 0.8 + b.phase) * 1.2,
            b.y + Math.sin(elapsed * 1.5 + b.phase * 1.7) * 0.45,
            b.z + Math.cos(elapsed * 0.7 + b.phase) * 1.2
          );
        }
        ffAttr.needsUpdate = true;

        // Animate shards
        shards.forEach((s, idx) => {
          if (s.collected) return;
          s.group.position.y = s.baseY + Math.sin(elapsed * 2.4 + idx) * 0.28;
          s.crystal.rotation.y += dt * 1.6;
          s.ring.rotation.x = Math.sin(elapsed * 1.4 + idx) * 0.6;
          s.ring.rotation.y -= dt * 1.2;
          if (s.pillarMat && s.pillarMat.uniforms && s.pillarMat.uniforms.uAlpha) {
            const camD = Math.hypot(s.x - camera.position.x, s.z - camera.position.z);
            const a = Math.max(0, Math.min(1, (camD - 5.5) / 8.0));
            s.pillarMat.uniforms.uAlpha.value = a * a;
          }
        });

        updateAtmosphere(dt); vistaFrame(elapsed);

        if (state.started) {
          // Combine keyboard & touch joystick input
          flushJoystickKnob();
          let moveX = input.joyX;
          let moveY = input.joyY;
          if (input.keys['KeyW'] || input.keys['ArrowUp']) moveY -= 1;
          if (input.keys['KeyS'] || input.keys['ArrowDown']) moveY += 1;
          if (input.keys['KeyA'] || input.keys['ArrowLeft']) moveX -= 1;
          if (input.keys['KeyD'] || input.keys['ArrowRight']) moveX += 1;
          if(DreamMarket.open)moveX=moveY=0;
          islandComfort.frame(dt,moveX);

          const mag = Math.hypot(moveX, moveY);
          if (mag > 1) {
            moveX /= mag;
            moveY /= mag;
          }

          const isSprinting = false;

          // Check water & walkable height (supports Coral Bridge & North Launch Deck!)
          Villa.sync();
          const inPool=Villa.swimming(state.pos),waterline=inPool?5.98:WATER_LEVEL;
          const groundY = getWalkableHeight(state.pos.x, state.pos.z, state.pos.y,true);
          state.inWater = inPool || state.pos.y <= WATER_LEVEL + 0.15 && groundY < WATER_LEVEL - 0.15;

          // Check if inside an Updraft Wind Column
          let inUpdraft = false;
          for (let i = 0; i < updrafts.length; i++) {
            const u = updrafts[i];
            if (Math.hypot(state.pos.x - u.x, state.pos.z - u.z) < 4.2 &&
                state.pos.y >= u.baseY - 1.0 && state.pos.y <= u.baseY + u.height) {
              inUpdraft = true;
              break;
            }
          }

          // Check gliding (in air, holding jump; also allow gliding while riding an updraft)
          const wasGliding = state.gliding;
          state.gliding = !state.inHouse && !state.grounded && !state.inWater && input.jumpHeld && (state.vel.y < 1.2 || inUpdraft) && state.pos.y > groundY + 0.8;
          if (state.gliding && !wasGliding) {
            islandPost.mark('glide');
            audio.playGlideOpen();
          }

          gliderGroup.visible = state.gliding;
          if (inUpdraft && (state.gliding || !state.grounded)) {
            hudText(statusChipEl,'🌀 乘著上升氣流');
          islandPost.mark('lift');
            statusChipEl.classList.add('show');
          } else if (state.gliding) {
            hudText(statusChipEl,'🪂 滑翔中');
            statusChipEl.classList.add('show');
          } else if (state.trainRiding) {
            const stop=window.__trainState.docked;
            hudText(statusChipEl,stop?'🚂 停靠'+stop.name:'🚂 夕陽環島觀光小火車漫遊中');
            statusChipEl.classList.add('show');
          } else if (state.ferrisRiding) {
            hudText(statusChipEl,'🎡 夕陽摩天輪 · '+DreamMarket.wheelProgress(dt));
            statusChipEl.classList.add('show');
          } else if (state.balloonRiding) {
            hudText(statusChipEl,balloonState.targetY > 30 ? '🎈 熱氣球升空前往雲端浮空島' : '🎈 熱氣球飛往星潮遊樂島');
            statusChipEl.classList.add('show');
          } else if (state.sailing) {
            hudText(statusChipEl,'⛵ 乘風航行中');
            statusChipEl.classList.add('show');
          } else if (state.sittingSpot || state.emote==='sit') {
            hudText(statusChipEl,restText(currentView())[0]);
            statusChipEl.classList.add('show');
          } else if (state.inWater) {
            hudText(statusChipEl,'🌊 游泳中');
            statusChipEl.classList.add('show');
          } else {
            statusChipEl.classList.remove('show');
          }

          // Camera-relative movement direction
          const sinYaw=Math.sin(state.camYaw),cosYaw=Math.cos(state.camYaw);
          const moveDir=travelDirection.set(cosYaw*moveX+sinYaw*moveY,0,
            -sinYaw*moveX+cosYaw*moveY);

          if (state.sittingSpot && !state.sittingSpot.star && moveDir.lengthSq() > 0.12) {
            IslandRail.stand();
          }
          if (state.fishingPhase !== 'idle' && moveDir.lengthSq() > 0.12) {
            stopFishing(true);
          }

          // V23.1: Update Ferris Wheel rotation BEFORE syncing seated rider (zero 1-frame lag!)
          turnWheel(dt);

          IslandRail.update(dt);

          let landed7;
          const isRidingOrSeated = !!(state.ferrisRiding || state.balloonRiding || state.sailing || state.sittingSpot || state.trainRiding);
          if (!isRidingOrSeated) {
            // B changes response only on dry outdoor ground. Keep target speeds and physics.
            const quickStep = typeof islandLightFeel !== 'undefined' && islandLightFeel &&
              state.grounded && !state.inHouse && !state.inWater && !state.gliding;
            const buffActive = state.activeBuff && state.activeBuff.until > Date.now();
            const buffType = buffActive ? state.activeBuff.type : '';
            const speedMul = (buffType === 'speed') ? 1.25 : (buffType === 'all') ? 1.22 : 1.0;
            const glideMul = (buffType === 'glide') ? 1.25 : (buffType === 'all') ? 1.22 : 1.0;
            const baseSpeed = inPool ? 2.85 : state.inHouse ? 3.86 : state.inWater ? 5.8 : state.gliding ? ((windCharmActive() ? 15.2 : 12.2) * glideMul) : (7.6 * speedMul);
            if (moveDir.lengthSq() > 0.002) {
              moveDir.normalize();
              const targetVx = moveDir.x * baseSpeed * Math.min(1, mag);
              const targetVz = moveDir.z * baseSpeed * Math.min(1, mag);
              const accel = quickStep ? 24 : state.grounded ? 14 : state.gliding ? 5.5 : 8;
              // Limit one-step acceleration to the original worst case at 50 ms.
              // Reapplying full target speed on a slow frame can cause contact bounce.
              const blend = Math.min(quickStep ? .7 : 1, dt * accel);
              state.vel.x += (targetVx - state.vel.x) * blend;
              state.vel.z += (targetVz - state.vel.z) * blend;

              const targetFacing = Math.atan2(moveDir.x, moveDir.z);
              const diff = wrapAngle(targetFacing - state.facing);
              state.facing += diff * Math.min(1, dt * (quickStep ? 18 : 11));
            } else {
              const drag = quickStep ? 22 : state.grounded ? 11 : state.gliding ? 1.8 : 4;
              state.vel.x *= Math.max(0, 1 - dt * drag);
              state.vel.z *= Math.max(0, 1 - dt * drag);
            }

            // Gravity, Buoyancy & Updraft Lift
            if (state.inWater) {
              state.vel.y += (waterline - 0.35 - state.pos.y) * 14 * dt;
              state.vel.y *= 0.86;
              state.jumpsLeft = 2;
            } else if (inUpdraft && (state.gliding || !state.grounded)) {
              const liftTarget = state.gliding ? 9.2 : 5.4;
              state.vel.y += (liftTarget - state.vel.y) * Math.min(1, dt * 4.5);
            } else if (state.gliding) {
              state.vel.y = Math.max(state.vel.y - 6.5 * dt, -2.45);
            } else {
              state.vel.y -= 24.5 * dt;
            }

            if (measure) mark = performance.now();
            landed7=advancePlayer7(state.pos,state.vel,dt,state.inHouse);
            Villa.sync();
            if (measure) measure.collision += performance.now() - mark;
          }

          // V23.1: Lockstep Vehicle Cabin & Seat Physics (Zero Drift, Zero Collider Shove!)
          if (state.trainRiding && window.__trainCarriage) {
            const wp=travelPoint;
            (window.__trainCarriage.userData.seatAnchor || window.__trainCarriage).getWorldPosition(wp);
            state.pos.copy(wp);
            state.facing = window.__trainCarriage.rotation.y;
            state.vel.set(0, 0, 0);
            state.grounded = true;
            state.gliding = false;
            state.inWater = false;
          } else if (state.ferrisRiding) {
            const wp=travelPoint;
            ferrisGondolas[state.ferrisGondolaIdx].userData.seatAnchor.getWorldPosition(wp);
            state.pos.copy(wp);
            state.facing = ferrisGroup.rotation.y;
            state.vel.set(0, 0, 0);
            state.grounded = true;
            state.gliding = false;
            state.inWater = false;
          } else if (state.balloonRiding) {
            const dy = balloonState.targetY - balloonState.y;
            const step = Math.sign(dy) * Math.min(Math.abs(dy), (SKY_ISLAND_Y-balloonGroundY) / 25 * dt);
            balloonState.y += step;
            positionBalloon(balloonState.y);
            hotAirBalloon.rotation.y = Math.sin(elapsed * 0.45) * 0.1;
            const wp=travelPoint;
            (hotAirBalloon.userData.seatAnchor || hotAirBalloon).getWorldPosition(wp);
            state.pos.copy(wp);
            state.facing = hotAirBalloon.rotation.y;
            state.vel.set(0, 0, 0);
            state.grounded = true;
            state.gliding = false;
            state.inWater = false;
            if (Math.abs(balloonState.targetY - balloonState.y) < .001) {
              balloonState.y = balloonState.targetY;
              positionBalloon(balloonState.y);
              balloonState.atSky = balloonState.y > 30;
              state.balloonRiding = false;
              const souvenir=DreamMarket.stamp('balloon');
              if (balloonState.atSky) {
                state.pos.set(SKY_ISLAND_X + 7.2, SKY_ISLAND_Y + 0.08, SKY_ISLAND_Z - 3.2);
                state.vel.set(0, 0, 0);
                state.grounded = true;
                unlockAchievement('cloud_walker');
                showToast('☁️ 抵達「雲端浮空島」！踩踩發光音階石，或從邊緣縱身滑翔！', 3800);
              } else {
                state.pos.set(balloonBaseX + 3.15, balloonGroundY + 0.04, balloonBaseZ);
                showToast('🎈 平安回到星潮遊樂島！', 2200);
              }
              if(souvenir)showToast(souvenir,3100);
            }
          } else if (state.sailing) {
            let turn=0;
            if (moveDir.lengthSq() > 0.002) {
              const md=travelPoint.copy(moveDir).normalize();
              const desiredYaw = Math.atan2(md.x, md.z);
              turn = wrapAngle(desiredYaw - boatState.yaw) * Math.min(1, dt * 4.2);
              boatState.speed += (16.8 * Math.min(1, mag) - boatState.speed) * Math.min(1, dt * 3.2);
            } else {
              boatState.speed *= Math.max(0, 1 - dt * 2.2);
            }
            steerHull(turn,dt,moveDir.lengthSq()>.002);
            boatGroup.position.set(boatState.x, 0.14 + Math.sin(elapsed * 1.6) * 0.11, boatState.z);
            boatGroup.rotation.y = boatState.yaw;
            boatGroup.rotation.z = Math.sin(elapsed * 1.4) * 0.08;
            const wp=travelPoint;
            if(VillaLife.rowing)wp.set(boatState.x,.461+.075*Math.sin(elapsed*1.7),boatState.z);
            else boatSeatAnchor.getWorldPosition(wp);
            state.pos.copy(wp);
            state.vel.set(0, 0, 0);
            state.facing = boatState.yaw;
            state.grounded = true;
            state.gliding = false;
            state.inWater = false;
            state.jumpsLeft = 2;
          } else if (state.sittingSpot&&!state.sittingSpot.star) {
            state.pos.set(state.sittingSpot.x, state.sittingSpot.y, state.sittingSpot.z);
            state.vel.set(0, 0, 0);
            state.facing = state.sittingSpot.facing;
            state.grounded = true;
            state.gliding = false;
          }

          StarRides.step(elapsed,dt,moveDir);
          if (!state.ferrisRiding && typeof playerGroup !== 'undefined' && !playerGroup.visible) {
            playerGroup.visible = true;
          }
          if (!isRidingOrSeated) {
            // Keep within expanded archipelago boundary
            if (!state.inHouse) {
              const distFromCenter = Math.hypot(state.pos.x, state.pos.z);
              if (distFromCenter > 335) {
                const scale = 335 / distFromCenter;
                state.pos.x *= scale;
                state.pos.z *= scale;
              }
            }

            const prevVy = state.vel.y;
            const prevGr = state.grounded;
            if (landed7) {
              const newGroundY = state.pos.y;
              state.vel.y = 0;
              state.grounded = true;
              state.airTime = 0;
              state.gliding = false;
              state.jumpsLeft = 2;
              if (!prevGr) landJump();
              if (!prevGr && prevVy < -3.6) {
                const impact = Math.min(1, Math.abs(prevVy) / 14);
                state.squashY = 1.0 - 0.18 * impact;
                state.squashXZ = 1.0 + 0.11 * impact;
                if (!state.inWater && !state.inHouse) {
                  spawnBurst(new THREE.Vector3(state.pos.x, newGroundY + 0.12, state.pos.z), newGroundY < 2.2 ? 0xf2dab0 : 0xd8ebb0, 8, 2.6);
                }
              }
            } else {
              state.grounded = false;
              state.airTime = (state.airTime || 0) + dt;
            }
          }

          // V37: Expressive Multi-Joint Sky/Ghibli Character Animation (Elbows, Knees, Body Lean/Bob, Blink, Flowing Star Cape)
          const horizSpeed = Math.hypot(state.vel.x, state.vel.z);
          const lShin = leftLeg.userData.shin;
          const rShin = rightLeg.userData.shin;
          const lFore = leftArm.userData.forearm;
          const rFore = rightArm.userData.forearm;
          const lerpF = Math.min(1, dt * 13);

          let targetBodyY = 0;
          let targetBodyPitch = 0;
          let targetBodyRoll = 0;
          let targetHeadYaw = 0;
          let targetHeadPitch = 0;

          if (state.gliding) {
            leftLeg.rotation.x += (0.34 - leftLeg.rotation.x) * lerpF;
            rightLeg.rotation.x += (-0.12 - rightLeg.rotation.x) * lerpF;
            if (lShin) lShin.rotation.x += (0.55 - lShin.rotation.x) * lerpF;
            if (rShin) rShin.rotation.x += (0.42 - rShin.rotation.x) * lerpF;
            leftArm.rotation.x += (-2.82 - leftArm.rotation.x) * lerpF;
            rightArm.rotation.x += (-2.82 - rightArm.rotation.x) * lerpF;
            if (lFore) lFore.rotation.x += (-0.18 - lFore.rotation.x) * lerpF;
            if (rFore) rFore.rotation.x += (-0.18 - rFore.rotation.x) * lerpF;
            leftArm.rotation.z += (-0.36 - leftArm.rotation.z) * lerpF;
            rightArm.rotation.z += (0.36 - rightArm.rotation.z) * lerpF;
            targetBodyPitch = 0.18;
            targetBodyRoll = Math.sin(elapsed * 2.2) * 0.08;
            targetHeadPitch = -0.16;
          } else if ((state.grounded || state.airTime < 0.14) && !state.inWater && !state.sittingSpot && !state.ferrisRiding && !state.sailing && !state.trainRiding && horizSpeed > 0.8) {
            // V39: Continuous phase accumulator (zero leg/arm snap when changing speed or sprinting!)
            const speedBlend = Math.min(1, horizSpeed / 7.5);
            const runFreq = 7.5 + speedBlend * (isSprinting ? 7.2 : 3.2);
            state.runPhase = (state.runPhase || 0) + dt * runFreq;
            const phase = state.runPhase;
            const stride = Math.sin(phase);
            const strideCos = Math.cos(phase);
            const ampLeg = (isSprinting ? 0.82 : 0.54) * speedBlend;
            const ampArm = (isSprinting ? 0.88 : 0.52) * speedBlend;
            leftLeg.rotation.x += (stride * ampLeg - leftLeg.rotation.x) * lerpF;
            rightLeg.rotation.x += (-stride * ampLeg - rightLeg.rotation.x) * lerpF;
            // Realistic knee bend on back-lift phase
            if (lShin) lShin.rotation.x += ((Math.max(0, -strideCos) * (isSprinting ? 1.05 : 0.70) * speedBlend + 0.06) - lShin.rotation.x) * lerpF;
            if (rShin) rShin.rotation.x += ((Math.max(0, strideCos) * (isSprinting ? 1.05 : 0.70) * speedBlend + 0.06) - rShin.rotation.x) * lerpF;
            leftArm.rotation.x += (-stride * ampArm - leftArm.rotation.x) * lerpF;
            rightArm.rotation.x += (stride * ampArm - rightArm.rotation.x) * lerpF;
            // Natural elbow bend during running stride
            if (lFore) lFore.rotation.x += ((-(isSprinting ? 0.96 : 0.56) * speedBlend - Math.max(0, stride) * 0.28 * speedBlend) - lFore.rotation.x) * lerpF;
            if (rFore) rFore.rotation.x += ((-(isSprinting ? 0.96 : 0.56) * speedBlend - Math.max(0, -stride) * 0.28 * speedBlend) - rFore.rotation.x) * lerpF;
            leftArm.rotation.z += ((isSprinting ? -0.20 : -0.13) - leftArm.rotation.z) * lerpF;
            rightArm.rotation.z += ((isSprinting ? 0.20 : 0.13) - rightArm.rotation.z) * lerpF;
            // Smooth subtle vertical cadence (no hip-gap bounce!) + organic forward run lean
            targetBodyY = Math.abs(Math.sin(phase)) * (isSprinting ? 0.036 : 0.022) * speedBlend;
            targetBodyPitch = (isSprinting ? 0.18 : 0.10) * speedBlend;
            targetBodyRoll = stride * (isSprinting ? 0.055 : 0.032) * speedBlend;
            targetHeadPitch = -targetBodyPitch * 0.55;
            audio.footstepTimer -= dt;
            if (audio.footstepTimer <= 0) {
              if(state.grounded&&!state.balloonRiding)audio.playFootstep(false);
              audio.footstepTimer = Math.PI / runFreq;
            }
          } else if (!state.grounded && (state.airTime >= 0.14 || state.vel.y > 1.5) && !state.inWater && !state.sittingSpot && !state.ferrisRiding && !state.sailing && !state.trainRiding) {
            // Mid-air jump tuck pose!
            const rising = state.vel.y > 0;
            leftLeg.rotation.x += ((rising ? -0.45 : 0.22) - leftLeg.rotation.x) * lerpF;
            rightLeg.rotation.x += ((rising ? 0.28 : -0.18) - rightLeg.rotation.x) * lerpF;
            if (lShin) lShin.rotation.x += ((rising ? 0.95 : 0.55) - lShin.rotation.x) * lerpF;
            if (rShin) rShin.rotation.x += ((rising ? 0.65 : 0.45) - rShin.rotation.x) * lerpF;
            leftArm.rotation.x += ((rising ? -0.95 : -0.55) - leftArm.rotation.x) * lerpF;
            rightArm.rotation.x += ((rising ? -0.75 : -0.45) - rightArm.rotation.x) * lerpF;
            if (lFore) lFore.rotation.x += (-0.55 - lFore.rotation.x) * lerpF;
            if (rFore) rFore.rotation.x += (-0.55 - rFore.rotation.x) * lerpF;
            leftArm.rotation.z += (-0.42 - leftArm.rotation.z) * lerpF;
            rightArm.rotation.z += (0.42 - rightArm.rotation.z) * lerpF;
            targetBodyPitch = rising ? -0.08 : 0.08;
          } else if (state.inWater) {
            const swimmingFast = horizSpeed > 0.7;
            const stroke = elapsed * (swimmingFast ? (isSprinting ? 11 : 7.5) : 3.2);
            leftLeg.rotation.x = Math.sin(stroke * 2.0) * (swimmingFast ? 0.55 : 0.22);
            rightLeg.rotation.x = -Math.sin(stroke * 2.0) * (swimmingFast ? 0.55 : 0.22);
            if (lShin) lShin.rotation.x = 0.28 + Math.max(0, -Math.sin(stroke * 2.0)) * 0.4;
            if (rShin) rShin.rotation.x = 0.28 + Math.max(0, Math.sin(stroke * 2.0)) * 0.4;
            if (swimmingFast) {
              leftArm.rotation.x = -Math.PI * 0.5 + Math.sin(stroke) * 1.15;
              rightArm.rotation.x = -Math.PI * 0.5 - Math.sin(stroke) * 1.15;
              if (lFore) lFore.rotation.x = -0.35;
              if (rFore) rFore.rotation.x = -0.35;
              leftArm.rotation.z = -0.35 - Math.max(0, Math.cos(stroke)) * 0.45;
              rightArm.rotation.z = 0.35 + Math.max(0, -Math.cos(stroke)) * 0.45;
              audio.footstepTimer -= dt;
              if (audio.footstepTimer <= 0) {
                audio.playFootstep(true);
                audio.footstepTimer = isSprinting ? 0.32 : 0.44;
              }
            } else {
              leftArm.rotation.x = -0.5 + Math.sin(stroke) * 0.35;
              rightArm.rotation.x = -0.5 - Math.sin(stroke) * 0.35;
              if (lFore) lFore.rotation.x = -0.45;
              if (rFore) rFore.rotation.x = -0.45;
              leftArm.rotation.z = -0.65;
              rightArm.rotation.z = 0.65;
            }
          } else if (state.fishingPhase !== 'idle') {
            leftLeg.rotation.x *= 0.82;
            rightLeg.rotation.x *= 0.82;
            if (lShin) lShin.rotation.x *= 0.82;
            if (rShin) rShin.rotation.x *= 0.82;
            leftArm.rotation.x = -0.35;
            rightArm.rotation.x = state.fishingPhase === 'biting'
              ? -1.25 + Math.sin(elapsed * 22) * 0.18
              : -0.95 + Math.sin(elapsed * 2.2) * 0.05;
            if (lFore) lFore.rotation.x = -0.32;
            if (rFore) rFore.rotation.x = -0.25;
            leftArm.rotation.z = -0.14;
            rightArm.rotation.z = 0.12;
          } else if ((state.sittingSpot && !state.sittingSpot.parade) || state.ferrisRiding || state.sailing || state.trainRiding) {
            leftLeg.rotation.x = -1.48 + Math.sin(elapsed * 1.5) * 0.045;
            rightLeg.rotation.x = -1.48 - Math.sin(elapsed * 1.5) * 0.045;
            if (lShin) lShin.rotation.x = 1.25;
            if (rShin) rShin.rotation.x = 1.25;
            leftArm.rotation.x = state.sailing ? -0.92 : -0.58;
            rightArm.rotation.x = state.sailing ? -0.92 : -0.58;
            if (lFore) lFore.rotation.x = -0.42;
            if (rFore) rFore.rotation.x = -0.42;
            leftArm.rotation.z = -0.15;
            rightArm.rotation.z = 0.15;
          } else {
            // Soft Idle Breathing + Gentle Curious Head Look-Around
            leftLeg.rotation.x *= 0.84;
            rightLeg.rotation.x *= 0.84;
            if (lShin) lShin.rotation.x *= 0.84;
            if (rShin) rShin.rotation.x *= 0.84;
            const breath = Math.sin(elapsed * 2.3);
            leftArm.rotation.x += (breath * 0.045 - leftArm.rotation.x) * lerpF;
            rightArm.rotation.x += (-breath * 0.045 - rightArm.rotation.x) * lerpF;
            if (lFore) lFore.rotation.x += (-0.18 - lFore.rotation.x) * lerpF;
            if (rFore) rFore.rotation.x += (-0.18 - rFore.rotation.x) * lerpF;
            leftArm.rotation.z += (-0.14 - breath * 0.02 - leftArm.rotation.z) * lerpF;
            rightArm.rotation.z += (0.14 + breath * 0.02 - rightArm.rotation.z) * lerpF;
            targetBodyY = breath * 0.016;
            targetHeadYaw = Math.sin(elapsed * 0.72) * 0.18 * Math.max(0, Math.sin(elapsed * 0.31));
            targetHeadPitch = Math.sin(elapsed * 1.15) * 0.05;
          }

          // V41: Expressive Emotes & Handheld Star Lantern Pose
          if (horizSpeed > 0.55 || !state.grounded || state.inWater) {
            if (state.emote) { state.emote = null; state.emoteTimer = 0; }
          }
          if (state.emote) {
            state.emoteTimer -= dt;
            if (state.emoteTimer <= 0) {
              state.emote = null;
            } else if (state.emote === 'wave') {
              rightArm.rotation.x += (-2.65 - rightArm.rotation.x) * lerpF;
              rightArm.rotation.z += (0.55 + Math.sin(elapsed * 12) * 0.35 - rightArm.rotation.z) * lerpF;
              targetHeadYaw = Math.sin(elapsed * 6) * 0.14;
            } else if (state.emote === 'sit') {
              leftLeg.rotation.x += (-1.45 - leftLeg.rotation.x) * lerpF;
              rightLeg.rotation.x += (-1.45 - rightLeg.rotation.x) * lerpF;
              if (lShin) lShin.rotation.x += (1.28 - lShin.rotation.x) * lerpF;
              if (rShin) rShin.rotation.x += (1.28 - rShin.rotation.x) * lerpF;
              targetBodyY = -0.34 + Math.sin(elapsed * 2.0) * 0.015;
            } else if (state.emote === 'dance') {
              const beat = elapsed * 6.4;
              const sway = Math.sin(beat * 0.5);
              const bounce = Math.abs(Math.sin(beat));
              // Cute rhythmic shoulder sway + joyful bounce (replaces frantic continuous spin)
              bodyPivot.rotation.y += (sway * 0.38 - bodyPivot.rotation.y) * lerpF;
              targetBodyY = bounce * 0.11;
              targetBodyRoll = sway * 0.11;
              // Alternating cheerful arm sway at chest/shoulder height with softly bent elbows
              leftArm.rotation.x += (-0.68 + Math.sin(beat) * 0.42 - leftArm.rotation.x) * lerpF;
              rightArm.rotation.x += (-0.68 - Math.sin(beat) * 0.42 - rightArm.rotation.x) * lerpF;
              leftArm.rotation.z += (0.42 + sway * 0.24 - leftArm.rotation.z) * lerpF;
              rightArm.rotation.z += (-0.42 + sway * 0.24 - rightArm.rotation.z) * lerpF;
              if (lFore) lFore.rotation.x += (-0.58 + Math.sin(beat) * 0.18 - lFore.rotation.x) * lerpF;
              if (rFore) rFore.rotation.x += (-0.58 - Math.sin(beat) * 0.18 - rFore.rotation.x) * lerpF;
              // Light on-beat alternating foot steps with soft knee bounce
              leftLeg.rotation.x += (Math.sin(beat) * 0.34 - leftLeg.rotation.x) * lerpF;
              rightLeg.rotation.x += (-Math.sin(beat) * 0.34 - rightLeg.rotation.x) * lerpF;
              if (lShin) lShin.rotation.x += (Math.max(0, -Math.sin(beat)) * 0.38 - lShin.rotation.x) * lerpF;
              if (rShin) rShin.rotation.x += (Math.max(0, Math.sin(beat)) * 0.38 - rShin.rotation.x) * lerpF;
            }
          } else {
            if (Math.abs(bodyPivot.rotation.y) > 0.001) bodyPivot.rotation.y *= Math.max(0, 1 - dt * 10);
            if (Math.abs(leftArm.rotation.z) > 0.001) leftArm.rotation.z *= Math.max(0, 1 - dt * 10);
            if (Math.abs(rightArm.rotation.z) > 0.001) rightArm.rotation.z *= Math.max(0, 1 - dt * 10);
          }
          if (state.lanternHeld) {
            rightArm.rotation.x += (-1.62 - rightArm.rotation.x) * lerpF;
            if (rFore) rFore.rotation.x += (-0.32 - rFore.rotation.x) * lerpF;
          }

          // V3: Drive 9-Clip Real Mocap AnimationMixer (Glide, Bench Sit, Ground Sit, Jump, Walk, Run, Wave, Dance, Idle)
          if (glbProtagonist.ready && glbProtagonist.mixer) {
            let targetAnim = 'idle';
            let targetSpeed = 1.0;
            let loopOnce = false;
            let fadeDur = 0.18;
            let startTime = 0;

            const isBenchSit = !!(state.ferrisRiding || (state.sittingSpot && !state.sittingSpot.parade) || state.sailing || state.trainRiding);
            const isGroundSit = (state.emote === 'sit') && !isBenchSit;

            if (state.emote === 'dance' && glbProtagonist.actions.dance) {
              targetAnim = 'dance';
              fadeDur = 0.22;
            } else if (state.emote === 'wave' && glbProtagonist.actions.wave) {
              targetAnim = 'wave';
              fadeDur = 0.16;
            } else if (state.gliding && glbProtagonist.actions.glide) {
              targetAnim = 'glide';
              targetSpeed = 1.0;
              loopOnce = true;
              fadeDur = 0.15;
              startTime = 0.85;
            } else if (!state.grounded && !state.inWater && !state.gliding && glbProtagonist.actions.jump) {
              targetAnim = 'jump';
              targetSpeed = 1.15;
              loopOnce = true;
              fadeDur = 0.12;
            } else if (state.inWater) {
              if (horizSpeed > 0.7 && glbProtagonist.actions.run) {
                targetAnim = 'run';
                targetSpeed = 0.78;
              } else {
                targetAnim = 'idle';
                targetSpeed = 0.85;
              }
            } else if (isBenchSit && glbProtagonist.actions.benchSit) {
              targetAnim = 'benchSit';
              targetSpeed = 1.15;
              loopOnce = true;
              fadeDur = 0.18;
              startTime = 0.75;
              if(state.trainRiding||state.sittingSpot?.station||state.sittingSpot?.friend){
                fadeDur=.001;
                startTime=1.75;
              }
            } else if (isGroundSit && glbProtagonist.actions.groundSit) {
              targetAnim = 'groundSit';
              targetSpeed = 1.0;
              loopOnce = false;
              fadeDur = 0.22;
            } else if (horizSpeed > 4.2 && glbProtagonist.actions.run) {
              targetAnim = 'run';
              targetSpeed = THREE.MathUtils.clamp(horizSpeed / 6.2, 0.78, 1.45);
              fadeDur = 0.15;
            } else if (horizSpeed > 0.25 && glbProtagonist.actions.walk) {
              targetAnim = 'walk';
              targetSpeed = THREE.MathUtils.clamp(horizSpeed / 2.9, 0.65, 1.35);
              fadeDur = 0.16;
            }

            switchGlbAction(targetAnim, fadeDur, targetSpeed, loopOnce, startTime);
            if (glbProtagonist.actions[targetAnim]) {
              glbProtagonist.actions[targetAnim].timeScale = targetSpeed;
            }
            if (measure) mark = performance.now();
            glbProtagonist.mixer.update(dt);
            if (measure) measure.models += performance.now() - mark;

            // Calibrated mocap root-offset compensation:
            // - Jump_and_Hang_on_Bar shifts Hips +0.48 in Z => compensate Z = -0.45 so hands grip gliderBar directly
            // - Look_Back_and_Sit drops Hips to 0.47 & Z=-0.37 (while playerGroup.y is already -0.36) => compensate Y=+0.26, Z=+0.34
            // - Sit_Cross_Legged_on_Floor already sits at Y=0.10 => zero offset!
            let targetGlbY = 0;
            let targetGlbZ = 0;
            let targetGlbPitch = 0;
            if (targetAnim === 'glide') {
              targetGlbZ = -0.45;
              targetGlbPitch = Math.sin(elapsed * 2.6) * 0.03;
            } else if (targetAnim === 'benchSit') {
              targetGlbY = -0.02;
              targetGlbZ = 0.36;
            }
            const posLerp = (state.trainRiding||state.sittingSpot?.station||state.sittingSpot?.friend)?1:Math.min(1, dt * 10);
            glbProtagonist.wrap.position.y += (targetGlbY - glbProtagonist.wrap.position.y) * posLerp;
            glbProtagonist.wrap.position.z += (targetGlbZ - glbProtagonist.wrap.position.z) * posLerp;
            glbProtagonist.wrap.rotation.x += (targetGlbPitch - glbProtagonist.wrap.rotation.x) * posLerp;

            // Keep anime character warmly legible at dusk & moonlight
            const nightLift = (typeof skyNightFactor === 'number') ? skyNightFactor : 0;
            const targetEmissive = 0.14 + nightLift * 0.12;
            for (let mi = 0; mi < glbProtagonist.materials.length; mi++) {
              glbProtagonist.materials[mi].emissiveIntensity = targetEmissive;
            }
          }

          // V41: Animate Sky Call Dome, Paper Airplanes & Companion Buddy
          if (skyCallState.active) {
            skyCallState.t += dt;
            const prog = skyCallState.t / skyCallState.maxT;
            if (prog >= 1) {
              skyCallState.active = false;
              skyCallDome.visible = false;
            } else {
              const r = 0.8 + Math.pow(prog, 0.72) * skyCallState.maxR;
              skyCallDome.scale.setScalar(r);
              skyCallDome.material.opacity = (1 - prog) * 0.28;
            }
          }
          for (let pi = paperPlanes.length - 1; pi >= 0; pi--) {
            const pp = paperPlanes[pi];
            pp.life -= dt;
            if (pp.life <= 0) {
              scene.remove(pp.group);
              paperPlanes.splice(pi, 1);
            } else {
              pp.vy -= dt * 0.42;
              pp.group.position.x += pp.vx * dt;
              pp.group.position.y += pp.vy * dt;
              pp.group.position.z += pp.vz * dt;
              pp.group.rotation.z = Math.sin(elapsed * 5 + pi) * 0.18;
              pp.trailT -= dt;
              if (pp.trailT <= 0) {
                pp.trailT = 0.12;
                spawnBurst(pp.group.position.clone(), 0xfff0c2, 2, 0.8);
              }
            }
          }
          if (companionState.id && !state.inHouse) {
            const sideA = state.facing + Math.PI * 0.72;
            const tx = state.pos.x + Math.sin(sideA) * 1.9;
            const tz = state.pos.z + Math.cos(sideA) * 1.9;
            const buddyTravel=guideCompanion(companionState,tx,tz,dt);
            const gY=buddyFoot.y;
            const hoverY = companionState.id === 'butterfly'
              ? gY + 1.55 + Math.sin(elapsed * 3.6) * 0.22
              : gY + (!companionState.rig && buddyTravel > dt*.35 ? Math.abs(Math.sin(companionState.hopPhase)) * 0.24 : 0);
            if(companionState.rig && companionState.id!=='butterfly')companionState.y=gY;
            else companionState.y += (hoverY - companionState.y) * Math.min(1, dt * 10);
            companionGroup.position.set(companionState.x, companionState.y, companionState.z);
            companionGroup.rotation.y = companionState.yaw;
            poseCompanion(elapsed,dt,buddyTravel,gY);
            companionGroup.visible = true;
            if (companionState.wl && companionState.wr) {
              const fl = Math.sin(elapsed * 18) * 0.78;
              companionState.wl.rotation.y = fl; companionState.wr.rotation.y = -fl;
            }
            if (companionState.id === 'fox') {
              companionState.pingTimer -= dt;
              if (companionState.pingTimer <= 0) {
                companionState.pingTimer = 4.2;
                if (typeof beachShells !== 'undefined') {
                  for (let si = 0; si < beachShells.length; si++) {
                    const sh = beachShells[si];
                    if (!sh.collected && Math.hypot(sh.x - state.pos.x, sh.z - state.pos.z) < 18) {
                      spawnExpandingRing(new THREE.Vector3(sh.x, sh.y + 0.2, sh.z), 0xffe066, 0.25, 2.8, 0.85);
                      break;
                    }
                  }
                }
              }
            }
          } else {
            companionGroup.visible = false;
          }

          // Smoothly apply bodyPivot & headGroup expressive motion
          bodyPivot.position.y += (targetBodyY - bodyPivot.position.y) * lerpF;
          bodyPivot.rotation.x += (targetBodyPitch - bodyPivot.rotation.x) * lerpF;
          bodyPivot.rotation.z += (targetBodyRoll - bodyPivot.rotation.z) * lerpF;
          headGroup.rotation.y += (targetHeadYaw - headGroup.rotation.y) * Math.min(1, dt * 6);
          headGroup.rotation.x += (targetHeadPitch - headGroup.rotation.x) * Math.min(1, dt * 8);

          // Swaying back hair tail (secondary inertia)
          const hairWave = Math.sin(elapsed * (horizSpeed > 1 ? 11.5 : 2.6)) * (horizSpeed > 1 ? 0.18 : 0.05);
          hairTailG.rotation.x = (horizSpeed > 1 ? 0.28 : 0.04) + (state.gliding ? 0.35 : 0) + hairWave;

          // Natural Automatic Eye Blinking (~every 3.6s)
          const blinkCycle = elapsed % 3.7;
          const blinkScaleY = (blinkCycle > 3.56 && blinkCycle < 3.69) ? 0.10 : 1.18;
          for (let ei = 0; ei < playerEyePairs.length; ei++) {
            playerEyePairs[ei].eye.scale.y += (blinkScaleY - playerEyePairs[ei].eye.scale.y) * Math.min(1, dt * 28);
            playerEyePairs[ei].spark.visible = blinkScaleY > 0.5;
          }

          // V39.2: Spawn subtle golden stardust motes trailing off the flowing red scarf when moving or gliding
          if (state.ribbonId !== 'none' && (horizSpeed > 2.2 || state.gliding)) {
            capeDustTimer -= dt;
            if (capeDustTimer <= 0) {
              capeDustTimer = state.gliding ? 0.05 : 0.095;
              const d = capeDustPool[capeDustIdx];
              capeDustIdx = (capeDustIdx + 1) % CAPE_DUST_MAX;
              const tailNode = scarfNodes[Math.min(SCARF_NODES - 1, 3 + Math.floor(Math.random() * 4))];
              d.mesh.position.set(
                tailNode.x + (Math.random() - 0.5) * 0.22,
                tailNode.y + (Math.random() - 0.5) * 0.16,
                tailNode.z + (Math.random() - 0.5) * 0.22
              );
              d.mesh.visible = true;
              d.life = 0.62 + Math.random() * 0.32;
              d.maxLife = d.life;
              d.vx = (Math.random() - 0.5) * 0.45;
              d.vy = 0.32 + Math.random() * 0.4;
              d.vz = (Math.random() - 0.5) * 0.45;
            }
          }
          for (let i = 0; i < CAPE_DUST_MAX; i++) {
            const d = capeDustPool[i];
            if (d.life > 0) {
              d.life -= dt;
              if (d.life <= 0) {
                d.mesh.visible = false;
              } else {
                d.mesh.position.x += d.vx * dt;
                d.mesh.position.y += d.vy * dt;
                d.mesh.position.z += d.vz * dt;
                const frac = d.life / d.maxLife;
                d.mesh.material.opacity = frac * 0.72;
                const sc = 0.20 + (1 - frac) * 0.25;
                d.mesh.scale.set(sc, sc, 1);
              }
            }
          }

          // Check shard collection
          shards.forEach((s) => {
            if (s.collected) return;
            const dist3 = Math.hypot(s.x - state.pos.x, s.baseY - (state.pos.y + 1.0), s.z - state.pos.z);
            if (dist3 < 2.2) {
              s.collected = true;
              s.group.visible = false;
              state.shardsCollected++;
              saveJournalProgress();
              shardCountEl.textContent = `${state.shardsCollected}/${TOTAL_SHARDS}`;
              audio.playShardCollect(state.shardsCollected);
              spawnBurst(new THREE.Vector3(s.x, s.baseY, s.z), 0xffdf70, 22, 6.2);
              spawnExpandingRing(new THREE.Vector3(s.x, s.baseY - 0.5, s.z), 0xffd166, 0.5, 4.2, 0.65);
              triggerScreenFlash(0.5);
              if (state.shardsCollected < TOTAL_SHARDS) {
                showToast(`✨ 找到太陽碎片（${state.shardsCollected}/${TOTAL_SHARDS}）— ${s.name}`);
              } else {
                showToast(`🌟 已集齊 ${TOTAL_SHARDS} 塊碎片！快前往山頂點亮燈塔`, 4000);
              }
            }
          });

          // Check Lighthouse Rekindle Prompt
          if (altar55()) {
            actionPromptEl.style.display = 'block';
            altarRingMat.opacity = 0.75 + Math.sin(elapsed * 5) * 0.25;
          } else {
            actionPromptEl.style.display = 'none';
            altarRingMat.opacity = state.shardsCollected >= TOTAL_SHARDS ? 0.45 : 0.15;
          }

          // Update audio ambience & adaptive 3-track rotation (Sunset / Ruins Music Box / Starlight Lullaby)
          const nearCampfire = Math.hypot(state.pos.x - 19, state.pos.z - 57) < 9.0;
          let sceneTrack = 'sunset';
          const isRaining = state.weatherMode === 'rain';
          if (isRaining) {
            sceneTrack = 'rainpiano';
          } else if (state.skyMode === 'night' || state.sittingSpot || nearCampfire) {
            sceneTrack = 'night';
          } else if (state.pos.x < -38 || state.pos.z < -28 || state.pos.x > 75) {
            sceneTrack = 'ruins';
          }
          audio.updateEnvironment(elapsed, state.gliding ? horizSpeed : 0, state.pos.y, dt, sceneTrack, isRaining);

          // V18: Animate Rain, Rainbow, Shooting Stars, Sky Lanterns & Auto Region Stamps
          rainLines.visible = isRaining && !state.inHouse;
          rainbowGroup.visible = isRaining;
          if (isRaining) {
            const rArr = rainGeo.attributes.position.array;
            for (let i = 0; i < rainCount; i++) {
              const rd = rainDrops[i];
              rd.y -= rd.spd * dt;
              if (rd.y < 0) rd.y = 22 + Math.random() * 4;
              const rx = state.pos.x + rd.dx;
              const ry = state.pos.y + rd.y - 2;
              const rz = state.pos.z + rd.dz;
              const o = i * 6;
              rArr[o] = rx; rArr[o + 1] = ry; rArr[o + 2] = rz;
              rArr[o + 3] = rx - 0.14; rArr[o + 4] = ry - 0.85; rArr[o + 5] = rz - 0.08;
            }
            rainGeo.attributes.position.needsUpdate = true;
          }
          if (state.weatherMode === 'firefly' && Math.random() < dt * 7.5) {
            spawnParticle(
              particlePoint.set(state.pos.x + (Math.random() - 0.5) * 18, state.pos.y + 0.6 + Math.random() * 3.5, state.pos.z + (Math.random() - 0.5) * 18),
              particleVelocity.set((Math.random() - 0.5) * 0.4, 0.35 + Math.random() * 0.4, (Math.random() - 0.5) * 0.4),
              0xfff08a, 0.35, 2.2
            );
          }
          if (state.weatherMode === 'meteor' || state.skyMode === 'night') {
            meteorTimer -= dt;
            if (meteorTimer <= 0) {
              spawnShootingStar();
              meteorTimer = state.weatherMode === 'meteor' ? (0.85 + Math.random() * 1.1) : (4.5 + Math.random() * 4.5);
            }
          }
          for (let i = shootingStars.length - 1; i >= 0; i--) {
            const st = shootingStars[i];
            st.life -= dt;
            st.mesh.position.addScaledVector(st.vel, dt);
            st.mesh.material.opacity = Math.max(0, st.life / 2.2);
            if (st.life <= 0) {
              scene.remove(st.mesh);
              st.mesh.material.dispose();
              shootingStars.splice(i, 1);
            }
          }
          // V21 Wave A: Animate 3D Fireworks + Campfire Marshmallow Stick + Achievement Checks
          marshmallowStick.visible = !!(state.sittingSpot && state.sittingSpot.name && state.sittingSpot.name.includes('營火'));
          for (let i = fireworkRockets.length - 1; i >= 0; i--) {
            const fw = fireworkRockets[i];
            advanceRocket(fw,dt);
            if (fw.timer <= 0) {
              const p = fw.mesh.position.clone();
              scene.remove(fw.mesh);
              fireworkRockets.splice(i, 1);
              audio.playShardCollect(3);
              spawnBurst(p, fw.color, 36, 9.5);
              spawnBurst(p, 0xfff6d1, 18, 6.2);
              spawnExpandingRing(p, fw.color, 0.6, 6.5, 0.75);
            }
          }
          if (state.fishCaught >= 1) unlockAchievement('first_fish');
          if (state.shellsCollected >= 5) unlockAchievement('shell_hunter');
          if (state.lanternsLaunched >= 1) unlockAchievement('sky_wish');
          if (state.chestOpened) unlockAchievement('treasure');
          if (whaleState.whispered) unlockAchievement('whale_friend');

          for (let i = skyLanterns.length - 1; i >= 0; i--) {
            const sl = skyLanterns[i];
            sl.age += dt;
            sl.group.position.y += (1.15 + Math.sin(elapsed + i) * 0.15) * dt;
            sl.group.position.x += sl.driftX * dt;
            sl.group.position.z += sl.driftZ * dt;
            sl.group.rotation.y += dt * 0.4;
            if (sl.age > 36) {
              scene.remove(sl.group);
              skyLanterns.splice(i, 1);
            }
          }
          // Arrival only. Waiting on the island through the daily reset is not a return trip.
          const onSky=state.grounded && !state.balloonRiding && !state.gliding && !state.inHouse &&
            state.pos.y>=SKY_ISLAND_Y-.1 && aboveSkyIsland(state.pos.x,state.pos.y,state.pos.z);
          if (onSky && !onSkyIsland) recordWish('sky');
          onSkyIsland=onSky;
          let stampsOwned=0;
          for (let i = 0; i < ISLAND_STAMPS.length; i++) {
            const st = ISLAND_STAMPS[i];
            if (!state.stampsLog[st.id] && Math.hypot(state.pos.x - st.x, state.pos.z - st.z) < st.r && (st.id !== 'skyisland' || onSky)) {
              state.stampsLog[st.id] = true;
              saveJournalProgress();
              audio.playShardCollect(2);
              state.whisperTitle = `${st.icon} 發現新景點・${st.name}`;
              state.whisperText = `「${st.poem}」（已蓋下旅人手冊印章）`;
              state.whisperTimer = 5.5;
              showToast(`${st.icon} 抵達「${st.name}」！已收錄旅人手冊印章`, 3200);
            }
            if (state.stampsLog[st.id]) stampsOwned++;
          }
          if (stampsOwned>=6 && !state.achievements.world_traveler) unlockAchievement('world_traveler');

          // V40: Strict mutual exclusion between #toast and #lore-banner (never overlap!)
          const prevWhisperTimer = state.whisperTimer;
          if (!toastActive && state.whisperTimer > 0) state.whisperTimer -= dt;
          if (prevWhisperTimer > 0 && state.whisperTimer <= 0) pumpToastQueue();
          let activeLore = null;
          for (let i = 0; i < loreTablets.length; i++) {
            const lt = loreTablets[i];
            if (Math.hypot(state.pos.x - lt.x, state.pos.z - lt.z) < 3.8) {
              activeLore = lt;
              break;
            }
          }
          if (!toastActive && state.whisperTimer > 0 && !document.body.classList.contains('photo-mode')) {
            hudText(loreTitleEl,state.whisperTitle);
            hudText(loreTextEl,state.whisperText);
            loreBannerEl.classList.add('show');
          } else if (!toastActive && activeLore && !document.body.classList.contains('photo-mode')) {
            hudText(loreTitleEl,activeLore.title);
            hudText(loreTextEl,activeLore.text);
            loreBannerEl.classList.add('show');
          } else {
            loreBannerEl.classList.remove('show');
          }

          if (state.inWater && !state.wasInWater){audio.playSplash();islandPost.mark('swim')}
          waterMotion.tick(elapsed,dt,horizSpeed,inPool);
          state.wasInWater=state.inWater;

          // V28: Dynamic Sand & Meadow Footprints (pooled, zero-GC)
          if (state.grounded && !state.inWater && !state.inHouse && !state.ferrisRiding && !state.balloonRiding && !state.sailing && !state.sittingSpot && !state.trainRiding && horizSpeed > 1.1) {
            state.footprintTimer -= dt;
            if (state.footprintTimer <= 0) {
              state.footprintSide *= -1;
              const sideOff = 0.17 * state.footprintSide;
              const fx = state.pos.x + Math.cos(state.facing) * sideOff;
              const fz = state.pos.z - Math.sin(state.facing) * sideOff;
              spawnFootprint(fx, state.pos.y, fz, state.facing, state.pos.y < 2.25);
              state.footprintTimer = 0.27;
            }
          }

          // V28: Glider 3D Wind-Streak Ribbons
          if (state.gliding) {
            state.windStreakTimer -= dt;
            if (state.windStreakTimer <= 0) {
              const fwdX = Math.sin(state.facing);
              const fwdZ = Math.cos(state.facing);
              const side = (Math.random() - 0.5) * 5.2;
              const upOff = (Math.random() - 0.3) * 2.8;
              const origin = new THREE.Vector3(
                state.pos.x + fwdX * 3.8 + Math.cos(state.facing) * side,
                state.pos.y + 1.4 + upOff,
                state.pos.z + fwdZ * 3.8 - Math.sin(state.facing) * side
              );
              spawnWindStreak(origin, fwdX, fwdZ, windCharmActive() || inUpdraft);
              state.windStreakTimer = 0.085;
            }
          }

          if (state.grounded && isSprinting && horizSpeed > 6.5) {
            state.dustTimer -= dt;
            if (state.dustTimer <= 0) {
              spawnParticle(
                particlePoint.set(state.pos.x, state.pos.y + 0.16, state.pos.z),
                particleVelocity.set((Math.random() - 0.5) * 1.2, 0.9 + Math.random() * 0.7, (Math.random() - 0.5) * 1.2),
                0xebd3ac, 0.48, 0.45
              );
              // Crisp white sprint wind-streak trailing behind
              spawnParticle(
                particlePoint.set(state.pos.x - Math.sin(state.facing) * 0.6 + (Math.random() - 0.5) * 0.7, state.pos.y + 0.9 + Math.random() * 0.4, state.pos.z - Math.cos(state.facing) * 0.6),
                particleVelocity.set(-Math.sin(state.facing) * 2.5, 0.1, -Math.cos(state.facing) * 2.5),
                0xfff8eb, 0.36, 0.32
              );
              state.dustTimer = 0.08;
            }
          }

          if (state.gliding) {
            state.trailTimer -= dt;
            if (state.trailTimer <= 0) {
              const rx = Math.cos(state.facing) * 1.45;
              const rz = -Math.sin(state.facing) * 1.45;
              spawnParticle(
                particlePoint.set(state.pos.x - rx, state.pos.y + 2.1, state.pos.z - rz),
                particleVelocity.set(0, -0.2, 0), 0xfff3d6, 0.34, 0.55
              );
              spawnParticle(
                particlePoint.set(state.pos.x + rx, state.pos.y + 2.1, state.pos.z + rz),
                particleVelocity.set(0, -0.2, 0), 0xfff3d6, 0.34, 0.55
              );
              if (windCharmActive()) {
                spawnParticle(
                  particlePoint.set(state.pos.x + (Math.random() - 0.5) * 1.6, state.pos.y + 1.85, state.pos.z + (Math.random() - 0.5) * 1.6),
                  particleVelocity.set(0, -0.35, 0), 0xffd166, 0.44, 0.72
                );
              }
              state.trailTimer = windCharmActive() ? 0.045 : 0.06;
            }
          }

          // V4 Sky Glide Ring Challenge Update
          if (glideChallenge.resetTimer > 0) {
            glideChallenge.resetTimer -= dt;
            if (glideChallenge.resetTimer <= 0) {
              glideRings.forEach((gr, i) => {
                gr.passed = false;
                gr.mat.color.setHex(i === 0 ? 0x7ef9ff : 0xffd166);
                gr.mat.emissive.setHex(i === 0 ? 0x26c6da : 0xff9f1c);
                gr.mat.opacity = 0.88;
              });
              glideChallenge.nextIdx = 0;
              glideHudEl.classList.remove('show');
            }
          } else {
            if (glideChallenge.active) {
              glideChallenge.timer += dt;
              hudText(glideTimeTextEl,`${glideChallenge.timer.toFixed(1)}s`);
              if (state.grounded && glideChallenge.timer > 2.0) {
                glideChallenge.active = false;
                glideChallenge.resetTimer = 1.5;
                showToast('滑翔挑戰中斷，回到山頂第一環可再試！', 2200);
              }
            }
            const nextRing = glideRings[glideChallenge.nextIdx];
            if (nextRing && !nextRing.passed) {
              const dr = Math.hypot(state.pos.x - nextRing.x, (state.pos.y + 1.0) - nextRing.y, state.pos.z - nextRing.z);
              if (dr < 4.2) {
                nextRing.passed = true;
                islandPost.mark('ring');
                nextRing.mat.opacity = 0.18;
                if (glideChallenge.nextIdx === 0) {
                  glideChallenge.active = true;
                  glideChallenge.timer = 0;
                  glideHudEl.classList.add('show');
                }
                // Give exhilarating glide speed & slight lift boost!
                state.vel.x *= 1.18;
                state.vel.z *= 1.18;
                state.vel.y = Math.max(state.vel.y, 2.2);
                spawnBurst(new THREE.Vector3(nextRing.x, nextRing.y, nextRing.z), 0x7ef9ff, 14, 4.5);

                const isLast = glideChallenge.nextIdx === glideRings.length - 1;
                audio.playRingPass(glideChallenge.nextIdx, isLast);
                glideChallenge.nextIdx++;
                glideRingsTextEl.textContent = `⭕ ${glideChallenge.nextIdx} / ${glideRings.length}`;

                if (isLast) {
                  glideChallenge.active = false;
                  const tStr = glideChallenge.timer.toFixed(1);
                  let bestMsg = '';
                  if (glideChallenge.bestTime === null || glideChallenge.timer < glideChallenge.bestTime) {
                    glideChallenge.bestTime = glideChallenge.timer;
                    try { trialStorage.setItem('sunset_island_best_glide', String(glideChallenge.bestTime)); } catch (e) {}
                    bestMsg = '（新紀錄！）';
                  }
                  showToast(`🏆 滑翔穿環完成！成績 ${tStr} 秒${bestMsg}`, 3800);
                  glideChallenge.resetTimer = 4.0;
                } else {
                  const upcoming = glideRings[glideChallenge.nextIdx];
                  upcoming.mat.color.setHex(0x7ef9ff);
                  upcoming.mat.emissive.setHex(0x26c6da);
                }
              }
            }
          }

          // Update Compass
          updateCompass();
        } else {
          // Gentle scenic orbit + Ferris wheel spin on title screen
          turnWheel(dt);
          state.camYaw = elapsed * 0.14;
        }

        // Update Player Transform + True Forward-Aligned Horizontal Swimming Posture (YXZ order)
        const speedMag = Math.hypot(state.vel.x, state.vel.z);

        playerGroup.position.copy(state.pos);
        // Idle shoe soles extend ~0.027 below the animated root.
        if (!littleGirl && glbProtagonist.wrap.visible && state.grounded && !state.inWater && !state.sittingSpot &&
            !state.ferrisRiding && !state.trainRiding && !state.sailing && !state.balloonRiding && state.emote!=='sit')
          playerGroup.position.y += .03;
        if (state.inWater) {
          // Keep head & shoulders cleanly above water while swimming horizontally
          playerGroup.position.y = (Villa.swimming(state.pos)?5.98:WATER_LEVEL) - (speedMag > 0.7 ? 0.46 : 0.72) + Math.sin(elapsed * 3.5) * 0.05;
        } else if ((state.sittingSpot && !state.sittingSpot.parade) || state.ferrisRiding || state.sailing) {
          // Lower hips flush onto bench/gondola/boat seat so legs hang naturally over the edge
          playerGroup.position.y = state.pos.y - 0.36;
          playerGroup.position.x += Math.sin(state.facing) * 0.08;
          playerGroup.position.z += Math.cos(state.facing) * 0.08;
        }
        playerGroup.rotation.y = state.facing;
        const turnLean = state.gliding ? Math.sin(elapsed * 2.5) * 0.04 : 0;
        const targetPitch = state.inWater
          ? (speedMag > 0.7 ? (littleGirl ? .93 : 1.14) : 0.20)
          : state.sittingSpot && !state.sittingSpot.parade
            ? -0.06
            : 0;
        playerGroup.rotation.x += (targetPitch - playerGroup.rotation.x) * Math.min(1, dt * 9);
        playerGroup.rotation.z += (turnLean - playerGroup.rotation.z) * Math.min(1, dt * 8);

        if(state.trainRiding){
          // A jump or landing just before boarding must not lift the seated rig.
          state.squashY=state.squashXZ=1;
          IslandRail.seatRider(window.__trainCarriage,playerGroup);
        }else if(StarRides.active?.ride===CoastRide.ride||StarRides.active?.ride===Carousel.ride||StarRides.active?.ride===DolphinRide.ride||
          StarRides.active?.ride.id==='pirate'||StarRides.active?.ride.id==='jelly'){
          state.squashY=state.squashXZ=1;
          CoastRide.seatHero(StarRides.active.ride.model,playerGroup);
        }else if(state.sittingSpot?.friend){
          state.squashY=state.squashXZ=1;
          IslandRail.seatRider(state.sittingSpot,playerGroup);
        }else if(state.sittingSpot?.station)playerGroup.rotation.set(0,state.facing,0,'YXZ');

        // V28: Elastic Squash-and-Stretch recovery on traveler
        state.squashY += (1.0 - state.squashY) * Math.min(1, dt * 13);
        state.squashXZ += (1.0 - state.squashXZ) * Math.min(1, dt * 13);
        playerGroup.scale.set(state.squashXZ, state.squashY, state.squashXZ);
        if(state.started){VillaLife.tick(elapsed,dt);islandFamily.update(elapsed,dt);VillaLife.pose(elapsed,dt);familyRig.update(elapsed,dt)}
        if(state.started)DreamMarket.tick(elapsed,dt);
        WishArt.lighting(state.currentSkyMix);
        if(islandTraveller.live)islandTraveller.live.tick(elapsed,dt);
        if(littleGirl&&state.started)GirlFace.tick(littleGirl,elapsed,dt,!!islandTraveller.live);

        // V28: Update Pooled Footprints, Glider Wind Streaks & Ambient Sunset Breeze Motes
        for (let i = 0; i < footprintPool.length; i++) {
          const fp = footprintPool[i];
          if (fp.life > 0) {
            fp.life -= dt;
            if (fp.life <= 0) {
              fp.mesh.visible = false;
            } else {
              fp.mat.opacity = Math.min(fp.mat.opacity, (fp.life / fp.maxLife) * 0.52);
            }
          }
        }
        for (let i = 0; i < windStreakPool.length; i++) {
          const ws = windStreakPool[i];
          if (ws.life > 0) {
            ws.life -= dt;
            if (ws.life <= 0) {
              ws.mesh.visible = false;
            } else {
              ws.mesh.position.addScaledVector(ws.vel, dt);
              ws.mat.opacity = (ws.life / ws.maxLife) * 0.62;
            }
          }
        }
        for (let i = 0; i < breezeMotes.length; i++) {
          const bm = breezeMotes[i];
          bm.mesh.visible = !state.inHouse;
          if (!state.inHouse) {
            bm.offX += dt * (1.25 * bm.speed);
            bm.offZ += dt * (0.45 * bm.speed);
            if (bm.offX > 16) bm.offX -= 32;
            if (bm.offZ > 16) bm.offZ -= 32;
            bm.mesh.position.set(
              state.pos.x + bm.offX,
              Math.max(WATER_LEVEL + 0.5, state.pos.y + bm.offY - 2.2 + Math.sin(elapsed * 1.4 + bm.phase) * 0.65),
              state.pos.z + bm.offZ
            );
            bm.mesh.rotation.set(elapsed * 1.1 + bm.phase, elapsed * 1.6 + bm.phase, elapsed * 0.8);
          }
        }

        // V28: Dynamic Gliding FOV Expansion (exhilarating wind rush!)
        const baseFov = camera.aspect >= 1.2 ? 54 : camera.aspect < 0.75 ? 62 : 58;
        const glideBoost = state.gliding ? (windCharmActive() ? 10.5 : 8.2) : 0;
        const targetFov = baseFov + glideBoost;
        // Optical zoom leaves the orbit, terrain clearance and room walls alone.
        // Compose it with the glide FOV and update the projection at most once.
        const paradeView=StarRides.active?.ride.id==='parade';
        const jellyView=StarRides.active?.ride.id==='jelly'||JellyRide.picking();
        const targetZoom = islandFete.active ? camera.zoom : state.cinematicTimer > 0 ? 1 :
          paradeView?ParadeView.zoom(StarRides.active,camera.aspect):
          jellyView||StarRides.active?.ride.id==='pirate'||PirateRide.picking()?Math.min(1,2*camera.aspect):
          StarRides.active?.ride===DolphinRide.ride||DolphinRide.picking()?DolphinRide.zoom(camera.aspect,StarRides.active):Carousel.zoom(camera.aspect);
        const changingFov = Math.abs(camera.fov - targetFov) > .08;
        if (changingFov || camera.zoom !== targetZoom) {
          if (changingFov) camera.fov += (targetFov - camera.fov) * (1-Math.exp(-dt*5.45));
          const dz = targetZoom - camera.zoom;
          camera.zoom = Math.abs(dz) < .0005 ? targetZoom : camera.zoom + dz * (1 - Math.exp(-dt * 21));
          camera.updateProjectionMatrix();
        }

        // Animate Updraft Rings
        updrafts.forEach((u) => {
          u.rings.forEach((ring, ri) => {
            const prog = ((elapsed * 0.42 + ri / u.rings.length + u.phase * 0.17) % 1);
            ring.position.y = prog * u.height;
            const s = 0.65 + Math.sin(prog * Math.PI) * 0.65;
            ring.scale.set(s, s, s);
          });
        });

        // Update Soft Contact Shadow under Player
        const useFeet=state.grounded && !state.sittingSpot && !state.sailing && !state.trainRiding && !state.ferrisRiding && !state.balloonRiding;
        const shadowY = Math.max(WATER_LEVEL + 0.04, (useFeet?state.pos.y:getWalkableHeight(state.pos.x,state.pos.z,state.pos.y,true)) + 0.06);
        const altAboveGround = Math.max(0, state.pos.y - shadowY);
        playerShadow.position.set(state.pos.x, shadowY, state.pos.z);
        const shadowScale = Math.max(0.35, 1.0 - altAboveGround * 0.055);
        playerShadow.scale.setScalar(shadowScale);
        playerShadow.material.opacity = Math.max(0.12, 0.72 - altAboveGround * 0.045);

        // Update Smooth Continuous Silk Red Scarf Ribbon (anchored to actual neck collar in world space!)
        // r128 getWorldPosition updates the anchor and its ancestors.
        // The rest of the character tree updates once at render time.
        const neckPos = scarfAnchor30;
        if (glbProtagonist.ready && (glbProtagonist.bones.neck || glbProtagonist.bones.spine2)) {
          (glbProtagonist.bones.neck || glbProtagonist.bones.spine2).getWorldPosition(neckPos);
          neckPos.y -= 0.04;
        } else {
          scarfCollar.getWorldPosition(neckPos);
        }
        neckPos.x -= Math.sin(state.facing) * 0.16;
        neckPos.z -= Math.cos(state.facing) * 0.16;
        if (state.inWater) neckPos.y = Math.max(WATER_LEVEL + 0.06, neckPos.y);
        if (scarfNodes[0].distanceToSquared(neckPos) > 4.0) {
          for (let i = 0; i < SCARF_NODES; i++) scarfNodes[i].set(neckPos.x, neckPos.y - i * 0.1, neckPos.z);
        }
        scarfNodes[0].copy(neckPos);
        const windAmp = state.gliding ? 0.5 : state.inWater ? 0.12 : 0.22;
        const sideDirX = Math.cos(state.facing);
        const sideDirZ = -Math.sin(state.facing);
        const scarfSpeed = Math.min(1, Math.hypot(state.vel.x, state.vel.z) / 7.5);
        const scarfBack = state.gliding ? 1.6 : 0.42 + scarfSpeed * 1.5;
        const scarfDown = state.gliding ? 0.35 : 1.0 - scarfSpeed * 0.45;
        const SCARF_SEG = 0.105;
        const scarfFloor = state.pos.y + 0.06;
        const segDir = scarfStep30;
        for (let i = 1; i < SCARF_NODES; i++) {
          const k = i / SCARF_NODES;
          const flutter = Math.sin(elapsed * 7.4 - i * 0.68) * windAmp * k * (0.35 + scarfSpeed);
          segDir.set(
            -Math.sin(state.facing) * scarfBack + sideDirX * flutter,
            -scarfDown + Math.cos(elapsed * 5.6 - i * 0.7) * 0.08 * k,
            -Math.cos(state.facing) * scarfBack + sideDirZ * flutter
          ).normalize();
          const target = segDir.multiplyScalar(SCARF_SEG).add(scarfNodes[i - 1]);
          scarfNodes[i].lerp(target, Math.min(1, dt * (16 - i * 0.9)));
          segDir.subVectors(scarfNodes[i], scarfNodes[i - 1]);
          const len = segDir.length();
          if (len > 1e-5) scarfNodes[i].copy(scarfNodes[i - 1]).addScaledVector(segDir, SCARF_SEG / len);
          const node=scarfNodes[i];
          if (node.y < scarfFloor) node.y = scarfFloor;
          // The uphill edge can be considerably higher than the player's
          // feet. Sample the two edges on the rendered terrain triangles.
          if (scarfRibbon.visible && !state.inWater && !state.gliding && node.y<scarfFloor+.72) {
            const half=.085*(1-k*.35), ex=sideDirX*half, ez=sideDirZ*half;
            const ground=Math.max(treeGround(node.x-ex,node.z-ez),treeGround(node.x+ex,node.z+ez))+.027;
            if(node.y<ground){
              node.y=ground;
              const prev=scarfNodes[i-1],d=node.distanceTo(prev);
              if(d>SCARF_SEG)node.lerp(prev,1-SCARF_SEG/d)
            }
          }
          if (state.inWater && scarfNodes[i].y < WATER_LEVEL + 0.05) scarfNodes[i].y = WATER_LEVEL + 0.05;
        }
        const sPos = scarfGeo.attributes.position;
        for (let i = 0; i < SCARF_NODES; i++) {
          const n = scarfNodes[i];
          const halfW = 0.085 * (1 - (i / SCARF_NODES) * 0.35);
          sPos.setXYZ(i * 2,     n.x - sideDirX * halfW, n.y, n.z - sideDirZ * halfW);
          sPos.setXYZ(i * 2 + 1, n.x + sideDirX * halfW, n.y, n.z + sideDirZ * halfW);
        }
        sPos.needsUpdate = true;
        scarfGeo.computeVertexNormals();

        // Animate V4 FX Particles & Expanding Rings
        for (let i = fxParticles.length - 1; i >= 0; i--) {
          const p = fxParticles[i];
          p.life -= dt;
          if (p.life <= 0) {
            reclaimParticle(p);
            fxParticles.splice(i, 1);
            continue;
          }
          p.sprite.position.addScaledVector(p.vel, dt);
          p.vel.y -= 2.6 * dt;
          const ratio = p.life / p.maxLife;
          p.sprite.material.opacity = ratio * 0.9;
          p.sprite.scale.setScalar(p.size * (0.4 + ratio * 0.6));
        }

        for (let i = fxRings.length - 1; i >= 0; i--) {
          const r = fxRings[i];
          r.life -= dt;
          if (r.life <= 0) {
            retireRing(r.mesh);
            fxRings.splice(i, 1);
            continue;
          }
          const t = 1 - r.life / r.maxLife;
          r.mesh.scale.setScalar(r.startScale + (r.endScale - r.startScale) * t);
          r.mesh.material.opacity = (1 - t) * 0.72;
        }

        // Animate Sky Glide Rings pulse
        glideRings.forEach((gr, idx) => {
          if (!gr.passed) {
            gr.mesh.scale.setScalar(1 + Math.sin(elapsed * 2.8 + idx) * 0.04);
          }
        });

        // Animate Hopping Island Rabbits (Friendly after petting!)
        let bestAnimal = null;
        IslandFriends.tick(dt);
        PetalVisit.leave(dt);
        let bestAnimalDist = 4.2;

        if (measure) mark = performance.now();
        rabbits.forEach((rb) => {
          if(rb.islandFriend?.pose(dt))return;
          const distToPlayer = Math.hypot(rb.x - state.pos.x, rb.z - state.pos.z);
          if (distToPlayer < bestAnimalDist) {
            bestAnimalDist = distToPlayer;
            bestAnimal = { species: 'rabbit', label: '🐾 撫摸小白兔', obj: rb };
          }

          if (rb.happyTimer > 0) rb.happyTimer -= dt;
          if (!rb.befriended) {
            if (distToPlayer < 4.5 && !state.grounded) rb.fleeing = true;
            else if (distToPlayer < 3.2) {
              rb.fleeing = true;
              rb.yaw = Math.atan2(rb.x - state.pos.x, rb.z - state.pos.z);
            } else if (distToPlayer > 7.5) {
              rb.fleeing = false;
            }
          } else {
            rb.fleeing = false;
          }

          rb.hopTimer -= dt;
          const charmFood = !!(state.activeBuff && state.activeBuff.until > Date.now() && (state.activeBuff.type === 'charm' || state.activeBuff.type === 'all'));
          const followPlayer = ((rb.snackFollowing || charmFood) && distToPlayer > 2.4 && distToPlayer < (rb.snackFollowing ? 28.0 : 14.0) && !state.inWater && !state.sailing) || (rb.befriended && distToPlayer > 2.6 && distToPlayer < 12.0);
          if (rb.fleeing || followPlayer || rb.hopTimer <= 0 || rb.happyTimer > 0) {
            if (followPlayer) {
              rb.yaw = Math.atan2(state.pos.x - rb.x, state.pos.z - rb.z);
            } else if (!rb.fleeing && rb.hopPhase <= 0 && rb.happyTimer <= 0) {
              const toHome = Math.hypot(rb.homeX - rb.x, rb.homeZ - rb.z);
              rb.yaw = toHome > 8 ? Math.atan2(rb.homeX - rb.x, rb.homeZ - rb.z) : rb.yaw + (Math.random() - 0.5) * 1.8;
              rb.hopTimer = 1.6 + Math.random() * 2.2;
            }
            const spd = rb.happyTimer > 0 ? 0.5 : rb.fleeing ? 3.8 : followPlayer ? 3.4 : 1.7;
            walkTrail7(rb,spd*dt,1.8);
            rb.hopPhase = (rb.hopPhase + dt * (rb.happyTimer > 0 ? 12 : rb.fleeing ? 10 : 6)) % Math.PI;
          } else {
            rb.hopPhase *= 0.85;
          }
          const gy = treeGround(rb.x, rb.z);
          rb.group.position.set(rb.x, gy + Math.sin(rb.hopPhase) * (rb.happyTimer > 0 ? 0.52 : 0.38), rb.z);
          turnTrail7(rb,dt);
          // Expressive standing-up & ear-wiggle when petted + subtle idle breathing
          const standPitch = rb.happyTimer > 0 ? -0.42 : Math.sin(rb.hopPhase) * -0.18;
          rb.bodyG.rotation.x += (standPitch - rb.bodyG.rotation.x) * Math.min(1, dt * 10);
          rb.bodyG.scale.y = 1 + Math.sin(elapsed * 4 + rb.homeX) * 0.03;
          const earWiggle = rb.happyTimer > 0 ? Math.sin(elapsed * 18) * 0.28 : Math.sin(elapsed * 3.5 + rb.homeZ) * 0.06;
          rb.earL.rotation.z = 0.16 + earWiggle;
          rb.earR.rotation.z = -0.16 - earWiggle;
        });

        // V6: Animate Orange Island Foxes (Guide toward nearest shard when petted!)
        foxes.forEach((fx) => {
          if(fx.islandFriend?.pose(dt))return;
          const distToPlayer = Math.hypot(fx.x - state.pos.x, fx.z - state.pos.z);
          if (distToPlayer < bestAnimalDist) {
            bestAnimalDist = distToPlayer;
            bestAnimal = { species: 'fox', label: '🦊 撫摸小狐狸', obj: fx };
          }
          if (fx.happyTimer > 0) fx.happyTimer -= dt;
          const foxFollow = fx.snackFollowing && fx.guideTimer <= 0 && distToPlayer > 2.7 && distToPlayer < 28.0 && !state.inWater && !state.sailing;
          if (foxFollow) {
            fx.yaw = Math.atan2(state.pos.x - fx.x, state.pos.z - fx.z);
            walkTrail7(fx,4.4*dt,1.2);
          } else if (fx.guideTimer > 0) {
            fx.guideTimer -= dt;
            // Find nearest uncollected shard (or lighthouse)
            let gx = LIGHTHOUSE_POS.x, gz = LIGHTHOUSE_POS.z, minD = Infinity;
            shards.forEach((s) => {
              if (!s.collected) {
                const sd = Math.hypot(s.x - fx.x, s.z - fx.z);
                if (sd < minD) { minD = sd; gx = s.x; gz = s.z; }
              }
            });
            fx.yaw = Math.atan2(gx - fx.x, gz - fx.z);
            if(distToPlayer<12)walkTrail7(fx,4.2*dt,1.6);
          } else {
            fx.wanderTimer -= dt;
            if (fx.wanderTimer <= 0) {
              const toHome = Math.hypot(fx.homeX - fx.x, fx.homeZ - fx.z);
              fx.yaw = toHome > 10 ? Math.atan2(fx.homeX - fx.x, fx.homeZ - fx.z) : fx.yaw + (Math.random() - 0.5) * 2.0;
              fx.wanderTimer = 2.0 + Math.random() * 2.5;
            }
            walkTrail7(fx,1.4*dt,1.8);
          }
          const fy = treeGround(fx.x, fx.z);
          const foxMoving = foxFollow || fx.guideTimer > 0 || fx.wanderTimer < 1.8;
          if (foxMoving && fx.happyTimer <= 0) {
            fx.gaitPhase += dt * (fx.guideTimer > 0 ? 14 : 8);
          }
          const stride = (foxMoving && fx.happyTimer <= 0) ? Math.sin(fx.gaitPhase) * 0.55 : 0;
          fx.legs[0].rotation.x = stride;
          fx.legs[3].rotation.x = stride;
          fx.legs[1].rotation.x = -stride;
          fx.legs[2].rotation.x = -stride;

          // Sit & look up happily when petted, otherwise trot with gentle bob & breathing
          const sitPitch = fx.happyTimer > 0 ? -0.34 : 0;
          fx.bodyG.rotation.x += (sitPitch - fx.bodyG.rotation.x) * Math.min(1, dt * 8);
          fx.bodyG.scale.y = 1 + Math.sin(elapsed * 3.6 + fx.homeX) * 0.025;
          const bob = (foxMoving && fx.happyTimer <= 0) ? Math.abs(Math.sin(fx.gaitPhase)) * 0.08 : 0;
          fx.group.position.set(fx.x, fy + bob, fx.z);
          turnTrail7(fx,dt);
          fx.tail.rotation.y = Math.sin(elapsed * (fx.befriended || fx.happyTimer > 0 ? 13 : 4)) * 0.52;
          fx.head.rotation.z = fx.happyTimer > 0 ? Math.sin(elapsed * 7) * 0.24 : 0;
          fx.head.rotation.y = !foxMoving ? Math.sin(elapsed * 1.4 + fx.homeZ) * 0.28 : 0;
        });

        // V6: Animate Gentle Island Deer (Graze + Follow player after befriending)
        deers.forEach((dr) => {
          if(dr.islandFriend?.pose(dt))return;
          const distToPlayer = Math.hypot(dr.x - state.pos.x, dr.z - state.pos.z);
          if (distToPlayer < bestAnimalDist + 0.5) {
            bestAnimalDist = distToPlayer;
            bestAnimal = { species: 'deer', label: '🦌 撫摸小鹿', obj: dr };
          }
          if (dr.happyTimer > 0) dr.happyTimer -= dt;
          const follow = (dr.snackFollowing && distToPlayer > 3.0 && distToPlayer < 30.0 && !state.inWater && !state.sailing) || (dr.befriended && distToPlayer > 3.2 && distToPlayer < 16.0);
          if (!dr.befriended && !follow && distToPlayer < 2.4 && dr.happyTimer <= 0 && !state.inHouse && state.vel.length() > 3) {
            dr.yaw = Math.atan2(dr.x-state.pos.x,dr.z-state.pos.z);
            dr.wanderTimer = 1.2;
            walkTrail7(dr,3*dt,1.8);
          } else if (follow) {
            dr.yaw = Math.atan2(state.pos.x - dr.x, state.pos.z - dr.z);
            walkTrail7(dr,3.8*dt,1.7);
            dr.neck.rotation.x += (0 - dr.neck.rotation.x) * Math.min(1, dt * 6);
          } else {
            dr.wanderTimer -= dt;
            if (dr.wanderTimer <= 0) {
              const toHome = Math.hypot(dr.homeX - dr.x, dr.homeZ - dr.z);
              dr.yaw = toHome > 10 ? Math.atan2(dr.homeX - dr.x, dr.homeZ - dr.z) : dr.yaw + (Math.random() - 0.5) * 1.6;
              dr.wanderTimer = 3.0 + Math.random() * 3.0;
            }
            const grazing = dr.wanderTimer > 1.6 && dr.happyTimer <= 0;
            if (!grazing) {
              walkTrail7(dr,1.1*dt,1.8);
            }
            const targetPitch = grazing ? 0.85 + Math.sin(elapsed * 3.5) * 0.1 : 0;
            dr.neck.rotation.x += (targetPitch - dr.neck.rotation.x) * Math.min(1, dt * 4);
          }
          const dy = treeGround(dr.x, dr.z);
          const deerMoving = follow || (dr.wanderTimer <= 1.6 && dr.happyTimer <= 0);
          if (deerMoving) {
            dr.gaitPhase += dt * (follow ? 10 : 5.5);
          }
          const dStride = deerMoving ? Math.sin(dr.gaitPhase) * 0.45 : 0;
          dr.legs[0].rotation.x = dStride;
          dr.legs[3].rotation.x = dStride;
          dr.legs[1].rotation.x = -dStride;
          dr.legs[2].rotation.x = -dStride;

          // Gentle nuzzle & antler nod when petted + subtle breathing
          if (dr.happyTimer > 0) {
            dr.neck.rotation.x += (0.35 - dr.neck.rotation.x) * Math.min(1, dt * 7);
            dr.head.rotation.z = Math.sin(elapsed * 7) * 0.22;
          } else {
            dr.head.rotation.z *= 0.85;
            dr.head.rotation.y = !deerMoving ? Math.sin(elapsed * 1.1 + dr.homeX) * 0.26 : 0;
          }
          dr.bodyG.scale.y = 1 + Math.sin(elapsed * 2.8 + dr.homeZ) * 0.02;
          const walkBob = deerMoving ? Math.abs(Math.sin(dr.gaitPhase)) * 0.07 : 0;
          dr.group.position.set(dr.x, dy + walkBob, dr.z);
          turnTrail7(dr,dt);
        });

        // V6: Animate Scuttling Beach Crabs
        crabs.forEach((cr) => {
          if(cr.islandFriend?.pose(dt))return;
          const distToPlayer = Math.hypot(cr.x - state.pos.x, cr.z - state.pos.z);
          if (distToPlayer < bestAnimalDist) {
            bestAnimalDist = distToPlayer;
            bestAnimal = { species: 'crab', label: '🦀 互動小螃蟹', obj: cr };
          }
          if (cr.happyTimer > 0) cr.happyTimer -= dt;
          const alert = distToPlayer < 4.8;
          const spd = alert ? 2.6 : 0.85;
          const beforeX=cr.x;
          scuttle7(cr,spd*dt);
          const cy = Math.max(WATER_LEVEL + 0.05, treeGround(cr.x, cr.z));
          cr.group.position.set(cr.x, cy, cr.z);
          const travel=Math.abs(cr.x-beforeX);
          cr.rig.update({time:elapsed,dt,phase:cr.phase,dir:cr.dir,travel,
            speed:travel/Math.max(.001,dt),happy:alert||cr.happyTimer>0?1:0,
            ground:treeGround,x:cr.x,z:cr.z});
        });

        // V11: Animate Swirling Blossom Petals over West Ruins Plaza
        for (let i = 0; i < blossomPetals.length; i++) {
          const bp = blossomPetals[i];
          bp.y -= bp.speedY * dt;
          if (bp.y < RUINS_Y + 0.15) {
            bp.y = RUINS_Y + 6.4 + Math.random() * 1.4;
          }
          const ph = elapsed * 1.15 + bp.phase;
          bp.mesh.position.set(
            bp.baseX + Math.sin(ph) * bp.swirlR,
            bp.y,
            bp.baseZ + Math.cos(ph * 0.85) * bp.swirlR
          );
          bp.mesh.rotation.set(ph * 1.3, ph * 0.9, Math.sin(ph) * 0.7);
        }

        PetalVisit.gust();

        // V11: Animate West Blossom Ruins Shrine Cats
        cats.forEach((ct) => {
          const distToPlayer = Math.hypot(ct.x - state.pos.x, ct.z - state.pos.z);
          const visiting=ct===CalicoVisit.cat?CalicoVisit.control(dt):ct.islandFriend?.pose(dt);
          if (!visiting && distToPlayer < bestAnimalDist) {
            bestAnimalDist = distToPlayer;
            bestAnimal = { species: 'cat', label: '🐱 撫摸遺跡花貓', obj: ct };
          }
          if (ct.happyTimer > 0) ct.happyTimer -= dt;
          if(!visiting){
            ct.wanderTimer -= dt;
            if (ct.wanderTimer <= 0) {
              const toHome = Math.hypot(ct.homeX - ct.x, ct.homeZ - ct.z);
              ct.yaw = toHome > (ct.walkSurface?2.8:5.5) ? Math.atan2(ct.homeX - ct.x, ct.homeZ - ct.z) : Math.random() * Math.PI * 2;
              ct.wanderTimer = 2.6 + Math.random() * 3.0;
            }
            const catFollow = ct.snackFollowing && distToPlayer > 2.4 && distToPlayer < 26.0 && !state.inWater && !state.sailing;
            if (catFollow) {
              const toP = Math.atan2(state.pos.x - ct.x, state.pos.z - ct.z);
              ct.yaw += wrapAngle(toP - ct.yaw) * Math.min(1, dt * 6);
              walkTrail7(ct,3.8*dt,1.2);
            } else if (distToPlayer < 4.0) {
              const toP = Math.atan2(state.pos.x - ct.x, state.pos.z - ct.z);
              ct.yaw += wrapAngle(toP - ct.yaw) * Math.min(1, dt * 4);
            } else {
              walkTrail7(ct,.55*dt,1.2);
            }
          }
          const cy = (ct.walkSurface||treeGround)(ct.x,ct.z);
          const hop = ct.happyTimer > 0 ? Math.abs(Math.sin(elapsed * 11)) * 0.32 : 0;
          ct.group.position.set(ct.x, cy + hop, ct.z);
          turnTrail7(ct,dt);
          ct.tailG.rotation.z = Math.sin(elapsed * (ct.happyTimer > 0 ? 10 : 3.2) + ct.homeX) * 0.42;
          ct.headG.rotation.z = Math.sin(elapsed * 1.8 + ct.homeZ) * 0.10;
        });

        // V10: Animate Coral Island Sea Turtles
        turtles.forEach((tu) => {
          if(tu.islandFriend?.pose(dt))return;
          const distToPlayer = Math.hypot(tu.x - state.pos.x, tu.z - state.pos.z);
          if (distToPlayer < bestAnimalDist + 0.3) {
            bestAnimalDist = distToPlayer;
            bestAnimal = { species: 'turtle', label: '🐢 撫摸大海龜', obj: tu };
          }
          if (tu.happyTimer > 0) tu.happyTimer -= dt;
          tu.wanderTimer -= dt;
          if (tu.wanderTimer <= 0) {
            const toHome = Math.hypot(tu.homeX - tu.x, tu.homeZ - tu.z);
            tu.yaw = toHome > 7 ? Math.atan2(tu.homeX - tu.x, tu.homeZ - tu.z) : tu.yaw + (Math.random() - 0.5) * 1.4;
            tu.wanderTimer = 3.0 + Math.random() * 3.0;
          }
          walkTrail7(tu,.55*dt,.35);
          const ty = Math.max(WATER_LEVEL + 0.08, treeGround(tu.x, tu.z));
          tu.group.position.set(tu.x, ty, tu.z);
          turnTrail7(tu,dt);
          const paddle = Math.sin(elapsed * (tu.happyTimer > 0 ? 10 : 3.2)) * 0.35;
          tu.flippers[0].rotation.y = paddle;
          tu.flippers[1].rotation.y = -paddle;
          tu.flippers[2].rotation.y = -paddle * 0.7;
          tu.flippers[3].rotation.y = paddle * 0.7;
          tu.head.rotation.x = tu.happyTimer > 0 ? Math.sin(elapsed * 9) * 0.28 : Math.sin(elapsed * 2) * 0.06;
        });
        if (measure) measure.models += performance.now() - mark;

        // V6: Animate Fluttering Flower Butterflies (Swirl near player!)
        butterflies.forEach((bf) => {
          const dPlayer = Math.hypot(bf.x - state.pos.x, bf.z - state.pos.z);
          if (dPlayer < 5.0 && state.started) {
            const ang = elapsed * 2.4 + bf.phase;
            bf.x += (state.pos.x + Math.cos(ang) * 1.9 - bf.x) * Math.min(1, dt * 2.5);
            bf.z += (state.pos.z + Math.sin(ang) * 1.9 - bf.z) * Math.min(1, dt * 2.5);
            bf.y += (state.pos.y + 1.6 + Math.sin(elapsed * 4 + bf.phase) * 0.4 - bf.y) * Math.min(1, dt * 3);
          } else {
            const tx = bf.homeX + Math.sin(elapsed * 0.7 + bf.phase) * 3.2;
            const tz = bf.homeZ + Math.cos(elapsed * 0.6 + bf.phase) * 3.2;
            const ty = Math.max(2.0, getTerrainHeight(tx, tz)) + 1.15 + Math.sin(elapsed * 2.5 + bf.phase) * 0.35;
            bf.x += (tx - bf.x) * Math.min(1, dt * 1.6);
            bf.z += (tz - bf.z) * Math.min(1, dt * 1.6);
            bf.y += (ty - bf.y) * Math.min(1, dt * 2.0);
          }
          bf.group.position.set(bf.x, bf.y, bf.z);
          bf.group.rotation.y = elapsed * 1.2 + bf.phase;
          bf.update({time:elapsed,phase:bf.phase});
        });

        // Show Pet Interaction Button ONLY when on/near ground (never while flying/gliding/swimming high above!)
        const canPetHeight = bestAnimal
          ? Math.abs(state.pos.y - bestAnimal.obj.group.position.y) < 2.0
          : false;
        // V23.1: 3D Aurora Borealis + Drifting Sky Balloons (Ferris Wheel already rotated before rider sync!)
        auroraUniforms.uTime.value = elapsed;
        const targetAurora = (state.skyMode === 'night' || state.skyMode === 'dusk' || state.weatherMode === 'meteor') ? 0.62 : (state.currentSkyMix > 0.45 ? 0.35 : 0.08);
        auroraUniforms.uOpacity.value += (targetAurora - auroraUniforms.uOpacity.value) * Math.min(1, dt * 1.5);
        for (let i = 0; i < skyBalloons.length; i++) {
          const sb = skyBalloons[i];
          const a = elapsed * sb.speed + sb.phase;
          sb.group.position.set(Math.cos(a) * sb.radius, sb.height + Math.sin(elapsed * 0.7 + i) * 2.4, Math.sin(a) * sb.radius);
          sb.group.rotation.y = -a;
        }

        // V22 Wave B: Hot Air Balloon auto-return when player glides down + idle sway
        if (!state.balloonRiding) {
          if (balloonState.atSky && state.pos.y < 26.0) {
            balloonState.targetY = balloonGroundY;
            balloonState.atSky = false;
          }
          if (Math.abs(balloonState.targetY - balloonState.y) > 0.08) {
            const dyB = balloonState.targetY - balloonState.y;
            balloonState.y += Math.sign(dyB) * Math.min(Math.abs(dyB), (SKY_ISLAND_Y-balloonGroundY)/25*dt);
          } else {
            balloonState.y = balloonState.targetY;
          }
          positionBalloon(balloonState.y,.1+.09*Math.sin(elapsed*1.4));
          hotAirBalloon.rotation.y = Math.sin(elapsed * 0.4) * 0.12;
        }
        for (let i = 0; i < chimeStones.length; i++) {
          const cs = chimeStones[i];
          if (cs.cd > 0) {
            cs.cd -= dt;
            cs.mat.emissiveIntensity = 0.35 + cs.cd * 0.9;
          }
          if (state.started && cs.cd <= 0 && Math.abs(state.pos.y - cs.y) < 2.0 && Math.hypot(state.pos.x - cs.x, state.pos.z - cs.z) < 1.35) {
            cs.cd = 0.85;
            if(cs.y>39)islandPost.mark('stone');
            audio._playTone(cs.freq, 1.35, 'triangle', 0.14, audio.sfxGain, 0.01);
            audio._playTone(cs.freq * 2, 0.9, 'sine', 0.06, audio.sfxGain, 0.01);
            spawnExpandingRing(new THREE.Vector3(cs.x, cs.y + 0.28, cs.z), cs.mat.color.getHex(), 0.4, 2.5, 0.65);
          }
        }
        for (let i = 0; i < jellyfishList.length; i++) {
          const jf = jellyfishList[i];
          const pulse = Math.sin(elapsed * 2.2 + jf.phase);
          const jp=jf.group.position;
          const boatLift=(1-smoothstep(3.9,9,Math.hypot(jp.x-boatState.x,jp.z-boatState.z)))*Math.max(0,9.0-jf.baseY);
          const visitorLift=(1-smoothstep(1.85,4,Math.hypot(jp.x-state.pos.x,jp.z-state.pos.z)))*
            (1-smoothstep(3,5,Math.abs(state.pos.y-jf.baseY)))*Math.max(0,Math.min(2.55,state.pos.y+4.45-jf.baseY));
          jp.y=jf.baseY+pulse*.65+Math.max(boatLift,visitorLift);
          jf.group.scale.set(1.0 + pulse * 0.12, 1.0 - pulse * 0.10, 1.0 + pulse * 0.12);
          jf.group.rotation.y += dt * 0.35;
        }

        // V22 Wave C: Animate Leaping Flying Fish & Colorful Songbirds
        for (let i = 0; i < flyingFishList.length; i++) {
          const ff = flyingFishList[i];
          if(!regionalTick(ff,Math.hypot(ff.cx-state.pos.x,ff.cz-state.pos.z)-ff.rad,elapsed))continue;
          const t = elapsed * 0.85 + ff.phase;
          const fx = ff.cx + Math.cos(t) * ff.rad;
          const fz = ff.cz + Math.sin(t) * ff.rad;
          const arc = Math.sin(t * 3.1);
          const room=swimmingRoom(fx,fz,.65);
          const fy=-.92+room*2.67*smoothstep(-.3,1,arc);
          ff.group.position.set(fx, fy, fz);
          ff.group.rotation.set(-Math.cos(t*3.1)*.45*room,-t,0,'YXZ');
          ff.swim(elapsed,ff.phase,smoothstep(-.26,.48,fy));
        }
        for (let i = 0; i < songbirdsList.length; i++) {
          const sb = songbirdsList[i];
          if(!regionalTick(sb,Math.hypot(sb.cx-state.pos.x,sb.cz-state.pos.z)-sb.rad,elapsed))continue;
          const t = elapsed * 0.65 + sb.phase;
          sb.group.position.set(
            sb.cx + Math.cos(t) * sb.rad,
            sb.cy + Math.sin(elapsed * 1.7 + sb.phase) * 1.6,
            sb.cz + Math.sin(t) * sb.rad
          );
          sb.group.rotation.y = -t;
          sb.fly(elapsed,sb.phase,12);
        }

        // V20 Wave 3: Giant Starlight Ocean Whale + Song + Beach Shell Auto-Collect
        whaleState.angle += dt * 0.042;
        const distToWhale=swimWhale(islandFete.whaleAngle(whaleState.angle));
        const {x:wx,z:wz}=whaleGroup.position;
        if (whaleTailPivot) whaleTailPivot.rotation.x = Math.sin(elapsed * 2.4) * 0.34;
        if (whaleState.songCooldown > 0) whaleState.songCooldown -= dt;
        if (state.started && distToWhale < 68 && whaleState.songCooldown <= 0) {
          whaleState.songCooldown = 18.0;
          audio.playWhaleSong();
          spawnExpandingRing(new THREE.Vector3(wx, WATER_LEVEL + 0.1, wz), 0x9ef0ff, 1.5, 9.5, 1.4);
          if (!whaleState.whispered) {
            whaleState.whispered = true;
            state.whisperTitle = '🐋 遇見外海的「星光大鯨」';
            state.whisperText = '「低沉溫柔的鯨歌在海面迴盪，牠正陪著你在群島的夕陽下緩緩航行…」';
            state.whisperTimer = 6.0;
            showToast('🐋 遇見傳說中的「星光大鯨」！聆聽牠溫柔的鯨歌', 3800);
          }
        }
        for (let i = 0; i < beachShells.length; i++) {
          const sh = beachShells[i];
          if (sh.collected) continue;
          sh.mesh.rotation.y += dt * 0.9;
          sh.mesh.position.y = sh.y + Math.sin(elapsed * 2.5 + sh.phase) * 0.05;
          if (state.started && Math.hypot(sh.x - state.pos.x, sh.z - state.pos.z) < 2.0) {
            sh.collected = true;
            sh.mesh.visible = false;
            state.shellsCollected++;
            saveJournalProgress();
            audio.playShardCollect(1);
            spawnBurst(new THREE.Vector3(sh.x, sh.y + 0.3, sh.z), 0xffe5b4, 12, 3.2);
            awardShellCoins(15);
            showToast(`🐚 撿到閃亮的夕陽貝殼！（+15 🪙・共 ${state.shellsCollected} 枚）`, 2500);
          }
        }

        for(const pad of lotusSites){
          const p=pad.position;
          const wake=1-smoothstep(3.55,5.2,Math.hypot(boatState.x-p.x,boatState.z-p.z));
          p.y=baySurface(p.x,p.z,elapsed)+.03-wake*1.36;
        }
        // V17 Batch 3: Outer Windmill Blades + Hot Spring Rising Steam
        if (outerWindmillBlades) outerWindmillBlades.rotation.z -= dt * 1.15;
        hotSpringSteamTimer -= dt;
        if (hotSpringSteamTimer <= 0 && Math.hypot(state.pos.x + 148, state.pos.z - 138) < 95) {
          spawnParticle(
            particlePoint.set(-148 + (Math.random() - 0.5) * 6.5, 8.75, 138 + (Math.random() - 0.5) * 6.5),
            particleVelocity.set((Math.random() - 0.5) * 0.35, 1.35 + Math.random() * 0.65, (Math.random() - 0.5) * 0.35),
            0xf7fbff, 1.15, 2.2
          );
          hotSpringSteamTimer = 0.22;
        }

        // V12: Animate Pasture Sheep & Hen
        let bestInteract = null;
        let bestInterDist = 3.2;

        farmAnimals.forEach((fa) => {
          graze7(fa,dt,elapsed);
          const d = Math.hypot(fa.x - state.pos.x, fa.z - state.pos.z);
          if (d < bestInterDist && reach55(fa,3.2)) {
            bestInterDist = d;
            bestInteract = { valid55:()=>reach55(fa,3.2), type: 'farmAnimal', label: fa.label, animal: fa };
          }
        });

        farmPlots.forEach((p) => {
          const d = Math.hypot(p.x - state.pos.x, p.z - state.pos.z);
          if (d < 2.25 && d < bestInterDist && reach55(p,2.25)) {
            bestInterDist = d;
            const lbl = p.stage === 0
              ? `🌱 播種${cropLabels[p.cropType]}`
              : p.stage === 1
                ? `💧 澆水（${cropLabels[p.cropType]}）`
                : p.stage === 2
                  ? `✨ 催熟（${cropLabels[p.cropType]}）`
                  : `🌻 採收${cropLabels[p.cropType]}`;
            bestInteract = { valid55:()=>reach55(p,2.25), type: 'farm', label: lbl, plot: p };
          }
        });

        // V40: Animate Sanctuary Butterflies, Bay Starlight Aquarium & Return Surprise Gift
        if (!state.inHouse) {
          const bloomPlots = farmPlots.filter((p) => p.stage === 3);
          for (let bi = 0; bi < gardenButterflies.length; bi++) {
            const bf = gardenButterflies[bi];
            if (bi < bloomPlots.length) {
              const bp = bloomPlots[bi];
              bf.group.visible = true;
              const ang = elapsed * 1.45 + bf.phase;
              bf.group.position.set(bp.x + Math.cos(ang) * bf.r, FARM_Y + 1.35 + Math.sin(elapsed * 2.6 + bf.phase) * 0.25, bp.z + Math.sin(ang) * bf.r);
              bf.group.rotation.y = -ang;
              bf.update({time:elapsed,phase:bf.phase,rate:16});
              const vC = VARIANT_COLORS[bp.variant];
              bf.mat.color.setHex(vC ? vC.col : 0xffe082);
            } else {
              bf.group.visible = false;
            }
          }
          if (window.__bayAquarium) {
            const aq = window.__bayAquarium;
            if (aq.feedCd > 0) aq.feedCd = Math.max(0, aq.feedCd - dt);
            const nm = (oceanUniforms && oceanUniforms.uNightMix) ? oceanUniforms.uNightMix.value : 0;
            const ecoGlow = Math.min(1.0, 0.25 + aquaSwimmers.length * 0.045 + nm * 0.35);
            aquaWaterMat.emissiveIntensity = 0.22 + ecoGlow * 0.45;
            aquaGlow.material.opacity = 0.22 + ecoGlow * 0.42;
            for (let i = 0; i < aquaSwimmers.length; i++) {
              const sw = aquaSwimmers[i];
              sw.angle += dt * sw.speed;
              let jumpY = 0;
              if (sw.jumpTimer > 0) {
                sw.jumpTimer = Math.max(0, sw.jumpTimer - dt);
                jumpY = Math.sin((sw.jumpTimer / 0.85) * Math.PI) * 0.65;
              }
              sw.group.position.set(Math.cos(sw.angle) * sw.radius, sw.yBase + jumpY, Math.sin(sw.angle) * sw.radius);
              sw.group.rotation.y = -sw.angle + (sw.speed > 0 ? 0 : Math.PI);
              sw.swim(elapsed,i,-.48*Math.sin(sw.jumpTimer/.85*Math.PI*2-Math.PI));
            }
            const dAq = Math.hypot(aq.x - state.pos.x, aq.z - state.pos.z);
            if (dAq < 4.1 && (!bestInteract || dAq < bestInterDist) && reach55(aq,4.1,3)) {
              bestInterDist = dAq;
              bestInteract = { valid55:()=>reach55(aq,4.1,3), type: 'aquarium', label: `🐠 餵食星光生態池（${aquaSwimmers.length} 條魚）` };
            }
          }
          // V42: Animate Dynamic Tide Sandbar & Light Shrines
          if (window.__v42Tide) {
            const td = window.__v42Tide;
            // Smooth 90s tide cycle starting in Low Tide so player sees the secret sandbar right away!
            const tideVal = Math.cos(elapsed * 0.068);
            const overChest=overTideChest(td,boatState.x,boatState.z);
            // Defer the incoming sandbar if a boat is moored directly over it.
            const occupied=hullNearPoint(boatState.x,boatState.z,boatState.yaw,td.x,td.z,7.1);
            td.isLow = tideVal > -0.15 && (!occupied || td.lastIsLow);
            if (td.isLow && !td.lastIsLow) {
              td.chestReady = true;
              showToast(overChest ? '🌊 退潮了！把船駛離沙洲中央，寶箱就會浮現。' : '🌊 海灣退潮了！東南海灣露出了一座退潮祕徑沙洲與寶箱', 2800);
            } else if (!td.isLow && td.lastIsLow) {
              showToast('🌊 潮水緩緩漲回海灣，退潮沙洲重新沉入星海之中', 2600);
            }
            td.lastIsLow = td.isLow;
            const targetSandY = td.isLow ? -0.22 : -1.15;
            td.group.position.y += (targetSandY - td.group.position.y) * Math.min(1, dt * 1.8);
            td.chest.visible = td.isLow && td.chestReady && !overChest;
            if (td.chest.visible) {
              td.chest.rotation.y = Math.sin(elapsed * 1.4) * 0.12;
              const dTd = Math.hypot(td.x - state.pos.x, td.z - state.pos.z);
              if (dTd < 3.4 && dTd < bestInterDist && reach55({x:td.x,y:.24,z:td.z},3.4,2.3,"water")) {
                bestInterDist = dTd;
                bestInteract = { valid55:()=>reach55({x:td.x,y:.24,z:td.z},3.4,2.3,"water"), type: 'tide_chest', label: '🐚 打開退潮祕徑寶箱' };
              }
            }
          }
          if (window.__v43Memories) {
            window.__v43Memories.list.forEach((m) => {
              m.orb.position.y = 1.05 + Math.sin(elapsed * 2.2 + m.x) * 0.09;
              m.halo.position.y = m.orb.position.y;
              const dM = Math.hypot(m.x - state.pos.x, m.z - state.pos.z);
              if (dM < 3.2 && dM < bestInterDist && reach55(m,3.2)) {
                bestInterDist = dM;
                bestInteract = { valid55:()=>reach55(m,3.2), type: 'memory', label: m.done ? `🏮 重溫${m.npc}的記憶` : `✨ 觸碰${m.npc}光影記憶`, mem: m };
              }
            });
          }
          if (window.__v42Shrines) {
            window.__v42Shrines.list.forEach((sh) => {
              sh.crystal.rotation.y += dt * (sh.lit ? 1.8 : 0.6);
              sh.crystal.position.y = 1.65 + Math.sin(elapsed * 2.4 + sh.x) * 0.10;
              if (!sh.lit) {
                const dSh = Math.hypot(sh.x - state.pos.x, sh.z - state.pos.z);
                if (dSh < 3.4 && dSh < bestInterDist && reach55(sh,3.4)) {
                  bestInterDist = dSh;
                  bestInteract = { valid55:()=>reach55(sh,3.4), type: 'shrine', label: `🔥 點亮${sh.name}`, shrine: sh };
                }
              }
            });
          }
          if (window.__returnGift && window.__returnGift.active) {
            const rg = window.__returnGift;
            rg.group.position.y = rg.y + 0.22 + Math.sin(elapsed * 2.8) * 0.08;
            rg.group.rotation.y += dt * 1.1;
            const dRg = Math.hypot(rg.x - state.pos.x, rg.z - state.pos.z);
            if (dRg < 3.0 && dRg < bestInterDist && reach55(rg,3)) {
              bestInterDist = dRg;
              bestInteract = { valid55:()=>reach55(rg,3), type: 'return_gift', label: '🎁 打開回歸驚喜禮盒' };
            }
          }
        }
        // V26: Animate Living Village NPCs (scenic patrol, face traveler, 3D Quest Markers) + Shop Stall
        if (!state.inHouse && window.__sunsetPiano) {
          const sp = window.__sunsetPiano;
          if (sp.noteOrb) {
            sp.noteOrb.rotation.y += dt * 1.9;
            sp.noteOrb.position.y = 2.05 + Math.sin(elapsed * 2.5) * 0.08;
          }
          const dP = Math.hypot(sp.x - state.pos.x, sp.z - state.pos.z);
          if (dP < 3.6 && dP < bestInterDist && reach55(sp,3.6)) {
            bestInterDist = dP;
            bestInteract = { valid55:()=>reach55(sp,3.6), type: 'piano', label: '🎹 彈奏海濱夕陽鋼琴' };
          }
        }
        if (!state.inHouse && window.__starlightShip) {
          const sh = window.__starlightShip;
          sh.group.position.y = WATER_LEVEL + 0.12 + Math.sin(elapsed * 1.4) * 0.08;
          sh.group.rotation.z = Math.sin(elapsed * 1.1) * 0.025;
          if (sh.topBeacon) sh.topBeacon.rotation.y += dt * 2.0;
          const dSh = Math.hypot(sh.x - state.pos.x, sh.z - state.pos.z);
          if (dSh < 14.5 && (!bestInteract || dSh < bestInterDist + 6.0) && reach55({x:sh.x,y:WATER_LEVEL,z:sh.z},14.5,5,"water")) {
            bestInterDist = Math.min(bestInterDist,dSh);
            bestInteract = { valid55:()=>reach55({x:sh.x,y:WATER_LEVEL,z:sh.z},14.5,5,"water"), type: 'merchant', label: '🚢 逛每日神秘星光商船' };
          }
        }
        if (!state.inHouse && window.__dailyChest && window.__dailyChest.group.visible) {
          const dc = window.__dailyChest;
          if (dc.beam) dc.beam.rotation.y += dt * 1.2;
          const dDc = Math.hypot(dc.x - state.pos.x, dc.z - state.pos.z);
          if (dDc < 3.5 && dDc < bestInterDist && reach55(dc,3.5)) {
            bestInterDist = dDc;
            bestInteract = { day:dc.todayKey, valid55:()=>dc.group.visible&&reach55(dc,3.5), type: 'dailyChest', label: '🎁 開啟今日黃金貝殼寶箱' };
          }
        }
        const activeBuildList = state.inHouse ? indoorBuilds : placedBuilds;
        for (let i = 0; i < activeBuildList.length; i++) {
          const ab = activeBuildList[i];
          if(ab.mesh?.userData.tideWheel&&Math.abs(ab.x-state.pos.x)+Math.abs(ab.z-state.pos.z)<34)ab.mesh.userData.tideWheel.rotation.z=elapsed*.54;
          if (ab.mesh && ab.mesh.userData && ab.mesh.userData.carouselSpin) {
            ab.mesh.userData.carouselSpin.rotation.y += dt * 0.9;
          }
          if (ab.type === 'piano' && Math.hypot(ab.x - state.pos.x, ab.z - state.pos.z) < 3.0 && reach55(ab,3)) {
            bestInteract = { valid55:()=>reach55(ab,3), type: 'piano', label: '🎹 彈奏夕陽三角鋼琴' };
            break;
          }
        }
        if (!state.inHouse && window.__cookingSpot) {
          const cs = window.__cookingSpot;
          if (cs.flame) cs.flame.scale.set(0.92 + Math.sin(elapsed * 11) * 0.14, 0.9 + Math.cos(elapsed * 14) * 0.2, 0.92 + Math.sin(elapsed * 10) * 0.14);
          if (cs.potG) cs.potG.position.y = 1.05 + Math.sin(elapsed * 2.2) * 0.03;
          const dCook = Math.hypot(cs.x - state.pos.x, cs.z - state.pos.z);
          if (dCook < 3.6 && dCook < bestInterDist && reach55(cs,3.6)) {
            bestInterDist = dCook;
            bestInteract = { valid55:()=>reach55(cs,3.6), type: 'cook', label: '🍳 使用營火料理鍋' };
          }
        }
        if (state.inHouse) {
          for (let i = 0; i < indoorBuilds.length; i++) {
            const ib = indoorBuilds[i];
            if (ib.type === 'fireplace' && Math.hypot(ib.x - state.pos.x, ib.z - state.pos.z) < 3.0 && reach55(ib,3)) {
              bestInteract = { valid55:()=>reach55(ib,3), type: 'cook', label: '🍳 在壁爐邊烹飪料理' };
              break;
            }
          }
        }
        islandDay.update(elapsed,dt);
        if (window.__seasideShop) {
          const ss = window.__seasideShop;
          if (ss.signOrb) ss.signOrb.rotation.y += dt * 1.8;
          if (ss.shLantern) ss.shLantern.position.y = 2.38 + Math.sin(elapsed * 2.4) * 0.04;
          const dShop = Math.hypot(ss.x - state.pos.x, ss.z - state.pos.z);
          if (dShop < 4.2 && dShop < bestInterDist && reach55(ss,4.2)) {
            bestInterDist = dShop;
            bestInteract = { valid55:()=>reach55(ss,4.2), type: 'shop', label: islandDay.shopLabel() };
          }
        }
        placedBuilds.forEach((b) => {
          if (b.mesh && b.mesh.userData) {
            if (b.mesh.userData.fountainSpray) {
              b.mesh.userData.fountainSpray.rotation.y += dt * 1.9;
              b.mesh.userData.fountainSpray.position.y = Math.sin(elapsed * 5.2) * 0.08;
            }
            if (b.mesh.userData.swingPivot) {
              b.mesh.userData.swingPivot.rotation.x = Math.sin(elapsed * 1.6 + b.x) * 0.14;
            }
          }
        });
        if (measure) mark = performance.now();
        let requestedNPC=null;
        npcs.forEach((npc) => {
          const dNow = Math.hypot(npc.x - state.pos.x, npc.z - state.pos.z);
          if(!regionalTick(npc,dNow,elapsed))return;
          islandDay.move(npc,dNow,elapsed,dt);
          if(npc.motion) npc.motion.update(npc,dNow,elapsed,dt);
          else npc.headG.position.y = 1.50 + Math.sin(elapsed * 2.2 + npc.homeX) * 0.018;

          if ((!(npc.windVisit||npc.friendVisit)||npc===islandDay.guest) && dNow < 3.4 && (npc===islandDay.guest||dNow < bestInterDist) && reach55(npc,3.4)) {
            bestInterDist = dNow;
            bestInteract = { valid55:()=>reach55(npc,3.4), type:'npc',npc };
            if(npc===islandDay.guest)requestedNPC=bestInteract;
          }
        });
        if (measure) measure.models += performance.now() - mark;

        const tc = window.__treasureChest;
        if (tc) {
          if(tc.padlock)tc.padlock.visible=!state.chestOpened;
          const targetLid = state.chestOpened ? -1.08 : 0;
          tc.lidPivot.rotation.x += (targetLid - tc.lidPivot.rotation.x) * Math.min(1, dt * 5.5);
          if (tc.orb && tc.orb.visible) {
            tc.orb.rotation.y += dt * 2.2;
            tc.orb.position.y = 0.96 + Math.sin(elapsed * 3.2) * 0.08;
          }
          if (!state.chestOpened) {
            const dChest = Math.hypot(tc.x - state.pos.x, tc.z - state.pos.z);
            if (dChest < 3.2 && dChest < bestInterDist && reach55(tc,3.2,3,"water")) {
              bestInterDist = dChest;
              bestInteract = { valid55:()=>reach55(tc,3.2,3,"water"),
                type: 'chest',
                label: state.hasRustyKey ? '🗝️ 打開沉船寶箱' : '🔒 沉船寶箱（需要鑰匙）'
              };
            }
          }
        }

        const dFerris = Math.hypot(ferrisX - state.pos.x, ferrisZ - state.pos.z);
        if (!state.ferrisRiding && dFerris < 10.8 && Math.abs(state.pos.y - ferrisY) < 4.5 && dFerris < bestInterDist + 6.0 && reach55({x:ferrisX,y:ferrisY,z:ferrisZ},10.8,4.5)) {
          bestInterDist = dFerris;
          bestInteract = { valid55:()=>reach55({x:ferrisX,y:ferrisY,z:ferrisZ},10.8,4.5), type: 'ferris', label: '🎡 搭乘夕陽摩天輪' };
        }
        if (!state.trainRiding && window.__trainCarriage) {
          const dTrain = Math.hypot(window.__trainCarriage.position.x - state.pos.x, window.__trainCarriage.position.z - state.pos.z);
          let nearStation = false;
          (window.__trainStations || []).forEach((st) => {
            if (Math.hypot(st.x - state.pos.x, st.z - state.pos.z) < 5.2) nearStation = true;
          });
          if ((dTrain < 6.5 || nearStation) && dTrain < bestInterDist + 6.0 && train55()) {
            bestInteract = { valid55:()=>train55(), type: 'train', label: '🚂 搭乘夕陽環島觀光小火車' };
          }
        }

        const basketPos=hotAirBalloon.position;
        const dBalloon = Math.hypot(basketPos.x - state.pos.x,basketPos.z - state.pos.z);
        if (!state.balloonRiding && Math.abs(balloonState.y-balloonState.targetY)<.1 && dBalloon < 4.5 && Math.abs(state.pos.y - balloonState.y) < 4.0 && dBalloon < bestInterDist + 1.5 && reach55(basketPos,4.5,4)) {
          bestInterDist = dBalloon;
          bestInteract = { valid55:()=>reach55(basketPos,4.5,4),
            type: 'balloon',
            label: balloonState.atSky ? '🎈 搭熱氣球回星潮遊樂島' : '🎈 搭熱氣球登上雲端浮空島'
          };
        }

        const dLanternSpot = Math.hypot(lanternLaunchSpot.x - state.pos.x, lanternLaunchSpot.z - state.pos.z);
        if (dLanternSpot < 3.4 && dLanternSpot < bestInterDist && reach55(lanternLaunchSpot,3.4)) {
          bestInterDist = dLanternSpot;
          bestInteract = { valid55:()=>reach55(lanternLaunchSpot,3.4), type: 'lanternSpot', label: '🏮 放飛許願天燈' };
        }

        indoorBuilds.forEach((b) => {
          if (b.popT < 1) {
            b.popT = Math.min(1, b.popT + dt * 4.5);
            b.mesh.scale.setScalar(0.15 + 0.85 * Math.sin(b.popT * Math.PI * 0.5));
          }
          if (b.mesh && b.mesh.userData && b.mesh.userData.fireplaceFlame) {
            const fl = b.mesh.userData.fireplaceFlame;
            fl.scale.set(0.92 + Math.sin(elapsed * 9.5) * 0.12, 0.88 + Math.cos(elapsed * 12.0) * 0.18, 0.92 + Math.sin(elapsed * 8.2) * 0.12);
          }
        });
        restSpots.forEach((sp) => {
          if (!!sp.isIndoor !== !!state.inHouse) return;
          const d = Math.hypot(sp.x - state.pos.x, sp.z - state.pos.z);
          if(sp.station && bestInteract?.type==='train' && d>.76)return;
          if (d < 2.7 && d < bestInterDist && reach55(sp,2.7)) {
            bestInterDist = d;
            bestInteract = { valid55:()=>reach55(sp,2.7), type: 'rest', label: sp.label, spot: sp };
          }
        });

        if (!state.sailing) {
          const dBoat = Math.hypot(boatState.x - state.pos.x, boatState.z - state.pos.z);
          if (dBoat < 6.8 && dBoat < bestInterDist + 3.8 && reach55({x:boatState.x,y:WATER_LEVEL,z:boatState.z},6.8,4.5,"water")) {
            bestInteract = { valid55:()=>reach55({x:boatState.x,y:WATER_LEVEL,z:boatState.z},6.8,4.5,"water"), type: 'boat', label: '⛵ 登船出航' };
          }
        }

        if(state.started&&!state.sittingSpot&&!state.sailing&&!state.buildMode){
          const prompt=VillaLife.prompt();
          if(prompt)bestInteract=prompt;
        }
        if(!bestInteract&&!bestAnimal&&!requestedNPC)bestInteract=quietPlaces.prompt();
        const bazaar=StarRides.prompt()||DreamMarket.prompt();
        if(bazaar)bestInteract=bazaar;
        if(requestedNPC)bestInteract=requestedNPC;
        else if(IslandFriends.active?.prompt)bestInteract=IslandFriends.active.prompt(bestInteract);
        const uiAllowed = state.started && !document.body.classList.contains('photo-mode') && (!!currentView() || actionPromptEl.style.display !== 'block');
        const canPetWild = uiAllowed && !IslandFriends.active && bestAnimal && canPetHeight && animal55(bestAnimal) && !state.gliding && !state.inWater && !bestInteract && !state.sittingSpot && !state.sailing;
        state.nearestAnimal = canPetWild ? bestAnimal : null;
        state.nearestInteract = (uiAllowed && !state.sittingSpot && !state.sailing) ? bestInteract : null;

        // V16 Batch 2: Update Fishing Timer, Bobber & Line
        if (state.fishingPhase !== 'idle') {
          if(state.fishingPhase!=='together')state.fishingTimer -= dt;
          const bobDip = state.fishingPhase === 'biting'
            ? -0.18 + Math.sin(elapsed * 28) * 0.12
            : Math.sin(elapsed * 3.0) * 0.05;
          bobberGroup.position.set(state.bobberPos.x, WATER_LEVEL + bobDip, state.bobberPos.z);
          bobberRing.scale.setScalar(state.fishingPhase === 'biting' ? 1.5 + Math.sin(elapsed * 18) * 0.45 : 1.0 + Math.sin(elapsed * 3) * 0.15);

          const tipWorld = new THREE.Vector3();
          rodTip.getWorldPosition(tipWorld);
          const posArr = fishLineGeo.attributes.position.array;
          posArr[0] = tipWorld.x; posArr[1] = tipWorld.y; posArr[2] = tipWorld.z;
          posArr[3] = bobberGroup.position.x; posArr[4] = bobberGroup.position.y + 0.06; posArr[5] = bobberGroup.position.z;
          fishLineGeo.attributes.position.needsUpdate = true;

          if (state.fishingPhase === 'waiting' && state.fishingTimer <= 0) {
            state.fishingPhase = 'biting';
            state.fishingTimer = 2.6;
            audio.playShardCollect(1);
            spawnBurst(new THREE.Vector3(state.bobberPos.x, WATER_LEVEL + 0.2, state.bobberPos.z), 0xffffff, 12, 3.2);
            spawnExpandingRing(new THREE.Vector3(state.bobberPos.x, WATER_LEVEL + 0.08, state.bobberPos.z), 0xffe066, 0.25, 2.2, 0.65);
          } else if (state.fishingPhase === 'biting' && state.fishingTimer <= 0) {
            stopFishing(true);
            showToast('🌊 魚兒游走了…再拋一次竿吧！', 2200);
          }
        }

        const nearFishableWater=uiAllowed && state.emote!=='sit' && fish55();
        const replying=state.nearestInteract?.type==='friend'&&(state.nearestInteract.alt||IslandFriends.active?.key==='captain');
        const showFishBtn = state.fishingPhase !== 'idle' || (nearFishableWater && !replying);
        let showPetBtn = false;
        const villager=state.nearestInteract?.type==='npc'?state.nearestInteract.npc:null;
        npcActions.update(villager);
        const shoreTalk=!!villager&&showFishBtn;
        if(petPromptEl.classList.contains('near-villager')!==shoreTalk)petPromptEl.classList.toggle('near-villager',shoreTalk);

        if (uiAllowed && state.trainRiding) {
          hudText(petBtn,'🚂 下車');
          showPetBtn = true;
        } else if (uiAllowed && state.ferrisRiding) {
          hudText(petBtn,DreamMarket.wheelNote?'🎡 已轉一圈 · 下車':'🎡 離開摩天輪');
          showPetBtn = true;
        } else if (uiAllowed && state.balloonRiding) {
          hudText(petBtn,'提前抵達');
          showPetBtn = true;
        } else if (uiAllowed && (state.sittingSpot || (state.emote==='sit' && !state.sailing))) {
          hudText(petBtn,restText(currentView())[1]);
          showPetBtn = true;
        } else if (uiAllowed && state.sailing) {
          hudText(petBtn,'⚓ 下船');
          showPetBtn = true;
        } else if (state.nearestInteract && !villager) {
          const interaction=state.nearestInteract;
          if(interaction.type==='rest' && interaction.spot){
            const name=interaction.spot.name||'';
            const action=restText(name)[1];
            hudText(petBtn,name.includes('沙發')?'🛋️ 坐上沙發':
              action==='站起來' && name.includes('長椅')?'🪑 坐上長椅':interaction.label);
          }else hudText(petBtn,interaction.label);
          showPetBtn = true;
        } else if (state.nearestAnimal) {
          const na = state.nearestAnimal;
          hudText(petBtn,na.label);
          showPetBtn = true;
        }

        const snack=canOfferSnack(state.nearestAnimal);
        const alt=state.nearestInteract?.type==='friend'&&state.nearestInteract.alt;
        const showGiftBtn = alt || snack;
        if(showGiftBtn)hudText(giftBtn,alt||'🌻 餵點心');
        if(petPromptEl.classList.contains('sharing')!==!!alt)petPromptEl.classList.toggle('sharing',!!alt);
        if (giftBtn) giftBtn.style.display = showGiftBtn ? 'inline-block' : 'none';
        const sidePrompt=!villager && (state.inHouse || (Math.abs(state.pos.x-Villa.X)<13 && state.pos.z>Villa.Z-39 && state.pos.z<Villa.Z+12)) && !state.sittingSpot && !state.sailing;
        if(petPromptEl.classList.contains('by-villa')!==sidePrompt)petPromptEl.classList.toggle('by-villa',sidePrompt);
        petBtn.style.display = showPetBtn ? 'inline-block' : 'none';
        if (showFishBtn) {
          fishBtn.style.display = 'inline-block';
          if (state.fishingPhase === 'biting') {
            hudText(fishBtn,'🐟 咬鉤了！點擊收線！');
            fishBtn.classList.add('biting');
          } else if (state.fishingPhase === 'together') {
            hudText(fishBtn,'收起釣竿');
            fishBtn.classList.remove('biting');
          } else if (state.fishingPhase === 'waiting') {
            hudText(fishBtn,'🎣 等待上鉤…（點擊收竿）');
            fishBtn.classList.remove('biting');
          } else {
            hudText(fishBtn,'🎣 拋竿釣魚');
            fishBtn.classList.remove('biting');
          }
        } else {
          fishBtn.style.display = 'none';
          fishBtn.classList.remove('biting');
        }
        updateView();
        petPromptEl.style.display = (state.balloonRiding || showPetBtn || showFishBtn || showGiftBtn) ? 'flex' : 'none';

        // V23 Patch 2: Update Build Preview Ring, Placed Furniture Animations & Daily Wish Check
        if (state.buildMode) {
          const bp = getBuildPreviewPos();
          const why57=selectedBuildEntry?'':reason57({...bp,type:state.selectedBuildId,rotY:state.facing+Math.PI+buildRotOffset});
          const canPlace=!why57;
          if(buildGhostHolder.userData.invalid!==!canPlace){
            buildGhostHolder.userData.invalid=!canPlace;
            buildGhostHolder.traverse(o=>{if(o.isMesh)o.material.color.setHex(canPlace?0x8dffb0:0xff6868)});
          }
          const previewCol = canPlace ? 0x6bff95 : 0xff6b6b;
          if (buildRingMat) buildRingMat.color.setHex(previewCol);
          if (buildDiscMat) buildDiscMat.color.setHex(previewCol);
          if (buildBeamMat) buildBeamMat.color.setHex(previewCol);
          buildPreviewGroup.visible = !selectedBuildEntry;
          buildPreviewGroup.position.set(bp.x, bp.y + 0.08, bp.z);
          buildGhostHolder.rotation.y = state.facing + Math.PI + buildRotOffset;
          buildGhostHolder.position.y = 0.06 + Math.sin(elapsed * 3.2) * 0.04;
          if (selectedBuildEntry && buildSelectRing.visible) {
            buildSelectRing.rotation.y += dt * 1.8;
          }
          if (bldLocLabelEl) {
            if (selectedBuildEntry && buildMoveMode) {
              hudText(bldLocLabelEl,`✋ 移動「${getBuildItemName(selectedBuildEntry.type)}」— 請直接點擊新的地板／草地`);
            } else if (selectedBuildEntry) {
              hudText(bldLocLabelEl,`🎯 已選取「${getBuildItemName(selectedBuildEntry.type)}」— 可點移動、旋轉或刪除`);
            } else {
              const area = getCurrentIslandName();
              hudText(bldLocLabelEl,why57||`✨ 直接點擊「${area}」地面即可放置・點已放家具可移動或刪除`);
            }
          }
        } else if (buildPreviewGroup.visible) {
          buildPreviewGroup.visible = false;
        }
        if (!state.buildMode && selectedBuildEntry && buildSelectRing.visible) {
          buildSelectRing.rotation.y += dt * 1.8;
        }
        for (let bi = 0; bi < placedBuilds.length; bi++) {
          const pb = placedBuilds[bi];
          if (pb.popT < 1) {
            pb.popT = Math.min(1, pb.popT + dt * 3.2);
            const s = 1 - Math.pow(1 - pb.popT, 3) + Math.sin(pb.popT * Math.PI) * 0.14;
            pb.mesh.scale.setScalar(s);
          }
          if (pb.mesh.userData.spinner) {
            pb.mesh.userData.spinner.rotation.z -= dt * 2.6;
          }
          if (pb.mesh.userData.flame) {
            pb.mesh.userData.flame.scale.set(1 + Math.sin(elapsed * 14 + bi) * 0.12, 0.9 + Math.sin(elapsed * 18 + bi) * 0.2, 1);
          }
          if (pb.mesh.userData.gem) {
            pb.mesh.userData.gem.rotation.y += dt * 1.6;
            pb.mesh.userData.gem.position.y = 0.95 + Math.sin(elapsed * 3.0 + bi) * 0.1;
          }
        }
        if (Math.floor(elapsed * 2) !== Math.floor((elapsed - dt) * 2)) {
          updateWishTracker();
          islandPost.tick();
        }

        // Animate Leaping Dolphins in the Cove
        dolphins.forEach((dl) => {
          const t = elapsed * 0.55 + dl.phase;
          const dx = dl.cx + Math.cos(t) * dl.radius;
          const dz = dl.cz + Math.sin(t) * dl.radius;
          // Periodic graceful arc above water
          const arcCycle = Math.sin(t * 2.2);
          const room=swimmingRoom(dx,dz,1.75);
          const dy=-1.92+room*(.72+3.695*smoothstep(-.2,1,arcCycle));
          const isAbove = dy > 0.05;
          if (isAbove !== dl.wasAbove && Math.abs(dy) < 0.8) {
            spawnExpandingRing(new THREE.Vector3(dx, WATER_LEVEL + 0.06, dz), 0xdff6ff, 0.4, 2.8, 0.75);
          }
          dl.wasAbove = isAbove;
          dl.group.position.set(dx, dy, dz);
          dl.group.rotation.order = 'YXZ';
          dl.group.rotation.y = -t;
          dl.group.rotation.x = Math.cos(t * 2.2) * -.55 * room * smoothstep(-.6,.1,arcCycle);
          dl.tail.rotation.x = Math.sin(elapsed * 9 + dl.phase) * 0.35;
        });

        if (measure) mark = performance.now();
        contactGrid7.end();
        updateWildlife(elapsed);
        if (measure) measure.models += performance.now() - mark;
        // V4 Cinematic Lighthouse Rekindle Sequence
        if (state.cinematicTimer > 0) {
          VillaCamera.cancel();
          if(vistaFading.size)updateVistaOccluders(dt);
          state.cinematicTimer -= dt;
          const progress = 1 - Math.max(0, state.cinematicTimer) / 4.6;
          updateTowerFade(null,dt);
          const beaconWorld = new THREE.Vector3(LIGHTHOUSE_POS.x, LIGHTHOUSE_POS.y + 13.6, LIGHTHOUSE_POS.z);

          // Spiral 7 Sun Orbs from player up to the Lighthouse Lantern Room
          if (progress < 0.48) {
            const orbT = progress / 0.48;
            cineOrbs.forEach((orb, idx) => {
              const ang = idx * (Math.PI * 2 / TOTAL_SHARDS) + orbT * Math.PI * 3.5;
              const rad = (1 - orbT) * 4.5 + 0.4;
              const startPos = state.pos.clone().add(new THREE.Vector3(0, 1.5, 0));
              const center = startPos.lerp(beaconWorld, orbT * orbT);
              orb.position.set(center.x + Math.cos(ang) * rad, center.y + Math.sin(orbT * Math.PI) * 2.5, center.z + Math.sin(ang) * rad);
            });
          } else if (!state.cinematicBurstDone) {
            state.cinematicBurstDone = true;
            cineOrbs.forEach((orb) => { orb.visible = false; });
            triggerScreenFlash(0.9);
            spawnBurst(beaconWorld, 0xffe484, 42, 11.5);
            spawnExpandingRing(beaconWorld.clone(), 0xffd166, 1.2, 16.0, 1.4);
          }

          // Sweeping cinematic orbit around Lighthouse
          const cineAngle = state.camYaw + progress * 1.45;
          const cineCamPos = new THREE.Vector3(
            LIGHTHOUSE_POS.x + Math.sin(cineAngle) * 26,
            LIGHTHOUSE_POS.y + 11 + progress * 6,
            LIGHTHOUSE_POS.z + Math.cos(cineAngle) * 26
          );
          camera.position.lerp(cineCamPos, Math.min(1, dt * 3.5));
          camera.lookAt(beaconWorld);

          if (state.cinematicTimer <= 0) {
            document.body.classList.remove('cinematic');
            if (!state.victoryShown) {
              state.victoryShown = true;
              victoryScreen.style.display = 'flex';
            }
          }

          waterMotion.visible();
          updateDetails();
          updateDistantMotion(elapsed,dt);
          sunRig.follow(camera,LIGHTHOUSE_POS.y,dt);
          renderer.render(scene, camera);
          islandGlow.draw(dt);
          return;
        }

        // A visit owns one camera pass. Test occlusion from the lens that
        // will actually render, and keep the exploration zoom untouched.
        if (islandFete.active) {
          if (measure) mark = performance.now();
          islandFete.frame(dt);
          updateTowerFade(null,dt);
          updateVistaOccluders(dt);
          if (measure) measure.occlusion += performance.now() - mark;
        } else if(paradeView||jellyView||StarRides.active?.ride===Carousel.ride||Carousel.picking()||DolphinRide.picking()||StarRides.active?.ride.id==='pirate'||PirateRide.picking()){
          if(measure)mark=performance.now();
          if(!StarRides.active){
            // The trailing scarf is a separate world mesh. VillaLife.pose
            // restores its equipment-specific visibility next frame.
            playerGroup.visible=false;
            scarfRibbon.visible=false;
          }
          const target=paradeView?ParadeView.view(StarRides.active,camera,dt):
            jellyView?JellyCamera.view(StarRides.active,camera,dt):
            StarRides.active?.ride.id==='pirate'||PirateRide.picking()?PirateCamera.view(StarRides.active,camera):
            DolphinRide.picking()?DolphinRide.view(null,camera,dt):Carousel.view(StarRides.active,camera,dt);
          updateTowerFade(target,dt);
          updateVistaOccluders(dt);
          if(measure)measure.occlusion+=performance.now()-mark;
        } else if(StarRides.active?.ride===CoastRide.ride||StarRides.active?.ride===DolphinRide.ride){
          if(measure)mark=performance.now();
          const rideCamera=StarRides.active.ride===DolphinRide.ride?DolphinRide:CoastRide;
          const target=rideCamera.view(StarRides.active,camera,dt);
          updateTowerFade(target,dt);
          updateVistaOccluders(dt);
          if(measure)measure.occlusion+=performance.now()-mark;
        } else {
          // Smooth cinematic camera pull-back when sitting/riding, or cozy close-up inside house!
          const homeView=VillaCamera.track(state,dt);
          const desiredCamDist = (state.sittingSpot?.friend?(camera.aspect<1?7.25:5.95):0) || (ParkFamily.posing?(camera.aspect<1?5.98:4.39):0) || (StarRides.active?.ride.range|| (state.sittingSpot?.star?9:0)) || (DreamMarket.fitting?3.5:PlayerStall.atWork?(camera.aspect<1?6.95:5.95):0) || VillaLife.range() || homeView.range || (islandFamily.closeView ? 5.55 : state.balloonRiding ? 19 : state.ferrisRiding ? 9.2 : state.inHouse ? 6.8 : (state.sittingSpot || state.ferrisRiding || state.balloonRiding || state.trainRiding) ? 14.5 : state.sailing ? 14.2 : 11.2);
          if(!state._smoothCamTarget)state.camDist=desiredCamDist;
          else if(state.sittingSpot?.friend){
            const change=(desiredCamDist-state.camDist)*(1-Math.exp(-dt*2.3));
            state.camDist+=THREE.MathUtils.clamp(change,-3*dt,3*dt);
          }else if(homeView.active&&!state.sittingSpot&&!islandFamily.closeView){
            const change=(desiredCamDist-state.camDist)*(1-Math.exp(-3.65*dt));
            const rate=3.65+2.2*homeView.inside;
            state.camDist+=THREE.MathUtils.clamp(change,-rate*dt,rate*dt);
          }else state.camDist += (desiredCamDist - state.camDist) * (1-Math.exp(-dt*3.65));

          // V39: Smooth Third-Person Camera Target (eliminates micro vertical jitter on uneven hills!)
          const newTarget = !state._smoothCamTarget;
          if (newTarget) {
            state._smoothCamTarget = new THREE.Vector3(state.pos.x, homeView.aim, state.pos.z);
          }
          // Same follow time on a 30 Hz and a 60 Hz display. Keep the
          // villa's stair smoothing independent from horizontal steering.
          const camFollowXZ=1-Math.exp(-dt*27.5);
          const camFollowY=1-Math.exp(-dt*(homeView.active?10:12.6));
          if (Math.hypot(state.pos.x - state._smoothCamTarget.x, state.pos.z - state._smoothCamTarget.z) > 12) {
            state._smoothCamTarget.set(state.pos.x, homeView.aim, state.pos.z);
          } else {
            state._smoothCamTarget.x += (homeView.x - state._smoothCamTarget.x) * camFollowXZ;
            state._smoothCamTarget.z += (homeView.z - state._smoothCamTarget.z) * camFollowXZ;
            state._smoothCamTarget.y += (homeView.aim - state._smoothCamTarget.y) * camFollowY;
          }
          const camTarget = state._smoothCamTarget;
          if(ParkFamily.posing)camTarget.set(state.pos.x,state.pos.y+.91,state.pos.z);
          if(DreamMarket.fitting){
            const portrait=camera.aspect<1,side=portrait?0:.56;
            camTarget.set(state.pos.x+side*Math.cos(state.camYaw),state.pos.y+(portrait?.05:.77),state.pos.z-side*Math.sin(state.camYaw));
          }
          if(islandFamily.closeView){camTarget.y=state.pos.y+.79;camTarget.z=state.pos.z+.87;}
          if(state.balloonRiding)camTarget.set(state.pos.x,state.pos.y+4.8,state.pos.z);
          if(state.sittingSpot?.star)camTarget.set(state.pos.x,state.pos.y+.61,state.pos.z);
          if(state.ferrisRiding)camTarget.set(state.pos.x,state.pos.y+.68,state.pos.z);
          // A water landing or a sudden step can leave the smoothed aim below
          // the surface. Avoid turning that small gap into a near-vertical view.
          if(!state.inHouse)camTarget.y=Math.max(camTarget.y,cameraFloor(camTarget.x,camTarget.z)+.96);
          // Keep the smoothed pivot and manual orbit independent of the
          // displayed eye, including during a close-up against a wall.
          const lastPivot=state._hillPivot;
          const resetOrbit=newTarget||!lastPivot||lastPivot.distanceToSquared(camTarget)>144||state._boomYaw===undefined;
          if(resetOrbit){
            state._boomYaw=state.camYaw;
            state._boomPitch=state.camPitch;
            state._boomReach=state.camDist;
            state._safePitch=undefined;
          }else{
            const quickOrbit = typeof islandLightFeel !== 'undefined' && islandLightFeel && state.started &&
              !state.inHouse && !state.sittingSpot && !state.ferrisRiding && !state.trainRiding && !state.balloonRiding && !state.sailing;
            const turn=state.camYaw-state._boomYaw,alpha=1-Math.exp(-dt*(quickOrbit ? 30 : 12));
            state._boomYaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*alpha;
            state._boomPitch+=(state.camPitch-state._boomPitch)*alpha;
          }
          if(!lastPivot)state._hillPivot=camTarget.clone();
          else lastPivot.copy(camTarget);
          const orbitPitch=VillaCamera.pitch(state._boomPitch,homeView,dt,resetOrbit);
          const horizDist = Math.cos(orbitPitch) * state.camDist;
          const vertDist = Math.sin(orbitPitch) * state.camDist;
          const desiredCam = orbitEye.set(
            camTarget.x + Math.sin(state._boomYaw) * horizDist,
            camTarget.y + vertDist,
            camTarget.z + Math.cos(state._boomYaw) * horizDist
          );
          if (measure) mark = performance.now();
          let camClipDebug = null;
          if (state.inHouse) {
            state._safePitch=undefined;
            camera.position.copy(desiredCam);
          } else {
            camera.position.copy(desiredCam);
            camClipDebug=clampCameraAgainstObstacles(camTarget,camera.position,dt,homeView.onDeck);
          }
          const aim=VillaCamera.compose(camTarget,camera.position,orbitPitch,homeView,dt,resetOrbit);
          const shownTarget=VillaLife.camera(aim,dt,resetOrbit);
          updateTowerFade(shownTarget,dt);
          updateVistaOccluders(dt);
          if (measure) measure.occlusion += performance.now() - mark;
          if (debugVisEnabled) updateDebugVisualizer(camTarget, desiredCam, camClipDebug);
        }

        islandDay.caption();
        // Float frameless lore whisper gently right above the traveler's head!
        if (loreBannerEl.classList.contains('show')) {
          const headProj = bannerPoint.set(state.pos.x, state.pos.y + 2.45, state.pos.z);
          headProj.project(camera);
          const sx = Math.max(150, Math.min(window.innerWidth - 150, (headProj.x * 0.5 + 0.5) * window.innerWidth));
          const sy = Math.max(155, Math.min(window.innerHeight - 135, (-headProj.y * 0.5 + 0.5) * window.innerHeight - 12 + Math.sin(elapsed * 1.8) * 4));
          loreBannerEl.style.left = `${sx.toFixed(1)}px`;
          loreBannerEl.style.top = `${sy.toFixed(1)}px`;
        }

        if (measure) mark = performance.now();
        waterMotion.visible();
        updateDetails();
        updateDistantMotion(elapsed,dt);
        if (measure) {
          measure.sectors = performance.now() - mark;
          islandPerf.beginRender();
        }
        if(islandFete.active)islandFete.guests();
        // In the air, keep the shadows on the land below in the frame.
        sunRig.follow(camera,state.balloonRiding||state.gliding?
          Math.min(state.pos.y,getWalkableHeight(state.pos.x,state.pos.z,state.pos.y,true)):state.pos.y,dt);
        try {
          renderer.render(scene, camera);
          islandGlow.draw(dt);
          if(islandFete.active)islandFete.expose();
        } finally {
          islandVisibility.restore();
          if(islandFete.active)islandFete.restore();
          if(measure)islandPerf.endFrame();
        }
      }
