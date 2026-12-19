'use strict';
// The calico sits in its portrait GLB. Keep the face, bow, whiskers and
// painted coat. Repose the back, tuck the seated haunches into the belly,
// and loft separate stockinged legs and a curling striped tail underneath.
const createIslandCatRig=(()=>{
  const cache=new WeakMap();
  const {PI,sin,cos,atan2,hypot}=Math;
  const {smoothstep:ss,clamp}=THREE.MathUtils;
  function form(source,bones,legs,ears,tail){
    const {position,uv,normal}=source.geometry.attributes;
    const points=[],faces=[],uvs=[],colors=[],indices=[],weights=[],normals=[];
    function skin(a,b=a,blend=0) {
      indices.push(a,b,0,0);
      weights.push(1-blend,blend,0,0);
    }
    const remap=new Int32Array(position.count).fill(-1);
    let hemPoint=-1;
    for(let i=0;i<position.count;i++){
      const x=position.getX(i), y=position.getY(i), z=position.getZ(i);
      // Weld the tucked shell to one point so there is no open underside.
      if(y<=-.50){
        if(hemPoint>=0){remap[i]=hemPoint;continue;}
        hemPoint=points.length/3;
      }
      remap[i]=points.length/3;
      const back=ss(-z-.22*y,-.015,.67);
      const hem=ss(-y,.255,.50);
      const X=.40*(x+.176*ss(z+.95*y,-.42,.15));
      const Y=.396+.41*y+back*(.118-.088*y+.011*sin(back*PI)-.023*ss(-z,.44,.615));
      const Z=.244+.413*(z-.28)-.244*back;
      points.push(X*(1-hem),Y+hem*(.221-Y)-.026*back*ss(-y,.121,.348)*(1-hem),Z+hem*(-.11-Z));
      uvs.push(uv.getX(i),uv.getY(i));
      colors.push(1,1,1);
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      const ear=ss(Math.abs(X),.054,.107)*ss(y,.636,.806)*(1-ss(z,.38,.51));
      if(ear>0)skin(2,ears[X>0?1:0],ear);
      else {
        const neck=ss(y+.21*z,-.105,.245)*ss(z+.59*y,-.13,.139);
        const head=ss(y+.205*z,.214,.411);
        indices.push(0,1,2,0);
        weights.push(1-neck,neck*(1-head),neck*head,0);
      }
    }
    const old=source.geometry.index.array;
    for(let i=0;i<old.length;i+=3){
      const a=remap[old[i]],b=remap[old[i+1]],c=remap[old[i+2]];
      if(a!==b&&b!==c&&a!==c)faces.push(a,b,c);
    }
    const original=points.length/3;
    function fur(patch,ink,light){
      const cream=[1,.98,.96],ginger=[.914,.62,.384],sable=[.34,.222,.18];
      // The additional surfaces sample a cream patch of the original atlas.
      uvs.push(.8013,.504);
      for(let i=0;i<3;i++){
        const dyed=ginger[i]+ink*(sable[i]-ginger[i]);
        colors.push(((cream[i]+patch*(dyed-cream[i]))*light)**2.2);
      }
    }
    function strips(n,start,first,last) {
      for(let i=0;i<n;i++){
        const a=start+i,b=start+(i+1)%n;
        if(!first)faces.push(a,b,a+n);
        if(!last)faces.push(b,b+n,a+n);
      }
    }
    for(const l of legs){
      const f=l.front, s=l.side;
      // From shoulder / hip through the wrist or hock to rounded toes.
      const path=f?[
        [.457,.181,0,0],[.411,.188,.051,.067],[.355,.173,.064,.084],
        [.296,.156,.067,.080],[.245,.140,.058,.061],[.212,.147,.051,.052],
        [.153,.166,.043,.045],[.118,.177,.042,.041],[.077,.181,.042,.041]
      ]:[
        [.466,-.186,0,0],[.421,-.197,.067,.089],[.367,-.193,.089,.128],
        [.307,-.163,.087,.113],[.267,-.152,.074,.088],[.206,-.185,.060,.067],
        [.153,-.225,.048,.054],[.126,-.234,.043,.049],[.078,-.221,.041,.042]
      ];
      const z0=f?.185:-.211;
      for(const [y,d,w,r] of [[.056,.012,.051,.055],[.046,.024,.058,.071],[.024,.028,.059,.073],[.008,.026,.052,.062],[.002,.024,.041,.046],[.002,.022,0,0]])path.push([y,z0+d,w,r]);
      // Subdivide the fleshy joints before skinning to soften sharp bends.
      const knots=path.splice(0);
      for(let k=0;k<knots.length;k++){
        path.push(knots[k]);
        if(k<8)path.push(knots[k].map((v,i)=>(9*(v+knots[k+1][i])-knots[Math.max(0,k-1)][i]-knots[k+2][i])/16));
      }
      const n=16;
      for(let j=0;j<path.length;j++){
        const [y,z,w,r]=path[j];
        const offset=points.length/3;
        for(let i=0;i<n;i++){
          const a=2*PI*i/n;
          const toe=j>=17&&j<22&&sin(a)>.3?sin(4*a)**2:0;
          const X=s*l.x*(1-.30*ss(y,.315,.462))+w*cos(a),Z=z+r*sin(a)-.006*toe;
          points.push(X,y-.002*toe*(j===18?1:0),Z);
          const stripe=y+.018*sin(3*a+s)+.006*sin(7*a);
          const patch=ss(stripe,f?.22:.135,f?.285:.205);
          const ink=ss(sin(stripe*44+1.2*s+cos(a)),-.24,.68)*.77;
          fur(patch,ink,.959+.039*s*cos(a)+.025*sin(a*6+j)-.115*toe);
          const level=y>.334?0:y>(f?.177:.19)?1:y>.087?2:3;
          const transition=[ss(y,.337,.43),ss(y,f?.175:.19,f?.316:.334),ss(y,.093,.172),ss(y,.05,.077)][level];
          skin(l.upper+level,level?l.upper+level-1:0,transition);
        }
        if(j)strips(n,offset-n,j===1,j===path.length-1);
      }
    }
    const n=16;
    const curve=new THREE.CatmullRomCurve3(tail.map(k=>bones[k].p));
    for(let j=0;j<=36;j++){
      const u=j/36;
      const p=curve.getPoint(u), d=curve.getTangent(u);
      const r=(.048+.014*sin(PI*u)-.011*u)*Math.sqrt(Math.max(0,1-Math.max(0,(u-.928)/.072)**2));
      const offset=points.length/3;
      for(let i=0;i<n;i++){
        const a=2*PI*i/n;
        points.push(r*cos(a),p.y+r*sin(a)*d.z,p.z-r*sin(a)*d.y);
        const mark=u+.012*sin(a*3+7*u)+.007*cos(8*a);
        const ink=Math.max(ss(mark,.835,.911),ss(cos(8.75*PI*mark),-.2,.52));
        fur(1,ink,.945+.055*sin(a)*d.z+.027*sin(a*5+u*22));
        const t=u*(tail.length-1), k=Math.min(tail.length-2,Math.floor(t));
        skin(tail[k],tail[k+1],ss(t-k,0,1));
      }
      if(j)strips(n,offset-n,false,j===36);
    }
    const geo=new THREE.BufferGeometry();
    geo.setIndex(faces);
    for(const [key,data,size] of [['position',points,3],['color',colors,3],['uv',uvs,2],['skinWeight',weights,4]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
    geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(indices,4));
    geo.computeVertexNormals();
    // Keep authored smooth normals on the textured face and whiskers.
    for(let i=0;i<original;i++)if(points[i*3+1]>.51)
      geo.attributes.normal.setXYZ(i,normals[i*3],normals[i*3+1],normals[i*3+2]);
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    geo.boundingSphere.radius+=.36;
    const mat=source.material.clone();
    mat.skinning=mat.vertexColors=true;
    mat.morphTargets=mat.morphNormals=false;
    mat.normalMap=mat.roughnessMap=mat.metalnessMap=null;
    mat.roughness=1; mat.metalness=0;
    mat.onBeforeCompile=function catCoat(shader,renderer){
      source.material.onBeforeCompile.call(this,shader,renderer);
      // The island paper shader grades the texture before vertex tint.
      shader.fragmentShader=shader.fragmentShader.replace('swatch=sqrt(max(swatch,vec3(0.)))*originalTexel.rgb;',
        'swatch=sqrt(max(swatch*vColor.rgb,vec3(0.)))*originalTexel.rgb;');
    };
    return {geo,mat};
  }
  return function createIslandCatRig(source){
    const bones=[],legs=[];
    function add(name,parent,x,y,z){
      const node=new THREE.Bone(),p=new THREE.Vector3(x,y,z);
      node.name=name;
      node.position.copy(p);
      if(parent>=0){
        node.position.sub(bones[parent].p);
        bones[parent].node.add(node);
      }
      return bones.push({node,p})-1;
    }
    add('Spine',-1,0,0,0);
    add('Neck',0,0,.436,.178);
    add('Head',1,0,.534,.243);
    const ears=[add('Ear.R',2,-.096,.671,.25),add('Ear.L',2,.096,.671,.25)];
    const tail=[];
    for(const [y,z] of [[.431,-.266],[.472,-.383],[.536,-.46],[.618,-.503],[.713,-.50],[.801,-.485],[.861,-.425],[.861,-.365]]){
      tail.push(add('Tail.'+tail.length,tail.length?tail[tail.length-1]:0,0,y,z));
    }
    for(const front of [true,false])for(const side of [-1,1]){
      const name=(front?'Fore':'Hind')+(side===1?'.L':'.R');
      const x=front?.087:.093;
      const y=front?.383:.404,z=front?.189:-.191;
      const by=front?.239:.267,bz=front?.14:-.143;
      const cy=front?.119:.126,cz=front?.177:-.234;
      const fy=.046,fz=front?.185:-.211;
      const upper=add(name+'.upper',0,side*x,y,z);
      add(name+(front?'.elbow':'.stifle'),upper,side*x,by,bz);
      add(name+(front?'.wrist':'.hock'),upper+1,side*x,cy,cz);
      add(name+'.paw',upper+2,side*x,fy,fz);
      legs.push({front,side,upper,x,y,z,fy,fz,
        a:hypot(y-by,z-bz),b:hypot(by-cy,bz-cz),c:hypot(cy-fy,cz-fz),
        ra:atan2(bz-z,y-by),rb:atan2(cz-bz,by-cy),rc:atan2(fz-cz,cy-fy)});
    }
    if(!cache.has(source))cache.set(source,form(source,bones,legs,ears,tail));
    const {geo,mat}=cache.get(source);
    const mesh=new THREE.SkinnedMesh(geo,mat);
    mesh.name='CalicoCat';
    mesh.castShadow=source.castShadow;
    mesh.receiveShadow=source.receiveShadow;
    const nodes=bones.map(b=>b.node);
    const [body,neck,head]=nodes;
    mesh.add(body);
    mesh.bind(new THREE.Skeleton(nodes));
    let cycle=0,walk=0,trot=0,affection=0;
    function update({time,dt,travel=0,speed=0,happy=0,ground,yaw=0,x=0,z=0,phase=0,scale=1,greeting}){
      dt=clamp(dt,0,.25);
      walk+=(ss(speed,.012,.44)-walk)*(1-Math.exp(-16*dt));
      trot+=(ss(speed,1.25,3.2)-trot)*(1-Math.exp(-10*dt));
      affection+=(happy-affection)*(1-Math.exp(-8*dt));
      const t=time+phase;
      const sx=sin(yaw),cz=cos(yaw),h=ground?ground(x,z):0;
      // The paw pad follows the slope along both local axes, independent of the torso bob.
      const slope=ground?(ground(x+.22*sx,z+.22*cz)-ground(x-.22*sx,z-.22*cz))/.44:0;
      const cross=ground?(ground(x+.1*cz,z-.1*sx)-ground(x-.1*cz,z+.1*sx))/.2:0;
      const tilt=clamp(-Math.atan(slope),-.42,.42);
      const bank=clamp(Math.atan(cross*cos(tilt)),-.42,.42);
      const sole=.046*(1/(cos(tilt)*cos(bank))-1);
      const stride=(.545+.37*trot)*(1-.26*Math.min(.7,Math.abs(slope)));
      const stance=.63-.226*trot;
      cycle=(cycle+travel/(scale*stride))%1;
      const spin=cycle*2*PI+phase;
      const sit=(greeting?.sit||0)*(1-walk),press=greeting?.rub||0,earsUp=greeting?.ears||0;
      const pitch=tilt+.023*walk*sin(2*spin)-.422*sit;
      const bounce=.01+.019*trot;
      body.position.y=.004*sin(3.1*t)-.116*sit-.021*affection+walk*(bounce*cos(2*spin)-.017);
      body.rotation.x=pitch;
      // Ankle target advances only on the swing. Solve for the wrist (front) or hock (rear).
      for(const l of legs){
        const ph=(cycle+phase/(2*PI)+(l.side>0?.5:0)+(l.front?.79-.29*trot:0))%1;
        const fly=clamp((ph-stance)/(1-stance),0,1);
        const arc=walk*sin(PI*fly)**2;
        const reach=stride*walk*(.5*stance-ph+fly*fly*(3-2*fly));
        const foot=l.fz+reach-sit*(l.front?.086:.125);
        const px=scale*l.side*l.x, pz=foot*scale;
        const pad=ground?clamp((ground(x+px*cz+pz*sx,z+pz*cz-px*sx)-h)/scale,-.235,.235):0;
        const lift=arc*(.073+.045*trot);
        const dy=body.position.y+cos(pitch)*l.y-sin(pitch)*l.z-l.fy-lift-pad-sole;
        const dz=foot-sin(pitch)*l.y-cos(pitch)*l.z;
        const sign=l.front?1:-1;
        const a=l.ra+atan2(dz,dy)-atan2(l.fz-l.z,l.y-l.fy)-sign*clamp((l.y-l.fy-dy)*4.3,0,.67);
        const uz=dz-l.a*sin(a);
        let uy=dy-l.a*cos(a);
        const shift=Math.min(0,Math.sqrt(Math.max(.0001,(l.b+l.c-.0002)**2-uz*uz))-uy);
        uy+=shift;
        const r=hypot(uy,uz);
        const b=atan2(uz,uy)+sign*Math.acos(clamp((r*r+l.b*l.b-l.c*l.c)/(2*l.b*Math.max(.001,r)),-1,1));
        const c=atan2(uz-l.b*sin(b),uy-l.b*cos(b));
        const leg=nodes[l.upper];
        leg.position.y=l.y+cos(pitch)*shift;
        leg.position.z=l.z-sin(pitch)*shift;
        leg.rotation.x=l.ra-a-pitch;
        nodes[l.upper+1].rotation.x=l.rb-b-(l.ra-a);
        nodes[l.upper+2].rotation.x=l.rc-c-(l.rb-b);
        nodes[l.upper+3].rotation.set(tilt-(l.rc-c)+arc*(.31+.14*cos(PI*fly)),0,bank);
      }
      neck.rotation.x=-.18*earsUp+.08*sit-.24*affection+.055*walk*sin(2*spin-.52);
      head.rotation.set(.045*sin(2.36*t)-pitch*.54+.061*affection*sin(6*t),
        .207*(1-.84*walk)*sin(1.15*t),.055*sin(1.9*t)+.18*affection*cos(5*t));
      head.rotation.z+=press*.47;
      head.rotation.y+=press*.38+(greeting?.look||0);
      neck.rotation.z=.16*press;
      for(let i=0;i<2;i++){
        const flick=Math.max(0,cos(2.47*t+1.61*i))**24;
        nodes[ears[i]].rotation.set(-.28*flick+.12*earsUp,0,(i?1:-1)*(-.18*flick-.18*affection+.035*sin(t*4+i)));
      }
      for(let i=0;i<tail.length;i++){
        const r=nodes[tail[i]].rotation, sway=.11*sin(3.2*t-i*.51);
        r.z=sway*(1+affection+press)+sit*.095;
        r.y=.113*cos(t*2.74-i*.46);
        r.x=-.02*walk-.035*trot+.019*sin(2.33*t-i*.5)+.047*affection-(i===0?1.80*pitch:0);
      }
    }
    return {mesh,update,grounded:true};
  };
})();
