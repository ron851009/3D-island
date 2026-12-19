'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {run,sandbox,THREE}=require('./wish-fixture.cjs')('wish-bridge','carousel-art');
const elements=new Map();
function element(){
  const listeners={};
  return {children:[],classList:{add(){},remove(){}},setAttribute(k,v){this[k]=v},
    addEventListener(k,fn){listeners[k]=fn},click(){listeners.click?.({target:this})},
    contains(o){return this.children.includes(o)},appendChild(o){this.children.push(o)},replaceChildren(){this.children=[]}};
}
const by=id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id)};
const click=label=>{
  const b=by('bay-content').children.find(e=>e.textContent.includes(label));
  assert(b,label);b.click();return b;
};
const m={stamps:{},family:{go:false},stock:{gullpin:1},work:{}};
for(const id of ['balloon','wheel','whale','tea','cruise','coaster'])m.stamps[id]={score:1};
const state={market:m,shellCoins:904},noop=()=>{};
let ok=false,started=0;
Object.assign(sandbox,{window:sandbox,document:{getElementById:by,createElement:element,body:element()},
  addEventListener:noop,state,islandFamily:{status:{follow:'mom'}},PlayerStall:{reset:noop},input:{},
  updateCoinUI:noop,cancelIslandTouches:noop,closeMenuDropdown:noop,wakeView:noop,hideFloatingJoystick:noop,
  saveJournalProgress:()=>ok});
for(const name of ['market-craft','dream-market','carousel'])
  run(fs.readFileSync(path.join(__dirname,'../js/'+name+'.js'),'utf8'));
const D=sandbox.DreamMarket,r=run('Carousel.ride'),R=run('StarRides');
r.model=r.build(new THREE.Group());
R.begin=(ride,booking)=>{
  assert(!D.open);assert(ride===r);
  assert.equal(booking.index,2);assert.equal(booking.party,'all');started++;
};
r.choose();
assert(run('Carousel.picking()'));assert.equal(click('和媽媽')['aria-pressed'],'true');
click('桃花小兔');assert(r.model.seats[0]===r.model.chairs[1]);by('bay-back').click();
assert(!run('Carousel.picking()'));assert.equal(started,0);
r.choose();click('浪花飛鯨');click('全家共乘');const old=click('搭上浪花飛鯨');old.click();
assert.equal(started,1);assert.equal(m.family.go,false);
const before=JSON.stringify(m);
assert.match(D.stamp('carousel',3,true),/儲存失敗/);assert.equal(JSON.stringify(m),before);
ok=true;assert.match(D.stamp('carousel',1,false),/7\/7.*星羽獨角獸髮箍/);
assert(!m.family.carousel);assert.equal(D.total(),7);assert.equal(m.stock.gullpin,1);
D.stamp('carousel',3,true);D.stamp('carousel',1,false);
assert(m.family.carousel);assert.equal(m.stamps.carousel.score,3);
assert.equal(m.stock.unicornband,1);assert.equal(state.shellCoins,904);
assert(run("MarketCraft.mesh('unicornband')").geometry.attributes.position.array.every(Number.isFinite));
console.log('Carousel choice, old six stamps, rollback, badge, gift and best score');
