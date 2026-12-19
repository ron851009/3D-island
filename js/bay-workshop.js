'use strict';
// Pin the worker to the same files as this page, including their cache keys.
// Restricted WebViews run the identical geometry builders, one job per tick.
const BayWorkshop=(()=>{
  const url=document.currentScript?.dataset.worker;
  const ready=new Set(),cache=TideArt.staged;
  const modules=['three.min','village-parts','keeper-motion','village-trio','bay-steps','tide-art','market-craft','star-rides','petal-cups','lantern-cruise','coast-track','coast-art','coast-ride'];
  let worker=null,timer=null,waiting=!!(url&&window.Worker);
  // Recreate typed views in the renderer realm without copying the transferred buffers.
  function view(a,type){return new type(a.buffer,a.byteOffset,a.length)}
  function stop(){
    waiting=false;
    if(worker)worker.terminate();
    worker=null;clearTimeout(timer);
  }
  function start(){
    if(!waiting||worker)return;
    try{
      const urls=modules.map(name=>document.querySelector('script[src*="/'+name+'.js?"]').src);
      worker=new Worker(url);
      worker.onerror=worker.onmessageerror=stop;
      worker.onmessage=({data})=>{
        if(!worker||ready.has(data.id))return;
        for(const {key,index,attributes,sphere,box} of data.parts){
          const geometry=new THREE.BufferGeometry();
          geometry.setIndex(new THREE.BufferAttribute(view(index,index.BYTES_PER_ELEMENT===2?Uint16Array:Uint32Array),1));
          for(const [name,values,stride] of attributes)geometry.setAttribute(name,
            new THREE.BufferAttribute(view(values,name==='skinIndex'?Uint16Array:Float32Array),stride));
          geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3().fromArray(sphere),sphere[3]);
          geometry.boundingBox=new THREE.Box3(new THREE.Vector3().fromArray(box),new THREE.Vector3().fromArray(box,3));
          cache.set(key,geometry);
        }
        ready.add(data.id);
        if(ready.size===data.total)stop();
      };
      worker.postMessage({urls,portraits:DreamMarket.portraits,parkFirst:state.pos.x>134});
      timer=setTimeout(stop,8000);
    }catch(_){stop()}
  }
  if(waiting){
    if(window.requestIdleCallback)requestIdleCallback(start,{timeout:950});
    else setTimeout(start,160);
  }
  return {ready(id){if(waiting&&!worker)start();return !waiting||ready.has(id)},
    take(key){const g=cache.get(key);cache.delete(key);return g}};
})();
