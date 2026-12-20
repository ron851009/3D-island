'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=id=>fs.readFileSync(path.join(__dirname,'../js/'+id+'.js'),'utf8');
module.exports=(...files)=>{
  const k=require('./wish-fixture.cjs')('wish-bridge','wish-paths','pirate-site',...files);
  const site=k.run('PirateSite'),T=k.THREE,root=new T.Group();
  root.position.set(site.x,site.y,site.z);
  function build(art){
    let steps=0;
    while(!art.prepare())if(++steps>12)throw Error('staging stalled');
    return art.build(root);
  }
  return {...k,T,site,root,build,read,load:name=>k.run(read(name))};
};
