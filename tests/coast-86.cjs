'use strict';
// Run both worker schedules and transfer the real buffers. Compare every
// coaster vertex, index, colour and normal with the workerless build.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),load=require('./coast-fixture.cjs');
const script=name=>fs.readFileSync(path.join(__dirname,'../js/'+name+'.js'),'utf8');
const fixture=()=>load(['coast-art','coast-ride']);
function inspect({run,THREE},staged){
  const ride=run('CoastRide').ride,root=new THREE.Group();
  let ticks=0;
  while(!ride.prepare()){assert(++ticks<=3)}
  assert.equal(ticks,staged?0:3);
  const model=ride.build(root),parts=new Map();
  let calls=0,tris=0;
  root.traverse(o=>{
    if(!o.isMesh)return;
    assert(o.castShadow&&o.receiveShadow);
    const g=o.geometry;
    calls++;tris+=g.index.count/3;
    parts.set(o.name.slice('star-tide-'.length),g);
  });
  assert.equal(model.gates[0].geometry,model.gates[1].geometry);
  assert.equal(parts.size,6);assert.equal(calls,7);assert(tris<46000);
  assert.equal(run('TideArt.staged.size'),0);
  return parts;
}
const ref=inspect(fixture(),false);
for(const parkFirst of [true,false]){
  const jobs=new Map(),keys=new Set();
  const worker=vm.createContext({console,importScripts(...urls){
    for(const name of urls)vm.runInContext(script(name),worker,{filename:name});
  },close(){},postMessage(msg,transfer){
    const {id,parts,total}=structuredClone(msg,{transfer});
    assert.equal(total,10);assert(!jobs.has(id));jobs.set(id,parts);
    for(const g of parts){assert(g.index.length&&g.sphere.every(Number.isFinite));keys.add(g.key)}
  }});
  worker.self=worker;
  vm.runInContext(script('bay-mesh-worker'),worker);
  const urls=JSON.parse(script('bay-workshop').match(/const modules=(.*);/)[1].replaceAll("'",'"'));
  const portraits=['bake','flower','craft','braid','guest','cap'].map(s=>[s,0xabcdef,0x883346,0xdf7051]);
  worker.onmessage({data:{urls,portraits,parkFirst}});
  assert.equal(jobs.size,10);
  for(const id of ['whale','tea','cruise','coaster',0,1,2,3,4,5])assert(jobs.has(id));
  assert(keys.has('cap')&&keys.has('guest')&&keys.has('awning-3'));
  const f=fixture(),cache=f.run('TideArt.staged'),T=f.THREE;
  for(const part of jobs.get('coaster')){
    const g=new T.BufferGeometry();
    g.setIndex(new T.BufferAttribute(part.index,1));
    for(const [name,array,size] of part.attributes)g.setAttribute(name,new T.BufferAttribute(array,size));
    cache.set(part.key,g);
  }
  assert.equal(cache.size,6);
  const parts=inspect(f,true);
  for(const [key,g] of ref){
    const other=parts.get(key);
    assert.deepEqual(other.index.array,g.index.array);
    for(const name in g.attributes)assert.deepEqual(other.attributes[name].array,g.attributes[name].array);
  }
  console.log('PASS 86',parkFirst?'park first':'market first',jobs.size,'jobs, identical ride meshes and shadow flags');
}
