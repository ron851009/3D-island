'use strict';
// Real pickup mesh and save transaction, with only the DOM and sound mocked.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {sandbox,run,root,THREE}=require('./dolphin-fixture.cjs')('dolphin-boats','dolphin-motion','dolphin-spray','dolphin-stars');
const elements=new Map(),noop=()=>{};
function el(){
  const listeners={};
  return {children:[],classList:{add:noop,remove:noop},setAttribute(k,v){this[k]=v},
    addEventListener(k,fn){listeners[k]=fn},click(){listeners.click?.({target:this})},
    contains(e){return this.children.includes(e)},appendChild(e){this.children.push(e)},replaceChildren(){this.children=[]}};
}
const by=k=>{if(!elements.has(k))elements.set(k,el());return elements.get(k)};
const m={family:{go:false},work:{},stamps:{},stock:{unicornband:1}};
for(const id of ['balloon','wheel','tea','whale','coaster','cruise','carousel'])m.stamps[id]={score:3};
const state={market:m,shellCoins:350,camZoom:1.2,camYaw:0};
let notes=0,saved=false,begins=0;
Object.assign(sandbox,{state,window:sandbox,document:{body:el(),createElement:el,getElementById:by},
  islandFamily:{status:{follow:null}},ParkFamily:{unseat:noop},PlayerStall:{reset:noop},input:{},
  cancelIslandTouches:noop,closeMenuDropdown:noop,addEventListener:noop,updateCoinUI:noop,
  hideFloatingJoystick:noop,wakeView:noop,saveJournalProgress:()=>saved,
  audio:{_playTone(){notes++},levels:{effects:true},audible:()=>true}});
for(const k of ['market-craft','dream-market','carousel','dolphin-ride'])
  run(fs.readFileSync(path.join(__dirname,'../js/'+k+'.js'),'utf8'));
const r=run('DolphinRide.ride'),D=sandbox.DreamMarket,model=r.model=r.build(root);
const R=run('StarRides');
assert.equal(D.total(),7);
R.begin=(ride,booking)=>{
  assert.equal(ride,r);assert(!D.open);assert.equal(booking.challenge,true);assert.equal(booking.party,'all');begins++;
};
r.choose();
const btn=by('bay-content').children.find(b=>b.textContent.includes('星星挑戰'));
btn.click();btn.click();assert.equal(begins,1);
const a={ride:r,score:0,t:0,booking:{party:'solo',challenge:true}};
model.start(a);assert.equal(a.duration,45);
const tokens=model.tokens,boat=a.fleet[0];
for(let j=0;j<120;j++){
  const q=tokens.stars[j%3];
  assert(q.mesh.visible);
  const old=a.score;
  boat.x=q.x;boat.z=q.z;
  tokens.tick(a);tokens.tick(a);
  assert.equal(a.score,old+1);assert(!q.mesh.visible);
  a.t+=.62;tokens.tick(a);
  assert(q.mesh.visible&&Math.hypot(q.x,q.z)<=3.51);
  assert(Math.hypot(boat.x-q.x,boat.z-q.z)>2);
}
assert.equal(notes,120);
model.stop(a);assert(tokens.stars.every(q=>!q.mesh.visible));
const before=JSON.stringify(m);
assert.match(D.stamp('dolphin',11,true),/儲存失敗/);
assert.equal(JSON.stringify(m),before);
saved=true;
assert.match(D.stamp('dolphin',11,true),/8\/8.*海豚泡泡髮夾/);
D.stamp('dolphin',15,false);D.stamp('dolphin',4,false);
assert.equal(m.stamps.dolphin.score,15);
assert(m.family.dolphin&&!m.family.go);
assert.equal(m.stock.dolphinpin,1);assert.equal(m.stock.unicornband,1);
assert.equal(state.shellCoins,350);
const pin=run("MarketCraft.mesh('dolphinpin')");
assert(pin.isMesh&&pin.geometry.attributes.position.array.every(Number.isFinite));
assert.equal(D.total(),8);
console.log('120 pickups and respawns, double tap, old 7 stamps, unlock, best, rollback, wearable pin');
