'use strict';
// node tests/streaming.cjs — staging must never change what is live.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const ctx=vm.createContext({innerWidth:874,innerHeight:402,MAP_LANDMARKS:[]});
ctx.window=ctx.self=ctx;
for(const file of ['three.min','assets']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',file+'.js'),'utf8'),ctx,{filename:file});
}
const T=ctx.THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera();
const boatState={speed:16.8,yaw:Math.PI/2};
const state={started:true,vel:new T.Vector3()};
Object.assign(ctx,{scene,camera,boatState,state});
let work=0,live=0,released=0;
for(const steps of [8,5]){
  ctx.detailZone(0,0,function*(root,items){
    const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
    mesh.geometry.addEventListener('dispose',()=>released++);
    root.add(mesh);
    for(let i=1;i<=steps;i++){
      assert(!root.parent);
      items.push(++work);
      if(i<steps)yield;
    }
  },()=>live--,items=>{assert.equal(items.length,steps);live++});
}
function step(z,preload=false){
  camera.position.set(0,4,z-5);
  work=0;
  ctx.streamScenery(0,z,preload);
  assert.equal(live,scene.children.length);
  return work;
}
for(const [boat,glide,speed] of [[true,false,16.8],[false,false,5.6],[false,true,13]]){
  state.sailing=boat;state.gliding=glide;state.vel.z=boat?0:speed;
  const threshold=78+(boat?0:speed*(glide?2.6:1.6));
  let batches=0;
  for(let frame=115;frame>=-1;frame--){
    const advanced=step(-threshold-frame*speed/30);
    assert(advanced<=1);
    batches+=advanced;
    assert.equal(live,frame<0?2:0);
  }
  assert.equal(batches,13);
  step(-160);
  assert.equal(live,0);
}
assert.equal(released,6);
state.sailing=true;state.gliding=false;state.vel.set(0,0,0);
assert.equal(step(-94),1);
assert.equal(live,0);
step(-170,true);
assert.equal(released,7);
assert.equal(step(0,true),13);
assert.equal(live,2);
console.log('PASS boat turn, walk, glide, cancellation, immediate map entry');
