'use strict';
// These are short, interruptible outings. The villager object is still the
// single source of position for its skeleton, prompt, quest and collider.
const islandDay=(()=>{
  const {sin,cos,PI,atan2,hypot,min,max,abs}=Math;
  const local=Object.fromEntries(npcs.map(n=>[n.id,n]));
  const {grandpa,captain,grandma}=local;
  const aside=document.getElementById('island-aside'),projection=new THREE.Vector3();
  const meeting=[
    ['grandpa','昨晚那盞燈，看得清嗎？','霧散了，我就看見你了。'],
    ['captain','看得清。靠岸前還閃了兩下。','我還以為你睡著了呢。'],
    ['grandpa','那是我在跟你說晚安。','得等最後一艘船回來呀。'],
    ['captain','今晚換我搖兩下船燈。','那我帶壺熱茶上去。']
  ];
  // The detour skirts the cottages, rather than steering through a wall.
  function route(n,waypoints,speed){
    n.outing={points:[[n.homeX,n.homeZ],...waypoints],speed,index:0,
      direction:0,stuck:0,arrived:false};
  }
  route(grandpa,[[12.5,20.5],[11.75,26],[11.75,27.25],[13.25,28.25],[14,28.75]],1.07);
  route(captain,[[16,29.75]],.91);
  route(grandma,[[-13.75,31.75],[-12,34],[-12.5,36]],.92);
  const pair=[grandpa,captain];
  const visits=[{members:pair,wait:5.6,round:0},{members:[grandma],wait:11.4,round:0}];
  let rain=false,evening=false,night=false,speaker=null,line='',market=0;
  let guest=null,grace=0;
  const arrival=new THREE.Vector3();
  const label=['🛍️ 逛海濱貝殼小店','🏮 貝殼小店・黃昏市集','🌙 貝殼小店・月夜自選','☔ 雨天逛貝殼小店'];
  const heading=['🛍️ 海濱貝殼小店','🏮 黃昏貝殼市集','🌙 月夜自選小店','☔ 雨天貝殼小店'];
  function say(actor,text){
    if(!speaker){speaker=actor;line=text}
  }
  function recall(v){
    v.phase='return';v.time=0;
    for(const actor of v.members){
      const a=actor.outing;
      a.index=max(0,a.index-1);a.direction=-1;a.arrived=false;a.stuck=0;
    }
  }
  function visitClock(v,dt){
    if(v.members.some(n=>n.friendVisit))return;
    const duo=v.members===pair;
    if(!v.phase){
      if(night||rain||(!duo&&!evening))return;
      v.wait-=dt;
      if(v.wait>0)return;
      v.phase='out';v.time=v.paused=0;
      for(const n of v.members){
        const a=n.outing;
        a.index=0;a.direction=1;a.arrived=false;a.stuck=0;
      }
    }
    v.time+=dt;
    if(v.phase==='return'){
      if(v.members.every(n=>!n.outing.direction)){
        v.phase='';v.wait=duo?57:49;v.round++;
      }
      return;
    }
    if(night||rain||v.time>43||v.members.some(n=>n.outing.stuck>3)){
      recall(v);return
    }
    if(v.phase==='out'){
      if(!v.members.every(n=>n.outing.arrived))return;
      v.phase='talk';v.time=0;v.last=-1
    }
    // A visitor addressing either villager gets the next turn immediately.
    if(v.members.some(n=>hypot(state.pos.x-n.x,state.pos.z-n.z)<3.5)){
      v.time-=dt;
      if((v.paused=(v.paused||0)+dt)>12){v.paused=0;recall(v)}
      return;
    }
    v.paused=0;
    if(!duo){
      if(v.time>1&&v.time<4.3)say(grandma,'這籃小點心，留給晚到的人。');
      if(v.time>8.4)recall(v);
      return
    }
    const beat=Math.floor(v.time/3.25);
    if(beat>=meeting.length){recall(v);return}
    const text=meeting[beat],who=local[text[0]];
    if(beat!==v.last){who.motion?.react('talk');v.last=beat}
    if(v.time%3.25<2.97)say(who,text[1+v.round%2])
  }

  // A light, ribbed oilpaper canopy worn on a shoulder bracket. The handle
  // is behind the spine so hands remain free for a tray, easel or lantern.
  let canopy;
  function makeCanopy(){
    const cloth=0xffe29f,sea=0x438884,wood=0x865231;
    const result=villagePart614('oilpaper',(b,r,add)=>{
      const open=new THREE.CylinderGeometry(.094,.827,.272,30,1,true);
      add(open,cloth,0,2.215,0);
      add(new THREE.CylinderGeometry(.829,.833,.043,30,1,true),sea,0,2.073,0);
      add(new THREE.CylinderGeometry(.695,.747,.02,30,1,true),0xcb784c,0,2.122,0);
      b(wood,0,2.352,0,.09,.055,.09);
      b(sea,0,2.402,0,.051,.042,.051);
      // Keep the shaft behind the brim of a wide hat.
      add(new THREE.CylinderGeometry(.021,.025,.891,8),wood,0,1.644,-.492);
      add(new THREE.CylinderGeometry(.018,.021,.565,8),wood,0,2.212,-.246,1,1,1,0,0,1.115);
      add(new THREE.CylinderGeometry(.031,.031,.278,8),wood,0,1.233,-.37,1,1,1,0,0,PI/2);
      b(sea,0,1.232,-.491,.061,.065,.055);
      add(new THREE.CylinderGeometry(.016,.016,.37,7),wood,0,1.259,-.25,1,1,1,0,0,PI/2);
      const rib=new THREE.CylinderGeometry(.008,.013,.847,5);
      for(let i=0;i<10;i++){
        const theta=PI*.2*i;
        add(rib,wood,.398*sin(theta),2.19,.398*cos(theta),1,1,1,0,theta,-1.235);
        b(wood,.83*sin(theta),2.065,.83*cos(theta),.023,.024,.023)
      }
    });
    // Share the same buffers across all six villagers and every shower.
    result.material=villageCloth614.clone();result.material.side=THREE.DoubleSide;
    return result;
  }
  function cover(n,dt){
    const u=n.rainLift||0;
    if(!rain&&!u)return;
    if(!n.canopy){
      canopy=canopy||makeCanopy();n.canopy=canopy.clone();n.group.add(n.canopy)
    }
    const amount=rain?min(1,u+dt*1.81):max(0,u-dt*1.81);
    n.rainLift=amount;n.canopy.visible=amount>0;
    const spread=.07+.93*amount;
    n.canopy.scale.set(spread,1,spread);
    n.canopy.position.z=-.39*(1-amount);
  }
  function update(t,dt){
    speaker=null;
    if(!state.started)return;
    if(guest){
      grace-=dt;
      if(grace<=0||!free55()||state.pos.distanceToSquared(arrival)>.56)guest=null
    }
    rain=state.weatherMode==='rain';
    evening=state.currentSkyMix>.31;night=state.currentSkyMix>.77;
    const stall=window.__seasideShop;
    const next=rain?3:night?2:evening?1:0;
    if(market!==next){
      market=next;
      document.getElementById('shop-heading').textContent=heading[market]
    }
    if(stall){
      const bright=state.currentSkyMix;
      stall.signOrb.material.emissiveIntensity=.55+.51*bright+(rain?.18:0);
      stall.signOrb.scale.setScalar(1+.077*bright*sin(t*1.6));
    }
    if(state.inHouse||abs(state.pos.x)>67||abs(state.pos.z-25)>61)return;
    for(const v of visits)visitClock(v,dt)
  }
  function turn(n,angle,dt){
    n.curYaw+=wrapAngle(angle-n.curYaw)*min(1,dt*4.5)
  }
  function move(n,d,t,dt){
    n.rainLift=n.rainLift||0;
    if(!state.started)return;
    cover(n,dt);
    if(n.windVisit||n.friendVisit||IslandFriends.awaitingActor(n))return;
    const a=n.outing;
    const walking=a?.direction&&!a.arrived;
    const near=d<(a?.direction?3.5:4.6)&&abs(state.pos.y-n.baseY)<2.3;
    let x=n.homeX,z=n.homeZ,speed=1.12,goal=n.yaw;
    if(near||state.inHouse){
      if(near&&!state.inHouse)turn(n,atan2(state.pos.x-n.x,state.pos.z-n.z),dt);
      n.group.rotation.y=n.curYaw;return
    }
    if(a?.direction){
      const p=a.points[a.index];x=p[0];z=p[1];speed=rain?1.12:a.speed;
      if(a.arrived){
        const other=n===grandpa?captain:n===captain?grandpa:window.__seasideShop;
        goal=atan2(other.x-n.x,other.z-n.z);
      }
    }else if(n.patrolRadius&&!(rain||night)){
      const ang=t*.28+n.patrolPhase;
      x+=cos(ang)*n.patrolRadius;z+=sin(ang*.8)*n.patrolRadius*.72;
    }else if(n.id==='scholar'&&night)goal+=.57*sin(t*.19);
    else if(n.id==='teahost'&&night)goal+=.41*cos(t*.42);
    const dx=x-n.x,dz=z-n.z,dist=hypot(dx,dz);
    let moved=0;
    if(dist>.013){
      const k=min(1,dt*speed/dist);
      collectContacts7(n.group.position,false,.8);
      for(let axis=0;axis<3;axis++){
        const nx=n.x+(axis===2?0:dx*k),nz=n.z+(axis===1?0:dz*k);
        const ny=getWalkableHeight(nx,nz);
        const length=hypot(nx-n.x,nz-n.z);
        if(length<.0001||abs(ny-n.baseY)>.38||ny<WATER_LEVEL+.1||
           contacts7.some(c=>c!==n.collider&&ny<=c.maxY&&ny+1.78>=c.minY&&overlapsFoot7(nx,nz,c,.55)))continue;
        goal=atan2(nx-n.x,nz-n.z);moved=length;
        n.x=nx;n.z=nz;n.baseY=ny;n.group.position.set(nx,ny,nz);
        Object.assign(n.collider,{x:nx,z:nz,minY:ny-.08,maxY:ny+1.82});break
      }
    }
    if(walking){
      a.stuck=moved>.001?0:a.stuck+dt;
      if(dist<.045){
        a.stuck=0;
        if(a.direction<0&&!a.index)a.direction=0;
        else if(a.direction>0&&a.index===a.points.length-1)a.arrived=true;
        else a.index+=a.direction
      }
    }
    turn(n,goal,dt);n.group.rotation.y=n.curYaw;
  }

  // Keep the second tap on the person who just spoke, even when the
  // landing is closer to a chair. Walking away still releases it at once.
  function hold(n,seconds){guest=n;grace=seconds;arrival.copy(state.pos)}
  // Teleport to the current task giver, on a clear side of the path.
  function visit(n){
    collectContacts7(n.group.position,false,5);
    let x=n.x,z=n.z;
    for(let j=0;j<12;j++){
      const turn=n.curYaw+PI/6*j,px=n.x+sin(turn)*2.27,pz=n.z+cos(turn)*2.27;
      const y=getWalkableHeight(px,pz,n.baseY);
      if(y>WATER_LEVEL+.12&&abs(y-n.baseY)<1.47&&bodyClear7(px,y,pz)){
        x=px;z=pz;break
      }
    }
    teleportToSpot(n.name,x,z,n.baseY);
    state.camYaw=atan2(state.pos.x-n.x,state.pos.z-n.z);state.facing=state.camYaw+PI;
    hold(n,6);
    state.camPitch=.24
  }
  function caption(){
    if(IslandFriends.active?.caption?.(aside))return;
    const note=islandFamily.remark;
    if(!(speaker||note)||!free55()||state.whisperTimer>0||state.emote||
       state.fishingPhase!=='idle'||isVistaBarBlockedByUI()){
      if(!aside.hidden)aside.hidden=true;
      return
    }
    if(!speaker){
      if(!note.mesh.visible||abs(state.pos.y-note.mesh.position.y)>2||
        note.mesh.position.distanceToSquared(state.pos)>100||!note.mesh.parent||
        !clearLine55(note.mesh.position.x,note.mesh.position.y,note.mesh.position.z)){
        if(!aside.hidden)aside.hidden=true;return
      }
      line=note.line;projection.copy(note.mesh.position);projection.y+=2.08;
    }else{
      if(!speaker.group.visible||state.inHouse||state.nearestInteract?.type==='npc'||
         hypot(speaker.x-state.pos.x,speaker.z-state.pos.z)>14||!clearLine55(speaker.x,speaker.baseY,speaker.z)){
        if(!aside.hidden)aside.hidden=true;
        return
      }
      projection.copy(speaker.group.position);projection.y+=2.79;
    }
    projection.project(camera);
    const x=(1+projection.x)*innerWidth*.5,y=(1-projection.y)*innerHeight*.5;
    if(abs(projection.z)>1||x<102||x>innerWidth-102||y<67||y>innerHeight*.63){aside.hidden=true;return}
    if(aside.textContent!==line)aside.textContent=line;
    aside.style.left=Math.round(x)+'px';aside.style.top=Math.round(y)+'px';aside.hidden=false;
  }
  return {move,update,visit,caption,get guest(){return guest},hold,shopLabel:()=>label[market]||label[0]};
})();
