'use strict';
// Two slim guides leave an open window on the sea. All moving parts share
// a carriage origin. The ceramic bell is opaque, including its underside.
const JellyArt=(()=>{
  const {at,art,group,staged,tau,cos,sin,cream,gold,honey,rose}=TideArt;
  const {star,geometry,brass,shining}=WishArt;
  const {seatY,rise,yaw}=JellySite;
  const navy=0x324770,deep=0x285779,teal=0x298a93,sea=0x64cabb,foam=0xb5efe2,
    blush=0xff9daf,plum=0x925b87,lilac=0xc39bda,apricot=0xffc39c,pearl=0xfff3c9;
  const rail=1.97,back=-1.71,H=rise+5.76,chairs=[-.446,-1.338,1.338,.446],depth=.53;
  function dock(p){
    const {tube,line,block,ball,ring}=p;
    tube(navy,0,.055,0,3.47,.2,3.43,64);
    tube(brass,0,.141,0,3.444,.083,3.408,64);
    tube(teal,0,.19,0,3.405,.053,3.387,64);
    tube(cream,0,.212,0,3.258,.036,3.258,64);
    tube(0x87d6d1,0,.229,0,3.124,.021,3.124,64);
    ring(gold,0,.239,0,2.773,.031,60);
    for(let i=0;i<18;i++){
      const a=i*tau/18;
      star(p,i%2?cream:navy,2.962*sin(a),.252,2.962*cos(a),.119,-a,true);
    }
    for(let i=0;i<=16;i++){
      const a=.476+i*(tau-.952)/16,x=3.274*sin(a),z=3.274*cos(a);
      tube(navy,x,.537,z,.065,.728,.05,8);
      tube(gold,x,.815,z,.082,.079,.08,8);
      ball(i%2?blush:foam,x,.947,z,.09,.106,.09);
      if(!i)continue;
      const b=a-(tau-.952)/16;
      for(const y of [.489,.804])line(y>.5?cream:teal,x,y,z,3.274*sin(b),y,3.274*cos(b),.053);
    }
    // Wide fan of planks and an inlaid shell pointing towards the plaza.
    for(let i=0;i<7;i++){
      const y=.18-i*.024;
      block(i%2?0xf1bc81:0xe7a56c,0,y-.082,3.182+i*.202,2.41,.164,.199);
      block(teal,0,y+.011,3.182+i*.202,1.28,.023,.192);
    }
    for(let i=-3;i<=3;i++){
      const a=i*.278;
      ball(cream,.314*sin(a),.255,2.704-.312*cos(a),.079,.239,.012,-a,0,-Math.PI/2);
    }
    star(p,gold,0,.266,2.658,.15,0,true);
    for(const d of [-1,1]){
      const x=1.332*d,z=3.137;
      tube(navy,x,.596,z,.16,.88,.128,10);
      tube(gold,x,.987,z,.174,.082,.176,12);
      tube(rose,x,1.296,z,.191,.157,.054,12);
      ball(brass,x,1.416,z,.057,.074,.057);
    }
  }
  function tower(p){
    const {line,block,tube,ball,ring}=p;
    for(const d of [-1,1]){
      const x=rail*d;
      tube(deep,x,.458,back,.534,.526,.416,10);
      tube(brass,x,.727,back,.432,.085,.429,10);
      tube(teal,x,.98,back,.406,.477,.255,10);
      tube(navy,x,H/2,back,.227,H,.227,12);
      block(sea,x,H/2,back+.201,.277,H,.067);
      line(cream,x,H,back+.243,x,1.09,back+.243,.05);
      for(const s of [-1,1])line(brass,x+d*.179,H,back+.09*s,x+d*.179,1.06,back+.09*s,.057);
      for(let j=0;j<14;j++){
        const y=1.665+j*1.917;
        tube(j%3?teal:brass,x,y,back,.265,.168,.265,12);
        block(cream,x,y,back+.247,.104,.105,.054,.785);
      }
      // Bowed outer ribs stay aft of the collar and the moving frill.
      const edge=i=>d*(2.416+.233*sin(i*Math.PI/4)),height=i=>.55+i*(H-.95)/16;
      line(deep,2.24*d,.384,-1.894,edge(0),.7,-1.924,.259,.254);
      for(let j=0;j<16;j++){
        const b=edge(j),t=edge(j+1),h=height(j),v=height(j+1);
        line(teal,b,h,-1.924,t,v,-1.924,.143,.147);
        line(foam,b,h,-1.835,t,v,-1.835,.058,.032);
        line(j%2?brass:sea,b,h,-1.924,x+d*.12,h,-2.108,.092);
        if(!(j%2))line(honey,b,h,-1.924,x,v,-2.108,.096);
        ball(j%2?apricot:cream,b,h,-1.924,.106,.109,.106);
      }
      line(teal,edge(16),height(16),-1.924,x,H,back,.161);
      for(const y of [H-.55,H+.12])tube(gold,x,y,back,.391,.131,.397,14);
      tube(deep,x,H-.24,back,.338,.684,.352,14);
      ball(blush,x,H+.21,back,.259,.315,.25);
      for(let j=0;j<3;j++){
        const u=(.815+j*.331)*d,v=H+.56+.106*j;
        ball([lilac,sea,foam][j],u,v,back,.205,.55-.094*j,.079,-d*(.96+.2*j));
      }
      // Arch and two sheaves. Neither the arch nor its braces cross the travel.
      line(teal,x,H-.398,back,d*.52,H+.279,back,.216,.32);
      tube(navy,x,H-.216,back+.31,.255,.248,.255,16,0,0,Math.PI/2);
      ring(brass,x,H-.216,back+.445,.204,.046,20,0);
      ball(cream,x,H-.216,back+.467,.095,.095,.036);
    }
    block(deep,0,H-.255,back,3.97,.298,.325);
    block(gold,0,H-.115,back,3.93,.075,.387);
    const y=H+.549;
    ring(brass,0,y,back,.844,.079,42,0);
    star(p,navy,0,y,back,.827);star(p,gold,0,y,back+.066,.714);
    star(p,gold,0,y,back-.066,.714,Math.PI);
    for(let i=-2;i<=2;i++){
      const a=i*.446;
      ball(i%2?cream:blush,1.096*sin(a),y+1.096*cos(a),back,.097,.097,.097);
    }
  }
  function beacons(p){
    for(const d of [-1,1]){
      p.tube(pearl,1.332*d,1.132,3.137,.132,.211,.148,12);
      for(let j=0;j<13;j++){
        const x=d*rail,y=2.615+j*1.917;
        p.ball(j%2?foam:pearl,x,y,back+.235,.063,.108,.041);
      }
    }
    star(p,pearl,0,H+.549,back+.212,.384);
    star(p,pearl,0,H+.549,back-.212,.384,Math.PI);
  }
  function cabin(p){
    const {block,tube,ball,line,add}=p;
    const disk=(colour,y,r,h)=>add(new THREE.CylinderGeometry(1,1,1,52),colour,0,y,.43,r,h,r*.446);
    disk(navy,.488,2.27,.246);disk(gold,.439,2.295,.086);
    disk(teal,.615,2.321,.154);disk(cream,.706,2.323,.05);
    block(0xf4bf97,0,.678,.562,3.75,.106,1.367);
    for(const d of [-1,1]){
      const x=d*rail;
      // The captive slide wraps around the steel rail.
      for(const y of [1.58,2.83]){
        tube(deep,x,y,back,.317,.36,.317,14);
        for(const h of [-.14,.14])tube(brass,x,y+h,back,.338,.066,.338,14);
        line(teal,x,y,back+.25,x,y,.242,.221,.195);
      }
      line(navy,x,.653,.171,x,3.282,.171,.219,.193);
      line(sea,x,.695,.265,x,3.18,.265,.123,.051);
      line(brass,x,.722,.169,x,1.52,back+.206,.132);
      block(navy,x,1.19,.664,.183,.921,.834);
      block(brass,x,1.647,.664,.201,.094,.891);
      star(p,cream,x,1.315,1.099,.114);
    }
    for(let i=0;i<4;i++){
      const x=chairs[i],c=[blush,0x88bfe5,sea,apricot][i];
      block(deep,x,.958,depth,.678,.458,.39);
      block(brass,x,1.162,depth,.726,.09,.512);
      block(c,x,seatY-.071,depth,.773,.142,.561);
      block(navy,x,1.604,depth-.325,.787,.813,.094);
      for(let j=-2;j<=2;j++){
        const a=j*.213;
        ball(c,x+.383*sin(a),1.569+.297*cos(a),depth-.297,.128,.287,.073,-a);
      }
      block(c,x,1.629,depth-.26,.696,.596,.068);
      star(p,cream,x,2.014,depth-.203,.081);
      star(p,pearl,x,1.865,depth-.404,.124,Math.PI);
    }
    for(const x of [-1.784,0,1.784]){
      block(deep,x,.941,1.28,.078,.422,.116);
      tube(gold,x,1.11,1.28,.089,.124,.089,12,Math.PI/2);
    }
  }
  function bar({line,block}){
    for(const x of [-1.784,0,1.784])line(brass,x,0,0,x,.487,-.076,.043);
    line(deep,-1.784,.487,-.076,1.784,.487,-.076,.078);
    for(const x of chairs){
      block(plum,x,.487,-.076,.781,.121,.11);
      for(const d of [-1,1])block(gold,x+d*.329,.487,-.076,.042,.129,.118);
    }
  }
  // Each band uses the same meridians. The raised scallops meet the lining
  // along their entire edge, including the underside visible from the queue.
  function bell(p){
    const {ball,line}=p,rx=2.69,rz=1.626,cz=.465;
    function band(c,...rows){
      const v=[],ix=[],N=96;
      for(let j=0;j<rows.length;j++){
        const [r,y,fold=0]=rows[j];
        for(let i=0;i<N;i++){
          const a=i*tau/N,k=cos(12*a),u=r+.015*fold*k;
          v.push(u*rx*sin(a),y-.148*fold*k,cz+u*rz*cos(a));
          if(!j)continue;
          const m=(j-1)*N+i,n=(j-1)*N+(i+1)%N;
          ix.push(m,n,m+N,n,n+N,m+N);
        }
      }
      p.add(geometry(v,ix),c,0,0,0);
    }
    const lip=[.979,3.29,1],lace=[1,3.374,1],hem=[1.004,3.447,1],
      blushLine=[.991,3.594,.9],equator=[.963,3.72,.24],brow=[.602,4.735];
    band(0x6a779c,[0,3.198],[.74,3.184],lip);
    band(lilac,lip,lace);band(cream,lace,hem);band(0xffadc1,hem,blushLine);
    band(foam,blushLine,equator);
    band(0x7bdace,equator,[.913,3.985],[.816,4.321],[.718,4.563],brow);
    band(0x9ee8d8,brow,[.436,4.879],[.26,4.971],[.101,5.01],[0,5.017]);
    for(const d of [-1,1]){
      ball(0x303455,d*.492,3.996,1.916,.112,.154,.077,d*.09);
      ball(cream,d*.492-.024,4.048,1.986,.038,.042,.02);
      ball(0xf38fa0,d*.854,3.876,1.909,.173,.071,.044,0,d*.202);
      for(let j=0;j<3;j++){
        const a=d*(.728+j*.542);
        ball(foam,1.936*sin(a),4.55,.465+1.17*cos(a),.123,.069,.099,0,a,.699);
      }
      // Ribbon tips curl well outside the seat and the opening restraint.
      for(let j=0;j<3;j++){
        const z=[1.09,.51,-.16][j],c=[rose,lilac,teal][j];
        const u=t=>d*(2.364+.16*sin(t*7.42+j*.61)+.078*j);
        const h=t=>3.423-t*(1.592+.297*j);
        for(let i=0;i<10;i++){
          const a=i/10,b=(i+1)/10;
          line(c,u(a),h(a),z,u(b),h(b),z,.128-.046*a,.098);
          ball(c,u(b),h(b),z,.063-.023*b,.062,.052);
        }
        ball(gold,u(1),h(1),z,.092,.104,.092);
      }
    }
    for(let j=-3;j<3;j++){
      const h=t=>3.851+.009*t*t;
      line(navy,.052*j,h(j),2.008,.052*(j+1),h(j+1),2.008,.038,.041);
    }
    for(let j=0;j<12;j++){
      const a=tau*j/12;
      ball(pearl,2.616*sin(a),3.281,cz+1.576*cos(a),.083,.108,.083);
    }
    // A tiny off-centre sea-star clip matching the passport souvenir.
    star(p,rose,-1.334,4.394,1.483,.327,-.319);
    star(p,gold,-1.327,4.384,1.542,.252,-.319);
    ball(cream,-1.277,4.522,1.611,.046,.049,.027);
    for(const d of [-1,1])ball(0xffdc97,d*.22,5.071,cz,.127,.276,.078,-d*.786);
    star(p,gold,0,5.26,cz,.263);
  }
  function glow(p){
    for(let j=0;j<12;j++){
      const a=tau*(j+.5)/12;
      p.ball(j%2?pearl:foam,2.643*sin(a),3.647,.465+1.611*cos(a),.059,.064,.059);
    }
    for(let j=-4;j<=4;j++){
      const a=j*.218;
      p.ball(j%2?pearl:blush,2.315*sin(a),.59,.43+1.031*cos(a),.056,.056,.054);
    }
    star(p,cream,0,5.26,.536,.153);
  }
  const parts={dock,tower,beacons,cabin,bar,bell,glow};
  function prepare(){
    for(const k in parts){
      const id='jelly-'+k;
      if(staged.has(id))continue;
      staged.set(id,art(id,parts[k]).geometry);
      return false;
    }
    return true;
  }
  function build(root){
    root.rotation.y=yaw;
    at(root,art('jelly-dock',dock));
    at(root,art('jelly-tower',tower));
    at(root,shining('jelly-beacons',beacons));
    const car=group(root);
    at(car,art('jelly-cabin',cabin));
    at(car,art('jelly-bell',bell));
    at(car,shining('jelly-glow',glow));
    const guard=at(car,art('jelly-bar',bar),0,1.11,1.28);
    const seats=chairs.map(x=>group(car,x,seatY,depth));
    function move(height,lock){
      car.position.y=height;
      guard.rotation.x=1.34*(1-lock);
    }
    move(0,0);
    return {car,seats,guard,move};
  }
  return {prepare,build};
})();
