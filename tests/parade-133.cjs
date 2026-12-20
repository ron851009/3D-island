'use strict';
const assert=require('node:assert/strict');
const {run,site:s,park,floor,ground,T,garden,sandbox}=require('./parade-fixture.cjs')('carousel-art','dolphin-bay','jelly-site','pirate-site');
const trees=garden(),paths=run('WishPaths'),gates=['CarouselArt','DolphinBay','JellySite','PirateSite'].map(run);
gates[3].reserve();
function clear(p,b){
  for(const r of gates.slice(0,3))assert(Math.hypot(r.x-p.x,r.z-p.z)>r.radius+b,'deck');
  for(const c of sandbox.colliders){
    const x=p.x-c.x,z=p.z-c.z;
    if(c.type==='box'){
      const u=Math.cos(c.rot),v=Math.sin(c.rot);
      assert(Math.hypot(Math.max(0,Math.abs(u*x-v*z)-c.hx),Math.max(0,Math.abs(v*x+u*z)-c.hz))>b,c.tag);
    }else if(c.r)assert(Math.hypot(x,z)>c.r+b,c.tag);
  }
}
let edge=Infinity,count=0;
for(let j=0;j<720;j++){
  const a=j*Math.PI/360;
  for(const u of [-2.19,0,2.19])for(const v of [-1.03,0,1.03]){
    const p=s.point(u,s.lane+v,a);
    const margin=paths.walk-Math.abs(park.radius(p.x,p.z)-s.lane);
    edge=Math.min(edge,margin);count++;
    assert(paths.paved(p.x,p.z)&&Math.abs(ground(p.x,p.z)-s.y)<.025);
    clear(p,.19);
  }
}
assert(edge>.45);
// Approach from the plaza and the promenade. Include shoulders and a dog.
for(let r=3.15;r<s.lane;r+=.085)for(const u of [-.61,0,.61]){
  const p=s.point(u,r);clear(p,.34);
  assert(paths.paved(p.x,p.z)&&Math.abs(floor(p.x,p.z,s.y,true)-s.y)<.1);
}
for(const g of gates)assert(Math.hypot(g.gx-s.gx,g.gz-s.gz)>s.reach+3.86);
for(const u of [-1.28,0,1.28,.62])clear(s.point(u,s.stand),.48);
const eye=s.point(0,7.6),target=s.point(0,37);
const pos=new T.Vector3(eye.x,s.y+2.45,eye.z);
const ray=new T.Ray(pos,new T.Vector3(target.x,s.y+13,target.z).sub(pos).normalize());
assert(!trees.some(b=>ray.intersectsBox(b)));
for(const fps of [12,24,30,60,120]){
  let slow=Infinity,fast=0;
  for(let i=0;i<3;i++){
    const first=s.phase(0,i);
    assert(Math.abs(s.phase(s.lap,i)-first-2*Math.PI)<1e-8);
    let last=first;
    for(let j=1;j<=fps*s.lap;j++){
      const q=s.phase(j/fps,i),v=(q-last)*fps*s.lane;
      slow=Math.min(v,slow);fast=Math.max(v,fast);last=q;
      if(i>0)assert(Math.abs(s.phase(j/fps,i-1)-q-Math.PI/2)<1e-8);
    }
    assert.equal(s.phase(s.pass[i],i),0);
  }
  assert(slow>.35&&fast<4.25);
}
console.log(count,'lane samples, edge',edge,'m, party + entrances clear, 5 cadences, one lap');
