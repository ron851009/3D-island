const assert=require('node:assert/strict');
const {ground,site,geo,THREE,run}=require('./wish-fixture.cjs')();
const ray=new THREE.Raycaster(),bed=new THREE.Mesh(geo,new THREE.MeshBasicMaterial());
const p=new THREE.Vector3(),down=new THREE.Vector3(0,-1,0);
let low=Infinity,shore=Infinity,crest=0;
for(let i=0;i<360;i++){
  const a=i*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const at=r=>ground(site.x+c*r,site.z+s*r);
  for(let r=0;r<site.loop+1.75;r+=.14)low=Math.min(low,at(r));
  let r=21;
  while(r<29&&at(r)>0)r+=.05;
  shore=Math.min(shore,r);crest=Math.max(crest,r);
  assert(at(28)<-.4);
  if(!(i%6)){
    const x=site.x+c*(r-1.67),z=site.z+s*(r-1.67);
    ray.set(p.set(x,20,z),down);
    assert(Math.abs(ray.intersectObject(bed)[0].point.y-ground(x,z))<.0001);
  }
}
assert(low>5.79 && shore>22 && crest<27.5);
const route=run('whaleRoute');
for(let i=0;i<1000;i++){
  const {c,s,r}=route(i*Math.PI/500);
  assert(site.radius(r*c,r*s)>42);
}
// Water left between the new bank and the crystal coast.
for(let t=-11;t<=11;t+=.1)assert(ground(117.4+.61*t,-116+.793*t)<-.45);
assert(Math.abs(ground(160,-67)-5.8)<1e-5);
console.log('Wish bank, contour mesh, promenade and sea room',{low,shore,crest});
