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
function inLighthouseHills(p){
  return Math.hypot(p.x-LIGHTHOUSE_POS.x,p.z-LIGHTHOUSE_POS.z)<35;
}
function cameraFloor(x,z){
  const y=treeGround(x,z);
  return Math.max(WATER_LEVEL,Number.isFinite(y)?y:getTerrainHeight(x,z));
}
// Reserve a soft margin at grazing angles. A miss by a few centimetres
// should not send the camera all the way out behind a corner in one frame.
function cameraLimit(o,dx,dy,dz,length,c){
  const sn=Math.sin(c.rot||0),cs=Math.cos(c.rot||0),box=c.type==='box';
  const x=cs*(o.x-c.x)-sn*(o.z-c.z),z=sn*(o.x-c.x)+cs*(o.z-c.z);
  const vx=cs*dx-sn*dz,vz=sn*dx+cs*dz;
  const pad=.21;
  const gx=box?Math.abs(x)-c.hx-pad:Math.hypot(x,z)-c.r-pad;
  const gz=box?Math.abs(z)-c.hz-pad:0;
  const gy=Math.max(c.minY-o.y,o.y-c.maxY)-pad;
  if(Math.max(gx,gz,gy)>length)return length;
  // Distance to the entry faces. An outward-facing ray is free to
  // extend, but the approach to a corner still narrows the available arc.
  const hx=c.hx+pad,hz=c.hz+pad,lo=c.minY-pad,hi=c.maxY+pad;
  const k=2.2;
  let limit=length;
  for(let d=0;d<limit;d+=.25){
    const px=x+d*vx,py=o.y+d*dy,pz=z+d*vz;
    const gapY=Math.max(lo-py,py-hi);
    let gap;
    if(box){
      const gapX=Math.abs(px)-hx,gapZ=Math.abs(pz)-hz;
      const toX=Math.min(Math.abs(px-hx)+k*Math.max(0,vx),Math.abs(px+hx)+k*Math.max(0,-vx));
      const toZ=Math.min(Math.abs(pz-hz)+k*Math.max(0,vz),Math.abs(pz+hz)+k*Math.max(0,-vz));
      const toY=Math.min(Math.abs(py-hi)+k*Math.max(0,dy),Math.abs(py-lo)+k*Math.max(0,-dy));
      gap=Math.min(Math.max(toX,gapY,gapZ),Math.max(toY,gapX,gapZ),Math.max(toZ,gapX,gapY));
    }else{
      gap=Math.max(0,gapY,Math.hypot(px,pz)-c.r-pad);
    }
    limit=Math.min(limit,d+2.55*gap);
  }
  return limit;
}
function clampCameraAgainstObstacles(origin, camPos, skipFerris, dt=1/30) {
  const x=camPos.x-origin.x,z=camPos.z-origin.z;
  const horizontal=Math.hypot(x,z)||.001;
  const length=camPos.distanceTo(origin)||.001;
  // Lift along the rendered terrain, keeping the same orbit radius. The
  // old discrete zoom steps triggered opposing shoulder switches on slopes.
  let lift=-Infinity;
  for(let i=1;i<=20;i++){
    const t=i/20;
    lift=Math.max(lift,(cameraFloor(origin.x+x*t,origin.z+z*t)+.82+.48*(1-t)-origin.y)/t);
  }
  // Rails and planks share a single mesh. Look over the rail when the
  // player is on the deck, easing off at either end and below the bridge.
  for(const b of crossings){
    const u=origin.x-b.ax,v=origin.z-b.az,along=u*b.sin+v*b.cos;
    const outside=Math.max(-along,along-b.length,Math.abs(u*b.cos-v*b.sin)-b.width*.5,0);
    if(outside>3)continue;
    const above=origin.y-1.65-b.top(Math.max(0,Math.min(1,along/b.length)));
    const k=(1-smoothstep(.05,3,outside))*smoothstep(-.90,-.26,above)*(1-smoothstep(.7,3.7,above));
    const across=Math.abs(x*b.cos-z*b.sin)/horizontal;
    if(k>0)lift=Math.max(lift,horizontal*(-.24+(.59+.45*across)*k));
  }
  const pitch=Math.atan2(lift,horizontal);
  const lastPitch=state._safePitch??pitch;
  state._safePitch=Math.max(pitch,lastPitch-dt*1.6);
  // Dampen only the terrain floor. Manual pitch is already filtered by the orbit.
  lift=Math.max(camPos.y-origin.y,horizontal*Math.tan(state._safePitch));
  const norm=Math.hypot(horizontal,lift);
  const dx=x/norm,dy=lift/norm,dz=z/norm;
  let limit=length,hitKind=null;
  const nearby=[];
  for(const c of colliders){
    if(!c.solidCam||c.tag==='lighthouse'||(skipFerris&&c.tag==='ferris'))continue;
    const range=length+(c.type==='box'?c.hx+c.hz:c.r)+.3;
    if(Math.abs(c.x-origin.x)>range||Math.abs(c.z-origin.z)>range)continue;
    ensureColliderVerticalBounds(c);
    nearby.push(c);
    const bound=cameraLimit(origin,dx,dy,dz,length,c);
    if(bound<limit){limit=bound;hitKind=c.tag||'solid'}
  }
  // Retract immediately for safety, release gradually without feeding the
  // constrained position back into the orbit. Raise the view at close range.
  const last=state._boomReach??length;
  const reach=state._boomReach=Math.min(limit,last+(limit-last)*(1-Math.exp(-dt*5)),last+dt*8);
  const rx=dx*Math.max(.005,reach),rz=dz*Math.max(.005,reach);
  const ry=Math.max(dy*reach,2.62-.45*reach,cameraFloor(origin.x+rx,origin.z+rz)+.76-origin.y);
  let scale=1;
  for(const c of nearby){
    const intersect=c.type==='box'?intersectRayOBB3D:intersectRayCylinder3D;
    let t=intersect(origin.x,origin.y,origin.z,rx,ry,rz,c,.2);
    if(t===0)t=intersect(origin.x,origin.y,origin.z,rx,ry,rz,c,0);
    if(t!==null&&t>0&&t<scale){scale=t;hitKind=c.tag||'solid'}
  }
  camPos.set(origin.x+rx*scale,origin.y+ry*scale,origin.z+rz*scale);
  return {hit:!!hitKind,hitKind,hitPt:hitKind?camPos.clone():null,safeT:scale*reach/length};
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
