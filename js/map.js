'use strict';
document.getElementById('restart-btn').addEventListener('click', resetGame);
const MAP_BG_DATA_URI='./map.jpg?v=0c43e9901570';
const mapBgImg = new Image();
let mapBgReady = false;
mapBgImg.onload = () => {
        mapBgReady = true;
        if (mapModal.classList.contains('open')) drawMinimap();
      };
mapBgImg.src = MAP_BG_DATA_URI;
const wishPin={id:wishArrival.id,label:wishArrival.name,name:wishArrival.name,
  wx:wishArrival.x,wz:wishArrival.z,u:.446,v:.104,lu:.446,lv:.184,skipIdw:true};
const MAP_LANDMARKS = [
        wishPin,
        { id: 'skyisland',   label: '雲端浮空島', name: '雲端浮空島',       wx: -48,  wz: 44,   fixedY: 44.8, u: 0.175, v: 0.19,  lu: 0.175, lv: 0.29,  skipIdw: true },
        { id: 'crystal',     label: '水晶洞',     name: '星光水晶洞窟島',   wx: 146,  wz: -138, u: 0.65,  v: 0.13,  lu: 0.65,  lv: 0.215 },
        { id: 'waterfall',   label: '飛瀑峰',     name: '北峰飛瀑懸崖',     wx: -8,   wz: -72,  u: 0.44,  v: 0.28,  lu: 0.44,  lv: 0.355 },
        { id: 'lighthouse',  label: '燈塔岬',     name: '山頂燈塔岬',       wx: 22,   wz: -44,  u: 0.68,  v: 0.31,  lu: 0.68,  lv: 0.395 },
        { id: 'flowerfield', label: '風車丘',     name: '海上風車花田島',   wx: -154, wz: -126, u: 0.28,  v: 0.39,  lu: 0.28,  lv: 0.455 },
        { id: 'village',     label: '小屋農莊',   name: '海灣小村落',       wx: 0,    wz: 22,   u: 0.51,  v: 0.45,  lu: 0.51,  lv: 0.545 },
        { id: 'ruins',       label: '花樹遺跡',   name: '西岸櫻花遺跡',     wx: -76,  wz: 12,   u: 0.31,  v: 0.58,  lu: 0.31,  lv: 0.655 },
        { id:'starpark',label:'星潮遊樂島',name:'星潮遊樂島',wx:154,wz:-62,u:.854,v:.245,lu:.852,lv:.318 },
        { id: 'carnival',    label: '夢想市集', name: '夢想市集', wx: 102,  wz: -38,  u: 0.73,  v: 0.59,  lu: 0.73,  lv: 0.67  },
        { id: 'train',       label: '海灣小火車', name: '海灣小火車車站',   wx: window.__trainStations[0].x, wz: window.__trainStations[0].z, u: 0.39, v: 0.71, lu: 0.39, lv: 0.775 },
        { id: 'shipwreck',   label: '沉船秘境',   name: '東岸沉船秘境',     wx: 140,  wz: 16,   u: 0.86,  v: 0.42,  lu: 0.86,  lv: 0.498 },
        { id: 'hotspring',   label: '溫泉島',     name: '露天溫泉火山島',   wx: -148, wz: 138,  u: 0.18,  v: 0.80,  lu: 0.18,  lv: 0.892 },
        { id: 'coral',       label: '珊瑚島',     name: '南海珊瑚離島',     wx: 24,   wz: 68,   u: 0.59,  v: 0.86,  lu: 0.59,  lv: 0.945 },
        { id: 'jellyfish',   label: '水母灣',     name: '發光水母灣',       wx: 142,  wz: 134,  u: 0.82,  v: 0.80,  lu: 0.82,  lv: 0.905 }
      ];
const IDW_ANCHORS = MAP_LANDMARKS.filter((lm) => !lm.skipIdw);
function aboveSkyIsland(x,y,z){
        return y>32 && Math.hypot(x-SKY_ISLAND_X,z-SKY_ISLAND_Z)<15;
      }
function worldToIllustratedMap(wx, wz, w, h, wy) {
        if (aboveSkyIsland(wx,wy,wz)) {
          const sky=MAP_LANDMARKS.find(p=>p.id==='skyisland');
          return { x: sky.u*w, y: sky.v*h };
        }
        let near=null,nearSq=14*14;
        let sumW = 0;
        let sumU = 0;
        let sumV = 0;
        for (let i = 0; i < IDW_ANCHORS.length; i++) {
          const a = IDW_ANCHORS[i];
          const dx = wx - a.wx;
          const dz = wz - a.wz;
          const distSq = dx * dx + dz * dz;
          if (distSq < 9) {
            return { x: a.u * w, y: a.v * h };
          }
          if (distSq<nearSq) {near=a;nearSq=distSq}
          const weight = 1 / (distSq + 420);
          sumW += weight;
          sumU += weight * a.u;
          sumV += weight * a.v;
        }
        // Blend slightly with linear span for far-out sea positions
        const linU = Math.max(0.06, Math.min(0.94, wx / 440 + 0.5));
        const linV = Math.max(0.06, Math.min(0.94, wz / 440 + 0.5));
        const idwU = sumU / sumW;
        const idwV = sumV / sumW;
        const distOrigin = Math.hypot(wx, wz);
        const blendLin = Math.max(0, Math.min(0.45, (distOrigin - 165) / 180));
        const finalU = Math.max(0.06, Math.min(0.94, idwU * (1 - blendLin) + linU * blendLin));
        const finalV = Math.max(0.06, Math.min(0.94, idwV * (1 - blendLin) + linV * blendLin));
        // Ease out from the illustrated landmark instead of snapping on the
        // first step beyond its three-unit core.
        if (near) {
          const t=THREE.MathUtils.smoothstep(Math.sqrt(nearSq),3,14);
          return {x:(near.u+(finalU-near.u)*t)*w,y:(near.v+(finalV-near.v)*t)*h};
        }
        // Local correction only. Existing islands keep their exact chart projection.
        const r=WishSite.radius(wx,wz);
        if(r<38){
          const k=1-smoothstep(24,38,r);
          return {x:w*(finalU+k*(wishPin.u+(wx-WishSite.x)*.0014-finalU)),
            y:h*(finalV+k*(wishPin.v+(wz-WishSite.z)*.0011-finalV))};
        }
        return { x: finalU * w, y: finalV * h };
      }
function drawMapDiamond(ctx, x, y, rx, ry, fill, glowColor, pulse) {
        ctx.save();
        // Soft outer glow
        const grad = ctx.createRadialGradient(x, y, 1, x, y, ry * (2.1 + pulse * 0.5));
        grad.addColorStop(0, glowColor);
        grad.addColorStop(1, 'rgba(255, 220, 120, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, ry * (2.1 + pulse * 0.5), 0, Math.PI * 2);
        ctx.fill();

        // Crisp 4-point diamond gem
        ctx.beginPath();
        ctx.moveTo(x, y - ry);
        ctx.lineTo(x + rx, y);
        ctx.lineTo(x, y + ry);
        ctx.lineTo(x - rx, y);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#fff9df';
        ctx.stroke();

        // Bright center sparkle
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y - ry * 0.12, rx * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
function drawPlayerPin(ctx, x, y, pulse) {
        ctx.save();
        // Expanding soft ring on ground
        ctx.strokeStyle = `rgba(255, 118, 102, ${0.65 - pulse * 0.45})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(x, y, 10 + pulse * 14, 0, Math.PI * 2);
        ctx.stroke();

        // Drop shadow under pin tip
        ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
        ctx.beginPath();
        ctx.ellipse(x, y + 2, 10, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Coral-red teardrop pin
        const pinH = 34;
        const pinR = 13.5;
        const cy = y - pinH + pinR;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x - pinR * 1.15, y - pinH * 0.35, x - pinR, cy + 2, x - pinR, cy);
        ctx.arc(x, cy, pinR, Math.PI, 0, false);
        ctx.bezierCurveTo(x + pinR, cy + 2, x + pinR * 1.15, y - pinH * 0.35, x, y);
        ctx.closePath();
        const pinGrad = ctx.createLinearGradient(x, cy - pinR, x, y);
        pinGrad.addColorStop(0, '#ff7364');
        pinGrad.addColorStop(1, '#d9382e');
        ctx.fillStyle = pinGrad;
        ctx.fill();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#fff6e8';
        ctx.stroke();

        // White inner dot
        ctx.fillStyle = '#fffaf0';
        ctx.beginPath();
        ctx.arc(x, cy, 4.8, 0, Math.PI * 2);
        ctx.fill();

        // Crisp "你" label directly beneath pin
        ctx.font = '800 22px -apple-system, BlinkMacSystemFont, "PingFang TC", "Microsoft JhengHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.lineWidth = 5.5;
        ctx.strokeStyle = 'rgba(18, 22, 34, 0.9)';
        ctx.lineJoin = 'round';
        ctx.strokeText('你', x, y + 6);
        ctx.fillStyle = '#fff7e6';
        ctx.fillText('你', x, y + 6);
        ctx.restore();
      }
function drawMinimap() {
        const w = mapCanvas.width;
        const h = mapCanvas.height;
        const now = performance.now() * 0.001;
        const pulse = (Math.sin(now * 3.2) + 1) * 0.5;
        mapCtx.clearRect(0, 0, w, h);

        // 1. Illustrated Ghibli Nautical Base Map
        if (mapBgReady) {
          mapCtx.drawImage(mapBgImg, 0, 0, w, h);
        } else {
          mapCtx.fillStyle = '#194558';
          mapCtx.fillRect(0, 0, w, h);
        }

        // 2. Pulsing Lighthouse Warm Beacon Glow
        const lhX = 0.68 * w;
        const lhY = 0.265 * h;
        const lhGrad = mapCtx.createRadialGradient(lhX, lhY, 2, lhX, lhY, 34 + pulse * 12);
        lhGrad.addColorStop(0, 'rgba(255, 240, 170, 0.85)');
        lhGrad.addColorStop(0.45, 'rgba(255, 185, 72, 0.32)');
        lhGrad.addColorStop(1, 'rgba(255, 170, 60, 0)');
        mapCtx.fillStyle = lhGrad;
        mapCtx.beginPath();
        mapCtx.arc(lhX, lhY, 34 + pulse * 12, 0, Math.PI * 2);
        mapCtx.fill();

        // Twin destinations use the same pin coordinates as touch and navigation.
        mapCtx.save();
        mapCtx.scale(w/880,h/880);
        const ink='#65442e',sand='#ffe4a1',coral='#df7051',jade='#419495';
        function disk(x,y,rx,ry,color,line=ink,width=2){
          mapCtx.beginPath();mapCtx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
          mapCtx.fillStyle=color;mapCtx.fill();
          if(line){mapCtx.strokeStyle=line;mapCtx.lineWidth=width;mapCtx.stroke()}
        }
        function beam(x,y,X,Y,color,width){
          mapCtx.beginPath();mapCtx.moveTo(x,y);mapCtx.lineTo(X,Y);
          mapCtx.strokeStyle=color;mapCtx.lineWidth=width;mapCtx.stroke();
        }
        // The star, outer promenade and four lawns echo the terrain below.
        const cx=880*wishPin.u,cy=880*wishPin.v;
        disk(cx,cy+18,62,27,'#89c9bf','#ffefc5');
        disk(cx,cy+12,55,25,'#ad7856');disk(cx,cy+6,55,24,'#a5ca76');
        disk(cx,cy+6,43,17,'#82bb7c',sand,5);
        for(const s of [-1,1])for(const t of [-1,1])beam(cx,cy+6,cx+s*30,cy+6+t*12,sand,3);
        mapCtx.beginPath();
        for(let j=0;j<10;j++){
          const r=j%2?13:28,a=j*Math.PI/5;
          mapCtx.lineTo(cx+r*Math.sin(a),cy-10-r*Math.cos(a));
        }
        mapCtx.closePath();mapCtx.fillStyle='#ffd368';mapCtx.fill();
        mapCtx.lineWidth=3;mapCtx.strokeStyle=ink;mapCtx.stroke();
        // A light dotted route bends west of the shipwreck's hit area.
        for(let i=0;i<18;i++){
          const u=i/18;
          disk(660+83*u-19*Math.sin(Math.PI*u),471-231*u,2.6,2.6,sand,null);
        }
        disk(749,226,65,32,'#87c4b5','#fff2c9',2);
        disk(750,223,56,30,'#b98655');disk(750,216,57,26,'#acd074');
        disk(747,218,42,16,'#f5cf81','#739959');
        disk(739,199,27,27,'#c9e3d4',ink,4);
        for(let j=0;j<10;j++){
          const a=j*Math.PI/5,x=739+26*Math.sin(a),y=199+26*Math.cos(a);
          beam(739,199,x,y,ink,1.55);disk(x,y+2,4.3,5.1,j%2?coral:sand,ink,1.5);
        }
        for(const s of [-1,1])beam(739,199,739+s*16,232,ink,4);
        disk(739,199,6,6,sand);disk(779,189,14,18,coral);
        disk(779,189,6,18,sand,ink,1.3);
        for(const s of [-1,1])beam(779+s*5,205,779+s*4,214,ink,1.8);
        disk(779,215,6,5,'#b07243');
        // Shop badge fills the former amusement landmark on the illustrated chart.
        disk(651,503,49,51,'#326e70',sand,4);
        disk(651,504,44,46,'#ffdf9d',ink,2);
        for(const s of [-1,1])beam(651+s*31,493,651+s*31,530,ink,5);
        for(let i=-3;i<4;i++){
          const x=651+i*10.3,c=i%2?coral:'#fff5d0';
          beam(651+i*7.9,477,x,492,c,11);
          disk(x,494,5.4,6.8,c,ink,1);
          disk(x,517,5.5,6,i%2?'#78ad59':coral,ink,1);
        }
        beam(622,476,680,476,ink,3);
        beam(615,525,687,525,ink,6);
        beam(621,532,681,532,'#b76e3d',11);
        mapCtx.restore();
        // 3. Crisp Region Labels with Dark Outline
        mapCtx.save();
        mapCtx.font = '700 21px -apple-system, BlinkMacSystemFont, "PingFang TC", "Microsoft JhengHei", sans-serif';
        mapCtx.textAlign = 'center';
        mapCtx.textBaseline = 'middle';
        mapCtx.lineJoin = 'round';
        MAP_LANDMARKS.forEach((lm) => {
          const lx = lm.lu * w;
          const ly = lm.lv * h;
          mapCtx.lineWidth = 5.5;
          mapCtx.strokeStyle = 'rgba(14, 24, 38, 0.86)';
          mapCtx.strokeText(lm.label, lx, ly);
          mapCtx.fillStyle = '#fff9ec';
          mapCtx.fillText(lm.label, lx, ly);
        });
        mapCtx.restore();

        // 4. Live Starlight Whale Indicator
        if (typeof whaleState !== 'undefined') {
          const {x:whWx,z:whWz}=whaleGroup.position;
          const whMap = worldToIllustratedMap(whWx, whWz, w, h);
          mapCtx.save();
          const wg = mapCtx.createRadialGradient(whMap.x, whMap.y, 1, whMap.x, whMap.y, 16);
          wg.addColorStop(0, 'rgba(158, 240, 255, 0.85)');
          wg.addColorStop(1, 'rgba(158, 240, 255, 0)');
          mapCtx.fillStyle = wg;
          mapCtx.beginPath();
          mapCtx.arc(whMap.x, whMap.y, 16, 0, Math.PI * 2);
          mapCtx.fill();
          mapCtx.fillStyle = '#bff6ff';
          mapCtx.beginPath();
          mapCtx.arc(whMap.x, whMap.y, 5.5, 0, Math.PI * 2);
          mapCtx.fill();
          mapCtx.strokeStyle = '#ffffff';
          mapCtx.lineWidth = 1.6;
          mapCtx.stroke();
          mapCtx.restore();
        }

        // 5. Live Sailboat Indicator
        if (typeof boatState !== 'undefined') {
          const bpMap = worldToIllustratedMap(boatState.x, boatState.z, w, h);
          mapCtx.save();
          mapCtx.fillStyle = '#fff5d6';
          mapCtx.strokeStyle = '#1a384c';
          mapCtx.lineWidth = 2;
          mapCtx.beginPath();
          mapCtx.moveTo(bpMap.x, bpMap.y - 10);
          mapCtx.lineTo(bpMap.x + 8, bpMap.y + 4);
          mapCtx.lineTo(bpMap.x - 6, bpMap.y + 4);
          mapCtx.closePath();
          mapCtx.fill();
          mapCtx.stroke();
          mapCtx.restore();
        }

        // 6. Uncollected Sun Shards (Glowing Golden Diamonds)
        shards.forEach((s, idx) => {
          if (s.collected) return;
          const p = worldToIllustratedMap(s.x, s.z, w, h, s.baseY);
          const sPulse = (Math.sin(now * 3.6 + idx * 0.9) + 1) * 0.5;
          drawMapDiamond(mapCtx, p.x, p.y, 8.5, 12.5, '#ffd666', 'rgba(255, 218, 102, 0.72)', sPulse);
        });

        if(mapGuide){
          const p=worldToIllustratedMap(mapGuide.x,mapGuide.z,w,h,mapGuide.y);
          mapCtx.save();
          mapCtx.translate(p.x,p.y);
          mapCtx.lineJoin='round';
          mapCtx.beginPath();mapCtx.moveTo(0,0);mapCtx.lineTo(0,-41);
          mapCtx.lineTo(29,-32);mapCtx.lineTo(0,-22);mapCtx.closePath();
          mapCtx.strokeStyle='#183e4b';mapCtx.lineWidth=8;mapCtx.stroke();
          mapCtx.strokeStyle='#fff5cf';mapCtx.lineWidth=4;mapCtx.stroke();
          mapCtx.fillStyle='#35e1c2';mapCtx.fill();mapCtx.restore();
        }
        // 7. Player Coral-Red Teardrop Pin + "你"
        const pxPos = state.pos.x;
        const pzPos = state.pos.z;
        const pyPos = state.pos.y;
        const pl = worldToIllustratedMap(pxPos, pzPos, w, h, pyPos);
        drawPlayerPin(mapCtx, pl.x, pl.y, pulse);
      }
mapCanvas.addEventListener('click', (e) => {
        const rect = mapCanvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const u = (e.clientX - rect.left) / rect.width;
        const v = (e.clientY - rect.top) / rect.height;
        let best = null;
        let bestDist = 0.088;
        for (let i = 0; i < MAP_LANDMARKS.length; i++) {
          const lm = MAP_LANDMARKS[i];
          const d1 = Math.hypot(u - lm.u, v - lm.v);
          const d2 = Math.hypot(u - lm.lu, v - lm.lv);
          const d = Math.min(d1, d2);
          if (d < bestDist) {
            bestDist = d;
            best = lm;
          }
        }
        if (best) {
          closeMapModal();
          teleportToSpot(best.name, best.wx, best.wz, best.fixedY, best.id === 'train' ? 'village' : best.id);
        }
      });
