// Exercise the same project scripts with r128, without a renderer or a DOM.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
function load(files=[],globals={}){
  const THREE=require('../js/three.min.js');
  const sandbox=vm.createContext({console,THREE,colliders:[],marineWalls:[],...globals});
  const run=src=>vm.runInContext(src,sandbox);
  for(const name of ['village-parts','tide-art','star-rides','coast-track',...files])
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/'+name+'.js'),'utf8'),sandbox,{filename:name});
  return {THREE,sandbox,run,T:run('CoastTrack'),R:run('StarRides')};
}
module.exports=load;
