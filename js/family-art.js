'use strict';
// Coordinates in mm, +Z toward the viewer. Keep a single indexed surface and
// skeleton per resident, including moving eyelids, fingers, hems and paws.
const familyArt=(()=>{
 const {sin,cos,PI,abs,max,min,exp}=Math, tau=PI*2, sides=[-1,1], ss=THREE.MathUtils.smoothstep;
 const ivory=0xfff1d5, honey=0xd29959, blue=0x467aa5;
 // The merger reads unit geometry without mutating it. Reuse the
 // sphere resolutions for the embroidered details on both threads.
 const spheres=new Map();
 function sphere(k){
   if(!spheres.has(k))spheres.set(k,new THREE.SphereGeometry(1,k,k>12?k*.625|0:k>6?5:4));
   return spheres.get(k)
 }
 function build(id,rigOnly,draw){
   const ids={},bones=[],j={},orig={},ranges=[],tints=[];
   function joint(name,parent,x,y,z){
     const o=new THREE.Vector3(x*.001,y*.001,z*.001);
     const b=new THREE.Bone(); b.name=name; b.position.copy(o);
     if(parent){j[parent].add(b);b.position.sub(orig[parent]);}
     orig[name]=o;ids[name]=bones.length;bones.push(b);j[name]=b;
   }
   // Install the live skeleton immediately. Geometry can arrive independently
   // without rebinding the skeleton, restarting a pose or detaching a prop.
   if(rigOnly){
     draw({joint});
     return finish(new THREE.BufferGeometry());
   }
   const source=villagePart614(id,(_,__,add,cursor)=>{
     function bind(key,fade=null){ranges.push({at:cursor(),key,fade});}
     function part(g,c,x=0,y=0,z=0,w=1,h=1,d=1,r=0,t=0,p=0){
       add(g,c,x*.001,y*.001,z*.001,w*.001,h*.001,d*.001,r,t,p);
     }
     function oval(c,x,y,z,w,h,d,r,t,p){
       const m=max(w,h,d),k=m>140?24:m>63?16:m>30?10:m>11?7:6;
       part(sphere(k),c,x,y,z,w,h,d,r,t,p);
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

   for(let i=0,k=0;i<p.count;i++){
     while(k+1<ranges.length&&ranges[k+1].at<=i)k++;
     const {key,fade}=ranges[k],x=p.getX(i)*1000,y=p.getY(i)*1000,z=p.getZ(i)*1000;
     const blend=fade&&fade(x,y,z),w=blend?blend[1]:0;
     const leg=key.startsWith('thigh')&&y<183?'calf'+key.slice(5):key;
     if(leg==='hem'){
       // Four bias-cut panels. Share the centre seam and fade into the waistband.
       const side=ss(x,-117,117),panel=z>0?'front':'back';
       const spread=ss(abs(z),15,130)*(1-w)*(1-ss(y,id==='mom'?341:365,id==='mom'?838:531));
       sk.push(ids.hem,ids.spine,ids[panel+'-1'],ids[panel+1]);
       wt.push(1-w-spread,w,spread*(1-side),spread*side);
     }else{
       sk.push(ids[leg],blend?ids[blend[0]]:0,0,0);wt.push(1-w,w,0,0);
     }
     const shade=.992+.018*sin(x*.064+y*.033)*cos(z*.041)-.07*(1-ss(y,0,135));
     color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*shade);
   }
   g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(sk,4));
   g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(wt,4));
   return finish(g);
   function finish(g){
     g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,id==='pup'?.38:.88,0),id==='pup'?1.17:1.58);
     const mat=villageCloth614.clone();mat.skinning=true;mat.emissive.setHex(0x39201b);mat.emissiveIntensity=.19;
     if(typeof heroTone==='function')mat.onBeforeCompile=heroTone;
     const mesh=new THREE.SkinnedMesh(g,mat);mesh.name='home-'+id;
     mesh.castShadow=mesh.receiveShadow=true;
     for(const b of bones)if(!b.parent)mesh.add(b);
     mesh.bind(new THREE.Skeleton(bones));
     const rest={};for(const b of bones)rest[b.name]=b.position.clone();
     return {id,mesh,j,rest};
   }
 }

 // Match the sculpted eyes and rounded proportions of islandPortrait616.
 const heads={
   girl:{y:1194,skin:0xffb582,neck:991,w:224,chin:181,hair:0x361d16,light:0x643628},
   dad: {y:1578,skin:0xf6ad79,neck:1332,w:205,chin:217,hair:0x1c1211,light:0x36211c},
   mom: {y:1563,skin:0xffb783,neck:1336,w:212,chin:207,hair:0x351911,light:0x653522}
 };
 function face(api,id){
   const {b,l,f,bind,part}=api,kid=id==='girl',dad=id==='dad',mom=id==='mom';
   const {y:H,w:W,skin,hair,chin}=heads[id];
   const blend=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k).getHex();
   const tint=(c,x,y,z,w,h,d,yaw=0,roll=0)=>{
     part(sphere(16),c,x,H+y,z,w,h,d,roll,yaw);
   };
   const line=(c,r,points)=>l(c,r,points.map(([x,y,z])=>[x,y+H,z]));
   const rows=[[-chin,1,1,80],[-chin+6,dad?57:56,78,67],[-chin+21,dad?101:kid?109:94,118,48],
     [-chin+52,dad?146:kid?175:147,161,24],[-102,kid?201:W-23,179,16],[-76,W-10,190,12],
     [-42,W-3,201,7],[0,W,206,4],[55,W+1,207,1],[118,W-10,197,-4],[174,W-38,163,-8],
     [215,W-90,103,-15],[238,1,1,-16]];
   const cross=y=>{
     let k=1;
     while(k<rows.length-1&&rows[k][0]<y)k++;
     const low=rows[k-1],hi=rows[k],u=(y-low[0])/(hi[0]-low[0]);
     return [y,...hi.slice(1).map((v,i)=>low[i+1]*(1-u)+v*u)];
   };
   const relief=(x,y)=>9*exp(-(((abs(x)-122)/53)**2+((y+64)/32)**2))
     -5*exp(-(((abs(x)-83)/45)**2+(y/34)**2))+6*exp(-((x/91)**2+((y+105)/34)**2));
   const surface=(x,y)=>{
     const [,w,d,z]=cross(y);
     return z+d*Math.sqrt(max(0,1-(x/w)**2))+relief(x,y);
   };
   const loops=rows.flatMap(([y],i)=>i&&i<9?[(y+rows[i-1][0])*.5,y]:[y]).map(y=>{
     const [,w,d,z]=cross(y);return [H+y,w,d,0,z]
   });
   bind('head');
   f(skin,loops,52,(v,a)=>{if(cos(a)>0)v[2]+=relief(v[0],v[1]-H)},(a,k,i,[x,y,z])=>{
     if(z<0)return 0xe9895a;
     const blush=exp(-(((abs(x)-127)/47)**2+((y-H+61)/28)**2));
     const shadow=ss(y-H,73,163)*.32+.17*(1-ss(y-H,-chin,-chin+32));
     return blend(skin,0xe64232,(dad?.35:kid?.60:.46)*blush+shadow);
   });
   for(const s of sides){
     tint(skin,s*(W+7),-30,39,41,52,39,s*.21,s*-.19);
     tint(0xe17454,s*(W+20),-30,69,19,30,12,s*.21,s*-.19);
     line(0xfba070,5,[[s*(W+28),-30,79],[s*(W+21),-20,79],[s*(W+10),-30,81],[s*(W+14),-49,81]]);
     if(!dad){
       const x=s*(kid?135:132),y=-52;
       tint(0xffe1ad,x,y,surface(x,y)+1,9,4,3,s*.67);
       for(let i=0;i<3;i++){
         const u=s*(115+i*13),v=-68-i*2;
         line(0xe96a50,1.9,[[u-4,v-4,surface(u-4,v-4)+1],[u+4,v+4,surface(u+4,v+4)+1]]);
       }
     }
     // The whole lens folds onto a fine closed line at the eye pivot.
     const ex=kid?87:dad?81:85,w=kid?48:dad?40:46,h=kid?32:dad?31:43,x=s*ex,yaw=s*.405;
     const z=surface(x,0)+1;
     bind('eyes');
     const lens=(c,u,v,t,w,h,d)=>tint(c,x+u*cos(yaw)+t*sin(yaw),v,z+t*cos(yaw)-u*sin(yaw),w,h,d,yaw);
     lens(0xfff4de,0,0,0,w,h,12);
     lens(0x200d0a,-s*3,1,8,w*.72,h*.99,10);
     lens(dad?0x512411:0x74310e,-s*3,-3,12,w*.625,h*.85,9);
     lens(0x180907,-s*4,4,18,w*.49,h*.72,8);
     lens(0xfffceb,-s*4-10,h*.42,25,8.4,9.1,3.7);
     lens(0xffca69,-s*4+10,-h*.48,22,4.7,4,2.6);
     const edge=[[-.96,-.08,1],[-.76,.58,6],[-.37,.92,9],[.14,1,10],[.70,.74,7],[1,.17,2]];
     if(!dad)edge.push([1.14,.41,0]);
     line(0x280d09,dad?5.3:6,edge.map(([u,v,t])=>[x+s*u*w*cos(yaw)+t*sin(yaw),h*v,z+t*cos(yaw)-s*u*w*sin(yaw)]));
     if(mom)line(0x33100a,3,[[s*120,26,z-6],[s*135,28,z-13],[s*143,37,z-20]]);
     bind('head');
     const brow=dad?58:kid?60:68;
     line(hair,dad?8.4:5.4,[[ex-39,brow-2],[ex-5,brow+11],[ex+18,brow+9],[ex+43,brow-2]].map(([u,v])=>[s*u,v,surface(u,v)+3]));
   }
   tint(skin,0,-31,204,dad?22:18,dad?40:26,17);
   tint(dad?0xe68054:0xf78a5a,0,-48,217,dad?26:21,dad?17:15,dad?22:17);
   tint(0xffdaa1,-6,-42,dad?237:233,7,4,3);
   bind('mouth');
   const n=kid?60:dad?67:63,cy=kid?-96:dad?-115:-109;
   const curve=(q,y)=>[q*n,y,surface(q*n,y)+5],steps=Array.from({length:13},(_,i)=>i/6-1);
   const upper=q=>cy+6*q*q-2*(1-q*q)-1.4*sin(PI*q)**2,lower=q=>cy+6*q*q-(kid?46:31)*(1-q*q)**1.36;
   if(!dad){
     // Curved inlays follow the cheek instead of a decal on the front plane.
     const smile=(c,lo,hi,offset)=>f(c,[[0,1,1],[1,1,1]],16,(v,a,k)=>{
       const q=1-a,p=curve(q,lower(q)+(upper(q)-lower(q))*(k?lo:hi));v[0]=p[0];v[1]=p[1]+H;v[2]=p[2]+offset;
     },null,0,2);
     smile(0x4b110c,0,1,0);
     smile(0xe65c42,.06,.39,1.6);
     smile(0xfff6df,kid?.72:.31,.965,2);
     line(0x6b2114,3.1,steps.map(q=>curve(q,upper(q))));
     line(0x923025,3.1,steps.map(q=>curve(q,lower(q))));
   }else line(0x6d2114,4.6,steps.map(q=>curve(q,cy+14*q*q)));
   for(const s of sides)tint(0x96361f,s*n,cy+(dad?13:6),surface(n,cy+(dad?13:6))+5,5,5,4);
   bind('head');
   coiffure(api,id);
 }
 // Sweep individual tapered locks around the crown. The back stays closed
 // under hats and the lower tips have a soft secondary rig.
 function coiffure({f,bind},id){
   const {y:H,w:W,hair,light}=heads[id],kid=id==='girl',dad=id==='dad',mom=id==='mom';
   const mid=dad?0x291a14:kid?0x492519:0x4b2417,shade=dad?0x0f0908:0x28130d;
   const radius=W+(kid?26:23),deep=dad?230:244,high=dad?262:269;
   function smooth(points){
     const curve=[points[0]];
     for(let i=0;i<points.length-1;i++){
       const a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(i+2,points.length-1)];
       curve.push(b.map((v,j)=>(-a[j]+9*v+9*c[j]-d[j])/16),c);
     }
     return curve;
   }
   function lock(points,yaw=0,index=0,n=10){
     const path=smooth(points),u=cos(yaw),v=sin(yaw);
     f(index%2?hair:mid,path.map(([x,y,z,w,d])=>[H+y,max(1,w),max(1,d),x,z]),n,(p,a,k)=>{
       const [x,,z]=path[k],dx=p[0]-x,dz=p[2]-z;
       p[0]=x+dx*u+dz*v;p[2]=z-dx*v+dz*u;
     },(a,k,i)=>{
       const t=k/(path.length-1);
       if(cos(a)<-.18||k===0)return shade;
       if(i===n-1&&t>.46&&t<.83)return light;
       if(i===0&&t>.54&&t<.68)return light;
       return i===1||t<.19?hair:undefined;
     });
   }
   const cap=Array.from({length:16},(_,i)=>[H+i,1,1]);
   f(hair,cap,48,(p,a,k)=>{
     const edge=dad?-34-76*max(0,-cos(a)):-105;
     const end=edge+(134-edge)*ss(cos(a),.31,.79);
     const t=Math.acos(end/high)*(1-k/15);
     const q=sin(t)*(1.006+.008*sin(16*a+t*1.2));
     p[0]=radius*q*sin(a)*(k<7?.962:1.021);p[1]=H+high*cos(t);p[2]=deep*q*cos(a)*(cos(a)<0?.948:1)-6;
   },(a,k,i)=>k<2?shade:k>4&&k<10&&i%3===0?mid:undefined);
   // The fringe is combed from a shared part with different outlines per age.
   const fringe=kid?[
     [-185,4,-133],[-141,58,-112],[-105,80,-53],[-63,105,-3],[-47,91,6],
     [-15,79,29],[31,87,59],[42,109,70],[121,95,91],[154,58,116],[180,5,145]
   ]:dad?[
     [-182,9,-134],[-162,79,-94],[-115,82,-30],[-78,116,7],[-34,90,57],[25,124,82],[114,93,89],[163,53,132],[185,13,146]
   ]:[
     [-195,-13,-145],[-174,42,-73],[-151,66,-23],[-97,101,2],[-32,97,9],
     [116,95,29],[165,79,59],[192,-10,108]
   ];
   const crown=(x,y)=>-12+deep*Math.sqrt(max(.021,1-(x/radius)**2-(y/high)**2));
   fringe.forEach(([tip,h,root],i)=>{
     const width=dad?45:mom?59:33;
     const offset=dad?i%2*7:sin(i*2.2)*5;
     const A=(x,y,w,d,k)=>[x,y,crown(x,y)+k+offset,w,d];
     const x1=.74*tip+.26*root+(mom?-11:dad?-15:8),x2=.48*tip+.52*root;
     lock([A(tip,h,1,2,kid?-2:1),A(.64*tip+.36*x1,h+17,width*.37,12,1),
       A(x1,h*.7+49,width*.64,19,3),A(x2,h*.46+103,width,26,3),
       A(root*.88,192-abs(root)*.27,width*.95,23,4),A(root*.6,229-abs(root)*.14,width*.62,14,-2),
       A(root*.31,254-abs(root)*.09,3,4,-8)],tip*.0031,i);
   });
   if(dad){
     for(let i=0;i<4;i++){
       const x=68*i-116;
       lock([[x-50,158,121,11,19],[x-18,201,117,53,48],[x+9,237-abs(x)*.14,97,48,36],
         [x+42,252-abs(x)*.18,64,29,23],[x+76,244-abs(x)*.21,41,1,1]],x*.002,i);
     }
     lock([[-97,218,-22,22,25],[-69,251,14,51,44],[-18,275,28,28,30],[22,281,21,14,13],[64,267,20,1,1]],-.22);
   }
   if(!dad)bind('locks',(_,y)=>['head',ss(y,H-(kid?164:301),H-18)]);
   const count=dad?13:kid?15:17;
   for(let i=0;i<count;i++){
     const a=PI*(dad?.504:.469)+PI*(dad?.992:1.062)*i/(count-1),phase=2.34*i;
     const x=sin(a),z=cos(a),q=sin(phase),end=dad?-43+113*z+q*18:kid?-170+z*16+q*26:-425+z*39+q*33;
     const step=(y,r,w,d,twist=0)=>[x*r+twist*z,y,z*(r-9)-16-twist*x,w,d];
     const r=radius-20;
     const keys=[step(end,r+(dad?-45:kid?-30+q*28:q*33),1,1,27*q),step(end+24,r-6,29,22,6*q)];
     if(mom)keys.push(step(-307,r+9+q*12,50,35,-5*q),step(-202,r+q*12,51,37,-13*q));
     if(!dad)keys.push(step(kid?-74:-95,r+5,53,34,9*q));
     keys.push(step(dad?20:6,r+3,51,39),step(93,r-4,47,36,7),step(167,r-32,43,27,12),
      step(215,r-71,31,22,11),step(248,47,1,2));
     lock(keys,a,i,9);
   }
   for(const s of sides){
     if(mom){
       lock([[s*126,-462,181,1,1],[s*157,-426,157,25,26],[s*172,-359,124,44,49],
         [s*194,-260,106,48,47],[s*195,-199,104,46,47],[s*208,-128,81,41,47],
         [s*210,-22,67,42,41],[s*202,75,83,33,29],[s*137,167,102,6,7]],s*.45,1);
       lock([[s*207,-366,143,1,1],[s*223,-323,104,27,29],[s*204,-243,83,41,39],[s*218,-153,33,33,32],[s*233,-42,32,15,21],[s*211,59,49,2,3]],s*.87,2);
     }
     lock([[s*(W-31),dad?-31:kid?-121:-139,121,1,1],[s*(W-18),dad?0:-50,104,19,16],
       [s*(W-12),51,95,27,27],[s*(W-33),125,91,34,31],[s*(W-88),192,109,9,16]],s*.94,1);
     if(kid)lock([[s*269,-104,29,1,1],[s*245,-86,21,15,20],[s*223,-41,13,24,35],[s*229,22,4,27,27],[s*209,88,24,9,14]],s*1.4,0);
   }
 }

 function person(id,rigOnly){
   const kid=id==='girl',dad=id==='dad',mom=id==='mom',Y=heads[id].y,hip=kid?519:776;
   const skin=heads[id].skin,shoulder=kid?940:dad?1252:1249,X=kid?189:dad?233:205;
   const elbow=shoulder-(kid?189:256),wrist=elbow-(kid?193:227),leg=kid?94:113,knee=kid?306:440;
   const dress=mom?0x463830:blue;
   return build(id,rigOnly,api=>{
     const {joint,bind,b,f,l,seam,flower}=api;
     joint('hips','',0,hip,0);joint('spine','hips',0,hip+36,0);
     joint('neck','spine',0,heads[id].neck,0);joint('head','neck',0,Y,0);
     joint('eyes','head',0,Y,222);joint('mouth','head',0,Y-(kid?103:112),211);
     joint('locks','head',0,Y,-85);
     joint('hem','hips',0,hip+12,0);
     if(!dad){
       for(const s of sides)for(const panel of ['front','back'])joint(panel+s,'hem',0,hip+12,0);
     }
     for(const s of sides){
       joint('thigh'+s,'hips',s*leg,hip,0);joint('calf'+s,'thigh'+s,s*leg,knee,0);
       joint('shoe'+s,'calf'+s,s*leg,105,0);
       joint('arm'+s,'spine',s*X,shoulder,0);joint('elbow'+s,'arm'+s,s*(X+41),elbow,0);
       joint('hand'+s,'elbow'+s,s*(X+53),wrist,16);
       joint('fingers'+s,'hand'+s,s*(X+54),wrist-51,26);
       joint('thumb'+s,'hand'+s,s*(X+30),wrist-23,53);
     }
     if(rigOnly)return;
     face(api,id);
     bind('neck');
     const ny=heads[id].neck,nw=kid?62:dad?73:61;
     f(skin,[[ny-95,nw+32,87],[ny-33,nw,69],[ny+28,nw-4,65],[ny+88,nw-1,66],[ny+117,nw-12,54]],
       22,null,(a,k)=>k>1?0xe59876:cos(a)<-.32?0xe9a77a:undefined);
     // Shoe soles, toes, socks and trouser seams share the ankle pivot.
     for(const s of sides){
       const x=s*leg;
       bind('thigh'+s,(_,y)=>y<183?['shoe'+s,1-ss(y,99,174)]:['calf'+s,1-ss(y,knee-61,knee+62)]);
       const legRows=dad?[[94,60,64],[123,79,77],[149,86,81],[161,80,78],[192,82,77],[304,82,85],[knee-58,78,86],
             [knee-24,88,92],[knee+5,84,88,6],[knee+46,86,87],[hip-92,106,106],[hip-55,115,117],[hip+28,107,116]]:
           [[95,45,50],[149,48,54],[176,47,53],[knee-38,59,66],[knee,61,68,6],[knee+48,65,71],[hip-45,70,73],[hip+25,68,73]];
       f(dad?0x282736:skin,legRows.map(([y,w,d,z])=>[y,w,d,x,z]),18,
         dad?(v,a,i)=>{v[1]+=(i<5||i===7?9:2)*sin(2*a+i);v[0]+=3*sin(3*a+i)}:null,
         dad?(a,i)=>i===3||i===6?0x2b2c39:cos(a)>.4?0x2b2d39:undefined:null);
       bind('shoe'+s);
       const shoe=dad?0x4c433c:ivory;
       const sole=dad?0x2a2524:0xb68d67;
       f(sole,[[3,0,0,x],[4,68,116,x,34],[13,72,124,x,34],[30,70,123,x,34]],24);
       f(shoe,[[12,72,122,x,34],[32,73,123,x,35],[39,71,121,x,34],[48,71,120,x,34],[68,67,114,x,28],
         [83,65,94,x,15],[118,59,69,x,-6],[127,55,54,x],[128,0,0,x]],24,null,(a,i)=>i===2?sole:i===7?0x926b4d:undefined);
       if(dad)l(0x796856,3.5,[[x-54,76,74],[x-28,94,89],[x,99,90],[x+28,94,89],[x+54,76,74]]);
       else{
         const sock=kid?0xb3573b:0xffefd2;
         bind('calf'+s,(_,y)=>['shoe'+s,1-ss(y,97,172)]);
         f(sock,[[82,50,57,x],[120,56,61,x],[133,58,62,x],[145,55,58,x],[161,54,60,x],[173,59,64,x],[183,57,63,x],[184,45,48,x]],24,null,
           (a,k,i)=>k===3||k===6||i%3===1?kid?0x924329:0xe3cbb1:undefined);
         bind('shoe'+s);
         if(kid){flower(x-20,91,108,20);flower(x+15,89,113,17,0x92b7ca);flower(x+8,107,86,18,0xffda91);}
         else for(let k=0;k<3;k++)l(0xbc9576,3.6,[[x-31,87+k*10,89-k*12],[x,92+k*10,107-k*13],[x+31,87+k*10,89-k*12]]);
       }
     }
     bind('hips');
     if(dad)b(0x2a2936,0,hip-8,0,218,115,140);
     const fabric=dad?0x729ec0:kid?0xffefd7:0x44322d;
     const brass=0xc08339,denim=0x487fa9,indigo=0x29567d;
     // Curved plackets, pockets and bindings sit just above the cloth.
     function strip(color,w,rows){
       f(color,rows.map(([x,y,z])=>[y,w,6,x,z]),10);
     }
     function bow(s,y,z,c,border){
       const a=z>0?1:-1;
       const loop=[[0,y,z],[s*33,y+16,z+4*a],[s*57,y+23,z+2*a],[s*66,y+5,z],
         [s*51,y-10,z+4*a],[s*27,y-8,z+5*a],[0,y,z]];
       l(border,10,loop);l(c,7,loop.map(([x,y,z])=>[x,y+2,z+5*a]));
       const tab=[[s*57,y-59,z+19*a],[s*41,y-37,z+11*a],[s*10,y,z]];
       strip(border,13,tab);strip(c,10,tab.map(([x,y,z])=>[x,y+2,z+a*5]));
       if(s===1)b(c,0,y,z+10*a,17,17,14);
     }
     bind('spine',(_,y)=>['hips',1-ss(y,hip+12,hip+150)]);
     if(dad){
       const stripe=(a,k,i)=>i%4===0?0xfff6d9:i%4===1?0x99bdd0:undefined;
       f(fabric,[[715,144,100],[717,228,165],[733,240,175],[825,233,170],[878,223,159],[939,226,164],
         [948,219,155],[1045,222,154],[1132,239,163],[1204,253,159],[1251,251,148],[1281,221,123],[1300,151,102],[1317,102,84],[1318,68,64]],104,
         (v,a,k)=>{v[2]+=sin(8*a+k*.34)*(k<7?6:2);v[1]+=k<4?10*cos(a*4)+25*max(0,cos(a))**65:0;},stripe);
       const placket=[[0,765,178],[0,881,165],[0,950,162],[0,1045,159],[0,1130,168],[0,1204,163],[0,1252,153],[0,1292,120],[0,1318,89]];
       strip(0x517899,16,placket);strip(0xb4ccda,12,placket.map(([x,y,z])=>[x-2,y,z+5]));
       l(0x436a8a,3.4,placket.map(([x,y,z])=>[13,y,z+7]));
       for(const [y,z] of [[830,177],[921,168],[1012,165],[1103,171],[1194,172],[1277,145]]){
         b(0x384861,0,y,z+5,12,12,6);b(ivory,-1,y+1,z+10,9,9,5);
         for(const s of sides)b(0x738191,s*3,y+1,z+15,2,2,2);
       }
       f(0x6894b6,[[1029,226,159],[1051,231,165],[1144,250,174],[1152,252,176],[1163,251,172]],16,
         (v,a,k)=>{if(!k)v[1]+=27*abs(a-.46)/.233},(a,k,i)=>k===3?0x3c678b:i%4===2?0xf7f4db:undefined,.22,.48);
       l(0xc2d6db,3,[[58,1155,174],[104,1155,161],[160,1155,136]]);
       const collar=(v,a)=>{v[1]-=27*max(0,cos(a))**15;};
       f(0x6085a7,[[1279,130,114],[1306,121,109],[1335,107,100],[1344,103,98],[1345,74,69]],36,collar,
        (a,k,i)=>k===1?0x527596:k===3?ivory:i%3===0?0xb5ccdc:undefined);
       l(0x3e6688,3,Array.from({length:33},(_,i)=>[112*sin(i*PI/16),1328-27*max(0,cos(i*PI/16))**15,104*cos(i*PI/16)]));
     }else{
       const checks=(a,k,i)=>[0xfff6da,0x93b4c6,0x487fa5][+(i%4<2)+(k%4<2)];
       const pleat=(v,a,k)=>{
         const q=1+.042*cos(a*12+.30*sin((v[1]-290)*.008));
         v[0]*=q;v[2]*=q;v[1]+=6*cos(6*a);
       };
       const waist=kid?686:952,base=kid?356:284,top=waist+12;
       bind('hem',(_,y)=>['spine',ss(y,hip-(mom?112:38),hip+(mom?193:137))]);
       const skirt=(t,trim=0)=>[base+t*(top-base),(kid?279-105*t:302-113*t)+trim+17*sin(t*PI),
         (kid?199-56*t:224-84*t)+trim+13*sin(t*PI)];
       const hem=[0,.014,.046,.065,.18,.34,.54,.74,.91,.96,1].map(t=>skirt(t));
       f(dress,hem,60,pleat,(a,k,i)=>k===1?kid?indigo:0x332727:i%5===2?kid?0x39688d:0x382821:undefined);
       f(dress,[[base+3,0,0],skirt(0)],60,pleat);
       if(mom){
         const apron=t=>skirt(.12+t*.88,13);
         f(ivory,Array.from({length:41},(_,i)=>apron(i/40)),72,pleat,checks,-2.26,4.52);
         f(0xf5e3bf,[skirt(.119,15),skirt(.127,17),skirt(.143,16)],72,pleat,null,-2.26,4.52);
         for(const s of sides){
           const at=(a,t)=>{
             const [y,w,d]=apron(t),v=[w*sin(a)*s,y,d*cos(a)];pleat(v,a);
             return [v[0]+s*5,v[1],v[2]+7];
           };
           const line=[at(.45,.83),at(.45,.64),at(.58,.60),at(.81,.59),at(.95,.63),at(.95,.83)];
           l(0x456c86,4.3,line);l(0xffefcb,6,[at(.44,.83),at(.66,.83),at(.96,.83)]);
         }
       }else{
         // Light stitches follow the same pleat function as the skirt.
         for(let i=0;i<40;i++){
           const a=i*PI/20,[y,w,d]=skirt(.073,2),v=[w*sin(a),y,d*cos(a)];
           pleat(v,a);b(0xbcd6da,...v,7,1.9,3,0,a);
         }
         for(const s of sides){
           const edge=[];
           for(let i=0;i<=8;i++){
             const t=.95-.27*i/8,a=.55+.69*i/8,[y,w,d]=skirt(t,4);
             const v=[s*w*sin(a),y,d*cos(a)];pleat(v,a);edge.push(v);
           }
           l(indigo,5.5,edge);
           l(0x95bacc,2.5,edge.map(([x,y,z])=>[x+3*s,y-7,z+3]));
         }
       }
       bind('spine');
       const bibTop=kid?874:1165;
       f(fabric,[[waist-22,159,121],[waist+21,176,139],[shoulder-119,kid?174:189,139],
         [shoulder-39,kid?179:200,128],[shoulder+11,kid?177:196,115],[shoulder+38,150,107],
         [shoulder+62,102,83],[shoulder+70,61,58]],36,null,kid?(a,k)=>k%2?0xcdbca9:undefined:null);
       if(mom)seam(0x312928,9,0,1296,0,103,86);
       const front=t=>[waist+t*(bibTop-waist),(kid?177:192)+18*sin(t*PI),151+16*sin(t*PI)];
       f(kid?denim:ivory,Array.from({length:mom?17:9},(_,i)=>front(i/(mom?16:8))),mom?56:30,null,mom?checks:null,-1.87,3.74);
       const facing=(v,a,k)=>{v[1]-=k<2?6*cos(2*a):0};
       f(kid?denim:0xc0cfd0,[[waist-21,kid?188:211,159],[waist-15,kid?191:215,162],[waist+14,kid?189:213,162],[waist+21,kid?181:209,155]],48,facing,
         (a,k,i)=>kid?k===0||k===3?indigo:i%2?0x608fad:undefined:k===0||k===3?0x7495a7:undefined);
       for(const s of sides){
         const x=kid?112:108;
         const strap=[[s*x,bibTop-15,133],[s*(x+8),shoulder-5,kid?69:134],[s*(x+2),shoulder+31,kid?39:99],
           [s*(x-5),shoulder+(kid?31:56),1],[s*x,shoulder+17,kid?-56:-96],[s*(x-13),shoulder-60,-124],
           [s*12,waist+90,-151+s*8],[-s*110,waist,-127]];
         l(kid?indigo:0x6286a0,kid?20:16,strap);
         l(kid?0x5890b6:0x9ebdd2,kid?16:12,strap.map(([x,y,z])=>[x,y+5,z+(z>0?5:-5)]));
         b(kid?indigo:0x436f8e,x*s,bibTop-14,140,21,22,13);
         b(brass,x*s,bibTop-13,151,15,15,8);b(ivory,x*s-2,bibTop-10,157,10,10,5);
         bow(s,waist,kid?171:-175,kid?0x70a5c5:ivory,kid?indigo:0xae8e5e);
       }
       if(kid){
         const heart=[[0,822,176],[-36,840,171],[-72,816,159],[-61,778,166],[0,734,171],[61,778,166],[72,816,159],[36,840,171]];
         b(0x76aaca,0,793,155,72,46,24);
         l(0x284c6b,4,heart,true);
         l(0xe9e7cb,2,heart.map(([x,y,z])=>[x*.87,791+(y-791)*.87,z+7]),true);
         const ruffle=(v,a,k)=>{v[1]+=(k<4?1:.14)*(15*cos(8*a+PI)-36*max(0,cos(a))**6)};
         f(ivory,[[911,194,161],[911,215,178],[916,219,180],[927,216,177],[958,201,156],[987,143,112],[995,78,76]],72,ruffle,
           (a,k)=>k===0?0xb87948:k===1?0xdfb580:k===2?0xffeabe:k===5?0xfadfae:undefined);
         for(let i=0;i<10;i++){
           const a=i*tau/10,y=942-28*max(0,cos(a))**5;
           const c=i%2?0xd28c4f:0xbb7249;
           for(let k=0;k<5;k++){
             const d=tau*k/5,angle=a+sin(d)*.049;
             b(c,215*sin(angle),y+cos(d)*8,174*cos(angle),5,6,4,0,angle);
           }
           b(0xffdea1,217*sin(a),y,176*cos(a),5,6,5,0,a);
         }
       }
     }
     for(const s of sides){
       const A=X*s,B=(X+41)*s,C=(X+53)*s;
       bind('arm'+s,(_,y)=>['elbow'+s,1-ss(y,elbow-58,elbow+57)]);
       if(!kid)f(skin,[[wrist-13,39,40,C,15],[wrist+34,44,46,C,9],[elbow-88,56,58,B+10*s],[elbow,59,61,B],
         [shoulder-89,67,68,A+10*s],[shoulder-47,55,57,A]],18,null,(a,k)=>k===4?0xdf875a:undefined);
       const base=kid?wrist:shoulder-(dad?163:144);
       const band=kid?48:11;
       const sleeve=Array.from({length:band+1},(_,i)=>{
         const t=i/band,y=base+(shoulder+43-base)*t;
         const w=kid?(52+27*t+6*sin(t*PI*2))*Math.sqrt(1-ss(t,.83,1)):(dad?84:79)*Math.sqrt(1-ss(t,.69,1));
         return [y,max(2,w),max(2,w)*1.04,A+(kid?53*(1-t*t):30*(1-t)-14*ss(t,.69,1))*s,kid?14*(1-t):0];
       });
       f(fabric,sleeve,kid?17:32,null,(a,k,i)=>kid?k%3===1?0x352824:undefined:
         k===1?dad?0x597d9b:0x291e1a:dad&&i%4===0?ivory:undefined);
       f(kid?0xfce7c4:dad?0x86a4b7:0x372724,[[base,35,35,sleeve[0][3],sleeve[0][4]],sleeve[0]],20);
       seam(kid?0x996a48:dad?0x557188:0x30211d,kid?4:3,sleeve[0][3],base+5,sleeve[0][4],sleeve[0][1]+1,sleeve[0][2]+1);
       const D=C+s*2;
       bind('hand'+s);b(skin,D,wrist-28,16,kid?39:43,55,47,-s*.13);
       bind('fingers'+s);
       for(let i=0;i<4;i++)b(skin,D+s*(i-1)*4,wrist-68+(i-1)**2*4,48-20*i,kid?14:16,kid?28:38,14,s*.19,0,-.12);
       bind('thumb'+s);b(skin,C-25*s,wrist-39,56,19,34,19,-s*.26,0,-.48);
     }
   });
 }
 function pup(rigOnly){
   return build('pup',rigOnly,({b,l,f,bind,joint})=>{
     const milk=0xffe7bf,light=0xfff4dc,fur=0xebc596,tan=0xc79268,mask=0x805f54,muzzle=0xecd5b6;
     joint('hips','',0,334,-205);joint('spine','hips',0,352,153);joint('neck','spine',0,383,230);
     joint('head','neck',0,447,318);joint('eyes','head',0,458,472);joint('jaw','head',0,337,477);
     joint('tongue','jaw',0,321,552);joint('tail','hips',0,417,-359);
     for(const s of sides)joint('ear'+s,'head',s*142,550,268);
     for(const s of sides)for(const front of [true,false]){
       const k=(front?'F':'H')+s,x=front?132*s:119*s,z=front?172:-227;
       joint('leg'+k,'',x,332,z);joint('knee'+k,'leg'+k,x,174,z);joint('paw'+k,'knee'+k,x,61,z);
     }
     if(rigOnly)return;
     bind('spine',(_,y,z)=>['hips',1-ss(z,-162,141)]);
     // Round the ribcage and keep the characteristic high, very short tail.
     f(milk,[[-394,0,0,0,344],[-369,93,85,0,342],[-320,149,142,0,341],[-256,175,166,0,342],
       [-167,172,165,0,343],[-79,168,153,0,344],[31,183,171,0,337],[113,204,185,0,336],
       [196,205,186,0,338],[251,184,169,0,338],[319,126,122,0,350],[362,0,0,0,354]],32,
       (v,a,k)=>{
         const z=v[1],mid=[344,342,341,342,343,344,337,336,338,338,350,354][k];
         v[1]=2*mid-v[2]+4*sin(z*.027);v[2]=z;
       },(a,k)=>cos(a)>.4?light:cos(a)<-.61?0xedc088:cos(a)<-.25?0xf6d49e:milk);
     bind('tail');
     f(fur,[[377,14,18,-19,-374],[394,39,35,0,-384],[417,52,43,7,-391],[439,42,39,12,-380],[462,10,16,9,-358]],15,
       null,(a,k)=>k>2?milk:undefined);
     b(milk,32,412,-415,31,22,24,.58);
     bind('neck');
     f(milk,[[149,3,4,0,216],[172,88,101,0,219],[204,137,138,0,218],[268,178,157,0,211],
       [337,195,161,0,204],[382,201,159,0,218],[419,188,143,0,209],[438,188,145,0,210],
       [474,186,132,0,211],[544,122,88,0,224],[557,51,41,0,230]],28,
       (v,a,k)=>{v[1]+=k>4?-21*cos(a):8*sin(2*a);},
       (a,k)=>cos(a)>.47&&k<6?light:k===6||k===4?0xe9ba81:k===7?0xffeed0:undefined);
     bind('head');
     const skull=[[255,0,0,0,373],[270,109,118,0,356],[299,156,153,0,345],[341,188,176,0,327],
       [385,207,181,0,321],[415,211,179,0,320],[447,209,177,0,319],[477,206,177,0,314],[501,204,174,0,314],
       [518,201,172,0,312],[535,196,168,0,309],[559,187,162,0,307],[578,172,145,0,305],[593,157,134,0,305],
       [608,127,111,0,305],[621,92,87,0,305],[628,50,50,0,305],[632,0,0,0,305]];
     const bump=(u,v)=>exp(-u*u-v*v);
     f(milk,skull,44,(v,a)=>{
       const x=abs(v[0]),y=v[1];
       if(cos(a)<=0)return;
       const fold=511-((x-106)**2)/104;
       v[2]+=16*bump((x-83)/74,(y-fold)/27)-18*bump((x-111)/44,(y-459)/31)
         +12*bump((x-28)/18,(y-530)/41)+12*bump((x-117)/49,(y-386)/29);
     },(a,k,i,[x,y,z])=>{
       if(z<280)return 0xf4cf94;
       if(y<319)return light;
       if(abs(x)<22&&y>=500&&y<560)return 0xeebb86;
       if(k>12&&k<16)return 0xf7d9a7;
       if(z>411&&abs(x)>58&&abs(x)<153&&abs(y-456)<43)return 0xa56e4a;
       if(y>509&&y<543&&abs(x)>50&&z>408)return light;
     });
     for(const s of sides){
       // Broad bat ears with a rolled rim, a recessed rose bowl and a cartilage fold.
       bind('ear'+s);
       f(milk,[[493,44,38,s*141,275],[543,69,48,s*149,273],[600,79,53,s*163,264],
         [679,85,48,s*175,254],[726,74,43,s*181,250],[761,60,36,s*183,249],[785,39,25,s*183,249],
         [797,19,14,s*181,249],[801,0,0,s*180,249]],24,(v,a,k)=>{
           v[2]-=k>0&&k<7?31*max(0,cos(a))**3:0;
         },(a,k)=>cos(a)>.52&&k<7?k<2?0xb36b4e:k===2?0xdb836c:k<5?0xef9a83:0xfbb195:cos(a)>.19?light:undefined);
       l(0xffe4b4,8,[[s*121,562,303],[s*106,618,290],[s*109,698,280],[s*135,751,270],
         [s*174,781,265],[s*208,774,263],[s*236,727,269],[s*238,677,275],[s*222,605,293],[s*199,563,285]]);
       l(0xe99b79,12,[[s*128,551,287],[s*169,586,285],[s*195,606,282],[s*214,641,276]]);
       bind('head');
       const x=s*112;
       b(0xa86d48,x,454,456,53,46,18,0,s*.53);
       l(0x563221,5,[[s*74,465,483],[s*95,451,485],[s*122,450,470],[s*147,465,447]]);
       l(0xe4ae76,8,[[s*46,484,496],[s*69,511,491],[s*106,521,476],[s*148,505,445],[s*169,486,416]]);
       l(0xffedc7,11,[[s*40,492,500],[s*69,519,491],[s*103,529,471],[s*133,520,448]]);
       l(0xf5ce98,8,[[s*15,507,494],[s*26,549,472],[s*42,561,465],[s*70,574,449]]);
       l(0xedbd83,6,[[s*79,418,492],[s*109,411,479],[s*145,425,450],[s*165,447,426]]);
       bind('eyes');
       const lens=(c,u,y,z,w,h,d)=>b(c,x+u*s,y,z-u*.6,w,h,d,0,s*.52);
       lens(0x251210,0,458,463,42,40,21);lens(0x62321b,0,456,471,35,34,18);
       lens(0x140c0b,-2,461,478,27,27,16);
       lens(0xfffbdf,-12*s,474,492,9,8,5);lens(0xf0b575,13*s,439,484,4,3,3);
       bind('head');
       // A short nasal bridge and two drooping, shaded muzzle pads.
       l(0xc08759,9,[[s*26,456,515],[s*85,426,522],[s*132,378,510],[s*147,327,492],[s*134,308,490]]);
       l(0xffe9bc,11,[[s*42,457,517],[s*94,427,521],[s*143,379,506],[s*157,351,490]]);
       f(muzzle,[[284,8,6,79*s,523],[288,33,26,81*s,514],[308,61,49,82*s,506],
         [339,73,58,75*s,504],[367,77,64,70*s,500],[389,69,59,58*s,503],
         [417,55,50,41*s,500],[442,32,30,24*s,504],[451,2,2,15*s,507]],22,
         (v,a,k)=>{if(k<4)v[1]+=13*(max(0,-s*sin(a)))**2},
         (a,k,i,[x,y,z])=>k===1||k===0?0x614338:abs(x)<43&&y<416?0x9e8170:abs(x)<66?0xc5a588:abs(x)>98?light:muzzle);
       l(0x48332b,5.5,[[0,345,554],[s*36,326,549],[s*70,296,540],[s*97,295,536],[s*130,314,521],[s*144,345,508]]);
       for(const [u,v,w] of [[61,372,564],[85,367,564],[73,350,564],[102,346,559],[95,379,558]])b(0x926a55,s*u,v,w,3.5,3,3.8);
     }
     b(milk,0,427,495,83,47,44);
     f(0x362421,[[371,7,9,0,547],[384,27,20,0,549],[401,49,25,0,550],[423,54,26,0,548],[440,39,23,0,544],[446,20,15,0,541],[448,1,1,0,538]],20,
       null,(a,k)=>k>3?0x634038:undefined);
     for(const s of sides){
       b(0x100b09,25*s,410,573,13,11,7,s*.34);
       l(0x1f1211,4,[[s*16,421,574],[s*14,406,576],[s*22,396,574]]);
       l(0x805c51,3,[[s*8,432,573],[s*18,435,570],[s*29,431,567]]);
     }
     l(0x311c18,3.6,[[0,411,575],[0,380,563],[0,341,555]]);
     bind('jaw');b(0x34201c,0,311,502,74,41,49);b(0xc0a78a,0,291,507,72,31,41);
     b(0xeee0c4,0,282,501,61,24,44);
     bind('tongue');b(0xe76760,0,297,557,35,40,12,0,0,-.23);l(0x9b3b38,3,[[0,311,570],[0,273,568]]);
     for(const s of sides)for(const front of [true,false]){
       const k=(front?'F':'H')+s,x=front?132*s:119*s,z=front?172:-227;
       bind('leg'+k,(_,y)=>['knee'+k,1-ss(y,125,224)]);
       f(milk,[[53,40,47,x,z],[79,49,55,x,z+3],[103,44,51,x,z],[141,46,52,x,z-4],
         [174,55,59,x,z-3],[229,front?62:88,front?72:105,x,z],[286,front?71:95,front?88:119,x,z],
         [353,front?75:91,front?94:106,x,z-3],[395,front?56:75,front?64:92,x,z-7],[429,32,41,x,z-9],[444,0,0,x,z-10]],20,
         null,(a,k)=>k<2?light:cos(a)<-.48?0xebbc87:undefined);
       bind('paw'+k);
       b(light,x,47,z+26,62,43,81);
       for(let i=-1;i<=1;i++){
         b(milk,x+34*i,34,z+83-7*abs(i),25,31,39);
         b(tan,x+34*i,19,z+116-7*abs(i),8,12,11);
       }
     }
   });
 }
 return {
   make:id=>id==='pup'?pup(false):person(id,false),
   rig:id=>id==='pup'?pup(true):person(id,true)
 };
})();
