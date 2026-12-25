'use strict';
// Gentle camera help for one-handed strolls. A finger on the view always wins.
const islandComfort=(()=>{
  const followKey='island-follow-v1',speedKey='island-look-v1';
  const speeds=[['慢',.65],['標準',1],['快',1.45]];
  const followBtn=document.getElementById('follow-btn'),lookBtn=document.getElementById('look-btn');
  let follow=true,look=1;
  try{
    follow=trialStorage.getItem(followKey)!=='off';
    const saved=speeds.findIndex(s=>s[0]===trialStorage.getItem(speedKey));
    if(saved>=0)look=saved;
  }catch{}
  function label(){
    document.getElementById('menu-follow-state').textContent=follow?'柔和':'關閉';
    document.getElementById('menu-look-state').textContent=speeds[look][0];
  }
  function save(key,value){try{trialStorage.setItem(key,value)}catch{}}
  followBtn.addEventListener('click',()=>{
    follow=!follow;save(followKey,follow?'on':'off');label();
    showToast(follow?'鏡頭跟隨：走路轉彎時，鏡頭會慢慢跟上':'鏡頭跟隨：關閉，只由手指轉動',2400);
  });
  lookBtn.addEventListener('click',()=>{
    look=(look+1)%speeds.length;save(speedKey,speeds[look][0]);label();
    showToast('轉動視角：'+speeds[look][0],1800);
  });
  label();

  let yaw=0,pitch=0,yawRate=0,pitchRate=0,last=0,held=false,touched=-Infinity,ease=0;
  function grab(){held=true;yaw=pitch=yawRate=pitchRate=0;last=touched=performance.now()}
  // Several moves can land in one frame. Average over about 50 ms of travel.
  function track(dYaw,dPitch){
    const now=performance.now(),gap=now-last;
    yaw+=dYaw;pitch+=dPitch;touched=now;
    if(gap<8)return;
    const k=1-Math.exp(-gap/45),s=1000/gap;
    yawRate+=(yaw*s-yawRate)*k;pitchRate+=(pitch*s-pitchRate)*k;
    yaw=pitch=0;last=now;
  }
  function release(glide){
    held=false;touched=performance.now();
    // A finger that rested before lifting has chosen its view.
    if(!glide||touched-last>70){yawRate=pitchRate=0;return}
    yawRate=THREE.MathUtils.clamp(yawRate,-2.6,2.6);
    pitchRate=THREE.MathUtils.clamp(pitchRate,-1.2,1.2);
  }
  function busy(){
    return state.inHouse||state.buildMode||state.sittingSpot||state.trainRiding||state.ferrisRiding||
      state.balloonRiding||StarRides.active||islandFete.active||document.body.classList.contains('photo-mode');
  }
  function frame(dt,moveX){
    const dragging=camTouchId!==null||mouseDragging;
    if(!dragging)held=false;
    if(held)return;
    if(yawRate||pitchRate){
      state.camYaw+=yawRate*dt;
      state.camPitch=VillaCamera.drag(state.camPitch+pitchRate*dt);
      const fade=Math.exp(-dt*6.5);
      yawRate*=fade;pitchRate*=fade;
      if(Math.abs(yawRate)+Math.abs(pitchRate)<.01)yawRate=pitchRate=0;
    }
    // Only the sideways part of the stick turns the view. Walking straight
    // ahead or towards the lens never swings it around.
    const want=follow&&joyTouchId!==null&&joyMoved&&!busy()&&performance.now()-touched>1100;
    ease=want?Math.min(1,ease+dt/.8):Math.max(0,ease-dt/.2);
    if(want&&Math.abs(moveX)>.12)state.camYaw-=moveX*.5*ease*ease*(3-2*ease)*dt;
  }
  return {grab,track,release,frame,get speed(){return speeds[look][1]},get follow(){return follow}};
})();
