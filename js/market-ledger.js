'use strict';
// The counter has its own reservations. No inventory is ever inferred from milestones.
const MarketLedger=(()=>{
  const spot={x:106,z:-50.6,yaw:0};
  const zone={x:spot.x,z:spot.z+.52,w:2.04,d:2.13,c:1,t:0};
  const current=()=>state.market.stand;
  function restore(raw){
    const v=raw||{};
    return {open:v.open===true,revision:Number.isSafeInteger(v.revision)&&v.revision>=0?v.revision:0};
  }
  // Commit the till, reserved dishes and spendable dishes with ONE journal write.
  // Don't replace state.market, which is also held by the four other shops.
  function change(revision,edit){
    const old=current(),coins=state.shellCoins,bag=state.dishBag;
    if(old.revision!==revision)return false;
    const next=JSON.parse(JSON.stringify(old)),draft={coins,bag:{...bag}};
    if(!edit(next,draft)||!Number.isSafeInteger(draft.coins)||draft.coins<0)return false;
    next.revision++;
    state.market.stand=next;state.shellCoins=draft.coins;state.dishBag=draft.bag;
    if(!saveJournalProgress()){
      state.market.stand=old;state.shellCoins=coins;state.dishBag=bag;
      return false;
    }
    updateCoinUI();
    return true;
  }
  function toggle(rev,on){
    return change(rev,b=>{
      if(typeof on!=='boolean'||on===b.open)return false;
      b.open=on;return true;
    });
  }
  return {spot,zone,current,restore,toggle};
})();
state.market.stand=MarketLedger.restore();
