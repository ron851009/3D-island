const assert=require('node:assert/strict');
module.exports=(...scripts)=>{
  const kit=require('./wish-fixture.cjs')('wish-bridge','wish-paths','carousel-art','dolphin-bay',...scripts);
  const {run,THREE}=kit;
  const B=run('DolphinBay'),root=new THREE.Group();
  root.position.set(B.x,B.y,B.z);
  function build(part){
    let ticks=0;
    while(!part.prepare())assert(++ticks<20,'staging');
    const result=part.build(root);
    assert.equal(run('TideArt.staged.size'),0);
    return result;
  }
  return {...kit,B,root,build};
};
