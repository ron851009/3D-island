'use strict';
function intersectRayOBB3D(ox, oy, oz, dx, dy, dz, c, pad) {
        const cosR = Math.cos(c.rot || 0);
        const sinR = Math.sin(c.rot || 0);
        const rOx = (ox - c.x) * cosR - (oz - c.z) * sinR;
        const rOz = (ox - c.x) * sinR + (oz - c.z) * cosR;
        const rDx = dx * cosR - dz * sinR;
        const rDz = dx * sinR + dz * cosR;
        let tmin = 0.0, tmax = 1.0;
        // Clip each local slab without allocating nested arrays in the
        // sightline loop. Parallel rays and a camera inside a box are valid.
        for(let axis=0;axis<3;axis++){
          const o=axis===0?rOx:axis===1?oy:rOz;
          const d=axis===0?rDx:axis===1?dy:rDz;
          const lo=(axis===0?-c.hx:axis===1?c.minY:-c.hz)-pad;
          const hi=(axis===0?c.hx:axis===1?c.maxY:c.hz)+pad;
          if(Math.abs(d)<1e-8){
            if(o<lo||o>hi)return null;
            continue;
          }
          tmin=Math.max(tmin,((d>0?lo:hi)-o)/d);
          tmax=Math.min(tmax,((d>0?hi:lo)-o)/d);
          if(tmin>tmax)return null;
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
function inLighthouseHills(p){
  return Math.hypot(p.x-LIGHTHOUSE_POS.x,p.z-LIGHTHOUSE_POS.z)<35;
}
function cameraFloor(x,z){
  const y=treeGround(x,z);
  return Math.max(WATER_LEVEL,Number.isFinite(y)?y:getTerrainHeight(x,z));
}
// Obstacles in front of the player are handled by the sightline pass. They
// must never shorten the orbit, even when the camera starts inside a wall.
const cameraNearWalls = new Set(), cameraBlockedWalls = new Set();
function checkCameraWalls(p) {
  cameraNearWalls.clear();
  cameraBlockedWalls.clear();
  const {x,y,z}=state.pos, dx=p.x-x, dz=p.z-z;
  const head=y+(state.sittingSpot||state.ferrisRiding||state.trainRiding||state.sailing ? 1 : 1.55);
  const range=Math.hypot(dx,dz)+2;
  let first=1, hitY=head, wall=null;
  for(const [root,boxes] of cameraWalls){
    for(const box of boxes){
      const r=range+box.hx+box.hz;
      if(Math.abs(x-box.x)>r || Math.abs(z-box.z)>r)continue;
      cameraNearWalls.add(root);
      // Check both ends of the player's silhouette, including a camera
      // inside the collider. Exact mesh rays still cover projecting eaves.
      let from=head;
      let t=intersectRayOBB3D(x,from,z,dx,p.y-from,dz,box,.32);
      if(t===null){
        from-=.74;
        t=intersectRayOBB3D(x,from,z,dx,p.y-from,dz,box,.32);
      }
      if(t===null)continue;
      cameraBlockedWalls.add(root);
      if(t<=first){first=t;hitY=from;wall=box}
      if(!debugVisEnabled)break;
    }
  }
  return {hit:!!wall,hitKind:wall?.tag,hitPt:wall&&debugVisEnabled ?
    new THREE.Vector3(x+first*dx,hitY+first*(p.y-hitY),z+first*dz):null,safeT:1};
}

function clampCameraAgainstObstacles(origin,camPos,dt=1/30,onDeck=false) {
  const x=camPos.x-origin.x,z=camPos.z-origin.z;
  const horizontal=Math.hypot(x,z)||.001;
  const length=camPos.distanceTo(origin)||.001;
  const ux=x/horizontal,uz=z/horizontal;
  // Solve only for elevation, independently of touch input. Use a soft
  // clearance for normal motion and a hard minimum if a ridge approaches.
  let lift=-Infinity,guard=-Infinity;
  // Above every terrain vertex, even the lowest allowed orbit (-.18)
  // clears the whole fan. Keep obstacle, bridge and wall checks active.
  const clearSky=state.balloonRiding && origin.y-terrainCeiling>1+length*.19 &&
    Math.max(Math.abs(origin.x),Math.abs(origin.z))+1.1*length<terrainSize*.5;
  const samples=clearSky?0:Math.ceil(length/.27);
  for(let i=1;i<=samples;i++){
    const t=i/samples;
    const h=cameraFloor(origin.x+ux*length*t,origin.z+uz*length*t)-origin.y;
    lift=Math.max(lift,(h+.86)/t);
    guard=Math.max(guard,(h+.24+.32*t*t)/t);
  }
  // Sample the edges of a narrow fan as well. A sideways pan across a
  // cliff should lift the view before the middle of the lens hits it.
  for(let i=1;!clearSky&&i<=12;i++){
    const t=i/12, d=t*length;
    const x=origin.x+ux*d,z=origin.z+uz*d;
    const side=d*.38;
    const h=Math.max(cameraFloor(x+uz*side,z-ux*side),cameraFloor(x-uz*side,z+ux*side));
    lift=Math.max(lift,(h+.68-origin.y)/t-.08*length);
  }
  // Ease up before a steep uphill sightline, without forcing the camera to
  // anticipate a jump or a change of deck when riding.
  // Below the private stair is the seabed. Looking ahead from that
  // height mistakes the lawn behind the traveller for an uphill ridge.
  if(!onDeck && state.grounded && !state.inWater && !state.sailing && !state.trainRiding &&
     !state.ferrisRiding && !state.balloonRiding && origin.y-cameraFloor(origin.x,origin.z)<3.4 &&
     state.vel.x**2+state.vel.z**2>3){
    const ax=origin.x+state.vel.x*.36,az=origin.z+state.vel.z*.36;
    const ay=cameraFloor(ax,az)+1.65;
    let ahead=-Infinity;
    for(let i=1;i<=10;i++){
      const t=i/10;
      ahead=Math.max(ahead,(cameraFloor(ax+ux*length*t,az+uz*length*t)-ay+.74)/t);
    }
    lift=Math.max(lift,Math.min(lift+length*.68,ahead-length*.10));
  }
  // Rails and planks are a single mesh. Keep the deck visible and ramp
  // in the raised view across the approach instead of at the first plank.
  for(const b of crossings){
    const u=origin.x-b.ax,v=origin.z-b.az,along=u*b.sin+v*b.cos;
    const outside=Math.max(-along,along-b.length,Math.abs(u*b.cos-v*b.sin)-b.halfAt(along),0);
    if(outside>4)continue;
    const above=origin.y-1.65-b.top(Math.max(0,Math.min(1,along/b.length)));
    const k=(1-smoothstep(.05,4,outside))*smoothstep(-.90,-.26,above)*(1-smoothstep(.7,3.7,above));
    const across=Math.abs(ux*b.cos-uz*b.sin);
    if(k>0)lift=Math.max(lift,length*(-.24+(.51+.22*across)*k));
  }
  const requested=Math.atan2(camPos.y-origin.y,horizontal);
  const wanted=Math.max(-.18,Math.atan2(lift,length));
  const last=state._safePitch??wanted;
  // Let a passing crest clear before lowering again. The hold applies
  // only to the terrain floor, never to the player's manual pitch or yaw.
  if(state._safePitch===undefined)state._slopeHold=0;
  else if(wanted>last+.02)state._slopeHold=.2;
  else state._slopeHold=Math.max(0,(state._slopeHold||0)-dt);
  const step=wanted<last && state._slopeHold>0 ? 0 :
    (wanted-last)*(1-Math.exp(-dt*(wanted>last?9:3.5)));
  const riseRate=1.05+.78*smoothstep(.12,.38,wanted-last);
  const smooth=last+THREE.MathUtils.clamp(step,-.5*dt,riseRate*dt);
  state._safePitch=Math.max(Math.atan2(guard,length),smooth);
  const pitch=Math.max(requested,state._safePitch);
  state._boomReach=length;
  const span=Math.cos(pitch)*length;
  camPos.set(origin.x+ux*span,origin.y+Math.sin(pitch)*length,origin.z+uz*span);
  return checkCameraWalls(camPos);
}
// The room is enclosed. Keep the same viewing direction at a corner, with
// a soft approach to each wall instead of clamping X and Z separately.
// Limit how fast the available distance changes when looking along a wall.
// The tangent to near/dot at sqrt(near/rate) stays below that curve.
function roomReach(gap,dot) {
  const rate=4.2, near=.10, edge=Math.sqrt(near/rate);
  const close=dot>=edge ? near/dot : near/edge+rate*(edge-dot);
  // Bound both turning and strafing as the player approaches a corner.
  return Math.min(gap/Math.max(dot,.001),close+1.25*(gap-near));
}
function positionRoomCamera(target,desired) {
  target.x=INTERIOR_X+THREE.MathUtils.clamp(target.x-INTERIOR_X,-6.35,6.35);
  target.z=INTERIOR_Z+THREE.MathUtils.clamp(target.z-INTERIOR_Z,-5.35,5.35);
  const x=target.x-INTERIOR_X, z=target.z-INTERIOR_Z;
  // Keep the aim inside the room, even when the player jumps near a wall.
  target.y=Math.min(target.y,INTERIOR_Y+2.25);
  const sx=Math.sin(state._boomYaw),sz=Math.cos(state._boomYaw);
  const available=Math.min(
    roomReach(6.45-x,sx),roomReach(6.45+x,-sx),
    roomReach(5.45-z,sz),roomReach(5.45+z,-sz));
  const radius=Math.min(state.camDist*Math.cos(state._boomPitch),available);
  // Use headroom to stay clear of the character as we back into a wall.
  const high=INTERIOR_Y+4.65;
  const y=Math.min(high,Math.max(INTERIOR_Y+1.15,desired.y));
  const rise=high+(y-high)*smoothstep(.6,6.25,radius);
  camera.position.set(target.x+sx*radius,rise,target.z+sz*radius);
  state._boomReach=camera.position.distanceTo(target);
}

const towerMaterials=new Map();
let towerFade=1;
function updateTowerFade(target,dt){
  let blocked=false;
  if(target && inLighthouseHills(target)){
    const p=camera.position, {x,y,z}=state.pos;
    const pad=towerFade<.9 ? .41 : .15;
    // Reuse the actual tower cylinder, including its top and foot.
    for(const aim of [y+1.49,y+.89]){
      if(intersectRayCylinder3D(x,aim,z,p.x-x,p.y-aim,p.z-z,lighthouseWall,pad)!==null){
        blocked=true;
        break;
      }
    }
  }
  if(!blocked && towerFade===1)return;
  towerFade=target ? towerFade+((blocked ? .045 : 1)-towerFade)*(1-Math.exp(-dt*(blocked?32:8))) : 1;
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
