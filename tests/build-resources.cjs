'use strict';
// node tests/build-resources.cjs — previews, replacements and deletion.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const ctx=vm.createContext({});
ctx.self=ctx.window=ctx;
for(const file of ['three.min','assets']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',file+'.js'),'utf8'),ctx,{filename:file});
}
const T=ctx.THREE,gem=new T.Texture();
function watch(o){
  let calls=0;
  o.addEventListener('dispose',()=>calls++);
  return ()=>calls;
}
function mesh(){
  const g=new T.BoxGeometry(1,2,3);
  g.computeBoundingBox();
  return new T.Mesh(g,new T.MeshStandardMaterial({map:gem}));
}
const chair=mesh(),tree=mesh();
ctx.template=new T.Group();
ctx.template.add(chair);
ctx.tree=tree;
ctx.woodTone=()=>{};
vm.runInContext('benchTemplate=template;sakuraSource=tree;',ctx);
const protectedResources=[gem,chair.geometry,chair.material,tree.geometry,tree.material].map(watch);
for(const fit of [ctx.fitBuildBench,ctx.fitBuildSakura]){
  for(let i=0;i<60;i++){
    const root=new T.Group(),tmp=mesh();
    root.add(tmp,tmp.clone());
    const old=[tmp.geometry,tmp.material].map(watch);
    fit(root);
    assert.deepEqual(old.map(count=>count()),[1,1]);
    const built=root.getObjectByProperty('isMesh',true);
    assert([chair.geometry,tree.geometry].includes(built.geometry));
    const paint=watch(built.material);
    ctx.clearBuildParts(root);
    ctx.clearBuildParts(root);
    assert.equal(paint(),1);
    assert.equal(root.children.length,0);
  }
}
assert(protectedResources.every(count=>count()===0));
console.log('PASS 120 late replacements, private buffers released once, template geometry and maps retained');
