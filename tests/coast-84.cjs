const assert=require('node:assert/strict');
const state={market:{family:{go:false}},camZoom:1.31,pos:{},facing:.5},sounds=[];
const audio={audible:()=>true,levels:{effects:true},field:{one:(key,...opts)=>sounds.push([key,...opts])}};
const {THREE,T,run,sandbox,R}=require('./coast-fixture.cjs')(['coast-art','coast-ride'],{state,audio});
sandbox.document={getElementById:()=>({})};
sandbox.islandFete={};sandbox.window=sandbox;sandbox.familyMotion={pose(){}};
const r=R.rides.find(r=>r.id==='coaster'),root=new THREE.Group();
root.position.set(T.x,T.y,T.z);
const m=r.model=r.build(root),a={t:0,ride:r,score:0};
const members={};
for(const id of ['dad','mom','pup']){
  const mesh=new THREE.Group();mesh.visible=false;members[id]={id,mesh,offset:0};
}
// Replace the active trip for the family module only, no DOM required.
const deps={get active(){return a}};
const familyTrip=sandbox.ParkFamily=run('(StarRides=>{'+require('node:fs').readFileSync(require('node:path').join(__dirname,'../js/park-family.js'),'utf8')+';return ParkFamily})')(deps);
const point=new THREE.Vector3(),q=new THREE.Quaternion();
for(const invite of ['solo','mom','all']){
  state.market.family.go=invite==='all';m.start(a);a.score=0;
  const old=sounds.length;
  for(let i=0;i<r.duration*30;i++){
    a.t=i/30;m.pose(a.t,1/30,a);
    const arranged=familyTrip.arrange(members,a.t,1/30,invite==='mom'?'mom':'');
    assert.equal(arranged,invite!=='solo');
    for(const [j,actor] of Object.values(members).entries()){
      const on=invite==='all'||actor.id===invite;
      assert.equal(actor.mesh.visible,on);
      if(!on)continue;
      const chair=m.seats[j+1];
      assert(actor.mesh.quaternion.angleTo(chair.getWorldQuaternion(q))<1e-6);
      chair.worldToLocal(point.copy(actor.mesh.position));
      assert(Math.abs(point.x)<1e-6&&Math.abs(point.z)<.28);
      assert(actor.mode===(actor.id==='pup'?'sit':'seat'));
    }
    if(a.action.includes('快鳴笛')){
      const score=a.score;
      m.tap(a);m.tap(a);assert.equal(a.score,score+1);
    }
  }
  assert.equal(a.score,3);assert.equal(sounds.length-old,3);
  m.stop(a);
  for(const {mesh} of Object.values(members)){
    assert(!mesh.visible);assert.equal(mesh.rotation.z,0);assert.equal(mesh.rotation.x,0);
  }
}
a.t=0;m.start(a);a.score=0;m.pose(0,.03,a);audio.levels.effects=false;
m.tap(a);assert.equal(sounds.length,9);assert.equal(a.score,0);
console.log('PASS 84 solo, one companion, whole family, three whistle cues, mute, release');
