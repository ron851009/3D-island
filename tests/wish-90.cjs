const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {site,run,sandbox,THREE,ground}=require('./wish-fixture.cjs')('wish-bridge','wish-paths');
function src(name){return fs.readFileSync(path.join(__dirname,'../js/'+name+'.js'),'utf8')}
const forest=src('forest'),isles=src('islands');
Object.assign(sandbox,{islandTrees:[],woodGrainTex:null});
run(forest.slice(0,forest.indexOf('const pineSpots')));
run(isles.slice(isles.indexOf('const blossomBarkMat'),isles.indexOf('blossomTreeCoords.forEach')));
const original=sandbox.colliders.length;
run(src('wish-garden'));
const fading=run('vistaTreeOccluders'),garden=run('WishGarden'),paths=run('WishPaths'),trees=sandbox.islandTrees;
assert.equal(trees.length,13);
assert.equal(trees.filter(t=>t.kind.startsWith('sakura-')).length,6);
assert.equal(garden.beds.length,11);
for(const t of trees){
  const {x,y,z}=t.group.position;
  assert(Math.abs(y-ground(x,z))<.4);
  assert(!paths.paved(x,z));
  assert(t.group.children.some(m=>fading.includes(m)));
  assert(sandbox.colliders.some(c=>c.x===x&&c.z===z&&c.r>0));
}
for(const c of sandbox.colliders.slice(original)){
  const gap=Math.abs(site.radius(c.x,c.z)-site.loop)-paths.walk;
  assert(gap>c.r+.45,JSON.stringify(c));
}
const eye=new THREE.Vector3(),count=()=>garden.patches.reduce((n,p)=>n+p.mesh.geometry.drawRange.count,0);
garden.view(eye.set(site.x,9,site.z));const near=count();
garden.view(eye.set(-87,7,86));const far=count();
garden.view(eye.set(111,7,-93));assert.equal(near,count());
assert(far>0&&far<near/2);
for(const {mesh} of garden.patches){
  const g=mesh.geometry;
  assert(g.attributes.position.array.every(Number.isFinite));
  assert(g.index.count===g.drawRange.count&&g.index.count%3===0);
}
console.log('Tree fitting, camera fade, route clearance, flower triangles near/far',near/3,far/3);
