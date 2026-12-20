'use strict';
// From the repository root: node tests/train-seat.cjs (Node 20+, no WebGL).
// Exercise the actual seated skeletons, not the bind-pose bounding boxes.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f));
const ctx=vm.createContext({console,URL,Blob,TextDecoder,TextEncoder,Uint8Array,ArrayBuffer, navigator:{userAgent:'Node'}});
ctx.self=ctx.window=ctx;
const run=src=>vm.runInContext(src,ctx);
function load(file){vm.runInContext(read('js/'+file+'.js').toString(),ctx,{filename:file+'.js'})}
for(const f of ['three.min','GLTFLoader','village-parts','family-art','family-motion','tailoring','railway'])load(f);
const T=ctx.THREE,car=new T.Group(),rider=new T.Group(),girl=run("familyArt.make('girl')");
const group=()=>new T.Group();
Object.assign(ctx,{littleGirl:girl,playerGroup:rider,renderer:{},state:{started:true,trainRiding:true,
  grounded:true,facing:0,fishingPhase:'idle',vel:new T.Vector3()},VillaLife:{},islandFamily:{members:{}},
  oceanUniforms:{uTime:{value:0}},GirlFace:{},glbProtagonist:{wrap:group(),bones:{}},
  hlCap:new T.Mesh(new T.CylinderGeometry()),loadGlbSmart:(_,file,ready)=>{ctx.install=ready}});
for(const id of ['fishingRodGroup','marshmallowStick','emoteLanternOrb','hatSlot','crownHatG','hipLantern','gliderGroup'])
  ctx[id]=group();
ctx.marshmallowStick.visible=false;
rider.add(ctx.glbProtagonist.wrap);
ctx.glbProtagonist.wrap.add(girl.mesh);
load('traveller');
const motion=run('familyMotion'),rail=run('IslandRail'),tailor=run('islandTailor'),avatar=run('islandTraveller');
T.TextureLoader.prototype.load=function(url,ready){ready(new T.Texture())};
function glb(file){
  const data=Uint8Array.from(read(file));
  return new Promise((ok,fail)=>new T.GLTFLoader().parse(data.buffer,'',ok,fail))
}

function verify(cut){
  const live=avatar.live,mesh=live?.mesh||girl.mesh;
  const id=(live?'GLB':'fallback')+' '+(cut||'denim');
  tailor.fit(mesh,cut,!!live);
  const pt=new T.Vector3(),local=new T.Matrix4();
  for(const pitch of [0,-.071,.088]){
    car.position.set(46,17,-79);
    car.rotation.set(pitch,1.74+pitch,0,'YXZ');
    car.updateMatrixWorld(true);
    ctx.state.facing=car.rotation.y;
    rail.seatRider(car,rider);
    motion.pose(girl,'seat',1,1/30);
    live?.tick(1,1/30);
    rider.updateMatrixWorld(true);
    local.copy(car.matrixWorld).invert().multiply(mesh.matrixWorld);
    let contact=Infinity,sole=Infinity;
    for(let i=0;i<mesh.geometry.attributes.position.count;i++){
      mesh.boneTransform(i,pt).applyMatrix4(local);
      sole=Math.min(sole,pt.y);
      if(Math.abs(pt.x)<.30&&pt.z>-.66&&pt.z<-.204)contact=Math.min(contact,pt.y);
    }
    const gap=contact-car.userData.seatEdge.y;
    assert(gap<=.001&&gap>-.035,id+' seat gap '+gap+' m');
    assert(sole>.78,id+' shoe below the floor');
    assert(rider.quaternion.angleTo(car.quaternion)<1e-6,id+' lost carriage pitch');
  }
}

module.exports={T,run,ctx,group,glb,avatar,tailor,rail,motion,rider,girl,car};
if(require.main===module)(async()=>{
  // Measure the painted plank independently from the gameplay anchor.
  const skin=(await glb('island-train.glb')).scene.getObjectByName('Carriage');
  const ray=new T.Raycaster(new T.Vector3(0,2,-.41),new T.Vector3(0,-1,0));
  const top=ray.intersectObject(skin,true)[0].point.y;
  assert(Math.abs(top-1.131)<.001,'Carriage seat changed, recheck its offline counterpart');
  car.userData.seatEdge=new T.Vector3(0,top,-.20);
  const cuts=[undefined,'regatta','harvest','blossom','postman','parkdress'];
  for(const cut of cuts)verify(cut);
  ctx.install(await glb('protagonist.glb'));
  assert(avatar.live,'Missing main traveller');
  for(const cut of cuts)verify(cut);
  console.log('PASS train seats, 2 rigs x '+cuts.length+' cuts x 3 slopes');
})().catch(err=>{console.error(err);process.exitCode=1});
