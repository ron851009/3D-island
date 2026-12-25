'use strict';
// Keep late scenery from interrupting play. A phone needs tens of milliseconds
// to build one new material and to take in one large painting, so:
// 1. build every kind of material while the title is up,
// 2. unpack arriving models a step per frame, one model at a time,
// 3. open the island only once the scenery around the player has arrived.
const islandArrival=(()=>{
  const landing=[];
  let current=null,rest=0,seen=0,settled=false;
  // Each row is one shader. Models that arrive during play only use these.
  // i instanced, 2 double sided, c vertex colour, a colour with alpha,
  // e glowing map, p plain paint without a map, s skinned
  const kinds=[
    [propTone,'','2','a','p'],[lampTone,'','2','a','2e'],[stoneTone,'','2','i','i2'],
    [pineTone,'2','i2'],[broadTone,'2','i2'],[palmTone,'2','i2'],[plantTone69,'i2'],
    [bloomTone,'2','i2'],[woodTone,'','2'],[millTone,'2'],[fabricTone,'2','p'],
    [boatTone,'2'],[slateTone,'2'],[houseTone,'2'],[animalTone,'2s'],[pearlTone,'','i'],
    [whaleTone,''],[whaleLightTone,''],[bellTone,'','2'],[veilTone,'','2'],[heartTone,'e'],[null,'ci2p']
  ];
  // A triangle without area: it builds the shader and paints nothing.
  function shape(look){
    const g=new THREE.BufferGeometry(),has=c=>look.includes(c);
    const add=(name,size)=>g.setAttribute(name,new THREE.BufferAttribute(new Float32Array(3*size),size));
    add('position',3);add('normal',3);add('uv',2);
    if(has('c')||has('a'))add('color',has('a')?4:3);
    if(has('s')){
      add('skinWeight',4);
      g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint16Array(12),4));
    }
    return g;
  }
  const blank=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);
  blank.encoding=THREE.sRGBEncoding;blank.needsUpdate=true;
  function painted(tone,look){
    const has=c=>look.includes(c),mat=new THREE.MeshStandardMaterial({roughness:1,metalness:0,
      map:has('p')?null:blank,emissiveMap:has('e')?blank:null,vertexColors:has('c')||has('a'),
      side:has('2')?THREE.DoubleSide:THREE.FrontSide,skinning:has('s')});
    if(tone)mat.onBeforeCompile=tone;
    if(has('i'))return new THREE.InstancedMesh(shape(look),mat,1);
    if(!has('s'))return new THREE.Mesh(shape(look),mat);
    const skin=new THREE.SkinnedMesh(shape(look),mat),bone=new THREE.Bone();
    skin.add(bone);skin.bind(new THREE.Skeleton([bone]));
    return skin;
  }
  const swatches=[()=>{
      const batch=new THREE.InstancedMesh(shape(''),new THREE.MeshStandardMaterial(),1);
      batch.setColorAt(0,new THREE.Color());
      return batch;
    },
    ()=>new THREE.Mesh(shape('c'),new THREE.MeshBasicMaterial({vertexColors:true})),
    ()=>new THREE.Points(shape('c'),new THREE.PointsMaterial({map:blank,vertexColors:true,transparent:true}))];
  for(const [tone,...looks] of kinds)for(const look of looks)swatches.push(()=>painted(tone,look));
  swatches.push(()=>{
    const portrait=painted(animalTone,'2s');
    // These are the only models that keep their relief and gloss maps.
    const m=familyRig.paint(portrait.material);
    m.normalMap=m.roughnessMap=m.metalnessMap=blank;
    m.vertexTangents=true;
    return portrait;
  });
  const total=swatches.length;
  // The materials stay referenced, so their shaders outlive any one garden.
  const kept=[];
  let sample=null;
  function swatch(){
    if(sample){scene.remove(sample);sample.geometry.dispose();sample=null}
    if(!swatches.length)return;
    sample=swatches.shift()();
    sample.frustumCulled=false;
    scene.add(sample);
    kept.push(sample.material);
  }
  // Give the paintings to the GPU one per frame, then place the model.
  function land(filename,asset,place){
    const paint=new Set();
    asset?.scene?.traverse?.(o=>{
      if(o.isMesh)for(const m of [].concat(o.material))for(const t of [m?.map,m?.emissiveMap])if(t?.image)paint.add(t);
    });
    // Set what the portraits ask for now, while it still counts.
    if(/^(protagonist|family-)/.test(filename))for(const t of paint)t.anisotropy=4;
    landing.push({paint:[...paint],place});
  }
  function step(){
    if(rest>0){rest--;return}
    current=current||landing.shift()||null;
    if(!current)return;
    if(current.paint.length){renderer.initTexture(current.paint.shift());return}
    const {place}=current;
    current=null;seen++;
    // The first draw uploads the meshes. Let that frame go by on its own.
    rest=state.started?3:1;
    place();
  }
  const busy=()=>runningLoads+modelQueue.length;
  let opening=null,label='',most=1,quiet=0;
  function frame(){
    if(!renderer)return;
    // Nobody is steering yet, so the title may take larger steps.
    if(!state.started||sample)swatch();
    step();
    if(!settled&&!busy()&&seen)settled=true;
    if(!opening)return;
    most=Math.max(most,busy()+seen);
    // Six calm frames in a row: the request for the wider view has gone
    // out, everything has arrived and has been drawn once off screen.
    quiet=busy()||swatches.length||!settled||!speckCull.calm?0:quiet+1;
    const button=opening.button,part=.8*seen/most+.2*(1-swatches.length/total);
    const text='正在佈置小島… '+Math.min(99,Math.round(part*100))+'%';
    if(text!==label)button.textContent=label=text;
    if(quiet<6&&performance.now()<opening.until)return;
    // Things that are hidden for now, such as the cat and the rooms.
    renderer.compile(scene,camera);
    const enter=opening.enter;
    opening=null;
    enter();
  }
  return {
    land,frame,
    // Ask for the wider surroundings once the title view itself is complete.
    get roomy(){return state.started||settled||!!opening},
    // Never keep anyone waiting on a slow connection. The rest arrives
    // in small steps during play.
    open(button,enter){
      if(opening)return;
      button.disabled=true;
      opening={button,enter,until:performance.now()+12000};
    },
    get waiting(){return !!opening},
    get left(){return busy()+swatches.length},
    get placed(){return seen}
  };
})();
