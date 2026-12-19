'use strict';
// One particular cat, not the companion skin and not every cat of this species.
const CalicoVisit=(()=>{
  const F=IslandFriends,{distance}=F;
  const cat=cats.find(a=>a.id==='dialCat');
  const path=makeFriendPath(cat,.37),home={x:cat.homeX,z:cat.homeZ};
  const pose=cat.greeting={sit:0,rub:0,ears:0,look:0};
  const start={x:0,z:0},last={x:0,z:0};
  const centre={x:-76,z:12};
  let stage='',t=0,total=0,walked=0,called=false,returning=false,blocked=false;
  function floor(x,z){
    const d=Math.hypot(x+76,z-12);
    if(d>12.1)return treeGround(x,z);
    const smooth=THREE.MathUtils.smoothstep;
    // Smooth toe contacts on the steps and the round bronze inlay.
    const ring=Math.sqrt(Math.max(0,.14*.14-(d-4.4)**2));
    return 10.2+.06*(1-smooth(d,11.46,11.8))+.09*(1-smooth(d,7,7.42))+
      .28*(1-smooth(d,2,2.45))+(ring>0?ring+.01:0);
  }
  cat.walkSurface=floor;
  function near(p,far){
    return (far||!cat.snackFollowing&&!returning)&&distance(p,home)<(far?10:6.85)&&
      (far||p.x<-77.3&&p.z<14.6||p.x<-73.5&&p.z<10.2);
  }
  function phase(name){stage=name;t=0}
  // Approach beside the player's silhouette, even in a narrow portrait frame.
  // Choose the nearer side of the path. Fall back to a radial approach at walls.
  function beside(stop){
    const p=state.pos,yaw=state.camYaw||0,c=Math.cos(yaw),s=Math.sin(yaw);
    const side=(cat.x-p.x)*c-(cat.z-p.z)*s<0?-1:1;
    const x=side*(stop>1?1.39:.64),z=stop>1?-1.18:-.15;
    return path.route({x:p.x+c*x+s*z,z:p.z-s*x+c*z})||path.route(p,stop);
  }
  function begin(){
    const old=typeof FriendNotes!=='undefined'&&FriendNotes.read('dialCat');
    const known=!!(state.friendMemories.dialCat||old);
    if(distance(cat,state.pos)>11||!beside(known?.76:1.85))return false;
    if(known)F.keepsake?.bring(cat,'cat',old||state.friendMemories.dialCat);
    total=walked=0;called=blocked=false;phase(known?'welcome':'shy');
    return true;
  }
  function call(){
    if(!called){called=true;audio.playAnimalSound('cat')}
  }
  function ease(to,k,dt){return (to-k)*(1-Math.exp(-dt*7))}
  function advance(dt,speed,stop){
    const d=distance(cat,state.pos);
    if(d<=stop)return true;
    if(!path.walk(speed,dt))return false;
    if(distance(cat,state.pos)<=stop+.2)return true;
    if(!beside(stop))blocked=true;
    return false;
  }
  function available(){
    return F.active===visit&&['pause','approach','nuzzle','rest','back','wait'].includes(stage)&&
      reach55(cat.group.position,2.35,1.6)&&state.fishingPhase==='idle';
  }
  function accept(feed=false){
    if(!available())return;
    if(feed){
      if(!action.alt||!WildFriends.unlock(cat,'dialCat','cat','share',true))return;
      state.nearestInteract=state.nearestAnimal=null;
      F.keepsake?.feed(cat,'cat');phase('meal');return;
    }
    state.nearestInteract=null;state.nearestAnimal=null;
    cat.befriended=true;
    if(!state.befriendedSpecies.cat){
      state.befriendedSpecies.cat=true;
      if(saveJournalProgress())renderBuddyChips();
      else state.befriendedSpecies.cat=false;
    }
    islandPost.mark('pet');
    start.x=last.x=state.pos.x;start.z=last.z=state.pos.z;
    blocked=!beside(.57);phase('pet');
  }
  const action={type:'friend',label:'摸摸花貓，陪牠走走',valid55:available,use:accept,
    get alt(){return typeof WildFriends!=='undefined'&&cropSnacks>0&&!cat.snackFollowing?'餵向日葵點心':''}};
  function prompt(other){return available()&&!other?action:other}
  function step(dt){
    t+=dt;total+=dt;
    if(blocked)return 'interrupt';
    const p=state.pos,d=distance(cat,p);
    if(stage==='pet'||stage==='happy'||stage==='walk'){
      // Count from the tap so easing the joystick forward during a rub works.
      const shift=distance(p,last);
      if(shift>1)return 'interrupt';
      if(d<3.85)walked+=shift;
      last.x=p.x;last.z=p.z;
      if(stage==='pet'&&walked>.65)phase('walk');
      if(stage==='happy'&&shift<.01&&d<1.1){
        const to=Math.atan2(cat.x-p.x,cat.z-p.z);
        state.facing=(state.facing||0)+wrapAngle(to-(state.facing||0))*(1-Math.exp(-dt*7));
      }
    }
    if(cat.snackFollowing||distance(p,centre)>13||d>12||total>42||path.stuck>2.5)return 'ignored';
    if(stage==='welcome'){
      if(advance(dt,2.85,.77)){call();F.keepsake?.drop();phase('back')}
    }else if(stage==='back'){
      path.aim(p,dt);
      if(d>3.5)return 'ignored';
      if(t>1.65){
        const old=state.friendMemories.dialCat;
        // If the old spot is blocked by new furniture, wait here instead.
        const lead=old&&distance(cat,old)>1.45&&distance(cat,old)<9&&path.route(old,.36);
        phase(lead?'lead':'wait');
      }
    }else if(stage==='lead'){
      if(path.walk(2.55,dt)||d>5.4||t>4.8)phase('wait');
    }else if(stage==='wait'){
      path.aim(p,dt);
      if(t>8.5)return 'shared';
    }else if(stage==='shy'){
      path.aim(p,dt);
      if(t>.65)phase('arrive');
    }else if(stage==='arrive'){
      if(advance(dt,1.32,1.85)){call();phase('pause')}
    }else if(stage==='pause'){
      path.aim(p,dt);
      if(d>3.5)return 'ignored';
      if(t>1.9){
        if(!beside(.58))return 'ignored';
        phase('approach');
      }
    }else if(stage==='approach'||stage==='pet'){
      if(d>3.7)return 'ignored';
      if(advance(dt,stage==='pet'?2:.94,.59)){
        if(stage==='pet')phase('happy');
        else phase('nuzzle');
      }
    }else if(stage==='nuzzle'||stage==='happy'){
      path.aim(p,dt);
      if(d>1.3||t>1.14){
        phase(stage==='happy'?'walk':'rest');
      }
    }else if(stage==='rest'){
      path.aim(p,dt);
      if(d>3.4||t>9)return 'ignored';
    }else if(stage==='walk'){
      if(d>7||t>19)return 'ignored';
      path.aim(p,dt);
      if(d>1.14){
        const pace=Math.min(4.85,1.5+(d-1.14)*2.2);
        walkTrail7(cat,Math.min(d-1.14,dt*pace),1.2);
      }
      if(walked>=2.8&&distance(p,start)>1.9&&distance(cat,start)>1.65&&d<2.35){
        // Only ground actually covered together counts. Save a small,
        // bounded destination, never a movement trace or an absence time.
        rememberFriend('dialCat',{scene:'walk',x:+p.x.toFixed(2),z:+p.z.toFixed(2)});
        phase('part');
      }
    }else if(stage==='meal'){
      path.aim(p,dt);if(t>1.56)phase('part');
    }else if(stage==='part'){
      path.aim(p,dt);
      if(t>3.5||d>4.2)return 'shared';
    }
  }
  function close(){
    phase('');
    called=false;
    returning=!cat.snackFollowing&&distance(cat,home)>.3&&path.route(home);
  }
  // Run from the original cat loop so wandering and a visit never both move
  // the same root. Remote cats are left alone unless returning from a walk.
  function control(dt){
    const live=F.active===visit;
    // Once separated beyond the normal snack following range, a future
    // meeting is possible again without restarting the entire game.
    if(cat.snackFollowing&&distance(cat,state.pos)>=26)cat.snackFollowing=false;
    if(F.waitingFor(visit)&&!returning)return true;
    if(!live&&!returning&&pose.ears<.0001&&pose.sit<.0001&&pose.rub<.0001)return false;
    const sit=stage==='meal'||stage==='pause'||stage==='rest'||stage==='part'||stage==='wait';
    const rub=(stage==='nuzzle'||stage==='happy'||stage==='back')&&distance(cat,state.pos)<1.15;
    pose.sit+=ease(sit?1:0,pose.sit,dt);
    pose.rub+=ease(rub?Math.sin(Math.min(1,t/1.15)*Math.PI):0,pose.rub,dt);
    pose.ears+=ease(live?1:0,pose.ears,dt);
    pose.look=stage==='part'?Math.sin(t*1.8)*.32:stage==='lead'?-.48*Math.max(0,Math.sin(t*4)):0;
    if(returning&&!live){
      if(cat.snackFollowing||path.walk(1.21,dt)||path.stuck>2.4)returning=false;
      return true;
    }
    return live;
  }
  const visit={near,begin,step,close,prompt,control,cat,actor:cat,previewKey:'cat',
    landing:{x:-80.2,z:12.85,name:'花樹遺跡日晷'},get phase(){return stage},
    get stroke(){
      if(stage==='happy'&&distance(cat,state.pos)<1.04)return cat.greetingHead||cat.headG;
      return null;
    }};
  F.register(visit);return visit;
})();
