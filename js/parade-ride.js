'use strict';
// The audience stays beside the promenade. Reuse ride input ownership and
// end-of-outing saves, with standing anchors instead of ride restraints.
const NightParade=(()=>{
  const {x,y,z,gx,gz,yaw,reach,duration}=ParadeRoute;
  const {sin,cos,tau,at,art,cream,gold}=TideArt;
  const {star,ink,teal}=WishArt;
  let picker;
  const picking=()=>!!picker&&DreamMarket.open&&DreamMarket.sheet.panel.contains(picker);
  function choose(){
    const ui=DreamMarket.sheet,follow=islandFamily.status.follow;
    let party=follow&&!state.market.family.go?'follow':'all';
    const ids=follow?['all','follow','solo']:['all','solo'];
    const names={all:'全家同遊',follow:'和'+({pup:'熊熊',dad:'爸爸',mom:'媽媽'})[follow],solo:'自己看'};
    ui.launch();
    ui.page('夜間遊行','現在就能入夜。和花車上的朋友揮揮手，最後一起看煙火。');
    const choices=ids.map(id=>{
      const b=ui.button(names[id],()=>{party=id;select()});
      b.classList.add('crew-choice');if(!follow)b.classList.add('crew-pair');
      return b;
    });
    function select(){
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(ids[j]===party)));
    }
    select();
    const start=ui.button('看遊行　'+duration+' 秒',()=>{
      if(picker!==start||!picking())return;
      picker=null;ui.close();StarRides.begin(ride,{party});
    },true);
    start.classList.add('launch-boat','parade-launch');
    picker=start;
  }
  function marker(p){
    const disk=(c,r,h)=>p.tube(c,0,h-.045,0,r,.09,r,48);
    disk(gold,.872,.034);disk(ink,.812,.04);disk(teal,.525,.044);
    star(p,cream,0,.047,0,.429,0,true);
    star(p,gold,0,.05,0,.282,0,true);
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      star(p,i%2?0xffbc94:cream,.671*sin(a),.045,.671*cos(a),i%2?.069:.105,a,true);
    }
    for(const d of [-1,1]){
      star(p,gold,.22*d,.037,-1.23,.115,0,true);
      star(p,ink,.36*d,.036,-1.56,.073,0,true);
    }
  }
  function build(root){
    const tile=at(root,art('parade-inlay',marker),gx-x,0,gz-z,yaw);
    tile.castShadow=false;
    const seats=ParadeView.spots(root);
    // Leave only the enamel inlay in the world on first approach too.
    const stage=new THREE.Group(),model=ParadeArt.build(stage);
    const actors=ParadeGuests.build(model),lights=ParadeLights.build(stage);
    // Isolate the light strings and wheels from lamps elsewhere on the
    // island. A soft dismissal must not fade the bridge or a market stall.
    const shared=new Map(),fade=new Set();
    for(const {obj} of model.carts)obj.traverse(o=>{
      if(!o.isMesh)return;
      if(o.name==='star-tide-parade-wheels'||o.name.startsWith('star-tide-parade-bulbs')){
        if(!shared.has(o.material))shared.set(o.material,o.material.clone());
        o.material=shared.get(o.material);
        if(o.name!=='star-tide-parade-wheels')o.material.emissiveIntensity=1.12;
      }
      fade.add(o.material);
    });
    const cl=document.body.classList;
    function opacity(a){
      for(const m of fade){m.opacity=a;m.transparent=a<1}
      lights.mesh.material.opacity=.98*a;
    }
    function start(r){
      r.prevZoom=state.camZoom;state.camZoom=1;
      state.sittingSpot.parade=true;
      r.party=r.booking.party;r.together=r.party!=='solo';r.pan=r.lift=0;
      r.hint='今晚的煙火真漂亮。';
      actors.start(r);lights.start();opacity(0);root.add(stage);
      cl.add('parade-riding');
    }
    function tap(r){
      if(r.aborted||r.landing)return;
      if(r.t<31.1)actors.tap(r);
      else if(lights.tap(r)){state.emote='wave';state.emoteTimer=1.32;r.waveAt=r.t}
    }
    function dock(r){
      if(r.aborted)return;
      r.aborted=true;
      r.duration=Math.min(r.duration,r.t+1.6);
      r.readout='離開觀賞區';
      cl.add('parade-landing');
    }
    function pose(t,dt,r){
      if(!r)return;
      const left=r.duration-r.t,smooth=THREE.MathUtils.smoothstep;
      const level=smooth(r.t,0,1.12)*smooth(left,.36,r.aborted?1.6:2.35);
      if(level<1||lights.mesh.material.opacity<.98)opacity(level);
      stage.visible=level>0;
      if(!stage.visible)return;
      model.move(r.t);actors.pose(r,dt);
      if(r.aborted)r.readout='離開觀賞區';
      else{
        lights.pose(r,dt);
        if(!r.landing&&r.t>=41.8){r.landing=true;cl.add('parade-landing')}
      }
    }
    function stop(r){
      root.remove(stage);stage.visible=true;opacity(1);
      lights.stop();actors.stop();ParkFamily.unseat();
      state.camZoom=r.prevZoom;
      cancelIslandTouches();cl.remove('parade-riding','parade-landing');
    }
    return {start,tap,dock,pose,stop,seats,stage,finishSound:()=>ParadeLights.bell(523)};
  }
  const ride={id:'parade',name:'夜間遊行',label:'🌙 看夜間遊行',action:'揮揮手',
    x,y,z,gx,gz,yaw,reach,duration,pitch:ParadeView.pitch,choose,build,
    localBuild:true,streamRadius:33,staticAtRest:true,prepare:()=>ParadeGuests.ready()&&ParadeArt.prepare(),
    passport:{prize:'fireband',island:'wishpark',yaw,destination:'前往觀賞區',
      tip:'星願遊樂島東北側的星星地磚。隨時都能開場，謝幕後會恢復原本天色。第一次看完全程，送星夜煙火髮箍。'}};
  DreamMarket.registerRide(ride);StarRides.add(ride);
  return {ride,picking};
})();
