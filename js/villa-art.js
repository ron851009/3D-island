'use strict';
// One indexed draw per independently moving or removable section. Colours,
// grain, edge highlights and the shadows beneath eaves are baked at assembly.
function buildVillaArt(){
 const {X,Y,Z,U,partition,sides,aperture}=Villa;
 const {sin,cos,PI,sqrt,hypot,abs,min,max}=Math,half=PI/2;
 const V=THREE.Vector3,wall=0xffebc9,oak=0x925336,nut=0x683923,cedar=0xc4824e,honey=0xe6aa6b,cream=0xfff2d4,gold=0xe3a644,clay=0xcd5837,terra=0xe88053,stone=0xc7a681,iron=0x50373a,sage=0x678347,leaf=0x99b553,rose=0xea6865,blue=0x538793,mint=0x89b49d,linen=0xf5c68b;
 const root=new THREE.Group();root.name='Casa • 夕照花園';root.position.set(X,0,Z);scene.add(root);
 let seed=46482;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const geo=new Map(),draws={},doors=[],sections=[],polys={};
 const cv=document.createElement('canvas');cv.width=512;cv.height=256;
 const g=cv.getContext('2d');
 g.fillStyle='#fff';g.fillRect(0,0,512,256);
 for(let i=0;i<4900;i++){
   const x=rand()*512,y=rand()*256;
   g.fillStyle=i%2?'#90634114':'#6642350d';g.fillRect(x,y,rand()*5+1,1+rand()*2)
 }
 for(let i=0;i<115;i++){
   const y=rand()*112,w=rand()*373,x=rand()*(500-w),ph=rand()*7;
   g.lineWidth=rand()*1.7+.6;g.strokeStyle=i%3?'#6932162b':'#5f433723';
   g.beginPath();for(let j=0;j<w;j+=6)g.lineTo(x+j,y+1.6*sin(j*.045+ph)+sin(j*.087));g.stroke();
 }
 for(let i=0;i<7;i++)for(let j=1;j<5;j++){
    g.strokeStyle='#77360d33';g.beginPath();g.ellipse(60+196*sin(i)*.8+190,12+i*14,j*7,j*1.84,0,0,PI*2);g.stroke();
 }
 const map=new THREE.CanvasTexture(cv);map.anisotropy=2;
 // Reserve the last two UV rows for lanterns and windows. One animated
 // emissive intensity lights the whole estate without extra point lights.
 const ec=document.createElement('canvas');ec.width=8;ec.height=64;
 const eg=ec.getContext('2d');eg.fillStyle='#000';eg.fillRect(0,0,8,64);
 eg.fillStyle='#ffb350';eg.fillRect(0,0,8,3);
 const glowMap=new THREE.CanvasTexture(ec);
 const material=new THREE.MeshLambertMaterial({vertexColors:true,map,side:THREE.DoubleSide,
   emissive:0xffd790,emissiveMap:glowMap,emissiveIntensity:.18});
 const vec=new V(),nrm=new V(),m=new THREE.Matrix4(),tmp=new THREE.Matrix4(),normal=new THREE.Matrix3(),col=new THREE.Color(),up=new V(0,1,0);
 const cube=new THREE.BoxGeometry(1,1,1),orb=new THREE.SphereGeometry(1,8,5),small=new THREE.IcosahedronGeometry(1,0);
 // Compact the repeated foliage into shared points, retaining all 20 facets.
 {
   const l=small.attributes.position,points=[],ids=[],unique=new Map();
   for(let i=0;i<l.count;i++){
     const v=new V().fromBufferAttribute(l,i),k=v.toArray().join();
     if(!unique.has(k)){unique.set(k,points.length/3);points.push(v.x,v.y,v.z)}
     ids.push(unique.get(k))
   }
   small.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
   small.setAttribute('normal',new THREE.Float32BufferAttribute(points,3));
   small.deleteAttribute('uv');small.setIndex(ids);
 }
 let pos,norm,tint,tex,idx,frame=new THREE.Matrix4();
 function place(x,y,z,ry,f,rx=0,rz=0){
   const old=frame;
   frame=old.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z));f();frame=old
 }
 function part(name,f,level='all',shadow=true){
   pos=[];norm=[];tint=[];tex=[];idx=[];frame.identity();f();
   const b=new THREE.BufferGeometry();
   // Positions stay at full precision. Pack static shading attributes for mobile GPUs.
   b.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
   b.setAttribute('normal',new THREE.Int8BufferAttribute(norm.map(v=>Math.round(v*127)),3,true));
   b.setAttribute('color',new THREE.Uint8BufferAttribute(tint.map(v=>Math.round(255*min(1,max(0,v)))),3,true));
   b.setAttribute('uv',new THREE.Uint16BufferAttribute(tex.map(v=>Math.round(65535*min(1,max(0,v)))),2,true));
   b.setIndex(idx);b.computeBoundingSphere();
   const o=new THREE.Mesh(b,material);o.name='villa-'+name;o.castShadow=shadow;o.receiveShadow=true;
   root.add(o);draws[name]=o;polys[name]=idx.length/3;sections.push({o,level,name});
   pos=norm=tint=tex=idx=null;
   return o;
 }
 function add(b,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,q=null){
   const a=b.attributes.position,l=a.count,k=pos.length/3,ns=b.attributes.normal,uv=b.attributes.uv;
   const pane=c===0x698085||c===0x506275||c===0x547078,lit=pane||c===0xffdf82||c===0xffdf68||c===0xffda72||c===0xffda86;
   const wood=c===cedar||c===oak||c===honey||c===nut,axis=h>w&&wood;
   const v=.92+rand()*.115,off=rand()*.21;
   col.set(c);if(q)tmp.makeRotationFromQuaternion(q);else tmp.makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ'));
   tmp.scale(vec.set(w,h,d)).setPosition(x,y,z);m.multiplyMatrices(frame,tmp);normal.getNormalMatrix(m);
   for(let i=0;i<l;i++){
     vec.fromBufferAttribute(a,i).applyMatrix4(m);pos.push(vec.x,vec.y,vec.z);
     nrm.fromBufferAttribute(ns,i).applyNormalMatrix(normal);norm.push(nrm.x,nrm.y,nrm.z);
     const t=v*(.85+.114*a.getY(i)+.066*nrm.y-.053*abs(nrm.x))*(wood?.92:1)*(pane?.78+.42*a.getY(i):1);
     tint.push(t*col.r,t*col.g,t*col.b);
     const s=uv?.getX(i)||0,r=uv?.getY(i)||0;
     tex.push(.01+off+(axis?r:s)*.76,lit?.978:(wood?.516:.02)+(axis?s:r)*.39)
   }
   if(b.index)for(const j of b.index.array)idx.push(k+j);else for(let j=0;j<l;j++)idx.push(k+j)
 }
 const box=(x,y,z,w,h,d,c,rz=0,ry=0,rx=0)=>add(cube,x,y,z,w,h,d,c,rx,ry,rz);
 const ball=(x,y,z,w,h,d,c,rz=0,ry=0)=>add(orb,x,y,z,w,h,d,c,0,ry,rz);
 const tuft=(x,y,z,w,h,d,c,rz=0,ry=0)=>add(small,x,y,z,w,h,d,c,0,ry,rz);
 function cyl(n=10,k=1){
   const key=n+'/'+k;if(!geo.has(key))geo.set(key,new THREE.CylinderGeometry(k,1,1,n));return geo.get(key)
 }
 const cup=(x,y,z,r,h,c,k=1,n=10)=>add(cyl(n,k),x,y,z,r,h,r,c);
 function link(a,b,r,c,flat=0){
   const d=new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),v=d.length();if(v<.00001)return;
   const q=new THREE.Quaternion().setFromUnitVectors(up,d.normalize());
   add(flat?cube:cyl(7),a[0]+d.x*v/2,a[1]+d.y*v/2,a[2]+d.z*v/2,r,v,flat||r,c,0,0,0,q);
 }
 function ring(x,y,z,r,s,c,rx=0,ry=0){
   const k='ring'+s/r;if(!geo.has(k))geo.set(k,new THREE.TorusGeometry(1,s/r,5,18));
   add(geo.get(k),x,y,z,r,r,r,c,rx,ry)
 }
 function triangle(a,b,d,c){
   const k=pos.length/3;col.set(c);const n=new V(...b).sub(new V(...a)).cross(new V(...d).sub(new V(...a))).normalize().transformDirection(frame);
   for(const pt of [a,b,d]){vec.set(...pt).applyMatrix4(frame);pos.push(vec.x,vec.y,vec.z);norm.push(n.x,n.y,n.z);tint.push(col.r,col.g,col.b)}
   tex.push(.1,.1,.9,.1,.5,.46);idx.push(k,k+1,k+2);
 }
 function blossom(x,y,z,r,c){
   for(let k=0;k<5;k++){const a=k*1.257;tuft(x+.59*r*cos(a),y+.47*r*sin(a),z-.17*r*sin(a),r*.64,r*.59,r*.48,c,a)}
   tuft(x,y,z+r*.33,.36*r,.38*r,.46*r,gold);
 }
 function bouquet(x,y,z,w,count,size=.11){
   const cs=[rose,cream,0xf89498,0xdc5571,0xffb09a];
   for(let k=0;k<count;k++){
     const a=x+w*((k+.5)/count-.5),b=y+rand()*.14;
     tuft(a,b,z,.2,.19,.184,k%2?leaf:sage,rand()*2);
     for(const s of [-1,1])tuft(a+.13*s,b+.08,z+.06,.066,.16,.088,k%2?sage:leaf,-s*.83);
     blossom(a,b+.13,z+.147,size*(.82+rand()*.45),cs[(rand()*5)|0]);
   }
 }
 function pot(x,y,z,s=1,flowers=true){
   cup(x,y+.22*s,z,.2*s,.44*s,clay,1.44);
   cup(x,y+.42*s,z,.315*s,.094*s,terra);
   cup(x,y+.469*s,z,.27*s,.01,nut);
   if(flowers)bouquet(x,y+.54*s,z,.52*s,4);
   else for(let i=0;i<10;i++)ball(x+.18*s*sin(i*2.4),y+.69*s,z+.18*s*cos(i*2.4),.087*s,(.33+rand()*.4)*s,.077*s,i%2?leaf:sage,-.35-.5*rand(),i*2.4);
 }
 function lamp(x,y,z,s=1){
   link([x,y+.36*s,z-.16*s],[x,y+.26*s,z+.05*s],.034*s,iron);
   cup(x,y,z,.131*s,.345*s,0xffdf82,1.28,6);
   for(const sign of [-1,1])box(x+.124*s*sign,y,z+.059*s,.027*s,.38*s,.03*s,iron,-sign*.095);
   cup(x,y+.24*s,z,.225*s,.142*s,iron,.23,6);cup(x,y-.21*s,z,.1*s,.091*s,iron,1.76,6);
   ball(x,y+.335*s,z,.046*s,.062*s,.046*s,gold);
 }
 function panel(w,h,c,y=0,z=0){
   box(0,y,z,w,h,.091,c);
   for(const s of [-1,1]){
     box(s*w/2,y,z+.06,.07,h+.085,.08,oak);
     box(0,y+s*h/2,z+.07,w+.1,.07,.092,cedar)
   }
 }
 function tilePlane(x,y,z,w,h,d,n,rows,sg){
   // A continuous course of concave pans with overlapping clay half-round covers.
   const l=hypot(w,h),a=-sg*Math.atan2(h,w),r=d/n*.39;
   place(x,y,z,0,()=>{
     box(0,-.088,0,l,.171,d,nut);box(0,.001,0,l,.042,d,clay);
     for(let i=0;i<=n;i++){
       const f=d*(i/n-.5);
       for(let j=0;j<rows;j++){
         const k=(l/rows)*(j+.5)-l/2;
         const c=[0xd75c39,0xe9754b,0xdc6845,0xc95235,0xe57954][Math.floor(rand()*5)];
         // Indexed arc strip. Each course casts a short dark seam.
         const a0=pos.length/3;
         for(let e=0;e<=4;e++){
           const t=e*PI/4;
           for(const end of [-1,1]){
             const lip=end===1,r1=r*(lip?1:.83);
             vec.set(k+sg*end*(l/rows+.021)/2,.017+sin(t)*r1,f+cos(t)*r1).applyMatrix4(frame);pos.push(vec.x,vec.y,vec.z);
             nrm.set(0,sin(t),cos(t)).transformDirection(frame);norm.push(nrm.x,nrm.y,nrm.z);
             col.set(c).multiplyScalar((lip?1.02:.74)*(.78+.26*sin(t)));tint.push(col.r,col.g,col.b);tex.push(e*.24,.21+end*.16)
           }
           if(e){
             const p=a0+2*e;
             if(sg>0)idx.push(p-2,p-1,p,p,p-1,p+1);
             else idx.push(p-1,p-2,p,p,p+1,p-1)
           }
         }
       }
       if(i%2===0)box(sg*(l/2-.33),-.215,f,.83,.21,.117,oak)
     }
     for(const e of [-1,1]){
       box(0,-.087,e*(d/2+.053),l+.18,.264,.14,oak);
       box(0,-.056,e*(d/2+.128),l+.204,.095,.03,honey)
     }
     box(sg*(l/2-.055),-.153,0,.18,.21,d+.18,cedar)
   },0,a)
 }
 function roof(x,y,z,w,h,d,n,rows){
   for(const s of [-1,1])tilePlane(x+s*w*.5,y-h/2,z,w,h,d,n,rows,s);
   for(let i=0;i<d/.6;i++){
     const k=-d/2+i*.6;link([x,y+.083,z+k],[x,y+.105,z+min(k+.629,d/2)],.153,i%2?clay:terra)
   }
 }
 function gable(z,x,y,w,h){
   triangle([x-w,y,z],[x+w,y,z],[x,y+h,z],wall);
   box(x,y,z,w*2,.23,.25,oak);box(x,y+h/2,z,.22,h,.231,cedar);
   for(const s of [-1,1]){
     link([x+w*s,y,z],[x,y+h,z],.235,oak,.24);
     link([x+w*.11*s,y,z],[x+w*.456*s,y+h*.54,z],.168,cedar,.2);
     box(x+s*.63*w,y+h*.177,z,.138,h*.355,.166,oak)
   }
 }
 function chimney(x,z,y){
   box(x,y+1.53,z,1.09,3.09,.98,stone);
   for(let i=0;i<9;i++)for(let j=0;j<2;j++){
     const c=[0xc9a681,0xe5c59d,0xb49574][(i+j)%3];
     box(x+(j-.5)*.576,y+i*.347,z,.555,.31,1.037,c);
     for(const s of [-1,1])box(x+.549*s,y+i*.347,z+.52*(j-.5),.09,.325,.494,c)
   }
   box(x,y+2.94,z,1.28,.18,1.27,wall);
   for(const a of [-1,1])for(const b of [-1,1])box(x+a*.44,y+3.27,z+b*.39,.159,.61,.175,stone);
   roof(x,y+3.86,z,.73,.38,1.41,6,2)
 }
 part('roof',()=>{
   for(const s of [-1,1])gable(s*5.61,0,U+3.29,7.1,3.39);
   roof(0,U+6.84,0,7.75,3.73,12.38,44,14);
   chimney(-5.91,3.05,U+3.1);
   // Cross gable over the projecting left bay.
   gable(6.51,-4.02,U+2.91,3.18,1.83);
   roof(-4.02,U+4.91,5.56,3.71,2.17,2.49,11,7);
   for(const f of [-2.52,2.17]){
     place(5.59,U+3.86,f,half,()=>{
       box(0,.68,-.83,1.67,1.98,1.73,wall);
       box(0,.86,.049,.98,1.21,.081,0x506275);
       for(let i=-1;i<=1;i++){
         box(.53*i,.86,.12,i?.12:.059,1.29,.128,oak);box(0,.86+i*.62,.14,1.24,i?.12:.055,.147,cedar)
       }
       gable(.078,0,1.65,.93,.61);roof(0,2.34,-.92,1.17,.81,2.68,10,4)
     })
   }
   tilePlane(8.4,U+3.4,1.5,3.6,.87,7.99,28,7,1)
 },'roof');
 function vine(x,y,z,h,s){
   let u=x;
   for(let i=0;i<h*5;i++){
     const v=x+.19*sin(i*.42)+.042*i*s;
     link([u,y+i*.2,z],[v,y+(i+1)*.2,z],.025,0x707133);
     for(const k of [-1,1])tuft(v+k*.09,y+i*.2,z+.03,.147,.207,.075,(i+k)%2?leaf:sage,-k*.83);
     if(i%4===2)blossom(v,y+i*.2,z+.1,.123,i%3?rose:0xffb69e);
     u=v
   }
 }
 function windowAt(x,y,w,h,sill=true,shutters=true){
   // Recessed glazing, individual mullions, returns, curtain folds and sills.
   place(x,y,0,0,()=>{
     for(const side of [-1,1])place(0,0,side<0?-.29:0,0,()=>{
       box(0,0,side*.038,w,h,.025,side>0?0x698085:0x99bdbe);
       for(let i=-1;i<=1;i++){
         box(i*w/2,0,side*.079,i?.112:.055,h+.09,.097,i?oak:cedar);
         box(0,i*h/2,side*.082,w+.15,i?.12:.055,.103,i?oak:cedar)
       }
       box(0,-h/2-.067,side*.122,w+.35,.11,.241,cedar);
       box(0,h/2+.072,side*.107,w+.42,.119,.17,cedar)
     });
     for(const s of [-1,1]){
       if(shutters){
         box(s*(w*.5+.299),0,.064,.408,h,.1,oak);
         for(let j=0;j<11;j++)box(s*(w*.5+.296),h*(j-5)/11,.122,.334,h/14,.044,cedar,0,0,.19)
       }
       for(let i=0;i<3;i++)ball(s*(w/2-i*.107),.07,-.487,.08,h*.58,.084,i===1?cream:wall,s*.047);
       box(s*w*.244,0,.086,.045,h,.079,cedar);
       link([s*w*.6,h*.62,-.53],[0,h*.62,-.53],.028,oak)
     }
     if(sill){
       box(0,-h/2-.248,.29,w+.18,.298,.35,oak);
       box(0,-h/2-.115,.29,w+.247,.073,.408,honey);
       for(const s of [-1,1])box(s*w*.36,-h/2-.461,.198,.12,.24,.37,cedar,0,0,.53);
       bouquet(0,-h/2+.012,.32,w+.15,Math.ceil(w*4.5))
     }
   })
 }
 function door(key,x,y,z,ry,w){
   for(const s of [-1,1]){
     const o=part('door-'+key+s,()=>{
       const a=w*.5-.057;
       box(0,1.33,0,a,2.66,.111,key==='south'?oak:0x678182);
       for(const e of [-1,1]){
         for(const j of [-1,1])box(j*(a/2-.052),1.35,e*.067,.105,2.66,.071,cedar);
         for(let j=0;j<=3;j++)box(0,.15+.809*j,e*.084,a,.095,.055,cedar);
         if(key==='south'){
           for(let j=-2;j<=2;j++)box(j*a*.154,.86,e*.059,a*.141,1.28,.026,cedar);
           box(0,1.977,e*.072,a*.64,.758,.067,0x547078);
         }
         box(0,key==='south'?1.97:1.37,e*.115,.045,key==='south'?.81:2.48,.063,nut);
         box(-s*(a/2-.14),1.23,e*.119,.11,.353,.061,iron);
         ball(-s*(a/2-.14),1.25,e*.183,.067,.064,.069,gold)
       }
     },key==='east'?'up':'down');
     o.userData.face=key;o.rotation.y=ry;doors.push({o,key,x,y,z,ry,w,s,v:0});
     o.position.set(x+s*w*.25*cos(ry),y,z-s*w*.25*sin(ry))
   }
 }
 for(const [name,x,z,ry,w] of sides)for(const up of [false,true]){
   const y=up?U:Y,opening=aperture(name,up),key=name+(up?'1':'0');
   const o=part(key,()=>place(x,y,z,ry,()=>{
     function panelWall(a,b,base=0){
       const k=(a+b)/2,d=b-a;
       box(k,(base+3.58)/2,0,d,3.58-base,.26,wall);
       if(!base){
         box(k,.16,-.146,d,.22,.053,cedar);
         if(!up){
           box(k,.074,.015,d,.975,.281,stone);
           for(let j=0;j<3;j++){
             const n=Math.ceil(d/.72);
             for(let i=0;i<n;i++)box(a+d/n*(i+.5),j*.283-.196,.17,d/n-.019,.264,.103,[0xb89978,stone,0xe1c29a][(i+2*j)%3])
           }
         }
       }
       box(k,3.37,.04,d,.236,.385,oak);box(k,3.19,.14,d,.108,.191,cedar);
       if(!base&&up)box(k,.04,0,d,.218,.361,cedar)
     }
     if(opening){
       const [u,d]=opening;panelWall(-w/2,u-d/2);panelWall(u+d/2,w/2);panelWall(u-d/2,u+d/2,2.78);
       for(const e of [-1,1])box(u+e*d/2,1.42,0,.166,2.84,.39,oak);
       box(u,2.76,0,d+.45,.178,.414,cedar);
       lamp(u+d/2+.38,2,.341);lamp(u-d/2-.38,2,.341);
     }else panelWall(-w/2,w/2);
     for(const s of [-1,1]){
       box(s*(w/2-.102),1.755,.063,.217,3.58,.315,oak);
       link([s*(w/2-.15),2.24,.22],[s*(w/2-1.41),3.27,.22],.133,cedar,.116)
     }
     const win=(u,span=1.72,flower=true,blind=true)=>place(0,0,.144,0,()=>windowAt(u,1.815,span,1.68,flower,blind));
     if(name==='south'){
       win(-4.32,up?2.33:1.83);win(4.4,2.02);
       if(up){win(-1.16,.82,false,false);win(.82,.82,false,false);vine(-6.37,0,.31,2.2,1)}
       else{vine(2.46,.05,.31,3.25,1);vine(-6.74,.12,.32,3.63,-1)}
     }else if(name==='north'){
       win(-4.28,2.19,up);win(4.13,2.27,up);if(up)win(0,1.53,true,false);
     }else if(name==='west'){
       win(-2.52,1.78);if(up)win(2.76,1.66);else vine(1.2,0,.32,3.4,1)
     }else{
       win(2.57,1.9,!up);if(!up)win(-2.6,2.31,false);
     }
   }),up?'up':'down');
   o.userData.face=name;
   if(opening)door(name,x+cos(ry)*opening[0],y,z-sin(ry)*opening[0],ry,opening[1])
 }
 part('porchRoof',()=>{
   roof(0,Y+4.15,6.93,2.42,1.38,3.31,12,6);gable(8.25,0,Y+2.949,2.01,1.077);
   for(const s of [-1,1]){
     box(s*1.86,Y+2.91,6.9,.229,.192,2.7,oak);
     link([s*1.86,Y+2.15,7.6],[s*.94,Y+2.98,7.6],.157,cedar,.191)
   }
 },'cover');
 function rail(x,z,xx,zz,y,h=1.03){
   const l=hypot(xx-x,zz-z),n=Math.ceil(l/.263);
   for(let j=0;j<=n;j++){
     const a=j/n,d=j%7===0||j===n?.126:.06;
     box(x+(xx-x)*a,y+h*.49,z+(zz-z)*a,d,h,d,cedar)
   }
   for(const k of [.14,h])link([x,y+k,z],[xx,y+k,zz],.115,oak,.114);
   link([x,y+h+.064,z],[xx,y+h+.064,zz],.059,honey,.146)
 }
 part('porch',()=>{
   box(0,Y-.225,6.64,4.094,.449,2.32,stone);
   for(let i=0;i<3;i++)for(let j=0;j<5;j++)box(.76*(j-2),6.128+.15*i,8.8-.4*i,.748,.039,.397,i===1?0xdabe98:0xe9ccaa);
   for(let i=0;i<3;i++)box(0,6.06+.073*i,8.8-.4*i,3.8,.12+.146*i,.395,stone);
   for(const s of [-1,1]){
     box(s*1.86,Y+1.47,7.6,.24,2.964,.24,oak);box(s*1.86,Y+.167,7.6,.362,.336,.352,stone);
     rail(s*1.86,5.64,1.86*s,7.6,Y,.91);
     pot(1.85*s,6,8.53,.96);
   }
   for(let i=0;i<8;i++)box(0,6.009,9.34+i*.67,2.46+rand()*.28,.032,.645,i%2?0xead0a6:0xdcc19c,0,.024*sin(i));
   box(0,Y+.024,6.246,1.57,.041,.72,oak);box(0,Y+.051,6.246,1.46,.017,.64,honey);
   for(const [x,z,w,d] of Villa.beds){
     const n=Math.ceil((w+d)*3);
     for(let j=0;j<n;j++){
       const t=(j+.5)/n-.5,a=x+t*w,b=z+d*t;
       tuft(a,.14+6,b,.312,.28+rand()*.22,.274,j%3?leaf:sage,rand());
       blossom(a,6.33+rand()*.21,b+.19,.112,j%3?cream:rose)
     }
   }
 },'porch');
 part('terrace',()=>{
   box(8.33,U-.166,1.51,2.77,.25,7.09,oak);
   for(let j=0;j<34;j++)box(8.36,U-.042,-1.96+j*.209,2.76,.083,.202,j%3?cedar:honey);
 },'terrace');
 part('balconyPosts',()=>{
   for(const z of [-1.94,1.54,4.94]){
     box(9.58,U+1.56,z,.185,3.11,.18,oak);
     link([7.1,U-1.47,z],[9.41,U-.138,z],.226,oak,.211);
     box(8.29,U-.29,z,2.86,.256,.21,cedar);
   }
 },'terrace');
 part('balustrade',()=>{
   for(const z of [-1.94,4.94])rail(7.03,z,9.63,z,U);
   rail(9.63,-1.94,9.63,4.98,U);
   for(let i=0;i<3;i++){
     box(9.75,U+.937,-.91+i*2.53,.396,.27,1.46,oak);
     place(9.74,U+1.164,-.91+i*2.53,half,()=>bouquet(0,0,0,1.35,7))
   }
 },'terrace');
 function plankFloor(x0,x1,z0,z1,y,ext=false){
   const n=Math.ceil((z1-z0)/.332),pitch=(z1-z0)/n;
   box((x0+x1)/2,y-.13,(z0+z1)/2,x1-x0,.19,z1-z0,nut);
   for(let j=0;j<n;j++){
     const p=ext?0xc28754:0xe3b078;
     for(let a=x0,b;a<x1;a=b){
       b=min(x1,a+(a===x0?1.7+1.17*(j%3):4.07));
       box((b+a)*.5,y-.022,z0+pitch*(j+.5),b-a-.011,.042,pitch-.012,j%7===0?0xd49d6b:p)
     }
   }
 }
 part('floor',()=>{
   box(0,Y-.36,0,14,.37,11.2,stone);plankFloor(-7,7,-5.6,5.6,Y);
 },'all',false);
 part('loft',()=>{
   plankFloor(-2.44,7,-5.6,5.6,U);
   plankFloor(-4.96,-2.44,-3.4,5.6,U);
   plankFloor(-7,-4.96,.5,5.6,U)
 },'loft',false);
   // The stair noses end exactly at the change of the walkable level.
   const railPost=(x,y,z)=>{box(x,y+.46,z,.075,.925,.076,cedar);cup(x,y+.76,z,.061,.102,oak)};
 part('stairs',()=>{
   for(let i=0;i<11;i++){
     const a=Y+(i+1)*.2,b=.5-(i+.5)*3.9/11;
     box(-5.98,a-.125,b,2.04,.221,.36,oak);
     box(-5.98,a-.034,b,2.03,.068,.351,honey);
     box(-5.98,a-.052,b+.166,2.044,.068,.058,cedar);

   }
   for(let j=0;j<7;j++){
     const a=Y+2.4+j*.2,b=-4.96+(j+.5)*.36;
     box(b,a-.117,-4.5,.361,.221,2.2,oak);
     box(b,a-.036,-4.5,.352,.071,2.2,honey);
     box(b-.18,a-.06,-4.5,.054,.057,2.21,cedar);

   }
   plankFloor(-7,-4.96,-5.6,-3.4,Y+2.2);
   for(const z of [-5.39,-3.61])link([-4.99,Y+2.09,z],[-2.4,U-.12,z],.14,cedar,.208);
   box(-5.96,Y+1.05,-4.5,2,2.1,2.13,cedar);
   for(let i=0;i<10;i++)box(-4.94,Y+.099+i*.11,-1.48-i*.188,.072,.196+2*i*.11,3.97-i*.376,cedar);
 },'stairs');
 part('handles',()=>{
   for(let i=0;i<11;i++)railPost(-4.953,Y+(i+1)*.2,.5-(i+.5)*3.9/11);
   for(let i=0;i<7;i++)railPost(-4.96+(i+.5)*.36,Y+2.4+i*.2,-3.4);
   for(const x of [-6.79,-4.97]){
     link([x,Y-.06,.5],[x,Y+2,-3.42],.119,oak,.216);
     link([x,Y+1.06,.5],[x,Y+3.23,-3.4],.106,cedar,.109)
   }
   link([-4.96,Y+3.21,-3.4],[-2.44,U+1.01,-3.4],.116,cedar,.121);
   for(const [x,y,z] of [[-4.96,Y,.56],[-4.96,Y+2.22,-3.4],[-2.44,U,-3.4]]){
     box(x,y+.564,z,.148,1.19,.148,oak);ball(x,y+1.184,z,.135,.127,.126,honey)
   }
 },'stairs');
 part('guard',()=>{
   rail(-6.9,.53,-4.91,.53,U);rail(-4.92,.51,-4.92,-3.4,U);rail(-4.92,-3.4,-2.48,-3.4,U);
 },'loft');
 for(const s of [-1,1])part('partition'+s,()=>{
   for(const [x,z,d] of partition)if(s*x>0){
     box(x,U+1.535,z,.18,3.07,d,wall);box(x,U+.09,z,.2,.18,d,cedar);box(x,U+3,z,.243,.186,d,oak);
     for(const k of [-1,1])box(x,U+1.54,z+k*d/2,.213,3.08,.136,cedar)
   }
   box(1.32*s,U+2.845,s>0?.14:-.72,.217,.461,2.24,oak);
 },'partition');
 function rug(x,y,z,w,d,base,edge){
   box(x,y+.012,z,w,.023,d,edge);
   for(let i=0;i<3;i++)box(x,y+.025+i*.005,z,w-.09-i*.128,.005,d-.09-i*.128,[cream,edge,base][i]);
   for(const s of [-1,1])for(let j=0;j<16;j++){
     box(x+(j-7.5)*w/16,y+.012,z+s*d*.51,.052,.017,.153,wall);
     box(x+(j-7.5)*w/17,y+.042,z+s*(d/2-.276),.08,.007,.08,edge,0,PI/4)
   }
 }
 function bookcase(x,y,z,w,rows){
   box(x,y+.258*rows,z-.166,w,.493*rows,.064,oak);
   for(const s of [-1,1])box(x+s*w*.49,y+.254*rows,z,.092,rows*.5,.46,cedar);
   for(let i=0;i<=rows;i++){
     box(x,y+i*.5+.058,z,w+.08,.102,.49,i===rows?honey:cedar);
     if(i===rows)break;
     for(let j=0;j<w/.18-2;j++){
       let b=x-w*.5+.2+j*.179,h=.22+rand()*.18;
       box(b,y+.116+.5*i+h/2,z,.151,h,.302,[sage,rose,blue,wall,honey,clay][(i+j*3+(rand()*4|0))%6]);
       box(b,y+.182+.5*i,z+.154,.149,.026,.018,cream)
     }
   }
 }
 function teapot(x,y,z){
   ball(x,y+.161,z,.208,.156,.201,cream);cup(x,y+.288,z,.143,.051,honey,.8);
   ball(x,y+.345,z,.043,.044,.043,oak);
   link([x-.16,y+.128,z],[x-.324,y+.312,z],.049,cream);
   ring(x+.171,y+.184,z,.123,.026,cream)
 }
 function tea(x,y,z){
   cup(x,y+.016,z,.163,.032,cream);
   cup(x,y+.102,z,.084,.16,cream,1.27);
   cup(x,y+.181,z,.096,.012,0x97411c);
   ring(x+.107,y+.129,z,.055,.014,cream)
 }
 function bear(x,y,z,s=1){
   place(x,y,z,0,()=>{
    ball(0,.23*s,0,.215*s,.237*s,.151*s,cedar);
    ball(0,.478*s,0,.215*s,.197*s,.187*s,honey);
    for(const e of [-1,1]){
     ball(.154*s*e,.64*s,0,.091*s,.087*s,.076*s,cedar);
     ball(.099*s*e,.514*s,.159*s,.024*s,.027*s,.02*s,iron);
     ball(.207*s*e,.242*s,.046*s,.083*s,.143*s,.087*s,honey,e*.48);
     ball(.13*s*e,.096*s,.122*s,.106*s,.096*s,.134*s,honey)
    }
    ball(0,.425*s,.173*s,.097*s,.074*s,.052*s,wall);
    ball(0,.455*s,.223*s,.039*s,.028*s,.025*s,iron);
    box(0,.335*s,.052*s,.342*s,.069*s,.231*s,rose)
   })
 }
 function chair(x,y,z,a,c=0xebd1a2){
   place(x,y,z,a,()=>{
     for(const e of [-1,1]){
       box(e*.354,.249,.29,.071,.495,.072,oak);
       box(e*.354,.548,-.31,.071,1.11,.071,oak,-.008,0,-.07);
     }
     box(0,.431,0,.803,.107,.711,cedar);
     ball(0,.492,0,.41,.091,.35,c);
     for(let i=-2;i<=2;i++)box(i*.117,.793,-.331,.048,.549,.055,cedar,0,0,-.09);
     box(0,1.097,-.364,.843,.128,.096,honey);
   })
 }
 function table(x,y,z,w,d,h=.79){
   for(const s of [-1,1])for(const k of [-1,1])box(x+s*(w*.5-.148),y+h*.48,z+k*(d*.5-.12),.113,h*.96,.108,oak);
   box(x,y+h-.13,z,w-.18,.139,d-.129,cedar);
   for(let i=0;i<6;i++)box(x,y+h-.046,z+d*(i-2.5)/6,w,.092,d/6-.007,i%2?0xd59151:honey)
 }
 part('hearth',()=>{
   place(-6.54,Y,3.04,half,()=>{
     box(0,1.74,-.259,2.56,3.48,.56,stone);
     box(0,.659,.059,1.436,1.26,.11,iron);
     for(let i=0;i<9;i++){
       const n=i<4?1:4;
       if(i<4)for(const e of [-1,1])box(e*.966,.211+i*.35,.094,.575,.325,.463,i%2?stone:0xb18b67);
       else for(let j=0;j<n;j++)box((j-1.5)*.637,.211+i*.35,.039,.613,.336,.221,[stone,0xe1c8a0,0xad8560][(j+i)%3]);
     }
     box(0,1.53,.154,2.799,.184,.646,oak);box(0,1.636,.146,2.82,.072,.666,cedar);
     box(0,.088,.24,2.738,.175,.584,stone);
     for(let i=-1;i<=1;i++)link([-.536,.209,.199+i*.111],[.493,.273,.255-i*.109],.09,oak);
   });
 },'living');
 part('shelf',()=>{
   rug(-3.745,Y,3.07,4.092,3.51,0xf0bf80,0x994e3d);
   bookcase(-3.36,Y,-3.046,2.06,3);pot(-2.88,Y+1.61,-3.05,.61);
   for(let j=0;j<3;j++){
     const x=-4+j*.518;box(x,Y+2.21,-3.279,.462,.592,.048,oak);
     box(x,Y+2.21,-3.244,.382,.507,.027,j===0?mint:linen);blossom(x,Y+2.21,-3.215,.127,cream)
   }
 },'living');
 const fire=part('fire',()=>{for(let i=-3;i<=3;i++){const h=.26+rand()*.44;tuft(.01,h*.5,i*.134,.13,h*.57,.138,i%2?0xff6d22:0xffd558,0,.37*i)}},'living',false);
 fire.position.set(-6.226,Y+.244,3.04);
   function cupboards(x,z,n,size,y,h){
     for(let j=0;j<n;j++){
       const a=x+(j-(n-1)*.5)*size;
       box(a,y+h*.5,z,size-.013,h,.7,cedar);
       box(a,y+h*.51,z+.356,size-.12,h-.17,.027,honey);
       box(a,y+h*.51,z+.379,size-.212,h-.278,.025,0xd39759);
       ball(a+size*.269,y+h*.73,z+.436,.057,.054,.05,nut);
     }
   }
 part('kitchen',()=>{
   place(4.14,Y,-5.04,0,()=>{
     cupboards(0,0,7,.784,0,.94);box(0,.966,0,5.64,.128,.957,wall);
     cupboards(-1.34,-.147,3,.873,1.819,.947);box(-1.339,2.82,-.147,2.77,.162,.769,oak);
     box(-1.549,1.019,.16,1.15,.17,.72,cream);box(-1.55,1.109,.16,.99,.014,.52,blue);
     ring(-1.55,1.277,-.186,.184,.032,iron,0,half);
     box(.817,1.067,0,1.41,.091,.793,iron);
     box(.819,.539,.405,1.38,.776,.164,iron);box(.819,.471,.5,1.115,.47,.042,0x372c2b);
     box(.82,1.928,-.041,1.427,.152,.82,0x817065);box(.82,2.608,-.188,.816,1.293,.465,0xad9990);
     for(const e of [-1,1]){
       cup(.816+e*.363,1.117,0,.302,.027,0x705458);
       for(let i=0;i<2;i++)ball(.816+e*(.176+i*.313),.805,.51,.057,.064,.043,honey)
     }
     cup(.5,1.294,0,.262,.316,clay,1.177);cup(.5,1.486,0,.326,.077,terra,.8);ball(.5,1.561,0,.074,.046,.076,iron);
     for(const e of [-1,1])box(.5+e*.31,1.38,0,.173,.059,.113,iron);
     for(let i=0;i<4;i++)cup(-.773+i*.232,1.191,-.06,.099,.331,[mint,cream,honey,rose][i]);
   });
   place(6.386,Y,-3.483,-half,()=>{cupboards(0,0,3,.758,0,.947);box(0,.966,0,2.366,.124,.901,wall);teapot(.329,1.039,0)});
 },'living');
 part('island',()=>{
   place(3.26,Y,-2.55,0,()=>{
     cupboards(0,0,4,.745,0,.959);box(0,1.016,0,3.139,.153,.952,honey);
     box(-.563,1.116,0,.761,.058,.445,cedar,0,-.23);
     for(let i=0;i<4;i++)ball(-.876+i*.182,1.219,.068,.083,.093,.084,i%2?leaf:rose);
     cup(.75,1.24,0,.181,.25,cream,1.84);for(let i=-1;i<=1;i++)ball(.75+i*.145,1.378,.044,.13,.128,.108,i?terra:sage)
   });
 },'living');
 // Save the two seat spans in each existing batched mesh. Pull them
 // out only for dinner and restore the exact original floats on exit.
 const seats=[];
 function sideChair(part,x,z,s){
   const first=pos.length;
   chair(x,Y,z,-half*s);
   seats.push({part,first,s,rest:new Float32Array(pos.slice(first))})
 }
 function seatFamily(indoor,open){
   const part=indoor?'dining':'patio',offset=indoor?.383:.459;
   const pos=draws[part].geometry.attributes.position;
   for(const seat of seats){
     if(seat.part!==part)continue;
     const {first,rest,s}=seat;
     for(let i=0;i<rest.length;i+=3)pos.array[first+i]=rest[i]+(open?s*offset:0)
   }
   pos.needsUpdate=true;
   draws[part].geometry.computeBoundingSphere();
   return (indoor?1.452:1.397)+offset
 }
 part('dining',()=>{
   table(3.92,Y,1.19,2.42,1.363);
   for(const s of [-1,1]){
     sideChair('dining',3.92+1.452*s,1.19,s);
     for(let k=-1;k<=1;k++)cup(3.92+s*.67,Y+.813,1.19+k*.38,.164,.044,cream,1.15);
   }
   chair(3.92,Y,2.148,PI);chair(3.92,Y,.232,0);
   box(3.92,Y+.797,1.19,.569,.014,1.371,blue);teapot(3.92,Y+.815,1.16);
   for(const s of [-1,1])tea(3.92+s*.316,Y+.809,1.054);
 },'living');
 part('pendant',()=>{
   link([3.92,Y+3.35,1.19],[3.92,Y+2.64,1.19],.025,nut);
   cup(3.92,Y+2.58,1.19,.37,.267,terra,.37);ball(3.92,Y+2.425,1.19,.126,.129,.125,0xffda72);
 },'living');
 part('basket',()=>{
   cup(2.69,Y+.171,4.967,.282,.337,cedar,1.198);
   for(let i=0;i<4;i++)ball(2.69+.129*sin(2*i),Y+.365,4.96+.163*cos(2*i),.131,.138,.136,[blue,honey,rose,leaf][i]);
   ball(3.333,Y+.114,4.592,.133,.114,.131,rose)
 },'living');
 function bed(x,z,w,l,c){
   box(x,U+.256,z,w,.369,l,cedar);
   box(x,U+.59,z,w+.026,.329,l,cream);
   box(x,U+.803,z+l*.478,w+.23,1.321,.127,oak);
   box(x,U+.912,z+l*.47-.082,w-.064,.886,.073,honey);
   for(const s of [-1,1]){
     box(x+s*w*.5,U+.677,z+l*.48,.144,1.454,.16,oak);
     ball(x+s*w*.5,U+1.434,z+l*.48,.113,.125,.116,honey)
   }
   const n=w>2?2:1;
   for(let i=0;i<n;i++)ball(x+w/n*(i-(n-1)*.5),U+.836,z+l*.322,w*.476/n,.19,.442,cream);
   box(x,U+.79,z-l*.137,w+.064,.099,l*.635,c);
   for(const s of [-1,1])ball(x+w*.497*s,U+.58,z-l*.137,.087,.29,l*.322,c);
   box(x,U+.863,z+l*.142,w+.08,.076,.216,wall);
   box(x,U+.853,z-l*.338,w+.11,.063,.35,cream);
   for(let i=-3;i<=3;i++)box(x+i*w*.144,U+.887,z-l*.341,.033,.016,.347,c)
 }
 part('parents',()=>{
   bed(-4.42,3.658,3.08,3.246,0x89a7b5);rug(-4.36,U,1.02,3.22,1.51,0xe6bb89,blue);
   for(const s of [-1,1]){
     const x=-4.42+s*2.026;
     box(x,U+.328,4.74,.776,.656,.77,cedar);
     for(let i=0;i<2;i++){
       box(x,U+.198+i*.281,4.344,.65,.239,.053,honey);
       ball(x,U+.209+i*.281,4.3,.054,.049,.061,oak)
     }
     cup(x,U+.886,4.74,.075,.458,oak);cup(x,U+1.291,4.74,.306,.409,0xffda86,.6)
   }
   place(-6.539,U,1.55,half,()=>{
     box(0,.419,0,1.559,.839,.625,cedar);
     for(let i=0;i<3;i++){
       box(0,.166+i*.254,.313,1.407,.203,.072,honey);
       for(const e of [-1,1])ball(.457*e,.166+i*.254,.392,.051,.052,.044,oak)
     }
     ball(0,1.487,-.191,.563,.706,.079,oak);ball(0,1.487,-.146,.492,.639,.079,0xb0c9cd);pot(.456,.85,.013,.47)
   })
 },'parents');
 part('child',()=>{
   bed(2.57,4.042,1.51,2.545,0xe5a185);bookcase(4.35,U,-5.07,3.986,2);
   bear(3.218,U+1.105,-5.083,1.28);
   for(let i=0;i<10;i++){
     const x=2.27+i*.456,y=2.58+.258*((i-4.5)/4.5)**2;
     triangle([x-.226,U+y,-5.08],[x+.226,U+y,-5.08],[x,U+y-.397,-5.08],[rose,blue,mint,honey][i%4]);
     link([x-.232,U+y,-5.099],[x+.232,U+y+.021*(i-4),-5.099],.015,oak)
   }
   cup(4.792,U+.016,1.671,1.52,.031,honey,1,30);cup(4.792,U+.039,1.671,1.421,.023,linen,1,30);
   ring(4.792,U+.054,1.671,1.274,.031,cream,half);
   box(5.342,U+.276,4.684,1.463,.511,.877,cedar);box(5.342,U+.522,4.684,1.553,.089,.941,honey);
   bear(5.287,U+.562,4.643,1.136)
 },'child');
 const horse=part('horse',()=>{
   for(const s of [-1,1]){
     for(let i=-4;i<4;i++)link([s*.287,.076+i*i*.012,i*.212],[s*.287,.076+(i+1)**2*.012,(i+1)*.212],.099,oak,.081);
     for(const e of [-1,1])link([.276*s,.117,e*.526],[s*.14,.578,e*.338],.104,honey,.098)
   }
   ball(0,.544,0,.246,.207,.575,honey);box(0,.703,0,.441,.092,.488,rose);
   link([0,.528,.345],[0,1.168,.521],.145,honey);ball(0,1.114,.63,.177,.181,.31,cedar);
   for(const s of [-1,1]){
     ball(.162*s,1.164,.67,.034,.032,.031,iron);tuft(.099*s,1.285,.476,.067,.162,.08,oak)
   }
   link([-.356,.971,.483],[.356,.971,.483],.041,oak);ball(0,.428,-.543,.101,.216,.147,oak)
 },'child');
 horse.position.set(4.86,U+.06,1.69);
 const blocks=[];
 for(let i=0;i<5;i++){
   const o=part('block'+i,()=>box(0,0,0,.268,.26,.266,[terra,mint,blue,honey,rose][i]),'child');
   o.position.set(4.48+i*.416,U+1.241,-5.03);blocks.push(o)
 }
 part('stars',()=>{
   for(const s of [-1,1])chair(8.46+s*.57,U,3.67,PI,cream);
   const x=8.44,z=-1.12;
   for(let i=0;i<3;i++)link([x+.521*sin(i*2.094),U,z+.528*cos(i*2.094)],[x,U+1.196,z],.047,cedar);
   ball(x,U+1.2,z,.152,.142,.163,iron);
   place(x,U+1.33,z,-.16,()=>{
     for(const [a,b,r,c] of [[-.711,.32,.128,gold],[.3,.576,.086,nut],[-.756,-.64,.161,oak],[.549,.61,.096,gold],[-.76,-.75,.128,0x558890]])link([0,0,a],[0,0,b],r,c)
   },.37)
 },'terrace');
 part('deck',()=>{
   plankFloor(-7.1,7.1,-9.6,-5.6,Y,true);
   box(0,6.03,-7.631,14.19,.386,3.932,cedar);
   for(let i=0;i<3;i++)box(0,6.075+i*.075,-10.61+.403*i,3.28,.15*(i+1),.397,i%2?honey:cedar);
 },'deck');
 part('patio',()=>{
   table(4.43,Y,-8,2.462,1.315);
   for(const s of [-1,1]){sideChair('patio',4.43+s*1.397,-8,s);tea(4.43+s*.671,Y+.808,-8)}
   teapot(4.39,Y+.79,-8);chair(4.43,Y,-6.99,PI,mint);
   table(-3.709,Y,-7.686,1.503,.742,.472);teapot(-3.79,Y+.47,-7.67);
   for(const e of [-1,1]){
     chair(-3.77+e*.944,Y,-7.57,-e*1.97,mint);
   }
 },'deck');
 part('posts',()=>{
   for(const e of [-1,1]){
     for(const x of [1.86,6.78]){
       box(e*x,Y+1.396,-9.09,.19,2.815,.19,oak);lamp(e*x,Y+1.941,-9.311);
       if(e<0)link([e*x,Y+2.028,-9.09],[-4.32+e*(x-4.32)*.65,Y+2.815,-9.09],.114,cedar,.157)
     }
     pot(6.34*e,Y,-8.682,.817)
   }
 },'deck');
 part('oven',()=>{
   box(-6.27,Y+.468,-7.14,1.12,.95,2.287,stone);
   box(-6.27,Y+.961,-7.17,1.234,.149,2.44,wall);
   for(let i=0;i<8;i++)box(-6.404,Y+1.068+i*.188,-6.964,.939-i*.066,.174,1.369-i*.087,i%2?clay:terra);
   box(-5.969,Y+1.386,-6.962,.29,.646,.953,iron);
   for(let i=0;i<6;i++)box(-5.811,Y+1.157+i*.081,-6.964,.046,.024,.861,oak);
   box(-6.49,Y+2.52,-6.964,.515,.583,.705,stone)
 },'deck');
 part('pergola',()=>{
   for(const z of [-9.09,-5.85])box(-4.302,Y+2.857,z,5.54,.214,.234,oak);
   for(let i=0;i<12;i++){
     const x=-6.963+i*.478;
     box(x,Y+3,-7.638,.192,.209,4.119,cedar);
     for(let k=0;k<6;k++)tuft(x+.17*sin(k),Y+3.103,-9.29+.638*k,.35,.19,.323,(i+k)%3?leaf:sage,i)
   }
   for(let j=0;j<14;j++){
     const x=-6.786+j*.352,y=Y+2.77-.358*sin(PI*j/14);
     link([x,y,-9.26],[x+.352,Y+2.77-.358*sin(PI*(j+1)/14),-9.26],.015,iron);
     ball(x+.01,y-.093,-9.26,.061,.094,.061,0xffdf68)
   }
   vine(-6.79,Y,-9.25,2.987,-1);vine(-1.882,Y,-9.25,3.03,1)
 },'shade');
 part('poolDeck',()=>{
   // The terrace overlaps the cut in the original triangulated shoreline.
   function tiles(a,b,c,d){
     box((a+b)/2,5.798,(c+d)/2,b-a,.49,d-c,stone);
     let m=Math.ceil((b-a)/1.11),n=Math.ceil((d-c)/1.04);
     for(let i=0;i<m;i++)for(let j=0;j<n;j++)box(a+(b-a)*(i+.5)/m,6.05,c+(d-c)*(j+.5)/n,(b-a)/m-.017,.08,(d-c)/n-.017,[(0xe2bf95),0xeed2a9,0xf5d9ac][(i*7+j)%3])
   }
   tiles(-11.05,-8.35,-27,-9.6);tiles(-8.35,-2.1,-12.2,-9.6);
   tiles(-2.1,-.61,-27,-9.6);tiles(-.61,1.08,-20,-10.8);
   box(-5.79,1.85,-18.332,10.38,5.398,17.09,0x967454);
   for(const x of [-9.705,-1.356])box(x,2.33,-18.3,x<-5?2.67:1.493,6.49,17.323,stone);
   for(let j=0;j<10;j++)for(let i=0;i<11;i++){
     const col=[stone,0xc09b73,0xa98665,0xe3bd8b][(i+j*3)%4];
     box(-11.04,4.885-j*.524,-26.11+1.493*i+.37*(j%2),.136,.491,1.473,col);
   }
   for(let j=0;j<14;j++)for(let i=0;i<8;i++)box(-10.36+1.29*i,5.32-j*.444,-26.94,1.26,.437,.22,[stone,0xb9926b,0x9b8264,0xe0c49e][(i+j*3)%4]);
   for(const x of [-8.34,-2.111]){
     box(x,5.325,-19.477,.116,1.385,14.65,0x52aba6);
     box(x,6.088,-19.55,.32,.105,14.814,wall)
   }
   box(-5.225,4.643,-19.54,6.29,.182,14.67,0x328c97);
   for(let i=0;i<5;i++)box(-5.221,5.264-.115*i,-12.4-i*.4,6.213,1.27-.23*i,.4,i%2?0x8cccc0:0xa3dace);
   for(let j=0;j<28;j++)box(-5.238,4.746,-13.154-j*.492,6.135,.011,.022,0x58b8ba);
   for(let i=0;i<13;i++)box(-8.24+.501*i,4.747,-19.55,.024,.011,14.613,0x67c4ba);
   for(let j=0;j<2;j++){
     const z=-13.64-j*2.47,x=-9.83;
     table(x,6.09,z,1.13,1.983,.364);
     box(x,6.53,z,1.091,.147,1.288,cream);
     box(x,6.847,z+.699,1.085,.16,.878,mint,0,0,-.696);
     ball(x,7.056,z+.891,.445,.163,.16,wall)
   }
   rail(-11, -26.98,-11,-10.07,6.06,.8);rail(-11,-26.98,-8.39,-26.98,6.06,.8);
   rail(-2.08,-26.98,-.709,-26.98,6.06,.8);rail(-.709,-26.98,-.709,-20,6.06,.8);
 },'garden');
 const water=new THREE.Mesh(new THREE.PlaneGeometry(6.221,14.743,14,32),new THREE.MeshPhongMaterial({color:0x42cfd3,specular:0xffedef,shininess:38,transparent:true,opacity:.546,depthWrite:false,side:THREE.DoubleSide}));
 water.position.set(-5.225,5.98,-19.562);water.rotation.x=-half;root.add(water);
 const spill=part('spill',()=>{
   box(-5.226,3.03,-27.129,6.234,5.85,.204,0x66d7db);
   for(let i=0;i<51;i++){
     const x=-8.28+i*.122;
     box(x,3.009,-27.28,.127,5.938,.135,[0x86e1e5,0x8ed1cd,0x45aeb2,0xd4fbef][i%4]);
     ball(x,5.983,-26.99,.089,.042+.052*rand(),.391,0xcaf6ef);
     ball(x,.122,-27.41,.159,.16+.232*rand(),.359,cream)
   }
 },'garden',false);
 islandWater.villa(water.material);
 // Only the spillway gets the flowing finish. Its original material is
 // shared with the walls, furniture and garden.
 spill.material=spill.material.clone();
 islandWater.villa(spill.material,true);
 const foam=part('foam',()=>{
   for(let i=0;i<80;i++){
     box(-8+rand()*5.66,5.983,-12.34-rand()*14.34,.068+.337*rand(),.014,.021,0xc7fff0,0,rand()-.5);
     tuft(-8.29+rand()*6.12,.17,-27.5-rand()*.863,.173,.142,.206,0xc0f3e4)
   }
 },'garden',false);
 part('lawn',()=>{
   box(5.34,5.818,-14.83,8.544,.356,10.29,0x91b850);
   box(5.39,4.948,-15.53,8.531,1.354,8.869,0xa98c61);
   box(.259,5.485,-19.11,1.64,1.012,1.755,stone);
   for(let j=0;j<13;j++){
     const z=-10.69-j*.727;
     cup(1.899+.195*sin(j*2),6.006,z,.378,.032,j%2?stone:0xe1c798,1,7)
   }
   for(let j=0;j<7;j++)bouquet(2.821+j,-.01+6,-19.585,.92,4);
 },'garden');
 part('tree',()=>{
   const x=8.895,z=-12.224;
   link([x,5.94,z],[x-.14,9.97,z],.356,oak);
   for(const s of [-1,1]){
     link([x,7.924,z],[x+s*1.63,10.46,z],.178,cedar);
     link([x+s*1.48,10.22,z],[x+s*2.38,10.64,z+.25],.109,oak)
   }
   link([x-.3,9.336,z],[6.02,9.31,z],.138,oak);
 },'garden');
 part('canopy',()=>{
   const x=8.895,z=-12.224;
   for(let i=0;i<37;i++){
     const a=i*2.4,r=2.245*sqrt(i/37),xx=x+r*cos(a),zz=z+r*sin(a),yy=11.79-r*.627+rand()*.405;
     tuft(xx,yy,zz,1.115,.878,1.061,[leaf,sage,0xa7bf69,0x759953][i%4],a,a*.44);
     for(let j=0;j<8;j++){
       const b=rand()*6.28;
       tuft(xx+.88*cos(b),yy+rand()*.873-.4,zz+.936*sin(b),.298,.206,.276,[0xf6ad9d,0xfcdabe,0xf6c4b8][j%3],b)
     }
   }
 },'tree');
 const swing=part('swing',()=>{
   for(const s of [-1,1]){
     link([s*.533,0,0],[s*.533,-2.687,.184],.031,oak);
     link([s*.533,-2.017,.129],[s*.533,-2.682,-.263],.03,oak);
     box(s*.482,-2.483,-.233,.064,.56,.069,oak)
   }
   for(let i=-1;i<=1;i++)box(0,-2.719,i*.168,1.155,.108,.161,i?honey:cedar);
   for(let i=0;i<3;i++)box(0,-2.567+.153*i,-.256,1.08,.137,.075,cedar)
 },'garden');
 swing.position.set(7.05,9.311,-12.28);
 part('jetty',()=>{
   for(let j=0;j<26;j++){
     const z=-20.2-j*.4,y=5.8-.2*j;
     box(1.97,y-.11,z,2.48,.217,.396,j%2?honey:cedar);
     box(1.97,y-.032,z-.175,2.44,.064,.058,wall);
     for(const x of [.76,3.18])box(x,y+.374,z,.092,1.17,.092,oak)
   }
   for(const x of [.76,3.18]){
     link([x,6.955,-20],[x,1.755,-30.4],.079,oak);
     link([x,5.746,-20],[x,.55,-30.4],.211,oak,.24);
   }
   for(let j=0;j<23;j++)box(1.97,.695,-30.55-j*.303,2.784,.209,.291,j%3===0?honey:cedar);
   for(const x of [.65,3.29]){
     for(let j=0;j<3;j++){
       const z=-30.55-j*3.34;
       cup(x,.042,z,.164,3.868,oak);
       for(let i=0;i<3;i++)cup(x,1.639+.054*i,z,.18,.051,linen);
       if(j===2)lamp(x,2.305,z)
     }
     for(let i=0;i<10;i++)link([x,1.7-.3*sin(i*.314),-30.55-i*.334],[x,1.7-.3*sin((i+1)*.314),-30.55-(i+1)*.334],.043,honey)
   }
 },'garden');
 const skiff=part('skiff',()=>{
   const beam=i=>.98-.699*(i/7.5)**2;
   for(let i=-7;i<=7;i++){
     const a=beam(i-.5),b=beam(i+.5),w=(a+b)/2,z=i*.293;
     const length=hypot(.293,b-a)+.025,angle=Math.atan2(b-a,.293);
     const l=[-a,.191,z-.1465],r=[a,.191,z-.1465],s=[b,.191,z+.1465],t=[-b,.191,z+.1465];
     triangle(l,t,r,i%2?cedar:0xd48b50);triangle(t,s,r,i%2?cedar:0xd48b50);
     box(0,-.115,z,2*min(a,b),.578,.30,oak);
     for(const e of [-1,1]){
       box(w*e,.026,z,.155,.846,length,oak,0,angle*e);
       box(w*e,.491,z,.177,.111,length+.019,honey,0,angle*e)
     }
     if(i%4===0)box(0,.416,z,w*2,.082,.297,honey)
   }
   for(const s of [-1,1]){
     box(0,.04,s*2.166,.653,.82,.107,oak);
     box(0,.49,s*2.16,.726,.117,.13,honey)
   }

 },'garden');
 skiff.position.set(5.04,0,-35.9);
 for(const s of [-1,1]){
   const o=part('oar'+s,()=>{
     link([-.71*s,0,0],[1.079*s,0,0],.034,nut);
     link([-.71*s,0,0],[-.54*s,0,0],.046,cedar);
     box(1.236*s,0,0,.55,.074,.219,honey);
     box(1.427*s,0,0,.072,.081,.224,blue);
     ball(0,0,0,.076,.084,.076,gold)
   },'prop');
   skiff.add(o);o.position.set(.978*s,.602,0);o.rotation.set(0,s*half,0,'YXZ')
 }
 const toy=part('teddy',()=>bear(0,0,0,.735),'prop',false);
 const tray=part('tray',()=>{
   for(const s of [-1,1])for(let i=-1;i<=1;i++){
     cup(i*.69,.019,s*.335,.197,.036,cream);ball(i*.69,.07,s*.335,.145,.085,.131,i===0?terra:gold)
   }
 },'prop',false);
 const blooms=part('blooms',()=>{for(let i=-2;i<3;i++)bouquet(i*.976,6.46,6.154,.897,4)},'garden');
 const glow=part('light',()=>{for(const x of [-1.85,1.85])ball(x,8.44,6.021,.068,.151,.064,0xffce62)},'all',false);
 const warm=new THREE.MeshBasicMaterial({color:0xffc75e});glow.material=warm;
 fire.material=new THREE.MeshBasicMaterial({vertexColors:true});
 // Low groundcover flanks the stepping stones. Leave the centre and station approach clear.
 part('border',()=>{
   const petals=[0xffad8c,0xeadffc,0xffcf94,0xf98685,0xcaa7de,cream];
   function clump(x,y,z,r,k){
     tuft(x,y+.057,z,r*1.13,.116,r*.97,0x708c45);
     for(let i=0;i<4;i++){
       const u=1.57*i+rand(),a=x+.62*r*cos(u),b=z+.61*r*sin(u);
       tuft(a,y+.083,b,r*.48,.165,r*.42,i%2?sage:leaf,cos(u)*.65);
       const h=y+.172+rand()*.128;
       tuft(a,h,b,.073,.065,.078,petals[(k+(i===0?2:0))%6]);
       if(k%3===1)tuft(a,h+.073,b,.052,.092,.056,0xd4b9f0);
     }
   }
   for(const side of [-1,1]){
     for(let i=0;i<11;i++){
       const z=8.997+i*.44,x=side*(1.89+.21*cos(i*.56)+.04*i);
       clump(x,6.003,z,.33+.11*rand(),i>>1);
       if(i%2===0)tuft(x-side*.36,6.033,z,.153,.108,.264,0xc9b496)
     }
     for(let i=0;i<10;i++)clump(side*(2.46+i*.442),6.002,7.32+.21*sin(i*1.5),.423,2+i%4);
   }
   for(let i=0;i<12;i++)clump(-7.87+i*.438,6.087,-10.067-.079*cos(i),.337,i%6);
   for(let i=0;i<9;i++)clump(8.996,6.009,-14.46-i*.52,.354,1+i%4);
   // Extend the existing garden batch without changing the colour sequence
   // of the house. The stones sit flush with the path outside the porch.
   const savedSeed=seed,{stones,station}=Villa;
   for(let i=1;i<stones.length;i++){
     const a=stones[i-1],b=stones[i],x=(a.x+b.x)/2,z=(a.y+b.y)/2;
     const yaw=Math.atan2(a.y-b.y,b.x-a.x)+.17*sin(i*2.3);
     add(cyl(7+i%3,.94),x,treeGround(X+x,Z+z)-.012,z,.411+.023*sin(i),.076,
       .474+.028*cos(i*3),[0xdec6a6,0xe8ceab,0xe6c8a0][i%3],0,yaw);
   }
   for(let i=0;i<17;i++){
     const u=(i-8)*.422,v=-2.06-.17*cos(i*1.4);
     const x=station.x+u*station.co+v*station.si,z=station.z-u*station.si+v*station.co;
     clump(x-X,treeGround(x,z),z-Z,.34+.078*rand(),[1,4,5,3,1][i%5]);
   }
   seed=savedSeed;
 },'garden',false);
 // The stairwell is open through the lower ceiling. Use the same
 // materials and grain as the joinery, with no additional lights.
 const ceilings=part('ceilings',()=>{
   function panel(l,r,front,back,y,beams){
     const w=r-l,d=back-front,c=(front+back)*.5;
     box((l+r)/2,y,c,w,.058,d,0xffedcf);
     for(const x of [l+.065,r-.065,...beams]){
       box(x,y-.077,c,.148,.115,d,cedar);
       box(x,y-.14,c,.096,.017,d,honey)
     }
     for(const z of [front+.06,back-.06])box((l+r)/2,y-.06,z,w,.084,.12,oak)
   }
   panel(-2.44,7,-5.6,5.6,U-.255,[.67,3.95]);
   panel(-4.96,-2.44,-3.4,5.6,U-.255,[]);
   panel(-7,-4.96,.5,5.6,U-.255,[]);
   panel(-7,7,-5.6,5.6,U+3.135,[-4.38,-1.32,1.32,4.38]);
 },'ceiling',false);
 // Warm bounce from the plaster without another light or shadow map.
 ceilings.material=material.clone();
 ceilings.material.emissiveMap=null;
 ceilings.material.emissive.setHex(0xffcc8e);
 ceilings.material.emissiveIntensity=.23;
 // Reuse one canvas for the whole estate. Static transforms are never baked
 // into the scene, so the sky, family rigs and late sector reloads stay live.
 return {root,draws,doors,seatFamily,sections,polys,water,blocks,horse,fire,foam,swing,spill,skiff,toy,tray,blooms};
}
