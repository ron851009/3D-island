'use strict';
// The open centre and both sides of the parade lane are kept clear. Use
// the same fitted roots, leaf materials and camera fade as the old groves.
const WishGarden=(()=>{
  const {x:X,z:Z,y:Y}=WishSite;
  const {art,at,tau,cream,gold}=TideArt;
  const {ink,teal,star,shining}=WishArt;
  const rad=Math.PI/180;
  const trees=[],beds=[],lights=[];
  function polar(a,r){
    const x=Math.cos(a)*r,z=Math.sin(a)*r;
    return [x,treeGround(X+x,Z+z)-Y,z];
  }
  const cherry=[[1,19.8,.94],[34,19.75,.84],[109,19.8,.94],[158,19.58,1.1],
    [209,19.76,.92],[287,19.86,1.04]];
  const cypress=[[47,20.2,.8],[94,19.94,1.07],[147,20,.74],[222,20.1,1.02],
    [246,19.66,.76],[301,20,.76],[337,19.72,.94]];
  for(const row of [cherry,cypress]){
    row.forEach(([degrees,r,scale],i)=>{
      const [x,y,z]=polar(degrees*rad,r),pink=row===cherry;
      if(pink)addBlossomTree(X+x,Z+z,scale,i);
      else addCypress(X+x,Z+z,scale);
      trees.push({x:X+x,y:Y+y,z:Z+z,r,scale,pink});
    });
  }
  // Indexed ellipsoids for the buds and leaves. Each patch has its own
  // deterministic palette without consuming the island's random stream.
  const leaf=new THREE.SphereGeometry(1,6,4),petal=new THREE.SphereGeometry(1,5,3);
  const colours=[0xff9da7,0xffdd97,0xfff2cd,0xc7a2de,0xff8791];
  const greens=[0x7eac62,0x73a96e,0x97ba61,0x599770];
  const angles=[6,27,64,102,133,171,202,237,267,309,348];
  function patch(p,a,i,fine){
    const {add,tube}=p;
    const [x,y,z]=polar(a,18.94);
    beds.push({x:X+x,z:Z+z,a});
    for(let j=-3;j<=3;j++){
      const t=a+.029*j,sz=.84+.18*Math.cos(i+1.87*j);
      const [u,h,v]=polar(t,19.17+.11*Math.sin(j*3.5+i));
      const colour=greens[(i+j+4)%4];
      add(leaf,colour,u,h+.189,v,.708*sz,.438*sz,.68*sz,.21*j,-t);
      const [U,H,V]=polar(t,18.57+.09*Math.cos(i+j));
      for(let k=-1;k<=1;k++){
        const f=t+k*.014,r=.118+.019*Math.sin(k*4+j);
        fine(petal,k?0x669448:0x9bc267,U+Math.sin(f)*k*.154,H+.165,V-Math.cos(f)*k*.154,
          .205,.126,.282,-.35,k*.77-f,.38);
        // Fan the blossoms out towards the path, tilted slightly skyward.
        if(k&&j%2)continue;
        const xx=U+Math.sin(t)*k*.194,zz=V-Math.cos(t)*k*.194;
        const yy=H+.32+.078*Math.sin(i+j+k*2)+(k?0:.131),c=colours[(i+(k?2:0)+(j+4)%2)%5];
        for(let n=0;n<5;n++){
          const angle=n*tau/5,dx=.73*r*Math.sin(angle),dy=.73*r*Math.cos(angle);
          fine(petal,c,xx+dx*Math.sin(t)+dy*.57*Math.cos(t),yy+.822*dy,
            zz-dx*Math.cos(t)+dy*.57*Math.sin(t),.55*r,.53*r,.54*r);
        }
        add(petal,gold,xx-.035*Math.cos(t),yy+.024,zz-.035*Math.sin(t),.05,.053,.05);
      }
    }
    const h=i<2?1.91:1.04;
    tube(ink,x,y+h*.5,z,.068,h,.055,8);
    tube(teal,x,y+.133,z,.146,.38,.113,8);
    for(const d of [.338,h-.24])tube(gold,x,y+d,z,.099,.068,.099,8);
    tube(ink,x,y+h,z,.117,.146,.222,8);
    tube(teal,x,y+h+.464,z,.271,.19,.048,8);
    tube(gold,x,y+h+.38,z,.247,.052,.261,8);
    lights.push([x,y+h+.21,z]);
    if(i<2){
      star(p,gold,x,y+h+.768,z,.269,wishBridge.yaw);
      for(const side of [-1,1])star(p,cream,x+.124*side,y+h+.53,z-.413*side,.112,wishBridge.yaw);
    }
    colliders.push({tag:'wish-lamp',x:X+x,z:Z+z,r:.122,minY:Y+y-.28,maxY:Y+y+h+(i<2?1.01:.57)});
  }
  // Low crescents mark each turn without occupying a ride site or the
  // promenade itself. These stay short enough to see across from the plaza.
  function corner(p,a,i,fine){
    for(const side of [-1,1])for(let j=0;j<5;j++){
      const t=a+side*(.129+.035*j),r=13.5-.061*(j-2)**2;
      const [x,y,z]=polar(t,r),size=.81-.054*(j-2)**2;
      p.add(leaf,greens[(i+j)%4],x,y+.115,z,.61*size,.416*size,.585*size,.17,-t);
      for(let k=-1;k<2;k++){
        const u=x-.197*k*Math.sin(t),v=z+.197*k*Math.cos(t);
        const h=y+size*(k?.4:.492),c=colours[(i+j+(k?2:0))%5];
        p.add(petal,c,u,h,v,.117,.095,.117);
        fine(petal,gold,u,h+.076,v,.049,.045,.049);
      }
    }
  }
  // Split opposite sides so a close view can discard the far bank.
  const patches=[];
  for(let sector=0;sector<3;sector++){
    let detail=0;
    const mesh=art('wish-flowers-'+sector,p=>{
      const parts=[];
      function fine(...params){parts.push(params);detail+=params[0].index.count}
      angles.forEach((deg,i)=>{if(Math.floor(deg/120)===sector)patch(p,deg*rad,i,fine)});
      WishPaths.angles.forEach((a,i)=>{if(Math.floor((a+tau)%tau*3/tau)===sector)corner(p,a,i,fine)});
      for(const part of parts)p.add(...part);
    });
    at(WishPaths.root,mesh);
    const g=mesh.geometry,zone=g.boundingSphere.clone();
    g.setDrawRange(0,g.index.count);
    zone.center.add(WishPaths.root.position);
    patches.push({mesh,zone,base:g.index.count-detail});
  }
  at(WishPaths.root,shining('wish-garden-lights',p=>{
    for(const [x,y,z] of lights)p.add(leaf,0xffeac3,x,y,z,.19,.236,.19);
  }));
  // Keep the lamps, hedge silhouettes and coloured buds in distant views.
  // Small leaves and individual petals share the tail of the same index
  // buffer. No per-frame allocations, geometry uploads or extra draw calls.
  function view(eye){
    for(const patch of patches){
      const g=patch.mesh.geometry,d=patch.zone.distanceToPoint(eye);
      if(d<78)g.setDrawRange(0,g.index.count);
      else if(d>88)g.setDrawRange(0,patch.base);
    }
  }
  return {trees,beds,patches,view};
})();
