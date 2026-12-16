'use strict';

// Bind the two pasture sculptures once per source. Buffers and maps can be
// shared, while the bones, bone textures and pose history belong to each actor.
const pastureSkins = new WeakMap();
function pastureSkin(source, name, skeleton, weigh, padding) {
  const bones = [], local = [], slots = new Map();
  function joint(label,parent,x,y,z) {
    const bone=new THREE.Bone();
    bone.name=label;
    bone.position.set(x,y,z);
    local.push(bone.position.clone());
    if(parent){
      bone.position.sub(local[slots.get(parent)]);
      parent.add(bone);
    }
    slots.set(bone,bones.length);
    bones.push(bone);
    return bone;
  }
  skeleton(joint);
  let shared=pastureSkins.get(source.geometry);
  if(!shared){
    const geo=new THREE.BufferGeometry();
    for(const attr of ['position','normal','tangent','uv','uv2']){
      const a=source.geometry.getAttribute(attr);
      if(a)geo.setAttribute(attr,a);
    }
    geo.setIndex(source.geometry.index);
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    geo.boundingSphere.radius+=padding;
    const p=geo.attributes.position, ids=new Uint16Array(p.count*4);
    const ws=new Float32Array(p.count*4), mixes=new Float64Array(bones.length);
    function add(b,w){if(w>0)mixes[slots.get(b)]+=w}
    for(let i=0;i<p.count;i++){
      mixes.fill(0);
      weigh(add,p.getX(i),p.getY(i),p.getZ(i));
      let sum=0;
      for(let k=0;k<4;k++){
        let top=0;
        for(let j=1;j<mixes.length;j++)if(mixes[j]>mixes[top])top=j;
        ids[i*4+k]=top;
        ws[i*4+k]=mixes[top];
        sum+=mixes[top];
        mixes[top]=0;
      }
      if(sum===0)throw new Error('Missing '+name+' skin weight');
      for(let k=0;k<4;k++)ws[i*4+k]/=sum;
    }
    geo.setAttribute('skinWeight',new THREE.BufferAttribute(ws,4));
    geo.setAttribute('skinIndex',new THREE.BufferAttribute(ids,4));
    const mat=source.material.clone();
    mat.onBeforeCompile=source.material.onBeforeCompile;
    mat.skinning=true;
    mat.morphTargets=mat.morphNormals=false;
    shared={geo,mat};
    pastureSkins.set(source.geometry,shared);
  }
  const mesh=new THREE.SkinnedMesh(shared.geo,shared.mat);
  mesh.name=name;
  mesh.castShadow=source.castShadow;
  mesh.receiveShadow=source.receiveShadow;
  mesh.add(bones[0]);
  mesh.bind(new THREE.Skeleton(bones));
  return mesh;
}

function createIslandSheepRig(source) {
  const {sin,cos,PI,hypot,atan2,acos}=Math;
  const {smoothstep:ss,clamp}=THREE.MathUtils;
  const legs=[], ears=[];
  let body,scapula,neck,head,tail,bell;
  function skeleton(joint){
    body=joint('Withers',null,0,0,0);
    scapula=joint('Mantle',body,0,0,0);
    neck=joint('Neck',body,0,.147,.332);
    head=joint('Head',neck,0,.33,.461);
    bell=joint('Bell',body,0,.035,.656);
    tail=joint('Tail',body,0,.038,-.691);
    for(const side of [-1,1])ears.push(joint(side<0?'Ear.R':'Ear.L',head,side*.30,.53,.391));
    for(const front of [true,false])for(const side of [-1,1]){
      const label=(front?'Front':'Hind')+(side<0?'.R':'.L');
      const x=side*.193;
      const ay=-.246, az=front?.315:-.453, by=-.568, bz=front?.331:-.514;
      const cy=-.732, cz=front?.308:-.461;
      const upper=joint(label,body,x,ay,az);
      const shank=joint(label+(front?'.carpus':'.hock'),upper,x,by,bz);
      const hoof=joint(label+'.hoof',shank,x,cy,cz);
      legs.push({front,side,upper,shank,hoof,ay,az,cy,cz,
        a:hypot(by-ay,bz-az),b:hypot(cy-by,cz-bz),
        pitchA:atan2(bz-az,ay-by),pitchB:atan2(cz-bz,by-cy)});
    }
  }
  function weigh(add,x,y,z){
    const i=x>0?1:0, l=legs[(z<-.098?2:0)+i];
    const limb=ss(-y,.248,.558)*ss(Math.abs(x),.015,.12)*
      (l.front?ss(z,.089,.241):ss(-z,.234,.382));
    const knee=ss(-y,.5,.627), foot=ss(-y,.674,.769);
    add(l.upper,limb*(1-knee));
    add(l.shank,limb*(knee-foot));
    add(l.hoof,limb*foot);
    const tuft=ss(-z,.687,.787)*ss(y,-.29,-.118);
    add(tail,tuft);
    // The bell hangs below a slanted red collar. Pin its top separately
    // so the brass stays rigid when the woolly neck folds.
    const brass=ss(z-.185*y,.587,.714)*(1-ss(y,-.004,.104))*(1-ss(-y,.16,.29))*
      (1-ss(Math.abs(x),.105,.223));
    add(bell,brass);
    const w=Math.max(0,1-tuft-brass-limb);
    const collar=ss(y+.55*z,.167,.513)*ss(z+.21*y,-.10,.336);
    const mantle=ss(y,.021,.289)*ss(z,-.578,.083);
    const skull=ss(y+.47*z,.399,.553),ear=ss(Math.abs(x),.311,.389)*ss(y,.37,.453);
    add(body,w*(1-collar)*(1-mantle));
    add(scapula,w*(1-collar)*mantle);
    add(neck,w*collar*(1-skull));
    add(head,w*collar*skull*(1-ear));
    add(ears[i],w*collar*skull*ear);
  }
  const mesh=pastureSkin(source,'PastureLamb',skeleton,weigh,.4);
  const extent=mesh.geometry.boundingBox;
  const baseScale=1.08/(extent.max.z-extent.min.z);
  const lip=new THREE.Vector3();
  let gait=0,cycle=.16,feed=0,joy=0;
  function update({time,dt,speed,travel,graze=0,happy=0,phase=0,scale=1}){
    const step=clamp(dt,0,.25),t=time+phase;
    const size=scale*baseScale;
    gait+=(ss(speed,.01,.32)-gait)*(1-Math.exp(-step*15));
    joy+=(happy-joy)*(1-Math.exp(-step*8));
    feed+=(graze*(1-happy)*(1-ss(speed,.54,1.03))-feed)*(1-Math.exp(-step*4));
    const stride=.455+.085*ss(speed,.43,1.0);
    cycle=(cycle+travel/(scale*stride))%1;
    const spin=cycle*2*PI, stance=.61;
    const tilt=.104*feed+.014*gait*sin(2*spin);
    const st=sin(tilt),ct=cos(tilt);
    body.rotation.x=tilt;
    body.position.y=.007*sin(2.5*t)-.056*feed+gait*(.014*cos(2*spin+.46)-.04);
    for(const l of legs){
      const p=(cycle+(l.side<0?.5:0)+(l.front?.75:0))%1;
      const swing=clamp((p-stance)/(1-stance),0,1);
      const arc=sin(PI*swing)**2*gait;
      const reach=(.5*stance-p+swing*swing*(3-2*swing))*stride*scale*gait/size;
      const y=body.position.y+ct*l.ay-st*l.az;
      const z=st*l.ay+ct*l.az;
      const dz=l.cz+reach-z;
      let dy=y-l.cy-.095*arc;
      // Slide the shoulder under the fleece at full reach rather than
      // stretching the shank or lifting the planted hoof.
      const shift=Math.min(0,Math.sqrt(Math.max(.001,(l.a+l.b-.001)**2-dz*dz))-dy);
      dy+=shift;
      const d=hypot(dy,dz);
      const a=atan2(dz,dy)+(l.front?1:-1)*acos(clamp((d*d+l.a*l.a-l.b*l.b)/(2*l.a*d),-1,1));
      const b=atan2(dz-l.a*sin(a),dy-l.a*cos(a));
      l.upper.position.y=l.ay+ct*shift;
      l.upper.position.z=l.az-st*shift;
      l.upper.rotation.x=l.pitchA-a-tilt;
      l.shank.rotation.x=l.pitchB-b-(l.pitchA-a);
      l.hoof.rotation.x=.35*arc-(l.pitchB-b);
    }
    scapula.position.y=.028*feed;
    scapula.position.z=.36*feed;
    scapula.rotation.x=.285*feed;
    neck.position.y=.147-.214*feed;
    neck.position.z=.332+.276*feed;
    neck.rotation.x=1.46*feed+.021*sin(t*2.5)+.023*gait*sin(2*spin-.24)-.09*joy;
    neck.rotation.y=(1-feed)*.126*sin(1.18*t);
    head.rotation.x=-.268*feed+.046*feed*sin(t*7)+.051*sin(t*2)-joy*.09;
    head.rotation.z=.046*sin(t*1.45)+joy*.22*sin(4*t);
    head.rotation.y=.117*sin(1.21*t+.61);
    // Match the lower muzzle to the turf even as the shoulder dips.
    if(feed>.72){
      lip.set(.1145,.3014-.33,.9487-.461);
      lip.applyQuaternion(head.quaternion).add(head.position);
      lip.applyQuaternion(neck.quaternion).add(neck.position);
      lip.applyQuaternion(body.quaternion).add(body.position);
      const dy=ss(feed,.72,.99)*(extent.min.y+.046+.015*sin(7*t)-lip.y);
      neck.position.y+=ct*dy;
      neck.position.z-=st*dy;
    }
    tail.rotation.y=(.18+.32*joy)*sin(t*7+.9*sin(t));
    tail.rotation.x=.09*sin(t*4+.4)+.18*joy;
    bell.position.z=.656-.026*feed;
    bell.position.y=.035-.402*feed;
    bell.rotation.x=.316*feed+.16*gait*sin(2*spin-1)+.095*sin(t*3.2);
    bell.rotation.z=.108*gait*sin(spin+.34);
    for(let i=0;i<2;i++){
      const flick=Math.max(0,cos(1.9*t+2.5*i))**22;
      ears[i].rotation.z=(i?1:-1)*(.08*sin(2.3*t+i)+.188*flick+.208*joy);
    }
  }
  return {mesh,update};
}

function createIslandRabbitRig(source){
  const {sin,cos,PI}=Math;
  const {smoothstep:ss,clamp}=THREE.MathUtils;
  const sides=[];
  let pelvis,spine,head,tail;
  function skeleton(joint){
    pelvis=joint('Haunch',null,0,-.587,-.066);
    spine=joint('Spine',pelvis,0,-.39,.173);
    head=joint('Head',spine,0,-.093,.248);
    tail=joint('Tail',pelvis,0,-.667,-.332);
    for(const sign of [-1,1]){
      const id=sign<0?'.R':'.L';
      const ear=joint('Ear'+id,head,sign*.212,.407,.157);
      const tip=joint('EarTip'+id,ear,sign*.295,.676,.060);
      const arm=joint('Shoulder'+id,spine,sign*.287,-.26,.318);
      const paw=joint('Forepaw'+id,arm,sign*.181,-.414,.508);
      const thigh=joint('Hip'+id,pelvis,sign*.285,-.572,.085);
      const toe=joint('Hindpaw'+id,thigh,sign*.282,-.861,.209);
      sides.push({sign,ear,tip,arm,paw,thigh,toe});
    }
  }
  function weigh(add,x,y,z){
    const span=Math.abs(x),s=sides[x>0?1:0];
    const ear=ss(y+.44*span,.456,.599)*ss(y,.303,.476);
    const skull=ss(y+.04*z,-.198,-.054);
    const tip=ss(y,.57,.815);
    add(s.ear,ear*(1-tip)); add(s.tip,ear*tip);
    add(head,skull-ear);
    const puff=(1-ss(z,-.372,-.283))*(1-ss(y,-.555,-.46));
    add(tail,puff);
    let w=(1-puff)*(1-skull);
    // The seated source has both forepaws folded against the chest.
    // Split them from the knees where the two silhouettes overlap.
    const upper=ss(z+.39*span,.442,.584)*ss(y+.38*z,-.397,-.293)*
      (1-ss(y,-.32,-.124));
    const hand=ss(-y+.35*z,.524,.671);
    const other=sides[x>0?0:1], share=.5*(1-ss(span,0,.087));
    add(s.arm,w*upper*(1-hand)*(1-share)); add(s.paw,w*upper*hand*(1-share));
    if(share){add(other.arm,w*upper*(1-hand)*share);add(other.paw,w*upper*hand*share)}
    w*=1-upper;
    const thigh=ss(-y,.46,.726)*ss(span,.067,.237)*ss(z,-.228,-.029);
    const foot=ss(-y+.21*z,.829,.977);
    add(s.thigh,w*thigh*(1-foot)); add(s.toe,w*thigh*foot);
    w*=1-thigh;
    const back=ss(y,-.629,-.296);
    add(spine,w*back); add(pelvis,w*(1-back));
  }
  const mesh=pastureSkin(source,'IslandRabbit',skeleton,weigh,1.04);
  const box=mesh.geometry.boundingBox,baseScale=.92/(box.max.y-box.min.y);
  const normal=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  let cycle=0,energy=0,joy=0;
  function update({time,dt,speed,travel,ground,yaw=0,x=0,z=0,phase=0,scale=1,happy=0,graze=0}){
    const step=clamp(dt,0,.25),t=time+phase;
    const fast=ss(speed/scale,.75,3.3);
    joy+=(happy-joy)*(1-Math.exp(-step*9));
    const active=Math.max(happy,ss(speed,.02,.6));
    energy+=(active-energy)*(1-Math.exp(-step*(active>energy?28:16)));
    const size=scale*baseScale, stride=.73+.41*fast;
    // A squat, rear-leg push and soft catch replace the old vertical bounce.
    // Don't carry an interrupted hop into the next bout of movement.
    if(energy<.012)cycle=0;
    const pace=Math.min(3.55,travel/(stride*scale*Math.max(.001,step)));
    cycle=(cycle+step*Math.max(pace,2.16*joy))%1;
    const p=clamp((cycle-.055)/.845,0,1),wave=sin(PI*p);
    const air=wave*energy,thrust=sin(2*PI*p)*energy;
    const load=energy*(1-wave);
    // Ground the seated hindquarters on both grades and cross slopes.
    // Stabilize the head. Counter forward travel during ground contact.
    const sx=sin(yaw),cz=cos(yaw),r=.19*scale;
    const slope=ground?(ground(x+r*sx,z+r*cz)-ground(x-r*sx,z-r*cz))/(2*r):0;
    const roll=ground?(ground(x+r*cz,z-r*sx)-ground(x-r*cz,z+r*sx))/(2*r):0;
    normal.set(-roll,0,-slope).clampLength(0,.73);
    const rise=-normal.z,cross=-normal.x;
    normal.y=1;
    pelvis.quaternion.setFromUnitVectors(up,normal.normalize());
    const footPhase=cycle+.10;
    const offset=.0775-footPhase+p+p*(1-p)*(2*p-1)**3;
    const support=.82-.72*Math.hypot(rise,cross);
    const plant=ss(pace,0,1)*offset*stride*scale*energy*(1-joy)*support/size;
    const forward=-.066+plant;
    const h=box.min.y+(-.587-box.min.y)/normal.y+forward*rise;
    pelvis.position.set(0,h+(.48+.24*fast+.19*joy)*air,forward);
    pelvis.rotateX(.25*air-.105*thrust);
    spine.rotation.z=-.84*Math.atan(cross);
    spine.rotation.x=.84*Math.atan(rise)+.133*air+.098*load+.021*sin(3*t)-.085*joy;
    spine.position.y=.197-.055*load+.012*sin(3*t+.25);
    head.rotation.x=-.24*air+.08*thrust+.031*sin(t*3.8)+.10*load+.245*graze;
    head.rotation.y=.194*sin(t*1.42)*(1-.85*energy);
    head.rotation.z=(.044+.134*joy)*sin(t*2.48);
    tail.rotation.x=.113*sin(t*4.4)-.26*air+.146*thrust;
    tail.rotation.y=(.13+.26*joy)*sin(t*7.2);
    for(const s of sides){
      const side=s.sign;
      const trail=sin(t*3+side*.51);
      const flick=Math.max(0,cos(t*1.83+side*.87))**19;
      s.ear.rotation.z=side*(.083*trail+.184*flick+.093*joy-.12*air);
      s.ear.rotation.x=-.42*air+.192*thrust+.065*trail;
      s.tip.rotation.x=-.17*air+.16*thrust+.09*flick;
      s.arm.rotation.x=.104*load-.166*air+.128*thrust-.28*joy+.024*trail;
      s.arm.rotation.y=side*(.158*air+.049*joy);
      s.paw.rotation.x=.174*air+.11*thrust+.127*joy*sin(t*9);
      s.thigh.rotation.x=.252*air+.316*thrust;
      s.toe.rotation.x=-.095*air+.078*thrust;
    }
  }
  return {mesh,update};
}
