'use strict';
const assert=require('node:assert/strict');
const {site,run}=require('./jelly-fixture.cjs')('jelly-motion'),M=run('JellyMotion');
let returns=0,peak=0;
function trip(drop,hz,exit=Infinity){
  const r={t:0,duration:M.duration,booking:{drop}},samples=[],events=[];
  M.start(r);
  let prev='',falls=0;
  for(let i=1;r.t<r.duration-1e-8;i++){
    const {t,height:h,speed:v,lock}=r;
    if(t>=exit-1e-8&&!r.aborted){
      M.dock(r);M.dock(r);M.step(r);returns++;
      assert(Math.abs(r.height-h)<1e-6&&Math.abs(r.speed-v)<1e-6&&Math.abs(r.lock-lock)<1e-6);
      assert(r.duration<=30.000001&&r.duration<=t+10.31);
    }
    r.t=Math.min(r.duration,i/hz);
    M.step(r);
    const dt=r.t-t;
    assert(r.height>=-1e-7&&r.height<=site.rise+1e-7);
    if(r.height>1e-6)assert.equal(r.lock,1);
    assert(Math.abs(r.lock-lock)<1.66*dt+1e-6);
    assert(Math.abs(r.height-h)<=9.36*dt+1e-6);
    peak=Math.max(peak,Math.abs(r.speed));
    if(r.stage!==prev){events.push(r.stage);if(r.stage==='fall')falls++}
    if(prev==='fall'&&r.stage==='fall')assert(Math.abs((v-r.speed)-9.81*dt)<1e-6);
    if(i%hz===0)samples.push(r.height);
    prev=r.stage;
  }
  assert.equal(r.lock,0);assert.equal(r.height,0);assert.equal(r.speed,0);
  if(!Number.isFinite(exit)){
    assert.equal(falls,drop?2:0);
    assert(samples.slice(9,15).every(h=>h===site.rise));
    if(drop)assert.equal(events.join(),'board,lift,view,fall,brake,pause,fall,brake,low,return,land');
  }
  return samples;
}
for(const drop of [false,true]){
  const ref=trip(drop,120);
  for(const hz of [10,24,30,60,120]){
    assert.deepEqual(trip(drop,hz),ref);
    for(const t of [0,.4,1.45,1.5,3,5.4,8.7,9.41,12,15.75,16.01,16.65,17.64,18.2,21.4,22,22.46,23.62,24.6,25.1,26.3,27.38,28.49,28.8,29.7])
      trip(drop,hz,t);
  }
}
assert(peak<9.31);
console.log('Two modes, 5 frame rates,',returns,'safe returns, peak speed',peak);
