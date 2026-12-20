'use strict';
const assert=require('node:assert/strict');
const {T,R,site,run,ride,state,sandbox,members,crew,face,cl,labels,click,tones,tick,by,event,stamps}=require('./jelly-ride-fixture.cjs')();
assert.equal(R.rides.length,1);
const girl={j:{eyes:{scale:{y:1}}}},jaw=new Set();
for(let n=0;n<9;n++)tick();
const near=site.world(0,4.06);
assert(near.x<89);
state.pos.set(near.x,site.y,near.z);
assert.equal(R.prompt().ride,ride);
let stale;
for(const [name,party,drop,end] of [
  ['和熊熊','follow',true,'abort'],['自己搭乘','solo',false,'warp'],['全家同遊','all',true,'finish'],['自己搭乘','solo',false,'finish']
]){
  R.begin(ride);assert(run('JellyRide.picking()'));
  stale?.click();assert(!R.active);
  click(name);stale=labels.at(-1);
  click(drop?'兩段':'悠悠');stale.click();
  assert.equal(R.active.party,party);assert.equal(R.active.drop,drop);
  assert(cl.contains('jelly-riding')&&state.camZoom===1);
  const sounds=tones.length;
  for(let i=0;i<940&&R.active;i++){
    tick();if(!R.active)break;
    const r=R.active;
    if(i===290||i===410){
      event('pointerdown');event('pointercancel');
      assert.equal(r.sea,i===290);
    }
    if(i===291)assert.equal(by('ride-go').textContent,'看座艙');
    face.tick(girl,r.t,1/30,true);jaw.add(Math.floor(face.mood.value.z*9));
    crew.arrange(members,r.t,1/30,'pup');
    assert(Math.abs(state.pos.y-site.y-site.seatY-r.height)<1e-5);
    for(const [j,id] of ['dad','mom','pup'].entries()){
      const a=members[id],shown=party==='all'||party==='follow'&&id==='pup';
      assert.equal(a.mesh.visible,shown);
      if(shown){
        const chair=ride.model.seats[j+1],p=chair.worldToLocal(a.mesh.position.clone());
        assert(a.mesh.quaternion.angleTo(chair.getWorldQuaternion(new T.Quaternion()))<1e-6);
        assert(Math.abs(p.x)<1e-6&&Math.abs(p.y-[-.35,-.28,-.002][j])<1e-6);
        assert.equal(a.mode,id==='pup'?'sit':'seat');
      }
    }
    if(i===480&&end==='abort'){
      assert.equal(r.stage,'fall');R.leave();event('pointerdown');assert(r.aborted&&!r.sea);
    }
    if(i===488&&end==='warp'){
      state.pos.set(8,2,7);R.leave(false,true);
      assert.equal(state.pos.x,8);assert.equal(state.pos.z,7);
      state.pos.set(site.gx,site.y,site.gz);
    }
  }
  assert(!R.active&&!state.sittingSpot&&!cl.contains('jelly-riding')&&!cl.contains('jelly-landing'));
  assert.equal(state.camZoom,1.2);assert.equal(ride.model.car.position.y,0);assert.equal(ride.model.guard.rotation.x,1.34);
  assert(!by('ride-go').classList.contains('pressed'));
  for(const a of Object.values(members))assert(!a.mesh.visible&&!a.trip);
  assert.equal(sandbox.islandFamily.status.follow,'pup');assert(!state.market.family.go);
  if(end!=='finish')assert(!stamps.length);
  if(!sandbox.audio.levels.effects)assert.equal(sounds,tones.length);
  if(party==='all')sandbox.audio.levels.effects=false;
}
assert.deepEqual(stamps,[['jelly',0,true],['jelly',0,false]]);
assert(jaw.size>=5&&tones.filter(x=>x===587.33).length===1);
console.log('West gate, sea toggle, parties, early landing, warp, duplicate taps, expressions, mute OK');
