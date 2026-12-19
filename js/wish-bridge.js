'use strict';
// Two batches for the entire crossing. The lanterns share one luminous
// material, so lighting the handrails adds no shadow maps or point lights.
const WishArt=(()=>{
  const {tau,art,at,group,boxWall,gold,cream}=TideArt;
  const teal=0x358e91,ink=0x30536a,brass=0xde9d4e,plum=0x885566,oak=0xab634b;
  const light=new THREE.MeshStandardMaterial({vertexColors:true,emissive:0xffb644,emissiveIntensity:.08});
  function shining(name,draw){
    const o=art(name,draw);
    o.castShadow=o.receiveShadow=false;o.material=light;
    return o;
  }
  function geometry(points,indices){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setIndex(indices);g.computeVertexNormals();return g;
  }
  // Small, faceted five-pointed stars, also used flat as paving inlays.
  const gem=(()=>{
    const p=[0,0,.3,0,0,-.3],idx=[];
    for(let i=0;i<10;i++){
      const a=i*tau/10,r=i%2?.48:1,k=i+2,j=(i+1)%10+2;
      p.push(Math.sin(a)*r,Math.cos(a)*r,0);
      idx.push(0,j,k,1,k,j);
    }
    return geometry(p,idx);
  })();
  function star(p,c,x,y,z,r,yaw=0,flat=false){
    p.add(gem,c,x,y,z,r,r,flat?.013:r,flat?yaw:0,flat?0:yaw,flat?-Math.PI/2:0);
  }
  const b=wishBridge,L=b.length,D=b.span;
  const root=b.root=group(scene,b.ax,b.top(0),b.az,b.yaw);
  root.name='星願景觀橋';
  const h=z=>b.top(z/L)-b.top(0),edge=z=>b.halfAt(z),bay=i=>.54+i*D;
  const world=(x,z)=>[b.ax+b.sin*z+b.cos*x,b.az+b.cos*z-b.sin*x];
  const lamps=[];
  at(root,art('wish-bridge',p=>{
    const {line,tube,block,add}=p;
    for(const s of [-1,1]){
      const z=s<0?-landingDepth/2:L+landingDepth/2;
      // Separate edge caps rather than a second face over the entire tread.
      const rim=.097;
      block(oak,0,-b.rise-.21,z,b.width-2*rim,.42,landingDepth);
      for(const side of [-1,1])
        block(brass,side*(b.width-rim)/2,-b.rise-.21,z,rim,.42,landingDepth);
    }
    // Cut tapered boards to the same cross-sections used for foot contact.
    const wood=[0xe6a373,0xefbc85,0xeeb37e,0xe2a272,0xeab080];
    const seams=[0,.27];
    for(let i=0;i<=96;i++)seams.push(bay(i/8));
    seams.push(L-.27,L);
    const plank=new THREE.BoxGeometry(1,1,1),v=plank.attributes.position;
    const corners=v.clone();
    for(let i=1;i<seams.length;i++){
      const a=seams[i-1]+.004,c=seams[i]-.004;
      for(let k=0;k<v.count;k++){
        const z=corners.getZ(k)>0?c:a;
        v.setXYZ(k,Math.sign(corners.getX(k))*edge(z),h(z)+(corners.getY(k)>0?0:-.19),z);
      }
      plank.computeVertexNormals();add(plank,wood[i%5],0,0,0);
      if(i%4===0)for(const s of [-1,1])star(p,cream,s*1.29,h((a+c)/2)+.013,(a+c)/2,.092,0,true);
    }
    for(let i=0;i<24;i++){
      const a=i*L/24,c=(i+1)*L/24,z=(a+c)*.5;
      boxWall('bridge-deck',...world(0,z),edge(z),(c-a)*.5,b.yaw,
        Math.min(b.top(a/L),b.top(c/L))-.50,Math.min(b.top(a/L),b.top(c/L))-.34);
    }
    for(let i=0;i<=12;i++){
      const z=bay(i),y=h(z),w=edge(z)-.14;
      if(i%2===0){
        const base=y+b.top(0),r=w-.28;
        block(ink,0,y-.39,z,2*w+.35,.31,.42);
        block(brass,0,y-.56,z,2*w+.26,.06,.38);
        for(const s of [-1,1]){
          tube(ink,s*r,y-(base+4)/2,z,.23,base+4,.19,10);
          for(const a of [.75,1.02,3.25])tube(teal,s*r,y-a,z,.255,.113,.254,10);
          line(oak,s*r,y-.65,z,0,y-2.12,z,.21,.18);
          colliders.push({tag:'bridge-pile',...point(s*r,z),minY:-4,maxY:base-.36,r:.22});
        }
        boxWall('bridge-brace',...world(0,z),r,.18,b.yaw,base-2.18,base-.48);
      }
      for(const s of [-1,1]){
        const x=w*s,tall=i%3===0;
        tube(ink,x,y+.53,z,.143,1.46,.114,8);
        for(const a of [.12,1.12])tube(brass,x,y+a,z,.179,.115,.173,8);
        if(tall){
          tube(teal,x,y+1.65,z,.078,1.02,.066,10);
          tube(gold,x,y+2.09,z,.17,.14,.27,8);
          tube(ink,x,y+2.72,z,.31,.24,.074,8);
          tube(brass,x,y+2.59,z,.306,.058,.313,8);
          star(p,gold,x,y+2.95,z,.194);
          lamps.push([x,y+2.37,z]);
        }else tube(teal,x,y+1.26,z,.172,.13,.052,8);
        colliders.push({tag:'bridge-post',...point(x,z),minY:y+b.top(0)-.23,
          maxY:y+b.top(0)+(tall?3.1:1.36),r:tall?.164:.14});
        if(i===12)continue;
        const Z=bay(i+1),Y=h(Z),X=s*(edge(Z)-.14),mid=(x+X)/2,u=z+D/2;
        const yaw=Math.atan2(X-x,D),span=Math.hypot(X-x,D);
        const beam=(c,dy,w,d)=>line(c,x,y+dy,z,X,Y+dy,Z,w,d);
        beam(teal,-.283,.23,.32);beam(gold,-.141,.25,.048);
        beam(ink,.22,.094,.092);beam(teal,1.017,.116,.121);beam(gold,1.10,.138,.05);
        boxWall('bridge-rail',...world(mid,u),.099,span*.5,b.yaw+yaw,
          b.top(z/L)-.55,Math.max(b.top(z/L),b.top(Z/L))+1.17);
        for(let j=1;j<8;j++){
          if(j===4)continue;
          const t=j/8;
          tube(cream,x+t*(X-x),y+t*(Y-y)+.605,z+t*D,.034,.76,.034,6);
        }
        const centre=(y+Y)/2;
        for(const k of [-1,1]){
          line(brass,mid,centre+.452,u,mid+k*(X-x)*.45,centre+k*(Y-y)*.45+.95,u+k*D*.45,.056);
          line(plum,mid,centre-.39,u,mid+k*(X-x)*.5,centre+k*(Y-y)*.5-.94,u+k*D*.5,.15,.146);
        }
        star(p,gold,mid,centre+.626,u,.275,yaw+Math.PI/2);
      }
    }
    // Nautical compass in the centre of the lookout.
    tube(ink,0,h(L/2)-.06,L/2,1.19,.128,1.19,40);
    tube(brass,0,h(L/2)-.01,L/2,1.12,.058,1.12,40);
    tube(teal,0,h(L/2),L/2,1.034,.055,1.034,40);
    star(p,cream,0,h(L/2)+.036,L/2,.92,b.yaw,true);
  }));
  function point(x,z){const [X,Z]=world(x,z);return {x:X,z:Z}}
  at(root,shining('wish-lights',p=>{
    for(const [x,y,z] of lamps)p.ball(0xfff1b9,x,y,z,.228,.296,.228);
    for(let i=0;i<12;i+=2)for(const s of [-1,1]){
      const z=bay(i+1),x=s*(edge(z)-.14);
      star(p,0xffe9a7,x,h(z)-1.01,z,.315,Math.PI/2);
      p.tube(gold,x,h(z)-.626,z,.023,.44,.023,6);
    }
  }));
  function lighting(mix){light.emissiveIntensity=.08+smoothstep(.17,.83,mix)*1.32}
  return {star,geometry,shining,lighting,ink,teal,plum,brass};
})();
