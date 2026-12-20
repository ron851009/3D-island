'use strict';
// The counterbraced rear bearing carries the axle. The front edge is open
// to the plaza, with both moving spars on the far side of the passengers.
const PirateArt=(()=>{
  const {art,at,group,staged,tau,sin,cos,cream,gold,rose,honey,wood}=TideArt;
  const {shining,geometry,star,teal,brass}=WishArt;
  const {yaw,pivot:H}=PirateSite;
  const night=0x263c62,sea=0x266d83,azure=0x499fb1,plum=0x723e53,peach=0xffab87,
    mint=0x90dacc,canvas=0xffdeb0,cedar=0xb5643e,ink=0x273042,lemon=0xffebb0;
  const chairs=[-.441,-1.323,1.323,.441],seatY=1.61;
  // Lenticular crescent, joined along the two horns. Both faces are visible at sea.
  function moon(p,c,x,y,z,r){
    const v=[],ix=[];
    for(let i=0;i<=24;i++){
      const t=i/24,a=.88+t*(tau-1.76),u=cos(a),w=sin(a);
      for(const d of [-.115,.115])v.push(u,w,d,u+.61*sin(Math.PI*t),w,d);
      if(i){
        const n=(i-1)*4;
        for(const [a,b] of [[2,3],[3,1],[1,0],[0,2]]){
          ix.push(n+a,n+4+a,n+b,n+b,n+4+a,n+4+b);
        }
      }
    }
    p.add(geometry(v,ix),c,x,y,z,r,r,r,.34);
  }
  function stage(p){
    const {line,block,tube,ball}=p;
    // A stepped teak cradle with swept ends and an ivory boarding mat.
    for(const d of [-1,1]){
      block(ink,0,.025,.05+1.224*d,10.56,.137,.133);
      block(brass,0,.091,.05+1.224*d,10.59,.069,.148);
      if(d===1)for(let i=-4;i<=4;i++)block(cedar,i*.985,.064,-.404,.156,.22,2.96);
    }
    for(let i=-17;i<=17;i++){
      const x=.304*i,end=Math.abs(i)>12;
      block([0xe7a565,0xf1b777,0xe9a765,0xf0b577][(i+17)%4],x,.146,end?.05:-.433,.299,.123,end?2.478:3.444);
    }
    for(let j=0;j<9;j++)block(j%2?honey:0xeeb579,0,.002,1.398+.183*j,1.96,.092,.178);
    block(sea,0,.054,2.06,1.16,.017,1.56);
    for(const d of [-1,1])block(gold,.54*d,.065,2.06,.024,.013,1.54);
    star(p,cream,0,.078,2.08,.277,0,true);
    for(const side of [-1,1]){
      // Two independent braced legs and a transverse tie behind the keel.
      for(const back of [-1.47,-1.996]){
        const x=side*(back< -1.5?2.89:3.49);
        block(night,x,.261,back,.722,.495,.554);
        block(brass,x,.551,back,.589,.115,.51);
        line(sea,x,.44,back,0,H,back,.376,.314);
        line(mint,x,.467,back+.159,0,H,back+.159,.148,.019);
        for(let j=0;j<7;j++){
          const t=.094+j*.129;
          ball(gold,x*(1-t),.44+t*(H-.44),back+.172,.038,.038,.018);
        }
        line(teal,x,.63,back,x*.547,.6,back,.132,.19);
        line(azure,x*.547,.6,back,x*.632,2.22,back,.127,.149);
      }
      for(let j=0;j<3;j++){
        const t=.102+j*.298;
        line(brass,side*3.49*(1-t),.44+t*(H-.44),-1.47,
          side*2.89*(1-t),.44+t*(H-.44),-1.996,.165,.15);
      }
      const mast=side*3.45;
      tube(cedar,mast,1.84,-1.36,.048,2.76,.079,10);
      for(const y of [.77,2.97,3.105])tube(brass,mast,y,-1.36,.084,.067,.084,10);
      star(p,gold,mast,3.224,-1.336,.158);
      // Roped guardrail. The middle opening faces the boarding mat.
      for(const back of [false,true]){
        const z=back?-1.133:1.267;
        for(let j=0;j<=4;j++){
          const x=side*(1.108+j*1.016);
          tube(sea,x,.576,z,.066,.893,.058,9);
          tube(brass,x,.97,z,.092,.099,.089,10);
          ball(cream,x,1.067,z,.091,.092,.091);
          if(j===4)continue;
          for(let u=0;u<4;u++){
            const h=t=>.956-.141*sin(Math.PI*t/4);
            line(canvas,x+side*.254*u,h(u),z,x+side*.254*(u+1),h(u+1),z,.034);
          }
        }
      }
      for(const x of [side*5.17,side*1.105]){
        tube(night,x,1.125,1.266,.116,.256,.118,10);
        tube(teal,x,1.51,1.266,.183,.147,.043,10);
        ball(gold,x,1.608,1.266,.048,.077,.048);
      }
      for(const dy of [.53,.928])line(brass,side*5.171,dy,-1.13,side*5.171,dy,1.27,.048);
    }
    block(sea,0,.54,-1.881,5.87,.208,.121);
    // Plated axle running through two bearings. Compass teeth echo a ship's wheel.
    for(const z of [-2.04,-1.433]){
      tube(night,0,H,z,.519,.432,.519,32,0,0,Math.PI/2);
      tube(gold,0,H,z+.227,.435,.059,.435,28,0,0,Math.PI/2);
    }
    tube(ink,0,H,-.662,.23,2.88,.23,25,0,0,Math.PI/2);
    for(const z of [-2.28,.81]){
      tube(brass,0,H,z,.665,.139,.665,36,0,0,Math.PI/2);
      tube(night,0,H,z,.584,.193,.584,36,0,0,Math.PI/2);
      for(let i=0;i<12;i++){
        const a=i*tau/12;
        block(i%3?cream:gold,.473*sin(a),H+.473*cos(a),z,.06,i%3?.088:.178,.218,-a);
        ball(honey,.72*sin(a),H+.72*cos(a),z,.066,.134,.064,-a);
      }
    }
    // Two catenaries of swallowtail bunting behind the spars.
    for(let j=-10;j<10;j++){
      const h=i=>H-.121-.227*Math.abs(i)-.397*sin(Math.abs(i)*Math.PI/10);
      const x=j*.345;
      line(brass,x,h(j),-1.32,x+.345,h(j+1),-1.32,.029);
      if(Math.abs(j+.5)<1.1)continue;
      const a=h(j),b=h(j+1),d=.5*(a+b)-.271;
      p.add(geometry([x+.04,a,-1.31,x+.304,b,-1.31,x+.172,d,-1.249],
        [0,2,1]),[rose,cream,azure,gold][(j+10)%4],0,0,0);
      p.add(geometry([x+.04,a,-1.32,x+.304,b,-1.32,x+.172,d,-1.259],
        [0,1,2]),[rose,cream,azure,gold][(j+10)%4],0,0,0);
    }
  }
  function lamps(p){
    for(const d of [-1,1]){
      for(const x of [d*5.17,d*1.105])p.tube(lemon,x,1.336,1.266,.108,.218,.123,9);
      star(p,lemon,0,H,d===1?.935:-2.41,.372,d===1?0:Math.PI);
    }
    for(let j=-10;j<=10;j++)if(Math.abs(j)>1)
      p.ball(j%2?lemon:peach,.345*j,H-.121-.227*Math.abs(j)-.397*sin(Math.abs(j)*Math.PI/10),-1.287,.052,.061,.052);
  }
  // A planked, double-sided shell. The keel follows the axle clearance
  // circle. All stripes share section samples so the bow stays watertight.
  const keel=x=>.409+.122*x*x,rail=x=>1.291+.088*x*x;
  const width=x=>.943*Math.sqrt(Math.max(0,1-(x/3.22)**4));
  function hull(p){
    const {block,line,tube,ring,ball}=p;
    const ribs=[[0,0],[.14,.53],[.31,.774],[.39,.84],[.63,.967],[.82,.995],[.89,1],[1,1],[1,.903],[.32,.661],[0,0]];
    const paint=[night,sea,brass,teal,sea,cream,cedar,gold,wood,wood];
    for(const d of [-1,1]){
      for(let j=0;j<paint.length;j++){
        const v=[],ix=[];
        for(let i=0;i<=40;i++){
          const x=3.22*sin((i-20)*Math.PI/40),k=keel(x);
          for(const n of [j,j+1]){
            const [t,w]=ribs[n];v.push(x,k+t*(rail(x)-k),d*width(x)*w);
          }
          const a=i*2;
          if(i)ix.push(...(d>0?[a-2,a,a-1,a-1,a,a+1]:[a-1,a,a-2,a+1,a,a-1]));
        }
        p.add(geometry(v,ix),paint[j],0,0,0);
      }
      for(let j=-3;j<=3;j++){
        const x=j*.619,a=j*.104,u=x+.026*Math.sin(a),z=d*(width(x)*.99+.017),y=keel(x)+.627*(rail(x)-keel(x));
        ball(night,u,y,z,.132,.134,.084,a);
        ring(gold,u,y,z+d*.058,.104,.021,16,0);
        if(j<3)star(p,cream,x+.291,y+.016+.057*j,z-d*.009,.055,d>0?0:Math.PI);
      }
      // High rails at bow and stern, with broad lacquered caps.
      for(const side of [-1,1]){
        const w=i=>d*(width(i)*.94),height=i=>rail(i)+.273;
        for(let j=0;j<7;j++){
          const x=side*(1.86+.187*j),X=x+side*.187;
          if(!(j%2))tube(brass,x,height(x)-.147,w(x),.029,.354,.028,8);
          line(cream,x,height(x),w(x),X,height(X),w(X),.059);
        }
      }
    }
    // The visible floor is inset. Curved end decks cap the narrowing shell.
    for(let j=-9;j<=9;j++)block(j%2?honey:0xe7a462,.201*j,.928,0,.197,.121,1.614);
    for(const d of [-1,1]){
      for(let j=0;j<12;j++){
        const x=d*(1.946+.109*j);
        block(j%2?wood:honey,x,rail(x)-.106,0,.112,.082,1.865*width(x),Math.atan(.176*x));
      }
      const u=d*2.182;
      line(night,0,H,-.733,u,1.312,-.733,.184,.201);
      line(gold,0,H,-.638,u,1.312,-.638,.057,.037);
      line(teal,0,H,-.556,u,1.312,-.556,.136,.135);
      for(const t of [.18,.51,.834]){
        const x=u*t,y=H-(H-1.312)*t;
        line(brass,x,y,-.733,x,y,-.556,.093);
      }
      // Forward rigging is outboard of the four faces.
      line(canvas,0,H+.086,.569,d*2.854,2.056,.635,.038);
      for(const z of [-.788,-.57]){
        tube(brass,u,1.51,z,.191,.096,.191,18,0,0,Math.PI/2);
        ball(ink,u,1.51,z+.05,.09,.091,.04);
      }
      tube(night,d*2.634,2.171,0,.05,.708,.046,10);
      tube(gold,d*2.634,2.34,0,.159,.088,.142,10);
      tube(sea,d*2.634,2.657,0,.188,.155,.04,12);
    }
    // Crescent figurehead and a short, wavy midnight pennant with a star seal.
    moon(p,gold,3.079,2.463,0,.341);
    line(brass,3.086,2.211,0,3.338,2.049,0,.122);
    tube(honey,-2.971,2.616,0,.046,1.39,.036,10);
    ball(gold,-2.971,3.325,0,.083,.091,.083);
    for(let i=0;i<8;i++){
      const x=-2.971+.108*i,X=x+.108;
      const f=t=>.086*sin(t*.923),h=t=>3.227+.054*sin(t*.889);
      const low=t=>h(t)-.512+.09*t/8+.03*sin(t*.985);
      for(const d of [-1,1])p.add(geometry([x,h(i),f(i),X,h(i+1),f(i+1),x,low(i),f(i),X,low(i+1),f(i+1)],
        d===1?[0,2,1,2,3,1]:[0,1,2,2,1,3]),i===7?rose:night,0,0,.008*d);
    }
    star(p,cream,-2.677,3.034,.112,.149);
    star(p,gold,-2.482,2.966,-.127,.135,Math.PI);
  }
  function cabins(p){
    const {block,ball,tube}=p;
    for(let i=0;i<chairs.length;i++){
      const x=chairs[i],c=i===0?rose:i===3?0xe49c53:azure;
      block(night,x,1.238,-.105,.643,.514,.46);
      block(brass,x,1.46,-.105,.749,.087,.535);
      block(c,x,seatY-.06,-.106,.765,.12,.541);
      block(plum,x,1.829,-.41,.773,.788,.099);
      ball(c,x,2.116,-.421,.389,.214,.075);
      block(c,x,1.891,-.357,.698,.578,.067);
      for(const d of [-1,1])tube(brass,x+d*.365,1.899,-.41,.026,.642,.023,8);
      star(p,cream,x,2.162,-.308,.084);
      star(p,gold,x,2.135,-.507,.124,Math.PI);
    }
    for(const x of [-1.755,0,1.755]){
      block(night,x,1.599,.036,.085,.567,.218);
      block(sea,x,1.162,.64,.088,.434,.129);
      tube(gold,x,1.38,.64,.087,.13,.087,12,Math.PI/2);
    }
  }
  function guard({line,block}){
    for(const x of [-1.755,0,1.755])line(brass,x,0,0,x,.487,-.125,.043);
    line(night,-1.758,.487,-.125,1.758,.487,-.125,.073);
    for(const x of chairs){
      block(rose,x,.487,-.125,.778,.116,.109);
      for(const d of [-1,1])block(cream,x+d*.318,.487,-.125,.049,.12,.114);
    }
  }
  function windows(p){
    for(let i=-3;i<=3;i++){
      const x=i*.619,y=keel(x)+.627*(rail(x)-keel(x));
      for(const d of [-1,1])p.ball(i%2?lemon:mint,x,y,d*(width(x)*.99+.098),.078,.08,.021);
    }
    for(const d of [-1,1])p.tube(lemon,d*2.634,2.49,0,.124,.233,.131,10);
    star(p,lemon,3.127,2.496,.028,.108);
  }
  const parts={stage,lamps,hull,cabins,guard,windows};
  function prepare(){
    for(const k in parts){
      const key='pirate-'+k;
      if(staged.has(key))continue;
      staged.set(key,art(key,parts[k]).geometry);
      return false;
    }
    return true;
  }
  function build(root){
    root.rotation.y=yaw;
    at(root,art('pirate-stage',stage));
    at(root,shining('pirate-lamps',lamps));
    const axis=group(root,0,H,0),boat=group(axis,0,-H,0);
    at(boat,art('pirate-hull',hull));at(boat,art('pirate-cabins',cabins));
    at(boat,shining('pirate-windows',windows));
    const bar=at(boat,art('pirate-guard',guard),0,1.38,.64);
    const seats=chairs.map(x=>group(boat,x,seatY,-.106));
    function move(angle,lock){
      axis.rotation.z=angle;
      bar.rotation.x=(1-lock)*1.34;
    }
    move(0,0);
    return {axis,boat,seats,bar,move};
  }
  return {prepare,build};
})();
