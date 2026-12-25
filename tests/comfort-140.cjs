'use strict';
// node tests/comfort-140.cjs — stick, camera glide, gentle follow, jump grace and travelling shadows.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(path.join(__dirname,'../js/'+n+'.js'),'utf8');
const between=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,a);return s.slice(i,j)};
let clock=1000;
const nodes={},saved={};
const node=id=>nodes[id]??={addEventListener:(t,f)=>nodes[id][t]=f,setAttribute(){},style:{},textContent:''};
const ctx=vm.createContext({console,performance:{now:()=>clock},
  document:{getElementById:node,body:{classList:{contains:()=>false}}},
  trialStorage:{getItem:k=>saved[k]??null,setItem:(k,v)=>saved[k]=v},showToast(){},
  VillaCamera:{drag:v=>v},StarRides:{},islandFete:{},
  camTouchId:null,joyTouchId:null,joyMoved:false,mouseDragging:false,
  audio:{init(){},playJump(){}},spawnBurst(){},spawnExpandingRing(){},IslandRail:{}});
ctx.window=ctx.self=ctx;
const run=s=>vm.runInContext(s,ctx);
run(read('three.min'));
run('var state={started:true,pos:new THREE.Vector3(),vel:new THREE.Vector3(),camYaw:0,camPitch:.3,jumpsLeft:2,airTime:0},input={jumpAt:0};');
run(read('comfort').replace('const islandComfort=','var islandComfort='));
const C=ctx.islandComfort,s=ctx.state;
const frames=(n,x=0,dt=1/60)=>{for(let i=0;i<n;i++){clock+=dt*1000;C.frame(dt,x)}};

// A flick coasts to a stop at the same place at 30, 60 and 120 fps.
const ends=[30,60,120].map(fps=>{
  s.camYaw=0;ctx.camTouchId=1;C.grab();
  for(let i=0;i<8;i++){clock+=16;C.track(.03,0)}
  ctx.camTouchId=null;C.release(true);frames(fps*2,0,1/fps);
  const end=s.camYaw;frames(fps,0,1/fps);assert.equal(s.camYaw,end);
  return end;
});
assert(ends.every(e=>e>.05&&e<.45),ends.join());
assert(Math.max(...ends)-Math.min(...ends)<.05,ends.join());
// A finger that rests before lifting keeps the chosen view.
ctx.camTouchId=1;C.grab();for(let i=0;i<8;i++){clock+=16;C.track(.03,0)}
clock+=150;ctx.camTouchId=null;C.release(true);s.camYaw=0;frames(60);assert.equal(s.camYaw,0);

// The follow waits, stays slow, and ignores straight walking and the off switch.
ctx.joyTouchId=2;ctx.joyMoved=true;clock+=2000;
frames(60,0);assert.equal(s.camYaw,0);
frames(60,1);assert(s.camYaw<-.1&&s.camYaw>-.55,String(s.camYaw));
s.inHouse=true;frames(30,1);let held=s.camYaw;frames(30,1);assert.equal(s.camYaw,held);s.inHouse=false;
nodes['follow-btn'].click();frames(30,1);held=s.camYaw;frames(60,1);assert.equal(s.camYaw,held);
assert.equal(saved['island-follow-v1'],'off');
nodes['look-btn'].click();assert.equal(C.speed,1.45);assert.equal(saved['island-look-v1'],'快');

// Jump grace: just off a ledge, and just before landing. Nothing else changes.
run(between(read('state'),'function triggerJump()','function windCharmActive()'));
Object.assign(s,{grounded:false,jumpsLeft:2,airTime:.08});s.vel.y=-1;ctx.triggerJump();
assert.equal(s.vel.y,10.6);assert.equal(s.jumpsLeft,1);
ctx.triggerJump();assert.equal(s.vel.y,9.8);assert.equal(s.jumpsLeft,0);
s.vel.y=-5;ctx.triggerJump();assert.equal(s.vel.y,-5);
clock+=100;s.grounded=true;s.jumpsLeft=2;ctx.landJump();assert.equal(s.vel.y,10.6);
s.grounded=false;s.jumpsLeft=0;s.vel.y=-5;ctx.triggerJump();clock+=300;s.grounded=true;ctx.landJump();assert.equal(s.vel.y,-5);

// The thumb never gets more than the slack away from the stick.
run('var joyCenter={x:100,y:200},joyMax=42,joyKnobDirty=false,joyBaseDirty=false;');
run(between(read('input'),'function trailJoystick','// Input is immediate'));
ctx.trailJoystick(150,200);assert.equal(ctx.joyCenter.x,100);
ctx.trailJoystick(300,200);assert.equal(ctx.joyCenter.x,237);

// Shadows: every island in range, whole-texel steps, both sizes, open indoors.
run('var highQuality=true,renderer={shadowMap:{},capabilities:{maxTextureSize:8192}},sunLight=new THREE.DirectionalLight(),d=46;sunLight.position.set(-70,36,-65);');
run(between(read('scene'),'const sunRig=','const rimLight').replace('const sunRig=','var sunRig='));
const cam=run('new THREE.PerspectiveCamera()'),L=ctx.sunLight;
for(const [high,size] of [[true,1024],[false,1024]]){
  ctx.highQuality=high;
  for(const [x,z] of [[0,32],[111,-50],[-93,85],[161,-75]]){
    cam.position.set(x,14,z+11);cam.lookAt(x,6,z);cam.updateMatrixWorld();
    ctx.sunRig.follow(cam,6,1);ctx.sunRig.follow(cam,6,1);
    assert.equal(L.shadow.mapSize.x,size);
    const dir=L.position.clone().sub(L.target.position).normalize();
    assert(dir.distanceTo(run('new THREE.Vector3(-70,36,-65).normalize()'))<1e-9);
    assert(Math.hypot(L.target.position.x-x,L.target.position.z-z)<20);
    const right=run('new THREE.Vector3(0,1,0)').cross(dir).normalize(),u=L.target.position.dot(right)/(92/size);
    assert(Math.abs(u-Math.round(u))<1e-6);
  }
}
s.inHouse=true;for(let i=0;i<60;i++)ctx.sunRig.follow(cam,6,1/60);assert(L.shadow.radius<.01);
L.shadow.map={dispose(){}};let drawn=0;
for(let i=0;i<20;i++){ctx.sunRig.follow(cam,6,1/60);drawn+=ctx.renderer.shadowMap.needsUpdate}assert.equal(drawn,0);
s.inHouse=false;for(let i=0;i<20;i++){ctx.sunRig.follow(cam,6,1/60);drawn+=ctx.renderer.shadowMap.needsUpdate}assert.equal(drawn,20);
// The bundled three.js must still contain the line that the fading rim replaces.
run(between(read('scene'),'THREE.ShaderChunk.shadowmap_pars_fragment=','const sunRig='));
assert(run('THREE.ShaderChunk.shadowmap_pars_fragment').includes('shadowRadius, 0.0, 1.0'));
console.log('PASS glide at 30/60/120 fps, gentle follow, saved settings, jump grace, trailing stick, shadows on four islands');
