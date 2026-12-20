'use strict';
// Three hand-painted dioramas. A shared pair of wheelsets, a rigid skirt,
// one moving figure and one string of bulbs per cart. No new light passes.
const ParadeArt=(()=>{
  const {art,group,at,tau,cream,gold,sin,cos}=TideArt;
  const {star,shining,ink,teal,brass}=WishArt;
  const white=0xfff4db,blush=0xff998e,rose=0xe76575,jade=0x69d0ba,
    blue=0x538ec7,sea=0x47b5c0,sky=0x93dcef,plum=0x734566,iris=0x8773c0,
    lilac=0xc4a0e8,eye=0x382943,leaf=0x61a579;
  const paints=[[teal,sky,sea],[rose,0xffbb97,0xe58091],[0x50457e,lilac,iris]];
  const deck=.795,axle=1.16,radius=.31;
  const bead=new THREE.SphereGeometry(1,6,4);
  const stone=(p,c,x,y,z,r)=>p.add(bead,c,x,y,z,r,r,r);
  function wheelset(p){
    const {tube,block}=p;
    for(const d of [-1,1]){
      const wheel=(c,z,r,w)=>tube(c,0,0,d*z,r,w,r,20,0,0,Math.PI/2);
      wheel(ink,.546,radius,.14);wheel(brass,.627,.264,.031);wheel(teal,.651,.211,.034);
      for(let i=0;i<4;i++)block(gold,0,0,.679*d,.031,.398,.028,i*tau/8);
      wheel(cream,.691,.082,.071);
    }
  }
  function base(p,i){
    const {add,ball,tube,block,line}=p;
    const [dark,pale,bright]=paints[i];
    const board=(c,y,h,x,z)=>add(new THREE.CylinderGeometry(1,1, h,48),c,0,y,0,x,1,z);
    board(ink,.413,.181,1.86,.77);board(brass,.531,.076,1.98,.893);
    board(dark,.634,.156,2,.915);board(gold,.717,.05,2.07,.946);board(bright,.768,.054,2.025,.914);
    for(let j=0;j<24;j++){
      const a=j*tau/24,x=sin(a),z=cos(a);
      // Rose and gold bunting follows the *normal* of the oval.
      const yaw=Math.atan2(.91*x,2*z);
      const width=.139+.141*Math.abs(z);
      add(bead,j%2?bright:pale,1.956*x,.586,.888*z,width,.17,.09,0,yaw);
    }
    for(const s of [-1,1]){
      ball(dark,0,.52,s*.921,.497,.278,.082);
      ball(brass,0,.52,s*.963,.269,.237,.04);
      star(p,cream,0,.536,s*.992,.202,s<0?Math.PI:0);
      // Two little coach lamps and a handrail around the end of the stage.
      tube(dark,1.823,1.116,.27*s,.043,.745,.04,10);
      tube(gold,1.823,1.37,.27*s,.119,.065,.145,10);
      tube(brass,1.823,1.62,.27*s,.133,.126,.023,10);
      for(const y of [1.02,1.261])line(gold,1.823,y,s*.27,1.565,y,s*.5,.031);
      tube(brass,1.565,1,.5*s,.028,.54,.025,8);
      stone(p,cream,1.565,1.289,.5*s,.052);
    }
    block(dark,1.823,1.26,0,.058,.061,.55);
    // Pedestal under each turning toy.
    tube(dark,-.816,.896,0,.578,.202,.531,32);
    tube(pale,-.816,1.017,0,.546,.064,.54,32);
    tube(gold,-.816,1.2,0,.099,.403,.089,12);
    for(let j=-4;j<=4;j++){
      const a=.516*j;
      ball(j%2?bright:pale,-.816+.505*sin(a),1.012,.51*cos(a),.135,.116+.053*cos(2*a),.129);
    }
  }
  // The baker's whale has a sailor collar and a little letter sealed in red.
  function whale(p){
    const {ball,block,tube,line}=p;
    ball(sea,-.214,.07,-.14,.605,.427,.457,-.38);
    ball(blue,-.68,.306,-.16,.251,.261,.233);
    for(const d of [-1,1])ball(sea,-.758+.164*d,.509,-.191,.282,.122,.146,d*.57);
    ball(sky,.094,.032,.016,.668,.581,.602);
    ball(white,.105,-.149,.104,.641,.421,.507);
    ball(sea,.098,.116,.081,.657,.509,.551);
    for(const d of [-1,1]){
      ball(eye,.098+d*.298,.122,.571,.048,.072,.041);
      stone(p,white,.093+d*.294,.148,.602,.015);
      ball(blush,.098+d*.392,.029,.512,.085,.048,.031,0,d*.54);
      ball(blue,.1+d*.556,-.145,.278,.285,.117,.142,-d*.7,0,.24);
    }
    for(let j=-3;j<=3;j++)stone(p,ink,.1+.033*j,.028+.004*j*j,.628-.001*j*j,.017);
    tube(blue,.117,.633,0,.281,.127,.322,20,-.114);
    tube(white,.133,.716,0,.317,.077,.347,20,-.114);
    star(p,gold,.147,.697,.303,.086);
    block(cream,.088,-.344,.574,.602,.346,.053,-.043);
    for(const d of [-1,1])line(brass,.09,-.392,.611,.081+.282*d,-.19-.01*d,.611,.018);
    ball(rose,.09,-.383,.624,.06,.062,.033);
    for(let j=0;j<4;j++)stone(p,j%2?white:sky,.37+.123*j,.747+.092*j+.039*cos(j*3),-.105,.076-j*.009);
  }
  function rabbit(p){
    const {ball,tube,ring,bloom}=p;
    ring(brass,.571,-.148,0,.219,.051,20,0);
    tube(rose,0,-.415,0,.361,.095,.372);
    tube(blush,0,-.216,0,.366,.362,.593,32);
    ring(cream,0,-.043,0,.58,.044);
    ball(white,0,.34,0,.5,.452,.409);
    for(const d of [-1,1]){
      const x=.231*d;
      ball(white,x,.891,0,.133,.391,.127,-.172*d);
      ball(0xffb4b1,x,.919,.073,.078,.29,.067,-.172*d);
      ball(white,x*1.44,.038,.399,.129,.144,.109,-.22*d);
      ball(eye,x*.81,.37,.382,.037,.067,.032);
      stone(p,white,x*.8,.399,.404,.012);
      ball(blush,x*1.28,.298,.331,.077,.045,.03,0,.58*d);
      for(let j=0;j<4;j++)stone(p,plum,d*(.008+.021*j),.231+.005*(j-1)**2,.403,.013);
      ball(leaf,x*1.89,-.234,.26,.171,.064,.102,.72*d);
    }
    ball(rose,0,.275,.413,.043,.031,.025);
    bloom(-.336,.71,.17,.158,rose);bloom(-.48,.603,.143,.095,gold);
    bloom(0,-.221,.501,.193,cream);
  }
  // Rounded crescent tapering to both horns. The inner profile leaves real
  // sky between the hanging star and the rim (no dark painted disk).
  function moon(p){
    const {ball,add,line}=p;
    const verts=[],tri=[],N=40,M=12;
    for(let j=0;j<=N;j++){
      const a=2.15+4.34*j/N,u=.018+.19*sin(Math.PI*j/N);
      for(let i=0;i<M;i++){
        const b=i*tau/M,r=.728+u*cos(b);
        verts.push(.139+r*cos(a),.16+r*sin(a),u*sin(b));
        if(j>0){
          const k=j*M+i,h=j*M+(i+1)%M;
          tri.push(k-M,k,h,h,h-M,k-M);
        }
      }
    }
    add(WishArt.geometry(verts,tri),gold,0,0,0,1,1,1,-.61);
    for(const d of [-1,1])ball(white,-.04+.285*d,-.408,.091,.309,.194,.282,-d*.23);
    ball(lilac,0,-.389,.188,.27,.243,.264);
    for(let j=0;j<7;j++){
      const a=2.07+.465*j;
      stone(p,white,.193+.725*cos(a),.053+.725*sin(a),.206,.032);
    }
    line(brass,.235,.827,0,.235,.413,0,.02);
    star(p,cream,.235,.215,0,.312);
    star(p,blush,.235,.22,.085,.129);
    for(const d of [-1,1])ball(eye,.235+.073*d,.235,.088,.022,.033,.021);
  }
  const spin=[whale,rabbit,moon],parts=[];
  let wheels;
  function lights(p,i){
    for(let j=0;j<28;j++){
      const a=j*tau/28;
      stone(p,j%2?cream:paints[i][1],2.047*sin(a),.689,.948*cos(a),.046);
    }
    for(const d of [-1,1])p.ball(white,1.823,1.482,.27*d,.095,.138,.095);
    for(const d of [-1,1])star(p,gold,-.816+.323*d,1.069,.486,.092);
  }
  // Spread preparation across frames. Keep the queue off the scene until
  // an invitation has actually been accepted.
  function prepare(){
    if(!wheels){wheels=art('parade-wheels',wheelset);wheels.castShadow=false;return false}
    const n=parts.length;
    if(n>=9)return true;
    const i=Math.floor(n/3),k=n%3;
    const item=k===0?art('parade-deck-'+i,p=>base(p,i)):
      k===1?art('parade-toy-'+i,spin[i]):shining('parade-bulbs-'+i,p=>lights(p,i));
    if(k!==2){
      item.material=villageCloth614.clone();
      item.material.emissive.setHex(0xffb077);
      item.material.emissiveIntensity=.058;
    }
    item.castShadow=false;parts.push(item);return false;
  }
  function build(parent){
    const carts=spin.map((_,i)=>{
      const obj=group(parent);
      obj.add(parts[i*3],parts[i*3+2]);
      const toy=at(obj,parts[i*3+1],-.816,1.69,0);
      const tires=[-1,1].map(d=>at(obj,wheels.clone(),d*axle,radius,0));
      return {obj,toy,tires};
    });
    function move(t){
      for(let i=0;i<3;i++){
        const {obj,toy,tires}=carts[i],q=ParadeRoute.place(obj,t,i);
        for(const set of tires)set.rotation.z=-q*ParadeRoute.lane/radius;
        toy.position.y=1.69+.061*sin(2.42*t+i);
        toy.rotation.set(.041*cos(1.79*t+i),.29*sin(1.58*t+i),.061*sin(2.15*t+i));
      }
    }
    return {move,carts};
  }
  return {build,prepare,deck};
})();
