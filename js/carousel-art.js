'use strict';
// A seaside music box. Six outward-facing side saddles share three carvings.
// The canopy stays fixed while the polished floor, poles and mounts turn.
const CarouselArt=(()=>{
  const {at,group,art,sin,cos,tau,cream,gold}=TideArt;
  const {star,geometry}=WishArt;
  const brass=0xd98b43,wood=0xac5348,ink=0x345673,teal=0x4bafa9,sea=0x297c89;
  const rose=0xe9647c,blush=0xffafb4,ivory=0xfff1d9,pearl=0xfff8df;
  const lilac=0xb695dd,mint=0x9edccc,lemon=0xffeb92,eye=0x382541;
  const x=102.74,y=5.8,z=-98,radius=4.78,orbit=3.38,gate=1.39;
  const gx=x+6.54*sin(gate),gz=z+6.54*cos(gate);
  const polar=(a,r,h)=>[sin(a)*r,h,cos(a)*r];
  const satin=[rose,cream,teal,cream];
  const bead=new THREE.SphereGeometry(1,7,5);
  function dais(p){
    const {tube,block,add}=p;
    tube(wood,0,.088,0,radius,.176,radius-.025,72);
    tube(gold,0,.18,0,4.75,.054,4.69,72);
    tube(sea,0,.273,0,4.69,.152,4.67,72);
    tube(brass,0,.364,0,4.67,.052,4.625,72);
    for(let i=0;i<72;i++){
      const a=tau*i/72;
      block(i%3?cream:gold,...polar(a,4.684,.275),.069,.069,.03,Math.PI/4,a);
    }
    // Fluted central drum, with six arched gold-framed cameos.
    tube(ink,0,2.23,0,1.187,3.78,1.187,48);
    for(const [h,r,w,c] of [[.66,1.45,.374,sea],[.85,1.435,.067,gold],[.95,1.335,.145,teal],
      [1.08,1.254,.103,cream],[3.47,1.285,.132,gold],[3.61,1.409,.172,teal],[3.86,1.553,.332,sea]]){
      tube(c,0,h,0,r,w,r,48);
    }
    for(let i=0;i<6;i++){
      const a=gate+i*tau/6;
      const cameo=(c,h,r,w,t,d)=>add(bead,c,...polar(a,r,h),w,t,d,0,a);
      cameo(brass,2.29,1.127,.538,1.116,.16);
      cameo(cream,2.29,1.161,.476,1.026,.162);
      cameo(i%2?teal:rose,2.29,1.203,.421,.947,.158);
      star(p,gold,...polar(a,1.39,2.31),.326,a);
      for(const k of [-1,1])cameo(cream,2.295+.565*k,1.359,.058,.092,.042);
      tube(gold,...polar(a+tau/12,1.17,2.25),.079,2.31,.079,9);
    }
  }
  function turntable(p){
    const {tube,block}=p;
    tube(cream,0,.447,0,4.598,.106,4.592,72);
    tube(teal,0,.49,0,4.486,.049,4.481,72);
    tube(0xf1b97e,0,.492,0,4.19,.069,4.19,72);
    for(let i=0;i<48;i++){
      const a=i*tau/48;
      if(i%2)block(gold,...polar(a,4.336,.522),.113,.012,.113,0,a+Math.PI/4);
      else star(p,ivory,...polar(a,4.336,.528),.115,a,true);
    }
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      // The sliding mount is attached behind the backrest, clear of heads.
      const post=(h,r,l,c)=>tube(c,...polar(a,orbit-.451,h),r,l,r,12);
      post(2.34,.056,3.69,gold);
      post(.643,.149,.267,sea);post(.796,.126,.069,brass);
      post(3.888,.131,.321,teal);post(3.697,.108,.062,cream);
    }
  }
  // Each gore bulges gently between its golden ribs. Connect the coloured
  // faces edge to edge so no second surface lies under the fabric.
  function canopy(p){
    const {tube,add,block,line}=p;
    const n=16,da=tau/n,steps=8;
    const profile=[[4.849,4.57],[4.38,4.73],[3.46,4.92],[2.59,5.158],
      [1.84,5.47],[1.21,5.865],[.698,6.29],[.348,6.747]];
    for(let i=0;i<n;i++){
      const a=i*da;
      const panels=(rows,surface,c)=>{
        const pos=[],indices=[];
        for(let j=0;j<rows;j++)for(let k=0;k<=steps;k++){
          const t=k/steps,u=sin(Math.PI*t),v=j*(steps+1)+k;
          const [r,h]=surface(j,u);
          pos.push(...polar(a+t*da,r,h));
          if(j&&k)indices.push(v-steps-2,v-steps-1,v,v-steps-2,v,v-1);
        }
        add(geometry(pos,indices),c,0,0,0);
      };
      panels(profile.length,(j,u)=>[profile[j][0],profile[j][1]+u*.086*sin(Math.PI*j/(profile.length-1))],satin[i%4]);
      panels(2,(j,u)=>[4.853,j?4.571:4.155-.22*u],i%2?sea:rose);
      panels(2,(j,u)=>[4.853,4.155-.22*u-(1-j)*.063],gold);
      for(let j=1;j<profile.length;j++)line(gold,...polar(a,...profile[j-1]),...polar(a,...profile[j]),.052,.052);
      const mid=a+da/2;
      star(p,gold,...polar(mid,4.902,4.231),.212,mid);
      for(const side of [-1,1]){
        block(cream,...polar(mid+.105*side,4.861,4.287),.111,.111,.06,Math.PI/4,mid);
      }
      tube(gold,...polar(a,4.824,4.283),.045,.606,.048,7);
      // Teardrops at each joint.
      add(bead,brass,...polar(a,4.826,3.976),.102,.116,.102);
      add(bead,i%2?mint:blush,...polar(a,4.826,3.832),.077,.131,.077);
      line(cream,...polar(a,1.32,3.873),...polar(a,4.68,4.078),.055,.086);
    }
    tube(ink,0,4.135,0,4.831,.102,4.83,64);
    tube(brass,0,4.586,0,4.91,.084,4.881,96);
    tube(cream,0,4.633,0,4.832,.03,4.83,96);
    tube(sea,0,6.706,0,.459,.18,.396,32);
    tube(gold,0,6.84,0,.414,.129,.315,32);
    p.ball(rose,0,7.072,0,.286,.309,.286);
    tube(brass,0,7.323,0,.112,.36,.078,16);
    // Give the crescent a solid edge so it stays visible at grazing angles.
    const pts=[],faces=[];
    for(let i=0;i<=28;i++){
      const t=i/28,a=.78+4.723185307*t,k=i*4;
      const u=.733*cos(a),v=.733*sin(a);
      for(const h of [.068,-.068])for(const w of [0,.009+.425*sin(t*Math.PI)])
        pts.push(u+w,8.124+v,h);
      if(!i)continue;
      for(const [l,r] of [[1,0],[2,3],[0,2],[3,1]]){
        faces.push(k-4+l,k-4+r,k+l,k+l,k-4+r,k+r);
      }
    }
    faces.push(0,1,2,1,3,2,112,114,113,113,114,115);
    add(geometry(pts,faces),lemon,0,0,0,1,1,1,0,gate);
    star(p,gold,...polar(gate+tau/4,.287,8.213),.452,gate);
  }
  function lights(p){
    for(let i=0;i<64;i++){
      const a=(i+.5)*tau/64;
      p.add(bead,i%2?0xffe8a7:0xfff3d6,...polar(a,4.89,4.458),.051,.051,.051);
      if(i%4===0)p.add(bead,lemon,...polar(i*tau/64,4.825,3.721),.053,.068,.053);
    }
    for(let i=0;i<12;i++)p.add(bead,0xffe3b9,...polar(i*tau/12,1.394,3.647),.07,.08,.07);
  }
  // Coordinates are relative to the surface of the seat. The animal looks
  // along +X, the rider along +Z. The pole is behind both the saddle and rider.
  function saddle(p,c){
    const {block,ball,tube}=p;
    block(brass,0,-.124,.123,.81,.082,.595);
    block(c,0,-.061,.181,.754,.107,.468);
    block(0xb74d62,0,-.029,.181,.714,.058,.362);
    block(c,0,.171,-.116,.717,.48,.114);
    ball(c,0,.385,-.116,.361,.153,.061);
    for(const s of [-1,1]){
      tube(brass,s*.385,.052,.17,.021,.258,.021,7);
      ball(gold,s*.385,.187,.17,.043,.051,.043);
    }
    tube(brass,0,-.119,-.451,.125,.257,.111,10);
    block(brass,0,-.122,-.274,.2,.124,.345);
  }
  function face(p,x,y,z,blusher,scale=1){
    for(const s of [-1,1]){
      p.ball(eye,x,y,z*s,.053*scale,.074*scale,.029*scale);
      p.ball(pearl,x+.014,y+.024,(z+.025)*s,.018,.021,.012);
      p.ball(blusher,x-.079,y-.099,z*s,.074*scale,.034*scale,.019*scale,-.09);
    }
  }
  function pony(p){
    const {ball,tube,bloom}=p;
    const coat=0xffeddd;
    ball(coat,0,-.39,0,.787,.323,.299);
    ball(coat,.537,-.078,0,.246,.517,.215,-.371);
    for(let i=0;i<6;i++){
      ball([rose,blush,lilac][i%3],.309+.057*i,-.189+i*.12,-.043,.131,.173,.233,-.68);
      ball([lilac,blush,rose][i%3],-.641-.103*i,-.277-i*i*.015,-.04,.171,.235-i*.013,.112,.95-.35*i);
    }
    for(const s of [-1,1]){
      for(const j of [-1,1]){
        const knee=.568*j+s*.062;
        ball(coat,knee,-.647,s*.154,.111,.226,.093,.289*s);
        ball(brass,knee+.045*s,-.851,s*.154,.118,.091,.109,.21*s);
        ball(gold,knee+.032*s,-.784,s*.154,.119,.042,.112);
      }
      ball(coat,.567,.582,s*.137,.088,.168,.064,.29);
      ball(blush,.577,.599,s*.181,.054,.098,.032,.28);
      for(let j=0;j<3;j++)ball([mint,pearl,lilac][j],-.505-.065*j,-.313+.093*j,s*.236,.261,.089,.072,-.34-j*.14);
    }
    ball(coat,.773,.323,0,.361,.308,.257);
    ball(0xffc9ae,1.016,.208,0,.214,.163,.22);
    face(p,.787,.355,.251,blush);
    for(const s of [-1,1])ball(wood,1.132,.243,s*.181,.023,.014,.014);
    tube(gold,.91,.728,0,.09,.411,.006,12,-.373);
    ball(lilac,.721,.573,0,.161,.094,.241,-.242);
    ball(blush,.851,.533,0,.166,.069,.206,-.323);
    bloom(.57,.448,.203,.114,rose);
    saddle(p,teal);
  }
  function bunny(p){
    const {ball,bloom}=p;
    const fur=0xffc1bf;
    ball(fur,-.042,-.411,0,.734,.356,.315);
    ball(ivory,-.719,-.296,0,.199,.203,.184);
    ball(fur,.652,.035,0,.379,.391,.315);
    for(const s of [-1,1]){
      ball(fur,.551,.525,s*.14,.111,.4,.114,.36+.165*s);
      ball(0xf38392,.58,.539,s*.206,.079,.344,.072,.36+.165*s);
      ball(fur,.522,-.447,s*.179,.141,.322,.122,.822);
      ball(fur,-.478,-.592,s*.187,.253,.215,.147,.38);
      ball(ivory,-.389,-.766,s*.214,.223,.097,.128,.165);
      ball(ivory,.719,-.618,s*.194,.124,.113,.105);
      ball(cream,.857,-.062,s*.089,.139,.124,.169);
    }
    ball(rose,1.004,.018,0,.044,.038,.063);
    face(p,.741,.116,.295,rose,1.13);
    ball(rose,.605,-.264,0,.321,.077,.307,-.239);
    bloom(.483,.278,.22,.152,lilac);
    bloom(.499,-.246,.291,.109,ivory);
    saddle(p,lilac);
  }
  function whale(p){
    const {ball}=p,c=0x579eda;
    ball(c,.054,-.401,0,.915,.447,.352);
    ball(0xdff5ed,.164,-.599,0,.806,.296,.333);
    ball(c,.641,-.198,0,.463,.488,.351);
    ball(0xdff5ed,.765,-.443,0,.383,.247,.301);
    ball(c,-.747,-.281,0,.451,.154,.191,-.447);
    for(const s of [-1,1]){
      ball(0x74cae1,-1.027,-.06,s*.151,.253,.087,.156,-.463,s*.689);
      ball(0x74cae1,-.382,-.515,s*.318,.268,.103,.082,.494);
      for(let i=0;i<4;i++)ball(mint,-.615+.079*i,-.396+i*.033,s*(.23+.018*i),.038,.025,.035);
      ball(0x94e8f5,.674+s*.098,.378,0,.049,.149,.045,-s*.844);
      ball(0x94e8f5,.674+s*.22,.481,0,.063,.078,.067);
    }
    ball(0xc7f3ec,.673,.584,0,.047,.065,.048);
    face(p,.768,-.168,.34,blush,1.227);
    star(p,lemon,.482,.059,.265,.114);
    saddle(p,rose);
  }
  function basket(p){
    p.tube(brass,0,-.181,0,.27,.317,.377,20);
    p.tube(teal,0,-.109,0,.333,.131,.383,20);
    p.tube(cream,0,-.039,0,.386,.054,.383,20);
    p.tube(rose,0,-.021,0,.344,.042,.342,20);
    star(p,lemon,0,-.166,.368,.099);
    p.line(brass,0,-.226,-.2,.611,-.177,-.533,.059);
  }
  const parts={dais,canopy,lights,turntable,pony,bunny,whale,basket};
  const key=k=>'carousel-'+k;
  // Keep work out of the initial market jobs. Build one batch per tick on
  // approach, then reuse the buffers on every subsequent visit.
  function prepare(){
    for(const k in parts){
      const id=key(k);
      if(TideArt.staged.has(id))continue;
      TideArt.staged.set(id,art(id,parts[k]).geometry);
      return false;
    }
    return true;
  }
  function build(root){
    const mesh=k=>art(key(k),parts[k]);
    at(root,mesh('dais'));at(root,mesh('canopy'));
    const bulbs=at(root,mesh('lights'));
    bulbs.material=new THREE.MeshStandardMaterial({vertexColors:true,emissive:0xffbf68,emissiveIntensity:.12});
    bulbs.castShadow=bulbs.receiveShadow=false;
    const rotor=group(root),chairs=[],pods=[];
    at(rotor,mesh('turntable'));
    const types=['pony','bunny','whale'].map(mesh);
    for(let i=0;i<6;i++){
      const a=tau*i/6,pod=group(rotor,...polar(a,orbit,1.635),a);
      at(pod,i<3?types[i]:types[i%3].clone());
      pods.push(pod);
      chairs.push(group(pod,0,0,.181));
    }
    const holder=mesh('basket'),pup=group(holder);
    const seats=[];
    function select(i){
      seats[0]=chairs[i];seats[1]=chairs[(i+5)%6];seats[2]=chairs[(i+1)%6];seats[3]=pup;
      at(pods[i],holder,-.856,-.094,.569,-.171);
    }
    function move(angle,lift){
      rotor.rotation.y=gate+angle;
      for(let i=0;i<6;i++)pods[i].position.y=1.635+lift*(.205-.205*cos(4*angle+i*tau/3));
    }
    select(0);move(0,0);
    return {rotor,chairs,pods,seats,select,move,bulbs,holder};
  }
  return {x,y,z,gx,gz,gate,radius,orbit,prepare,build};
})();
