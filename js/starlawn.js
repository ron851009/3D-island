'use strict';
const StarLawn=(()=>{
  const {at,art,path,cream,wood,honey,gold,rose,blue,sin,cos,tau,boxWall}=TideArt;
  const root=TideArt.group(scene,160,5.8,-67);
  root.name='星潮遊樂島';
  at(root,art('avenue',p=>{
    const {ring,ball,block,bloom,tube}=p;

    // Flush, paved circular stroll with a contrasting border.
    for(let i=0;i<72;i++){
      const a=tau*i/72;
      block(i%3===0?0xf7d9a0:0xf3cf94,10.8*sin(a),0,10.8*cos(a),1.18,.05,2.9,0,a);
      for(const r of [9.39,12.24])block(cream,r*sin(a),.01,r*cos(a),1.13,.06,.14,0,a);
    }
  }),0,.024,0);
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
  at(root,art('launch-rosette',({tube,ring,block})=>{
    tube(0xc78a56,0,0,0,3.34,.08,3.34,40);
    ring(gold,0,.04,0,3.24,.053,40);
    for(let i=0;i<32;i++)block(i%2?cream:rose,2.95*sin(tau*i/32),.046,2.95*cos(tau*i/32),.48,.014,.35,0,tau*i/32);
  }),-14,0,-8);
  // Short flower banks leave a clear axis from the photo lawn to the wheel.
  function bank(root){
    const garden=art('parade',p=>{
      const {tube,block,line,bloom,ball,ring}=p;
      for(const [x,z,rot,c] of [[-11,-13,.76,rose],[12,-11,-.85,blue],[15,8,-1.6,rose],[-14,11,2,blue],[-5,-7,.23,blue],[6,-7,-.24,rose]]){
        const s=sin(rot),v=cos(rot),large=Math.abs(x)>9;
        for(let j=-3;j<=3;j++){
          const u=.427*j,w=.098*Math.abs(j),X=x+u*v+w*s,Z=z-u*s+w*v;
          ball(j%2?0x8aaf60:0x729e5a,X,.212,Z,.414,.283+.097*cos(j),.445);
          if(j%2)continue;
          for(let k=0;k<3;k++){
            const a=j+k*2.086;
            bloom(X+.191*sin(a),.44+.075*cos(j),Z+.182*cos(a),.123,k?cream:c);
          }
        }
        if(!large)continue;
        tube(wood,x,1.46,z,.069,2.92,.058,10);tube(gold,x,2.68,z,.101,.091);
        ball(gold,x,2.94,z,.121,.152,.121);
        line(blue,x-.569*v,2.61,z+.569*s,x+.569*v,2.61,z-.569*s,.084);
        for(const side of [-1,1]){
          const u=x+.411*v*side,w=z-.411*s*side;
          tube(honey,u,2.44,w,.022,.312);
          ball(cream,u,2.16,w,.182,.246,.181);
          for(const y of [1.946,2.363])tube(c,u,y,w,.133,.066,.12,12);
        }
      }
    });
    at(root,garden,0,0,0);
  }
  bank(root);
  for(const [x,z] of [[149,-80],[172,-78],[175,-59],[146,-56]])boxWall('star-post',x,z,.109,.109,0,5.8,8.96);
  return {root};
})();

// Main pedestrian route follows the existing arch. Preserve the southern firework sightline.
const DreamSquare=(()=>{
  const {group,art,at,path,cream,gold,wood,blue,rose,sin,cos,tau}=TideArt;
  const root=group(scene,108,6.2,-42);root.name='夢想市集';
  at(root,art('market-inlay',p=>{
    const {tube,block,ring,ball,line,bloom}=p;
    path(p,-11,4.5,-3,1,3.65);
    path(p,-8.3,7,-5,2,2.4);
    path(p,3,-1.5,12,-6,3.7);
    path(p,-2,-2,-7,-7,2.3);
    path(p,1.6,-3,3.7,-8.9,2.2);
    path(p,.1,3,1,11.65,2.4);
    path(p,4,1,10,1.7,2.25);
    path(p,1,6,9,8,1.65);
    tube(0xeab17b,0,.035,0,5.75,.047,5.75,56);
    tube(0xffdfae,0,.064,0,5.45,.021,5.45,56);
    for(const r of [1.6,4.8,5.6])ring(0xd38161,0,.076,0,r,.033,56);
    for(let i=0;i<8;i++){
      const a=i*tau/8;
      block(i%2?gold:rose,.65*sin(a),.077,.65*cos(a),.32,.008,1.25,0,a);
      ball(cream,5.14*sin(a),.076,5.14*cos(a),.15,.008,.15);
    }
    tube(blue,0,.081,0,.48,.012,.48,16);
    for(const [x,z] of [[-6.2,-1.5],[-4.8,6.1],[6,4.5],[7.8,-1.9],[-2.5,-9.1]]){
      tube(wood,x,.21,z,.48,.42,.55);tube(gold,x,.4,z,.575,.064);
      for(let i=0;i<7;i++){
        const xx=x+.34*sin(i*.9),zz=z+.34*cos(i*.9);
        ball(0x629257,xx,.53,zz,.23,.2,.23);
        bloom(xx,.68,zz,.16,i%2?cream:rose);
      }
      colliders.push({tag:'market-pot',x:108+x,z:-42+z,r:.52,minY:6.18,maxY:6.96,solidCam:false});
    }
  }),0,.023,0);
  return {root};
})();
