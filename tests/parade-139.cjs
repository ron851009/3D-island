'use strict';
// Exercise the real controller, pointer ownership, performance rigs, market
// actors and shared buffers. Browser layout runs separately in pirate-hud.
const assert=require('node:assert/strict');
const k=require('./parade-fixture.cjs')('parade-art','parade-lights','parade-view');
const {sandbox,site,run,T,read}=k;
const {state,R,tick,by,stamps,event}=require('./pirate-pad.cjs')(k);
const market=sandbox.DreamMarket,buttons=[],tones=[];
market.sheet={launch(){market.open=true;buttons.length=0},close(){market.open=false},page(){},
  panel:{contains:b=>buttons.includes(b)},button(text,click){
    const b={text,click,classList:{add(){}},setAttribute(k,v){this[k]=v}};
    buttons.push(b);return b;
  }};
market.registerRide=()=>{};
Object.assign(sandbox,{familyMotion:{pose(){}},islandFamily:{status:{follow:'pup'}},
  islandFete:{},audio:{audible:()=>true,levels:{effects:100},_playTone:hz=>tones.push(hz)}});
state.market={family:{go:false},stamps:{}};
state.skyMode='auto';state.weatherMode='rain';state.camYaw=site.yaw;
state.camPitch=.285;
require('./parade-cast-fixture.cjs')(k);
for(const n of ['parade-ride','park-family'])run(read(n).replace(/\bStarRides\b/g,'PadRides'));
const r=run('NightParade.ride'),view=run('ParadeView'),cam=new T.PerspectiveCamera(54,844/390,.1,460);
const cl=sandbox.document.body.classList;
const click=text=>buttons.find(b=>b.text.startsWith(text)).click();
function press(){event('pointerdown');event('pointercancel')}
function count(obj){
  const ids=[],owned=new Set();
  let bytes=0,calls=0,tris=0;
  obj.traverse(o=>{
    ids.push(o.uuid);
    assert(!o.isLight);
    if(!o.isMesh)return;
    const g=o.geometry;
    ids.push(g.uuid,o.material.uuid);
    calls++;tris+=g.index.count/3;
    assert(!o.castShadow);
    if(!o.isSkinnedMesh&&!owned.has(g)){
      owned.add(g);
      for(const a of Object.values(g.attributes))bytes+=a.array.byteLength;
      bytes+=g.index.array.byteLength;
    }
  });
  return {ids,bytes,calls,tris};
}
const step=(n,fps=30)=>{for(let j=0;j<n;j++)tick(1/fps)};
state.pos.x=0;step(60);assert(!r.model);
state.pos.x=site.gx;step(16);
assert.equal(R.prompt().ride,r);
const baseline=count(r.root),active=count(r.model.stage);
assert.equal(baseline.calls,1);assert(!r.model.stage.parent);
assert(active.bytes<2000000&&active.calls===19);
const shared=run('WishArt.shining')('test',p=>p.ball(1,0,0,0,1,1,1));
const initial=shared.material.opacity;
const pose=r.model.pose;let frames=0,updates=0;
r.model.pose=(...args)=>{updates++;pose(...args)};
step(450);assert.equal(updates,0);
let stale,ended=0;
for(let i=0;i<18;i++){
  R.begin(r);assert(run('NightParade.picking()'));stale?.click();assert(!R.active);
  const party=['follow','solo','all'][i%3];
  click(['和熊熊','自己看','全家同遊'][i%3]);
  stale=buttons.at(-1);click('看遊行');stale.click();
  assert.equal(R.active.party,party);assert(state.sittingSpot.parade);
  assert(cl.contains('parade-riding')&&state.camZoom===1);
  const rate=[20,30,60][i%3],warp=i%6===1,exit=i%6===0||i%6===5;
  const when=exit?(i%6===0?3:34):40;
  for(let f=0;f<rate*47&&R.active;f++){
    if(f===rate*when){
      if(exit){
        R.leave();R.leave();
        assert(R.active.aborted);
        const at=R.active.duration;
        press();assert.equal(R.active.duration,at);
      }else if(warp){
        state.pos.set(-80,5,12);state.sittingSpot=null;
        tick(1/rate);assert(!R.active);assert.equal(state.pos.x,-80);
        break;
      }
    }
    if(i%2&&f%(rate*3)===0)press();
    if(f===rate*5){event('pointerdown');event('blur');assert(!by('ride-go').classList.contains('pressed'))}
    if(f===rate*8){event('pointerdown');event('orientationchange');event('visibilitychange')}
    tick(1/rate);frames++;
    if(!R.active)break;
    const r0=R.active;
    assert(Math.abs(shared.material.opacity-initial)<1e-6);
    if(f===rate*2)assert.deepEqual(count(r.model.stage),active);
    if(f===rate*10)assert.equal(by('ride-go').textContent,'揮揮手');
    if(f===rate*33)assert.equal(by('ride-go').textContent,'點亮煙火');
    cam.aspect=f%226<110?390/844:844/390;
    view.view(r0,cam,1/rate);assert(Number.isFinite(cam.position.y));
    assert.equal(state.skyMode,'auto');assert.equal(state.weatherMode,'rain');
  }
  assert(!R.active&&!r.model.stage.parent&&!cl.contains('parade-riding')&&!cl.contains('parade-landing'));
  assert(state.camZoom===1.2&&by('ride-pad').hidden);
  assert(!market.shops.some(s=>s.seller.onParade));
  if(!exit&&!warp){
    ended++;assert.equal(stamps.at(-1)[0],'parade');assert.equal(stamps.at(-1)[2],party!=='solo');
  }
  assert.equal(stamps.length,ended);assert.equal(updates,frames);
  assert.deepEqual(count(r.root),baseline);
  state.pos.x=0;step(4);assert(!r.root.parent);
  state.pos.set(site.gx,site.y,site.gz);step(3);assert(r.root.parent);
}
assert(tones.length>0);assert.equal(ended,9);
console.log('18 outings,',frames,'frames, warps + exits + finishes, stable objects, idle',baseline.calls,
  'draw,',baseline.tris,'triangles. New show buffer bytes',active.bytes);
