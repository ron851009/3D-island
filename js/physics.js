'use strict';
function ensureColliderVerticalBounds(c) {
        if (typeof c.minY === 'number' && typeof c.maxY === 'number') return;
        const baseY = treeGround(c.x, c.z);
        c.minY = baseY - 1.5;
        c.maxY = baseY + (c.h || (c.r >= 2.2 ? 6.0 : 4.8));
      }
const solids54={
        sofa:[[1.12,.49,1]],coffeetable:[[.75,.46,.6]],bookshelf:[[.83,.25,2.25]],
        fireplace:[[1.025,.45,1.68],[.58,.32,2.2,0,0,1.55]],
        gramophone:[[.44,.38,1.15]],bed:[[.82,1.21,.79]],plant:[[.32,0,.74]],
        floorlamp:[[.18,0,2.15]],piano:[[.83,.9,1.48]],
        lantern:[[.36,0,1.94]],sakura:[[.32,0,2.6]],camp:[[1.09,1.1,1.76,-.35,-.2]],
        bench:[[1.08,.39,1.1]],tulips:[[1.05,.575,.35]],pinwheel:[[.12,0,2.8]],
        chime:[[.87,0,1.25]],umbrella:[[.11,0,2.38,-.3],[.41,.875,.53,.55,.15]],
        fountain:[[1.3,0,.5],[.64,0,1.7]],swing:[[1.23,.28,1.05],[.1,0,2.6,-1.2],[.1,0,2.6,1.2]],
        telescope:[[.46,0,1.7]],hammock:[[1.37,.45,1.28]],
        musicbox:[[.15,0,2.35,-1.08],[.15,0,2.35,1.08]],carousel:[[1.41,0,2.5]]
      };
const volumes54=[];
function furniture54(entries){
        volumes54.length=0;
        for(const b of entries){
          const defs=solids54[b.type]; if(!defs)continue;
          const angle=b.rotY||0;
          let cache=b._physics54;
          if(!cache||cache.x!==b.x||cache.z!==b.z||cache.y!==b.y||cache.angle!==angle){
            const co=Math.cos(angle),si=Math.sin(angle);
            const boxes=defs.map(([hx,hz,h,x=0,z=0,up=0])=>({
              type:hz?'box':'circle',hx,hz,r:hx,rot:angle,
              x:b.x+x*co+z*si,z:b.z-x*si+z*co,minY:b.y+up-.08,maxY:b.y+up+h
            }));
            cache={x:b.x,y:b.y,z:b.z,angle,boxes};
            Object.defineProperty(b,'_physics54',{value:cache,configurable:true});
          }
          for(const box of cache.boxes)volumes54.push(box);
        }
        return volumes54;
      }
function resolveOutdoorCollisions3D(pos,vel){
        solve54(pos,vel,false);
      }
function solve54(pos,vel,inside,near=null){
        const furniture=near||furniture54(inside?indoorBuilds:placedBuilds);
        for(let pass=0;pass<4;pass++){
          const ox=pos.x,oz=pos.z;
          if(!inside && !near && !state.balloonRiding && Math.abs(pos.y-hotAirBalloon.position.y)<1.55){
            const dx=pos.x-hotAirBalloon.position.x, dz=pos.z-hotAirBalloon.position.z;
            const distance=Math.hypot(dx,dz);
            if(distance<2.58 && Math.abs(balloonState.y-balloonState.targetY)<.1){
              pos.x=hotAirBalloon.position.x+(distance?dx/distance:1)*2.58;
              pos.z=hotAirBalloon.position.z+(distance?dz/distance:0)*2.58;
            }
          }
          if(!near)push54(pos,vel,colliders);
          push54(pos,vel,furniture);
          if(Math.abs(ox-pos.x)+Math.abs(oz-pos.z)<1e-6)break;
        }
      }
function push54(pos,vel,colliders,playerR=.45,height=1.65){
        const playerFootY = pos.y;
        const playerHeadY = pos.y + height;
        for (let i = 0; i < colliders.length; i++) {
          const c = colliders[i];
          if(c.gate && !c.gate.visible)continue;
          ensureColliderVerticalBounds(c);
          if (playerFootY > c.maxY || playerHeadY < c.minY) continue;

          if (c.type === 'box') {
            const dx = pos.x - c.x;
            const dz = pos.z - c.z;
            const cosR = Math.cos(c.rot || 0);
            const sinR = Math.sin(c.rot || 0);
            const lx = dx * cosR - dz * sinR;
            const lz = dx * sinR + dz * cosR;
            const cx = Math.max(-c.hx, Math.min(c.hx, lx));
            const cz = Math.max(-c.hz, Math.min(c.hz, lz));
            const dlx = lx - cx;
            const dlz = lz - cz;
            const distSq = dlx * dlx + dlz * dlz;
            if (distSq < playerR * playerR) {
              let nlx = 0, nlz = 0, overlap = 0;
              if (distSq > 1e-6) {
                const dist = Math.sqrt(distSq);
                nlx = dlx / dist;
                nlz = dlz / dist;
                overlap = playerR - dist;
              } else {
                const penX = c.hx - Math.abs(lx);
                const penZ = c.hz - Math.abs(lz);
                if (penX < penZ) {
                  nlx = lx >= 0 ? 1 : -1;
                  overlap = penX + playerR;
                } else {
                  nlz = lz >= 0 ? 1 : -1;
                  overlap = penZ + playerR;
                }
              }
              const nx = nlx * cosR + nlz * sinR;
              const nz = -nlx * sinR + nlz * cosR;
              pos.x += nx * overlap;
              pos.z += nz * overlap;
              if (vel) {
                const vn = vel.x * nx + vel.z * nz;
                if (vn < 0) {
                  vel.x -= vn * nx;
                  vel.z -= vn * nz;
                }
              }
            }
          } else {
            const dx = pos.x - c.x;
            const dz = pos.z - c.z;
            const d = Math.hypot(dx, dz);
            const minR = c.r + playerR;
            if (d < minR) {
              const nx = d>1e-8 ? dx/d : 0;
              const nz = d>1e-8 ? dz/d : 1;
              const overlap = minR - d;
              pos.x += nx * overlap;
              pos.z += nz * overlap;
              if (vel) {
                const vn = vel.x * nx + vel.z * nz;
                if (vn < 0) {
                  vel.x -= vn * nx;
                  vel.z -= vn * nz;
                }
              }
            }
          }
        }
      }

// Keep the candidate list local to this motion. Gates and furniture can change
// between frames. A rotated box is contained by its hx+hz square.
// Share a broad phase across the player, villagers and animals. Always
// read live bounds for the narrow phase, including gates and moving trains.
const contactGrid7=(()=>{
  const cells=new Map(),snapshot=[],empty=[];
  const cell=x=>Math.floor(x/16);
  const extent=c=>c.type==='box'?c.hx+c.hz:c.r;
  let active=false;

  // A train's box changes length on every slope. Move just the affected
  // entries, preserving the original collision order even on reinsertion.
  function index(entry,add){
    for(let x=entry.left;x<=entry.right;x++){
      let column=cells.get(x);
      if(!column)cells.set(x,column=new Map());
      for(let z=entry.top;z<=entry.bottom;z++){
        let bucket=column.get(z);
        if(!bucket)column.set(z,bucket={order:[],items:[]});
        const {order,items}=bucket;
        if(add){
          let at=order.length;
          while(at&&order[at-1]>entry.id)at--;
          order.splice(at,0,entry.id);
          items.splice(at,0,entry.c);
        }else{
          const at=order.indexOf(entry.id);
          order.splice(at,1);items.splice(at,1);
          if(!items.length)column.delete(z);
        }
      }
      if(!column.size)cells.delete(x);
    }
  }
  function refresh(){
    if(snapshot.length!==colliders.length){cells.clear();snapshot.length=0}
    for(let i=0;i<colliders.length;i++){
      const c=colliders[i],r=extent(c),prev=snapshot[i];
      if(prev&&prev.c===c&&prev.r===r&&
         c.x>=prev.x-1&&c.x<=prev.x+1&&c.z>=prev.z-1&&c.z<=prev.z+1)continue;
      if(!Number.isFinite(c.x+c.z+r)||r<0||r>512){
        cells.clear();snapshot.length=0;active=false;return;
      }
      // Reach 2, body .46, cached drift 1 and the current NPC step.
      // Rail movement occurs later in this tick. Allow for a change in
      // pitch and the displacement of both ends of the carriage.
      const pad=r+(c.tag==='rail-car'?9.6:3.6);
      const left=cell(c.x-pad),right=cell(c.x+pad),top=cell(c.z-pad),bottom=cell(c.z+pad);
      const same=prev&&prev.c===c&&left===prev.left&&right===prev.right&&
        top===prev.top&&bottom===prev.bottom;
      if(prev&&!same)index(prev,false);
      const entry=prev||(snapshot[i]={id:i});
      entry.c=c;entry.x=c.x;entry.z=c.z;entry.r=r;
      if(!same){
        entry.left=left;entry.right=right;entry.top=top;entry.bottom=bottom;
        index(entry,true);
      }
    }
    active=true;
  }
  return {
    refresh,
    end(){active=false},
    candidates(pos,reach){
      if(!active || !(reach<=2) || colliders.length!==snapshot.length)return colliders;
      return cells.get(cell(pos.x))?.get(cell(pos.z))?.items||empty;
    }
  };
})();
const contacts7=[];
const basket7={type:'circle',r:2.13};
function collectContacts7(pos,inside,reach) {
  contacts7.length=0;
  if(!inside && !state.balloonRiding && Math.abs(balloonState.y-balloonState.targetY)<.1){
    basket7.x=hotAirBalloon.position.x;basket7.z=hotAirBalloon.position.z;
    basket7.minY=hotAirBalloon.position.y+.1;
    basket7.maxY=hotAirBalloon.position.y+1.55;
    contacts7.push(basket7);
  }
  const here=Math.abs(pos.x+93)<19+reach&&Math.abs(pos.z-85)<22+reach;
  const furniture=furniture54(here?placedBuilds.concat(indoorBuilds):inside?indoorBuilds:placedBuilds);
  for(let pass=0;pass<2;pass++){
    const list=pass?furniture:contactGrid7.candidates(pos,reach);
    for(let i=0;i<list.length;i++){
      const c=list[i], pad=reach+.46+(c.type==='box'?c.hx+c.hz:c.r);
      if(Math.abs(pos.x-c.x)>pad||Math.abs(pos.z-c.z)>pad||(c.gate&&!c.gate.visible))continue;
      ensureColliderVerticalBounds(c);
      contacts7.push(c);
    }
  }
}
function overlapsFoot7(x,z,c,radius=.449999){
  const dx=x-c.x,dz=z-c.z;
  // A tangent must stay free to slide. Include a tiny gap for round-off.
  if(c.type!=='box')return dx*dx+dz*dz<(c.r+radius)**2;
  const co=Math.cos(c.rot||0),si=Math.sin(c.rot||0);
  const a=Math.max(0,Math.abs(dx*co-dz*si)-c.hx);
  const b=Math.max(0,Math.abs(dx*si+dz*co)-c.hz);
  return a*a+b*b<radius*radius;
}
function bodyClear7(x,y,z){
  for(const c of contacts7){
    if(y<=c.maxY && y+1.65>=c.minY && overlapsFoot7(x,z,c))return false;
  }
  return true;
}
// The top of a volume can support a descending player. Never snap up to
// one the player was already below, or sideways off a roof when landing.
function floor7(x,z,y0,grounded){
  // Do not acquire a deck from underneath during the upward part of a jump.
  let h=getWalkableHeight(x,z,y0,true,grounded ? .48 : 0);
  for(const c of contacts7){
    if(c.maxY<y0 && c.maxY>=h && overlapsFoot7(x,z,c))h=c.maxY+.00001;
  }
  return h;
}
function advancePlayer7(pos,vel,dt,inside){
  const dist=Math.hypot(vel.x,vel.z)*dt;
  collectContacts7(pos,inside,dist);
  const count=Math.max(1,Math.ceil(Math.max(dist,Math.abs(vel.y)*dt)/.22));
  const step=dt/count;
  const frameTop=pos.y+.55;
  let grounded=state.grounded;
  // Recover an invalid spawn, e.g. after leaving a seat or loading furniture.
  if(!bodyClear7(pos.x,pos.y,pos.z))solve54(pos,vel,inside,contacts7);
  for(let s=0;s<count;s++){
    const x0=pos.x,y0=pos.y,z0=pos.z;
    const dx=vel.x*step,dz=vel.z*step;
    let rawY=y0+vel.y*step;
    if(rawY>y0){
      for(const c of contacts7){
        if(y0+1.65<c.minY && rawY+1.65>=c.minY && overlapsFoot7(x0,z0,c)){
          rawY=c.minY-1.65001;
          vel.y=0;
        }
      }
    }
    const glue=(grounded && vel.y<=.1 && !state.inWater) ? .45 : 0;
    const rise=(!grounded && vel.y>0) ? rawY-y0 : Math.max(Math.min(.55,frameTop-y0),rawY-y0);
    pos.x=x0+dx;pos.z=z0+dz;
    let h=floor7(pos.x,pos.z,y0,grounded);
    pos.y=rawY<=h+glue?h:rawY;
    // Resolve the walls at the *destination* foot height. Re-sample after
    // sliding because a slope can change both head and foot clearance.
    solve54(pos,vel,inside,contacts7);
    const mx=pos.x-x0,mz=pos.z-z0;
    if(Math.abs(mx-dx)+Math.abs(mz-dz)>1e-8){
      h=floor7(pos.x,pos.z,y0,grounded);
      pos.y=rawY<=h+glue?h:rawY;
    }
    if(mx*dx+mz*dz< -1e-8 || mx*mx+mz*mz>dx*dx+dz*dz+1e-8 ||
       pos.y-y0>rise+1e-6 || !bodyClear7(pos.x,pos.y,pos.z)){
      // A sloped floor meeting a low branch can make the horizontal solver
      // request a displacement longer than the step. Stop at first contact.
      let lo=0,hi=1;
      for(let j=0;j<8;j++){
        const t=(lo+hi)/2,x=x0+t*dx,z=z0+t*dz;
        const floor=floor7(x,z,y0,grounded),y=rawY<=floor+glue?floor:rawY;
        if(y-y0<=rise+1e-6 && bodyClear7(x,y,z))lo=t;
        else hi=t;
      }
      pos.x=x0+dx*lo;pos.z=z0+dz*lo;
      h=floor7(pos.x,pos.z,y0,grounded);
      pos.y=rawY<=h+glue?h:rawY;
      if(!bodyClear7(pos.x,pos.y,pos.z)){
        // If even height-only motion cannot fit, keep the last safe capsule.
        pos.x=x0;pos.y=y0;pos.z=z0;
        vel.y=0;
        h=grounded?rawY:-Infinity;
      }
      vel.x=vel.z=0;
    }
    grounded=rawY<=h+glue;
  }
  return grounded;
}
