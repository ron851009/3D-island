'use strict';
// Preserve the original story hand-offs, including the captain's key and
// grandmother's snacks. A first chat never completes a prerequisite.
function islandVillagerLine(npc){
  if(state.questState[npc.id]!=='done')return islandPost.chat(npc.id,'',false);
  const essential=(npc.id==='captain'&&!state.chestOpened)||(npc.id==='grandma'&&!cropSnacks)||
    (npc.id==='grandpa'&&!state.lighthouseLit&&state.shardsCollected>=TOTAL_SHARDS);
  let line = '';
  if (npc.id === 'grandpa') {
    const rem = TOTAL_SHARDS - state.shardsCollected;
    line = rem > 0
      ? `「還差 ${rem} 塊太陽碎片，燈塔就能重新照亮海面了。別急，迎著山風滑翔時會看得更清楚喔。」`
      : '「十塊太陽碎片都齊了！快去山頂的燈塔祭壇，讓光束再次劃破黃昏吧！」';
  } else if (npc.id === 'grandma') {
    if (cropSnacks === 0) {
      cropSnacks += 2;
      saveFarmProgress();
      line = '「這兩份剛烤好的向日葵小點心送你！拿去餵島上的小鹿、狐狸、兔子或花貓，牠們會開心地跟著你散步喔。」';
      showToast('🌻 獲得農莊婆婆贈送的 2 份動物點心！', 2800);
    } else {
      line = `「你身上現在有 ${cropSnacks} 份動物點心（累計收成 ${totalHarvested} 份作物）！採收菜圃會再得到新點心喔。」`;
    }
  } else if (npc.id === 'captain') {
    if (!state.hasRustyKey && !state.chestOpened) {
      state.hasRustyKey = true;
      saveJournalProgress();
      audio.playShardCollect(2);
      spawnBurst(npc.group.position.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xffd166, 16, 4.0);
      line = '「這把生鏽銅鑰匙交給你！開著我的帆船沿發光浮標往東穿過海蝕拱門，去打開沉船旁的金色寶箱吧。」';
      showToast('🗝️ 獲得「生鏽銅鑰匙」！快開船前往東岸沉船秘境', 3400);
    } else if (!state.chestOpened) {
      line = '「沿著海面上的紅色發光浮標往東航行，穿過海蝕拱門就能看見沉船與金色寶箱囉。」';
    } else {
      line = '「海風護符果然在寶箱裡！戴著它滑翔時，海風會推著你飛得更快，還會拖出金色的星塵喔。」';
    }
  } else if (npc.id === 'scholar') {
    line = '「這座水晶洞的晶簇會隨著星光呼吸喔！試著把天氣切到星夜流星雨，或是出海尋找外海巡游的星光大鯨吧。」';
  } else if (npc.id === 'teahost') {
    line = '「遠航辛苦啦！茶桌上泡好了桂花海風茶，坐下來喝一口吧，也能在露台放飛一盞許願天燈喔。」';
  } else {
    line = '「每次風吹過這座花樹遺跡，粉紅花瓣就會在夕陽裡旋轉，我畫了十幾張都捨不得收筆呢。」';
  }
  return islandPost.chat(npc.id,line,essential);
}

// The HUD belongs to the current reach target. A tap cannot carry over
// to a different villager, a different gift, or a newly ready commission.
const npcActions=window.npcActions=(()=>{
  const dock=document.getElementById('npc-actions'),talk=document.getElementById('npc-talk'),
    give=document.getElementById('npc-give'),ask=document.getElementById('npc-ask');
  let current=null,ready=false,gift='',offered=null,revision=0;
  function present(el,show,label){
    el.disabled=!show;
    if(el!==talk)el.hidden=!show;
    if(show){el.setAttribute('aria-label',label);el.title=label}
  }
  function render(){
    revision++;
    const name=current?.name;
    dock.setAttribute('aria-hidden',String(!current));
    dock.classList.toggle('ready',ready);
    dock.classList.toggle('flowers',gift==='flowers');
    present(talk,!!current,ready?'向'+name+'回報委託':'與'+name+'交談');
    present(give,!!gift,(gift==='flowers'?'送花束給':'送料理給')+name);
    present(ask,!!offered,'查看'+name+'的委託');
  }
  function availableGift(){
    if(state.market.hand==='flowers')return 'flowers';
    for(const id in state.dishBag)if(state.dishBag[id]>0)return 'dish';
    return '';
  }
  function update(npc){
    if(!npc&&!current)return;
    const nextReady=!!npc&&islandPost.signal(npc.id)==='ready';
    const nextGift=npc?availableGift():'';
    if(current===npc&&ready===nextReady&&gift===nextGift)return;
    if(current!==npc||nextReady)offered=null;
    current=npc;ready=nextReady;gift=nextGift;
    render();
  }
  function blocked(){
    return isVistaBarBlockedByUI()||islandFete.active||DreamMarket.open||menuDropdownEl.classList.contains('open')||
      emotePopover.classList.contains('open')||vistaPanel.classList.contains('open');
  }
  function bind(button,action){
    let pressed,lastReceipt=0;
    button.addEventListener('pointerdown',()=>{pressed=blocked()?-1:revision});
    button.addEventListener('pointercancel',()=>{pressed=-1});
    button.addEventListener('click',e=>{
      const stamp=pressed;
      pressed=undefined;
      const hit=state.nearestInteract;
      if(!current||button.disabled||hit?.type!=='npc'||hit.npc!==current||
         (e.detail&&stamp!==undefined&&stamp!==revision)||!hit.valid55()||blocked())return;
      const before=revision;
      update(current);
      if(revision!==before)return;
      // An accidental second tap must not dismiss the receipt or cash a second letter.
      if(e.detail&&e.timeStamp<lastReceipt)return;
      if(button===talk&&ready&&e.detail)lastReceipt=e.timeStamp+400;
      audio.init();
      action(current);
    });
  }
  bind(talk,npc=>{
    islandDay.hold(npc,9);
    audio.playAnimalSound('farm');
    npc.motion?.react(ready?'thanks':'talk');
    if(ready){
      islandPost.report(npc);
      update(npc);
      return;
    }
    state.whisperTitle=npc.name+' · 輕聲交談';
    state.whisperText=islandVillagerLine(npc);
    state.whisperTimer=6.5;
    spawnHearts(npc.group.position.clone().add(new THREE.Vector3(0,2,0)),4);
    offered=islandPost.forChat(npc.id);
    render();
  });
  bind(ask,npc=>{
    const q=offered;
    offered=null;render();
    if(q?.who===npc.id&&islandPost.status(q)!=='done')islandOffice.open(false,true,q.id,npc.id);
  });
  bind(give,npc=>{
    if(gift==='flowers')DreamMarket.flower(npc);
    else giftDishToNPC(npc);
    update(npc);
  });
  return {update};
})();
