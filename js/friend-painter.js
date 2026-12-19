'use strict';
const PetalVisit=(()=>{
  const F=IslandFriends,{distance}=F;
  const n=npcs.find(v=>v.id==='painter'),bench=restSpots.find(s=>s.name==='花樹遺跡長椅');
  const path=makeFriendPath(n,.42),home={x:n.homeX,z:n.homeZ};
  const yaw=bench.facing,s=Math.sin(yaw),c=Math.cos(yaw);
  const local=(x,z)=>({x:bench.x+c*x+s*z,z:bench.z-s*x+c*z});
  const front=local(-.49,.98),side=local(-.49,.278);
  const seat={...bench,...local(.49,.15),y:bench.y+.029,friend:true};
  seat.position=new THREE.Vector3(seat.x,seat.y,seat.z);
  seat.quaternion=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw);
  seat.userData={seatEdge:new THREE.Vector3(0,0,.264)};
  // Leave on a clear patch of the terrace. Don't depend on the physics
  // solver ejecting the player from the solid bench or into the other sitter.
  seat.standBeside=()=>{
    collectContacts7(bench,false,3);
    for(const [u,v] of [[.65,1.14],[1.28,1.13],[1.86,.36],[.56,1.84],[.44,-1.18]]){
      const {x,z}=local(u,v),y=getWalkableHeight(x,z);
      if(!bodyClear7(x,y,z))continue;
      state.pos.set(x,y,z);state.vel.set(0,0,0);break;
    }
  };
  const point=new THREE.Vector3();
  let picture=null;
  function reveal(){
    if(!picture&&state.friendMemories.painter&&n.motion?.easel){
      picture=paintPetalWind(n.motion.easel);
    }
  }
  reveal();
  let stage='',t=0,total=0,line='',guest=false,done=false;
  function near(p,far){
    return distance(p,bench)<(far?10:5.95)&&p.z>12.3&&p.x>=-76.4&&
      (far||F.preview||state.currentSkyMix<.8&&state.weatherMode!=='rain');
  }
  function phase(name,words=''){stage=name;t=0;line=words}
  function begin(){
    if(n.windVisit||!path.route(state.pos,2.12))return false;
    total=0;guest=done=false;n.windVisit=true;
    phase('approach');return true;
  }
  function seated(){return guest&&state.sittingSpot===seat}
  function available(){
    return F.active===visit&&!guest&&['hello','ask','lead','wait','settle','bench'].includes(stage)&&
      reach55(bench,2.85)&&!state.emote&&state.fishingPhase==='idle';
  }
  const action={type:'friend',label:'一起坐下等風',valid55:available,use(){
    if(!available())return;
    guest=true;state.sittingSpot=seat;state.nearestInteract=null;state.nearestAnimal=null;
    state.pos.copy(seat.position);state.vel.set(0,0,0);state.facing=yaw;
  }};
  function prompt(other){
    if(other?.npc===n)other=null;
    if((!other||other.spot===bench)&&available())return action;
    return other;
  }
  function sit(a){
    const k=a*a*(3-2*a);
    n.windSeat=k;
    path.place(front.x+(side.x-front.x)*k,front.z+(side.z-front.z)*k,
      getWalkableHeight(front.x,front.z));
  }
  function step(dt){
    total+=dt;t+=dt;
    const p=state.pos;
    if(guest&&!seated())return done?'shared':'interrupt';
    if(!guest&&(distance(p,bench)>9||total>36))return 'ignored';
    if(path.stuck>3||total>50)return 'interrupt';
    if(stage==='approach'){
      if(path.walk(1.23,dt)||distance(n,p)<1.98){
        if(distance(n,p)>3.85)return 'ignored';
        if(state.friendMemories.painter){
          n.motion.react('wave');
          phase('hello','夢夢，上次那陣風，我畫進去了。');
        }else{
          n.motion.react('talk');
          phase('ask','夢夢，陪我等一陣風好嗎？');
        }
      }
    }else if(stage==='hello'){
      path.aim(p,dt);
      if(guest){
        if(!path.route(front))return 'interrupt';
        phase('lead','今天的風，會吹向哪裡呢？');
      }else if(t>4.5)return 'shared';
    }else if(stage==='ask'){
      path.aim(p,dt);
      if(t>=3.6||guest){
        if(!path.route(front))return 'interrupt';
        phase('lead');
      }
    }else if(stage==='lead'){
      if(path.walk(1.13,dt))phase('wait');
    }else if(stage==='wait'){
      path.face(yaw,dt);
      if(t>.6)phase('settle');
    }else if(stage==='settle'){
      path.face(yaw,dt);
      sit(Math.min(1,t/.75));
      if(t>=.75)phase('bench');
    }else if(stage==='bench'){
      if(guest)phase('wind');
      else if(t>14)return 'ignored';
    }else if(stage==='wind'){
      if(t>3.1&&!done){
        done=true;
        n.motion.react('talk');
        line=state.friendMemories.painter?'這回，花瓣停在妳肩上了。':'妳看，花瓣在半空轉了個彎。';
        if(rememberFriend('painter',{scene:'petalWind'}))reveal();
      }
      if(t>7.25)return 'shared';
    }
  }
  function close(){
    line='';guest=false;
    if(distance(home,state.pos)>27||state.inHouse){reset();return}
    if(n.windSeat>0){n.windSeatStart=n.windSeat;phase('rise')}
    else homeward();
  }
  function reset(){
    n.windSeat=0;n.windVisit=false;
    path.place(home.x,home.z);
    n.group.rotation.y=n.curYaw=n.yaw;
    phase('');
  }
  function homeward(){
    if(path.route(home))phase('return');
    else phase('pause');
  }
  // The villager walks home even when the invitation has ended. No second
  // mesh or duplicate prompt; the real easel remains where it was.
  function leave(dt){
    if(!n.windVisit||F.active===visit)return;
    t+=dt;
    if(distance(home,state.pos)>27||state.inHouse){reset();return}
    if(stage==='rise'){
      sit(Math.max(0,n.windSeatStart-t/.77));
      if(!n.windSeat)homeward();
    }else if(stage==='pause'){
      if(t>1.5)homeward();
    }else if(stage==='return'){
      if(path.walk(1.15,dt)){n.windVisit=false;phase('')}
      else if(path.stuck>2)phase('pause');
    }
  }
  function caption(el){
    if(!line||!n.group.visible)return false;
    point.copy(n.group.position);point.y+=2.13;point.project(camera);
    if(Math.abs(point.z)>1||Math.abs(point.x)>1.18||point.y<-.52)return false;
    const x=Math.min(innerWidth-109,Math.max(109,(1+point.x)*innerWidth*.5));
    const y=Math.max(77,Math.min(innerHeight*.62,(1-point.y)*innerHeight*.5));
    if(el.textContent!==line)el.textContent=line;
    el.style.left=Math.round(x)+'px';el.style.top=Math.round(y)+'px';el.hidden=false;return true;
  }
  const visit={near,begin,step,seated,close,prompt,caption,leave,actor:n,previewKey:'painter',
    landing:{x:-76,z:17.65,name:'花樹遺跡長椅',look:{x:-70,z:16}},
    gust(){if(stage==='wind')petalsByBench(bench,t)},
    get phase(){return stage},get line(){return line}};
  F.register(visit);
  return visit;
})();
