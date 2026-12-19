'use strict';
// A memory belongs to the wild individual, never the follow-along companion.
// Meals and the farm stock are committed together and only after an explicit tap.
const WildFriends=(()=>{
  const F=IslandFriends,gap=F.distance,{sin,cos,min,max,abs,atan2}=Math;
  const spots={rabbit2:[0,24.5,'村口草坡'],deer0:[-5,9,'鹿徑'],fox0:[-18,-11,'林間小路'],
    blossomCat:[-69,18,'花樹下'],crab0:[16,26.5,'池邊'],turtle0:[24,68,'珊瑚島']};
  function unlock(a,id,kind,event,feed){
    const old=state.befriendedSpecies[kind];
    state.befriendedSpecies[kind]=true;
    if(feed){
      cropSnacks--;state.animalsFed++;
    }
    const ok=FriendNotes.share(id,event,state.pos,feed?{food:'sunflower'}:{},
      feed?()=>savePurchase(FARM_KEY):saveJournalProgress);
    if(!ok){
      if(old===undefined)delete state.befriendedSpecies[kind];else state.befriendedSpecies[kind]=old;
      if(feed){cropSnacks++;state.animalsFed--}
      return false;
    }
    if(!old)renderBuddyChips();
    islandPost.mark('pet');return true;
  }
  function add(a,key,name,style,speed,stop,when,shy=false){
    const home=FriendNotes.homes.get(key),kind=home.kind,where=spots[key],p=state.pos;
    if(kind==='cat')a.greeting={sit:0,rub:0,ears:0,look:0};
    if(kind==='crab')a.yaw=0;
    const path=makeFriendPath(a,a.radius7,home),feedable=kind!=='crab'&&kind!=='turtle';
    const start={},first={};
    let phase='',t=0,total=0,repeat=0,memory=null,prevX=a.x,prevZ=a.z,clock=0;
    // On a later visit linger by a familiar patch, without summoning a second
    // visitor. Walk there once, inside the same collision rules as an invitation.
    let waiting=FriendNotes.read(key)?.waiting?FriendNotes.read(key):null;
    let settling=false;
    const sit=()=>phase==='offer'||phase==='part'||phase==='share';
    const canFeed=()=>feedable&&cropSnacks>0&&!a.snackFollowing;
    function set(next){phase=next;t=0}
    function near(q,far){
      if(far)return gap(q,home)<10;
      return !phase&&!a.snackFollowing&&!(a.guideTimer>0)&&gap(q,a)<(F.preview?10:6.3)&&
        abs(q.y-a.group.position.y)<2.45&&(F.preview||!when||when(state.currentSkyMix))&&
        !(state.activeBuff?.until>Date.now()&&['charm','all'].includes(state.activeBuff.type));
    }
    function begin(){
      memory=FriendNotes.read(key);
      if(!path.route(p,stop))return false;
      waiting=null;settling=false;
      F.keepsake?.bring(a,kind,memory);
      a.fleeing=false;a.happyTimer=0;total=clock=0;prevX=a.x;prevZ=a.z;
      set(shy&&!memory?'watch':'approach');return true;
    }
    function valid(){
      return F.active===v&&phase==='offer'&&state.fishingPhase==='idle'&&reach55(a.group.position,stop+1.05,1.82);
    }
    const action={type:'friend',label:name,valid55:valid,get alt(){return canFeed()?'餵向日葵點心':''},
      use(feed=false){
        if(!valid()||feed&&!canFeed())return;
        if(feed&&!unlock(a,key,kind,'share',true))return;
        state.nearestInteract=state.nearestAnimal=null;
        start.x=p.x;start.z=p.z;first.x=a.x;first.z=a.z;repeat=0;
        state.facing=atan2(a.x-p.x,a.z-p.z);
        if(feed){F.keepsake?.feed(a,kind);set('meal');return}
        if(style==='play'&&kind==='crab')state.friendWave=1.72;
        if(style==='play'&&kind==='rabbit'&&typeof triggerJump==='function'){
          triggerJump();
          // A small matching hop, using the player's normal landing physics.
          state.vel.y=Math.min(5.15,state.vel.y);
        }
        if(style==='find'){
          const end=memory?.waiting&&gap(memory,p)>2.5?memory:home;
          if(gap(end,p)>2.45&&path.route(end,.34)){set('lead');return}
          // At home already, so sniff out a second, reachable patch of ground.
          for(const off of [.68,-.68,1.61,-1.61]){
            const yaw=state.facing+off,x=p.x+3.67*sin(yaw),z=p.z+3.67*cos(yaw);
            if(gap({x,z},home)<9&&path.route({x,z},.25)){set('lead');return}
          }
        }
        set(style==='walk'?'walk':'share');
      }};
    function complete(event){
      if(event)unlock(a,key,kind,event,false);
      set('part');a.happyTimer=1.5;
    }
    function step(dt){
      t+=dt;total+=dt;
      if(state.friendWave>0)state.friendWave=max(0,state.friendWave-dt);
      const d=gap(a,p);
      if(d>10.5||total>42||path.stuck>1.1)return 'ignored';
      if(phase==='watch'){
        path.aim(p,dt);
        if(t>1.32)set('approach');
      }else if(phase==='approach'){
        if(t>13)return 'ignored';
        if(d>stop+.04&&!path.walk(speed*(memory?1.38:1),dt))return;
        if(!reach55(a.group.position,stop+1.05,1.82))return 'ignored';
        path.aim(p,dt);set('offer');F.keepsake?.drop();a.happyTimer=memory?.9:.45;
        if(kind!=='crab'&&kind!=='turtle')audio.playAnimalSound(kind);
      }else if(phase==='offer'){
        path.aim(p,dt);
        if(d>stop+1.14||t>10.5)return 'ignored';
      }else if(phase==='walk'){
        if(t>21||d>6.6)return 'interrupt';
        if(d>stop+.14){
          repeat-=dt;
          if(repeat<=0){
            path.route(p,stop);repeat=.44;
          }
          path.walk(min(4.3,1.35+(d-stop)*1.42),dt);
        }else path.aim(p,dt);
        if(gap(p,start)>2.25&&gap(a,first)>1.2&&d<stop+1.72&&state.grounded)complete('walk');
      }else if(phase==='lead'){
        if(t>16||d>7)return 'ignored';
        if(d<4.6&&path.walk(speed,dt))set('wait');
      }else if(phase==='wait'){
        path.aim(p,dt);
        if(d<2.22&&gap(p,start)>1.12&&state.grounded)complete('find');
        else if(t>9)return 'ignored';
      }else if(phase==='meal'||phase==='share'){
        if(d>stop+1.24)return 'interrupt';
        path.aim(p,dt);a.happyTimer=.34;
        if(t>(phase==='meal'?1.64:style==='rest'?3.72:2.32))complete(phase==='meal'?null:style);
      }else if(phase==='part'){
        path.aim(p,dt);
        if(memory&&style==='walk'&&d>stop+.24&&d<5.6&&t<6.7){
          walkTrail7(a,min(d-stop,dt*3.85),.45);
        }
        if(t>(memory&&style==='walk'?6.7:3.65)||d>5.6)return 'shared';
      }
    }
    function close(outcome){
      if(kind==='crab')state.friendWave=0;
      a.happyTimer=0;
      const old=FriendNotes.read(key);
      const back=outcome==='shared'&&old?.waiting&&path.route(old,.84);
      waiting=back?old:null;
      if(back||path.route(home,.18)){
        set('return');F.after(v);
      }else release();
    }
    function release(){
      set('');a.wanderTimer=1.6;
      if(kind==='crab')a.group.rotation.y=0;
      if(a.greeting)Object.assign(a.greeting,{sit:0,ears:0,rub:0,look:0});
      return true;
    }
    function leave(dt){
      t+=dt;
      if(t>15||path.stuck>1||path.walk(speed,dt))return release();
    }
    // Reuse the live rigs, including the lightweight fallback during asset load.
    function pose(dt){
      if(!phase){
        if(a.snackFollowing&&gap(a,p)>31)a.snackFollowing=false;
        if(!waiting||a.snackFollowing||a.guideTimer>0)return F.waitingFor(v);
        if(gap(a,p)>31&&settling){waiting=null;settling=false;return false}
        if(!settling){
          if(abs(p.x-home.x)>24||abs(p.z-home.z)>24)return false;
          if(!path.route(waiting,.84)){waiting=null;return false}
          settling=true;
        }
        if(path.stuck>.8){waiting=null;settling=false;return false}
        if(!path.walk(speed,dt))a.happyTimer=0;
        else{
          if(gap(a,p)<6)path.aim(p,dt);
          if(gap(a,p)<2.4){waiting=null;settling=false}
        }
      }
      clock+=dt;
      const dx=a.x-prevX,dz=a.z-prevZ,travel=Math.hypot(dx,dz),moving=travel>.001;
      prevX=a.x;prevZ=a.z;
      a.happyTimer=max(0,a.happyTimer-dt);
      const happy=a.happyTimer>0,ground=treeGround(a.x,a.z);
      a.group.position.set(a.x,ground,a.z);
      if(kind!=='crab')turnTrail7(a,dt);
      if(kind==='rabbit'){
        const hop=moving||phase==='share'&&style==='play';
        a.hopPhase=hop?(a.hopPhase+dt*(moving?8.1:9.4))%Math.PI:max(0,a.hopPhase-dt*9);
        a.group.position.y+=sin(a.hopPhase)*(moving?.224:.345);
        a.bodyG.rotation.x+=( (phase==='meal'?.24:happy?-.31:0)-a.bodyG.rotation.x)*min(1,dt*8);
        a.earL.rotation.z=.16+.17*sin(clock*11);a.earR.rotation.z=-.2-.12*cos(clock*10);
      }else if(kind==='deer'||kind==='fox'){
        a.gaitPhase+=travel*4.15;
        const stride=moving?.43*sin(a.gaitPhase):0;
        a.legs[0].rotation.x=a.legs[3].rotation.x=stride;
        a.legs[1].rotation.x=a.legs[2].rotation.x=-stride;
        if(kind==='deer'){
          const lower=phase==='meal'?.83:sit()?.42+.15*sin(t*3):0;
          a.neck.rotation.x+=(lower-a.neck.rotation.x)*min(1,dt*4);
        }else{
          a.head.rotation.z=sit()?.145*sin(clock*3.3):0;
          a.tail.rotation.y=.49*sin(clock*(happy?11:5));
        }
      }else if(kind==='cat'){
        const s=a.greeting,k=1-Math.exp(-dt*6);
        s.sit+=((phase==='offer'||phase==='part'?1:0)-s.sit)*k;
        s.rub+=((phase==='share'?sin(Math.PI*min(1,t/2.32)):0)-s.rub)*k;
        s.look=.24*sin(clock*2.2);s.ears+=((phase==='return'?0:1)-s.ears)*k;
      }else if(kind==='crab'){
        // Travel perpendicular to the carapace. Keep foot sampling in world space.
        if(moving)a.dir=dx<0?-1:1;
        const yaw=moving?atan2(-dz*a.dir,dx*a.dir):atan2(p.x-a.x,p.z-a.z);
        a.group.rotation.y+=wrapAngle(yaw-a.group.rotation.y)*min(1,dt*8);
        a.rig.update({time:clock,dt,phase:a.phase,dir:a.dir,travel,yaw:a.group.rotation.y,
          speed:travel/max(.001,dt),happy:happy||phase==='offer'?1:0,ground:treeGround,x:a.x,z:a.z});
      }else if(kind==='turtle'){
        const paddle=sin(clock*(happy?7:3))*(moving?.34:.13);
        a.flippers[0].rotation.y=paddle;a.flippers[1].rotation.y=-paddle;
        a.flippers[2].rotation.y=-.7*paddle;a.flippers[3].rotation.y=.7*paddle;
        a.head.rotation.x=(sit()?.17:.06)*sin(clock*2);
      }
      return true;
    }
    const v={actor:a,key,near,begin,step,close,leave,pose,
      // Only used by the opt-in test link, before the first outdoor frame.
      // A long title-screen wait can leave a roaming animal across the hill.
      previewStart(){
        if(!phase&&!waiting&&!a.snackFollowing&&gap(a,home)>.12){
          collectContacts7(home,false,a.radius7+.1);
          if(clearTrail7(a,home.x,treeGround(home.x,home.z),home.z))path.place(home.x,home.z);
        }
      },
      landing:where&&{x:where[0],z:where[1],name:where[2]},
      area:q=>abs(q.x-home.x)<13&&abs(q.z-home.z)<13,
      rank:q=>gap(a,q)-(FriendNotes.read(key)?.waiting?1.6:0),
      prompt:other=>valid()?action:phase==='offer'?other:null,get phase(){return phase},
      get stroke(){return phase==='share'&&style==='pet'?a.greetingHead||a.headG||a.head:null}};
    a.islandFriend=v;F.register(v);
  }
  const light=t=>t<.8,evening=t=>t>.28&&t<.87;
  rabbits.forEach((a,i)=>{
    const style=['pet','walk','play','rest','walk','play'][i];
    add(a,'rabbit'+i,{pet:'摸摸小白兔',walk:'陪小兔走走',play:'陪小兔跳一跳',rest:'陪小兔歇一會'}[style],
      style,[1.4,1.65,2.3,1.2,1.82,2][i],.82,[light,evening,null,evening,light,light][i],i===1||i===3);
  });
  deers.forEach((a,i)=>add(a,'deer'+i,['陪小鹿散步','摸摸小鹿','陪小鹿歇腳'][i],
    ['walk','pet','rest'][i],[1.08,1.58,1.25][i],1.68,[evening,light,null][i],i!==1));
  foxes.forEach((a,i)=>add(a,'fox'+i,['跟狐狸去看看','陪狐狸散步','摸摸狐狸'][i],
    ['find','walk','pet'][i],[1.96,2.15,1.42][i],1.09,[null,light,t=>t>.53][i],i===2));
  add(cats[0],'blossomCat','摸摸花樹下的貓','pet',1.72,.73,null);
  turtles.forEach((a,i)=>add(a,'turtle'+i,i?'跟海龜找貝殼':'陪海龜曬太陽',
    i?'find':'rest',i?.84:.73,1.28,i?evening:light,i===1));
  crabs.forEach((a,i)=>add(a,'crab'+i,['和小螃蟹揮手','跟螃蟹找貝殼','陪小螃蟹歇歇','和小螃蟹揮手','跟螃蟹找貝殼'][i],
    ['play','find','rest','play','find'][i],[1.7,1.48,1.1,1.97,1.31][i],.97,
    [null,evening,t=>t>.56,light,light][i],i===2||i===4));
  return {unlock};
})();
