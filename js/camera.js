'use strict';
function intersectRayOBB3D(ox, oy, oz, dx, dy, dz, c, pad) {
        const cosR = Math.cos(c.rot || 0);
        const sinR = Math.sin(c.rot || 0);
        const rOx = (ox - c.x) * cosR - (oz - c.z) * sinR;
        const rOz = (ox - c.x) * sinR + (oz - c.z) * cosR;
        const rDx = dx * cosR - dz * sinR;
        const rDz = dx * sinR + dz * cosR;
        let tmin = 0.0, tmax = 1.0;
        const axes = [
          [rOx, rDx, -(c.hx + pad), c.hx + pad],
          [oy, dy, c.minY - pad, c.maxY + pad],
          [rOz, rDz, -(c.hz + pad), c.hz + pad]
        ];
        for (let a = 0; a < 3; a++) {
          const [o, d, bmin, bmax] = axes[a];
          if (Math.abs(d) < 1e-8) {
            if (o < bmin || o > bmax) return null;
          } else {
            let t1 = (bmin - o) / d;
            let t2 = (bmax - o) / d;
            if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
            tmin = Math.max(tmin, t1);
            tmax = Math.min(tmax, t2);
            if (tmin > tmax) return null;
          }
        }
        return tmin >= 0 && tmin <= 1 ? tmin : null;
      }
function intersectRayCylinder3D(ox, oy, oz, dx, dy, dz, c, pad) {
        const R = c.r + pad;
        const rx = ox - c.x;
        const rz = oz - c.z;
        const A = dx * dx + dz * dz;
        const B = 2 * (rx * dx + rz * dz);
        const C = rx * rx + rz * rz - R * R;
        // Intersect radial and vertical intervals, including both end caps.
        let lo=0, hi=1;
        if(A<1e-8){ if(C>0)return null; }
        else {
          const disc=B*B-4*A*C;
          if(disc<0)return null;
          const q=Math.sqrt(disc);
          lo=Math.max(lo,(-B-q)/(2*A));
          hi=Math.min(hi,(-B+q)/(2*A));
        }
        if(Math.abs(dy)<1e-8){
          if(oy<c.minY-pad||oy>c.maxY+pad)return null;
        }else{
          const a=(c.minY-pad-oy)/dy,b=(c.maxY+pad-oy)/dy;
          lo=Math.max(lo,Math.min(a,b)); hi=Math.min(hi,Math.max(a,b));
        }
        return lo<=hi?lo:null;
      }
let preferredCameraSide=1;
function clampCameraAgainstObstacles(origin, camPos, skipFerris, trySide=true) {
        const segX = camPos.x - origin.x;
        const segY = camPos.y - origin.y;
        const segZ = camPos.z - origin.z;
        const segLen = Math.hypot(segX, segY, segZ);
        if (segLen < 0.0001) return null;

        const horizLen = Math.hypot(segX, segZ) || 1;
        const rightX = -segZ / horizLen;
        const rightZ = segX / horizLen;
        const rayOffsets = [
          [0, 0, 0],
          [rightX * 0.34, 0, rightZ * 0.34],
          [-rightX * 0.34, 0, -rightZ * 0.34],
          [0, 0.24, 0],
          [0, -0.22, 0]
        ];

        let bestT = 1.0;
        let hitKind = null;
        const pad = 0.20;

        for (let i = 0; i < colliders.length; i++) {
          const c = colliders[i];
          if (!c.solidCam || c.tag==='lighthouse') continue;
          if (skipFerris && c.tag === 'ferris') continue;
          ensureColliderVerticalBounds(c);
          const midX = origin.x + segX * 0.5;
          const midZ = origin.z + segZ * 0.5;
          const maxBound = (c.type === 'box' ? Math.hypot(c.hx, c.hz) : c.r) + segLen * 0.55 + 1.0;
          if (Math.hypot(c.x - midX, c.z - midZ) > maxBound) continue;

          for (let r = 0; r < rayOffsets.length; r++) {
            const [oxOff, oyOff, ozOff] = rayOffsets[r];
            const ox = origin.x + oxOff;
            const oy = origin.y + oyOff;
            const oz = origin.z + ozOff;
            const tHit = (c.type === 'box')
              ? intersectRayOBB3D(ox, oy, oz, segX, segY, segZ, c, pad)
              : intersectRayCylinder3D(ox, oy, oz, segX, segY, segZ, c, pad);
            if (r && tHit === 0) continue; // offset already inside: centre ray remains authoritative
            if (tHit !== null && tHit >= 0.0 && tHit < bestT) {
              bestT = tHit;
              hitKind = c.tag || 'solid';
            }
          }
        }

        // Near the tower the boom follows the hillside, without quantized zoom steps.
        if (!inLighthouseHills(origin)) for (let step = 2; step <= 6; step++) {
          const t = step / 6;
          if (t >= bestT) break;
          const sx = origin.x + segX * t;
          const sy = origin.y + segY * t;
          const sz = origin.z + segZ * t;
          const gY = getTerrainHeight(sx, sz) + 0.55;
          if (sy < gY) {
            bestT = t;
            hitKind = 'terrain';
            break;
          }
        }

        if (bestT < 1.0) {
          // V5.3: never extend past the hit to maintain a preferred zoom.
          const hitDist=bestT*segLen;
          const safeDist=Math.max(0,hitDist-0.09);
          const safeT=safeDist/segLen;
          const hitPt=new THREE.Vector3(origin.x+segX*bestT,origin.y+segY*bestT,origin.z+segZ*bestT);
          camPos.set(origin.x+segX*safeT,origin.y+segY*safeT,origin.z+segZ*safeT);
          // Preserve the pitch along a clipped ray. Check alternate shoulders before closing in.
          if(trySide && horizLen*safeT<1.85 && !skipFerris){
            const yaw=Math.atan2(segX,segZ);
            const lift=Math.max(.45,Math.min(2.4,3*segY/horizLen));
            const probe=new THREE.Vector3();
            let best=horizLen*safeT;
            const side=preferredCameraSide;
            for(const offset of [55,-55,95,-95,135,-135,180]){
              const a=yaw+side*offset*Math.PI/180;
              probe.set(origin.x+3*Math.sin(a),origin.y+lift,origin.z+3*Math.cos(a));
              clampCameraAgainstObstacles(origin,probe,false,false);
              const reach=Math.hypot(probe.x-origin.x,probe.z-origin.z);
              if(reach>best){
                best=reach;
                camPos.copy(probe);
                preferredCameraSide=side*Math.sign(offset);
                if(best>=2.35)break;
              }
            }
          }
          return { hit: true, hitPt, safeT, hitKind };
        }
        return { hit: false, hitPt: null, safeT: 1.0, hitKind: null };
      }

function inLighthouseHills(p){
  return Math.hypot(p.x-LIGHTHOUSE_POS.x,p.z-LIGHTHOUSE_POS.z)<35;
}
function clearHill(origin,end){
  // Lift the boom just enough to see over the crest at a constant horizontal distance.
  const dx=end.x-origin.x,dz=end.z-origin.z;
  for(let i=2;i<=12;i++){
    const t=i/12;
    const floor=getTerrainHeight(origin.x+t*dx,origin.z+t*dz)+.85;
    end.y=Math.max(end.y,origin.y+(floor-origin.y)/t);
  }
}
const towerMaterials=new Map();
let towerFade=1;
function updateTowerFade(target,dt){
  let blocked=false;
  if(target && inLighthouseHills(target)){
    const p=camera.position, x=p.x-target.x,z=p.z-target.z;
    const t=Math.max(0,Math.min(1,((22-target.x)*x+(-44-target.z)*z)/(x*x+z*z||1)));
    const y=target.y+t*(p.y-target.y);
    blocked=t>0 && y>LIGHTHOUSE_POS.y-2 && y<LIGHTHOUSE_POS.y+18 &&
      Math.hypot(target.x+x*t-22,target.z+z*t+44)<(towerFade<.9?5.1:4.55);
  }
  if(!blocked && towerFade===1)return;
  towerFade=target ? towerFade+((blocked ? .14 : 1)-towerFade)*(1-Math.exp(-dt*12)) : 1;
  if(towerFade>.995 && !blocked){
    towerFade=1;
    for(const [mat,orig] of towerMaterials)Object.assign(mat,orig);
    towerMaterials.clear();
    return;
  }
  lighthouseGroup.traverseVisible(obj=>{
    if(!obj.isMesh)return;
    for(const mat of Array.isArray(obj.material)?obj.material:[obj.material]){
      if(!towerMaterials.has(mat)){
        if(mat.transparent && mat.opacity<.9)continue;
        towerMaterials.set(mat,{opacity:mat.opacity,depthWrite:mat.depthWrite,transparent:mat.transparent});
      }
      mat.transparent=true;
      mat.depthWrite=false;
      mat.opacity=towerMaterials.get(mat).opacity*towerFade;
    }
  });
}
