'use strict';
const buildRaycaster = new THREE.Raycaster();
const buildSelectRing = new THREE.Group();
{
        const sRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.35, 0.09, 8, 32),
          new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.95 })
        );
        sRing.rotation.x = Math.PI * 0.5;
        const sBeam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.45, 3.2, 12, 1, true),
          new THREE.MeshBasicMaterial({ color: 0xffe484, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
        );
        sBeam.position.y = 1.6;
        buildSelectRing.add(sRing, sBeam);
        buildSelectRing.visible = false;
        scene.add(buildSelectRing);
      }
const wishCardEl = document.getElementById('wish-card');
const wishToggleBtn = document.getElementById('wish-toggle');
const wishProgressEl = document.getElementById('wish-progress');
const wishListEl = document.getElementById('wish-list');
const mapTpGridEl = document.getElementById('map-tp-grid');
const buildPreviewGroup = new THREE.Group();
const buildGhostHolder = new THREE.Group();
let buildRingMat = null;
let buildDiscMat = null;
let buildBeamMat = null;
{
        const ringGeo = new THREE.TorusGeometry(1.25, 0.08, 8, 32);
        buildRingMat = new THREE.MeshBasicMaterial({ color: 0x6bff95, transparent: true, opacity: 0.95 });
        const ringMesh = new THREE.Mesh(ringGeo, buildRingMat);
        ringMesh.rotation.x = Math.PI * 0.5;
        const discGeo = new THREE.CircleGeometry(1.18, 24);
        buildDiscMat = new THREE.MeshBasicMaterial({ color: 0x6bff95, transparent: true, opacity: 0.24, side: THREE.DoubleSide });
        const discMesh = new THREE.Mesh(discGeo, buildDiscMat);
        discMesh.rotation.x = -Math.PI * 0.5;
        const beamGeo = new THREE.CylinderGeometry(0.06, 0.35, 3.8, 12, 1, true);
        buildBeamMat = new THREE.MeshBasicMaterial({ color: 0x80ffaa, transparent: true, opacity: 0.26, side: THREE.DoubleSide });
        const beamMesh = new THREE.Mesh(beamGeo, buildBeamMat);
        beamMesh.position.y = 1.9;
        buildPreviewGroup.add(ringMesh, discMesh, beamMesh, buildGhostHolder);
        buildPreviewGroup.visible = false;
        scene.add(buildPreviewGroup);
      }
function refreshBuildGhost() {
        clearBuildParts(buildGhostHolder);
        const ghost = createBuildMesh(state.selectedBuildId);
        // One tint per preview. The original paints have never been rendered.
        const tint = new THREE.MeshBasicMaterial({
          color: 0x8dffb0, transparent: true, opacity: 0.46, wireframe: false
        });
        ghost.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = false;
            obj.receiveShadow = false;
            obj.material = tint;
          }
        });
        buildGhostHolder.add(ghost);buildGhostHolder.userData.invalid=null;
      }
function getCurrentIslandName() {
        if (state.inHouse) return '海景別墅' + (Villa.level()===Villa.U?'・二樓':'・一樓');
        if (typeof ISLAND_STAMPS === 'undefined') return '海灣開放島嶼';
        const b=wishBridge,dx=state.pos.x-b.ax,dz=state.pos.z-b.az,s=dx*b.sin+dz*b.cos;
        if(s>=0&&s<=b.length&&Math.abs(dx*b.cos-dz*b.sin)<b.halfAt(s)&&state.pos.y>5.5)return '星願景觀橋';
        if(WishSite.radius(state.pos.x,state.pos.z)<25.5)return '星願遊樂島';
        if(state.sittingSpot?.star||Math.hypot(state.pos.x-160,state.pos.z+67)<28.3)return '星潮遊樂島';
        if(state.pos.x>=120&&state.pos.x<143&&Math.abs(state.pos.z+48+(state.pos.x-120)*11/23)<2.2)return '星光海橋';
        let bestName = '夢之島戶外空地';
        let bestD = Infinity;
        for (let i = 0; i < ISLAND_STAMPS.length; i++) {
          const st = ISLAND_STAMPS[i];
          const d = Math.hypot(state.pos.x - st.x, state.pos.z - st.z);
          if (st.id === 'skyisland') {
            if (aboveSkyIsland(state.pos.x,state.pos.y,state.pos.z)) return st.name;
            continue;
          }
          if (d < st.r + 12 && d < bestD) {
            bestD = d;
            bestName = st.name;
          }
        }
        return bestName;
      }
function getBuildPreviewPos() {
        const dist = state.inHouse ? 2.6 : 3.6;
        let px = state.pos.x + Math.sin(state.facing) * dist;
        let pz = state.pos.z + Math.cos(state.facing) * dist;
        if (state.inHouse) {
          px = Math.max(INTERIOR_X - 5.9, Math.min(INTERIOR_X + 5.9, px));
          pz = Math.max(INTERIOR_Z - 4.9, Math.min(INTERIOR_Z + 4.9, pz));
          return { x: px, y: Villa.level(), z: pz };
        }
        const py = getWalkableHeight(px, pz, state.pos.y);
        return { x: px, y: py, z: pz };
      }
const bounds57=new Map();
function rect57(b){
        if(!bounds57.has(b.type))createBuildMesh(b.type);
        const {dx,dz,w,d}=bounds57.get(b.type), c=Math.cos(b.rotY||0), t=Math.sin(b.rotY||0);
        return {x:b.x+c*dx+t*dz,z:b.z-t*dx+c*dz,c,t,w,d};
      }
function overlaps57(a,b){
        for(const {c,t} of [a,b]){
          for(const [u,v] of [[c,-t],[t,c]]){
            const radius=r=>r.w*Math.abs(u*r.c-v*r.t)+r.d*Math.abs(u*r.t+v*r.c);
            if(Math.abs((a.x-b.x)*u+(a.z-b.z)*v)>=radius(a)+radius(b)+.04)return false;
          }
        }
        return true;
      }
function reason57(b,skip=null,inside=state.inHouse,loading=false){
        if(![b.x,b.y,b.z,b.rotY??0].every(Number.isFinite)||
          !(inside?INDOOR_BUILD_CATALOG:BUILD_CATALOG).some(o=>o.id===b.type))return '家具或位置無效';
        const a=rect57(b), X=INTERIOR_X,Z=INTERIOR_Z;
        if(!inside&&overlaps57(a,MarketLedger.zone))return '請留出料理攤與取餐動線';
        if(!loading&&window.islandFamily?.reserved(a,inside))return '這裡要留給家人和熊熊活動';
        if(!inside&&!loading&&window.quietPlaces?.reserved(a))return '請留一點空間給小徑與觀景處';
        if(!inside&&!loading&&WishSite.radius(a.x,a.z)<25.5+Math.hypot(a.w,a.d))return '請留出星願遊樂島的設施與遊行路線';
        if(!inside&&!loading&&a.x>84&&a.z< -19){
          if(DreamMarket.shops.some(s=>overlaps57(a,{x:s.x+Math.sin(s.yaw),z:s.z+Math.cos(s.yaw),w:1.91,d:2.41,c:Math.cos(s.yaw),t:Math.sin(s.yaw)})))return '請留出攤位和客人排隊的空間';
          const r=Math.hypot(a.w,a.d);
          if(WishPaths.onApproach(a.x,a.z,r)||distToSeg(a.x,a.z,wishBridge.ax,wishBridge.az,wishBridge.bx,wishBridge.bz)<3.4+r)return '請讓出星願景觀橋與橋頭';
          if((a.x>=119-r&&a.x<=144+r&&Math.abs(a.z+48+(a.x-120)*11/23)<2.42+r)||
             (Math.abs(a.x-170)<1.83+r&&a.z>=-53-r&&a.z<=-36+r)||
             Math.hypot(a.x-160,a.z+65.5)<5.95+r||
             Math.hypot(a.x-146,a.z+75)<4.45+r||
             (Math.abs(a.x-163)<10+r&&Math.abs(a.z+80.5)<6+r)||
             CoastTrack.reserved(a.x,a.z,r)||
             StarRides.rides.some(v=>v.radius&&Math.hypot(a.x-v.x,a.z-v.z)<v.radius+1.38+r))return '請讓出遊樂設施、海橋與合照草坪';
        }
        const conflict=Villa.buildCheck(a,b.y,inside);
        if(conflict)return conflict;
        if(!inside&&b.y<WATER_LEVEL+.15)return '請放在陸地上';
        if(!inside&&(!loading||typeof window.__trainStations!=='undefined')&&IslandRail.obstructs(a,b.y,bounds57.get(b.type).height))return '請留出鐵路、月台和階梯的空間';
        if(!loading&&Math.abs(state.pos.y-b.y)<3&&overlaps57(a,{...state.pos,c:1,t:0,w:.49,d:.49}))return '請離角色遠一點';
        for(const other of inside?indoorBuilds:placedBuilds){
          if(other!==skip&&Math.abs(other.y-b.y)<(inside?3.5:4)&&overlaps57(a,rect57(other)))return '與「'+getBuildItemName(other.type)+'」重疊';
        }
        return '';
      }
function blocked57(b,skip){
        const why=reason57(b,skip);
        if(why)showToast('🔨 '+why,2100);
        return !!why;
      }
function restore57(rec,inside,deferred=null){
        if(!(inside?INDOOR_BUILD_CATALOG:BUILD_CATALOG).some(o=>o.id===rec.type)||![rec.x,rec.z].every(Number.isFinite))return;
        if(!Number.isFinite(rec.rotY))rec.rotY=0;
        if(!Number.isFinite(rec.y)&&!inside)return;
        const placed=Villa.restore({...rec},inside,!!deferred);
        if(placed)spawnBuildRecord(placed,false,inside);
        else if(deferred)deferred.push(rec);
        else Villa.stash[+inside].push(rec);
      }
function createBuildMesh(type) {
        const g = new THREE.Group();
        const bldWood = new THREE.MeshStandardMaterial({ color: 0x9c6644, map: woodGrainTex, roughness: 0.84 });
        const bldStone = new THREE.MeshStandardMaterial({ color: 0x8d909b, map: terrainDetailTex, roughness: 0.9 });
        if(MarketCraft.menu.some(it=>it[0]===type&&it[4]==='home'))MarketCraft.home(type,g);
        else if (type === 'lantern') {
          const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 0.28, 6), bldStone);
          base.position.y = 0.14;
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.1, 6), bldStone);
          post.position.y = 0.82;
          const glowMat = new THREE.MeshStandardMaterial({ color: 0xffe49c, emissive: 0xffae42, emissiveIntensity: 1.0, roughness: 0.3 });
          const box = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.46), glowMat);
          box.position.y = 1.62;
          const roof = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.42, 6), bldStone);
          roof.position.y = 2.08;
          g.add(base, post, box, roof);
        } else if (type === 'sakura') {
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 2.5, 7), bldWood);
          trunk.position.y = 1.25;
          trunk.rotation.z = 0.06;
          g.add(trunk);
          const pinkCols = [0xf4bacc, 0xeaabbe, 0xf9d4de, 0xf0b3cb];
          [[0, 2.9, 0, 1.35], [-0.85, 2.55, 0.45, 0.95], [0.85, 2.65, -0.35, 1.0], [0.15, 3.45, 0.2, 0.88]].forEach(([cx, cy, cz, cr], idx) => {
            const bl = new THREE.Mesh(
              new THREE.DodecahedronGeometry(cr, 1),
              new THREE.MeshStandardMaterial({ color: pinkCols[idx % pinkCols.length], roughness: 0.78 })
            );
            bl.scale.set(1.15, 0.76, 1.12);
            bl.position.set(cx, cy, cz);
            softenCrown(bl,idx);
            g.add(bl);
          });
        } else if (type === 'camp') {
          const tentMat = new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.82 });
          const tentTrim = new THREE.MeshStandardMaterial({ color: 0xfff1d6, roughness: 0.85 });
          const tent = new THREE.Mesh(new THREE.ConeGeometry(1.55, 1.75, 4), tentMat);
          tent.rotation.y = Math.PI * 0.25;
          tent.position.set(-0.35, 0.88, -0.2);
          const door = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.15, 3), tentTrim);
          door.position.set(-0.35, 0.58, 0.62);
          g.add(tent, door);
          for (let s = 0; s < 6; s++) {
            const a = (s / 6) * Math.PI * 2;
            const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), bldStone);
            st.position.set(1.15 + Math.cos(a) * 0.42, 0.12, 0.65 + Math.sin(a) * 0.42);
            g.add(st);
          }
          const flMat = new THREE.MeshBasicMaterial({ color: 0xffa62b });
          const flame = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.68, 6), flMat);
          flame.position.set(1.15, 0.36, 0.65);
          g.add(flame);
          g.userData.flame = flame;
        } else if (type === 'bench') {
          const seat = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.72), bldWood);
          seat.position.y = 0.52;
          const back = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.58, 0.11), bldWood);
          back.position.set(0, 0.88, -0.32);
          back.rotation.x = -0.14;
          g.add(seat, back);
          [-0.88, 0.88].forEach((lx) => {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.62), bldStone);
            leg.position.set(lx, 0.26, 0);
            g.add(leg);
          });
        } else if (type === 'tulips') {
          const box = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.34, 1.15), bldWood);
          box.position.y = 0.17;
          const soil = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.96), new THREE.MeshStandardMaterial({ color: 0x4a3423, roughness: 0.95 }));
          soil.position.y = 0.34;
          g.add(box, soil);
          const tCols = [0xff5964, 0xffd166, 0xff8fab, 0xc77dff, 0xff9f1c];
          const stemMat = new THREE.MeshStandardMaterial({ color: 0x4ea854, roughness: 0.8 });
          for (let i = 0; i < 10; i++) {
            const tx = -0.75 + (i % 5) * 0.37;
            const tz = i < 5 ? -0.22 : 0.22;
            const st = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.36, 5), stemMat);
            st.position.set(tx, 0.52, tz);
            const fl = new THREE.Mesh(
              new THREE.SphereGeometry(0.12, 7, 6),
              new THREE.MeshStandardMaterial({ color: tCols[i % tCols.length], roughness: 0.6 })
            );
            fl.scale.set(0.9, 1.25, 0.9);
            fl.position.set(tx, 0.74, tz);
            g.add(st, fl);
          }
        } else if (type === 'pinwheel') {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 2.7, 7), bldWood);
          pole.position.y = 1.35;
          g.add(pole);
          const spinner = new THREE.Group();
          spinner.position.set(0, 2.55, 0.14);
          const bladeCols = [0xff6b6b, 0xffd166, 0x4ecdc4, 0xc77dff];
          for (let b = 0; b < 4; b++) {
            const bg = new THREE.Group();
            bg.rotation.z = (b / 4) * Math.PI * 2;
            const bl = new THREE.Mesh(
              new THREE.BoxGeometry(0.28, 0.78, 0.04),
              new THREE.MeshStandardMaterial({ color: bladeCols[b], roughness: 0.5 })
            );
            bl.position.set(0.12, 0.42, 0);
            bl.rotation.z = -0.22;
            bg.add(bl);
            spinner.add(bg);
          }
          const hub = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfff4d6 }));
          spinner.add(hub);
          g.add(spinner);
          g.userData.spinner = spinner;
        } else if (type === 'chime') {
          const noteIdx = placedBuilds.length % 5;
          const chimePalette = [
            { freq: 523.25, col: 0xff8fab },
            { freq: 587.33, col: 0xffc857 },
            { freq: 659.25, col: 0x80ed99 },
            { freq: 783.99, col: 0x6be8ff },
            { freq: 880.00, col: 0xc77dff }
          ];
          const chosen = chimePalette[noteIdx];
          const cMat = new THREE.MeshStandardMaterial({ color: chosen.col, emissive: chosen.col, emissiveIntensity: 0.45, roughness: 0.22 });
          const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.98, 0.24, 6), cMat);
          pad.position.y = 0.12;
          const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), cMat);
          gem.position.y = 0.95;
          g.add(pad, gem);
          g.userData.chimeFreq = chosen.freq;
          g.userData.chimeMat = cMat;
          g.userData.gem = gem;
        } else if (type === 'umbrella') {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.35, 6), bldWood);
          pole.position.set(-0.3, 1.15, 0);
          pole.rotation.z = -0.1;
          const top = new THREE.Mesh(
            new THREE.ConeGeometry(1.55, 0.58, 8),
            new THREE.MeshStandardMaterial({ color: 0xff7b7b, roughness: 0.72 })
          );
          top.position.set(-0.42, 2.32, 0);
          const stripe = new THREE.Mesh(
            new THREE.ConeGeometry(1.57, 0.56, 4),
            new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.75 })
          );
          stripe.position.set(-0.42, 2.32, 0);
          const lounger = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.14, 1.75), bldWood);
          lounger.position.set(0.55, 0.34, 0.15);
          const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.36), new THREE.MeshStandardMaterial({ color: 0x64dfdf, roughness: 0.85 }));
          pillow.position.set(0.55, 0.46, -0.48);
          g.add(pole, top, stripe, lounger, pillow);
        } else if (type === 'fountain') {
          const marble = new THREE.MeshStandardMaterial({ color: 0xf4efe8, roughness: 0.45 });
          const waterMat = new THREE.MeshStandardMaterial({ color: 0x62d6f4, emissive: 0x1a7899, emissiveIntensity: 0.45, roughness: 0.15, transparent: true, opacity: 0.86 });
          const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.42, 16), marble);
          basin.position.y = 0.21;
          const pool = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.08, 16), waterMat);
          pool.position.y = 0.39;
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.05, 12), marble);
          col.position.y = 0.85;
          const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.28, 0.28, 14), marble);
          bowl.position.y = 1.38;
          const shellTop = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshStandardMaterial({ color: 0xffd9e8, emissive: 0xff9ec4, emissiveIntensity: 0.55, roughness: 0.25 }));
          shellTop.position.y = 1.78;
          const sprayG = new THREE.Group();
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const drop = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), waterMat);
            drop.position.set(Math.cos(a) * 0.44, 1.55, Math.sin(a) * 0.44);
            sprayG.add(drop);
          }
          g.add(basin, pool, col, bowl, shellTop, sprayG);
          g.userData.fountainSpray = sprayG;
        } else if (type === 'swing') {
          const vineMat = new THREE.MeshStandardMaterial({ color: 0x4b9452, roughness: 0.82 });
          const blossomMat = new THREE.MeshStandardMaterial({ color: 0xff9eb5, roughness: 0.65 });
          [-1.15, 1.15].forEach((sx) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.55, 8), bldWood);
            post.position.set(sx, 1.27, 0);
            g.add(post);
          });
          const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.16, 0.22), bldWood);
          topBar.position.y = 2.54;
          g.add(topBar);
          for (let i = -3; i <= 3; i++) {
            const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), i % 2 === 0 ? blossomMat : vineMat);
            fl.position.set(i * 0.36, 2.66, (i % 2) * 0.1);
            g.add(fl);
          }
          const seatPivot = new THREE.Group();
          seatPivot.position.set(0, 2.48, 0);
          [-0.68, 0.68].forEach((rx) => {
            const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.85, 5), new THREE.MeshStandardMaterial({ color: 0xd9c29c, roughness: 0.9 }));
            rope.position.set(rx, -0.92, 0);
            seatPivot.add(rope);
          });
          const seatBoard = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.1, 0.56), bldWood);
          seatBoard.position.y = -1.86;
          seatPivot.add(seatBoard);
          g.add(seatPivot);
          g.userData.swingPivot = seatPivot;
        } else if (type === 'telescope') {
          const brass = new THREE.MeshStandardMaterial({ color: 0xe6b85c, metalness: 0.10, roughness: 0.89 });
          brass.onBeforeCompile=propTone;
          const lens = new THREE.MeshStandardMaterial({ color: 0x8be9fd, emissive: 0x4bc8f0, emissiveIntensity: 0.55, roughness: 0.15 });
          for (let i = 0; i < 3; i++) {
            const a = (i / 3) * Math.PI * 2;
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.48, 6), bldWood);
            leg.position.set(Math.cos(a) * 0.32, 0.68, Math.sin(a) * 0.32);
            leg.rotation.z = Math.cos(a) * 0.34;
            leg.rotation.x = -Math.sin(a) * 0.34;
            g.add(leg);
          }
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.09, 1.28, 12), brass);
          tube.position.set(0, 1.56, 0.12);
          tube.rotation.x = Math.PI * 0.36;
          const glass = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12), lens);
          glass.position.set(0, 1.82, 0.68);
          glass.rotation.x = -0.35;
          g.add(tube, glass);
        } else if (type === 'hammock') {
          const clothMat = new THREE.MeshStandardMaterial({ color: 0xff8a65, roughness: 0.78, side: THREE.DoubleSide });
          const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfff3d6, roughness: 0.8 });
          [-1.45, 1.45].forEach((hx) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 1.85, 8), bldWood);
            post.position.set(hx, 0.92, 0);
            post.rotation.z = hx < 0 ? 0.18 : -0.18;
            g.add(post);
          });
          const bed = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 2.35, 10, 1, true, 0, Math.PI), clothMat);
          bed.rotation.z = Math.PI * 0.5;
          bed.rotation.x = Math.PI * 0.5;
          bed.position.y = 0.88;
          const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.58), stripeMat);
          pillow.position.set(-0.78, 0.62, 0);
          g.add(bed, pillow);
        } else if (type === 'musicbox') {
          const archMat = new THREE.MeshStandardMaterial({ color: 0xf7efe4, roughness: 0.55 });
          const bellMat = new THREE.MeshStandardMaterial({ color: 0x7ef5ff, emissive: 0x3ec6e8, emissiveIntensity: 0.72, roughness: 0.25 });
          [-1.08, 1.08].forEach((ax) => {
            const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 2.35, 10), archMat);
            pillar.position.set(ax, 1.18, 0);
            g.add(pillar);
          });
          const archTop = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.12, 8, 20, Math.PI), archMat);
          archTop.position.y = 2.32;
          g.add(archTop);
          [-0.55, 0, 0.55].forEach((bx, idx) => {
            const bell = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), bellMat);
            bell.position.set(bx, 2.85 - Math.abs(bx) * 0.45, 0);
            g.add(bell);
          });
          const freqs = [523.25, 587.33, 659.25, 783.99, 880.0];
          g.userData.chimeMat = bellMat;
          g.userData.chimeFreq = freqs[Math.floor(Math.random() * freqs.length)];
        } else if (type === 'sofa') {
          const fabric = new THREE.MeshStandardMaterial({ color: 0xf4dfd0, roughness: 0.88 });
          const pillowMat = new THREE.MeshStandardMaterial({ color: 0xe8836b, roughness: 0.85 });
          const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.44, 0.96), fabric);
          base.position.y = 0.32;
          const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 0.24), fabric);
          back.position.set(0, 0.78, -0.36);
          [-0.98, 0.98].forEach((ax) => {
            const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.96), fabric);
            arm.position.set(ax, 0.46, 0);
            g.add(arm);
          });
          [-0.55, 0.55].forEach((px) => {
            const pil = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.16), pillowMat);
            pil.position.set(px, 0.68, -0.16);
            pil.rotation.x = -0.18;
            g.add(pil);
          });
          g.add(base, back);
        } else if (type === 'coffeetable') {
          const top = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.92), bldWood);
          top.position.y = 0.52;
          [[-0.6, -0.34], [0.6, -0.34], [-0.6, 0.34], [0.6, 0.34]].forEach(([lx, lz]) => {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6), bldWood);
            leg.position.set(lx, 0.25, lz);
            g.add(leg);
          });
          const pot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), new THREE.MeshStandardMaterial({ color: 0xfff3e0, roughness: 0.35 }));
          pot.position.set(-0.22, 0.68, 0);
          const cup1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.09, 8), new THREE.MeshStandardMaterial({ color: 0x80d4e8, roughness: 0.35 }));
          cup1.position.set(0.24, 0.62, 0.12);
          const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), new THREE.MeshStandardMaterial({ color: 0xff94a8, roughness: 0.65 }));
          flower.position.set(0.32, 0.78, -0.16);
          g.add(top, pot, cup1, flower);
        } else if (type === 'bookshelf') {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.25, 0.48), bldWood);
          frame.position.y = 1.125;
          g.add(frame);
          const bookColors = [0xe07a5f, 0x3d5a80, 0x81b29a, 0xf2cc8f, 0x9b5de5];
          for (let row = 0; row < 3; row++) {
            for (let b = 0; b < 5; b++) {
              const bk = new THREE.Mesh(
                new THREE.BoxGeometry(0.22, 0.42, 0.34),
                new THREE.MeshStandardMaterial({ color: bookColors[(row * 3 + b) % bookColors.length], roughness: 0.75 })
              );
              bk.position.set(-0.56 + b * 0.28, 0.48 + row * 0.64, 0.1);
              g.add(bk);
            }
          }
        } else if (type === 'fireplace') {
          const hearth = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.55, 0.78), bldStone);
          hearth.position.y = 0.78;
          const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.2, 0.62), bldStone);
          chimney.position.y = 2.65;
          const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 0.9), bldWood);
          mantel.position.y = 1.58;
          const fireHole = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.76, 0.2), new THREE.MeshBasicMaterial({ color: 0x261614 }));
          fireHole.position.set(0, 0.48, 0.34);
          const flameMat = new THREE.MeshBasicMaterial({ color: 0xff9f3b });
          const flame = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.56, 7), flameMat);
          flame.position.set(0, 0.45, 0.38);
          g.add(hearth, chimney, mantel, fireHole, flame);
          g.userData.fireplaceFlame = flame;
        } else if (type === 'gramophone') {
          const brass = new THREE.MeshStandardMaterial({ color: 0xf0c25b, metalness: 0.10, roughness: 0.89 });
          brass.onBeforeCompile=propTone;
          const cab = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.96, 0.76), bldWood);
          cab.position.y = 0.48;
          const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 16), new THREE.MeshStandardMaterial({ color: 0x222026, roughness: 0.35 }));
          disc.position.y = 0.99;
          const horn = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.65, 12, 1, true), brass);
          horn.position.set(0, 1.48, 0.06);
          horn.rotation.x = 0.85;
          g.add(cab, disc, horn);
          g.userData.chimeMat = brass;
          g.userData.chimeFreq = 587.33;
        } else if (type === 'bed') {
          const quilt = new THREE.MeshStandardMaterial({ color: 0x8ecae6, roughness: 0.85 });
          const sheet = new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.88 });
          const bedBase = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.46, 2.35), bldWood);
          bedBase.position.y = 0.26;
          const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.15, 0.16), bldWood);
          headboard.position.set(0, 0.65, -1.12);
          const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.22, 2.2), sheet);
          mattress.position.y = 0.56;
          const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.24, 1.48), quilt);
          blanket.position.set(0, 0.59, 0.32);
          const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, 0.46), sheet);
          pillow.position.set(0, 0.74, -0.76);
          g.add(bedBase, headboard, mattress, blanket, pillow);
        } else if (type === 'plant') {
          const potMat = new THREE.MeshStandardMaterial({ color: 0xd47a52, roughness: 0.82 });
          const leafMat = new THREE.MeshStandardMaterial({ color: 0x3b8c52, roughness: 0.72 });
          const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.48, 12), potMat);
          pot.position.y = 0.24;
          g.add(pot);
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.88, 5), leafMat);
            stem.position.set(Math.cos(a) * 0.18, 0.82, Math.sin(a) * 0.18);
            stem.rotation.z = -Math.cos(a) * 0.35;
            stem.rotation.x = Math.sin(a) * 0.35;
            const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), leafMat);
            leaf.scale.set(1.1, 0.22, 1.3);
            leaf.position.set(Math.cos(a) * 0.38, 1.24 + (i % 2) * 0.12, Math.sin(a) * 0.38);
            g.add(stem, leaf);
          }
        } else if (type === 'floorlamp') {
          const brass = new THREE.MeshStandardMaterial({ color: 0xe6b85c, metalness: 0.10, roughness: 0.89 });
          brass.onBeforeCompile=propTone;
          const shadeMat = new THREE.MeshStandardMaterial({ color: 0xfff0cc, emissive: 0xffb84d, emissiveIntensity: 0.85, roughness: 0.4 });
          const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.08, 12), brass);
          base.position.y = 0.04;
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.95, 8), brass);
          pole.position.y = 1.02;
          const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 0.46, 14), shadeMat);
          shade.position.y = 2.02;
          g.add(base, pole, shade);
        } else if (type === 'piano') {
          const pW = new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.32 });
          const pK = new THREE.MeshStandardMaterial({ color: 0x26202a, roughness: 0.5 });
          const body = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.4, 1.35), pW);
          body.position.y = 0.84;
          const lid = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.06, 1.25), pW);
          lid.position.set(0, 1.32, -0.22);
          lid.rotation.x = -0.42;
          const keys = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.14, 0.38), pW);
          keys.position.set(0, 0.78, 0.72);
          const bkeys = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.05, 0.18), pK);
          bkeys.position.set(0, 0.86, 0.65);
          [[-0.68, 0.6], [0.68, 0.6], [0, -0.52]].forEach(([lx, lz]) => {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.72, 8), pW);
            leg.position.set(lx, 0.36, lz);
            g.add(leg);
          });
          g.add(body, lid, keys, bkeys);
        } else if (type === 'carousel') {
          const cGold = new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.35 });
          const cPink = new THREE.MeshStandardMaterial({ color: 0xff9ebb, roughness: 0.65 });
          const cCream = new THREE.MeshStandardMaterial({ color: 0xfff5e4, roughness: 0.65 });
          const base = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.45, 0.24, 16), cGold);
          base.position.y = 0.12;
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.3, 10), cGold);
          pole.position.y = 1.25;
          const spinG = new THREE.Group();
          const roof = new THREE.Mesh(new THREE.ConeGeometry(1.48, 0.75, 12), cPink);
          roof.position.y = 2.55;
          spinG.add(roof);
          for (let i = 0; i < 4; i++) {
            const a = (i / 4) * Math.PI * 2;
            const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6), cGold);
            rod.position.set(Math.cos(a) * 0.92, 1.25, Math.sin(a) * 0.92);
            const horse = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.56), i % 2 === 0 ? cCream : cPink);
            horse.position.set(Math.cos(a) * 0.92, 0.95 + (i % 2) * 0.18, Math.sin(a) * 0.92);
            horse.rotation.y = a + Math.PI * 0.5;
            spinG.add(rod, horse);
          }
          g.add(base, pole, spinG);
          g.userData.carouselSpin = spinG;
        }
        if(type==='bench')fitBuildBench(g);
        if(type==='sakura')fitBuildSakura(g);
        if(!bounds57.has(type)){
          const box=new THREE.Box3().setFromObject(g),mid=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
          bounds57.set(type,{dx:mid.x,dz:mid.z,w:size.x/2,d:size.z/2,height:box.max.y});
        }
        return g;
      }
function updateVillaCount(){
        if(!bldCountEl)return;
        const count=Villa.stash[+state.inHouse].length;
        const text=state.inHouse?'室內已佈置 '+indoorBuilds.length:'戶外已佈置 '+placedBuilds.length;
        bldCountEl.textContent=text+' 件'+(count?' · 收納 '+count:'');
      }
function spawnBuildRecord(rec, animatePop = true, isIndoor = false) {
        const mesh = createBuildMesh(rec.type);
        mesh.position.set(rec.x, rec.y, rec.z);
        mesh.rotation.y = rec.rotY || 0;
        if (animatePop) mesh.scale.setScalar(0.05);
        scene.add(mesh);

        const entry = {
          type: rec.type,
          x: rec.x,
          y: rec.y,
          z: rec.z,
          rotY: rec.rotY || 0,
          mesh,
          popT: animatePop ? 0 : 1,
          restRef: null,
          chimeRef: null
        };
        if (rec.type === 'bench' || rec.type === 'swing' || rec.type === 'hammock' || rec.type === 'sofa' || rec.type === 'bed') {
          const sp = {
            name: rec.type === 'sofa' ? '暖陽布藝沙發' : rec.type === 'bed' ? '海風雲朵單人床' : rec.type === 'swing' ? '夕陽花藤鞦韆' : rec.type === 'hammock' ? '椰影海風吊床' : '自訂觀海長椅',
            x: rec.x,
            y: rec.y + (rec.type === 'bed' ? 0.72 : rec.type === 'sofa' ? 0.62 : rec.type === 'swing' ? 0.68 : rec.type === 'hammock' ? 0.62 : 0.58),
            z: rec.z,
            facing: rec.rotY || 0,
            isIndoor: !!isIndoor,
            label: rec.type === 'sofa' ? '🛋️ 窩進暖陽沙發看夕陽' : rec.type === 'bed' ? '🛏️ 躺在雲朵床小憩片刻' : rec.type === 'swing' ? '🌿 坐上夕陽花藤鞦韆' : rec.type === 'hammock' ? '🏖️ 躺進海風吊床吹風' : '🪑 坐在親手佈置的長椅看海'
          };
          restSpots.push(sp);
          entry.restRef = sp;
        }
        if ((rec.type === 'chime' || rec.type === 'musicbox' || rec.type === 'gramophone') && mesh.userData.chimeMat) {
          const cs = {
            x: rec.x,
            y: rec.y,
            z: rec.z,
            freq: mesh.userData.chimeFreq,
            mat: mesh.userData.chimeMat,
            cd: 0
          };
          chimeStones.push(cs);
          entry.chimeRef = cs;
        }
        if (isIndoor) {
          mesh.visible = !!state.inHouse;
          indoorBuilds.push(entry);
        } else {
          placedBuilds.push(entry);
        }
        state.placedCount = placedBuilds.length + indoorBuilds.length;
        updateVillaCount();
        return entry;
      }
function renderBuildCatalog() {
        if (!bldItemsEl) return;
        bldItemsEl.innerHTML = '';
        const list=(state.inHouse?INDOOR_BUILD_CATALOG:BUILD_CATALOG)
          .filter(it=>it.market?state.market.stock[it.id]>0:!it.shopId||!!state.ownedShopItems[it.shopId]);
        if (!list.some((x) => x.id === state.selectedBuildId)) {
          state.selectedBuildId = list[0].id;
        }
        updateVillaCount();
        const bldInBtn = document.getElementById('bld-indoor-btn');
        if (bldInBtn) bldInBtn.textContent = state.inHouse ? '移到前院' : '移到玄關';
        list.forEach((item) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'bld-item' + (state.selectedBuildId === item.id ? ' active' : '');
          btn.textContent = `${item.icon} ${item.name}`;
          btn.addEventListener('click', () => {
            state.selectedBuildId = item.id;
            renderBuildCatalog();
            refreshBuildGhost();
          });
          bldItemsEl.appendChild(btn);
        });
      }
function setBuildMode(active) {
        if (active && (state.ferrisRiding || state.balloonRiding || state.sailing || state.trainRiding)) {
          showToast('🔨 請先落地或下船再開始佈置家園喔！', 2200);
          return;
        }
        if(active&&state.sittingSpot?.villa)IslandRail.stand();
        state.buildMode = !!active;
        document.body.classList.toggle('build-mode', state.buildMode);
        if (bldBtn) bldBtn.classList.toggle('active', state.buildMode);
        buildPreviewGroup.visible = state.buildMode;
        if (state.buildMode) {
          clearBuildSelection();
          renderBuildCatalog();
          refreshBuildGhost();
          const area = getCurrentIslandName();
          showToast(`🔨 已開啟「${area}」佈置！直接點擊地板／草地放置，點已放家具可移動或刪除`, 3600);
        } else {
          clearBuildParts(buildGhostHolder);
          clearBuildSelection();
        }
      }
if (bldBtn) bldBtn.addEventListener('click', () => setBuildMode(!state.buildMode));
if (bldCloseBtn) bldCloseBtn.addEventListener('click', () => setBuildMode(false));
// Fast travel remains available from the map and build menu only.
function enterHouse(){
  if(state.cinematicTimer>0)return;
  teleportToSpot('海景別墅・玄關',INTERIOR_X,INTERIOR_Z+3.6,INTERIOR_Y);
  Villa.sync();state.camYaw=0;state.camPitch=.16;state.facing=Math.PI;
  showToast('左手邊是木梯，穿過餐廳就到後院。',2450);
}
function exitHouse(){
  if(state.cinematicTimer>0)return;
  teleportToSpot('別墅前庭',INTERIOR_X,INTERIOR_Z+10,6,'hometerrace');
  Villa.sync();state.camYaw=0;state.camPitch=.32;
}
const bldHomeBtn = document.getElementById('bld-home-btn');
if (bldHomeBtn) {
        bldHomeBtn.addEventListener('click', () => {
          teleportToSpot('海景別墅・前庭', -88, 86, undefined, 'hometerrace');
        });
      }
const bldIndoorBtn = document.getElementById('bld-indoor-btn');
if (bldIndoorBtn) {
        bldIndoorBtn.addEventListener('click', () => {
          if (state.inHouse) exitHouse();
          else enterHouse();
        });
      }
if (bldPlaceBtn) {
        bldPlaceBtn.addEventListener('click', () => {
          if (!state.buildMode) return;
          const pos = getBuildPreviewPos();
          placeBuildAt(pos.x, pos.y, pos.z, state.facing + Math.PI + buildRotOffset);
        });
      }
function getBuildItemName(type) {
        const meta = INDOOR_BUILD_CATALOG.find((c) => c.id === type) || BUILD_CATALOG.find((c) => c.id === type);
        return meta ? meta.name : '家具';
      }
function syncSelectionUI() {
        if (!selectedBuildEntry) {
          if (bldEditRow) bldEditRow.classList.remove('show');
          if (furnPopupEl) furnPopupEl.classList.remove('show');
          return;
        }
        const nm = getBuildItemName(selectedBuildEntry.type);
        if (bldEditRow) bldEditRow.classList.toggle('show', state.buildMode);
        if (furnPopupEl) furnPopupEl.classList.toggle('show', !state.buildMode);
        if (fpTitleEl) {
          fpTitleEl.textContent = buildMoveMode
            ? `✋ 移動「${nm}」— 請直接點擊新位置`
            : `🎯 ${nm}`;
        }
        if (fpMoveBtn) fpMoveBtn.textContent = buildMoveMode ? '✋ 點擊新位置…' : '✋ 移動位置';
        if (bldMoveBtn) bldMoveBtn.textContent = buildMoveMode ? '✋ 請點擊新位置…' : '✋ 移動位置';
      }
function clearBuildSelection() {
        selectedBuildEntry = null;
        buildMoveMode = false;
        buildSelectRing.visible = false;
        syncSelectionUI();
      }
function selectBuildEntry(entry) {
        selectedBuildEntry = entry;
        buildMoveMode = false;
        buildSelectRing.visible = true;
        buildSelectRing.position.set(entry.x, entry.y + 0.08, entry.z);
        syncSelectionUI();
        audio.playAnimalSound('farm');
      }
function placeBuildAt(x, y, z, rotY) {
        const targetArr = state.inHouse ? indoorBuilds : placedBuilds;
        const limit = (state.inHouse ? 40 : 60)-Villa.stash[+state.inHouse].length;
        if (targetArr.length >= limit) {
          showToast(`🔨 ${state.inHouse ? '室內' : '島上'}已擺滿 ${limit} 件家具囉，請先刪除不需要的！`, 2400);
          return false;
        }
        if (!state.inHouse && y < WATER_LEVEL + 0.15) {
          showToast('🌊 點到的地方是海面喔，請點在陸地或草坪上放置！', 2200);
          return false;
        }
        const rec = { type: state.selectedBuildId, x, y, z, rotY };
        if(blocked57(rec))return false;
        spawnBuildRecord(rec, true, state.inHouse);
        state.personalBuilds++;
        recordWish('build3');
        islandPost.mark('build');
        saveJournalProgress();
        if (state.inHouse) saveIndoorBuilds();
        else saveBuilds();
        audio.playShardCollect(3);
        spawnBurst(new THREE.Vector3(x, y + 0.8, z), 0x9be8a8, 16, 4.2);
        spawnExpandingRing(new THREE.Vector3(x, y + 0.12, z), 0xffe066, 0.4, 2.8, 0.7);
        showToast(`✨ 已放置「${getBuildItemName(rec.type)}」！（點已放家具可移動／刪除）`, 2400);
        updateWishTracker();
        return true;
      }
function restoreFromStorage57(){
        const stored=Villa.stash[+state.inHouse];
        if(stored.length)restore57(stored.shift(),state.inHouse);
      }
function removeBuildRecord(targetArr,idx) {
        const [rem] = targetArr.splice(idx,1);
        scene.remove(rem.mesh);
        clearBuildParts(rem.mesh);
        if(selectedBuildEntry===rem)clearBuildSelection();
        if (rem.restRef) {
          const ri = restSpots.indexOf(rem.restRef);
          if (ri >= 0) restSpots.splice(ri, 1);
        }
        if (rem.chimeRef) {
          const ci = chimeStones.indexOf(rem.chimeRef);
          if (ci >= 0) chimeStones.splice(ci, 1);
        }
        restoreFromStorage57();
        state.placedCount = placedBuilds.length + indoorBuilds.length;
        updateVillaCount();
        if (state.inHouse) saveIndoorBuilds();
        else saveBuilds();
        return rem;
      }
function deleteBuildEntry(entry) {
        const targetArr = state.inHouse ? indoorBuilds : placedBuilds;
        const idx = targetArr.indexOf(entry);
        if (idx < 0) return;
        if(state.inHouse&&Math.abs(entry.y-Villa.level())>.1)return;
        const rem=removeBuildRecord(targetArr,idx);
        spawnBurst(new THREE.Vector3(rem.x, rem.y + 0.6, rem.z), 0xffd166, 12, 3.2);
        audio.playAnimalSound('farm');
        showToast(`🗑️ 已刪除「${getBuildItemName(rem.type)}」`, 2000);
        updateWishTracker();
      }
function moveBuildEntryTo(entry, nx, ny, nz) {
        if(blocked57({type:entry.type,x:nx,y:ny,z:nz,rotY:entry.rotY},entry))return false;
        entry.x = nx;
        entry.y = ny;
        entry.z = nz;
        entry.mesh.position.set(nx, ny, nz);
        if (entry.restRef) {
          entry.restRef.x = nx;
          entry.restRef.y = ny + (entry.type === 'bed' ? 0.72 : entry.type === 'sofa' ? 0.62 : entry.type === 'swing' ? 0.68 : entry.type === 'hammock' ? 0.62 : 0.58);
          entry.restRef.z = nz;
        }
        if (entry.chimeRef) {
          entry.chimeRef.x = nx;
          entry.chimeRef.y = ny;
          entry.chimeRef.z = nz;
        }
        buildSelectRing.position.set(nx, ny + 0.08, nz);
        buildMoveMode = false;
        syncSelectionUI();
        if (state.inHouse) saveIndoorBuilds();
        else saveBuilds();
        audio.playShardCollect(2);
        spawnBurst(new THREE.Vector3(nx, ny + 0.7, nz), 0xffe082, 14, 3.6);
        showToast(`✋ 已將「${getBuildItemName(entry.type)}」移到新位置！`, 2200);
      }
function raycastGroundPoint(ray) {
        const ro = ray.origin;
        const rd = ray.direction;
        if (state.inHouse) {
          if (rd.y < -0.02) {
            const tP = (Villa.level() - ro.y) / rd.y;
            if (tP > 0.3 && tP < 42) {
              const gx = Math.max(INTERIOR_X - 5.9, Math.min(INTERIOR_X + 5.9, ro.x + rd.x * tP));
              const gz = Math.max(INTERIOR_Z - 4.9, Math.min(INTERIOR_Z + 4.9, ro.z + rd.z * tP));
              return { x: gx, y: Villa.level(), z: gz };
            }
          }
          return null;
        }
        let prevT = 1.0;
        for (let t = 1.5; t <= 68; t += 0.75) {
          const rx = ro.x + rd.x * t;
          const ry = ro.y + rd.y * t;
          const rz = ro.z + rd.z * t;
          const gy = getWalkableHeight(rx, rz, state.pos.y);
          if (ry <= gy) {
            let lo = prevT, hi = t;
            for (let k = 0; k < 5; k++) {
              const mid = (lo + hi) * 0.5;
              const mx = ro.x + rd.x * mid;
              const my = ro.y + rd.y * mid;
              const mz = ro.z + rd.z * mid;
              if (my <= getWalkableHeight(mx, mz, state.pos.y)) hi = mid;
              else lo = mid;
            }
            const fx = ro.x + rd.x * hi;
            const fz = ro.z + rd.z * hi;
            const fy = getWalkableHeight(fx, fz, state.pos.y);
            return { x: fx, y: fy, z: fz };
          }
          prevT = t;
        }
        return null;
      }
function findTappedBuildEntry(ray, targetArr, groundHit) {
        if (!targetArr.length) return null;
        if (typeof buildRaycaster.intersectObjects === 'function') {
          const meshes = targetArr.map((b) => b.mesh);
          const hits = buildRaycaster.intersectObjects(meshes, true);
          if (hits && hits.length > 0) {
            let obj = hits[0].object;
            while (obj) {
              const found = targetArr.find((b) => b.mesh === obj);
              if (found) return found;
              obj = obj.parent;
            }
          }
        }
        // Generous finger-tap fallback near the tapped ground point so slender lamps/chairs are effortless to tap!
        if (groundHit) {
          const maxR = state.buildMode ? 1.15 : 1.6;
          let best = null, bestD = maxR;
          for (let i = 0; i < targetArr.length; i++) {
            const b = targetArr[i];
            const d = Math.hypot(b.x - groundHit.x, b.z - groundHit.z);
            if (d < bestD) { bestD = d; best = b; }
          }
          if (best) return best;
        }
        return null;
      }
function handleBuildCanvasTap(clientX, clientY) {
        if (!state.started) return;
        if (document.body.classList.contains('photo-mode') || document.body.classList.contains('cinematic')) return;
        if (!state.buildMode && (state.emote==='sit' || state.ferrisRiding || state.trainRiding || state.balloonRiding || state.sailing || state.sittingSpot)) return;

        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
        const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
        buildRaycaster.setFromCamera({ x: ndcX, y: ndcY }, camera);

        const targetArr = state.inHouse ? indoorBuilds : placedBuilds;
        const groundHit = raycastGroundPoint(buildRaycaster.ray);

        // 1. If in Move Mode for selected furniture, tap ground/floor to relocate it!
        if (selectedBuildEntry && buildMoveMode) {
          if (!groundHit) {
            showToast('✋ 請點擊畫面中的草地或地板來指定新位置！', 2000);
            return;
          }
          if (!state.inHouse && groundHit.y < WATER_LEVEL + 0.15) {
            showToast('🌊 這裡是海面喔，請點在陸地或草坪上！', 2000);
            return;
          }
          moveBuildEntryTo(selectedBuildEntry, groundHit.x, groundHit.y, groundHit.z);
          return;
        }

        // 2. Check if user tapped any placed furniture piece (works BOTH inside & outside Build Mode!)
        const tappedItem = findTappedBuildEntry(buildRaycaster.ray, targetArr, groundHit);
        if (tappedItem) {
          selectBuildEntry(tappedItem);
          return;
        }

        // 3. Outside Build Mode: tapping empty ground simply dismisses the selection popup
        if (!state.buildMode) {
          if (selectedBuildEntry) clearBuildSelection();
          return;
        }

        // 4. Inside Build Mode: tapping empty ground/floor places the chosen furniture right there!
        if (selectedBuildEntry) clearBuildSelection();
        if (!groundHit) {
          showToast('👆 請直接點擊畫面中的草地或室內地板來放置家具！', 2200);
          return;
        }
        placeBuildAt(groundHit.x, groundHit.y, groundHit.z, state.facing + Math.PI + buildRotOffset);
      }
if (fpMoveBtn) fpMoveBtn.addEventListener('click', () => {
        if (!selectedBuildEntry) return;
        buildMoveMode = !buildMoveMode;
        syncSelectionUI();
        if (buildMoveMode) showToast(`✋ 請直接點擊草地／地板，將「${getBuildItemName(selectedBuildEntry.type)}」移過去！`, 2600);
      });
if (fpRotBtn) fpRotBtn.addEventListener('click', () => {
        if (!selectedBuildEntry) return;
        if(blocked57({...selectedBuildEntry,rotY:(selectedBuildEntry.rotY||0)+Math.PI*.25},selectedBuildEntry))return;
          selectedBuildEntry.rotY = (selectedBuildEntry.rotY || 0) + Math.PI * 0.25;
        selectedBuildEntry.mesh.rotation.y = selectedBuildEntry.rotY;
        if (selectedBuildEntry.restRef) selectedBuildEntry.restRef.facing = selectedBuildEntry.rotY;
        if (state.inHouse) saveIndoorBuilds();
        else saveBuilds();
        audio.playAnimalSound('farm');
        showToast(`🔄 已旋轉「${getBuildItemName(selectedBuildEntry.type)}」45°`, 1500);
      });
if (fpDelBtn) fpDelBtn.addEventListener('click', () => {
        if (!selectedBuildEntry) return;
        deleteBuildEntry(selectedBuildEntry);
      });
if (fpCloseBtn) fpCloseBtn.addEventListener('click', () => clearBuildSelection());
if (bldRotBtn) {
        bldRotBtn.addEventListener('click', () => {
          buildRotOffset = (buildRotOffset + Math.PI * 0.25) % (Math.PI * 2);
          audio.playAnimalSound('farm');
          showToast('🔄 家具朝向已旋轉 45°', 1500);
        });
      }
if (bldMoveBtn) {
        bldMoveBtn.addEventListener('click', () => {
          if (!selectedBuildEntry) return;
          buildMoveMode = !buildMoveMode;
          bldMoveBtn.textContent = buildMoveMode ? '✋ 請點擊新位置…' : '✋ 移動位置';
          if (buildMoveMode) {
            showToast(`✋ 請直接點擊草地／地板，將「${getBuildItemName(selectedBuildEntry.type)}」移過去！`, 2800);
          }
        });
      }
if (bldSelRotBtn) {
        bldSelRotBtn.addEventListener('click', () => {
          if (!selectedBuildEntry) return;
          if(blocked57({...selectedBuildEntry,rotY:(selectedBuildEntry.rotY||0)+Math.PI*.25},selectedBuildEntry))return;
          selectedBuildEntry.rotY = (selectedBuildEntry.rotY || 0) + Math.PI * 0.25;
          selectedBuildEntry.mesh.rotation.y = selectedBuildEntry.rotY;
          if (selectedBuildEntry.restRef) selectedBuildEntry.restRef.facing = selectedBuildEntry.rotY;
          if (state.inHouse) saveIndoorBuilds();
          else saveBuilds();
          audio.playAnimalSound('farm');
          showToast(`🔄 已將「${getBuildItemName(selectedBuildEntry.type)}」旋轉 45°`, 1600);
        });
      }
if (bldSelDelBtn) {
        bldSelDelBtn.addEventListener('click', () => {
          if (!selectedBuildEntry) return;
          deleteBuildEntry(selectedBuildEntry);
        });
      }
if (bldSelCancelBtn) {
        bldSelCancelBtn.addEventListener('click', () => {
          clearBuildSelection();
          showToast('✨ 已回到點擊放置模式', 1600);
        });
      }
if (bldDelBtn) {
        bldDelBtn.addEventListener('click', () => {
          const targetArr = state.inHouse ? indoorBuilds : placedBuilds;
          if (!targetArr.length) {
            showToast('🗑️ 目前還沒有放置任何家具喔！', 1800);
            return;
          }
          let bestIdx = -1;
          let bestD = 9.0;
          targetArr.forEach((b, idx) => {
            if(state.inHouse&&Math.abs(b.y-Villa.level())>.1)return;
            const d = Math.hypot(b.x - state.pos.x, b.z - state.pos.z);
            if (d < bestD) { bestD = d; bestIdx = idx; }
          });
          if (bestIdx < 0) {
            showToast('🗑️ 請走近要移除的家具（9 公尺內）再點移除！', 2200);
            return;
          }
          const rem=removeBuildRecord(targetArr,bestIdx);
          spawnBurst(new THREE.Vector3(rem.x, rem.y + 0.6, rem.z), 0xffd166, 10, 3.0);
          showToast('🗑️ 已收回最近的佈置家具', 1800);
          updateWishTracker();
        });
      }
// Follow the existing treasure and merchant day (UTC, 08:00 in Taiwan).
// Only completed events earn rewards. Old inventory and stamps never do.
const DAILY_WISHES = [
        ['ferris','🎡 搭乘海濱夕陽摩天輪'],
        ['build3','🔨 親手佈置 3 件家具'],
        ['sky','🎈 登上雲端浮空島'],
        ['fish','🎣 釣起 1 尾魚或漂流瓶'],
        ['skyshow','🏮 放飛天燈或施放煙火']
      ].map(([id,label])=>({id,label,check:()=>state.wishes.done.includes(id)}));
function currentWishes() {
        const day=islandDateKey();
        if (state.wishes.day!==day) state.wishes={day,built:0,done:[]};
        if (todayKeyStr!==day){
          moveDailyChest(day);
          if(merchantModal?.classList.contains('open'))renderMerchantModal();
          window.islandPost?.sync();
          if(mapModal?.classList.contains('open'))refreshMapGuide(mapPreview);
        }
        return state.wishes;
      }
function recordWish(id) {
        if (!state.started) return;
        const wish=DAILY_WISHES.find(w=>w.id===id);
        const today=currentWishes();
        if (!wish || wish.check()) return;
        if (id==='build3' && ++today.built<3) return;
        // The coin balance and the claim go into one journal write. Repainting
        // the HUD, opening a saved game and revisiting a site never pay again.
        today.done.push(id);
        const all=DAILY_WISHES.every(w=>w.check());
        awardShellCoins(all ? 110 : 30);
        audio.playShardCollect(4);
        showToast(`🎉 完成今日心願：${wish.label}！（+30 🪙 貝殼幣）`,3000);
        if (all) {
          const day=today.day;
          setTimeout(()=>{
            if (currentWishes().day!==day) return;
            launchFireworksSalvo(true);
            showToast('🏆 今日海島心願全數達成！獎勵 +80 🪙 並綻放專屬夕陽煙火秀！',4400);
          },700);
        }
      }
const menuToggleBtn = document.getElementById('menu-toggle-btn');
const menuDropdownEl = document.getElementById('menu-dropdown');
const menuDropdownWrapEl = document.getElementById('menu-dropdown-wrap');
function closeMenuDropdown() {
        if (!menuDropdownEl || !menuToggleBtn) return;
        if(menuDropdownEl.classList.contains('open'))window.islandQuick?.hide();
        menuDropdownEl.classList.remove('open');
        menuToggleBtn.classList.remove('open');
        menuToggleBtn.setAttribute('aria-expanded', 'false');
      }
if (menuToggleBtn && menuDropdownEl) {
        menuToggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if(menuDropdownEl.classList.contains('open')){closeMenuDropdown();return}
          menuDropdownEl.classList.add('open');
          menuToggleBtn.classList.add('open');
          menuToggleBtn.setAttribute('aria-expanded','true');
          window.islandQuick?.show();
        });
        // Auto-close dropdown after launching a modal or mode button
        ['shop-btn', 'build-btn', 'journal-btn', 'photo-btn', 'map-btn'].forEach((bid) => {
          const b = document.getElementById(bid);
          if (b) b.addEventListener('click', () => closeMenuDropdown());
        });
      }
if (wishToggleBtn && wishCardEl) {
        wishToggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          userToggledWish = true;
          wishCardEl.classList.toggle('collapsed');
        });
      }
document.addEventListener('pointerdown', (e) => {
        const tgt = e.target;
        if (menuDropdownEl && menuDropdownEl.classList.contains('open')) {
          if (!menuDropdownWrapEl || !menuDropdownWrapEl.contains(tgt)) {
            closeMenuDropdown();
          }
        }
        if (wishCardEl && !wishCardEl.classList.contains('collapsed')) {
          if (!wishCardEl.contains(tgt)) {
            userToggledWish = true;
            wishCardEl.classList.add('collapsed');
          }
        }
      });
