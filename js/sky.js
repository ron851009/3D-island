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

        shards.forEach((s) => {
          if (s.collected) return;
          const d = Math.hypot(s.x - state.pos.x, s.z - state.pos.z);
          if (d < bestDist) {
            bestDist = d;
            targetPos = { x: s.x, z: s.z };
            targetLabel = s.name;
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
            buffChipEl.textContent = `${state.activeBuff.label} • ${remSec}s`;
            buffChipEl.classList.add('show');
          } else {
            if (state.activeBuff) state.activeBuff = null;
            buffChipEl.classList.remove('show');
          }
        }

        compassDistEl.textContent = `${targetLabel} • ${Math.round(bestDist)} m`;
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
  const md=document.getElementById('menu-dropdown');
  if(md)md.classList.remove('open');
  const mt=document.getElementById('menu-toggle-btn');
  if(mt)mt.setAttribute('aria-expanded','false');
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
 {id:'auto',label:'自動',idx:0,mix:null},
 {id:'sunset',label:'夕陽',idx:1,mix:0},
 {id:'dusk',label:'紫暮',idx:2,mix:0.52},
 {id:'night',label:'月夜',idx:3,mix:1}
];
const timeButtons=timeSpecs.map(spec=>{
 const b=document.createElement('button');
 b.type='button';b.textContent=spec.label;b.dataset.vistaTime=spec.id;
 b.onclick=()=>{
  skyModeIdx=spec.idx;
  state.skyMode=spec.id;
  skyBtn.innerHTML=skyModes[skyModeIdx].icon+'<span>天色</span>';
  state.currentSkyMix=spec.mix===null?Math.min(1,state.shardsCollected/TOTAL_SHARDS):spec.mix;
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
 rightGroup.append(bar,menuWrapEl);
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
