const assert=require('node:assert/strict');
const {T,THREE,sandbox,run}=require('./coast-fixture.cjs')();
const p=new THREE.Vector3(),prev=p.clone(),q=new THREE.Quaternion(),last=q.clone();
let whale=Infinity,wheel=Infinity,lane=Infinity,peak=0,rate=0;
const section=require('node:fs').readFileSync(require('node:path').join(__dirname,'../js/terrain.js'),'utf8');
const route=run(section.slice(section.indexOf('const outerIsles'),section.indexOf('function bump'))+';whaleRoute');
const ocean=Array.from({length:500},(_,i)=>{const {c,s,r}=route(-1+i/500);return [r*c,r*s]});
for(let i=0;i<=2000;i++){
  T.frame(i*T.length/2000,p,q);
  const x=p.x+T.x,z=p.z+T.z;
  if(i){
    assert(Math.abs(prev.distanceTo(p)-T.length/2000)<.0002);
    rate=Math.max(rate,last.angleTo(q)*2000/T.length);
  }
  prev.copy(p);last.copy(q);
  whale=Math.min(whale,Math.hypot(x-175,z+66)-5.94);
  wheel=Math.min(wheel,Math.hypot(x-163,z+80.5)-9.2);
  for(const [u,v] of ocean)lane=Math.min(lane,Math.hypot(x-u,z-v));
  peak=Math.max(peak,T.y+p.y);
}
console.log({length:T.length,peak,whale,wheel,lane,rate});
assert(whale>1.5&&wheel>2.5&&lane>8&&peak>18);
assert(p.distanceTo(T.point(0,prev))<1e-6);
for(const s of [-1.14,0,1.14])assert(Math.abs(T.point(s,p).y-.54)<.001);
assert(T.reserved(T.gx,T.gz,0));assert(!T.reserved(160,-65.5,.5));
for(const b of sandbox.colliders.filter(v=>v.tag?.startsWith('coast-'))){
  const x=T.gx-b.x,z=T.gz-b.z,c=Math.cos(b.rot||0),s=Math.sin(b.rot||0);
  assert(b.r?Math.hypot(x,z)>b.r+.45:Math.abs(x*c-z*s)>b.hx+.45||Math.abs(x*s+z*c)>b.hz+.45);
}
const g=new THREE.Group();T.station(g);assert(g.children[0].geometry.index.count>1000);
console.log('PASS 80 station, access, closed route and clearance');
