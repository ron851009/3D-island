'use strict';
const WishPaths=(()=>{
  const {group,at,art,tau,cream,gold}=TideArt;
  const {star,geometry,teal,ink,brass}=WishArt;
  const {x:X,z:Z,y,loop:R}=WishSite;
  const walk=1.65,spoke=1.055,plaza=3.28;
  const angles=[-46,45,152,234].map(a=>a*Math.PI/180);
  const root=group(scene,X,y,Z);
  root.name='星願遊樂島';
  const rose=0xe6998c,sand=0xf2d5a5,peach=0xf1c28c,lavender=0xae9bc2;
  // A gentle bend around the balloon's launch disc, flower border and lamppost.
  const b=wishBridge;
  const curve=new THREE.CatmullRomCurve3([
    [b.bx,b.bz],[146.5,-82.27],[148.7,-83.21],[150.92,-82.82],
    [152.02,-80.94],[152.33,-78.36],[153.42,-75.57]
  ].map(([x,z])=>new THREE.Vector3(x,0,z)));
  const approach=curve.getSpacedPoints(44);
  function onApproach(x,z,margin=0){
    if(x<143-margin||x>155+margin||z< -85-margin||z> -74+margin)return false;
    for(let i=1;i<approach.length;i++){
      const p=approach[i-1],q=approach[i];
      if(distToSeg(x,z,p.x,p.z,q.x,q.z)<1.24+margin)return true;
    }
    return false;
  }
  function paved(x,z){
    if(x>143)return onApproach(x,z);
    const r=WishSite.radius(x,z);
    if(r<=plaza||Math.abs(r-R)<=walk)return true;
    if(r>R)return distToSeg(x,z,X+R*.958,Z+R*.287,b.ax,b.az)<1.83;
    for(const a of angles){
      const c=Math.cos(a),s=Math.sin(a);
      if((x-X)*c+(z-Z)*s>0&&Math.abs((x-X)*s-(z-Z)*c)<spoke)return true;
    }
    return false;
  }
  // Indexed surface strips meet edge to edge. Keep the ground decal out
  // of the shadow pass but let it receive the full moving tree shadows.
  function paving(name,draw){
    const mesh=art(name,p=>{
      const strips=new Map();
      function quad(c,a,b,d,e){
        if(!strips.has(c))strips.set(c,{pos:[],faces:[]});
        const {pos,faces}=strips.get(c),k=pos.length/3;
        pos.push(...a,...b,...d,...e);
        if((b[2]-a[2])*(d[0]-a[0])>(b[0]-a[0])*(d[2]-a[2]))
          faces.push(k,k+1,k+2,k,k+2,k+3);
        else faces.push(k,k+2,k+1,k,k+3,k+2);
      }
      function strip(a,b,left,right,c){quad(c,a(left),a(right),b(right),b(left))}
      draw(p,strip,quad);
      for(const [c,g] of strips)p.add(geometry(g.pos,g.faces),c,0,0,0);
    });
    mesh.castShadow=false;return mesh;
  }
  const point=(a,r,h)=>[r*Math.cos(a),h,r*Math.sin(a)];
  at(root,paving('wish-promenade',(p,strip,quad)=>{
    for(let i=0;i<160;i++){
      const a=tau*i/160,c=tau*(i+1)/160;
      const q=u=>point(a,R+u,.032),t=u=>point(c,R+u,.032);
      strip(q,t,-1.32,1.32,i%5===0?0xf3d2a0:sand);
      for(const s of [-1,1]){
        strip(q,t,s*1.32,s*1.38,brass);
        strip(q,t,s*1.38,s*1.54,[cream,cream,cream,cream,i%10===4?rose:lavender][i%5]);
        strip(q,t,s*1.54,s*walk,cream);
      }
      if(i%10===0){
        const [x,h,z]=point(a,R,.046);
        star(p,i%20?teal:rose,x,h,z,.32,-a,true);
        for(const s of [-1,1])star(p,brass,...point(a+s*.033,R,h),.108,-a,true);
      }
    }
    for(const a of angles){
      const c=Math.cos(a),s=Math.sin(a);
      const row=r=>u=>[c*r-s*u,.021,s*r+c*u];
      for(let j=0;j<18;j++){
        const v=row(3+j*.65),w=row(3+(j+1)*.65);
        strip(v,w,-.91,.91,j%2?sand:0xf5d9a9);
        for(const d of [-1,1])strip(v,w,.91*d,spoke*d,j%4?cream:peach);
      }
    }
    // Four compass points in two colours around a raised enamel star.
    const disk=(c,r,h)=>p.tube(c,0,h-.065,0,r,.13,r,80);
    disk(brass,plaza,.026);disk(cream,3.14,.031);disk(teal,2.65,.036);
    disk(ink,2.51,.041);
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      star(p,i%2?rose:teal,...point(a,2.885,.04),.149,-a,true);
      if(i%2)continue;
      const r=i%4?1.76:2.31,h=.046;
      quad(i%4?lavender:teal,point(a,.81,h),point(a-.38,1.23,h),point(a,r,h),point(a+.38,1.23,h));
    }
    disk(brass,1.34,.051);disk(0x568e9f,1.24,.056);
    star(p,gold,0,.062,0,1.132,0,true);
    star(p,cream,0,.069,0,.79,0,true);
    // Short fan under the first bridge tread. Keep the loop continuous.
    const inset=d=>s=>[b.ax-X-b.sin*d+b.cos*s,.026,b.az-Z-b.cos*d-b.sin*s];
    strip(inset(0),inset(1.48),-1.84,1.84,peach);
  }));
  const access=paving('wish-approach',(p,strip)=>{
    const rows=approach.map((q,i)=>{
      const d=curve.getTangentAt(i/(approach.length-1));
      return u=>{
        const x=q.x+d.z*u,z=q.z-d.x*u;
        return [x-b.bx,treeGround(x,z)-y+.046,z-b.bz];
      };
    });
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],c=rows[i];
      strip(a,c,-1.09,1.09,i%6===0?0xf0cc92:sand);
      for(const s of [-1,1])strip(a,c,s*1.09,s*1.24,i%4?cream:peach);
    }
  });
  at(scene,access,b.bx,y,b.bz);
  return {root,access,approach,onApproach,angles,paved,walk,spoke,plaza};
})();
