'use strict';
const PirateRide=(()=>{
  const {x,y,z,gx,gz,yaw}=PirateSite;
  const {duration}=PirateMotion;
  let picker=null;
  const picking=()=>!!picker&&DreamMarket.open&&DreamMarket.sheet.panel.contains(picker);
  function choose(){
    const ui=DreamMarket.sheet,follow=islandFamily.status.follow;
    const ids=follow?['all','follow','solo']:['all','solo'];
    const names={all:'全家同遊',follow:'和'+({dad:'爸爸',mom:'媽媽',pup:'熊熊'})[follow],solo:'自己搭乘'};
    let party=follow&&!state.market.family.go?'follow':'all';
    ui.launch();
    ui.page('星空海盜船','不按也會輕輕擺。按住擺高，放開就會慢慢降下來。');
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
    const start=ui.button('出航　'+duration+' 秒',()=>{
      if(picker!==start||!picking())return;
      picker=null;ui.close();
      StarRides.begin(ride,{party});
    },true);
    start.classList.add('launch-boat');picker=start;
  }
  function bell(hz){
    if(!audio.audible()||!audio.levels.effects)return;
    audio._playTone(hz,.62,'sine',.032,audio.sfxGain);
    audio._playTone(hz*1.5,.41,'sine',.011,audio.sfxGain);
  }
  function build(root){
    const model=PirateArt.build(root),body=document.body;
    function start(run){
      PirateMotion.start(run);
      run.party=run.booking.party;
      run.together=run.party!=='solo';
      run.prevZoom=state.camZoom;state.camZoom=1;
      run.nextBell=2.5*Math.PI;
      run.hint='平安靠岸';
      body.classList.add('pirate-riding');
    }
    function stop(run){
      model.move(0,0);
      ParkFamily.unseat();
      body.classList.remove('pirate-riding','pirate-landing');
      cancelIslandTouches();state.camZoom=run.prevZoom;
    }
    function pose(t,dt,run,move,held){
      if(!run)return;
      PirateMotion.step(run,dt,held);
      model.move(run.angle,run.lock);
      if(run.returning&&!run.landing){
        run.landing=true;
        body.classList.add('pirate-landing');
      }
      if(!run.returning&&run.phase>=run.nextBell){
        if(Math.abs(run.angle)>.19)bell(run.angle<0?659.25:523.25);
        run.nextBell+=3*Math.PI;
      }
      run.readout=run.returning?'慢慢靠岸':run.t<1.45?'壓桿放下中':Math.abs(run.angle)>.55?'掠過星光':'星空海盜船';
      run.action=held?'放開降低':'按住擺高';
    }
    return Object.assign(model,{pose,start,stop,dock:PirateMotion.dock,finishSound:()=>bell(783.99)});
  }
  const ride={id:'pirate',name:'星空海盜船',label:'⛵ 搭乘星空海盜船',action:'按住擺高',
    x,y,z,gx,gz,yaw,pitch:.166,reach:2.36,duration,choose,build,prepare:PirateArt.prepare,
    localBuild:true,staticAtRest:true,streamRadius:72,
    passport:{prize:'starpin',island:'wishpark',yaw,
      tip:'星願遊樂島北側。按住擺高，放開降低，也可以只看風景。第一次坐完 30 秒，送星帆船髮夾。'}};
  DreamMarket.registerRide(ride);
  PirateSite.reserve();
  StarRides.add(ride);
  return {ride,picking};
})();
