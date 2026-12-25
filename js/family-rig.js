'use strict';
// Keep each actor, its nav capsule, state, contact shadow, and pose controller
// alive when the photographed mesh is ready. All dimensions here are metres.
const familyRig=(()=>{
  const {sin,cos,exp,min,max,abs,PI}=Math,tau=PI*2,cap=x=>min(1,max(0,x));
  const V=THREE.Vector3,Q=THREE.Quaternion,E=THREE.Euler;
  const e=new E(),rot=new Q(),tmp=new Q(),identity=new Q(),v=new V(),u=new V(),w=new V(),goal=new V();
  const turn=(q,x,y,z)=>q.setFromEuler(e.set(x,y,z,'YXZ'));
  const ease=x=>{x=cap(x);return x*x*(3-2*x)};
  const axis=(q,x,y,z)=>q.multiply(turn(rot,x,y,z));
  // Emotions are local to the character material. No face overlays or
  // duplicate draw calls; use unposed coordinates like the traveller.
  function face(mat,id,mood){
    mat.map.anisotropy=4;
    mat.emissive.setHex(0x39201b);mat.emissiveIntensity=.155;
    const cfg=new THREE.Vector4(...(id==='dad'?[.98,.046,1.700,1.616]:
      id==='mom'?[.944,.051,1.716,1.628]:[1.035,.079,.55,.455]));
    mat.customProgramCacheKey=()=> 'family38';
    mat.onBeforeCompile=s=>{
      heroTone(s);
      s.uniforms.familyShape={value:cfg};s.uniforms.familyMood=mood;
      const vary='varying vec3 familyPoint; uniform vec4 familyShape; uniform vec3 familyMood;\n';
      s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        familyPoint=position/familyShape.x;
        if(familyShape.x>1.){
          vec2 delta=familyPoint.xz-vec2(.003,.220);
          familyPoint.xz=vec2(dot(delta,vec2(.84,-.542)),dot(delta,vec2(.542,.84)));
        }else if(familyPoint.z>.054){
          float lip=(1.-smoothstep(.005,.054,abs(familyPoint.y-familyShape.w)))*
            (1.-smoothstep(.041,.068,abs(familyPoint.x)));
          transformed.y+=lip*(.075*abs(familyPoint.x)*familyMood.y-.0085*familyMood.z*
            (1.-smoothstep(familyShape.w-.017,familyShape.w+.006,familyPoint.y)));
        }
      `);
      s.fragmentShader=vary+s.fragmentShader.replace('vec4 originalTexel=texture2D(map,vUv);',`
        vec4 originalTexel=texture2D(map,vUv);
        {
        bool pup=familyShape.x>1.;
        float y=familyPoint.y-familyShape.z;
        if(familyPoint.z>(pup?.107:.067)&&abs(y)<.059){
          float x=abs(familyPoint.x)-familyShape.y;
          if(!pup){
            float blush=1.-smoothstep(.22,1.,length((vec2(x,y)-vec2(.017,-.035))*vec2(27.,42.)));
            originalTexel.rgb+=vec3(.035,-.024,-.014)*familyMood.y*blush;
          }
          if(familyMood.x>.0005){
            vec2 eye=vec2(x,y)*(pup?vec2(30.,32.):vec2(37.,54.));
            float edge=eye.x*eye.x;
            float lid=mix(1.36-.58*edge,-.05+.235*edge,familyMood.x);
            float mask=(1.-smoothstep(.77,1.14,abs(eye.x)))*
              (1.-smoothstep(.74,1.07,abs(eye.y)))*smoothstep(.0,.12,familyMood.x);
            float cover=max(smoothstep(lid-.12,lid+.05,eye.y),smoothstep(.72,.99,familyMood.x));
            vec3 skin=pup?vec3(.79,.59,.42):mix(vec3(.938,.765,.675),vec3(1.,.871,.781),.4+.3*eye.y);
            originalTexel.rgb=mix(originalTexel.rgb,skin,cover*mask);
            float lash=1.-smoothstep(.059,.19,abs(eye.y-lid));
            originalTexel.rgb=mix(originalTexel.rgb,vec3(.174,.096,.074),lash*mask);
          }
        }
        }
      `)
    }
  }
  function prepare(a,gltf){
    const id=a.id,dog=id==='pup',mom=id==='mom',m=gltf.scene.getObjectByProperty('isSkinnedMesh',true);
    const count=dog?7919:mom?21109:20775;
    if(!m?.material?.map||m.geometry.attributes.position.count!==count||
       m.skeleton.bones.length!==(dog?27:mom?58:52))throw Error('Family rig mismatch');
    const bones=m.skeleton.bones,root=bones[0],list=[],joints=Object.create(null);
    const mood={value:new V()};
    root.traverse(b=>{
      if(!b.isBone)return;
      const key=b.name,up=joints[b.parent.name],idx=bones.indexOf(b);
      const data={b,key,q:b.quaternion,base:b.position.clone(),up,p:new V(),r:new Q(),
        start:new V().setFromMatrixPosition(m.skeleton.boneInverses[idx]).negate()};
      joints[key]=data;
      if(!key.includes('Hand')||key.endsWith('Hand'))list.push(data)
    });
    const hip=list[0];
    function updateBone(n){
      if(n.up){
        n.r.multiplyQuaternions(n.up.r,n.q);
        n.p.copy(n.b.position).applyQuaternion(n.up.r).add(n.up.p)
      }else{n.p.copy(n.b.position);n.r.copy(n.q)}
    }
    function chain(){for(const n of list)updateBone(n)}
    const clips=Object.create(null);
    for(const clip of gltf.animations){
      const tracks=[],c=clips[clip.name]={len:clip.duration,tracks};
      for(const tr of clip.tracks){
        const [name,kind]=tr.name.split('.'),n=joints[name];
        if(!n)throw Error('Unexpected joint '+name);
        if(kind==='position'&&n===hip)c.root=tr.createInterpolant();
        if(kind==='quaternion'&&(!name.includes('Hand')||name.endsWith('Hand'))){
          tracks.push({n,sample:tr.createInterpolant(),arm:name.startsWith('Right')&&/Shoulder|Arm|Hand/.test(name)})
        }
      }
    }
    function sample(c,phase,amount,upper=false){
      if(amount<.001)return;
      const time=c.len*phase;
      for(const tr of c.tracks){
        if(upper&&!tr.arm)continue;
        tr.n.q.slerp(rot.fromArray(tr.sample.evaluate(time)),amount)
      }
      if(!upper&&c.root){
        const xyz=c.root.evaluate(time),p=root.position;
        p.y+=(xyz[1]-p.y)*amount;
        if(dog)p.z+=(xyz[2]-p.z)*amount
      }
    }
    // Keep a compact contact hull. The Y row of a unit quaternion's
    // transform gives the exact projected height of the rigid sole band.
    const soles=[],src=m.geometry.attributes;
    for(const n of list){
      if(!(dog?n.key.includes('Foot'):n.key.endsWith('Foot')))continue;
      const index=bones.indexOf(n.b),points=[];
      for(const i of m.userData.contact[n.key]){
        const y=src.position.getY(i);
        if(src.skinIndex.getX(i)!==index)throw Error('Invalid contact band');
        points.push(src.position.getX(i)-n.start.x,y-n.start.y,src.position.getZ(i)-n.start.z)
      }
      if(!points.length)throw Error('No ground contact '+n.key);
      soles.push({n,points:new Float32Array(points)})
    }
    function lowest(){
      let low=5;
      for(const {n,points} of soles){
        const {x,y,z,w}=n.r,A=2*(x*y+w*z),B=1-2*(x*x+z*z),C=2*(y*z-w*x);
        let y0=5;
        for(let i=0;i<points.length;i+=3)y0=min(y0,A*points[i]+B*points[i+1]+C*points[i+2]);
        low=min(low,n.p.y+y0)
      }
      return low
    }
    function anchor(n,x,y,z){
      const h=new THREE.Object3D();h.position.set(x,y,z);n.b.add(h);return h
    }
    const ctx={a,mom,root,hip,joints,list,clips,mood,sample,chain,lowest,anchor,updateBone};
    const drive=dog?dogController(ctx):humanController(ctx);
    face(m.material,id,mood);
    m.geometry.boundingSphere=a.mesh.geometry.boundingSphere?.clone()||
      new THREE.Sphere(new V(0,dog?.38:.88,0),dog?1.17:1.58);
    // Swap only after the rig and all its clips have been checked.
    const actor=a.mesh,old=actor.geometry,mat=actor.material,skeleton=actor.skeleton;
    actor.add(root);actor.geometry=m.geometry;actor.material=m.material;
    actor.bind(m.skeleton,new THREE.Matrix4());
    old.dispose();mat.dispose();skeleton.dispose?.();
    if(!actor.parent)scene.add(actor);
    return drive
  }
  function humanController({a,mom,root,hip,joints:b,list,clips,mood,sample,chain,lowest,anchor,updateBone}){
    const {Spine:spine,Spine1:back,Spine2:chest,Neck:neck,Head:head}=b;
    if(!clips.Walking||!clips.Running||!clips.Wave_for_Help_3||!head||
        (mom&&(!clips.open_door||!clips.Talk_with_Left_Hand_on_Hip)))throw Error('Missing parent poses');
    const hands={},parts=[-1,1].map(s=>{
      const side=s>0?'Left':'Right',tag=s>0?'L':'R',get=x=>b[side+x];
      const shoulder=get('Shoulder'),arm=get('Arm'),elbow=get('ForeArm'),hand=get('Hand');
      const align=(n,x,z)=>new Q().setFromUnitVectors(n.base.clone().normalize(),new V(s*x,-1,z).normalize());
      const upper=align(elbow,mom?.299:.22,.014),fore=align(hand,mom?.213:.147,.057);
      const wrist=align(get('HandMiddle1'),.108,.063);
      const grip=hands[s]=anchor(hand,0,0,0);grip.quaternion.copy(wrist).invert();
      const fingers=[];
      for(const key of ['Thumb','Index','Middle','Ring','Pinky'])for(let i=1;i<=3;i++)fingers.push(get('Hand'+key+i));
      return {s,arm,shoulder,elbow,hand,upper,fore,wrist,upperInv:upper.clone().invert(),foreInv:fore.clone().invert(),grip,
        thigh:get('UpLeg'),knee:get('Leg'),foot:get('Foot'),toe:get('ToeBase'),fingers,
        skirt:b['Plaid'+tag],hem:b['Lining'+tag],lock:b['Lock'+tag],lenA:elbow.base.length(),lenB:hand.base.length(),
        A:elbow.base.clone().normalize(),B:hand.base.clone().normalize()}
    });
    const j=a.j,angle=new Q(),hold=new Q(),world=new Q(),axisZ=new V(),sideV=new V(),offset=new V();
    const lips=new V(0,mom?1.54:1.584,mom?.143:.134).sub(head.start);
    let waveTime=0,door=0,speaking=0,sway=0;
    // Reach in actor space. Only the upper arm, elbow and wrist move.
    // The watering can, vegetables and stirring spoon keep their original
    // physical endpoints, including while switching to the new portrait.
    function reach(l,target,orientation){
      const {arm,elbow,hand,lenA,lenB,s}=l;
      axisZ.subVectors(target,arm.p);
      const dist=min(lenA+lenB-.0001,max(.055,axisZ.length()));
      axisZ.normalize();
      sideV.set(s*.62,-1,-.59);
      sideV.addScaledVector(axisZ,-sideV.dot(axisZ)).normalize();
      const step=(lenA*lenA+dist*dist-lenB*lenB)/(2*dist);
      offset.copy(axisZ).multiplyScalar(step).addScaledVector(sideV,Math.sqrt(max(.00001,lenA*lenA-step*step)));
      // Preserve the original roll around each segment, including the fingers.
      v.copy(l.A).applyQuaternion(arm.r);
      tmp.setFromUnitVectors(v,u.copy(offset).normalize()).multiply(arm.r);
      arm.q.copy(arm.up.r).invert().multiply(tmp);updateBone(arm);updateBone(elbow);
      u.copy(axisZ).multiplyScalar(dist).sub(offset).normalize();
      tmp.setFromUnitVectors(v.copy(l.B).applyQuaternion(elbow.r),u).multiply(elbow.r);
      elbow.q.copy(arm.r).invert().multiply(tmp);updateBone(elbow);
      hand.q.copy(elbow.r).invert().multiply(orientation).multiply(l.wrist);updateBone(hand)
    }
    function tick(t,dt){
      const m=a.mix;
      if(!m)return;
      const sit=m.sit+m.eat,seat=m.seat,down=sit+seat,moving=cap(m.walk+m.run)*a.amplitude,
        run=moving*a.run,phase=a.phase/tau,breath=sin(t*2.55),scoop=.5+.5*sin(t*(seat>.5?3.57:4)),
        task=a.job,working=task==='wash'||task==='tend'||task==='stir'||task==='pour';
      const talk=islandFamily.remark===a&&!moving;
      speaking+=((talk?1:0)-speaking)*(1-exp(-dt*9));
      mood.value.set(1-j.eyes.scale.y,.33+.62*m.wave+.62*m.hug+.45*m.dance,
        speaking*(.55+.44*sin(15*t))+.34*(m.eat+seat)*scoop);
      const body=j.hips.position;
      root.position.set(body.x,hip.base.y+body.y-a.rest.hips.y+
        (a.rest.hips.y-hip.base.y+(mom?.032:-.04))*sit+
        (a.rest.hips.y-hip.base.y+(mom?.102:.066))*seat,body.z+hip.base.z+.133*seat-.041*sit);
      hip.q.copy(j.hips.quaternion);
      // Divide a bend along the lumbar and thoracic chain, retaining volume.
      spine.q.copy(identity).slerp(j.spine.quaternion,.60);
      back.q.copy(identity).slerp(j.spine.quaternion,.31);
      chest.q.copy(identity).slerp(j.spine.quaternion,.09);
      spine.b.position.y=spine.base.y+.0033*breath;
      neck.q.copy(j.neck.quaternion);head.q.copy(j.head.quaternion);
      axis(head.q,.17*m.hug+.07*m.work+.018*speaking*sin(7*t),0,0);
      for(const l of parts){
        const s=l.s;
        l.thigh.q.copy(j['thigh'+s].quaternion);
        l.knee.q.copy(j['calf'+s].quaternion);
        l.foot.q.copy(j['shoe'+s].quaternion);l.toe.q.identity();
        if(sit>.001){
          axis(l.thigh.q,(mom?.09:-.115)*sit,0,0);
          axis(l.knee.q,(mom?-.120:.018)*sit,0,0)
        }
        if(seat>.001){
          axis(l.thigh.q,(mom?.119:.169)*seat,0,0);
          axis(l.knee.q,-(mom?.162:.204)*seat,0,0)
        }
        axis(l.foot.q,.43*sit+.23*seat,0,0);
        l.shoulder.q.identity();
        l.arm.q.copy(j['arm'+s].quaternion).multiply(l.upper);
        l.elbow.q.copy(l.upperInv).multiply(j['elbow'+s].quaternion).multiply(l.fore);
        l.hand.q.copy(l.foreInv).multiply(j['hand'+s].quaternion).multiply(l.wrist);
        const curl=.115+.145*run+.28*m.hug+.45*(s<0?m.eat+seat:working?1:0);

        if(l.bend!==undefined&&abs(l.bend-curl)<.002)continue;
        l.bend=curl;
        for(let i=0;i<l.fingers.length;i++){
          const f=l.fingers[i];
          if(i<3)turn(f.q,-.06*curl,-s*curl*.29,0);
          else turn(f.q,.14*curl,0,-s*curl*(i%3===2?.45:1))
        }
      }
      const walk=moving*(1-a.run),stride=mom?.84:.98;
      sample(clips.Walking,phase,stride*walk/max(.001,1-stride*run));
      sample(clips.Running,phase,stride*run);
      if(m.wave<.01)waveTime=0;
      else{
        waveTime=(waveTime+dt/clips.Wave_for_Help_3.len)%1;
        sample(clips.Wave_for_Help_3,waveTime,m.wave*.31,true)
      }
      if(mom){
        if((!working||task==="stir")&&speaking>.01&&m.play<.01&&m.dance<.01&&down<.01&&m.hug<.01&&m.wave<.01)
          sample(clips.Talk_with_Left_Hand_on_Hip,(t/5.17)%1,speaking*.42,true);
        const q=a.mesh.position;
        let near=false;
        if(moving>.25&&Math.abs(q.x-INTERIOR_X)<12)for(const d of VillaLife.art.doors){
          if(d.v>.03&&abs(q.y-d.y)<1.3&&(q.x-INTERIOR_X-d.x)**2+(q.z-INTERIOR_Z-d.z)**2<3.54){near=true;break}
        }
        door+=((near?1:0)-door)*(1-exp(-dt*7));
        if(door>.01)sample(clips.open_door,.16+.36*door,.61*door*moving,true);
        // The two continuous panels blend across the centre, not down
        // a rigid seam. Below the knee the lining follows the shin.
        sway+=(.032*sin(2*a.phase-.24)*moving+.024*sin(5*t)*m.dance-sway)*(1-exp(-dt*9));
        for(const l of parts){
          const {skirt,hem,thigh,knee,lock,s}=l;
          // Let the apron settle on the lap as the knees fold.
          skirt.b.scale.z=hem.b.scale.z=1-.47*sit-.41*seat;
          skirt.q.copy(thigh.q);axis(skirt.q,sway,0,s*(.022*moving+.035*down));
          skirt.b.position.y=skirt.base.y-.092*sit-.032*seat;
          hem.b.position.copy(knee.base).applyQuaternion(skirt.q).add(thigh.base);
          hem.b.position.y-=.061*sit+.019*seat;
          hem.q.copy(skirt.q).multiply(knee.q);axis(hem.q,sway*.77,0,0);
          lock.q.copy(j.locks.quaternion);axis(lock.q,.024*sin(t*2+s)+.04*moving,0,s*.017*breath)
        }
      }
      chain();
      const low=lowest(),flight=max(0,.039*run*(-cos(a.phase*2)-.42));
      // Foot correction stays inside the visual rig. Seats own their
      // seat height and the low part of a crossfade may not enter the floor.
      const adjust=max((.002+flight-low)*(1-ease(down*1.65)),.001-low-.179*seat-(a.trip==="meal"?.057*sit:0));
      root.position.y+=adjust;
      for(const n of list)n.p.y+=adjust;
      if(working){
        world.copy(a.mesh.quaternion).invert();
        for(const l of parts){
          if(l.s<0&&task!=='wash')continue;
          const hand=j['hand'+l.s];
          hand.getWorldPosition(goal);goal.sub(a.mesh.position).applyQuaternion(world);
          hand.getWorldQuaternion(hold).premultiply(world);
          reach(l,goal,hold)
        }
      }
      if(a.spoon.visible){
        // Leave the other hand above the table edge, outside the cup.
        goal.set(.269,.511+.217*seat,.264+.271*seat);
        turn(hold,-1.33,0,0);reach(parts[1],goal,hold);
        const l=parts[0],spoon=a.spoon;
        if(spoon.parent!==l.grip)l.grip.add(spoon);
        const k=ease((scoop-.14)/.82);
        // The front of the spoon describes an arc from the dish to the lip.
        const mouth=v.copy(lips).applyQuaternion(head.r).add(head.p);
        goal.set(-.052-.153*seat,.572+.31*seat,.539+.203*seat).lerp(u.copy(mouth).add(w.set(-.072,-.102,.135)),k);
        goal.y+=.087*sin(PI*k);
        turn(hold,-.83-1.48*k,-.22,.09);reach(l,goal,hold);
        spoon.position.set(.006,-.067,.018);
        u.copy(spoon.position).applyQuaternion(hold).add(l.hand.p);
        v.copy(lips).applyQuaternion(head.r).add(head.p);
        v.z+=.025;v.y-=.002;v.sub(u).normalize();
        angle.setFromUnitVectors(w.set(0,0,1),v);
        tmp.setFromUnitVectors(w,u.set(.39,-.64,.72).normalize()).slerp(angle,k);
        spoon.quaternion.copy(hold).invert().multiply(tmp)
      }
    }
    return {tick,hands}
  }
  function dogController({a,root,hip,joints:b,list,clips,mood,sample,chain,lowest,anchor}){
    const {head_01:neck,head_02:head,tail_01:tail,Muzzle:jaw}=b;
    const rest=clips.dog_idle,sit=clips.fox_mon_xiaohuli_01_sit,sniff=clips.dog_chigouliang;
    if(!rest||!sit||!sniff||!clips.dog_walk||!clips.dog_run||!clips.dog_beifumo||!jaw)
      throw Error('Missing dog poses');
    // The scan looks to its left. Correct the neck, not the trajectory.
    const mouth=anchor(jaw,.085,-.055,.172),crown=anchor(head,.025,-.081,.039);
    const pose=new Map();
    for(const n of list)pose.set(n,identity);
    // Sternal rest with the forepaws out and hocks tucked. Keep each
    // segment's bind length. Derive parent-local rotations once.
    for(const side of ['L','R']){
      for(const front of [true,false]){
        const label=front?'front':'rear',prefix=label+'Leg'+side+'_0',foot=b[label+'Foot'+side+'_01'];
        const path=front?[b[prefix+1],b[prefix+2],b[prefix+3],b[prefix+4],foot]:
          [b[prefix+1],b[prefix+2],b[prefix+3],foot];
        const dirs=front?[[-.067,.125],[-.024,.112],[-.094,.109],[-.03,.042]]:
          [[-.081,.155],[-.077,-.108],[-.023,.091]];
        let prev=identity;
        for(let i=0;i<dirs.length;i++){
          const [dy,dz]=dirs[i],a=path[i+1].base;
          const q=new Q().setFromUnitVectors(v.copy(a).normalize(),u.set(a.x,dy,dz).normalize());
          pose.set(path[i],prev.clone().invert().multiply(q));prev=q
        }
        pose.set(foot,prev.clone().invert())
      }
    }
    let stroke=0,tailPhase=0,lean=0;
    function tick(t,dt){
      if(!a.mix)return;
      const m=a.mix,j=a.j,nap=m.sleep;
      const bTime=a.fetchTime??-1,pickup=bTime>=0&&bTime<3;
      const dip=pickup?ease((bTime-1.76)/.338)*(1-ease((bTime-2.16)/.33)):
        ease((bTime-4.24)/.34)*(1-ease((bTime-4.64)/.36));
      const move=(m.walk+m.run)*a.amplitude,jog=move*a.run,phase=a.phase/tau;
      const play=m.play*(.60+.27*sin(5*t)),welcome=a.job==='welcome';
      stroke+=((a.nuzzle?1:0)-stroke)*(1-exp(-dt*7));
      tailPhase=(tailPhase+dt*(10.7+6.8*stroke+3*move+3*m.play))%tau;
      lean+=((a.look*.84+.083*sin(t*1.74))-lean)*(1-exp(-dt*9));
      for(const n of list)n.q.identity();
      root.position.copy(hip.base);
      sample(rest,(t/rest.len)%1,1);
      sample(sit,(t/sit.len)%1,m.sit);
      sample(clips.dog_beifumo,(t/clips.dog_beifumo.len)%1,stroke*m.sit);
      sample(sniff,(t/sniff.len)%1,cap(m.eat+(bTime>=0?0:.83*m.sniff)));
      sample(clips.dog_walk,phase,(move-jog)/max(.001,1-jog));
      sample(clips.dog_run,phase,jog);
      if(nap>.001){
        for(const n of list)n.q.slerp(pose.get(n),nap);
        root.position.y+=(.205+.004*sin(t*2.41)-root.position.y)*nap;
        root.position.z+=(hip.base.z-root.position.z)*nap
      }
      root.position.z+=.039;
      const active=1-nap;
      axis(hip.q,.27*play,0,0);
      axis(tail.q,.17*sin(tailPhase*.51)*active,(.63+.31*stroke)*sin(tailPhase)*active,0);
      axis(neck.q,-.09*stroke-.11*play+.46*nap,.44*lean*active-.169,.011*sin(t*3));
      axis(head.q,.17*nap-.075*play-(welcome?.17:0)-.07*stroke,
        -.411+.57*lean*active,.115*nap+(.057+.103*stroke)*sin(2.34*t)*active);
      for(const s of [-1,1]){
        const ear=s<0?b.head_03:b.head_04;
        axis(ear.q,.09*move*sin(2*a.phase+.11*s)-.26*nap,0,
          s*(.065*sin(3*t)+.19*Math.pow(max(0,cos(t*4.11+s*1.4)),15))*active)
      }
      jaw.q.setFromAxisAngle(v.set(1,0,0),(.014+.13*move+.09*m.play+.09*m.eat)*(.75+.25*sin(10*t))*active);
      mood.value.set(max(nap,1-j.eyes.scale.y),0,0);
      chain();
      const low=lowest(),air=cap((low-.002)*13)*.045*jog;
      const lift=.002+air-low;
      root.position.y+=lift;
      if(dip>.001){
        // Pitch about the base of the neck so the ball meets the grass
        // before each grip and release, even during the running crossfade.
        v.copy(mouth.position).applyQuaternion(jaw.r).add(jaw.p).sub(neck.p);
        const target=(.143-neck.p.y-lift)/max(.001,Math.hypot(v.y,v.z));
        const angle=dip*(Math.atan2(v.y,v.z)-Math.asin(max(-1,min(1,target))));
        const reach=neck.p.z+v.z*cos(angle)+v.y*sin(angle);
        root.position.z+=dip*((pickup?.550:.554)-reach);
        turn(rot,angle,0,0);
        neck.q.copy(neck.up.r).invert().multiply(rot).multiply(neck.r)
      }
    }
    return {tick,mouth,crown}
  }
  // Defer family downloads until an approach, invitation or outing. They
  // use the shared four-loader budget, one family member at a time. Keep
  // the existing worker portraits playable through slow or failed loads.
  const handoff=new V();
  let returning=false;
  const paths={dad:'family-dad.glb',mom:'family-mom.glb',pup:'family-pup.glb'};
  for(const f of Object.values(paths))modelFiles.add(f);
  let started=false;
  function visit(actors,preferred,stagger){
    started=true;
    const next=actors.slice();
    if(preferred)next.sort((a,b)=>(a.id===preferred?-1:0)-(b.id===preferred?-1:0));
    function load(){
      const a=next.shift();
      if(!a)return;
      loadGlbSmart(new THREE.GLTFLoader(),paths[a.id],asset=>{
        try{a.portrait=prepare(a,asset)}
        catch(err){console.warn('Retaining family portrait',a.id,err)}
        // A memory-cached response can finish in the same frame. Leave
        // a frame boundary between portrait builds on the way to the dock.
        if(stagger&&next.length)requestAnimationFrame(load);
        else load()
      },undefined,load)
    }
    load()
  }
  function update(t,dt){
    const f=islandFamily,actors=f.actors;
    if(!started){
      const p=state.pos;
      const boarding=state.market.family.go&&(p.distanceToSquared(hotAirBalloon.position)<24*24||
        (p.x-CoastTrack.gx)**2+(p.z-CoastTrack.gz)**2<100);
      // The sky dock overlaps the home's preload circle on the map. A solo
      // overflight should not start three portraits. Invited riders still load.
      if(!boarding&&!state.inHouse&&(state.balloonRiding||aboveSkyIsland(p.x,p.y,p.z)||
        (p.x-INTERIOR_X)**2+(p.z-INTERIOR_Z)**2>77*77)&&!actors.some(a=>a.mesh.visible))return;
      visit(actors,f.status.follow,boarding||actors.some(a=>a.trip==='stall'))
    }
    for(const a of actors)if(a.mesh.visible&&a.portrait)a.portrait.tick(t+a.offset,dt);
    if(f.members.dad.mesh.visible||f.members.mom.mesh.visible)f.alignProps(t);
    const pup=f.members.pup;
    if(pup.carrying&&pup.portrait&&f.thrownBall){
      const ball=f.thrownBall;
      pup.portrait.mouth.getWorldPosition(ball.position);
      ball.parent.worldToLocal(ball.position);ball.position.y=max(.14,ball.position.y);
      handoff.copy(ball.position);returning=true
    }else if(returning){
      if(pup.fetchTime>=4.61&&pup.fetchTime<4.74&&f.thrownBall)
        f.thrownBall.position.lerp(handoff,1-ease((pup.fetchTime-4.61)/.13));
      else returning=false
    }
  }
  return {update,paint(mat){face(mat,'mom',{value:new V()});return mat}}
})();
