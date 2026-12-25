'use strict';
const joyZone = document.getElementById('joystick-zone');
const joyKnob = document.getElementById('joystick-knob');
const jumpBtn = document.getElementById('jump-btn');
let joyTouchId = null;
let joyCenter = { x: 0, y: 0 };
let joyStartT = 0;
let joyMoved = false;
let joyMax = 0;
let joyKnobDirty = false;
let joyBaseDirty = false;
// On modern touch screens the canvas already uses touch-action:none.
// Avoid installing a second, blocking move listener on every thumb drag.
// Retain it for old WebViews and leave pinch and HUD gestures unchanged.
const nativeTouchPolicy=!!(window.PointerEvent && window.CSS?.supports?.('touch-action','none'));
let stickWidth=0;
if(window.ResizeObserver){
  const sizeWatch=new ResizeObserver(()=>{
    // The knob is revealed by opacity. Cache the laid-out width outside
    // the event handler, and pin one radius for the whole gesture.
    stickWidth=joyZone.clientWidth;
  });
  sizeWatch.observe(joyZone);
}
function preventJoystickDefault(e) {
        if (!e.cancelable) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === joyTouchId) {
            e.preventDefault();
            return;
          }
        }
      }
function showFloatingJoystick(cx, cy, width, height) {
        const pad = 64;
        const x = Math.max(pad, Math.min(width - pad, cx));
        const y = Math.max(pad, Math.min(height - pad, cy));
        joyCenter.x = x;
        joyCenter.y = y;
        joyMax = Math.max(38,Math.round((stickWidth||joyZone.clientWidth||116)*.36));
        if(!nativeTouchPolicy)canvas.addEventListener('touchmove',preventJoystickDefault,{passive:false});
        joyZone.style.left = `${x.toFixed(1)}px`;
        joyZone.style.top = `${y.toFixed(1)}px`;
        joyZone.classList.remove('intro-hint');
        joyZone.classList.add('active');
        joyKnob.style.transform = 'translate(0px, 0px)';
      }
function hideFloatingJoystick() {
        if(!nativeTouchPolicy)canvas.removeEventListener('touchmove',preventJoystickDefault);
        joyTouchId = null;
        joyMoved = false;
        joyKnobDirty = false;
        input.joyX = 0;
        input.joyY = 0;
        joyKnob.style.transform = 'translate(0px, 0px)';
        joyZone.classList.remove('active');
      }
function updateJoystick(clientX, clientY) {
        const dx = clientX - joyCenter.x;
        const dy = clientY - joyCenter.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 8) joyMoved = true;
        // Direct radial clamp, same dead zone and maximum speed.
        const scale=dist>6?1/Math.max(dist,joyMax):0;
        const nx=dx*scale,ny=dy*scale;
        if (input.joyX === nx && input.joyY === ny) return;
        input.joyX = nx;
        input.joyY = ny;
        joyKnobDirty = true;
      }
// A thumb that wanders off drags the base along, so turning back answers at
// once. Leave some slack first: small overshoots keep the stick where it is.
function trailJoystick(clientX, clientY) {
        const dx = clientX - joyCenter.x, dy = clientY - joyCenter.y;
        const dist = Math.hypot(dx, dy), slack = joyMax * 1.5;
        if (dist <= slack) return;
        joyCenter.x += dx * (1 - slack / dist);
        joyCenter.y += dy * (1 - slack / dist);
        joyKnobDirty = joyBaseDirty = true;
      }
// Input is immediate. Only the cosmetic transform is coalesced before rendering.
function flushJoystickKnob() {
        if (!joyKnobDirty) return;
        joyKnobDirty = false;
        // Moving the base costs a page layout. Only do so while it trails.
        if (joyBaseDirty) {
          joyBaseDirty = false;
          joyZone.style.left = `${joyCenter.x.toFixed(1)}px`;
          joyZone.style.top = `${joyCenter.y.toFixed(1)}px`;
        }
        joyKnob.style.transform = `translate(${input.joyX * joyMax}px, ${input.joyY * joyMax}px)`;
      }
let camTouchId = null;
const lastCamTouch = { x: 0, y: 0, sensX: 0, sensY: 0 };
const tapStart = { x: 0, y: 0, t: 0, moved: false, paired: false };
const joyOrigin = { x: 0, y: 0 };
let pinch = null;
function startCameraTouch(id,x,y) {
        camTouchId = id;
        lastCamTouch.x = tapStart.x = x;
        lastCamTouch.y = tapStart.y = y;
        const refDim = Math.max(320, Math.min(window.innerWidth,window.innerHeight));
        lastCamTouch.sensX = 2.6 / refDim * islandComfort.speed;
        lastCamTouch.sensY = 2.0 / refDim * islandComfort.speed;
        islandComfort.grab();
        tapStart.t = performance.now();
        tapStart.moved = tapStart.paired = false;
      }
function cancelIslandTouches() {
        islandComfort.grab();
        pinch = null;
        camTouchId = null;
        hideFloatingJoystick();
      }
function pinchSpan() {
        return Math.max(20, Math.hypot(lastCamTouch.x - pinch.x, lastCamTouch.y - pinch.y));
      }
canvas.addEventListener('touchstart', (e) => {
        if (!state.started || state.cinematicTimer > 0) return;
        audio.init();
        const width = window.innerWidth, height = window.innerHeight;
        const canMove = !currentView() || state.sailing || StarRides.active?.ride.id==='dolphin';
        // A two-thumb grip uses the lower left corner for walking. A pair
        // placed together near the middle may straddle the floating stick zone.
        const thumb = (x,y) => x < width * .32 && y > height * .55;
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (pinch) break;
          const t = e.changedTouches[i], x = t.clientX, y = t.clientY;
          const moveZone = canMove && x < width * .46 && y > height * .34;
          if (camTouchId === null && joyTouchId !== null && !joyMoved &&
              performance.now() - joyStartT < 220 && (moveZone || !thumb(joyOrigin.x,joyOrigin.y))) {
            startCameraTouch(joyTouchId,joyOrigin.x,joyOrigin.y);
            hideFloatingJoystick();
          } else if (moveZone && joyTouchId === null &&
                     (camTouchId === null || thumb(x,y) || (!tapStart.paired && performance.now() - tapStart.t > 220))) {
            joyTouchId = t.identifier;
            joyOrigin.x = x; joyOrigin.y = y;
            joyStartT = performance.now();
            joyMoved = false;
            showFloatingJoystick(x,y,width,height);
            continue;
          }
          if (camTouchId === null) {
            startCameraTouch(t.identifier,x,y);
          } else {
            // Track only canvas touches. Holding Jump or tapping a HUD button
            // must not count as a second finger, even if TouchList is reordered.
            pinch = {id:t.identifier,x,y,active:false};
            pinch.span = pinchSpan();
            tapStart.paired = true;
            if (e.cancelable) e.preventDefault();
          }
        }
      }, { passive: false });
window.addEventListener('touchmove', (e) => {
        if (joyTouchId === null && camTouchId === null) return;
        let zoomMoved=false,handled=false,horizontal=false;
        const sample=typeof islandPerf!=='undefined' && islandPerf.sampling?performance.now():0;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (t.identifier === joyTouchId) {
            handled=true;
            updateJoystick(t.clientX, t.clientY);
            trailJoystick(t.clientX, t.clientY);
          } else if (pinch && t.identifier === pinch.id) {
            pinch.x = t.clientX;
            pinch.y = t.clientY;
            zoomMoved = true;
          } else if (t.identifier === camTouchId) {
            const dx = t.clientX - lastCamTouch.x;
            const dy = t.clientY - lastCamTouch.y;
            lastCamTouch.x = t.clientX;
            lastCamTouch.y = t.clientY;
            if (pinch) { zoomMoved = true; continue; }
            if (!tapStart.moved && Math.hypot(t.clientX-tapStart.x,t.clientY-tapStart.y)>=14)
              tapStart.moved = true;
            horizontal=dx!==0;handled=true;
            state.camYaw -= dx * lastCamTouch.sensX;
            state.camPitch = VillaCamera.drag(state.camPitch + dy * lastCamTouch.sensY);
            islandComfort.track(-dx * lastCamTouch.sensX, dy * lastCamTouch.sensY);
          }
        }
        // Sample after both coordinates have been updated. At the limits
        // keep tracking finger spacing so reversing direction works at once.
        if (zoomMoved) {
          const span = pinchSpan();
          if (!pinch.active && Math.abs(span - pinch.span) < 4) return;
          handled=true;
          if (state.cinematicTimer <= 0)
            state.camZoom = THREE.MathUtils.clamp(state.camZoom * span / pinch.span, .75, 2.25);
          pinch.span = span;
          pinch.active = true;
        }
        // One native event can contain both thumbs. Apply both immediately,
        // then record its arrival just once, preserving the original timestamp.
        if(handled && sample)islandPerf.touch(e.timeStamp,horizontal,sample);
      }, { passive: true, capture: true });
window.addEventListener('touchend', (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (pinch && (t.identifier === camTouchId || t.identifier === pinch.id)) {
            // The remaining finger resumes orbit at its own current location.
            if (t.identifier === camTouchId) {
              camTouchId = pinch.id;
              lastCamTouch.x = pinch.x;
              lastCamTouch.y = pinch.y;
            }
            if (pinch.active && Math.abs(state.camZoom - 1) < .025) state.camZoom = 1;
            pinch = null;
            continue;
          }
          if (t.identifier === joyTouchId) {
            const wasTap = !joyMoved && (performance.now() - joyStartT < 360);
            const tapX = t.clientX;
            const tapY = t.clientY;
            hideFloatingJoystick();
            if (wasTap && typeof handleBuildCanvasTap === 'function') {
              handleBuildCanvasTap(tapX, tapY);
            }
          }
          if (t.identifier === camTouchId) {
            const tapDist = Math.hypot(t.clientX - tapStart.x, t.clientY - tapStart.y);
            const tapDur = performance.now() - tapStart.t;
            camTouchId = null;
            islandComfort.release(tapStart.moved && !tapStart.paired);
            if (!tapStart.paired && !tapStart.moved && tapDist < 14 && tapDur < 400 && typeof handleBuildCanvasTap === 'function') {
              handleBuildCanvasTap(t.clientX, t.clientY);
            }
          }
        }
      });
window.addEventListener('touchcancel', cancelIslandTouches);
window.addEventListener('blur', cancelIslandTouches);
window.addEventListener('pagehide', cancelIslandTouches);
document.addEventListener('visibilitychange', () => { if (document.hidden) cancelIslandTouches(); });
let mouseDragging = false;
const lastMouse = { x: 0, y: 0 };
const mouseTapStart = { x: 0, y: 0, t: 0 };
canvas.addEventListener('mousedown', (e) => {
        if (!state.started || e.button !== 0) return;
        audio.init();
        mouseDragging = true;
        islandComfort.grab();
        lastMouse.x = e.clientX;
        lastMouse.y = e.clientY;
        mouseTapStart.x = e.clientX;
        mouseTapStart.y = e.clientY;
        mouseTapStart.t = performance.now();
      });
window.addEventListener('mousemove', (e) => {
        if (!mouseDragging) return;
        const dx = e.clientX - lastMouse.x;
        const dy = e.clientY - lastMouse.y;
        lastMouse.x = e.clientX;
        lastMouse.y = e.clientY;
        const speed = islandComfort.speed;
        state.camYaw -= dx * 0.0055 * speed;
        state.camPitch = VillaCamera.drag(state.camPitch + dy * 0.0045 * speed);
        islandComfort.track(-dx * 0.0055 * speed, dy * 0.0045 * speed);
      });
window.addEventListener('mouseup', (e) => {
        if (mouseDragging) {
          mouseDragging = false;
          islandComfort.release(true);
          const dist = Math.hypot(e.clientX - mouseTapStart.x, e.clientY - mouseTapStart.y);
          const dur = performance.now() - mouseTapStart.t;
          if (e.target === canvas && dist < 10 && dur < 380 && typeof handleBuildCanvasTap === 'function') {
            handleBuildCanvasTap(e.clientX, e.clientY);
          }
        }
      });
canvas.addEventListener('wheel', (e) => {
        if (!state.started || state.cinematicTimer > 0) return;
        e.preventDefault();
        const notch = Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 30 : 1)));
        state.camZoom = THREE.MathUtils.clamp(state.camZoom * Math.exp(-notch * .0022), .75, 2.25);
      }, { passive: false });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
jumpBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        jumpBtn.classList.add('active');
        input.jumpHeld = true;
        triggerJump();
      }, { passive: false });
jumpBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        jumpBtn.classList.remove('active');
        input.jumpHeld = false;
      }, { passive: false });
// A system gesture can take the finger away without a touchend.
jumpBtn.addEventListener('touchcancel', () => {
        jumpBtn.classList.remove('active');
        input.jumpHeld = false;
      });
jumpBtn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        jumpBtn.classList.add('active');
        input.jumpHeld = true;
        triggerJump();
      });
window.addEventListener('mouseup', () => {
        jumpBtn.classList.remove('active');
        input.jumpHeld = false;
      });
window.addEventListener('touchstart', () => {
        document.body.classList.remove('using-keyboard');
      }, { passive: true });
window.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
window.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
window.addEventListener('keydown', (e) => {
        if (!state.started||window.DreamMarket?.open) return;
        const k = e.code;
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(k)) {
          document.body.classList.add('using-keyboard');
        }
        if (k === 'Space') {
          e.preventDefault();
          if (!input.keys[k]) triggerJump();
          input.jumpHeld = true;
        }
        if (k === 'KeyM' || k === 'Tab') {
          e.preventDefault();
          toggleMap();
        }
        input.keys[k] = true;
      });
window.addEventListener('keyup', (e) => {
        const k = e.code;
        input.keys[k] = false;
        if (k === 'Space') input.jumpHeld = false;
      });
document.getElementById('start-btn').addEventListener('click', event => {
        if(graphicsPaused||state.started||islandArrival.waiting)return;
        // Sound may only start from the tap itself.
        audio.init();
        islandArrival.open(event.currentTarget,enterIsland);
      });
function enterIsland(){
        if (joyZone && (navigator.maxTouchPoints > 0 || 'ontouchstart' in window)) {
          joyZone.style.left = `${Math.round(window.innerWidth * 0.22)}px`;
          joyZone.style.top = `${Math.round(window.innerHeight * 0.76)}px`;
          joyZone.classList.add('intro-hint');
          setTimeout(() => { joyZone.classList.remove('intro-hint'); }, 2200);
        }
        // Take over the visible orbit, including its lag, without a snap back.
        state.camYaw=state._boomYaw??state.camYaw;
        state.started=true;
        startScreen.style.display = 'none';
        hudEl.style.display = 'block';
        if (window.__bayAquarium) window.__bayAquarium.sync();
        if (window.__v41Companion) {
          let savedBuddy = 'butterfly';
          try { const rawB = trialStorage.getItem(BUDDY_KEY); if (rawB !== null) savedBuddy = rawB || null; } catch (e) {}
          // In older saves the selected companion is the only surviving
          // evidence of that unlock. Never infer the other five species.
          if (Object.hasOwn(state.befriendedSpecies,savedBuddy) && !state.befriendedSpecies[savedBuddy]) {
            state.befriendedSpecies[savedBuddy]=true;
            saveJournalProgress();
          }
          setCompanion(savedBuddy, true);
        }
        // V40: Offline Ecological Growth & Return Surprise Settlement
        (function settleReturnSurprises() {
          const ECO_KEY = 'sunset_island_eco_v1';
          let eco = null;
          try { eco = JSON.parse(trialStorage.getItem(ECO_KEY) || 'null'); } catch (e) {}
          const now = Date.now();
          const elapsedSec = eco && eco.lastVisitTs ? Math.max(0, (now - eco.lastVisitTs) / 1000) : -1;
          let bloomedCount = 0;
          let rareCount = 0;
          if (elapsedSec >= 20) {
            const stepGain = elapsedSec >= 90 ? 2 : 1;
            farmPlots.forEach((p) => {
              if (p.stage === 1 || p.stage === 2) {
                const nextS = Math.min(3, p.stage + stepGain);
                if (nextS === 3 && p.stage < 3) {
                  p.stage = 3; p.growTimer = 0;
                  p.variant = rollBloomVariant();
                  bloomedCount++;
                  if (p.variant !== 'normal') rareCount++;
                  rebuildPlotVisual(p);
                } else if (nextS > p.stage) {
                  p.stage = nextS; p.growTimer = nextS === 2 ? 5.0 : 0;
                  rebuildPlotVisual(p);
                }
              }
            });
            if (elapsedSec >= 120) {
              const emptyPlot = farmPlots.find((p) => p.stage === 0);
              if (emptyPlot) {
                emptyPlot.stage = 1;
                rebuildPlotVisual(emptyPlot);
              }
            }
            if (bloomedCount > 0) saveFarmProgress();
          }
          if (elapsedSec < 0 || elapsedSec >= 20) {
            if (window.__returnGift) {
              window.__returnGift.active = true;
              window.__returnGift.group.visible = true;
            }
          }
          try { trialStorage.setItem(ECO_KEY, JSON.stringify({ lastVisitTs: now })); } catch (e) {}
          window.__ecoTouchTs = () => { try { trialStorage.setItem(ECO_KEY, JSON.stringify({ lastVisitTs: Date.now() })); } catch (e) {} };
          window.addEventListener('pagehide', window.__ecoTouchTs);
          if (elapsedSec >= 20) {
            if (bloomedCount > 0) {
              showToast(`🌸 歡迎回到夢之島！你不在時，魔法花圃有 ${bloomedCount} 株花悄悄綻放了${rareCount > 0 ? '（含稀有發光變異花！）' : ''}`, 3000);
            } else {
              showToast('🌅 歡迎回到夢之島！海風替你送來了新的岸邊驚喜', 2800);
            }
            showToast('🦊 小狐狸在海灣星光生態池旁留下了回歸小禮物，去看看吧！', 3000);
          } else {
            showToast(state.lighthouseLit ? '燈塔已點亮，歡迎回到夢之島！' :
              state.shardsCollected===TOTAL_SHARDS ? '太陽碎片已集齊，前往山頂點亮燈塔吧！' :
              state.shardsCollected ? `已找回 ${state.shardsCollected}/${TOTAL_SHARDS} 塊太陽碎片，繼續探索吧！` :
              `收集 ${TOTAL_SHARDS} 塊太陽碎片，點亮山頂燈塔`, 2800);
            if (!state.shardsCollected) showToast('🐠 海灣旁有星光生態池與回歸小禮物，快去逛逛吧！', 2800);
          }
        })();
        window.IslandFriends?.start();
      }
const photoFilterBtn = document.getElementById('photo-filter-btn');
const photoFilters = [
        { name: '原色', css: 'none' },
        { name: '復古底片', css: 'sepia(0.28) contrast(1.06) saturate(1.18)' },
        { name: '夢幻粉彩', css: 'brightness(1.06) saturate(1.25) hue-rotate(-8deg)' },
        { name: '電影夜藍', css: 'contrast(1.12) saturate(0.92) hue-rotate(14deg)' }
      ];
let photoFilterIdx = 0;
photoFilterBtn.addEventListener('click', () => {
        photoFilterIdx = (photoFilterIdx + 1) % photoFilters.length;
        islandPost.mark('filter');
        const pf = photoFilters[photoFilterIdx];
        canvas.style.filter = pf.css;
        photoFilterBtn.textContent = `🎨 濾鏡：${pf.name}`;
      });
function setPhotoMode(active,groupShot=false) {
        if (active) {
          state.photosTaken = (state.photosTaken || 0) + 1;
          saveJournalProgress();
        }
        document.body.classList.toggle('photo-mode', active);
        if(window.ParkFamily)ParkFamily.frame(active,groupShot);
        photoFilterBtn.style.display = active ? 'block' : 'none';
        if (active) {
          mapModal.classList.remove('open');
          journalModal.classList.remove('open');
        }
      }
const skyModes = [
        { id: 'auto', icon: '🌅', label: '天色：自動（隨碎片變化）' },
        { id: 'sunset', icon: '🌇', label: '天色：金色夕陽' },
        { id: 'dusk', icon: '🌆', label: '天色：夢幻紫暮' },
        { id: 'night', icon: '🌌', label: '天色：璀璨星空' }
      ];
let skyModeIdx = 0;
qualityBtn.addEventListener('click', () => {
        audio.init();
        highQuality = !highQuality;
        try{trialStorage.setItem(qualityKey,highQuality?'high':'smooth')}catch(_){}
        applyQualitySetting();
        showToast(highQuality ? '畫質：精緻高解析（適合平板／旗艦機）' : '畫質：流暢省電模式', 2200);
      });
skyBtn.addEventListener('click', () => {
        audio.init();
        skyModeIdx = (skyModeIdx + 1) % skyModes.length;
        const m = skyModes[skyModeIdx];
        state.skyMode = m.id;
        showToast(m.label, 2000);
      });
const weatherBtn = document.getElementById('weather-btn');
const weatherModes = [
        { id: 'clear', icon: '☀️', label: '天氣：晴朗微風' },
        { id: 'rain', icon: '🌧️', label: '天氣：溫柔細雨與夕陽彩虹' },
        { id: 'firefly', icon: '✨', label: '天氣：漫天螢火微光' },
        { id: 'meteor', icon: '🌠', label: '天氣：星夜許願流星雨' }
      ];
let weatherIdx = 0;
function cycleWeather() {
        audio.init();
        weatherIdx = (weatherIdx + 1) % weatherModes.length;
        const w = weatherModes[weatherIdx];
        state.weatherMode = w.id;
        if(w.id==='meteor'||w.id==='rain')islandPost.mark(w.id);
        showToast(w.label, 2400);
      }
weatherBtn.addEventListener('click', cycleWeather);
const rainCount = 320;
const rainPos = new Float32Array(rainCount * 6);
const rainDrops = [];
for (let i = 0; i < rainCount; i++) {
        rainDrops.push({
          dx: (Math.random() - 0.5) * 44,
          y: Math.random() * 24,
          dz: (Math.random() - 0.5) * 44,
          spd: 14 + Math.random() * 8
        });
      }
const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainLines = new THREE.LineSegments(
        rainGeo,
        new THREE.LineBasicMaterial({ color: 0xdbeeff, transparent: true, opacity: 0.42 })
      );
rainLines.frustumCulled = false;
rainLines.visible = false;
scene.add(rainLines);
const rainbowGroup = new THREE.Group();
const rbColors = [0xff8a80, 0xffcc80, 0xfff59d, 0xa5d6a7, 0x80deea, 0xb39ddb];
rbColors.forEach((col, idx) => {
        const torus = new THREE.Mesh(
          new THREE.TorusGeometry(195 - idx * 3.8, 1.85, 8, 52, Math.PI),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.24, side: THREE.DoubleSide })
        );
        rainbowGroup.add(torus);
      });
rainbowGroup.position.set(15, -18, -45);
rainbowGroup.rotation.y = 0.48;
rainbowGroup.visible = false;
scene.add(rainbowGroup);
const shootingStars = [];
const meteorGeo = new THREE.CylinderGeometry(0.05, 0.22, 16, 6);
meteorGeo.rotateZ(Math.PI * 0.35);
const meteorMat = new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.9 });
let meteorTimer = 1.5;
function spawnShootingStar() {
        const m = new THREE.Mesh(meteorGeo, meteorMat.clone());
        const ang = Math.random() * Math.PI * 2;
        const dist = 210 + Math.random() * 90;
        m.position.set(Math.cos(ang) * dist, 115 + Math.random() * 45, Math.sin(ang) * dist);
        const dir = new THREE.Vector3(-Math.cos(ang) * 55 + (Math.random() - 0.5) * 40, -34, -Math.sin(ang) * 55 + (Math.random() - 0.5) * 40);
        m.lookAt(m.position.clone().add(dir));
        scene.add(m);
        shootingStars.push({ mesh: m, vel: dir, life: 2.2 });
      }
const skyLanterns = [];
const skyLanternBodyGeo = new THREE.CylinderGeometry(0.32, 0.22, 0.56, 8, 1, true);
const skyLanternBodyMat = new THREE.MeshBasicMaterial({ color: 0xffb35c, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
const skyLanternCoreGeo = new THREE.SphereGeometry(0.14, 8, 8);
const skyLanternCoreMat = new THREE.MeshBasicMaterial({ color: 0xfff6d1 });
function launchSkyLantern(originX, originY, originZ) {
        const lg = new THREE.Group();
        const body = new THREE.Mesh(skyLanternBodyGeo, skyLanternBodyMat);
        const core = new THREE.Mesh(skyLanternCoreGeo, skyLanternCoreMat);
        core.position.y = -0.06;
        lg.add(body, core);
        lg.position.set(originX, originY + 1.6, originZ);
        scene.add(lg);
        skyLanterns.push({ group: lg, age: 0, driftX: (Math.random() - 0.5) * 0.8, driftZ: (Math.random() - 0.5) * 0.8 });
        state.lanternsLaunched++;
        recordWish('skyshow');
        saveJournalProgress();
        audio.playShardCollect(2);
        spawnBurst(new THREE.Vector3(originX, originY + 1.6, originZ), 0xffd166, 12, 2.8);
        state.whisperTitle = `🏮 放飛許願天燈（第 ${state.lanternsLaunched} 盞）`;
        state.whisperText = '「暖橘色的紙燈籠承載著願望，順著晚風緩緩飄向群島星空…」';
        state.whisperTimer = 4.8;
      }
