'use strict';
buildShards();
const playerGroup = new THREE.Group();
playerGroup.rotation.order = 'YXZ';
scene.add(playerGroup);
const bodyPivot = new THREE.Group();
playerGroup.add(bodyPivot);
const jacketTop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.31, 0.48, 16),
        new THREE.MeshStandardMaterial({ color: 0xf0ad38, emissive: 0x4a2410, emissiveIntensity: 0.14, roughness: 0.62 })
      );
jacketTop.position.y = 1.07;
jacketTop.castShadow = true;
const shoulderMantle = new THREE.Mesh(
        new THREE.SphereGeometry(0.29, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
        jacketTop.material
      );
shoulderMantle.scale.set(1.12, 0.62, 0.96);
shoulderMantle.position.y = 1.24;
const tunic = new THREE.Mesh(
        new THREE.CylinderGeometry(0.31, 0.47, 0.50, 18),
        new THREE.MeshStandardMaterial({ color: 0x2d7b8c, emissive: 0x162834, emissiveIntensity: 0.14, roughness: 0.65 })
      );
tunic.position.y = 0.68;
tunic.castShadow = true;
const hemTrim = new THREE.Mesh(
        new THREE.TorusGeometry(0.455, 0.036, 8, 22),
        new THREE.MeshStandardMaterial({ color: 0xf4c056, emissive: 0x6b3e12, emissiveIntensity: 0.22, roughness: 0.52 })
      );
hemTrim.rotation.x = Math.PI / 2;
hemTrim.position.y = 0.45;
const waistBelt = new THREE.Mesh(
        new THREE.TorusGeometry(0.305, 0.032, 8, 18),
        new THREE.MeshStandardMaterial({ color: 0x8a5233, roughness: 0.72 })
      );
waistBelt.rotation.x = Math.PI / 2;
waistBelt.position.y = 0.88;
bodyPivot.add(jacketTop, shoulderMantle, tunic, hemTrim, waistBelt);
const pack = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.40, 0.20),
        new THREE.MeshStandardMaterial({ color: 0x9e5b34, roughness: 0.82 })
      );
pack.position.set(0, 0.96, -0.26);
pack.castShadow = true;
const packFlap = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.13, 0.22),
        new THREE.MeshStandardMaterial({ color: 0x7c4324, roughness: 0.82 })
      );
packFlap.position.set(0, 1.12, -0.26);
const packBuckle = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.09, 0.05),
        new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.45, roughness: 0.35 })
      );
packBuckle.position.set(0, 1.03, -0.37);
bodyPivot.add(pack, packFlap, packBuckle);
const CAPE_DUST_MAX = 24;
const capeDustPool = [];
for (let i = 0; i < CAPE_DUST_MAX; i++) {
        const dm = new THREE.Sprite(new THREE.SpriteMaterial({
          map: softGlowTex, color: 0xffe08a, transparent: true, opacity: 0,
          depthWrite: false, blending: THREE.AdditiveBlending
        }));
        dm.visible = false;
        scene.add(dm);
        capeDustPool.push({ mesh: dm, life: 0, maxLife: 0.7, vx: 0, vy: 0, vz: 0 });
      }
let capeDustIdx = 0;
let capeDustTimer = 0;
const hipLantern = new THREE.Group();
hipLantern.position.set(0.28, 0.76, -0.34);
const hlCap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.06, 6), new THREE.MeshStandardMaterial({ color: 0x3b2a22, metalness: 0.4, roughness: 0.5 }));
hlCap.position.y = 0.11;
const hlGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.16, 6), new THREE.MeshBasicMaterial({ color: 0xffe296 }));
const hlHalo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: softGlowTex, color: 0xffb84d, transparent: true, opacity: 0.65,
        depthWrite: false, blending: THREE.AdditiveBlending
      }));
hlHalo.scale.set(1.35, 1.35, 1);
const playerLanternLight = new THREE.PointLight(0xffb454, 1.15, 14, 1.6);
hipLantern.add(hlCap, hlGlass, hlHalo, playerLanternLight);
bodyPivot.add(hipLantern);
const trailPostMat = new THREE.MeshStandardMaterial({ color: 0x5c3c28, map: woodGrainTex, roughness: 0.9 });
const trailFlameMat = new THREE.MeshBasicMaterial({ color: 0xffe094 });
const trailLanternLights = [];
[
        [-2.8, 19.5, true], [3.5, 8.0, false], [7.5, -4.5, true],
        [10.2, -16.0, false], [-14.5, 4.0, false], [-24.5, -5.5, true], [-52.0, 5.2, false]
      ].forEach(([lx, lz, hasLight]) => {
        const ly = getTerrainHeight(lx, lz);
        if (ly < 1.5) return;
        const lg = new THREE.Group();
        lg.position.set(lx, ly, lz);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.75, 6), trailPostMat);
        pole.position.y = 1.35;
        pole.castShadow = true;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.08), trailPostMat);
        arm.position.set(0.32, 2.58, 0);
        const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), trailFlameMat);
        bulb.position.set(0.62, 2.34, 0);
        const glow = new THREE.Sprite(new THREE.SpriteMaterial({
          map: softGlowTex, color: 0xffbc58, transparent: true, opacity: 0.58,
          depthWrite: false, blending: THREE.AdditiveBlending
        }));
        glow.position.set(0.62, 2.34, 0);
        glow.scale.set(2.8, 2.8, 1);
        lg.add(pole, arm, bulb, glow);
        if (hasLight) {
          const pl = new THREE.PointLight(0xffb452, 0.95, 16, 1.5);
          pl.position.set(0.62, 2.34, 0);
          lg.add(pl);
          trailLanternLights.push(pl);
        }
        scene.add(lg);
      });
const headGroup = new THREE.Group();
headGroup.position.set(0, 1.42, 0);
bodyPivot.add(headGroup);
const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.315, 20, 18),
        new THREE.MeshStandardMaterial({ color: 0xf9dbc0, emissive: 0x3b1f12, emissiveIntensity: 0.08, roughness: 0.62 })
      );
head.position.y = 0.21;
head.scale.set(1.03, 0.96, 0.99);
head.castShadow = true;
const hairMat = new THREE.MeshStandardMaterial({ color: 0x523429, emissive: 0x26120c, emissiveIntensity: 0.11, roughness: 0.76 });
const hair = new THREE.Mesh(
        new THREE.SphereGeometry(0.342, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
        hairMat
      );
hair.position.set(0, 0.245, -0.032);
hair.rotation.x = -0.32;
const hairBun = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), hairMat);
hairBun.position.set(0, 0.535, -0.09);
const bangLeft = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), hairMat);
bangLeft.scale.set(1.38, 0.52, 0.56);
bangLeft.position.set(-0.095, 0.375, 0.232);
bangLeft.rotation.set(0.18, 0.25, 0.24);
const bangRight = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), hairMat);
bangRight.scale.set(1.28, 0.48, 0.54);
bangRight.position.set(0.108, 0.368, 0.228);
bangRight.rotation.set(0.18, -0.28, -0.26);
headGroup.add(bangLeft, bangRight);
const hairTailG = new THREE.Group();
hairTailG.position.set(0, 0.17, -0.30);
[-0.10, 0, 0.10].forEach((hx) => {
        const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 8), hairMat);
        tuft.scale.set(0.88, 1.35, 0.65);
        tuft.position.set(hx, -0.06, -0.02);
        tuft.rotation.x = 0.28;
        tuft.rotation.z = -hx * 0.8;
        hairTailG.add(tuft);
      });
headGroup.add(hairTailG);
const faceEyeMat = new THREE.MeshBasicMaterial({ color: 0x261816 });
const faceSparkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const faceBlushMat = new THREE.MeshStandardMaterial({ color: 0xf7a2a6, roughness: 0.78 });
const faceMouthMat = new THREE.MeshBasicMaterial({ color: 0x9c554e });
const playerEyePairs = [];
[-1, 1].forEach((side) => {
        // Slim, smooth cheek-framing side hair locks
        const lock = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), hairMat);
        lock.scale.set(0.68, 1.32, 0.78);
        lock.position.set(side * 0.282, 0.195, 0.045);
        headGroup.add(lock);

        // Bright expressive eyes with clear white catchlight
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.041, 12, 10), faceEyeMat);
        eye.scale.set(0.92, 1.16, 0.58);
        eye.position.set(side * 0.112, 0.198, 0.292);
        const spark = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), faceSparkMat);
        spark.position.set(side * 0.112 + 0.013, 0.214, 0.309);
        const blush = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), faceBlushMat);
        blush.scale.set(1.22, 0.56, 0.38);
        blush.position.set(side * 0.168, 0.136, 0.272);
        headGroup.add(eye, spark, blush);
        playerEyePairs.push({ eye, spark });
      });
const pNose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), new THREE.MeshStandardMaterial({ color: 0xe8b998, roughness: 0.7 }));
pNose.position.set(0, 0.162, 0.312);
const pSmile = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.010, 6, 12, Math.PI), faceMouthMat);
pSmile.rotation.z = Math.PI;
pSmile.position.set(0, 0.118, 0.298);
headGroup.add(head, hair, hairBun, pNose, pSmile);
const hatSlot = new THREE.Group();
hatSlot.position.set(0, 0.40, 0);
const strawHatG = new THREE.Group();
const shMat = new THREE.MeshStandardMaterial({ color: 0xe8c47c, roughness: 0.85 });
const shRibbonMat = new THREE.MeshStandardMaterial({ color: 0xd9594c, roughness: 0.7 });
const shBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.05, 16), shMat);
const shCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.24, 14), shMat);
shCrown.position.y = 0.13;
const shRib = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.345, 0.06, 14), shRibbonMat);
shRib.position.y = 0.06;
strawHatG.add(shBrim, shCrown, shRib);
strawHatG.visible = false;
const beretHatG = new THREE.Group();
const brMat = new THREE.MeshStandardMaterial({ color: 0xd94b64, roughness: 0.78 });
const brCap = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), brMat);
brCap.scale.set(1.12, 0.45, 1.12);
brCap.position.set(0.04, 0.06, -0.02);
brCap.rotation.z = -0.18;
const brStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.09, 6), brMat);
brStem.position.set(0.06, 0.21, -0.02);
beretHatG.add(brCap, brStem);
beretHatG.visible = false;
const crownHatG = new THREE.Group();
const crLeafMat = new THREE.MeshStandardMaterial({ color: 0x4b8f48, roughness: 0.8 });
const crSakuraMat = new THREE.MeshStandardMaterial({ color: 0xffb3cc, emissive: 0x441022, emissiveIntensity: 0.25, roughness: 0.55 });
const crBand = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 6, 18), crLeafMat);
crBand.rotation.x = Math.PI / 2;
crownHatG.add(crBand);
for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), crSakuraMat);
        fl.position.set(Math.cos(a) * 0.33, 0.04, Math.sin(a) * 0.33);
        crownHatG.add(fl);
      }
crownHatG.visible = false;
const captainHatG = new THREE.Group();
const capWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f4ec, roughness: 0.62 });
const capNavyMat = new THREE.MeshStandardMaterial({ color: 0x1e3554, roughness: 0.7 });
const capGoldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0x775000, emissiveIntensity: 0.25, roughness: 0.35 });
const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.31, 0.10, 14), capNavyMat);
capBand.position.y = 0.04;
const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.30, 0.13, 14), capWhiteMat);
capTop.position.y = 0.15;
const capVisor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.22), capNavyMat);
capVisor.position.set(0, 0.01, 0.28);
capVisor.rotation.x = 0.14;
const capEmblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), capGoldMat);
capEmblem.position.set(0, 0.12, 0.34);
captainHatG.add(capBand, capTop, capVisor, capEmblem);
captainHatG.visible = false;
const haloHatG = new THREE.Group();
const hatHaloMat = new THREE.MeshStandardMaterial({ color: 0xffe484, emissive: 0xffb830, emissiveIntensity: 0.85, roughness: 0.25 });
const hatHaloRing = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.028, 8, 22), hatHaloMat);
hatHaloRing.rotation.x = Math.PI * 0.5;
hatHaloRing.position.y = 0.21;
haloHatG.add(hatHaloRing);
for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), hatHaloMat);
        gem.position.set(Math.cos(a) * 0.30, 0.21, Math.sin(a) * 0.30);
        haloHatG.add(gem);
      }
haloHatG.visible = false;
const starCrownHatG = new THREE.Group();
const scGold = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffa62b, emissiveIntensity: 0.45, metalness: 0.4, roughness: 0.3 });
const scBand = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.29, 0.09, 14), scGold);
scBand.position.y = 0.08;
starCrownHatG.add(scBand);
for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 5), scGold);
        spire.position.set(Math.cos(a) * 0.26, 0.17, Math.sin(a) * 0.26);
        starCrownHatG.add(spire);
      }
starCrownHatG.visible = false;
hatSlot.add(strawHatG, beretHatG, crownHatG, captainHatG, haloHatG, starCrownHatG);
headGroup.add(hatSlot);
const legMat = new THREE.MeshStandardMaterial({ color: 0x2b3b52, roughness: 0.78 });
const bootMat = new THREE.MeshStandardMaterial({ color: 0x73442b, roughness: 0.76 });
const bootCuffMat = new THREE.MeshStandardMaterial({ color: 0x99603e, roughness: 0.72 });
function makeLeg(xOff) {
        const lg = new THREE.Group();
        lg.position.set(xOff, 0.48, 0);
        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.082, 0.24, 10), legMat);
        thigh.position.y = -0.11;
        const knee = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), legMat);
        knee.position.y = -0.23;
        const shinG = new THREE.Group();
        shinG.position.y = -0.23;
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.092, 0.07, 10), bootCuffMat);
        cuff.position.y = -0.05;
        const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.098, 0.18, 10), bootMat);
        boot.position.y = -0.16;
        const toe = new THREE.Mesh(new THREE.SphereGeometry(0.094, 9, 8), bootMat);
        toe.scale.set(0.95, 0.72, 1.32);
        toe.position.set(0, -0.21, 0.05);
        shinG.add(cuff, boot, toe);
        lg.add(thigh, knee, shinG);
        lg.userData.shin = shinG;
        return lg;
      }
const leftLeg = makeLeg(-0.145);
const rightLeg = makeLeg(0.145);
playerGroup.add(leftLeg, rightLeg);
const sleeveMat = new THREE.MeshStandardMaterial({ color: 0xf0ad38, emissive: 0x4a2410, emissiveIntensity: 0.14, roughness: 0.62 });
const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7d6b8, roughness: 0.66 });
function makeArm(side) {
        const ag = new THREE.Group();
        ag.position.set(side * 0.30, 1.24, 0);
        const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 10), sleeveMat);
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.070, 0.24, 10), sleeveMat);
        upper.position.y = -0.12;
        const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), sleeveMat);
        elbow.position.y = -0.24;
        const forearmG = new THREE.Group();
        forearmG.position.y = -0.24;
        const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.058, 0.21, 10), sleeveMat);
        lower.position.y = -0.10;
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.074, 10, 10), skinMat);
        hand.position.y = -0.22;
        forearmG.add(lower, hand);
        ag.add(shoulderCap, upper, elbow, forearmG);
        ag.userData.forearm = forearmG;
        return ag;
      }
const leftArm = makeArm(-1);
const rightArm = makeArm(1);
bodyPivot.add(leftArm, rightArm);
const fishingRodGroup = new THREE.Group();
fishingRodGroup.position.set(0, -0.44, 0.05);
fishingRodGroup.rotation.x = 0.65;
const rodWoodMat = new THREE.MeshStandardMaterial({ color: 0x9c6b3b, roughness: 0.78 });
const rodPole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.032, 2.35, 6), rodWoodMat);
rodPole.position.set(0, 0, 1.15);
rodPole.rotation.x = Math.PI / 2;
const rodTip = new THREE.Object3D();
rodTip.position.set(0, 0, 2.32);
fishingRodGroup.add(rodPole, rodTip);
fishingRodGroup.visible = false;
rightArm.add(fishingRodGroup);
const marshmallowStick = new THREE.Group();
marshmallowStick.position.set(0, -0.44, 0.06);
marshmallowStick.rotation.x = 0.72;
const mStickMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 1.05, 6), rodWoodMat);
mStickMesh.position.set(0, 0, 0.52);
mStickMesh.rotation.x = Math.PI / 2;
const mMallowMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, 0.14, 10),
        new THREE.MeshStandardMaterial({ color: 0xfff4e0, emissive: 0xff9a44, emissiveIntensity: 0.28, roughness: 0.6 })
      );
mMallowMesh.position.set(0, 0, 1.02);
mMallowMesh.rotation.x = Math.PI / 2;
marshmallowStick.add(mStickMesh, mMallowMesh);
marshmallowStick.visible = false;
rightArm.add(marshmallowStick);
const bobberGroup = new THREE.Group();
const bobberTop = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshStandardMaterial({ color: 0xe64833, roughness: 0.5 })
      );
const bobberBot = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 10, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
        new THREE.MeshStandardMaterial({ color: 0xfff8ef, roughness: 0.55 })
      );
const bobberRing = new THREE.Mesh(
        new THREE.RingGeometry(0.18, 0.30, 18),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
      );
bobberRing.rotation.x = -Math.PI / 2;
bobberRing.position.y = 0.02;
bobberGroup.add(bobberTop, bobberBot, bobberRing);
bobberGroup.visible = false;
scene.add(bobberGroup);
const fishLinePositions = new Float32Array(6);
const fishLineGeo = new THREE.BufferGeometry();
fishLineGeo.setAttribute('position', new THREE.BufferAttribute(fishLinePositions, 3));
const fishLine = new THREE.Line(
        fishLineGeo,
        new THREE.LineBasicMaterial({ color: 0xfff6e5, transparent: true, opacity: 0.78 })
      );
fishLine.frustumCulled = false;
fishLine.visible = false;
scene.add(fishLine);
const gliderGroup = new THREE.Group();
gliderGroup.position.set(0, 2.35, 0);
const panelPalette = [0xd14b34, 0xf7efe0, 0xf2b949, 0x2a5678];
const panels = 9;
const span = 4.2;
const lineMat = new THREE.LineBasicMaterial({ color: 0x452c22, transparent: true, opacity: 0.85 });
for (let i = 0; i < panels; i++) {
        const u = (i / (panels - 1)) * 2 - 1; // -1 to +1
        const px = u * (span * 0.5);
        const archY = (1 - u * u) * 0.52;
        const tiltZ = -u * 0.48;
        const chord = 1.08 - Math.abs(u) * 0.24;
        const segW = (span / panels) * 1.08;

        // 3 layered stripe bands per panel (front/mid/rear)
        const cFront = panelPalette[i % panelPalette.length];
        const cMid = panelPalette[(i + 2) % panelPalette.length];
        const pGroup = new THREE.Group();
        pGroup.position.set(px, archY, -Math.abs(u) * 0.18);
        pGroup.rotation.z = tiltZ;

        const frontBand = new THREE.Mesh(
          new THREE.BoxGeometry(segW, 0.06, chord * 0.56),
          new THREE.MeshStandardMaterial({ color: cFront, roughness: 0.55 })
        );
        frontBand.position.z = chord * 0.22;
        const rearBand = new THREE.Mesh(
          new THREE.BoxGeometry(segW, 0.055, chord * 0.44),
          new THREE.MeshStandardMaterial({ color: cMid, roughness: 0.55 })
        );
        rearBand.position.z = -chord * 0.28;
        pGroup.add(frontBand, rearBand);
        gliderGroup.add(pGroup);

        // Taut suspension strings from outer & mid ribs down to traveler hands
        if (i === 1 || i === 3 || i === 5 || i === 7) {
          const handX = u < 0 ? -0.34 : 0.34;
          const pts = [new THREE.Vector3(px, archY, 0), new THREE.Vector3(handX, -0.51, 0.02)];
          gliderGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
        }
      }
const gliderBar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.024, 0.78, 10),
        new THREE.MeshStandardMaterial({ color: 0x5c3622, roughness: 0.72 })
      );
gliderBar.rotation.z = Math.PI * 0.5;
gliderBar.position.set(0, -0.51, 0.02);
gliderGroup.add(gliderBar);
gliderGroup.visible = false;
playerGroup.add(gliderGroup);
const SCARF_NODES = 10;
const scarfNodes = [];
for (let i = 0; i < SCARF_NODES; i++) {
        scarfNodes.push(new THREE.Vector3(0, 5, 25 + i * 0.2));
      }
const scarfGeo = new THREE.BufferGeometry();
const scarfVerts = new Float32Array(SCARF_NODES * 2 * 3);
const scarfIndices = [];
for (let i = 0; i < SCARF_NODES - 1; i++) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        scarfIndices.push(a, b, c, b, d, c);
      }
scarfGeo.setAttribute('position', new THREE.BufferAttribute(scarfVerts, 3));
scarfGeo.setIndex(scarfIndices);
const scarfMat = new THREE.MeshStandardMaterial({
        color: 0xe63642,
        roughness: 0.58,
        side: THREE.DoubleSide
      });
const scarfRibbon = new THREE.Mesh(scarfGeo, scarfMat);
scarfRibbon.frustumCulled = false;
scarfRibbon.castShadow = true;
scene.add(scarfRibbon);
const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 7, 14), scarfMat);
scarfCollar.rotation.x = Math.PI / 2;
scarfCollar.position.y = 1.32;
bodyPivot.add(scarfCollar);
const glbProtagonist = {
        ready: false,
        wrap: new THREE.Group(),
        model: null,
        mixer: null,
        actions: {},
        activeName: null,
        bones: { neck: null, head: null, spine2: null },
        materials: []
      };
glbProtagonist.wrap.visible = false;
playerGroup.add(glbProtagonist.wrap);
function switchGlbAction(name, fadeSec, timeScale, loopOnce, startTime) {
        if (!glbProtagonist.ready || !glbProtagonist.actions[name]) return;
        const nextAct = glbProtagonist.actions[name];
        if (typeof timeScale === 'number') nextAct.timeScale = timeScale;
        if (glbProtagonist.activeName === name) return;
        const prevAct = glbProtagonist.activeName ? glbProtagonist.actions[glbProtagonist.activeName] : null;
        nextAct.reset();
        if (typeof startTime === 'number' && startTime > 0) {
          nextAct.time = Math.min(startTime, Math.max(0, nextAct.getClip().duration - 0.05));
        }
        nextAct.setLoop(loopOnce ? THREE.LoopOnce : THREE.LoopRepeat, loopOnce ? 1 : Infinity);
        nextAct.clampWhenFinished = !!loopOnce;
        nextAct.enabled = true;
        nextAct.play();
        if (prevAct && prevAct !== nextAct) {
          prevAct.crossFadeTo(nextAct, fadeSec || 0.18, true);
        }
        glbProtagonist.activeName = name;
      }
function initGlbProtagonist() {
        try {
          if (typeof THREE.GLTFLoader !== 'function') return;
          const loader = new THREE.GLTFLoader();
          loadGlbSmart(loader, 'protagonist.glb', (gltf) => {
            const root = gltf.scene;
            root.scale.setScalar(0.96);
            root.position.set(0, 0, 0);
            root.rotation.set(0, 0, 0);

            root.traverse((obj) => {
              if (obj.isBone) {
                const n = obj.name || '';
                if (n.endsWith('Neck')) glbProtagonist.bones.neck = obj;
                else if (n.endsWith('Head')) glbProtagonist.bones.head = obj;
                else if (n.endsWith('Spine2')) glbProtagonist.bones.spine2 = obj;
              }
              if (obj.isMesh) {
                obj.castShadow = true;
                obj.receiveShadow = true;
                obj.frustumCulled = false;
                const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
                mats.forEach((m) => {
                  if (!m) return;
                  if (m.map) {
                    m.map.encoding = THREE.LinearEncoding;
                    m.map.anisotropy = 4;
                    m.map.needsUpdate = true;
                  }
                  m.roughness = Math.max(0.74, typeof m.roughness === 'number' ? m.roughness : 0.78);
                  m.metalness = Math.min(0.10, typeof m.metalness === 'number' ? m.metalness : 0.06);
                  m.emissive = new THREE.Color(0x3a261c);
                  m.emissiveIntensity = 0.15;
                  m.needsUpdate = true;
                  glbProtagonist.materials.push(m);
                });
              }
            });

            glbProtagonist.wrap.add(root);
            glbProtagonist.model = root;
            glbProtagonist.mixer = new THREE.AnimationMixer(root);

            const clips = gltf.animations || [];
            const findClip = (kws) => clips.find((c) => kws.some((k) => (c.name || '').toLowerCase().includes(k)));
            const mapDefs = {
              idle: ['idle'],
              walk: ['walk'],
              run: ['run'],
              jump: ['regular_jump', 'jump'],
              wave: ['wave'],
              dance: ['groove', 'dance', 'pod'],
              glide: ['hang', 'glide'],
              benchSit: ['look_back_and_sit', 'back_and_sit'],
              groundSit: ['cross_legged', 'floor']
            };
            Object.keys(mapDefs).forEach((key) => {
              const clip = findClip(mapDefs[key]);
              if (clip) glbProtagonist.actions[key] = glbProtagonist.mixer.clipAction(clip);
            });
            if (!glbProtagonist.actions.idle && clips.length > 0) {
              glbProtagonist.actions.idle = glbProtagonist.mixer.clipAction(clips[0]);
            }

            [jacketTop, shoulderMantle, tunic, hemTrim, waistBelt, pack, packFlap, packBuckle, leftArm, rightArm, leftLeg, rightLeg, scarfCollar].forEach((m) => {
              if (m) m.visible = false;
            });
            headGroup.children.forEach((ch) => {
              if (ch !== hatSlot) ch.visible = false;
            });
            if (glbProtagonist.bones.head) {
              glbProtagonist.bones.head.add(hatSlot);
              hatSlot.position.set(0, 0.25, 0);
              hatSlot.scale.setScalar(0.88);
            }

            glbProtagonist.wrap.visible = true;
            glbProtagonist.ready = true;
            switchGlbAction('idle', 0.01, 1.0, false, 0);
          }, undefined, (err) => {
            console.warn('V3 Protagonist GLB load fallback to procedural:', err);
          });
        } catch (err) {
          console.warn('V3 Protagonist GLB init fallback:', err);
        }
      }
initGlbProtagonist();
const v4LandmarkMats = [];
function styleGhibliLandmark(root, emissiveHex, emissiveInt) {
        root.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (!m) return;
              if (m.map) {
                m.map.encoding = THREE.LinearEncoding;
                m.map.anisotropy = 4;
                m.map.needsUpdate = true;
              }
              m.roughness = Math.max(0.75, typeof m.roughness === 'number' ? m.roughness : 0.80);
              m.metalness = Math.min(0.12, typeof m.metalness === 'number' ? m.metalness : 0.08);
              m.emissive = new THREE.Color(emissiveHex);
              m.emissiveIntensity = emissiveInt;
              m.needsUpdate = true;
              v4LandmarkMats.push(m);
            });
          }
        });
      }
function initV4Landmarks() {
        try {
          if (typeof THREE.GLTFLoader !== 'function') return;
          const loader = new THREE.GLTFLoader();

          // 1. Red-and-White Coastal Lighthouse
          if (typeof lighthouseGroup !== 'undefined') {
            loadGlbSmart(loader, 'lighthouse.glb', (gltf) => {
              const lhModel = gltf.scene;
              const lhScale = 9.2;
              lhModel.scale.setScalar(lhScale);
              lhModel.position.set(0, 0.952 * lhScale - 0.85, 0);
              styleGhibliLandmark(lhModel, 0x33221a, 0.11);

              const keepSet = new Set([beaconLight, beamPivot, lanternHalo, altarRing]);
              lighthouseGroup.children.forEach((ch) => {
                if (!keepSet.has(ch)) ch.visible = false;
              });
              beaconLight.position.set(0, 13.35, 0);
              beamPivot.position.set(0, 13.35, 0);
              lanternHalo.position.set(0, 13.35, 0);
              lighthouseGroup.add(lhModel);
            }, undefined, (err) => {
              console.warn('V4 Lighthouse GLB load fallback:', err);
            });
          }

          // 2. Seaside Cottages (4 coastal cottages + 1 enterable Oceanview Home Cottage)
          if (Array.isArray(window.__v4CottageSlots)) {
            loadGlbSmart(loader, 'cottage.glb', (gltf) => {
              const baseCottage = gltf.scene;
              styleGhibliLandmark(baseCottage, 0x362418, 0.12);

              window.__v4CottageSlots.forEach((slot) => {
                const inst = baseCottage.clone(true);
                inst.scale.setScalar(slot.scale);
                inst.position.set(0, 0.727 * slot.scale + slot.yOff, 0);
                const keepSet = new Set(slot.keep || []);
                slot.group.children.forEach((ch) => {
                  if (!keepSet.has(ch)) ch.visible = false;
                });
                slot.group.add(inst);
                inst.traverse((o) => { if (o.isMesh) registerVistaOccluder(o, false, 0.28); });
              });
            }, undefined, (err) => {
              console.warn('V4 Cottage GLB load fallback:', err);
            });
          }

          // 3. V5 Sunset Carnival Ferris Wheel (ferris.glb — keeps rideable gondola seat anchors & glowing rim bulbs)
          if (typeof ferrisGroup !== 'undefined') {
            loadGlbSmart(loader, 'ferris.glb', (gltf) => {
              const fwModel = gltf.scene;
              const fwScale = 11.6;
              fwModel.scale.setScalar(fwScale);
              fwModel.position.set(0, 0.950 * fwScale - 0.15, 0);
              styleGhibliLandmark(fwModel, 0x3b2616, 0.14);

              // Split the supplied Meshy mesh in its native coordinates before animation.
              const source = fwModel.getObjectByProperty('isMesh', true);
              const geometry = source.geometry;
              const positions = geometry.attributes.position;
              const indices = geometry.index;
              if (positions.count !== 30169 || indices?.count !== 90000) return;
              const cabin = [], wheel = [], frame = [];
              const center = new THREE.Vector3();
              const vertex = new THREE.Vector3();
              for (let i = 0; i < indices.count; i += 3) {
                const face = [indices.getX(i), indices.getX(i+1), indices.getX(i+2)];
                center.set(0,0,0);
                for (const id of face) center.add(vertex.fromBufferAttribute(positions,id));
                const {x,y,z} = center.multiplyScalar(1/3);
                const depth = Math.abs(z + .046);
                const radius = Math.hypot(x, y - .205);
                // Lower right cabin lies between the two rim planes.
                if (x > .395 && x < .695 && y > -.605 && y < -.309 && z > -.159 && z < .081) {
                  cabin.push(...face);
                } else if (depth > .179 && y > -.82 && y < .31 && Math.abs(x) < .51 && radius < 1.14) {
                  frame.push(...face);
                } else if (depth > .126 && depth < .179 && radius < .817 && radius > .09 && (x >= 0 ? y > .177 : y > .233)) {
                  wheel.push(...face);
                }
              }
              function texturedPart(faces, origin, scale) {
                const part = geometry.clone();
                part.setIndex(faces);
                part.clearGroups();
                part.translate(-origin.x,-origin.y,-origin.z);
                part.scale(...scale);
                const mesh = new THREE.Mesh(part,source.material);
                mesh.castShadow = mesh.receiveShadow = true;
                return mesh;
              }
              const shell = texturedPart(cabin,new THREE.Vector3(.544,-.304,-.039),[9.2,9.6,9.2]);
              const hoop = texturedPart(wheel,new THREE.Vector3(0,.205,-.046),[12,12,10]);
              const supports = texturedPart(frame,new THREE.Vector3(0,.205,-.046),[11.6,11.85,12]);
              supports.position.copy(ferrisWheelPivot.position);
              ferrisGroup.add(supports);
              for (const child of ferrisWheelPivot.children) {
                if (child.geometry?.type === 'TorusGeometry') child.scale.z = .45;
                if (child.geometry?.type === 'CylinderGeometry' && child.geometry.parameters.radiusTop === .045) child.visible = false;
              }
              const lowerHoop = hoop.clone();
              lowerHoop.rotation.z = Math.PI;
              ferrisWheelPivot.add(lowerHoop, hoop);
              for (const pivot of ferrisGondolas) {
                const [floor,,,,,seat,back] = pivot.children;
                for (const child of pivot.children) {
                  child.visible = [floor,seat,back,pivot.userData.seatAnchor].includes(child);
                }
                pivot.add(shell.clone());
                const cap = new THREE.Mesh(new THREE.CylinderGeometry(.24,1.26,.30,8),floor.material);
                cap.position.y = -.16;
                pivot.add(cap);
              }
              // Keep only the textured plinth and perimeter balustrades of the baked GLB.
              fwModel.traverse(m=>{
                if(!m.isMesh)return;
                const g=m.geometry,idx=g.index,pos=g.attributes.position,out=[];
                if(!idx){m.visible=false;return}
                for(let i=0;i<idx.count;i+=3){
                  let keep=true;
                  for(let j=i;j<i+3;j++){
                    const k=idx.getX(j),x=pos.getX(k)*fwScale,z=pos.getZ(k)*fwScale,y=pos.getY(k)*fwScale+fwModel.position.y;
                    if(y>1.16 && !(y<2.56 && (Math.abs(x)>6.95||z< -4.24||(z>2.95&&Math.abs(x)>1.65)))){keep=false;break}
                  }
                  if(keep)out.push(idx.getX(i),idx.getX(i+1),idx.getX(i+2));
                }
                g.setIndex(out);g.clearGroups();g.computeBoundingSphere();
              });
              ferrisGroup.add(fwModel);
              window.__v5FerrisGlbLoaded=true;
            }, undefined, (err) => {
              console.warn('V5 Ferris Wheel GLB load fallback:', err);
            });
          }

          // 4. V5 West Blossom Ruins Calico Shrine Cats (cat.glb)
          if (Array.isArray(cats) && cats.length > 0) {
            loadGlbSmart(loader, 'cat.glb', (gltf) => {
              const baseCat = gltf.scene;
              styleGhibliLandmark(baseCat, 0x382416, 0.10);

              cats.forEach((ct, idx) => {
                const inst = baseCat.clone(true);
                const catScale = idx === 0 ? 0.44 : 0.40;
                inst.scale.setScalar(catScale);
                inst.position.set(0, 0.951 * catScale, 0);
                ct.group.children.forEach((ch) => {
                  ch.visible = false;
                });
                ct.group.add(inst);
                inst.traverse((o) => { if (o.isMesh) registerVistaOccluder(o, false, 0.25); });
              });
            }, undefined, (err) => {
              console.warn('V5 Cat GLB load fallback:', err);
            });
          }
        } catch (err) {
          console.warn('V4/V5 Landmarks init fallback:', err);
        }
      }
initV4Landmarks();
const playerShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(1.45, 1.45),
        new THREE.MeshBasicMaterial({ map: softShadowTex, transparent: true, depthWrite: false, opacity: 0.72 })
      );
