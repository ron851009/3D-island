'use strict';
const assert=require('node:assert/strict'),{setup}=require('./friends-fixture.cjs');
const {state,c,load}=setup();
const key='vista1:sunset_island_journal_v2',old={shellCoins:183,giftsGiven:7,questState:{captain:'done'},
  npcAffinity:{painter:5},befriendedSpecies:{cat:true},post34:{marks:{photo:1}},
  market:{stock:{dolphinpin:1},stamps:{dolphin:{score:18}}}};
let value=JSON.stringify(old),writes=0,fail=false;
Object.assign(state,{befriendedSpecies:{cat:false},market:{},wishes:{}});
Object.assign(c,{localStorage:{getItem:k=>k===key?value:null,setItem(k,v){
  assert.equal(k,key);if(fail)throw Error('quota');value=v;writes++}},
  shards:[],audio:{},shardCountEl:{},TOTAL_SHARDS:0,todayKeyStr:'today',JOURNAL_SAVE_KEY:key.slice(7),
  MarketLedger:{restore:()=>({})},showToast(){}});
load('storage');c.loadJournalProgress();
assert.equal(state.befriendedSpecies.cat,true);assert.equal(state.npcAffinity.painter,5);
assert.deepEqual(Object.keys(state.friendMemories),[]);
assert(c.rememberFriend('painter',{scene:'petalWind'}));
assert(!c.rememberFriend('dialCat',{scene:'walk',x:0,z:Infinity}));
assert(!c.rememberFriend('otherCat',{scene:'walk',x:-78,z:12}));
assert(c.rememberFriend('dialCat',{scene:'walk',x:-78,z:12}));
assert(c.rememberFriend('painter',{scene:'petalWind'}));assert.equal(writes,2);
const stable=value;fail=true;
assert(!c.rememberFriend('dialCat',{scene:'walk',x:-79,z:13}));
assert.equal(state.friendMemories.dialCat.x,-78);
assert.equal(value,stable);state.friendMemories={};c.loadJournalProgress();
assert.equal(state.friendMemories.painter.scene,'petalWind');
assert.equal(state.friendMemories.dialCat.z,12);
for(const k of ['shellCoins','giftsGiven','questState','npcAffinity','post34'])assert.deepEqual(JSON.parse(value)[k],old[k]);
assert.equal(state.market.stamps.dolphin.score,18);assert.equal(state.market.stock.dolphinpin,1);
console.log('103 OK: legacy saves, actor identity, bounds, reload, no idle writes and rollback');
