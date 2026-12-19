'use strict';
// Project the actual seats and collectible water area into phone and tablet
// viewports, using the same r128 projection as the live game.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {THREE:T,run,sandbox,B,root}=require('./dolphin-fixture.cjs')('dolphin-boats','dolphin-motion','dolphin-spray','dolphin-stars');
const state={camZoom:1.48,camYaw:0,camPitch:.65,market:{stamps:{}}};
const noop=()=>{};
Object.assign(sandbox,{state,document:{body:{classList:{add:noop,remove:noop}}},
  islandFamily:{status:{}},audio:{audible:()=>false},DreamMarket:{registerRide:noop},
  ParkFamily:{unseat:noop},cancelIslandTouches:noop});
run(fs.readFileSync(path.join(__dirname,'../js/dolphin-ride.js'),'utf8'));
const D=run('DolphinRide'),r=D.ride;
let ticks=0;
while(!r.prepare())assert(++ticks<=7);
const m=r.model=r.build(root);
assert.equal(run('TideArt.staged.size'),0);
function snapshot(){
  const g=new Set();let tris=0,calls=0;
  root.traverse(o=>{
    if(!o.isMesh)return;
    g.add(o.geometry);
    if(!o.visible)return;
    calls++;tris+=o.geometry.index.count/3*(o.isInstancedMesh?o.count:1);
  });
  return {ids:[...g].map(e=>e.uuid),tris,calls};
}
m.pose(0,0,null);
const base=snapshot();
assert(base.calls<=7&&base.tris<31000);
const cam=new T.PerspectiveCamera(54,1,.2,960),v=new T.Vector3(),max=[0,0];
const views=[[402,874],[874,402],[320,568],[568,320],[390,844],[844,390],[768,1024],[1024,768]];
function check(p){
  p.project(cam);
  assert(Math.abs(p.x)<.98&&Math.abs(p.y)<.98&&p.z>0&&p.z<1,'outside '+JSON.stringify(p));
  max[0]=Math.max(max[0],Math.abs(p.x));max[1]=Math.max(max[1],Math.abs(p.y));
}
for(const challenge of [true,false]){
  const a={t:0,score:0,booking:{party:'all',challenge}};
  m.start(a);
  const dir=new T.Vector3();
  for(let i=0;i<1350;i++){
    a.t=(i+1)/30;
    dir.set(Math.sin(a.t),0,Math.cos(a.t));
    state.camYaw=a.t*.481;state.camPitch=challenge?.94:.65;
    m.pose(a.t,1/30,a,dir,i%243<130);
    root.updateMatrixWorld(true);
    const z=snapshot();
    assert.deepEqual(z.ids,base.ids);
    assert(z.calls<=11&&z.tris<33500);
    for(const [w,h] of views){
      cam.aspect=w/h;cam.fov=cam.aspect>=1.2?54:cam.aspect<.75?62:58;
      cam.zoom=D.zoom(cam.aspect,a);cam.updateProjectionMatrix();
      D.view(a,cam,1/30);cam.updateMatrixWorld();
      assert(Math.abs(cam.matrixWorld.elements[1])<1e-6);
      for(const j of (challenge?[0,1,2,3]:[0,3])){
        m.seats[j].getWorldPosition(v);check(v);
        m.seats[j].getWorldPosition(v);v.y+=j===0?.88:j===3?.55:1.19;check(v);
      }
      if(challenge)for(const q of m.tokens.stars)if(q.mesh.visible)check(q.mesh.getWorldPosition(v));
    }
  }
  m.stop(a);assert.equal(state.camZoom,1.48);
  assert.deepEqual(snapshot(),base);
}
console.log('Dolphin ride geometry and camera',ticks,base.calls,base.tris,'max NDC',max,'views',views.length);
