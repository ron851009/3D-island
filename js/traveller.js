'use strict';
// The original family controller remains the owner of actions, timing and
// terrain queries. This rig is a visual child only. Never export the root
// translation of a recorded motion to physics, the camera, or the save.
const islandTraveller=(()=>{
  const {sin,cos,atan2,hypot,abs,min,max,PI,exp}=Math;
  const {Vector3:Vec,Quaternion:Quat,Euler}=THREE;
  const size=.765,tau=2*PI,clamp=x=>min(1,max(0,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  const names=['Running','Walking','Cherish_Pop_Dance','Jump_and_Hang_on_Bar',
    'Look_Back_and_Sit','Regular_Jump','Wave_for_Help_1'];
  const api={live:null};

  // One continuous expression on the existing skin, before the head bone
  // and clothing transforms. The fitting-room clone owns separate uniforms.
  function expression(material,face,cloth=window.islandGear?.colors,detail={value:new THREE.Vector4()}){
    material.customProgramCacheKey=()=> 'traveller68';
    material.onBeforeCompile=shader=>{
      heroTone(shader);
      shader.uniforms.mood=face;
      shader.uniforms.emotion=detail;
      const vary='varying vec3 facePoint; uniform vec3 mood; uniform vec4 emotion;\n';
      shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        facePoint=position;
        if(position.z>.103 && position.y>1.37 && position.y<1.70){
          float x=abs(position.x),h=position.y;
          float skin=smoothstep(.103,.129,position.z)*(1.-smoothstep(.142,.181,x));
          float lip=skin*(1.-smoothstep(.029,.057,abs(h-1.465)))*(1.-smoothstep(.060,.102,x));
          float corner=smoothstep(.011,.059,x);
          float roundLip=emotion.x;
          float narrow=.16*(1.-mood.y)+.10*roundLip;
          float lower=1.-smoothstep(1.439,1.467,h);
          float closeLip=1.-smoothstep(.0,.65,mood.z);
          transformed.x-=position.x*lip*narrow;
          transformed.y+=lip*((mix(.013*mood.y-.009*(1.-mood.y),.001,roundLip))*corner+
            closeLip*(1.467-h)*.50-lower*.018*(mood.z-.54)*(1.-roundLip));
          // Ease the cavity up to the lip contour so a closed mouth also
          // reads as closed in profile.
          float surface=.188-4.1*x*x+.21*(h-1.461);
          transformed.z+=lip*max(closeLip,roundLip)*.99*clamp(surface-position.z,-.007,.078);
          transformed.y-=skin*.012*mood.z*(1.-smoothstep(1.41,1.45,h))*(1.-smoothstep(.04,.125,x))*smoothstep(1.37,1.41,h);
          float cheek=skin*(1.-smoothstep(.026,.083,abs(x-.116)))*(1.-smoothstep(.0,.064,abs(h-1.534)));
          transformed.y+=.008*mood.y*cheek;
          float orbit=skin*(1.-smoothstep(.035,.071,abs(x-.084)));
          float eye=orbit*(1.-smoothstep(.021,.049,abs(h-1.579)));
          transformed.y+=eye*emotion.z*.42*(h-1.579);
          float brow=orbit*(1.-smoothstep(.011,.04,abs(h-1.634)));
          transformed.y+=brow*(.019*emotion.y+min(emotion.y,0.)*.33*(.088-x));
        }
      `);
      shader.fragmentShader=vary+shader.fragmentShader.replace('vec4 originalTexel=texture2D(map,vUv);',`
        vec4 originalTexel=texture2D(map,vUv);
        if(facePoint.z>.112 && facePoint.y>1.415 && facePoint.y<1.636){
          float x=abs(facePoint.x),h=facePoint.y;
          if(h<1.51 && x<.079){
            // Preserve the hand-painted grin at full width. As the lips meet,
            // soften the teeth and tongue into a curved, closed lip seam.
            float closeLip=1.-smoothstep(.005,.54,mood.z);
            float t=x/.059;
            float line=1.464+.009*t*t;
            float band=(1.-smoothstep(.058,.077,x))*(1.-smoothstep(.025,.043,abs(h-1.461)));
            float seam=(1.-smoothstep(.003,.010,abs(h-line)))*(1.-smoothstep(.73,1.06,t));
            vec3 lipColor=mix(vec3(1.,.813,.726),vec3(.94,.555,.488),
              (1.-smoothstep(.0,.024,abs(h-line)))*(1.-smoothstep(.60,.99,t)));
            vec3 still=mix(lipColor,vec3(.48,.192,.138),seam);
            originalTexel.rgb=mix(originalTexel.rgb,still,band*closeLip);
            float oval=length(vec2(x/.031,(h-1.463)/(.013+.015*mood.z)));
            vec3 inside=mix(vec3(.885,.442,.404),vec3(.361,.124,.117),smoothstep(1.441,1.459,h));
            vec3 outer=mix(vec3(1.,.813,.726),lipColor,1.-smoothstep(.93,1.44,oval));
            vec3 surprised=mix(inside,outer,smoothstep(.77,1.02,oval));
            originalTexel.rgb=mix(originalTexel.rgb,surprised,band*emotion.x);
          }else{
            vec2 eye=vec2((x-.084)*23.,(h-1.58)*41.);
            float cheek=1.-smoothstep(.17,1.,length((vec2(x,h)-vec2(.124,1.535))*vec2(17.,34.)));
            originalTexel.rgb+=vec3(.041,-.064,-.046)*mood.y*cheek;
            if(mood.x>.001){
              float a=eye.x*eye.x;
              float extent=1.-smoothstep(1.01,1.25,abs(eye.x));
              float lid=mix(1.15-.85*a,mix(-.34+.28*a,.23-.60*a,emotion.w),mood.x);
              float area=extent*(1.-smoothstep(.94,1.32,abs(eye.y)))*smoothstep(.0,.18,mood.x);
              float cover=max(smoothstep(lid-.17,lid+.012,eye.y),smoothstep(.67,.91,mood.x));
              vec3 skin=mix(vec3(.965,.758,.685),vec3(1.,.873,.80),.48+.30*eye.y);
              originalTexel.rgb=mix(originalTexel.rgb,skin,area*cover);
              float lash=(1.-smoothstep(.049,.17,abs(eye.y-lid)))*(1.-smoothstep(.71,1.05,abs(eye.x)));
              originalTexel.rgb=mix(originalTexel.rgb,vec3(.198,.102,.089),lash*area*smoothstep(.27,.55,mood.x));
            }
          }
        }
      `);
      if(cloth)window.islandGear.tint(shader,cloth,true);
    };
  }
  api.expression=expression;

  function prepare(gltf){
    const root=gltf.scene,m=root.getObjectByProperty('isSkinnedMesh',true);
    if(!m?.material?.map || m.geometry.attributes.position.count!==22408 ||
        m.skeleton.bones.length!==57)throw Error('Unexpected traveller skin');
    const a=littleGirl,j=a.j,rest=a.rest,lookup={},bones=[];
    // Normalized bind axes. Each authored rotation was converted offline
    // using parentBind * localRotation * inverse(childBind).
    for(const b of m.skeleton.bones){
      const key=b.name.replace(/^mixamorig:?/,'');
      const v={b,q:b.quaternion,base:b.position.clone(),p:new Vec(),r:new Quat(),
        parent:lookup[b.parent.name],key};
      bones.push(v);lookup[key]=lookup[b.name]=v;
    }
    const {Hips:hips,Spine:spine,Spine1:back,Spine2:chest,Head:head,Neck:neck,BreezeNape:nape}=lookup;
    // Hair and hats follow Head. Keep the atlas, neck, body, feet and collision
    // capsule in their original space. The hand solver uses unscaled FK.
    const headScale=.90;
    head.b.scale.setScalar(headScale);
    const rot=new Quat(),tmp=new Quat(),angles=new Euler(),identity=new Quat();
    const v0=new Vec(),v1=new Vec(),v2=new Vec(),v3=new Vec(),target=new Vec(),pole=new Vec();
    const F=new Vec(),W=new Vec();
    const turn=(q,x,y,z)=>q.setFromEuler(angles.set(x,y,z,'YXZ'));
    const legs=[-1,1].map(s=>{
      const side=s===1?'Left':'Right',tag=s===1?'L':'R';
      const get=k=>lookup[side+k];
      const thigh=get('UpLeg'),knee=get('Leg'),ankle=get('Foot'),toe=get('ToeBase');
      const shoulder=get('Shoulder'),arm=get('Arm'),elbow=get('ForeArm'),hand=get('Hand');
      const grip=get('HandMiddle1').base.clone().multiplyScalar(.59);
      const align=(bone,x,z)=>new Quat().setFromUnitVectors(bone.base.clone().normalize(),new Vec(s*x,-1,z).normalize());
      const upper=align(elbow,.32,.042),fore=align(hand,.239,.045);
      const flex=[];
      for(const digit of ['Thumb','Index','Middle','Ring','Pinky']){
        for(let n=1;n<=3;n++)flex.push(get('Hand'+digit+n));
      }
      return {s,thigh,knee,ankle,toe,shoulder,arm,elbow,hand,grip,flex,
        hem:lookup['Denim'+tag],hair:lookup['Breeze'+tag],upper,fore,
        upperInv:upper.clone().invert(),foreInv:fore.clone().invert(),palm:align(get('HandMiddle1'),.13,.044),
        sole:[],lift:0,sway:0};
    });
    for(const l of legs){
      for(const b of [l.knee,l.ankle,l.elbow,l.hand]){
        b.len=b.base.length();b.dir=b.base.clone().normalize()
      }
    }
    // Only the bottom band is needed for the support hull. The import
    // keeps the stiff shoe and sole weights on one ankle per side.
    const p=m.geometry.attributes.position;
    for(let i=0;i<p.count;i++)if(p.getY(i)<.042){
      const l=legs[+(p.getX(i)>0)];
      l.sole.push(p.getX(i)-l.thigh.base.x-l.knee.base.x-l.ankle.base.x,p.getY(i)-.0890625,p.getZ(i)+.0222656);
    }

    // Read only rotation curves and the bounded vertical gait signal.
    // Avoid evaluating 156 tracks per clip, root travel or mixer rest resets.
    const clips=names.map(name=>{
      const clip=gltf.animations.find(v=>v.name===name);
      if(!clip)throw Error('Missing '+name);
      const tracks=[];
      for(const tr of clip.tracks){
        const [key,type]=tr.name.split('.'),bone=lookup[key];
        if(!bone)throw Error('Unmapped '+key);
        if(type==='quaternion'&&!key.startsWith('Denim'))tracks.push({bone,sample:tr.createInterpolant()});
        if(type==='position'&&bone===hips)tracks.root=tr.createInterpolant();
      }
      if(!tracks.root||tracks.length<20)throw Error('Missing pose data');
      return {tracks,length:clip.duration};
    });
    function apply(k,u,gain,upperOnly=false){
      if(gain<.0008)return;
      const c=clips[k],time=u*c.length;
      for(const tr of c.tracks){
        const b=tr.bone;
        if(upperOnly&&(b===hips||b.key.endsWith('Leg')||b.key.endsWith('Foot')||b.key.endsWith('ToeBase')))continue;
        b.q.slerp(rot.fromArray(tr.sample.evaluate(time)),gain);
      }
      if(upperOnly)return;
      const xyz=c.tracks.root.evaluate(time),pos=hips.b.position;
      pos.y+=(min(.818,max(.5,xyz[1]))-pos.y)*gain;
      pos.x+=(max(-.088,min(.088,xyz[0]))-pos.x)*gain;
    }

    function fk(b){
      const up=b.parent;
      if(up){
        b.r.multiplyQuaternions(up.r,b.q);
        b.p.copy(b.b.position).applyQuaternion(up.r).add(up.p);
      }else{b.p.copy(b.b.position);b.r.copy(b.q)}
    }
    function chain(){
      fk(hips);fk(spine);fk(back);fk(chest);fk(neck);fk(head);
      for(const l of legs){
        fk(l.thigh);fk(l.knee);fk(l.ankle);fk(l.shoulder);fk(l.arm);fk(l.elbow);fk(l.hand)
      }
    }

    // Analytic two-link solve in the character's space. Preserve limb
    // lengths, keep the requested bend plane, and never pull on the camera.
    function solve(A,B,C,goal,bend,amount){
      const u=B.len,v=C.len,dir=v0.subVectors(goal,A.p);
      const dist=min(u+v-.00001,max(abs(u-v)+.0001,dir.length()));
      dir.normalize();
      const plane=v1.copy(bend).addScaledVector(dir,-bend.dot(dir));
      if(plane.lengthSq()<.00001)plane.set(.1,0,1).addScaledVector(dir,-plane.dot(dir));
      const along=(u*u+dist*dist-v*v)/(2*dist);
      const middle=v2.copy(dir).multiplyScalar(along).addScaledVector(plane.normalize(),Math.sqrt(max(0,u*u-along*along)));
      const lower=v3.copy(dir).multiplyScalar(dist).sub(middle);
      // Swing the current axes so that the wrists retain their authored twist.
      const change=rot.setFromUnitVectors(F.copy(B.dir).applyQuaternion(A.r),middle.normalize());
      tmp.copy(A.parent.r).invert().multiply(change).multiply(A.r);
      A.q.slerp(tmp,amount);fk(A);fk(B);
      rot.setFromUnitVectors(F.copy(C.dir).applyQuaternion(B.r),lower.normalize());
      tmp.copy(A.r).invert().multiply(rot).multiply(B.r);
      B.q.slerp(tmp,amount);fk(B);fk(C)
    }
    const lo=new Vec();
    function bottom(l){
      // Dot products with the vertical row of the ankle transform.
      const q=l.ankle.r,a=2*(q.x*q.y+q.z*q.w),b=1-2*(q.x*q.x+q.z*q.z),c=2*(q.y*q.z-q.x*q.w);
      let y=.5;
      for(let i=0,p=l.sole;i<p.length;i+=3)y=min(y,a*p[i]+b*p[i+1]+c*p[i+2]);
      return l.ankle.p.y+y
    }
    function foot(l,amount){
      solve(l.thigh,l.knee,l.ankle,target,pole.set(l.s*.083,0,1),amount);
      l.ankle.q.slerp(tmp.copy(l.knee.r).invert(),amount);
      l.toe.q.slerp(identity,amount);
      fk(l.ankle)
    }
    function stairs(f){
      const root=playerGroup,ang=root.rotation.y;
      const x=f.axis==='x',along=(x?sin(ang):cos(ang))*f.sign;
      const across=(x?cos(ang):-sin(ang))*f.sign;
      const advance=(root.position[f.axis]-f.start)*f.sign;
      const h=size*root.scale.y,w=size*root.scale.x;
      // Project the actual asymmetric, slightly turned-out shoes onto the
      // direction of ascent. Include the toe and trim before lifting a foot.
      const amt=f.amount;
      hips.q.slerp(identity,amt);
      hips.b.position.y+=(.661-.009*cos(2*a.phase)*a.amplitude-hips.b.position.y)*amt;
      hips.b.position.z*=1-amt;chain();
      for(const l of legs){
        const s=l.s,A=j['thigh'+s],B=j['calf'+s];
        const stride=rest.calf1.y*sin(A.rotation.x)+rest.shoe1.y*sin(A.rotation.x+B.rotation.x);
        const side=l.thigh.p.x+.0148*s;
        const pivot=advance+side*across*w;
        let z=.142*Math.tanh(stride/.15)+s*.073*(1-a.amplitude)*abs(along)-.055;
        const step=(pivot+(z+.064)*along)/f.run;
        z+=.046*along*cos(tau*(step-.04));
        let reach=-1;
        const shoe=l.sole;
        for(let i=0;i<shoe.length;i+=3)reach=max(reach,shoe[i]*across+shoe[i+2]*along);
        const lead=pivot+z*along+reach*w+f.lip+.009;
        const k=Math.floor(lead/f.run);
        const level=min(f.n,max(0,k+1+ease(1+(lead-(k+1)*f.run)/.074)));
        const y=f.base+level*f.rise;
        const swing=max(0,j.hips.position.y-.105+rest.calf1.y*cos(A.rotation.x)+rest.shoe1.y*cos(A.rotation.x+B.rotation.x));
        const air=.043*Math.tanh(swing/.093);
        target.set(side,(y-root.position.y+air+.003)/h+.0891,z/w);
        foot(l,amt)
      }
      // In the blend zone outside a flight both shoes are on one landing.
      // A partial quaternion blend follows an arc; correct its low point.
      if(amt<1){
        const correction=max(0,.002-min(bottom(legs[0]),bottom(legs[1])));
        if(correction>0){hips.b.position.y+=correction;chain()}
      }
    }
    function ground(t,dt,move){
      let low=1;
      for(const l of legs)low=min(low,bottom(l));
      // Preserve a short airborne phase of the actual run clip.
      const fly=min(.084,max(0,low))*a.run*move;
      hips.b.position.y+=fly-low+.002;
      chain();
      if(state.inHouse||state.balloonRiding||state.emote==='dance'||state.emote==='sit'||islandFamily.busy)return;
      // Sample the same walkable level as collision, with the current floor
      // as a hint so a nearby bridge never drags a leg through the ceiling.
      const root=playerGroup,ang=root.rotation.y,cs=cos(ang),sn=sin(ang),w=root.scale.x*size;
      for(const l of legs){
        const v=l.ankle.p,x=w*v.x,z=w*(v.z+.06);
        const px=root.position.x+x*cs+z*sn,pz=root.position.z-x*sn+z*cs;
        const dh=getWalkableHeight(px,pz,state.pos.y,true)-root.position.y;
        const wish=abs(dh)<.245?max(-.085,min(.135,dh)):0;
        l.lift+=(wish-l.lift)*(1-exp(-dt*28));
        const dy=max(l.lift,wish),under=bottom(l);
        if(dy>.004&&under<dy/size+.009){
          target.copy(v);target.y=.092+dy/(size*root.scale.y);
          foot(l,ease((dy-.003)/.036))
        }
      }
    }

    // Place the centre of the palm, not the wrist, on the bar or oar.
    // The forearm and hand are solved as one extended reach, then the
    // fingers curl around the grip. Elbows bend away from the torso.
    function reach(l,point,weight,high=false){
      if(weight<.001)return;
      const {s,arm,elbow,hand}=l;
      const axis=W.subVectors(point,arm.p).normalize();
      const length=l.grip.length();
      const dest=lo.copy(point).addScaledVector(axis,-length);
      pole.set(s*(high?.82:.61),high?-.33:-.96,-.65);
      solve(arm,elbow,hand,dest,pole,weight);
      rot.setFromUnitVectors(F.copy(l.grip).normalize().applyQuaternion(hand.r),v2.subVectors(point,hand.p).normalize());
      tmp.copy(elbow.r).invert().multiply(rot).multiply(hand.r);
      hand.q.slerp(tmp,weight);
      fk(hand);
      for(let i=3;i<15;i++){
        const b=l.flex[i],curl=i%3===0?.27:.51;
        b.q.slerp(turn(rot,-curl,0,-s*.13),weight)
      }
    }
    function toRig(point){
      return point.sub(playerGroup.position).applyQuaternion(rot.copy(playerGroup.quaternion).invert())
        .divide(playerGroup.scale).multiplyScalar(1/size)
    }
    function palm(l,out){
      return out.copy(l.grip).applyQuaternion(l.hand.r).add(l.hand.p)
    }
    const palms=new THREE.Group();
    const mount=new THREE.Group();
    const elbowVec=new Vec(),paw=new Vec();
    // A bite follows the actual mouth, both at a table and on a picnic.
    const mouth=new Vec(-.049,1.401,.222).applyMatrix4(
      m.skeleton.boneInverses[m.skeleton.bones.indexOf(head.b)]).multiplyScalar(headScale);
    function hands(t,dt,m,spot){
      const rowing=VillaLife.rowing,held=state.lanternHeld&&!state.inWater&&!state.gliding&&
        !state.sailing&&!state.sittingSpot&&!state.ferrisRiding&&!state.trainRiding;
      const fish=state.fishingPhase!=='idle',roast=marshmallowStick.visible;
      const family=islandFamily.members,pup=family.pup;
      const ball=islandFamily.thrownBall;
      let parent=null;
      if(m.hug>.01&&!spot){
        let near=1.25;
        for(const actor of [family.dad,family.mom]){
          if(actor?.mode!=='hug'||!actor.mesh.visible)continue;
          const dist=actor.mesh.position.distanceTo(playerGroup.position);
          if(dist<near){parent=actor;near=dist}
        }
      }
      const calico=m.pet>.01&&window.IslandFriends?.active?.stroke;
      if(calico){calico.getWorldPosition(paw);toRig(paw)}
      else if(m.pet>.01&&pup?.mesh.visible){(pup.portrait?.crown||pup.j.head).getWorldPosition(paw);toRig(paw)}
      for(const l of legs){
        const s=l.s;
        if(state.gliding){
          target.set(.302*s,gliderGroup.position.y+gliderBar.position.y,gliderGroup.position.z+gliderBar.position.z).multiplyScalar(1/size);
          reach(l,target,1,true);
        }else if(fish||roast){
          const raised=state.fishingPhase==='biting'?.12:0;
          if(s>0)reach(l,target.set(.31,.997+raised,.35),1);
          else if(fish)reach(l,target.set(.15,1.03+raised,.41),1);
        }else if(rowing){
          const o=VillaLife.art.draws['oar'+s];
          const open=1-ease((abs(o.rotation.y)-.54)/.74);
          // The dock folds the oars out of reach. On open water, keep the
          // oarlock and stroke timing, with a shorter sweep for small arms.
          // This runs before render, so refresh the entire parent transform.
          o.rotation.y*=1-.52*open;
          o.rotation.z-=s*open*max(0,.24+s*o.rotation.z);
          o.updateWorldMatrix(true,false);
          o.localToWorld(target.set(-s*.686,0,0));toRig(target);
          reach(l,target,open);
        }else if(spot==='teddy'){
          reach(l,target.set(.218*s,.784,.566),1);
        }else if(spot==='swing'){
          reach(l,target.set(.533*s,.955,.109).multiplyScalar(1/size),1,true);
        }else if(spot==='horse'){
          reach(l,target.set(.192*s,.579,.579).multiplyScalar(1/size),1);
        }else if(spot==='tea'||spot==='dinner'||spot==='supper'||m.eat>.01){
          const bite=.5+.5*sin(3.57*t),picnic=!spot;
          target.set(s*.273,picnic?.409:.927,picnic?.402:.475);
          if(s<0)target.lerp(elbowVec.copy(mouth).applyQuaternion(head.r).add(head.p),bite);
          reach(l,target,picnic?m.eat:1);
        }else if(held&&s>0){
          reach(l,target.set(.452,1.414+.036*sin(t*2.2),.321),1,true);
        }else if(ball&&m.play>.01&&s<0){
          ball.getWorldPosition(target);toRig(target);
          const grab=1-ease((target.length()-1.28)/.47);
          target.z-=.164;
          reach(l,target,grab*min(1,m.play*1.55));
        }else if(m.pet>.01&&(calico||pup?.mesh.visible)&&paw.lengthSq()<4.4){
          const side=paw.x<0?-1:1;
          if(s===side)reach(l,target.copy(paw).add(elbowVec.set(.038*sin(t*4.45),(calico?.237:.274)+.009*cos(t*6),-.031)),m.pet);
        }else if(m.hug>.01){
          if(parent){
            (parent.portrait?.hands[-s]||parent.j['hand'+(-s)]).getWorldPosition(target);toRig(target);
            target.x+=s*.064;target.y+=.047;
            reach(l,target,m.hug)
          }else reach(l,target.set(.381*s,1.29+.05*sin(2*t),.401),m.hug);
        }else if(m.swim>.01){
          const phase=6*t+s*PI/2;
          const stroke=clamp(a.swimSpeed*.28);
          target.set(s*(.498+.178*cos(phase)),1.19+.444*sin(phase)*stroke,.11+.358*cos(phase)*stroke);
          reach(l,target,m.swim)
        }else if(l===legs[1]&&window.IslandFriends?.active?.carrying){
          const sip=IslandFriends.active.bite;
          reach(l,target.set(s*(.395-.28*sip),1.014+.296*sip,.395-.057*sip),1)
        }else if(l===legs[1]&&window.DreamMarket?.holding){
          const bite=sin(PI*DreamMarket.eating/1.4),take=sin(PI*DreamMarket.receiving/1.35);
          reach(l,target.set(s*(.37-.27*bite),1.056+.235*bite+.087*take,.373+.148*take),1)
        }
      }
      palm(legs[1],palms.position);
      mount.position.copy(palms.position);
      mount.position.y+=.093;emoteLanternOrb.visible=!!held&&!fish&&!roast;
      fishingRodGroup.rotation.x=state.fishingPhase==='biting'?-.47:-.244;
    }

    let clock=0,prevYaw=0,wind=0,waveTime=0,beat=0,prior='',jump=0;
    const hairQ=new Quat();
    function cloth(t,dt,m,speed,turnRate){
      const lean=clamp(speed*.13),float=m.swim+m.glide,sway=sin(2*a.phase-.83);
      const wish=lean*.134+.176*float+.035*cos(3.2*t)+.048*sway*lean;
      wind+=(wish-wind)*(1-exp(-dt*8.5));
      turn(nape.q,wind,.035*sin(3.11*t),-.021*turnRate);
      const sit=m.sit+m.eat+m.seat;
      for(const l of legs){
        const {s,thigh,hem,hair}=l;
        const curl=wind+.038*sin(3.2*t+s)+lean*.051*cos(a.phase+s);
        l.sway+=(turnRate*.046+s*curl*.36-l.sway)*(1-exp(-dt*10));
        turn(hair.q,curl,0,l.sway);
        // At the waist both panels share the pelvis; the lower denim keeps
        // the bend of its own knee. Do not allow a foot to pull on a seam.
        const flex=clamp((l.knee.p.z-thigh.p.z)*2.97);
        const flick=lean*.017*sin(2*a.phase+.4*s)+float*.031*sin(t*3+s);
        hem.q.copy(thigh.q).multiply(turn(hairQ,-.039*flex-.018*wind,0,s*(.021*lean+.038*float)+.018*turnRate));
        hem.b.position.copy(hem.base);
        hem.b.position.y+=.013*flex-.009*sit+flick;
        hem.b.position.z+=.014*flex+.011*wind-.091*sit;
        hem.b.scale.set(1+.036*lean+.036*float,1+.022*lean,1-.18*sit+.019*lean);
      }
    }
    let yawSpring=0;
    function tick(t,dt){
      dt=min(max(dt,.001),.07);
      if(!state.started||!a.mix)familyMotion.pose(a,'idle',t,dt);
      const mix=a.mix,spot=state.sittingSpot?.villa,mode=a.action;
      const raw=state.facing-prevYaw;
      const spin=clock&&t-clock<.2?atan2(sin(raw),cos(raw)):0;
      const turnRate=max(-1,min(1,spin/(dt*6.4)));
      yawSpring+=(turnRate-yawSpring)*(1-exp(-dt*9));
      if(t<clock||t-clock>.5){yawSpring=wind=0;for(const l of legs)l.lift=l.sway=0}
      prevYaw=state.facing;clock=t;
      const sitting=mix.sit+mix.eat,seat=mix.seat,resting=sitting+seat;
      const wave=mix.wave,swim=mix.swim,stroke=hypot(state.vel.x,state.vel.z);
      a.swimSpeed=stroke;
      const speed=a.pace,move=(mix.walk+mix.run)*a.amplitude;
      const run=a.run,smoothMove=move*(1-(a.flight?.amount||0));
      const phase=a.phase/tau,idle=1-clamp(move+wave+mix.dance+mix.pet+mix.hug+mix.sleep+resting+swim+mix.jump+mix.glide);
      const curious=idle*ease((sin(.662*t+.38)-.62)/.35);
      const h=hips.b.position;
      for(const v of bones)v.q.identity();
      h.copy(hips.base);
      h.y-=(.003+.018*move+.12*mix.pet+.066*mix.work)*(1-resting);
      const chair=spot==='tea'||spot==='dinner'||spot==='supper'||spot==='sea';
      const forward=chair?.213:spot==='swing'?.116:spot==='dip'?.211:spot==='horse'?.209:0;
      h.z+=forward*seat;
      h.y+=(.098-hips.base.y)*sitting+((spot==='horse'?.688:.67)-hips.base.y)*seat;
      h.x+=.012*sin(t*1.62)*(1-resting);
      h.z-=.049*mix.pet;
      // Raise the head onto the pillow, keep the pelvis on the duvet.
      if(spot==='bed')h.z-=.153;
      if(VillaLife.rowing)h.z-=.101;
      hips.q.copy(j.hips.quaternion);
      const bend=j.spine.rotation;
      turn(spine.q,bend.x*.29,bend.y*.36,bend.z*.23);
      turn(back.q,bend.x*.28,bend.y*.27,bend.z*.28);
      turn(chest.q,bend.x*.43,bend.y*.37,bend.z*.49);
      // Follow the handles during the return stroke, leaving the vessel,
      // position and camera impulses unchanged.
      const rowLean=VillaLife.rowing?-.057-2.93*(playerGroup.rotation.x-.04):0;
      const tilt=spot==='horse'?.809:spot==='bed'?.326:rowLean+.212*mix.pet;
      if(tilt){
        spine.q.multiply(turn(rot,tilt*.67,0,0));
        back.q.multiply(turn(rot,tilt*.33,0,0))
      }
      neck.q.copy(j.neck.quaternion);
      if(tilt)neck.q.multiply(turn(rot,-tilt*.76,0,0));
      head.q.copy(j.head.quaternion);
      head.q.multiply(turn(rot,-.094*curious,.227*curious,.066*curious));
      for(const l of legs){
        const s=l.s;
        l.thigh.q.copy(j['thigh'+s].quaternion);
        l.knee.q.copy(j['calf'+s].quaternion);
        l.ankle.q.copy(j['shoe'+s].quaternion);
        if(sitting>.001){
          // The driver has already blended each joint. Add only the
          // difference in bend for this child's shorter legs.
          const leg=j['thigh'+s].rotation;
          turn(l.thigh.q,leg.x-.348*sitting,leg.y,leg.z+s*.05*sitting);
          l.knee.q.multiply(turn(rot,.667*sitting,0,0));
          l.ankle.q.multiply(turn(rot,-.402*sitting,0,0))
        }
        l.arm.q.copy(j['arm'+s].quaternion).multiply(l.upper);
        l.elbow.q.copy(l.upperInv).multiply(j['elbow'+s].quaternion).multiply(l.fore);
        l.hand.q.copy(l.foreInv).multiply(j['hand'+s].quaternion).multiply(l.palm);
        for(let i=3;i<15;i++)turn(l.flex[i].q,-.088-.054*move,0,-s*.052)
      }
      // Both gait clips start on left contact. Mix on one phase clock so
      // shortening a stride or braking never restarts a footfall.
      const walkWeight=smoothMove*(1-run),runWeight=smoothMove*run;
      apply(1,phase,walkWeight/max(.00001,1-runWeight));
      apply(0,phase,runWeight);
      if(mode==='wave'&&prior!=='wave')waveTime=0;
      if(mode==='dance'&&prior!=='dance')beat=0;
      waveTime=(waveTime+dt*.94/clips[6].length)%1;
      beat=(beat+dt/clips[2].length)%1;
      apply(6,waveTime,wave,true);
      apply(2,beat,mix.dance);
      jump=.31+.37*clamp((10.6-state.vel.y)/22);
      apply(5,jump,mix.jump);
      apply(3,.789+.042*sin(2.46*t),mix.glide);
      if(state.gliding){
        // The source reaches for a bar diagonally. Both of our grips are
        // level and in front of the face, so square the shoulders first.
        hips.q.identity();h.x=0;
        turn(spine.q,.039,0,0);back.q.identity();chest.q.identity();
        for(const l of legs)l.shoulder.q.identity()
      }
      // The bar and seat clips contain a large displacement. Retain the
      // upper-body gesture but let the in-game attachment choose the origin.
      if(seat>.001&&!spot&&!state.sailing)apply(4,.824,.28*seat,true);
      prior=mode;
      chest.q.multiply(turn(rot,0,.064*yawSpring,.056*yawSpring));
      head.q.multiply(turn(rot,.04*move,.123*yawSpring,-.084*yawSpring));
      chain();
      if(a.flight)stairs(a.flight);
      else if((state.grounded||state.balloonRiding)&&!state.inWater&&!state.gliding&&(!state.sittingSpot||state.sittingSpot.parade)&&!state.sailing&&
        !state.ferrisRiding&&!state.trainRiding&&sitting<.001){
        ground(t,dt,move)
      }
      // A continuous change of hip height alone can push a shoe through
      // the floor halfway through folding or straightening the knees.
      if(sitting>=.001&&state.grounded&&!state.sittingSpot&&!state.sailing&&!state.inWater){
        const dh=.002-min(bottom(legs[0]),bottom(legs[1]));
        h.y=max(.087,h.y+dh);chain()
      }
      hipLantern.position.set(.271+.083*sitting,.082+.085*sitting,-.288+.15*sitting);
      hands(t,dt,mix,spot);
      cloth(t,dt,mix,speed,yawSpring);
    }

    root.scale.setScalar(size);root.position.set(0,0,0);
    // Keep the family's world-space animated bounds, even when the
    // camera pans away. The bind-pose sphere alone misses raised arms.
    m.geometry.boundingSphere=new THREE.Sphere(new Vec(0,.88/size,0),1.58/size);
    m.castShadow=m.receiveShadow=true;
    m.material.map.anisotropy=4;
    m.material.emissive.setHex(0x39201b);m.material.emissiveIntensity=.17;
    expression(m.material,GirlFace.mood,window.islandGear?.colors,GirlFace.emotion);
    // Prepare off-stage. A failed load or a model with a stale skeleton must
    // leave the existing controller, accessories and visible mesh intact.
    tick(oceanUniforms.uTime.value,1/60);
    function mountRig(){
      const gp=glbProtagonist;
      root.add(palms,mount);
      palms.add(fishingRodGroup,marshmallowStick);
      fishingRodGroup.position.set(0,0,-.031);
      marshmallowStick.position.set(0,0,-.015);marshmallowStick.rotation.x=.12;
      for(const prop of [fishingRodGroup,marshmallowStick])prop.scale.setScalar(1/size);
      mount.add(emoteLanternOrb);emoteLanternOrb.position.set(0,0,0);emoteLanternOrb.scale.setScalar(1/size);
      head.b.add(hatSlot);hatSlot.position.set(0,.345,.002);hatSlot.scale.setScalar(.779);
      crownHatG.position.y=-.014;crownHatG.scale.setScalar(.882);
      hips.b.add(hipLantern);hipLantern.scale.setScalar(1/size);hipLantern.position.set(.271,.082,-.288);
      // Batch the curved handle with the existing lantern cap. Both use
      // the same material and move as one rigid piece.
      const loop=new THREE.CatmullRomCurve3([new Vec(-.111,.087,.129),new Vec(-.089,.166,.078),
        new Vec(-.048,.18,.006),new Vec(.012,.14,0)]);
      const tube=new THREE.TubeGeometry(loop,9,.013,6,false).translate(0,-hlCap.position.y,0);
      const cap=hlCap.geometry.toNonIndexed(),arc=tube.toNonIndexed();
      for(const key of ['position','normal','uv']){
        const a=cap.attributes[key],b=arc.attributes[key];
        const data=new Float32Array(a.array.length+b.array.length);
        data.set(a.array);data.set(b.array,a.array.length);
        cap.setAttribute(key,new THREE.BufferAttribute(data,a.itemSize))
      }
      cap.clearGroups();hlCap.geometry.dispose();hlCap.geometry=cap;
      gliderGroup.position.set(0,1.568,.252);
      gp.wrap.add(root);gp.model=root;
      Object.assign(gp.bones,{head:head.b,neck:neck.b,spine2:chest.b});
      a.mesh.visible=false
    }
    return {mesh:m,root,tick,mountRig,palms};
  }
  if(renderer&&littleGirl){
    loadGlbSmart(new THREE.GLTFLoader(),'protagonist.glb',gltf=>{
      try{
        const live=prepare(gltf);
        live.mountRig();api.live=live;
        window.islandGear?.mount(live);
      }catch(err){console.warn('Keeping family traveller',err)}
    },undefined,()=>console.warn('Traveller asset unavailable. Using the family model.'))
  }
  return api;
})();
