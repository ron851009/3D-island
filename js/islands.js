'use strict';
const RUINS_X = -76, RUINS_Z = 12, RUINS_Y = 10.2;
const ruinsGroup = new THREE.Group();
ruinsGroup.position.set(RUINS_X, RUINS_Y, RUINS_Z);
scene.add(ruinsGroup);
const ruinsStoneMat = new THREE.MeshStandardMaterial({
        color: 0xd8cfc2,
        map: stoneBrickTex,
        bumpMap: stoneBrickTex,
        bumpScale: 0.08,
        roughness: 0.88
      });
const ruinsDarkStoneMat = new THREE.MeshStandardMaterial({
        color: 0xb7ac9d,
        map: terrainDetailTex,
        bumpMap: terrainDetailTex,
        bumpScale: 0.07,
        roughness: 0.9
      });
const ruinsMossMat = new THREE.MeshStandardMaterial({ color: 0x6f9646, roughness: 0.88 });
const ruinsGoldMat = new THREE.MeshStandardMaterial({
        color: 0xf4c45a,
        emissive: 0xd98a2b,
        emissiveIntensity: 0.45,
        metalness: 0.45,
        roughness: 0.35
      });
const outerPlaza = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 12.1, 0.28, 36), ruinsDarkStoneMat);
outerPlaza.position.y = -0.08;
outerPlaza.receiveShadow = true;
const innerPlaza = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.34, 28), ruinsStoneMat);
innerPlaza.position.y = -0.02;
innerPlaza.receiveShadow = true;
const dialRing = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.14, 8, 32), ruinsGoldMat);
dialRing.rotation.x = Math.PI / 2;
dialRing.position.y = 0.16;
ruinsGroup.add(outerPlaza, innerPlaza, dialRing);
const altarStep = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, 0.42, 16), ruinsStoneMat);
altarStep.position.y = 0.22;
altarStep.castShadow = true;
altarStep.receiveShadow = true;
const altarPedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.95, 12), ruinsStoneMat);
altarPedestal.position.y = 0.85;
altarPedestal.castShadow = true;
altarPedestal.receiveShadow = true;
const gnomon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.85, 0.68), ruinsGoldMat);
gnomon.position.set(0, 1.75, 0);
gnomon.rotation.x = 0.42;
gnomon.castShadow = true;
const sunRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.08, 8, 20), ruinsGoldMat);
sunRing.position.set(0, 2.05, 0.15);
const altarHalo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: softGlowTex, color: 0xffd57e, transparent: true, opacity: 0.45,
        depthWrite: false, blending: THREE.AdditiveBlending
      }));
altarHalo.position.set(0, 2.1, 0);
altarHalo.scale.set(4.6, 4.6, 1);
ruinsGroup.add(altarStep, altarPedestal, gnomon, sunRing, altarHalo);
colliders.push({ x: RUINS_X, z: RUINS_Z, r: 1.5,minY:RUINS_Y-.1,maxY:RUINS_Y+3.2 });
const colSpecs = [
        { ang: 0.55, h: 5.4, intact: true },
        { ang: 1.15, h: 5.4, intact: true },
        { ang: 1.80, h: 3.6, intact: false },
        { ang: 2.50, h: 5.4, intact: true },
        { ang: 3.15, h: 5.4, intact: true },
        { ang: 3.85, h: 4.1, intact: false },
        { ang: 4.55, h: 5.4, intact: true },
        { ang: 5.20, h: 2.9, intact: false }
      ];
const colRadius = 10.0;
const colCoords = [];
colSpecs.forEach((cs) => {
        const cx = Math.cos(cs.ang) * colRadius;
        const cz = Math.sin(cs.ang) * colRadius;
        colCoords.push({ x: cx, z: cz, h: cs.h, intact: cs.intact });
        const cg = new THREE.Group();
        cg.position.set(cx, 0, cz);
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.48, 1.45), ruinsDarkStoneMat);
        plinth.position.y = 0.24;
        plinth.castShadow = true;
        plinth.receiveShadow = true;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, cs.h, 12), ruinsStoneMat);
        shaft.position.y = 0.48 + cs.h * 0.5;
        shaft.castShadow = true;
        shaft.receiveShadow = true;
        cg.add(plinth, shaft);
        if (cs.intact) {
          const cap = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.36, 1.38), ruinsStoneMat);
          cap.position.y = 0.48 + cs.h + 0.16;
          cap.castShadow = true;
          cg.add(cap);
        } else {
          // Mossy weathered broken top
          const mossCap = new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), ruinsMossMat);
          mossCap.scale.set(1.05, 0.55, 1.05);
          mossCap.position.y = 0.48 + cs.h - 0.05;
          cg.add(mossCap);
        }
        ruinsGroup.add(cg);
        cg.traverse(o=>{if(o.isMesh) registerVistaOccluder(o,false,.18)});
        colliders.push({type:'box',x:RUINS_X+cx,z:RUINS_Z+cz,hx:.725,hz:.725,
          minY:RUINS_Y-.1,maxY:RUINS_Y+cs.h+(cs.intact?.82:.66),tag:'ruins-pillar'});
      });
[[0, 1], [3, 4]].forEach(([iA, iB]) => {
        const a = colCoords[iA], b = colCoords[iB];
        const len = Math.hypot(b.x - a.x, b.z - a.z) + 1.2;
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.62, len), ruinsStoneMat);
        lintel.position.set((a.x + b.x) * 0.5, 0.48 + a.h + 0.62, (a.z + b.z) * 0.5);
        lintel.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
        lintel.castShadow = true;
        lintel.receiveShadow = true;
        ruinsGroup.add(registerVistaOccluder(lintel,false,.18));
        colliders.push({type:'box',x:RUINS_X+lintel.position.x,z:RUINS_Z+lintel.position.z,
          hx:.575,hz:len/2,rot:lintel.rotation.y,minY:RUINS_Y+lintel.position.y-.31,
          maxY:RUINS_Y+lintel.position.y+.31,tag:'ruins-lintel'});
      });
const archG = new THREE.Group();
archG.position.set(10.6, 0, -0.4);
archG.rotation.y = Math.PI * 0.48;
[-2.4, 2.4].forEach((ax) => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 5.6, 1.2), ruinsStoneMat);
        pillar.position.set(ax, 2.8, 0);
        pillar.castShadow = true;
        pillar.receiveShadow = true;
        archG.add(pillar);
        const worldX = RUINS_X + 10.6 + Math.cos(Math.PI * 0.48) * ax;
        const worldZ = RUINS_Z - 0.4 - Math.sin(Math.PI * 0.48) * ax;
        colliders.push({type:'box',x:worldX,z:worldZ,hx:.6,hz:.6,rot:archG.rotation.y,
          minY:RUINS_Y-.08,maxY:RUINS_Y+5.6,tag:'ruins-pillar'});
      });
const archBeam = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.85, 1.45), ruinsStoneMat);
archBeam.position.set(0, 5.95, 0);
archBeam.castShadow = true;
const archMoss = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 1.15), ruinsMossMat);
archMoss.position.set(-0.6, 6.45, 0);
archG.add(archBeam, archMoss);
archG.traverse(o=>{if(o.isMesh) registerVistaOccluder(o,false,.18)});
ruinsGroup.add(archG);
colliders.push({type:'box',x:RUINS_X+10.6,z:RUINS_Z-.4,rot:archG.rotation.y,hx:3.3,hz:.725,
  minY:RUINS_Y+5.525,maxY:RUINS_Y+6.56,tag:'ruins-lintel'});
{
  const spots=[[-6.8,8.2,.5],[5.8,-8.5,1.2],[-9.4,-5.2,2.1]];
  const drums=new THREE.InstancedMesh(new THREE.CylinderGeometry(.45,.48,2.2,10),ruinsDarkStoneMat,spots.length);
  drums.castShadow=drums.receiveShadow=true;
  const matrix=new THREE.Matrix4();
  spots.forEach(([fx,fz,rot],i)=>{
    matrix.makeRotationFromEuler(new THREE.Euler(0,rot,Math.PI/2));
    drums.setMatrixAt(i,matrix.setPosition(fx,.42,fz));
    colliders.push({type:'box',x:RUINS_X+fx,z:RUINS_Z+fz,rot,hx:1.1,hz:.48,
      minY:RUINS_Y-.08,maxY:RUINS_Y+.9,tag:'ruins-drum'});
  });
  boundFixedInstances(drums);
  ruinsGroup.add(drums);
}
const lanternFlameMat = new THREE.MeshBasicMaterial({ color: 0xffe094 });
[[12.8, -3.2], [12.8, 2.4], [-4.5, -9.2], [-4.5, 9.2]].forEach(([lx, lz]) => {
        const lg = new THREE.Group();
        const wy = getWalkableHeight(RUINS_X + lx, RUINS_Z + lz);
        colliders.push({x:RUINS_X+lx,z:RUINS_Z+lz,r:.51,minY:wy-.06,maxY:wy+2.33,tag:'ruins-lamp'});
        lg.position.set(RUINS_X + lx, wy, RUINS_Z + lz);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.5, 0.4, 6), ruinsDarkStoneMat);
        base.position.y = 0.2;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.25, 6), ruinsStoneMat);
        post.position.y = 0.95;
        const fireBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), lanternFlameMat);
        fireBox.position.y = 1.72;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.42, 6), ruinsDarkStoneMat);
        roof.position.y = 2.12;
        const glow = new THREE.Sprite(new THREE.SpriteMaterial({
          map: softGlowTex, color: 0xffc864, transparent: true, opacity: 0.55,
          depthWrite: false, blending: THREE.AdditiveBlending
        }));
        glow.position.y = 1.72;
        glow.scale.set(2.8, 2.8, 1);
        lg.add(base, post, fireBox, roof, glow);
        for(const m of [base,post,fireBox,roof])registerVistaOccluder(m,false,.2);
        scene.add(lg);
      });
const blossomBarkMat = new THREE.MeshStandardMaterial({
        color: 0x4b342c, map: woodGrainTex, bumpMap: woodGrainTex, bumpScale: 0.06, roughness: 0.92
      });
const blossomMats = [
        new THREE.MeshStandardMaterial({ color: 0xf7b2c6, roughness: 0.78 }),
        new THREE.MeshStandardMaterial({ color: 0xfde0ea, roughness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: 0xee95b2, roughness: 0.80 })
      ];
const blossomTreeCoords = [
        [-64, 21, 1.15], [-66, 1, 1.05], [-85, 22, 1.22],
        [-87, 2, 1.18], [-76, 26, 1.10], [-75, -2, 1.08]
      ];
blossomTreeCoords.forEach(([tx, tz, sc], idx) => {
        const ty = treeGround(tx,tz);
        shadeRoot(tx,tz,2.48*sc);
        const tg = new THREE.Group();
        tg.position.set(tx,ty-.31,tz);
        tg.rotation.y=idx*2.4;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * sc, 0.42 * sc, 3.6 * sc, 8), blossomBarkMat);
        trunk.position.y = 1.75 * sc;
        trunk.rotation.z = (idx % 2 === 0 ? 0.08 : -0.07);
        trunk.castShadow = true;
        tg.add(trunk);
        // Sculpted overhanging blossom boughs
        [
          [0, 4.1, 0, 2.35, 1.35],
          [-1.5, 3.6, 0.8, 1.75, 1.05],
          [1.55, 3.7, -0.7, 1.85, 1.1],
          [0.4, 3.5, 1.45, 1.55, 0.95],
          [-0.6, 4.6, -0.5, 1.65, 1.0]
        ].forEach(([cx, cy, cz, cr, ch], ci) => {
          const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(cr * sc, 1), blossomMats[(idx + ci) % 3]);
          puff.scale.set(1.0, ch / cr, 1.0);
          puff.position.set(cx * sc, cy * sc, cz * sc);
          puff.castShadow = true;
          puff.receiveShadow = true;
          softenCrown(puff,ci+idx);
          tg.add(registerVistaOccluder(puff,true,.2));
        });
        scene.add(tg);
        islandTrees.push({group:tg,kind:"sakura-"+"abc"[idx%3],height:5.65*sc});
        colliders.push({ x: tx, z: tz, r: 0.55 * sc });
        canopyZones.push({ x: tx, y: ty + 3.9 * sc, z: tz, r: 2.8 * sc, halfH: 1.65 * sc });
      });
const blossomPetals = [];
detailZone(RUINS_X,RUINS_Z,root=>{

const blossomPetalGeo = new THREE.PlaneGeometry(0.24, 0.14);
const blossomPetalMat = new THREE.MeshBasicMaterial({
        color: 0xffd1e0, side: THREE.DoubleSide, transparent: true, opacity: 0.88
      });
for (let i = 0; i < 48; i++) {
        const pm = new THREE.Mesh(blossomPetalGeo, blossomPetalMat);
        const ang = Math.random() * Math.PI * 2;
        const rad = Math.random() * 16.5;
        const pData = {
          mesh: pm,
          baseX: RUINS_X + Math.cos(ang) * rad,
          baseZ: RUINS_Z + Math.sin(ang) * rad,
          y: RUINS_Y + 0.8 + Math.random() * 6.5,
          speedY: 0.45 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          swirlR: 1.0 + Math.random() * 1.4
        };
        pm.position.set(pData.baseX, pData.y, pData.baseZ);
        root.add(pm);
        blossomPetals.push(pData);
      }
},()=>{blossomPetals.length=0});
const cats = [];
const catOrangeMat = new THREE.MeshStandardMaterial({ color: 0xe89448, roughness: 0.82 });
const catCreamMat = new THREE.MeshStandardMaterial({ color: 0xfff3e2, roughness: 0.82 });
const catNoseMat = new THREE.MeshStandardMaterial({ color: 0xe07884, roughness: 0.6 });
const catEyeMat = new THREE.MeshBasicMaterial({ color: 0x261c18 });
[[-72, 15], [-79, 8]].forEach(([cx, cz], idx) => {
        const cg = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), idx === 0 ? catOrangeMat : catCreamMat);
        body.scale.set(0.88, 0.82, 1.32);
        body.position.y = 0.28;
        body.castShadow = true;
        const chest = new THREE.Mesh(new THREE.SphereGeometry(0.21, 8, 8), catCreamMat);
        chest.position.set(0, 0.26, 0.22);
        const headG = new THREE.Group();
        headG.position.set(0, 0.50, 0.30);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), idx === 0 ? catOrangeMat : catCreamMat);
        const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), catCreamMat);
        muzzle.position.set(0, -0.05, 0.15);
        const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), catNoseMat);
        nose.position.set(0, -0.02, 0.24);
        [-0.12, 0.12].forEach((ex) => {
          const ear = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 4), catOrangeMat);
          ear.position.set(ex, 0.20, 0.0);
          ear.rotation.z = ex < 0 ? 0.22 : -0.22;
          headG.add(ear);
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), catEyeMat);
          eye.position.set(ex * 0.68, 0.03, 0.18);
          headG.add(eye);
        });
        headG.add(head, muzzle, nose);
        // Curved swishing tail
        const tailG = new THREE.Group();
        tailG.position.set(0, 0.34, -0.32);
        const tailSeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.42, 6), catOrangeMat);
        tailSeg.position.set(0, 0.18, -0.08);
        tailSeg.rotation.x = -0.45;
        tailG.add(tailSeg);
        // 4 little paws
        [[-0.13, 0.18], [0.13, 0.18], [-0.14, -0.18], [0.14, -0.18]].forEach(([px, pz]) => {
          const paw = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.22, 6), catCreamMat);
          paw.position.set(px, 0.11, pz);
          cg.add(paw);
        });
        cg.add(body, chest, headG, tailG);
        const cy = treeGround(cx, cz);
        cg.position.set(cx, cy, cz);
        scene.add(cg);
        cats.push({
          group: cg, headG, tailG,
          homeX: cx, homeZ: cz, x: cx, z: cz,
          yaw: idx * 2.2, wanderTimer: 1.5 + idx * 1.3,
          happyTimer: 0, befriended: false
        });
      });
const FARM_X = -26.0, FARM_Z = 14.0, FARM_Y = 7.8;
const farmGroup = new THREE.Group();
farmGroup.position.set(FARM_X, FARM_Y, FARM_Z);
scene.add(farmGroup);
const farmWoodMat = new THREE.MeshStandardMaterial({
        color: 0x8d5c3c, map: woodGrainTex, bumpMap: woodGrainTex, bumpScale: 0.08, roughness: 0.88
      });
const drySoilMat = new THREE.MeshStandardMaterial({ color: 0x6e4a31, roughness: 0.96 });
const wetSoilMat = new THREE.MeshStandardMaterial({ color: 0x3f2718, roughness: 0.72 });
const sproutMat = new THREE.MeshStandardMaterial({ color: 0x68b546, roughness: 0.75 });
const sunflowerMat = new THREE.MeshStandardMaterial({ color: 0xffc83b, emissive: 0x995800, emissiveIntensity: 0.2, roughness: 0.55 });
const sunCenterMat = new THREE.MeshStandardMaterial({ color: 0x4b2c18, roughness: 0.9 });
const wheatMat = new THREE.MeshStandardMaterial({ color: 0xeec458, roughness: 0.78 });
const pumpkinMat = new THREE.MeshStandardMaterial({ color: 0xe67222, roughness: 0.65 });
const cropTypes = ['sunflower', 'wheat', 'pumpkin', 'sunflower', 'pumpkin', 'wheat'];
const cropLabels = { sunflower: '向日葵', wheat: '黃金小麥', pumpkin: '甜南瓜' };
let savedFarm = null;
try { savedFarm = JSON.parse(trialStorage.getItem('sunset_island_farm_v1') || 'null'); } catch (e) {}
let totalHarvested = (savedFarm && typeof savedFarm.harvested === 'number') ? savedFarm.harvested : 0;
let cropSnacks = (savedFarm && typeof savedFarm.snacks === 'number') ? savedFarm.snacks : 0;
const farmPlots = [];
const VARIANT_LABELS = { normal: '', golden: '✨流金', starlight: '🌌星光', sakura: '🌸幻櫻' };
const VARIANT_COLORS = {
        golden: { col: 0xffe066, em: 0xff9f1c, halo: 0xffe066 },
        starlight: { col: 0x8be9fd, em: 0x5b6ee1, halo: 0x7df9ff },
        sakura: { col: 0xffb7d5, em: 0xe85d9e, halo: 0xff9ec7 }
      };
function rollBloomVariant() {
        const w = (typeof state !== 'undefined' && state.weatherMode) ? state.weatherMode : 'clear';
        const sky = (typeof state !== 'undefined' && state.skyMode) ? state.skyMode : 'auto';
        const special = (w !== 'clear' || sky === 'night' || sky === 'dusk');
        const r = Math.random();
        if (r > (special ? 0.58 : 0.24)) return 'normal';
        if (w === 'meteor' || sky === 'night') return r < 0.34 ? 'starlight' : 'golden';
        if (w === 'rain') return r < 0.30 ? 'sakura' : 'starlight';
        return r < 0.14 ? 'golden' : (r < 0.28 ? 'sakura' : 'starlight');
      }
function rebuildPlotVisual(plot) {
        while (plot.cropGroup.children.length > 0) {
          plot.cropGroup.remove(plot.cropGroup.children[0]);
        }
        plot.soilMesh.material = plot.stage >= 2 ? wetSoilMat : drySoilMat;
        if (plot.stage === 1) {
          [[-0.45, -0.3], [0.45, -0.3], [-0.45, 0.3], [0.45, 0.3]].forEach(([ox, oz]) => {
            const leaf1 = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 5), sproutMat);
            leaf1.position.set(ox, 0.22, oz);
            leaf1.rotation.z = 0.25;
            plot.cropGroup.add(leaf1);
          });
        } else if (plot.stage === 2) {
          [[-0.45, -0.3], [0.45, -0.3], [0, 0], [-0.45, 0.3], [0.45, 0.3]].forEach(([ox, oz]) => {
            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.55, 6), sproutMat);
            stem.position.set(ox, 0.36, oz);
            const bud = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), sproutMat);
            bud.position.set(ox, 0.64, oz);
            plot.cropGroup.add(stem, bud);
          });
        } else if (plot.stage === 3) {
          if (plot.cropType === 'sunflower') {
            [[-0.42, -0.26], [0.42, -0.26], [-0.42, 0.28], [0.42, 0.28]].forEach(([ox, oz]) => {
              const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.05, 6), sproutMat);
              stem.position.set(ox, 0.62, oz);
              const flower = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 10), sunflowerMat);
              flower.rotation.x = Math.PI * 0.42;
              flower.position.set(ox, 1.15, oz + 0.05);
              const core = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), sunCenterMat);
              core.position.set(ox, 1.15, oz + 0.09);
              plot.cropGroup.add(stem, flower, core);
            });
          } else if (plot.cropType === 'wheat') {
            for (let wi = 0; wi < 9; wi++) {
              const ox = ((wi % 3) - 1) * 0.48 + (Math.random() - 0.5) * 0.1;
              const oz = (Math.floor(wi / 3) - 1) * 0.36 + (Math.random() - 0.5) * 0.1;
              const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.85, 5), wheatMat);
              stalk.position.set(ox, 0.52, oz);
              const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 5), wheatMat);
              ear.position.set(ox, 1.02, oz);
              plot.cropGroup.add(stalk, ear);
            }
          } else {
            [[-0.42, -0.18, 0.32], [0.38, 0.22, 0.36], [0.05, -0.32, 0.26]].forEach(([ox, oz, pr]) => {
              const pMesh = new THREE.Mesh(new THREE.SphereGeometry(pr, 10, 8), pumpkinMat);
              pMesh.scale.set(1.15, 0.78, 1.15);
              pMesh.position.set(ox, 0.14 + pr * 0.65, oz);
              pMesh.castShadow = true;
              const pStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.18, 5), sproutMat);
              pStem.position.set(ox, 0.14 + pr * 1.25, oz);
              plot.cropGroup.add(pMesh, pStem);
            });
          }
          const vCfg = VARIANT_COLORS[plot.variant];
          if (vCfg) {
            const vMat = new THREE.MeshStandardMaterial({ color: vCfg.col, emissive: vCfg.em, emissiveIntensity: 0.48, roughness: 0.42 });
            plot.cropGroup.children.forEach((ch, idx) => {
              if (ch.isMesh && idx % 2 === 1) ch.material = vMat;
            });
          }
          const readyHalo = new THREE.Sprite(new THREE.SpriteMaterial({
            map: softGlowTex, color: vCfg ? vCfg.halo : 0xffe082, transparent: true, opacity: vCfg ? 0.62 : 0.42,
            depthWrite: false, blending: THREE.AdditiveBlending
          }));
          readyHalo.position.set(0, 0.95, 0);
          readyHalo.scale.set(vCfg ? 2.6 : 2.2, vCfg ? 2.6 : 2.2, 1);
          plot.cropGroup.add(readyHalo);
        }
      }
// Only the immutable wooden rims share a draw. Each plot retains its own
// soil, growth state, crops, colliders and interaction points.
const farmFrames=new THREE.InstancedMesh(new THREE.BoxGeometry(2.05,.26,1.55),farmWoodMat,6);
farmFrames.castShadow=farmFrames.receiveShadow=true;
farmGroup.add(farmFrames);
for (let i = 0; i < 6; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        // Leave a 1.35 m path between adjacent raised beds in both directions.
        const lx = (col - 0.5) * 3.4;
        const lz = (row - 1) * 2.9;
        const pg = new THREE.Group();
        pg.position.set(lx, 0, lz);
        farmFrames.setMatrixAt(i,new THREE.Matrix4().makeTranslation(lx,.09,lz));
        const soil = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.28, 1.35), drySoilMat);
        soil.position.y = 0.10;
        soil.receiveShadow = true;
        const cropGroup = new THREE.Group();
        pg.add(soil, cropGroup);
        farmGroup.add(pg);

        const initStage = (savedFarm && Array.isArray(savedFarm.stages) && typeof savedFarm.stages[i] === 'number')
          ? savedFarm.stages[i]
          : (i < 2 ? 3 : i === 2 ? 1 : 0);
        const initVar = (savedFarm && Array.isArray(savedFarm.variants) && savedFarm.variants[i]) ? savedFarm.variants[i] : 'normal';
        const plot = {
          index: i,
          x: FARM_X + lx,
          z: FARM_Z + lz,
          cropType: cropTypes[i],
          stage: initStage,
          variant: initStage === 3 ? initVar : 'normal',
          growTimer: initStage === 2 ? 5.0 : 0,
          soilMesh: soil,
          cropGroup
        };
        rebuildPlotVisual(plot);
        farmPlots.push(plot);
        colliders.push({type:'box',tag:'garden-bed',x:plot.x,z:plot.z,hx:1.025,hz:.775,
          minY:FARM_Y-.04,maxY:FARM_Y+.24});
      }
boundFixedInstances(farmFrames);
const gardenButterflies = [];
const gardenBfWingGeo = new THREE.PlaneGeometry(0.18, 0.14);
for (let bi = 0; bi < 6; bi++) {
        const bg = new THREE.Group();
        const bMat = new THREE.MeshBasicMaterial({ color: 0xffe082, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
        const wl = new THREE.Mesh(gardenBfWingGeo, bMat); wl.position.x = -0.09;
        const wr = new THREE.Mesh(gardenBfWingGeo, bMat); wr.position.x = 0.09;
        bg.add(wl, wr);
        bg.visible = false;
        scene.add(bg);
        gardenButterflies.push({ group: bg, wl, wr, mat: bMat, phase: bi * 1.15, r: 0.9 + (bi % 3) * 0.75 });
      }
const AQUA_X = 19.5, AQUA_Z = 25.5, AQUA_Y = treeGround(AQUA_X, AQUA_Z);
const aquaGroup = new THREE.Group();
aquaGroup.position.set(AQUA_X, AQUA_Y, AQUA_Z);
scene.add(aquaGroup);
colliders.push({ x: AQUA_X, z: AQUA_Z, r: 2.62, minY:AQUA_Y-.55,maxY:AQUA_Y+.56 });
const aquaStoneMat = new THREE.MeshStandardMaterial({ color: 0x9fa3a8, roughness: 0.85 });
const aquaRim = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.32, 8, 22), aquaStoneMat);
aquaRim.rotation.x = Math.PI / 2;
aquaRim.position.y = 0.24;
aquaRim.receiveShadow = true;
const aquaBase = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.7, 0.9, 20), aquaStoneMat);
aquaBase.position.y = -0.445;
aquaBase.receiveShadow = true;
const aquaFloor = new THREE.Mesh(new THREE.CircleGeometry(2.22, 20), new THREE.MeshStandardMaterial({ color: 0xd9c29c, roughness: 0.95 }));
aquaFloor.rotation.x = -Math.PI / 2;
aquaFloor.position.y = 0.035;
const aquaWaterMat = new THREE.MeshStandardMaterial({
        color: 0x45d6e8, emissive: 0x1688a8, emissiveIntensity: 0.28, transparent: true, opacity: 0.68, roughness: 0.18
      });
const aquaWater = new THREE.Mesh(new THREE.CircleGeometry(2.24, 22), aquaWaterMat);
aquaWater.rotation.x = -Math.PI / 2;
aquaWater.position.y = 0.32;
aquaGroup.add(aquaRim, aquaBase, aquaFloor, aquaWater);
for (let li = 0; li < 4; li++) {
        const a = (li / 4) * Math.PI * 2 + 0.4;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.62, 6), aquaStoneMat);
        post.position.set(Math.cos(a) * 2.38, 0.46, Math.sin(a) * 2.38);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe49c }));
        orb.position.set(Math.cos(a) * 2.38, 0.82, Math.sin(a) * 2.38);
        aquaGroup.add(post, orb);
      }
const aquaGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: softGlowTex, color: 0x6ef3ff, transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending
      }));
aquaGlow.position.y = 0.65;
aquaGlow.scale.set(5.4, 5.4, 1);
aquaGroup.add(aquaGlow);
const aquaSwimmers = [];
const AQUA_FISH_COLORS = [0xff8c61, 0xffd166, 0x70d6ff, 0xff99c8, 0xa8e6cf, 0xc77dff, 0x4cc9f0];
const aquaSwimmerGroup = new THREE.Group();
aquaGroup.add(aquaSwimmerGroup);
function buildAquaSwimmer(colorHex, idx) {
        const fg = new THREE.Group();
        const fMat = new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.26, roughness: 0.4 });
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), fMat);
        body.scale.set(0.65, 0.72, 1.45);
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.18, 4), fMat);
        tail.rotation.x = Math.PI / 2; tail.position.z = -0.20;
        fg.add(body, tail);
        aquaSwimmerGroup.add(fg);
        return {
          group: fg, tail,
          radius: 0.55 + (idx % 5) * 0.28,
          speed: (0.65 + (idx % 4) * 0.18) * (idx % 2 === 0 ? 1 : -1),
          angle: idx * 1.35,
          yBase: 0.16 + (idx % 3) * 0.05,
          jumpTimer: 0
        };
      }
function syncAquariumSwimmers() {
        while (aquaSwimmerGroup.children.length > 0) aquaSwimmerGroup.remove(aquaSwimmerGroup.children[0]);
        aquaSwimmers.length = 0;
        // 2 starter baby starlight koi + up to 14 caught fish from state.fishLog
        let total = 2;
        if (typeof state !== 'undefined' && state.fishLog) {
          const keys = Object.keys(state.fishLog);
          keys.forEach((k) => { total += Math.min(3, state.fishLog[k].count || 1); });
        }
        const aquaBonus = (typeof v43Upgrades !== 'undefined' ? (v43Upgrades.aquarium || 0) * 4 : 0);
        const count = Math.min(16 + aquaBonus, total);
        for (let i = 0; i < count; i++) {
          aquaSwimmers.push(buildAquaSwimmer(AQUA_FISH_COLORS[i % AQUA_FISH_COLORS.length], i));
        }
      }
window.__bayAquarium = { x: AQUA_X, y: AQUA_Y, z: AQUA_Z, feedCd: 0, sync: syncAquariumSwimmers };
const GIFT_X = 15.5, GIFT_Z = 27.5, GIFT_Y = treeGround(GIFT_X, GIFT_Z);
const returnGiftGroup = new THREE.Group();
returnGiftGroup.position.set(GIFT_X, GIFT_Y + 0.18, GIFT_Z);
const rgBox = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.54), new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.55 }));
const rgRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.12, 0.16), new THREE.MeshStandardMaterial({ color: 0xe76f51, emissive: 0xc44536, emissiveIntensity: 0.3 }));
rgRibbon.position.y = 0.18;
const rgHalo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: softGlowTex, color: 0xffe082, transparent: true, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending
      }));
rgHalo.position.y = 0.42;
rgHalo.scale.set(2.1, 2.1, 1);
returnGiftGroup.add(rgBox, rgRibbon, rgHalo);
returnGiftGroup.visible = false;
scene.add(returnGiftGroup);
colliders.push({x:GIFT_X,z:GIFT_Z,r:.35,gate:returnGiftGroup,minY:GIFT_Y-.12,maxY:GIFT_Y+.46,tag:'gift'});
window.__returnGift = { group: returnGiftGroup, x: GIFT_X, y: GIFT_Y, z: GIFT_Z, active: false };
const TIDE_X = 46, TIDE_Z = 23.3;
const tideSandbarGroup = new THREE.Group();
tideSandbarGroup.position.set(TIDE_X, -0.45, TIDE_Z);
const sandMound = new THREE.Mesh(
        new THREE.CylinderGeometry(4.6, 6.2, 0.9, 18),
        new THREE.MeshStandardMaterial({ color: 0xebd39b, roughness: 0.92 })
      );
sandMound.receiveShadow = true;
const tideChest = new THREE.Group();
tideChest.position.set(0, 0.45, 0);
const tcBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.58, 0.65), new THREE.MeshStandardMaterial({ color: 0x8d5524, roughness: 0.7 }));
const tcTrim = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.14, 0.70), new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xd49b00, emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.3 }));
tcTrim.position.y = 0.22;
const tcHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlowTex, color: 0x7df9ff, transparent: true, opacity: 0.68, depthWrite: false, blending: THREE.AdditiveBlending }));
tcHalo.position.y = 0.55;
tcHalo.scale.set(2.8, 2.8, 1);
tcBody.position.y=.29;
tcTrim.position.y=.5;
tideChest.add(tcBody, tcTrim, tcHalo);
colliders.push({tag:'treasure',gate:tideChest,x:TIDE_X,z:TIDE_Z,r:.58,minY:-.7,maxY:1.05});
treasureModel('tide-chest',tideChest,[tcBody,tcTrim],{scale:.88});
tideSandbarGroup.add(sandMound, tideChest);
scene.add(tideSandbarGroup);
window.__v42Tide = {
        x: TIDE_X, z: TIDE_Z, r: 5.2, group: tideSandbarGroup, chest: tideChest,
        isLow: true, chestReady: true, lastIsLow: true
      };
const v42UpdraftVisuals = [];
[
        { x: -16, z: -24, height: 28 },
        { x: 12, z: -26, height: 30 },
        { x: 24, z: 10, height: 26 }
      ].forEach((u) => {
        const baseY = treeGround(u.x, u.z);
        const ug = new THREE.Group();
        ug.position.set(u.x, baseY, u.z);
        const rings = [];
        for (let ri = 0; ri < 3; ri++) {
          const rm = new THREE.Mesh(
            new THREE.TorusGeometry(2.3 + ri * 0.28, 0.08, 6, 20),
            new THREE.MeshBasicMaterial({ color: 0xffe49c, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false })
          );
          rm.rotation.x = Math.PI / 2;
          rm.position.y = ri * 4.5;
          ug.add(rm);
          rings.push(rm);
        }
        scene.add(ug);
        if (typeof updrafts !== 'undefined') updrafts.push({ x: u.x, z: u.z, baseY, height: u.height, rings });
        v42UpdraftVisuals.push({ group: ug, rings, height: u.height });
      });
const SHRINE_KEY = 'sunset_island_v42_shrines';
let savedShrines = [];
try { savedShrines = JSON.parse(trialStorage.getItem(SHRINE_KEY) || '[]'); } catch (e) {}
const v42Shrines = [
        { id: 'blossom', name: '櫻花古遺跡光壇', x: -70, z: 12 },
        { id: 'windmill', name: '風車山丘共鳴石', x: -22, z: -16 },
        { id: 'cliff', name: '東海崖星光火盆', x: 26, z: -16 }
      ].map((sd) => {
        const sy = treeGround(sd.x, sd.z);
        const sg = new THREE.Group();
        sg.position.set(sd.x, sy, sd.z);
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.92, 1.05, 8), new THREE.MeshStandardMaterial({ color: 0xb8b2a6, roughness: 0.85 }));
        ped.position.y = 0.52; ped.castShadow = true;
        const lit = savedShrines.includes(sd.id);
        const crystalMat = new THREE.MeshStandardMaterial({
          color: lit ? 0xffe49c : 0x7d8a96,
          emissive: lit ? 0xffb703 : 0x1a2634,
          emissiveIntensity: lit ? 0.85 : 0.15,
          roughness: 0.25
        });
        const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), crystalMat);
        crystal.position.y = 1.65;
        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.65, 22, 10, 1, true),
          new THREE.MeshBasicMaterial({ color: 0xffe8a3, transparent: true, opacity: lit ? 0.26 : 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
        );
        beam.position.y = 12.2;
        beam.visible = lit;
        sg.add(ped, crystal, beam);
        registerVistaOccluder(ped,false,.17);
        registerVistaOccluder(crystal,false,.20);
        scene.add(sg);
        colliders.push({ x: sd.x, z: sd.z, r: 1.0 });
        return { ...sd, y: sy, lit, group: sg, crystal, crystalMat:crystal.material, beam };
      });
function igniteShrine(sh) {
        if (!sh || sh.lit) return false;
        sh.lit = true;
        sh.crystalMat.color.setHex(0xffe49c);
        sh.crystalMat.emissive.setHex(0xffb703);
        sh.crystalMat.emissiveIntensity = 0.85;
        sh.beam.visible = true;
        sh.beam.material.opacity = 0.26;
        try { trialStorage.setItem(SHRINE_KEY, JSON.stringify(v42Shrines.filter((x) => x.lit).map((x) => x.id))); } catch (e) {}
        audio.playShardCollect(5);
        spawnBurst(new THREE.Vector3(sh.x, sh.y + 1.8, sh.z), 0xffe066, 26, 5.2);
        spawnExpandingRing(new THREE.Vector3(sh.x, sh.y + 0.5, sh.z), 0xffe49c, 0.5, 9.5, 1.0);
        const litCount = v42Shrines.filter((x) => x.lit).length;
        if (litCount === v42Shrines.length) {
          awardShellCoins(120);
          showToast(`✨ 全部 ${v42Shrines.length} 座光影機關共鳴完成！群島星光大盛（+120 🪙）`, 3200);
        } else {
          awardShellCoins(40);
          showToast(`🔥 已點亮「${sh.name}」（${litCount}/${v42Shrines.length}）！+40 🪙`, 2800);
        }
        return true;
      }
window.__v42Shrines = { list: v42Shrines, ignite: igniteShrine };
const UPGRADE_KEY = 'sunset_island_v43_upgrades';
const WORKSHOP_DEFS = [
        { id: 'glider', icon: '🪂', name: '風之滑翔翼改良', maxLv: 3, costs: [60, 110, 180], desc: '永久提升滑翔速度與緩降升力（每級 +12%）' },
        { id: 'boots', icon: '👟', name: '旅人疾風長靴', maxLv: 3, costs: [50, 100, 160], desc: '永久提升奔跑速度 +8% 與跳躍高度 +5%' },
        { id: 'rod', icon: '🎣', name: '星光傳說釣竿', maxLv: 3, costs: [70, 130, 200], desc: '提高傳說魚王出現率，魚獲貝殼幣每級 +15%' },
        { id: 'aquarium', icon: '🐠', name: '星光生態池擴建', maxLv: 3, costs: [65, 120, 190], desc: '每級增加 4 尾生態池魚容量並加碼餵食獎勳' }
      ];
let v43Upgrades = { glider: 0, boots: 0, rod: 0, aquarium: 0 };
try {
        const rawUp = JSON.parse(trialStorage.getItem(UPGRADE_KEY) || 'null');
        if (rawUp && typeof rawUp === 'object') v43Upgrades = { ...v43Upgrades, ...rawUp };
      } catch (e) {}
function buyUpgrade(id) {
        const def = WORKSHOP_DEFS.find((u) => u.id === id);
        if (!def) return false;
        const lv = v43Upgrades[id] || 0;
        if (lv >= def.maxLv) return false;
        const cost = def.costs[lv];
        if ((state.shellCoins || 0) < cost) {
          showToast(`🪙 貝殼幣不足（需要 ${cost} 🪙）`, 2200);
          return false;
        }
        state.shellCoins -= cost;
        v43Upgrades[id] = lv + 1;
        saveUpgrades();
        saveJournalProgress();
        updateCoinUI();
        if (id === 'aquarium' && window.__bayAquarium) window.__bayAquarium.sync();
        audio.playShardCollect(5);
        showToast(`🛠️ 「${def.name}」升級至 Lv.${lv + 1}！能力已永久生效`, 2800);
        renderShop();
        return true;
      }
window.__v43Workshop = { defs: WORKSHOP_DEFS, levels: v43Upgrades, buy: buyUpgrade };
const MEM_KEY = 'sunset_island_v43_memories';
let savedMems = [];
try { savedMems = JSON.parse(trialStorage.getItem(MEM_KEY) || '[]'); } catch (e) {}
const v43Memories = [
        { id: 'captain_mem', npc: '老船長', title: '沉船懷錶的記憶', x: 32, z: -4, line: '「年輕時我在夕陽裡答應星光鯨魚，要幫迷航的小船永遠留著燈塔的光。」' },
        { id: 'grandpa_mem', npc: '老爺爺', title: '貝殼風鈴的記憶', x: -12, z: -14, line: '「第一串貝殼風鈴是和孫女一起串的，只要起風，整座村莊都像在笑。」' },
        { id: 'grandma_mem', npc: '老奶奶', title: '黃金花籽的記憶', x: -30, z: 18, line: '「當年把最後一把向日葵種子灑在這裡，沒想到長成了旅人最愛的花田。」' },
        { id: 'painter_mem', npc: '海灣畫家', title: '晚霞畫筆的記憶', x: 22, z: 18, line: '「最難調出的顏色，其實是旅人圍巾在夕陽下飄起來的那一抹暖紅。」' }
      ].map((md) => {
        const my = treeGround(md.x, md.z);
        const done = savedMems.includes(md.id);
        const mg = new THREE.Group();
        mg.position.set(md.x, my, md.z);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.55, 8), new THREE.MeshStandardMaterial({ color: 0xc2b8a3, roughness: 0.85 }));
        base.position.y = 0.28;
        const orbMat = new THREE.MeshBasicMaterial({ color: done ? 0xffe066 : 0xb8f2ff, transparent: true, opacity: 0.92 });
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), orbMat);
        orb.position.y = 1.05;
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({
          map: softGlowTex, color: done ? 0xffd166 : 0x8be9fd, transparent: true, opacity: done ? 0.62 : 0.72,
          depthWrite: false, blending: THREE.AdditiveBlending
        }));
        halo.position.y = 1.05; halo.scale.set(2.2, 2.2, 1);
        mg.add(base, orb, halo);
        scene.add(mg);
        return { ...md, y: my, done, group: mg, orb, orbMat, halo };
      });
function reliveMemory(mem) {
        if (!mem) return false;
        const firstTime = !mem.done;
        if (firstTime) {
          mem.done = true;
          mem.orbMat.color.setHex(0xffe066);
          mem.halo.material.color.setHex(0xffd166);
          try { trialStorage.setItem(MEM_KEY, JSON.stringify(v43Memories.filter((x) => x.done).map((x) => x.id))); } catch (e) {}
          audio.playShardCollect(6);
          spawnBurst(new THREE.Vector3(mem.x, mem.y + 1.2, mem.z), 0xffe49c, 24, 4.8);
          spawnExpandingRing(new THREE.Vector3(mem.x, mem.y + 0.4, mem.z), 0xffe49c, 0.4, 7.2, 1.0);
          const doneCnt = v43Memories.filter((x) => x.done).length;
          if (doneCnt === v43Memories.length) {
            awardShellCoins(150);
            showToast(`✨ 拾回${mem.npc}「${mem.title}」：${mem.line}`, 3400);
            showToast('🌅 全部 4 段居民光影記憶已點亮！金色紀念燈永久照耀群島（+150 🪙）', 3200);
          } else {
            awardShellCoins(50);
            showToast(`✨ 拾回${mem.npc}「${mem.title}」（${doneCnt}/4，+50 🪙）：${mem.line}`, 3400);
          }
        } else {
          showToast(`🏮 ${mem.npc}的紀念光燈：${mem.line}`, 3000);
        }
        return firstTime;
      }
window.__v43Memories = { list: v43Memories, relive: reliveMemory };
const scarecrow = new THREE.Group();
scarecrow.position.set(4.8, 0, -2.2);
const scPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.3, 6), farmWoodMat);
scPole.position.y = 1.15;
const scArms = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 6), farmWoodMat);
scArms.rotation.z = Math.PI / 2;
scArms.position.y = 1.65;
const scCoat = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 6), new THREE.MeshStandardMaterial({ color: 0xc95a42, roughness: 0.85 }));
scCoat.position.y = 1.4;
const scHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), new THREE.MeshStandardMaterial({ color: 0xe6c896, roughness: 0.85 }));
scHead.position.y = 2.02;
const scHat = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.34, 8), wheatMat);
scHat.position.y = 2.28;
scarecrow.add(scPole, scArms, scCoat, scHead, scHat);
farmGroup.add(scarecrow);
const waterBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.42, 0.92, 10), farmWoodMat);
waterBarrel.position.set(-4.45, 0.46, -2.2);
waterBarrel.castShadow = true;
const barrelWater = new THREE.Mesh(
        new THREE.CircleGeometry(0.38, 12),
        new THREE.MeshStandardMaterial({ color: 0x4dbbd2, roughness: 0.15 })
      );
barrelWater.rotation.x = -Math.PI / 2;
barrelWater.position.set(waterBarrel.position.x, 0.93, waterBarrel.position.z);
farmGroup.add(waterBarrel, barrelWater);
colliders.push({tag:'garden-barrel',x:FARM_X+waterBarrel.position.x,z:FARM_Z+waterBarrel.position.z,
  r:.45,minY:FARM_Y-.04,maxY:FARM_Y+.92});
const straw7={tag:'scarecrow',x:FARM_X+scarecrow.position.x,z:FARM_Z+scarecrow.position.z};
colliders.push({...straw7,r:.42,minY:FARM_Y-.04,maxY:FARM_Y+2.45},
  {...straw7,type:'box',hx:.85,hz:.05,minY:FARM_Y+1.60,maxY:FARM_Y+1.70});
const PASTURE_X = -46.0, PASTURE_Z = 20.0, PASTURE_Y = 6.2;
const pastureGroup = new THREE.Group();
pastureGroup.position.set(PASTURE_X, PASTURE_Y, PASTURE_Z);
scene.add(pastureGroup);
// Keep the entrance and animal shelter independent of the replacement panels.
const pastureFence=new THREE.Group();
pastureFence.position.copy(pastureGroup.position);
scene.add(pastureFence);
const fenceR = 5.6;
const fencePosts = 14;
const pasturePanels7=[];
// The east gate spans two panels. Leave its centre free in the fallback too.
for (let i = 1; i < fencePosts; i++) {
        const ang1 = (i / fencePosts) * Math.PI * 2;
        const ang2 = ((i + 1) / fencePosts) * Math.PI * 2;
        const px1 = Math.cos(ang1) * fenceR, pz1 = Math.sin(ang1) * fenceR;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.15, 6), farmWoodMat);
        post.position.set(px1, 0.55, pz1);
        post.castShadow = true;
        pastureFence.add(post);
        if (i < fencePosts-1) {
          const px2 = Math.cos(ang2) * fenceR, pz2 = Math.sin(ang2) * fenceR;
          const rLen = Math.hypot(px2 - px1, pz2 - pz1);
          const x=(px1+px2)/2,z=(pz1+pz2)/2;
          const rot=Math.atan2(pz1-pz2,px2-px1);
          pasturePanels7.push({width:rLen+.15,height:1.25,depth:.22,x,z,angle:rot});
          colliders.push({type:'box',x:PASTURE_X+x,z:PASTURE_Z+z,hx:rLen/2+.075,hz:.11,rot,
            tag:'pasture-fence',minY:PASTURE_Y-.10,maxY:PASTURE_Y+1.15});
          [0.42, 0.84].forEach((ry) => {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, rLen), farmWoodMat);
            rail.position.set((px1 + px2) * 0.5, ry, (pz1 + pz2) * 0.5);
            rail.rotation.y = Math.atan2(px2 - px1, pz2 - pz1);
            pastureFence.add(rail);
          });
        }
      }
// Register after all fallback posts and rails exist, including the last two.
for(const panel of pasturePanels7)villageFixture('fence',pastureFence,panel);
const shelterG = new THREE.Group();
shelterG.position.set(-2.1, 0, -2.1);
shelterG.rotation.y = 0.55;
const shelterBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.75, 2.0), farmWoodMat);
shelterBody.position.y = 0.88;
shelterBody.castShadow = true;
shelterBody.receiveShadow = true;
const shelterRoof = new THREE.Mesh(
        new THREE.ConeGeometry(2.2, 1.15, 4),
        new THREE.MeshStandardMaterial({ color: 0xb94a38, map: roofTileTex, roughness: 0.78 })
      );
shelterRoof.position.y = 2.28;
shelterRoof.rotation.y = Math.PI / 4;
shelterRoof.castShadow = true;
shelterG.add(shelterBody, shelterRoof);
pastureGroup.add(shelterG);
const pastureShelter7={type:'box',tag:'pasture-shelter',
  x:PASTURE_X+shelterG.position.x,z:PASTURE_Z+shelterG.position.z,
  hx:1.30,hz:1,rot:shelterG.rotation.y,minY:PASTURE_Y-.06,maxY:PASTURE_Y+1.76,solidCam:true};
colliders.push(pastureShelter7);
// The eaves are only 5 cm above eye level. Reserve head clearance so
// turning or jumping here never puts the camera pivot inside the roof.
for(const [half,low,high] of [[1.56,1.55,2.05],[1.06,2.05,2.45],[.52,2.45,2.85]]){
  colliders.push({...pastureShelter7,tag:'pasture-roof',hx:half,hz:half,
    minY:PASTURE_Y+low,maxY:PASTURE_Y+high});
}
const haystack = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.15, 1.05, 10), wheatMat);
haystack.position.set(2.05, 0.525, -2.6);
haystack.castShadow = true;
pastureGroup.add(haystack);
const pastureHay7={tag:'pasture-hay',x:PASTURE_X+haystack.position.x,z:PASTURE_Z+haystack.position.z,
  r:1.15,minY:PASTURE_Y-.06,maxY:PASTURE_Y+1.05};
colliders.push(pastureHay7);
const farmAnimals = [];
function canGraze7(fa,x,z){
  const r=fa.radius7;
  if(Math.hypot(x-fa.homeX,z-fa.homeZ)>4.45 ||
     overlapsFoot7(x,z,pastureShelter7,r+.08) || overlapsFoot7(x,z,pastureHay7,r+.08))return false;
  for(const other of farmAnimals){
    if(other!==fa && Math.hypot(x-other.x,z-other.z)<r+other.radius7+.10)return false;
  }
  return true;
}
function graze7(fa,dt,elapsed){
  fa.happyTimer=Math.max(0,fa.happyTimer-dt);
  fa.wanderTimer-=dt;
  const dx=state.pos.x-fa.x,dz=state.pos.z-fa.z;
  const d=Math.hypot(dx,dz),near=d<2 && Math.abs(state.pos.y-PASTURE_Y)<1.8;
  const stop=fa.happyTimer>0 || (near && d>fa.radius7+.38);
  if(stop){
    fa.targetYaw7=Math.atan2(dx,dz);
    fa.wanderTimer=0;
  }else if(fa.wanderTimer<=0){
    const home=Math.atan2(fa.homeX-fa.x,fa.homeZ-fa.z);
    const start=near ? Math.atan2(-dx,-dz) :
      Math.hypot(fa.x-fa.homeX,fa.z-fa.homeZ)>3.7 ? home : Math.random()*Math.PI*2;
    // Check a short distance ahead. Turn in place when blocked, never push
    // a neighbour away or teleport the animal back into the enclosure.
    for(let i=0;i<12;i++){
      const angle=start+Math.ceil(i/2)*(i%2?-1:1)*Math.PI/6;
      if(canGraze7(fa,fa.x+.44*Math.sin(angle),fa.z+.44*Math.cos(angle))){
        fa.targetYaw7=angle;
        break;
      }
    }
    fa.wanderTimer=2+Math.random()*2.6;
  }
  const turn=wrapAngle(fa.targetYaw7-fa.yaw);
  fa.yaw+=Math.max(-3.2*dt,Math.min(3.2*dt,turn));
  if(!stop && Math.abs(turn)<.7){
    const step=(fa.species==='hen' ? .55 : .42)*dt;
    const x=fa.x+Math.sin(fa.yaw)*step,z=fa.z+Math.cos(fa.yaw)*step;
    if(canGraze7(fa,x,z)){fa.x=x;fa.z=z}
    else fa.wanderTimer=0;
  }
  const hop=fa.happyTimer>0?Math.abs(Math.sin(fa.happyTimer*10))*Math.min(.35,(1.8-fa.happyTimer)*3.5):0;
  fa.group.position.set(fa.x,PASTURE_Y+hop,fa.z);
  fa.group.rotation.y=fa.yaw;
  fa.headG.rotation.x=Math.sin(elapsed*(fa.species==='hen'?5.5:1.9)+fa.x)*.18;
}
const woolMat = new THREE.MeshStandardMaterial({ color: 0xfdf8ec, roughness: 0.92 });
const sheepFaceMat = new THREE.MeshStandardMaterial({ color: 0x3b3330, roughness: 0.8 });
const combMat = new THREE.MeshStandardMaterial({ color: 0xd93838, roughness: 0.6 });
const beakMat = new THREE.MeshStandardMaterial({ color: 0xf5a623, roughness: 0.6 });
[[-44.5, 20.5], [-47.5, 21.2]].forEach(([sx, sz], idx) => {
        const sg = new THREE.Group();
        [[0, 0.58, 0, 0.44], [0.22, 0.62, 0.16, 0.30], [-0.22, 0.60, -0.14, 0.30], [0, 0.66, -0.24, 0.32]].forEach(([ox, oy, oz, r]) => {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 8), woolMat);
          puff.position.set(ox, oy, oz);
          puff.castShadow = true;
          sg.add(puff);
        });
        const headG = new THREE.Group();
        headG.position.set(0, 0.68, 0.48);
        const face = new THREE.Mesh(new THREE.SphereGeometry(0.21, 9, 8), sheepFaceMat);
        face.scale.set(0.85, 0.9, 1.15);
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.17, 7, 7), woolMat);
        crown.position.set(0, 0.15, -0.04);
        [-0.18, 0.18].forEach((ex) => {
          const ear = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), sheepFaceMat);
          ear.scale.set(1.3, 0.55, 0.6);
          ear.position.set(ex, 0.04, -0.02);
          headG.add(ear);
        });
        [-0.085, 0.085].forEach((ex) => {
          const seye = new THREE.Mesh(new THREE.SphereGeometry(0.030, 6, 6), eyeBlackMat);
          seye.position.set(ex, 0.04, 0.18);
          const sspark = new THREE.Mesh(new THREE.SphereGeometry(0.010, 5, 5), new THREE.MeshBasicMaterial({ color: 0xffffff }));
          sspark.position.set(ex + 0.01, 0.052, 0.205);
          headG.add(seye, sspark);
        });
        headG.add(face, crown);
        [[-0.18, 0.22], [0.18, 0.22], [-0.18, -0.22], [0.18, -0.22]].forEach(([lx, lz]) => {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 6), sheepFaceMat);
          leg.position.set(lx, 0.21, lz);
          sg.add(leg);
        });
        sg.add(headG);
        sg.position.set(sx, PASTURE_Y, sz);
        scene.add(sg);
        farmAnimals.push({
          species: 'sheep',
          label: '🌾 餵食小綿羊',
          group: sg,
          headG,
          homeX: PASTURE_X,
          homeZ: PASTURE_Z,
          x: sx, z: sz,
          yaw: idx * 2.4, targetYaw7: idx * 2.4, radius7:.75,
          wanderTimer: 1.5 + idx * 1.4,
          happyTimer: 0
        });
      });
{
        const hg = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 9, 8), woolMat);
        body.scale.set(0.9, 0.85, 1.25);
        body.position.y = 0.26;
        body.castShadow = true;
        const headG = new THREE.Group();
        headG.position.set(0, 0.44, 0.22);
        const hSphere = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 7), woolMat);
        const comb = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.09, 0.12), combMat);
        comb.position.set(0, 0.13, 0);
        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.11, 5), beakMat);
        beak.rotation.x = Math.PI / 2;
        beak.position.set(0, -0.01, 0.14);
        [-0.085, 0.085].forEach((ex) => {
          const heye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeBlackMat);
          heye.position.set(ex, 0.03, 0.08);
          headG.add(heye);
        });
        headG.add(hSphere, comb, beak);
        hg.add(body, headG);
        hg.position.set(PASTURE_X+.2, PASTURE_Y, PASTURE_Z+2.55);
        scene.add(hg);
        farmAnimals.push({
          species: 'hen',
          label: '🌾 餵食小母雞',
          group: hg,
          headG,
          homeX: PASTURE_X,
          homeZ: PASTURE_Z,
          x: hg.position.x, z: hg.position.z,
          yaw: 1.2, targetYaw7:1.2, radius7:.45,
          wanderTimer: 1.2,
          happyTimer: 0
        });
      }
const seaBuoys = [];
{
        const archRockMat = new THREE.MeshStandardMaterial({
          color: 0x625a66,
          map: terrainDetailTex,
          bumpMap: terrainDetailTex,
          bumpScale: 0.14,
          roughness: 0.9,
          flatShading: true
        });
        const mossCapMat = new THREE.MeshStandardMaterial({
          color: 0x456e3b,
          roughness: 0.88,
          flatShading: true
        });

        // The entry faces Twin Shoal and the exit looks towards the wreck.
        const archGroup = new THREE.Group();
        const northPillar = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.2, 16, 7), archRockMat);
        northPillar.position.set(0,3.5,-7.5);
        northPillar.castShadow = true;
        northPillar.receiveShadow = true;
        const southPillar = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 4.0, 16, 7), archRockMat);
        southPillar.position.set(0,3.5,7.5);
        southPillar.castShadow = true;
        southPillar.receiveShadow = true;

        for (let s = 0; s <= 6; s++) {
          const t = s / 6;
          const az = -7.5 + t * 15;
          const ay = 10.2 + Math.sin(t * Math.PI) * 3.2;
          const seg = new THREE.Mesh(new THREE.DodecahedronGeometry(2.65 - Math.abs(t - 0.5) * 0.6, 1), archRockMat);
          seg.scale.set(1.15, 0.82, 1.3);
          seg.position.set(Math.sin(t * 2.1) * 0.4, ay, az);
          seg.castShadow = true;
          archGroup.add(seg);
          if (s >= 1 && s <= 5) {
            const moss = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 0), mossCapMat);
            moss.scale.set(1.2, 0.45, 1.2);
            moss.position.set(seg.position.x, ay + 1.55, az);
            archGroup.add(moss);
          }
        }
        archGroup.add(northPillar, southPillar);
        archGroup.position.set(seaGate.x,0,seaGate.z);
        archGroup.rotation.y=seaGate.yaw;
        scene.add(archGroup);
        for(const side of [-1,1])seaBox(seaGate,'sea-gate',0,side*7.5,4.22,4.16,-4,15.3);
        seaBox(seaGate,'sea-gate',0,0,3.9,3.56,8.9,15.3,false);
        treasureModel('sea-arch',archGroup,archGroup.children.slice());

        // The broken keel rests along the beach, with its bow towards the sea.
        const {x:wreckX,z:wreckZ}=wreckSite;
        const wreckY=treeGround(wreckX,wreckZ)-.17;
        const wreckGroup = new THREE.Group();
        wreckGroup.position.set(wreckX,wreckY,wreckZ);
        wreckGroup.rotation.set(.115,wreckSite.yaw,.23,'YXZ');

        const wreckWoodMat = new THREE.MeshStandardMaterial({
          color: 0x6f4a30,
          map: woodGrainTex,
          roughness: 0.9,
          flatShading: true
        });
        const sailClothMat = new THREE.MeshStandardMaterial({
          color: 0xebd9be,
          roughness: 0.85,
          side: THREE.DoubleSide
        });

        const wHull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 8.6), wreckWoodMat);
        wHull.position.y = 0.7;
        wHull.castShadow = true;
        wHull.receiveShadow = true;
        const wBow = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3.2, 4), wreckWoodMat);
        wBow.rotation.x = Math.PI / 2;
        wBow.rotation.z = Math.PI / 4;
        wBow.position.set(0, 0.85, 5.4);
        wBow.castShadow = true;
        const wCabin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 2.5), wreckWoodMat);
        wCabin.position.set(0, 2.0, -2.5);
        wCabin.castShadow = true;
        const wMast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 7.2, 8), wreckWoodMat);
        wMast.position.set(0, 4.4, 0.5);
        wMast.rotation.z = 0.14;
        wMast.castShadow = true;
        const wSail = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.8), sailClothMat);
        wSail.position.set(0.45, 5.1, 0.7);
        wSail.rotation.y = 0.35;
        wSail.rotation.z = 0.12;
        wreckGroup.add(wHull, wBow, wCabin, wMast, wSail);
        scene.add(wreckGroup);
        seaBox(wreckSite,'wreck',-.4,.04,1.96,3.36,-1,3.35);
        seaBox(wreckSite,'wreck',-.58,-3.87,1.73,1.18,-1,4.62);
        seaBox(wreckSite,'wreck',-.42,4.05,1.06,1.19,-.55,3.34);
        seaBox(wreckSite,'wreck',-1.53,-.83,.73,.57,3.35,9.56,false);
        treasureModel('shipwreck',wreckGroup,wreckGroup.children.slice());

        // Glowing Treasure Chest beside the Shipwreck (hinged lid for quest reward!)
        const chestX = 131.5, chestZ = 24.5;
        const chestGroup = new THREE.Group();
        const chestY=chestSite(chestGroup,chestX,chestZ,-1.01,1);
        const chestBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.62, 0.75), wreckWoodMat.clone());
        chestBase.position.y = 0.31;
        chestBase.castShadow = true;
        const chestLidPivot = new THREE.Group();
        chestLidPivot.position.set(0, 0.62, -0.375);
        const chestLid = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.16, 8, 1, false, 0, Math.PI), chestBase.material);
        chestLid.rotation.z = Math.PI / 2;
        chestLid.position.set(0, 0, 0.37);
        const goldBandMat = new THREE.MeshStandardMaterial({ color: 0xffc857, roughness: 0.3, metalness: 0.65, emissive: 0x774400, emissiveIntensity: 0.35 });
        const chestLock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.1), goldBandMat);
        chestLock.position.set(0, -0.10, 0.75);
        chestLidPivot.add(chestLid, chestLock);
        const chestGlowOrb = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.26, 0),
          new THREE.MeshBasicMaterial({ color: 0xffe680 })
        );
        chestGlowOrb.position.set(0, 0.62, 0);
        chestGlowOrb.visible = false;
        chestGroup.add(chestBase, chestLidPivot, chestGlowOrb);
        scene.add(chestGroup);
        window.__treasureChest = { x: chestX, y: chestY, z: chestZ, lidPivot: chestLidPivot, orb: chestGlowOrb };

        treasureModel('wreck-chest',chestGroup,[chestBase,chestLid,chestLock],{pivot:chestLidPivot});

        // 3. Sea Channel Lantern Buoys guiding from Harbor Dock -> Twin Shoal -> Sea Arch
        const buoyCoords = [
          [53, 35], [64, 44], [104, 32], [115, 12], [115, -2],
          [-48, 86], [-96, 114],
          [-102, -52], [-126, -88],
          [78, -68], [112, -102],
          [6, 114], [-4, 140],
          [112, 86], [126, 108]
        ];
        const buoyRedMat = new THREE.MeshStandardMaterial({ color: 0xd9594c, roughness: 0.65 });
        const buoyWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf7efe4, roughness: 0.7 });
        const buoyGlowMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
        buoyCoords.forEach(([bx, bz], idx) => {
          const bg = new THREE.Group();
          bg.position.set(bx, WATER_LEVEL, bz);
          const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.45, 10), buoyRedMat);
          base.position.y = 0.05;
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.6, 8), buoyWhiteMat);
          pole.position.y = 0.95;
          const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), buoyGlowMat);
          lantern.position.y = 1.85;
          colliders.push({tag:"buoy",x:bx,z:bz,r:.71,minY:-.65,maxY:2.1});
          for(const o of [base,pole,lantern])o.userData.privateMaterial=true;
          bg.add(base, pole, lantern);
          scene.add(bg);
          seaBuoys.push({ group: bg, phase: idx * 1.3 });
        });

        loadRoute('buoy.glb',seaBuoys.map(b=>b.group));

        // 4. Palm trees on Twin Shoal Islet (84, 52) & Shipwreck Cove (136..152)
        [
          [80, 54, 1.0], [87, 50, 0.85], [137, 27, 1.05], [145, 15, 1.1], [154, 9, 0.95]
        ].forEach(([px, pz, sc]) => {
          const py = treeGround(px, pz);
          if (py > 0.8) {
            const pg = new THREE.Group();
            shadeRoot(px,pz,1.6*sc);
            pg.position.set(px,py-.24,pz);
            pg.rotation.y=px+pz;
            pg.scale.setScalar(sc);
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 4.2, 7), wreckWoodMat);
            trunk.position.y = 2.0;
            trunk.rotation.z = 0.12;
            trunk.castShadow = true;
            pg.add(trunk);
            palmCrown(pg,-.24,4.02,2.22);
            trackPalm(pg,px,pz,sc,px===87||px===145?'a':'b');
            scene.add(pg);
          }
        });
      }
loadPalms();
const restSpots = [];
let campfireFlame = null;
let campfireHalo = null;
function addScenicBench(x, z, rotY, name) {
        const y = treeGround(x, z);
        const bg = new THREE.Group();
        bg.position.set(x, y, z);
        bg.rotation.y = rotY;
        const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.62), farmWoodMat);
        seat.position.y = 0.54;
        seat.castShadow = true;
        seat.receiveShadow = true;
        const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.48, 0.10), farmWoodMat);
        back.position.set(0, 0.90, -0.26);
        back.rotation.x = -0.14;
        back.castShadow = true;
        [[-0.85, -0.2], [0.85, -0.2], [-0.85, 0.2], [0.85, 0.2]].forEach(([lx, lz]) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.54, 0.10), farmWoodMat);
          leg.position.set(lx, 0.27, lz);
          bg.add(leg);
        });
        bg.add(seat, back);
        {
          villageFixture('bench',bg,{width:2.25,height:1.43,depth:.93,y:-.06});
          colliders.push({type:'box',x,z,hx:1.1,hz:.41,rot:rotY,h:1.23});
        }
        scene.add(bg);
        restSpots.push({ name, x, y: y + 0.58, z, facing: rotY, label: `🪑 坐下看夕陽（${name}）` });
      }
addScenicBench(-71, 19, -0.65, '花樹遺跡長椅');
addScenicBench(34, 4, 1.35, '東岸觀海長椅');
addScenicBench(142, 18, -1.55, '沉船秘境長椅');
addScenicBench(-146, -120, 0.72, '花田風車長椅');
