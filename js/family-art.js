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
   let projection;
   const source=villagePart614(id,(_,__,add,cursor)=>{
     function bind(key,fade=null){if(projection&&!projection.end)projection.end=cursor();ranges.push({at:cursor(),key,fade});}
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
     const uv=(id,h,r)=>{projection={id,h,r,start:cursor(),end:0}};
     draw({uv,joint,bind,b:oval,l:line,f:shape,seam,flower,part});
   });
   const g=source.geometry,{position:p,color}=g.attributes,sk=[],wt=[];
   const tint=new THREE.Color();
   const coords=projection?new Float32Array(p.count*2):null;
   for(const [i,c] of tints){
     tint.setHex(c);color.setXYZ(i,tint.r,tint.g,tint.b);
   }
   tints.length=0;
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
     if(projection&&i>=projection.start&&i<projection.end){
       const {h,r}=projection;
       coords[2*i]=.5+x/(512*r);
       coords[2*i+1]=.5+(y-h)/(512*r);
       color.setXYZ(i,shade,shade,shade);
     }else color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*shade);
   }
   g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(sk,4));
   g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(wt,4));
   g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,id==='pup'?.38:.88,0),id==='pup'?1.17:1.58);
   const mat=villageCloth614.clone();mat.skinning=true;mat.emissive.setHex(0x39201b);mat.emissiveIntensity=.19;
   if(projection){
     const atlas=portrait(id);
     g.setAttribute('uv',new THREE.BufferAttribute(coords,2));
     mat.map=new THREE.CanvasTexture(atlas);
     mat.onBeforeCompile=shader=>{
       heroTone(shader);
       shader.fragmentShader=shader.fragmentShader.replace('swatch=sqrt(max(swatch,vec3(0.)))*originalTexel.rgb;', 'swatch=vColor.rgb*originalTexel.rgb;');
     };
   }else mat.onBeforeCompile=heroTone;
   const mesh=new THREE.SkinnedMesh(g,mat);mesh.name='home-'+id;
   mesh.castShadow=mesh.receiveShadow=true;
   for(const b of bones)if(!b.parent)mesh.add(b);
   mesh.bind(new THREE.Skeleton(bones));
   const rest={};for(const b of bones)rest[b.name]=b.position.clone();
   return {id,mesh,j,rest};
 }
 const tints=[];
 // Local portrait coordinates are in the plane through the eyes. Wrap the
 // pigment over the skull, including the actual cheek and nasal relief.
 const heads={
   girl:{y:1223,r:.818,skin:0xffc69e,hair:0x493128,chin:194,neck:1044},
   dad: {y:1704,r:.624,skin:0xf8bd93,hair:0x322622,chin:237,neck:1528},
   mom: {y:1678,r:.701,skin:0xffc49c,hair:0x463026,chin:212,neck:1485}
 };
 function portrait(id){
   const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
   const c=canvas.getContext('2d'),kid=id==='girl',dad=id==='dad';
   if(typeof Path2D==='undefined')return canvas;
   c.translate(256,256);c.lineJoin='round';c.lineCap='round';
   function fill(path,color,stroke,width){
     const p=new Path2D(path);
     if(color){c.fillStyle=color;c.fill(p)}
     if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
   }
   function dot(x,y,w,h,color){
     c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fill();
   }
   function wash(x,y,w,h,color){
     c.save();c.translate(x,y);c.scale(w,h);
     const g=c.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
     c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
   }
   c.fillStyle=dad?'#f9c39a':'#ffd0a8';c.fillRect(-256,-256,512,512);
   wash(0,18,202,215,'#fff3daa8');
   wash(0,-126,187,105,'#d879515e');
   for(const s of sides){
     c.save();c.scale(s,1);
     const eye=kid?76:dad?78:77,w=kid?1:dad?.955:.99,h=kid?1:dad?1.04:1.31;
     wash(121,55,70,47,dad?'#e87b616b':'#f375647e');
     wash(166,52,52,147,'#d56b4b3d');
     dot(126,39,6,2.5,'#fff9e99f');
     for(let i=0;i<4;i++){
       c.save();c.translate(115+8*i,58);c.scale(s,1);
       fill('M-5 7l10 -13',null,'#bf644745',1.52);c.restore();
     }
     c.translate(eye,0);c.scale(w,h);
     wash(0,-9,58,31,'#c6654b70');
     fill('M-34 -20 C-21 -36 14 -38 35 -18 C13 -32 -11 -32 -34 -20','#ae604b86');
     fill('M-36 12 Q-18 22 7 16 Q26 13 45 5 C27 -18 17 -20 1 -20 Q-26 -21 -36 12','#fffcf1');
     const lid=new Path2D('M-36 12 Q-12 23 16 14 L45 5 C26 -19 13 -20 0 -20 Q-26 -21 -36 12');
     c.save();c.clip(lid);
     const iris=c.createLinearGradient(0,-19,0,18);
     iris.addColorStop(0,'#291819');iris.addColorStop(.53,'#4b2c23');iris.addColorStop(1,'#a15e36');
     dot(-1,1,23.9,24.5,'#2b1919');dot(-1,1,20.3,22.3,iris);
     dot(-1,-3,14,18,'#311b18');
     dot(-1-s*7,-6,5.5,5.7,'#fffdf4');dot(-1+9*s,9,2.8,2.3,'#ffdfb4');
     c.restore();
     fill('M-36 13 C-28 -27 10 -30 33 -11 Q43 0 49 4 L38 7 C17 -25 -20 -25 -36 13','#3a2020');
     if(!dad)fill('M22 -14 Q37 -5 47 -14 Q44 -4 34 -3 Q40 1 50 -4 Q45 4 37 5Z','#41201c');
     fill('M-26 23 Q-10 28 7 23 Q-3 31 -26 23','#bd665464');
     c.restore();
     c.save();c.scale(s,1);
     if(dad)fill('M29 -42 Q66 -67 107 -54 Q123 -50 137 -32 Q98 -51 59 -39 Q32 -31 29 -42','#48302a');
     else fill(kid?'M35 -53 Q74 -80 112 -55 Q78 -67 35 -53':'M34 -56 Q83 -89 129 -55 Q78 -76 34 -51',kid?'#90563e':'#67402d');
     c.restore();
   }
   const tip=kid?60:dad?82:65;
   wash(-2,tip,37,24,'#e77c58a8');wash(-1,tip-9,14,10,'#fff7dac7');
   dot(-5,tip-10,4,2.3,'#fff3da');
   c.save();c.translate(0,tip);
   fill('M-24 4Q-18 0 -11 7M12 7Q19 0 23 5',null,'#a2523b',2.9);
   fill('M-31 -7Q-35 5 -27 8M31 -7Q35 5 27 8',null,'#cf805ac7',1.7);c.restore();
   if(dad){
     wash(0,139,69,19,'#d981659f');
     fill('M-61 129 C-29 137 25 138 58 128 Q21 144 -24 140 Q-54 136 -61 129','#6b3527');
     fill('M-59 127l-4 6 M58 126l3 5',null,'#914533',3.6);
     wash(0,151,29,6,'#a8513f7a');
   }else{
     c.save();if(!kid){c.translate(0,8);c.scale(.88,.855)}
     wash(0,109,86,33,'#ee8a6c99');
     fill('M-61 104 Q-45 111 -27 104 Q0 98 28 104 Q45 111 61 104 Q36 144 0 144 Q-37 144 -61 104',kid?'#793829':'#b35841','#6a3029',3);
     fill('M-36 127 Q-21 113 3 118 Q13 115 36 126 Q4 154 -36 127','#e98a79');
     fill(kid?'M-32 106 Q-5 100 32 106 Q19 117 0 111 Q-17 117 -32 106':'M-54 108 Q-18 103 0 105 Q26 102 54 108 Q5 152 -54 108','#fffdf5');
     fill('M-62 100l4 9M61 101l-3 8',null,'#8c432e',3);
     wash(0,150,40,6,'#b8583f88');dot(1,147,12,1.7,'#ffe3bf');c.restore();
   }
   c.fillStyle="#fff";c.fillRect(-256,220,36,36);
   return canvas;
 }
 function face(api,id){
   const {b,l,f,bind,uv}=api,kid=id==='girl',dad=id==='dad',mom=id==='mom';
   const {y:H,r,skin,hair,chin}=heads[id];
   const inkHair=dad?0x251e1d:0x392520, mid=dad?0x3e3029:0x52372e,lit=dad?0x4d4034:0x714e39;
   const ball=(c,x,y,z,w,h,d,t,a,p)=>b(c,x*r,H-y*r,z*r,w*r,h*r,d*r,t,a,p);
   const line=(c,w,pts)=>l(c,w*r,pts.map(([x,y,z])=>[x*r,H-y*r,z*r]));
   function panel(c,rows,n=12,paint,warp){
     f(c,rows.map(([x,y,z,w,d])=>[H-y*r,w*r,d*r,x*r,z*r]),n,warp,paint);
   }
   const W=kid?194:dad?167:165;
   const profile=[[chin,1,3,72],[chin-9,44,68,53],[chin-24,kid?87:72,107,31],
     [chin-48,kid?131:102,134,20],[116,kid?161:135,158,8],[83,kid?176:147,173,2],
     [44,W-4,184,-4],[0,W,190,-10],[-51,W+3,196,-16],[-123,W+2,187,-17],
     [-175,W-14,168,-21],[-213,W-39,141,-23],[-240,W-78,100,-24],[-261,0,0,-24]];
   // Use denser loops across the lids and mouth for the two facial joints.
   const ys=[chin,chin-9,chin-24,chin-48, ...[164,158,150,146,140,130,121,111,103,97,91,85,79,73,67,60,53,46,39,32,24,18,12,3,-6,-14,-20,-26,-33,-41,-50,-68,-86,-120,-153,-178,-205,-229,-248,-261].filter(y=>y<chin-48)];
   const rows=ys.map(y=>{
     const i=max(1,profile.findIndex(p=>p[0]<=y)),u=profile[i-1],v=profile[i],t=(y-u[0])/(v[0]-u[0]);
     const mix=k=>u[k]+t*(v[k]-u[k]);
     return [0,y,mix(3),mix(1),mix(2)];
   });
   const bell=(u,v)=>exp(-u*u-v*v),nose=kid?58:dad?80:64;
   bind('head',(x,y,z)=>{
     if(z<70*r)return;
     const h=(H-y)/r,u=abs(x)/r;
     if(h<40&&h>-50&&u>8)return ['eyes',ss(u,8,32)*(1-ss(u,127,148))*(1-ss(abs(h),kid?21:28,kid?39:40))];
     if(h>84&&u<88)return ['mouth',(1-ss(u,60,88))*ss(h,84,102)*(1-ss(h,144,171))];
   });
   uv(id,H,r);
   panel(skin,rows,64,null,(v,a)=>{
     const x=v[0]/r,h=(H-v[1])/r;
     if(cos(a)>0){
       v[2]+=r*(10*bell(abs(x)/44,(h-nose+32)/49)+(dad?25:17)*bell(x/26,(h-nose)/17)+
         10*bell((abs(x)-95)/63,(h-54)/43)-4*bell((abs(x)-77)/48,h/19)+10*bell(x/70,(h-115)/29));
     }
   });
   bind('head');
   for(const s of sides){
     const e=W+2;
     ball(skin,s*e,40,2,33,51,28,-s*.28);
     ball(0xe89672,s*(e+10),38,26,16,30,7,-s*.27);
     line(0xb96247,2.8,[[s*(e+23),32,30],[s*(e+18),21,33],[s*e,31,33],[s*(e+6),49,32]]);
   }
   // A continuous crown meets the short fringe or parted side locks. The
   // highlights narrow at the two ends of each tapered lock of hair.
   const hairW=kid?224:dad?204:198;
   function soft(rows){
     const points=[rows[0]];
     for(let i=1;i<rows.length-1;i++){
       const a=rows[i-1],b=rows[i],c=rows[i+1];
       points.push(b.map((x,j)=>(a[j]+4*x+c[j])/6));
       if(i<rows.length-2){
         const d=rows[i+2];
         points.push(b.map((x,j)=>(a[j]+23*x+23*c[j]+d[j])/48));
       }
     }
     points.push(rows[rows.length-1]);return points;
   }
   const lock=(rows,k=0,n=9)=>{
     rows=soft(rows);
     panel(k%3===0?mid:hair,rows,n,(a,j,i)=>{
       const p=j/(rows.length-1);
       if(!j||i===n-3)return inkHair;
       if((i===1||i===n-1)&&p>.43+.08*sin(k)&&p<.74+.08*sin(k))return lit;
       if(i===0&&j===rows.length-2)return mid;
       return i%4===0?hair:undefined;
     });
   };
   const crownY=kid?-309:dad?-296:-280;
   const cap=[[0,111,-39,hairW-13,170],[0,4,-31,hairW,207],[0,-88,-20,hairW,218],
      [0,-161,-20,hairW-9,208],[0,-212,-19,hairW-30,179],[0,-249,-20,hairW-61,147],
      [0,crownY+12,-19,80,83],[0,crownY,-20,1,1]];
   panel(hair,cap,54,(a,k,i)=>k<2?inkHair:k>3&&i%5===0?lit:(i%2?mid:hair),(v,a,k)=>{
     if(k<4){
       const q=ss(cos(a),.17,.83),edge=[-155,-168,-181,-203][k];
       v[1]+=r*q*(cap[k][1]-edge);
     }
   });
   // Scissored, asymmetric fringe. Each tuft curls over the forehead.
   const fringe=kid?[[-164,-25,-142],[-124,-53,-93],[-107,-78,-64],[-66,-84,-29],[-50,-84,-3],[-16,-80,19],[36,-102,77],[116,-66,103],[150,-15,130]]:
     dad?[[-187,-70,-146],[-151,-45,-106],[-112,-76,-60],[-98,-131,-22],[-38,-70,8],[6,-99,61],[78,-151,91],[123,-95,116],[154,-73,142]]:
     [[-166,-7,-131],[-137,-46,-84],[-78,-82,-29],[-29,-77,-13],[-15,-96,7],[40,-66,-2],[82,-65,20],[124,-44,61],[164,-31,110]];
   fringe.forEach(([x,y,root],i)=>{
     const q=(x+root)*.5,deep=u=>Math.sqrt(max(.04,1-u*u/(hairW*hairW)));
     const s=dad?-1:Math.sign(x+22);
     const w=i===4?20:32;
     lock([[x,y,194*deep(x)+4,1,1],[x-s*2,y-20,197*deep(x)+6,10,8],
       [q+s*6,y*.63-88,210*deep(q),w*.68,17],[root,-179+10*sin(i),184*deep(root),w,29],
       [root-s*18,-228,151*deep(root),w*1.19,26],[root*.7,-254,107*deep(root),w*1.15,28],
       [root*.46,crownY+15,31,18,21]],i);
   });
   if(dad){
     for(let i=0;i<7;i++){
       const s=i<4?-1:1,x=(i-3)*47;
       lock([[x,-144,-30,56,118],[x,-217,-32,55,103],[x+14*s,-267+8*sin(i)+4*(i-3)**2,-27,39,72],
         [x+s*46,-303+19*cos(i*5)+7*(i-3)**2,-9,13,33],[x+s*58,-305+24*cos(i*5)+12*(i-3)**2,-3,0,0]],i);
     }
   }
   for(const s of sides){
     if(!dad)bind('locks',(_,y)=>['head',ss(y,H-r*(mom?315:170),H-7*r)]);
     for(let i=0;i<=8;i++){
       if(s<0&&i===8)continue;
       const a=i*PI/16,X=cos(a)*s,Z=sin(a);
       const x=(hairW-25)*X,z=11-231*Z;
       const tip=dad?-12+115*Z:kid?139+31*Z:401-36*Z;
       const end=tip+(dad?7:kid?22:36)*sin(i*2.56+s),width=dad?37:39;
       const sway=dad?-33:kid?i%2?-8:-41:25*sin(i+s);
       lock([[x+X*sway,end,z+Z*28,2,3],[x+X*(sway*.56+11),end-38,z+Z*15,width*.55,29],
        [x+X*(kid?5:mom?26:1),end*.65,z,width*.88,45],[x+X*(mom?6:0),end*.36,z-5,width,51],
        [x,0,z,width,54],[x,-106,z+6,width,45],[x*.87,-181,z*.94,34,39],[x*.62,-241,z*.81,19,30]],i+(s>0?1:0));
     }
     if(mom){
       for(let i=0;i<3;i++){
         const d=i*15;
         lock([[s*(146+d),487-32*i,205-d,1,2],[s*(112+d),451-21*i,208-d,17,18],
           [s*(119+d),395-14*i,204-d,29,28],[s*(156+d),342-11*i,185-d,29,36],
           [s*(155+d),294,136-d,34,46],[s*(158+d),244,95-d,36,45],
           [s*(163+d),153,74-d,34,55],[s*(164+d),64,56-d,23,40],
           [s*(159+d),-57,72-d,28,42],[s*(148+d),-147,86-d,35,51],[s*116,-220,72,31,49]],i);
       }
     }
     const tip=dad?27:kid?147:220;
     lock([[s*(dad?167:162),tip,91,1,1],[s*(W-3),tip*.65,73,10,18],
       [s*(W+6),-12,73,21,36],[s*(W+1),-88,82,30,38],[s*(W-17),-169,82,36,43],[s*91,-245,24,33,56]],2);
     if(kid){
       lock([[s*267,54,6,1,2],[s*242,32,14,9,9],[s*222,4,16,17,22],[s*210,-76,23,22,31],[s*184,-157,14,25,34]],1,8);
     }
     bind('head');
   }
 }
 function person(id){
   const kid=id==='girl',dad=id==='dad',mom=id==='mom',Y=heads[id].y,hip=kid?519:833;
   const skin=heads[id].skin,shoulder=kid?990:dad?1450:1438,X=kid?173:dad?210:185;
   const elbow=shoulder-(kid?212:311),wrist=elbow-(kid?209:257),leg=kid?94:101,knee=kid?306:468;
   const dress=mom?0x50433d:blue;
   return build(id,api=>{
     const {joint,bind,b,f,l,seam,flower}=api;
     joint('hips','',0,hip,0);joint('spine','hips',0,hip+36,0);
     joint('neck','spine',0,heads[id].neck,0);joint('head','neck',0,Y,0);
     joint('eyes','head',0,Y,kid?236:191);joint('mouth','head',0,Y-(dad?134:122)*heads[id].r,kid?254:201);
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
     face(api,id);
     bind('neck');
     const ny=heads[id].neck,nw=kid?62:dad?73:61;
     f(skin,[[ny-95,nw+22,80],[ny-33,nw,69],[ny+28,nw-4,65],[ny+88,nw-1,66],[ny+117,nw-12,54]],
       22,null,(a,k)=>k>1?0xe59876:cos(a)<-.32?0xe9a77a:undefined);
     // Shoe soles, toes, socks and trouser seams share the ankle pivot.
     for(const s of sides){
       const x=s*leg;
       bind('thigh'+s,(_,y)=>y<183?['shoe'+s,1-ss(y,99,174)]:['calf'+s,1-ss(y,knee-61,knee+62)]);
       const legRows=dad?[[94,60,64],[123,79,77],[149,86,81],[161,80,78],[192,82,77],[304,82,85],[knee-58,78,86],
             [knee-24,88,92],[knee+5,84,88,6],[knee+46,86,87],[hip-42,99,94],[hip+28,94,86]]:
           [[95,45,50],[149,48,54],[176,47,53],[knee-38,59,66],[knee,61,68,6],[knee+48,65,71],[hip-45,70,73],[hip+25,68,73]];
       f(dad?0x353544:skin,legRows.map(([y,w,d,z])=>[y,w,d,x,z]),18,
         dad?(v,a,i)=>{v[1]+=(i<5||i===7?9:2)*sin(2*a+i);v[0]+=3*sin(3*a+i)}:null,
         dad?(a,i)=>i===3||i===6?0x2b2c39:cos(a)>.4?0x3b3e4a:undefined:null);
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
     if(dad)b(0x333541,0,833,0,205,120,143);
     const fabric=dad?0x9db9cd:kid?0xffefd8:0x584e48;
     bind('spine',(_,y)=>['hips',1-ss(y,hip+12,hip+185)]);
     if(dad){
       f(fabric,[[763,207,146],[773,227,168],[821,220,158],[905,205,147],[984,211,143],[1150,201,139],[1300,218,152],
        [1382,231,140],[1430,232,126],[1461,220,109],[1487,160,92],[1518,89,77],[1522,1,1]],128,
         (v,a,k)=>{v[2]+=4*sin(7*a+k*.32);v[1]+=k<2?14*cos(a*4)+27*Math.pow(max(0,cos(a)),95):0;},
         (a,k,i)=>i%4===0?0xfff9ee:k<2||k===4?0x8aa7c0:undefined);
       const placket=[[0,785,174],[0,904,153],[0,1008,148],[0,1150,144],[0,1300,158],[0,1382,147],[0,1496,99],[0,1522,84]];
       l(0x7292ac,9,placket);l(0xeef1eb,7,placket.map(([x,y,z])=>[x-3,y,z+4]));
       for(const [y,z] of [[850,167],[952,158],[1058,155],[1160,157],[1260,166],[1359,162],[1453,127]]){
         b(0x646575,0,y,z,8.3,9,5);b(0xfff2de,-1,y+1,z+3,5.8,6,3.5);
       }
       l(0x6b879e,3.2,[[65,1307,151],[66,1198,141],[108,1176,130],[155,1199,101],[155,1304,115],[108,1305,140],[65,1307,151]]);
       f(0x8eaac0,[[1480,113,94],[1501,100,93],[1528,94,87],[1541,90,80],[1542,68,67]],36,(v,a)=>{v[1]-=24*max(0,cos(a))**13;});
       l(0xede7dc,3.8,Array.from({length:32},(_,i)=>[91*sin(i*PI/16),1536-24*max(0,cos(i*PI/16))**13,83*cos(i*PI/16)]),true);
     }else{
       const checks=(a,k,i)=>[0xfff6df,0xc2d1d4,0x88aabe][+(i%6<3)+(k%6<3)];
       const pleat=(v,a,k)=>{const q=1+.043*cos(a*12+.13*sin(k*.22));v[0]*=q;v[2]*=q;v[1]+=5*cos(6*a)};
       bind('hem',(_,y)=>['spine',ss(y,hip-(mom?97:38),hip+(mom?220:137))]);
       const bottom=kid?356:297,top=kid?704:1086;
       function skirt(t,pad=0){return [bottom+t*(top-bottom),(kid?279-119*t:276-111*t)+pad,(kid?199-78*t:202-82*t)+pad];}
       f(dress,Array.from({length:21},(_,i)=>skirt(i/20)),48,pleat,(a,k,i)=>k===1?kid?0x5681a2:0x413b37:i%4===2?kid?0x5a86a8:0x493d37:undefined);
       f(dress,[[bottom+3,0,0],skirt(0)],48,pleat);
       if(mom){
         f(ivory,Array.from({length:49},(_,i)=>skirt(.114+i*.886/48,12)),90,pleat,checks,-2.26,4.52);
       }else{
         for(let i=0;i<36;i++){const a=i*PI/18,q=1.007+.043*cos(12*a);b(0xcddde5,268*q*sin(a),385+5*cos(6*a),193*q*cos(a),6,1.8,3,0,a);}
       }
       bind('spine');
       const waist=kid?698:1082;
       f(fabric,[[waist-23,140,102],[waist+34,160,122],[shoulder-128,kid?163:178,137],[shoulder-36,kid?164:187,124],
         [shoulder+16,kid?165:176,104],[shoulder+39,133,88],[shoulder+64,74,72],[shoulder+68,56,58]],64,null,
          kid?(a,k,i)=>k%2?0xcdbca9:undefined:null);
       if(mom)seam(0x403534,6,0,1495,0,87,78);
       const front=t=>[waist+t*(kid?206:281),(kid?160:170)+18*sin(t*PI),134+18*sin(t*PI)];
       f(kid?blue:ivory,Array.from({length:mom?22:8},(_,i)=>front(i/(mom?21:7))),mom?54:34,null,mom?checks:null,-1.85,3.70);
       seam(kid?0x537fa0:0x9cb3bc,14,0,waist,0,kid?165:175,141);
       for(const s of sides){
         const c=kid?blue:0xdfe0cd,x=kid?100:127;
         l(c,kid?19:13,[[s*x,front(1)[0]-9,kid?115:106],[s*(x+12),shoulder+8,81],[s*x,shoulder+(kid?32:43),-24],[s*x,shoulder-2,-100],[s*21,waist+80,-141],[-s*103,waist,-117]]);
         if(kid){
           b(0x3f5a71,x*s,front(1)[0]-16,131,16,17,9);
           b(0xe6dac9,x*s,front(1)[0]-15,138,10,10,6);
         }
         const Z=kid?154:-157;
         l(kid?0x426d8d:ivory,8,[[0,waist,Z],[s*41,waist+17,Z],[s*54,waist+2,Z],[s*29,waist-7,Z],[0,waist,Z]]);
         l(kid?0x4b7294:ivory,9,[[0,waist,Z],[s*21,waist-21,Z*1.06],[s*41,waist-43,Z*1.13]]);
       }
       if(kid){
         const heart=[[0,834,164],[-35,849,158],[-74,818,146],[-59,781,152],[0,741,160],[59,781,152],[74,818,146],[35,849,158]];
         b(0x81a6c2,0,799,140,72,48,20);
         l(0x3d5d7a,3.5,heart,true);
         l(0xe0e8dd,1.6,heart.map(([x,y,z])=>[x*.87,797+(y-797)*.87,z+5]),true);
         const scallop=(v,a,k)=>{v[1]+=k<2?12*cos(8*a+PI)-39*max(0,cos(a))**6:2*cos(a*8);};
         f(ivory,[[941,205,174],[951,207,175],[992,201,151],[1012,188,132],[1041,123,101],[1048,69,71]],64,scallop,(a,k)=>k===0?0xc49b71:undefined);
         for(let i=0;i<12;i++){
           const a=i*tau/12;flower(208*sin(a),975+10*sin(a*3)-26*max(0,cos(a))**4,166*cos(a),12,0xc79868);
         }
         for(const s of sides)flower(s*46,1005,143,10,0xcc9a66);
       }
     }
     for(const s of sides){
       const A=X*s,B=(X+41)*s,C=(X+53)*s;
       bind('arm'+s,(_,y)=>['elbow'+s,1-ss(y,elbow-58,elbow+57)]);
       if(!kid)f(skin,[[wrist-12,34,34,C,15],[wrist+32,36,38,C,10],[elbow-89,51,51,B+10*s],[elbow,53,52,B],
         [shoulder-87,61,61,A+7*s],[shoulder-46,52,54,A]],18);
       const base=kid?wrist:shoulder-(dad?182:147);
       f(fabric,Array.from({length:kid?57:16},(_,i)=>{
         const t=i/(kid?56:15),y=base+(shoulder+(kid?38:28)-base)*t;
         const w=kid?(47+18*t)*(1-.99*ss(t,.8,1)):(dad?73:68)*Math.sqrt(1-Math.min(1,Math.max(0,(t-.69)/.31))**2);
         return [y,w,w*1.05,A+(kid?53*(1-t*t):29*(1-t)-16*ss(t,.69,1))*s,kid?14*(1-t):0];
       }),kid?18:40,null,(a,k,i)=>kid?k%4===1?0x564741:undefined:dad?i%4===0?ivory:k===1?0x7f96ad:undefined:undefined);

       const D=C+s*2;
       bind('hand'+s);b(skin,D,wrist-27,19,34,54,42,-s*.12);
       bind('fingers'+s);
       for(let i=0;i<4;i++)b(skin,D+s*(i-1)*5,wrist-76+(i-1)**2*4,48-18*i,13,kid?28:39,12,s*.19,0,-.12);
       bind('thumb'+s);b(skin,C-24*s,wrist-40,58,17,34,17,-s*.26,0,-.48);
     }
   });
 }
 function pup(){
   return build('pup',({b,l,f,bind,joint})=>{
     const milk=0xffe7bf,light=0xfff4dc,fur=0xebc596,tan=0xc79268,mask=0x805f54,muzzle=0xecd5b6;
     joint('hips','',0,334,-205);joint('spine','hips',0,352,153);joint('neck','spine',0,383,230);
     joint('head','neck',0,447,318);joint('eyes','head',0,458,472);joint('jaw','head',0,337,477);
     joint('tongue','jaw',0,321,552);joint('tail','hips',0,417,-359);
     bind('spine',(_,y,z)=>['hips',1-ss(z,-162,141)]);
     // Sweep a broad chest into the tucked waist and rounded haunches.
     f(milk,[[-391,0,0,0,335],[-338,141,131,0,335],[-282,171,158,0,335],[-175,173,153,0,338],
       [-62,174,145,0,348],[77,188,168,0,337],[142,204,184,0,334],[204,199,179,0,331],
       [294,147,126,0,340],[354,0,0,0,339]],32,
       (v,a,k)=>{const z=v[1];v[1]=2*[335,335,335,338,348,337,334,331,340,339][k]-v[2];v[2]=z;},
       a=>cos(a)>.4?light:cos(a)<-.35?0xf6d6a5:milk);
     bind('tail');b(fur,0,415,-367,53,39,51,0,0,.4);b(milk,6,417,-395,42,32,44);
     bind('neck');b(milk,0,370,229,200,190,173);
     b(light,0,302,265,154,148,115);
     for(let i=0;i<2;i++)l(0xf1d2a3,6,[[-115,351-i*26,322],[0,315-i*24,367],[115,351-i*26,322]]);
     bind('head');
     f(milk,[[260,0,0,0,396],[271,107,100,0,385],[308,163,142,0,354],[354,196,171,0,331],[395,204,178,0,323],
       [457,199,178,0,315],[515,195,166,0,311],[559,179,157,0,308],[591,156,132,0,306],[619,108,97,0,306],[631,66,63,0,306],[638,0,0,0,306]],38,
       (v,a)=>{if(cos(a)>0)v[2]-=16*exp(-(((abs(v[0])-108)/42)**2+((v[1]-461)/41)**2));},
       (a,k)=>k<3?light:k===9||cos(a)<-.4?0xf7d4a7:undefined);
     for(const s of sides){
       const x=s*110;
       joint('ear'+s,'head',s*134,552,279);
       bind('ear'+s);
       f(milk,[[509,54,47,s*123,282],[578,68,46,s*154,276],[661,78,50,s*173,266],[718,72,40,s*183,256],[765,56,33,s*192,255],[792,34,21,194*s,250],[802,0,0,s*195,249]],18);
       f(0xf6b69f,[[552,4,5,143*s,323],[594,43,13,160*s,318],[668,60,18,176*s,306],[728,49,14,181*s,289],
         [766,27,10,191*s,280],[778,1,1,193*s,273]],18,null,(a,k)=>k<2?0xc78870:k===2?0xeaa58d:0xf6c6ab);
       l(0xf7d9a9,8,[[s*118,554,321],[s*146,596,331],[s*206,641,326],[s*221,711,299]]);
       bind('head');
       b(0xe5bd90,x,458,452,52,49,19,-s*.19,s*.58);
       l(ink,4,[[s*78,459,477],[s*109,454,474],[s*143,462,449]]);
       l(0xbb926b,9,[[s*23,463,484],[s*39,499,480],[s*82,527,455],[s*134,509,426],[s*165,473,414]]);
       l(light,17,[[s*20,478,482],[s*59,523,468],[s*93,534,446],[s*147,509,424]]);
       l(fur,6,[[s*7,532,466],[s*26,552,459],[s*53,572,436],[s*96,576,408]]);
       l(light,9,[[s*9,543,462],[s*33,567,451],[s*68,581,421]]);
       l(fur,7,[[s*68,422,483],[s*112,412,461],[s*156,432,429]]);
       bind('eyes');
       b(0x372626,x,457,465,37,35,20,0,s*.53);b(0x704331,x,456,473,31,30,17,0,s*.53);
       b(0x211d1b,x-s*3,462,480,24,24,16,0,s*.53);
       b(0xfffceb,x-10,472,494+6*s,7,6,3);b(0xe4b278,x+11,440,483-6*s,4,2,3);
       bind('head');
       // Hanging jowls meet below the nostrils, with a dark soft lip fold.
       b(0x61483f,68*s,350,486,78,66,64,s*.47);
       b(muzzle,68*s,358,496,78,74,68,s*.57);
       b(0xb99a86,31*s,378,523,46,54,44,-s*.32);
       l(0x533e38,5,[[0,345,561],[s*38,321,556],[s*83,291,538],[s*118,300,520],[s*144,332,514]]);
       l(light,13,[[s*28,444,512],[s*74,420,524],[s*125,383,515],[s*151,349,491],[s*146,321,480]]);
       for(let i=0;i<5;i++)b(0x966e59,(63+13*(i%3))*s,358+20*(i>>1)-i*3,565-i%3*2,3,3,3);
     }
     b(0x453432,0,411,548,50,32,24);b(0x70564c,0,422,560,34,15,11);
     for(const s of sides){
       b(0x211918,24*s,410,568,13,10,6,s*.34);
       l(ink,3.8,[[s*14,419,571],[s*11,403,572],[s*21,398,568]]);
     }
     l(ink,3.2,[[0,401,571],[0,373,568],[0,343,564]]);
     bind('jaw');b(0x4a3532,0,311,498,67,39,56);b(0xd3b699,0,295,490,73,33,57);
     bind('tongue');b(0xeb9081,0,292,558,35,42,12,0,0,-.23);l(0xb45b52,3,[[0,298,571],[0,267,573]]);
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
