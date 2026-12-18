'use strict';
const StarLawn=(()=>{
  const {at,art,path,cream,wood,gold,rose,blue,sin,cos,tau,boxWall}=TideArt;
  const root=TideArt.group(scene,160,5.8,-67);
  root.name='星潮遊樂島';
  at(root,art('avenue',p=>{
    const {ring,ball,block,bloom,tube}=p;
    ring(0xefc58d,0,-.016,0,10.8,1.37,80);
    // Flush, paved circular stroll with a contrasting border.
    for(let i=0;i<72;i++){
      const a=tau*i/72;
      block(i%3===0?0xf7d9a0:0xf3cf94,10.8*sin(a),1.5,10.8*cos(a),1.18,.05,2.9,0,a);
      for(const r of [9.39,12.24])block(cream,r*sin(a),1.51,r*cos(a),1.13,.06,.14,0,a);
    }
  }),0,-1.48,0);
  at(root,art('lanes',p=>{
    path(p,-17,8,-9,4.5,3.4);
    path(p,-9,-5,-13,-8,2.5);
    path(p,10,2,14,2,2.4);
    path(p,-4,10,-6,13,2.4);
    path(p,6,9,10,15,2.7);
    const {tube,ball,block,bloom,ring}=p;
    for(let i=0;i<12;i++){
      const x=-15.6+i*.53,z=5.12+i*.99;
      if(i>=3&&i<=7)continue;
      ball(0x75ab64,x,.25,z,.57,.35,.57);
      bloom(x,.55,z,.21,i%2?rose:cream);
    }
  }),0,.025,0);
  // Carved gate with swags and pearl lights. The path remains unobstructed.
  const gate=art('gate',({line,block,tube,ball,bloom})=>{
    for(const s of [-1,1]){
      const x=s*2.45;
      tube(wood,x,2.22,0,.183,4.58,.155);
      for(const y of [.21,.42,3.74,4.35])tube(gold,x,y,0,.24,.16);
      ball(cream,x,4.61,0,.23,.32,.23);bloom(x,3.92,.21,.38);
      line(0xe59b62,x,2.9,0,s*1.32,4.1,0,.14);
    }
    for(let j=0;j<24;j++){
      const x=(j-12)*.205,h=u=>4.1+.68*cos(u*.63);
      line(blue,x,h(x),0,x+.205,h(x+.205),0,.26,.4);
      if(!(j%2)){
        ball(cream,x,h(x)-.25,0,.077,.1,.077);
        block(j%4?rose:gold,x,h(x)-.51,0,.21,.25,.042);
      }
    }
    for(let i=0;i<5;i++)line(gold,0,4.9,0,.55*sin(i*tau/5),4.9+.55*cos(i*tau/5),0,.24,.49);
  });
  const yaw=-1.12;
  at(root,gate,-14,0,6.7,yaw);
  for(const s of [-1,1])boxWall('park-gate',146+s*2.45*cos(yaw),-60.3-s*2.45*sin(yaw),.19,.19,yaw,5.73,10.6);
  return {root};
})();
