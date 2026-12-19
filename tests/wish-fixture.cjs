// Use the real r128 triangles and their diagonals, including sub-cell samples.
const fs=require('node:fs'),path=require('node:path');
module.exports=(...scripts)=>{
  const scene=new (require('../js/three.min.js').Scene)();
  const kit=require('./coast-fixture.cjs')([],{scene,window:{},vistaOccluders:[],vistaTreeOccluders:[]});
  const {run,THREE,sandbox}=kit;
  const load=name=>run(fs.readFileSync(path.join(__dirname,'../js/'+name+'.js'),'utf8'));
  load('terrain');
  const n=208,geo=new THREE.PlaneGeometry(700,700,n,n).rotateX(-Math.PI/2);
  const attr=geo.attributes.position,height=run('getTerrainHeight');
  for(let k=0;k<attr.count;k++)attr.setY(k,height(attr.getX(k),attr.getZ(k)));
  Object.assign(sandbox,{terrainSize:700,terrainSegs:n,posAttr:attr});
  run('fitShoreTriangles')(geo,n);
  run('terrainMeshReady=true');
  for(const name of scripts)load(name);
  return {...kit,scene,geo,site:run('WishSite'),ground:run('treeGround'),floor:run('getWalkableHeight'),height};
};
