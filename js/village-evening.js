'use strict';
// Additional details in the same millimetre bind space as islandPortrait616.
function eveningPortrait617(scholar){
  const {sin,cos,PI}=Math,sides=[-1,1],tau=2*PI;
  const hair=scholar?0xb4a99e:0x663420,shine=scholar?0xede1cb:0x9b5031;
  const gold=0xffcc72,bronze=0x995728,navy=0x202e53,blue=0x344872,
    pink=0xe67f77,rose=0xb65b56,cream=0xffefcf,lace=0xe0b783,leather=0x8e4525;
  function ring(l,c,r,x,y,z,w,h=w){
    l(c,r,Array.from({length:20},(_,i)=>[x+w*sin(i*tau/20),y+h*cos(i*tau/20),z]),true);
  }
  function star(b,x,y,z,r){
    for(let i=0;i<3;i++)b(gold,x,y,z,r*.33,r,5,PI*i/3-.17);
  }
  function bloom(b,x,y,z,r,c=pink){
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      b(c,x+r*.6*sin(a),y+r*.6*cos(a),z,r*.34,r*.56,3,-a);
    }
    b(0xfcbf55,x,y,z+2,r*.33,r*.33,4);
  }
  function head({mark,b,l,loop,f}){
    b(hair,0,93,-6,scholar?243:231,125,scholar?229:218);
    for(const s of sides){
      for(let k=0;k<4;k++){
        const a=.43*k;
        b(hair,s*191*cos(a),18-17*k,-190*sin(a)-41,64,113,75,-s*.34);
        l(shine,5,[[s*230*cos(a),68,-243*sin(a)-51],[s*251*cos(a),23,-249*sin(a)-54],[s*217*cos(a),-60,-240*sin(a)-74]]);
      }
      b(hair,s*207,59,77,37,62,59,-s*.38);
    }
    if(scholar){
      for(const s of sides){
        // Keep the brass frame on the head while the eyelids blink inside it.
        mark('glasses');
        ring(l,bronze,8,s*91,0,255,70,65);
        ring(l,gold,4,s*91,3,260,70,65);
        l(bronze,6,[[s*161,2,255],[s*195,6,191],[s*236,14,72],[s*238,-5,32]]);
        b(gold,s*165,4,255,10,8,8);
        mark('head');
        for(let i=0;i<6;i++){
          const a=i*.244;
          b(i%3?hair:0xc4b6a8,s*204*sin(a),-203+110*(1-cos(a)),165*cos(a)+27,51,59,41,-s*.3,s*a);
          b(shine,s*199*sin(a),-216+105*(1-cos(a)),197*cos(a)+25,9,27,6,-s*.23,s*a);
        }
        b(hair,s*215,-74,66,29,59,52,-s*.27);
        b(0xd1c5b7,s*46,-103,230,56,22,21,-s*.23);
        l(shine,5,[[s*13,-96,248],[s*50,-99,251],[s*89,-115,239]]);
        for(let k=0;k<3;k++)b(k===1?shine:hair,s*(168+29*k),118-38*k,150-29*k,78,38,55,-s*.67);
      }
      mark('glasses');
      l(gold,6,[[-24,4,254],[0,15,263],[24,4,254]]);
      mark('head');
      l(shine,20,[[-18,160,207],[-75,174,217],[-147,123,201],[-204,115,168]]);
      b(navy,0,156,-3,267,66,257,-.13);
      b(0x29385c,27,219,-12,307,127,284,-.23);
      l(navy,13,[[39,309,-14],[49,352,-11],[72,366,0]]);
      l(0x4d6080,5,[[-186,242,180],[-81,285,222],[52,279,239],[142,247,231]]);
      b(bronze,156,207,229,33,32,12);
      star(b,156,207,245,51);
      b(gold,156,207,249,12,12,8);
    }else{
      b(hair,40,-95,-210,161,121,143);
      for(let k=-2;k<=2;k++)b(k%2?0x78402b:hair,39+k*54,-108,-296+8*k*k,56,105,79,-.4);
      for(const s of sides){
        l(hair,19,[[212*s,80,101],[204*s,4,126],[198*s,-55,142],[220*s,-126,130],[207*s,-166,141]]);
        l(shine,5,[[211*s,73,119],[194*s,-48,161],[212*s,-116,149]]);
      }
      for(let j=-2;j<=2;j++){
        const x=68*j;
        f(j%2?0x753921:hair,[[77+10*j*j,0,0,x+55,225-j*j*17],[109+6*j*j,44,25,x+12,216-j*j*13],[161,51,40,x-30,149-j*j*13],[205,43,34,x-48,100]],12);
      }
      const warp=(v,a)=>{v[1]+=22*cos(a)+10*sin(3*a+.15)-14*sin(a);};
      f(0xe9b970,[[141,210,202],[188,248,237],[261,221,204],[312,165,149],[326,0,0]],36);
      f(0xffd48a,[[152,216,207],[154,306,293],[117,397,387],[101,406,390],[94,398,380],[138,269,257],[142,180,178]],48,0,tau,warp);
      f(0xc69148,[[97,404,389],[103,409,394],[109,407,392]],48,0,tau,warp);
      f(pink,[[147,265,254],[177,264,254],[210,246,239],[218,242,233]],40);
      loop(0xffb5a2,5,0,202,0,247,238);
      for(let j=0;j<3;j++)for(let i=0;i<16;i++){
        const a=(i+.5*j)*tau/16;
        b(j===1?0xc89152:0xffd78c,(237-12*j)*sin(a),229+j*23,(225-13*j)*cos(a),23,4,6,.1,a);
      }
      for(const s of sides)b(pink,166+s*42,210-s*6,210-s*33,55,47,22,-s*.37,.6);
      b(rose,165,202,221,21,24,18);b(0xffa19e,165,202,228,17,22,16);
      for(let i=0;i<3;i++)bloom(b,116+23*i,166-4*i,237-i*12,14,cream);
    }
  }
  function outfit({mark,b,f,box,l,loop}){
    mark('cloth');
    if(scholar){
      const hem=[[348,340,254,0,0,.42],[407,325,247,0,0,.41],[622,278,225,0,0,.39],[757,245,211,0,0,.38]];
      f(blue,hem,36);
      f(navy,hem.slice().reverse().map(([y,w,d,x,z,a])=>[y,w-4,d-4,x,z,a]),36);
      f(navy,[[347,341,256,0,0,.42],[367,338,256,0,0,.42]],36);
      f(0xc59a57,[[368,338,255,0,0,.42],[373,337,254,0,0,.42]],36);
      for(const s of sides)l(0xe7ad5c,4,hem.map(([y,w,d,,,a])=>[s*w*sin(a),y,d*cos(a)]));
      b(0x5e4133,0,647,0,222,116,161);
      f(0x5e4133,[[553,171,136],[580,224,155],[693,227,177],[756,199,151]]);
    }else{
      function folds(v,a,j){
        const ripple=(1-j/6)*(10*sin(12*a)+5*cos(6*a));
        v[0]+=ripple*sin(a);v[2]+=ripple*cos(a);
        if(j<3)v[1]+=9*sin(6*a);
      }
      f(pink,[[313,357,286],[300,380,317],[325,381,315],[467,351,297],[612,318,264],[773,237,192]],60,0,tau,folds);
      f(0xc86e68,[[309,382,319],[317,382,319]],60,0,tau,folds);
      f(cream,[[404,369,318],[408,378,324],[471,370,317],[620,339,282],[766,272,219],[807,226,184]],40,-1.08,2.16,folds);
      f(lace,[[416,378,327],[421,378,327]],40,-1.08,2.16,folds);
      for(const s of sides){
        b(0xf9dfb4,s*185,569,247,76,86,18,0,s*.57);
        l(lace,5,[[s*124,629,267],[s*188,624,246],[s*242,632,192]]);
        bloom(b,s*176,597,266,19);
        for(const k of sides)b(0x82944f,s*(178+26*k),596,266-18*k,12,6,4,s*k*.48);
      }
    }
    mark('chest');
    b(0xf4ac82,0,1251,0,100,124,97);
    f(cream,[[678,207,162],[783,216,177],[918,221,187],[1049,233,188],[1176,217,144],[1231,117,109],[1234,0,0]]);
    if(scholar){
      f(0xf4d8a5,[[1135,119,127],[1194,149,148],[1272,137,135],[1281,100,97]]);
      for(let i=-5;i<=5;i++)l(0xdaba86,4,[[135*sin(i*.25),1170,139*cos(i*.25)],[148*sin(i*.25),1203,147*cos(i*.25)],[136*sin(i*.25),1268,135*cos(i*.25)]]);
      for(let i=-3;i<=3;i++)l(0xedcb97,3,[[24*i,721,173-i*i*1.4],[24*i,939,190-i*i],[24*i,1050,190-i*i],[24*i,1160,152-i*i]]);
      const coat=[[687,257,218,0,0,.37],[811,243,210,0,0,.38],[964,247,213,0,0,.41],[1088,275,206,0,0,.52],[1178,268,167,0,0,.65],[1227,136,128,0,0,.78]];
      f(blue,coat,36);
      for(const s of sides){
        b(blue,244*s,1101,0,94,91,109);
        l(navy,8,coat.map(([y,x,z,,,a])=>[s*x*sin(a),y,z*cos(a)]));
        b(blue,s*221,1098,0,94,80,97);
        b(navy,s*153,1097,155,53,135,17,-s*.39,s*.48);
        b(0x405581,s*154,1097,161,49,130,15,-s*.39,s*.48);
        b(navy,s*174,1170,132,99,41,33,-s*.51,s*.5);
        const line=[[111,1005,199],[157,1054,180],[131,1095,192],[178,1126,161]];
        l(gold,2,line.map(([x,y,z])=>[x*s,y,z]));
        for(const [x,y,z] of line)b(gold,x*s,y,z,6,6,6);
        star(b,157*s,1054,182,17);star(b,s*171,1174,169,19);
        for(let j=0;j<3;j++)b(gold,(132+j*19)*s,1156+15*j,182-j*10,5,6,5);
        l(0xe5b879,3,[[104*s,978,202],[180*s,1076,167],[195*s,1120,151],[161*s,1137,173]]);
      }
      f(leather,[[764,228,193],[777,229,197],[819,228,197],[826,226,183]],32);
      box(gold,0,794,204,78,59,11);box(0x5d3325,0,794,211,54,38,9);box(gold,-12,794,217,29,7,6);
      l(leather,13,[[-51,780,209],[-150,729,200],[-280,707,143]]);
      b(0x512b20,-260,671,156,104,114,58,-.15,-.54);
      b(leather,-266,681,167,99,109,52,-.15,-.54);
      b(0xc47742,-282,720,197,101,52,30,-.14,-.52);
      box(leather,-295,689,221,31,71,11,-.14,-.52);b(gold,-298,691,228,11,12,7);
      l(bronze,5,[[39,773,199],[91,723,215],[156,710,207],[212,765,164]]);
      for(let i=0;i<12;i++){
        const t=i/11;
        b(gold,39+173*t,773-63*sin(PI*t)-8*t,202+24*sin(PI*t)-34*t,6,6,6);
      }
      ring(l,gold,5,211,753,174,17);
      b(bronze,211,690,178,61,62,19);b(cream,211,690,197,51,52,7);
      ring(l,gold,6,211,690,199,54);
      for(let i=0;i<12;i++)b(leather,211+42*sin(i*PI/6),690+42*cos(i*PI/6),202,2,5,3,-i*PI/6);
      l(0x4b2e21,3,[[188,706,207],[211,690,208],[227,719,207]]);
    }else{
      f(pink,[[721,254,194],[788,239,189],[929,257,204],[1054,251,199],[1071,233,183]],32);
      f(cream,[[759,267,211],[864,257,216],[957,268,219],[1069,266,210]],32,-.79,1.58);
      f(lace,[[752,274,217],[778,271,217],[789,259,202]],32);
      for(const s of sides){
        l(pink,29,[[s*157,1016,168],[s*157,1113,137],[s*165,1202,55],[s*169,1203,-46],[s*147,1032,-158]]);
        b(cream,s*219,1110,0,81,87,107);
        b(0xf6d8aa,s*71,1181,131,83,57,30,s*.51,s*.35);
        b(cream,s*71,1192,137,83,57,28,s*.51,s*.35);
        for(let i=0;i<5;i++)b(cream,s*(26+27*i),1135+2*i*i,167-7*i,16,14,11);
        for(const z of [-1,1]){
          l(0xe5bc86,14,[[0,778,z*225],[s*63,742,z*237],[s*106,779,z*220],[s*59,802,z*229],[0,778,z*225]]);
          l(0xf1cd98,18,[[s*9,767,z*231],[s*27,709,z*257],[s*55,625,z*287]]);
        }
        b(cream,0,777,s*230,27,25,18);
        bloom(b,s*126,1024,189,14);
        for(let j=1;j<=3;j++)b(0x83964e,s*(21+j*25),1016+8*(j%2),223-j*j*1.8,14,6,5,s*(j%2?.5:-.5));
      }
      bloom(b,0,1015,221,22);
      for(let j=0;j<2;j++)b(lace,0,1096+j*40,181-j*13,8,10,6);
    }
  }
  function cuff(s,b,l,loop){
    for(const y of [694,753])loop(gold,4,s*370,y,y>720?29:38,86,86);
    const p=[[-52,730,103],[-15,710,125],[19,736,121],[53,717,102]];
    l(gold,2,p.map(([x,y,z])=>[s*370+x,y,z]));
    for(const [x,y,z] of p)b(gold,370*s+x,y,z,6,6,6);
  }
  function hand(s,mark,b,l,skin){
    const x=s*370;
    if(scholar&&s===1){
      b(skin,x,645,38,63,48,41);
      for(let i=0;i<4;i++){
        const k=x-31+i*22;
        l(skin,14,[[k,653,51],[k,652,85],[k,628,94],[k,615,73]]);
      }
      b(skin,x-40,665,80,38,19,22,.32);
    }else if(scholar){
      b(skin,x-23,640,55,51,56,43);
      b(skin,x+17,664,99,54,20,22,.36);
      for(let i=0;i<4;i++){
        mark('finger'+i);
        b(skin,x+12,609+i*21,31,53,15,16,.08);
      }
    }else{
      b(skin,x,640,65,54,33,52,-s*.12);
      mark('thumb'+s);
      b(skin,x+31*s,678,94,19,42,17,-.13*s);
      b(skin,x+13*s,708,102,36,14,16,-s*.15);
      for(let i=0;i<4;i++){
        if(s<0)mark('finger'+i);
        else if(i===0)mark('hand1');
        b(skin,x-s*54,645,36+21*i,46,15,15,-.12*s);
      }
    }
  }
  function tools({mark,oval:b,cord:l,loop,cut:f,box,lathe}){
    mark('tool');
    if(scholar){
      // A clothbound almanac. Bind both boards and the turning leaf at the spine.
      const x=-370,y=640,z=65;
      box(navy,x+90,y,z+22,184,253,11);
      box(cream,x+91,y,z+6,171,240,21);
      box(blue,x,y,z,18,254,55);
      for(const d of sides){
        box(gold,x+92,y+d*112,z+29,154,4,3);
        box(gold,x+92+d*77,y,z+29,4,224,3);
        box(gold,x,y+d*83,z,20,8,59);
        star(b,x+92+d*55,y+d*81,z+32,12);
      }
      b(gold,x+86,y+14,z+28,37,38,5);
      b(navy,x+99,y+22,z+33,32,34,4);
      star(b,x+119,y+33,z+36,15);
      star(b,x+54,y-43,z+31,14);
      for(const k of [-1,1]){
        mark(k<0?'cover':'leaf');
        const d=k<0?-21:-7;
        if(k<0)box(navy,x+90,y,z-24,184,253,9);
        box(cream,x+89,y,z+d,171,240,k<0?10:4);
        for(const s of sides){
          const h=z+d+7*s;
          ring(l,bronze,2,x+86,y+40,h,45);
          star(b,x+83,y+39,h,29);
          for(let i=0;i<4;i++)box(i===0?bronze:lace,x+84,y-26-i*16,h,120-i*11,4,2);
        }
      }
      mark('dial');
      const dx=370,dy=382;
      ring(l,bronze,10,dx,592,z,51);
      ring(l,gold,5,dx,592,z+7,51);
      ring(l,gold,6,dx,536,z,16);b(bronze,dx,524,z,24,14,11);
      lathe(bronze,dx,dy,z,[[-11,118],[-13,137],[-8,145],[7,145],[13,138],[12,119],[-11,118]]);
      for(const r of [143,119,76,31])ring(l,gold,r===143?6:5,dx,dy,z+11,r);
      for(let i=0;i<24;i++){
        const a=i*tau/24;
        b(0xffde8f,dx+130*sin(a),dy+130*cos(a),z+14,i%3?2:4,i%3?5:8,3,-a);
        if(i%3===0){
          const pt=(r,t=0)=>[dx+r*sin(a+t),dy+r*cos(a+t),z];
          l(0xe3a048,5,[pt(121),pt(78,.11),pt(52,.26),pt(26,.09)]);
          b(gold,...pt(78,.11),9,9,10);
        }
      }
      mark('pointer');
      box(bronze,dx,dy,z+19,20,256,9);
      box(gold,dx,dy,z+26,10,255,7);
      b(gold,dx,dy+108,z+26,17,26,6);
      b(bronze,dx,dy,z+29,24,24,11);b(gold,dx,dy,z+37,16,16,10);
      b(0x4e9a99,dx,dy,z+43,10,10,6);
    }else{
      // Local profile helper for glazed porcelain and the turned wooden lip.
      function profile(x,y,z,rows,c=cream,count=22){
        f(c,rows.map(([a,r])=>[y+a,r,r,x,z]),count);
      }
      const white=0xfff4d7;
      const x=-370,y=640,z=65;
      profile(x,y,z,[[0,0],[0,46],[12,49],[22,73],[50,84],[76,79],[102,62],[116,48],[116,0]],white,28);
      profile(x,y,z,[[113,0],[115,57],[121,57],[133,40],[139,0]]);
      loop(bronze,3,x,y+118,z,57,57);b(cream,x,y+145,z,15,13,15);
      l(cream,10,[[x-58,y+90,z],[x-107,y+115,z],[x-122,y+83,z],[x-103,y+43,z],[x-69,y+33,z]]);
      f(white,[[y+25,19,20,x+56,z],[y+43,30,27,x+85,z],[y+68,22,20,x+109,z],[y+121,14,14,x+136,z],[y+140,19,16,x+156,z]],16);
      loop(lace,3,x+156,y+141,z,19,16);b(leather,x+156,y+140,z,16,3,13);
      bloom(b,x,y+59,z+81,21);
      for(const s of sides)b(0x8d9c56,x+s*30,y+56,z+76,13,6,5,s*.54);
      mark('tray');
      // Ease in the rear edge against the apron while retaining a full round front.
      function rim(r,a){
        const z=r*cos(a);
        return z+Math.max(0,-z-129)*.58;
      }
      const board=[[-17,0],[-17,266],[-12,286],[7,302],[28,310],[32,302],[27,294],[11,278],[9,0]];
      f(0xa26038,board.map(([h,r])=>[900+h,r,r,0,475]),44,0,tau,
        (v,a,i)=>{v[2]=475+rim(board[i][1],a);});
      for(const [c,y,r] of [[0x613322,899,298],[0xe9ad67,928,307]]){
        l(c,4,Array.from({length:28},(_,i)=>{
          const a=i*tau/28;
          return [r*sin(a),y,475+rim(r,a)];
        }),true);
      }
      profile(-112,909,429,[[0,0],[0,54],[15,57],[15,0]],lace);
      profile(-158,909,593,[[0,0],[0,46],[13,83],[18,83],[19,77],[11,49],[10,0]]);
      for(const s of sides){
        b(0xe3a051,-158+s*28,941+s*6,593,41,13,38,s*.23);
        for(let i=0;i<5;i++)b(0x945029,-158+s*28+23*sin(i*tau/5),952+s*5,593+23*cos(i*tau/5),5,4,5);
      }
      for(const front of [true,false]){
        const a=front?14:106,h=front?625:429;
        if(!front)mark('cup');
        profile(a,909,h,[[0,0],[0,52],[11,87],[16,85],[13,52],[12,0]],white);
        loop(lace,3,a,925,h,81,81);
        profile(a,924,h,[[0,0],[0,32],[8,31],[15,38],[39,52],[78,59],[83,58],[83,53],[60,51],[30,41],[10,0]],white);
        loop(0xdca363,3,a,1006,h,56,56);
        b(0xa64b21,a,996,h,54,4,54);
        l(white,7,[[a+52,987,h],[a+79,993,h],[a+88,978,h],[a+71,955,h],[a+44,949,h]]);
        bloom(b,a,971,h+54,14);
        for(const s of sides)b(0x879553,a+s*22,970,h+50,8,4,3,s*.57);
      }
      mark('stream');
      f(0xbf652c,[[996,4,4,106,429],[1012,7,7,106,429],[1039,6,6,106,429],[1106,10,10,106,429]],10);
      mark('vapor');
      for(let i=0;i<2;i++){
        const a=i?17:-15;
        f(0xffedce,[[997,1,1,a,625],[1013,4,4,a-7,624],[1031,5,5,a-4,621],[1056,4,4,a+6,622],[1078+i*20,0,0,a-8,629]],7);
      }
    }
  }
  return {hair,head,outfit,hand,cuff,tools};
}
// Solve from the prop outward. A visitor can interrupt the routine at any
// time, including during a pour. Reverse the reach only after setting down.
function eveningPose617(role,j,reach,links,torso,origin){
  const {sin,cos,PI,exp}=Math,{smoothstep:ss}=THREE.MathUtils;
  const {hips,chest,head,tool,cover,leaf,dial,pointer,tray,cup,stream,vapor}=j;
  const V=THREE.Vector3,Q=THREE.Quaternion;
  const L=new V(),R=new V(),A=new V(),B=new V(),left=new Q(),right=new Q(),turn=new Q();
  const angles=new THREE.Euler(),face=new Q(),neck=new V();
  let clock=0,previous=-1,observe=0,read=0,adjust=0,page=0;
  const pulse=(t,a,b,c,d)=>ss(t,a,b)*(1-ss(t,c,d));
  return function pose(n,d,time,dt,near,wave,talk,bow,swing,breath,pace){
    if(previous<0||time-previous>.35){
      clock=observe=read=adjust=page=0;
    }
    previous=time;
    if(wave+talk+bow>.025||state.inHouse)clock=0;
    else clock+=dt;
    const t=clock%15.6,ease=1-exp(-dt*6);
    const settle=delta=>Math.max(-1.4*dt,delta*ease);
    observe+=settle((n.stargazing?1:pulse(t,.69,2.05,3.85,5.14))-observe);
    read+=settle(pulse(t,5.38,6.92,8.92,10.13)-read);
    adjust+=settle(pulse(t,10.5,11.95,13.23,14.48)-adjust);
    page+=settle(pulse(t,7.26,8.27,9.51,10.18)-page);
    const a=observe,b=read,c=adjust;
    let raiseL=0,raiseR=0;
    if(role==='scholar'){
      head.rotation.x+=(-.28+.076*sin(t*2.2))*a+.53*b-.052*c+.095*wave;
      head.rotation.y+=(.29+.16*sin(t*1.8))*a-.19*b;
      head.rotation.z+=.12*c-.076*a;
      chest.rotation.x+=.095*b-.09*a;
      chest.rotation.y+=.15*a-.085*b;
    }else{
      head.rotation.x+=.41*a+.31*b+.19*c+.16*wave;
      head.rotation.y+=.18*a+.12*b+.29*c;
      head.rotation.z+=.08*b-.09*c;
      chest.rotation.x+=.058*a+.06*b+.076*wave+.09*c;
      chest.rotation.y+=.085*c;
    }
    torso.copy(hips.quaternion).multiply(chest.quaternion);
    origin.copy(chest.position).applyQuaternion(hips.quaternion).add(hips.position);
    if(role==='scholar'){
      neck.copy(head.position).applyQuaternion(torso).add(origin);
      face.copy(torso).multiply(head.quaternion);
      tool.position.set(-.279,.273,.31).applyQuaternion(torso).add(origin);
      tool.position.lerp(A.set(-.06,1.028+.009*breath,.384),b);
      tool.rotation.set(.035+1.28*b,-.14*(1-b),-.16*(1-b),'ZXY');
      cover.rotation.y=3.08*ss(b,.47,.99);
      leaf.rotation.y=cover.rotation.y*(.018+.955*page);
      L.set(-.008+.04*b,-.054-.035*b,.062*b).applyQuaternion(tool.quaternion).add(tool.position);
      left.copy(tool.quaternion);
      // The hanging instrument follows the grip. Its index turns independently.
      R.set(.438+.017*swing,.956+.012*breath+.024*swing,.286+.026*swing);
      R.lerp(A.set(.397+.046*sin(t*1.6),1.523+.028*sin(2*t),.331),a);
      j.glasses.position.y=.015*ss(c,.93,1);
      R.lerp(A.set(.198,.009+j.glasses.position.y,.289).applyQuaternion(face).add(neck),c);
      R.x+=.073*wave+.045*talk;
      R.y+=.165*wave+.06*talk+.043*bow;
      R.z+=.07*talk+.1*wave;
      right.setFromEuler(angles.set(.035*a,.09*sin(time*1.87),.055*wave));
      dial.position.copy(R);
      dial.rotation.set(-.04-.165*c,.13*sin(1.7*time)+.29*a,.058*sin(time*2.4)+.09*swing+.2*c);
      pointer.rotation.z=-.92+.25*sin(.88*time)+1.63*a+.51*talk;
      raiseR=.098*a+.076*c;
    }else{
      // Carry a level tray. Its near cup, steam and serving hand share the same frame.
      const grip=ss(a,.02,.36),lift=ss(a,.37,.69),tilt=ss(a,.69,.98);
      const arrange=ss(b,.01,.54),slide=ss(b,.57,.98);
      const serving=(.64*wave+.56*talk+.75*bow+.91*c)*ss(d,1.05,1.52);
      tray.position.set(.014*sin(1.41*time)+.019*swing+.032*c,.90+.008*breath+.008*pace+.062*serving,
        .481+.067*serving+.012*swing);
      tray.rotation.y=.055*sin(1.33*time)+.17*c-.065*wave;
      cup.position.set(.106+.038*slide,.024,-.046+.032*slide);
      cup.rotation.y=-.42*slide;
      vapor.scale.y=.73+.2*sin(3.4*time)+.07*cos(6*time);
      vapor.rotation.set(0,.8*sin(2.2*time),.14*sin(2.9*time));
      const angle=-.737*tilt;
      tool.quaternion.copy(tray.quaternion).multiply(turn.setFromEuler(angles.set(0,0,angle)));
      const spoutX=.156*cos(angle)-.141*sin(angle),spoutY=.156*sin(angle)+.141*cos(angle);
      const potY=.024+.171*lift;
      tool.position.set(-.112+lift*(.218-spoutX),potY,-.046).applyQuaternion(tray.quaternion).add(tray.position);
      const drop=spoutY+potY-.096;
      stream.scale.y=Math.max(.0001,drop/.11*ss(tilt,.78,.99));
      stream.position.y=potY+spoutY-.11*stream.scale.y;
      stream.scale.x=stream.scale.z=Math.max(.0001,ss(tilt,.76,.99));
      j['thumb-1'].rotation.z=-1.25*grip;
      j.thumb1.rotation.z=1.18*arrange;
      for(let i=0;i<4;i++)j['finger'+i].rotation.z=-.47*grip;
      L.set(-.284,-.04,-.095).applyQuaternion(tray.quaternion).add(tray.position);
      A.set(-.149,.077,0).applyQuaternion(tool.quaternion).add(tool.position);
      L.lerp(A,grip);L.y+=.09*sin(PI*grip);L.x-=.126*sin(PI*grip);
      left.copy(tray.quaternion).multiply(turn.setFromEuler(angles.set(0,0,.51*grip+angle)));
      R.set(.284,-.04,-.095).applyQuaternion(tray.quaternion).add(tray.position);
      B.set(.118,.063,0).applyQuaternion(cup.quaternion).add(cup.position).applyQuaternion(tray.quaternion).add(tray.position);
      R.lerp(B,arrange);R.y+=.091*sin(PI*arrange);R.x+=.125*sin(PI*arrange);
      right.copy(tray.quaternion).multiply(turn.setFromEuler(angles.set(0,cup.rotation.y,-.65*arrange)));
    }
    reach(links[0],L,left,raiseL);reach(links[1],R,right,raiseR);
  };
}
