'use strict';
const JellyRide=(()=>{
  let picker=null;
  const picking=()=>!!picker&&DreamMarket.open&&DreamMarket.sheet.panel.contains(picker);
  const duration=JellyMotion.duration;
  function choose(){
    const ui=DreamMarket.sheet,follow=islandFamily.status.follow;
    const ids=follow?['all','follow','solo']:['all','solo'];
    const names={all:'全家同遊',solo:'自己搭乘',follow:'和'+({mom:'媽媽',dad:'爸爸',pup:'熊熊'})[follow]};
    let party=follow&&!state.market.family.go?'follow':'all';
    ui.launch();
    ui.page('水母降落塔','兩趟都能看海、集章。選悠悠觀景，水母會慢慢飄回來。');
    const choices=ids.map(id=>{
      const b=ui.button(names[id],()=>{party=id;refresh()});
      b.classList.add('crew-choice');
      if(ids.length===2)b.classList.add('crew-pair');
      return b;
    });
    function refresh(){
      choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(ids[i]===party)));
    }
    refresh();
    function launch(drop){
      if(picker!==gentle||!picking())return;
      picker=null;ui.close();
      StarRides.begin(ride,{party,drop});
    }
    const gentle=ui.button('悠悠觀景　'+duration+' 秒',()=>launch(false),true);
    gentle.classList.add('launch-boat','jelly-launch');
    ui.button('兩段降落　'+duration+' 秒',()=>launch(true)).classList.add('launch-boat');
    picker=gentle;
  }
  const labels={board:'扣好壓桿',lift:'慢慢升空',view:'雲端觀景',drift:'乘風飄落',fall:'迎風降落',
    brake:'輕輕煞停',pause:'半空看海',low:'快到地面了',return:'回到地面',land:'打開壓桿'};
  function chime(freq){
    if(!audio.audible()||!audio.levels.effects)return;
    audio._playTone(freq,.64,'sine',.032,audio.sfxGain);
    audio._playTone(freq*1.5,.48,'sine',.014,audio.sfxGain);
  }
  function build(root){
    const model=JellyArt.build(root),cl=document.body.classList;
    function start(r){
      JellyMotion.start(r);JellyCamera.start(r);
      r.party=r.booking.party;r.together=r.party!=='solo';
      r.prevZoom=state.camZoom;state.camZoom=1;
      r.hint='平安著陸';r.switched=-1;
      cl.add('jelly-riding');
    }
    function tap(r){
      if(r.aborted||r.landing||r.t-r.switched<.35)return;
      r.sea=!r.sea;r.switched=r.t;
    }
    function pose(t,dt,r){
      if(!r)return;
      const stage=r.stage;
      JellyMotion.step(r);model.move(r.height,r.lock);
      if(!r.aborted&&stage!==r.stage){
        if(r.stage==='view')chime(783.99);
        if(r.stage==='pause')chime(659.25);
        if(r.stage==='low')chime(523.25);
      }
      if(!r.landing&&(r.aborted||r.duration-r.t<=3.6)){
        r.landing=true;r.sea=false;cl.add('jelly-landing');
      }
      r.action=r.sea?'看座艙':'看海景';
      r.readout=r.aborted?'正在返回':labels[r.stage];
    }
    function stop(r){
      model.move(0,0);ParkFamily.unseat();
      cl.remove('jelly-riding','jelly-landing');
      cancelIslandTouches();state.camZoom=r.prevZoom;
    }
    return Object.assign(model,{start,tap,pose,stop,dock:JellyMotion.dock,finishSound:()=>chime(587.33)});
  }
  const {x,y,z,gx,gz,yaw,radius,reach,top}=JellySite;
  const ride={id:'jelly',name:'水母降落塔',label:'🪼 搭乘水母降落塔',action:'看海景',
    x,y,z,gx,gz,yaw,reach,radius,top,pitch:JellyCamera.pitch,duration,choose,build,
    prepare:JellyArt.prepare,localBuild:true,staticAtRest:true,streamRadius:86,
    passport:{prize:'jellywand',island:'wishpark',yaw:JellyCamera.homeYaw,
      tip:'星願遊樂島西側。搭到塔頂可以切換海景。悠悠觀景緩緩飄下，兩段降落會在半空停一次。第一次坐完全程，送水母星光棒。'}};
  DreamMarket.registerRide(ride);
  StarRides.add(ride);
  return {ride,picking};
})();
