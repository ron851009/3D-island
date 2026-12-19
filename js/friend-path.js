'use strict';
// Short local walks around a single meeting place. Build a route only on a change of
// destination. The actor, collider and prompt always use the same coordinates.
function makeFriendPath(actor,radius,home=null){
  const {hypot,atan2,min,abs,cos,sin}=Math;
  let points=[],next=0,stuck=0;
  const gap=IslandFriends.distance;
  const origin=home||{x:-76,z:12};
  const floorAt=home&&!actor.collider?treeGround:getWalkableHeight;
  const height=actor.collider?1.76:actor.height7||1;
  function blocks(x,z,c){
    if(c===actor.collider||!overlapsFoot7(x,z,c,radius))return false;
    if(!home)return c.minY<11.98&&c.maxY>10.26;
    const y=floorAt(x,z);
    return y+.025<c.maxY&&y+height>c.minY;
  }
  function face(angle,dt){
    const key=actor.collider?'curYaw':'yaw';
    actor[key]=wrapAngle(actor[key]+wrapAngle(angle-actor[key])*(1-Math.exp(-dt*8)));
    if(actor.collider)actor.group.rotation.y=actor.curYaw;
  }
  function aim(at,dt){face(atan2(at.x-actor.x,at.z-actor.z),dt)}
  function place(x,z,y=floorAt(x,z)){
    actor.x=x;actor.z=z;
    if(actor.collider){
      actor.baseY=y;
      Object.assign(actor.collider,{x,z,minY:y-.08,maxY:y+1.82});
    }
    actor.group.position.set(x,y,z);
  }
  function route(to,stop=0){
    const goal={x:to.x,z:to.z};
    points=[];next=0;stuck=0;
    if(gap(actor,goal)<=stop)return true;
    collectContacts7(origin,false,16);
    const span=gap(actor,goal)+3;
    const walls=contacts7.filter(c=>{
      if(c===actor.collider)return false;
      const r=c.type==='box'?c.hx+c.hz:c.r;
      return abs(c.x-actor.x)<=span+r&&abs(c.z-actor.z)<=span+r;
    });
    const walkable=(x,z)=>!walls.some(c=>blocks(x,z,c))&&(!home||floorAt(x,z)>.18);
    if(stop===0&&!walkable(goal.x,goal.z))return false;
    function clear(a,b){
      const n=Math.ceil(gap(a,b)/.17);
      for(let i=1;i<=n;i++)if(!walkable(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
      return true;
    }
    const start={x:actor.x,z:actor.z,cost:0,rank:0};
    const finish=point=>{
      const chain=[point];
      for(let node=point.prev;node;node=node.prev)chain.push(node);
      let i=chain.length-1;
      while(i>0){
        let j=0;
        while(j<i-1&&!clear(chain[i],chain[j]))j++;
        points.push(chain[j]);i=j;
      }
      return true;
    };
    // One direct segment is usual. A bounded half-metre search covers
    // the easel, low drums, user furniture, columns and bench on this plaza.
    const todo=[start],seen=new Set();
    for(let count=0;todo.length&&count<(home?144:420);count++){
      let best=0;
      for(let i=1;i<todo.length;i++)if(todo[i].rank<todo[best].rank)best=i;
      const v=todo.splice(best,1)[0],dist=gap(v,goal);
      if(dist<=stop)return finish(v);
      if(v===start||dist<=stop+.8){
        const k=stop/dist||0;
        const end={x:goal.x+(v.x-goal.x)*k,z:goal.z+(v.z-goal.z)*k,prev:v};
        if(clear(v,end))return finish(end);
      }
      for(let i=0;i<8;i++){
        const dx=Math.round(sin(i*Math.PI/4))*.5,dz=Math.round(cos(i*Math.PI/4))*.5;
        const x=v.x+dx,z=v.z+dz,key=Math.round(x*2)*128+Math.round(z*2);
        if(seen.has(key)||hypot(x-origin.x,z-origin.z)>14.8||hypot(x-start.x,z-start.z)>span)continue;
        if(!walkable(x,z)){seen.add(key);continue}
        if(!walkable(v.x+dx*.5,v.z+dz*.5))continue;
        seen.add(key);
        const cost=v.cost+hypot(dx,dz),rank=cost+hypot(x-goal.x,z-goal.z);
        todo.push({x,z,prev:v,cost,rank});
      }
    }
    return false;
  }
  function walk(speed,dt){
    if(next>=points.length)return true;
    const q=points[next],d=gap(actor,q);
    if(d<.018)return ++next===points.length;
    const k=min(1,speed*dt/d),x=actor.x+(q.x-actor.x)*k,z=actor.z+(q.z-actor.z)*k;
    aim(q,dt);
    const p=state.pos;
    if(actor.collider&&hypot(x-p.x,z-p.z)<1.04&&hypot(x-p.x,z-p.z)<gap(p,actor)){
      stuck+=dt;return false;
    }
    collectContacts7(actor,false,radius+.18);
    for(const c of contacts7)if(blocks(x,z,c)){stuck+=dt;return false}
    const floor=floorAt(x,z);
    if(abs(floor-actor.group.position.y)>.42||home&&floor<.18){stuck+=dt;return false}
    stuck=0;place(x,z,floor);if(k===1)next++;
    return next>=points.length;
  }
  return {aim,place,face,walk,route,get stuck(){return stuck}};
}
