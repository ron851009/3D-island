'use strict';
const DolphinRide=(()=>{
  const {x,y,z,gx,gz,water,radius}=DolphinBay;
  const {sin,cos}=Math;
  const {clamp}=THREE.MathUtils;
  function prepare(){return DolphinBay.prepare()&&DolphinBoats.prepare()}
  const duration=45;
  const prize='海豚泡泡髮夾';
  let picker;
  const picking=()=>!!picker&&DreamMarket.open&&DreamMarket.sheet.panel.contains(picker);
  function choose(){
    const ui=DreamMarket.sheet,follow=islandFamily.status.follow;
    const ids=follow?['all','follow','solo']:['all','solo'];
    const companion=({dad:'爸爸',mom:'媽媽',pup:'熊熊'})[follow];
    const names={all:'全家同遊',solo:'自己搭乘',follow:'和'+companion};
    let party=follow&&!state.market.family.go?'follow':'all';
    ui.launch();
    const best=state.market.stamps.dolphin;
    ui.page('海豚碰碰船','左手滑動轉向，右手按住加速。開藍船碰星星！'+
      (best?'最高紀錄 '+best.score+' 顆星。':'完成挑戰送'+prize+'。'));
    const buttons=ids.map(id=>{
      const b=ui.button(names[id],()=>{party=id;refresh()});
      b.classList.add('crew-choice');
      if(ids.length===2)b.classList.add('crew-pair');
      return b;
    });
    function refresh(){
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(ids[i]===party)));
    }
    refresh();
    function launch(challenge){
      if(!picking())return;
      ui.close();picker=null;
      StarRides.begin(ride,{party,challenge});
    }
    picker=ui.button('自由遊玩',()=>launch(false));
    picker.classList.add('launch-boat');
    ui.button('★ 星星挑戰　'+duration+' 秒',()=>launch(true),true).classList.add('launch-boat');
  }
  function build(root){
    const pool=DolphinBay.build(root),{boats,seats}=DolphinBoats.build(root);
    const idle=DolphinMotion.fleet(),spray=dolphinSpray(root),tokens=dolphinStars(root);
    const note=()=>{if(audio.audible()&&audio.levels.effects){
      audio._playTone(659,.31,'sine',.038,audio.sfxGain);
      audio._playTone(988,.56,'sine',.034,audio.sfxGain);
    }};
    function place(fleet,t){
      for(let i=0;i<boats.length;i++){
        const b=fleet[i],pod=boats[i];
        pod.position.set(b.x,water+.023*sin(2.55*t+i*2.1),b.z);
        pod.rotation.set(.017*sin(2.11*t+i),b.yaw,b.bank+.012*sin(2.36*t+i*3),'YXZ');
      }
    }
    function start(run){
      run.fleet=DolphinMotion.fleet();
      spray.start(run);
      run.prevZoom=state.camZoom;state.camZoom=1;
      run.challenge=!!run.booking.challenge;
      run.duration=run.challenge?duration:Infinity;
      run.party=run.booking.party;
      if(run.challenge){
        tokens.start(run);
        state.camPitch=.94;
        run.best=state.market.stamps.dolphin?.score||0;
      }
      run.together=run.party!=='solo';
      const follow=islandFamily.status.follow;
      run.drivers=[true,...['dad','mom'].map(id=>run.party==='all'||run.party==='follow'&&follow===id)];
      run.focus=new THREE.Vector3(x,y+water+.51,z);
      run.readout='左手滑動轉向';
      document.body.classList.add('dolphin-riding');
    }
    function stop(run){
      spray.clear();tokens.clear();
      ParkFamily.unseat();
      document.body.classList.remove('dolphin-riding');
      cancelIslandTouches();state.camZoom=run.prevZoom;
      place(idle,ride.clock);
    }
    function pose(t,dt,run,move,boost){
      pool.wave(t);
      if(run){
        DolphinMotion.pilot(run);
        DolphinMotion.step(run,dt,move,boost);
        spray.update(run,dt);
        run.action=boost?'加速中':'按住加速';
        if(run.challenge){
          tokens.tick(run);
          const left=Math.ceil(duration-run.t);
          run.readout=left+' 秒　★ '+run.score+(run.t-run.lastStar<.45?'　+1':'');
          run.hint=run.score+' 顆星'+(run.score>run.best?' · 新紀錄！':'');
        }else run.readout=run.t<3?'左手滑動轉向':'🐬 自由遊玩';
      }
      place(run?.fleet||idle,t);
    }
    return {pose,start,stop,seats,boats,tokens,finishSound:note};
  }
  const ride={id:'dolphin',name:'海豚碰碰船',label:'🐬 搭乘海豚碰碰船',action:'按住加速',
    x,y,z,gx,gz,reach:3.36,radius,top:y+3.36,yaw:0,pitch:.65,duration:Infinity,
    choose,build,prepare,localBuild:true,streamRadius:72,
    passport:{prize:'dolphinpin',stars:true,island:'wishpark',yaw:.69,
      tip:'自由遊玩不限時。星星挑戰限時 '+duration+' 秒，開藍船碰星星。首次玩完挑戰就能集章並獲得'+prize+'。'}};
  DreamMarket.registerRide(ride);
  StarRides.add(ride);
  // The orbit is independent of heading. Screen-up always drives away
  // from the lens, even after the player rotates the camera.
  const preview=new THREE.Vector3();
  function view(run,cam,dt){
    if(!run){
      const tall=cam.aspect<1;
      const d=tall?Math.max(4.2,2.36/cam.aspect):Math.max(3.05,4.22/cam.aspect);
      const side=tall?0:Math.min(.48,.208*cam.aspect)*d;
      cam.position.set(x+.27*d,y+1.15+.56*d,z+3.54-d);
      preview.set(x-side,y+(tall?-.24:.95),z+3.54-.27*side);
      cam.lookAt(preview);
      return preview;
    }
    const b=run.fleet[0],yaw=state.camYaw,d=run.challenge?11.35:7.35;
    const pitch=state.camPitch=clamp(state.camPitch,run.challenge?.76:.22,1.27);
    const zoom=state.camZoom;
    const pull=run.challenge?0:clamp(.54+.46*(zoom-1),.38,.96),focus=run.focus;
    const k=run.t<=dt?1:1-Math.exp(-dt*6);
    focus.x+=(x+b.x*pull-focus.x)*k;
    focus.z+=(z+b.z*pull-focus.z)*k;
    focus.y=y+water+.51;
    cam.position.set(focus.x+d*cos(pitch)*sin(yaw),focus.y+d*sin(pitch),focus.z+d*cos(pitch)*cos(yaw));
    cam.lookAt(focus);
    return focus;
  }
  function zoom(aspect,run){
    if(!run)return 1;
    if(run.challenge)return Math.min(1,state.camZoom)*Math.min(1,aspect*.985);
    return state.camZoom*Math.min(1,aspect*1.35);
  }
  return {ride,view,zoom,picking};
})();
