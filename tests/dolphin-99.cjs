const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {sandbox,run,root,B,THREE:T}=require('./dolphin-fixture.cjs')('dolphin-boats','dolphin-motion','dolphin-spray','dolphin-stars');
const state={pos:new T.Vector3(),camZoom:1.45,market:{family:{go:false}}};
const noop=()=>{};
Object.assign(sandbox,{window:sandbox,document:{body:{classList:{add:noop,remove:noop}},getElementById:noop},
  state,islandFamily:{status:{}},audio:{audible:()=>false},cancelIslandTouches:noop,
  islandFete:{},familyMotion:{pose:noop},DreamMarket:{registerRide:noop}});
const src=name=>fs.readFileSync(path.join(__dirname,'../js/'+name+'.js'),'utf8');
run(src('dolphin-ride'));
const r=run('DolphinRide.ride'),m=r.model=r.build(root);
const deps={},family=run('(StarRides=>{'+src('park-family')+';return ParkFamily})')(deps);
const actors={};
for(const id of ['mom','dad','pup'])actors[id]={id,mesh:new T.Group(),offset:0};
for(const party of ['solo','follow','all']){
  const follow=sandbox.islandFamily.status.follow='mom';
  const a=deps.active={ride:r,t:0,score:0,booking:{party}};
  m.start(a);
  const km=[0,0,0];
  for(let j=0;j<1350;j++){
    a.t+=1/30;
    m.pose(a.t,1/30,a,{x:0,z:0},false);
    family.arrange(actors,a.t,1/30,follow);
    for(const [i,id] of ['dad','mom','pup'].entries()){
      const o=actors[id],on=party==='all'||party==='follow'&&id==='mom';
      assert.equal(o.mesh.visible,on);
      if(on){
        const q=m.seats[i+1].getWorldQuaternion(new T.Quaternion());
        assert(o.mesh.quaternion.angleTo(q)<1e-6);
        const p=m.seats[i+1].worldToLocal(o.mesh.position.clone());
        assert(Math.abs(p.x)<1e-6&&Math.abs(p.y-[-.35,-.28,-.002][i])<1e-6);
      }
      const b=a.fleet[i];km[i]+=Math.hypot(b.vx,b.vz)/30;
    }
  }
  if(party==='all')assert(km[1]>20&&km[2]>20);
  if(party==='solo')assert(km.every(n=>!n));
  m.stop(a);
  for(const o of Object.values(actors))assert(!o.mesh.visible&&!o.trip);
  assert.equal(state.camZoom,1.45);
  assert(!state.market.family.go);
  console.log('Crew',party,'metres',km.map(Math.round));
}
