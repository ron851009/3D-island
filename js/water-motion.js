'use strict';
// Local surface marks use fixed buffers. No scene copies, reflection passes,
// texture uploads per frame or changes to player/boat transforms.
const waterMotion=(()=>{
  const {sin,cos,hypot,min,max,abs,PI}=Math;
  const {uTime,uWash,uNightMix,uReflectColor}=oceanUniforms;
  const light={uTime,uWash,uNightMix,uReflectColor};
  const poolY=5.98;
  const deck=VillaLife.art;
  const poolBounds=new THREE.Vector4(Villa.X-8.284,Villa.Z-26.88,Villa.X-2.167,Villa.Z-12.21);

  // One translucent batch is reused by both boats, swimmers and foot splashes.
  // The identity transform keeps its vertices in world space. Its draw range
  // contains only live marks near the player, never an old teleport trail.
  const history=Array.from({length:40},()=>({x:0,z:0,t:0,c:0,s:0,v:0,dist:0}));
  const rings=Array.from({length:8},()=>({life:0}));
  const drops=Array.from({length:36},()=>({life:0}));
  const cap=5*(history.length+1)+rings.length*9+drops.length*4;
  const geo=new THREE.BufferGeometry();
  function buffer(n,k){
    const a=new THREE.BufferAttribute(new Float32Array(cap*k),k);
    a.setUsage(THREE.DynamicDrawUsage);geo.setAttribute(n,a);return a;
  }
  const pos=buffer('position',3),ink=buffer('aInk',4);
  const idx=new THREE.BufferAttribute(new Uint16Array(cap*6),1);
  idx.setUsage(THREE.DynamicDrawUsage);geo.setIndex(idx);
  const mat=new THREE.ShaderMaterial({
    uniforms:{...light,uPool:{value:poolBounds}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:`
      attribute vec4 aInk;
      varying vec4 paint;
      varying vec2 plane;
      void main(){
        plane=position.xz;
        paint=aInk;
        vec4 eye=modelViewMatrix*vec4(position,1.);
        if(aInk.w>2.5)eye.xy+=aInk.xy*vec2(.06,.096)*aInk.z;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float uTime,uNightMix;
      uniform vec3 uReflectColor;
      uniform sampler2D uWash;
      uniform vec4 uPool;
      varying vec4 paint;
      varying vec2 plane;
      void main(){
        vec2 q=paint.xy;
        float kind=paint.w;
        vec3 foam=mix(vec3(.95,1.,.972),vec3(.54,.825,.979),uNightMix);
        float a=0.;
        if(kind<.5){
          vec4 froth=texture2D(uWash,vec2(q.x*.37,q.y*.115-uTime*.035));
          vec4 flecks=texture2D(uWash,plane*.39+froth.rg*.029-uTime*.018);
          float across=abs(q.x);
          float d=across-.667+(froth.g-.5)*.202+.061*(flecks.r-.5);
          float line=1.-smoothstep(.006,.144,abs(d));
          float crest=1.-smoothstep(.0,.052,abs(d-.155));
          float inside=1.-smoothstep(.44,.93,across);
          float churn=clamp(.96*flecks.b+.61*froth.r+.67*flecks.g-.37,0.,1.);
          float arc=smoothstep(.34,.98,cos(q.y*3.7+across*6.8+froth.r*1.7));
          float fringe=(line+.37*crest)*(.29+.78*churn);
          a=paint.z*(fringe+inside*(.081+.35*churn+.21*arc+.14*froth.b));
          foam=mix(foam,vec3(.32,.855,.893),inside*(1.-line)*.44);
        }else if(kind<2.5){
          if(kind>1.5 && (any(lessThan(plane,uPool.xy))||any(greaterThan(plane,uPool.zw))))discard;
          float r=length(q);
          float n=texture2D(uWash,plane*.197+uTime*.018).g;
          float rim=1.-smoothstep(.008,.086,abs(r-.815+.075*(n-.5)));
          float echo=1.-smoothstep(.0,.049,abs(r-.618+.068*n));
          a=paint.z*(rim+.36*echo)*(.48+.52*n);
        }else{
          float r=dot(q,q);
          foam=mix(foam,uReflectColor,.23*max(0.,q.y));
          a=(1.-smoothstep(.3,.95,r))*min(1.,paint.z*1.64);
        }
        gl_FragColor=vec4(foam,min(.96,a));
      }`
  });
  const marks=new THREE.Mesh(geo,mat);
  marks.name='Water • wake and spray';
  marks.visible=false;marks.frustumCulled=false;marks.renderOrder=2;
  scene.add(marks);
  let count=0,vertices=0,used=0,cursor=0,clock=0,lastSpeed=0,rowing=false;
  let nextRing=0,nextDrop=0,hold=0,foot=1;
  function vertex(x,y,z,u,v,opacity,kind){
    pos.setXYZ(vertices,x,y,z);
    ink.setXYZW(vertices++,u,v,opacity,kind);
  }
  function quad(i,w){
    const a=idx.array;
    a[count++]=i;a[count++]=i+1;a[count++]=i+w;
    a[count++]=i+1;a[count++]=i+w+1;a[count++]=i+w;
  }
  function sync(buf,n){
    buf.updateRange.offset=0;buf.updateRange.count=n;buf.needsUpdate=true;
  }
  function record(i,b,t,c,s,v,dist){
    const row=history[i];
    row.x=b.x;row.z=b.z;row.c=c;row.s=s;row.t=t;row.v=v;row.dist=dist;
  }
  function ribbon(x,z,c,s,v,d,age,t,first){
    const fade=1-smoothstep(.42,1.58,age);
    const size=rowing?.88:1;
    const half=size*(1.21+age*(1.86+1.04*v));
    const back=size*(.76+.43*v);
    const alpha=fade*v*(rowing?.87:.97);
    for(let j=-2;j<=2;j++){
      const side=j*.5*half;
      const px=x+c*side-s*back,pz=z-s*side-c*back;
      // The exact two triangles used by the floating lanterns, with clearance
      // for interpolation between adjacent samples on the wave crests.
      vertex(px,baySurface(px,pz,t)+.025,pz,j*.5,d,alpha,0);
      if(!first&&j>-2)quad(vertices-7,5);
    }
  }
  function sail(t,dt){
    const b=boatState,c=cos(b.yaw),s=sin(b.yaw);
    const prev=history[cursor];
    const moved=hypot(b.x-prev.x,b.z-prev.z);
    if(!used || rowing!==VillaLife.rowing || moved>2.5){
      rowing=VillaLife.rowing;used=1;lastSpeed=0;
      record(cursor,b,t,c,s,0,0);return;
    }
    const speed=smoothstep(.26,rowing?6:9,b.speed);
    lastSpeed+=(speed-lastSpeed)*min(1,dt*10);
    const delta=t-prev.t;
    if(delta>1.58){used=0;return}
    if(moved>.67 || (delta>.14&&moved>.085)){
      cursor=(cursor+1)%history.length;
      record(cursor,b,t,c,s,lastSpeed,(prev.dist+moved));
      used=min(used+1,history.length);
    }
    const head=history[cursor],step=hypot(head.x-b.x,head.z-b.z);
    let first=true;
    if(step>.01&&lastSpeed>.02){
      ribbon(b.x,b.z,c,s,lastSpeed,head.dist+step,0,t,true);first=false;
    }
    for(let j=0;j<used;j++){
      const row=history[(cursor-j+history.length)%history.length],age=t-row.t;
      if(age>1.58){used=j;break}
      ribbon(row.x,row.z,row.c,row.s,row.v,row.dist,age,t,first);first=false;
    }
  }

  function pulse(x,z,pool,radius,life,strength){
    const r=rings[nextRing];
    nextRing=(nextRing+1)%rings.length;
    r.x=x;r.z=z;r.pool=pool;r.radius=radius;r.life=r.total=life;r.strength=strength;
  }
  function splash(x,z,pool,n,force){
    // A low arc on each stroke, a taller fan on landing. Use a local
    // angle sequence so water animation never consumes a gameplay roll.
    for(let j=0;j<n;j++){
      const d=drops[nextDrop],angle=nextDrop*2.39996;
      nextDrop=(nextDrop+1)%drops.length;
      const v=(.94+.4*sin(angle*4))*force;
      d.x=x;d.z=z;d.y=pool?poolY:baySurface(x,z,clock);
      d.vx=cos(angle)*v;d.vz=sin(angle)*v;
      d.vy=force*(2.03+.71*cos(angle*7));
      d.size=(.49+.15*sin(2*angle))*force;
      d.life=d.total=d.vy/5.6;
    }
  }
  function poolStep(x,z,enter){
    pulse(x,z,true,enter?1.86:1.02,.86,.95);
    splash(x,z,true,enter?12:5,enter?1.21:.76);
    hold=.31;
  }
  function water(t,dt,speed,inPool){
    const p=state.pos;
    hold-=dt;
    if(state.inWater){
      if(!state.wasInWater){
        const weight=min(1,abs(state.vel.y)*.112);
        pulse(p.x,p.z,inPool,1.74+.81*weight,.94,.96);
        splash(p.x,p.z,inPool,16,1.18+.62*weight);hold=.21;
      }
      if(hold<=0){
        const moving=speed>.65;
        if(moving){
          const s=sin(state.facing),c=cos(state.facing);
          const x=p.x+.391*foot*c-.18*s,z=p.z-.391*foot*s-.18*c;
          pulse(x,z,inPool,inPool?.94:1.32,.79,.86);
          splash(x,z,inPool,4,inPool?.66:.89);foot=-foot;
        }else pulse(p.x,p.z,inPool,1.02,.98,.55);
        hold=moving?(inPool?.29:.23):1.21;
      }
    }else if(state.sittingSpot?.villa==='dip'&&hold<=0){
      pulse(Villa.X-2.54,p.z+.172*foot,true,.77,.695,.76);
      splash(Villa.X-2.54,p.z+.172*foot,true,3,.54);
      foot=-foot;hold=.392;
    }
    for(const r of rings){
      if(r.life<=0||(r.life-=dt)<=0)continue;
      const u=r.life/r.total,a=r.strength*u*(2-u),scale=.07+r.radius*(1-u*u);
      const start=vertices;
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
        const x=r.x+i*scale,z=r.z+j*scale;
        const h=r.pool?poolY+.037:baySurface(x,z,t)+.029;
        vertex(x,h,z,i,j,a,r.pool?2:1);
      }
      quad(start,3);quad(start+1,3);quad(start+3,3);quad(start+4,3);
    }
    for(const d of drops){
      if(d.life<=0||(d.life-=dt)<=0)continue;
      const u=d.total-d.life,x=d.x+d.vx*(u+.106),z=d.z+d.vz*(u+.106);
      const y=d.y+.04+u*(d.vy-5.6*u);
      const r=d.size*min(1,d.life*9);
      for(let i=0;i<4;i++)vertex(x,y,z,i%2?1:-1,i<2?-1:1,r,3);
      quad(vertices-4,2);
    }
  }

  // A small, stationary batch at each waterfall. The falling spray, drifting
  // mist and horizontal whitewater are animated entirely on the GPU.
  const sprayMat=new THREE.ShaderMaterial({
    uniforms:light,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:`
      uniform float uTime;
      attribute vec3 aSeed;
      varying vec2 tex;
      varying float opacity,kind;
      void main(){
        vec3 p=position;
        float k=aSeed.x;
        kind=aSeed.z;
        float a=fract(k+uTime*(.53+.2*aSeed.y));
        tex=uv;
        vec4 eye;
        float dist=length((modelViewMatrix*vec4(p,1.)).xyz);
        float fade=(1.-smoothstep(23.,44.,dist))*smoothstep(.85,2.5,dist);
        if(kind>1.5){
          eye=modelViewMatrix*vec4(p,1.);
          opacity=fade;
        }else{
          float size=.0;
          if(kind>.5){
            a=fract(k+uTime*(1.54+.5*aSeed.y));
            size=.032+.034*aSeed.y;
            p.y+=a*(1.-a)*(1.27+1.32*aSeed.y);
            p.x+=a*(k-.5)*1.09;
            p.z+=a*(k<.5?-.93:.93);
          }else{
            size=(.49+.48*aSeed.y)*(.6+.92*a);
            p.y+=a*.83;
            p.x+=.48*sin(32.*k+3.*a)+a*.25;
          }
          eye=modelViewMatrix*vec4(p,1.);
          eye.xy+=uv*size;
          opacity=fade*a*(1.-a)*4.;
        }
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform sampler2D uWash;
      uniform float uTime,uNightMix;
      varying vec2 tex;
      varying float opacity,kind;
      void main(){
        float a=opacity;
        vec3 colour=mix(vec3(.987,.985,.922),vec3(.49,.74,.94),uNightMix);
        if(kind>1.5){
          vec4 swirl=texture2D(uWash,tex*vec2(.48,.25)+vec2(0.,.046*uTime));
          float r=length(tex*vec2(.93,1.))+.24*(swirl.r-.5);
          float ring=sin(22.*r-4.7*uTime);
          a*=(1.-smoothstep(.49,1.,r))*(.49+.37*swirl.b+.19*ring+.18*swirl.g);
        }else if(kind>.5){
          a*=.91*(1.-smoothstep(.15,1.,dot(tex,tex)));
        }else{
          float r=dot(tex,tex);
          float haze=texture2D(uWash,tex*.124-uTime*.033).r;
          a*=.255*(1.-smoothstep(.0,1.,r))*(.44+.83*haze);
        }
        gl_FragColor=vec4(colour,a);
      }`
  });
  function spray(x,y,z,width,dir){
    const g=new THREE.BufferGeometry(),coords=[],uv=[],seed=[],indices=[];
    for(let k=0;k<54;k++){
      const kind=k<3?2:k<18?0:1,base=coords.length/3;
      const a=k*.618034%1,b=k*.414214%1;
      for(let i=0;i<4;i++){
        const u=i%2?1:-1,v=i<2?-1:1;
        if(kind===2)coords.push((k-1)*width*.3+u*width*.257,.026,v*.88+dir*.32);
        else coords.push((a-.5)*width,.024,(.08+.53*b)*dir);
        seed.push(a,b,kind);uv.push(u,v);
      }
      indices.push(base,base+1,base+2,base+1,base+3,base+2);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('aSeed',new THREE.Float32BufferAttribute(seed,3));
    g.setIndex(indices);
    g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),width*.62+2.1);
    const o=new THREE.Mesh(g,sprayMat);
    o.position.set(x,y,z);o.name='Water • cascade mist';o.renderOrder=1;
    o.visible=false;scene.add(o);return o;
  }
  const north=spray(cascadePool.x,cascadePool.y,cascadePool.z-.45,4.43,1);
  const cliff=spray(Villa.X-5.225,0,Villa.Z-27.46,6.18,-1);
  function visible(){
    north.visible=camera.position.distanceToSquared(north.position)<50*50;
    cliff.visible=deck.root.visible&&deck.spill.visible&&camera.position.distanceToSquared(cliff.position)<50*50;
  }
  function reset(){
    used=0;lastSpeed=0;hold=0;
    for(const r of rings)r.life=0;
    for(const d of drops)d.life=0;
    marks.visible=false;geo.setDrawRange(0,0);
  }
  function tick(t,dt,speed,inPool){
    if(t-clock>2||t<clock)reset();
    clock=t;count=vertices=0;
    if(state.sailing){
      if(!used)reset();
      sail(t,dt);
    }else{
      if(used){used=0;lastSpeed=0}
      if(state.inWater||state.sittingSpot?.villa==='dip'||marks.visible||hold>0)
        water(t,dt,speed,inPool);
    }
    marks.visible=count>0;
    geo.setDrawRange(0,count);
    if(count){
      sync(pos,vertices*3);sync(ink,vertices*4);sync(idx,count);
    }
  }
  return {tick,poolStep,visible,reset};
})();
