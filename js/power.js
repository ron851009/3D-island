'use strict';
// One RAF loop. Do not rescale the drawing buffer or make physics depend on
// a frame counter. The island clock stops during a page lifecycle suspension.
const islandPower=(()=>{
  const button=document.getElementById('power-btn');
  const mobile=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
  const key='island-power-v1', period=1000/30;
  const modes=['auto','cool','native'];
  const titles=['自動','省電','原速'],icons=['🌿','🔋','⚡'];
  const tips=[mobile?'自動節能 · 靜止 4 秒後以 30 FPS 顯示，操作即恢復原速':'自動節能 · 電腦保留原速',
    '省電 · 遊戲上限 30 FPS，畫質不變','原速 · 依裝置更新率顯示'];
  let index=0,lastAction=-Infinity,deadline=0,away=false,paused=false,wasStarted=false;
  try{index=Math.max(0,modes.indexOf(trialStorage.getItem(key)))}catch{}
  // Finger movement wakes automatic mode. It must not defeat the explicit
  // 30 fps setting during a drag or pinch.
  function wake(){lastAction=performance.now();if(index!==1)deadline=0}
  function label(){
    button.innerHTML=icons[index]+'<span>'+titles[index]+'</span>';
    button.title=tips[index];
    button.setAttribute('aria-label',tips[index]+'。點按切換至'+titles[(index+1)%3])
  }
  label();
  button.addEventListener('click',()=>{
    index=(index+1)%3;
    try{trialStorage.setItem(key,modes[index])}catch{}
    label();deadline=0;wake();closeMenuDropdown();showToast(tips[index],2600)
  });
  window.addEventListener('pagehide',()=>{away=paused=true});
  window.addEventListener('pageshow',()=>{away=false;wake()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)paused=true;else wake()});
  function limit(now){
    if(index===1)return true;
    if(index===2||!mobile)return false;
    if(!state.started)return true;
    if(now-lastAction<4000)return false;
    const v=state.vel;
    if(joyTouchId!==null||camTouchId!==null||mouseDragging||input.jumpHeld||input.joyX||input.joyY||
       v.x*v.x+v.y*v.y+v.z*v.z>.0025||!state.grounded||state.gliding||state.inWater||
       state.sailing||state.trainRiding||state.ferrisRiding||state.balloonRiding||
       state.cinematicTimer>0||state.buildMode||state.fishingPhase!=='idle'||
       (state.emote&&state.emote!=='sit')||state.sittingSpot?.villa||islandFamily.busy){
      lastAction=now;return false
    }
    return true
  }
  function skip(now){
    if(away||document.hidden||graphicsPaused){paused=true;return true}
    if(paused){
      gearPausedMs+=Math.max(0,now-lastTime);
      lastTime=now;paused=false;deadline=0;wake()
    }
    if(wasStarted!==state.started){wasStarted=state.started;deadline=0;wake()}
    if(window.islandGear?.active){deadline=0;return false}
    if(!limit(now)){deadline=0;return false}
    // Preserve cadence through fractional display timestamps at 60/90/120 Hz.
    if(deadline && now<deadline-1.5 && now-lastTime<period-1.5)return true;
    deadline=(deadline && Math.abs(now-deadline)<period*.75?deadline:now)+period;
    return false
  }
  return {wake,skip,get mode(){return titles[index]}, get limited(){return !!deadline}}
})();
