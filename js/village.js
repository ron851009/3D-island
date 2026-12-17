'use strict';
const colliders = [];
// Several collision boxes may refer to the same artwork. Keep the persistent
// group so replacement models and the native scenery use the same sight test.
const cameraWalls = new Map();
function addCameraWall(root, box) {
  box.solidCam = true;
  colliders.push(box);
  if (!cameraWalls.has(root)) cameraWalls.set(root, []);
  cameraWalls.get(root).push(box);
}
const lighthouseGroup = new THREE.Group();
lighthouseGroup.position.copy(LIGHTHOUSE_POS);
const lhBase = new THREE.Mesh(
        new THREE.CylinderGeometry(3.2, 4.1, 4.4, 12),
        new THREE.MeshStandardMaterial({
          color: 0x8a8492,
          map: stoneBrickTex,
          bumpMap: stoneBrickTex,
          bumpScale: 0.18,
          roughness: 0.9
        })
      );
lhBase.position.y = -0.3;
lhBase.castShadow = true;
lhBase.receiveShadow = true;
lighthouseGroup.add(lhBase);
const segHeights = [2.6, 2.6, 2.6, 2.4];
let curY = 1.9;
segHeights.forEach((h, i) => {
        const rBot = 2.65 - i * 0.28;
        const rTop = 2.38 - i * 0.28;
        const mat = new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? 0xf7efe4 : 0xcc4539,
          map: stoneBrickTex,
          bumpMap: stoneBrickTex,
          bumpScale: 0.07,
          roughness: 0.74
        });
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 14), mat);
        seg.position.y = curY + h / 2;
        seg.castShadow = true;
        seg.receiveShadow = true;
        lighthouseGroup.add(seg);
        curY += h;
      });
const ironMat = new THREE.MeshStandardMaterial({ color: 0x2b303d, roughness: 0.65, metalness: 0.3 });
const lhDoor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.9, 0.35), ironMat);
lhDoor.position.set(0, 2.85, 2.5);
lighthouseGroup.add(lhDoor);
[5.5, 8.2, 10.6].forEach((wy, wi) => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.78, 0.25), ironMat);
        const rad = 2.2 - wi * 0.22;
        win.position.set(0, wy, rad);
        lighthouseGroup.add(win);
      });
const balcony = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 1.95, 0.45, 16), ironMat);
balcony.position.y = curY + 0.2;
lighthouseGroup.add(balcony);
const railRing = new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.055, 6, 20), ironMat);
railRing.rotation.x = Math.PI / 2;
railRing.position.y = curY + 1.0;
lighthouseGroup.add(railRing);
for (let r = 0; r < 10; r++) {
        const ra = (r / 10) * Math.PI * 2;
        const rp = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.65, 5), ironMat);
        rp.position.set(Math.cos(ra) * 2.08, curY + 0.68, Math.sin(ra) * 2.08);
        lighthouseGroup.add(rp);
      }
const lanternCoreMat = new THREE.MeshStandardMaterial({
        color: 0xffd27d,
        emissive: 0xff9f1c,
        emissiveIntensity: 0.35,
        roughness: 0.2
      });
const lanternCore = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 2.1, 14), lanternCoreMat);
lanternCore.position.y = curY + 1.45;
const lanternHaloMat = new THREE.SpriteMaterial({
        map: softGlowTex,
        color: 0xffd27d,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
const lanternHalo = new THREE.Sprite(lanternHaloMat);
lanternHalo.position.y = curY + 1.45;
lanternHalo.scale.setScalar(6.5);
lighthouseGroup.add(lanternCore, lanternHalo);
for (let m = 0; m < 8; m++) {
        const ma = (m / 8) * Math.PI * 2;
        const mullion = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.15, 5), ironMat);
        mullion.position.set(Math.cos(ma) * 1.26, curY + 1.45, Math.sin(ma) * 1.26);
        lighthouseGroup.add(mullion);
      }
const lhRoof = new THREE.Mesh(
        new THREE.ConeGeometry(1.9, 2.1, 14),
        new THREE.MeshStandardMaterial({ color: 0xb8372e, roughness: 0.65, flatShading: true })
      );
lhRoof.position.y = curY + 3.45;
lhRoof.castShadow = true;
const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, 1.1, 6), ironMat);
finial.position.y = curY + 4.9;
lighthouseGroup.add(lhRoof, finial);
const beaconLight = new THREE.PointLight(0xffcf70, 0.5, 45);
beaconLight.position.set(0, curY + 1.5, 0);
lighthouseGroup.add(beaconLight);
const beamPivot = new THREE.Group();
beamPivot.position.set(0, curY + 1.5, 0);
const beamMat = new THREE.MeshBasicMaterial({
        color: 0xffe49c,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
const beamGeo = new THREE.ConeGeometry(8.5, 68, 16, 1, true);
beamGeo.translate(0, -34, 0);
beamGeo.rotateX(Math.PI / 2);
const beam1 = new THREE.Mesh(beamGeo, beamMat);
const beam2 = new THREE.Mesh(beamGeo, beamMat);
beam2.rotation.y = Math.PI;
beamPivot.add(beam1, beam2);
lighthouseGroup.add(beamPivot);
const altarRingMat = new THREE.MeshBasicMaterial({
        color: 0xffd166,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide
      });
const altarRing = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.2, 24), altarRingMat);
altarRing.rotation.x = -Math.PI / 2;
altarRing.position.set(0, 0.35, 5.4);
lighthouseGroup.add(altarRing);
scene.add(lighthouseGroup);
const lighthouseWall = { x: LIGHTHOUSE_POS.x, z: LIGHTHOUSE_POS.z, r: 4.85, minY: LIGHTHOUSE_POS.y - 2.0, maxY: LIGHTHOUSE_POS.y + 18.0, solidCam: true, tag: 'lighthouse' };
colliders.push(lighthouseWall);
const windmillGroup = new THREE.Group();
windmillGroup.position.copy(WINDMILL_POS);
const wmFoundation = new THREE.Mesh(
        new THREE.CylinderGeometry(2.35, 2.85, 3.2, 10),
        new THREE.MeshStandardMaterial({ color: 0x8a8492, map: stoneBrickTex, bumpMap: stoneBrickTex, bumpScale: 0.16, roughness: 0.92 })
      );
wmFoundation.position.y = -0.8;
windmillGroup.add(wmFoundation);
const wmTower = new THREE.Mesh(
        new THREE.CylinderGeometry(1.4, 2.3, 8.2, 10),
        new THREE.MeshStandardMaterial({ color: 0xf2e4d0, map: stoneBrickTex, bumpMap: stoneBrickTex, bumpScale: 0.06, roughness: 0.85 })
      );
wmTower.position.y = 4.0;
wmTower.castShadow = true;
windmillGroup.add(wmTower);
const wmRoof = new THREE.Mesh(
        new THREE.ConeGeometry(1.9, 2.2, 10),
        new THREE.MeshStandardMaterial({ color: 0x8b4a3a, roughness: 0.8, flatShading: true })
      );
wmRoof.position.y = 9.1;
windmillGroup.add(wmRoof);
const wmBlades = new THREE.Group();
wmBlades.position.set(0, 7.2, 1.75);
const bladeMat = new THREE.MeshStandardMaterial({ color: 0xf7e7cf, roughness: 0.7 });
const sparMat = new THREE.MeshStandardMaterial({ color: 0x5c3a28, roughness: 0.9 });
for (let i = 0; i < 4; i++) {
        const arm = new THREE.Group();
        arm.rotation.z = (i * Math.PI) / 2;
        const spar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.6, 0.16), sparMat);
        spar.position.y = 2.3;
        const sail = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.4, 0.06), bladeMat);
        sail.position.set(0.45, 2.7, 0.06);
        arm.add(spar, sail);
        wmBlades.add(arm);
      }
windmillGroup.add(wmBlades);
windmillGroup.rotation.y = 0.65;
scene.add(windmillGroup);
colliders.push({ x: WINDMILL_POS.x, z: WINDMILL_POS.z, r: 2.5 });
const archGroup = new THREE.Group();
const archX = 5, archZ = -8, archRot = 0.25;
const cosA = Math.cos(archRot), sinA = Math.sin(archRot);
const leftWorldY = getTerrainHeight(archX - 2.3 * cosA, archZ + 2.3 * sinA);
const rightWorldY = getTerrainHeight(archX + 2.3 * cosA, archZ - 2.3 * sinA);
const archBaseY = Math.max(leftWorldY, rightWorldY);
const minPillarY = Math.min(leftWorldY, rightWorldY) - 3.2;
const pillarTopY = archBaseY + 3.6;
const pillarH = pillarTopY - minPillarY;
archGroup.position.set(archX, 0, archZ);
archGroup.rotation.y = archRot;
const stoneMat = new THREE.MeshStandardMaterial({ color: 0xa69ea8, map: stoneBrickTex, bumpMap: stoneBrickTex, bumpScale: 0.16, roughness: 0.9 });
const stoneDarkMat = new THREE.MeshStandardMaterial({ color: 0x807986, map: stoneBrickTex, bumpMap: stoneBrickTex, bumpScale: 0.18, roughness: 0.92 });
const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(1.15, pillarH, 1.2), stoneMat);
leftPillar.position.set(-2.3, minPillarY + pillarH / 2, 0);
leftPillar.castShadow = true;
leftPillar.receiveShadow = true;
const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(1.15, pillarH, 1.2), stoneMat);
rightPillar.position.set(2.3, minPillarY + pillarH / 2, 0);
rightPillar.castShadow = true;
rightPillar.receiveShadow = true;
const leftPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.2, 1.55), stoneDarkMat);
leftPlinth.position.set(-2.3, leftWorldY - 0.5, 0);
const rightPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.2, 1.55), stoneDarkMat);
rightPlinth.position.set(2.3, rightWorldY - 0.5, 0);
const archCurve = new THREE.Mesh(
        new THREE.TorusGeometry(2.3, 0.56, 7, 14, Math.PI),
        stoneMat
      );
archCurve.position.set(0, pillarTopY - 0.15, 0);
archCurve.castShadow = true;
const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 1.32), stoneDarkMat);
keystone.position.set(0, pillarTopY + 2.25, 0);
keystone.castShadow = true;
archGroup.add(leftPillar, rightPillar, leftPlinth, rightPlinth, archCurve, keystone);
scene.add(archGroup);
villageFixture('arch',archGroup,{width:6.5,height:6.45,depth:1.62,y:archBaseY-.14});
const skyHaloRings = [];
const haloRingMat = new THREE.MeshBasicMaterial({
        color: 0xffe699, transparent: true, opacity: 0.76,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
      });
[
        { x: archX - 3.6, y: pillarTopY + 1.8, z: archZ - 0.6, r: 1.15, sp: 0.65 },
        { x: archX + 3.8, y: pillarTopY + 0.9, z: archZ + 0.8, r: 0.88, sp: -0.82 },
        { x: archX + 0.2, y: pillarTopY + 3.4, z: archZ - 0.2, r: 1.45, sp: 0.52 },
        { x: 10.5, y: getTerrainHeight(10.5, -18) + 4.8, z: -18, r: 1.05, sp: -0.7 },
        { x: 14.0, y: getTerrainHeight(14.0, -28) + 6.2, z: -28, r: 1.25, sp: 0.6 },
        { x: LIGHTHOUSE_POS.x - 5.5, y: LIGHTHOUSE_POS.y + 9.5, z: LIGHTHOUSE_POS.z + 4.0, r: 1.55, sp: -0.55 }
      ].forEach((hr, idx) => {
        const rg = new THREE.Group();
        rg.position.set(hr.x, hr.y, hr.z);
        const outerR = new THREE.Mesh(new THREE.RingGeometry(hr.r * 0.86, hr.r, 28), haloRingMat);
        const innerR = new THREE.Mesh(new THREE.RingGeometry(hr.r * 0.62, hr.r * 0.69, 24), haloRingMat);
        const glowSp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: softGlowTex, color: 0xffdc85, transparent: true, opacity: 0.34,
          depthWrite: false, blending: THREE.AdditiveBlending
        }));
        glowSp.scale.set(hr.r * 3.2, hr.r * 3.2, 1);
        rg.add(outerR, innerR, glowSp);
        scene.add(rg);
        skyHaloRings.push({ group: rg, baseY: hr.y, speed: hr.sp, phase: idx * 1.15 });
      });
const skyCloudSea = [];
const skyCloudMat = new THREE.MeshStandardMaterial({
        color: 0xfff0e2,
        emissive: 0xffae78,
        emissiveIntensity: 0.30,
        roughness: 0.92,
        transparent: true,
        opacity: 0.88
      });
const cloudPuffGeo = new THREE.IcosahedronGeometry(1, 1);
for (let ci = 0; ci < 18; ci++) {
        const ang = (ci / 18) * Math.PI * 2 + (ci % 3) * 0.14;
        const dist = 165 + (ci % 4) * 34;
        const baseY = 26 + (ci % 5) * 11;
        const cg = new THREE.Group();
        const puffCount = 4 + (ci % 3);
        for (let p = 0; p < puffCount; p++) {
          const pm = new THREE.Mesh(cloudPuffGeo, skyCloudMat);
          const sc = (7.5 + ((ci + p) % 4) * 3.2) * (p === 0 ? 1.35 : 0.92);
          pm.scale.set(sc * 1.55, sc * 0.72, sc * 1.15);
          pm.position.set((p - puffCount / 2) * sc * 0.92, (p % 2) * sc * 0.28, ((p * 3) % 5 - 2) * sc * 0.32);
          cg.add(pm);
        }
        cg.position.set(Math.cos(ang) * dist, baseY, Math.sin(ang) * dist);
        cg.lookAt(0, baseY, 0);
        scene.add(cg);
        skyCloudSea.push({ group: cg, angle: ang, dist, baseY, speed: 0.0045 + (ci % 3) * 0.0022, phase: ci * 0.7 });
      }
const skySeabirds = [];
for (let bi = 0; bi < 14; bi++) {
        const {mesh:bg,fly}=islandJoints.bird(0xfff8ef,true);
        const orbitR = 32 + (bi % 5) * 18;
        const orbitY = 18 + (bi % 4) * 5.5;
        const cx = bi < 7 ? 12 : -36;
        const cz = bi < 7 ? -22 : 18;
        scene.add(bg);
        skySeabirds.push({ group: bg, fly, cx, cz, orbitR, orbitY, ang: (bi / 14) * Math.PI * 2, speed: 0.16 + (bi % 4) * 0.045, flapSp: 6.2 + (bi % 3) * 1.1, phase: bi * 0.85 });
      }
colliders.push({ x: archX - 2.3 * cosA, z: archZ + 2.3 * sinA, r: 0.85 });
colliders.push({ x: archX + 2.3 * cosA, z: archZ - 2.3 * sinA, r: 0.85 });
const pierGroup = new THREE.Group();
pierGroup.position.set(harborPier.x,harborPier.top-.08,harborPier.z);
pierGroup.rotation.y=harborPier.yaw;
// A shallow dock cannot be swum through, even while its model is loading.
colliders.push({type:'box',tag:'pier-deck',x:harborPier.x,z:harborPier.z,
  hx:harborPier.halfWidth,hz:harborPier.halfLength,rot:harborPier.yaw,
  minY:-2,maxY:harborPier.top-.48});
const woodMat = new THREE.MeshStandardMaterial({ color: 0x9c6d4c, map: woodGrainTex, bumpMap: woodGrainTex, bumpScale: 0.12, roughness: 0.86 });
const woodDarkMat = new THREE.MeshStandardMaterial({ color: 0x6e4830, map: woodGrainTex, bumpMap: woodGrainTex, bumpScale: 0.14, roughness: 0.9 });
[-1.15, 1.15].forEach((sx) => {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 11.2), woodDarkMat);
        beam.position.set(sx, -0.1, 0);
        pierGroup.add(beam);
      });
for (let p = -5.2; p <= 5.2; p += 0.56) {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.12, 0.46), woodMat);
        plank.position.set(0, 0.02 + (Math.sin(p * 3) * 0.015), p);
        plank.receiveShadow = true;
        plank.castShadow = true;
        pierGroup.add(plank);
      }
[-4.6, -2.2, 0.2, 2.6, 4.8].forEach((pz) => {
        [-1.22, 1.22].forEach((px) => {
          const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 5.2, 7), woodDarkMat);
          piling.position.set(px, -2.15, pz);
          piling.castShadow = true;
          pierGroup.add(piling);
        });
      });
scene.add(pierGroup);
const boatGroup = new THREE.Group();
const boatState = { x: 46.5, z: 36.5, yaw: -0.65, speed: 0 };
boatGroup.position.set(boatState.x, 0.15, boatState.z);
boatGroup.rotation.y = boatState.yaw;
const hullMat = new THREE.MeshStandardMaterial({ color: 0x8f4934, roughness: 0.78 });
const trimWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf7efe4, roughness: 0.72 });
const hullBody = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 8, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52), hullMat);
hullBody.scale.set(0.95, 0.85, 2.35);
hullBody.position.y = 0.42;
const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.88, 0.12, 10), woodMat);
deck.scale.set(0.92, 1, 2.25);
deck.position.y = 0.42;
const gunwale = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.07, 6, 16), trimWhiteMat);
gunwale.rotation.x = Math.PI / 2;
gunwale.scale.set(0.95, 2.28, 1);
gunwale.position.y = 0.48;
const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 5.45, 8), woodDarkMat);
mast.position.set(0, 2.98, 0.28);
const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 2.35, 6), woodDarkMat);
boom.rotation.x = Math.PI / 2;
boom.position.set(0, 2.62, -0.88);
const sailMat = new THREE.MeshStandardMaterial({ color: 0xfff3de, roughness: 0.65, side: THREE.DoubleSide });
const mainSailGeo = new THREE.BufferGeometry();
mainSailGeo.setAttribute('position', new THREE.Float32BufferAttribute([
        0, 2.64, 0.22,   0, 5.48, 0.22,   0.18, 2.66, -1.98
      ], 3));
mainSailGeo.computeVertexNormals();
const mainSail = new THREE.Mesh(mainSailGeo, sailMat);
const jibGeo = new THREE.BufferGeometry();
jibGeo.setAttribute('position', new THREE.Float32BufferAttribute([
        0, 2.15, 0.40,   0, 5.10, 0.30,   -0.14, 1.15, 2.22
      ], 3));
jibGeo.computeVertexNormals();
const jibSail = new THREE.Mesh(jibGeo, new THREE.MeshStandardMaterial({ color: 0xf4cfa0, roughness: 0.68, side: THREE.DoubleSide }));
const pennant = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.55, 3),
        new THREE.MeshBasicMaterial({ color: 0xe64538 })
      );
pennant.rotation.x = -Math.PI / 2;
pennant.position.set(0, 5.72, -0.08);
const boatSeatMat = new THREE.MeshStandardMaterial({ color: 0xb67b4b, map: woodGrainTex, roughness: 0.78 });
const boatHelmBench = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.11, 0.44), boatSeatMat);
boatHelmBench.position.set(0, 0.62, -0.45);
const boatBowBench = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.10, 0.38), boatSeatMat);
boatBowBench.position.set(0, 0.60, 0.92);
const boatBackrest = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.34, 0.08), boatSeatMat);
boatBackrest.position.set(0, 0.84, -0.68);
const boatTiller = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.95, 6), woodDarkMat);
boatTiller.rotation.x = Math.PI * 0.46;
boatTiller.position.set(0.18, 0.76, -1.25);
const boatSeatAnchor = new THREE.Object3D();
boatSeatAnchor.position.set(0, 0.68, -0.42);
boatGroup.add(hullBody, deck, gunwale, boatHelmBench, boatBowBench, boatBackrest, boatTiller, boatSeatAnchor, mast, boom, mainSail, jibSail, pennant);
scene.add(boatGroup);
// Sample the rendered terrain beneath the rotated footprint, including downhill corners.
function plotLevels(x,z,hx,hz,yaw=0){
        const c=Math.cos(yaw),s=Math.sin(yaw);
        let low=Infinity,high=-Infinity;
        for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
          const u=hx*i/3,v=hz*j/3;
          const h=treeGround(x+c*u+s*v,z-s*u+c*v);
          low=Math.min(low,h);high=Math.max(high,h);
        }
        return {low,high};
      }
function addCottage(x, z, rotY) {
        const {low,high}=plotLevels(x,z,1.74,3.25,rotY);
        const y = high + .28;
        const g = new THREE.Group();
        g.position.set(x, y, z);
        g.rotation.y = rotY;
        const found = new THREE.Mesh(
          new THREE.BoxGeometry(4.1, 2.8, 3.5),
          new THREE.MeshStandardMaterial({ color: 0x7a7482, roughness: 0.94 })
        );
        found.position.y = -1.1;
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(3.8, 2.6, 3.2),
          new THREE.MeshStandardMaterial({ color: 0xf5e8d4, roughness: 0.85 })
        );
        body.position.y = 1.25;
        body.castShadow = true;
        const roof = new THREE.Mesh(
          new THREE.ConeGeometry(3.15, 1.85, 4),
          new THREE.MeshStandardMaterial({ color: 0xcc583c, map: roofTileTex, bumpMap: roofTileTex, bumpScale: 0.14, roughness: 0.78 })
        );
        roof.position.y = 3.35;
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        const chimney = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 1.35, 0.55),
          new THREE.MeshStandardMaterial({ color: 0x8b8491, roughness: 0.9 })
        );
        chimney.position.set(1.05, 3.45, -0.55);
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.4, 0.14), woodDarkMat);
        door.position.set(-0.65, 0.72, 1.6);

        const glowWinMat = new THREE.MeshBasicMaterial({ color: 0xffd782 });
        function addFramedWindow(wx, wy, wz, ry) {
          const wg = new THREE.Group();
          wg.position.set(wx, wy, wz);
          wg.rotation.y = ry;
          const frame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.86, 0.12), woodDarkMat);
          const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), glowWinMat);
          glass.position.z = 0.07;
          const barV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.04), woodDarkMat);
          barV.position.z = 0.08;
          const barH = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.06, 0.04), woodDarkMat);
          barH.position.z = 0.08;
          const winHalo = new THREE.Sprite(new THREE.SpriteMaterial({
            map: softGlowTex,
            color: 0xffcf70,
            transparent: true,
            opacity: 0.38,
            depthWrite: false,
            blending: THREE.AdditiveBlending
          }));
          winHalo.position.z = 0.25;
          winHalo.scale.setScalar(2.1);
          wg.add(frame, glass, barV, barH, winHalo);
          g.add(wg);
        }
        addFramedWindow(0.8, 1.45, 1.6, 0);
        addFramedWindow(1.9, 1.45, 0, Math.PI / 2);
        addFramedWindow(-1.9, 1.45, 0, -Math.PI / 2);
        g.add(found, body, roof, chimney, door);
        window.__v4CottageSlots = window.__v4CottageSlots || [];
        // The GLB has a longer footprint than the temporary house. Keep its stone footing.
        const top=-.39,bottom=low-y-.22;
        const base=new THREE.Mesh(new THREE.BoxGeometry(3.48,top-bottom,6.5),stoneMat);
        base.position.set(0,(top+bottom)*.5,0);
        base.receiveShadow=true;
        g.add(base);
        window.__v4CottageSlots.push({ group: g, scale: 3.35, yOff: -0.45, keep: [base] });
        scene.add(g);
        addCameraWall(g, { type: 'box', x, z, hx: 2.02, hz: 3.28, rot: rotY, minY: low - .4, maxY: y + 4.55, tag: 'cottage' });
      }
addCottage(-34, 28, 0.4);
addCottage(-14, 46, 2.7);
addCottage(27.5, 25.5, -1.70);
addCottage(52, -16, -0.8);
const vStoneMat = new THREE.MeshStandardMaterial({ color: 0xc8bfb2, map: stoneBrickTex, bumpMap: stoneBrickTex, bumpScale: 0.07, roughness: 0.88 });
const vWoodMat = new THREE.MeshStandardMaterial({ color: 0x855537, map: woodGrainTex, bumpMap: woodGrainTex, bumpScale: 0.08, roughness: 0.88 });
const vAwningRed = new THREE.MeshStandardMaterial({ color: 0xd6533e, roughness: 0.72 });
const vAwningCream = new THREE.MeshStandardMaterial({ color: 0xfff3de, roughness: 0.72 });
{
        const wx = -1.75, wz = 21.4;
        const wy = treeGround(wx,wz)-.07;
        const wg = new THREE.Group();
        wg.position.set(wx, wy, wz);
        const wellRim = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.78, 12), vStoneMat);
        wellRim.position.y = 0.36;
        wellRim.castShadow = true;
        wellRim.receiveShadow = true;
        const wellWater = new THREE.Mesh(new THREE.CircleGeometry(0.76, 12), new THREE.MeshStandardMaterial({ color: 0x3ba9c4, roughness: 0.15 }));
        wellWater.rotation.x = -Math.PI / 2;
        wellWater.position.y = 0.62;
        [-0.78, 0.78].forEach((px) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.6, 6), vWoodMat);
          post.position.set(px, 1.25, 0);
          wg.add(post);
        });
        const roof = new THREE.Mesh(new THREE.ConeGeometry(1.32, 0.78, 4), new THREE.MeshStandardMaterial({ color: 0xc24f3c, map: roofTileTex, roughness: 0.76 }));
        roof.position.y = 2.35;
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        wg.add(wellRim, wellWater, roof);
        scene.add(wg);
        villageFixture('well',wg,{width:2.78,height:3.08,y:-.13,angle:.32,pivotX:.21});
        colliders.push({ x: wx, z: wz, r: 1.08,h:2.96 });
      }
{
        const mx = -6.5, mz = 21.5;
        const plot=plotLevels(mx,mz,1.5,.93,.45);
        const my = plot.high+.01;
        const mg = new THREE.Group();
        mg.position.set(mx, my, mz);
        mg.rotation.y = 0.45;
        const counter = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 1.15), vWoodMat);
        counter.position.y = 0.42;
        counter.castShadow = true;
        counter.receiveShadow = true;
        [[-1.15, -0.45], [1.15, -0.45], [-1.15, 0.45], [1.15, 0.45]].forEach(([px, pz]) => {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 2.2, 6), vWoodMat);
          p.position.set(px, 1.1, pz);
          mg.add(p);
        });
        for (let si = 0; si < 5; si++) {
          const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.10, 1.55), si % 2 === 0 ? vAwningRed : vAwningCream);
          stripe.position.set((si - 2) * 0.54, 2.24, 0.08);
          stripe.rotation.x = 0.22;
          stripe.castShadow = true;
          mg.add(stripe);
        }
        [-0.65, 0.65].forEach((bx, bi) => {
          const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.22, 0.26, 8), new THREE.MeshStandardMaterial({ color: 0xc99a5b, roughness: 0.9 }));
          basket.position.set(bx, 0.96, 0.15);
          const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 7), new THREE.MeshStandardMaterial({ color: bi === 0 ? 0xff7733 : 0xffd147, roughness: 0.6 }));
          fruit.position.set(bx, 1.10, 0.15);
          mg.add(basket, fruit);
        });
        scene.add(mg);
        const footing=new THREE.Mesh(new THREE.BoxGeometry(2.9,my-plot.low+.14,1.78),vWoodMat);
        footing.position.y=-(my-plot.low+.14)/2;
        mg.add(footing);
        villageFixture('stall',mg,{width:3.05,height:2.96,depth:1.86,y:-.06,keep:[footing]});
        colliders.push({ type:'box', x:mx, z:mz, hx:1.45, hz:.89, rot:mg.rotation.y, h:2.9 });
      }
{
        const rx = 10.5, rz = 19.5;
        const ry = treeGround(rx,rz);
        const rg = new THREE.Group();
        rg.position.set(rx, ry, rz);
        rg.rotation.y = -0.5;
        [[-0.95, 0], [0.95, 0]].forEach(([px, pz]) => {
          const bottom=treeGround(rx+px*Math.cos(-.5),rz-px*Math.sin(-.5))-ry-.10;
          const p = new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,1.725-bottom,6),vWoodMat);
          p.position.set(px,(1.725+bottom)/2,pz);
          rg.add(p);
        });
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.1, 6), vWoodMat);
        bar.rotation.z = Math.PI / 2;
        bar.position.y = 1.62;
        const netCloth = new THREE.Mesh(
          new THREE.PlaneGeometry(1.5, 0.95),
          new THREE.MeshStandardMaterial({ color: 0xe6d6bc, side: THREE.DoubleSide, roughness: 0.92 })
        );
        netCloth.position.set(0, 1.15, 0.05);
        netCloth.rotation.x = 0.08;
        rg.add(bar, netCloth);
        scene.add(rg);
        colliders.push({type:'box',x:rx,z:rz,hx:1.02,hz:.07,rot:rg.rotation.y,minY:ry-.55,maxY:ry+1.75,tag:'net-rack'});
      }
const npcs = [];
// Merge the stitched details into five animated parts per villager.
const villageCloth614 = new THREE.MeshStandardMaterial({vertexColors:true, roughness:.98, metalness:0});
const villageShapes614 = [new THREE.SphereGeometry(1,6,4),new THREE.SphereGeometry(1,9,6),new THREE.SphereGeometry(1,14,9)];
function villagePart614(name,draw) {
  const pos=[], normals=[], colors=[], indices=[];
  const matrix=new THREE.Matrix4(), normalMatrix=new THREE.Matrix3(), point=new THREE.Vector3();
  function add(geo,color,x,y,z,w=1,h=1,d=1,roll=0,yaw=0,pitch=0) {
    const tint=new THREE.Color(color),base=pos.length/3;
    matrix.makeRotationFromEuler(new THREE.Euler(pitch,yaw,roll)).scale(point.set(w,h,d)).setPosition(x,y,z);
    normalMatrix.getNormalMatrix(matrix);
    for(const idx of geo.index.array)indices.push(base+idx);
    for(let i=0;i<geo.attributes.position.count;i++){
      point.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(matrix);
      pos.push(point.x,point.y,point.z);
      point.fromBufferAttribute(geo.attributes.normal,i).applyNormalMatrix(normalMatrix);
      normals.push(point.x,point.y,point.z);
      const k=.94+.08*point.y;
      colors.push(tint.r*k,tint.g*k,tint.b*k);
    }
  }
  const oval=(c,x,y,z,w,h,d,roll=0,yaw=0,pitch=0)=>add(villageShapes614[Math.max(w,d)>.24?2:Math.max(w,h,d)>.11?1:0],c,x,y,z,w,h,d,roll,yaw,pitch);
  const turned=(c,profile,depth=1,x=0,z=0)=>add(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),16),c,x,0,z,1,1,depth);
  draw(oval,turned,add,()=>pos.length/3);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(indices);
  const mesh=new THREE.Mesh(g,villageCloth614);
  mesh.name='villager-'+name;
  mesh.castShadow=true;
  return mesh;
}
// Keeper dimensions in thousandths of a world unit. Merge each animated part once.
function lighthouseKeeper614(){
  const skin=0xf3b48a, pink=0xe89271, ivory=0xfff5db, wool=0xf4dcad, rib=0xd7b584,
    leather=0xb77738, edge=0x754225, gold=0xffc560, blue=0x354c69, navy=0x202c40,
    red=0xbe4936, ink=0x402224, silver=0xd7c8ac;
  function part(name,draw){
    const ranges=[];
    const mesh=villagePart614(name,(_,__,add,cursor)=>{
      const mark=region=>ranges.push([cursor(),region]);
      const ball=(c,x,y,z,a,b,d,r=0,t=0,p=0)=>add(new THREE.SphereGeometry(1,a>90?22:a>23?12:8,a>90?14:a>23?8:5),c,x/1000,y/1000,z/1000,a/1000,b/1000,d/1000,r,t,p);
      function line(c,r,pts){
        const path=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));
        add(new THREE.TubeGeometry(path,pts.length*2,r,5,false),c,0,0,0,.001,.001,.001);
      }
      // Cross sections from bottom to top, with optional open front for the vest.
      function loft(c,rows,gap=false,n=24){
        const v=[],ix=[];
        rows.forEach(([y,w,d,x=0,z=0,g=0],j)=>{
          for(let i=0;i<=(gap?n:n-1);i++){
            const a=g+(Math.PI*2-2*g)*i/n;
            v.push(x+w*Math.sin(a),y,z+d*Math.cos(a));
            if(j&&i<n){
              const k=j*(gap?n+1: n)+i,b=k-(gap?n+1:n),l=i===n-1&&!gap?1-n:1;
              ix.push(b,b+l,k,k,b+l,k+l);
            }
          }
        });
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals();
        add(geo,c,0,0,0,.001,.001,.001);
      }
      draw(ball,line,loft,mark);
    });
    return {mesh,ranges};

  }
  const lower=part('lower',(b,l,f,mark)=>{
    mark('hips');
    b(blue,0,670,0,259,135,177);
    for(const s of [-1,1]){
      const x=s*137;
      mark('leg'+s);
      f(blue,[[174,85,87,x],[233,97,98,x],[267,111,113,x],[288,101,106,x],[374,120,122,x,10],[403,114,119,x],[525,127,139,x],[640,139,155,x*.9],[710,119,128,x*.9]]);
      f(0x626d76,[[179,92,92,x],[186,109,111,x],[239,112,112,x],[246,100,106,x]]);
      mark('boot'+s);
      b(0x422b25,x,38,46,115,38,177);
      b(0x895135,x,88,51,111,68,167);
      b(0x754127,x,134,-5,98,89,110);
      for(let i=0;i<3;i++)l(0xd09a63,5,[[x-50,126+i*14,135-i*14],[x,142+i*12,146-i*16],[x+50,126+i*14,135-i*14]]);
    }
  });
  const torso=part('coat',(b,l,f,mark)=>{
    mark('chest');
    f(wool,[[660,209,160],[689,270,207],[758,279,222],[800,292,236],[903,293,240],[1090,257,197],[1175,250,168],[1230,145,125],[1260,0,0]]);
    l(edge,4,[[-210,1093,-148],[-150,1070,-191],[0,1042,-231],[150,1070,-191],[210,1093,-148]]);
    l(0xdca057,4,[[0,1041,-230],[0,990,-236],[0,868,-256],[0,715,-241],[0,652,-236]]);
    for(let i=-4;i<=4;i++)l(rib,3,[[i*23,688,208-i*i*1.1],[i*23,760,222-i*i*.9]]);
    const vest=[[644,284,224,0,0,.42],[652,303,235,0,0,.38],[715,307,240,0,0,.36],[868,312,255,0,0,.32],[990,296,235,0,0,.34],[1100,281,215,0,0,.46],[1184,265,195,0,0,.6],[1217,215,170,0,0,.78],[1230,141,141,0,0,.92]];
    f(leather,vest,true,36);
    for(const s of [-1,1]){
      l(edge,8,vest.map(([y,w,d,,,a])=>[s*w*Math.sin(a),y,d*Math.cos(a)]));
      l(0xf0b966,3,vest.map(([y,w,d,,,a])=>[s*w*Math.sin(a+.053),y,d*Math.cos(a+.053)]));
      for(let i=0;i<8;i++){
        const y=772+i*38,z=239-Math.pow((y-865)/39,2);
        b(0xffebc5,s*14,y,z,13,30,8,-s*.66);
      }
      b(0xc88b47,s*208,794,185,76,85,18,0,s*.72);
      b(0xe1a354,s*207,848,193,78,27,22,0,s*.72);
      b(gold,s*219,841,212,11,12,9);
      l(edge,4,[[s*112,1060,200],[s*192,1027,179],[s*257,1062,103]]);
    }
    for(const y of [744,868,992]){
      const z=y===868?244:224;
      b(edge,-129,y,z,18,20,10);b(gold,-129,y+2,z+6,13,15,8);
      b(edge,130,y,z,19,5,5);
    }
    b(skin,0,1250,0,135,120,125);
    b(0x91372e,0,1208,0,228,78,213,.11);
    b(red,0,1236,0,225,69,216,-.13);
    for(const s of [-1,1])f(red,[[1040,0,0,s*72,217],[1108,32,18,s*52,225],[1182,22,18,s*14,217]],false,12);
    b(red,0,1179,217,48,45,38,.5);
  });
  function arm(s){
    return part(s<0?'left':'right',(b,l,f,mark)=>{
      mark('sleeve'+s);
      f(wool,[[706,69,71,s*370,38],[791,89,93,s*365,21],[823,98,104,s*362,16],[923,85,98,s*344],[960,94,102,s*335],[1087,103,112,s*300],[1146,96,103,s*276],[1198,61,75,s*255],[1210,0,0,s*242]]);
      f(0xedd1a0,[[695,76,78,s*370,38],[708,85,85,s*370,38],[765,86,89,s*368,30],[774,77,81,s*368,30]]);
      for(let i=-2;i<=2;i++)l(rib,3,[[s*370+i*25,702,122-i*i*4],[s*368+i*25,767,117-i*i*4]]);
      for(let j=0;j<8;j++)for(const k of [-1,1])b(0xffeac3,s*(366-j*10)+k*12,800+j*42,113-j*1.3,11,27,7,-k*.65);
      if(s===1){
        // Carry the original luminous core inside a brass storm lantern.
        mark('lantern');
        const brass=0x80502a;
        l(brass,8,[[297,504,96],[314,563,96],[371,578,96],[427,560,96],[443,504,96]]);
        f(brass,[[296,0,0,370,96],[298,90,90,370,96],[319,92,92,370,96],[334,68,68,370,96]],false,8);
        f(brass,[[473,88,88,370,96],[484,99,99,370,96],[523,41,41,370,96],[535,25,25,370,96],[535,0,0,370,96]],false,8);
        for(const dx of [-1,1])for(const dz of [-1,1])l(brass,7,[[370+dx*49,323,96+dz*49],[370+dx*57,482,96+dz*57]]);
        b(gold,370,508,135,13,13,10);
      }
      mark('elbow'+s);
      b(0xedd1a0,s*370,700,38,76,17,78);
      b(skin,s*370,696,42,56,60,53);
      mark('hand'+s);
      b(skin,s*372,644,53,65,83,62,-s*.09);
      for(let i=0;i<4;i++){
        if(s<0)mark('finger'+i);
        b(skin,s*(337+i*24),593+i*4,72,17,44,29,-s*.23);
      }
      mark('hand'+s);
      b(skin,s*321,635,96,24,47,27,-s*.33);
    });
  }
  const portrait=part('portrait',(b,l,f,mark)=>{
    mark('head');
    b(silver,0,12,-59,262,253,221);
    for(let i=-4;i<=4;i++){
      const a=i*.31;
      b(i%2?0xe8dcc3:0xefe3c8,202*Math.sin(a),-15,-60-179*Math.cos(a),65,131,51,.19,a*-1);
    }
    b(skin,0,-3,6,250,250,232);
    b(ivory,0,-145,50,236,155,204);
    b(skin,0,-106,181,135,74,78);
    for(let i=-5;i<=5;i++){
      const a=i*.29,x=197*Math.sin(a),z=53+162*Math.cos(a),h=35*Math.abs(a);
      f(i%3?ivory:0xf5e8cf,[[-309+h*2.5,1,1,x*.93,z-11],[-253+h*2,42,40,x,z],[-188+h,50,48,x,z],[-151+h,31,25,x,z-5]],false,12);
    }
    mark('mouth');
    b(0x752f29,0,-145,253,48,6,5);
    l(ink,6,[[-62,-139,249],[0,-151,252],[62,-139,249]]);
    for(const s of [-1,1]){
      mark('head');
      b(skin,s*250,-27,9,48,66,43,s*-.21);
      b(pink,s*265,-26,42,22,40,12);
      for(let j=0;j<3;j++)b(ivory,s*(225+j*5),55-j*38,65-j*12,29,86,49,s*.45);
      b(0xf6a27d,s*143,-57,174,65,44,20,0,s*.65);
      mark('eyes');
      b(0xffefda,s*94,3,218,45,28,12,0,s*.39);
      b(ink,s*91,5,228,24,28,13,0,s*.39);
      b(0xffffff,s*91-6,15,241,7,8,5);
      l(ink,5,[[s*50,7,237],[s*89,29,226],[s*140,8,198]]);
      mark('head');
      l(0xb66a4b,3,[[s*60,-26,230],[s*102,-36,213],[s*139,-25,193]]);
      l(silver,16,[[s*45,65,226],[s*94,78,208],[s*157,55,170]]);
      l(ivory,12,[[s*45,71,232],[s*94,84,216],[s*157,60,177]]);
      b(ivory,s*66,-93,255,83,38,43,-s*.34);
      l(ivory,17,[[s*88,-104,265],[s*139,-113,236],[s*173,-92,203]]);
    }
    b(skin,0,-11,225,39,74,37);
    b(pink,0,-46,258,61,46,48);
    b(0xffcca1,-15,-32,301,13,7,4);
    f(blue,[[111,240,239],[139,274,262],[184,310,296,0,7],[235,302,294,0,12],[302,213,220,0,26],[335,112,118,0,32],[347,0,0,0,36]],false,36);
    f(navy,[[104,255,246],[114,269,255],[151,275,266],[158,267,264]],false,36);
    b(navy,0,109,182,255,24,164,0,0,.12);
    b(0x48627e,0,114,180,245,21,160,0,0,.12);
    for(const s of [-1,1])b(gold,s*232,132,129,14,15,13);
    addAnchor(b,l);
  });
  function addAnchor(b,l){
    l(gold,8,[[0,167,292],[0,220,307],[0,251,299]]);
    l(gold,7,[[-28,226,305],[0,226,308],[28,226,305]]);
    l(gold,8,[[-49,201,302],[-34,183,299],[0,168,292],[34,183,299],[49,201,302]]);
    b(gold,0,257,299,17,17,8);b(navy,0,257,307,8,8,3);
  }
  return rigIslandVillager([lower,torso,portrait,arm(-1),arm(1)]);
}
function createVillagerNPC(spec) {
        const ng = new THREE.Group();
        const ny = getWalkableHeight(spec.x,spec.z);
        ng.position.set(spec.x, ny, spec.z);
        ng.rotation.y = spec.yaw;
        const {id,coatHex:coat,lowerHex:lowerColor,hatHex:hat,hairHex:hair}=spec;
        const useRig=typeof rigIslandVillager==='function';
        const evening=typeof eveningPortrait617==='function'&&(id==='scholar'||id==='teahost');
        const trio=useRig&&typeof islandPortrait616==='function'&&(evening||['grandma','captain','painter'].includes(id));
        const motion=trio?islandPortrait616(id):id==='grandpa'&&useRig?lighthouseKeeper614():null;
        const {lower,torso,headG,lArm,rArm}=motion||standardVillager();
        if(motion) ng.add(motion.mesh);
        else ng.add(lower,torso,headG,lArm,rArm);
        function standardVillager(){
        const trim={grandpa:0xc45942,grandma:0x98a46c,captain:0xe29a51,painter:0xe87d80,scholar:0x70a9ac,teahost:0xa64957}[id]||0xb75f48;
        const skin=0xffcfad,cream=0xffedcd,gold=0xe8b366,boot=0x714533,ink=0x28171c;
        const lower=villagePart614('lower',(oval,turned)=>{
          for(const s of [-1,1]){
            const x=s*.132;
            turned(lowerColor,[[.073,.21],[.085,.284],[.11,.321],[.109,.435],[.132,.61],[.125,.675]],1.04,x);
            turned(boot,[[.09,.052],[.104,.13],[.09,.225],[.107,.28],[.07,.294]],1.04,x);
            oval(boot,x,.09,.046,.109,.087,.165,0,s*.09);
            oval(0x442e2c,x,.035,.05,.11,.035,.164);
            turned(0x976043,[[.101,.23],[.111,.25],[.11,.282],[.09,.288]],1.04,x);
          }
          if(!spec.beard){
            turned(lowerColor,[[.12,.342],[.345,.342],[.361,.36],[.32,.529],[.236,.797]],.785);
            turned(trim,[[.347,.387],[.356,.39],[.35,.409],[.34,.413]],.785);
          }
        });
        const torso=villagePart614('coat',(oval,turned)=>{
          turned(coat,[[.12,.626],[.284,.62],[.315,.65],[.315,.70],[.259,.969],[.257,1.118],[.23,1.196],[.14,1.251],[.09,1.255]],.808);
          turned(trim,[[.309,.656],[.321,.664],[.321,.69],[.31,.698]],.809);
          oval(skin,0,1.267,0,.121,.147,.119);
          oval(cream,0,1.225,0,.232,.08,.214);
          oval(trim,0,1.208,.005,.235,.065,.226);
          for (const s of [-1,1]){
            oval(cream,s*.096,1.135,.182,.058,.128,.033,-s*.78,s*.33);
            oval(new THREE.Color(coat).multiplyScalar(.74),s*.189,.805,.183,.072,.02,.014,-s*.4,s*.63);
          }
          oval(trim,.119,1.096,.212,.046,.147,.031,.33);
          oval(gold,.085,1.193,.221,.034,.033,.019);
          for(const [y,z] of [[1.015,.211],[.887,.229],[.762,.247]])oval(gold,0,y,z,.021,.021,.014);
        });
        function makeSleeve(s) {
          return villagePart614(s<0?'left':'right',oval=>{
            oval(coat,s*.286,.994,.015,.103,.269,.113,s*.245,0,-.175);
            oval(trim,s*.331,.806,.051,.089,.061,.101,s*.245,0,-.19);
            oval(cream,s*.34,.773,.057,.076,.039,.081,s*.245,0,-.19);
            oval(skin,s*.352,.714,.067,.062,.085,.069,s*.135);
            oval(skin,s*.323,.72,.119,.032,.05,.032,-s*.34);
          });
        }
        const lArm=makeSleeve(-1),rArm=makeSleeve(1);
        const headG=new THREE.Group();
        headG.position.y=1.50;
        headG.add(villagePart614('portrait',(oval,turned,add)=>{
          oval(skin,0,-.005,.01,.263,.252,.241);
          oval(hair,0,.033,-.071,.289,.28,.233);
          oval(hair,-.09,.137,.157,.162,.074,.087,.32,.2);
          oval(hair,.142,.138,.14,.131,.076,.088,-.5,-.34);
          for(const s of [-1,1]){
            oval(skin,s*.252,-.035,.003,.042,.062,.048);
            oval(hair,s*.237,.043,.085,.045,.122,.065,s*.12);
            oval(ink,s*.093,.001,.236,.029,.042,.016,0,s*.35);
            oval(0xfffaf0,s*.093-.007,.015,.25,.01,.012,.009);
            oval(0xf39d8e,s*.145,-.055,.205,.04,.019,.007,0,s*.57,.19);
            oval(0x56352c,s*.094,.066,.227,.035,.009,.01,-s*.18,s*.34);
          }
          oval(0xe7a483,0,-.049,.25,.022,.018,.016);
          if(spec.beard){
            oval(hair,0,-.17,.145,.177,.137,.098);
            for(const s of [-1,1]){
              oval(hair,s*.158,-.139,.128,.066,.119,.067,-s*.6);
              oval(0xfff7e6,s*.057,-.082,.235,.078,.035,.03,-s*.31);
            }
          }
          add(new THREE.TorusGeometry(.043,.008,5,10,Math.PI),0x954240,0,spec.beard?-.113:-.094,.237,1,.53,1,Math.PI);
          if(id==='scholar'||id==='grandma'){
            for(const s of [-1,1])add(new THREE.TorusGeometry(.065,.008,5,16),0x75533b,s*.094,0,.255,1,1,1,0,s*.29);
            oval(0x75533b,0,.003,.273,.033,.008,.009);
          }
          if(spec.hatType==='cap'){
            oval(hat,0,.213,-.025,.313,.14,.292);
            turned(lowerColor,[[.236,.126],[.304,.127],[.311,.195],[.281,.201]],1,0,-.003);
            oval(lowerColor,0,.144,.217,.251,.025,.169);
            oval(gold,0,.226,.269,.046,.049,.015);
          }else if(spec.hatType==='beret'){
            oval(hat,-.03,.222,-.011,.331,.146,.324,.14);
            oval(hat,-.062,.369,-.025,.023,.039,.023,.12);
            oval(gold,.169,.24,.244,.029,.031,.019);
          }else{
            const brim=id==='teahost'?.377:.445;
            oval(hat,0,.154,-.012,brim,.041,brim);
            turned(hat,[[.295,.163],[.268,.25],[.246,.319],[.19,.353],[0,.365]],1,0,-.012);
            turned(trim,[[.286,.18],[.299,.185],[.292,.24],[.269,.244]],1,0,-.012);
            for(let i=0;i<5;i++){
              const a=i*Math.PI*.4;
              oval(cream,.186+.041*Math.cos(a),.236+.041*Math.sin(a),.215,.029,.03,.019);
            }
            oval(gold,.186,.236,.234,.026,.027,.018);
            oval(hair,0,-.094,-.255,.132,.118,.108);
          }
        }));


        return {lower,torso,headG,lArm,rArm};
        }
        if (spec.id==='painter'&&motion) {
          motion.easel=islandEasel616(spec,ny);
        } else if (spec.id === 'painter') {
          const easel = new THREE.Group();
          easel.position.set(0.95, 0, 0.55);
          easel.rotation.y = -0.45;
          const eLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.55, 5), vWoodMat);
          eLeg.position.y = 0.75;
          eLeg.rotation.x = -0.18;
          const canvasBoard = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.58, 0.05), vAwningCream);
          canvasBoard.position.set(0, 1.15, 0.08);
          const paintSunset = new THREE.Mesh(new THREE.CircleGeometry(0.14, 10), new THREE.MeshBasicMaterial({ color: 0xff944d }));
          paintSunset.position.set(0, 1.16, 0.11);
          easel.add(eLeg, canvasBoard, paintSunset);
          ng.add(easel);
        }

        // V26: 3D Floating Quest Marker (! / ... / ✓) above NPC head
        const qMarker = new THREE.Group();
        qMarker.position.set(0, 2.28, 0);
        const qmMat = new THREE.MeshStandardMaterial({
          color: 0xffd166,
          emissive: 0xffaa2b,
          emissiveIntensity: 0.85,
          roughness: 0.3
        });
        const qmOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), qmMat);
        const qmRingMat = new THREE.MeshBasicMaterial({ color: 0xffe49e, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
        const qmRing = new THREE.Mesh(new THREE.RingGeometry(0.20, 0.26, 16), qmRingMat);
        qmRing.rotation.x = Math.PI * 0.5;
        qMarker.add(qmOrb, qmRing);
        ng.add(qMarker);

        scene.add(ng);
        const npcCollider = { x: spec.x, z: spec.z, r: 0.55,minY:ny-.08,maxY:ny+1.82,tag:"villager" };
        colliders.push(npcCollider);
        npcs.push({
          ...spec,
          group: ng,
          motion,headG,
          baseY: ny,
          curYaw: spec.yaw,
          homeX: spec.x,
          homeZ: spec.z,
          patrolRadius: (spec.id === 'painter' || spec.id === 'captain') ? 0 : spec.id==='teahost' ? .85 : 1.65,
          patrolPhase: (spec.x * 0.13 + spec.z * 0.09),
          collider: npcCollider,
          qMarker,
          qmMat,
          qmRingMat
        });
      }
createVillagerNPC({
        id: 'grandpa',
        name: '守燈塔爺爺',
        x: 12.0, z: 16.0, yaw: 0.35,
        coatHex: 0x355070, lowerHex: 0x2b3648, hatHex: 0x283a52, hairHex: 0xedeae2,
        hatType: 'cap', beard: true
      });
createVillagerNPC({
        id: 'grandma',
        name: '農莊婆婆',
        x: -20.0, z: 20.0, yaw: -0.95,
        coatHex: 0xd47a52, lowerHex: 0x6b4c3b, hatHex: 0xe6c77a, hairHex: 0xdad5cc,
        hatType: 'straw', beard: false
      });
createVillagerNPC({
        id: 'captain',
        name: '海灣老船長',
        x: 25.0, z: 34.0, yaw: 0.85,
        coatHex: 0x2a6a7d, lowerHex: 0x23384a, hatHex: 0xf4efe4, hairHex: 0xcfc9bf,
        hatType: 'cap', beard: true
      });
createVillagerNPC({
        id: 'painter',
        name: '寫生旅人少女',
        x: -68, z: 14.25, yaw: -1.15,
        coatHex: 0x9b5de5, lowerHex: 0x3c4a6b, hatHex: 0xd94b64, hairHex: 0x452b23,
        hatType: 'beret', beard: false
      });
createVillagerNPC({
        id: 'scholar',
        name: '觀星學者',
        x: 140, z: -133, yaw: -2.2,
        coatHex: 0x2f3e75, lowerHex: 0x222940, hatHex: 0x4d61a8, hairHex: 0xdad5e8,
        hatType: 'beret', beard: true
      });
createVillagerNPC({
        id: 'teahost',
        name: '茶屋老闆娘',
        x: -9, z: 166, yaw: -0.6,
        coatHex: 0xe68899, lowerHex: 0x5c374c, hatHex: 0xf6c28b, hairHex: 0x2e2022,
        hatType: 'sunhat', beard: false
      });
{
        const shopX = -15.5, shopZ = 36.0;
        // Lift the deck just above its uphill edge while keeping the skirt buried.
        const shopY=Math.max(...[-2.2,0,2.2].flatMap(x=>[-1.5,0,1.5].map(z=>
          treeGround(shopX+x*Math.cos(1.15)+z*Math.sin(1.15),shopZ-x*Math.sin(1.15)+z*Math.cos(1.15)))))-.10;
        const shopG = new THREE.Group();
        shopG.position.set(shopX, shopY, shopZ);
        shopG.rotation.y = 1.15;

        const shWood = new THREE.MeshStandardMaterial({ color: 0x8f5b3a, map: woodGrainTex, roughness: 0.84 });
        const shDeckMat = new THREE.MeshStandardMaterial({ color: 0xb88456, map: woodGrainTex, roughness: 0.86 });
        const shCoral = new THREE.MeshStandardMaterial({ color: 0xf07a68, roughness: 0.68 });
        const shCream = new THREE.MeshStandardMaterial({ color: 0xfff3df, roughness: 0.72 });
        const shGold = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffa62b, emissiveIntensity: 0.55, roughness: 0.35 });
        const shPearl = new THREE.MeshStandardMaterial({ color: 0xffd9e8, emissive: 0xff9ec4, emissiveIntensity: 0.38, roughness: 0.32 });

        // Grounded foundation deck (deep skirt so zero floating on gentle slope)
        const skirt=shopY-plotLevels(shopX,shopZ,2.2,1.5,shopG.rotation.y).low+.24;
        const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4,skirt+.145,3),shDeckMat);
        deck.position.y = (.145-skirt)/2;
        deck.receiveShadow = true;
        shopG.add(deck);

        // Counter desk
        const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.96, 0.88), shWood);
        counter.position.set(0, 0.62, 0.62);
        counter.castShadow = true;
        counter.receiveShadow = true;
        const counterTop = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.1, 1.06), shCream);
        counterTop.position.set(0, 1.12, 0.62);
        shopG.add(counter, counterTop);

        // 4 corner posts
        [[-1.68, -0.95], [1.68, -0.95], [-1.68, 0.95], [1.68, 0.95]].forEach(([px, pz]) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.75, 8), shWood);
          post.position.set(px, 1.48, pz);
          post.castShadow = true;
          shopG.add(post);
        });

        // Striped coral & cream sunset awning
        for (let i = 0; i < 6; i++) {
          const stripe = new THREE.Mesh(
            new THREE.BoxGeometry(0.68, 0.12, 2.75),
            i % 2 === 0 ? shCoral : shCream
          );
          stripe.position.set(-1.7 + i * 0.68, 2.86, 0.02);
          stripe.rotation.x = 0.16;
          stripe.castShadow = true;
          shopG.add(stripe);
        }

        // Giant glowing pearl shell sign on roof
        const signShell = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), shPearl);
        signShell.scale.set(1.25, 0.95, 0.42);
        signShell.position.set(0, 3.36, 0.92);
        const signOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), shGold);
        signOrb.position.set(0, 3.38, 1.06);
        shopG.add(signShell, signOrb);

        // Display items on counter (mini glowing shells + potion jar)
        [-1.05, -0.35, 0.42, 1.05].forEach((dx, idx) => {
          const itemMesh = idx % 2 === 0
            ? new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), shPearl)
            : new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), shGold);
          itemMesh.position.set(dx, 1.32, 0.62);
          shopG.add(itemMesh);
        });

        // Hanging warm shop lantern
        const shLantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), shGold);
        shLantern.position.set(1.42, 2.38, 1.02);
        shopG.add(shLantern);

        scene.add(shopG);
        villageFixture('stall',shopG,{width:4.08,height:3.12,depth:2.75,y:.12,
          keep:[deck,signShell,signOrb,shLantern]});
        colliders.push({type:'box',x:shopX,z:shopZ,hx:2.2,hz:1.5,rot:shopG.rotation.y,
          minY:shopY-skirt,maxY:shopY+3.82,tag:'seaside-shop'});
        window.__seasideShop = { x: shopX, y: shopY, z: shopZ, signOrb, shLantern };
      }
{
        const cx = -7.5, cz = 27.0;
        const cy=treeGround(cx,cz);
        const cookG = new THREE.Group();
        cookG.position.set(cx, cy, cz);
        const stoneM = new THREE.MeshStandardMaterial({ color: 0x7c808d, roughness: 0.9 });
        const woodM = new THREE.MeshStandardMaterial({ color: 0x6f4329, map: woodGrainTex, roughness: 0.88 });
        const ironM = new THREE.MeshStandardMaterial({ color: 0x2c2f38, metalness: 0.10, roughness: 0.89 });
        ironM.onBeforeCompile=propTone;
        const emberM = new THREE.MeshBasicMaterial({ color: 0xff6b2b });
        const flameM = new THREE.MeshBasicMaterial({ color: 0xffb732 });
        const soupM = new THREE.MeshBasicMaterial({ color: 0xffd166 });

        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2;
          const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), stoneM);
          const dx=Math.cos(a)*.92,dz=Math.sin(a)*.92;
          st.position.set(dx,treeGround(cx+dx,cz+dz)-cy+.11,dz);
          cookG.add(st);
        }
        const ember = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.14, 10), emberM);
        ember.position.y = 0.08;
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.68, 7), flameM);
        flame.position.y = 0.42;
        cookG.add(ember, flame);

        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 + 0.3;
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.25, 6), woodM);
          pole.position.set(Math.cos(a) * 0.62, 0.95, Math.sin(a) * 0.62);
          pole.rotation.z = Math.cos(a) * 0.42;
          pole.rotation.x = -Math.sin(a) * 0.42;
          cookG.add(pole);
        }
        const potG = new THREE.Group();
        potG.position.y = 1.05;
        const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 0.48, 12), ironM);
        const soupTop = new THREE.Mesh(new THREE.CircleGeometry(0.42, 12), soupM);
        soupTop.rotation.x = -Math.PI * 0.5;
        soupTop.position.y = 0.22;
        potG.add(potBody, soupTop);
        cookG.add(potG);

        scene.add(cookG);
        colliders.push({ x: cx, z: cz, r: 1.25 });
        window.__cookingSpot = { x: cx, y: cy, z: cz, flame, potG };
      }
{
        const px=25.8,pz=16.6;
        const plot=plotLevels(px,pz,2,2);
        const py=plot.high-.07;
        const pg = new THREE.Group();
        pg.position.set(px, py, pz);
        pg.rotation.y = -0.08;
        const pWhite = new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.32 });
        const pGold = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.10, roughness: 0.89 });
        pGold.onBeforeCompile=propTone;
        const pKeyMat = new THREE.MeshStandardMaterial({ color: 0x26202a, roughness: 0.5 });

        const depth=py-plot.low+.25;
        const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.94,2,depth+.12,16),new THREE.MeshStandardMaterial({color:0xb68152,map:woodGrainTex,roughness:.86}));
        deck.position.y = (.12-depth)/2;
        pg.add(deck);
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 1.45), pWhite);
        body.position.y = 0.88;
        const lid = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.07, 1.38), pWhite);
        lid.position.set(0, 1.42, -0.25);
        lid.rotation.x = -0.45;
        const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 6), pGold);
        prop.position.set(0.65, 1.28, -0.58);
        const keysBed = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.14, 0.42), pWhite);
        keysBed.position.set(0, 0.82, 0.78);
        const blackKeys = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 0.2), pKeyMat);
        blackKeys.position.set(0, 0.9, 0.7);
        [[-0.72, 0.65], [0.72, 0.65], [0, -0.58]].forEach(([lx, lz]) => {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.76, 8), pWhite);
          leg.position.set(lx, 0.38, lz);
          pg.add(leg);
        });
        const bench = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 0.46), pWhite);
        bench.position.set(0, 0.52, 1.35);
        for(const sx of [-.44,.44]){
          const foot=new THREE.Mesh(new THREE.BoxGeometry(.10,.36,.33),pWhite);
          foot.position.set(sx,.29,1.35);
          pg.add(foot);
        }
        const noteOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), new THREE.MeshBasicMaterial({ color: 0xffe082 }));
        noteOrb.position.set(0, 2.05, 0.3);
        pg.add(body, lid, prop, keysBed, blackKeys, bench, noteOrb);
        scene.add(pg);
        colliders.push({x:px,z:pz,r:1.97,minY:py-depth,maxY:py+1.84,tag:'sunset-piano'});
        window.__sunsetPiano = { x: px, y: py, z: pz, noteOrb };
      }
{
        const {x:sx,z:sz}=starMooring;
        const sg = new THREE.Group();
        sg.position.set(sx, WATER_LEVEL + 0.12, sz);
        sg.rotation.y = starMooring.yaw;
        const hullMat = new THREE.MeshStandardMaterial({ color: 0x5c3a28, map: woodGrainTex, roughness: 0.82 });
        const trimMat = new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.4 });
        const sailMat = new THREE.MeshStandardMaterial({ color: 0xfff0db, emissive: 0x3b2242, emissiveIntensity: 0.25, roughness: 0.72, side: THREE.DoubleSide });
        const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe484 });

        const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.45, 7.8), hullMat);
        hull.position.y = 0.45;
        const bow = new THREE.Mesh(new THREE.ConeGeometry(1.75, 2.8, 4), hullMat);
        bow.rotation.x = Math.PI * 0.5;
        bow.rotation.z = Math.PI * 0.25;
        bow.position.set(0, 0.58, 4.9);
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.65, 2.5), hullMat);
        cabin.position.set(0, 1.85, -2.1);
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 7.2, 8), hullMat);
        mast.position.set(0, 4.4, 0.5);
        const sail = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 4.4), sailMat);
        sail.position.set(0, 4.8, 0.66);
        const goldBand = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.16, 7.95), trimMat);
        goldBand.position.y = 1.12;
        sg.add(hull, bow, cabin, mast, sail, goldBand);

        for (let i = -3; i <= 3; i++) {
          [-1.68, 1.68].forEach((bx) => {
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 7), bulbMat);
            bulb.position.set(bx, 1.55 + Math.abs(i) * 0.16, i * 1.05);
            sg.add(bulb);
          });
        }
        const topBeacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), bulbMat);
        topBeacon.position.set(0, 8.2, 0.5);
        const fallbackShip=sg.children.slice();
        sg.add(topBeacon);
        seaBox(starMooring,'merchant',0,-.45,2.02,4.48,-2,3.45);
        seaBox(starMooring,'merchant',0,4.21,1.22,1.16,-1.1,3.35);
        treasureModel('starship',sg,fallbackShip,{beacon:topBeacon});

        scene.add(sg);
        window.__starlightShip = { x: sx, z: sz, group: sg, topBeacon };
      }
const DAILY_CHEST_SPOTS = [
        { name: '南海珊瑚離島', x: 24, z: 72 },
        { name: '西岸櫻花遺跡', x: -78, z: 8 },
        { name: '露天溫泉火山島', x: -142, z: 134 },
        { name: '海上風車花田島', x: -150, z: -122 },
        { name: '星光水晶洞窟島', x: 148, z: -136 },
        { name: '漂浮燈籠水上茶屋', x: -14, z: 168 }
      ];
const todayKeyStr = new Date().toISOString().slice(0, 10);
const dailySeedNum = todayKeyStr.split('-').reduce((a, b) => a * 31 + parseInt(b, 10), 7);
const dailySpot = DAILY_CHEST_SPOTS[Math.abs(dailySeedNum) % DAILY_CHEST_SPOTS.length];
{
        const dcx = dailySpot.x, dcz = dailySpot.z;
        const cg = new THREE.Group();
        const dcy=chestSite(cg,dcx,dcz,0,1.1);
        const cWood = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, map: woodGrainTex, roughness: 0.78 });
        const cGold = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffa62b, emissiveIntensity: 0.65, metalness: 0.45, roughness: 0.3 });
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.62, 0.88), cWood);
        base.position.y = 0.31;
        const band = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.14, 0.92), cGold);
        band.position.y = 0.56;
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.28, 10, 1, false, 0, Math.PI), cGold);
        lid.rotation.z = Math.PI * 0.5;
        lid.position.y = 0.62;
        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.42, 8.5, 10, 1, true),
          new THREE.MeshBasicMaterial({ color: 0xffe484, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
        );
        beam.position.y = 4.6;
        cg.add(base, band, lid, beam);
        treasureModel('daily-chest',cg,[base,band,lid],{scale:1.1});
        scene.add(cg);
        window.__dailyChest = { x: dcx, y: dcy, z: dcz, spotName: dailySpot.name, group: cg, beam, todayKey: todayKeyStr };
      }
