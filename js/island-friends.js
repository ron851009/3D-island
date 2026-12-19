'use strict';
// A single invitation in the world. Short waits are opt-in on the preview
// domain only. Foreground play time, never a date or an offline clock.
const IslandFriends=window.IslandFriends=(()=>{
  const host=location.hostname;
  const preview=(/^(?:[a-z0-9-]+\.)?3d-island-27b\.pages\.dev$/.test(host)&&
    !host.startsWith('main.')||host==='localhost'||host==='127.0.0.1')&&
    new URLSearchParams(location.search).get('friends')==='1';
  const catLanding=preview&&new URLSearchParams(location.search).get('spot')==='cat';
  const turns=[],leaving=new Set();
  const spot=preview?new URLSearchParams(location.search).get('spot'):'';
  let focus=null,play=0,observe=0;
  // Keep the original links. Rehearsals only choose an arrival and shorten waits.
  function start(){
    if(!preview||!spot)return;
    const v=turns.find(s=>(s.previewKey||s.key)===spot&&s.landing);
    if(!v)return;
    const {x,z,name,look}=v.landing;
    v.previewStart?.();
    teleportToSpot(name,x,z);
    const p=state.pos,q=look||v.actor;
    state.camYaw=v.landing.yaw??Math.atan2(p.x-q.x,p.z-q.z)+.26;
    state.camPitch=.225;state.facing=state.camYaw+Math.PI;focus=v;
  }
  const ruins=p=>Math.abs(p.x+76)<=18&&Math.abs(p.z-12)<=18&&Math.abs(p.y-10.2)<=2.2;
  function within(v,p){return v.area?v.area(p):ruins(p)}
  function openZone(v,p){
    if(focus&&focus!==v||v===last)return false;
    if(!within(v,p))return false;
    if(!preview&&v.key&&play<35&&!state.friendMemories.painter&&!state.friendMemories.dialCat&&
       !Object.keys(state.friendNotes?.friends||{}).length)return false;
    return v.near(p,false);
  }
  let active=null, last=null, candidate=null, still=0, delay=0, scan=0, quiet=false;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  function busy(){
    return document.hidden||isVistaBarBlockedByUI()||vistaPanel.classList.contains('open')||menuDropdownEl.classList.contains('open')||
      emotePopover.classList.contains('open')||DreamMarket.open||islandFete.active||
      islandFamily.busy||ParkFamily.posing||!!islandDay.guest||
      (state.fishingPhase!=='idle'&&!(state.fishingPhase==='together'&&active?.casting))||
      state.whisperTimer>0||state.emote||window.islandGear?.active;
  }
  function reset(){candidate=null;still=0;scan=0}
  function end(outcome){
    reset();
    if(!active)return;
    const old=active;
    active=null;last=old;
    const declined=outcome==='ignored';
    delay=preview?1.2:300+300*Math.random()+(quiet&&declined?240:0);
    if(outcome!=='interrupt')quiet=declined;
    IslandFriends.keepsake?.clear();
    old.close(outcome);
  }
  function travel(){
    end('interrupt'); last=null;focus=null;
    if(preview)delay=0;
  }
  function tick(dt){
    if(!state.started||dt<=0||document.hidden)return;
    const p=state.pos;
    play+=dt;
    if(delay>0)delay-=dt;
    if(leaving.size)for(const v of leaving)if(v.leave(dt))leaving.delete(v);
    if(active){
      if(state.inHouse||!within(active,p)||(!active.seated?.()&&(!free55()||state.inWater))||busy()){
        end('interrupt');return;
      }
      IslandFriends.keepsake?.tick(dt);
      const done=active.step(dt);
      if(done)end(done);
      return;
    }
    scan+=dt;
    if(scan<.16)return;
    const delta=Math.min(scan,.22);scan=0;
    if(last&&(!within(last,p)||!last.near(p,true)))last=null;
    if(focus&&!within(focus,p))focus=null;
    if(state.inHouse||state.inWater||!state.grounded||!free55()){
      reset();return;
    }
    observe+=delta;
    if(observe>=.85&&typeof FriendNotes!=='undefined'&&typeof ISLAND_STAMPS!=='undefined'){
      if(!busy())FriendNotes.linger(observe,p);
      observe=0;
    }
    if(delay>0||Math.hypot(state.vel.x,state.vel.z)>.65){reset();return}
    let best=Infinity,next;
    for(const v of turns){
      if(!openZone(v,p))continue;
      const score=v.rank?v.rank(p):0;
      if(score<best){next=v;best=score}
    }
    if(!next||busy()){reset();return}
    if(next!==candidate){candidate=next;still=0}
    still+=delta;
    if(still<(preview?1.15:2.45))return;
    reset();
    if(next.begin()){active=next;leaving.delete(next)}
    else delay=1;
  }
  return {tick,travel,start,after(v){leaving.add(v)},register(v){turns.push(v)},distance,preview,catLanding,
    waitingFor(v){return preview&&focus===v&&!active&&last!==v},
    awaitingActor(n){return preview&&focus?.actor===n&&!active&&last!==focus},
    get active(){return active}};
})();
