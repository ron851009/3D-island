'use strict';
// node tests/scenery-draws.cjs — real r128 matrices, no browser required.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const ctx=vm.createContext({});
ctx.window=ctx.self=ctx;
function load(file){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',file+'.js'),'utf8'),ctx,{filename:file});
}
load('three.min');
load('assets');
const T=ctx.THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(58,2,.1,200);
const empty=new T.Mesh(),noop={update(){}},plot={cropGroup:new T.Group()},soil=new T.Group();
soil.position.x=2;soil.add(plot.cropGroup);scene.add(soil);
const sprouts=new T.MeshStandardMaterial(),shell=new T.MeshStandardMaterial();
shell.onBeforeCompile=function pearlTone(){};
function seed(){
  for(let i=0;i<5;i++){
    const obj=new T.Mesh(new T.BoxGeometry(.14,.64,.2),sprouts);
    obj.position.x=i-.5;
    plot.cropGroup.add(obj);
  }
}
seed();
const beachShells=Array.from({length:7},(_,i)=>{
  const mesh=new T.Mesh(empty.geometry,shell);
  mesh.position.set(i-3,1,-1);
  scene.add(mesh);
  return {mesh};
});
Object.assign(ctx,{scene,camera,beachShells,renderer:{shadowMap:{}},farmPlots:[plot],
  islandPaths:noop,quietPlaces:noop,Villa:{X:0,Y:0,U:0,Z:0,sides:[]},ornamentBatches:[],
  sunLight:new T.DirectionalLight(),islandPeaks:[],mountainMat:sprouts,
  terrainMesh:empty,oceanMesh:empty,terrainSegs:8,grassInst:{},stemInst:{},petalInst:{},centerInst:{}});
load('visibility');
const visibility=vm.runInContext('islandVisibility',ctx);
visibility.init();
visibility.shells();
const sources=[...plot.cropGroup.children,...beachShells.map(o=>o.mesh)];
const frustum=vm.runInContext('sceneryView',ctx);
const matrix=new T.Matrix4();
const key=(m,c)=>[c,...m.elements.map(n=>n.toFixed(4))].join(',');
function check(){
  ctx.updateSceneryView();
  scene.updateMatrixWorld(true);
  const wanted=[],drawn=[];
  for(const o of sources){
    if(!o.visible||!frustum.intersectsObject(o))continue;
    wanted.push(key(o.matrixWorld,o.material.id));
    if(o.layers.test(camera.layers))drawn.push(key(o.matrixWorld,o.material.id));
  }
  for(const parent of [scene,soil])for(const b of parent.children){
    if(!b.visible||!b.isInstancedMesh)continue;
    const isShell=parent===scene;
    if(isShell)assert.equal(b.material.onBeforeCompile,shell.onBeforeCompile);
    for(let i=0;i<b.count;i++){
      b.getMatrixAt(i,matrix);
      drawn.push(key(matrix.premultiply(b.matrixWorld),isShell?shell.id:sprouts.id));
    }
  }
  assert.deepEqual(drawn.sort(),wanted.sort());
}
for(let i=0;i<180;i++){
  camera.position.set(0,1,i%2?4:24);
  camera.aspect=i%3?2:.5;camera.updateProjectionMatrix();
  camera.rotation.y=.75*Math.sin(i*.13);
  beachShells[i%7].mesh.visible=i%4!==1;
  beachShells[i%7].mesh.rotation.y=i*.011;
  plot.cropGroup.children[0].visible=i%3!==0;
  check();
}
const old=soil.children.find(o=>o.isInstancedMesh);
let buffers=0,materials=0;
old.addEventListener('dispose',()=>buffers++);
old.material.addEventListener('dispose',()=>materials++);
plot.clearDraws();plot.cropGroup.clear();plot.clearDraws();
assert.equal(old.parent,null);
assert.deepEqual([buffers,materials],[1,1]);
console.log('PASS 180 portrait/landscape, close/far, shell collection, plot cleanup');
