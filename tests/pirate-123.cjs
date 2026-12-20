'use strict';
const assert=require('node:assert/strict');
const k=require('./pirate-fixture.cjs')('pirate-art','pirate-motion','pirate-camera');
const {run,T,site,read,sandbox}=k;
const {state,event,tick,R,stamps,by}=require('./pirate-pad.cjs')(k);
const members={},labels=[],tones=[],market=sandbox.DreamMarket;
const cl=sandbox.document.body.classList;
market.registerRide=()=>{};
market.sheet={launch(){market.open=true;labels.length=0},close(){market.open=false},page(){},
  panel:{contains:b=>labels.includes(b)},button(title,click){
    const b={title,click,classList:{add(){}},setAttribute(k,v){this[k]=v}};
    labels.push(b);return b;
  }};
state.market={stand:{sold:0},family:{go:false},stamps:{}};
Object.assign(sandbox,{familyMotion:{pose(){}},islandFamily:{status:{follow:'pup'}},
  islandFete:{},VillaLife:{},audio:{audible:()=>true,levels:{effects:true},_playTone:hz=>tones.push(hz)}});
for(const file of ['pirate-ride','park-family','expressions'])run(read(file).replace(/\bStarRides\b/g,'PadRides'));
const ride=run('PirateRide.ride'),crew=run('ParkFamily'),face=run('GirlFace');
const girl={j:{eyes:{scale:{y:1}}}};
const jaw=new Set();
for(const id of ['dad','mom','pup'])members[id]={mesh:new T.Group(),offset:0};
for(let n=0;n<10;n++)tick();
assert.equal(R.prompt().ride,ride);
const click=label=>labels.find(o=>o.title.startsWith(label)).click();
let old;
for(const [name,party,end] of [['自己搭乘','solo','abort'],['和熊熊','follow','warp'],['全家同遊','all','finish'],['自己搭乘','solo','finish']]){
  R.begin(ride);
  assert(run('PirateRide.picking()'));
  if(old){old.click();assert(!R.active)}
  old=labels.at(-1);
  click(name);click('出航');old.click();
  assert.equal(R.active.party,party);
  assert(cl.contains('pirate-riding')&&state.camZoom===1);
  event('pointerdown');
  for(let i=0;i<930&&R.active;i++){
    tick();
    if(!R.active)break;
    const r=R.active;
    face.tick(girl,r.t,1/30,true);jaw.add(Math.floor(face.mood.value.z*8));
    crew.arrange(members,r.t,1/30,'pup');
    for(const [j,id] of ['dad','mom','pup'].entries()){
      const a=members[id],shown=party==='all'||party==='follow'&&id==='pup';
      assert.equal(a.mesh.visible,shown);
      if(!shown)continue;
      const chair=ride.model.seats[j+1],q=chair.getWorldQuaternion(new T.Quaternion());
      assert(q.angleTo(a.mesh.quaternion)<1e-6);
      const p=chair.worldToLocal(a.mesh.position.clone());
      assert(Math.abs(p.x)<1e-6&&Math.abs(p.y-[-.35,-.28,-.002][j])<1e-6);
      assert.equal(a.mode,id==='pup'?'sit':'seat');
    }
    if(i===278&&end==='abort'){R.leave();assert(r.aborted)}
    if(i===278&&end==='warp'){
      state.pos.set(-3,2,7);R.leave(false,true);
      assert.equal(state.pos.x,-3);assert.equal(state.pos.z,7);
      state.pos.set(site.gx,site.y,site.gz);
    }
  }
  assert(!R.active&&!state.sittingSpot&&!cl.contains('pirate-riding')&&!cl.contains('pirate-landing'));
  assert.equal(state.camZoom,1.2);assert.equal(ride.model.axis.rotation.z,0);
  assert(!by('ride-go').classList.contains('pressed'));
  for(const a of Object.values(members))assert(!a.mesh.visible&&!a.trip);
  assert.equal(sandbox.islandFamily.status.follow,'pup');assert(!state.market.family.go);
  if(end!=='finish')assert(!stamps.length);
  if(party==='all')sandbox.audio.levels.effects=false;
}
assert.deepEqual(stamps,[['pirate',0,true],['pirate',0,false]]);
assert(jaw.size>=4&&tones.length>=6&&tones.filter(hz=>hz===783.99).length===1);
console.log('Party, follower, warp, early return, completion, mute, expressions, stale taps passed',tones.length,jaw.size);
