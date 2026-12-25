// Late models arrive in small steps, and the island opens only when it is ready.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
let clock=0;const uploads=[];let compiled=0;
const c=vm.createContext({console,Math,performance:{now:()=>clock}});
vm.runInContext(read('js/three.min.js'),c);
const run=s=>vm.runInContext(s,c);
c.renderer={initTexture:t=>uploads.push(t),compile:()=>compiled++};
run(`var scene=new THREE.Scene(),camera={},state={started:false},runningLoads=0,modelQueue=[],speckCull={calm:true};
var familyRig={paint:m=>m};`);
for(const t of ['prop','lamp','stone','pine','broad','palm','bloom','wood','mill','fabric','boat','slate','house','animal','pearl','whale','whaleLight','bell','veil','heart'])
  run(`function ${t}Tone(){}`);
run('function plantTone69(){}');
run(read('js/arrival.js')+';var A=islandArrival;');

// One painting per frame, then the model, then a pause before the next one.
const model=n=>({scene:new c.THREE.Mesh(new c.THREE.BufferGeometry(),
  Array.from({length:n},()=>new c.THREE.MeshStandardMaterial({map:Object.assign(new c.THREE.Texture(),{image:{}})})))});
const placed=[];
run('state.started=true');
c.A.land('a.glb',model(3),()=>placed.push('a'));
c.A.land('b.glb',model(1),()=>placed.push('b'));
const log=[];
for(let i=0;i<12;i++){const u=uploads.length,p=placed.length;c.A.frame();log.push([uploads.length-u,placed.length-p])}
assert(log.every(([u,p])=>u+p<=1),'one step per frame');
assert.deepEqual(placed,['a','b']);assert.equal(uploads.length,4);
const at=log.map((v,i)=>v[1]?i:-1).filter(i=>i>=0);
assert(at[1]-at[0]>=4,'models keep their distance');
const portrait=model(1);c.A.land('family-mom.glb',portrait,()=>{});
assert.equal(portrait.scene.material[0].map.anisotropy,4);
for(let i=0;i<8;i++)c.A.frame();

// The title builds one material at a time and leaves nothing in the scene.
run('state.started=false');
const button={disabled:false,textContent:''};let entered=0;
run('runningLoads=1');c.A.open(button,()=>entered++);
assert(button.disabled);
for(let i=0;i<80;i++){c.A.frame();assert(c.scene.children.length<=1)}
assert.equal(c.scene.children.length,0);assert.equal(entered,0,'still loading');
assert.match(button.textContent,/佈置小島/);
run('runningLoads=0');
for(let i=0;i<10;i++)c.A.frame();
assert.equal(entered,1);assert.equal(compiled,1);assert(!c.A.waiting);

// A slow connection never holds the door shut.
run('runningLoads=1');c.A.open(button,()=>entered++);
c.A.frame();assert.equal(entered,1);clock=12001;c.A.frame();assert.equal(entered,2);
console.log('arrival ok');
