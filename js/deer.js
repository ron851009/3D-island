'use strict';
// Runtime rig for the island's standing deer. Keep the imported mesh and shared
// maps intact. Positions are in the GLB's bind space (+Y up, +Z forward).
const deerSkins = new WeakMap();
function createIslandDeerRig(source) {
  const saved = deerSkins.get(source);
  const geo = saved ? saved.geometry : new THREE.BufferGeometry();
  const mat = saved ? saved.material : source.material.clone();
  if(!saved) {
    for (const name of ['position','normal','tangent','uv','uv2']) {
      const a = source.geometry.getAttribute(name);
      if (a) geo.setAttribute(name,a);
    }
    geo.setIndex(source.geometry.index);
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    geo.boundingSphere.radius += .68; // lowered muzzle, antlers and stride
    mat.onBeforeCompile = source.material.onBeforeCompile;
    mat.skinning = true;
    mat.morphTargets = mat.morphNormals = false;
  }
  const mesh = new THREE.SkinnedMesh(geo,mat);
  mesh.name = 'MeadowDeer';
  mesh.castShadow = source.castShadow;
  mesh.receiveShadow = source.receiveShadow;
  const bones = [], bind = [], weightIndex = new Map();
  function joint(name,parent,x,y,z) {
    const bone = new THREE.Bone();
    bone.name = name;
    bone.position.set(x,y,z);
    bind.push(bone.position.clone());
    if (parent) bone.position.sub(bind[weightIndex.get(parent)]);
    (parent || mesh).add(bone);
    weightIndex.set(bone,bones.length);
    bones.push(bone);
    return bone;
  }
  const body = joint('Spine',null,0,0,0);
  const neck = joint('Neck',body,0,-.046,.192);
  const poll = joint('UpperNeck',neck,0,.205,.353);
  const head = joint('Head',poll,0,.40,.415);
  const tail = joint('Tail',body,0,.094,-.552);
  const ears = [-1,1].map((side,i)=>joint('Ear.'+(i?'L':'R'),head,side*.139+.03,.568,.378-side*.08));

  // The hind legs are staggered in the sculpture. Measure each in its own
  // rest pose so neither hoof has to snap into a symmetric bind position.
  const legs = [];
  for (const front of [true,false]) for (const side of [-1,1]) {
    const left = side > 0;
    const name = (front?'Front':'Hind')+(left?'.L':'.R');
    const az = front ? .177 : -.402, ay = front ? -.105 : -.055;
    const bz = front ? .116 : -.35, by = front ? -.34 : -.30;
    const cz = front ? .16 : left ? -.594 : -.515, cy = front ? -.55 : -.537;
    const fz = front ? .17 : left ? -.596 : -.436, fy = -.868;
    const fx = side*(front ? .136 : left ? .17 : .15);
    const upper = joint(name+'.upper',body,side*.125,ay,az);
    const middle = joint(name+(front?'.elbow':'.stifle'),upper,side*.125,by,bz);
    const lower = joint(name+(front?'.carpus':'.hock'),middle,side*.13,cy,cz);
    const hoof = joint(name+'.fetlock',lower,fx,fy,fz);
    legs.push({front,left,upper,middle,lower,hoof,ay,az,by,cy,fx,fy,fz,
      lenA:Math.hypot(az-bz,ay-by),lenB:Math.hypot(bz-cz,by-cy),lenC:Math.hypot(cz-fz,cy-fy),
      restA:Math.atan2(bz-az,ay-by),restB:Math.atan2(cz-bz,by-cy),
      restC:Math.atan2(fz-cz,cy-fy),axis:Math.atan2(fz-az,ay-fy),
      height:0,reach:0,lift:0,fold:0});
  }
  const {sin,cos,PI} = Math;
  const {clamp,smoothstep:ss} = THREE.MathUtils;
  if(!saved) {
    // Partition the 7,505 vertices once. Closely spaced duplicate UV seams
    // get identical weights. No CPU vertex changes are made during play.
    const pos = geo.attributes.position;
    const indices = new Uint16Array(pos.count*4), weights = new Float32Array(pos.count*4);
    const blends = new Float64Array(bones.length);
    const assign = (b,w)=>{blends[weightIndex.get(b)] += w};
    for (let i=0;i<pos.count;i++) {
      const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i), side=Math.abs(x);
      blends.fill(0);
      const leg = legs[(z<-.12 ? 2 : 0)+(x>0 ? 1 : 0)];
      const isLimb = leg.front ? ss(z,-.045,.106) : ss(-z,.204,.36);
      const influence = Math.max(ss(-y,.315,.393),
        ss(side,.018,.128)*ss(-y,.089,.31)*isLimb);
      if (influence>0) {
        const elbow = ss(leg.by-y,-.065,.068);
        const knee = ss(leg.cy-y,-.054,.060);
        const ankle = ss(leg.fy-y,-.031,.038);
        assign(leg.upper,influence*(1-elbow));
        assign(leg.middle,influence*(elbow-knee));
        assign(leg.lower,influence*(knee-ankle));
        assign(leg.hoof,influence*ankle);
      }
      // The white underside of the jaw and both antlers belong to the skull.
      // A diagonal collar separates the neck from the back and brisket.
      const collar = (1-influence)*ss(y+.15*(z-.31),-.118,.292)*ss(z+.25*y,-.102,.281);
      const bend = ss(y+.08*(z-.337),.085,.285);
      const skull = ss(y+.22*(z-.35),.158,.352);
      // The head in the source mesh is turned about 30 degrees. Isolate
      // both ears in head space so their flicks never flex the antlers.
      const hx=(x-.06)*.866-(z-.43)*.5;
      const ear = ss(Math.abs(hx),.148,.232)*ss(y,.462,.542)*(1-ss(y,.69,.707));
      assign(neck,collar*(1-bend)*(1-skull));
      assign(poll,collar*bend*(1-skull));
      assign(head,collar*skull*(1-ear));
      assign(ears[hx>0?1:0],collar*skull*ear);
      const rump = 1-influence-collar;
      const tuft = ss(-z,.526,.638)*ss(y,-.284,-.182)*(1-ss(y,.03,.133));
      assign(tail,rump*tuft);
      assign(body,rump*(1-tuft));
      let total=0;
      for(let k=0;k<4;k++){
        let best=0;
        for(let j=1;j<blends.length;j++)if(blends[j]>blends[best])best=j;
        indices[4*i+k]=best;
        weights[4*i+k]=blends[best];
        total+=blends[best];
        blends[best]=0;
      }
      for(let k=0;k<4;k++)weights[4*i+k]/=total;
    }
    geo.setAttribute('skinIndex',new THREE.BufferAttribute(indices,4));
    geo.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4));
    deerSkins.set(source, {geometry:geo,material:mat});
  }
  mesh.bind(new THREE.Skeleton(bones));

  // Work in the sagittal plane. Rotate the upper segment from the shoulder
  // or hip, then solve the two remaining segments for a planted ankle. The
  // carpus points forward, the hock backward. Hoof rotation is independent.
  function placeLeg(l,tilt) {
    const s=sin(tilt),c=cos(tilt);
    const ay=body.position.y+c*l.ay-s*l.az, az=s*l.ay+c*l.az;
    const targetY=l.fy+l.height+l.lift, targetZ=l.fz+l.reach;
    const dy=ay-targetY, dz=targetZ-az;
    const bend=l.front?1:-1;
    const compression=clamp(Math.hypot(l.ay-l.fy,l.az-l.fz)-Math.hypot(dy,dz),0,.32);
    const a=l.restA+Math.atan2(dz,dy)-l.axis-bend*compression*(l.front?2.25:1.65);
    let uy=dy-l.lenA*cos(a);
    const uz=dz-l.lenA*sin(a);
    // The shoulder blade can glide under the skin. Use this last bit of
    // travel on a slope instead of stretching the lower leg or floating.
    const maxY=Math.sqrt(Math.max(.001,(l.lenB+l.lenC-.0005)**2-uz*uz));
    const shift=Math.min(0,maxY-uy);
    uy+=shift;
    const r=Math.hypot(uy,uz);
    const b=Math.atan2(uz,uy)+bend*Math.acos(clamp(
      (r*r+l.lenB*l.lenB-l.lenC*l.lenC)/(2*l.lenB*Math.max(.001,r)),-1,1));
    const d=Math.atan2(uz-l.lenB*sin(b),uy-l.lenB*cos(b));
    l.upper.position.y=l.ay+c*shift;
    l.upper.position.z=l.az-s*shift;
    l.upper.rotation.x=l.restA-a-tilt;
    l.middle.rotation.x=l.restB-b-(l.restA-a);
    l.lower.rotation.x=l.restC-d-(l.restB-b);
    l.hoof.rotation.x=l.fold-(l.restC-d);
  }

  let cycle=.17, gait=0, trot=0, feed=0, affection=0;
  const nose = new THREE.Vector3();
  const bindSize=1.94/(geo.boundingBox.max.y-geo.boundingBox.min.y);
  function update({time,dt,speed,travel,graze,happy,ground,yaw,x,z,scale=1,phase=0}) {
    const size=bindSize*scale;
    time+=phase;
    dt=clamp(dt,0,.25);
    const ease=(rate)=>1-Math.exp(-dt*rate);
    const moving=ss(speed,.025,.6);
    gait+=(moving-gait)*ease(13);
    trot+=(ss(speed,1.35,3.45)-trot)*ease(8);
    affection+=(happy-affection)*ease(7);
    feed+=(graze*(1-moving)*(1-happy)-feed)*ease(moving?7:4.3);
    // Footfall timing is distance driven, even if the deer is blocked.
    // A four-beat walk gradually pairs into diagonal two-beat trot.
    const sx=sin(yaw),cz=cos(yaw);
    const base=ground?ground(x,z):0;
    const rise=ground?(ground(x+.4*sx,z+.4*cz)-ground(x-.4*sx,z-.4*cz))/.8:0;
    const cross=ground?(ground(x+.2*cz,z-.2*sx)-ground(x-.2*cz,z+.2*sx))/.4:0;
    const grade=Math.min(.53,Math.hypot(rise,cross));
    const stride=scale*(1.03+.53*trot)*(1-.36*grade), stance=.616-.192*trot;
    cycle=(cycle+travel/stride)%1;
    const spin=cycle*PI*2;

    for(const l of legs){
      const ph=(cycle+(l.left?0:.5)+(l.front ? .75-.25*trot:0))%1;
      const fly=clamp((ph-stance)/(1-stance),0,1);
      const arc=sin(fly*PI)**2;
      // -ph cancels forward travel during contact. At toe-off and at
      // landing the smooth return arc has zero relative world velocity.
      l.reach=(stride*(.5*stance-ph+fly*fly*(3-2*fly))/size+
        (l.front?0:l.left ? .058:-.058))*gait;
      if(l.front)l.reach+=feed*(l.left ? .24:-.132);
      l.lift=gait*arc*(.104+.083*trot);
      l.fold=gait*arc*(.41+.27*trot)*(.88+.66*cos(fly*PI));
      const side=l.fx*size, forward=(l.fz+l.reach+.039)*size;
      // Allow for the pad width and the longer tip of each cloven hoof.
      l.height=ground?clamp((ground(x+side*cz+forward*sx,z+forward*cz-side*sx)-base)/size+
        .045*grade+.013*rise,-.52,.52):0;
    }
    const slope=-Math.atan(rise);
    const tilt=clamp(slope,-.42,.42)+feed*.155+.022*gait*sin(2*spin+.3);
    const bob=gait*((.010+.029*trot)*cos(2*spin+.52)-.026);
    body.position.y=(.005+.002*affection)*sin(2.7*time)+bob-.069*feed-
      grade*(.085+.155*gait);
    body.rotation.x=tilt;
    for(const l of legs)placeLeg(l,tilt);
    const look=(1-feed)*(1-gait*.78);
    const nibble=feed*sin(5.4*time);
    neck.position.y=-.046-.049*feed;
    poll.position.y=.251+.045*feed;
    neck.position.z=.192+.18*feed;
    neck.rotation.x=1.50*feed+.024*sin(2.7*time)+.033*gait*sin(2*spin-.42)-.095*affection;
    poll.rotation.x=.362*feed+.034*nibble+.031*affection*sin(6.7*time);
    head.rotation.x=-.777*feed-.045*nibble+.028*sin(1.75*time)+affection*(.12+.078*sin(6.7*time));
    neck.rotation.y=look*.116*sin(.83*time)+.033*gait*sin(spin);
    head.rotation.y=look*.161*sin(.83*time+.52)+.076*feed*sin(2.1*time);
    head.rotation.z=look*(.036*sin(1.34*time)+affection*.19*sin(4.3*time));
    // Follow a mouth contact point as the neck folds. On sloping ground
    // a fixed pitch would bury the nose uphill or leave it hanging downhill.
    if(feed>.76){
      nose.set(.2077,.3391,.7238).sub(bind[weightIndex.get(head)]);
      for(let b=head;b!==mesh;b=b.parent){
        nose.applyQuaternion(b.quaternion).add(b.position);
      }
      const h=ground?(ground(x+size*(nose.x*cz+nose.z*sx),z+size*(nose.z*cz-nose.x*sx))-base)/size:0;
      const desired=h+geo.boundingBox.min.y+.046+.015*nibble;
      const dy=clamp(desired-nose.y,-.143,.215)*ss(feed,.76,.993);
      neck.position.y+=cos(tilt)*dy;
      neck.position.z-=sin(tilt)*dy;
    }
    tail.rotation.x=-.086-.068*sin(time*3.2)-.098*gait-.22*affection;
    tail.rotation.y=(.16+.19*gait+.35*affection)*sin(5.1*time+.7*sin(3*time));
    for(let i=0;i<2;i++){
      const twitch=Math.max(0,cos(time*2.04+i*1.56))**20;
      const flick=(i?1:-1)*(.035*sin(3*time+i)+.16*twitch+.11*affection);
      ears[i].rotation.set(.5*flick,0,.866*flick);
    }
  }
  return {mesh,update};
}
