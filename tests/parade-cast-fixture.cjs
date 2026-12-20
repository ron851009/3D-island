'use strict';
module.exports=k=>{
  const {T,sandbox,load,run}=k;
  Object.assign(sandbox,{wrapAngle:a=>Math.atan2(Math.sin(a),Math.cos(a))});
  const shops=sandbox.DreamMarket.shops=[];
  load('keeper-motion');load('village-trio');
  const looks=[['bake',0xdf6a43,0x984530,0x793f25],['flower',0xe78099,0x7ca053,0x50302d],['craft',0x399787,0x875136,0x5a3734]];
  for(const [i,[style,coat,trim,hair]] of looks.entries()){
    const motion=sandbox.islandPortrait616(i===2?'captain':'painter',{style,coat,trim,hair});
    const group=new T.Group();group.add(motion.mesh);group.visible=i===0;
    shops.push({seller:{x:100+i*4,motion,group}});
  }
  load('parade-guests');
  return run('ParadeGuests');
};
