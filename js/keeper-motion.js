'use strict';
// The keeper's root stays on the patrol path. All offsets below are visual.
function rigIslandVillager(parts,role='grandpa',prepared=null){
  const keeper=role==='grandpa',artist=role==='painter';
  let easelYaw,traySide=0,trayTurn=0;
  const {sin,cos,abs,hypot,PI,min,max}=Math;
  const {smoothstep:ss,clamp,lerp}=THREE.MathUtils;
  const bones=[], byName={}, ids={};
  function bone(name,parent,x,y,z){
    const b=new THREE.Bone();
    b.position.set(x,y,z);
    b.name=name;
    if(parent) parent.add(b);
    ids[name]=bones.length;
    bones.push(b);
    byName[name]=b;
    return b;
  }
  const hips=bone('hips',null,0,.68,0);
  const chest=bone('chest',hips,0,.055,0);
  const head=bone('head',chest,0,.765,0);
  const eyes=bone('eyes',head,0,0,.22);
  const mouth=bone('mouth',head,0,-.145,.25);
  // Legs are solved in model space so boot orientation is independent of knee bend.
  const feet=[-1,1].map(side=>{
    const x=.137*side;
    const thigh=bone('leg'+side,null,x,.68,0);
    const shin=bone('shin'+side,null,x,.39,0);
    const boot=bone('boot'+side,null,x,.18,0);
    if(keeper){
      const shoulder=bone('sleeve'+side,chest,.275*side,.385,0);
      const elbow=bone('elbow'+side,shoulder,.069*side,-.202,0);
      bone('hand'+side,elbow,.026*side,-.21,.038);
    }else{
      // Independent model-space effectors keep both hands aligned to the work.
      bone('sleeve'+side,null,.275*side,1.12,0);
      bone('elbow'+side,null,.344*side,.918,0);
      bone('hand'+side,null,.37*side,.64,.065);
    }
    return {side,thigh,shin,boot,x:0,z:0,yaw:0,lift:0};
  });
  const free=byName['sleeve-1'],arm=byName.sleeve1,fore=byName['elbow-1'],carry=byName.elbow1;
  const palm=byName['hand-1'];
  const lantern=keeper?bone('lantern',byName.hand1,0,-.13,.058):bone('tool',null,-.37,.64,.065);
  const fingers=[0,1,2,3].map(i=>bone('finger'+i,palm,.033-i*.024,keeper?-.08:-.012,keeper ? .034:.007));
  if(keeper){
    // Keep the brass and light on a single pivot at the grip.
    const glow=new THREE.Mesh(new THREE.CylinderGeometry(.073,.063,.153,8),
      new THREE.MeshBasicMaterial({color:0xffe08a}));
    glow.position.y=-.176;
    lantern.add(glow);

  }else if(role==='painter'){
    bone('palette',null,.37,.64,.065);
    bone('lap',hips,0,0,0);
  }else if(role==='scholar'){
    bone('glasses',head,0,0,.225);
    bone('cover',lantern,0,0,-.021);
    bone('leaf',lantern,0,0,0);
    const dial=bone('dial',null,.37,.64,.065);
    bone('pointer',dial,0,-.258,0);
  }else if(role==='teahost'){
    // Separate handle and serving tray. The stream grows upward from the tea.
    const tray=bone('tray',null,0,.9,.475);
    bone('cup',tray,.106,.024,-.046);
    bone('stream',tray,.106,.096,-.046);
    for(const s of [-1,1])bone('thumb'+s,byName['hand'+s],.031*s,.012,.029);
    bone('vapor',tray,.014,.108,.15);
  }
  const profession=keeper?null:trioPose616(role,byName);
  // Bind the character sections in one draw. Interpolate through the knit
  // and trousers, but leave boots, eyes, hands and lantern rigid.
  const geometry=prepared||new THREE.BufferGeometry();
  if(!prepared){
    const indices=[],skin=[],weights=[],positions=[],normals=[],colors=[];
    for(const {mesh:section,ranges} of parts){
      const geo=section.geometry,base=positions.length/3;
      const {position,normal,color}=geo.attributes;
      // Only the portrait was modeled in head-local coordinates.
      if(section.name==='villager-portrait') geo.translate(0,1.5,0);
      for(const i of geo.index.array) indices.push(i+base);
      for(let i=0,r=0;i<position.count;i++){
        if(r+1<ranges.length&&i===ranges[r+1][0])r++;
        const key=ranges[r][1],y=position.getY(i);
        let a=ids[key],b=0,w=0;
        if(key==='cloth'){
          // Bind hem to both upper legs, with more influence from the nearer one.
          const t=ss(position.getX(i),-.26,.26),drape=(1-ss(y,.30,.76))*.37;
          const waist=ss(y,.675,.81);
          skin.push(artist?ids.lap:ids.hips,ids['leg-1'],ids.leg1,ids.chest);
          weights.push((1-drape)*(1-waist),drape*(1-t),drape*t,(1-drape)*waist);
        }else if(key.startsWith('leg')){
          if(y>.53){b=ids.hips;w=ss(y,.53,.708);}
          else if(y<.27){a=ids['shin'+key.slice(3)];b=ids['boot'+key.slice(3)];w=1-ss(y,.175,.242);}
          else {b=ids['shin'+key.slice(3)];w=1-ss(y,.31,.464);}
        }else if(key.startsWith('sleeve')){
          b=ids['elbow'+key.slice(6)];w=1-ss(y,.806,1.018);
        }
        if(key!=='cloth'){skin.push(a,b,0,0);weights.push(1-w,w,0,0);}
        positions.push(position.getX(i),y,position.getZ(i));
        normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
        colors.push(color.getX(i),color.getY(i),color.getZ(i));
      }
      geo.dispose();
    }
    geometry.setIndex(indices);
    for(const [name,data] of [['position',positions],['normal',normals],['color',colors]])
      geometry.setAttribute(name,new THREE.Float32BufferAttribute(data,3));
    geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(skin,4));
    geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
  }
  geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.94,0),keeper?1.31:1.52);
  const material=(prepared?villageCloth614:parts[0].mesh.material).clone();
  material.skinning=true;
  const mesh=new THREE.SkinnedMesh(geometry,material);
  mesh.name=keeper?'lighthouse-keeper':'villager-'+role;
  mesh.castShadow=true;
  for(const b of bones)if(!b.parent)mesh.add(b);
  mesh.bind(new THREE.Skeleton(bones));

  const down=new THREE.Vector3(0,-1,0),direction=new THREE.Vector3(),bend=new THREE.Vector3();
  // Solve an ankle on the terrain, then place the knee on the forward arc.
  function solveLeg(f,x,y,z){
    const {thigh,shin,boot}=f;
    boot.position.set(0,.18,0).applyQuaternion(boot.quaternion);
    boot.position.x+=x;boot.position.y+=y;boot.position.z+=z;
    thigh.position.copy(hips.position);
    thigh.position.x+=.137*f.side;
    direction.subVectors(boot.position,thigh.position);
    const d=max(.01,direction.length());
    direction.divideScalar(d);
    const a=.29,b=.21;
    // Share any small remaining slope correction between the two segments.
    const along=d>a+b?d*a/(a+b):clamp((a*a-b*b+d*d)/(2*d),0,a);
    bend.set(.09*f.side,0,1);
    bend.addScaledVector(direction,-bend.dot(direction)).normalize();
    shin.position.copy(thigh.position).addScaledVector(direction,along)
        .addScaledVector(bend,Math.sqrt(max(0,a*a-along*along)));
    direction.subVectors(shin.position,thigh.position);
    thigh.scale.y=direction.length()/a;
    thigh.quaternion.setFromUnitVectors(down,direction.normalize());
    direction.subVectors(boot.position,shin.position);
    shin.scale.y=direction.length()/b;
    shin.quaternion.setFromUnitVectors(down,direction.normalize());
  }
  let prevX,prevZ,prevYaw,prevTime=-1,active=0,phase=0,stepping=false;
  let pace=0,turn=0,swing=0,weight=0,pelvis=.644;
  function stepFeet(n,dist,time,dt){
    const {x,z}=n,yaw=n.group.rotation.y,sy=sin(yaw),cy=cos(yaw);
    const reset=prevTime<0||time-prevTime>.35||hypot(x-prevX,z-prevZ)>.48;
    const dx=reset?0:x-prevX,dz=reset?0:z-prevZ,dy=reset?0:wrapAngle(yaw-prevYaw);
    prevX=x;prevZ=z;prevYaw=yaw;prevTime=time;
    const travel=hypot(dx,dz),angle=abs(dy),inv=1/max(.001,dt);
    const speed=min(1.2,travel*inv),rate=clamp(dy*inv,-5,5);
    pace+=(ss(speed,0,.62)-pace)*(1-Math.exp(-dt*9));
    turn+=(rate-turn)*(1-Math.exp(-dt*7));
    if(reset){
      active=0;
      stepping=false;phase=0;weight=0;swing=0;
      for(const f of feet){
        f.x=x+cy*.137*f.side;f.z=z-sy*.137*f.side;f.yaw=yaw;f.lift=0;
      }
    }
    // One stationary sole at a time. A last short placement also settles a turn in place.
    const moving=speed>.017||abs(rate)>.14;
    if(!stepping){
      const a=feet[active],b=feet[1-active];
      const off=f=>hypot(f.x-x-cy*.137*f.side,f.z-z+sy*.137*f.side)+.09*abs(wrapAngle(f.yaw-yaw));
      if(!moving&&off(a)<.026&&off(b)>.026)active=1-active;
      if(moving||off(feet[active])>.026){
        const f=feet[active];
        f.fromX=f.x;f.fromZ=f.z;f.fromYaw=f.yaw;phase=0;stepping=true;
      }
    }
    if(stepping){
      const f=feet[active];
      const stride=role==='grandma' ? .16+.115*speed:.177+.145*speed;
      // Advance with measured displacement. Complete a suspended step even
      // when patrol is interrupted by conversation or an obstacle.
      const advance=moving?max(dt*1.85,travel/stride+angle*.75,angle/.54):dt*3.6;
      phase=min(1,phase+advance);
      const t=ss(phase,0,1),lead=min(.17,.5*stride)*ss(speed,0,.3)*(1-.78*ss(abs(rate),.75,3.3));
      const heading=yaw+clamp(rate*.065,-.18,.18);
      const k=travel>0?lead/travel:0;
      const tx=x+.137*f.side*cos(heading)+dx*k,tz=z-.137*f.side*sin(heading)+dz*k;
      f.x=lerp(f.fromX,tx,t);f.z=lerp(f.fromZ,tz,t);
      f.yaw=f.fromYaw+t*wrapAngle(heading-f.fromYaw);
      f.lift=sin(PI*phase)**2*(.022+.063*ss(hypot(tx-f.fromX,tz-f.fromZ),.03,.38));
      if(phase===1){stepping=false;active=1-active;f.lift=0;}
    }
    // Catch-up after waiting can reverse direction in mid-stride.
    // Limit reach and swivel on those pivots, without moving the patrol collider.
    for(const f of feet){
      const ax=x+cy*.137*f.side,az=z-sy*.137*f.side;
      const u=f.x-ax,v=f.z-az,r=hypot(u,v);
      const maxReach=.19-.08*ss(abs(rate),1.5,4);
      if(r>maxReach){f.x=ax+u*maxReach/r;f.z=az+v*maxReach/r;}
      f.yaw=yaw+clamp(wrapAngle(f.yaw-yaw),-.53,.53);
    }
    const sign=feet[active].side;
    const balance=stepping?-sign*sin(PI*phase):0;
    weight+=(balance-weight)*(1-Math.exp(-dt*16));
    const spread=(feet[1].x-feet[0].x)*sy+(feet[1].z-feet[0].z)*cy;
    swing+=(clamp(spread*3.1,-1,1)-swing)*(1-Math.exp(-dt*17));
    const lateral=.028*weight+.018*(1-pace)*sin(time*1.02);
    let height=.654+.012*weight*weight-.015*ss(abs(spread),.15,.35);
    hips.rotation.y=-.055*swing;
    const floorAt=keeper?treeGround:getWalkableHeight;
    for(const f of feet){
      const u=f.x-x,v=f.z-z;
      let floor=0,pitch=0,roll=0;
      if(dist<35&&!state.inHouse&&!n.deckView){
        // Other villagers may stand on a raised deck or a coastal slope.
        if(f.x!==f.sampleX||f.z!==f.sampleZ||f.yaw!==f.sampleYaw){
          const h=floorAt(f.x,f.z),c=cos(f.yaw),s=sin(f.yaw);
          const grade=keeper ? .29:.58;
          f.sampleX=f.x;f.sampleZ=f.z;f.sampleYaw=f.yaw;f.surface=h;
          f.pitch=clamp(Math.atan((h-floorAt(f.x+s*.16,f.z+c*.16))/.16),-grade,grade);
          f.roll=clamp(Math.atan((floorAt(f.x+c*.10,f.z-s*.10)-h)/.10),keeper?-.23:-grade,keeper ? .23:grade);
        }
        floor=clamp(f.surface-n.baseY,keeper?-.12:-.22,keeper ? .12:.22);
        pitch=f.pitch;roll=f.roll;
      }
      const yawDelta=wrapAngle(f.yaw-yaw);
      f.px=u*cy-v*sy;f.py=floor+f.lift;f.pz=u*sy+v*cy;
      f.boot.rotation.set(pitch,yawDelta,roll,'YXZ');
      direction.set(0,.18,0).applyQuaternion(f.boot.quaternion);
      const reach=hypot(f.px+direction.x-lateral-.137*f.side,f.pz+direction.z);
      height=min(height,f.py+direction.y+Math.sqrt(max(.12,.5*.5-reach*reach)));
    }
    const minHip=role==='grandma' ? .535:.585;
    pelvis+=(max(minHip,height)-pelvis)*(reset?1:1-Math.exp(-dt*18));
    if(!keeper)pelvis=min(pelvis,max(minHip,height+.017));
    if(n.seated){
      hips.position.set(0,.488,0);
      for(const f of feet)solveLeg(f,.14*f.side,.006,.324);
      return;
    }
    if(artist){
      // Fold the skirt over the lap while the shoes hang beyond the front slat.
      const k=n.windSeat||0;
      byName.lap.scale.set(1,1-.777*k,1-.19*k);
      byName.lap.position.z=.10*k;
    }
    if(n.windSeat>0){
      const k=n.windSeat;
      hips.position.set(lateral*(1-k),lerp(pelvis,.72,k),0);
      for(const f of feet){
        f.boot.quaternion.identity();
        solveLeg(f,lerp(f.side*.137,f.side*.146,k),.281*k,.314*k);
      }
      return;
    }
    hips.position.set(lateral,pelvis,0);
    for(const f of feet){
      solveLeg(f,f.px,f.py,f.pz);
    }
  }
  let near=false,greet=20,reply=20,gift=false,lastGreet=-20;
  let calmYaw=0;
  let wave=0,talk=0,bow=0,inspect=0;
  const envelope=(t,r,hold,end)=>ss(t,0,r)*(1-ss(t,hold,end));
  function react(kind){
    if(kind==='wave'){greet=0;reply=20;return}
    reply=0;gift=kind==='thanks';
  }
  function update(n,d,time,dt){
    if(prevTime>=0&&time-prevTime>.35){near=false;greet=reply=20;wave=talk=bow=inspect=0;}
    if(artist){
      // After greeting, turn back to the stationary easel for the painting
      // stroke. The interaction root, coordinates and collision never move.
      if(easelYaw===undefined||time-prevTime>.35)easelYaw=n.curYaw;
      const target=!n.windVisit&&profession.atCanvas&&reply>2.4&&greet>2.3?n.yaw:n.curYaw;
      easelYaw+=clamp(wrapAngle(target-easelYaw)*(1-Math.exp(-dt*6)),-dt*4,dt*4);
      n.group.rotation.y=easelYaw;
    }
    if(role==='teahost'){
      // Turn a shoulder towards a very close visitor. Keep the quest, floor
      // anchor and patrol collider at their existing world positions.
      const offset=wrapAngle(Math.atan2(state.pos.x-n.x,state.pos.z-n.z)-n.curYaw);
      if(d>2.06||state.inHouse||abs(state.pos.y-n.baseY)>2.2)traySide=0;
      else if(!traySide)traySide=offset>.05?-1:1;
      const sideStep=1-ss(d,1.29,2.05);
      const target=traySide?(clamp(offset,-1.2,1.2)+traySide*1.2)*sideStep:0;
      trayTurn+=(target-trayTurn)*(1-Math.exp(-dt*23));
      n.group.rotation.y=n.curYaw+trayTurn;
    }
    stepFeet(n,d,time,dt);
    // Performers stand on a level float. Foot IK and head tracking use
    // the same local deck frame, independent of motion along the lane.
    const viewer=n.deckView||state.pos;
    const here=!state.inHouse&&abs(viewer.y-n.baseY)<2.2;
    if(d>5.8||!here)near=false;
    if(!near&&d<4.45&&here){
      near=true;
      if(time-lastGreet>9&&reply>2.2){greet=0;lastGreet=time;}
    }
    greet+=dt;reply+=dt;
    const attention=near&&d<4.65;
    const look=attention?clamp(wrapAngle(Math.atan2(viewer.x-n.x,viewer.z-n.z)-n.curYaw),-.48,.48):0;
    const idle=time%15.7;
    const breath=sin(time*2.15),relax=sin(time*1.02),blend=1-Math.exp(-dt*11);
    const serving=envelope(reply,.38,1.53,2.32);
    wave+=((attention&&reply>2.3?envelope(greet-.19,.5,1.42,1.98):0)-wave)*blend;
    talk+=((gift?0:serving)-talk)*blend;
    bow+=((gift?serving:0)-bow)*blend;
    const glance=attention?min(greet,reply)%16.8:idle;
    inspect+=((reply>3&&!state.inHouse?envelope(glance-7,.86,2.18,3.2):0)-inspect)*blend*.5;
    const nod=sin(reply*6.2)*.082*talk+.18*bow*envelope(reply,.46,.78,1.41);
    chest.rotation.set(.038+.042*pace+.016*breath+.095*bow+.04*talk,
      .13*swing-.086*wave+.115*inspect+.045*relax,
      -.036*weight-.026*relax+.044*wave,'YXZ');
    if(profession)head.rotation.y=calmYaw;
    head.rotation.y+=(look+.22*inspect+.22*envelope(idle-1,.88,2.2,3.3)*(attention ? .2 : 1)
        -.65*chest.rotation.y+.043*turn+.041*sin(time*1.59)-head.rotation.y)*blend;
    calmYaw=head.rotation.y;
    if(role==='teahost')head.rotation.y=clamp(head.rotation.y-.82*trayTurn,-1.04,1.04);
    head.rotation.x=-.035+.018*breath+.019*abs(weight)+nod+.27*inspect-.062*wave;
    head.rotation.z=.028*sin(time*1.7)+.077*wave-.064*talk+.032*bow;
    const blink=(time+(keeper?0:abs(n.homeX)*.23))%10.7;
    eyes.scale.y=1-.96*max(envelope(blink-1.9,.085,.105,.22),envelope(blink-5.64,.09,.115,.23),
      envelope(blink-9.94,.079,.105,.224),envelope(reply-.55,.1,.2,.34)*bow);
    mouth.scale.y=1+(talk+bow)*(.55+.46*sin(17*reply)+.23*sin(25*reply));
    if(profession){
      profession(n,d,time,dt,attention,wave,talk,bow,swing,breath,pace);
      return;
    }
    // The free hand waves twice on arrival, opens to explain a quest and
    // returns to the chest for a thank-you. The other hand keeps the light low.
    const wag=sin((greet-.65)*10.4)*wave;
    const idleSwing=.055*breath;
    free.rotation.set(-.11-.32*swing+idleSwing-.27*wave-.46*talk-.43*bow,
       .62*wave+.18*talk+.69*bow,-.04-1.2*wave-.18*talk-.13*bow,'YXZ');
    fore.rotation.set(-.16-.075*pace-.10*wave-.93*talk-.18*sin(5.3*reply)*talk-1.36*bow,
      -.17*talk+.47*bow,-1.9*wave+.30*wag+.19*talk+.43*bow);
    palm.rotation.set(.23*wave,.51*wave+.68*talk,.31*wag-.15*wave);
    for(let i=0;i<4;i++){
      const open=wave+.46*talk;
      fingers[i].rotation.set(.26*open,0,((1.5-i)*.19-.23)*open);
      fingers[i].scale.y=1+(.62-.09*abs(i-1))*open;
    }
    arm.rotation.set(-.095+.22*swing-.03*breath-.72*inspect,.025,.126+.055*inspect);
    carry.rotation.x=-.11-.065*pace-1.21*inspect-.14*bow;
    // Cancel the wrist's rotation so the lantern hangs from the handle.
    lantern.quaternion.copy(hips.quaternion).multiply(chest.quaternion)
      .multiply(arm.quaternion).multiply(carry.quaternion).invert();
    lantern.rotateX(.12*swing+.025*sin(2.34*time)+.06*inspect);
    lantern.rotateZ(.042*weight+.022*turn+.016*breath);
  }
  return {mesh,headG:head,update,react,joints:byName};
}
