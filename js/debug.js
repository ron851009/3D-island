'use strict';
let debugVisEnabled = false;
let debugVisGroup = null;
let debugPlayerMesh = null;
let debugCamLine = null;
let debugCamHitDot = null;
let debugSeatDot = null;
const debugVisBtnEl = document.getElementById('debug-vis-btn');
const debugVisHudEl = document.getElementById('debug-vis-hud');
const debugVisStatEl = document.getElementById('debug-vis-stat');
function buildDebugVisualizer() {
        if (debugVisGroup) return;
        debugVisGroup = new THREE.Group();
        debugVisGroup.name = '__devDebugVis';
        const matGreen = new THREE.MeshBasicMaterial({ color: 0x38ff7a, wireframe: true, transparent: true, opacity: 0.85 });
        const matRed = new THREE.MeshBasicMaterial({ color: 0xff4757, wireframe: true, transparent: true, opacity: 0.72 });
        const matBlue = new THREE.MeshBasicMaterial({ color: 0x3da9ff, wireframe: true, transparent: true, opacity: 0.72 });
        const matPurple = new THREE.MeshBasicMaterial({ color: 0xd26bff, transparent: true, opacity: 0.9 });
        const matYellow = new THREE.LineBasicMaterial({ color: 0xffe047 });

        debugPlayerMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.65, 12, 1, true), matGreen);
        debugVisGroup.add(debugPlayerMesh);

        colliders.forEach((c) => {
          ensureColliderVerticalBounds(c);
          const h = Math.max(1.2, c.maxY - c.minY);
          const cy = (c.minY + c.maxY) * 0.5;
          if (c.type === 'box') {
            const box = new THREE.Mesh(new THREE.BoxGeometry(c.hx * 2, h, c.hz * 2), matRed);
            box.position.set(c.x, cy, c.z);
            box.rotation.y = c.rot || 0;
            debugVisGroup.add(box);
          } else if (c.r >= 1.2) {
            const cyl = new THREE.Mesh(new THREE.CylinderGeometry(c.r, c.r, h, 14, 1, true), matRed);
            cyl.position.set(c.x, cy, c.z);
            debugVisGroup.add(cyl);
          }
        });

        const addRing = (x, y, z, r) => {
          const ring = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.35, 24, 1, true), matBlue);
          ring.position.set(x, y + 0.2, z);
          debugVisGroup.add(ring);
        };
        if (window.__homeCottageDoor) {
          addRing(window.__homeCottageDoor.x, window.__homeCottageDoor.y, window.__homeCottageDoor.z, 2.85);
        }
        addRing(ferrisX, ferrisY, ferrisZ, 10.8);
        addRing(LIGHTHOUSE_POS.x, LIGHTHOUSE_POS.y, LIGHTHOUSE_POS.z, 6.0);
        if (Array.isArray(cats)) {
          cats.forEach((ct) => addRing(ct.homeX, getTerrainHeight(ct.homeX, ct.homeZ), ct.homeZ, 3.0));
        }

        const addAnchor = (x, y, z, s = 0.28) => {
          const sp = new THREE.Mesh(new THREE.SphereGeometry(s, 10, 10), matPurple);
          sp.position.set(x, y, z);
          debugVisGroup.add(sp);
          return sp;
        };
        if (window.__homeCottageDoor) {
          addAnchor(window.__homeCottageDoor.x, window.__homeCottageDoor.y + 0.9, window.__homeCottageDoor.z, 0.26);
          addAnchor(window.__homeCottageDoor.exitX, window.__homeCottageDoor.y + 0.6, window.__homeCottageDoor.exitZ, 0.22);
        }
        addAnchor(LIGHTHOUSE_POS.x, LIGHTHOUSE_POS.y + 13.35, LIGHTHOUSE_POS.z, 0.55);
        addAnchor(ferrisX, ferrisY + ferrisHubY, ferrisZ, 0.5);
        debugSeatDot = addAnchor(ferrisX, ferrisY + 2, ferrisZ, 0.32);

        const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
        debugCamLine = new THREE.Line(lineGeo, matYellow);
        debugVisGroup.add(debugCamLine);
        debugCamHitDot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe047 }));
        debugCamHitDot.visible = false;
        debugVisGroup.add(debugCamHitDot);

        debugVisGroup.visible = false;
        scene.add(debugVisGroup);
      }
function updateDebugVisualizer(camTarget, desiredCam, camClipDebug) {
        if (!debugVisGroup || !debugVisEnabled) return;
        debugPlayerMesh.position.set(state.pos.x, state.pos.y + 0.825, state.pos.z);
        if (debugCamLine && camTarget && desiredCam) {
          const posAttr = debugCamLine.geometry.attributes.position;
          posAttr.setXYZ(0, camTarget.x, camTarget.y, camTarget.z);
          posAttr.setXYZ(1, desiredCam.x, desiredCam.y, desiredCam.z);
          posAttr.needsUpdate = true;
        }
        if (debugCamHitDot) {
          if (camClipDebug && camClipDebug.hit && camClipDebug.hitPt) {
            debugCamHitDot.position.copy(camClipDebug.hitPt);
            debugCamHitDot.visible = true;
          } else {
            debugCamHitDot.visible = false;
          }
        }
        if (debugSeatDot && Array.isArray(ferrisGondolas) && ferrisGondolas[state.ferrisGondolaIdx || 0]) {
          const gp = ferrisGondolas[state.ferrisGondolaIdx || 0];
          (gp.userData.seatAnchor || gp).getWorldPosition(debugSeatDot.position);
        }
        if (debugVisStatEl) {
          const clipTxt = (camClipDebug && camClipDebug.hit) ? `｜鏡頭擋牆:${camClipDebug.hitKind}` : '｜鏡頭暢通';
          debugVisStatEl.textContent = `Y=${state.pos.y.toFixed(1)}${clipTxt}`;
        }
      }
function setDebugVisMode(on) {
        debugVisEnabled = !!on;
        if (debugVisEnabled) buildDebugVisualizer();
        if (debugVisGroup) debugVisGroup.visible = debugVisEnabled;
        if (debugVisHudEl) debugVisHudEl.style.display = debugVisEnabled ? 'block' : 'none';
        if(debugVisBtnEl){
          debugVisBtnEl.setAttribute('aria-pressed',String(debugVisEnabled));
          document.getElementById('menu-debug-vis-state').textContent=debugVisEnabled?'開啟':'關閉';
        }
        showToast(debugVisEnabled ? '🛠️ 已開啟碰撞與定位除錯顯示 (F9 關閉)' : '🛠️ 已關閉除錯顯示', 2000);
      }
if (debugVisBtnEl) {
        debugVisBtnEl.addEventListener('click', () => setDebugVisMode(!debugVisEnabled));
      }
window.addEventListener('keydown', (e) => {
        if (e.key === 'F9') {
          e.preventDefault();
          setDebugVisMode(!debugVisEnabled);
        }
      });
let userToggledWish = false;
function syncResponsiveHUD() {
        if (!wishCardEl || userToggledWish) return;
        const isCompact = window.innerWidth < 920 || window.innerHeight < 540;
        wishCardEl.classList.toggle('collapsed', isCompact);
      }
window.addEventListener('touchstart', () => {
        document.body.classList.add('using-touch');
      }, { passive: true, once: true });
function handleViewportChange() {
        updateCameraProjection();
        syncResponsiveHUD();
        // Reset active touches on orientation flip so joystick never sticks
        cancelIslandTouches();
      }
window.addEventListener('resize', handleViewportChange);
window.visualViewport?.addEventListener('resize', updateCameraProjection);
window.addEventListener('orientationchange', () => {
  setTimeout(handleViewportChange,120);
  setTimeout(() => { window.scrollTo(0,0); updateCameraProjection(); },450);
});
trimGroundCover7([grassInst]);
trimGroundCover7([stemInst,petalInst,centerInst]);
islandVisibility.init();
window.onload = () => {
        if(!renderer)return;
        syncResponsiveHUD();
        if (animId) cancelAnimationFrame(animId);
        lastTime = performance.now();
        animate(lastTime);
      };

if(renderer){
  loadVillageFixtures();loadIslandFeatures();loadHarbor();startModels();
  document.getElementById('start-btn').disabled=false;
}
