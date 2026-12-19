const assert=require('node:assert/strict');
const {run,root,sandbox,B}=require('./dolphin-fixture.cjs')('dolphin-boats','dolphin-motion','dolphin-spray');
const M=run('DolphinMotion'),width=run('DolphinBoats.radius')*2;
let notes=0;
sandbox.audio={audible:()=>true,levels:{effects:true},_playTone(){notes++}};
const spray=run('dolphinSpray')(root);
const [a,b,c]=M.fleet();
Object.assign(a,{x:-1,z:0,vx:3,vz:.82});
Object.assign(b,{x:1,z:0,vx:-3,vz:.82});
assert.equal(M.collide(a,b),6);
assert(a.vx<0&&b.vx>0);assert(Math.abs(a.vx+b.vx)<1e-6);
assert(Math.abs(a.vx)<3&&a.vz===.82&&b.vz===.82);
assert.equal(M.collide(a,b),0);
Object.assign(c,{x:4,z:0,vx:2,vz:-.7});
assert.equal(M.wall(c),2);assert(c.vx<0&&c.vz===-.7&&c.x===M.limit);
let worst=0;
for(const hz of [10,24,30,60,120]){
  const r={t:0,fleet:M.fleet()};
  spray.start(r);
  for(let i=0;i<hz*24;i++){
    r.t+=1/hz;
    for(const [j,k] of r.fleet.entries())if(j){k.dx=-k.x*.47;k.dz=.86-k.z*.55}
    M.step(r,1/hz,{x:Math.sin(r.t*1.97),z:Math.cos(r.t*1.97)},true);
    spray.update(r,1/hz);
    assert(spray.mesh.count<=56);
    for(const [j,k] of r.fleet.entries()){
      assert(Math.hypot(k.x,k.z)<M.limit+1e-6);
      for(const q of r.fleet.slice(j+1))worst=Math.max(worst,width-Math.hypot(q.x-k.x,q.z-k.z));
    }
  }
  spray.clear();assert(!spray.mesh.visible);
}
assert(worst<.002,'pinch overlap '+worst);
const r={t:0,fleet:M.fleet()};spray.start(r);notes=0;
r.splash(0,0,4,true,true);r.splash(0,0,4,true,true);
assert.equal(notes,2);
spray.update(r,.016);assert.equal(spray.mesh.count,13);
sandbox.audio.levels.effects=false;r.t=2;r.splash(0,0,4,true,true);
assert.equal(notes,2);
for(let i=0;i<120;i++)spray.update(r,.02);
assert(!spray.mesh.visible);
console.log('Impulse, wall, 3-way squeeze, pooled spray, cooldown and mute, worst overlap',worst);
