'use strict';
function ensureColliderVerticalBounds(c) {
        if (typeof c.minY === 'number' && typeof c.maxY === 'number') return;
        const baseY = getTerrainHeight(c.x, c.z);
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
function solve54(pos,vel,inside){
        const furniture=furniture54(inside?indoorBuilds:placedBuilds);
        for(let pass=0;pass<4;pass++){
          const ox=pos.x,oz=pos.z;
          if(!inside && !state.balloonRiding && Math.abs(pos.y-hotAirBalloon.position.y)<1.55){
            const dx=pos.x-balloonBaseX, dz=pos.z-balloonBaseZ;
            const distance=Math.hypot(dx,dz);
            if(distance<2.58 && Math.abs(balloonState.y-balloonState.targetY)<.1){
              pos.x=balloonBaseX+(distance?dx/distance:1)*2.58;
              pos.z=balloonBaseZ+(distance?dz/distance:0)*2.58;
            }
          }
          if(!inside)push54(pos,vel,colliders);
          push54(pos,vel,furniture);
          if(inside){
            pos.x=Math.max(INTERIOR_X-6.35,Math.min(INTERIOR_X+6.35,pos.x));
            pos.z=Math.max(INTERIOR_Z-5.35,Math.min(INTERIOR_Z+5.35,pos.z));
          }
          if(Math.abs(ox-pos.x)+Math.abs(oz-pos.z)<1e-6)break;
        }
      }
function push54(pos,vel,colliders){
        const playerR = 0.45;
        const playerFootY = pos.y;
        const playerHeadY = pos.y + 1.65;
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
