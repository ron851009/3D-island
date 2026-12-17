'use strict';
const canvas = document.getElementById('game-canvas');
const graphicsNotice=document.getElementById('graphics-notice');
const graphicsRetry=document.getElementById('graphics-retry');
graphicsRetry.addEventListener('click',()=>location.reload());
let graphicsPaused=false;
const renderer=(()=>{
  try{
    const r=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
    r.shadowMap.enabled=true;
    r.shadowMap.type=THREE.PCFSoftShadowMap;
    r.toneMapping=THREE.ACESFilmicToneMapping;
    r.toneMappingExposure=1.08;
    return r;
  }catch(err){
    console.warn('WebGL unavailable',err);
    graphicsPaused=true;
    graphicsNotice.hidden=false;
    graphicsRetry.focus();
    return null;
  }
})();
if(renderer){
  // Three.js restores its internal resources first. Leave the same scene,
  // save and animation loop in place across a temporary interruption.
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    graphicsPaused=true;
    cancelIslandTouches();
    input.keys={};input.jumpHeld=false;
    document.getElementById('graphics-title').textContent='3D 畫面暫時中斷';
    document.getElementById('graphics-help').textContent='遊戲已暫停，畫面恢復後會自動繼續。若等候後仍無畫面，可以重新載入小島。';
    graphicsNotice.hidden=false;
    graphicsRetry.focus();
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    graphicsPaused=false;
    updateCameraProjection();
    graphicsNotice.hidden=true;
  });
}
const scene = new THREE.Scene();
// Keep the root at identity without forcing every static child dirty each frame.
// Dynamic objects and scene.autoUpdate retain their normal Three.js behavior.
fixedLocal(scene);
scene.fog = new THREE.FogExp2(0xf0b294, 0.00185);
// Retain the original first-visit defaults and both resolution caps. Only
// remember an explicit selection, independently of A/B input response.
const qualityKey='island-quality-v1';
let highQuality=window.innerWidth>=768;
try{
  const saved=trialStorage.getItem(qualityKey);
  if(saved==='high'||saved==='smooth')highQuality=saved==='high';
}catch(_){}
let renderWidth=0,renderHeight=0;
// The host has already rotated and sized the game viewport.
function islandViewport(){return {w:window.innerWidth,h:window.innerHeight}}
function applyQualitySetting({w,h}=islandViewport()) {
        if(!renderer||graphicsPaused||w<=0||h<=0)return;
        const ratio=Math.min(window.devicePixelRatio||1,highQuality?2.25:1.5);
        // setPixelRatio already resizes the current drawing buffer.
        if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
        if(w!==renderWidth||h!==renderHeight||canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){
          renderer.setSize(w,h,false);
          renderWidth=w;renderHeight=h;
        }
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
          uniform float vista;
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            wp.xyz += cameraPosition*vista;
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform float vista;
          uniform float duskV;
          uniform float uRain;
          uniform sampler2D uCloudWash;
          uniform vec3 uTopColor;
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
              // The sun descends into the haze before the moon rises over the same sea path.
              float lunar = smoothstep(.60,.90,duskV);
              float daylight = 1.-smoothstep(.50,.68,duskV);
              float d = length(dir-uSunDir);
              float broad = 1./(1.+d*d*11.);
              float glow = 1./(1.+d*d*82.);
              float aureole = 1./(1.+d*d*710.);
              float lit = max(daylight,lunar)*(1.-uRain*.78);
              vec3 gold = mix(vec3(1.,.807,.388),vec3(.25,.56,1.),lunar);
              vec3 col = mix(uHorizonColor,uMidColor,smoothstep(.012,.345-.064*duskV,h));
              col = mix(col,uTopColor,smoothstep(.15,.73,h));
              col = mix(col, gold, broad*(.41-.27*lunar)*lit);
              col += (vec3(.123,.068,.029)*broad+vec3(.105,.071,.054)*glow)*lit;
              col = mix(col,vec3(.79,.81,.91)*dot(col,vec3(.32,.62,.18)),.6*uRain);

              // Two scales of drifting pigment. A shifted sample picks out the lit
              // lip of each cloud bank without marching rays or drawing extra layers.
              float cloud=0.;
              vec3 paint=vec3(0.);
              if(h>.008){
                vec2 uv=dir.xz*(.285/(h+.245))+vec2(uTime*.00135,0.);
                vec2 wisps=texture2D(uCloudWash,uv*2.32+vec2(.14,uTime*.0008)).rg;
                vec2 drift=.034*(wisps-.5);
                float bank=texture2D(uCloudWash,uv+drift).r;
                float edge=texture2D(uCloudWash,uv+drift+dir.xz*.012).r;
                float n=bank+.29*(wisps.y-.5)+uRain*.135;
                float rim=smoothstep(.018,.143,bank-edge+.06*(.56-n));
                float cover=smoothstep(.475,.59,n);
                float veil=smoothstep(.515,.72,wisps.x)*.32;
                cloud=(cover*.85+veil*(1.-cover))*smoothstep(.008,.117,h);
                float light=clamp(.16+.4*broad+.44*rim+.17*wisps.x-.34*cover+.25*(1.-h),0.,1.);
                paint=mix(uCloudShadow,uCloudLight,light);
                paint+=gold*rim*(.095+.23*broad)*lit;
                paint=mix(paint,uCloudShadow,uRain*.42);
              }

              float radius=mix(.041,.033,lunar);
              vec3 disc=mix(vec3(1.,.999,.903),vec3(1.,.965,.865),lunar);
              if(lunar>.0 && d<.04){
                vec2 st=(dir.xy-uSunDir.xy)/radius;
                float sea=texture2D(uCloudWash,.18*st+.33).g;
                disc-=vec3(.18,.117,.048)*smoothstep(.36,.67,sea)*lunar;
              }
              float core=(1.-smoothstep(radius-.0018,radius+.0018,d))*lit;
              col=mix(col,paint,cloud);
              col+=mix(vec3(.24,.169,.106),vec3(.15,.22,.36),lunar)
                   *(.68*glow+aureole)*lit*(1.-.44*cloud);
              col=mix(col,disc,core*(1.-.09*cloud));
              gl_FragColor=vec4(col,1.);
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
const islandPeaks=[];
const mountainMat = new THREE.ShaderMaterial({
        uniforms: mountainUniforms,
        vertexShader: `
          attribute vec3 peakOffset;
          varying vec3 vWorldPos;
          varying vec3 vNormalW;
          varying float vElev, vLayer;
          void main() {
            vLayer = smoothstep(295.,555.,length(peakOffset.xz-cameraPosition.xz));
            vElev = clamp((position.y + 8.0) / 72.0, 0.0, 1.0);
            vec4 wp = modelMatrix * vec4(position + peakOffset, 1.0);
            vWorldPos = wp.xyz;
            vNormalW = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform float vista; uniform float uNightMix;
          uniform vec3 uMist, uPeak, uRidgeLight;
          uniform vec3 uSunDir;
          varying vec3 vWorldPos;
          varying vec3 vNormalW;
          varying float vElev, vLayer;
          uniform sampler2D uCloudWash;
          void main() {
            if (vista > 0.5) {
              // The outer peaks are 395–480 units from the island centre.
              vec3 ray = vWorldPos-cameraPosition;
              float dist = length(ray);
              float falloff = mix(smoothstep(235.,585.,dist),vLayer,.74);
              vec2 washUV = vWorldPos.xz*vec2(.003,.002)+vWorldPos.y*.00085;
              vec2 grain = texture2D(uCloudWash,washUV).rg-.5;
              // Broad washes on the flank facing the sun, broken up by the
              // same paper texture as the clouds. Keep the leeward side cool.
              vec3 normal = normalize(vNormalW);
              vec3 lateral = uSunDir-ray*(dot(uSunDir,ray)/(dist*dist));
              float light = dot(normal,normalize(lateral+vec3(0.,.085,0.)));
              float slope = smoothstep(.10,.66,light+.36*grain.g);
              float fine = smoothstep(.42,.74,light+.46*grain.r);
              float brushed = (.19*slope+.13*fine)*(1.-.32*falloff);
              float low = 1.-smoothstep(-10.,110.,vWorldPos.y);
              float warm = max(0.,dot(ray/dist,uSunDir));
              warm *= warm; warm *= warm;
              vec3 ridge = mix(uPeak,uRidgeLight,.20*warm+brushed);
              vec3 mist = mix(uMist,uRidgeLight,warm*.57);
              float veil = .02+.6*falloff+low*(.55-.28*falloff)+.12*grain.r;
              veil+=.16*(1.-smoothstep(-2.,27.,vWorldPos.y+grain.g*18.));
              gl_FragColor = vec4(mix(ridge,mist,clamp(veil,0.,1.)),1.);
              return;
            }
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
        islandPeaks.push(
          {geo:makeRidgedPeakGeo(mr,mh,i*1.3),translation:new THREE.Vector3(mx,-6+mh*.44,mz)},
          {geo:makeRidgedPeakGeo(mr*.72,mh*.68,i*2.7+1.1),
           translation:new THREE.Vector3(mx+Math.cos(ang+1.5)*mr*.58,-6+mh*.30,mz+Math.sin(ang+1.5)*mr*.58)}
        );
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
        let bedY=y+(-13-y)*lane;
        // Excavate beneath the pool liner and the stairs to the private jetty.
        if(x>=-102&&x<=-94&&z>=57&&z<=74.2)bedY=Math.min(4.32,bedY);
        if(x>=-94.4&&x<=-87&&z>=53&&z<=65)bedY=Math.min(bedY,5.67+(z-65)*.51);
        posAttr.setY(i,bedY);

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
          uniform vec3 uReflectColor, uSeaHaze;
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
            waterCol = mix(waterCol, vista>.5 ? uSeaHaze : skyHorizonTint, horizonFade * 0.72);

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
