'use strict';

// Rest-space pivots belong to these three GLBs (+Z forward). Cache their skin
// and material but give each swimmer, circling bird and companion its own pose.
const createIslandMarineRig = (()=>{
  const cache = new WeakMap();
  const {clamp,smoothstep:ss}=THREE.MathUtils;
  const {sin,cos,PI}=Math;
  function prepare(source,kind){
    const geo = new THREE.BufferGeometry();
    for(const name of ['position','normal','tangent','uv','uv2']){
      const attr=source.geometry.getAttribute(name);
      if(attr)geo.setAttribute(name,attr);
    }
    geo.setIndex(source.geometry.index);
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    geo.boundingSphere.radius+=kind==='turtle' ? .12 : .45;
    const material=source.material.clone();
    material.onBeforeCompile=source.material.onBeforeCompile;
    material.morphTargets=material.morphNormals=false;
    material.skinning=true;
    const vertices=geo.attributes.position;
    const indices=new Uint16Array(vertices.count*4), weights=new Float32Array(indices.length);
    const pivots=[];
    function joint(name,parent,x,y,z){
      const index=pivots.length;
      pivots.push({name,parent,point:new THREE.Vector3(x,y,z)});
      return index;
    }
    // A shoulder blends with the trunk before handing over to the wing or
    // flipper. Keep all UV splits at a given position on the same bones.
    function paint(fn){
      let slot=0;
      function put(bone,weight){
        if(weight<=0)return;
        indices[slot]=bone;
        weights[slot++]=weight;
      }
      for(let i=0;i<vertices.count;i++){
        slot=4*i;
        fn(vertices.getX(i),vertices.getY(i),vertices.getZ(i),put);
      }
    }
    const build=kind==='gull'?gull:kind==='dolphin'?dolphin:turtle;
    const animate=build(joint,paint);
    geo.setAttribute('skinIndex',new THREE.BufferAttribute(indices,4));
    geo.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4));
    return {geo,material,pivots,animate};
  }

  function gull(joint,paint){
    const trunk=joint('Breast',-1,0,-.215,0);
    const head=joint('Head',trunk,0,-.183,.18);
    const tail=joint('Tail',trunk,0,-.214,-.228);
    const wings=[-1,1].map(s=>{
      const n=s>0?'.L':'.R';
      const arm=joint('Humerus'+n,trunk,s*.101,-.132,.004);
      const elbow=joint('Elbow'+n,arm,s*.296,-.011,-.065);
      const wrist=joint('Wrist'+n,elbow,s*.48,.101,.009);
      const tip=joint('Primaries'+n,wrist,s*.691,.19,-.046);
      return {s,arm,elbow,wrist,tip};
    });
    paint((x,y,z,put)=>{
      const span=Math.abs(x),w=wings[x>0?1:0];
      // The tail feathers pass under the inner wing.
      const wing=ss(span,.073,.149)*ss(y,-.207,-.174);
      if(wing>0){
        const e=ss(span,.208,.376),r=ss(span,.392,.562),t=ss(span,.592,.779);
        put(w.arm,wing*(1-e));put(w.elbow,wing*(e-r));
        put(w.wrist,wing*(r-t));put(w.tip,wing*t);
      }
      const h=ss(z,.107,.233),f=ss(-z,.19,.311);
      put(head,(1-wing)*h);put(tail,(1-wing)*f);put(trunk,(1-wing)*(1-h-f));
    });
    return b=>({time,phase=0})=>{
      // The source is sculpted at the *top* of a stroke. Relax its natural
      // elevation into a slight dihedral for gliding between short bursts.
      const flap=ss(sin(.91*time+phase),-.42,.45);
      const a=time*9.8+phase*2+.16*sin(2.8*time+phase);
      const lift=sin(a),lag=sin(a-.8),fold=.5+.5*cos(a);
      const bank=.166+.052*sin(time*.79+phase);
      b[trunk].rotation.set(.031*sin(time*.93+phase)-.032*flap*lag,0,bank);
      b[trunk].position.y=-.211-.029*flap*lag;
      b[head].rotation.set(.046*sin(time*1.5+phase),-.119+.1*sin(time*.94+phase),-.72*bank);
      b[tail].rotation.set(.069*flap*sin(a-1.04),.068+.034*sin(.93*time+phase),0);
      for(const w of wings){
        const s=w.s;
        b[w.arm].rotation.set(.086*flap*cos(a),s*(.017+.143*flap*fold),s*(-.515+.531*flap*lift));
        b[w.elbow].rotation.set(0,-s*.165*flap*fold,s*(.043+.076*flap*lag));
        b[w.wrist].rotation.set(.082*flap*cos(a-.35),s*(.035+.18*flap*fold),s*(.021+.21*flap*(lag-lift)));
        b[w.tip].rotation.z=s*(.022+.108*flap*sin(a-1.52));
      }
    };
  }

  function dolphin(joint,paint){
    const trunk=joint('Thorax',-1,-.031,.217,.166);
    const head=joint('Skull',trunk,-.031,.236,.49);
    const lumbar=joint('Lumbar',trunk,-.031,.185,-.104);
    const tail=joint('Caudal',lumbar,-.031,.103,-.361);
    const stem=joint('Peduncle',tail,-.031,-.08,-.595);
    const fan=joint('Flukes',stem,-.031,-.302,-.718);
    const fins=[-1,1].map(s=>joint('Pectoral'+(s>0?'.L':'.R'),trunk,s*.174-.031,.119,.349));
    // The little sculpted bubbles below the flukes remain rigid.
    const bubbles=joint('Bubbles',fan,.208,-.552,-.871);
    paint((x,y,z,put)=>{
      if(y<-.508||z<-.805){put(bubbles,1);return}
      if(z>.08){
        const fin=ss(Math.abs(x+.031)-.39*y,.133,.245)*ss(.197-y,0,.106)*ss(.514-z,0,.176);
        const skull=ss(z,.413,.544);
        put(fins[x>-.031?1:0],fin);
        put(head,(1-fin)*skull);
        put(trunk,(1-fin)*(1-skull));
      }else{
        // Follow the curved spine, then use height to separate the flukes
        // from the vertical peduncle. Keep the dorsal fin on the thorax.
        const u=ss(-z-.36*(y-.185),-.038,.246);
        const v=ss(-z-.29*(y-.10),.215,.485);
        const w=ss(-z-.4*(y+.08),.436,.728);
        const f=ss(-y+.6*Math.abs(x+.031),.252,.38);
        put(trunk,1-u);put(lumbar,u-v);put(tail,v-w);put(stem,w-f);put(fan,f);
      }
    });
    return b=>({time,phase=0,pitch=0})=>{
      const a=6.63*time+phase;
      // The imported back arches into a dive. Uncurl along three segments,
      // then let the stroke travel toward the tail with a delayed fluke.
      const dive=ss(pitch,-.18,.51);
      const kick=1-.32*dive;
      b[trunk].rotation.set(-.069-.048*cos(a),-.034,.067+.035*sin(a*.45));
      b[trunk].position.y=.101+.014*sin(a);
      b[head].rotation.x=.038+.033*cos(a);
      b[lumbar].rotation.x=.237-.114*dive+.127*kick*sin(a);
      b[tail].rotation.x=.325-.117*dive+.213*kick*sin(a-.51);
      b[stem].rotation.x=.374-.072*dive+.245*kick*sin(a-1.28);
      b[fan].rotation.x=.302+.276*kick*sin(a-2.23);
      b[bubbles].rotation.x=-.35*sin(a-1.2);
      const fin=.083*sin(a-.72)-.105*dive;
      b[fins[0]].rotation.set(.024,.05,-fin);
      b[fins[1]].rotation.set(.024,-.05,fin);
    };
  }

  function turtle(joint,paint){
    const shell=joint('Shell',-1,0,-.207,0);
    const neck=joint('Neck',shell,0,-.042,.32);
    const head=joint('Head',neck,0,.032,.463);
    const tail=joint('Tail',shell,0,-.144,-.568);
    const paddles=[-1,1].map(s=>{
      const n=s>0?'.L':'.R';
      const arm=joint('Foreflipper'+n,shell,s*.305,-.141,.28);
      const wrist=joint('Wrist'+n,arm,s*.574,-.147,.262);
      const rear=joint('Hindflipper'+n,shell,s*.235,-.165,-.495);
      return {s,arm,wrist,rear};
    });
    paint((x,y,z,put)=>{
      const side=Math.abs(x),p=paddles[x>0?1:0];
      const fin=ss(side+.54*(z-.26),.306,.453)*ss(z,.012,.049)*ss(-y,.025,.076)*(1-ss(z,.421,.475));
      const flex=ss(side,.458,.665);
      const hind=ss(side-.65*(z+.52),.206,.337)*ss(-z,.397,.541)*ss(-y,.066,.113);
      const rudder=ss(-z,.571,.683)*(1-ss(side,.046,.104));
      const collar=ss(z,.303,.455)*(1-ss(side,.16,.239));
      const skull=ss(z,.409,.517);
      put(p.arm,fin*(1-flex));put(p.wrist,fin*flex);
      put(p.rear,hind);put(tail,rudder);
      put(neck,collar*(1-skull));put(head,collar*skull);
      put(shell,1-fin-hind-rudder-collar);
    });
    return b=>{
      let cycle=0,gait=0,pet=0,water;
      const tip=new THREE.Vector3();
      // Sand ridges can rise under just one paddle, beyond the belly's
      // support plane. Probe the outer edges after the stroke is posed.
      function clearanceAt(bone,dx,dy,dz,ground,base,x,z,sx,cz,size){
        tip.set(dx,dy,dz);
        for(let joint=b[bone];joint.isBone;joint=joint.parent){
          tip.applyQuaternion(joint.quaternion).add(joint.position);
        }
        const h=ground(x+size*(tip.x*cz+tip.z*sx),z+size*(tip.z*cz-tip.x*sx));
        return (h-base)/size-.2358-tip.y;
      }
      return ({time,dt,speed=0,travel=0,happy=0,ground,yaw=0,x=0,z=0,phase=0,scale=1,airborne})=>{
        const ease=1-Math.exp(-Math.min(dt,.25)*9);
        pet+=(happy-pet)*ease;
        const t=time+phase;
        b[neck].rotation.set(-.101*pet-.052*sin(2*t),.103*sin(1.2*t),0);
        b[head].rotation.set(.112*pet*sin(7*t)-.042*sin(2*t-.71),.076*sin(1.44*t),.137*pet*sin(3.7*t));
        b[tail].rotation.y=.126*sin(3.1*t);
        // A following turtle may cross the shore. Carry the old belly
        // height through the instant when its parent switches offsets.
        const target=airborne?1:0;
        if(water===undefined)water=target;
        water+=clamp(target-water,-dt*11,dt*4.8);
        const land=1-water;
        const swim=2.56*time+phase;
        const paddle=sin(swim),sweep=cos(swim);
        // On land the shell rides close to the sand. Rotate about its belly,
        // accounting for both fore-aft grade and side slope.
        const sx=sin(yaw),cz=cos(yaw),r=.34*scale;
        const base=ground?ground(x,z):0, size=.78293*scale;
        const front=ground?ground(x+r*sx,z+r*cz)-base:0;
        const back=ground?ground(x-r*sx,z-r*cz)-base:0;
        const left=ground?ground(x+r*cz,z-r*sx)-base:0;
        const right=ground?ground(x-r*cz,z+r*sx)-base:0;
        const rise=(front-back)/(2*r),cross=(left-right)/(2*r);
        // Support the rigid belly across a terrain crease, leaving the
        // flipper tips free to accommodate sharper ridges independently.
        const support=clamp(Math.max(front+back,left+right)*.5/size,0,.086);
        const pitch=clamp(-Math.atan(rise),-.76,.76);
        const roll=clamp(Math.atan(cross*cos(pitch)),-.76,.76);
        gait+=(ss(speed,.02,.38)*land-gait)*ease;
        // Cap the cadence when a companion catches a sprinting player.
        cycle=(cycle+Math.min(1.54*dt,travel/(scale*.655)))%1;
        const a=cycle*PI*2+phase,stroke=sin(a)*gait;
        b[shell].rotation.set(
          pitch*land+.076*water*sin(swim-.89),
          .047*land*gait*sin(a+.2)+.04*water*sin(swim*.54),
          (roll+.006*stroke)*land+(.087+.049*cos(swim*.46))*water,'XZY');
        const clearance=support+.002+.0014*gait*(1+cos(2*a))+.029*(1/(cos(pitch)*cos(roll))-1);
        b[shell].position.y=-.207+clearance*land-.05*water*sin(swim-.69)+.2358*(target-water);
        for(const p of paddles){
          const s=p.s,reach=Math.max(0,s*cos(a))*gait;
          const lift=Math.max(0,-s*cos(a))*gait;
          b[p.arm].rotation.set(
            -.032*land*reach+.193*water*sweep,
            -.25*land*stroke+s*(.11+.231*sweep)*water,
            (s*(-.041+.213*reach)-.006*stroke)*land+s*.512*water*paddle);
          b[p.wrist].rotation.set(
            .032*land*reach+.116*water*cos(swim-.7),
            -.142*land*stroke+s*.128*water*cos(swim-.7),
            s*((-.05+.105*reach)*land+.233*water*sin(swim-.83)));
          b[p.rear].rotation.set(
            .368*land*lift+.174*water*sin(swim-1.63),
            .194*land*stroke+s*.107*water*cos(swim+.43*s),
            s*.054*land*lift);
          if(ground&&land===1){
            const finger=clearanceAt(p.wrist,s*.37,-.001,-.172,ground,base,x,z,sx,cz,size);
            const thumb=clearanceAt(p.wrist,s*.229,-.06,-.044,ground,base,x,z,sx,cz,size);
            const flex=clamp(Math.max(finger*1.13,thumb*1.5),0,.36);
            b[p.arm].rotation.z+=s*.83*flex;
            b[p.wrist].rotation.z+=s*flex;
            const heel=clearanceAt(p.rear,s*.174,-.067,-.145,ground,base,x,z,sx,cz,size);
            const tuck=clamp(heel,0,.133);
            b[p.rear].rotation.x+=3.22*tuck;
            b[p.rear].rotation.z+=s*3.58*tuck;
          }
        }
      };
    };
  }

  return function createIslandMarineRig(source,kind){
    let shared=cache.get(source);
    if(!shared){
      shared=prepare(source,kind);
      cache.set(source,shared);
    }
    const {geo,material,pivots,animate}=shared;
    const mesh=new THREE.SkinnedMesh(geo,material);
    mesh.name='Island_'+kind;
    mesh.castShadow=source.castShadow;
    mesh.receiveShadow=source.receiveShadow;
    const bones=[];
    for(const {name,parent,point} of pivots){
      const bone=new THREE.Bone();
      bone.name=name;
      bone.position.copy(point);
      if(parent>=0)bone.position.sub(pivots[parent].point);
      (parent>=0?bones[parent]:mesh).add(bone);
      bones.push(bone);
    }
    mesh.bind(new THREE.Skeleton(bones));
    return {mesh,update:animate(bones)};
  };
})();
