'use strict';
// Only construct vertex data here. The page owns collision, scene and save state.
const colliders=[],marineWalls=[];
self.onmessage=({data})=>{
  importScripts(...data.urls);
  const pack=(key,g)=>{
    const index=g.index.array;
    const attributes=Object.entries(g.attributes).map(([name,a])=>[name,a.array,a.itemSize]);
    if(!g.boundingSphere)g.computeBoundingSphere();
    if(!g.boundingBox)g.computeBoundingBox();
    const sphere=[...g.boundingSphere.center.toArray(),g.boundingSphere.radius];
    const box=[...g.boundingBox.min.toArray(),...g.boundingBox.max.toArray()];
    return {key,index,attributes,sphere,box};
  };
  function send(id,parts){
    const buffers=[];
    for(const part of parts){
      buffers.push(part.index.buffer);
      for(const attr of part.attributes)buffers.push(attr[1].buffer);
    }
    self.postMessage({id,parts,total:tasks.length},buffers);
  }
  const rides=['whale','tea','cruise','coaster'];
  const tasks=data.parkFirst?[...rides,0,1,2,3,4,5]:[0,1,2,3,...rides,4,5];
  for(const id of tasks){
    const parts=[];
    if(typeof id==='string'){
      const ride=StarRides.rides.find(r=>r.id===id);
      // Builders capture art at module load. Traverse once and exclude clones.
      const root=new THREE.Group(),seen=new Set();
      ride.build(root);
      root.traverse(o=>{
        if(o.isMesh&&!seen.has(o.geometry)){
          seen.add(o.geometry);parts.push(pack(o.name.slice('star-tide-'.length),o.geometry));
        }
      });
    }else{
      const [style,coat,trim,hair]=data.portraits[id];
      const male=style==='craft'||style==='cap';
      const {mesh}=islandPortrait616(male?'captain':'painter',{style,coat,trim,hair});
      parts.push(pack(style,mesh.geometry));
      if(id<4){
        const {counter,tool}=MarketCraft.kiosk(id,coat,trim);
        parts.push(pack('awning-'+id,counter.geometry),pack('market-tool-'+id,tool.geometry));
        for(const [key,k] of MarketCraft.menu)if(k===id)parts.push(pack('keepsake-'+key,MarketCraft.mesh(key).geometry));
      }
    }
    send(id,parts);
  }
  self.close();
};
