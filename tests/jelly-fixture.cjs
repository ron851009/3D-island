'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=id=>fs.readFileSync(path.join(__dirname,'../js/'+id+'.js'),'utf8');
module.exports=(...scripts)=>{
  const k=require('./wish-fixture.cjs')('wish-bridge','wish-paths','jelly-site',...scripts);
  const site=k.run('JellySite'),T=k.THREE,root=new T.Group();
  root.position.set(site.x,site.y,site.z);
  function build(art){
    let n=0;
    while(!art.prepare())if(++n>12)throw Error('staging stalled');
    return art.build(root);
  }
  return {...k,park:k.site,site,T,root,build,read,load:name=>k.run(read(name))};
};
