'use strict';
// Short conversations in the world. An invitation owns only the villager's
// walk and props. The player can move away or do something else at any time.
const ShoreFriends=(()=>{
  const F=IslandFriends,gap=F.distance,cache=new Map(),point=new THREE.Vector3();
  function craft(key,draw){
    if(!cache.has(key)){
      const mesh=villagePart614(key,draw);
      mesh.castShadow=false;cache.set(key,mesh);
    }
    return cache.get(key);
  }
  function detach(obj){obj?.parent?.remove(obj)}
  function caption(el,n,line){
    if(!line||!n.group.visible)return false;
    point.copy(n.group.position);point.y+=2.14;point.project(camera);
    if(Math.abs(point.z)>1||Math.abs(point.x)>1.16||point.y<-.5)return false;
    if(el.textContent!==line)el.textContent=line;
    const pad=Math.min(innerWidth/2,line.length*7+21);
    el.style.left=Math.round(Math.min(innerWidth-pad,Math.max(pad,(1+point.x)*innerWidth*.5)))+'px';
    el.style.top=Math.round(Math.max(75,Math.min(innerHeight*.59,(1-point.y)*innerHeight*.5)))+'px';
    el.hidden=false;return true;
  }
  function hold(item){
    const palm=typeof islandTraveller!=='undefined'&&islandTraveller.live?.palms;
    (palm||playerGroup).add(item);item.scale.setScalar(palm?1/.765:1);
    if(palm)item.position.set(0,.03,0);else item.position.set(.34,.86,.3);
  }
  function add(spec){
    const key=spec.id,n=npcs.find(a=>a.id===key),home={x:n.homeX,z:n.homeZ};
    const path=makeFriendPath(n,.51,home),origin={},p=state.pos;
    const ctx={n,path,p,item:null};
    let phase='',time=0,line='',choice,answer,pending=false,tries=0;
    function set(next,text=''){phase=next;line=text;time=0}
    function near(q,far){
      if(far)return gap(home,q)<10;
      return !phase&&(!n.outing?.direction||gap(n,home)<7.6)&&gap(q,n)<6.7&&Math.abs(q.y-n.baseY)<(spec.height||1.65)&&
        (F.preview||(!spec.when||spec.when()))&&(!spec.ready||spec.ready());
    }
    function begin(){
      // Let a walker pass the basket without walking into its carrier.
      const yaw=(state.camYaw||0)+Math.PI-.72;
      const aside=spec.walk&&{x:p.x+1.95*Math.sin(yaw),z:p.z+1.95*Math.cos(yaw)};
      if(!(aside&&gap(n,p)>2.1&&path.route(aside))&&!path.route(p,spec.stop||1.86))return false;
      origin.x=n.x;origin.z=n.z;
      ctx.memory=FriendNotes.read(key);ctx.extra={};ctx.event='';ctx.item=null;
      ctx.bite=0;ctx.casting=false;
      n.friendVisit=true;set('approach');
      if(ctx.memory)n.motion.react('wave');
      return true;
    }
    function valid(){
      return F.active===v&&phase==='offer'&&reach55(n,3,2.4)&&(!spec.ready||spec.ready());
    }
    const action={type:'friend',valid55:valid,use(alt=false){
      if(!valid()||(alt&&!action.alt))return;
      choice=spec.options[alt?1:0];ctx.event=choice[0];
      ctx.start={x:p.x,z:p.z};
      state.facing=Math.atan2(n.x-p.x,n.z-p.z);
      if(spec.start?.(ctx)===false){ctx.event='';return}
      pending=true;set('share',choice[2]);answer=choice[3];
      state.nearestInteract=null;n.motion.react('talk');
    }};
    function finish(){
      if(!pending)return;
      pending=false;spec.stopPlay?.(ctx);detach(ctx.item);ctx.item=null;
    }
    function step(dt){
      time+=dt;
      const d=gap(n,p);
      if(phase==='approach'){
        if(d>8||time>9||path.stuck>.65)return 'ignored';
        if((spec.walk||d>1.64)&&!path.walk(spec.speed||1.27,dt))return;
        if(!reach55(n,3,2.4))return 'ignored';
        path.aim(p,dt);n.motion.react(ctx.memory?'thanks':'talk');
        action.label=spec.options[0][1];action.alt=spec.options[1]?.[1]||'';
        set('offer',spec.invite(ctx.memory,FriendNotes.favorite));
      }else if(phase==='offer'){
        path.aim(p,dt);
        if(time>10||d>3.4)return 'ignored';
      }else if(phase==='share'){
        if(d>(spec.walk?5.4:3.2)||!spec.walk&&gap(p,ctx.start)>.85||time>26)return 'interrupt';
        const result=spec.play(ctx,time,dt);
        if(result==='cancel')return 'interrupt';
        if(result!==true)return;
        finish();n.motion.react('thanks');
        FriendNotes.share(key,ctx.event,null,ctx.extra);
        set('remember',typeof answer==='function'?answer(ctx):answer);
      }else if(phase==='remember'){
        path.aim(p,dt);if(time>3.6||d>3.6)return 'shared';
      }
    }
    function homeward(){set(path.route(origin)?'return':'pause')}
    function close(){
      finish();tries=0;homeward();F.after(v);
    }
    function leave(dt){
      time+=dt;
      if(gap(p,home)>26||state.inHouse)path.place(origin.x,origin.z);
      else if(phase==='pause'){
        if(time<=1.4)return false;
        if(++tries<3){homeward();return false}
        // New furniture can occupy the original spot. Let normal patrol take over.
      }else if(!path.walk(1.24,dt)){
        if(path.stuck>1)set('pause');
        return false;
      }
      n.friendVisit=false;set('');return true;
    }
    const v={key,actor:n,landing:{x:spec.at[0],z:spec.at[1],name:n.name,yaw:spec.yaw},
      // An opt-in rehearsal can begin during a scheduled trip. Before the
      // camera arrives, stage that actor at their usual stop if still clear.
      previewStart(){
        if(!phase&&n.outing?.direction&&gap(n,home)>3.5&&path.route(home))path.place(home.x,home.z);
      },
      area:q=>Math.abs(q.x-home.x)<13&&Math.abs(q.z-home.z)<13,rank:q=>gap(q,n)-.4,
      near,begin,step,close,leave,caption:el=>caption(el,n,line),
      prompt:other=>phase==='offer'&&valid()?action:phase==='share'?null:other,
      get line(){return line},get phase(){return phase},get casting(){return ctx.casting},
      get carrying(){return !!ctx.item},get bite(){return ctx.bite}};
    F.register(v);
    return v;
  }
  add({id:'grandpa',at:[10,20.5],when:()=>state.currentSkyMix<.79&&state.weatherMode!=='rain',
    invite:(m,f)=>m?.event==='sea'?'你說喜歡海。今天是橘子色的。':m?'你喜歡的那盞燈，快亮了。':
      f?'常看你去'+f+'。陪我看看這裡？':'陪我看落日吧。你喜歡看哪邊？',
    options:[['sea','我喜歡看海','嗯，等海面亮起來。','那一片金色，像不像魚群？'],
      ['light','我喜歡看燈','跟我看塔尖。','那盞燈啊，我也看不膩。']],
    play({path,n,p,event},t,dt){
      const light=event==='light',a=light?Math.atan2(22-p.x,-44-p.z):Math.atan2(-.3,-1);
      path.face(light?Math.atan2(22-n.x,-44-n.z):a,dt);
      state.facing=wrapAngle(state.facing+wrapAngle(a-state.facing)*(1-Math.exp(-dt*4)));
      return t>3.9;
    }});
  add({id:'teahost',at:[-12,163.5],stop:2.09,speed:1.04,
    invite:m=>m?.event==='tea'?'上回那壺茶，今天多放了點花。':m?'你嚐過的桂花糕，又蒸好啦。':'剛好蒸了一籠，要不要嚐嚐？',
    options:[['cake','嚐桂花糕','小口咬，裡頭還燙。','沾到一點花瓣啦。'],
      ['tea','喝口茶','先吹一吹。','慢慢來，茶壺還暖著。']],
    start(c){
      c.item=craft(c.event,(oval,turned)=>{
        if(c.event==='tea'){
          turned(0x78b8b6,[[0,0],[.044,0],[.073,.082],[.073,.091],[.06,.091],[.055,.067],[0,.067]]);
          turned(0xffdeb0,[[.073,.082],[.074,.088],[.06,.091]]);
          oval(0xb56c2e,0,.082,0,.064,.006,.064);
        }else{
          oval(0x62946b,0,0,0,.108,.018,.067,.06,.22);
          for(let i=0;i<6;i++)oval(0xffdda0,.04*Math.sin(i*1.047),.04,.04*Math.cos(i*1.047),.039,.038,.039);
          oval(0xd78a3a,0,.069,0,.026,.014,.026);
        }
      });
      hold(c.item);
    },
    play(c,t,dt){
      c.path.aim(c.p,dt);
      c.bite=Math.sin(Math.PI*Math.max(0,Math.min(1,(t-.55)/2.05)));
      c.item.rotation.x=c.event==='tea'?-.43*c.bite:0;
      if(c.event==='cake'&&t>1.65)c.item.scale.multiplyScalar(Math.exp(-dt*3.6));
      return t>2.82;
    }});
  return {add,hold,craft,detach};
})();
