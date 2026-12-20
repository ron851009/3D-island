'use strict';
const assert=require('node:assert/strict');
function bag(save){
  const k=require('./parade-fixture.cjs')('jelly-site','jelly-motion','jelly-camera','jelly-art','carousel-art',
    'dolphin-bay','pirate-site','pirate-art','pirate-motion','parade-view');
  const b=require('./park-bag-fixture.cjs')(k);
  if(save)Object.assign(b.m,JSON.parse(save));
  for(const n of ['market-craft','dream-market','carousel','dolphin-ride','pirate-ride','jelly-ride','parade-ride'])k.load(n);
  const click=name=>{
    const el=b.by('bay-content').children.find(e=>e.textContent.includes(name));
    assert(el,name);el.click();return el;
  };
  return {b,D:k.sandbox.DreamMarket,click,k};
}
const {b,D,click,k}=bag(),{m,state}=b;
m.stamps.pirate={score:0};m.stamps.jelly={score:0};m.family.jelly=true;
m.hair='starpin';m.hand='jellywand';m.stock.jellywand=m.stock.starpin=1;
const old=JSON.stringify(m),stamps=JSON.stringify(m.stamps);
D.bag();click('10/11');click('夜間遊行');click('前往觀賞區');
assert.deepEqual(b.destination,['星願遊樂島',k.site.gx,k.site.gz,undefined,'wishpark']);
assert.equal(state.camYaw,k.site.yaw);
assert.match(D.stamp('parade',0,true),/儲存失敗/);assert.equal(JSON.stringify(m),old);
b.saved=true;
assert.match(D.stamp('parade',0,false),/11\/11.*星夜煙火髮箍/);
assert(!m.family.parade&&m.family.jelly);
assert.equal(m.hair,'starpin');assert.equal(m.hand,'jellywand');
for(let i=0;i<50;i++)assert.equal(D.stamp('parade',0,true),'');
assert(m.family.parade&&m.family.dolphin);assert.equal(m.stock.fireband,1);
const {parade,...other}=m.stamps;
assert.equal(JSON.stringify(other),stamps);assert.equal(state.shellCoins,350);
D.bag();click('星夜煙火髮箍');b.saved=false;click('戴上');assert.equal(m.hair,'starpin');
b.saved=true;click('戴上');assert.equal(m.hair,'fireband');assert.equal(m.hand,'jellywand');
const art=k.run('MarketCraft'),one=art.mesh('fireband'),two=art.mesh('fireband');
assert.equal(one.geometry,two.geometry);assert.equal(one.children[0].material,two.children[0].material);
one.traverse(o=>assert(!o.isLight&&o.geometry.attributes.position.array.every(Number.isFinite)));
const loaded=bag(JSON.stringify(m));loaded.b.saved=true;
loaded.D.bag();loaded.click('星夜煙火髮箍 · 使用中');loaded.click('收起來');
assert.equal(loaded.b.m.hair,'');assert.equal(loaded.b.m.hand,'jellywand');
assert.equal(loaded.D.total(),11);
m.stamps={};m.stock={};m.family={};
assert.match(D.stamp('parade',0,true),/1\/11.*星夜煙火髮箍.*氣球髮箍/);
console.log('Passport 10 → 11, watching spot, first stamp, restore, 50 repeats, band + light stick');
