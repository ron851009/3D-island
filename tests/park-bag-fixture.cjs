'use strict';
module.exports=k=>{
  const {sandbox}=k,elements=new Map(),noop=()=>{};
  function el(){
    const callbacks={};
    return {children:[],classList:{add:noop,remove:noop},setAttribute(k,v){this[k]=v},
      addEventListener(k,fn){callbacks[k]=fn},click(){callbacks.click?.({target:this})},
      contains(e){return this.children.includes(e)},appendChild(e){this.children.push(e)},replaceChildren(){this.children=[]}};
  }
  const by=k=>{if(!elements.has(k))elements.set(k,el());return elements.get(k)};
  const m={family:{go:false,dolphin:true},work:{},stamps:{},stock:{dolphinpin:1,unicornband:1},hair:'dolphinpin',hand:''};
  for(const id of ['balloon','wheel','tea','whale','coaster','cruise','carousel','dolphin'])m.stamps[id]={score:7};
  const state={market:m,shellCoins:350,camYaw:.82,camPitch:.22};
  const result={m,state,by,saved:false};
  Object.assign(sandbox,{state,window:sandbox,document:{body:el(),createElement:el,getElementById:by},
    islandFamily:{status:{follow:null}},PlayerStall:{reset:noop,near:()=>false},input:{},
    cancelIslandTouches:noop,closeMenuDropdown:noop,addEventListener:noop,updateCoinUI:noop,
    hideFloatingJoystick:noop,wakeView:noop,saveJournalProgress:()=>result.saved,
    MarketLedger:{current:()=>({open:false})},free55:()=>true,teleportToSpot:(...args)=>result.destination=args,
    wishArrival:{name:'星願遊樂島',id:'wishpark'}});
  return result;
};
