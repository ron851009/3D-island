'use strict';
const assert=require('node:assert/strict');
const kit=require('./pirate-fixture.cjs')('pirate-motion');
const {site,run,T}=kit,M=run('PirateMotion');
function trial(fps,exit=Infinity,auto=false){
  const r={t:0,duration:M.duration},samples=[];
  M.start(r);
  let peak=0;
  for(let n=1;r.t<r.duration-1e-8;n++){
    const a=r.angle,b=r.lock,t=r.t;
    if(t>=exit-1e-8){M.dock(r);M.dock(r)}
    r.t=Math.min(r.duration,n/fps);
    M.step(r,r.t-t,!auto&&t<16-1e-8);
    peak=Math.max(peak,Math.abs(r.angle));
    assert(Math.abs(r.angle)<=site.limit);
    assert(Math.abs(r.angle-a)<1.31*(r.t-t)+1e-6,[r.t,a,r.angle]);
    assert(Math.abs(r.lock-b)<1.7*(r.t-t)+1e-6);
    if(r.lock<.999)assert.equal(r.angle,0);
    if(n%fps===0)samples.push(r.angle);
  }
  assert.equal(r.angle,0);assert.equal(r.lock,0);
  assert(r.t<=exit+5.36+1/fps);
  if(!Number.isFinite(exit))assert(auto?peak<.27&&peak>.25:peak>.765);
  return samples;
}
const ref=trial(120);
for(const fps of [10,24,30,60,120]){
  trial(fps,Infinity,true);
  trial(fps).forEach((v,i)=>assert(Math.abs(v-ref[i])<.002));
  for(const t of [0,.4,1.4,1.53,3,6,9,13,20,24,26.8,28.9,29.7])trial(fps,t);
}
const {R,event,stamps,tick,by}=require('./pirate-pad.cjs')(kit);
const r={...site,id:'pirate',duration:M.duration,reach:2.3,localBuild:true,
  build:root=>({seats:[root],start:M.start,dock:M.dock,pose(t,dt,r,m,h){if(r)M.step(r,dt,h)}})};
R.add(r);tick();R.begin(r);
for(const e of ['pointerup','pointercancel','lostpointercapture','orientationchange','visibilitychange','blur','keyup']){
  event(e==='keyup'?'keydown':'pointerdown');tick(.25);
  const power=R.active.power;
  assert(by('ride-go').classList.contains('pressed'));
  event('pointerup',2);assert(by('ride-go').classList.contains('pressed'));
  event(e);tick(.25);
  assert(R.active.power<power&&!by('ride-go').classList.contains('pressed'));
}
R.leave();assert(R.active.aborted);
for(let i=0;i<180;i++)tick();
assert(!R.active&&!stamps.length);
console.log('5 frame rates, 65 interrupted trips, 7 input releases, natural docking OK');
