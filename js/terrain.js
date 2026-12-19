'use strict';
const ISLAND_RADIUS = 98;
const WATER_LEVEL = 0.0;
const cascadePool={x:-5.5,z:-56.4,y:20.4,r:4.5};
function smoothstep(edge0, edge1, x) {
        const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
        return t * t * (3 - 2 * t);
      }
// A continuous polar route, with an outward bend around each satellite island.
// The tangent is the derivative of the same curve, so the nose leads the tail.
const outerIsles=[[.756,39],[2.39,64],[3.83,55],[5.524,63]];
function whaleRoute(a){
  const c=Math.cos(a),s=Math.sin(a);
  let r=192+14*s*s,dr=28*s*c;
  for(const [center,amplitude] of outerIsles){
    const bend=amplitude*Math.exp(13*(Math.cos(a-center)-1));
    r+=bend;
    dr-=13*bend*Math.sin(a-center);
  }
  return {r,dr,c,s};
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
// A level core for the four ride sites and parade loop. Only the outer
// bank undulates, so the promenade rests on the actual triangulated lawn.
const WishSite={x:94,z:-98,y:5.8,loop:16.1,
  radius(x,z){return Math.hypot(x-this.x,z-this.z)}
};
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

        // Keep the triangulated hillside below the rear corner of the launch deck.
        const deckEdge=Math.max(Math.abs(x+10)-3.5, Math.abs(z+74)-3.6);
        if(deckEdge<1.1 && h>27.2)h-=(1-smoothstep(0,1.1,deckEdge))*(h-27.2);
        // Leave a shallow landing on the uphill side of the three take-off steps.
        if(z < -77.6 && z > -84 && Math.abs(x+10)<6){
          const blend=(1-smoothstep(3.5,6,Math.abs(x+10)))*(1-smoothstep(81,84,-z));
          h-=blend*Math.max(0,h-27.2-.52*(-z-77.6));
        }

        // Cover every terrain triangle below the shallow plunge pool. The
        // northern edge rises into the spring, south of the take-off deck.
        if(z>-65.3 && z<-36 && x>-26 && x<12){
          const dx=Math.abs(x-cascadePool.x),dz=z-cascadePool.z;
          const bank=Math.hypot(Math.max(0,dx-5.55),Math.max(0,dz-6));
          const shore=cascadePool.y-.20+.24*smoothstep(2.6,5.6,Math.hypot(dx,dz));
          const bed=shore+(3.55-1.9*smoothstep(2.4,6,dx))*smoothstep(4.25,7.6,-dz);
          const apron=Math.max(h,bed-1.22*bank);
          const target=bed+(apron-bed)*smoothstep(0,3.2,bank);
          h+=(target-h)*smoothstep(-65.3,-64,z)*(1-smoothstep(12,14,bank));
        }

        // V11 Step 2: C. West Blossom Ancient Ruins Peninsula (-76, 12) + Scenic Coastal Causeway
        h += bump(x, z, -76, 12, 30, 14.5);
        h += bump(x, z, -52, 5, 22, 7.8);
        const ruinsDist = Math.hypot(x + 76, z - 12);
        if (ruinsDist < 20) {
          const rb = 1 - smoothstep(15.9, 20, ruinsDist);
          h = h * (1 - rb) + 10.2 * rb;
        }

        // V25: Spread level terraces on 2x Main Island for Farm (-26, 14) & Pasture (-46, 20)
        const farmDist = Math.hypot(x + 26.0, z - 14.0);
        if (farmDist < 10) {
          const fb = 1 - smoothstep(7, 10, farmDist);
          h = h * (1 - fb) + 7.8 * fb;
        }
        const pastureDist = Math.hypot(x + 46.0, z - 20.0);
        if (pastureDist < 13) {
          const pb2 = 1 - smoothstep(9.5, 13, pastureDist);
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
        if (hsDist < 28.0) {
          const hb = 1 - smoothstep(11.85, 28.0, hsDist);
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
        // Spread the rise to the back peak across several mesh cells. The
        // old rim could climb over 12 metres in a single triangle.
        if (crDist < 24.0) {
          const cb = 1 - smoothstep(10.7, 24.0, crDist);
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

        // Keep the rims of the pool and campfire on the same terrain triangles as their centres.
        if(Math.abs(x-19)<9){
          const pondDist=Math.hypot(x-19.5,z-25.5),campDist=Math.hypot(x-19,z-57);
          if(pondDist<8) h+=(5.70-h)*(1-smoothstep(5.8,8,pondDist));
          if(campDist<8.5) h+=(7.48-h)*(1-smoothstep(5.7,8.5,campDist))*smoothstep(50.5,53.8,z);
        }
        // Soften the exposed sides of two downhill foundations, clear of the pier.
        if(Math.abs(z-25.5)<8 && Math.abs(x-27.5)<8){
          const d=Math.hypot(x-27.5,z-25.5);
          h+=Math.max(0,5.4-h)*(1-smoothstep(3.45,7.2,d))*(1-smoothstep(29,32.9,x));
        }
        if(Math.abs(z-46)<9 && Math.abs(x+14)<9){
          const d=Math.hypot(x+14,z-46);
          h+=Math.max(0,5.9-h)*(1-smoothstep(4,8.5,d));
        }
        // Star Tide. Ease the shelf into the original seafloor, keeping the whale lane open.
        if(x>129&&x<191&&z>-98&&z<-36){
          const r=Math.hypot(x-160,z+67);
          h+=(5.8-h)*(1-smoothstep(22.25,30,r));
        }
        if(Math.abs(x-WishSite.x)<28 && Math.abs(z-WishSite.z)<28){
          const r=WishSite.radius(x,z);
          if(r<=21.6)h=WishSite.y;
          else if(r<28){
            const a=Math.atan2(z-WishSite.z,x-WishSite.x);
            const edge=26.55+.85*Math.sin(3*a+.6)+.55*Math.cos(5*a-.8);
            h+=(WishSite.y-h)*(1-smoothstep(21.6,edge,r));
          }
        }
        // Ocean floor cap
        return Math.max(-4.5, h);
      }
const SKY_ISLAND_X = -48, SKY_ISLAND_Z = 44, SKY_ISLAND_Y = 44.0;
const skyPads=Array.from({length:5},(_,i)=>({
  x:SKY_ISLAND_X+Math.sin(-.9+i*.45)*7.2,z:SKY_ISLAND_Z+Math.cos(-.9+i*.45)*7.2-1.5
}));
const INTERIOR_X = -93, INTERIOR_Y = 6.45, INTERIOR_Z = 85;
const INTERIOR_HALF_W = 6.9, INTERIOR_HALF_D = 5.9;
let isInsideHouseFlag = false;
let terrainMeshReady = false;
// Run from the southeast shoreline to the anchored boat's port side.
const harborPier = {
  x:46.5-9.7*Math.cos(.65), z:36.5-9.7*Math.sin(.65),
  yaw:Math.PI/2-.65, top:.86, halfLength:5.6, halfWidth:1.32
};
const springDeck = {x:-142.8,z:142.2,rot:-.68,hx:2.1,hz:1.4,top:8.73};
const teaDeck = {x:-12,z:166,y:2.4,half:4.8,thickness:.45,centerY:.22};
// Collision queries can run before rides.js mounts the wheel.
const wheelBase={x:163,z:-80.5,yaw:-.35};
wheelBase.y=getTerrainHeight(wheelBase.x,wheelBase.z);
// The same centreline drives the planks, handrails, and walking surface.
// Both long crossings reach 9 m inland from their former offshore starts.
function makeCrossing(file,ax,az,bx,bz,width,a,b,arc,extension=0) {
  const dx=bx-ax,dz=bz-az,base=Math.hypot(dx,dz);
  const sin=dx/base,cos=dz/base,length=base+extension;
  ax-=extension*sin;az-=extension*cos;
  return {file,ax,az,bx,bz,width,length,sin,cos,yaw:Math.atan2(dx,dz),
    halfAt(s){return width*.5},
    top(t){return a+(b-a)*t+arc*Math.sin(Math.PI*t)}};
}
const landingDepth = .48, landingRise = .205;
// Twelve rail bays. Widen just the middle two into a viewing deck,
// with one splayed bay at either end. Distances are measured from the west.
const wishBridge=makeCrossing('wish-bridge',111.3,-92.8,145.5,-82.35,3.8,6.05,6.05,1.48);
// The two approach paths reach +.046 m. Leave the visible tread clear
// of both paths and use its exact height for the step collision.
wishBridge.rise=.15;
wishBridge.span=(wishBridge.length-1.08)/12;
wishBridge.halfAt=function(s){
  const scale=Math.max(0,Math.min(1,2-Math.abs(s-this.length*.5)/this.span));
  return this.width*.5+1.34*scale;
};
const crossings=[
  makeCrossing('rope-bridge.glb',11.5,31,18,49,2.9,7.50,5.52,-.55),
  makeCrossing('harbor-arch.glb',72,-24,91,-34,3.8,.74,4.96,2.48,9),
  makeCrossing('flower-bridge.glb',-52,56,-70,71,3.8,.90,4.82,2.22,9),
  makeCrossing('starlight-walk',120,-48,143,-59,3.8,6.45,6.05,1.38),
  wishBridge
];

function underCrossing(x,z){
  for(const b of crossings){
    const dx=x-b.ax,dz=z-b.az;
    const along=dx*b.sin+dz*b.cos;
    if(Math.abs(dx*b.cos-dz*b.sin)>b.halfAt(along)+.48)continue;
    if(along>-.5 && along<b.length+.5)return true;
  }
  return false;
}
function getWalkableHeight(x, z, curY = 0, walking54=false, stepUp=.48) {

        let h = treeGround(x, z);
        if(Math.abs(x-170)<1.5&&z>=-50.26&&z<=-36.73){
          const dock=baySteps(z);
          if(!walking54||curY>=dock-stepUp)h=Math.max(dock,h);
        }
        if(Math.abs(x+76)<11.6 && Math.abs(z-12)<11.6){
          const r=Math.hypot(x+76,z-12);
          if(r<11.6)h=Math.max(h,r<2.2?10.63:r<7.2?10.35:10.26);
        }
        const pier=harborPier, px=x-pier.x, pz=z-pier.z;
        const cPier=Math.cos(pier.yaw), sPier=Math.sin(pier.yaw);
        if(Math.abs(px*cPier-pz*sPier)<=pier.halfWidth &&
           Math.abs(px*sPier+pz*cPier)<=pier.halfLength+.001 &&
           (!walking54 || curY>=pier.top-stepUp))
          h=Math.max(h,pier.top);
        const bath=springDeck, bx=x-bath.x, bz=z-bath.z;
        if(Math.abs(bx)<2.6 && Math.abs(bz)<2.6 && (!walking54 || curY>=bath.top-stepUp)){
          const c=Math.cos(bath.rot),s=Math.sin(bath.rot);
          if(Math.abs(bx*c-bz*s)<=bath.hx && Math.abs(bx*s+bz*c)<=bath.hz)
            h=Math.max(h,bath.top);
        }
        const d=teaDeck;
        if(Math.abs(x-d.x)<=d.half && Math.abs(z-d.z)<=d.half)
          h=Math.max(h,d.y+d.centerY+d.thickness/2);
        if (window.__v42Tide && window.__v42Tide.isLow) {
          const td = Math.hypot(x - window.__v42Tide.x, z - window.__v42Tide.z);
          if (td < window.__v42Tide.r) h = Math.max(h, 0.24);
        }
        if(curY>32 && (!walking54 || curY>=SKY_ISLAND_Y-stepUp) &&
           Math.hypot(x-SKY_ISLAND_X,z-SKY_ISLAND_Z)<13.7){
          h=SKY_ISLAND_Y;
          for(const p of skyPads)if((x-p.x)**2+(z-p.z)**2<.95**2){h+=.24;break}
        }
        for(const b of crossings){
          const dx=x-b.ax,dz=z-b.az;
          const s=dx*b.sin+dz*b.cos;
          if(Math.abs(dx*b.cos-dz*b.sin)>b.halfAt(s))continue;
          // End boards share the same step-up limit as the rest of the span.
          // Approaching from below must never teleport the player onto a deck.
          if(s < -landingDepth || s>b.length+landingDepth)continue;
          const rise=b.rise??landingRise;
          const by=s< -1e-7 ? b.top(0)-rise :
            s>b.length+1e-7 ? b.top(1)-rise : b.top(s/b.length);
          if(!walking54 || curY>=by-stepUp)h=Math.max(h,by);
        }
        // A ramped approach behind the peak, open take-off to the south.
        if(Math.abs(x+10)<=3.4 && z>=-76.6 && z<=-65.4 &&
           (!walking54||curY>=28-stepUp))h=Math.max(h,28);
        if(Math.abs(x+10)<1.6 && z>=-77.725 && z< -76.6)
          h=Math.max(h,27.4+.2*Math.floor((z+77.725)/.375));
        // 2.5. V5.3: Walkable Sunset Ferris Wheel Wooden Stairs & Platform Deck
        if (Math.abs(x-wheelBase.x)<10 && Math.abs(z-wheelBase.z)<10) {
          const fdx = x - wheelBase.x;
          const fdz = z - wheelBase.z;
          const fCos = Math.cos(wheelBase.yaw);
          const fSin = Math.sin(wheelBase.yaw);
          const flx = fdx * fCos - fdz * fSin;
          const flz = fdx * fSin + fdz * fCos;
          const deckTopY = wheelBase.y + 1.25;
          if (Math.abs(flx) <= 7.55 && flz >= -4.95 && flz <= 3.35) {
            if (deckTopY > h) h = deckTopY;
          } else if (Math.abs(flx) <= 1.88 && flz > 3.35 && flz <= 5.25) {
            const stairY = wheelBase.y + (6-Math.min(5,Math.floor((flz-3.35)*6/1.9)))*1.25/6;
            if (stairY > h) h = stairY;
          }
        }
        if(x>=-105&&x<-83&&z>47&&z<95&&window.villaGround)
          h=window.villaGround(x-INTERIOR_X,z-INTERIOR_Z,curY,h,walking54,stepUp);
        if(window.__trainStations)h=IslandRail.floor(x,z,h,curY,walking54,stepUp);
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
        { name: '花樹古遺跡日晷', x: -76, z: 15.25, yOffset: 1.75 },
        { name: '風車山丘', x: -29, z: -5, yOffset: 1.7 },
        { name: '松林北崖', x: -19, z: -33, yOffset: 1.7 },
        { name: '東岸礁岩高台', x: 36, z: 3, yOffset: 1.8 },
        { name: '燈塔半山腰', x: 15, z: -18, yOffset: 1.8 },
        { name: '珊瑚秘境沙灘', x: 26, z: 69, yOffset: 1.7 },
        { name: '飛瀑水潭畔', x: cascadePool.x, z: cascadePool.z+2.4, yOffset: 1.8 },
        { name: '北峰滑翔起飛台', x: -10, z: -69, yOffset: 2.2 },
        { name: '沉船秘境沙灘', x: 134, z: 27, yOffset: 1.7 },
        { name: '海蝕拱門礁頂', x: 150, z: 10, yOffset: 1.9 },
        { name: '溫泉火山秘境', x: -153, z: 143, yOffset: 1.9 },
        { name: '海上風車花田', x: -150, z: -134, yOffset: 1.9 },
        { name: '星光水晶洞', x: 146, z: -142.3, yOffset: 1.85 },
        { name: '水上茶屋露台', x: -12, z: 171, yOffset: 2.0 },
        { name: '雙子礁洲高台', x: 84, z: 52, yOffset: 1.9 },
        { name: '海蝕崖頂眺望', x: 130, z: -5, yOffset: 1.9 },
        { name: '雲端浮空島祭壇', x: SKY_ISLAND_X, z: SKY_ISLAND_Z-5.2, yOffset: 1.65, absY: SKY_ISLAND_Y+1.65 },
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
// Keep diagonals close to contour lines on winding shore slopes. The
// rendered index buffer and collision sampler share the same split.
let slopeSplits;
function fitShoreTriangles(geo,n){
        const w=n+1,idx=geo.index.array,p=geo.attributes.position;
        slopeSplits=new Uint8Array(p.count);
        for(let j=0;j<n;j++)for(let i=0;i<n;i++){
          const k=j*w+i,x=p.getX(k),z=p.getZ(k);
          if(!(Math.abs(x-WishSite.x)<32&&Math.abs(z-WishSite.z)<32 ||
             Math.abs(x+88)<32&&Math.abs(z-86)<32 || Math.abs(x-160)<31&&Math.abs(z+67)<31 || Math.abs(x-108)<26&&Math.abs(z+42)<26 ||
             Math.abs(x+76)<23&&Math.abs(z-12)<23 || Math.abs(x+148)<28&&Math.abs(z-138)<28 || Math.abs(x-146)<25&&Math.abs(z+138)<25))continue;
          const short=Math.abs(p.getY(k)-p.getY(k+w+1)),long=Math.abs(p.getY(k+1)-p.getY(k+w));
          if(long-short<.35)continue;
          slopeSplits[k]=1;
          idx.set([k,k+w,k+w+1,k,k+w+1,k+1],6*(j*n+i));
        }
      }
function treeGround(x,z){
        // The two triangles per cell, including their diagonal, match PlaneGeometry.
        // Before vertex creation and outside the mesh use the procedural surface.
        if(!terrainMeshReady || Math.abs(x)>=terrainSize*.5 || Math.abs(z)>=terrainSize*.5)
          return getTerrainHeight(x,z);
        const n=terrainSegs,w=n+1,u=(x/terrainSize+.5)*n,v=(z/terrainSize+.5)*n;
        const i=Math.min(n-1,Math.floor(u)),j=Math.min(n-1,Math.floor(v)),a=u-i,b=v-j,k=j*w+i;
        const y=d=>posAttr.getY(k+d);
        if(slopeSplits && slopeSplits[k])return a<b?
          y(0)*(1-b)+y(w)*(b-a)+y(w+1)*a:y(0)*(1-a)+y(1)*(a-b)+y(w+1)*b;
        return a+b<=1?y(0)*(1-a-b)+y(1)*a+y(w)*b:
          y(w+1)*(a+b-1)+y(1)*(1-b)+y(w)*(1-a);
      }
