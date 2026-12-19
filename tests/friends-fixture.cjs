'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const THREE=require('../js/three.min.js');
const read=name=>fs.readFileSync(path.join(__dirname,'../js/'+name+'.js'),'utf8');
function setup(search='?friends=1',hostname='3d-island-27b.pages.dev'){
  const state={started:true,grounded:true,pos:new THREE.Vector3(-76,10.2,17.65),vel:new THREE.Vector3(),
    friendMemories:{},currentSkyMix:.45,fishingPhase:'idle',weatherMode:'clear',whisperTimer:0};
  const classes=new Set(),panel={classList:{contains:k=>classes.has(k)}};
  const c=vm.createContext({THREE,console,state,location:{search,hostname},URLSearchParams,
    isVistaBarBlockedByUI:()=>classes.has('modal'),document:{body:panel},menuDropdownEl:panel,
    emotePopover:panel,vistaPanel:panel,DreamMarket:{},islandFamily:{},islandFete:{},ParkFamily:{},islandDay:{}});
  c.window=c;
  const run=(s,filename)=>vm.runInContext(s,c,{filename}),load=name=>run(read(name),name+'.js');
  run(read('state').split('function free55()')[1].split('function clearLine55')[0].replace(/^/,'function free55()'));
  load('island-friends');
  const F=c.IslandFriends;
  function advance(seconds,step=1/30){for(let i=0;i<Math.round(seconds/step);i++)F.tick(step)}
  return {c,state,classes,load,run,F,advance,THREE};
}
module.exports={setup,read};
