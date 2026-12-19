'use strict';
// The painted gull, arches and rails share the island palette and its
// background mesh builder. Positions here are in the station's local frame.
const CoastArt=(()=>{
  const {art,at,group,cream,wood,blue,rose,honey,gold,cos,sin,tau}=TideArt;
  const {frame,length,piers,station}=CoastTrack;
  const V=THREE.Vector3,indigo=0x32577c,lagoon=0x42b6b5,melon=0xe46150,pearl=0xfff4da;
  const p=new V(),q=new THREE.Quaternion(),v=new V();
  function local(x,y,z=0){return v.set(x,y,z).applyQuaternion(q).add(p).toArray()}
  // A swept cross-section has smooth normals and no cracks between sleepers.
  function sweep(add,tint,section,from=0,to=length,rows=288){
    const verts=[],index=[],n=section.length;
    for(let j=0;j<=rows;j++){
      frame(from+(to-from)*j/rows,p,q);
      for(let i=0;i<n;i++){
        verts.push(...local(...section[i]));
        const a=j*n+i,b=a+n,c=a+1;
        if(j<rows&&i+1<n)index.push(a,c,b,c,b+1,b);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    g.setIndex(index);g.computeVertexNormals();add(g,tint,0,0,0);
  }
  function pipe(x,y,r){
    return Array.from({length:9},(_,i)=>[x+r*cos(i*tau/8),y+r*sin(i*tau/8)]);
  }
  function railway({add,line,tube,block}){
    sweep(add,blue,[[-.146,-.33],[.146,-.33],[.146,-.14],[-.146,-.14],[-.146,-.33]]);
    for(const side of [-1,1])sweep(add,side<0?0xff9971:melon,pipe(side*.61,0,.082));
    for(let j=0;j<136;j++){
      frame(length*j/136,p,q);
      line(j%4===0?gold:cream,...local(-.806,-.111),...local(.806,-.111),.111,.139);
    }
    for(let j=0;j<piers.length;j++){
      const {s,p:centre,h}=piers[j];
      frame(s,p,q);
      const {x,z}=centre,foot=-10.62;
      tube(blue,x,(h+foot)/2,z,.235,h-foot,.177,12);
      tube(indigo,x,-5.8,z,.359,1.53,.33,12);
      for(const H of [-5.07,h-.78,h-.22])tube(gold,x,H,z,.25,.106,.25,12);
      for(const k of [-1,1])line(cream,x,h-1.11,z,...local(.67*k,-.137),.115);
      block(honey,x,h,z,.35,.29,.35);
      const other=piers[j+1];
      if(other&&Math.min(h,other.h)>2.9){
        const e=other.p;
        line(blue,x,h-1.08,z,e.x,other.h-1.08,e.z,.128);
        line(lagoon,x,h-1.08,z,e.x,other.h-4.62,e.z,.11);
        line(lagoon,x,h-4.62,z,e.x,other.h-1.08,e.z,.11);
      }
    }
  }
  const arch=(r,reverse=false)=>Array.from({length:17},(_,i)=>{
    const a=(reverse?16-i:i)*Math.PI/16;
    return [cos(a)*r,.45+sin(a)*r];
  });
  const from=72,to=82;
  function gallery({add,line,ball}){
    for(const k of [-1,1]){
      const side=[[k*1.72,-.52],[k*2.06,-.52],[k*2.06,.52],[k*1.72,.52],[k*1.72,-.52]];
      sweep(add,indigo,k>0?side:side.reverse(),from,to,40);
      sweep(add,gold,pipe(k*1.69,.46,.054),from,to,40);
    }
    for(let i=0,n=(to-from)/2;i<=n;i++){
      frame(from+i*2,p,q);
      const end=i===0||i===n,r=end?1.77:1.84;
      for(let j=0;j<16;j++){
        const at=h=>local(r*cos(h*Math.PI/16),.45+r*sin(h*Math.PI/16));
        line(end?gold:cream,...at(j),...at(j+1),end?.17:.093);
      }
      for(const k of [-1,1]){
        line(blue,...local(1.83*k,-.42),...local(1.83*k,.48),.24);
        ball(0xffdc7a,...local(1.61*k,.87),.091,.132,.091);
      }
      if(end){
        ball(blue,...local(0,2.37),.438,.348,.14);
        for(const k of [-1,1])ball(cream,...local(k*.469,2.39),.363,.116,.083,k*.29);
      }
    }
  }
  function canopy({add}){
    sweep(add,lagoon,arch(1.946),from,to,44);
    sweep(add,indigo,arch(1.915,true),from,to,44);
    for(const k of [-1,1])sweep(add,gold,pipe(k*1.691,1.417,.053),from,to,40);
    for(let k=-2;k<=2;k++)sweep(add,k===0?gold:cream,pipe(k*.51,.45+Math.sqrt(1.9**2-(k*.51)**2),.036),from,to,36);
  }
  function gull({block,tube,line,ball,ring}){
    // Varnished double row launch, coral trim and cream gull wings.
    block(indigo,0,.225,0,1.66,.23,2.61);
    block(honey,0,.347,0,1.785,.117,2.84);
    for(const k of [-1,1]){
      block(lagoon,k*.876,.557,0,.114,.457,2.59);
      block(gold,k*.883,.801,0,.127,.067,2.59);
      block(cream,k*.908,.453,0,.085,.074,2.63);
      ball(blue,k*.881,.571,-1.245,.105,.238,.277);
      for(let j=0;j<3;j++)ball(cream,k*.957,.596+.035*j,.67-.13*j,.052,.071,.253,0,0,-.18*j);
      for(const side of [-1,1]){
        // The undersides of the wheels meet the two rails at y=.082.
        tube(indigo,k*.61,.244,side*.88,.163,.147,.163,16,Math.PI/2);
        tube(gold,k*.704,.244,side*.88,.094,.061,.094,12,Math.PI/2);
      }
      for(const row of [-.633,.626]){
        block(blue,k*.43,.53,row,.81,.29,.52);
        block(melon,k*.43,.716,row,.808,.138,.544);
        block(0xffce87,k*.43,.81,row,.787,.08,.524);
        block(melon,k*.43,.986,row-.302,.811,.682,.142,0,0,-.109);
        ball(rose,k*.43,1.301,row-.336,.409,.123,.086);
        ball(cream,k*.43,1.297,row-.415,.07,.043,.013);
        for(const side of [-1,1])block(gold,k*.43+side*.33,1.02,row-.39,.024,.536,.022,0,0,-.109);
      }
    }
    block(blue,0,.558,-1.29,1.73,.47,.176);
    block(gold,0,.796,-1.29,1.753,.043,.196);
    ball(lagoon,0,.58,1.265,.948,.397,.422);
    ball(cream,0,.62,1.446,.804,.304,.309);
    ball(pearl,0,.817,1.466,.396,.346,.31);
    for(const k of [-1,1]){
      ball(indigo,.16*k,.888,1.744,.042,.061,.034);
      ball(0xffffff,.16*k+.013,.907,1.771,.011,.016,.011);
      ball(rose,.249*k,.807,1.69,.06,.029,.034);
      ball(pearl,.61*k,.855,1.491,.424,.127,.135,k*.346);
      ball(pearl,.63*k,.772,1.5,.326,.081,.106,k*.148);
      ball(gold,.842*k,.653,1.413,.065,.081,.069);
    }
    ball(gold,0,.794,1.766,.118,.069,.13);
    ball(blue,0,1.133,1.437,.284,.093,.228);
    ball(indigo,0,1.078,1.581,.274,.032,.202);
    ball(gold,0,1.116,1.643,.05,.05,.042);
  }
  // Workerless WebViews build the three long sweeps on separate ticks.
  // Use the same staging cache so neither path has a different model.
  const sweeps=[['coast-rail',railway],['coast-gallery',gallery],['coast-shell',canopy]];
  function prepare(){
    const cache=TideArt.staged;
    for(const [key,draw] of sweeps){
      if(cache.has(key))continue;
      cache.set(key,art(key,draw).geometry);
      return false;
    }
    return true;
  }
  function build(root){
    station(root);
    const track=at(root,art('coast-rail',railway));
    const tunnel=at(root,art('coast-gallery',gallery)),roof=at(root,art('coast-shell',canopy));
    const car=group(root),body=at(car,art('coast-gull',gull));
    const seats=[[.43,.626],[.43,-.633],[-.43,-.633],[-.43,.626]].map(([u,w])=>group(car,u,.85,w));
    const gates=[];
    const restraint=art('coast-harness',({line,block,ball,tube})=>{
      for(const side of [-1,1]){
        const u=side*.823;
        tube(gold,u,0,0,.073,.099,.073,12,Math.PI/2);
        line(indigo,u,0,0,u,.193,-.182,.055);
        block(0x324a62,side*.424,.193,-.182,.744,.117,.12);
        for(const x of [.144,.697])ball(gold,side*x,.193,-.182,.024,.07,.07);
      }
      block(gold,0,.193,-.182,1.705,.07,.07);
    });
    gates.push(at(car,restraint,0,.94,1.164));
    gates.push(at(car,restraint.clone(),0,1.135,-.038));
    function lock(f){for(const bar of gates)bar.rotation.x=1.27*(1-f)}
    lock(0);
    function move(s){frame(s,car.position,car.quaternion)}
    move(0);
    root.traverse(o=>{if(o.isMesh)o.castShadow=true});
    return {track,tunnel,roof,body,car,seats,move,gates,lock};
  }
  return {build,from,to,prepare};
})();
