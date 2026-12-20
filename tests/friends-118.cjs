'use strict';
const assert=require('node:assert/strict'),{read}=require('./friends-fixture.cjs');
const {c,state:s,classes,run,load,part,people}=require('./shore-fixture.cjs')();
const buttons=new Map(),opened=[],held=[],gifts=[];
let writes=0,inRange=true,clock=0;
function by(id){
  if(buttons.has(id))return buttons.get(id);
  const set=new Set(),listeners={};
  const el={id,disabled:true,hidden:false,attributes:{},
    setAttribute(k,v){writes++;this.attributes[k]=v},
    classList:{contains:k=>set.has(k),toggle(k,v){writes++;if(v)set.add(k);else set.delete(k)}},
    addEventListener(k,fn){listeners[k]=fn},fire(k='click',ms=500){listeners[k]({detail:1,timeStamp:clock+=ms})}};
  buttons.set(id,el);return el;
}
c.document.getElementById=by;
Object.assign(c,{menuToggleBtn:by('menu-toggle-btn'),menuDropdownWrapEl:by('menu-dropdown-wrap'),
  TOTAL_SHARDS:10,totalHarvested:0,BOTTLE_STORIES:[],saveFarmProgress(){},updateCoinUI(){},spawnBurst(){},
  spawnHearts(){},showToast(){},islandDay:{hold(n,t){held.push([n.id,t])}},islandOffice:{open(...args){opened.push(args)}},
  giftDishToNPC(n){gifts.push(n.id);s.dishBag.toast--},audio:{init(){},playAnimalSound(){},playShardCollect(){}}});
c.DreamMarket.flower=n=>{gifts.push('flowers-'+n.id);s.market.hand=''};
Object.assign(s,{market:{hand:''},dishBag:{},npcAffinity:{},stampsLog:{},questState:{},shellCoins:30,shardsCollected:0,
  lanternsLaunched:0,fireworksLaunched:0,shellsCollected:0,personalBuilds:0,photosTaken:0,fishCaught:0,bottlesRead:0,bottlesLog:[]});
run(part('ui','const NPC_QUESTS =','// One safe arrival'));
load('postcards');load('commissions');load('npc-actions');
const P=c.islandPost,A=c.npcActions,dock=by('npc-actions'),talk=by('npc-talk'),ask=by('npc-ask'),give=by('npc-give');
function near(id){
  const npc=people[id]||null;
  s.nearestInteract=npc?{type:'npc',npc,valid55:()=>inRange}:null;
  A.update(npc);
}
for(const {id} of P.first){
  assert(people[id]&&!('qMarker' in people[id]));
  near(id);
  assert(!talk.disabled&&ask.hidden&&give.hidden);
  assert.equal(talk.title,'與'+people[id].name+'交談');
  for(let i=0;i<7;i++){
    talk.fire();
    assert(s.whisperText.length>0&&s.whisperTimer>0);
    assert.equal(held.at(-1)[0],id);
    assert.equal(P.status(P.cards.get(id)),'available');
  }
  assert(!ask.hidden);
  ask.fire();
  assert.deepEqual(opened.at(-1),[false,true,id,id]);
  assert.equal(P.status(P.cards.get(id)),'available');
}
assert.equal(opened.length,6);
assert.equal(s.shellCoins,30);
assert(!s.hasRustyKey);
near('scholar');
const stable=writes;
for(let i=0;i<600;i++)near('scholar');
assert.equal(writes,stable);
assert(P.accept('scholar'));
talk.fire();assert(!ask.hidden);
s.lanternsLaunched=1;
near('scholar');
assert(ask.hidden&&dock.classList.contains('ready'));
assert.equal(talk.title,'向觀星學者回報委託');
inRange=false;talk.fire();inRange=true;
classes.add('modal');talk.fire();classes.clear();
assert.equal(s.shellCoins,30);
talk.fire();
assert.equal(s.questState.scholar,'done');assert.equal(s.shellCoins,130);
assert(!P.report(people.scholar)&&!dock.classList.contains('ready'));
const receipt=s.whisperTitle;talk.fire('click',100);assert.equal(s.whisperTitle,receipt);assert(ask.hidden);
talk.fire();ask.fire();assert.equal(opened.at(-1)[2],'star-paper');
assert(P.accept('star-paper'));
s.stampsLog.crystal=true;P.mark('crystalSeat');P.mark('night');near('scholar');
assert(dock.classList.contains('ready'));talk.fire();
assert.equal(s.post34.jobs['star-paper'],'done');assert.equal(s.shellCoins,165);
assert(!P.report(people.scholar));
s.questState.captain='done';near('captain');talk.fire();assert(s.hasRustyKey);
s.questState.grandma='done';c.cropSnacks=0;near('grandma');talk.fire();talk.fire();assert.equal(c.cropSnacks,2);
s.dishBag.toast=1;s.market.hand='flowers';near('grandma');
assert(!give.hidden&&dock.classList.contains('flowers'));
give.fire();assert(!dock.classList.contains('flowers'));give.fire();give.fire();
assert(give.hidden);assert.deepEqual(gifts,['flowers-grandma','grandma']);
talk.fire('pointerdown');near('painter');talk.fire();assert(ask.hidden);
talk.fire();assert(!ask.hidden);
ask.fire('pointerdown');near(null);ask.fire();
assert.equal(opened.length,7);assert(talk.disabled&&ask.disabled&&give.disabled);
assert.equal(dock.attributes['aria-hidden'],'true');
const idle=writes;
for(let i=0;i<600;i++)A.update(null);
assert.equal(writes,idle);
near('painter');s.nearestInteract={type:'friend'};talk.fire();assert(ask.hidden);
assert.doesNotMatch(read('village')+read('loop')+read('fete'),/qMarker|qmRingMat|聽.+的委託/);
assert.match(read('loop'),/IslandFriends\.active\.prompt\(bestInteract\)/);
assert.match(read('loop'),/state\.nearestInteract && !villager/);
console.log('118 OK: six chats, board opt-in, receipts, later letters, hand-offs, gifts, stale input and idle DOM');
