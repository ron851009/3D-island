'use strict';
const assert=require('node:assert/strict');
const k=require('./pirate-fixture.cjs')('pirate-art','pirate-motion','carousel-art','dolphin-bay');
const {run,sandbox,site}=k,elements=new Map(),noop=()=>{};
function el(){
  const callbacks={};
  return {children:[],classList:{add:noop,remove:noop},setAttribute(k,v){this[k]=v},
    addEventListener(k,fn){callbacks[k]=fn},click(){callbacks.click?.({target:this})},
    contains(e){return this.children.includes(e)},appendChild(e){this.children.push(e)},replaceChildren(){this.children=[]}};
}
const by=k=>{if(!elements.has(k))elements.set(k,el());return elements.get(k)};
const m={family:{go:false,dolphin:true},work:{},stamps:{},stock:{dolphinpin:1,unicornband:1},hair:'dolphinpin',hand:''};
for(const id of ['balloon','wheel','tea','whale','coaster','cruise','carousel','dolphin'])m.stamps[id]={score:7};
const old=JSON.stringify(m.stamps),state={market:m,shellCoins:350,camYaw:.82,camPitch:.22};
let saved=false,destination;
Object.assign(sandbox,{state,window:sandbox,document:{body:el(),createElement:el,getElementById:by},
  islandFamily:{status:{follow:null}},PlayerStall:{reset:noop,near:()=>false},input:{},
  cancelIslandTouches:noop,closeMenuDropdown:noop,addEventListener:noop,updateCoinUI:noop,
  hideFloatingJoystick:noop,wakeView:noop,saveJournalProgress:()=>saved,
  MarketLedger:{current:()=>({open:false})},free55:()=>true,teleportToSpot:(...args)=>destination=args,
  wishArrival:{name:'星願遊樂島',id:'wishpark'}});
for(const f of ['market-craft','dream-market','carousel','dolphin-ride','pirate-ride'])k.load(f);
const D=sandbox.DreamMarket;
const click=label=>{
  const b=by('bay-content').children.find(el=>el.textContent.includes(label));
  assert(b,label);b.click();
};
assert.equal(D.total(),8);assert.equal(JSON.stringify(m.stamps),old);
by('bay-bag').click();click('8/9');click('星空海盜船');click('前往搭乘區');
assert.deepEqual(destination,['星願遊樂島',site.gx,site.gz,undefined,'wishpark']);
assert.equal(state.camYaw,site.yaw);assert(!D.open);
const before=JSON.stringify(m);
assert.match(D.stamp('pirate',0,true),/儲存失敗/);
assert.equal(JSON.stringify(m),before);
saved=true;
assert.match(D.stamp('pirate',0,false),/9\/9.*星帆船髮夾/);
assert.equal(D.total(),9);assert.equal(m.hair,'dolphinpin');assert(!m.family.pirate);
assert.equal(D.stamp('pirate',0,true),'');assert(m.family.pirate&&!m.family.go);
for(let i=0;i<50;i++)D.stamp('pirate',0,true);
assert.equal(m.stock.starpin,1);assert.equal(m.stock.unicornband,1);
assert.equal(state.shellCoins,350);
const {pirate,...rest}=m.stamps;
assert.equal(JSON.stringify(rest),old);
const pin=run("MarketCraft.mesh('starpin')");
assert(pin.isMesh&&pin.geometry.attributes.position.array.every(Number.isFinite));
D.bag();click('星帆船髮夾');click('戴上');assert.equal(m.hair,'starpin');
D.bag();click('星帆船髮夾');click('收起來');assert.equal(m.hair,'');
assert.equal(m.stock.starpin,1);
console.log('8 → 9, passport waypoint, rollback, keepsakes, 50 replays, family mark, wear/remove passed');
