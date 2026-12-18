'use strict';
// The awning and front counter are separate so a player can walk behind the counter.
const StallArt=(()=>{
  const {at,art,group,wood,honey,cream,blue,gold,rose,boxWall}=TideArt;
  const {x,z}=MarketLedger.spot;
  const root=new THREE.Group();
  root.name='我的料理攤';root.position.set(x,6.2,z);
  boxWall('my-counter',x,z+.64,1.56,.345,0,6.14,7.12,true);
  for(const s of [-1,1])boxWall('my-stand-post',x+s*1.49,z-.75,.075,.075,0,6.16,8.97);
  let flag;
  function build(){
    root.add(art('cedar-counter',({block,line,ball,tube,bloom})=>{
      block(wood,0,.421,.64,3.06,.84,.646);
      for(let i=-7;i<=7;i++){
        block(i%2?0xd28b54:0xe5a464,i*.2,.46,.971,.19,.76,.048);
        for(const y of [.19,.72])ball(0xa15b3c,i*.2,y,1,.018,.018,.009);
      }
      block(0x95452f,0,.815,.62,3.22,.062,.78);
      block(honey,0,.885,.62,3.25,.086,.805);
      for(const s of [-1,1]){
        for(const d of [-.75,.79]){
          block(wood,s*1.49,1.32,d,.126,2.64,.133);
          block(honey,s*1.49,1.32,d+.068,.063,2.6,.01);
          for(const y of [.16,2.08,2.24])block(gold,s*1.49,y,d,.151,.055,.154);
        }
        line(honey,s*1.49,1.93,.79,s*1.02,2.46,.79,.09);
        for(let j=0;j<3;j++)bloom(s*(1.36-.22*j),.422+.08*(j%2),1.01,.128,j%2?gold:cream);
      }
      block(blue,0,.45,1.021,1.55,.6,.06);
      for(const y of [.191,.703])block(gold,0,y,1.061,1.489,.027,.02);
    }));
    root.add(art('sailcloth',({block,ball})=>{
      for(let i=-5;i<=5;i++){
        const c=i%2?blue:cream;
        for(const s of [-1,1])block(c,i*.316,2.724,.08+s*.563,.32,.085,1.225,0,0,s*.369);
        block(c,i*.316,2.395,1.212,.318,.228,.067);
        ball(c,i*.316,2.292,1.216,.158,.102,.043);
      }
      block(wood,0,2.963,.08,3.65,.104,.194);
    }));
    flag=group(root,0,.45,1.072);
    flag.add(art('sunrise',({ball,block,line})=>{
      ball(gold,0,.042,0,.174,.174,.03);
      for(let j=0;j<3;j++)block(cream,.068*(j-1),-.049-j*.051,.028,.811-.155*j,.032,.03);
      for(const s of [-1,1])line(cream,s*.49,.09,.02,s*.345,.042,.02,.032);
    }));
  }
  function tick(){
    const p=state.pos;
    if(state.inHouse||state.balloonRiding&&p.y>24||(x-p.x)**2+(z-p.z)**2>104**2){
      if(root.parent)scene.remove(root);return;
    }
    if(!flag)build();
    if(!root.parent)scene.add(root);
    flag.rotation.z=MarketLedger.current().open?0:Math.PI;
  }
  return {root,tick};
})();
