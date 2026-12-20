'use strict';
const islandFamily=(()=>{
 const {sin,cos,atan2,PI,hypot,abs,min,max}=Math;
 const names={dad:'爸爸',mom:'媽媽',pup:'熊熊'},icons={dad:'👨🏻',mom:'👩🏻',pup:'🐶'},ids=Object.keys(names);
 const storageKey='island-family-v1',by=id=>document.getElementById('family-'+id);
 const dock=by('dock'),panel=by('panel'),invite=by('invite'),toggle=by('toggle');
 panel.hidden=invite.hidden=dock.hidden=true;
 const X=INTERIOR_X,Z=INTERIOR_Z,Y=INTERIOR_Y;
 let follow='',meals=0,games=0,clock=0,callAt=96,callEnd=0,activity='',since=0,focus=false;
 let yard,room,table,kennel,ball,flags,portrait,flowers,can,wasInside=false;
 const actors=[],zones=[],family={},prev=new THREE.Vector3(),clamp=THREE.MathUtils.clamp;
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
 const herbX=-5.32,herbZ=-.67;
 function footprints(x,z){
   return [box(x,z,1.76,1.49),box(x+2.98,z-.66,1.34,1.44),box(x+herbX,z+herbZ,.42,.98),box(x+.21,z+2.29,2.61,1.15)];
 }
 function makeHome(){
   const x=X+4.22,z=Z-15.78;
   table=spot(x,z);kennel=spot(x+3.49,z-1.29);
   for(const rect of footprints(x,z))
     zones.push({inside:false,rect});
   yard=new THREE.Group();yard.position.set(x,6,z);scene.add(yard);
   solid(x,z,.73,.49,.416);
   solid(kennel.x,kennel.z,.69,.545,1.19);
   // Keep the line of stepping stones open from the porch to the pier.
   solid(x+herbX,z+herbZ,.29,.82,.52);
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
   prop(yard,'herbs',herbX,.09,herbZ,(b,r,p,f)=>{
     for(let i=0;i<3;i++)p(i===2?maple:oak,0,.09+i*.139,0,1.638,.132,.555);
     for(const s of [-1,1])p(maple,.68*s,.242,.272,.104,.483,.061);
     for(let k=-3;k<=3;k++){
       b(green,.222*k,.449,0,.15,.162,.2);
       f(.222*k,.57+.077*sin(2*k),.137,[0xffcf38,0xff9074,0xfdf6c5][(k+3)%3]);
     }
   }).rotation.y=PI/2;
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
   const mat=spot(X+5.26,Z+4.72,Y);
   room=new THREE.Group();room.position.set(X,Y,Z);scene.add(room);
   if(mat)prop(room,'bed',mat.x-X,0,mat.z-Z,(b,r,p,f,dish,pillow)=>{
     pillow(.25,0,blue);dish(-.57,0,.24,red);dish(-.57,0,-.24,blue,true);
   });
   portrait=prop(room,'portrait',-6.236,2.389,3.04,(b,r,p,f)=>{
     p(oak,0,0,0,2.09,1.23,.071);p(maple,0,0,.04,2,1.16,.03);p(0x98ccd3,0,0,.066,1.88,1.06,.029);
   });
   // Keep the small relief visible while the photo loads or if the file is unavailable.
   portrait.rotation.y=PI/2;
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
     new THREE.TextureLoader().load('./family-portrait-623.webp?v=ff8d2b42fee5',texture=>{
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
     const a=family[id]=familyArt.rig(id);
     actors.push(a);a.mesh.visible=false;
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
 const visits=['meal','walk','ball','sunset','picnic','photo'];
 const calls={
   meal:['媽媽喊妳吃飯囉！','回家吃飯'],walk:['爸爸想陪妳走走。','一起散步'],ball:['熊熊叼著球在等妳。','回家玩球'],
   sunset:['爸爸想去西岸看夕陽。','去西岸'],picnic:['媽媽備好野餐籃了。','去花田'],photo:['今天要不要拍張全家福？','去花田']
 };
 let nextVisit=0,calling='meal',distance=0,strolling=false;
 function stroll(){
   if(!safe())return;
   if(follow!=='dad'&&follow!=='mom')choose('dad');
   strolling=true;distance=0;
   showToast('跟'+names[follow]+'在戶外走一小段路，慢慢來。',3000);
 }
 function dismiss(){invite.hidden=true;callEnd=0;callAt=clock+300}
 function finish(done){
   if(!activity)return;
   if(done){
     let msg;
     if(activity==='meal'){
       meals++;msg=meals===1?'第一張全家福，掛在客廳裡了':'爸爸收好碗筷，媽媽替你擦了擦嘴角。';
     }else{
       games++;msg=games===1?'狗屋掛上了慶祝第一次接球的小彩旗':'熊熊把球推回妳腳邊，搖了搖短尾巴。';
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
   distance=0;strolling=false;
   if(follow)islandPost.mark('follow');
   remember();
   showToast(!follow?names[id]+'先回家了':vehicle()||state.inWater||state.gliding?names[follow]+'會在落地後跟上':names[follow]+'來陪妳探險了',2150);
 }
 function gather(key){
   close();dismiss();
   if(VillaLife.serving)return;
   if(!safe()){showToast('先停下來，站穩後再一起回家吧！',2000);return}
   if(key==='meal'&&state.inHouse&&Villa.level()===Y){
     finish(false);VillaLife.dine('dinner');return
   }
   if(!yard){makeHome();if(yard){contactGrid7.refresh();remember(false)}}
   if(!yard){showToast('私宅前的家具太滿了，先在草坪留一塊空地吧。');return}
   finish(false);state.emote=null;state.emoteTimer=0;
   const meal=key==='meal',x=table.x,z=table.z+(meal?-1.035:1.52);
   teleportToSpot('海景別墅',x,z,6,'hometerrace');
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
 by('yes').addEventListener('click',()=>{if(invite.hidden)return;dismiss();islandFete.start(calling)});
 for(const id of ['meal','ball'])by(id).addEventListener('click',()=>gather(id==='ball'?'ball':'meal'));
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
       const move=(actor,s,lateral=0)=>{
         const v=actor.mesh.position;
         collectContacts7(v,inside,1.68);
         const x=v.x+mx*s-mz*lateral,z=v.z+mz*s+mx*lateral;
         if(b&&abs(v.y-state.pos.y)<.72&&hypot(x-state.pos.x,z-state.pos.z)<.694)return false;
         if(abs(s)+abs(lateral)>.32&&!free((v.x+x)*.5,(v.z+z)*.5,inside,v.y))return false;
         if(!free(x,z,inside,v.y))return false;
         {
           const y=getWalkableHeight(x,z,v.y,true);
           if(y<=WATER_LEVEL+.07||abs(y-v.y)>.41)return false;
           v.y=y;
         }
         v.x=x;v.z=z;return true;
       };
       const delta=pad-distance;
       if(b&&a.mode!=='walk'&&a.mode!=='run'&&move(b,-delta))continue;
       if(move(a,delta)||b&&move(b,-delta))continue;
       // Reversing through a doorway can pin a companion against the
       // jamb. Try the two tangents without stepping through furniture.
       const side=a.passSide||1;
       for(const f of [.38,.7,.92,1]){
         const out=pad*Math.sqrt(1-f*f)-distance,along=side*f*pad;
         if(move(a,out,along)){a.passSide=side;break}
         if(move(a,out,-along)){a.passSide=-side;break}
       }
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
     calling=visits[nextVisit++%visits.length];
     by('call').textContent=calling==='meal'&&meals%2?'爸爸喊妳吃飯囉！':calls[calling][0];
     by('yes').textContent=calls[calling][1];
     invite.hidden=false;callEnd=clock+18;
   }
 }
 // Only plan a path when changing chores. Try the direct segment first.
 function free(x,z,inside,y=inside?Y:6){
   if(abs(y-getWalkableHeight(x,z,y,true))>.42&&abs(x-X)<10&&abs(z-Z)<20)return false;
   for(const c of contacts7)if(y+.08<c.maxY&&y+1.65>c.minY&&overlapsFoot7(x,z,c,.357))return false;
   return true;
 }
 // A short navigation graph follows the actual centre lines through doors,
 // past the furniture and round the landing. Edges are swept before use.
 const U=Villa.U;
 const nodes=[
   [0,4],[0,1.07],[0,-1.1],[0,-4.28],[0,-7],[0,-10.53],[0,-12.32],
   [-3.55,1.07],[-5.86,1.07],[-5.86,-2.58],[-5.86,-4.43],[-3.68,-4.43],
   [-1.14,-4.43,U],[0,-3.99,U],[0,-.72,U],[0,.18,U],[-3.56,-.72,U],[-3.75,1.05,U],
   [3.85,.18,U],[5.97,.18,U],[6.18,1.54,U],[8.43,1.54,U],[2.46,-2.22,U],
   [2.98,3.31],[5.56,3.36],[3.8,-1.15],[5.34,-1.15],[1.15,-7.9],
   [2.38,-12.73],[4.68,-13.68],[6.35,-13.85],[7.65,-14.81],[2.56,-15.06],[2.56,-18.1],[1.03,-3.79],
   [-3.47,-1.17],[0,7.42],[0,10.38]
 ].map(([x,z,y])=>spot(X+x,Z+z,y||getWalkableHeight(X+x,Z+z,Y,true)));
 const adj=nodes.map(()=>[]);
 for(const row of [[0,1,2,3,4,5,6,28,29,30,31],[1,7,8,9,10,11,12,13,14,15,18,19,20,21],
   [14,16,17],[18,22],[0,23,24],[2,25,26],[4,27,5],[28,32,36],[2,37,3],[7,33,2],[0,34,35]]){
   for(let i=1;i<row.length;i++){const a=row[i-1],b=row[i];adj[a].push(b);adj[b].push(a)}
 }
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z,a.y-b.y);
 function clearLine(a,b){
   const n=Math.ceil(dist(a,b)/.208);
   if(!n)return true;
   let y=a.y;
   const dx=b.x-a.x,dz=b.z-a.z;
   for(let i=1;i<=n;i++){
     const x=a.x+dx*i/n,z=a.z+dz*i/n,h=getWalkableHeight(x,z,y,true);
     if(abs(h-y)>.41||abs(h-a.y-(b.y-a.y)*i/n)>.68)return false;
     y=h;
     for(const c of contacts7){
       if(y+.055>=c.maxY||y+1.73<=c.minY||abs(c.x-x)>(c.hx||c.r)+.48||abs(c.z-z)>(c.hz||c.r)+.48)continue;
       if(overlapsFoot7(x,z,c,.396))return false;
     }
   }
   return abs(y-b.y)<.25;
 }
 function route(p,x,z,y){
   collectContacts7({x:X,y:Y,z:Z-3},false,20);
   const end=spot(x,z,y);
   if(clearLine(p,end))return [end];
   const source=nodes.map((v,i)=>[i,dist(p,v)]).filter(a=>a[1]<6.1).sort((a,b)=>a[1]-b[1]);
   const queue=[],seen=new Set();
   for(const [i,d] of source)if(clearLine(p,nodes[i])){
     queue.push([i,[nodes[i]]]);seen.add(i);if(queue.length>=2)break;
   }
   for(let j=0;j<queue.length;j++){
     const [i,path]=queue[j],v=nodes[i];
     if(dist(v,end)<4.55&&clearLine(v,end))return path.concat(end);
     for(const k of adj[i]){
       if(seen.has(k)||!clearLine(v,nodes[k]))continue;
       seen.add(k);queue.push([k,path.concat(nodes[k])])
     }
   }
   return [];
 }
 let dinnerBell=false;
 function feed(){
   if(follow==='pup'){follow='';remember()}
   dinnerBell=true;
   const a=family.pup;a.path=null;a.wait=0;a.idx=0;
 }
 // Props for a shared meal are independent of the inventory and the scored
 // picnic. Build them at most once, when one of the parents needs them.
 let kitchen,greens,spoon,drops,sprig,remark=null,shared=0;
 const carry=new THREE.Vector3(),end=new THREE.Vector3(),handle=new THREE.Vector3();
 const upright=new THREE.Vector3(0,1,0),facing=new THREE.Quaternion(),tip=new THREE.Quaternion();
 function utensils(){
   if(kitchen)return;
   kitchen=prop(scene,'prep-bowl',X+3.50,Y+1.094,Z-2.788,(b,r)=>{
     r(blue,[[0,.002],[.093,.002],[.173,.101],[.177,.127],[.163,.131],[.149,.114],[.125,.08],[0,.08]]);
     b(cream,0,.113,0,.154,.016,.154);
     for(let i=0;i<6;i++)b(i%2?red:green,.105*sin(i*1.05),.13,.105*cos(i*1.05),.024,.014,.016)
   });
   spoon=prop(scene,'mixing-spoon',0,0,0,(b,r)=>{
     r(maple,[[0,-.035],[.016,-.03],[.014,.86],[.021,.92],[.019,.99],[0,1]]);
     b(oak,0,0,0,.032,.033,.028)
   });
   greens=prop(family.dad.j['hand1'],'vegetables',.006,-.075,.066,(b)=>{
     b(red,0,0,.049,.069,.065,.064);
     for(let k=-1;k<=1;k++)b(green,.043*k,.057,.055,.026,.059,.018,-.61*k)
   });
 }
 function garden(t){
   if(!drops){
     const a=new THREE.BufferGeometry();
     a.setAttribute('position',new THREE.BufferAttribute(new Float32Array(18*3),3).setUsage(THREE.DynamicDrawUsage));
     drops=new THREE.Points(a,new THREE.PointsMaterial({color:0x94e6f0,size:.029,transparent:true,opacity:.83,depthWrite:false}));
     drops.frustumCulled=false;scene.add(drops)
   }
   const js=family.mom.j,pour=.52+.42*sin(t*2.45);
   // Hold the can by the handle. World gravity stays vertical regardless
   // of the hand's rotation. Spawn the stream at the moving rose.
   js.arm1.rotation.x=-.89-.22*pour;
   js.arm1.rotation.z=.16+.031*sin(t*1.72);
   js.elbow1.rotation.x=-.42-.13*pour;
   js.head.rotation.x+=.22;
   if(!family.mom.portrait)waterFrom(t,js.hand1)
 }
 function waterFrom(t,hand){
   const m=family.mom,pour=.52+.42*sin(t*2.45);
   if(can.parent!==hand)hand.add(can);
   hand.getWorldQuaternion(facing).invert();
   tip.setFromAxisAngle(upright,m.mesh.rotation.y);
   can.quaternion.copy(facing).multiply(tip);
   can.rotateX(.12+.68*pour);
   can.position.set(0,-.189,0).applyQuaternion(can.quaternion).add(handle.set(.004,-.072,.057));
   can.updateWorldMatrix(true,false);
   can.localToWorld(end.set(0,.093,.277));
   drops.visible=pour>.18;
   const v=drops.geometry.attributes.position;
   for(let i=0;i<v.count;i++){
     const u=(t*2.78+i*.38197)%1;
     v.setXYZ(i,end.x+(.042*sin(i*7)+.32*sin(m.mesh.rotation.y))*u,
       end.y-(end.y-6.16)*(.28*u+.72*u*u),end.z+(.058*cos(i*4)+.32*cos(m.mesh.rotation.y))*u)
   }
   v.needsUpdate=true;
 }
 function kitchenPose(a,t){
   const j=a.j,dad=a.id==='dad',u=t*(dad?2.38:3.78),arm=j.arm1,elbow=j.elbow1;
   j.head.rotation.x+=.274;
   arm.rotation.set((dad?-1.16:-1.38)-.093*cos(u),0,.061+.15*sin(u));
   elbow.rotation.set(-.94+.18*cos(u),.036,.021);
   j.hand1.rotation.x=.19;
   if(dad){
     j['arm-1'].rotation.set(-1.04+.077*cos(u),.16,-.078);
     j['elbow-1'].rotation.set(-1.05,.042,.83);
     return
   }
   if(!a.portrait)stirFrom(t,j.hand1)
 }
 function stirFrom(t,hand){
   const u=t*3.78;
   // The lower end circles the bowl. The top always meets the palm.
   hand.getWorldQuaternion(facing);
   hand.getWorldPosition(carry);
   carry.add(handle.set(.004,-.066,.047).applyQuaternion(facing));
   spoon.position.copy(kitchen.position).add(end.set(.064*sin(u),.136,.064*cos(u)));
   end.subVectors(carry,spoon.position);
   spoon.scale.y=end.length()+.089;
   spoon.quaternion.setFromUnitVectors(upright,end.normalize())
 }
 // Resolve utensils after the final wrist transforms, so short arms
 // still hold the handles when a reach goes past full extension.
 function alignProps(t){
   const {dad,mom}=family;
   if(dad.portrait){
     const hand=dad.portrait.hands[1];
     if(sprig?.visible&&sprig.parent!==hand)hand.add(sprig);
     if(greens?.visible&&greens.parent!==hand)hand.add(greens)
   }
   if(mom.portrait){
     const hand=mom.portrait.hands[1];
     if(spoon?.visible)stirFrom(t,hand);
     if(can.visible)waterFrom(t,hand)
   }
 }
 function dailyProps(t,dt){
   const {dad,mom,pup}=family;
   const downstairs=state.inHouse?state.pos.y<Y+2.2:state.pos.distanceToSquared(mom.mesh.position)<28*28||
     state.pos.distanceToSquared(dad.mesh.position)<28*28;
   const wash=downstairs&&dad.job==='wash'&&dad.mesh.visible;
   const stir=downstairs&&mom.job==='stir'&&mom.mesh.visible;
   if(wash||stir)utensils();
   if(kitchen){
     greens.visible=wash;kitchen.visible=spoon.visible=stir;
     if(wash)kitchenPose(dad,t);
     if(stir)kitchenPose(mom,t)
   }
   if(wash&&stir){
     shared+=dt;
     const beat=shared%19;
     if(beat>1&&beat<4.2){remark=dad;dad.line='小番茄洗好了，要切一半嗎？'}
     if(beat>4.6&&beat<8){remark=mom;mom.line='留兩顆，等她回來擺小兔子。'}
     if(remark===dad||remark===mom){
       const j=remark.j;
       j.head.rotation.y-=.54*sin((beat>4.5?beat-4.6:beat-1)*.92);
       j.mouth.scale.y*=1.27+.27*sin(beat*15)
     }
   }else if(!wash&&!stir)shared=0;
   const tending=dad.job==='tend'&&dad.mesh.visible;
   if(tending){
     if(!sprig)sprig=prop(dad.j.hand1,'sprig',.004,-.061,.046,(b,r,plank)=>{
       plank(green,0,-.053,0,.012,.23,.013);
       b(green,.027,-.066,0,.044,.021,.018,.43);
       b(green,-.023,-.102,0,.042,.018,.018,-.48);
       for(let i=0;i<6;i++)b(0xffb489,.041*sin(i*1.047),-.173,.041*cos(i*1.047),.029,.019,.029);
       b(0xffce62,0,-.186,0,.031,.023,.031)
     });
     const j=dad.j;
     j.arm1.rotation.x=-.91-.19*sin(t*2.81);j.arm1.rotation.z=.18;
     j.elbow1.rotation.x=-1.11+.23*sin(t*2.81);
     j.head.rotation.x+=.17;j.head.rotation.y+=.32+.14*sin(t*1.38)
   }
   if(sprig)sprig.visible=tending;
   if(can.visible)garden(t);
   else if(drops)drops.visible=false;
   if(dad.job==='tend'&&mom.job==='pour'&&min(dad.wait,mom.wait)>.75&&min(dad.wait,mom.wait)<4.3){
     remark=dad;dad.line='看，昨天那個花苞開了！'
   }
   if(pup.job==='welcome'&&pup.mesh.visible){
     pup.j.tail.rotation.y=.91*sin(t*15.7);
     pup.j.head.rotation.x-=.31;pup.j.head.rotation.z+=.16*sin(t*3);
     pup.j['ear1'].rotation.x+=.19*sin(t*7);
   }
 }
 // A homecoming is edge-triggered. Don't loop on the porch and don't
 // interrupt a companion, meal, fetch game, feeding or furniture placement.
 let atGate=false,welcomeUntil=0,nextWelcome=0;
 function arrival(p){
   const gate=abs(p.x-X)<5.8&&p.z-Z>=8.95&&p.z-Z<18&&abs(p.y-6)<.7;
   const freeNow=!activity&&!dinnerBell&&follow!=='pup'&&!state.sittingSpot&&
     !state.inWater&&!state.buildMode&&!vehicle()&&state.grounded;
   if(!atGate&&gate&&freeNow&&clock>=nextWelcome){
     const pup=family.pup;
     const away=pup.mesh.visible&&pup.mesh.position.distanceTo(p)>12;
     welcomeUntil=clock+(away?23:10);nextWelcome=clock+42;atGate=true;
     family.pup.path=null
   }
   if(!freeNow||p.z-Z<6||p.z-Z>21||abs(p.x-X)>8)welcomeUntil=0;
   if(p.z-Z>22||p.z-Z<4||abs(p.x-X)>8)atGate=false
 }

 const agendas=new Map();
 function plan(id,weather){
   const key=id+'/'+weather+(dinnerBell&&id==='pup'?'/bowl':'');
   if(!agendas.has(key))agendas.set(key,makePlan(id,weather));
   return agendas.get(key)
 }
 function makePlan(id,weather){
   if(id==='pup'&&weather==='gate')return [[.71,10.91,0,'sit',12,6.025,'welcome']];
   if(id==='pup'&&dinnerBell)return [[4.666,3.77,0,'eat',6,Y]];
   const dog=id==='pup',dad=id==='dad';
   const top=dog?[3.21,-1.56,.52,'sniff',5,U]:dad?[8.32,.24,PI,'work',7,U]:[-3.86,1.04,0,'work',7,U];
   const home=dog?[5.51,4.72,PI,'sleep',11,Y]:dad?[-3.24,-1.98,PI,'work',6,Y]:[4.85,-3.81,PI,'work',8,Y];
   const warm=dog?[-4.98,1.37,-.63,'sit',8,Y]:dad?[-4.84,1.65,-.75,'idle',6,Y]:[2.82,3.16,PI,'wave',5,Y];
   const play=dog?[4.22,-13.21,.26,'play',6,6]:dad?[6.16,-13.66,-1,'play',6,6]:[2.21,-18.64,2.43,'water',7,6];
   const prep=dad?[2.484,-3.984,PI,'work',17,Y,'wash']:[3.242,-3.557,0,'work',20,Y,'stir'];
   const gardenTask=dad?[4.34,-18.45,PI,'work',10,6,'tend']:[3.12,-18.51,PI,'water',13,6,'pour'];
   if(weather==='night')return [top,dog?home:dad?[-5.59,1.19,.233,'wave',14,U]:[2.86,1.79,0,'hug',15,U],home,warm];
   if(weather==='rain')return dog?[warm,home,top]:[prep,warm,home,top];
   if(weather==='dusk'&&!dog)return [gardenTask,dad?play:home,prep,warm,top];
   if(dog)return [[7.71,-15.826,0,'sleep',8,6],[6.75,-15.249,PI,'eat',5,6],play,home,top,warm];
   return dad?[prep,gardenTask,play,home,top,warm]:[prep,gardenTask,home,warm,top];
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
 // Steer around a player who is reading or looking at the view. A node
 // occupied by a person can be skipped only when the next segment is clear.
 function yieldPath(a,p){
   const q=state.pos,g=a.path[0],dx=p.x-q.x,dz=p.z-q.z,r=hypot(dx,dz);
   if(r>1.57||abs(q.y-p.y)>.7||a.path.length===0)return;
   const ux=g.x-p.x,uz=g.z-p.z,l=hypot(ux,uz);
   if(!l||dx*ux+dz*uz>=0||abs(dx*uz-dz*ux)>.77*l)return;
   collectContacts7(p,false,6);
   if(hypot(g.x-q.x,g.z-q.z)<.78){
     if(!a.path[1]||!clearLine(p,a.path[1]))return false;
     a.path.shift();return yieldPath(a,p)
   }
   for(const side of [1,-1]){
     const x=q.x+side*uz/l*.935,z=q.z-side*ux/l*.935;
     const v=spot(x,z,getWalkableHeight(x,z,p.y,true));
     if(abs(v.y-p.y)>.41||!clearLine(p,v)||!clearLine(v,g))continue;
     if(hypot(v.x-g.x,v.z-g.z)<.42)continue;
     a.path.unshift(v);return
   }
   return r>.9
 }
 function chores(a,t,dt){
   const p=a.mesh.position,person=a.id!=='pup';
   const welcome=!person&&clock<welcomeUntil&&!dinnerBell;
   const weather=welcome?'gate':!person&&dinnerBell?'bowl':state.weatherMode==='rain'?'rain':
     state.currentSkyMix>.77?'night':state.currentSkyMix>.31?'dusk':'clear';
   const tasks=plan(a.id,weather),start=a.trip!=='home';
   if(start||a.weather!==weather){
     a.trip='home';a.weather=weather;a.hold=0;a.idx=0;a.wait=0;a.path=null;a.greet=0;
     if(start){
       collectContacts7({x:X,y:Y,z:Z-3},false,20);
       const initial=welcome?[[.62,4.06,0,'idle',1,Y],...tasks]:tasks;
       for(const [x,z,yaw,action,d,y] of initial){
         if(!free(X+x,Z+z,false,y)||hypot(state.pos.x-X-x,state.pos.z-Z-z)<.83)continue;
         place(a,X+x,y,Z+z,yaw);break
       }
     }
   }
   a.mesh.visible=true;
   const [u,w,facing,task,pause,y,job]=tasks[a.idx],x=X+u,z=Z+w;
   const dx=state.pos.x-p.x,dz=state.pos.z-p.z,d=hypot(dx,dz,(state.pos.y-p.y)*2),yaw=atan2(dx,dz);
   const advance=()=>{a.idx=(a.idx+1)%tasks.length;a.path=null;a.wait=0};
   let step=0,mode='idle',look=0;
   if(d>3.52)a.greet=0;
   if(person&&d<2.33&&!a.greet)a.greet=clock+1.94;
   if(person&&a.greet>clock){
     mode=d<1.18?'hug':'wave';turn(a,yaw,dt)
   }else if(a.hold>clock){
     turn(a,yaw,dt)
   }else if(hypot(x-p.x,z-p.z,y-p.y)> (job ? .062 : .205)){
     if(!a.path||!a.path.length)a.path=route(p,x,z,y);
     if(!a.path.length){advance();a.hold=clock+1.4}
     else if(yieldPath(a,p)===false){
       a.hold=clock+.61;
       if(a.path.length===1){advance();a.hold=clock+1.9}
     }
     else{
       const g=a.path[0],ox=p.x,oz=p.z,oy=p.y;
       step=walk(a,g.x,g.z,person?1.39:2.15,dt);
       const h=getWalkableHeight(p.x,p.z,oy,true);
       collectContacts7(p,false,1.2);
       if(abs(h-oy)>.418||!free(p.x,p.z,false,h)){
         p.set(ox,oy,oz);a.path=null;step=0;a.hold=clock+.57
       }else{
         p.y=h;
         if(hypot(g.x-p.x,g.z-p.z)< (a.path.length===1&&job ? .047 : .075))a.path.shift();
         mode=person?'walk':'run';
       }
     }
   }else{
     turn(a,welcome?yaw:facing,dt);a.wait+=dt;mode=task;
     if(job&&abs(angle((welcome?yaw:facing)-a.mesh.rotation.y))<.33)a.job=job;
     if(welcome&&a.wait<.84)mode='play';
     if(welcome&&d<2.4&&a.wait>=.84){mode='sit';look=.36*sin(a.wait*3)}
     if(welcome&&d<3&&a.wait<1.85){remark=a;a.line='熊熊在門口等妳回來。'}
     if(task==='sleep'){p.y+=(y+.126-p.y)*min(1,dt*11);if(d<1.24)mode='sit'}
     if(task==='play'&&!person)ball.rotation.x=-sin(5*a.wait);
     if(task==='wave'||task==='sit')look=clamp(angle(yaw-a.mesh.rotation.y),-.51,.51);
     if(a.wait>pause){
       if(!person&&dinnerBell)dinnerBell=false;
       advance()
     }
   }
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
     if((y<=WATER_LEVEL+.08||abs(y-p.y)>.89)||!free(x,z,inside,y))continue;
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
   // The floor cutaway may have hidden this companion last frame.
   // Re-evaluate visibility without resetting the route or the gait.
   a.mesh.visible=true;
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
     if(!free(v.x,v.z,inside,h)||(h<=WATER_LEVEL+.06||abs(h-v.y)>.82)){
       v.x=x;v.z=z;d=0;a.stuck+=dt;
     }else{v.y=h;a.stuck=0}
   }else if(dist<1.1)trail.length=0;
   a.wait=d>.003?0:a.wait+dt;
   const dog=a.id==='pup',yaw=atan2(p.x-v.x,p.z-v.z);
   if(a.wait>.32)turn(a,yaw,dt);
   let mode=d>.003?(d>dt*2.15?'run':'walk'):'idle';
   if(a.wait>.55){
     if(dog){
       const wantsBall=a.wait>3&&a.wait<5&&!state.emote;
       mode=state.emote==='sit'||state.sittingSpot?(a.wait>6?'sleep':'sit'):
           wantsBall||state.emote==='dance'?'play':a.wait%11<2?'sniff':'sit';
       if(wantsBall){remark=a;a.line='熊熊趴低前腳，想跟妳玩球。'}
       if(state.emote==='wave'||dist<1.15&&mode==='sit'){
         mode='sit';a.nuzzle=true;
         remark=a;a.line='熊熊歪著頭，把耳朵湊了過來。';
       }
     }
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
         dx=-.98+2.64*travel;dz=2.54+.41*travel;
         // Let the dog collect the ball before it starts turning back.
         yaw=dir+(a.portrait?PI*THREE.MathUtils.smoothstep(b,2.13,2.59):(b>2.18?PI:0));
         // Bring the returning pup under the child's hand on the grass.
         // Keep the far end of the run, both throws and their timing.
         const near=(1-travel)**3;
         dx+=.695*near;dz-=.271*near;
         if(b>2.18)yaw-=(a.portrait?1.28:1.18)*near;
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
     family.pup.fetchTime=b;
     family.pup.carrying=b>2.12&&b<4.61;
     if(family.pup.carrying){
       family.pup.j.jaw.getWorldPosition(ball.position);
       ball.position.sub(yard.position);ball.position.x+=.115*sin(family.pup.mesh.rotation.y);
       ball.position.z+=.115*cos(family.pup.mesh.rotation.y);ball.position.y=max(.136,ball.position.y-.076);
     }else if(b>=4.61){
       const lift=THREE.MathUtils.smoothstep(b,4.74,5.1);
       ball.position.set(-.36+.13*lift,.14+.72*lift,1.71+.16*lift)
     }
   }
   return meal?'eat':b<1.2?'play':b>4.43?'pet':'wave';
 }
 function update(t,dt){
   remark=null;
   for(const a of actors)a.job='';
   family.pup.nuzzle=family.pup.carrying=false;family.pup.fetchTime=-1;
   if(VillaLife.serving){
     prev.copy(state.pos);can.visible=false;
     hidePrep();
     if(sprig)sprig.visible=false;
     if(drops)drops.visible=false;
     hud();return
   }
   clock+=dt;hud();
   const p=state.pos,inside=state.inHouse,near=!inside&&hypot(p.x+91,p.z-83)<43;
   // The basket moves in world space even when both feet stay planted.
   // Track its position through touchdown so the first real step is local.
   const step=state.balloonRiding?0:hypot(prev.x-p.x,prev.z-p.z),speed=step/max(.001,dt);
   if(state.balloonRiding&&littleGirl?.pace){
     littleGirl.pace=littleGirl.mix.walk=littleGirl.mix.run=0;
   }
   prev.copy(p);room.visible=inside;if(yard)yard.visible=near;
   if(islandFete.active){
     can.visible=false;hidePrep();family.dad.spoon.visible=family.mom.spoon.visible=false;
     islandFete.pose(t,dt);return;
   }
   if(!activity&&!VillaLife.serving&&ParkFamily.arrange(family,t,dt,follow)){
     can.visible=false;hidePrep();family.dad.spoon.visible=family.mom.spoon.visible=false;
     if(littleGirl){
       const mode=state.sittingSpot?.parade?(state.emote==='wave'?'wave':'idle'):
         (state.ferrisRiding||state.sittingSpot)?'seat':ParkFamily.posing?'wave':'idle';
       familyMotion.pose(littleGirl,mode,t,dt);
     }
     return;
   }
   if((follow==='dad'||follow==='mom')&&(strolling||!islandPost.met('ramble'))&&!inside&&safe()&&
      !activity&&step>.001&&step<.78&&family[follow].mesh.visible&&family[follow].mesh.position.distanceToSquared(p)<28){
     distance+=step;
     if(distance>=18){strolling=false;islandPost.mark('ramble');showToast(names[follow]+'停下來，指著遠處的帆船。這段散步收進相簿了。',3000)}
   }
   if(activity&&(inside||state.buildMode||state.cinematicTimer>0||!state.grounded||state.inWater||state.sittingSpot||state.fishingPhase!=='idle'||vehicle()||state.emote||hypot(p.x-table.x,p.z-table.z-(focus?-1.035:1.52))>.18))finish(false);
   if(activity&&clock-since>(focus?10:10.2))finish(true);
   if(near||atGate)arrival(p);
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
     
     const staffing=state.market.stand.open&&StallGuests.nearby();
     if(mode==='idle'&&state.friendWave>0)mode='wave';
     if(mode==='idle'&&window.IslandFriends?.active?.stroke)mode='pet';
     if(mode==='idle'&&PlayerStall.atWork&&StallGuests.greeting)mode='wave';
     for(const id of ids){
       const a=family[id];
       if(id===follow)accompany(a,t,dt,inside);
       else if(staffing&&StallGuests.place(a,t,dt,follow))continue;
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
   if(!activity&&(inside||near||follow||state.market.stand.open&&StallGuests.nearby()))avoid(inside);
   family.dad.spoon.visible=family.mom.spoon.visible=focus;
   wasInside=inside;can.visible=!activity&&family.mom.mode==='water'&&family.mom.mesh.visible;
   if(inside||near||sprig?.visible||kitchen?.visible||greens?.visible||drops?.visible)dailyProps(t,dt);
   if(littleGirl)familyMotion.pose(littleGirl,VillaLife.mode(mode),t,dt,mode==='walk'||mode==='run'?step:0,look);
 }
 // Collision, room layout, save data, poses and daily schedules are ready
 // before input. Never rebuild them when a background mesh becomes available.
 if(renderer){
   create();
   yard.visible=room.visible=false;
   prepareFamily(document.currentScript?.dataset.worker);
 }
 function prepareFamily(url){
   const pending=follow?[follow,...ids.filter(id=>id!==follow)]:ids.slice();
   let worker,watch;
   function stop(){
     clearTimeout(watch);
     if(worker){worker.terminate();worker=null}
   }
   function install(id,geometry){
     const a=family[id];
     if(!a.portrait){
       a.mesh.geometry=geometry;scene.add(a.mesh)
     }else if(geometry)geometry.dispose();
     pending.splice(pending.indexOf(id),1);
     if(!pending.length)stop();
   }
   // File previews and browsers that block workers use the very same modeller.
   // Schedule one member at a time and leave a paint between jobs.
   function fallback(){
     stop();
     function next(){
       const id=pending.includes(follow)?follow:pending[0];
       if(!id)return;
       if(family[id].portrait)install(id);
       else{
         const {mesh}=familyArt.make(id);
         install(id,mesh.geometry);
         mesh.material.dispose()
       }
       if(pending.length)schedule();
     }
     function schedule(){
       if(window.requestIdleCallback)requestIdleCallback(next,{timeout:650});
       else setTimeout(next,90);
     }
     if(pending.length)schedule();
   }
   if(!url||!window.Worker)return fallback();
   try{
     worker=new Worker(url);
     worker.onerror=worker.onmessageerror=()=>{if(worker)fallback()};
     worker.onmessage=({data})=>{
       if(!worker||!pending.includes(data.id))return;
       const {id,index,attributes}=data;
       if(family[id].portrait){install(id);return}
       const g=family[id].mesh.geometry;
       g.setIndex(new THREE.BufferAttribute(index,1));
       for(const [name,array,size] of attributes)g.setAttribute(name,new THREE.BufferAttribute(array,size));
       install(id,g);
     };
     watch=setTimeout(fallback,4500);
     worker.postMessage(pending);
   }catch(_){fallback()}
 }
 function hidePrep(){
   if(kitchen)kitchen.visible=spoon.visible=greens.visible=false
 }
 return {actors,alignProps,hidePrep,close,stroll,get remark(){return remark},get thrownBall(){return activity==='ball'?ball:null},get companion(){return follow},get busy(){return !!activity},feed,nodes,adj,clearLine,update,reserved,route,plan,choose,gather,get hasPhoto(){return meals>0},get layers(){return {room,yard,portrait}},banquet(done){
    if(done){meals++;remember();callAt=clock+480}
    for(const a of Object.values(family)){a.trip='';a.path=null;a.wait=0;if(a.spoon)a.spoon.visible=false}
 },get closeView(){return focus},get members(){return family},get status(){return {follow,activity,meals,games,table,bed,clock}}};
})();
window.islandFamily=islandFamily;
