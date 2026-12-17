'use strict';
// Local coordinates: the camera looks down -Z. Only the current invitation
// enters the scene. Buffers are created at first use and reused on replay.
const feteArt=(()=>{
  const {sin,cos,PI,min,max,pow}=Math,TAU=2*PI;
  const clamp=v=>min(1,max(0,v)), smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
  const cache=new Map();
  const work=new THREE.Object3D();
  function field(root,geo,count,lit=true){
    const paint=lit?new THREE.MeshStandardMaterial({roughness:.78,metalness:0,side:THREE.DoubleSide}):new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
    const m=new THREE.InstancedMesh(geo,paint,count);
    // Three r128 sizes the colour buffer from the current instance count.
    // Allocate at capacity before switching to a variable draw count.
    m.setColorAt(0,tint.setHex(0xffffff));
    m.frustumCulled=false;m.count=0;m.receiveShadow=lit;
    root.add(m);return m;
  }
  const tint=new THREE.Color();
  function put(m,x,y,z,w,h,d,color,roll=0,turn=0,pitch=0){
    work.position.set(x,y,z);work.scale.set(w,h,d);
    work.rotation.set(pitch,turn,roll,'YXZ');work.updateMatrix();
    const i=m.count++;
    m.setMatrixAt(i,work.matrix);m.setColorAt(i,tint.setHex(color));
  }
  function packed(m){
    m.instanceMatrix.needsUpdate=true;
    if(m.instanceColor)m.instanceColor.needsUpdate=true;
  }
  function lights(root){
    const paper=field(root,new THREE.CylinderGeometry(.26,.19,.46,10),10,false);
    const rim=field(root,new THREE.CylinderGeometry(.197,.194,.052,10),10,false);
    const wick=field(root,new THREE.SphereGeometry(1,8,5),10,false);
    return a=>{
      paper.count=rim.count=wick.count=0;
      for(let i=0;i<9;i++){
        const t=a.elapsed-.37*i;if(t<0||t>14)continue;
        const side=i%2?1:-1,s=.78+.23*sin(i*2);
        const x=side*(1.83+.19*(i%3)+.43*t)+.43*sin(t*.94+i);
        const z=-.48-1.5*t-.3*i,y=2.41+t*(.87+i*.057)+.1*sin(3*t+i);
        const tilt=.105*sin(t*2+i);
        put(paper,x,y,z,s,s,s,i%3?0xffb24c:0xff7540,tilt);
        put(rim,x+.22*s*sin(tilt),y-.225*s,z,s,s,s,0xb44223,tilt);
        put(wick,x,y-.245*s,z,.13*s,.07*s,.13*s,0xfff9bd,tilt);
      }
      packed(paper);packed(rim);packed(wick);
    };
  }
  // Batched sprays for the coloured shells, the three comet trails and the
  // whale's breath. One point buffer, no timers or temporary light sources.
  function sky(root,id){
    const n=id==='tide'?196:id==='stars'?420:960,pos=new THREE.BufferAttribute(new Float32Array(3*n),3),
      rgb=new THREE.BufferAttribute(new Float32Array(3*n),3),geo=new THREE.BufferGeometry();
    geo.setAttribute('position',pos);geo.setAttribute('color',rgb);
    const mat=new THREE.PointsMaterial({map:softGlowTex,size:id==='tide'?.93:id==='sparks'?.96:.66,transparent:true,
      depthWrite:false,vertexColors:true,blending:THREE.AdditiveBlending});
    const dots=new THREE.Points(geo,mat);dots.frustumCulled=false;root.add(dots);
    const gold=[0xffd345,0xff7853,0xffbf96],blue=[0x77eaff,0xd586ff,0x73ffd2],white=0xfff1bf;
    const origin=new THREE.Vector3();
    let i=0;
    function point(x,y,z,c,f){
      tint.setHex(c);pos.setXYZ(i,x,y,z);rgb.setXYZ(i++,tint.r*f,tint.g*f,tint.b*f);
    }
    function salvo(a,t){
      for(let k=0;k<4;k++){
        const d=t-.93*k;if(d<0||d>3.35)continue;
        const x=[-5,4,-1.2,1.9][k],y=[6.5,7.2,8.8,6.4][k],z=-15-k*.8;
        if(d<1){
          for(let j=0;j<24;j++){
            const h=max(d-j*.012,0);
            point(x*.76+.24*x*h,.2+y*(2*h-h*h),z,white,1.4-j*.053);
          }
          continue;
        }
        const age=d-1,fade=clamp(1.18-age*.53);
        for(let b=0;b<65;b++){
          const dir=TAU*b*.618,up=(b+.5)/32.5-1,side=Math.sqrt(1-up*up);
          for(let j=0;j<4;j++){
            const h=max(0,age-j*.056),r=(1-Math.exp(-2.32*h))*(k===2?4.38:3.54);
            point(x+side*cos(dir)*r,y+up*r-.82*h*h,z+side*sin(dir)*r,b%6?(a.choice?blue:gold)[k%3]:white,
              (j?(.78-j*.18):1.65)*fade*(.78+.22*sin(19*h+b)));
          }
        }
      }
    }
    return a=>{
      i=0;
      const t=a.elapsed;
      if(id==='sparks'&&t>=0)salvo(a,t);
      if(id==='stars'&&t>=0){
        for(let k=0;k<5;k++)for(let j=0;j<84;j++){
          const u=(t-.74*k-.009*j)*.67;
          if(u<0||u>1)continue;
          point(7.2-15.6*u+2*sin(3.9*k),11-7*u-1.4*sin(k),-18-.65*k,k%2?white:0xb5f8ff,(1-j/84)*(j<4?2:1));
        }
      }
      if(id==='tide'&&t>1.9&&t<6){
        origin.copy(whaleGroup.position);root.worldToLocal(origin);
        for(let j=0;j<196;j++){
          const u=(t-1.9-1.96*(j/196))*.58;if(u<0||u>1)continue;
          const r=u*(1.2+.9*sin(j*27));
          point(origin.x+cos(j)*r,origin.y+1.08+(4.7+sin(2*j))*4*u*(1-u),
             origin.z+sin(j)*r,0xb8f7ff,(1-u)*.98);
        }
      }
      dots.visible=i>0;geo.setDrawRange(0,i);
      if(i){pos.needsUpdate=rgb.needsUpdate=true}
    };
  }
  const heads=[[-1.95,-.6],[.2,-2.72],[2.1,-.72]];
  function garden(root){
    const seed=field(root,new THREE.SphereGeometry(1,7,4),152),
      petals=field(root,new THREE.SphereGeometry(1,6,3),430),
      stems=field(root,new THREE.CylinderGeometry(1,1,1,6),40);
    const bee=field(root,new THREE.SphereGeometry(1,9,6),9,false);
    const dots=field(root,new THREE.SphereGeometry(1,6,4),9,false);
    const bg=new THREE.Vector3(),past=new THREE.Vector3();
    for(const m of [seed,petals,stems])m.visible=false;
    let buildX,buildZ,points=[];
    return a=>{
      if(buildX!==root.position.x||buildZ!==root.position.z){
        // A saved construction can shift the safe patch on the next visit.
        seed.count=petals.count=stems.count=0;points.length=0;
        root.updateMatrixWorld(true);
        for(let b=0;b<3;b++)for(let i=0;i<11;i++){
          const angle=2.4*i+b,R=i?.62+Math.sqrt(i)*.36:0;
          const x=heads[b][0]+R*cos(angle),z=heads[b][1]-R*(.52+sin(angle));
          if(Math.hypot(x,z)<1.25)continue;
          bg.set(x,0,z);root.localToWorld(bg);
          const y=getTerrainHeight(bg.x,bg.z)-root.position.y;if(Math.abs(y)>.58)continue;
          const s=i?.7+.19*sin(i*36+b):1.14,h=s*1.43;
          if(!i)points[b]=new THREE.Vector3(x,y+h+.47,z+.14);
          const turn=-.19*x+.32*sin(2*i+b);
          put(stems,x,y+h*.49,z,.027*s,h,.029*s,0x557433);
          for(const k of [-1,1])put(seed,x+.16*s*k,y+h*.45+k*.17*s,z,.237*s,.083*s,.071*s,0x85a445,k*.5);
          put(seed,x,y+h,z,.22*s,.22*s,.105*s,0x723919,0,turn);
          put(seed,x+.06*s*sin(turn),y+h,z+.06*s*cos(turn),.157*s,.157*s,.067*s,0x9c591e,0,turn);
          for(let j=0;j<13;j++){
            const phase=TAU*j/13,r=.286*s;
            put(petals,x+r*cos(phase)*cos(turn),y+h+r*sin(phase),z-r*cos(phase)*sin(turn),
              .17*s,.087*s,.045*s,j%2?0xffc515:0xffae09,phase,turn);
          }
        }
        for(const m of [seed,petals,stems]){packed(m);m.visible=true}
        buildX=root.position.x;buildZ=root.position.z;
      }
      const n=Math.min(2,a.elapsed<0?Math.max(0,a.step-1):a.step),p=points[n]||bg,t=a.time;
      if(n)past.copy(points[n-1]||bg);else past.set(-.82,2.5,0);
      const u=a.elapsed<0&&a.step?1:smooth(max(0,a.elapsed)/1.62);
      const x=past.x+(p.x-past.x)*u+.115*sin(t*4),z=past.z+(p.z-past.z)*u+.1*cos(t*4);
      const y=past.y+(p.y-past.y)*u+.55*sin(PI*u)+.073*cos(6*t);
      bee.count=dots.count=0;
      put(bee,x,y,z,.178,.124,.126,0xffc230);
      put(bee,x-.024,y,z,.059,.129,.132,0x583117);
      put(bee,x+.131,y,z,.086,.107,.108,0x573929);
      for(const k of [-1,1])put(bee,x-.042,y+.097,z+.075*k,.084,.123,.044,0xfff8dc,.51,0,k*(.48+.4*sin(t*31)));
      for(let j=0;j<9;j++)put(dots,x+.26*cos(j*4+t),y-.32*((j/9+t)%1),z+.17*sin(j),.02,.02,.02,0xffeba0);
      packed(bee);packed(dots);
    };
  }
  function picnic(root){
    const food=field(root,new THREE.SphereGeometry(1,9,6),14);
    const cups=field(root,new THREE.CylinderGeometry(1,.78,1,14),8);
    // A low cloth with distinct place settings and a bowl beside the dog.
    const mat=field(root,new THREE.BoxGeometry(1,1,1),14);
    put(mat,0,.016,-.24,2.35,.03,2.12,0xd84646);
    for(let i=-2;i<=2;i++){
      put(mat,i*.43,.032,-.24,.19,.006,2.13,0xffaaa0);
      put(mat,0,.037,-.24+i*.43,2.35,.006,.19,0xffd9a0);
    }
    for(let j=-1;j<=1;j++){
      const z=j?-.22:-.88;
      put(cups,.63*j,.066,z,.224,.044,.224,0xfffaf1);
      for(let k=-1;k<=1;k++)put(food,.63*j+k*.083,.135,z+.05*(k%2),.076,.067,.085,k===-1?0xf45532:k?0xffc744:0xa3c34b);
      put(cups,.81*j,.131,z+.36,.086,.175,.086,j<0?0x359299:0xffc665);
    }
    put(cups,.49,.12,.58,.211,.16,.211,0x417b86);
    packed(mat);packed(food);packed(cups);
    const drink=field(root,new THREE.SphereGeometry(1,12,5),1);
    return a=>{
      drink.count=0;
      if(a.step>=1&&a.elapsed>=0)put(drink,.49,.168+.029*smooth(a.elapsed),.58,.176,.015,.176,0xbfe9ff);
      packed(drink);
    };
  }
  function show(a){
    const id=a.id;
    const create=({lights,bloom:garden,picnic,stars:sky,sparks:sky,tide:sky})[id];
    if(!create)return;
    let item=cache.get(id);
    if(!item){
      const root=new THREE.Group();
      root.name='Island gathering / '+id;
      item={root,draw:create(root,id)};cache.set(id,item);
    }
    item.root.position.copy(a.anchor);item.root.rotation.y=a.yaw;
    scene.add(item.root);a.art=item;
  }
  return {show,hide:a=>{if(a.art)scene.remove(a.art.root)}};
})();
