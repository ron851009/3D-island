'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=id=>fs.readFileSync(path.join(__dirname,'../js/'+id+'.js'),'utf8');
module.exports=(...modules)=>{
  const k=require('./wish-fixture.cjs')('wish-bridge','wish-paths','parade-route',...modules);
  const site=k.run('ParadeRoute'),T=k.THREE,root=new T.Group();
  root.position.set(site.x,site.y,site.z);
  const load=n=>k.run(read(n));
  function garden(){
    const forest=read('forest'),isles=read('islands');
    Object.assign(k.sandbox,{islandTrees:[],woodGrainTex:null});
    k.run(forest.slice(0,forest.indexOf('const pineSpots')));
    k.run(isles.slice(isles.indexOf('const blossomBarkMat'),isles.indexOf('blossomTreeCoords.forEach')));
    load('wish-garden');
    return k.sandbox.islandTrees.map(t=>new T.Box3().setFromObject(t.group));
  }
  return {...k,site,park:k.site,T,root,read,load,garden};
};
