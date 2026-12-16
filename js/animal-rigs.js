'use strict';
// Shared by the game and the standalone motion viewer. Never clone a
// SkinnedMesh: Three r128 would share the old skeleton and bone texture.
const islandAnimalArt = {
  deer:     {file:'鹿_1024.glb',size:1.94},
  rabbit:   {file:'小白兔_1024.glb',size:.92},
  fox:      {file:'狐狸_1024.glb',size:1.15},
  cat:      {file:'cat.glb',size:.88},
  sheep:    {file:'小綿羊_1024.glb',size:1.08},
  turtle:   {file:'海龜_最小.glb',size:1.49},
  dolphin:  {file:'海豚_1024.glb',size:2.72},
  gull:     {file:'海鷗_1024.glb',size:1.94},
  crab: {}, butterfly: {}, hen: {}, songbird: {}, seabird: {}, koi: {}, flyingfish: {},
  whale:{file:'star-whale.glb'}, jelly:{file:'jellyfish.glb'}
};
function fitAnimalMesh(mesh,kind,scale,airborne) {
  const geometry=mesh.geometry;
  if(!geometry.boundingBox)geometry.computeBoundingBox();
  const box=geometry.boundingBox, extent=box.getSize(new THREE.Vector3());
  const factor=islandAnimalArt[kind].size/Math.max(extent.x,extent.y,extent.z);
  mesh.scale.setScalar(factor*scale);
  mesh.position.y=airborne?0:-box.min.y*factor*scale;
}
function makeAnimalRig(kind,source,scale=1,airborne=false,glow) {
  let rig;
  switch(kind){
    case 'deer': rig=createIslandDeerRig(source); break;
    case 'cat': rig=createIslandCatRig(source); break;
    case 'fox': rig=createIslandFoxRig(source); break;
    case 'rabbit': rig=createIslandRabbitRig(source); break;
    case 'sheep': rig=createIslandSheepRig(source); break;
    case 'gull': case 'turtle': case 'dolphin':
      rig=createIslandMarineRig(source,kind); break;
    case 'crab': rig=createIslandCrabRig(); break;
    case 'butterfly': rig=createIslandButterflyRig(glow); break;
    case 'hen': rig=createIslandHenRig(); break;
    default: throw Error('Unknown animal '+kind);
  }
  if(rig.grounded)rig.mesh.scale.multiplyScalar(scale);
  else fitAnimalMesh(rig.mesh,kind,scale,airborne);
  return rig;
}

// The whale has two overlapping surfaces. Drive the markings and skin with the
// same three hinges, so their separation never depends on a bone threshold.
// Jellyfish have elastic tissue. Follow the bell contraction with delayed
// mantle and tentacle motion, using one clock for all shared materials.
function poseReefSkin(shader,kind,clock){
  shader.uniforms.reefClock=clock;
  shader.vertexShader='uniform float reefClock;\n'+shader.vertexShader;
  if(kind==='whale'||kind==='stars'){
    shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`
      float tail=smoothstep(2.1,8.3,-position.z);
      float fluke=smoothstep(6.65,8.68,-position.z);
      float fin=smoothstep(2.15,4.9,abs(position.x))*(1.-smoothstep(3.,6.,-position.z));
      float beat=reefClock*2.4;
      float bend=.223*tail*sin(beat+position.z*.115);
      float kick=.174*fluke*sin(beat-1.98);
      float flap=fin*sign(position.x)*(.126*sin(beat*.5-.58-.25*fin)+.036*sin(beat-1.15));
      mat2 curl=mat2(cos(bend),sin(bend),-sin(bend),cos(bend));
      mat2 flex=mat2(cos(kick),sin(kick),-sin(kick),cos(kick));
      mat2 sweep=mat2(cos(flap),sin(flap),-sin(flap),cos(flap));
      #include <beginnormal_vertex>
      objectNormal.xy=sweep*objectNormal.xy;
      objectNormal.yz=curl*flex*objectNormal.yz;
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 hinge=vec2(sign(position.x)*1.95,-.52);
      transformed.xy=sweep*(transformed.xy-hinge)+hinge;
      transformed.yz=flex*(transformed.yz+vec2(0.,7.1))-vec2(0.,7.1);
      transformed.yz=curl*(transformed.yz+vec2(0.,3.6))-vec2(0.,3.6);
    `);
  }else{
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float phase=reefClock*2.2+modelMatrix[3].x*.56+modelMatrix[3].z*.19;
      float lip=1.-smoothstep(.01,.61,position.y);
      float band=smoothstep(.18,.64,length(position.xz));
      float pulse=sin(phase-1.3*lip);
      transformed.xz*=1.+.062*pulse*lip*band;
      transformed.y+=.026*(1.-band)*sin(phase-.54)+.013*pulse*band;
      ${kind==='veil'?`
        float current=phase*.75+position.y*2.45;
        float tip=smoothstep(.02,1.62,-position.y);
        transformed.xz+=tip*vec2(.18*sin(current),.12*cos(current*.92));
        transformed.y+=.066*tip*sin(phase+position.y*2.2);
      `:''}
    `);
  }
}
