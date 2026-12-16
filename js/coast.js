'use strict';
buildCrossing(crossings[0]);
const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x54814b, roughness: 0.88, side: THREE.DoubleSide });
const palmSites=[];
function trackPalm(pg,px,pz,s,kind){
        const body={x:px,z:pz,r:.47*s,h:4.6*s};
        colliders.push(body);
        palmSites.push({pg,px,pz,s,kind,body});
      }
function loadPalms(){
        if(!THREE.GLTFLoader)return;
        const loader=new THREE.GLTFLoader();
        for(const k of ['a','b']){
          loadGlbSmart(loader,'palm-'+k+'.glb',asset=>{
            const src=asset.scene.getObjectByProperty('isMesh',true);
            if(!src||!src.material.map)return;
            const geo=src.geometry.clone();
            geo.computeBoundingBox();
            const bottom=geo.boundingBox.min.y,unit=geo.boundingBox.max.y-bottom;
            if(!(unit>0))return;
            const bent=k==='b';
            geo.translate(-(bent?.302:.002)*unit,0,-(bent?.033:.014)*unit);
            for(const {pg,px,pz,s,kind,body} of palmSites){
              if(kind!==k)continue;
              const height=bent?5.42:6.45,h=height*s;
              const y=treeGround(px,pz);
              const dx=treeGround(px+1,pz)-treeGround(px-1,pz);
              const dz=treeGround(px,pz+1)-treeGround(px,pz-1);
              // The curved trunk extends along local -X. Point this side downhill.
              const angle=bent?Math.atan2(-dz,dx):Math.atan2(dz,-dx)+.38;
              pg.rotation.y=angle;
              pg.position.y=y-h*(bent?.041:.029);
              const tree=src.clone();
              tree.geometry=geo;
              tree.scale.setScalar(height/unit);
              tree.position.set(0,-bottom*height/unit,0);
              fitPineBase(tree,pg,unit,bottom,h,0);
              tree.name='IslandPalm-'+k;
              tree.castShadow=tree.receiveShadow=true;
              for(const old of pg.children.slice()){
                for(const list of [vistaOccluders,vistaTreeOccluders]){
                  const i=list.indexOf(old);
                  if(i>=0)list.splice(i,1);
                }
                pg.remove(old);
                old.geometry.dispose();
                if(old.userData._vIsTree)old.material.dispose();
              }
              pg.add(registerVistaOccluder(tree,true,.18));
              tree.material.onBeforeCompile=palmTone;
              tree.material.roughness=1;
              tree.material.side=THREE.DoubleSide;batchFar('palm'+k,tree);
              body.minY=y-.85;body.maxY=pg.position.y+h*(bent?.23:.25);
              body.r=h*(bent?.09:.063);
              const sections=bent?[[.17,.255,-.065,.083],[.235,.32,-.134,.074],[.30,.39,-.199,.068],[.38,.57,-.257,.061]]:
                [[.18,.34,.042,.048],[.32,.69,.069,.049]];
              for(const [lo,hi,x,r] of sections){
                colliders.push({x:px+x*h*Math.cos(angle),z:pz-x*h*Math.sin(angle),r:r*h,
                  minY:pg.position.y+lo*h,maxY:pg.position.y+hi*h});
              }
            }
          },undefined,()=>console.warn('Keeping original palm',k));
        }
      }
function addPalmTree(px, pz, scale) {
        const py = treeGround(px, pz);
        if (py < 0.8) return;
        shadeRoot(px,pz,1.65*scale);
        const pg = new THREE.Group();
        pg.position.set(px, py - 0.4, pz);
        pg.rotation.y = Math.random() * Math.PI * 2;
        pg.scale.setScalar(scale);
        let cx = 0, cy = 0;
        for (let s = 0; s < 6; s++) {
          const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.16 - s * 0.014, 0.2 - s * 0.014, 1.05, 6), trunkMat);
          seg.position.set(cx, cy + 0.48, 0);
          seg.rotation.z = -0.09 * s;
          seg.castShadow = true;
          pg.add(seg);
          cx += Math.sin(0.09 * s) * 0.85;
          cy += Math.cos(0.09 * s) * 0.88;
        }
        palmCrown(pg,cx,cy,2.55);
        scene.add(pg);
        trackPalm(pg,px,pz,scale,px===33||px===15?'b':'a');
      }
[[19, 64, 1.15], [29, 65, 1.05], [22, 74, 1.25], [33, 73, 1.0], [15, 70, 0.95]].forEach(([x, z, s]) => addPalmTree(x, z, s));
const poolY = cascadePool.y;
const waterfallUniforms = { uTime: { value: 0 } };
function buildCurvedCascadeGeo(wTop, wBot, segsX, segsY, zPush) {
        const geo = new THREE.BufferGeometry();
        const verts = [];
        const uvs = [];
        const indices = [];
        const topY = 24.75, botY = poolY - 0.25;
        const topZ = -64.15 + zPush, botZ = cascadePool.z - .9 + zPush;
        for (let iy = 0; iy <= segsY; iy++) {
          const t = iy / segsY; // 0 = top crest, 1 = bottom plunge
          // Natural parabolic gravity arc: starts gently out from cliff lip, drops steeper into pool
          const y = topY - (topY - botY) * (t * t * 0.62 + t * 0.38);
          const z = topZ + (botZ - topZ) * Math.pow(t, 0.72);
          const halfW = (wTop + (wBot - wTop) * Math.pow(t, 0.85)) * 0.5;
          for (let ix = 0; ix <= segsX; ix++) {
            const u = ix / segsX;
            const nx = (u - 0.5) * 2.0;
            const x = cascadePool.x + nx * halfW;
            // Subtle 3D cylindrical fullness + rock-split furrow
            const bulgeZ = (1.0 - nx * nx) * 0.55 + Math.sin(u * Math.PI * 3.0) * 0.12 * t;
            verts.push(x, y, z + bulgeZ);
            uvs.push(u, 1.0 - t);
          }
        }
        for (let iy = 0; iy < segsY; iy++) {
          for (let ix = 0; ix < segsX; ix++) {
            const a = iy * (segsX + 1) + ix;
            const b = a + 1;
            const c = a + (segsX + 1);
            const d = c + 1;
            indices.push(a, c, b, b, c, d);
          }
        }
        geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        return geo;
      }
const wfVertexShader = `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `;
const wfNoiseChunk = `
        uniform float uVisibility;
        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }
        float wfFbm(vec2 p) {
          float v = 0.0;
          v += 0.55 * vnoise(p);
          v += 0.30 * vnoise(p * 2.13 + vec2(3.1, 1.7));
          v += 0.15 * vnoise(p * 4.37 + vec2(1.4, 5.2));
          return v;
        }
      `;
const waterfallMat = new THREE.ShaderMaterial({
        uniforms: waterfallUniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: wfVertexShader,
        fragmentShader: `
          uniform float uTime;
          varying vec2 vUv;
          ${wfNoiseChunk}
          void main() {
            float drop = 1.0 - vUv.y;
            vec2 flowUv = vec2(vUv.x * 5.2, vUv.y * 2.4 + uTime * 0.92);
            float n1 = wfFbm(flowUv);
            float n2 = wfFbm(vec2(vUv.x * 11.5, vUv.y * 4.2 + uTime * 1.65));
            float foam = smoothstep(0.46, 0.82, n1 * 0.55 + n2 * 0.58 + drop * 0.16);
            // Organic feathered side edges (no straight rectangular box edge!)
            float edgeWarp = (n1 - 0.5) * 0.22;
            float edgeFade = smoothstep(0.02, 0.24, vUv.x + edgeWarp) * (1.0 - smoothstep(0.76, 0.98, vUv.x + edgeWarp));
            float topFade = 1.0 - smoothstep(0.96, 1.0, vUv.y);
            float botFade = smoothstep(0.0, 0.05, vUv.y);
            vec3 deepCol = vec3(0.18, 0.48, 0.58);
            vec3 midCol = vec3(0.46, 0.74, 0.80);
            vec3 sunsetFoam = vec3(0.99, 0.95, 0.90);
            vec3 col = mix(deepCol, midCol, n1);
            col = mix(col, sunsetFoam, foam);
            // Warm golden-rose sunset rim shimmer near the crest and mist base
            col += vec3(0.16, 0.08, 0.04) * (pow(1.0 - drop, 2.0) * 0.6 + pow(drop, 2.5) * 0.5);
            float alpha = edgeFade * topFade * botFade * (0.68 + foam * 0.24);
            if (alpha < 0.02) discard;
            gl_FragColor = vec4(col, alpha * uVisibility);
          }
        `
      });
const waterfallMesh = new THREE.Mesh(buildCurvedCascadeGeo(2.5, 4.4, 14, 18, 0.0), waterfallMat);
scene.add(waterfallMesh);
const waterfallVeilMat = new THREE.ShaderMaterial({
        uniforms: waterfallUniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: wfVertexShader,
        fragmentShader: `
          uniform float uTime;
          varying vec2 vUv;
          ${wfNoiseChunk}
          void main() {
            float drop = 1.0 - vUv.y;
            float n = wfFbm(vec2(vUv.x * 9.0, vUv.y * 3.6 + uTime * 1.45));
            float wisp = smoothstep(0.56, 0.86, n + drop * 0.12);
            float edgeFade = smoothstep(0.05, 0.28, vUv.x) * (1.0 - smoothstep(0.72, 0.95, vUv.x));
            float vFade = (1.0 - smoothstep(0.82, 1.0, vUv.y)) * smoothstep(0.0, 0.18, vUv.y);
            vec3 col = mix(vec3(0.95, 0.97, 0.99), vec3(1.0, 0.92, 0.84), 0.32);
            float alpha = wisp * edgeFade * vFade * 0.58;
            if (alpha < 0.02) discard;
            gl_FragColor = vec4(col, alpha * uVisibility);
          }
        `
      });
const waterfallVeil = new THREE.Mesh(buildCurvedCascadeGeo(2.9, 5.1, 12, 16, 0.34), waterfallVeilMat);
scene.add(waterfallVeil);
// The camera can look through the cascade from either side. Keep both
// sheets on the shared flow clock while fading each sightline independently.
for(const sheet of [waterfallMesh,waterfallVeil]){
  registerVistaOccluder(sheet,false,.18);
  sheet.material.uniforms.uTime=waterfallUniforms.uTime;
  sheet.material.uniforms.uVisibility={value:1};
  sheet.onBeforeRender=()=>{sheet.material.uniforms.uVisibility.value=sheet.material.opacity};
}
const gorgeRockMat = new THREE.MeshStandardMaterial({
        color: 0x5c5856,
        map: terrainDetailTex,
        bumpMap: terrainDetailTex,
        bumpScale: 0.09,
        roughness: 0.92
      });
const gorgeMossMat = new THREE.MeshStandardMaterial({ color: 0x6b9244, roughness: 0.88 });
const poolEdge=new THREE.Group();
scene.add(poolEdge);
const gorgeRocks = [
        // The spring emerges through the lip, clear of the launch frame.
        [-7.65, 24.02, -63.7, 1.5, 1.55, 1.5], [-3.35, 24.15, -63.6, 1.55, 1.3, 1.55],
        [-5.5, 23.85, -63.8, 1.64, 1.24, 1.5],
        [-8.2, 22.15, -61.45, 1.64, 2.06, 1.68], [-2.8, 22.1, -61.4, 1.66, 1.88, 1.64],
        [-8.75, 20.52, -59.2, 1.56, 1.85, 1.54], [-2.25, 20.49, -59.35, 1.7, 1.73, 1.63],
        // Plunge pool shoreline rocks
        [-9.2, poolY + 0.1, -56.6, 1.6, 1.0, 1.5], [-1.9, poolY + 0.05, -56.8, 1.5, 0.95, 1.4],
        [-7.8, poolY - 0.05, -53.3, 1.3, 0.75, 1.2], [-3.1, poolY - 0.05, -53.2, 1.4, 0.8, 1.2]
      ];
gorgeRocks.forEach(([rx, ry, rz, sx, sy, sz], idx) => {
        const rg = new THREE.Group();
        rg.position.set(rx, ry, rz);
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 1), gorgeRockMat);
        rock.scale.set(sx, sy, sz);
        rock.rotation.y = idx * 1.1;
        rock.castShadow = true;
        rock.receiveShadow = true;
        rg.add(rock);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.88, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.45), gorgeMossMat);
        cap.scale.set(sx * 0.98, sy * 0.62, sz * 0.98);
        cap.position.y = sy * 0.42;
        cap.rotation.y = rock.rotation.y;
        cap.receiveShadow = true;
        rg.add(cap);
        if(idx>=7){
          // The first seven pieces shape the waterfall cliff itself.
          rg.userData.poolStone='d';
          rg.userData.extent=new THREE.Vector3(2*sx,1.9*sy,2*sz);
          poolEdge.add(rg);
        }else{
          registerVistaOccluder(rock,false,.18);
          registerVistaOccluder(cap,false,.18);
          scene.add(rg);
        }
        colliders.push({tag:'gorge-rock',x:rx,z:rz,r:Math.max(sx,sz)*.97,
          minY:ry-sy,maxY:ry+sy*.98,solidCam:false});
      });
const splashPoolMat = new THREE.ShaderMaterial({
        uniforms: waterfallUniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: wfVertexShader,
        fragmentShader: `
          uniform float uTime;
          varying vec2 vUv;
          ${wfNoiseChunk}
          void main() {
            vec2 p = (vUv - 0.5) * 2.0;
            float r = length(p);
            if (r > 1.0) discard;
            // Rotating the disk by -PI/2 maps positive UV.y toward the cliff.
            float imp = length(p - vec2(0.0, 0.13));
            float ripple = sin(imp * 18.0 - uTime * 4.2) * 0.5 + 0.5;
            float n = wfFbm(p * 3.8 + vec2(0.0, uTime * 0.5));
            float impactFoam = 1.0 - smoothstep(0.08, 0.48, imp + (n - 0.5) * 0.18);
            float ringFoam = smoothstep(0.72, 0.96, ripple) * (1.0 - smoothstep(0.18, 0.88, imp)) * 0.55;
            float rimFade = 1.0 - smoothstep(0.72, 1.0, r + (n - 0.5) * 0.12);
            vec3 poolCol = mix(vec3(0.14, 0.46, 0.55), vec3(0.36, 0.68, 0.74), 1.0 - r * 0.6);
            poolCol = mix(poolCol, vec3(0.99, 0.95, 0.90), clamp(impactFoam + ringFoam, 0.0, 1.0));
            gl_FragColor = vec4(poolCol, rimFade * 0.90);
          }
        `
      });
const splashPool = new THREE.Mesh(new THREE.CircleGeometry(cascadePool.r, 28), splashPoolMat);
splashPool.rotation.x = -Math.PI / 2;
splashPool.position.set(cascadePool.x, poolY, cascadePool.z);
scene.add(splashPool);
const launchGroup = new THREE.Group();
launchGroup.position.set(-10,28,-76.6);
const launchDeck = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 11.2), woodMat);
launchDeck.receiveShadow = true;
launchDeck.castShadow = true;
launchDeck.position.set(0,-.14,5.6);
launchGroup.add(launchDeck);
[[-3.1, -4.8], [3.1, -4.8], [-3.1, 0], [3.1, 0], [-3.1, 4.8], [3.1, 4.8]].forEach(([sx, sz]) => {
        const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 11.5, 6), woodDarkMat);
        stilt.position.set(sx, -5.6, sz+5.6);
        launchGroup.add(stilt);
      });
[-3.1, 3.1].forEach((bx) => {
        const bp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.8, 6), woodDarkMat);
        bp.position.set(bx,1.4,9.86);
        const flag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 1.4), new THREE.MeshStandardMaterial({ color: 0xe8483c, roughness: 0.6 }));
        flag.position.set(bx,2.45,10.51);
        flag.userData.privateMaterial=true;
        launchGroup.add(bp, flag);
      });
for(const sign of [-1,1]){
  const rail=new THREE.Mesh(new THREE.BoxGeometry(.16,.14,10.65),woodDarkMat);
  rail.position.set(3.1*sign,1,5.6);
  launchGroup.add(rail);
  colliders.push({type:'box',tag:'launch-rail',x:-10+3.1*sign,z:-71,
    hx:.105,hz:5.41,minY:27.82,maxY:29.2,solidCam:false});
}
for(let i=0;i<3;i++){
  const step=new THREE.Mesh(new THREE.BoxGeometry(3.2,.204,.375),woodMat);
  step.position.set(0,-.702+i*.2,-.9375+i*.375);
  launchGroup.add(step);
}
// The braced timber frame ends below the deck and cannot block take-off.
colliders.push({type:'box',tag:'launch-frame',x:-10,z:-71,
  hx:3.24,hz:5.53,minY:18.6,maxY:27.52,solidCam:false});
scene.add(launchGroup);
loadRoute('launch-deck.glb',[launchGroup]);
const seagulls = [];
const gullBodyMat = new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: 0.65 });
const gullWingMat = new THREE.MeshStandardMaterial({ color: 0xe6e8ee, roughness: 0.7, side: THREE.DoubleSide });
for (let i = 0; i < 8; i++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.75, 5), gullBodyMat);
        body.rotation.x = Math.PI / 2;
        const wL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 0.24), gullWingMat);
        wL.position.set(-0.36, 0.04, 0);
        const wR = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 0.24), gullWingMat);
        wR.position.set(0.36, 0.04, 0);
        g.add(body, wL, wR);
        scene.add(g);
        seagulls.push({
          group: g,
          wL,
          wR,
          cx: (i % 2 === 0 ? 12 : -18) + (Math.random() - 0.5) * 14,
          cz: (i % 2 === 0 ? -10 : 12) + (Math.random() - 0.5) * 14,
          radius: 16 + Math.random() * 18,
          height: 20 + Math.random() * 14,
          speed: 0.22 + Math.random() * 0.16,
          phase: Math.random() * Math.PI * 2
        });
      }
const fireflyCount = 85;
const fireflyPos = new Float32Array(fireflyCount * 3);
const fireflyBase = [];
for (let i = 0; i < fireflyCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 5 + Math.random() * 44;
        const fx = Math.cos(a) * r;
        const fz = Math.sin(a) * r;
        const fy = Math.max(1.8, getTerrainHeight(fx, fz)) + 0.8 + Math.random() * 2.6;
        fireflyBase.push({ x: fx, y: fy, z: fz, phase: Math.random() * Math.PI * 2 });
        fireflyPos[i * 3] = fx;
        fireflyPos[i * 3 + 1] = fy;
        fireflyPos[i * 3 + 2] = fz;
      }
const fireflyGeo = new THREE.BufferGeometry();
fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
const fireflyMat = new THREE.PointsMaterial({
        color: 0xffe875,
        map: softGlowTex,
        size: 0.85,
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
const fireflies = new THREE.Points(fireflyGeo, fireflyMat);
scene.add(fireflies);
const updraftSpecs = [
        { x: -24, z: -4, height: 22 },
        { x: 10, z: 6, height: 20 },
        { x: 30, z: 8, height: 20 },
        { x: -8, z: -24, height: 24 },
        { x: -10, z: -61, height: 26 },
        { x: 25, z: 60, height: 24 },
        { x: -93, z: 14, height: 26 }
      ];
const updrafts = [];
const updraftRingGeo = new THREE.TorusGeometry(2.1, 0.06, 6, 20);
updraftRingGeo.rotateX(Math.PI / 2);
const updraftRingMat = new THREE.MeshBasicMaterial({
        color: 0xe6f8ff,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
updraftSpecs.forEach((u) => {
        const baseY = Math.max(WATER_LEVEL + 0.5, getTerrainHeight(u.x, u.z));
        const g = new THREE.Group();
        g.position.set(u.x, baseY, u.z);
        const rings = [];
        for (let r = 0; r < 4; r++) {
          const ring = new THREE.Mesh(updraftRingGeo, updraftRingMat);
          ring.position.y = (r / 4) * u.height;
          g.add(ring);
          rings.push(ring);
        }
        scene.add(g);
        updrafts.push({ x: u.x, z: u.z, baseY, height: u.height, rings });
      });
const fxParticles = [];
const fxRings = [];
const fxSpriteGeo = new THREE.PlaneGeometry(0.55, 0.55);
const fxRingGeo = new THREE.RingGeometry(0.45, 0.72, 20);
fxRingGeo.rotateX(-Math.PI / 2);
function spawnExpandingRing(pos, colorHex, startScale, endScale, life) {
        if (fxRings.length > 24) return;
        const mat = new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        });
        const mesh = new THREE.Mesh(fxRingGeo, mat);
        mesh.position.copy(pos);
        mesh.scale.setScalar(startScale);
        scene.add(mesh);
        fxRings.push({ mesh, startScale, endScale, life, maxLife: life });
      }
function spawnBurst(center, colorHex, count, speed) {
        for (let i = 0; i < count; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.random() * Math.PI;
          const spd = speed * (0.45 + Math.random() * 0.75);
          const v = new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta) * spd,
            Math.abs(Math.cos(phi)) * spd + 1.5,
            Math.sin(phi) * Math.sin(theta) * spd
          );
          spawnParticle(center, v, colorHex, 0.55 + Math.random() * 0.55, 0.65 + Math.random() * 0.65);
        }
      }
const glideRingCoords = [
        { x: 20, y: 26.0, z: -30, rotY: 0.15 },
        { x: 24, y: 22.0, z: -12, rotY: -0.2 },
        { x: 30, y: 18.0, z: 6,   rotY: -0.35 },
        { x: 38, y: 13.5, z: 22,  rotY: -0.45 },
        { x: 46, y: 8.5,  z: 34,  rotY: -0.5 }
      ];
const glideRings = [];
const glideTorusGeo = new THREE.TorusGeometry(3.2, 0.16, 10, 28);
glideRingCoords.forEach((rc, idx) => {
        const mat = new THREE.MeshStandardMaterial({
          color: idx === 0 ? 0x7ef9ff : 0xffd166,
          emissive: idx === 0 ? 0x26c6da : 0xff9f1c,
          emissiveIntensity: 0.85,
          roughness: 0.25,
          transparent: true,
          opacity: 0.88
        });
        const mesh = new THREE.Mesh(glideTorusGeo, mat);
        mesh.position.set(rc.x, rc.y, rc.z);
        mesh.rotation.y = rc.rotY;
        scene.add(mesh);
        glideRings.push({ mesh, mat, x: rc.x, y: rc.y, z: rc.z, passed: false });
      });
const glideChallenge = {
        active: false,
        nextIdx: 0,
        timer: 0,
        bestTime: null,
        resetTimer: 0
      };
try {
        const savedBest = trialStorage.getItem('sunset_island_best_glide');
        if (savedBest) glideChallenge.bestTime = parseFloat(savedBest);
      } catch (e) {}
const eyeBlackMat = new THREE.MeshStandardMaterial({ color: 0x141216, roughness: 0.12, metalness: 0.2 });
const eyeGlintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
function addEyePair(parent, xOff, y, z, r) {
        [-1, 1].forEach((side) => {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), eyeBlackMat);
          eye.position.set(side * xOff, y, z);
          const glint = new THREE.Mesh(new THREE.SphereGeometry(r * 0.36, 6, 6), eyeGlintMat);
          glint.position.set(side * (xOff + r * 0.25), y + r * 0.35, z + r * 0.72);
          parent.add(eye, glint);
        });
      }
const rabbits = [];
const rabbitMat = new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.85 });
const rabbitPinkMat = new THREE.MeshStandardMaterial({ color: 0xffb3c1, roughness: 0.75 });
const rabbitSpots = [
        [-6, 18.9], [-10, 16], [4, 22], [-22, -6], [-18, 12], [9, 12]
      ];
rabbitSpots.forEach(([rx, rz]) => {
        const rg = new THREE.Group();
        const bodyG = new THREE.Group();
        // Rounded haunch + chest
        const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), rabbitMat);
        haunch.scale.set(0.95, 0.9, 1.15);
        haunch.position.set(0, 0.23, -0.05);
        haunch.castShadow = true;
        const chest = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), rabbitMat);
        chest.position.set(0, 0.27, 0.14);
        // Cute hind & front paws
        const pawGeo = new THREE.SphereGeometry(0.065, 6, 6);
        [[-0.12, 0.06, -0.14], [0.12, 0.06, -0.14], [-0.09, 0.05, 0.18], [0.09, 0.05, 0.18]].forEach(([px, py, pz]) => {
          const paw = new THREE.Mesh(pawGeo, rabbitMat);
          paw.scale.set(0.85, 0.55, 1.4);
          paw.position.set(px, py, pz);
          bodyG.add(paw);
        });
        // Fluffy cotton bobtail
        const tail = new THREE.Mesh(new THREE.SphereGeometry(0.105, 8, 8), rabbitMat);
        tail.position.set(0, 0.22, -0.32);

        // Head with cheeks, pink nose, eyes, and articulated inner/outer ears
        const headG = new THREE.Group();
        headG.position.set(0, 0.42, 0.24);
        const skull = new THREE.Mesh(new THREE.SphereGeometry(0.175, 10, 10), rabbitMat);
        skull.scale.set(1.02, 0.95, 1.12);
        const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), rabbitPinkMat);
        nose.position.set(0, -0.01, 0.195);
        addEyePair(headG, 0.115, 0.03, 0.12, 0.034);

        function makeRabbitEar(side) {
          const eg = new THREE.Group();
          eg.position.set(side * 0.075, 0.13, -0.02);
          eg.rotation.z = -side * 0.16;
          eg.rotation.x = -0.12;
          const outer = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), rabbitMat);
          outer.scale.set(0.85, 3.1, 0.55);
          outer.position.y = 0.15;
          const inner = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), rabbitPinkMat);
          inner.scale.set(0.8, 2.5, 0.35);
          inner.position.set(0, 0.14, 0.02);
          eg.add(outer, inner);
          return eg;
        }
        const earL = makeRabbitEar(-1);
        const earR = makeRabbitEar(1);
        headG.add(skull, nose, earL, earR);

        bodyG.add(haunch, chest, tail, headG);
        rg.add(bodyG);
        const ry = getTerrainHeight(rx, rz);
        rg.position.set(rx, ry, rz);
        scene.add(rg);
        rabbits.push({
          group: rg,
          bodyG,
          headG,
          earL,
          earR,
          x: rx,
          z: rz,
          homeX: rx,
          homeZ: rz,
          yaw: Math.random() * Math.PI * 2,
          hopTimer: Math.random() * 2,
          hopPhase: 0,
          fleeing: false,
          befriended: false,
          happyTimer: 0
        });
      });
function spawnHearts(center, count = 5) {
        for (let i = 0; i < count; i++) {
          if (fxParticles.length > 95) return;
          const mat = new THREE.SpriteMaterial({
            map: heartTex,
            color: 0xff85a8,
            transparent: true,
            opacity: 0.95,
            depthWrite: false
          });
          const sp = new THREE.Sprite(mat);
          sp.position.copy(center).add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.4 + Math.random() * 0.4, (Math.random() - 0.5) * 0.8));
          sp.scale.setScalar(0.45 + Math.random() * 0.25);
          scene.add(sp);
          fxParticles.push({
            sprite: sp,
            vel: new THREE.Vector3((Math.random() - 0.5) * 0.8, 2.2 + Math.random() * 0.9, (Math.random() - 0.5) * 0.8),
            life: 1.05,
            maxLife: 1.05,
            size: 0.52
          });
        }
      }
const foxes = [];
const foxFurMat = new THREE.MeshStandardMaterial({ color: 0xe26828, roughness: 0.78 });
const foxCreamMat = new THREE.MeshStandardMaterial({ color: 0xfff5e4, roughness: 0.82 });
const foxDarkMat = new THREE.MeshStandardMaterial({ color: 0x261d1c, roughness: 0.82 });
const foxSpots = [[-22, -10], [8, -14], [-14, -24]];
foxSpots.forEach(([fx, fz]) => {
        const fg = new THREE.Group();
        const bodyG = new THREE.Group();

        // Sculpted chest, waist & rump
        const chest = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), foxFurMat);
        chest.scale.set(0.92, 0.95, 1.35);
        chest.position.set(0, 0.45, 0.14);
        chest.castShadow = true;
        const rump = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 10), foxFurMat);
        rump.scale.set(0.9, 0.92, 1.35);
        rump.position.set(0, 0.44, -0.2);
        rump.castShadow = true;
        const ruff = new THREE.Mesh(new THREE.SphereGeometry(0.21, 9, 9), foxCreamMat);
        ruff.scale.set(0.88, 0.95, 0.85);
        ruff.position.set(0, 0.43, 0.34);

        // Head with white cheeks, pointed muzzle, glossy eyes & bi-color ears
        const headG = new THREE.Group();
        headG.position.set(0, 0.65, 0.44);
        const skull = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), foxFurMat);
        skull.scale.set(1.06, 0.92, 1.05);
        const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), foxCreamMat);
        cheekL.position.set(-0.11, -0.05, 0.08);
        const cheekR = cheekL.clone();
        cheekR.position.x = 0.11;
        const muzzle = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.32, 8), foxFurMat);
        muzzle.rotation.x = Math.PI / 2;
        muzzle.position.set(0, -0.04, 0.24);
        const jaw = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.25, 6), foxCreamMat);
        jaw.rotation.x = Math.PI / 2;
        jaw.position.set(0, -0.07, 0.21);
        const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), foxDarkMat);
        nose.position.set(0, -0.04, 0.39);
        addEyePair(headG, 0.115, 0.03, 0.14, 0.034);

        [-1, 1].forEach((side) => {
          const ear = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.24, 6), foxFurMat);
          ear.position.set(side * 0.11, 0.2, -0.02);
          ear.rotation.z = -side * 0.14;
          const earTip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 6), foxDarkMat);
          earTip.position.set(side * 0.12, 0.28, -0.02);
          earTip.rotation.z = -side * 0.14;
          headG.add(ear, earTip);
        });

        // Lush multi-segment curved fluffy tail
        const tailG = new THREE.Group();
        tailG.position.set(0, 0.45, -0.44);
        const t1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), foxFurMat);
        t1.scale.set(0.85, 0.85, 1.85);
        t1.position.set(0, 0.04, -0.18);
        t1.rotation.x = 0.25;
        const t2 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), foxCreamMat);
        t2.scale.set(0.8, 0.8, 1.55);
        t2.position.set(0, 0.13, -0.44);
        t2.rotation.x = 0.35;
        tailG.add(t1, t2);

        // Articulated legs with dark "socks" pivoting from hip/shoulder
        const foxLegs = [];
        [[-0.13, 0.25], [0.13, 0.25], [-0.13, -0.25], [0.13, -0.25]].forEach(([lx, lz]) => {
          const lg = new THREE.Group();
          lg.position.set(lx, 0.38, lz);
          const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.048, 0.2, 6), foxFurMat);
          upper.position.y = -0.1;
          const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, 0.2, 6), foxDarkMat);
          sock.position.y = -0.28;
          lg.add(upper, sock);
          fg.add(lg);
          foxLegs.push(lg);
        });

        bodyG.add(chest, rump, ruff, headG, tailG);
        fg.add(bodyG);
        fg.position.set(fx, getTerrainHeight(fx, fz), fz);
        scene.add(fg);
        foxes.push({
          group: fg,
          bodyG,
          tail: tailG,
          head: headG,
          legs: foxLegs,
          x: fx,
          z: fz,
          homeX: fx,
          homeZ: fz,
          yaw: Math.random() * Math.PI * 2,
          wanderTimer: Math.random() * 3,
          gaitPhase: Math.random() * Math.PI * 2,
          befriended: false,
          guideTimer: 0,
          happyTimer: 0
        });
      });
const deers = [];
const deerFurMat = new THREE.MeshStandardMaterial({ color: 0xc6864a, roughness: 0.78 });
const deerBellyMat = new THREE.MeshStandardMaterial({ color: 0xfff0d8, roughness: 0.82 });
const deerHoofMat = new THREE.MeshStandardMaterial({ color: 0x332520, roughness: 0.8 });
const antlerMat = new THREE.MeshStandardMaterial({ color: 0xe6cfa4, roughness: 0.72 });
const deerSpots = [[-9, 8], [13, 2], [-18, -16]];
deerSpots.forEach(([dx, dz]) => {
        const dg = new THREE.Group();
        const bodyG = new THREE.Group();

        const chest = new THREE.Mesh(new THREE.SphereGeometry(0.33, 12, 10), deerFurMat);
        chest.scale.set(0.90, 0.94, 1.25);
        chest.position.set(0, 0.92, 0.18);
        chest.castShadow = true;
        const hind = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), deerFurMat);
        hind.scale.set(0.90, 0.92, 1.30);
        hind.position.set(0, 0.91, -0.24);
        hind.castShadow = true;
        const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), deerBellyMat);
        belly.scale.set(0.84, 0.65, 1.85);
        belly.position.set(0, 0.79, -0.03);
        const rump = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 8), deerBellyMat);
        rump.position.set(0, 0.91, -0.58);
        const dTail = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 7), deerBellyMat);
        dTail.scale.set(0.8, 1.15, 1.35);
        dTail.position.set(0, 0.98, -0.66);

        const spotGeo = new THREE.SphereGeometry(0.055, 7, 7);
        [[-0.20, 1.09, 0.12], [0.20, 1.09, 0.08], [-0.23, 1.06, -0.08], [0.23, 1.06, -0.12], [-0.18, 1.10, -0.30], [0.18, 1.10, -0.26]].forEach(([sx, sy, sz]) => {
          const sp = new THREE.Mesh(spotGeo, deerBellyMat);
          sp.scale.set(0.55, 0.5, 1.15);
          sp.position.set(sx, sy, sz);
          bodyG.add(sp);
        });

        const neckG = new THREE.Group();
        neckG.position.set(0, 1.02, 0.42);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.21, 0.52, 10), deerFurMat);
        neck.position.set(0, 0.22, 0.02);
        neck.rotation.x = -0.08;
        neck.castShadow = true;
        const chestFluff = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), deerBellyMat);
        chestFluff.scale.set(0.85, 1.15, 0.85);
        chestFluff.position.set(0, 0.02, 0.11);

        const dHeadG = new THREE.Group();
        dHeadG.position.set(0, 0.48, 0.04);
        const dSkull = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), deerFurMat);
        dSkull.scale.set(0.98, 0.95, 1.10);
        const dSnout = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), deerBellyMat);
        dSnout.scale.set(0.95, 0.78, 1.25);
        dSnout.position.set(0, -0.05, 0.16);
        const dNose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 7, 7), deerHoofMat);
        dNose.position.set(0, -0.02, 0.28);
        addEyePair(dHeadG, 0.105, 0.03, 0.16, 0.042);

        [-1, 1].forEach((side) => {
          const ear = new THREE.Mesh(new THREE.SphereGeometry(0.068, 7, 7), deerFurMat);
          ear.scale.set(0.58, 1.75, 0.85);
          ear.position.set(side * 0.19, 0.12, -0.04);
          ear.rotation.z = -side * 0.72;
          const earIn = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), deerBellyMat);
          earIn.scale.set(0.5, 1.45, 0.5);
          earIn.position.set(side * 0.19, 0.11, -0.01);
          earIn.rotation.z = -side * 0.72;
          dHeadG.add(ear, earIn);

          const mainAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.42, 6), antlerMat);
          mainAnt.position.set(side * 0.11, 0.30, -0.02);
          mainAnt.rotation.z = -side * 0.36;
          mainAnt.rotation.x = -0.18;
          const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.020, 0.20, 6), antlerMat);
          tine1.position.set(side * 0.18, 0.36, 0.05);
          tine1.rotation.z = -side * 0.72;
          tine1.rotation.x = 0.32;
          dHeadG.add(mainAnt, tine1);
        });
        neckG.add(neck, chestFluff, dHeadG);

        // Articulated slender legs with dark hooves
        const deerLegs = [];
        [[-0.17, 0.40], [0.17, 0.40], [-0.17, -0.42], [0.17, -0.42]].forEach(([lx, lz]) => {
          const lg = new THREE.Group();
          lg.position.set(lx, 0.84, lz);
          const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.048, 0.44, 6), deerFurMat);
          upper.position.y = -0.22;
          const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, 0.34, 6), deerFurMat);
          lower.position.y = -0.58;
          const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.05, 0.10, 6), deerHoofMat);
          hoof.position.y = -0.79;
          lg.add(upper, lower, hoof);
          dg.add(lg);
          deerLegs.push(lg);
        });

        bodyG.add(chest, hind, belly, rump, dTail, neckG);
        dg.add(bodyG);
        dg.position.set(dx, getTerrainHeight(dx, dz), dz);
        scene.add(dg);
        deers.push({
          group: dg,
          bodyG,
          neck: neckG,
          head: dHeadG,
          legs: deerLegs,
          x: dx,
          z: dz,
          homeX: dx,
          homeZ: dz,
          yaw: Math.random() * Math.PI * 2,
          wanderTimer: 1 + Math.random() * 3,
          gaitPhase: Math.random() * Math.PI * 2,
          befriended: false,
          happyTimer: 0
        });
      });
const crabs = [];
const crabMat = new THREE.MeshStandardMaterial({ color: 0xe64833, roughness: 0.55 });
const crabBellyMat = new THREE.MeshStandardMaterial({ color: 0xf6a87a, roughness: 0.7 });
const crabSpots = [[15, 22], [19, 21], [23, 15], [12, 26], [28, 12]];
// Each crab keeps its own two moving instance buffers. All eight joints
// keep their original pivot, phase, angles and two independent cylinders.
const crabLimbGeometry=[
  new THREE.CylinderGeometry(.018,.016,.18,4),
  new THREE.CylinderGeometry(.015,.01,.18,4)
];
// Includes every rotation of both segments around all eight local pivots.
for(const geo of crabLimbGeometry)geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(),.8);
const crabJoint=new THREE.Matrix4(),crabPart=new THREE.Matrix4();
function poseCrabLegs(cr,phase){
  for(let i=0;i<cr.legs.length;i++){
    const leg=cr.legs[i];
    crabJoint.makeRotationY(Math.sin(phase+leg.idx*1.4+cr.phase)*.28);
    crabJoint.setPosition(leg.side*.24,.14,.08-leg.idx*.085);
    for(let j=0;j<2;j++){
      cr.limbs[j].setMatrixAt(i,crabPart.multiplyMatrices(crabJoint,leg.parts[j]));
    }
  }
  for(const batch of cr.limbs)batch.instanceMatrix.needsUpdate=true;
}
crabSpots.forEach(([cx, cz]) => {
        const cg = new THREE.Group();
        const shell = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), crabMat);
        shell.scale.set(1.32, 0.52, 0.96);
        shell.position.y = 0.16;
        const under = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), crabBellyMat);
        under.scale.set(1.2, 0.4, 0.85);
        under.position.y = 0.12;
        // Eye stalks with tiny glossy black eyes
        [-0.09, 0.09].forEach((ex) => {
          const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.12, 5), crabMat);
          stalk.position.set(ex, 0.25, 0.18);
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eyeBlackMat);
          eye.position.set(ex, 0.31, 0.19);
          cg.add(stalk, eye);
        });
        // Curved pincer arms
        function makeClaw(side) {
          const cl = new THREE.Group();
          cl.position.set(side * 0.24, 0.17, 0.16);
          const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.16, 5), crabMat);
          arm.rotation.z = side * 0.7;
          arm.position.set(side * 0.06, 0.02, 0.04);
          const pincer = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), crabMat);
          pincer.scale.set(0.9, 0.75, 1.45);
          pincer.position.set(side * 0.12, 0.05, 0.14);
          cl.add(arm, pincer);
          return cl;
        }
        const clawL = makeClaw(-1);
        const clawR = makeClaw(1);

        const limbs=crabLimbGeometry.map(geo=>{
          const batch=new THREE.InstancedMesh(geo,crabMat,8);
          batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
          batch.frustumCulled=true;
          fixedLocal(batch);
          cg.add(batch);
          return batch;
        });
        const crabLegs=[];
        for(const side of [-1,1]){
          const parts=[
            new THREE.Matrix4().makeRotationZ(side*1.1).setPosition(side*.08,.01,0),
            new THREE.Matrix4().makeRotationZ(side*.3).setPosition(side*.17,-.08,0)
          ];
          for(let idx=0;idx<4;idx++)crabLegs.push({side,idx,parts});
        }

        cg.add(shell, under, clawL, clawR);
        const cy = Math.max(WATER_LEVEL + 0.05, getTerrainHeight(cx, cz));
        cg.position.set(cx, cy, cz);
        scene.add(cg);
        crabs.push({
          group: cg,
          clawL,
          clawR,
          legs: crabLegs, limbs,
          x: cx,
          z: cz,
          homeX: cx,
          homeZ: cz,
          dir: Math.random() < 0.5 ? 1 : -1,
          phase: Math.random() * Math.PI * 2,
          befriended: false,
          happyTimer: 0
        });
      });
