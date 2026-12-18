'use strict';
const cardinals = [
        { label: 'N', angle: 0 },
        { label: 'E', angle: Math.PI / 2 },
        { label: 'S', angle: Math.PI },
        { label: 'W', angle: -Math.PI / 2 }
      ];
function wrapAngle(a) {
        while (a > Math.PI) a -= Math.PI * 2;
        while (a < -Math.PI) a += Math.PI * 2;
        return a;
      }
function updateCompass() {
        // Camera forward yaw (0 = looking -Z = North)
        const viewHeading = wrapAngle(-state.camYaw);
        if (compassTicksEl) {
          compassTicksEl.style.transform = `rotate(${(-viewHeading).toFixed(3)}rad)`;
        }

        // Find nearest uncollected shard, or lighthouse if all collected
        let targetPos = null;
        let targetLabel = '';
        let bestDist = Infinity;

        const nav=window.islandPost?.route();
        if(nav){
          targetPos=nav;
          const high=nav.spot==='skyisland'&&state.pos.y<SKY_ISLAND_Y-4;
          const upstairs=nav.spot==='homeindoor'&&nav.y>state.pos.y+3;
          bestDist=Math.hypot(nav.x-state.pos.x,nav.z-state.pos.z,(high||upstairs)?nav.y-state.pos.y:0);
          targetLabel=high?'⚑ 浮空島 ↑':'⚑ '+nav.label;
        }else shards.forEach((s) => {
          if (s.collected) return;
          const d = Math.hypot(s.x-state.pos.x,s.z-state.pos.z,s.baseY-state.pos.y-1);
          if (d < bestDist) {
            bestDist = d;
            targetPos = { x: s.x, z: s.z };
            targetLabel = aboveSkyIsland(s.x,s.baseY,s.z) && state.pos.y<SKY_ISLAND_Y-4
              ? '浮空島在上方，可搭熱氣球' : s.name;
          }
        });

        if (!targetPos) {
          targetPos = { x: LIGHTHOUSE_POS.x, z: LIGHTHOUSE_POS.z };
          bestDist = Math.hypot(targetPos.x - state.pos.x, targetPos.z - state.pos.z);
          targetLabel = state.lighthouseLit ? '燈塔已點亮' : '前往燈塔點亮';
        }

        const dx = targetPos.x - state.pos.x;
        const dz = targetPos.z - state.pos.z;
        const worldAngle = Math.atan2(dx, -dz);
        const rel = wrapAngle(worldAngle - viewHeading);
        if (compassTargetEl) {
          compassTargetEl.style.transform = `rotate(${rel.toFixed(3)}rad)`;
        }
        // V30: Update Active Food Buff Chip
        if (buffChipEl) {
          if (state.activeBuff && state.activeBuff.until > Date.now()) {
            const remSec = Math.ceil((state.activeBuff.until - Date.now()) / 1000);
            hudText(buffChipEl,`${state.activeBuff.label} • ${remSec}s`);
            buffChipEl.classList.add('show');
          } else {
            if (state.activeBuff) state.activeBuff = null;
            buffChipEl.classList.remove('show');
          }
        }

        hudText(compassDistEl,`${targetLabel} • ${Math.round(bestDist)} m`);
      }
const skySunset = {
        top: new THREE.Color(0x4b5699),
        mid: new THREE.Color(0xdc7e82),
        horizon: new THREE.Color(0xffcc8c),
        fog: new THREE.Color(0xf0b294)
      };
const skyNight = {
        top: new THREE.Color(0x0b1026),
        mid: new THREE.Color(0x1f2852),
        horizon: new THREE.Color(0x4b436e),
        fog: new THREE.Color(0x282b4d)
      };
const vOn={value:1},vNight={value:0};
skyUniforms.vista=oceanUniforms.vista=grassUniforms.vista=mountainUniforms.vista=vOn;
skyUniforms.duskV=vNight;

// A small repeating noise tile shared by clouds and lunar markings. Build once
// with a private seed so the world's procedural layout never depends on the sky.
function makeCloudWash(){
  const size=128, data=new Uint8Array(size*size*4);
  let seed=353;
  for(let channel=0;channel<2;channel++){
    const sum=new Float32Array(size*size);
    for(let f=8, a=.54;f<=64;f*=2,a*=.5){
      const grid=new Float32Array(f*f);
      for(let i=0;i<grid.length;i++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        grid[i]=seed/4294967296;
      }
      for(let y=0;y<size;y++){
        const v=y*f/size, row=Math.floor(v), lo=row*f, hi=((row+1)%f)*f;
        const fy=v-row, wy=fy*fy*(3-2*fy);
        for(let x=0;x<size;x++){
          const u=x*f/size, left=Math.floor(u), right=(left+1)%f;
          const fx=u-left, wx=fx*fx*(3-2*fx);
          const top=grid[lo+left]*(1-wx)+grid[lo+right]*wx;
          const bottom=grid[hi+left]*(1-wx)+grid[hi+right]*wx;
          sum[y*size+x]+=a*(top*(1-wy)+bottom*wy);
        }
      }
    }
    for(let i=0;i<sum.length;i++)data[i*4+channel]=Math.round(sum[i]*250);
  }
  const tex=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.magFilter=THREE.LinearFilter;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;
  tex.needsUpdate=true;
  return tex;
}

const goldenHour=(()=>{
  skyUniforms.uCloudWash=mountainUniforms.uCloudWash={value:makeCloudWash()};
  skyUniforms.uRain={value:0};
  mountainUniforms.uMist={value:scene.fog.color};
  mountainUniforms.uPeak={value:new THREE.Color()};
  mountainUniforms.uRidgeLight={value:new THREE.Color()};
  oceanUniforms.uSeaHaze={value:new THREE.Color()};

  // All layers use the same three keys. Twilight retains a rose horizon
  // while the upper sky has already settled into violet.
  const palette=[
    [skyUniforms.uTopColor.value,         0x505ea9,0x242968,0x080f2e],
    [skyUniforms.uMidColor.value,         0xf67885,0x744db3,0x14295a],
    [skyUniforms.uHorizonColor.value,     0xffd79d,0xffac8c,0x425f95],
    [skyUniforms.uCloudLight.value,       0xffe8ae,0xffb999,0x506d9c],
    [skyUniforms.uCloudShadow.value,      0xc26a85,0x694487,0x16234d],
    [mountainUniforms.uPeak.value,        0x634468,0x372f65,0x101c44],
    [mountainUniforms.uRidgeLight.value,  0xffb26f,0xfa8996,0x618bc2],
    [oceanUniforms.uSeaHaze.value,        0xffca95,0xdd8e9e,0x233b67],
    [oceanUniforms.uReflectColor.value,   0xffda86,0xffb883,0xb6d9ff],
    [scene.fog.color,                     0xffba9d,0xd890ab,0x344f80],
    [sunLight.color,                      0xffb865,0xff956b,0x86b1ff],
    [hemiLight.color,                     0xffdec7,0xd8b1ef,0x829ae9],
    [islandGilt.value,                    0x351b03,0x341215,0x0b1628],
    [rimLight.color,                      0xffbf81,0xff9d99,0x99c3ff]
  ].map(([out,a,b,c])=>[out,new THREE.Color(a),new THREE.Color(b),new THREE.Color(c)]);
  const smooth=THREE.MathUtils.smoothstep;
  return {
    rain:0,
    apply(t){
      const a=smooth(t,0,.52), b=smooth(t,.52,1);
      for(let i=0;i<palette.length;i++){
        const p=palette[i];
        p[0].copy(p[1]).lerp(p[2],a).lerp(p[3],b);
      }
      const rain=this.rain;
      skyUniforms.uRain.value=rain;
      scene.fog.density=.0062+.00125*rain;
      const sun=skyUniforms.uSunDir.value;
      sun.set(-.30,.228-.138*smooth(t,0,.67)+.182*smooth(t,.61,1),-1).normalize();
      islandGilt.value.multiplyScalar(1-.73*rain);
      sunLight.intensity=(1.65-.49*a-.48*b)*(1-.27*rain);
      hemiLight.intensity=1.01-.17*a-.22*b;
      rimLight.intensity=.56-.08*a-.06*b;
      starMat.opacity=smooth(t,.315,.91)*(1-.94*rain);
    }
  };
})();

// Keep the same points buffer and draw call. Project a fixed celestial sphere
// and shade the stars independently of the fog used for objects on land.
starMat.onBeforeCompile=shader=>{
  shader.uniforms.vista=vOn;
  shader.uniforms.skyClock=skyUniforms.uTime;
  shader.uniforms.orb=skyUniforms.uSunDir;
  shader.uniforms.starCloud=skyUniforms.uCloudWash;
  const header='uniform float vista;\nvarying vec3 vStar;\nvarying vec2 vStarUV;\n';
  shader.vertexShader=header+'uniform float skyClock;\nuniform vec3 orb;\n'+shader.vertexShader.replace(
    '#include <logdepthbuf_vertex>',`
    vStar=vec3(0.);
    vStarUV=vec2(0.);
    if(vista>.5){
      vec3 direction=normalize(position);
      gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);
      vStarUV=direction.xz*(.285/(direction.y+.245))+vec2(skyClock*.00135,0.);
      float seed=fract(dot(position,vec3(.311,.217,.443)));
      float bright=seed*seed;
      float wave=.85+.15*sin(skyClock*(.55+seed)+position.x);
      float haze=smoothstep(.125,.255,direction.y)*smoothstep(.04,.12,length(direction-orb));
      gl_PointSize=size*(1.12+2.4*bright);
      vStar=vec3(bright,wave*haze,fract(position.y*.381));
    }
    #include <logdepthbuf_vertex>`);
  shader.fragmentShader=header+'uniform sampler2D starCloud;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
    #include <fog_fragment>
    if(vista>.5){
      vec2 q=abs(gl_PointCoord*2.-1.);
      float r2=dot(q,q);
      float pin=1.-smoothstep(.0,.20,r2);
      float halo=max(0.,1.-r2);
      float glint=max(0.,1.-min(q.x,q.y)*10.)*smoothstep(.72,.99,vStar.x);
      vec3 ink=mix(vec3(.68,.83,1.),vec3(1.,.89,.64),vStar.z);
      float clear=1.-.92*smoothstep(.45,.62,texture2D(starCloud,vStarUV).r);
      gl_FragColor=vec4(ink,clear*opacity*vStar.y*(.47+.53*vStar.x)*(pin+halo*(.21*halo+.45*glint)));
    }`);
};

// Feather the sides and ends of the two existing lighthouse cones. The path
// lanterns use the same view-angle falloff on their small halo spheres.
function featherLantern(shader){
  shader.uniforms.vista=vOn;
  const header='varying vec3 lampPos, lampView;\n';
  shader.vertexShader=header+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    lampPos=position;
    lampView=-(modelViewMatrix*vec4(position,1.)).xyz*mat3(modelViewMatrix);`);
  shader.fragmentShader='uniform float vista;\n'+header+shader.fragmentShader.replace('#include <fog_fragment>',`
    #include <fog_fragment>
    if(vista>.5){
      #ifdef DOUBLE_SIDED
        // Analytic cone normal (radius/length = 1/8) avoids seams at the tip.
        vec3 axis=normalize(vec3(lampPos.xy,-lampPos.z/64.));
        float facing=abs(dot(axis,normalize(lampView)));
        float lampRange=clamp(-lampPos.z/68.,0.,1.);
        float fade=1.-smoothstep(.13,1.,lampRange);
        gl_FragColor.rgb=mix(vec3(1.,.851,.51),vec3(1.,.934,.79),facing);
        gl_FragColor.a*=facing*facing*fade*(1.06-.54*lampRange);
      #else
        float facing=max(0.,dot(normalize(lampPos),normalize(lampView)));
        gl_FragColor.rgb=vec3(1.,.624,.222);
        gl_FragColor.a*=facing*facing*facing;
      #endif
    }`);
}
beamMat.onBeforeCompile=haloMat.onBeforeCompile=featherLantern;

// Blend the nearby moving puffs into the painted sky, including at grazing angles.
skyCloudMat.onBeforeCompile=shader=>{
  shader.uniforms.vista=vOn;
  shader.fragmentShader='uniform float vista;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
    #include <fog_fragment>
    if(vista>.5){
      float edge=max(0.,dot(normal,normalize(vViewPosition)));
      gl_FragColor.a*=edge*edge*edge;
    }`);
};

const bar=document.createElement('div');
bar.id='vistaBar';
bar.setAttribute('aria-label','畫質與天色下拉選單');
const vistaToggleBtn=document.createElement('button');
vistaToggleBtn.id='vista-toggle-btn';
vistaToggleBtn.type='button';
vistaToggleBtn.textContent='✨ 光影 ▾';
vistaToggleBtn.setAttribute('aria-expanded','false');
const vistaPanel=document.createElement('div');
vistaPanel.id='vistaPanel';
vistaPanel.setAttribute('role','menu');
function closeVistaPanel(){
 vistaPanel.classList.remove('open');
 vistaToggleBtn.classList.remove('open');
 vistaToggleBtn.setAttribute('aria-expanded','false');
}
vistaToggleBtn.onclick=(e)=>{
 if(e&&e.stopPropagation)e.stopPropagation();
 const willOpen=!vistaPanel.classList.contains('open');
 if(willOpen){
  closeMenuDropdown();
  const ep=document.getElementById('emote-popover');
  if(ep)ep.classList.remove('open');
  const eb=document.getElementById('emote-btn');
  if(eb)eb.classList.remove('active');
 }
 vistaPanel.classList.toggle('open',willOpen);
 vistaToggleBtn.classList.toggle('open',willOpen);
 vistaToggleBtn.setAttribute('aria-expanded',String(willOpen));
};
const qLabel=document.createElement('div');
qLabel.className='vista-sec-label';
qLabel.textContent='畫質';
const qGrid=document.createElement('div');
qGrid.className='vista-grid';
const qualityButtons=[{label:'原貌',val:0},{label:'精緻',val:1}].map(cfg=>{
 const b=document.createElement('button');
 b.type='button';b.textContent=cfg.label;b.dataset.vistaQuality=String(cfg.val);
 b.onclick=()=>{vOn.value=cfg.val;closeVistaPanel();};
 qGrid.append(b);return b;
});
const tLabel=document.createElement('div');
tLabel.className='vista-sec-label';
tLabel.textContent='天色';
const tGrid=document.createElement('div');
tGrid.className='vista-grid';
const timeSpecs=[
 {id:'auto',label:'自動',idx:0},
 {id:'sunset',label:'夕陽',idx:1},
 {id:'dusk',label:'紫暮',idx:2},
 {id:'night',label:'月夜',idx:3}
];
const timeButtons=timeSpecs.map(spec=>{
 const b=document.createElement('button');
 b.type='button';b.textContent=spec.label;b.dataset.vistaTime=spec.id;
 b.onclick=()=>{
  skyModeIdx=spec.idx;
  state.skyMode=spec.id;
  // Both time controls follow the same gradual transition in updateAtmosphere.
  closeVistaPanel();
 };
 tGrid.append(b);return b;
});
vistaPanel.append(qLabel,qGrid,tLabel,tGrid);
bar.append(vistaToggleBtn,vistaPanel);
bar.hidden=true;
const hudRowEl=document.querySelector('.hud-row');
const menuWrapEl=document.getElementById('menu-dropdown-wrap');
if(hudRowEl&&menuWrapEl&&menuWrapEl.parentNode===hudRowEl){
 const rightGroup=document.createElement('div');
 rightGroup.className='hud-right-group';
 hudRowEl.insertBefore(rightGroup,menuWrapEl);
 rightGroup.append(document.getElementById('family-dock'),bar,menuWrapEl);
}else if(hudRowEl){
 hudRowEl.append(bar);
}else{
 document.body.append(bar);
}
function syncWishCardWidth(){
 const pill=document.querySelector('.hud-row > .pill');
 const wc=document.getElementById('wish-card');
 if(pill&&wc&&pill.getBoundingClientRect){
  const w=Math.round(pill.getBoundingClientRect().width);
  if(w>=130&&w<=280)wc.style.setProperty('--wish-flush-w',w+'px');
 }
}
window.addEventListener('resize',syncWishCardWidth);
setTimeout(syncWishCardWidth,120);
document.addEventListener('pointerdown',(e)=>{
 if(vistaPanel.classList.contains('open')&&!bar.contains(e.target))closeVistaPanel();
});
for(const k of ['pointerdown','touchstart','mousedown','click'])bar.addEventListener(k,e=>e.stopPropagation());
const vMap=document.createElement('canvas');
vMap.width=vMap.height=512;
const vCtx=vMap.getContext('2d'),vData=vCtx.createImageData(512,512);
let vSeed=4758;
function vr(){vSeed=(Math.imul(vSeed,1664525)+1013904223)>>>0;return vSeed/4294967296}
function trailV(x,z){return Math.min(getPathDistance(x,z),distToSeg(x,z,0,32,-2,26),distToSeg(x,z,0,32,0,41))+.14*Math.sin(z*2+x)+.07*Math.cos(x*5-z)}
for(let j=0;j<512;j++)for(let i=0;i<512;i++){
 const x=i/16-16,z=j/16+12,q=4*(j*512+i),d=trailV(x,z)+.22*(vr()-.5);
 vData.data[q]=255*(1-smoothstep(.86,1.76,d));vData.data[q+1]=70+vr()*140+22*Math.sin(z*2+x);vData.data[q+3]=255;
}
