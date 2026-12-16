'use strict';
let outerWindmillBlades = null;
let hotSpringSteamTimer = 0;
{
        // --- A. Southwest Volcanic Hot Spring Island (-148, 138) ---
        const hsX = -148, hsZ = 138, hsY = 8.4;
        const hsGroup = new THREE.Group();
        hsGroup.position.set(hsX, hsY, hsZ);

        // Glowing turquoise geothermal pool surface
        const poolGeo = new THREE.CylinderGeometry(4.4, 4.4, 0.35, 24);
        const poolMat = new THREE.MeshStandardMaterial({
          color: 0x5be3d6,
          emissive: 0x1b7c7c,
          emissiveIntensity: 0.42,
          roughness: 0.18,
          metalness: 0.1,
          transparent: true,
          opacity: 0.88
        });
        const poolMesh = new THREE.Mesh(poolGeo, poolMat);
        poolMesh.position.y = 0.08;
        hsGroup.add(poolMesh);

detailZone(hsX,hsZ,root=>{
root.position.copy(hsGroup.position);
        // Basalt rock ring framing the hot spring
        const basaltMat = new THREE.MeshStandardMaterial({
          color: 0x45414b,
          map: terrainDetailTex,
          roughness: 0.92,
          flatShading: true
        });
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2;
          // Leave a clean walkway gap facing northeast toward the wooden deck
          if (a > 0.35 && a < 1.15) continue;
          const r = 4.55 + Math.sin(i * 2.1) * 0.25;
          const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85 + (i % 3) * 0.22, 0), basaltMat);
          rk.scale.set(1.2, 0.78, 1.1);
          rk.position.set(Math.cos(a) * r, 0.35, Math.sin(a) * r);
          rk.castShadow = true;
          rk.userData.poolStone='a';
          rk.userData.extent=new THREE.Vector3(2.4,1.56,2.2).multiplyScalar(.85+(i%3)*.22);
          root.add(rk);
        }
        fitPoolStones(root,'a');
});

        // Warm wooden bathhouse deck + 2 glowing paper lanterns beside the pool
        const deckWoodMat = new THREE.MeshStandardMaterial({ color: 0x9b6b43, map: woodGrainTex, roughness: 0.85 });
        const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 2.8), deckWoodMat);
        deck.position.set(5.2, 0.22, -3.6);
        deck.rotation.y = 0.65;
        deck.receiveShadow = true;
        hsGroup.add(deck);

        const lanternGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
        [[3.6, -4.4], [6.6, -2.2]].forEach(([lx, lz]) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.1, 6), deckWoodMat);
          post.position.set(lx, 1.1, lz);
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), lanternGlowMat);
          orb.position.set(lx, 2.25, lz);
          hsGroup.add(post, orb);
        });
        scene.add(hsGroup);

        // Register Hot Spring Soak Spot!
        restSpots.push({
          name: '露天溫泉',
          x: hsX,
          y: hsY + 0.12,
          z: hsZ,
          facing: 0.65,
          label: '♨️ 泡進露天溫泉'
        });

        // --- B. Northwest Windmill Flower Field Island (-154, -126) ---
        const wfX = -154, wfZ = -126, wfY = 9.2;
        const wfGroup = new THREE.Group();
        wfGroup.position.set(wfX, wfY, wfZ);

        const wmStoneMat = new THREE.MeshStandardMaterial({ color: 0xefe3d0, map: stoneBrickTex, roughness: 0.82 });
        const wmRoofMat = new THREE.MeshStandardMaterial({ color: 0xc95248, map: roofTileTex, roughness: 0.78 });
        const wmSailMat = new THREE.MeshStandardMaterial({ color: 0xfff4e0, roughness: 0.72, side: THREE.DoubleSide });

        const wmTower = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.6, 8.8, 10), wmStoneMat);
        wmTower.position.y = 4.4;
        wmTower.castShadow = true;
        wmTower.receiveShadow = true;
        const wmRoof = new THREE.Mesh(new THREE.ConeGeometry(2.25, 3.0, 10), wmRoofMat);
        wmRoof.position.y = 10.2;
        wmRoof.castShadow = true;
        const wmDoor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.9, 0.3), deckWoodMat);
        wmDoor.position.set(0, 0.95, 2.42);

        outerWindmillBlades = new THREE.Group();
        outerWindmillBlades.position.set(0, 7.6, 1.95);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.65, 8), deckWoodMat);
        hub.rotation.x = Math.PI / 2;
        outerWindmillBlades.add(hub);
        for (let b = 0; b < 4; b++) {
          const arm = new THREE.Group();
          arm.rotation.z = (b * Math.PI) / 2;
          const spar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.6, 0.14), deckWoodMat);
          spar.position.y = 2.3;
          const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 3.6), wmSailMat);
          cloth.position.set(0.5, 2.55, 0.04);
          arm.add(spar, cloth);
          outerWindmillBlades.add(arm);
        }
        wfGroup.add(wmTower, wmRoof, wmDoor, outerWindmillBlades);
        scene.add(wfGroup);
        colliders.push({ x: wfX, z: wfZ, r: 2.9 });
detailZone(wfX,wfZ,root=>{

        // Vibrant Multi-Color Tulip & Lavender Field across the plateau
        const flowerPalette = [0xff5d73, 0xffc857, 0xb388ff, 0xff9ebb, 0xfff5d6];
        const stemMat = new THREE.MeshStandardMaterial({ color: 0x3f7d3a, roughness: 0.85 });
        const flowerMats = flowerPalette.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 }));
        const bloomGeo = new THREE.DodecahedronGeometry(0.22, 0);
        const stemGeo = new THREE.CylinderGeometry(0.03, 0.04, 0.45, 4);
        const stems=new THREE.InstancedMesh(stemGeo,stemMat,160);
        const blooms=flowerMats.map(mat=>new THREE.InstancedMesh(bloomGeo,mat,32));
        const matrix=new THREE.Matrix4();
        for(const batch of [stems,...blooms]){batch.count=0;batch.frustumCulled=false;root.add(batch)}
        for (let f = 0; f < 160; f++) {
          const ang = (f * 2.39996) % (Math.PI * 2);
          const rad = 4.2 + Math.sqrt(f / 160) * 14.5;
          const fx = wfX + Math.cos(ang) * rad;
          const fz = wfZ + Math.sin(ang) * rad;
          const fy = getTerrainHeight(fx, fz);
          if (fy > 3.5) {
            stems.setMatrixAt(stems.count++,matrix.makeTranslation(fx,fy+.22,fz));
            const bloom=blooms[f%blooms.length];
            bloom.setMatrixAt(bloom.count++,matrix.makeTranslation(fx,fy+.48,fz));
          }
        }
});
      }
const crystalClusters = [];
const waterLanterns = [];
const lanternLaunchSpot = { x: -16.5, y: 2.4, z: 168.5 };
{
        // --- H. Starlight Crystal Cavern Island (146, -138) ---
        const cX = 146, cZ = -138, cY = 9.4;
        const cGroup = new THREE.Group();
        cGroup.position.set(cX, cY, cZ);

        const cavRockMat = new THREE.MeshStandardMaterial({
          color: 0x3b354d,
          map: terrainDetailTex,
          roughness: 0.9,
          flatShading: true
        });
        // Sculpted purple basalt cavern arch framing the crystal plaza
        for (let s = 0; s <= 7; s++) {
          const t = s / 7;
          const ang = -0.35 + t * (Math.PI + 0.7);
          const rx = Math.cos(ang) * 9.5;
          const rz = -Math.sin(ang) * 5.2 - 3.5;
          const ry = Math.sin(t * Math.PI) * 9.8 + 1.2;
          const blk = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 1), cavRockMat);
          blk.scale.set(1.25, 0.95, 1.35);
          blk.position.set(rx, ry, rz);
          blk.castShadow = true;
          cGroup.add(blk);
        }

detailZone(cX,cZ,root=>{
root.position.copy(cGroup.position);
        // Glowing Giant Crystal Clusters (Amethyst / Sky Cyan / Warm Amber)
        const crystalPalette = [
          { col: 0x9d7bff, em: 0x5c36cc },
          { col: 0x6be8ff, em: 0x1d8aa8 },
          { col: 0xffd166, em: 0xb87314 }
        ];
        const crystalSpecs = [
          [-5.2, -3.5, 2.8, 0.25, 0], [-2.0, -5.2, 3.6, -0.18, 1], [2.4, -5.4, 3.9, 0.2, 0],
          [5.8, -3.2, 2.9, -0.28, 2], [-7.2, 1.2, 2.3, 0.35, 1], [7.0, 1.6, 2.5, -0.3, 0],
          [0.0, -2.0, 2.1, 0.12, 2], [-3.8, 3.4, 1.8, -0.2, 1], [4.2, 3.2, 2.0, 0.22, 0]
        ];
        crystalSpecs.forEach(([lx, lz, h, tilt, pIdx], idx) => {
          const pal = crystalPalette[pIdx];
          const cMat = new THREE.MeshStandardMaterial({
            color: pal.col,
            emissive: pal.em,
            emissiveIntensity: 0.65,
            roughness: 0.15,
            metalness: 0.25,
            transparent: true,
            opacity: 0.92
          });
          const cg = new THREE.Group();
          cg.position.set(lx, 0, lz);
          const mainSpire = new THREE.Mesh(new THREE.ConeGeometry(0.65, h, 6), cMat);
          mainSpire.position.y = h * 0.45;
          mainSpire.rotation.z = tilt;
          const sideSpire = new THREE.Mesh(new THREE.ConeGeometry(0.42, h * 0.65, 6), cMat);
          sideSpire.position.set(0.45, h * 0.3, 0.2);
          sideSpire.rotation.z = tilt - 0.32;
          cg.add(mainSpire, sideSpire);
          root.add(cg);
          crystalClusters.push({ mat: cMat, phase: idx * 0.8 });
        });
},()=>{crystalClusters.length=0});

        // Brass Stargazing Telescope next to Scholar
        const brassMat = new THREE.MeshStandardMaterial({ color: 0xe6b85c, roughness: 0.89, metalness: 0.10 });
        brassMat.onBeforeCompile=propTone;
        const scopeG = new THREE.Group();
        scopeG.position.set(-4.5, 0, 4.2);
        scopeG.rotation.y = 0.6;
        const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.45, 1.25, 3), cavRockMat);
        tripod.position.y = 0.62;
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 1.45, 10), brassMat);
        tube.position.set(0, 1.38, 0.15);
        tube.rotation.x = Math.PI * 0.34;
        scopeG.add(tripod, tube);
        cGroup.add(scopeG);

        scene.add(cGroup);
        addScenicBench(143, -131, -2.5, '水晶觀星長椅');

        // --- I. Far South Floating Lantern Teahouse (-12, 166) ---
        const {x:tX,z:tZ,y:tY} = teaDeck;
        const tGroup = new THREE.Group();
        tGroup.position.set(tX, tY, tZ);

        const cedarMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, map: woodGrainTex, roughness: 0.82 });
        const roofDarkMat = new THREE.MeshStandardMaterial({ color: 0x382e3b, map: roofTileTex, roughness: 0.78 });
        const paperLanternMat = new THREE.MeshBasicMaterial({ color: 0xffc168 });

        // Raised timber deck platform + pier extension
        const deckBase = new THREE.Mesh(new THREE.BoxGeometry(2*teaDeck.half, teaDeck.thickness, 2*teaDeck.half), cedarMat);
        deckBase.position.y = teaDeck.centerY;
        deckBase.receiveShadow = true;
        tGroup.add(deckBase);

        // 4 Pavilion Pillars & Sweeping Roof
        [[-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6], [3.6, 3.6]].forEach(([px, pz]) => {
          const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.2, 8), cedarMat);
          pil.position.set(px, 2.35, pz);
          pil.castShadow = true;
          tGroup.add(pil);
          teaPosts.push(colliders.length);
          colliders.push({x:tX+px,z:tZ+pz,r:.22,minY:tY,maxY:tY+4.45});
          // Hanging warm paper lantern on each corner
          const lan = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), paperLanternMat);
          lan.scale.set(0.85, 1.25, 0.85);
          lan.position.set(px * 1.12, 3.85, pz * 1.12);
          tGroup.add(lan);
          teaLights.push(lan);
        });
        const pavRoof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 2.6, 4), roofDarkMat);
        pavRoof.rotation.y = Math.PI / 4;
        pavRoof.position.y = 5.45;
        pavRoof.castShadow = true;
        tGroup.add(pavRoof);
        teaStructure={group:tGroup,old:tGroup.children.filter(c=>!teaLights.includes(c))};

        // Low Tea Table + Ceramic Teapot + 2 Cups
        const teaTable = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.48, 1.4), cedarMat);
        teaTable.position.set(0, 0.68, 0);
        const ceramicMat = new THREE.MeshStandardMaterial({ color: 0x7bc9b8, roughness: 0.25 });
        const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), ceramicMat);
        teapot.position.set(0, 1.08, 0);
        const cup1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.12, 8), ceramicMat);
        cup1.position.set(-0.45, 0.98, 0.25);
        const cup2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.12, 8), ceramicMat);
        cup2.position.set(0.45, 0.98, -0.2);
        teaService=[teaTable,teapot,cup1,cup2];
        tGroup.add(...teaService);
        scene.add(tGroup);
        colliders.push({type:'box',x:tX,z:tZ,hx:1.1,hz:.7,minY:tY+.44,maxY:tY+.92});

        // Tea Drinking Rest Spot
        restSpots.push({
          name: '水上茶屋',
          x: tX,
          y: tY + 0.62,
          z: tZ + 1.35,
          facing: Math.PI,
          label: '🍵 坐下品嚐桂花海風茶'
        });

        // Floating Lotus Pads & Glowing Water Lanterns encircling the Teahouse bay
detailZone(tX,tZ,root=>{
        const lotusPadMat = new THREE.MeshStandardMaterial({ color: 0x3b8a52, roughness: 0.78 });
        const lotusPinkMat = new THREE.MeshStandardMaterial({ color: 0xffa6c1, emissive: 0x441022, emissiveIntensity: 0.25, roughness: 0.55 });
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2 + 0.18;
          const r = 13.5 + (i % 3) * 3.8;
          const lx = tX + Math.cos(a) * r;
          const lz = tZ + Math.sin(a) * r;
          const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.05, 10), lotusPadMat);
          pad.position.set(lx, WATER_LEVEL + 0.03, lz);
          const pond=new THREE.Group();
          pond.position.copy(pad.position);
          pond.rotation.y=a;
          pad.position.set(0,0,0);
          pond.add(pad);
          root.add(pond);
          if (i % 2 === 0) {
            const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), lotusPinkMat);
            fl.position.set(0,.15,0);
            pond.add(fl);
          }
          lotusSites.push(pond);
          fillWaterSite(pond,'lotus');
        }
},()=>{lotusSites.length=0});
detailZone(tX,tZ,root=>{
const wood=cedarMat.clone(),paper=paperLanternMat.clone();
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          const r = 16.0 + (i % 2) * 4.5;
          const wlG = new THREE.Group();
          wlG.position.set(tX + Math.cos(a) * r, WATER_LEVEL + 0.05, tZ + Math.sin(a) * r);
          const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.55), wood);
          const cube = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.36), paper);
          cube.position.y = 0.25;
          wlG.add(base, cube);
          fillWaterSite(wlG,'water-lamp');
          root.add(wlG);
          waterLanterns.push({ group: wlG, baseX: wlG.position.x, baseZ: wlG.position.z, phase: i * 1.1 });
        }
},()=>{waterLanterns.length=0});
      }
