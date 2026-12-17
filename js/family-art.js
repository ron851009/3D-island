'use strict';
// Coordinates in mm, +Z toward the viewer. Keep a single indexed surface and
// skeleton per resident, including moving eyelids, fingers, hems and paws.
const familyArt=(()=>{
 const {sin,cos,PI,abs,max,min,exp}=Math, tau=PI*2, sides=[-1,1], ss=THREE.MathUtils.smoothstep;
 const ivory=0xfff1d5, honey=0xd29959, blue=0x6794b4, leather=0x693c2c, ink=0x371f20, peach=0xe68d6e;
 function build(id,draw){
   const ids={},bones=[],j={},orig={},ranges=[];
   function joint(name,parent,x,y,z){
     const o=new THREE.Vector3(x*.001,y*.001,z*.001);
     const b=new THREE.Bone(); b.name=name; b.position.copy(o);
     if(parent){j[parent].add(b);b.position.sub(orig[parent]);}
     orig[name]=o;ids[name]=bones.length;bones.push(b);j[name]=b;
   }
   const source=villagePart614(id,(_,__,add,cursor)=>{
     function bind(key,fade=null){ranges.push({at:cursor(),key,fade});}
     function part(g,c,x=0,y=0,z=0,w=1,h=1,d=1,r=0,t=0,p=0){
       add(g,c,x*.001,y*.001,z*.001,w*.001,h*.001,d*.001,r,t,p);
     }
     function oval(c,x,y,z,w,h,d,r,t,p){
       const m=max(w,h,d),k=m>140?24:m>63?16:m>30?10:7;
       part(new THREE.SphereGeometry(1,k,k>12?k*.625|0:5),c,x,y,z,w,h,d,r,t,p);
     }
     function line(c,r,points,closed=false){
       const curve=new THREE.CatmullRomCurve3(points.map(a=>new THREE.Vector3(...a)),closed);
       part(new THREE.TubeGeometry(curve,max(4,points.length*2),r,5,closed),c);
     }
     function seam(c,r,x,y,z,w,d){
       line(c,r,Array.from({length:20},(_,i)=>[x+w*sin(i*PI/10),y,z+d*cos(i*PI/10)]),true);
     }
     // A shaped panel supports folds and vertex-painted textile patterns.
     function shape(c,rows,n=24,warp=null,paint=null,start=0,extent=tau){
       const xyz=[],ix=[],stride=extent===tau?n:n+1;
       const a=cursor();
       rows.forEach(([y,w,d,x=0,z=0],k)=>{
         for(let i=0;i<stride;i++){
           const angle=start+extent*i/n;
           const v=[x+w*sin(angle),y,z+d*cos(angle)];
           if(warp)warp(v,angle,k);
           xyz.push(...v);
           if(k&&i<n){
             const q=k*stride+i,b=q-stride,l=i===stride-1?1-stride:1;
             ix.push(b,b+l,q,q,b+l,q+l);
           }
           if(paint){
             const rgb=paint(angle,k,i,v);
             if(rgb!==undefined)tints.push([a+k*stride+i,rgb]);
           }
         }
       });
       const g=new THREE.BufferGeometry();g.setIndex(ix);
       g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));g.computeVertexNormals();part(g,c);
     }
     function flower(x,y,z,r,c=ivory){
       for(let i=0;i<5;i++){const a=tau*i/5;oval(c,x+.61*r*sin(a),y+.61*r*cos(a),z,.37*r,.54*r,.23*r,-a);}
       oval(honey,x,y,z+r*.21,r*.37,r*.35,r*.25);
     }
     draw({joint,bind,b:oval,l:line,f:shape,seam,flower,part});
   });
   const g=source.geometry,{position:p,color}=g.attributes,sk=[],wt=[];
   const tint=new THREE.Color();
   for(const [i,c] of tints){
     tint.setHex(c);color.setXYZ(i,tint.r,tint.g,tint.b);
   }
   tints.length=0;
   for(let i=0,k=0;i<p.count;i++){
     while(k+1<ranges.length&&ranges[k+1].at<=i)k++;
     const {key,fade}=ranges[k],x=p.getX(i)*1000,y=p.getY(i)*1000,z=p.getZ(i)*1000;
     const blend=fade&&fade(x,y,z),w=blend?blend[1]:0;
     const leg=key.startsWith('thigh')&&y<183?'calf'+key.slice(5):key;
     sk.push(ids[leg],blend?ids[blend[0]]:0,0,0);wt.push(1-w,w,0,0);
     const rouge=key==='head'&&id!=='pup'&&z>120?exp(-(((abs(x)-(id==='girl'?154:111))/46)**2+((y-(id==='girl'?1117:1605))/30)**2)):0;
     const shade=.992+.018*sin(x*.064+y*.033)*cos(z*.041)-.07*(1-ss(y,0,135));
     color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade*(1-.31*rouge),color.getZ(i)*shade*(1-.37*rouge));
   }
   g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(sk,4));
   g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(wt,4));
   g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,id==='pup'?.38:.88,0),id==='pup'?1.17:1.58);
   const mat=villageCloth614.clone();mat.skinning=true;mat.emissive.setHex(0x39201b);mat.emissiveIntensity=.19;
   mat.onBeforeCompile=heroTone;
   const mesh=new THREE.SkinnedMesh(g,mat);mesh.name='home-'+id;
   mesh.castShadow=mesh.receiveShadow=true;
   for(const b of bones)if(!b.parent)mesh.add(b);
   mesh.bind(new THREE.Skeleton(bones));
   const rest={};for(const b of bones)rest[b.name]=b.position.clone();
   return {id,mesh,j,rest};
 }
 const tints=[];
 function face(api,id){
   const {b,l,f,bind}=api,kid=id==='girl',dad=id==='dad';
   const h=kid?1172:1660,r=kid?1.17:dad?.894:.93,skin=dad?0xf1ad82:0xffc398;
   const hair=dad?0x392724:0x503025,lit=dad?0x664639:0x835037;
   const ball=(c,x,y,z,w,u,d,t,a,p)=>b(c,x*r,h+y*r,z*r,w*r,u*r,d*r,t,a,p);
   const path=(c,w,pts)=>l(c,w*r,pts.map(([x,y,z])=>[x*r,h+y*r,z*r]));
   const panel=(c,rows,n)=>f(c,rows.map(([y,w,d,x=0,z=0])=>[h+y*r,w*r,d*r,x*r,z*r]),n);
   bind('head');
   panel(skin,[[-216,0,0,0,74],[-209,58,82,0,96],[-186,112,133,0,66],[-146,kid?178:163,175,0,40],
     [-87,kid?215:199,197,0,26],[-30,kid?223:207,212,0,14],[45,kid?221:211,216,0,6],[112,211,204],
     [170,181,179],[218,116,117],[235,0,0]],40);
   for(const s of sides){
     const E=kid?89:86,W=kid?43:dad?36:42,H=kid?32:dad?26:39,Z=kid?209:206;
     ball(skin,s*207,-36,9,40,58,38);ball(peach,s*222,-38,39,21,34,10);
     path(hair,dad?10:5,[[s*47,59,215],[s*84,72,204],[s*115,72,186],[s*141,61,157]]);
     bind('eyes');
     ball(0xfff5da,E*s,0,Z,W,H,12,0,.42*s);
     ball(0x764128,(E-1)*s,0,Z+8,W*.765,H*.988,11,0,.42*s);
     ball(0x29191b,E*s,5,Z+15,W*.58,H*.79,8,0,.42*s);
     ball(0xfff9e2,E*s-9,H*.42,Z+24,8,8,4);
     ball(0xffc782,E*s+7,-H*.48,Z+21,4,4,3);
     path(ink,6,[[s*(E-W),2,226],[s*(E-17),H*.9,221],[s*E,H,213],[s*(E+W*.73),H*.66,197],[s*(E+W+5),2,184]]);
     if(!dad)path(ink,4,[[s*114,H*.76,201],[s*130,H*.69,190],[s*140,H*.87,183]]);
     bind('head');
     if(!dad)for(let i=0;i<3;i++)path(0xf09479,2.1,[[s*(116+10*i),-52,198-7*i],[s*(120+i*10),-44,195-7*i]]);
   }
   ball(skin,0,-40,221,21,dad?42:29,19);ball(0xf1a17b,0,-58,235,19,12,10);
   ball(0xffdbac,-5,-52,243,9,4,3);
   bind('mouth');
   if(!dad){
     panel(0x9c4235,[[-144,0,0,0,212],[-136,31,6,0,216],[-117,53,10,0,219],[-103,64,8,0,220],[-100,0,0,0,220]],20);
     ball(0xfff5df,0,-110,228,48,kid?9:13,6);ball(0xf68970,0,-131,223,29,7,5);
   }
   path(0x863b31,4.5,[[-68,-98,211],[-48,-106,222],[0,-108,232],[48,-106,222],[68,-98,211]]);
   if(dad)ball(0xdc795f,0,-114,222,36,5,6);
   bind('head');
   // Swept clumps are tapered from root to point. The lower locks sway separately.
   ball(hair,0,54,-76,239,203,194);
   ball(hair,0,155,-18,237,121,232);
   for(let i=-3;i<=3;i++){
     const x=i*51,off=dad?42:30,tip=dad?88+26*cos(i*3):kid?80+19*sin(i*2):54+31*cos(2*i);
     const sweep=dad?-41:i<0?-32:27,depth=1-i*i*.021;
     panel(i%3?hair:0x60392a,[[tip,1,1,x+sweep,221*depth],[tip+27,21,18,x+sweep*.63,224*depth],
       [142,44,28,x+6,201*depth],[190,50,40,x+off*.62,153*depth],[236,48,43,x*.7+off,84],[260,13,25,x*.51+off,18]],14);
     path(lit,3.4,[[x+sweep*.57,tip+30,241*depth],[x+12,151,205*depth+26],[x*.83+off*.83,213,150*depth+13]]);
   }
   for(const s of sides){
     for(let i=0;i<6;i++){
       const a=i*.315,X=sin(a+.01),Z=cos(a);
       const end=dad?-94+17*sin(i*4):kid?-174+23*cos(i*3):-414+31*sin(i*4);
       const x=s*(i===0?203:224)*Z,z=58-267*X,dx=dad?-8:kid?-30:8;
       if(!dad)bind('locks',(_,y)=>['head',ss(y,h-154*r,h+15*r)]);
       panel(i%2?hair:dad?0x422f28:0x59372b,[[end,2,3,x+dx*s,z+11],[end+42,31,42,x+s*11,z-3],
        [end*.53,44,64,x+9*s,z],[26,44,63,x,z+13],[118,52,63,x*.95,z+11],[190,43,45,x*.79,z*.74],[238,6,7,x*.59,z*.55]],12);
       path(lit,4,[[x+s*27,123,z+16],[x+s*44,42,z+13],[x+s*52,end*.5,z+9],[x+s*29,end+43,z+6]]);
       bind('head');
     }
     if(!dad){
       const bottom=kid?-127:-344;
       panel(hair,[[bottom,1,1,s*167,161],[bottom+64,19,20,s*187,140],[7,25,29,s*194,111],[117,35,42,s*188,117],[209,30,30,s*123,65]],14);
       path(lit,3,[[s*166,167,150],[s*202,40,137],[s*185,bottom+63,161]]);
     }
   }
   if(dad)for(let k=-2;k<=2;k++)panel(hair,[[169,38,58,55*k,-52],[232,46,46,61*k,-51],[263,26,28,65*k+17,-46],[295+13*sin(k*2),0,0,70*k+43,-41]],10);
   else{
     bind('locks');
     for(let k=-3;k<=3;k++){
       const x=k*43,z=-222+6*k*k,end=(kid?-164:-417)+13*sin(k*6.7);
       panel(k%2?hair:0x5c392b,[[end,7,13,x-7,z+28],[end+47,47,38,x+11,z-3],[-39,51,54,x,z],[84,43,42,x-7,z+15]],12);
       path(lit,3,[[x-2,81,z-30],[x,-34,z-54],[x+14,end+47,z-41]]);
     }
   }
 }
 function person(id){
   const kid=id==='girl',dad=id==='dad',mom=id==='mom',Y=kid?1172:1660,hip=kid?519:833;
   const skin=dad?0xf1ad82:0xffc398,shoulder=kid?879:1358,X=kid?190:dad?253:234;
   const elbow=shoulder-(kid?180:275),wrist=elbow-(kid?161:241),leg=kid?113:120,knee=kid?306:468;
   const dress=mom?0x50433d:blue;
   return build(id,api=>{
     const {joint,bind,b,f,l,seam,flower}=api;
     joint('hips','',0,hip,0);joint('spine','hips',0,hip+36,0);
     joint('neck','spine',0,Y-(kid?237:198),0);joint('head','neck',0,Y,0);
     joint('eyes','head',0,Y,kid?236:191);joint('mouth','head',0,Y-(kid?131:102),kid?254:201);
     joint('locks','head',0,Y,-85);
     joint('hem','hips',0,hip+12,0);
     for(const s of sides){
       joint('thigh'+s,'hips',s*leg,hip,0);joint('calf'+s,'thigh'+s,s*leg,knee,0);
       joint('shoe'+s,'calf'+s,s*leg,105,0);
       joint('arm'+s,'spine',s*X,shoulder,0);joint('elbow'+s,'arm'+s,s*(X+41),elbow,0);
       joint('hand'+s,'elbow'+s,s*(X+53),wrist,16);
       joint('fingers'+s,'hand'+s,s*(X+54),wrist-51,26);
       joint('thumb'+s,'hand'+s,s*(X+30),wrist-23,53);
     }
     face(api,id);
     bind('neck');b(skin,0,Y-(kid?235:214),0,kid?79:87,134,82);
     // Welt, outsole, separate laces, socks and shaped knees.
     for(const s of sides){
       const x=s*leg;
       bind('thigh'+s,(_,y)=>y<183?['shoe'+s,1-ss(y,99,174)]:['calf'+s,1-ss(y,knee-61,knee+62)]);
       f(dad?0x353445:skin,[[94,54,61,x],[146,dad?85:56,67,x],[195,dad?81:61,72,x],[knee-39,dad?91:76,84,x],
        [knee+12,dad?94:75,83,x,7],[knee+85,dad?101:82,94,x],[hip-36,dad?94:79,dad?91:85,x],[hip+18,dad?93:80,85,x]],18);
       bind('shoe'+s);
       const shoe=dad?0x49382f:ivory;
       f(dad?0x302521:0xba8c65,[[3,0,0,x],[4,74,118,x,31],[16,78,122,x,31],[33,76,121,x,31]],24);
       f(shoe,[[26,74,120,x,31],[45,78,122,x,32],[71,75,116,x,30],[87,70,95,x,16],[122,64,71,x,-6],[130,57,55,x]],24);
       seam(dad?0x674e3b:0xfff6dc,5,x,32,31,76,122);
       if(!dad){
         const sock=kid?0xb55535:0xffefd2;
         f(sock,[[97,54,61,x],[151,63,74,x],[160,67,78,x],[172,65,76,x],[177,56,61,x]],20);
         seam(kid?0xe48054:0xd0ab87,4,x,146,0,63,71);
         if(kid){flower(x-22,96,98,24);flower(x+21,93,105,21,0x9bbbd0);flower(x,118,72,16,0xffcd6d);}
         else for(let k=0;k<3;k++)l(0xb18769,4,[[x-32,87+k*10,97-k*14],[x,94+k*10,108-k*15],[x+32,87+k*10,97-k*14]]);
       }
     }
     bind('hips');
     if(dad)b(0x383647,0,833,0,224,112,142);
     const fabric=dad?0x98b5c7:kid?ivory:0x5e5149;
     bind('spine',(_,y)=>['hips',1-ss(y,hip+12,hip+174)]);
     if(dad){
       f(fabric,[[737,203,145],[749,237,184],[814,234,175],[917,212,145],[1008,223,152],[1185,234,174],[1307,252,156],[1352,257,136],[1398,208,104],[1430,83,83]],120,
         (v,a,k)=>{v[2]+=4*sin(6*a+k*.32);v[1]+=k<2?16*cos(a*4):0;},(a,k,i)=>i%4===0?0xfff8e6:undefined);
       l(0xf6ead1,7,[[0,759,171],[0,913,152],[0,1163,181],[0,1322,160],[0,1414,112]]);
       for(const [y,z] of [[820,164],[928,157],[1030,162],[1135,182],[1240,177],[1346,157],[1413,119]])b(0x776560,0,y,z,10,11,7);
       l(0x728fa3,4,[[73,1228,174],[74,1134,167],[115,1112,147],[163,1134,120],[169,1221,120],[73,1228,174]]);
       f(0x80a0bb,[[1390,123,113],[1453,100,99],[1460,89,92]],32);
       seam(0xfff2d8,5,0,1452,0,102,100);
     }else{
       const gingham=(a,k,i)=>((i%6)<3?1:0)+((k%6)<3?1:0);
       const checks=(a,k,i)=>[0xfff3d9,0xbccdd1,0x80a4bb][gingham(a,k,i)];
       const pleat=(v,a,k)=>{const q=1+.039*cos(a*12+.15*sin(k*.3));v[0]*=q;v[2]*=q;v[1]+=5*cos(6*a)};
       bind('hem',(_,y)=>['spine',ss(y,hip-(mom?150:53),hip+62)]);
       // Full skirt with a lining and an apron which sweeps around the hips.
       const bottom=kid?335:295,top=kid?644:1000;
       function skirt(t,pad=0){return [bottom+t*(top-bottom),(kid?307-131*t:307-124*t)+pad,(kid?221-88*t:220-76*t)+pad];}
       f(dress,Array.from({length:13},(_,i)=>skirt(i/12)),48,pleat);
       f(dress,[[bottom+4,0,0],skirt(0),skirt(.045)],48,pleat);
       if(mom){
         f(ivory,Array.from({length:49},(_,i)=>skirt(.12+i*.88/48,12)),90,pleat,checks,-2.26,4.52);
         seam(0x302e33,5,0,326,0,303,219);
       }else{
         seam(0x406784,5,0,355,0,301,219);
         for(let i=0;i<32;i++){const a=i*PI/16;b(0xd5dfdb,307*sin(a),367,224*cos(a),9,2,4,0,a);}
       }
       bind('spine');
       const waist=kid?629:984;
       f(fabric,[[waist-23,167,120],[waist+34,179,138],[shoulder-119,199,155],[shoulder-28,kid?188:218,137],[shoulder+23,154,107],[shoulder+45,93,88]],36);
       const front=(t)=>[waist+t*(kid?185:273),(kid?173:182)+16*sin(t*PI),151+17*sin(t*PI)];
       f(kid?blue:ivory,Array.from({length:mom?22:7},(_,i)=>front(i/(mom?21:6))),mom?54:34,null,mom?checks:null,-1.79,3.58);
       seam(kid?0x4c789a:0x9cb3bc,13,0,waist,0,kid?181:193,151);
       for(const s of sides){
         const c=kid?blue:0xdfe0cd,x=kid?116:138;
         l(c,23,[[s*x,front(1)[0]-9,kid?119:111],[s*(x+6),shoulder+28,67],[s*x,shoulder+40,-26],[s*x,shoulder-2,-101],[s*21,waist+80,-151],[-s*103,waist,-125]]);
         b(kid?0x456681:honey,x*s,front(1)[0]-9,142,19,19,10);b(ivory,x*s,front(1)[0]-6,151,11,11,6);
         const Z=kid?173:-173;
         l(kid?0x406d8a:ivory,9,[[0,waist,Z],[s*56,waist+23,Z],[s*70,waist+1,Z],[s*35,waist-8,Z],[0,waist,Z]]);
         l(kid?0x4c789a:ivory,10,[[0,waist,Z],[s*31,waist-43,Z*1.06],[s*45,waist-79,Z*1.13]]);
       }
       if(kid){
         const heart=[[0,769,174],[-42,790,165],[-78,757,158],[-62,719,164],[0,677,174],[62,719,164],[78,757,158],[42,790,165]];
         b(0x80a8c3,0,740,161,75,58,17);
         l(0x375977,4,heart,true);
         f(ivory,[[794,232,191],[820,226,181],[903,191,134],[938,99,96]],64,(v,a,k)=>{v[1]+=k===0?17*cos(8*a):3*cos(8*a);});
         for(let i=0;i<16;i++){const a=(i+.5)*tau/16;flower(223*sin(a),837+12*cos(a*3),180*cos(a),13,0xd99a5e);}
       }
     }
     for(const s of sides){
       const A=X*s,B=(X+41)*s,C=(X+53)*s;
       bind('arm'+s,(_,y)=>['elbow'+s,1-ss(y,elbow-55,elbow+56)]);
       f(skin,[[wrist-16,36,36,C,15],[wrist+34,39,40,C,10],[elbow-92,56,55,B+10*s],[elbow,58,58,B],[shoulder-74,65,68,A+7*s],[shoulder,61,64,A]],18);
       const sleeveBottom=kid?wrist+5:shoulder-153;
       f(fabric,Array.from({length:kid?46:7},(_,i)=>{
         const t=i/(kid?45:6),y=sleeveBottom+(shoulder+43-sleeveBottom)*t;
         const w=(kid?55+15*t:78+6*t)*(1-.72*ss(t,.85,1));
         return [y,w,w*1.1,A+(kid?53:29)*s*(1-t),kid?12*(1-t):0];
       }),20,null,(a,k,i)=>kid?k%4===1?0x55453d:undefined:dad?i%2?ivory:undefined:undefined);
       b(fabric,A,shoulder-7,0,kid?65:77,62,kid?74:82);
       const D=C+s*2;
       bind('hand'+s);b(skin,D,wrist-35,23,42,62,46,-s*.12);
       bind('fingers'+s);
       for(let i=0;i<4;i++)b(skin,D+s*(i-1)*6,wrist-82+(i-1)**2*3,53-19*i,17,kid?32:43,13,s*.19,0,-.12);
       bind('thumb'+s);b(skin,C-28*s,wrist-43,64,20,39,20,-s*.26,0,-.48);
     }
   });
 }
 function pup(){
   return build('pup',({b,l,f,bind,joint})=>{
     const milk=0xffe6b9,light=0xfff2d8,fur=0xeebc82,tan=0xcc895c,mask=0x956552,muzzle=0xe9c796;
     joint('hips','',0,334,-205);joint('spine','hips',0,352,153);joint('neck','spine',0,383,230);
     joint('head','neck',0,447,318);joint('eyes','head',0,455,490);joint('jaw','head',0,344,477);
     joint('tongue','jaw',0,315,565);joint('tail','hips',0,417,-359);
     bind('spine',(_,y,z)=>['hips',1-ss(z,-162,141)]);
     // Sweep a broad chest into the tucked waist and rounded haunches.
     f(milk,[[-391,0,0,0,335],[-338,133,116,0,335],[-282,162,145,0,335],[-175,171,145,0,338],
       [-62,158,133,0,348],[77,171,155,0,337],[142,199,176,0,334],[204,194,167,0,331],
       [294,147,126,0,340],[354,0,0,0,339]],32,
       (v,a,k)=>{const z=v[1];v[1]=2*[335,335,335,338,348,337,334,331,340,339][k]-v[2];v[2]=z;},
       a=>cos(a)>.4?light:cos(a)<-.35?0xf8d19b:milk);
     bind('tail');b(fur,0,415,-367,53,39,51,0,0,.4);b(milk,6,417,-395,42,32,44);
     bind('neck');b(milk,0,370,229,184,177,160);
     b(light,0,302,265,143,122,102);
     for(let i=0;i<2;i++)l(0xf1d2a3,6,[[-115,351-i*26,322],[0,315-i*24,367],[115,351-i*26,322]]);
     bind('head');
     f(milk,[[259,0,0,0,401],[277,111,109,0,396],[314,172,152,0,367],[386,202,168,0,331],
       [461,198,171,0,318],[531,178,150,0,310],[593,134,118,0,309],[619,76,76,0,306],[627,0,0,0,296]],32);
     for(const s of sides){
       const x=s*99;
       joint('ear'+s,'head',s*134,552,279);
       bind('ear'+s);
       f(milk,[[509,54,47,s*123,282],[578,68,46,s*154,276],[665,76,44,s*179,259],[730,70,37,s*196,248],[776,49,28,s*205,245],[801,24,15,207*s,242],[805,0,0,s*206,242]],18);
       f(0xf1aa93,[[550,4,5,147*s,319],[592,44,12,167*s,317],[675,60,14,183*s,296],[732,49,13,193*s,276],[776,19,9,204*s,264],[780,1,1,204*s,261]],16);
       l(0xbf8065,6,[[s*162,569,326],[s*203,619,314],[s*229,696,287]]);
       bind('head');
       b(0xdca16e,x,450,467,65,61,25,-s*.19,s*.43);
       l(fur,13,[[s*22,453,495],[s*47,505,475],[s*97,530,450],[s*149,506,418]]);
       l(light,17,[[s*16,466,492],[s*53,514,478],[s*102,534,452],[s*151,509,420]]);
       l(fur,6,[[s*7,537,461],[s*23,558,450],[s*49,580,427],[s*90,580,401]]);
       bind('eyes');
       b(ink,x,452,485,48,47,25,0,s*.43);b(0x78412a,x,452,497,40,37,24,0,s*.43);
       b(0x271b1c,x-s*4,457,505,33,31,22,0,s*.43);
       b(0xfffaec,x-12,472,527,10,10,6);b(0xecc187,x+13,443,522,5,5,4);
       bind('head');
       b(mask,54*s,365,517,88,72,66,s*.25);
       b(muzzle,67*s,367,525,76,71,70,s*.25);
       l(0x593837,6,[[0,354,594],[s*38,328,590],[s*88,305,573],[s*122,329,551]]);
       l(0xffefc7,8,[[s*134,334,533],[s*143,377,492],[s*159,407,451]]);
       for(let k=0;k<3;k++)b(mask,(56+k*17)*s,369-k%2*16,596-k*2,4,4,4);
     }
     b(0x4b322d,0,411,579,64,43,31);b(0x715045,0,424,592,39,17,16);
     for(const s of sides)b(0x251a19,32*s,410,605,14,12,7,s*.29);
     l(ink,4,[[0,397,607],[0,372,598],[0,346,594]]);
     bind('jaw');b(0x623e34,0,311,512,79,39,67);b(muzzle,0,285,496,82,32,67);
     bind('tongue');b(0xeb8172,0,286,575,35,46,12,0,0,-.34);l(0xb45b52,3,[[0,298,587],[0,267,595]]);
     for(const s of sides)for(const front of [true,false]){
       const k=(front?'F':'H')+s,x=123*s,z=front?172:-227;
       joint('leg'+k,'',x,332,z);joint('knee'+k,'leg'+k,x,174,z);joint('paw'+k,'knee'+k,x,61,z);
       bind('leg'+k,(_,y)=>['knee'+k,1-ss(y,133,217)]);
       f(milk,[[49,42,47,x,z],[111,45,47,x,z],[159,49,54,x,z],[187,56,62,x,z],[239,front?64:82,front?76:111,x,z],
         [318,front?74:80,front?86:111,x,z],[394,54,62,x,z],[423,0,0,x,z]],18,null,(a,k)=>k<2?light:cos(a)<-.54?0xe9b782:milk);
       bind('paw'+k);b(light,x,48,z+28,61,45,79);
       for(let i=-1;i<=1;i++){
         b(milk,x+29*i,34,z+72,25,31,40);
         b(tan,x+29*i,19,z+108,8,13,11);
       }
     }
   });
 }
 return {make:id=>id==='pup'?pup():person(id)};
})();
