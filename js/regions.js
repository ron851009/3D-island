'use strict';
const picnicSite={x:-158,z:-132};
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

        hsGroup.name='hot-spring';
        // The gap in the ring faces the walkable deck. Keep collision data outside streamed builds.
        const dBath=springDeck;
        const springStones=Array.from({length:11},(_,i)=>{
          const a=-dBath.rot+.66+(Math.PI*2-1.32)*i/10;
          const r=4.68+.055*Math.sin(i*2.1),size=.78+(i%3)*.065;
          const x=r*Math.cos(a),z=r*Math.sin(a);
          colliders.push({tag:'spring-rock',x:hsX+x,z:hsZ+z,r:size*1.16,minY:hsY-.6,maxY:hsY+.28+.78*size});
          return {x,z,size};
        });
        detailZone(hsX,hsZ,function*(root){
          root.position.copy(hsGroup.position);
          const basaltMat=new THREE.MeshStandardMaterial({color:0x45414b,map:terrainDetailTex,roughness:.92,flatShading:true});
          for(const {x,z,size} of springStones){
            const rk=new THREE.Mesh(new THREE.DodecahedronGeometry(size,0),basaltMat);
            rk.scale.set(1.2,.78,1.1);
            rk.position.set(x,.28,z);
            rk.castShadow=true;
            rk.userData.poolStone='a';
            rk.userData.extent=new THREE.Vector3(2.4,1.56,2.2).multiplyScalar(size);
            root.add(rk);
            if(root.children.length%3===0)yield;
          }
          fitPoolStones(root,'a');
        },undefined,(_,root)=>fitPoolStones(root,'a'));

        const deckWoodMat=new THREE.MeshStandardMaterial({color:0x9b6b43,map:woodGrainTex,roughness:.85});
        const deck=new THREE.Group();
        deck.name='spring-deck';
        deck.position.set(dBath.x-hsX,dBath.top-hsY,dBath.z-hsZ);
        deck.rotation.y=dBath.rot;
        const boards=new THREE.Mesh(new THREE.BoxGeometry(2*dBath.hx,.40,2*dBath.hz),deckWoodMat);
        boards.position.y=-.20;
        boards.receiveShadow=true;
        deck.add(boards);
        hsGroup.add(deck);

        const lanternGlowMat=new THREE.MeshBasicMaterial({color:0xffe4a0});
        for(const lz of [-1.14,1.14]){
          const lx=1.6,c=Math.cos(dBath.rot),s=Math.sin(dBath.rot);
          const post=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,2.1,6),deckWoodMat);
          post.position.set(lx,1.04,lz);
          const orb=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),lanternGlowMat);
          orb.position.set(lx,2.15,lz);
          deck.add(post,orb);
          registerVistaOccluder(post,false,.18);
          registerVistaOccluder(orb,false,.24);
          colliders.push({tag:'spring-lantern',x:dBath.x+c*lx+s*lz,z:dBath.z+c*lz-s*lx,r:.19,minY:dBath.top-.1,maxY:dBath.top+2.39});
        }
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
detailZone(wfX,wfZ,function*(root){

        // Vibrant Multi-Color Tulip & Lavender Field across the plateau
        const flowerPalette = [0xff5d73, 0xffc857, 0xb388ff, 0xff9ebb, 0xfff5d6];
        const stemMat = new THREE.MeshStandardMaterial({ color: 0x3f7d3a, roughness: 0.85 });
        const flowerColors=flowerPalette.map(c=>new THREE.Color(c));
        const bloomGeo = new THREE.DodecahedronGeometry(0.22, 0);
        const stemGeo = new THREE.CylinderGeometry(0.03, 0.04, 0.45, 4);
        const stems=new THREE.InstancedMesh(stemGeo,stemMat,160);
        // Identical opaque flowers share the draw, with their original per-flower colour.
        const blooms=new THREE.InstancedMesh(bloomGeo,new THREE.MeshStandardMaterial({roughness:.65}),160);
        // r128 sizes a lazy colour buffer from count, which starts at zero below.
        blooms.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(blooms.count*3),3);
        const matrix=new THREE.Matrix4();
        for(const batch of [stems,blooms]){batch.count=0;batch.frustumCulled=false;root.add(batch)}
        // Centres are <18.7 m from the mill. The original narrow check
        // reaches another 8 m per axis. Refresh after each yield so that
        // colliders added or moved during loading still participate.
        const nearby=[];
        for (let f = 0; f < 160; f++) {
          if(f%16===0){
            if(f)yield;
            nearby.length=0;
            for(const c of colliders){
              if(Math.abs(c.x-wfX)<27 && Math.abs(c.z-wfZ)<27)nearby.push(c);
            }
          }
          const ang = (f * 2.39996) % (Math.PI * 2);
          const rad = 4.2 + Math.sqrt(f / 160) * 14.5;
          const fx = wfX + Math.cos(ang) * rad;
          const fz = wfZ + Math.sin(ang) * rad;
          // Reserve the blanket and its alternate positions when furniture blocks the centre.
          if (Math.hypot(Math.max(0,Math.abs(fx-picnicSite.x)-2),Math.max(0,Math.abs(fz-picnicSite.z)-1))<2.2) continue;
          const fy = treeGround(fx, fz);
          if (fy > 3.5 && !nearby.some(c=>Math.abs(c.x-fx)<8 && Math.abs(c.z-fz)<8 &&
             Math.hypot(c.x-fx,c.z-fz)<.38+(c.r||Math.hypot(c.hx,c.hz)))) {
            stems.setMatrixAt(stems.count++,matrix.makeTranslation(fx,fy+.22,fz));
            blooms.setColorAt(blooms.count,flowerColors[f%flowerColors.length]);
            blooms.setMatrixAt(blooms.count++,matrix.makeTranslation(fx,fy+.48,fz));
          }
        }
        boundFixedInstances(stems);
        boundFixedInstances(blooms);
},undefined,()=>{});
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
        cGroup.name='crystal-cavern';
        cavRockMat.onBeforeCompile=stoneTone;
        // Raise the arch over the shard and keep both feet on the shelf.
        const archBlocks=[
          [7.4,1.4,-3.5,1.95,2.9,1.93],[6.3,4.75,-4,1.9,2.35,2.15],
          [3.55,6.95,-4.75,2.4,1.85,2.2],[0,7.68,-5.15,2.47,1.9,2.25]
        ];
        for(const [rx,ry,rz,sx,sy,sz] of archBlocks)for(const sign of (rx?[1,-1]:[1])){
          const blk=new THREE.Mesh(new THREE.DodecahedronGeometry(1,1),cavRockMat);
          blk.scale.set(sx,sy,sz);
          blk.position.set(rx*sign,ry,rz);
          blk.castShadow=true;
          cGroup.add(blk);
          registerVistaOccluder(blk,false,.17);
          colliders.push({tag:'crystal-arch',type:'box',x:cX+rx*sign,z:cZ+rz,hx:sx*.9,hz:sz*.9,rot:0,
            minY:cY+ry-sy,maxY:cY+ry+sy});
        }
        const crystalPalette=[
          {col:0x9d7bff,em:0x5c36cc},{col:0x6be8ff,em:0x1d8aa8},{col:0xffd166,em:0xb87314}
        ];
        const crystalSpecs=[
          [-4.3,-3.8,2.8,.19,0],[-1.9,-5.5,3.6,-.13,1],[1,-6.65,3.9,.15,0],
          [4,-4.35,2.9,-.18,2],[-6.25,1.1,2.3,.23,1],[6.3,1.05,2.5,-.23,0],
          [-1.76,-1.95,2.1,.11,2],[-3.6,.15,1.8,-.19,1],[3.6,2.25,2,.17,0]
        ];
        // One mesh per pair, grounded at the terrain surface. Stream visibility only.
        const gems=crystalSpecs.map(([lx,lz,h,tilt,pIdx],idx)=>{
          const v=[],pal=crystalPalette[pIdx];
          function spire(x,z,height,r,dx){
            const ring=(k,high)=>{
              const a=k*Math.PI/3,radius=high ? .83*r : r;
              return [x+Math.cos(a)*radius+(high?dx*.7:0),high?height*.7:-.15,z+Math.sin(a)*radius];
            };
            for(let k=0;k<6;k++){
              const a=ring(k,false),b=ring(k+1,false),c=ring(k,true),d=ring(k+1,true),tip=[x+dx,height,z];
              v.push(...a,...c,...b,...b,...c,...d,...c,...tip,...d);
            }
          }
          spire(-.11,0,h,.48,-tilt*h*.7);
          spire(.36,.18,h*.63,.29,.21);
          const geo=new THREE.BufferGeometry();
          geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
          geo.computeVertexNormals();
          const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:pal.col,emissive:pal.em,
            emissiveIntensity:.65,roughness:.62,metalness:.03,transparent:true,opacity:.92}));
          const y=treeGround(cX+lx,cZ+lz);
          mesh.position.set(lx,y-cY,lz);
          mesh.visible=false;
          cGroup.add(mesh);
          registerVistaOccluder(mesh,false,.22);
          colliders.push({tag:'crystal-cluster',x:cX+lx,z:cZ+lz,r:.75,minY:y-.15,maxY:y+h});
          return {mesh,mat:mesh.material,phase:idx*.8};
        });
        detailZone(cX,cZ,()=>{
          for(const gem of gems){gem.mesh.visible=true;crystalClusters.push(gem)}
        },()=>{
          for(const gem of gems)gem.mesh.visible=false;
          crystalClusters.length=0;
        });

        // Place the tripod outside the scholar's path and the way to the bench.
        const brassMat=new THREE.MeshStandardMaterial({color:0xe6b85c,roughness:.89,metalness:.10});
        brassMat.onBeforeCompile=propTone;
        const scopeG=new THREE.Group();
        scopeG.name='telescope';
        scopeG.position.set(-2.6,0,3.35);
        scopeG.rotation.y=.6;
        const joint=new THREE.Vector3(0,1.31,0);
        const tripodMat=new THREE.MeshStandardMaterial({color:0x855439,map:woodGrainTex,roughness:.89});
        for(let i=0;i<3;i++){
          const a=i*Math.PI*2/3,foot=new THREE.Vector3(Math.sin(a)*.47,-.02,Math.cos(a)*.47);
          const axis=joint.clone().sub(foot);
          const leg=new THREE.Mesh(new THREE.CylinderGeometry(.035,.065,axis.length(),6),tripodMat);
          leg.position.lerpVectors(joint,foot,.5);
          leg.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
          scopeG.add(leg);
        }
        const tube=new THREE.Mesh(new THREE.CylinderGeometry(.16,.11,1.45,10),brassMat);
        tube.position.set(0,1.38,.15);
        tube.rotation.x=Math.PI*.34;
        const lens=new THREE.Mesh(new THREE.CylinderGeometry(.128,.128,.025,10),new THREE.MeshStandardMaterial({color:0x344661}));
        lens.position.y=.73;
        tube.add(lens);
        scopeG.add(tube);
        registerVistaOccluder(tube,false,.19);
        registerVistaOccluder(lens,false,.19);
        cGroup.add(scopeG);
        colliders.push({tag:'telescope',type:'box',x:cX+scopeG.position.x+.12*Math.sin(.6),
          z:cZ+scopeG.position.z+.12*Math.cos(.6),hx:.50,hz:.68,rot:.6,minY:cY-.1,maxY:cY+1.9});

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
detailZone(tX,tZ,function*(root,items){
        const lotusPadMat = new THREE.MeshStandardMaterial({ color: 0x3b8a52, roughness: 0.78 });
        const lotusPinkMat = new THREE.MeshStandardMaterial({ color: 0xffa6c1, emissive: 0x441022, emissiveIntensity: 0.25, roughness: 0.55 });
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2 + 0.18;
          // Separate the lily pads from the drifting paper lanterns along the irregular coastline.
          const r = [23,23,22,21,20,18,19,21,23,25,27,28,24,22,22,23][i];
          const lx = tX + Math.cos(a) * r;
          const lz = tZ + Math.sin(a) * r;
          const pond=new THREE.Group();
          pond.position.set(lx,WATER_LEVEL+.03,lz);
          pond.rotation.y=a;
          if(harborSources.has('lotus')){
            fillWaterSite(pond,'lotus',root.getObjectByName('lotus'));
          }else{
            pond.add(new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,.05,10),lotusPadMat));
            if(i%2===0){
              const fl=new THREE.Mesh(new THREE.DodecahedronGeometry(.24,0),lotusPinkMat);
              fl.position.set(0,.15,0);
              pond.add(fl);
            }
          }
          root.add(pond);
          items.push(pond);
          if(i%2 && i<15)yield;
        }
},()=>{lotusSites.length=0},(items,root)=>{
  lotusSites.push(...items);
  // A model may have arrived between batches.
  if(harborSources.has('lotus')){
    const first=root.getObjectByName('lotus');
    for(const site of items)fillWaterSite(site,'lotus',first);
  }
});
detailZone(tX,tZ,function*(root,items){
const wood=cedarMat.clone(),paper=paperLanternMat.clone();
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          const r = [24,27,24,22,22,23,29,31,23,26][i];
          const wlG = new THREE.Group();
          wlG.position.set(tX + Math.cos(a) * r, WATER_LEVEL + 0.05, tZ + Math.sin(a) * r);
          if(harborSources.has('water-lamp')){
            fillWaterSite(wlG,'water-lamp',root.getObjectByName('water-lamp'));
          }else{
            const base=new THREE.Mesh(new THREE.BoxGeometry(.55,.08,.55),wood);
            const cube=new THREE.Mesh(new THREE.BoxGeometry(.36,.42,.36),paper);
            cube.position.y=.25;
            wlG.add(base,cube);
          }
          root.add(wlG);
          items.push({group:wlG,baseX:wlG.position.x,baseZ:wlG.position.z,phase:i*1.1});
          if(i%2 && i<9)yield;
        }
},()=>{waterLanterns.length=0},(items,root)=>{
  waterLanterns.push(...items);
  if(harborSources.has('water-lamp')){
    const first=root.getObjectByName('water-lamp');
    for(const item of items)fillWaterSite(item.group,'water-lamp',first);
  }
});
      }
