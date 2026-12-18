'use strict';
// One buffer per rigid part. All dimensions are in world metres.
const TideArt=(()=>{
  const tau=2*Math.PI, sin=Math.sin, cos=Math.cos, box=new THREE.BoxGeometry(1,1,1);
  const wood=0xa96142,honey=0xd78a50,cream=0xffedc1,gold=0xfbc665,rose=0xea786d,blue=0x328e90;
  const shapes=new Map();
  function shape(id,make){if(!shapes.has(id))shapes.set(id,make());return shapes.get(id)}
  function at(parent,o,x=0,y=0,z=0,rot=0){
    parent.add(o);o.position.set(x,y,z);o.rotation.y=rot;return o;
  }
  function group(parent,...pos){return at(parent,new THREE.Group(),...pos)}
  const staged=new Map();
  function art(name,draw){
    const ready=staged.get(name);
    if(ready)staged.delete(name);
    const mesh=ready?new THREE.Mesh(ready,villageCloth614):villagePart614(name,(ball,lathe,add)=>{
      const block=(c,...a)=>add(box,c,...a);
      const tube=(c,x,y,z,r,h,top=r,n=20,...angles)=>
        add(shape('t'+[n,top/r],()=>new THREE.CylinderGeometry(top/r,1,1,n)),c,x,y,z,r,h,r,...angles);
      const ring=(c,x,y,z,r,w,n=36,tilt=Math.PI/2)=>
        add(shape('r'+[n,w/r],()=>new THREE.TorusGeometry(1,w/r,7,n)),c,x,y,z,r,r,r,0,0,tilt);
      const line=(c,x,y,z,X,Y,Z,w,d=w)=>{
        const dx=X-x,dy=Y-y,dz=Z-z;
        // Euler XYZ rotates local Y around Z, then X.
        block(c,(x+X)/2,(y+Y)/2,(z+Z)/2,w,Math.hypot(dx,dy,dz),d,-Math.atan2(dx,Math.hypot(dy,dz)),0,Math.atan2(dz,dy));
      };
      const bloom=(x,y,z,s,c=rose)=>{
        for(let j=0;j<5;j++)ball(c,x+sin(j*tau/5)*s*.57,y+cos(j*tau/5)*s*.57,z,.42*s,.52*s,.28*s,-j*tau/5);
        ball(gold,x,y,z+.23*s,s*.37,s*.37,s*.25);
      };
      draw({ball,block,tube,ring,line,bloom,add,lathe});
    });
    mesh.name='star-tide-'+name;mesh.receiveShadow=true;if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere();return mesh;
  }
  function fence(parent,b){
    const deck=art('promenade',({block,line,ball,tube})=>{
      const n=Math.ceil(b.length/.39),step=b.length/n;
      const h=z=>b.top(z/b.length)-b.top(0);
      for(let i=0;i<n;i++){
        const z=(i+.5)*step;
        block([0xd79665,0xe2aa74,0xd69a68,0xeeaf74][i%4],0,h(z)-.09,z,3.8,.18,step-.009,0,0,-Math.atan2(h(z+.5*step)-h(z-.5*step),step));
      }
      const span=(b.length-1.08)/10;
      for(const s of [-1,1]){
        const x=s*1.76;
        for(let i=0;i<=10;i++){
          const z=.54+i*span,y=h(z);
          block(wood,x,y+.53,z,.2,1.36,.2);
          block(honey,x,y+1.21,z,.28,.10,.28);
          ball(gold,x,y+1.34,z,.105,.125,.105);
          if(i%2===0){
            const post=s*1.46,ht=y+b.top(0)+3.6;
            tube(wood,post,y-ht*.5,z,.19,ht,.2,10);
            block(wood,0,y-.42,z,3.58,.35,.26);
            line(honey,post,y-.43,z,-post,y-3.44,z,.18,.19);
            for(const v of [1,1.18,3.02])tube(honey,post,y-v,z,.23,.095,.23,12);
          }
          if(i===10)break;
          const next=h(z+span);
          for(const dy of [-.26,.29,1.06])line(dy<0?wood:honey,x,y+dy,z,x,next+dy,z+span,.15,dy<0?.29:.136);
          for(let j=1;j<7;j++){
            const t=j/7;
            block(wood,x,y+t*(next-y)+.66,z+t*span,.074,.75,.073);
          }
        }
      }
    });
    parent.clear();parent.add(deck);
  }
  function boxWall(tag,x,z,hx,hz,rot,low,high,cam=false){
    const c={type:'box',tag,x,z,hx,hz,rot,minY:low,maxY:high,solidCam:cam};
    colliders.push(c);return c;
  }
  function path(p,x,z,X,Z,width,c=0xf2ce91){
    const d=Math.hypot(x-X,z-Z),ang=Math.atan2(X-x,Z-z);
    p.block(c,(x+X)*.5,0,(z+Z)*.5,width,.036,d+.13,0,ang);
    for(const s of [-1,1])p.block(0xffdfac,(x+X)*.5+s*width*.5*cos(ang),.006,(z+Z)*.5-s*width*.5*sin(ang),.145,.05,d+.08,0,ang);
  }
  return {staged,tau,sin,cos,wood,cream,gold,honey,rose,blue,at,group,art,fence,boxWall,path};
})();
