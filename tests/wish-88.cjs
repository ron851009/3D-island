const assert=require('node:assert/strict');
const {floor,ground,run,THREE,sandbox}=require('./wish-fixture.cjs')('wish-bridge');
const b=run('wishBridge'),L=b.length,mid=L*.5;
assert(L>35&&L<37&&b.halfAt(mid)>3.2);
const xy=(s,u)=>[b.ax+b.sin*s+b.cos*u,b.az+b.cos*s-b.sin*u];
for(const side of [1,-1])for(const u of [-1.1,0,1.1]){
  let y=5.8;
  for(let k=-8;k<=508;k++){
    const s=(side===1?k:500-k)*L/500,[x,z]=xy(s,u);
    const f=floor(x,z,y,true);
    assert(Math.abs(y-f)<.26&&f>5.55);
    if(s>=0&&s<=L)assert(Math.abs(f-b.top(s/L))<1e-5,JSON.stringify({s,L,u,side,f,y}));
    y=f;
  }
}
for(let s=mid-6;s<mid+6;s+=.08){
  for(const sign of [-1,1]){
    const [x,z]=xy(s,sign*(b.halfAt(s)-.57));
    assert(Math.abs(floor(x,z,7.5,true)-b.top(s/L))<1e-5);
    assert.equal(floor(x,z,0,true),ground(x,z));
    assert(run('underCrossing')(x,z));
    assert(floor(...xy(s,sign*(b.halfAt(s)+.1)),7.5,true)<1);
  }
}
assert.equal(sandbox.colliders.filter(c=>c.tag==='bridge-rail').length,24);
const lights=b.root.children[1].material;run('WishArt.lighting(0)');
const day=lights.emissiveIntensity;run('WishArt.lighting(1)');assert(lights.emissiveIntensity>day+1);
b.root.updateMatrixWorld(true);
const ray=new THREE.Raycaster(),v=new THREE.Vector3(),down=new THREE.Vector3(0,-1,0);
for(let i=0;i<96;i++){
  const s=.54+(i+.5)*b.span/8;
  for(const u of [-1,1]){
    const [x,z]=xy(s,u*(b.halfAt(s)-.65));
    ray.set(v.set(x,10,z),down);
    assert(Math.abs(ray.intersectObject(b.root,true)[0].point.y-floor(x,z,8,true))<.05);
  }
}
console.log('Bridge slopes, deck contact, lookout limits, underside, night lights',L);
