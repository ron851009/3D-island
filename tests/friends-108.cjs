'use strict';
// Real r128 geometry and controllers, no browser, external packages or WebGL.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),make=require('./ruins-fixture.cjs');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f));
const html=read('index.html').toString(),ui=read('js/ui.js').toString();
assert(!/friend-count|好感度|updateFriendCounter|♥.*affinity/.test(html+ui+read('js/post-office.js')));
assert(!/Math.min\(5,aff\+1/.test(read('js/dream-market.js')));
assert(html.includes('friend-calico.js')&&html.indexOf('friend-calico.js')<html.indexOf('debug.js'));
assert.match(ui,/if\(inter.type==='friend'\)/);
assert.match(read('js/loop.js').toString(),/!IslandFriends.active && bestAnimal/);

function workshop(){
  const k=make(),{run,c,part,state}=k;
  Object.assign(c,{COOK_RECIPES:[{id:'soup',name:'湯',icon:'🍵'}],NPC_FAVORITE_DISH:{painter:'soup'},
    awardShellCoins(n){state.shellCoins+=n},audio:{playShardCollect(){}},spawnHearts(){},spawnBurst(){},showToast(){}});
  Object.assign(state,{dishBag:{soup:3},npcAffinity:{painter:4},shellCoins:2});
  run(part('ui','function giftDishToNPC','if (giftBtn) {'));
  for(let i=0;i<3;i++)c.giftDishToNPC(k.n);
  assert.equal(state.npcAffinity.painter,4);assert.equal(state.shellCoins,137);
  assert.equal(state.giftsGiven,3);assert.equal(state.dishBag.soup,0);
  assert.deepEqual(Object.keys(state.friendMemories),[]);
}

function checkShot(k){
  const {n,P,state,c,part,run,THREE:T}=k;
  const {camera}=c,el={style:{}};
  const range=run('(dt)=>{'+part('loop','const desiredCamDist =','// V39: Smooth Third-Person Camera')+'}');
  const yaw=Math.atan2(-6,.2),target=state.pos.clone();
  target.y+=1.33;state._smoothCamTarget=target;
  for(const dims of [[320,568],[390,844],[402,874],[768,1024]]){
    for(const [w,h] of [dims,dims.slice().reverse()]){
      c.innerWidth=w;c.innerHeight=h;camera.aspect=w/h;
      camera.fov=camera.aspect>=1.2?54:camera.aspect<.75?62:58;
      camera.updateProjectionMatrix();state.camDist=11.2;
      for(let i=0;i<155;i++){
        const d=state.camDist;range(1/30);
        assert(state.camDist<=d&&d-state.camDist<=.10001);
      }
      camera.position.set(Math.sin(yaw)*Math.cos(.2),Math.sin(.2),Math.cos(yaw)*Math.cos(.2))
        .multiplyScalar(state.camDist).add(target);
      camera.lookAt(target);camera.updateMatrixWorld();
      for(const v of [n.group.position,state.pos]){
        const p=v.clone().add(new T.Vector3(0,1,0)).project(camera);
        assert(Math.abs(p.x)<.86&&Math.abs(p.y)<.87);
      }
      assert(P.caption(el));
      assert(parseFloat(el.style.left)>=109&&parseFloat(el.style.left)<=w-109);
      assert(parseFloat(el.style.top)>=77&&parseFloat(el.style.top)<h*.64);
    }
  }
}

function together(){
  const k=make(),{F,P,state,pos,wait,frame,until,n,saved,classes,bench}=k,A=k.withCat();
  state.camYaw=-1.53;
  until(()=>P.phase==='ask');classes.add('modal');frame();assert(!F.active);
  classes.clear();wait(10);assert(!n.windVisit&&!saved.length);
  F.travel();pos(-80.2,12.85);until(()=>A.phase==='pause');
  state.fishingPhase='waiting';frame();assert(!F.active&&!saved.length);
  state.fishingPhase='idle';F.travel();pos(-76,17.65);until(()=>P.phase==='ask');
  pos(-72.85,18.1);
  const invite=P.prompt({spot:bench});invite.use();until(()=>P.phase==='wind');
  wait(3.35);assert(state.friendMemories.painter&&!state.friendMemories.dialCat);
  checkShot(k);state.sittingSpot.standBeside();state.sittingSpot=null;frame();
  assert(k.c.bodyClear7(state.pos.x,state.pos.y,state.pos.z));
  wait(11);assert(!n.windVisit);F.travel();pos(-80.2,12.85);state.camYaw=-.24;
  until(()=>A.phase==='pause');A.prompt(null).use();
  // Take the first step without waiting for the rub to end.
  for(let i=1;i<=47;i++){
    pos(-80.2+i*.019,12.85-i*.073);frame();
    assert(!(P.line&&A.phase));assert.notEqual(F.active,P);
  }
  until(()=>A.phase==='part',5);
  const both=JSON.parse(saved.at(-1));
  assert.deepEqual(Object.keys(both).sort(),['dialCat','painter']);
  const again=make('?friends=1',both),a=again.withCat();
  again.until(()=>again.P.phase==='hello');again.wait(13);
  again.F.travel();again.pos(-80.2,12.85);again.until(()=>a.phase==='back');
  again.until(()=>a.phase==='wait');assert(F.distance(a.cat,both.dialCat)<.56);
  again.wait(17);assert.equal(again.saved.length,0);
  a.cat.snackFollowing=true;again.pos(0,0);again.wait(.1);
  assert(!a.cat.snackFollowing);
  // The plaza can be empty for long stretches. No route, save or DOM
  // scan while the player is across the water.
  let scans=0;again.c.isVistaBarBlockedByUI=()=>{scans++;return false};
  again.advance(600);assert.equal(scans,0);assert.equal(again.saved.length,0);
}

async function geometry(){
  const ctx=vm.createContext({console,URL,Blob,TextDecoder,TextEncoder,Uint8Array,ArrayBuffer,navigator:{userAgent:'Node'}});
  ctx.self=ctx.window=ctx;
  for(const s of ['three.min','GLTFLoader','cat','animal-rigs'])
    vm.runInContext(read('js/'+s+'.js').toString(),ctx);
  const T=ctx.THREE,point=new T.Vector3();
  T.TextureLoader.prototype.load=(_,ready)=>ready(new T.Texture());
  const glb=file=>new Promise((ok,fail)=>new T.GLTFLoader().parse(Uint8Array.from(read(file)).buffer,'',res=>ok(res.scene),fail));
  const [cat,seat]=await Promise.all(['cat.glb','village-bench.glb'].map(glb));
  const rig=ctx.makeAnimalRig('cat',cat.getObjectByProperty('isMesh',true),10/11),m=rig.mesh;
  for(const sit of [0,.25,.5,.75,1]){
    rig.update({time:1,dt:.03,greeting:{sit,ears:1,look:.1,rub:0}});m.updateMatrixWorld(true);
    const paws=new Map(),ids=m.geometry.attributes.skinIndex;
    for(let i=0;i<ids.count;i++){
      const key=m.skeleton.bones[ids.getX(i)].name;
      if(!key.endsWith('.paw'))continue;
      m.boneTransform(i,point);paws.set(key,Math.min(paws.get(key)??Infinity,point.y));
    }
    assert.equal(paws.size,4);
    for(const y of paws.values())assert(Math.abs(y)<.007,'floating paw '+y);
  }
  const {until,P,n,bench,wait}=make();until(()=>P.phase==='bench');wait(.4);
  const size=new T.Box3().setFromObject(seat).getSize(point);
  seat.scale.multiply(new T.Vector3(2.25/size.x,1.43/size.y,.93/size.z));
  const box=new T.Box3().setFromObject(seat);
  seat.position.sub(new T.Vector3(box.getCenter(point).x,box.min.y+.06,point.z));
  seat.updateMatrixWorld(true);
  const ray=new T.Raycaster(new T.Vector3(-.49,2,.17),new T.Vector3(0,-1,0));
  const level=ray.intersectObject(seat,true)[0].point.y;
  const space=new T.Matrix4().makeRotationY(bench.facing);
  space.setPosition(bench.x,bench.y-.58,bench.z);
  n.group.updateMatrixWorld(true);
  const actor=n.motion.mesh,map=space.invert().multiply(actor.matrixWorld);
  let foot=Infinity,lap=Infinity;
  const ids=actor.geometry.attributes.skinIndex;
  for(let i=0;i<ids.count;i++){
    const name=actor.skeleton.bones[ids.getX(i)].name;
    actor.boneTransform(i,point).applyMatrix4(map);
    if(name==='lap')lap=Math.min(lap,point.y);
    if(/^(boot|shin)/.test(name))foot=Math.min(foot,point.z);
  }
  assert(foot>.46,'feet intersect front slat');
  assert(Math.abs(lap-level)<.025,'skirt misses seat '+lap+' vs '+level);
  console.log('108 OK: shared visits, interruptions, 8 views, legacy gifts, 4 paws, bench and skirt',level.toFixed(3),lap.toFixed(3));
}

workshop();together();geometry().catch(e=>{console.error(e);process.exitCode=1});
