const assert=require('node:assert/strict');
const {THREE,T,run}=require('./coast-fixture.cjs')(['coast-art','coast-ride']);
const {ride,sample,dispatch,stopAt,stage}=run('CoastRide'),m=ride.build(new THREE.Group());
let vmax=0;
for(const fps of [15,24,30,60,90,120]){
  const a={t:0},steps=Math.ceil(fps*ride.duration),stages=new Set();
  let last=0,speed=0;
  for(let j=0;j<=steps;j++){
    a.t=j/fps;
    m.pose(a.t,1/fps,a);
    assert(a.s>=last&&a.s<=T.length);
    assert(Math.abs(a.speed-speed)*fps<7.5,'abrupt acceleration');
    assert(m.car.position.distanceTo(T.point(a.s,new THREE.Vector3()))<1e-7);
    if(a.t<=dispatch||a.t>=stopAt)assert.equal(a.speed,0);
    if(a.s>5&&a.s<32)assert(Math.abs(a.speed-3.72)<1e-8);
    stages.add(stage(a.s));vmax=Math.max(vmax,a.speed);
    last=a.s;speed=a.speed;
  }
  assert.equal(stages.size,7);
  assert.equal(a.s,T.length);assert.equal(a.speed,0);
  m.stop();assert(m.car.position.distanceTo(T.point(0,new THREE.Vector3()))<1e-8);
}
const jump={};sample(3e3,jump);assert.equal(jump.s,T.length);assert(vmax>12&&vmax<=14.4);
console.log('PASS 82 lift, crest, gravity, tunnel, banking and station brake at 6 rates',{duration:ride.duration,vmax});
