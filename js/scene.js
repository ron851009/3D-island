'use strict';
const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
const scene = new THREE.Scene();
// Keep the root at identity without forcing every static child dirty each frame.
// Dynamic objects and scene.autoUpdate retain their normal Three.js behavior.
fixedLocal(scene);
scene.fog = new THREE.FogExp2(0xf0b294, 0.00185);
let highQuality = window.innerWidth >= 768;
// The host has already rotated and sized the game viewport.
function islandViewport(){return {w:window.innerWidth,h:window.innerHeight}}
function applyQualitySetting({w,h}=islandViewport()) {
        const cap = highQuality ? 2.25 : 1.5;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
        renderer.setSize(w,h,false);
      }
const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.2, 960);
function updateCameraProjection() {
        const {w,h}=islandViewport();
        const aspect = w / Math.max(1, h);
        camera.aspect = aspect;
        // Wider cinematic framing on landscape tablets, generous vertical view on portrait phones
        camera.fov = aspect >= 1.2 ? 54 : aspect < 0.75 ? 62 : 58;
        camera.updateProjectionMatrix();
        applyQualitySetting({w,h});
      }
updateCameraProjection();
window.addEventListener('pageshow',updateCameraProjection);
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)requestAnimationFrame(updateCameraProjection);
});
const hemiLight = new THREE.HemisphereLight(0xffcfa8, 0x3b4e6b, 0.88);
scene.add(hemiLight);
const sunLight = new THREE.DirectionalLight(0xffb56b, 1.45);
sunLight.position.set(-70, 36, -65);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 1024;
sunLight.shadow.mapSize.height = 1024;
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 220;
const d = 68;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0008;
scene.add(sunLight);
const rimLight = new THREE.DirectionalLight(0xff9f68, 0.52);
rimLight.position.set(55, 22, 65);
scene.add(rimLight);
const skyUniforms = {
        uTopColor: { value: new THREE.Color(0x3a3b75) },
        uMidColor: { value: new THREE.Color(0xd96e75) },
        uHorizonColor: { value: new THREE.Color(0xffc07c) },
        uCloudLight: { value: new THREE.Color(0xffe1a8) },
        uCloudShadow: { value: new THREE.Color(0xa65c7a) },
        uSunDir: { value: new THREE.Vector3(-0.55, 0.22, -0.80).normalize() },
        uSunStrength: { value: 1.0 },
        uTime: { value: 0 }
      };
const skyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: skyUniforms,
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform float vista; uniform float duskV; uniform vec3 uTopColor;
          uniform vec3 uMidColor;
          uniform vec3 uHorizonColor;
          uniform vec3 uCloudLight;
          uniform vec3 uCloudShadow;
          uniform vec3 uSunDir;
          uniform float uSunStrength;
          uniform float uTime;
          varying vec3 vWorldPos;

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
          float fbm(vec2 p) {
            float v = 0.0;
            float a = 0.5;
            for (int i = 0; i < 4; i++) {
              v += a * vnoise(p);
              p = p * 2.05 + vec2(17.1, 31.7);
              a *= 0.5;
            }
            return v;
          }

          void main() {
            vec3 dir = normalize(vWorldPos-cameraPosition*vista);
            float h = clamp(dir.y, 0.0, 1.0);
            // Each lighting mode produces its own complete sky.
            if (vista > 0.5) {
              float d = distance(dir, normalize(uSunDir));
              float night = duskV;
              vec3 top = mix(vec3(.36,.34,.66),vec3(.017,.035,.119),night);
              vec3 low = mix(vec3(1.,.77,.56),vec3(.22,.29,.49),night);
              vec3 mid = mix(vec3(.98,.51,.55),vec3(.058,.111,.275),night);
              vec3 col = mix(mix(low,mid,smoothstep(.01,.32,h)),top,smoothstep(.25,.71,h));
              // Below this height the cloud coverage factor is exactly zero.
              if (h > .015) {
                vec2 st = dir.xz / (h+.22) + vec2(uTime*.007,0.);
                float wisps = fbm(st*vec2(1.9,5.7)+fbm(st*3.)*.31);
                float cover = smoothstep(.49,.67,wisps)*smoothstep(.015,.15,h);
                col = mix(col,mix(vec3(1.,.71,.52),vec3(.07,.094,.215),night),cover*.71);
              }
              float halo = mix(exp(-d*7.2)*.68+exp(-d*22.)*.44, exp(-d*9.5)*.45+exp(-d*26.)*.32, night);
              col += mix(vec3(.25,.195,.095),vec3(.13,.25,.58),night)*halo;
              col = mix(col,mix(vec3(1.,.98,.86),vec3(.90,.96,1.),night),1.-smoothstep(.028,.0325,d));
              gl_FragColor = vec4(col, 1.0);
              return;
            }

            vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.26, h));
            col = mix(col, uTopColor, smoothstep(0.20, 0.82, h));

            // V38: Sky-style luminous sun bloom, soft crepuscular rays & warm horizon mist
            float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
            float sunHalo = pow(sunDot, 5.5) * 0.42 * uSunStrength;
            float sunGlow = pow(sunDot, 24.0) * 0.62 * uSunStrength;
            float sunDisc = smoothstep(0.9965, 0.9985, sunDot) * 1.55 * uSunStrength;
            float rayAngle = atan(dir.y - uSunDir.y, dir.x - uSunDir.x);
            float rays = (0.5 + 0.5 * sin(rayAngle * 7.0 + uTime * 0.18)) * pow(sunDot, 4.0) * 0.16 * uSunStrength;
            float horizonMist = pow(1.0 - smoothstep(0.0, 0.24, abs(dir.y)), 2.2) * 0.26 * uSunStrength;
            col += vec3(1.0, 0.90, 0.68) * (sunHalo + sunGlow + sunDisc + rays);
            col = mix(col, uHorizonColor * 1.08, horizonMist);

            // Painterly stretched sunset cloud bands
            if (dir.y > 0.03) {
              vec2 uv = dir.xz / (dir.y + 0.22);
              uv.x += uTime * 0.012;
              uv.y += uTime * 0.005;
              float n1 = fbm(uv * vec2(0.9, 1.8));
              float n2 = fbm(uv * vec2(2.1, 3.2) - vec2(uTime * 0.008, 0.0));
              float cloud = smoothstep(0.47, 0.76, n1 * 0.72 + n2 * 0.34);
              cloud *= smoothstep(0.03, 0.22, dir.y) * smoothstep(0.92, 0.35, dir.y);
              float lit = clamp(0.35 + pow(sunDot, 2.5) * 0.85 + (n1 - 0.5) * 0.4, 0.0, 1.0);
              vec3 cCol = mix(uCloudShadow, uCloudLight, lit);
              col = mix(col, cCol, cloud * 0.72);
            }
            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 20), skyMat);
scene.add(skyDome);
const mountainUniforms = {
        uNightMix: { value: 0 },
        uSunDir: { value: new THREE.Vector3(-0.62, 0.24, -0.74).normalize() }
      };
const mountainMat = new THREE.ShaderMaterial({
        uniforms: mountainUniforms,
        vertexShader: `
          varying vec3 vWorldPos;
          varying vec3 vNormalW;
          varying float vElev;
          void main() {
            vElev = clamp((position.y + 8.0) / 72.0, 0.0, 1.0);
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            vNormalW = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform float vista; uniform float uNightMix;
          uniform vec3 uSunDir;
          varying vec3 vWorldPos;
          varying vec3 vNormalW;
          varying float vElev;
          void main() {
            vec3 dirToMtn = normalize(vWorldPos);
            float sunAlign = max(dot(dirToMtn, normalize(uSunDir)), 0.0);
            float rimLight = max(dot(vNormalW, normalize(uSunDir)), 0.0);

            vec3 dayBase = mix(vec3(0.86, 0.56, 0.54), vec3(0.96, 0.72, 0.52), pow(sunAlign, 2.0));
            vec3 dayRidge = mix(vec3(0.36, 0.29, 0.46), vec3(0.74, 0.44, 0.48), pow(sunAlign, 1.5));
            vec3 dayCol = mix(dayBase, dayRidge, smoothstep(0.05, 0.85, vElev));
            dayCol += vec3(0.36, 0.20, 0.10) * rimLight * smoothstep(0.2, 0.9, vElev) * (0.4 + sunAlign * 0.8);

            vec3 nightBase = vec3(0.11, 0.14, 0.26);
            vec3 nightRidge = vec3(0.16, 0.21, 0.36);
            vec3 nightCol = mix(nightBase, nightRidge, smoothstep(0.05, 0.85, vElev));
            nightCol += vec3(0.14, 0.20, 0.34) * rimLight * 0.5;

            vec3 mtnCol = mix(dayCol, nightCol, uNightMix);
            if (vista > 0.5) {
              float dist = length(cameraPosition - vWorldPos);
              float haze = smoothstep(65.0, 210.0, dist) * 0.48;
              vec3 hazeTint = mix(vec3(0.969, 0.694, 0.608), vec3(0.161, 0.227, 0.416), uNightMix);
              mtnCol = mix(mtnCol, hazeTint, haze);
            }
            gl_FragColor = vec4(mtnCol, 1.0);
          }
        `
      });
function makeRidgedPeakGeo(radius, height, seed) {
        const geo = new THREE.ConeGeometry(radius, height, 11, 5);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
          const hNorm = (y + height * 0.5) / height;
          const ang = Math.atan2(z, x);
          const ridge = 1.0 + Math.sin(ang * 3.0 + seed) * 0.22 + Math.cos(ang * 5.0 - seed * 1.7) * 0.14;
          const taper = (1.0 - hNorm * 0.18);
          pos.setX(i, x * ridge * taper + Math.sin(y * 0.08 + seed) * 3.5 * hNorm);
          pos.setZ(i, z * ridge * taper + Math.cos(y * 0.07 - seed) * 3.5 * hNorm);
        }
        geo.computeVertexNormals();
        return geo;
      }
for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2 + (i % 2) * 0.09;
        const dist = 395 + (i % 3) * 42 + Math.sin(i * 2.1) * 22;
        const mx = Math.cos(ang) * dist;
        const mz = Math.sin(ang) * dist;
        const mr = 68 + (i % 4) * 16;
        const mh = 78 + ((i * 19) % 58);
        const mg = new THREE.Group();
        mg.position.set(mx, -6, mz);
        const mainPeak = new THREE.Mesh(makeRidgedPeakGeo(mr, mh, i * 1.3), mountainMat);
        mainPeak.position.y = mh * 0.44;
        const subPeak = new THREE.Mesh(makeRidgedPeakGeo(mr * 0.72, mh * 0.68, i * 2.7 + 1.1), mountainMat);
        subPeak.position.set(Math.cos(ang + 1.5) * mr * 0.58, mh * 0.30, Math.sin(ang + 1.5) * mr * 0.58);
        mg.add(mainPeak, subPeak);
        mg.traverse(fixedLocal);
        scene.add(mg);
      }
const starGeo = new THREE.BufferGeometry();
const starCount = 360;
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(0.15 + Math.random() * 0.85);
        const r = 580;
        starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        starPos[i * 3 + 1] = r * Math.cos(phi);
        starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      }
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
function makeTiledTexture(size, drawFn, rx = 1, ry = 1) {
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        drawFn(ctx, size);
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(rx, ry);
        tex.needsUpdate = true;
        return tex;
      }
const stoneBrickTex = makeTiledTexture(256, (ctx, s) => {
        ctx.fillStyle = '#cfcac6';
        ctx.fillRect(0, 0, s, s);
        const rows = 4, cols = 4;
        const rh = s / rows, cw = s / cols;
        for (let r = 0; r < rows; r++) {
          const offset = (r % 2) * (cw * 0.5);
          for (let c = -1; c <= cols; c++) {
            const x = c * cw + offset;
            const y = r * rh;
            const shade = 198 + ((r * 17 + c * 31) % 34);
            ctx.fillStyle = `rgb(${shade},${shade - 4},${shade - 8})`;
            ctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
            // Subtle highlight top edge & mortar shadow bottom edge
            ctx.fillStyle = 'rgba(255,255,255,0.16)';
            ctx.fillRect(x + 3, y + 3, cw - 6, 4);
            ctx.fillStyle = 'rgba(40,35,45,0.22)';
            ctx.fillRect(x + 3, y + rh - 6, cw - 6, 3);
          }
        }
        // Fine mineral speckle
        for (let i = 0; i < 900; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(30,25,35,0.09)';
          ctx.fillRect((i * 73) % s, (i * 137) % s, 2, 2);
        }
      }, 2, 2);
const woodGrainTex = makeTiledTexture(256, (ctx, s) => {
        ctx.fillStyle = '#d4b89a';
        ctx.fillRect(0, 0, s, s);
        const planks = 4;
        const pw = s / planks;
        for (let p = 0; p < planks; p++) {
          const px = p * pw;
          const tone = 195 + ((p * 23) % 24);
          ctx.fillStyle = `rgb(${tone},${tone - 22},${tone - 42})`;
          ctx.fillRect(px + 1, 0, pw - 2, s);
          // Wood grain fibers
          for (let g = 0; g < 18; g++) {
            const gx = px + 4 + ((g * 19) % (pw - 8));
            ctx.strokeStyle = g % 3 === 0 ? 'rgba(85,50,28,0.18)' : 'rgba(255,235,210,0.14)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.bezierCurveTo(gx + 5, s * 0.33, gx - 5, s * 0.66, gx, s);
            ctx.stroke();
          }
          // Plank seam
          ctx.fillStyle = 'rgba(40,22,12,0.38)';
          ctx.fillRect(px, 0, 2, s);
        }
      }, 1, 1);
const roofTileTex = makeTiledTexture(128, (ctx, s) => {
        ctx.fillStyle = '#d9b5a6';
        ctx.fillRect(0, 0, s, s);
        const rows = 6, cols = 6;
        const rh = s / rows, cw = s / cols;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const shade = 205 + ((r * 13 + c * 29) % 30);
            ctx.fillStyle = `rgb(${shade},${shade - 18},${shade - 24})`;
            ctx.beginPath();
            ctx.arc(c * cw + cw * 0.5 + (r % 2) * cw * 0.5, r * rh + rh * 0.4, cw * 0.48, 0, Math.PI);
            ctx.fill();
            ctx.strokeStyle = 'rgba(60,25,18,0.25)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }
      }, 3, 2);
const terrainDetailTex = makeTiledTexture(256, (ctx, s) => {
        ctx.fillStyle = '#f3f1ee';
        ctx.fillRect(0, 0, s, s);
        // True random organic micro-speckles (zero diagonal moire/stripes!)
        for (let i = 0; i < 2600; i++) {
          const x = Math.random() * s;
          const y = Math.random() * s;
          const sz = 1 + Math.random() * 2.5;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(90,80,65,0.06)';
          ctx.fillRect(x, y, sz, sz);
        }
      }, 18, 18);
const softGlowTex = createRadialTexture('rgba(255,252,235,1)', 'rgba(255,220,140,0.45)', 'rgba(255,190,80,0)');
const softShadowTex = createRadialTexture('rgba(10,12,24,0.52)', 'rgba(10,12,24,0.22)', 'rgba(10,12,24,0)');
function createHeartTexture() {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#ff6b96';
        ctx.beginPath();
        ctx.moveTo(32, 52);
        ctx.bezierCurveTo(10, 36, 8, 16, 22, 14);
        ctx.bezierCurveTo(28, 13, 32, 20, 32, 23);
        ctx.bezierCurveTo(32, 20, 36, 13, 42, 14);
        ctx.bezierCurveTo(56, 16, 54, 36, 32, 52);
        ctx.closePath();
        ctx.fill();
        const tex = new THREE.CanvasTexture(c);
        tex.needsUpdate = true;
        return tex;
      }
const heartTex = createHeartTexture();
const starMat = new THREE.PointsMaterial({
        color: 0xfff6dd,
        map: softGlowTex,
        size: 2.6,
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);
const moonMesh = new THREE.Mesh(
        new THREE.SphereGeometry(7.5, 20, 20),
        new THREE.MeshBasicMaterial({ color: 0xfff3d4, transparent: true, opacity: 0.15 })
      );
moonMesh.position.set(260, 145, -350);
scene.add(moonMesh);
const terrainSize = 700;
const terrainSegs = 208;
const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, terrainSegs, terrainSegs);
terrainGeo.rotateX(-Math.PI / 2);
const posAttr = terrainGeo.attributes.position;
const colors = [];
const cWetSand = new THREE.Color(0xb68d5e);
const cSand = new THREE.Color(0xe8c78f);
const cGrass = new THREE.Color(0x4f843a);
const cLush = new THREE.Color(0x2f5e32);
const cRock = new THREE.Color(0x5c535e);
const cRockLit = new THREE.Color(0x7c6d6c);
const cDirt = new THREE.Color(0xc89258);
for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        const y = getTerrainHeight(x, z);
        // Deepen only the narrow offshore swimming lane. Keep the coast,
        // shallow-water shading and island navigation unchanged.
        const radius=Math.hypot(x,z);
        const lane=radius>175&&radius<285&&y<-.45 ?
          1-smoothstep(8,10,Math.abs(radius-whaleRoute(Math.atan2(z,x)).r)):0;
        posAttr.setY(i,y+(-13-y)*lane);

        const hx = getTerrainHeight(x + 0.8, z);
        const hz = getTerrainHeight(x, z + 0.8);
        const slope = Math.hypot(hx - y, hz - y) / 0.8;

        const pathDist = getPathDistance(x, z);
        const pathBlend = (y > 1.15) ? (1.0 - smoothstep(1.15, 2.85, pathDist)) : 0.0;

        const col = new THREE.Color();
        if (y < 0.65) {
          col.copy(cWetSand).lerp(cSand, smoothstep(-0.3, 0.65, y));
        } else if (y < 1.45) {
          col.copy(cSand).lerp(cGrass, smoothstep(0.95, 1.45, y) * 0.35);
        } else {
          const grassBlend = smoothstep(1.45, 11.0, y);
          col.copy(cGrass).lerp(cLush, grassBlend);
          const rockMask = smoothstep(0.42, 0.72, slope) * (1.0 - pathBlend * 0.75);
          if (rockMask > 0.01) {
            const rockTone = cRock.clone().lerp(cRockLit, smoothstep(6.0, 24.0, y) * 0.55);
            col.lerp(rockTone, rockMask * 0.94);
          }
          if (y > 18.0) col.lerp(cRockLit, smoothstep(18.0, 27.0, y) * 0.42);
        }
        if (pathBlend > 0.01) {
          col.lerp(cDirt, pathBlend * 0.90);
        }
        // Subtle warm variation
        const tint = (Math.sin(x * 0.18) * Math.cos(z * 0.18)) * 0.04;
        col.offsetHSL(0, 0, tint);
        colors.push(col.r, col.g, col.b);
      }
fitShoreTriangles(terrainGeo,terrainSegs);
terrainMeshReady=true;
terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
terrainGeo.computeVertexNormals();
const terrainMat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        map: terrainDetailTex,
        bumpMap: terrainDetailTex,
        bumpScale: 0.035,
        roughness: 0.92,
        metalness: 0.02,
        flatShading: false
      });
const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
terrainMesh.receiveShadow = true;
scene.add(terrainMesh);
const oceanGeo = new THREE.PlaneGeometry(1400, 1400, 144, 144);
oceanGeo.rotateX(-Math.PI / 2);
const oPosAttr = oceanGeo.attributes.position;
const shoreAttr = new Float32Array(oPosAttr.count);
for (let i = 0; i < oPosAttr.count; i++) {
        const ox = oPosAttr.getX(i);
        const oz = oPosAttr.getZ(i);
        // True seabed depth relative to water level (0 at shoreline, negative in deep water)
        shoreAttr[i] = Math.hypot(ox, oz) < 345 ? getTerrainHeight(ox, oz) : -4.5;
      }
oceanGeo.setAttribute('aGroundY', new THREE.BufferAttribute(shoreAttr, 1));
const oceanUniforms = {
        uTime: { value: 0 },
        uShallowColor: { value: new THREE.Color(0x42a8b8) },
        uDeepColor: { value: new THREE.Color(0x1b4e75) },
        uReflectColor: { value: new THREE.Color(0xffe09c) },
        uSunDir: { value: new THREE.Vector3(-0.55, 0.22, -0.80).normalize() },
        uNightMix: { value: 0 }
      };
const oceanMat = new THREE.ShaderMaterial({
        uniforms: oceanUniforms,
        transparent: true,
        vertexShader: `
          attribute float aGroundY;
          uniform float uTime;
          varying vec3 vWorldPos;
          varying float vGroundY;
          void main() {
            vGroundY = aGroundY;
            vec3 pos = position;
            float waveAmp = smoothstep(0.2, -1.8, aGroundY);
            pos.y += (sin(pos.x * 0.09 + uTime * 1.3) * 0.12 + cos(pos.z * 0.11 + uTime * 1.1) * 0.10) * waveAmp;
            vec4 wp = modelMatrix * vec4(pos, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uShallowColor;
          uniform vec3 uDeepColor;
          uniform vec3 uReflectColor;
          uniform vec3 uSunDir;
          uniform float vista; uniform float uNightMix;
          varying vec3 vWorldPos;
          varying float vGroundY;

          float hash21(vec2 p) {
            p = fract(p * vec2(234.34, 435.345));
            p += dot(p, p + 34.23);
            return fract(p.x * p.y);
          }
          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
              mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
              f.y
            );
          }

          void main() {
            float depth = max(0.0, -vGroundY);
            float shallowMask = 1.0 - smoothstep(0.0, 3.8, depth);
            float midMask = 1.0 - smoothstep(1.2, 6.2, depth);
            vec3 emeraldShallow = mix(vec3(0.19, 0.82, 0.76), vec3(0.08, 0.28, 0.36), uNightMix);
            vec3 royalDeep = mix(vec3(0.07, 0.22, 0.42), vec3(0.03, 0.07, 0.17), uNightMix);
            vec3 waterCol = mix(royalDeep, uShallowColor, midMask * 0.65);
            waterCol = mix(waterCol, emeraldShallow, shallowMask * 0.88);

            vec2 uv1 = vWorldPos.xz * vec2(0.14, 0.26) + vec2(uTime * 0.22, uTime * 0.11);
            vec2 uv2 = vWorldPos.xz * vec2(0.28, 0.42) - vec2(uTime * 0.16, -uTime * 0.18);
            vec2 uv3 = vWorldPos.xz * 0.65 + vec2(uTime * 0.35, -uTime * 0.24);
            float n1 = noise(uv1);
            float n2 = noise(uv2);
            float n3 = noise(uv3);
            float waveTex = n1 * 0.52 + n2 * 0.33 + n3 * 0.15;

            float crest = smoothstep(0.62, 0.86, waveTex);
            waterCol += vec3(0.14, 0.24, 0.28) * crest * (1.0 - uNightMix * 0.55);

            float shoreBand = 1.0 - smoothstep(0.0, 1.45, depth);
            // At or below .08 both foam masks vanish, even at a wave peak.
            if (shoreBand > 0.08) {
              float surfWave1 = sin(depth * 11.0 - uTime * 2.6 + n1 * 4.2);
              float surfWave2 = sin(depth * 6.5 - uTime * 1.9 + n2 * 3.8);
              float outerSurf = smoothstep(0.55, 0.92, surfWave1 * 0.5 + 0.5) * smoothstep(0.08, 0.55, shoreBand) * smoothstep(0.95, 0.45, shoreBand);
              float innerFoam = smoothstep(0.52, 0.92, shoreBand + surfWave2 * 0.16 * shoreBand);
              float foam = clamp(max(outerSurf * 0.72, innerFoam * 0.95), 0.0, 1.0);
              vec3 foamCol = mix(vec3(1.0, 0.97, 0.92), vec3(0.62, 0.74, 0.88), uNightMix);
              waterCol = mix(waterCol, foamCol, foam * 0.88);
            }

            vec3 viewDir = normalize(cameraPosition - vWorldPos);
            vec3 fakeNorm = normalize(vec3((n1 - 0.5) * 0.32 + (n3 - 0.5) * 0.18, 1.0, (n2 - 0.5) * 0.32 + (n3 - 0.5) * 0.18));
            vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
            float highlight = max(dot(fakeNorm, halfVec), 0.0);
            float broadGlint = pow(highlight, 22.0) * 0.42;
            float crispSparkle = pow(highlight, 110.0) * 1.35;
            float spec = broadGlint + crispSparkle;
            float sparkle = smoothstep(0.30, 0.75, spec + crest * 0.28 * spec);
            waterCol = mix(waterCol, uReflectColor, clamp(spec * 0.85 + sparkle * 0.52, 0.0, 0.92));

            // V38: Sky-style Golden Sunset Path & Seamless Atmospheric Horizon Blend
            float fresnel = pow(1.0 - max(dot(viewDir, vec3(0.0, 1.0, 0.0)), 0.0), 2.8);
            float distCam = length(cameraPosition.xz - vWorldPos.xz);
            float horizonFade = smoothstep(140.0, 560.0, distCam);
            float sunRibbon = pow(max(dot(normalize(vec3(viewDir.x, 0.0, viewDir.z)), normalize(vec3(-uSunDir.x, 0.0, -uSunDir.z))), 0.0), 12.0);
            float shimmerPath = sunRibbon * (0.32 + 0.68 * smoothstep(0.42, 0.85, waveTex)) * (1.0 - uNightMix * 0.65);
            waterCol = mix(waterCol, uReflectColor * 1.08, clamp(fresnel * 0.34 + shimmerPath * 0.58, 0.0, 0.88));
            vec3 skyHorizonTint = mix(vec3(0.98, 0.78, 0.62), vec3(0.11, 0.16, 0.30), uNightMix);
            waterCol = mix(waterCol, skyHorizonTint, horizonFade * 0.72);

            float alpha = mix(0.76, 0.95, smoothstep(0.0, 0.7, depth));
            if(vista>.5){
float fleck=smoothstep(.72,.94,sin(vWorldPos.z*29.+uTime*1.8+waveTex*12.)*sin(vWorldPos.x*6.+waveTex*19.));
waterCol+=uReflectColor*(fleck*(.12+pow(sunRibbon,4.)*.74)+pow(sunRibbon,7.)*.16);
}
gl_FragColor = vec4(waterCol, alpha);
          }
        `
      });
const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
oceanMesh.position.y = WATER_LEVEL;
scene.add(oceanMesh);
