'use strict';
// Clothing panels, facial features and tools are built in the keeper's bind pose (mm).
function islandPortrait616(id,look=null){
  const scholar=id==='scholar', tea=id==='teahost';
  const farm=id==='grandma', sea=id==='captain', art=id==='painter'||tea;
  const evening=scholar||tea?eveningPortrait617(scholar):null;
  const {sin,cos,PI}=Math, sides=[-1,1];
  const skin=sea?0xe4a072:farm?0xf3b38d:0xffc39d,rose=sea?0xd08861:0xf29a79,
    ink=0x442422,hair=look?look.hair:evening?evening.hair:sea?0x514038:farm?0xc6b9aa:0x82402b,glint=sea?0x8b796e:farm?0xf8edda:0xb66337,
    cream=0xffefcd,shadow=0xcca579,gilt=0xffc260,brass=0xb8752c,wood=0x9a552b,dark=0x60331f,
    olive=look?.coat||0x8b914c,green=look?.trim||0x686f37,navy=0x233650,blue=0x354f71,red=0xb6402a,knit=0xcf7568,hem=0xa55247;
  const sections=[];
  function section(name,paint){
    const ranges=[];
    const mesh=villagePart614(name,(_,__,add,cursor)=>{
      const mark=k=>ranges.push([cursor(),k]);
      const place=(geo,c,x=0,y=0,z=0,a=1,b=1,d=1,r=0,t=0,p=0)=>add(geo,c,x*.001,y*.001,z*.001,a*.001,b*.001,d*.001,r,t,p);
      function oval(c,x,y,z,a,b,d,r,t,p){
        const n=Math.max(a,b,d);
        place(new THREE.SphereGeometry(1,n>140?22:n>42?12:n>30?8:7,n>140?14:n>42?8:n>30?5:4),c,x,y,z,a,b,d,r,t,p);
      }
      const box=(c,x,y,z,a,b,d,r,t,p)=>place(new THREE.BoxGeometry(1,1,1),c,x,y,z,a,b,d,r,t,p);
      function cord(c,r,pts,closed=false){
        const curve=new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v)),closed);
        place(new THREE.TubeGeometry(curve,Math.max(4,pts.length*2),r,5,closed),c);
      }
      function loop(c,r,x,y,z,w,d){
        cord(c,r,Array.from({length:14},(_,i)=>[x+w*sin(i*PI/7),y,z+d*cos(i*PI/7)]),true);
      }
      // Sections follow the changing silhouette, including open fronts, hems and ridges.
      function cut(c,rows,count=24,start=0,span=2*PI,warp=null){
        const v=[],ix=[],closed=span===2*PI&&!rows.some(row=>row[5]),stride=closed?count:count+1;
        rows.forEach(([y,w,d,x=0,z=0,g=0],j)=>{
          for(let i=0;i<stride;i++){
            const a=start+g+(span-2*g)*i/count;
            const point=[x+w*sin(a),y,z+d*cos(a)];
            if(warp)warp(point,a,j);
            v.push(...point);
            if(j>0&&i<count){
              const k=j*stride+i,b=k-stride,l=i===stride-1?1-stride:1;
              ix.push(b,b+l,k,k,b+l,k+l);
            }
          }
        });
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals();
        place(geo,c);
      }
      // Profile along the Z axis, for the telescope, brush ferrule and handle.
      function lathe(c,x,y,z,rows){
        const geo=new THREE.LatheGeometry(rows.map(([h,r])=>new THREE.Vector2(r,h)),16);
        place(geo,c,x,y,z,1,1,1,0,0,PI/2);
      }
      paint({mark,oval,box,cord,loop,cut,lathe});
    });
    // Soften the painted cheeks into the facial surface instead of placing
    // a separate patch over it. Add a little shade near fabric seams.
    const {position:pos,color}=mesh.geometry.attributes;
    for(let i=0;i<pos.count;i++){
      const x=Math.abs(pos.getX(i)),y=pos.getY(i),z=pos.getZ(i);
      if(name==='portrait'&&z>.115){
        const blush=Math.exp(-(((x-.139)/.049)**2+((y+.067)/.028)**2));
        color.setXYZ(i,color.getX(i),color.getY(i)*(1-.42*blush),color.getZ(i)*(1-.43*blush));
      }else if(name==='clothes'){
        const k=1-.095*Math.exp(-(((y-.714)/.052)**2))-.115*Math.exp(-(((y-1.19)/.056)**2));
        color.setXYZ(i,color.getX(i)*k,color.getY(i)*k,color.getZ(i)*k);
      }
    }
    sections.push({mesh,ranges});
  }
  section('portrait',({mark,oval:b,cord:l,loop,cut:f})=>{
    mark('head');
    const face=sea?[118,151,202,216,215,195]:farm?[74,164,226,239,229,207]:[65,157,213,232,233,218];
    f(skin,[[-231,0,0,0,85],[-221,face[0],106,0,84],[-178,face[1],155,0,52],[-104,face[2],191,0,34],
      [-44,face[3],211,0,20],[44,face[4],219,0,9],[119,face[5],205],[185,162,163],[218,0,0]],32);
    b(hair,0,24,-54,sea?223:240,201,200);
    for(const s of sides){
      b(skin,s*face[3],-37,12,43,60,39,-s*.16);
      b(rose,s*(face[3]+9),-38,42,23,31,12);

      if(!art){
        l(sea?0xb26b49:0xdb8867,3,[[s*126,-24,sea?188:196],[s*153,-15,sea?171:180],[s*175,-18,sea?150:162]]);
        l(0xd58c6b,3,[[s*58,-34,223],[s*89,-45,214],[s*122,-34,198]]);
      }
      const w=art?49:43,h=art?47:farm?23:30,ex=sea?89:94,ez=sea?209:212;
      mark('eyes');
      b(0xfff7e4,s*ex,0,ez,w,h,14,0,s*.42);
      b(art?0x79502c:ink,s*(ex-2),2,ez+10,w*.63,h*.98,13,0,s*.42);
      b(0x311b1b,s*(ex-2),7,ez+18,w*.41,h*.72,8,0,s*.42);
      b(0xfffbec,s*ex-9,h*.48,ez+25,8,9,5);
      if(art)b(0xf9da80,s*ex+6,-21,ez+22,6,5,3);
      l(ink,art?7:5,[[s*49,1,231],[s*73,h*.92,226],[s*104,h,216],[s*133,h*.55,198],[s*145,art?26:6,186]]);
      mark('head');
      l(hair,sea?13:farm?9:6,[[s*51,sea?52:68,220],[s*98,sea?69:83,196],[s*147,61,162]]);
      if(farm)l(glint,5,[[s*53,73,222],[s*93,89,204],[s*143,71,169]]);
      if(sea){
        b(hair,s*56,-102,235,63,24,25,-s*.24);
        for(let i=0;i<3;i++)l(0x755c4d,3,[[s*(19+i*16),-89,256],[s*(39+i*16),-101,257],[s*(53+i*17),-114,248]]);
      }
    }
    b(skin,0,-27,223,sea?31:23,sea?62:34,26);
    b(rose,0,-58,239,art?22:sea?40:48,art?16:30,art?22:36);
    b(0xffd4ad,-7,-50,art?258:272,10,5,4);
    mark('mouth');
    const lip=sea?53:69;
    l(0x8f422e,5,[[-lip,sea?-138:-122,213],[-lip*.54,-142,221],[0,-145,222],[lip*.54,-142,221],[lip,sea?-138:-122,213]]);
    b(0xbd634a,0,-146,220,39,6,5);
    mark('head');
    if(look){
      const {coat,trim,style}=look;
      f(hair,[[54,230,192,0,-41],[121,242,232],[188,205,207],[244,119,101],[257,0,0]],26);
      for(let i=-3;i<=3;i++)b(hair,i*53,154-6*Math.abs(i),170-7*i*i,60,80,46,-.49+i*.15);
      for(const s of sides){
        b(hair,s*217,23,-35,46,134,152);
        if(style==='flower'||style==='braid')for(let j=0;j<5;j++)
          b(hair,s*(206+13*sin(j*2.1)),-71-43*j,-114,57-j*3,51,69,s*.32);
      }
      if(style==='bake'){
        f(cream,[[143,260,247],[150,267,252],[202,255,243],[230,245,230]],28);
        f(trim,[[150,269,254],[166,268,252]],28);
        for(let i=0;i<8;i++)b(0xfff3d6,158*sin(i*PI/4),267,145*cos(i*PI/4),131,90+13*(i%3),121);
        b(cream,0,288,0,213,106,181);
      }else if(style==='flower'){
        for(const s of sides){
          b(hair,s*189,149,-155,103,107,112);
          for(let i=0;i<6;i++)b(0xffe6ac,193*s+38*sin(i*PI/3),130+38*cos(i*PI/3),158,30,29,26);
          b(coat,s*193,130,181,27,26,18);
        }
      }else if(style==='craft'||style==='cap'){
        b(coat,0,184,-8,263,111,245);
        f(trim,[[112,253,242],[152,267,254]],28);
        b(coat,0,131,197,234,21,119,-.04,0,-.045);
        b(gilt,123,162,212,22,24,11);
      }else{
        b(coat,0,127,5,style==='braid'?356:291,34,style==='braid'?325:267);
        b(coat,0,182,0,241,135,229);
        f(trim,[[144,243,232],[184,239,232]],28);
        for(let i=0;i<5;i++)b(cream,151+24*sin(i*PI*.4),166+22*cos(i*PI*.4),189,17,18,15);
      }
      return;
    }
    if(evening){
      evening.head({mark,b,l,loop,f});
    }else if(farm){
      b(hair,0,-57,-228,162,119,128);
      for(let j=-2;j<=2;j++)b(0xd6c8b8,j*53,-47,-275+9*j*j,54,90,74,.28);
      for(const s of sides){
        for(let i=0;i<4;i++)b(i%2?hair:glint,s*(145+i*28),97-i*34,129-i*33,85-i*9,43,60,-s*.63);
        l(glint,9,[[s*190,95,145],[s*225,28,108],[s*207,-24,115],[s*224,-55,107]]);
        l(0xd18c68,3,[[s*62,-89,220],[s*83,-115,216],[s*91,-146,203]]);
      }
      const crown=[[112,239,240],[154,246,240],[212,222,216],[282,187,188],[310,120,126],[319,0,0]];
      f(0xeab461,crown,36);
      const warp=(v,a)=>{v[1]+=9*sin(3*a+.5)+10*sin(a)+38*cos(a);};
      f(0xe7b262,[[150,180,174],[141,303,306],[93,431,412],[81,440,419],[70,436,416],[125,279,269],[137,179,171]],48,0,2*PI,warp);
      f(0xad7034,[[71,439,419],[78,443,423],[85,438,418]],48,0,2*PI,warp);
      f(0x849254,[[134,251,246],[146,253,247],[190,238,233],[196,232,229]],36);
      loop(0xffda87,4,0,198,0,233,229);
      for(let j=0;j<3;j++)for(let i=0;i<16;i++){
        const a=(i+j*.5)*2*PI/16,r=221-10*j;
        b(j===2?0xc58a45:0xffce74,r*sin(a),222+j*21,(r-3)*cos(a),26,4,6,.12,a);
      }
    }else if(sea){
      for(const s of sides){
        b(hair,s*207,60,36,36,78,68);
        for(let j=0;j<4;j++)b(glint,s*(206+j*6),67-j*18,69,23,12,56,.12,s*.05,-.36);
      }
      f(cream,[[108,247,233],[153,283,270],[208,300,290],[256,263,255],[315,151,155],[334,0,0]],36);
      f(navy,[[82,242,231],[91,252,241],[161,263,254],[172,257,246]],36);
      b(0x222533,0,85,169,229,23,158,0,0,.137);
      loop(gilt,9,0,115,0,258,250);
      b(navy,0,193,278,69,72,22);
      b(gilt,0,224,300,12,12,7);b(navy,0,224,306,6,6,4);
      l(gilt,5,[[0,218,302],[0,180,304],[0,154,298]]);
      l(gilt,5,[[-24,199,301],[24,199,301]]);
      l(gilt,6,[[-36,182,298],[0,154,301],[36,182,298]]);
      for(const s of sides)for(let j=0;j<4;j++)b(gilt,s*(21+11*j),139+j*13,292,6,14,6,-s*.72);
    }else{
      // A bob built of pointed, swept locks, including the back of the head.
      for(let i=-7;i<=7;i++){
        const a=i*.264,tail=-247+24*sin(i*4);
        const lock=(y,w,r,k)=>[y,w,w*.86,r*sin(a+k),-r*cos(a+k)-12];
        f(i%3?hair:0x93492d,[lock(tail,0,247,.14),lock(tail+46,51,234,.04),lock(-112,71,225,0),lock(25,68,211,-.05),lock(148,34,175,-.1)],12);
        l(glint,4,[-.045,0,.06].map((q,j)=>[sin(a+q)*(269+j*8),-27-j*73,-cos(a+q)*(269+j*8)-12]));
      }
      for(const s of sides){
        b(hair,219*s,9,89,42,137,55,s*.15);
        f(hair,[[-143,0,0,181*s,139],[-69,32,28,207*s,126],[29,43,45,214*s,104],[125,42,64,180*s,92]],12);
      }
      for(let j=-2;j<=2;j++){
        const x=j*71;
        f(j%2?0x92482c:hair,[[57+12*j*j,0,0,x+48,223-16*j*j],[104+6*j*j,41,23,x,213-13*j*j],[182,63,55,x-34,156-10*j*j],[225,38,29,x-53,91]],14);
      }
      b(0x8c3023,0,148,0,277,69,270,-.13);
      b(red,33,205,0,314,138,291,-.24);
      l(0xd66743,5,[[-212,218,166],[-103,259,236],[11,255,264],[137,225,253],[228,171,214]]);
      b(hair,0,102,9,252,103,232);
      l(0x93351f,15,[[35,311,0],[51,350,0],[88,369,0]]);
    }
  });
  section('clothes',({mark,oval:b,cut:f,box,cord:l,loop})=>{
    for(const s of sides){
      const x=s*137;
      mark('leg'+s);
      const pants=sea||scholar;
      f(scholar?0x5e4133:sea?0x353c49:skin,[[146,62,62,x],[251,pants?94:68,82,x],[365,pants?102:71,87,x],[407,pants?107:76,89,x],[521,pants?113:80,105,x],[685,125,121,x]],16);
      if(!pants){
        f(farm?0xe1c29f:cream,[[125,66,75,x],[228,75,87,x],[279,78,89,x],[295,71,82,x]],16);
        loop(farm?shadow:0xe3c999,8,x,273,0,77,89);
        for(let j=-2;j<=2;j++)l(0xd8b793,3,[[x+25*j,171,78-j*j*5],[x+25*j,264,87-j*j*5]]);
      }
      mark('boot'+s);
      b(0x422821,x,32,43,102,32,165);
      b(wood,x,72,49,101,62,155);
      b(0x693824,x,106,-5,89,72,108);
      if(scholar){
        f(wood,[[85,89,93,x],[172,93,102,x],[197,94,100,x],[203,77,88,x]],16);
        loop(dark,6,x,193,0,93,102);
        for(let j=0;j<4;j++)for(const k of sides)l(shadow,3,[[x+40*k,102+j*19,149-j*12],[x-40*k,122+j*19,137-j*12]]);
      }else if(sea){
        f(0x70422e,[[61,89,101,x],[128,96,102,x],[186,87,92,x],[282,107,116,x]],18);
        f(0x966345,[[225,102,115,x],[234,116,125,x],[301,112,121,x],[306,83,94,x]],18);
        loop(dark,5,x,231,0,113,123);
      }else{
        for(let i=0;i<3;i++)l(shadow,4,[[x-45,105+i*13,139-i*14],[x,124+i*13,145-i*14],[x+45,105+i*13,139-i*14]]);
        l(0x532f25,5,[[x-92,48,90],[x,48,198],[x+92,48,90]]);
      }
    }
    if(evening)return evening.outfit({mark,b,f,box,l,loop});
    mark('cloth');
    if(!sea){
      const y=farm?301:361;
      function folds(v,a,j){
        const ripple=(1-j/5)*(9*sin(12*a)+4*cos(6*a));
        v[0]+=ripple*sin(a);v[2]+=ripple*cos(a);
        if(j<3)v[1]+=8*sin(6*a);
      }
      f(farm?0x899044:olive,[[y+10,346,282],[y,371,309],[y+26,373,308],[584,324,280],[704,287,218],[818,218,173]],60,0,2*PI,folds);
      f(green,[[y+9,375,312],[y+17,375,312]],60,0,2*PI,folds);
      if(farm){
        f(cream,[[406,371,328],[411,377,335],[439,376,331],[603,333,290],[738,296,233],[836,249,204]],40,-1.04,2.08,folds);
        for(const s of sides){
          b(0xf8dfb3,201*s,599,238,78,90,18,0,s*.61);
          l(shadow,5,[[s*141,664,257],[s*202,655,226],[s*249,663,180]]);
        }
      }
    }else{
      f(blue,[[351,337,252,0,0,.395],[385,330,250,0,0,.39],[582,291,235,0,0,.345],[745,242,203,0,0,.37]],36);
      f(navy,[[352,338,255,0,0,.395],[365,338,254,0,0,.39]],36);
      b(0x353c49,0,658,0,221,112,161);
      f(0x353c49,[[553,171,136],[580,221,155],[687,225,177],[756,199,151]]);
      for(const s of sides)l(navy,6,[[s*125,354,235],[s*101,569,223],[s*91,713,193]]);
    }
    mark('chest');
    if(look){
      const {coat,trim}=look;
      f(coat,[[626,262,217],[731,282,214],[865,238,196],[1075,265,203],[1178,255,187],[1239,123,112]],24);
      b(skin,0,1243,0,122,97,107);
      f(trim,[[694,288,230],[726,291,226]],26);
      f(cream,[[616,287,248],[710,293,234],[846,258,215],[1054,275,215]],22,-.71,1.42);
      for(const s of sides){
        l(cream,22,[[s*140,1032,183],[s*157,1154,139],[s*161,1190,-18]]);
        b(gilt,s*142,1042,192,15,15,11);
        b(trim,s*79,1178,157,99,46,41,-s*.41);
      }
      l(trim,7,[[-103,825,214],[0,788,232],[103,825,214]]);
      b(trim,0,1167,189,31,32,22);
      return;
    }
    b(skin,0,1251,0,100,124,97);
    const body=farm?265:209;
    f(cream,[[678,body-5,161],[785,body,178],[919,body,187],[1049,body+6,188],[1176,217,144],[1231,117,109],[1234,0,0]]);
    if(sea){
      f(0xf5dca9,[[1135,119,127],[1194,149,148],[1272,137,135],[1281,100,97]]);
      for(let i=-5;i<=5;i++)l(shadow,4,[[135*sin(i*.25),1170,139*cos(i*.25)],[148*sin(i*.25),1203,147*cos(i*.25)],[136*sin(i*.25),1268,135*cos(i*.25)]]);
      const coat=[[687,259,216,0,0,.37],[815,236,205,0,0,.38],[969,247,211,0,0,.41],[1088,277,206,0,0,.52],[1179,269,166,0,0,.65],[1230,135,124,0,0,.78]];
      f(blue,coat,36);
      for(const s of sides){
        l(navy,8,coat.map(([y,x,z,,,a])=>[s*x*sin(a),y,z*cos(a)]));
        b(blue,s*221,1098,0,94,78,95);
        b(navy,s*153,1097,155,53,135,15,-s*.39,s*.48);
        b(0x466187,s*156,1099,161,46,131,14,-s*.39,s*.48);
        b(0x304563,s*174,1170,132,100,40,32,-s*.51,s*.5);
        box(navy,267*s,1160,0,171,29,122,-s*.32);
        for(const k of [0,1])box(gilt,s*(293+33*k),1172-k*10,0,15,16,130,-s*.32);
        b(gilt,s*213,1191,14,17,11,16);
        for(let i=0;i<3;i++){
          b(navy,s*152,755+98*i,158,23,24,11);
          b(gilt,s*152,758+98*i,167,17,18,11);
        }
        b(navy,s*202,731,119,66,19,12,-s*.21,s*.78);
      }
    }else if(farm){
      f(0xf9e4bf,[[784,285,212],[878,275,209],[992,282,211],[1063,263,199]],24,-.72,1.44);
      const vest=[[676,300,236,0,0,.56],[712,306,241,0,0,.55],[824,300,230,0,0,.56],[963,305,231,0,0,.55],[1095,290,212,0,0,.57],[1178,252,173,0,0,.66],[1231,112,128,0,0,.87]];
      f(knit,vest,36);
      for(const s of sides){
        b(cream,s*72,1187,128,83,58,30,s*.51,s*.35);
        l(hem,10,vest.map(([y,x,z,,,a])=>[s*x*sin(a),y,z*cos(a)]));
        for(let j=0;j<9;j++)for(const k of sides)b(0xe9927f,s*(209+k*10),728+44*j,173-3*Math.max(0,j-4)**2,12,28,9,k*.69,s*.73);
        b(0xd78070,s*246,782,129,61,78,13,0,s*.89);
        l(hem,6,[[s*215,833,163],[s*253,830,132],[s*279,837,89]]);
        l(shadow,8,[[s*127,1050,171],[s*127,1144,147],[s*142,1184,114]]);
        l(0xe4c48e,10,[[0,815,229],[73*s,765,228],[91*s,804,222],[0,817,229]]);
        l(0xe6c792,13,[[8*s,816,223],[28*s,748,245],[s*42,658,284]]);
      }
      for(let j=0;j<4;j++)b(wood,176,729+j*90,201,13,15,9);

      for(let i=0;i<2;i++)b(shadow,0,1093+i*44,184-i*13,9,9,6);
      l(shadow,11,[[-160,813,181],[0,817,217],[159,813,181]]);
      b(cream,0,814,231,21,23,17);
      for(const s of sides){
        l(shadow,4,[[s*119,668,281],[s*194,660,260],[s*253,665,211]]);
        l(0xf1ce99,4,[[s*99,1071,184],[s*105,1106,170],[s*123,1140,146]]);
      }
    }else{
      f(olive,[[722,259,200],[791,239,194],[922,253,209],[1054,246,204],[1065,237,190]]);
      f(green,[[731,266,214],[751,265,211],[791,247,203]]);
      for(const s of sides){
        l(olive,31,[[s*150,1016,164],[s*155,1115,140],[s*171,1205,57],[s*177,1208,-51],[s*153,1033,-154]]);
        b(brass,s*151,1031,187,19,21,13);
        b(gilt,s*151,1035,196,13,13,9);
      }
      b(0x999d58,0,931,203,103,94,15);
      l(green,4,[[-94,990,207],[-86,887,208],[0,861,209],[86,887,208],[94,990,207]]);
      l(green,4,[[-92,994,198],[0,992,214],[92,994,198]]);
      b(shadow,0,1127,171,10,11,8);
      l(dark,23,[[-194,1211,-23],[-165,1144,146],[-81,997,227],[64,797,221],[175,693,213],[246,661,159]]);
      l(0xad6840,17,[[-193,1213,-21],[-166,1148,151],[-82,999,235],[64,797,229],[176,695,221],[246,662,169]]);
      l(wood,18,[[-192,1211,-33],[-94,1019,-194],[62,808,-210],[253,662,-91]]);
      box(gilt,-100,1020,246,56,44,18,.58);
      box(wood,-100,1020,258,35,31,6,.58);
      mark('hips');
      b(dark,281,635,174,154,126,87,.2,.43);
      b(0xae6035,280,639,182,146,119,87,.2,.43);
      b(0xc57641,286,683,212,141,68,65,.2,.43);
      box(dark,309,649,275,33,91,17,.18,.4);
      box(gilt,313,641,286,46,35,13,.18,.4);
      box(wood,314,641,294,30,16,8,.18,.4);
    }
  });
  section('sleeves',({mark,oval:b,cut:f,cord:l,loop})=>{
    for(const s of sides){
      mark('sleeve'+s);
      const col=scholar?0x344872:farm?knit:sea?blue:cream;
      f(col,[[692,69,72,370*s,38],[740,78,83,367*s,32],[795,91,93,s*360,18],[843,89,93,s*355,12],[897,84,90,s*349],[938,89,91,s*337],[990,94,98,s*324],[1087,99,110,s*291],[1155,76,96,s*251],[1188,38,55,s*234],[1195,0,0,s*229]],18);
      if(farm){
        for(let i=0;i<8;i++)for(const k of sides)b(0xe68c80,s*(368-11*i)+k*10,788+i*43,109-i,10,27,7,k*.57);
      }
      mark('elbow'+s);
      f(scholar?0x233356:sea?navy:col,[[689,art?90:80,84,370*s,38],[714,82,86,s*370,36],[758,art?69:85,84,369*s,28]],18);
      b(col,370*s,691,38,80,16,82);
      if(scholar)evening.cuff(s,b,l,loop);
      if(sea) f(gilt,[[749,87,88,s*369,29],[766,87,88,s*369,29]],18);
      if(farm)for(let i=-2;i<=2;i++)l(hem,3,[[s*370+25*i,698,122-i*i*4],[s*369+25*i,754,114-i*i*4]]);
      if(art)for(let i=0;i<10;i++)b(cream,s*370+72*sin(i*.628),696,38+76*cos(i*.628),23,29,19);
      b(skin,370*s,698,40,51,43,51);
      mark('hand'+s);
      if(evening){evening.hand(s,mark,b,l,skin);continue;}
      b(skin,s*370,647,60,58,74,52,-s*.09);
      for(let i=0;i<4;i++){
        if(s<0)mark('finger'+i);
        b(skin,s*(337+i*23),601+i*3,76,16,43,25,-s*.23);
      }
      mark('hand'+s);
      b(skin,s*321,641,96,22,47,24,-s*.33);
    }
  });
  if(look)return rigIslandVillager(sections,'market');
  if(evening)section('tools',evening.tools);
  else section('tools',({mark,oval:b,cord:l,loop,cut:f,lathe})=>{
    mark('tool');
    if(farm){
      const x=-370,z=65;
      f(0xbb7430,[[205,0,0,x,z],[210,121,84,x,z],[245,167,115,x,z],[421,204,144,x,z],[433,191,127,x,z],[401,179,117,x,z],[330,0,0,x,z]],28);
      for(let j=0;j<10;j++)loop(j%2?0xd5954d:0xe4ad59,8,x,239+j*19,z,167+4*j,116+3*j);
      for(let j=0;j<24;j++){
        const a=PI*j/12;
        l(0xd49545,6,[[x+159*sin(a),228,z+113*cos(a)],[x+184*sin(a+.06),321,z+136*cos(a+.06)],[x+202*sin(a),429,z+147*cos(a)]]);
      }
      loop(wood,16,x,428,z,202,143);
      loop(0xecba69,11,x,439,z,202,143);
      for(const s of sides){
        l(0xbb7839,12,[[x-197,424,z+s*8],[x-121,586,z+s*8],[x,640,z+s*8],[x+121,586,z+s*8],[x+197,424,z+s*8]]);
      }
      for(let j=0;j<2;j++){
        const a=x-80+j*76;
        b(j?0xf6771b:0xff9721,a,458,z+24,47,102,46,.49);
        for(let i=-1;i<=1;i++)b(i?0x72903d:0x547331,a-66+25*i,560,z+18*i,25,61,16,.42-i*.53);
      }
      for(let i=0;i<3;i++){
        const a=x+61+i*36,c=z+63-i*62;
        b(i===1?0x69923b:0xd74120,a,449,c,51,45,50);
        for(let j=0;j<3;j++)b(green,a+8*j,488,c,26,8,9,.2,j*1.1);
      }
    }else if(sea){
      lathe(dark,-370,640,65,[[-131,0],[-131,31],[-98,31],[18,41],[33,52],[253,61],[264,0]]);
      for(const [a,h,r] of [[-132,22,35],[-89,109,41],[20,21,55],[224,58,66]]){
        lathe(gilt,-370,640,65,[[a,r-11],[a,r],[a+h,r],[a+h,r-9]]);
        lathe(brass,-370,640,65,[[a+4,r+1],[a+8,r+1]]);
      }
      lathe(0x365d69,-370,640,65,[[267,54],[280,52],[287,19],[287,0]]);
      b(0xb3ecdd,-390,661,348,13,8,4,.6);
    }else{
      lathe(wood,-370,640,65,[[-151,0],[-97,10],[135,14],[159,13]]);
      lathe(0xd7b174,-370,640,65,[[137,15],[188,17],[197,21]]);
      lathe(0x713622,-370,640,65,[[192,20],[221,28],[248,20],[278,0]]);
      lathe(red,-370,640,65,[[247,21],[263,14],[281,0]]);
      mark('palette');
      b(wood,370,681,65,194,23,135);
      b(0xe9b26a,370,689,65,191,20,132);
      b(dark,328,707,3,32,4,27);
      b(skin,327,709,5,21,11,20);
      [0xe25336,0xe99d17,0xffdb53,0x65a265,0x48a1af,0x527bbb,0xe47692,0xfff0db].forEach((c,j)=>{
        const a=-1.85+j*.63,x=370+143*sin(a),z=65+92*cos(a);
        b(c,x,707,z,30,12,22,0,a);
        b(c,x-14,704,z+10,24,9,16);
      });
    }
  });
  return rigIslandVillager(sections,id);
}

// A fixed easel with the painted side facing the artist. The support feet are
// inside the level observation deck, independently of the artist's turn.
function islandEasel616(spec,y){
  const sign=villagePart614('sunset-study',(_,__,add)=>{
    const box=(c,x,h,z,w,b,d,t=0)=>add(new THREE.BoxGeometry(w,b,d),c,x,h,z,1,1,1,0,0,t);
    const wood=0x97512d, brass=0xe5ae52;
    for(const s of [-1,1]){
      add(new THREE.BoxGeometry(.045,1.49,.052),wood,s*.153,.739,-.065,1,1,1,s*.123);
      box(wood,s*.241,.57,-.132,.036,1.16,.045,.189);
    }
    box(wood,0,.65,-.04,.455,.055,.046);
    box(wood,0,1.18,-.054,.052,.88,.058);
    box(0x73391a,0,1.133,-.033,.603,.503,.042);
    box(0xffecca,0,1.133,-.01,.572,.474,.02);
    box(0xe8a673,0,1.205,.002,.526,.283,.005);
    box(0x698e95,0,.998,.003,.526,.116,.006);
    add(new THREE.CircleGeometry(.073,24),0xffed9b,.098,1.158,.007);
    for(let i=0;i<4;i++)box(0xffdda1,.098,.958+i*.026,.007,.042+.024*i,.008,.005);
    add(new THREE.CylinderGeometry(.023,.037,.151,10),0xfff1cd,-.113,1.135,.01);
    add(new THREE.CylinderGeometry(.012,.042,.036,10),0xb64131,-.113,1.225,.01);
    box(wood,0,.866,0,.692,.052,.112);
    box(brass,0,1.405,0,.106,.058,.052);
  });
  const a=spec.yaw;
  sign.position.set(spec.x-.69*Math.cos(a)+.51*Math.sin(a),y,spec.z+.69*Math.sin(a)+.51*Math.cos(a));
  sign.rotation.y=a+2.21;
  scene.add(sign);
  colliders.push({type:'box',tag:'artist-easel',x:sign.position.x,z:sign.position.z,
    hx:.333,hz:.145,rot:sign.rotation.y,minY:y-.05,maxY:y+1.59});
  return sign;
}

// Use a model-space grip for each tool. Targets are relative to the face,
// tray or fixed canvas so a nod or a change of footing does not detach them.
function trioPose616(role,j){
  const V=THREE.Vector3,Q=THREE.Quaternion,{sin,cos,PI}=Math;
  const {clamp,smoothstep:ss}=THREE.MathUtils;
  const {hips,chest,head,tool,palette}=j;
  const farm=role==='grandma',sea=role==='captain';
  const L=new V(),R=new V(),A=new V(),B=new V(),C=new V(),D=new V(),up=new V(0,1,0),forward=new V(0,0,1);
  const torso=new Q(),face=new Q(),origin=new V(),neck=new V(),direction=new V(),pole=new V(),axis=new V();
  const left=new Q(),right=new Q(),offset=new Q(),angles=new THREE.Euler();
  const faceAt=(x,y,z)=>A.set(x,y,z).applyQuaternion(face).add(neck);
  const chestAt=(x,y,z)=>B.set(x,y,z).applyQuaternion(torso).add(origin);
  const links=[-1,1].map(s=>({
    s,upper:j['sleeve'+s],lower:j['elbow'+s],hand:j['hand'+s],
    a:new V(.069*s,-.202,0).normalize(),b:new V(.026*s,-.278,.065).normalize()
  }));
  function reach(link,target,grip,raised){
    const {s,upper,lower,hand,a,b}=link;
    upper.position.set(.275*s,.385,0).applyQuaternion(torso).add(origin);
    upper.position.y+=raised;
    direction.subVectors(target,upper.position);
    // Let the shoulder blade follow an extended arm under the coat.
    const stretch=direction.length()-.5;
    if(stretch>0){
      upper.position.addScaledVector(direction,Math.min(.052,stretch)/direction.length());
      direction.subVectors(target,upper.position);
    }
    const d=Math.max(direction.length(),.001);
    direction.divideScalar(d);
    const u=.214,v=.287,t=d>u+v?d*u/(u+v):clamp((u*u-v*v+d*d)/(2*d),0,u);
    pole.set(s*.72,-.85,-.68);
    pole.addScaledVector(direction,-pole.dot(direction)).normalize();
    lower.position.copy(upper.position).addScaledVector(direction,t)
      .addScaledVector(pole,Math.sqrt(Math.max(0,u*u-t*t)));
    axis.subVectors(lower.position,upper.position);
    upper.scale.y=axis.length()/u;
    upper.quaternion.setFromUnitVectors(a,axis.normalize());
    axis.subVectors(target,lower.position);
    lower.scale.y=axis.length()/v;
    lower.quaternion.setFromUnitVectors(b,axis.normalize());
    hand.quaternion.copy(grip);
    hand.position.copy(target);
  }
  if(role==='scholar'||role==='teahost')
    return eveningPose617(role,j,reach,links,torso,origin);
  const ease=(x,start,hold,end,rise=.75)=>ss(x,start,start+rise)*(1-ss(x,hold,end));
  let focus=0,second=0,third=0,clock=0,previous=-1;
  function pose(n,d,time,dt,near,wave,talk,bow,swing,breath,pace){
    if(previous<0||time-previous>.35)clock=0;
    previous=time;
    const paused=n.windVisit||n.friendVisit||wave+talk+bow>.03||state.inHouse;
    if(paused)clock=0;
    else clock+=dt;
    const t=clock%15.6,blend=1-Math.exp(-dt*12);
    if(role==='market'){
      torso.copy(hips.quaternion).multiply(chest.quaternion);
      origin.copy(chest.position).applyQuaternion(hips.quaternion).add(hips.position);
      const task=n.duty,phase=time*3.7+n.homeX,stroke=sin(phase);
      const lift=task==='craft'?.13:task==='flower'?.08:.04;
      if(task){
        L.set(-.23,1.02+.018*stroke,.355);
        R.set(.24+.091*cos(phase),1.01+lift*(1+stroke),.364+.054*sin(phase*.67));
        if(task==='bake')R.y+=.148*Math.pow(Math.max(0,stroke),5);
        if(task==='guest')R.set(.26,.82,.15);
        head.rotation.x+=.21*(1-Math.min(1,wave+talk+bow));
      }else{
        L.copy(chestAt(-.375,-.06,.102+.19*swing));
        R.copy(chestAt(.373,-.063,.103-.19*swing));
        if(n.seated){L.y=.82;R.y=.82;L.z=R.z=.25}
      }
      R.lerp(chestAt(.24,.315,.34),talk);
      R.lerp(chestAt(.51+.054*sin(time*10),.59,.224),wave);
      R.lerp(chestAt(.16,.326,.46),bow);
      left.identity();right.setFromEuler(angles.set(-.37*talk-.61*bow,0,2.7*wave));
      reach(links[0],L,left,0);reach(links[1],R,right,.05*wave);
      return;
    }
    const active=1-clamp(1.3*(wave+talk+bow),0,1);
    const facing=clamp(1-Math.abs(wrapAngle(n.yaw-n.group.rotation.y))*4,0,1);
    const paint=!farm&&!sea;
    pose.atCanvas=paint&&t>4.32&&t<10.36&&!paused;
    focus+=(ease(t,1.2,4.38,5.23)*active-focus)*blend;
    second+=(ease(t,5.45,9.25,10.2)*active-second)*blend;
    third+=(ease(t,10.8,13.69,14.53)*active-third)*blend;
    const a=focus,b=second,c=third,wag=wave*sin(time*10);
    const stir=sin(4.2*t),sweep=sin(t*1.95);
    let raiseL=0,raiseR=0;
    if(farm){
      chest.rotation.x+=a*.105+b*.41;
      chest.rotation.y-=a*.31+b*.16;
      head.rotation.x+=.26*a+.16*b;
      head.rotation.y-=.35*a;
      head.rotation.z+=.14*c;
    }else if(sea){
      head.rotation.y+=.145*sweep*a-.18*b;
      head.rotation.x-=.04*a+.12*b;
      chest.rotation.y+=.28*sweep*a-.32*b;
      head.rotation.z+=.07*c;
    }else{
      const work=b*facing;
      chest.rotation.y-=.62*work+.13*c;
      head.rotation.y+=.30*a-.29*work-.19*c;
      head.rotation.x+=.44*a+.08*work-.05*c;
      head.rotation.z+=.23*c;
    }
    torso.copy(hips.quaternion).multiply(chest.quaternion);
    face.copy(torso).multiply(head.quaternion);
    origin.copy(chest.position).applyQuaternion(hips.quaternion).add(hips.position);
    neck.copy(head.position).applyQuaternion(torso).add(origin);
    L.copy(chestAt(-.414,-.063,.17+.086*swing));
    R.copy(chestAt(.399,-.071,.121-.14*swing));
    left.identity();right.identity();
    if(farm||sea){
      R.lerp(chestAt(.33,.233,.358+.04*sin(5*time)),talk);
      R.lerp(chestAt(.124,.277,.286),bow);
      R.lerp(chestAt(.51+.055*sin(time*10),.57,.237),wave);
      right.setFromEuler(angles.set(-1.42*talk-1.12*bow,.43*talk+.45*bow,2.98*wave+.44*wag+.35*bow));
      raiseR=.041*wave;
    }
    if(farm){
      L.set(-.432+.186*a,.872+.093*a+.017*breath-.16*b,.302+.155*a+.035*swing);
      tool.position.copy(L);
      tool.rotation.set(.063*swing,.13*sin(t*.81),.036*breath);
      R.lerp(A.set(-.097+.022*stir,.81+.024*cos(t*4.2),.398),a);
      R.lerp(A.set(.308+.053*stir,.643+.038*sweep,.435),b);
      R.lerp(faceAt(.123+.061*sweep,.052,.241),c);
      right.multiply(offset.setFromEuler(angles.set(-.55*a-.45*b-1.68*c,.54*a,.9*c-.76*a)));
      raiseR+=.119*c;
    }else if(sea){
      // Position the eyepiece just in front of the right eye throughout the scan.
      const sight=C.copy(forward).applyQuaternion(face);
      L.lerp(faceAt(-.09,-.016,.37),a);
      L.z+=.101*sin(a*PI);
      D.set(-.49,-.47,1).normalize().lerp(sight,a).normalize();
      tool.position.copy(L);tool.quaternion.setFromUnitVectors(forward,D);
      raiseL=.103*a;
      R.lerp(faceAt(.134,.043,.247),b);
      R.lerp(faceAt(.191,.105,.19),c);
      right.multiply(offset.setFromEuler(angles.set(-1.76*b-1.53*c,.53*b,.49*c)));
      raiseR+=.13*(b+c);
      if(n.angling){
        R.set(.269,.996+.022*sin(2*time),.389);right.identity();
        head.rotation.x+=.14;
      }
    }else{
      // Palette face and bristle tip share one coordinate system when mixing.
      const work=b*facing;
      R.set(.42-.26*a,.919+.08*a+.035*talk+.027*breath,.346+.058*a);
      if(n.windSeat)R.lerp(A.set(.31,1.013,.403),n.windSeat);
      palette.position.copy(R);
      palette.rotation.set(.36-.19*a,-.27,.13+.11*c);
      right.copy(palette.quaternion);
      L.set(-.406,.731+.035*breath,.213).lerp(A.set(-.46,1.29,.25),wave)
        .lerp(A.set(-.26,1.007,.376),talk)
        .lerp(A.set(-.18,1.04,.32),bow);
      D.set(-.72,-.66,.34).normalize().lerp(up,wave).lerp(A.set(-.6,.46,.64),talk)
        .lerp(A.set(-.51,.8,.35),bow).normalize();
      const mix=C.set(.043*stir,.074,.048*cos(t*4.2)).applyQuaternion(palette.quaternion).add(R);
      const brush=B.set(.795,-.59+.1*sweep,.18).normalize();
      L.lerp(mix.addScaledVector(brush,-.281),a);
      D.lerp(brush,a).normalize();
      const u=wrapAngle(n.yaw-n.group.rotation.y),frame=2.21+u;
      const horizontal=.111*stir;
      const z=.016;
      const px=-.69*cos(u)+.51*sin(u)+horizontal*cos(frame)+z*sin(frame);
      const pz=.69*sin(u)+.51*cos(u)-horizontal*sin(frame)+z*cos(frame);
      const py=1.147+.075*sin(t*3.2);
      B.set(-.73,.132+.07*stir,.65).normalize();
      L.lerp(A.set(px,py,pz).addScaledVector(B,-.281),work);
      D.lerp(B,work).normalize();
      L.lerp(A.set(-.446,1.134,.312),c);
      D.lerp(A.set(-.175,.98,.12),c).normalize();
      if(n.windSeat){
        L.lerp(A.set(-.3,.981+.05*talk,.392),n.windSeat);
        D.lerp(A.set(-.405,.84,.32),n.windSeat).normalize();
      }
      tool.position.copy(L);tool.quaternion.setFromUnitVectors(forward,D);
      left.setFromEuler(angles.set(-1.3*(a+work)-.9*c,-.54*work,-2.83*wave+.31*wag));
      raiseL=.073*wave;
    }
    reach(links[0],L,left,raiseL);reach(links[1],R,right,raiseR);
  }
  return pose;
}
