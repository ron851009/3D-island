'use strict';
// Classic worker. Use the page's pinned Three.js and modeller revisions.
// Transfer the original typed arrays, including indices, colours and weights.
importScripts('./three.min.js?v=e88777b710dc','./village-parts.js?v=5f0df77514c2','./family-art.js?v=5151d0ada04d');
self.onmessage=({data})=>{
  for(const id of data){
    const {mesh}=familyArt.make(id),g=mesh.geometry;
    const index=g.index.array,attributes=Object.entries(g.attributes).map(([key,v])=>[key,v.array,v.itemSize]);
    self.postMessage({id,index,attributes},[index.buffer,...attributes.map(a=>a[1].buffer)]);
  }
  self.close();
};
