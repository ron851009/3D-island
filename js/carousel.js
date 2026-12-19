'use strict';
// A single lap of the music box. The mount returns to the same
// boarding point regardless of frame cadence or the animal selected.
const Carousel=(()=>{
  const {tau,sin,cos}=TideArt;
  const {gate,x,y,z,gx,gz,orbit,radius}=CarouselArt;
  const names=['星羽獨角獸','桃花小兔','浪花飛鯨'];
  const icons=['🦄','🐰','🐳'];
  const duration=25,wait=1,turn=duration-2*wait,ramp=2.4;
  const smooth=THREE.MathUtils.smoothstep;
  const clamp=THREE.MathUtils.clamp;
  let picker=null;
  function phase(t){
    const u=clamp(t-wait,0,turn);
    if(u<ramp)return u*u/(2*ramp*(turn-ramp));
    if(u>turn-ramp)return 1-(turn-u)**2/(2*ramp*(turn-ramp));
    return (u-ramp/2)/(turn-ramp);
  }
  const picking=()=>!!picker&&DreamMarket.open&&DreamMarket.sheet.panel.contains(picker.start);
  function choose(){
    const sheet=DreamMarket.sheet,follow=islandFamily.status.follow;
    const together=state.market.family.go?'all':follow?'follow':'solo';
    const options=follow?['solo','follow','all']:['solo','all'];
    const companion=({dad:'爸爸',mom:'媽媽',pup:'熊熊'})[follow];
    const label={follow:'和'+companion,all:'全家共乘',solo:'自己搭乘'};
    sheet.launch();sheet.page('夢幻旋轉木馬','選好坐騎和旅伴，看到「★ 敲星鈴」時輕點，一圈能收集三顆星。');
    const p=picker={index:0,party:together};
    const choices=names.map((name,i)=>{
      const b=sheet.button(icons[i]+'\n'+name,()=>{
        p.index=i;ride.model.preview(i);refresh();
      });
      b.classList.add('mount-choice');
      return b;
    });
    const party=options.map(id=>{
      const b=sheet.button(label[id],()=>{p.party=id;refresh()});
      b.classList.add('mount-party');
      if(options.length===2)b.classList.add('mount-pair');
      return b;
    });
    p.start=sheet.button('出發',()=>{
      if(!picking()||picker!==p)return;
      sheet.close();picker=null;
      StarRides.begin(ride,{index:p.index,party:p.party});
    },true);
    p.start.classList.add('mount-go');
    function refresh(){
      choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===p.index)));
      party.forEach((b,i)=>b.setAttribute('aria-pressed',String(p.party===options[i])));
      p.start.textContent='搭上'+names[p.index];
    }
    refresh();ride.model.preview(0);
  }
  function build(root){
    const model=CarouselArt.build(root);
    function preview(i){
      model.select(i);model.move(-i*tau/6,0);model.holder.visible=false;
    }
    function start(run){
      const {index,party}=run.booking;
      run.index=index;run.party=party;run.together=party!=='solo';
      run.prevZoom=state.camZoom;state.camZoom=1;
      run.angle=run.drag=run.tilt=run.stars=0;
      run.chime=run.lastNote=-2;
      model.select(index);model.move(-index*tau/6,0);
      model.holder.visible=party==='all'||party==='follow'&&islandFamily.status.follow==='pup';
    }
    function stop(run){
      state.camZoom=run.prevZoom;
      if(typeof ParkFamily!=='undefined')ParkFamily.unseat();
      preview(0);
    }
    function cue(t){
      return t>=3&&t<7?1:t>=10&&t<14?2:t>=17&&t<21?4:0;
    }
    function tap(run){
      if(run.t-run.lastNote<.39)return;
      run.lastNote=run.t;
      const mark=cue(run.t);
      if(mark&&!(run.stars&mark)){
        run.stars|=mark;run.chime=run.t;run.score++;
      }
      if(audio.audible()&&audio.levels.effects){
        const f=[523.25,659.26,783.99,1046.5][run.score];
        audio._playTone(f,.43,'sine',.048,audio.sfxGain);
        audio._playTone(f*2,.21,'sine',.013,audio.sfxGain);
      }
    }
    function pose(clock,dt,run){
      const t=run?.t||0;
      const flash=run?Math.max(0,1-(t-run.chime)/.89):0;
      model.bulbs.material.emissiveIntensity=.13+state.currentSkyMix*1.2+flash*2.05;
      if(!run){
        if(model.rotor.rotation.y!==gate&&!picking())preview(0);
        return;
      }
      run.angle=phase(t)*tau;
      const lift=smooth(t,wait,3)*(1-smooth(t,duration-3,duration-wait));
      model.move(run.angle-run.index*tau/6,lift);
      const mark=cue(t),ready=mark&&!(run.stars&mark);
      run.action=flash?'★ 叮咚！':ready?'★ 敲星鈴':'搖鈴';
      run.hint=(t<2?names[run.index]:t>23?'回到月台':'星鈴')+'　★ '+run.score+'/3';
    }
    preview(0);
    return Object.assign(model,{start,stop,tap,pose,preview});
  }
  const ride={id:'carousel',name:'夢幻旋轉木馬',label:'🎠 搭乘夢幻旋轉木馬',action:'搖鈴',
    x,y,z,gx,gz,reach:3.85,radius,top:y+8.95,yaw:gate,pitch:.132,duration,
    choose,build,prepare:CarouselArt.prepare,localBuild:true,streamRadius:76,
    passport:{prize:'unicornband',stars:true,island:'wishpark',yaw:1.074,
      tip:'選坐騎和同行家人，繞一圈就能獲得星羽獨角獸髮箍。看見「★ 敲星鈴」時輕點，每趟最多三顆星。'}};
  DreamMarket.registerRide(ride);
  StarRides.add(ride);

  const focus=new THREE.Vector3();
  function view(run,cam,dt){
    const portrait=cam.aspect<1;
    if(!run){
      // Put the mount in the open part of the screen beside the chooser.
      const d=portrait?Math.max(4.86,2.29/cam.aspect):Math.max(2.92,4.65/cam.aspect);
      const side=portrait?0:d*Math.min(.47,cam.aspect*.204);
      const aim=portrait?.49:1.616;
      cam.position.set(x+(orbit+d)*sin(gate),y+2.18,z+(orbit+d)*cos(gate));
      focus.set(x+orbit*sin(gate)+side*cos(gate),y+aim,z+orbit*cos(gate)-side*sin(gate));
    }else{
      const k=1-Math.exp(-9*dt),yaw=gate+run.angle;
      state.camYaw=gate+clamp(state.camYaw-gate,-.77,.77);
      state.camPitch=ride.pitch+clamp(state.camPitch-ride.pitch,-.25,.43);
      run.drag+=(state.camYaw-gate-run.drag)*k;
      run.tilt+=(state.camPitch-ride.pitch-run.tilt)*k;
      const pitch=ride.pitch+run.tilt;
      // Frame the rider without following every rise of the saddle. This
      // view always remains outside the turning poles with a level horizon.
      const wide=run.party==='all'||run.party==='follow'&&islandFamily.status.follow!=='pup';
      const d=portrait?(wide?6.24:6.08):wide?Math.max(4.62,6.87/cam.aspect):3.43;
      const h=d*cos(pitch);
      focus.set(x+orbit*sin(yaw),y+(portrait&&wide?2.69:2.11),z+orbit*cos(yaw));
      const az=yaw+run.drag;
      cam.position.set(focus.x+h*sin(az),focus.y+d*sin(pitch),focus.z+h*cos(az));
    }
    cam.lookAt(focus);
    return focus;
  }
  function zoom(aspect,run=StarRides.active){
    if(picking())return 1;
    if(aspect<1 && run?.ride===ride && (run.party==='all'||run.party==='follow'&&islandFamily.status.follow!=='pup'))
      return Math.min(1,aspect*1.125)*state.camZoom;
    return state.camZoom;
  }
  return {phase,ride,view,picking,zoom};
})();
