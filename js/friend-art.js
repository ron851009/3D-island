'use strict';
// Little gouache marks on the existing sunset study. One indexed mesh,
// shared cloth material, no second scene, image download or render target.
function paintPetalWind(easel){
  const picture=villagePart614('wind-on-the-bench',(_,__,add)=>{
    const dab=new THREE.CircleGeometry(1,12),bar=new THREE.PlaneGeometry(1,1);
    const stroke=(ink,x,y,z,w,h,r=0)=>add(dab,ink,x,y,z,w,h,1,r);
    const wood=0x784134,chestnut=0x492d37,coral=0xd45950,gold=0xffca68;
    // Planks, turned feet, a girl in a denim pinafore and a windblown scarf.
    for(const x of [-.085,.088])add(bar,wood,x,.977,.011,.014,.058);
    add(bar,wood,0,1.003,.012,.235,.014);
    for(const x of [-.039,-.009]){
      stroke(0xffe5be,x,.989,.013,.008,.022);
      stroke(0x5e3441,x,.969,.014,.012,.007);
    }
    stroke(0x325375,-.025,1.041,.013,.044,.043);
    stroke(0x5b91aa,-.026,1.052,.014,.035,.033);
    stroke(chestnut,-.028,1.116,.014,.048,.052,.17);
    stroke(chestnut,-.072,1.134,.015,.022,.023);
    stroke(0xffce96,-.006,1.11,.015,.032,.034);
    stroke(chestnut,-.03,1.135,.016,.044,.032,.18);
    stroke(chestnut,-.06,1.104,.017,.02,.034,.28);
    stroke(chestnut,.013,1.112,.017,.004,.005);
    stroke(gold,-.067,1.146,.018,.009,.008);
    stroke(coral,-.021,1.074,.018,.041,.01,.06);
    stroke(coral,-.088,1.085,.018,.042,.008,-.34);
    stroke(0xec8268,-.144,1.094,.019,.025,.006,.16);
    for(const y of [1.017,1.038])add(bar,0xaa6245,0,y,.02,.214,.014);
    add(bar,0xffbf75,0,1.048,.021,.222,.004);
    // Leave the lighthouse, sun and its reflection visible.
    for(let i=0;i<17;i++){
      const a=i*.37,x=.014+.215*Math.cos(a),y=1.214+.087*Math.sin(a);
      stroke(i%3===1?0xfff3dd:0xf58b9e,x,y,.022,.010+.005*Math.cos(4*a),.006,a*2);
    }
    dab.dispose();bar.dispose();
  });
  picture.castShadow=picture.receiveShadow=false;
  easel.add(picture);
  return picture;
}
// Bend a few petals already on screen through a small gust, then blend
// back into their uninterrupted descent. No extra particle allocations.
function petalsByBench(bench,t){
  const {sin,cos,PI}=Math,ss=THREE.MathUtils.smoothstep;
  const s=sin(bench.facing),c=cos(bench.facing);
  for(let i=0;i<Math.min(16,blossomPetals.length);i++){
    const m=blossomPetals[i].mesh,p=m.position;
    const u=(t-.071*i)/4.55;
    if(u<=0||u>=1)continue;
    const a=u*2*PI+i*.91,w=ss(u,0,.32)*(1-ss(u,.75,1));
    const x=5.6*u-2.8+.47*sin(a*1.62),z=1.53+.77*cos(a);
    p.x+=w*(bench.x+c*x+s*z-p.x);
    p.y+=w*(bench.y+1.83-u*1.43+.34*sin(a)-p.y);
    p.z+=w*(bench.z-s*x+c*z-p.z);
    m.rotation.y+=w*sin(a*2.8);
  }
}
