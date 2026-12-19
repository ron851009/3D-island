'use strict';
// A single invitation in the world. Short waits are opt-in on the preview
// domain only. Foreground play time, never a date or an offline clock.
const IslandFriends=window.IslandFriends=(()=>{
  const host=location.hostname;
  const preview=(/^(?:[a-z0-9-]+\.)?3d-island-27b\.pages\.dev$/.test(host)&&
    !host.startsWith('main.')||host==='localhost'||host==='127.0.0.1')&&
    new URLSearchParams(location.search).get('friends')==='1';
  const catLanding=preview&&new URLSearchParams(location.search).get('spot')==='cat';
  const turns=[];
  let active=null, last=null, candidate=null, still=0, delay=0, scan=0, quiet=false;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  function busy(){
    return document.hidden||isVistaBarBlockedByUI()||vistaPanel.classList.contains('open')||menuDropdownEl.classList.contains('open')||
      emotePopover.classList.contains('open')||DreamMarket.open||islandFete.active||
      islandFamily.busy||ParkFamily.posing||!!islandDay.guest||state.fishingPhase!=='idle'||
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
    old.close(outcome);
  }
  function travel(){
    end('interrupt'); last=null;
    if(preview)delay=0;
  }
  function tick(dt){
    if(!state.started||dt<=0||document.hidden)return;
    const p=state.pos;
    if(delay>0)delay-=dt;
    if(Math.abs(p.x+76)>18||Math.abs(p.z-12)>18||Math.abs(p.y-10.2)>2.2||state.inHouse){
      if(active||candidate)end('interrupt');
      last=null;
      return;
    }
    if(active){
      if((!active.seated?.()&&(!free55()||state.inWater))||busy()){
        end('interrupt');return;
      }
      const done=active.step(dt);
      if(done)end(done);
      return;
    }
    scan+=dt;
    if(scan<.16)return;
    const delta=Math.min(scan,.22);scan=0;
    if(last&&!last.near(p,true))last=null;
    if(delay>0||!state.grounded||state.inWater||!free55()||
       Math.hypot(state.vel.x,state.vel.z)>.65||busy()){
      reset();return;
    }
    const next=turns.find(v=>v!==last&&v.near(p,false));
    if(next!==candidate){candidate=next;still=0}
    if(!next)return;
    still+=delta;
    if(still<(preview?1.15:2.45))return;
    reset();
    if(next.begin())active=next;
    else delay=1;
  }
  return {tick,travel,register(v){turns.push(v)},distance,preview,catLanding,
    get active(){return active}};
})();
