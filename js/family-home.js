'use strict';
const islandFamily=(()=>{
 const {sin,cos,atan2,PI,hypot,abs,min,max}=Math;
 const names={dad:'爸爸',mom:'媽媽',pup:'法鬥'},icons={dad:'👨🏻',mom:'👩🏻',pup:'🐶'},ids=Object.keys(names);
 const storageKey='island-family-v1',by=id=>document.getElementById('family-'+id);
 const dock=by('dock'),panel=by('panel'),invite=by('invite'),toggle=by('toggle');
 panel.hidden=invite.hidden=dock.hidden=true;
 const X=INTERIOR_X,Z=INTERIOR_Z,Y=INTERIOR_Y;
 let follow='',meals=0,games=0,clock=0,callAt=96,callEnd=0,activity='',since=0,focus=false;
 let yard,room,table,kennel,ball,flags,portrait,flowers,can,wasInside=false;
 const zones=[],family={},prev=new THREE.Vector3(),clamp=THREE.MathUtils.clamp;
 const spot=(x,z,y=6)=>({x,z,y}),box=(x,z,w,d)=>({x,z,w,d,c:1,t:0});
 const angle=r=>atan2(sin(r),cos(r));
 function reserved(rect,inside){return zones.some(e=>e.inside===inside&&overlaps57(rect,e.rect))}
 try{
   const v=JSON.parse(trialStorage.getItem(storageKey));
   if(v){if(ids.includes(v.follow))follow=v.follow;meals=clamp(v.meals|0,0,9999);games=clamp(v.games|0,0,9999)}
 }catch(_){}
 function remember(write=true){
   if(write)try{trialStorage.setItem(storageKey,JSON.stringify({follow,meals,games}))}catch(_){}
   if(flags){flags.visible=games>0;flowers.visible=meals+games>=3}
   if(portrait)portrait.visible=meals>0;
   by('next').hidden=!follow;
   if(follow)by('next').title='換'+names[ids[(ids.indexOf(follow)+1)%3]]+'同行';
   toggle.setAttribute('aria-label',follow?names[follow]+'同行，展開家人選單':'展開家人選單');
   by('label').textContent=names[follow]||'家人';by('icon').textContent=icons[follow]||'🏡';
   for(const id of ids)by(id).setAttribute('aria-pressed',String(id===follow));
   by('note').textContent=(follow?'再點'+names[follow]+'就會回家':'選一位同行，隨時能換')+' · 共餐 '+meals+'／玩球 '+games;
 }
 function solid(x,z,hx,hz,h){
   colliders.push({type:'box',tag:'family',x,z,hx,hz,rot:0,minY:5.97,maxY:6+h,solidCam:true});
 }
 // Make each small furniture ensemble a single indexed draw, with local coordinates.
 const oak=0x9c5839,maple=0xe2a65d,cream=0xffeac0,red=0xde6150,blue=0x5fa2ae,green=0x589762;
 function prop(parent,name,x,y,z,draw){
   const unit=new THREE.BoxGeometry(1,1,1);
   const mesh=villagePart614('family-'+name,(b,turn,add)=>{
     function plank(c,x,y,z,w,h,d,roll=0,yaw=0){add(unit,c,x,y,z,w,h,d,roll,yaw)}
     function blossom(x,y,z,c){
       b(green,x-.037,y-.06,z,.09,.036,.04,-.33);
       for(let k=0;k<5;k++)b(c,x+.06*sin(k*1.257),y+.06*cos(k*1.257),z,.049,.052,.035);
       b(0xffba35,x,y,z+.023,.047,.047,.033);
     }
     function dish(x,y,z,c,water=false){
       turn(c,[[.176,y],[.182,y+.014],[.159,y+.114],[.146,y+.124],[.132,y+.115],[.117,y+.044],[0,y+.044]],1,x,z);
       b(water?0x78cfe7:0xac602b,x,y+.091,z,.14,.012,.14);
       if(!water)for(let k=0;k<12;k++)b(k%2?0xbc632e:0xefad55,x+.087*cos(k*2.4),y+.115,z+.086*sin(k*2.4),.026,.023,.027);
       b(cream,x,y+.066,z+.161,.065,.023,.009);
     }
     function pillow(x,z,c){
       b(c,x,.056,z,.56,.085,.555);
       turn(c,[[.44,.078],[.467,.136],[.526,.157],[.562,.133],[.585,.051],[.529,.011]],1,x,z);
       b(cream,x,.116,z,.458,.046,.456);
     }
     draw(b,turn,plank,blossom,dish,pillow,add);
   });
   unit.dispose();parent.add(mesh);mesh.position.set(x,y,z);mesh.receiveShadow=true;
   return mesh;
 }
 function findSpace(inside,candidates,w,d){
   const occupied=(inside?indoorBuilds:placedBuilds).map(rect57);
   for(const [x,z] of candidates){
     const rect=box(x,z,w,d);
     if(!occupied.some(o=>overlaps57(o,rect))&&!reserved(rect,inside)){
       zones.push({inside,rect});return spot(x,z,inside?Y:6);
     }
   }
   return null;
 }
 function footprints(x,z){
   return [box(x,z,1.76,1.49),box(x+2.98,z-.66,1.34,1.44),box(x-3.02,z-.33,.97,.84),box(x+.21,z+2.29,2.61,1.15)];
 }
 function makeHome(){
   const sites=[[-92.7,82.1],[-94,87],[-89,91],[-97,80.5],[-97,91],[-90,94.5]];
   for(let z=80.5;z<97;z+=.8)for(let x=-99;x<-87;x+=.8)
     if(hypot(abs(x+88)+4.8,abs(z-86)+3.4)<20.2)sites.push([x,z]);
   let land=findSpace(false,sites,4.8,3.35);
   // With a densely furnished lawn, also test the individual outlines and the
   // grass on the seaward side. Keep older saves intact, including the path.
   if(!land){
     const old=placedBuilds.map(rect57);
     for(let z=78;!land&&z<101;z+=.45)for(let x=-102;x<=-84;x+=.45){
       if(hypot(abs(x+88)+4.8,abs(z-86)+3.35)>20||z<85&&x>-89)continue;
       const areas=footprints(x-.55,z-1);
       if(!areas.some(r=>old.some(b=>overlaps57(r,b)))){land=spot(x,z);break}
     }
   }else zones.pop();
   if(!land)return;
   // Only reserve the actual footprints and the throwing lane for future builds.
   const x=land.x-.55,z=land.z-1;
   table=spot(x,z);kennel=spot(x+3.49,z-1.29);
   for(const rect of footprints(x,z))
     zones.push({inside:false,rect});
   yard=new THREE.Group();yard.position.set(x,6,z);scene.add(yard);
   solid(x,z,.73,.49,.416);
   solid(kennel.x,kennel.z,.69,.545,1.19);
   solid(x-3.04,z-.67,.82,.29,.43);
   prop(yard,'picnic',0,0,0,(b,r,p,f,dish)=>{
     p(0xc56951,0,.009,0,3.38,.014,2.69);
     p(0xf1a570,0,.019,0,3.26,.009,2.57);
     for(const s of [-1,1]){
       for(let i=0;i<19;i++)p(cream,s*1.717,.012,.139*(i-9),.08,.016,.05);
       for(const k of [1,1.056]){
         p(cream,s*1.464*k,.025,0,.026,.006,2.56);p(cream,0,.025,s*1.146*k,3.25,.006,.026);
       }
       for(const q of [-1,1])p(oak,.56*s,.186,.326*q,.109,.372,.105,-.09*s);
       p(maple,.559*s,.307,0,.12,.102,.932);
     }
     for(let i=-3;i<=3;i++)p(i%2?0xf1b766:0xdb9955,.208*i,.378,0,.204,.076,.998);
     p(0xffffdc,0,.42,0,.391,.01,1.01);
     for(const a of [-.168,.168])p(red,a,.426,0,.02,.006,1.01);
     for(const [x,z,c] of [[-.466,0,blue],[.466,0,red],[0,-.284,0xe2963e]]){
       r(cream,[[0,.426],[.114,.426],[.18,.456],[.18,.466],[.15,.466],[.11,.445],[0,.445]],1,x,z);
       b(0xfffbd9,x,.465,z,.106,.062,.096);
       b(0xe48133,x+.049,.501,z,.067,.035,.066);
       b(green,x-.07,.495,z-.01,.055,.04,.05);
       r(c,[[0,.43],[.052,.43],[.068,.555],[.058,.565],[.049,.505],[0,.505]],1,x+(x<0?-.104:.102),z+.25);
     }
     r(0xffb742,[[0,.43],[.06,.43],[.099,.523],[.045,.61],[.049,.64]],1,0,.253);
     f(0,.717,.253,cream);
     dish(1.17,.023,1.05,blue);
     for(const [dx,dz,c] of [[-1.17,0,blue],[1.17,0,red],[0,-1,0xf5ae43]]){
       b(c,dx,.033,dz,.422,.056,.39);b(cream,dx,.066,dz,.346,.032,.323);
     }
   });
   prop(yard,'doghouse',3.49,0,-1.29,(b,r,p,f,dish,pillow)=>{
     p(oak,0,.062,0,1.43,.124,1.12);
     p(0x884d36,0,.45,-.478,1.31,.77,.069);
     for(const s of [-1,1]){
       for(let i=0;i<7;i++)p(i%2?0xf9c67e:0xe4a461,.615*s,.454,i*.145-.435,.113,.774,.141);
       for(let i=0;i<3;i++)p(i===1?0xe2ab68:maple,(.355+i*.12)*s,.415,.483,.118,.665,.094);
       p(cream,.313*s,.314,.54,.064,.449,.058);
       for(let i=0;i<7;i++){
         const a=(i+.5)*PI/14;
         p(cream,.313*cos(a)*s,.525+.26*sin(a),.544,.084,.078,.06,a*s);
       }
       for(let i=0;i<5;i++)p(i%2?0xb64535:0xc94d3a,.167*(i+.51)*s,1.23-(i+.51)*.093,0,.21,.101,1.42,-s*.511);
       p(cream,.418*s,.963,.718,.985,.073,.07,-s*.511);
       p(0x8c462b,.774*s,.744,0,.079,.094,1.465);
     }
     for(let i=0;i<6;i++)p(i%2?0xffcb7d:maple,0,.752+i*.071,.47,1.29-i*.206,.073,.094);
     b(red,0,.946,.586,.098,.071,.023);
     for(let k=-1;k<=1;k++)b(red,k*.091,1.05-.034*abs(k),.58,.035,.043,.025,-k*.5);
     pillow(0,1.244,0xdb6954);dish(-.951,0,1.31,red);dish(-1.37,0,1.31,blue,true);
   });
   prop(yard,'herbs',-3.04,0,-.67,(b,r,p,f)=>{
     for(let i=0;i<3;i++)p(i===2?maple:oak,0,.09+i*.139,0,1.638,.132,.555);
     for(const s of [-1,1])p(maple,.68*s,.242,.272,.104,.483,.061);
     for(let k=-3;k<=3;k++){
       b(green,.222*k,.449,0,.15,.162,.2);
       f(.222*k,.57+.077*sin(2*k),.137,[0xffcf38,0xff9074,0xfdf6c5][(k+3)%3]);
     }
   });
   flowers=prop(yard,'daisies',3.49,0,-1.29,(b,r,p,f)=>{
     for(let k=0;k<6;k++)f(.801+.118*sin(k*4),.16+.245*sin(k),k*.22,cream);
   });
   flags=prop(yard,'party',3.49,0,-1.29,(b,r,p,f,d,h,add)=>{
     const flag=new THREE.ConeGeometry(.09,.167,3);
     for(const s of [-1,1])p(oak,s*.75,.87,-.48,.043,1.74,.043);
     for(let k=-4;k<=4;k++){
       const y=1.55+.009*k*k;
       p(maple,k*.165,y,-.48,.182,.019,.024,k*.105);
       add(flag,[red,blue,0xfccc51][(k+6)%3],k*.165,y-.083,-.48,1,1,.35,PI);
     }
   });
   ball=prop(yard,'ball',2.49,.138,1.42,(b,r)=>{
     b(red,0,0,0,.14,.14,.14);
     r(cream,[[.131,-.054],[.142,-.01],[.142,.01],[.131,.054]]);
     b(blue,0,.103,0,.096,.044,.096);
   });
 }
 function makeRoom(){
   const opts=[[X+4.8,Z+2.8],[X-4.8,Z+2.8],[X+4,Z-3.7],[X-4,Z-3.7]];
   for(let i=-5;i<=5;i++)for(let k=-4;k<=4;k++)if(abs(i)>2)opts.push([X+i,Z+k]);
   const mat=findSpace(true,opts,1.1,.81);
   room=new THREE.Group();room.position.set(X,Y,Z);scene.add(room);
   if(mat)prop(room,'bed',mat.x-X,0,mat.z-Z,(b,r,p,f,dish,pillow)=>{
     pillow(.25,0,blue);dish(-.57,0,.24,red);dish(-.57,0,-.24,blue,true);
   });
   portrait=prop(room,'portrait',-5.79,2.64,-5.829,(b,r,p,f)=>{
     p(oak,0,0,0,2.09,1.23,.071);p(maple,0,0,.04,2,1.16,.03);p(0x98ccd3,0,0,.066,1.88,1.06,.029);
   });
   // Keep the small relief visible while the photo loads or if the file is unavailable.
   const relief=prop(portrait,'keepsake',0,0,.082,(b,r,p)=>{
     b(0xffd765,.52,.29,.01,.172,.172,.008);p(0x4f8e98,0,-.327,.005,1.86,.36,.01);
     for(const [x,y,c] of [[-.53,.134,blue],[.373,.134,0x635069],[-.103,-.104,0x668cc2],[.679,-.177,cream]]){
       const dog=x>.61;
       b(c,x,y-.216,.028,.203,.133,.02);
       b(dog?cream:0x482f22,x,y+.04,.05,.181,.198,.023);b(dog?cream:0xffb082,x,y,.067,.157,.136,.02);
       for(const s of [-1,1]){
         b(0x482825,x+.071*s,y,.095,.02,.026,.011);
         if(dog)b(cream,x+.11*s,y+.21,.075,.052,.089,.014,-s*.31);
       }
     }
   });
   // The group portrait is a still rendered with the four game rigs.
   // Only a household that has unlocked this frame needs the texture.
   portrait.onBeforeRender=()=>{
     portrait.onBeforeRender=()=>{};
     new THREE.TextureLoader().load('./family-portrait-623.webp',texture=>{
       const print=new THREE.Mesh(new THREE.PlaneGeometry(1.879,1.057),
         new THREE.MeshBasicMaterial({map:texture,toneMapped:false}));
       print.name='family-photo';print.position.z=.085;
       portrait.remove(relief);relief.geometry.dispose();portrait.add(print);
     },undefined,()=>{ /* The relief is already in the frame. */ });
   };
   return mat;
 }
 let bed;
 function create(){
   makeHome();bed=makeRoom();
   for(const [i,id] of ids.entries()){
     const a=family[id]=familyArt.make(id);
     a.mesh.visible=false;scene.add(a.mesh);
     // Use the traveller's existing soft contact texture rather than another light.
     const shade=new THREE.Mesh(new THREE.PlaneGeometry(1.34,id==='pup'?1.73:1.34),playerShadow.material.clone());
     shade.material.opacity=.51;shade.position.y=.014;shade.rotation.x=-PI/2;
     a.mesh.add(shade);a.shade=shade;a.offset=i*5.37;a.idx=0;a.wait=0;a.mode='idle';
   }
   can=prop(family.mom.j.hand1,'watering',.04,-.161,.108,(b,r,p,f,d,h,add)=>{
     r(blue,[[0,-.084],[.123,-.08],[.125,.09],[.111,.112],[0,.112]]);
     add(new THREE.TorusGeometry(.087,.014,6,16),maple,0,.13,0,1,1,1,0,PI/2);
     add(new THREE.CylinderGeometry(.026,.039,.217,12),blue,0,.035,.18,1,1,1,0,0,.98);
     b(maple,0,.093,.277,.049,.046,.042);
   });
   for(const a of [family.dad,family.mom]){
     a.spoon=prop(a.j['hand-1'],'spoon',.008,-.038,.05,(b,r,p)=>{
       p(oak,0,0,.034,.017,.016,.167);
       b(cream,0,0,.144,.041,.014,.056);
       b(0xffc565,0,.012,.15,.028,.014,.031);
     });
     a.spoon.visible=false;
   }
   can.visible=false;remember(false);prev.copy(state.pos);
 }
 function close(){
   panel.hidden=true;toggle.setAttribute('aria-expanded','false');
 }
 function blocked(){return !state.started||state.buildMode||state.cinematicTimer>0||isVistaBarBlockedByUI()}
 function vehicle(){return state.ferrisRiding||state.sailing||state.trainRiding||state.balloonRiding}
 function safe(){return !blocked()&&!vehicle()&&!state.inWater&&state.grounded&&!state.gliding&&state.fishingPhase==='idle'&&!state.sittingSpot}
 function dismiss(){invite.hidden=true;callEnd=0;callAt=clock+480}
 function finish(done){
   if(!activity)return;
   if(done){
     let msg;
     if(activity==='meal'){
       meals++;msg=meals===1?'第一張全家福，掛在客廳裡了':'爸爸收好碗筷，媽媽替你擦了擦嘴角。';
     }else{
       games++;msg=games===1?'狗屋掛上了慶祝第一次接球的小彩旗':'法鬥把球推回妳腳邊，搖了搖短尾巴。';
     }
     if(games+meals===3)msg='狗屋旁也開滿了小雛菊！';
     remember();showToast(msg,2900);audio.playShardCollect(4);
   }
   for(const a of Object.values(family)){a.trip='';a.path=null;a.wait=0}
   if(ball)ball.position.set(2.49,.138,1.42);
   activity='';focus=false;
 }
 function choose(id){
   close();
   if(blocked())return;
   finish(false);follow=id===follow?'':id;
   remember();
   showToast(!follow?names[id]+'先回家了':vehicle()||state.inWater||state.gliding?names[follow]+'會在落地後跟上':names[follow]+'來陪妳探險了',2150);
 }
 function gather(key){
   close();dismiss();
   if(!safe()){showToast('先停下來，站穩後再一起回家吧！',2000);return}
   if(!yard){makeHome();if(yard){contactGrid7.refresh();remember(false)}}
   if(!yard){showToast('私宅前的家具太滿了，先在草坪留一塊空地吧。');return}
   finish(false);state.emote=null;state.emoteTimer=0;
   const meal=key==='meal',x=table.x,z=table.z+(meal?-1.035:1.52);
   teleportToSpot('海景私宅',x,z,6,'hometerrace');
   if(hypot(state.pos.x-x,state.pos.z-z)>.18){showToast('餐桌旁有東西擋住了，稍後再試一次。');return}
   activity=key;since=clock;focus=meal;state.facing=0;state.camYaw=0;state.camPitch=meal?.28:.32;
   state._smoothCamTarget=null;
   if(meal)state.camDist=5.55;
   showToast(meal?'開飯囉！今天最喜歡島上的哪個地方？':'把球丟出去，等牠叼回來！',2000);
 }
 toggle.addEventListener('click',e=>{
   e.stopPropagation?.();if(blocked())return;
   closeMenuDropdown();closeVistaPanel();if(!invite.hidden)dismiss();
   panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));
 });
 document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!dock.contains(e.target))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 by('next').addEventListener('click',()=>choose(ids[(ids.indexOf(follow)+1)%3]));
 by('x').addEventListener('click',close);
 for(const id of ids)by(id).addEventListener('click',()=>choose(id));
 for(const id of ['meal','yes','ball'])by(id).addEventListener('click',()=>gather(id==='ball'?'ball':'meal'));
 by('later').addEventListener('click',dismiss);
 function avoid(inside){
   // Give the player priority. A passing family member sidesteps a resting one.
   for(let n=0;n<ids.length;n++){
     const a=family[ids[n]];
     if(!a.mesh.visible)continue;
     const p=a.mesh.position;
     for(let k=-1;k<n;k++){
       const b=k<0?null:family[ids[k]];
       if(b&&!b.mesh.visible)continue;
       const q=b?b.mesh.position:state.pos;
       if(abs(p.y-q.y)>.82)continue;
       const dx=p.x-q.x,dz=p.z-q.z;
       if(abs(dx)>.81||abs(dz)>.81)continue;
       const distance=hypot(dx,dz),pad=(b?.id==='pup'||a.id==='pup') ? .745 : .695;
       if(distance>=pad)continue;
       const mx=distance>.001?dx/distance:1,mz=distance>.001?dz/distance:0;
       const move=(actor,s)=>{
         const v=actor.mesh.position;
         collectContacts7(v,inside,1.68);
         const x=v.x+mx*s,z=v.z+mz*s;
         if(!free(x,z,inside,v.y))return false;
         if(actor.trip==='follow'&&!inside){
           const y=getWalkableHeight(x,z,v.y,true);
           if(y<=WATER_LEVEL+.07||abs(y-v.y)>.41)return false;
           v.y=y;
         }
         v.x=x;v.z=z;return true;
       };
       const delta=pad-distance;
       if(b&&a.mode!=='walk'&&a.mode!=='run'&&move(b,-delta))continue;
       if(!move(a,delta)&&b)move(b,-delta);
     }
   }
 }
 function hud(){
   const hide=blocked();
   if(dock.hidden!==hide)dock.hidden=hide;
   if(hide&&!panel.hidden)close();
   if(!yard)return;
   if(callEnd&&(clock>=callEnd||hide||!safe()||!panel.hidden||menuDropdownEl.classList.contains('open')||vistaPanel.classList.contains('open')))dismiss();
   if(!callEnd&&!activity&&clock>=callAt&&safe()&&panel.hidden&&!menuDropdownEl.classList.contains('open')&&!vistaPanel.classList.contains('open')){
     by('call').textContent=meals%2?'爸爸喊妳吃飯囉！':'媽媽喊妳吃飯囉！';
     invite.hidden=false;callEnd=clock+18;
   }
 }
 // Only plan a path when changing chores. Try the direct segment first.
 function free(x,z,inside,y=inside?Y:6){
   if(inside&&(abs(x-X)>6.37||abs(z-Z)>5.34))return false;
   for(const c of contacts7)if(y+.08<c.maxY&&y+1.65>c.minY&&overlapsFoot7(x,z,c,.357))return false;
   return true;
 }
 function clearLine(ax,az,x,z,inside){
   const n=Math.ceil(hypot(x-ax,z-az)/.24);
   for(let i=1;i<=n;i++)if(!free(ax+(x-ax)*i/n,az+(z-az)*i/n,inside))return false;
   return true;
 }
 function route(p,x,z,inside){
   collectContacts7(p,inside,24);
   if(!free(x,z,inside))return [];
   if(clearLine(p.x,p.z,x,z,inside))return [{x,z}];
   const queue=[{x:p.x,z:p.z,i:0,k:0}],seen=new Set([0]);
   for(let n=0;n<queue.length&&n<1650;n++){
     const v=queue[n];
     if(hypot(x-v.x,z-v.z)<1.1&&clearLine(v.x,v.z,x,z,inside)){
       let dest={x,z};const path=[dest];
       for(let step=v;step.prev;step=step.prev){
         if(!clearLine(step.prev.x,step.prev.z,dest.x,dest.z,inside)){dest=step;path.unshift(step)}
       }
       return path;
     }
     for(let a=0;a<4;a++){
       const i=v.i+[1,-1,0,0][a],k=v.k+[0,0,1,-1][a],key=i*256+k;
       if(seen.has(key))continue;seen.add(key);
       const nx=p.x+i*.41,nz=p.z+k*.41;
       if(!inside&&hypot(nx+88,nz-86)>18)continue;
       if(free(nx,nz,inside))queue.push({x:nx,z:nz,i,k,prev:v});
     }
   }
   return [];
 }
 function plan(id,inside){
   const x=table?.x||-92,z=table?.z||81;
   if(inside){
     const u=bed?.x||X+3,v=bed?.z||Z-3;
     if(id==='pup')return [[u+.25,v,0,'sleep',12],[X+1.3,Z+2.3,-1.3,'sit',6],[u-.57,v-.28,0,'eat',6],[X-2,Z,.6,'sniff',7],[X+.52,Z+4.91,0,'door',5]];
     if(id==='dad')return [[X-2,Z+1.5,1,'wave',4],[X-3.1,Z-2,PI,'work',8],[X-.57,Z+4.89,0,'door',6],[X+.6,Z-.8,-.8,'dance',5]];
     return [[X+2,Z-.8,-1,'work',7],[X+2.6,Z+1.8,2,'wave',5],[X-1.3,Z-.4,1.3,'play',6],[X+.6,Z+4.9,0,'door',7]];
   }
   const door=window.__homeCottageDoor||{exitX:-93.16,exitZ:75.03};
   if(id==='pup')return [[x+3.49,z-.046,0,'sleep',12],[x+2.54,z+.55,PI,'eat',5],[x+2.48,z+2.01,PI,'play',5],[x+.42,z+2.47,-.59,'sit',6],[door.exitX+.27,door.exitZ+.26,PI,'door',6],[x+2.1,z-.59,0,'sniff',4]];
   if(id==='dad')return [[x-1.21,z+.85,.68,'wave',4],[x+1.21,z+1.84,1.94,'play',6],[x+2.27,z-.72,.45,'work',6],[door.exitX-.28,door.exitZ+.2,PI,'door',7],[x-.1,z+1.09,PI,'work',6],[x-2,z+1.51,.55,'dance',4]];
   return [[x-2.92,z+.08,PI,'water',8],[door.exitX+.27,door.exitZ+.32,PI,'door',6],[x+.85,z-1.1,-.7,'wave',5],[x-.94,z+.32,1.85,'work',7],[x-2.12,z+1.64,.25,'wave',4]];
 }
 function place(a,x,y,z,yaw){
   const o=a.mesh;o.position.set(x,y,z);o.rotation.y=yaw;o.visible=true;
 }
 function turn(a,yaw,dt){a.mesh.rotation.y+=angle(yaw-a.mesh.rotation.y)*(1-Math.exp(-dt*10))}
 function walk(a,x,z,speed,dt){
   const p=a.mesh.position,dx=x-p.x,dz=z-p.z,len=hypot(dx,dz);
   if(len<.001)return 0;
   const yaw=atan2(dx,dz);turn(a,yaw,dt);
   const d=min(len,dt*speed*max(.14,cos(yaw-a.mesh.rotation.y)));
   p.x+=dx*d/len;p.z+=dz*d/len;return d;
 }
 function chores(a,t,dt,inside){
   const p=a.mesh.position,person=a.id!=='pup',trip=inside?'inside':'outside',floor=inside?Y:6;
   if(a.trip!==trip){
     // Rotate chores on subsequent visits, even when the yard was out of range.
     const first=a.lastVisit==null||a.lastVisit!==trip?0:(a.idx+1+Math.floor((clock-(a.lastSeen||0))/16));
     a.lastVisit=trip;
     a.trip=trip;a.tasks=plan(a.id,inside);a.idx=0;a.path=null;a.wait=0;a.greet=0;
     collectContacts7(state.pos,inside,32);
     for(let n=0;n<a.tasks.length;n++){
       const k=(n+first)%a.tasks.length;
       const [x,z,yaw]=a.tasks[k];
       if(free(x,z,inside)&&hypot(x-state.pos.x,z-state.pos.z)>.8){
         place(a,x,floor,z,yaw);a.idx=k;break;
       }
     }
   }
   a.lastSeen=clock;
   const [x,z,facing,task,pause]=a.tasks[a.idx];
   const dx=state.pos.x-p.x,dz=state.pos.z-p.z,d=hypot(dx,dz),yaw=atan2(dx,dz);
   const reset=()=>{a.idx=(a.idx+1)%a.tasks.length;a.path=null;a.wait=0;a.mesh.visible=true};
   let step=0,mode='idle',look=0,base=floor;
   if(d>3.85)a.greet=0;
   // Yield before reaching a person rather than crossing their feet.
   if(a.wait>0&&hypot(x-p.x,z-p.z)>.22){reset();return}
   if(person&&d<2.62&&!a.greet&&task!=='door'){a.greet=clock+2.55}
   if(person&&a.greet>clock){
     mode=d<1.23?'hug':'wave';turn(a,yaw,dt);
   }else if(hypot(x-p.x,z-p.z)>.035){
     const count=(inside?indoorBuilds:placedBuilds).length;
     if(!a.path||count!==a.count){
       a.count=count;a.path=route(p,x,z,inside);
       if(!a.path.length){reset();return}
     }
     const target=a.path[0];
     if(target){
       step=walk(a,target.x,target.z,person?1.36:2.23,dt);
       if(hypot(target.x-p.x,target.z-p.z)<.037){a.path.shift();if(!a.path.length)a.path=null}
       mode=person?'walk':'run';
     }
   }else{
     turn(a,facing,dt);
     a.wait+=dt;mode=task;
     if(task==='play'&&!person&&ball&&!inside){
       ball.position.z=1.42-.13*sin(5*a.wait);
       ball.rotation.x=-sin(5*a.wait);
     }
     if(task==='door'){a.mesh.visible=a.wait<.29||a.wait>pause-.55;mode='idle'}
     if(task==='sleep'&&(inside?bed:kennel)){base+=.153;if(d<1.2)mode='sit'}
     if(task==='sit'||task==='wave')look=clamp(angle(yaw-a.mesh.rotation.y),-.58,.58);
     if(a.wait>=pause)reset();
   }
   p.y+=(base-p.y)*min(1,dt*13);
   a.mode=mode;familyMotion.pose(a,mode,t+a.offset,dt,step,look);
 }
 // Follow the traveller's actual turns, including narrow paths over water.
 const trail=[];
 function join(a,inside){
   const p=state.pos,dir=state.facing;
   collectContacts7(p,inside,4.5);
   for(let k=0;k<18;k++){
     const r=k<10?1.47:.89,theta=dir+PI-.77+k*2.4,x=p.x+sin(theta)*r,z=p.z+cos(theta)*r;
     const y=getWalkableHeight(x,z,p.y,true);
     if(!inside&&(y<=WATER_LEVEL+.08||abs(y-p.y)>.89)||!free(x,z,inside,y))continue;
     place(a,x,y,z,dir);a.trip='follow';a.wait=0;a.stuck=0;trail.length=0;return true;
   }
   return false;
 }
 function accompany(a,t,dt,inside){
   const p=state.pos,v=a.mesh.position,dist=hypot(p.x-v.x,p.z-v.z);
   if(vehicle()||state.inWater||state.gliding){a.trip='waiting';a.mesh.visible=false;return}
   if(a.trip!=='follow'||dist>8.5||abs(v.y-p.y)>3.3||a.stuck>.75){
     if(!state.grounded||!join(a,inside)){a.mesh.visible=false;a.trip='waiting';return}
   }
   let d=0;
   const last=trail[trail.length-1];
   if(state.grounded&&(!last||hypot(p.x-last.x,p.z-last.z)>.27)){
     trail.push(spot(p.x,p.z,p.y));if(trail.length>32)trail.shift();
   }
   if(dist>1.47&&trail.length){
     collectContacts7(v,inside,3);
     while(trail.length>1&&hypot(trail[0].x-v.x,trail[0].z-v.z)<.3)trail.shift();
     const g=trail[0],x=v.x,z=v.z;
     d=walk(a,g.x,g.z,min(11,max(1.15,(dist-1.21)*6.9)),dt);
     const h=getWalkableHeight(v.x,v.z,v.y,true);
     if(!free(v.x,v.z,inside,h)||(!inside&&(h<=WATER_LEVEL+.06||abs(h-v.y)>.82))){
       v.x=x;v.z=z;d=0;a.stuck+=dt;
     }else{v.y=h;a.stuck=0}
   }else if(dist<1.1)trail.length=0;
   a.wait=d>.003?0:a.wait+dt;
   const dog=a.id==='pup',yaw=atan2(p.x-v.x,p.z-v.z);
   if(a.wait>.32)turn(a,yaw,dt);
   let mode=d>.003?(d>dt*2.15?'run':'walk'):'idle';
   if(a.wait>.55){
     if(dog)mode=state.emote==='dance'?'play':a.wait%11<2?'sniff':'sit';
     else if(state.emote==='dance'||state.emote==='wave')mode=state.emote;
     else if(state.sittingSpot||state.emote==='sit')mode='sit';
     else if(dist<1.22)mode='hug';
     else if(a.wait%13<2.23)mode='wave';
   }
   a.mode=mode;familyMotion.pose(a,mode,t+a.offset,dt,d,clamp(angle(yaw-a.mesh.rotation.y),-.42,.42));
 }
 function together(t,dt){
   const meal=activity==='meal',u=clock-since,x=table.x,z=table.z;
   // A picnic, or two throws. The ball bounces, waits, then follows the dog's jaw.
   const b=u%5.1,fetch=clamp((b-.34)/1.78,0,1),back=clamp((b-2.55)/1.94,0,1);
   const travel=fetch-back,dir=1.417;
   for(const id of ids){
     const a=family[id],s=id==='dad'?-1:1,dog=id==='pup';
     let mode='eat',dx=1.17*s,dz=0,yaw=-s*1.48,y=6.082,d=0;
     if(meal&&dog){dx=.625;dz=1.05;y=6.025;yaw=PI/2;mode=u<7?'eat':'sit'}
     if(!meal){
       y=6;
       if(dog){
         dx=-.98+2.64*travel;dz=2.54+.41*travel;yaw=dir+(b>2.18?PI:0);
         d=a.trip==='ball'?hypot(x+dx-a.mesh.position.x,z+dz-a.mesh.position.z):0;
         mode=d>.001?'run':b<.34?'play':'sniff';
       }else{
         dx=1.84*s;dz=1.45;yaw=-s*.66;
         mode=id==='dad'?(back>.25?'wave':'play'):(fetch<.5?'dance':'wave');
       }
     }
     const first=a.trip!==activity;
     place(a,x+dx,y,z+dz,first?yaw:a.mesh.rotation.y);turn(a,yaw,dt);
     a.trip=activity;a.mode=mode;
     familyMotion.pose(a,mode,t+a.offset,dt,d,meal?.15*s*sin(t):0);
   }
   if(!meal){
     const q=clamp((b-.17)/1.14,0,1);
     ball.position.set(-.23+2.44*q,.14+.72*(1-q)+.72*sin(PI*q)+.18*abs(sin(PI*3*q)),1.87+1.17*q);
     ball.rotation.z=-q*12;
     if(b>2.12&&b<4.61){
       family.pup.j.jaw.getWorldPosition(ball.position);
       ball.position.sub(yard.position);ball.position.x+=.115*sin(family.pup.mesh.rotation.y);
       ball.position.z+=.115*cos(family.pup.mesh.rotation.y);ball.position.y=max(.136,ball.position.y-.076);
     }else if(b>=4.61)ball.position.set(-1.49,.14,2.48);
   }
   return meal?'eat':b<1.2?'play':b>4.43?'pet':'wave';
 }
 function update(t,dt){
   if(!family.dad)create();
   clock+=dt;hud();
   const p=state.pos,inside=state.inHouse,near=!inside&&hypot(p.x+91,p.z-83)<43;
   const step=hypot(prev.x-p.x,prev.z-p.z),speed=step/max(.001,dt);
   prev.copy(p);room.visible=inside;if(yard)yard.visible=near;
   if(activity&&(inside||state.buildMode||state.cinematicTimer>0||!state.grounded||state.inWater||state.sittingSpot||state.fishingPhase!=='idle'||vehicle()||state.emote||hypot(p.x-table.x,p.z-table.z-(focus?-1.035:1.52))>.18))finish(false);
   if(activity&&clock-since>(focus?10:10.2))finish(true);
   let mode,look=0;
   hlHalo.material.opacity=.165+.41*state.currentSkyMix;
   if(littleGirl)hipLantern.visible=!activity;
   if(activity){
     mode=together(t,dt);
     if(focus){playerGroup.position.y+=.082;look=.39*sin((clock-since)*1.5)}
     else look=.52*sin((clock-since)*1.23);
   }else{
     mode=state.sittingSpot||state.ferrisRiding||state.trainRiding||state.sailing?'seat':
       state.inWater?'swim':state.gliding?'glide':!state.grounded?'jump':state.fishingPhase!=='idle'?'fish':
       state.emote||(speed>.16&&step<.9?(speed>3.7?'run':'walk'):'idle');
     if(inside!==wasInside){for(const a of Object.values(family))a.trip=''}
     for(const id of ids){
       const a=family[id];
       if(id===follow)accompany(a,t,dt,inside);
       else if(inside||near&&yard)chores(a,t,dt,inside);
       else{a.mesh.visible=false;a.trip=''}
       if(a.mesh.visible&&mode==='idle'){
         const v=a.mesh.position,dx=v.x-p.x,dz=v.z-p.z;
         if(hypot(dx,dz)<2.75){
           const to=angle(atan2(dx,dz)-state.facing);
           if(abs(to)<1.38){look=clamp(to,-.59,.59);if(a.mode==='hug')mode='hug';else if(a.mode==='wave')mode='wave';else if(id==='pup'&&hypot(dx,dz)<1.18&&a.mode!=='sleep')mode='pet'}
         }
       }
     }
   }
   if(!activity&&(inside||near||follow))avoid(inside);
   family.dad.spoon.visible=family.mom.spoon.visible=focus;
   wasInside=inside;can.visible=family.mom.mode==='water'&&family.mom.mesh.visible;
   if(littleGirl)familyMotion.pose(littleGirl,mode,t,dt,mode==='walk'||mode==='run'?step:0,look);
 }
 return {update,reserved,get closeView(){return focus},get members(){return family},get status(){return {follow,activity,meals,games,table,bed,clock}}};
})();
window.islandFamily=islandFamily;
