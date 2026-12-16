'use strict';
const ISLAND_RADIUS = 98;
const WATER_LEVEL = 0.0;
function smoothstep(edge0, edge1, x) {
        const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
        return t * t * (3 - 2 * t);
      }
function bump(x, z, cx, cz, radius, height) {
        const dx = x - cx;
        const dz = z - cz;
        const d2 = dx * dx + dz * dz;
        const r2 = radius * radius;
        if (d2 >= r2) return 0;
        const t = 1 - d2 / r2;
        return height * t * t;
      }
function getTerrainHeight(x, z) {
        const dist = Math.sqrt(x * x + z * z);
        // Gentle irregular coastline
        const angle = Math.atan2(z, x);
        const coastWarp =
          Math.sin(angle * 3 + 0.5) * 6.5 +
          Math.cos(angle * 5 - 1.1) * 3.8 +
          Math.sin(angle * 2 + 2.0) * 4.2;
        const effectiveRadius = ISLAND_RADIUS + coastWarp;

        // Base island dome
        const normalized = dist / effectiveRadius;
        let h = (1 - smoothstep(0.12, 1.04, normalized)) * 9.5 - 2.6;

        // Carved wide sandy cove on the south-east for Sailboat mooring
        h -= bump(x, z, 48, 36, 26, 8.8);

        // Sculpted landmarks spread across 2x Main Island:
        // 1. Lighthouse Cliff (North-East)
        h += bump(x, z, 22, -44, 28, 16.5);
        // Gentle ramp path leading up to the lighthouse from south
        h += bump(x, z, 12, -20, 18, 5.8);

        // 2. Windmill Hill (West)
        h += bump(x, z, -50, -16, 24, 12.2);

        // 3. Southern Meadow Ridge (Wide Open Start Plaza)
        h += bump(x, z, 0, 32, 26, 4.2);

        // 4. Pine Outlook (North-West)
        h += bump(x, z, -38, -50, 20, 9.2);

        // 5. Cove Rock Overlook (East)
        h += bump(x, z, 62, 6, 20, 7.6);

        // Natural undulating hills
        h += Math.sin(x * 0.068) * Math.cos(z * 0.068) * 1.45;
        h += Math.sin(x * 0.16 + z * 0.12) * 0.42;

        // Flatten lighthouse summit slightly for clean building placement
        const lhDist = Math.hypot(x - 22, z + 44);
        if (lhDist < 7.8) {
          const flatBlend = 1 - smoothstep(4.4, 7.8, lhDist);
          h = h * (1 - flatBlend) + 21.8 * flatBlend;
        }

        // Flatten windmill summit slightly
        const wmDist = Math.hypot(x + 50, z + 16);
        if (wmDist < 6.4) {
          const flatBlend = 1 - smoothstep(3.4, 6.4, wmDist);
          h = h * (1 - flatBlend) + 15.6 * flatBlend;
        }

        // V10 Expanded Archipelago Regions:
        // A. South Coral Island (x: 24, z: 68) + shallow sandbar channel
        h += bump(x, z, 24, 68, 25, 11.2);
        h += bump(x, z, 32, 74, 14, 5.4);
        h += bump(x, z, 19, 50, 12, 2.8); // gentle sandbar under wooden suspension bridge

        // B. North Waterfall Peak (x: -6, z: -78) + scenic ridge path from lighthouse side
        h += bump(x, z, -6, -78, 32, 31.5);
        h += bump(x, z, 10, -82, 22, 19.0);
        h += bump(x, z, -2, -52, 16, 13.5); // walkable ridge connecting north side up toward peak

        // Flatten North Launch Deck summit slightly (x: -10, z: -74)
        const peakDist = Math.hypot(x + 10, z + 74);
        if (peakDist < 6.5) {
          const pb = 1 - smoothstep(3.5, 6.5, peakDist);
          h = h * (1 - pb) + 27.2 * pb;
        }

        // V11 Step 2: C. West Blossom Ancient Ruins Peninsula (-76, 12) + Scenic Coastal Causeway
        h += bump(x, z, -76, 12, 30, 14.5);
        h += bump(x, z, -52, 5, 22, 7.8);
        const ruinsDist = Math.hypot(x + 76, z - 12);
        if (ruinsDist < 14.5) {
          const rb = 1 - smoothstep(10.8, 14.5, ruinsDist);
          h = h * (1 - rb) + 10.2 * rb;
        }

        // V25: Spread level terraces on 2x Main Island for Farm (-26, 14) & Pasture (-46, 20)
        const farmDist = Math.hypot(x + 26.0, z - 14.0);
        if (farmDist < 7.2) {
          const fb = 1 - smoothstep(4.6, 7.2, farmDist);
          h = h * (1 - fb) + 7.8 * fb;
        }
        const pastureDist = Math.hypot(x + 46.0, z - 20.0);
        if (pastureDist < 7.8) {
          const pb2 = 1 - smoothstep(5.0, 7.8, pastureDist);
          h = h * (1 - pb2) + 6.2 * pb2;
        }

        // V15 (2x Map): D. East Sea Arch & Shipwreck Cove (124..160, -10..34)
        h += bump(x, z, 150, 12, 30, 14.5);
        h += bump(x, z, 134, 24, 20, 4.8);
        h += bump(x, z, 130, -5, 16, 7.2);
        h -= bump(x, z, 124, 12, 14, 3.2);

        // V15: E. Southeast Twin Shoal Islet (84, 52)
        h += bump(x, z, 84, 52, 18, 5.6);
        h += bump(x, z, 96, 45, 11, 3.4);

        // V17 Batch 3: F. Southwest Volcanic Hot Spring Island (-148, 138)
        h += bump(x, z, -148, 138, 42, 14.5);
        h += bump(x, z, -164, 154, 28, 22.0);
        const hsDist = Math.hypot(x + 148, z - 138);
        if (hsDist < 12.0) {
          const hb = 1 - smoothstep(8.0, 12.0, hsDist);
          h = h * (1 - hb) + 8.4 * hb;
        }

        // V17 Batch 3: G. Northwest Windmill Flower Field Island (-154, -126)
        h += bump(x, z, -154, -126, 44, 13.8);
        const wfDist = Math.hypot(x + 154, z + 126);
        if (wfDist < 16.0) {
          const wb = 1 - smoothstep(11.0, 16.0, wfDist);
          h = h * (1 - wb) + 9.2 * wb;
        }

        // V19 Wave 2: H. Northeast Starlight Crystal Cavern Island (146, -138)
        h += bump(x, z, 146, -138, 44, 15.5);
        h += bump(x, z, 160, -152, 26, 18.0);
        const crDist = Math.hypot(x - 146, z + 138);
        if (crDist < 14.0) {
          const cb = 1 - smoothstep(9.5, 14.0, crDist);
          h = h * (1 - cb) + 9.4 * cb;
        }

        // V19 Wave 2: I. Far South Floating Lantern Teahouse Islet (-12, 166)
        h += bump(x, z, -12, 166, 30, 8.2);
        const thDist = Math.hypot(x + 12, z - 166);
        if (thDist < 12.0) {
          const tb = 1 - smoothstep(8.0, 12.0, thDist);
          h = h * (1 - tb) + 2.4 * tb;
        }

        // V22 Wave B: J. Far Southeast Bioluminescent Jellyfish Reef (142, 134)
        h += bump(x, z, 142, 134, 34, 9.6);
        const jfDist = Math.hypot(x - 142, z - 134);
        if (jfDist < 12.5) {
          const jb = 1 - smoothstep(8.5, 12.5, jfDist);
          h = h * (1 - jb) + 3.8 * jb;
        }

        // V25: K. Sunset Carnival Island (108, -42) — Dedicated Waterfront Amusement Plaza outside 2x Main Island
        h += bump(x, z, 108, -42, 30, 14.2);
        const carnDist = Math.hypot(x - 108, z + 42);
        if (carnDist < 22.0) {
          const cb2 = 1 - smoothstep(16.5, 22.0, carnDist);
          h = h * (1 - cb2) + 6.2 * cb2;
        }

        // V25: L. Oceanview Home Terrace Island (-88, 86) — Huge Flat Sunset-Facing Lawn for 3D Decorating!
        h += bump(x, z, -88, 86, 36, 13.8);
        const homeDist = Math.hypot(x + 88, z - 86);
        if (homeDist < 27.0) {
          const hb2 = 1 - smoothstep(21.0, 27.0, homeDist);
          h = h * (1 - hb2) + 6.0 * hb2;
        }

        // Ocean floor cap
        return Math.max(-4.5, h);
      }
const SKY_ISLAND_X = -48, SKY_ISLAND_Z = 44, SKY_ISLAND_Y = 44.0;
const INTERIOR_X = -255.0, INTERIOR_Y = 6.2, INTERIOR_Z = 185.0;
const INTERIOR_HALF_W = 6.9, INTERIOR_HALF_D = 5.9;
let isInsideHouseFlag = false;
// Run from the southeast shoreline to the anchored boat's port side.
const harborPier = {
  x:46.5-9.7*Math.cos(.65), z:36.5-9.7*Math.sin(.65),
  yaw:Math.PI/2-.65, top:.86, halfLength:5.6, halfWidth:1.32
};
const teaDeck = {x:-12,z:166,y:2.4,half:4.8,thickness:.45,centerY:.22};
function getWalkableHeight(x, z, curY = 0, walking54=false) {
        if (isInsideHouseFlag) return INTERIOR_Y;
        let h = getTerrainHeight(x, z);
        const pier=harborPier, px=x-pier.x, pz=z-pier.z;
        const cPier=Math.cos(pier.yaw), sPier=Math.sin(pier.yaw);
        if(Math.abs(px*cPier-pz*sPier)<=pier.halfWidth &&
           Math.abs(px*sPier+pz*cPier)<=pier.halfLength+.001)
          h=Math.max(h,pier.top);
        const d=teaDeck;
        if(Math.abs(x-d.x)<=d.half && Math.abs(z-d.z)<=d.half)
          h=Math.max(h,d.y+d.centerY+d.thickness/2);
        if(Math.abs(x-142)<14 && Math.abs(z-134)<14)
          h=treeGround(x,z);
        if (window.__v42Tide && window.__v42Tide.isLow) {
          const td = Math.hypot(x - window.__v42Tide.x, z - window.__v42Tide.z);
          if (td < window.__v42Tide.r) h = Math.max(h, 0.24);
        }
        if (curY > 32.0 && Math.hypot(x - SKY_ISLAND_X, z - SKY_ISLAND_Z) < 14.3) {
          if (SKY_ISLAND_Y > h) h = SKY_ISLAND_Y;
        }
        // 1. South Coral Suspension Bridge: from (11.5, 31) to (18.0, 49)
        const bAx = 11.5, bAz = 31, bBx = 18.0, bBz = 49;
        const bvx = bBx - bAx, bvz = bBz - bAz;
        const bLen2 = bvx * bvx + bvz * bvz;
        const bt = ((x - bAx) * bvx + (z - bAz) * bvz) / bLen2;
        if (bt >= -0.05 && bt <= 1.05) {
          const cx = bAx + bt * bvx, cz = bAz + bt * bvz;
          if (Math.hypot(x - cx, z - cz) < 1.45) {
            const hA = Math.max(1.2, getTerrainHeight(bAx, bAz));
            const hB = Math.max(1.2, getTerrainHeight(bBx, bBz));
            const bridgeY = hA + (hB - hA) * Math.max(0, Math.min(1, bt)) + Math.sin(Math.max(0, Math.min(1, bt)) * Math.PI) * 1.45 + 0.07;
            if (bridgeY>h && (!walking54 || curY>=bridgeY-.68 || bt<.06 || bt>.94)) h=bridgeY;
          }
        }
        // 2. North Peak Glider Launch Deck around (-10, -74) extending south to z=-66
        if (x > -13.5 && x < -6.5 && z > -77 && z < -65.5) {
          const deckY = 28.0;
          if (deckY > h) h = deckY;
        }
        // 2.5. V5.3: Walkable Sunset Ferris Wheel Wooden Stairs & Platform Deck
        if (typeof ferrisX !== 'undefined' && typeof ferrisY !== 'undefined') {
          const fdx = x - ferrisX;
          const fdz = z - ferrisZ;
          const fCos = Math.cos(-0.35);
          const fSin = Math.sin(-0.35);
          const flx = fdx * fCos - fdz * fSin;
          const flz = fdx * fSin + fdz * fCos;
          const deckTopY = ferrisY + 1.25;
          if (Math.abs(flx) <= 7.55 && flz >= -4.95 && flz <= 3.35) {
            if (deckTopY > h) h = deckTopY;
          } else if (Math.abs(flx) <= 1.88 && flz > 3.35 && flz <= 5.25) {
            const rampT = 1 - (flz - 3.35) / (5.25 - 3.35);
            const stairY = ferrisY + Math.max(0, Math.min(1, rampT)) * 1.25;
            if (stairY > h) h = stairY;
          }
        }
        // 3. V24: Wooden Boardwalk Bridge to Sunset Carnival Island: (45, -18) -> (61, -26)
        {
          const ax = 72, az = -24, bx = 91, bz = -34;
          const vx = bx - ax, vz = bz - az;
          const t = ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz);
          if (t >= -0.06 && t <= 1.06) {
            const cx = ax + t * vx, cz = az + t * vz;
            if (Math.hypot(x - cx, z - cz) < 1.90) {
              const ct = Math.max(0, Math.min(1, t));
              const hA = Math.max(2.2, getTerrainHeight(ax, az));
              const hB = Math.max(2.2, getTerrainHeight(bx, bz));
              const by = hA + (hB - hA) * ct + Math.sin(ct * Math.PI) * 1.15 + 0.10;
              if (by>h && (!walking54 || curY>=by-.68 || ct<.06 || ct>.94)) h=by;
            }
          }
        }
        // 4. V24: Scenic Garden Bridge to Oceanview Home Terrace: (-27, 40) -> (-42, 52)
        {
          const ax = -52, az = 56, bx = -70, bz = 71;
          const vx = bx - ax, vz = bz - az;
          const t = ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz);
          if (t >= -0.06 && t <= 1.06) {
            const cx = ax + t * vx, cz = az + t * vz;
            if (Math.hypot(x - cx, z - cz) < 1.90) {
              const ct = Math.max(0, Math.min(1, t));
              const hA = Math.max(2.2, getTerrainHeight(ax, az));
              const hB = Math.max(2.2, getTerrainHeight(bx, bz));
              const by = hA + (hB - hA) * ct + Math.sin(ct * Math.PI) * 1.1 + 0.10;
              if (by>h && (!walking54 || curY>=by-.68 || ct<.06 || ct>.94)) h=by;
            }
          }
        }
        return h;
      }
function getTerrainNormal(x, z) {
        const eps = 0.6;
        const hL = getTerrainHeight(x - eps, z);
        const hR = getTerrainHeight(x + eps, z);
        const hD = getTerrainHeight(x, z - eps);
        const hU = getTerrainHeight(x, z + eps);
        return new THREE.Vector3(hL - hR, 2 * eps, hD - hU).normalize();
      }
const TRAIL_SEGMENTS = [
        // Main trail: Start Meadow -> Arch -> Lighthouse Summit
        [[-2, 26], [0, 21], [2.5, 14], [4.5, 6], [5, -2], [5, -8], [7.5, -13], [11, -18], [12, -23]],
        // West branch: Meadow -> Windmill Hill
        [[0, 21], [-9, 17], [-18, 10], [-25, 0], [-29, -8]],
        // East branch: Meadow -> Coastal Cottage / Overlook
        [[2.5, 14], [11, 13], [18, 16]],
        [[5, -2], [15, -6], [24, -12]]
      ];
function distToSeg(px, pz, ax, az, bx, bz) {
        const vx = bx - ax, vz = bz - az;
        const wx = px - ax, wz = pz - az;
        const len2 = vx * vx + vz * vz;
        const t = len2 > 0.0001 ? Math.max(0, Math.min(1, (wx * vx + wz * vz) / len2)) : 0;
        const cx = ax + t * vx, cz = az + t * vz;
        return Math.hypot(px - cx, pz - cz);
      }
function getPathDistance(x, z) {
        let minD = 999;
        for (let s = 0; s < TRAIL_SEGMENTS.length; s++) {
          const pts = TRAIL_SEGMENTS[s];
          for (let i = 0; i < pts.length - 1; i++) {
            const d = distToSeg(x, z, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
            if (d < minD) minD = d;
          }
        }
        return minD;
      }
function createRadialTexture(innerColor, midColor, outerColor) {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, innerColor);
        g.addColorStop(0.4, midColor);
        g.addColorStop(1, outerColor);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 64);
        const tex = new THREE.CanvasTexture(c);
        tex.needsUpdate = true;
        return tex;
      }
const LIGHTHOUSE_POS = new THREE.Vector3(22, getTerrainHeight(22, -44), -44);
const WINDMILL_POS = new THREE.Vector3(-50, getTerrainHeight(-50, -16), -16);
const SHARD_LOCATIONS = [
        { name: '花海起點小徑', x: 0, z: 14, yOffset: 1.5 },
        { name: '海灣木棧道', x: 18, z: 18, yOffset: 1.8 },
        { name: '花樹古遺跡日晷', x: -76, z: 12, yOffset: 2.3 },
        { name: '風車山丘', x: -29, z: -5, yOffset: 1.7 },
        { name: '松林北崖', x: -19, z: -33, yOffset: 1.7 },
        { name: '東岸礁岩高台', x: 36, z: 3, yOffset: 1.8 },
        { name: '燈塔半山腰', x: 15, z: -18, yOffset: 1.8 },
        { name: '珊瑚秘境沙灘', x: 26, z: 69, yOffset: 1.7 },
        { name: '飛瀑水潭畔', x: -5, z: -57, yOffset: 1.8 },
        { name: '北峰滑翔起飛台', x: -10, z: -69, yOffset: 2.2 },
        { name: '沉船秘境沙灘', x: 134, z: 27, yOffset: 1.7 },
        { name: '海蝕拱門礁頂', x: 150, z: 10, yOffset: 1.9 },
        { name: '溫泉火山秘境', x: -153, z: 143, yOffset: 1.9 },
        { name: '海上風車花田', x: -150, z: -134, yOffset: 1.9 },
        { name: '星光水晶洞', x: 148, z: -142, yOffset: 2.0 },
        { name: '水上茶屋露台', x: -12, z: 171, yOffset: 2.0 },
        { name: '雙子礁洲高台', x: 84, z: 52, yOffset: 1.9 },
        { name: '海蝕崖頂眺望', x: 130, z: -5, yOffset: 1.9 },
        { name: '雲端浮空島祭壇', x: -24, z: 36, yOffset: 2.2, absY: 46.2 },
        { name: '發光水母灣礁石', x: 144, z: 136, yOffset: 1.9 }
      ];
const TOTAL_SHARDS = SHARD_LOCATIONS.length;
function registerVistaOccluder(obj, isTree, minOpacity) {
        if (!obj || !obj.material) return obj;
        const cloned = obj.material.clone();
        cloned.onBeforeCompile = obj.material.onBeforeCompile;
        obj.material = cloned;
        obj.userData._vOrigOpacity = typeof cloned.opacity === 'number' ? cloned.opacity : 1.0;
        obj.userData._vOrigTransparent = !!cloned.transparent;
        obj.userData._vOrigDepthWrite = cloned.depthWrite !== undefined ? cloned.depthWrite : true;
        obj.userData._vMinOpacity = minOpacity;
        obj.userData._vFade = 1.0;
        obj.userData._vIsTree = !!isTree;
        vistaOccluders.push(obj);
        if (isTree) vistaTreeOccluders.push(obj);
        return obj;
      }
function treeGround(x,z){
        const n=terrainSegs,w=n+1,u=(x/terrainSize+.5)*n,v=(z/terrainSize+.5)*n;
        const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*w+i;
        const y=d=>posAttr.getY(k+d);
        return a+b<=1?y(0)*(1-a-b)+y(1)*a+y(w)*b:
          y(w+1)*(a+b-1)+y(1)*(1-b)+y(w)*(1-a);
      }
