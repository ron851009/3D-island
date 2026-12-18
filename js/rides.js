'use strict';
const {x:ferrisX,z:ferrisZ,y:ferrisY}=wheelBase;
const ferrisRadius = 9.2;
const ferrisHubY = 13.33;
const ferrisGroup = new THREE.Group();
const ferrisWheelPivot = new THREE.Group();
const ferrisGondolas = [];
let wheelPhase=0;
function turnWheel(dt){
  wheelPhase=(wheelPhase-dt*.24)%(2*Math.PI);
  const show=state.ferrisRiding || (camera.position.x-ferrisX)**2+(camera.position.z-ferrisZ)**2 < (scene.fog?.far||360)**2+14000;
  ferrisGroup.visible=show;
  if(!show)return;
  ferrisWheelPivot.rotation.z=wheelPhase;
  for(const car of ferrisGondolas)car.rotation.z=-wheelPhase;
}
// Each set shares a parent, geometry, opaque material and lighting flags.
const ornamentBatches=[];
function ornamentSet(){
  const items=[];
  ornamentBatches.push({items});
  return items;
}
{
        ferrisGroup.position.set(ferrisX, ferrisY, ferrisZ);
        ferrisGroup.rotation.y = wheelBase.yaw;
        // r128 localToWorld reads matrixWorld before the first render.
        ferrisGroup.updateMatrixWorld(true);

        const fwSteelMat = new THREE.MeshStandardMaterial({ color: 0xf7eee0, roughness: 0.45, metalness: 0.35 });
        const fwGoldMat = new THREE.MeshStandardMaterial({ color: 0xffc857, emissive: 0x805000, emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.6 });
        const fwBulbMat = new THREE.MeshBasicMaterial({ color: 0xffe999 });

        // Base wooden platform & A-frame support legs
        const fwBase = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.5, 5.2), new THREE.MeshStandardMaterial({ color: 0x8f5b37, map: woodGrainTex, roughness: 0.85 }));
        fwBase.position.y = 0.25;
        fwBase.receiveShadow = true;
        ferrisGroup.add(fwBase);

        // V5.6 Independent deck, fixed inclined legs and a double wheel.
        const cream=new THREE.MeshStandardMaterial({color:0xffe9c8,roughness:.73});
        const enamel=new THREE.MeshStandardMaterial({color:0x23656b,roughness:.57});
        function beam56(parent,a,b,r,mat){
          const dir=b.clone().sub(a);
          const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,dir.length(),8),mat);
          mesh.position.copy(a).lerp(b,.5);
          mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
          parent.add(mesh);
          return mesh;
        }
        const V=(x,y,z)=>new THREE.Vector3(x,y,z);
        const deck=new THREE.Mesh(new THREE.BoxGeometry(15.1,.15,8.3),fwBase.material);
        deck.position.set(0,1.175,-.8);ferrisGroup.add(deck);
        for(let i=0;i<6;i++){
          const h=(6-i)*1.25/6;
          const stair=new THREE.Mesh(new THREE.BoxGeometry(3.76,h,.33),fwBase.material);
          stair.position.set(0,h/2,3.35+(i+.5)*1.9/6);ferrisGroup.add(stair);
        }
        for(const side of [-1,1])for(const z of [-3.18,2.02]){
          const a=V(side*5.35,1.24,z),b=V(0,ferrisHubY,z);
          beam56(ferrisGroup,a,b,.28,cream).castShadow=true;
          for(const [x,y,h] of [[4.95,1,2.3],[4.12,3.3,1.9]]){
            const p=ferrisGroup.localToWorld(V(side*x,y,z));
            colliders.push({type:'box',x:p.x,z:p.z,hx:.83,hz:.38,rot:-.35,minY:p.y,maxY:p.y+h,tag:'wheelLeg'});
          }
        }
        for(const z of [-3.18,2.02]){
          beam56(ferrisGroup,V(-3.6,5.4,z),V(3.6,5.4,z),.105,cream);
          beam56(ferrisGroup,V(0,ferrisHubY,z-.18),V(0,ferrisHubY,z+.18),.96,enamel);
          beam56(ferrisGroup,V(0,ferrisHubY,z-.23),V(0,ferrisHubY,z+.23),.64,fwGoldMat);
        }
        // Lower loading zone, with a clear waiting aisle in front.
        const loading=ferrisGroup.localToWorld(V(0,0,-.58));
        colliders.push({type:'box',x:loading.x,z:loading.z,hx:5.9,hz:1.05,rot:-.35,minY:ferrisY+1.2,maxY:ferrisY+4,tag:'wheelSweep'});
        ferrisWheelPivot.position.set(0,ferrisHubY,-.58);
        [-1.42, 1.42].forEach((zOff) => {
          const rim = new THREE.Mesh(new THREE.TorusGeometry(ferrisRadius, 0.18, 8, 36), fwGoldMat);
          rim.position.z = zOff;
          ferrisWheelPivot.add(rim);
          const innerRim = new THREE.Mesh(new THREE.TorusGeometry(ferrisRadius * 0.55, 0.11, 6, 24), fwSteelMat);
          innerRim.position.z = zOff;
          ferrisWheelPivot.add(innerRim);
        });
        const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 5.95, 12), fwGoldMat);
        axle.rotation.x = Math.PI / 2;
        ferrisWheelPivot.add(axle);

        const gondolaColors = [0xff7b9c, 0xffd166, 0x6be8ff, 0xa8e6cf, 0xc77dff, 0xff9f68, 0x80d8ff, 0xffb3c6];
        const wheelLights=ornamentSet();
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          const bx=Math.cos(ang)*ferrisRadius,by=Math.sin(ang)*ferrisRadius;
          const p=(k,z,rad=ferrisRadius)=>V(rad*Math.cos(k),rad*Math.sin(k),z);
          for(const z of [-1.42,1.42]){
            beam56(ferrisWheelPivot,V(0,0,z),p(ang,z),.085,cream);
            for(const sign of [-1,1])beam56(ferrisWheelPivot,p(ang,z,5.06),p(ang+sign*Math.PI/8,z),.045,fwGoldMat);
          }
          beam56(ferrisWheelPivot,V(bx,by,-1.45),V(bx,by,1.45),.095,fwGoldMat);
          for(let j=0;j<3;j++){
            const bulb=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),fwBulbMat);
            bulb.position.copy(p(ang+j*Math.PI/12,1.57));ferrisWheelPivot.add(bulb);wheelLights.push(bulb);
          }
          // V23.2: Tall Spacious Open-Window Panoramic 3D Gondola Cabin (Exact 2.65m Interior Height — Zero Head Clipping!)
          const gPivot = new THREE.Group();
          gPivot.position.set(bx, by, 0);
          const gMat = new THREE.MeshStandardMaterial({ color: gondolaColors[i], roughness: 0.52 });
          const gBenchMat = new THREE.MeshStandardMaterial({ color: 0x9c6239, map: woodGrainTex, roughness: 0.8 });
          const gFloor = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.14, 1.70), gBenchMat);
          gFloor.position.y = -2.68;
          gFloor.castShadow = true;
          gPivot.add(gFloor);
          // 4 hollow waist-high cabin walls (open panoramic view above!)
          [
            [0, -2.25, 0.80, 1.96, 0.72, 0.10],
            [0, -2.25, -0.80, 1.96, 0.72, 0.10],
            [0.93, -2.25, 0, 0.10, 0.72, 1.52],
            [-0.93, -2.25, 0, 0.10, 0.72, 1.52]
          ].forEach(([wx, wy, wz, sx, sy, sz]) => {
            const w = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), gMat);
            w.position.set(wx, wy, wz);
            w.castShadow = true;
            gPivot.add(w);
          });
          // Wooden bench seat + backrest inside the cabin
          const gSeat = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.11, 0.54), gBenchMat);
          gSeat.position.set(0, -2.24, -0.34);
          const gBack = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.46, 0.09), gBenchMat);
          gBack.position.set(0, -1.96, -0.62);
          gPivot.add(gSeat, gBack);
          // 4 slim tall window corner pillars + roof well above head & hat!
          [[-0.88, -0.74], [0.88, -0.74], [-0.88, 0.74], [0.88, 0.74]].forEach(([px, pz]) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 2.66, 5), fwSteelMat);
            post.position.set(px, -1.32, pz);
            gPivot.add(post);
          });
          const gRoof = new THREE.Mesh(new THREE.ConeGeometry(1.52, 0.56, 4), fwSteelMat);
          gRoof.rotation.y = Math.PI / 4;
          gRoof.position.y = 0.32;
          const gTrim = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.10, 1.76), gMat);
          gTrim.position.y = 0.04;
          const gLamp = new THREE.Mesh(new THREE.SphereGeometry(0.10, 6, 6), fwBulbMat);
          gLamp.position.y = -0.06;
          const gSeatAnchor = new THREE.Object3D();
          gSeatAnchor.position.set(0, -2.185, -0.24);
          for(const z of [-.81,.81])beam56(gPivot,V(-.98,-1.88,z),V(.98,-1.88,z),.048,fwGoldMat);
          gPivot.add(gRoof, gTrim, gLamp, gSeatAnchor);
          gPivot.userData.seatAnchor = gSeatAnchor;
          ferrisWheelPivot.add(gPivot);
          ferrisGondolas.push(gPivot);
        }
        for(const r of [.085,.095]){
          const spokes=ferrisWheelPivot.children.filter(o=>o.geometry?.type==='CylinderGeometry'&&o.geometry.parameters.radiusTop===r);
          const packed=new THREE.InstancedMesh(spokes[0].geometry,spokes[0].material,spokes.length);
          for(const [i,o] of spokes.entries()){
            o.updateMatrix();packed.setMatrixAt(i,o.matrix);ferrisWheelPivot.remove(o);
          }
          packed.geometry.computeBoundingSphere();
          packed.geometry.boundingSphere.center.set(0,0,0);
          packed.geometry.boundingSphere.radius=11;
          ferrisWheelPivot.add(packed);
        }
        ferrisGroup.add(ferrisWheelPivot);
        scene.add(ferrisGroup);
        {
          const addFerrisRail = (lx, lz, hx, hz) => {
            const cR = Math.cos(-0.35), sR = Math.sin(-0.35);
            const wx = ferrisX + lx * cR + lz * sR;
            const wz = ferrisZ - lx * sR + lz * cR;
            colliders.push({ type: 'box', x: wx, z: wz, hx, hz, rot: -0.35, minY: ferrisY - 1.5, maxY: ferrisY + 3.2, solidCam: false, tag: 'ferrisRail' });
          };
          // Back, Left, Right, and Front-Left / Front-Right railings (center staircase X in [-1.65, +1.65] stays open!)
          addFerrisRail(0, -4.95, 7.65, 0.28);
          addFerrisRail(-7.55, -0.75, 0.28, 4.35);
          addFerrisRail(7.55, -0.75, 0.28, 4.35);
          addFerrisRail(-4.65, 3.45, 2.90, 0.28);
          addFerrisRail(4.65, 3.45, 2.90, 0.28);
        }

        buildCrossing(crossings[1]);
        buildCrossing(crossings[2]);
        buildCrossing(crossings[3]);

          // Size each festive arch leg from the rendered ground up to a level crown.
          function archLeg(group,x,top,r,mat){
            const a=group.rotation.y,wx=group.position.x+x*Math.cos(a),wz=group.position.z-x*Math.sin(a);
            const low=treeGround(wx,wz)-.16,high=group.position.y+top;
            const leg=new THREE.Mesh(new THREE.CylinderGeometry(r*.8,r,high-low,8),mat);
            leg.position.set(x,(low+high)*.5-group.position.y,0);
            group.add(leg);
            colliders.push({x:wx,z:wz,r,minY:low,maxY:high,tag:'festival-post'});
          }
        // --- V24-2: Sunset Carnival Island (76, -34) — Entrance Arch & Market Stalls ---
        {
          const stallWood = new THREE.MeshStandardMaterial({ color: 0x9c6239, map: woodGrainTex, roughness: 0.84 });
          const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff5e4, roughness: 0.72 });
          const coralMat = new THREE.MeshStandardMaterial({ color: 0xff6b8b, roughness: 0.65 });
          const tealMat = new THREE.MeshStandardMaterial({ color: 0x4ecdc4, roughness: 0.65 });

          const archG = new THREE.Group();
          archG.position.set(97,treeGround(97,-37.5),-37.5);
          archG.rotation.y = Math.atan2(108 - 72, -42 - (-24));
          [-2.3, 2.3].forEach((sx) => {
            archLeg(archG,sx,4.18,.24,stallWood);
          });
          const archBeam = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.16, 8, 20, Math.PI), fwGoldMat);
          archBeam.position.set(0, 4.1, 0);
          archG.add(archBeam);
          for (let b = 0; b <= 6; b++) {
            const a = (b / 6) * Math.PI;
            const lb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), fwBulbMat);
            lb.position.set(Math.cos(a) * 2.3, 4.1 + Math.sin(a) * 2.3, 0.14);
            archG.add(lb);
          }
          for(const part of archG.children)registerVistaOccluder(part,false,.17);
          scene.add(archG);

          [[100,-50,.76,coralMat],[108.6,-28.6,-3.08,tealMat]].forEach(([sx, sz, rotY, awnMat]) => {
            const sy = getTerrainHeight(sx, sz);
            const sg = new THREE.Group();
            sg.position.set(sx, sy, sz);
            sg.rotation.y = rotY;
            const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.05, 1.5), stallWood);
            counter.position.y = 0.52;
            const awning = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.22, 2.0), awnMat);
            awning.position.set(0, 2.65, 0.1);
            awning.rotation.x = 0.16;
            const trim = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.14, 0.24), creamMat);
            trim.position.set(0, 2.48, 1.02);
            sg.add(counter, awning, trim);
            [[-1.45, -0.6], [1.45, -0.6], [-1.45, 0.6], [1.45, 0.6]].forEach(([px, pz]) => {
              const pMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.6, 6), stallWood);
              pMesh.position.set(px, 1.3, pz);
              sg.add(pMesh);
            });
            scene.add(sg);
            villageFixture('stall',sg,{width:3.5,height:3.14,depth:2,y:-.12});
            colliders.push({type:'box',x:sx,z:sz,hx:1.57,hz:.92,rot:rotY,h:3.05});
          });

          addScenicBench(118,-34,1.1,'市集觀海席');
          restSpots[restSpots.length-1].label='🪑 坐看夢想市集的海景';
        }

        // Oceanview lawn. Keep the view from the front gate to the porch open.
        {
          const fenceWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf7efe4, roughness: 0.78 });
          const homePosts=ornamentSet(),homeLights=ornamentSet();
          const homeLampMat = new THREE.MeshBasicMaterial({ color: 0xffe8a3 });
          const shaft=new THREE.CylinderGeometry(.08,.1,1,6),globe=new THREE.SphereGeometry(.13,6,6);
          const sideAngles=[44,62,122,140];
          for (let i = 0; i < 14; i++) {
            const a = (sideAngles[i-2] ?? i*360/14)*Math.PI/180;
            const px = -88 + Math.cos(a) * 20.5;
            const pz = 86 + Math.sin(a) * 20.5;
            if (Math.hypot(px + 70, pz - 71) < 5.5 || (px < -86 && pz < 73)) continue;
            const py=treeGround(px,pz),lightY=py+(i>=1 && i<=6 ? .60 : 1.32);
            const base=py-.14,cap=lightY-.07;
            const post = new THREE.Mesh(shaft,fenceWhiteMat);
            post.scale.y=cap-base;
            post.position.set(px,(base+cap)/2,pz);
            colliders.push({x:px,z:pz,r:.12,minY:base,maxY:lightY+.13,tag:'home-lamp'});
            const bulb = new THREE.Mesh(globe,homeLampMat);
            bulb.position.set(px,lightY,pz);
            registerVistaOccluder(post,false,.18);
            registerVistaOccluder(bulb,false,.18);
            scene.add(post, bulb);
            homePosts.push(post);homeLights.push(bulb);
          }

          const haG = new THREE.Group();
          haG.position.set(-72.0, getTerrainHeight(-72.0, 72.5), 72.5);
          haG.rotation.y = Math.atan2(-88 - (-52), 86 - 56);
          [-2.0, 2.0].forEach((sx) => {
            archLeg(haG,sx,3.46,.14,fenceWhiteMat);
          });
          const haTop = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.14, 7, 18, Math.PI), new THREE.MeshStandardMaterial({ color: 0xff9ec7, roughness: 0.7 }));
          haTop.position.set(0, 3.4, 0);
          haG.add(haTop);
          for(const part of haG.children)registerVistaOccluder(part,false,.17);
          scene.add(haG);
        }


        // --- 2. Harbor Village Overhead Festival String Lights & Colorful Pennants ---
        const festBulbMat = new THREE.MeshBasicMaterial({ color: 0xffe28a });
        const pennantColors = [0xff6b8b, 0xffd166, 0x6be8ff, 0x80ed99, 0xc77dff];
        const villageLights=ornamentSet(),flagSets=pennantColors.map(ornamentSet);
        const stringSpans = [
          [[-14,40],[8,32]],
          [[-5,31],[8,32]],
          [[-5,31],[-18,32]],
          [[-18,32],[-22,22]],
          [[8,32],[13.5,22.5]]
        ];
        // Shared endpoints are a single post, with clearance under the lowest pennant.
        const poles=new Map();
        const stringKey=p=>p.join(',');
        for(const [p,q] of stringSpans){
          const a=treeGround(...p),b=treeGround(...q);
          let height=4.4;
          for(let i=1;i<16;i++){
            const t=i/16;
            const y=treeGround(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t);
            height=Math.max(height,3.25+1.1*Math.sin(t*Math.PI)+y-a-(b-a)*t);
          }
          for(const r of [p,q])poles.set(stringKey(r),Math.max(height,poles.get(stringKey(r))||0));
        }
        for(const [key,h] of poles){
          const [x,z]=key.split(',').map(Number),y=treeGround(x,z);
          const post=registerVistaOccluder(new THREE.Mesh(new THREE.CylinderGeometry(.07,.11,h+.32,7),woodDarkMat),false,.14);
          post.position.set(x,y+h/2-.08,z);
          scene.add(post);
          colliders.push({x,z,r:.11,minY:y-.24,maxY:y+h+.08,tag:'light-post'});
        }
        stringSpans.forEach(([pA, pB]) => {
          const yA=treeGround(...pA)+poles.get(stringKey(pA));
          const yB=treeGround(...pB)+poles.get(stringKey(pB));
          const pts = [];
          for (let s = 0; s <= 8; s++) {
            const t = s / 8;
            const sag = Math.sin(t * Math.PI) * 1.1;
            const vx = pA[0] + (pB[0] - pA[0]) * t;
            const vy = yA + (yB - yA) * t - sag;
            const vz = pA[1] + (pB[1] - pA[1]) * t;
            pts.push(new THREE.Vector3(vx, vy, vz));
            if (s > 0 && s < 8) {
              const bulb = registerVistaOccluder(new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), festBulbMat), false, 0.12);
              bulb.position.set(vx, vy - 0.08, vz);
              scene.add(bulb);
              const flag = registerVistaOccluder(new THREE.Mesh(
                new THREE.ConeGeometry(0.18, 0.36, 3),
                new THREE.MeshBasicMaterial({ color: pennantColors[s % pennantColors.length] })
              ), false, 0.12);
              flag.rotation.x = Math.PI;
              flag.position.set(vx, vy - 0.24, vz);
              scene.add(flag);
              villageLights.push(bulb);flagSets[s % pennantColors.length].push(flag);
            }
          }
          const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
          const festLine = registerVistaOccluder(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x3b2c26 })), false, 0.10);
          scene.add(festLine);
        });
      }
const auroraUniforms = {
        uTime: { value: 0 },
        uOpacity: { value: 0.0 }
      };
const auroraGeo = new THREE.PlaneGeometry(460, 110, 48, 8);
const aPos = auroraGeo.attributes.position;
for (let i = 0; i < aPos.count; i++) {
        const ax = aPos.getX(i);
        aPos.setZ(i, Math.sin(ax * 0.018) * 32);
      }
const auroraMat = new THREE.ShaderMaterial({
        uniforms: auroraUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            float wave1 = sin(vUv.x * 14.0 + uTime * 0.65) * 0.5 + 0.5;
            float wave2 = sin(vUv.x * 23.0 - uTime * 0.42 + vUv.y * 3.0) * 0.5 + 0.5;
            float curtain = pow(wave1 * 0.6 + wave2 * 0.4, 1.6);
            float vFade = smoothstep(0.0, 0.28, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
            float hFade = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));
            vec3 colA = vec3(0.22, 0.96, 0.72);
            vec3 colB = vec3(0.56, 0.36, 0.98);
            vec3 col = mix(colA, colB, vUv.y * 0.85 + sin(vUv.x * 6.0 + uTime * 0.3) * 0.15);
            float alpha = curtain * vFade * hFade * uOpacity;
            gl_FragColor = vec4(col, alpha);
          }
        `
      });
const auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
auroraMesh.position.set(0, 142, -210);
scene.add(auroraMesh);
const skyBalloons = [];
{
        const sbCols = [0xff8fab, 0xffd166, 0x6be8ff, 0xc77dff];
        const sbCream = new THREE.MeshStandardMaterial({ color: 0xfff5e4, roughness: 0.8 });
        for (let i = 0; i < 4; i++) {
          const g = new THREE.Group();
          const env = new THREE.Mesh(new THREE.SphereGeometry(3.2, 12, 10), new THREE.MeshStandardMaterial({ color: sbCols[i], roughness: 0.75 }));
          env.scale.set(1, 1.2, 1);
          const band = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.28, 6, 18), sbCream);
          band.rotation.x = Math.PI / 2;
          const bsk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 1.1), new THREE.MeshStandardMaterial({ color: 0x8f5b37 }));
          bsk.position.y = -4.8;
          g.add(env, band, bsk);
          scene.add(g);
          skyBalloons.push({ group: g, radius: 115 + i * 32, height: 54 + i * 11, speed: 0.045 + i * 0.012, phase: i * 1.6 });
        }

        // --- V24-4: Rideable Scenic Sunset Coastal Train (Elevated Wooden Trestle Loop + Hollow Panoramic Carriage) ---
        // Approach each station from the water side. The northern arc stays
        // beyond the launch deck, the western arc outside the blossom grove.
        const trainWaypointsRaw = [
          [8,55],[25,54],[48,64],[80,22],[94,-30],[82,-64],
          [38,-92],[8,-114],[-30,-103],[-68,-44],[-102,14],
          [-78,74],[-48,102],[-14,72]
        ];
        const rawCurve=new THREE.CatmullRomCurve3(
          trainWaypointsRaw.map(([x,z])=>new THREE.Vector3(x,0,z)),true,'catmullrom',.45
        );
        rawCurve.arcLengthDivisions=960;
        // Sample the actual triangulated surface across the full tie width.
        // Include navigable structures, sleeper depth and interpolation margin.
        const denseCount=320,densePts=[];
        for(let i=0;i<denseCount;i++){
          const t=i/denseCount,p=rawCurve.getPointAt(t),dir=rawCurve.getTangentAt(t);
          // Keep open water under the loop clear of the sailboat's mast.
          p.y=WATER_LEVEL+7.15;
          for(const a of [-1.12,0,1.12]){
            const x=p.x+a*dir.z,z=p.z-a*dir.x;
            p.y=Math.max(p.y,getWalkableHeight(x,z)+3.0);
          }
          densePts.push(p);
        }
        IslandRail.platforms(densePts);
        // Propagate high points in both directions around the closed line
        // before smoothing. Never average a crest down into the hillside.
        const grade=.27*rawCurve.getLength()/denseCount;
        for(const dir of [1,-1]){
          for(let i=0;i<denseCount*2;i++){
            const k=(denseCount*2+i*dir)%denseCount;
            const prev=densePts[(k-dir+denseCount)%denseCount];
            densePts[k].y=Math.max(densePts[k].y,prev.y-grade);
          }
        }
        // Round sharp changes in pitch over several wheelbases. Spread each
        // crest across both approaches. The quadratic envelope limits wheel
        // lift at a change of grade without sacrificing boat clearance.
        const heights=densePts.map((p,i)=>{
          let y=p.y;
          for(let j=-90;j<=90;j++)y=Math.max(y,densePts[(i+j+denseCount)%denseCount].y-.003*j*j);
          return y;
        });
        for(let pass=0;pass<5;pass++){
          densePts.forEach((p,i)=>p.y=(heights[(i+denseCount-1)%denseCount]+
            2*heights[i]+heights[(i+1)%denseCount])*.25);
          densePts.forEach((p,i)=>heights[i]=p.y);
        }
        const trainCurve=new THREE.CatmullRomCurve3(densePts,true,'catmullrom',.5);
        trainCurve.arcLengthDivisions=1280;
        window.__trainCurve=trainCurve;

        const trackWoodMat = new THREE.MeshStandardMaterial({ color: 0x7c4f2d, map: woodGrainTex, roughness: 0.86 });
        buildIslandRailway(trainCurve);
        const trLampMat = new THREE.MeshBasicMaterial({ color: 0xffe999 });
        const trainEngine = new THREE.Group();
        const trRedMat = new THREE.MeshStandardMaterial({ color: 0xd94b4b, roughness: 0.89 });
        trRedMat.onBeforeCompile=propTone;
        const trCreamMat = new THREE.MeshStandardMaterial({ color: 0xfff3de, roughness: 0.89 });
        trCreamMat.onBeforeCompile=propTone;
        const trBrassMat = new THREE.MeshStandardMaterial({ color: 0xffc857, metalness: 0.10, roughness: 0.89 });
        trBrassMat.onBeforeCompile=propTone;
        const trDarkMat = new THREE.MeshStandardMaterial({ color: 0x2c303a, roughness: 0.89 });
        trDarkMat.onBeforeCompile=propTone;
        {
          const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.36, 5.4), trDarkMat);
          chassis.position.y = 0.81;
          const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 3.38, 12), trRedMat);
          boiler.rotation.x = Math.PI * 0.5;
          boiler.position.set(0, 1.7, 0.92);
          const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.95, 8), trDarkMat);
          chimney.position.set(0, 2.88, 1.93);
          const brassBand = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.14, 8), trBrassMat);
          brassBand.position.set(0, 3.34, 1.93);
          const cab = new THREE.Mesh(new THREE.BoxGeometry(1.92, 2.26, 1.78), trCreamMat);
          cab.position.set(0, 2.08, -1.61);
          const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(2.17, 0.18, 2.04), trRedMat);
          cabRoof.position.set(0, 3.25, -1.61);
          const headlight = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), trLampMat);
          headlight.position.set(0, 2.43, 2.51);
          trainEngine.add(chassis, boiler, chimney, brassBand, cab, cabRoof, headlight);
          [-0.95, 0.95].forEach((wx) => {
            [-1.54, -.2, 1.14].forEach((wz) => {
              const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.14, 18), trBrassMat);
              wh.rotation.z = Math.PI * 0.5;
              wh.position.set(wx, 0.49, wz);
              trainEngine.add(wh);
            });
          });
          scene.add(trainEngine);
        }

        const trainCarriage = new THREE.Group();
        {
          const cFloor = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.22, 4.6), trackWoodMat);
          cFloor.position.y = 0.67;
          for(const z of [-2.23,2.23]){
            const buffer=new THREE.Mesh(new THREE.BoxGeometry(2.05,.23,.24),trDarkMat);
            buffer.position.set(0,.815,z);
            trainCarriage.add(buffer);
          }
          trainCarriage.add(cFloor);
          [
            [0, 1.18, 2.11, 1.98, 0.72, 0.12],
            [0, 1.18, -2.11, 1.98, 0.72, 0.12],
            [0.93, 1.18, 0, 0.12, 0.72, 4.10],
            [-0.93, 1.18, 0, 0.12, 0.72, 4.10]
          ].forEach(([wx, wy, wz, sx, sy, sz]) => {
            const w = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), trCreamMat);
            w.position.set(wx, wy, wz);
            trainCarriage.add(w);
          });
          const cSeat = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.12, 0.56), trackWoodMat);
          cSeat.position.set(0, 1.071, -0.48);
          const cBack = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.48, 0.10), trackWoodMat);
          cBack.position.set(0, 1.37, -0.73);
          trainCarriage.add(cSeat, cBack);
          [[-0.88, -1.64], [0.88, -1.64], [-0.88, 1.64], [0.88, 1.64]].forEach(([px, pz]) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.62, 6), trBrassMat);
            post.position.set(px, 2.08, pz);
            trainCarriage.add(post);
          });
          const cRoof = new THREE.Mesh(new THREE.BoxGeometry(2.27, 0.16, 4.5), trRedMat);
          cRoof.position.y = 3.44;
          const cLamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), trLampMat);
          cLamp.position.set(0, 3.29, 0.45);
          const trainSeatAnchor = new THREE.Object3D();
          trainSeatAnchor.position.set(0, 1.223, -0.42);
          trainCarriage.add(cRoof, cLamp, trainSeatAnchor);
          trainCarriage.userData.seatAnchor = trainSeatAnchor;
          [-0.95, 0.95].forEach((wx) => {
            [-1.46, 1.46].forEach((wz) => {
              const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.12, 18), trBrassMat);
              wh.rotation.z = Math.PI * 0.5;
              wh.position.set(wx, 0.41, wz);
              trainCarriage.add(wh);
            });
          });
          scene.add(trainCarriage);
        }
        window.__trainEngine = trainEngine;
        window.__trainCarriage = trainCarriage;
        IslandRail.init(trainCurve,trainEngine,trainCarriage);

      }
{
        const fx = 19, fz = 57;
        const fy = getTerrainHeight(fx, fz);
        const fg = new THREE.Group();
        fg.position.set(fx, fy, fz);
        const stoneRingMat = new THREE.MeshStandardMaterial({ color: 0x6c6662, roughness: 0.92 });
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), stoneRingMat);
          st.position.set(Math.cos(a) * 0.72, 0.12, Math.sin(a) * 0.72);
          fg.add(st);
        }
        [0.4, -0.4, 1.2].forEach((r) => {
          const log = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.1, 6), farmWoodMat);
          log.rotation.z = Math.PI / 2;
          log.rotation.y = r;
          log.position.y = 0.16;
          fg.add(log);
        });
        campfireFlame = new THREE.Mesh(
          new THREE.ConeGeometry(0.36, 0.95, 7),
          new THREE.MeshBasicMaterial({ color: 0xffa838 })
        );
        campfireFlame.position.y = 0.58;
        campfireHalo = new THREE.Sprite(new THREE.SpriteMaterial({
          map: softGlowTex, color: 0xff9d3b, transparent: true, opacity: 0.65,
          depthWrite: false, blending: THREE.AdditiveBlending
        }));
        campfireHalo.position.y = 0.75;
        campfireHalo.scale.set(4.5, 4.5, 1);
        const logSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 2.2, 8), farmWoodMat);
        logSeat.rotation.z = Math.PI / 2;
        logSeat.position.set(0, 0.24, 2.05);
        logSeat.castShadow = true;
        fg.add(campfireFlame, campfireHalo, logSeat);
        scene.add(fg);
        colliders.push({x:fx,z:fz,r:.95,minY:fy-.3,maxY:fy+1.15,tag:'beach-fire'},
          {type:'box',x:fx,z:fz+2.05,hx:1.10,hz:.25,minY:fy-.22,maxY:fy+.50,tag:'beach-log'});
        restSpots.push({ name: '珊瑚沙灘營火', x: fx, y: fy + 0.42, z: fz + 2.05, facing: Math.PI, label: '🔥 圍著營火看夕陽' });
      }
const turtles = [];
const turtleShellMat = new THREE.MeshStandardMaterial({ color: 0x3b6e4c, map: stoneBrickTex, roughness: 0.72 });
const turtleSkinMat = new THREE.MeshStandardMaterial({ color: 0x769e66, roughness: 0.8 });
[[24, 65], [29, 71]].forEach(([tx, tz]) => {
        const tg = new THREE.Group();
        const shell = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), turtleShellMat);
        shell.scale.set(1.0, 0.65, 1.25);
        shell.position.y = 0.14;
        shell.castShadow = true;
        const headG = new THREE.Group();
        headG.position.set(0, 0.24, 0.72);
        const tHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), turtleSkinMat);
        tHead.scale.set(0.95, 0.85, 1.25);
        addEyePair(headG, 0.11, 0.05, 0.12, 0.036);
        headG.add(tHead);

        const flippers = [];
        [[-0.5, 0.36], [0.5, 0.36], [-0.42, -0.4], [0.42, -0.4]].forEach(([fx, fz], fi) => {
          const fg = new THREE.Group();
          fg.position.set(fx, 0.14, fz);
          const fl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 5), turtleSkinMat);
          fl.scale.set(fi < 2 ? 1.8 : 1.2, 0.28, 0.85);
          fl.position.x = fx < 0 ? -0.15 : 0.15;
          fg.add(fl);
          tg.add(fg);
          flippers.push(fg);
        });
        tg.add(shell, headG);
        tg.position.set(tx, getTerrainHeight(tx, tz), tz);
        scene.add(tg);
        turtles.push({
          group: tg,
          head: headG,
          flippers,
          x: tx,
          z: tz,
          homeX: tx,
          homeZ: tz,
          yaw: Math.random() * Math.PI * 2,
          wanderTimer: 2 + Math.random() * 2,
          befriended: false,
          happyTimer: 0
        });
      });
const butterflies = [];
const bfColors = [0xffa73b, 0x70d6ff, 0xffe066, 0xd49eff];
for (let i = 0; i < 10; i++) {
        const {mesh:bg,update}=islandJoints.butterfly(null,bfColors[i % bfColors.length],.93,1);
        const bx = (Math.random() - 0.5) * 28;
        const bz = 6 + Math.random() * 22;
        const by = Math.max(2.0, getTerrainHeight(bx, bz)) + 1.1;
        bg.position.set(bx, by, bz);
        scene.add(bg);
        butterflies.push({
          group: bg,
          update,
          homeX: bx,
          homeZ: bz,
          x: bx,
          y: by,
          z: bz,
          phase: Math.random() * Math.PI * 2
        });
      }
const dolphins = [];
const dolphinMat = new THREE.MeshStandardMaterial({ color: 0x5684b0, roughness: 0.28, metalness: 0.22 });
const dolphinBellyMat = new THREE.MeshStandardMaterial({ color: 0xd9e8f5, roughness: 0.35 });
for (let i = 0; i < 2; i++) {
        const dg = new THREE.Group();
        const torso = new THREE.Mesh(new THREE.SphereGeometry(0.30, 12, 10), dolphinMat);
        torso.scale.set(0.88, 0.92, 2.8);
        const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), dolphinBellyMat);
        belly.scale.set(0.75, 0.6, 2.2);
        belly.position.set(0, -0.12, 0.08);
        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.48, 8), dolphinMat);
        beak.rotation.x = Math.PI / 2;
        beak.position.set(0, -0.04, 0.95);
        const dFin = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 5), dolphinMat);
        dFin.position.set(0, 0.34, -0.05);
        dFin.rotation.x = -0.45;
        const tailPivot = new THREE.Group();
        tailPivot.position.set(0, 0, -0.78);
        const tailStem = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 8), dolphinMat);
        tailStem.rotation.x = -Math.PI / 2;
        tailStem.position.z = -0.25;
        const fluke = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6), dolphinMat);
        fluke.scale.set(1.65, 0.16, 0.65);
        fluke.position.z = -0.58;
        tailPivot.add(tailStem, fluke);
        dg.add(torso, belly, beak, dFin, tailPivot);
        scene.add(dg);
        dolphins.push({
          group: dg,
          tail: tailPivot,
          cx: 40,
          cz: 44,
          radius: 3.9 + i * 1.1,
          phase: i * .95,
          wasAbove: false
        });
      }
const cineOrbs = [];
const cineOrbGeo = new THREE.SphereGeometry(0.34, 10, 10);
const cineOrbMat = new THREE.MeshBasicMaterial({ color: 0xffe885 });
for (let i = 0; i < TOTAL_SHARDS; i++) {
        const orb = new THREE.Mesh(cineOrbGeo, cineOrbMat);
        orb.visible = false;
        scene.add(orb);
        cineOrbs.push(orb);
      }
const loreTablets = [
        {
          x: -4.5, z: 24.5,
          title: '花海石碑 • 夕陽的約定',
          text: '每當黃昏降臨，七道太陽餘暉會化作碎片散落小島。唯有走遍山海的旅人，能替燈塔重新點燃守夜之火。'
        },
        {
          x: -23, z: -11.7,
          title: '風車山丘 • 守望之風',
          text: '老風車在西岸轉動了數十年，據說順著海風從這裡張開滑翔翼，就能望見遠方帆船歸港的航道。'
        },
        {
          x: 7.2, z: -25.0,
          title: '燈塔岬角 • 星空引路人',
          text: '當最後一塊碎片歸位，燈塔的光束將劃破夜空，為迷航於無盡海面上的船隻指引回家的方向。'
        },
        {
          x: -66.8, z: 11.5,
          title: '花樹古遺跡 • 黃昏日晷',
          text: '古島民在西岸花樹間立起日晷與石柱，每當粉紅花瓣隨晚風紛飛，石燈籠便會替旅人照亮通往落日的道路。'
        },
        {
          x: 139, z: 21,
          title: '沉船秘境 • 海風的記憶',
          text: '穿過東岸的巨大海蝕拱門，便能看見擱淺於白沙上的古老木船。潮汐日復一日替它帶回遠方海域的貝殼與星光。'
        },
        {
          x: -142, z: 128,
          title: '溫泉火山島 • 地熱之湯',
          text: '西南外海的火山岩間湧出終年溫暖的碧綠泉水，據說遠航歸來的旅人泡進池中，便能聽見海底潮汐的脈動。'
        },
        {
          x: -147.2, z: -124.7,
          title: '風車花田島 • 四季花海',
          text: '西北高台的紅頂風車日夜迎著海風轉動，守護著一整片在夕陽下如地毯般鋪開的鬱金香與薰衣草花田。'
        },
        {
          x: 147.5, z: -133,
          title: '星光水晶洞 • 群星的回聲',
          text: '每當夜幕低垂，東北洞窟中的紫藍晶簇便會映出銀河倒影，與遠方巡游的大鯨彼此呼應。'
        },
        {
          x: -19.5, z: 163,
          title: '水上茶屋 • 浮燈之約',
          text: '點起一盞紙天燈送入黃昏微風，再啜飲一口桂花海風茶——這座南灣茶亭永遠替旅人留著位子。'
        },
        {
          x: 135, z: 137,
          title: '發光水母灣 • 潮汐幻境',
          text: '東南礁石的沉沒石門間，每逢晚風吹拂便會升起十二隻發光水母，像把海底星空搬到了海面之上。'
        }
      ];
const tabletMat = new THREE.MeshStandardMaterial({ color: 0x8e8999, roughness: 0.88, flatShading: true });
const runeMat = new THREE.MeshBasicMaterial({ color: 0xffd57e });
loreTablets.forEach((lt) => {
        const {low,high}=plotLevels(lt.x,lt.z,.58,.31);
        const ty=high;
        const tg = new THREE.Group();
        tg.position.set(lt.x, ty, lt.z);
        const footH=high-low+.34;
        const foot=new THREE.Mesh(new THREE.BoxGeometry(1.16,footH,.62),vStoneMat);
        foot.position.y=.16-footH/2;
        const slab=new THREE.Mesh(new THREE.BoxGeometry(.95,1.45,.38),tabletMat);
        slab.position.y=.85;
        slab.castShadow = true;
        const rune = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), runeMat);
        rune.position.set(0, 1.15, 0.2);
        tg.add(foot,slab,rune);
        for(const part of [foot,slab,rune])registerVistaOccluder(part,false,.17);
        colliders.push({type:'box',tag:'lore-tablet',x:lt.x,z:lt.z,hx:.58,hz:.31,
          minY:low-.18,maxY:ty+1.575});
        scene.add(tg);
      });
const shards = [];
const shardGeo = new THREE.OctahedronGeometry(0.65, 0);
const shardRingGeo = new THREE.TorusGeometry(0.95, 0.055, 8, 24);
const pillarGeo = new THREE.CylinderGeometry(0.14, 0.35, 16, 8, 1, true);
function buildShards() {
        shards.forEach((s) => scene.remove(s.group));
        shards.length = 0;

        SHARD_LOCATIONS.forEach((loc, idx) => {
          const groundY = loc.absY !== undefined ? (loc.absY - loc.yOffset) : Math.max(WATER_LEVEL + 0.5, getWalkableHeight(loc.x, loc.z));
          const g = new THREE.Group();
          g.position.set(loc.x, groundY + loc.yOffset, loc.z);

          const crystal = new THREE.Mesh(
            shardGeo,
            new THREE.MeshStandardMaterial({
              color: 0xffe47a,
              emissive: 0xffa62b,
              emissiveIntensity: 0.9,
              roughness: 0.15,
              metalness: 0.2
            })
          );
          const ring = new THREE.Mesh(
            shardRingGeo,
            new THREE.MeshBasicMaterial({ color: 0xfff0b3, transparent: true, opacity: 0.78 })
          );
          const pillarMat = new THREE.ShaderMaterial({
            uniforms: { uAlpha: { value: 1.0 } },
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            vertexShader: `
              varying vec2 vUv;
              void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }
            `,
            fragmentShader: `
              uniform float uAlpha;
              varying vec2 vUv;
              void main() {
                float fade = smoothstep(0.0, 0.14, vUv.y) * pow(1.0 - vUv.y, 1.9);
                gl_FragColor = vec4(1.0, 0.84, 0.42, fade * 0.24 * uAlpha);
              }
            `
          });
          const pillar = new THREE.Mesh(pillarGeo, pillarMat);
          pillar.position.y = 7.5;

          const shardHalo = new THREE.Sprite(new THREE.SpriteMaterial({
            map: softGlowTex,
            color: 0xffcf5c,
            transparent: true,
            opacity: 0.78,
            depthWrite: false,
            blending: THREE.AdditiveBlending
          }));
          shardHalo.scale.setScalar(3.4);
          g.add(crystal, ring, pillar, shardHalo);
          scene.add(g);

          shards.push({
            id: idx,
            name: loc.name,
            x: loc.x,
            z: loc.z,
            baseY: groundY + loc.yOffset,
            collected: false,
            group: g,
            crystal,
            ring,
            pillarMat
          });
        });
      }
