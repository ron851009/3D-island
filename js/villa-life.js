'use strict';
const VillaLife=(()=>{
 const {X,Y,Z,U,inside,onStairs,balcony}=Villa,{abs,min,max,sin,cos,PI,hypot}=Math;
 const art=buildVillaArt(),{draws,doors,root,water,blocks,horse,fire,foam,swing,spill,skiff,toy,tray,blooms}=art;
 const local=(x,y,z)=>new THREE.Vector3(x+X,y,z+Z);
 const key='sunset-villa-24',diary={fire:true,blocks:0,garden:0,bakes:0,nights:0,stars:0,swing:0,meals:0};
 try{let o=JSON.parse(trialStorage.getItem(key));if(o)for(const k in diary)if(typeof diary[k]===typeof o[k])diary[k]=o[k]}catch(_){}
 const save=()=>{try{trialStorage.setItem(key,JSON.stringify(diary))}catch(_){}};
 let elapsed=0,lean=0,loft=false,wet=0,skipper=false,moored=null,meal=null,book=0;
 const view=()=>state.sittingSpot?.villa;
 function range(){
   const k=view();
   if(k==='star')return 2.79;
   if(k==='swing'||k==='teddy'||k==='horse'||k==='bed')return 4.79;
   if(k==='sun'||k==='sea'||k==='tea'||k==='dip')return 4.53;
   if(k==='supper')return 5.35;
   if(state.inHouse)return (k==='dinner'?6.35:5.78);
   if(meal)return 6.82;
   return 0;
 }
 function lift(angle,dt){
   const x=state.pos.x-X,z=state.pos.z-Z;
   const atHouse=state.inHouse&&view()!=='star';
   const stairs=atHouse&&x< -2.08&&z<1.12&&state.pos.y<U-.13;
   const atPier=x>.31&&x<3.67&&z< -18.4&&z> -33&&!state.sailing&&!state.inWater;
   const limit=stairs?.724:atHouse?.42:atPier?.654:0;
   const target=limit>0?max(0,limit-angle):0;
   lean+=(target-lean)*(1-Math.exp(-11*dt));if(lean<.00001)lean=0;return lean;
 }
 function seen(p,cam){
   // Test the eye-to-player segment, never change camera distance on contact.
   const x=p.x-X,z=p.z-Z,y=p.y,dx=cam.x-p.x,dz=cam.z-p.z,dy=cam.y-p.y-1;
   for(let i=1;i<=18;i++){
     const k=i/18,h=y+1+k*dy;
     if(h>5.97&&h<U+7&&abs(x+k*dx)<7.69&&abs(z+k*dz)<6.23)return true;
   }
   return false;
 }
 function cameraPass(target,dt){
   const p=state.pos,x=p.x-X,y=p.y,z=p.z-Z,cam=camera.position,a=cam.x-X,b=cam.z-Z;
   const dist2=(a*a+b*b);
   root.visible=skipper||dist2<142*142||x*x+z*z<96*96;
   if(!root.visible)return;
   const stair=onStairs(x,z);
   // From the steps to the dock the eye can otherwise enter the solid
   // pool foundation. Raise it continuously with the sight line slope.
   if(x>.44&&x<3.6&&z< -19&&z> -34&&y<6.7&&!state.sailing){
     const w=THREE.MathUtils.smoothstep(-z,19,21)*(1-THREE.MathUtils.smoothstep(-z,30.45,34));
     const dx=max(0,(x-a)/(x+.49)),dz=max(0,(b-z)/max(1.1,-19.5-z));
     const minY=y+1.13+min(16,max(0,(6.96-y-1.13)*dx,(8.52-y-1.13)*dz));
     cam.y+=max(0,minY-cam.y)*w;
   }
   const upstairs=y>U-.44&&y<U+3.35&&(!stair||x> -3.49);
   const inView=state.inHouse||x*x+z*z<610&&seen(p,cam);
   const room=inView&&y<U+3.35;

   loft=room&&upstairs;
   const low=!room||!upstairs||stair,high=!room||upstairs;
   const onFront=z>5.47&&abs(x)<2.47&&z<8.51&&y<Y+2.87;
   const across=(l,r,t,bottom,h1,h2)=>{
     for(let j=0;j<=16;j++){
       const u=j/16,f=x+(a-x)*u,g=z+(b-z)*u,h=y+1+(cam.y-y-1)*u;
       if(f>l&&f<r&&g>t&&g<bottom&&h>h1&&h<h2)return true;
     }
     return false
   };
   const inShade=across(-7.4,-1,-10,-5.11,8.1,10.8)||z< -5.34&&z> -10.3&&x< -1.03&&x> -7.6&&y<Y+2.78;
   const d=dist2<78*78;
   const detail=room||dist2<29*29;
   const interior=room||detail&&doors.some(d=>d.key!=='east'&&d.v>.018);
   // The solid facade masks the opposite side. Keep both at a reveal.
   const farSide={north:b>1,south:b< -1,east:a< -1,west:a>1};
   const face={south:b>5.32||z>5.46,north:b< -5.32||z< -5.46,
     east:a>6.77||x>6.88,west:a< -6.77||x< -6.88};
   for(const {o,level,name} of art.sections){
     let visible=true;
     switch(level){
       case 'down':case 'up':{
         const upper=level==='up',side=o.userData.face;
         visible=(upper?high:low)&&(!room||!face[side]);
         if(room&&stair&&upper&&y<U-.25)visible=false;
         if(!room&&!interior&&farSide[side]&&dist2>12*12)visible=false;

         break
       }
       case 'roof':visible=!room;break;
       case 'loft':visible=upstairs&&room;break;
       case 'cover':visible=!room&&!onFront&&!across(-2.65,2.65,5.3,8.95,8.65,11.01)&&!(room&&b>4.56);break;
       case 'porch':visible=!(room&&face.south)&&!across(-2.09,-1.56,7.29,7.94,6.76,9.43)&&!across(1.56,2.09,7.29,7.94,6.76,9.43);break;
       case 'terrace':visible=!(room&&!upstairs&&a>6.2&&x<6.84)&&!(room&&x>9.6&&y<U);break;
       case 'partition':visible=loft&&(name==='partition1'?!(a>1.12&&x<1.46||a<1.58&&x>1.26):!(a< -1.05&&x> -1.46||a>-1.6&&x<-1.22));break;
       case 'stairs':visible=interior;break;
       case 'living':visible=low&&interior&&(!loft||stair);break;
       case 'child':case 'parents':visible=loft;break;
       case 'shade':visible=d&&!inShade&&!(room&&b< -5.02);break;
       case 'deck':visible=d&&!(room&&b< -5.88&&z> -5.46);break;
       case 'tree':visible=d&&!across(5.35,12.6,-16,-8.53,9.09,13.86);break;
       case 'garden':visible=d||['poolDeck','jetty','lawn','spill'].includes(name);break;
       case 'prop':continue;
     }
     o.visible=visible
   }
   // Only remove the individual cabinet / partition in the sight line.
   // The orbit's radius stays continuous even inside the double-height stairwell.
   if(detail){
     if(!stair&&(across(-7.15,-4.78,-5.79,.64,6.73,10.93)||across(-5.23,-2.26,-5.7,-3.19,7.04,11.13)))draws.stairs.visible=false;
     if(across(-7,-5.84,1.56,4.51,6.57,10.04))draws.hearth.visible=false;
     if(across(1.06,7.1,-5.66,-4.39,6.48,9.84)||across(5.82,7.02,-4.62,-2.2,6.67,7.76))draws.kitchen.visible=false;
     if(across(1.65,4.95,-3.13,-1.96,6.51,8.07))draws.island.visible=false;
     if(across(3.39,4.44,.75,1.68,8.64,10.01))draws.pendant.visible=false;
     if(across(-4.69,-2.14,-3.58,-2.59,6.63,8.96)&&!stair)draws.shelf.visible=false;
     if(across(-7.19,-5.54,-8.47,-5.87,6.67,9.71))draws.oven.visible=false;
     if(across(9.31,10.09,-2.18,5.2,10.29,11.48))draws.balustrade.visible=false;
     if(across(9.39,9.79,-2.1,5.15,11.32,13.56))draws.balconyPosts.visible=false;
     if(across(5.79,10.1,-12.86,-11.75,7.6,10.5)){
       draws.tree.visible=false;
       if(view()!=='swing')swing.visible=false
     }
     if(across(-7.16,7.16,-9.44,-8.83,7.42,9.71))draws.posts.visible=false;
     if(across(-8.1,8.1,-6.48,6.52,13.04,17.29))draws.roof.visible=false;
     if(stair&&y<U-.03&&across(-7.05,-2.21,-3.61,.74,y+1.43,11.49))draws.handles.visible=false;
     if(!draws.stairs.visible)draws.handles.visible=false;
     if(across(6.76,10.54,-2.82,5.96,12.4,14.21))draws.roof.visible=false;
   }
   if(!room&&b>7&&abs(a)<5.8&&cam.y<13.7){
     // The rear canopy and kitchen sit below the eaves on the far side.
     draws.pergola.visible=draws.oven.visible=draws.patio.visible=draws.posts.visible=false;
   }
   if(!room&&b< -7&&abs(a)<5.72&&cam.y<13.7)draws.porch.visible=draws.porchRoof.visible=false;
   draws.light.visible=draws.porch.visible;
   fire.visible=draws.hearth.visible&&diary.fire;
   blooms.visible=draws.porch.visible&&diary.garden>0;
   water.visible=draws.poolDeck.visible&&dist2<120*120;
   skiff.visible=skipper||d;
   const home=window.islandFamily;
   if(home){
     const f=home.layers;
     if(f.room){
       f.room.visible=interior&&low&&!loft;
       if(f.portrait)f.portrait.visible=draws.hearth.visible&&home.hasPhoto;
     }
     if(f.yard)f.yard.visible=d;
     for(const actor of home.actors){
       const v=actor.mesh.position,up=v.y>U-.37;
       if(!actor.mesh.visible)continue;
       if(room&&inside(v.x-X,v.z-Z)&&up!==upstairs&&abs(v.y-y)>2.03&&!onStairs(v.x-X,v.z-Z))actor.mesh.visible=false;
     }
   }
   for(const e of indoorBuilds){
     let show=interior&&((e.y>Y+2)?loft:low&&!loft);
     if(show&&!(state.sittingSpot&&e.restRef===state.sittingSpot)){
       const v=bounds57.get(e.type),u=rect57(e),w=abs(u.c)*u.w+abs(u.t)*u.d,h=abs(u.t)*u.w+abs(u.c)*u.d;
       if(across(u.x-X-w,u.x-X+w,u.z-Z-h,u.z-Z+h,e.y+.15,e.y+v.height))show=false
     }
     e.mesh.visible=show
   }
   if(view()==='star'){
     cam.set(X+9.89,U+2.864,Z-2.36);
     target.set(cam.x+6.8+sin(elapsed*.21)*2+13*sin(state.camYaw),cam.y+6+14*state.camPitch,cam.z-13*cos(state.camYaw));
   }
 }
 function tick(t,dt){
   elapsed=t;
   const p=state.pos,x=p.x-X,z=p.z-Z;
   if(skipper)row(t);
   if(x*x+z*z>81*81&&!state.sailing&&!meal){toy.visible=tray.visible=false;return}
   for(const d of doors){
     function close(q){
       const u=q.x-X-d.x,v=q.z-Z-d.z;
       return abs(q.y-d.y)<1.96&&abs(u*cos(d.ry)-v*sin(d.ry))<d.w*.5+1.19&&abs(u*sin(d.ry)+v*cos(d.ry))<2.22
     }
     const open=close(p)||islandFamily.actors.some(a=>a.mesh.visible&&close(a.mesh.position));
     d.v+=((open?1:0)-d.v)*(1-Math.exp(-(open?19:5)*dt));
     const l=d.s*d.w*(.25+.521*d.v);
     d.o.position.x=d.x+l*cos(d.ry);d.o.position.z=d.z-l*sin(d.ry);
   }
   if(root.visible)draws.roof.material.emissiveIntensity=.097+.914*state.currentSkyMix;
   fire.scale.y=.94+.12*sin(9*t)+.061*cos(14*t);
   if(x*x+z*z<42*42){
     const a=water.geometry.attributes.position;
     for(let i=0;i<a.count;i++)a.setZ(i,.029*sin(a.getX(i)*3.6+t*2.4)*cos(a.getY(i)*3.3+.8*t));
     a.needsUpdate=true;
     foam.position.set(.119*sin(t),.032+.027*sin(t*2.72),.124*cos(t*1.27));
     spill.position.y=.016*cos(t*4.2);if(!skipper){skiff.position.y=.034+.09*sin(1.7*t);skiff.rotation.z=.059*cos(t*1.39)}
   }
   swing.rotation.x=(view()==='swing'?.316:.029)*sin(1.77*t);
   horse.rotation.x=view()==='horse'?.194*sin(3.22*t):0;
   for(let i=0;i<5;i++){
     const o=blocks[i],stack=i<(diary.blocks%6);
     o.position.set(stack?4.31:4.48+.416*i,stack?U+.132+i*.26:U+1.241,stack?-3.84:-5.03);
     o.rotation.y=stack?.22*sin(i*4):0
   }
   toy.visible=view()==='teddy';tray.visible=false;
   if(Villa.swimming(p)){
     wet-=dt;
     if(wet<=0){spawnExpandingRing(local(x,6.029,z),0xd8fff6,.13,1.32,.86);wet=.56}
   }
   if(meal)serve(t,dt);
 }
 // Every trigger belongs to one floor. A wall or a floor between the
 // traveller and a prop must not turn a nearby action into a shortcut.
 const spots=[
   ['hearth','🔥 壁爐',-5.68,Y,2.36,1.57],['album','🖼️ 翻家庭相簿',-5.64,Y,3.93,1.54],
   ['read','📖 讀睡前故事',-3.43,Y,-2.33,1.56],
   ['cook','🥣 在中島做料理',3.23,Y,-1.96,1.64],['cook','🍳 開火做料理',5.41,Y,-4,1.8],
   ['dinner','🍽️ 叫大家吃飯',3.92,Y,1.19,2.94],['feed','🐾 替法鬥加餐',4.73,Y,4.65,1.56],
   ['bed','🛏️ 爬上小床',2.57,U,3.94,2.01],['story','🌙 說晚安',-4.36,U,1.71,1.99],
   ['horse','🐴 騎搖搖馬',4.86,U,1.69,1.73],['blocks','🧱 疊積木',4.49,U,-4.32,2.27],
   ['teddy','🧸 抱抱小熊',5.26,U,4.46,1.51],
   ['star','🔭 看星星',8.44,U,-.94,1.91],['sea','🌊 陽台吹風',8.46,U,3.02,1.64],
   ['water','🌷 澆花',-2.7,6,7.55,1.87],['water','🌷 澆花',2.7,6,7.55,1.87],
   ['oven','🍕 烤窯烤披薩',-5.86,Y,-6.7,1.74],['tea','🫖 露臺喝茶',-3.39,Y,-7.33,1.83],
   ['supper','🥗 全家露臺晚餐',4.43,Y,-8,2.63],
   ['swing','🌸 盪鞦韆',7.05,6,-12.28,2.32],['ball','🎾 陪法鬥玩球',4.22,6,-14.72,2.36],
   ['sun','🌤️ 躺椅曬太陽',-9.81,6.09,-13.67,1.93],['sun','🌤️ 躺椅曬太陽',-9.81,6.09,-16.2,1.85],
   ['dip','💧 池邊踢水',-1.87,6.09,-16.81,1.62],['swim','🏊 下水游泳',-5.22,6.09,-11.9,2.79],
   ['skiff','🛶 划小木舟',2.35,.8,-35.82,1.69]
 ];
 function closest(){
   if(state.gliding||state.cinematicTimer>0||state.trainRiding||state.ferrisRiding||state.balloonRiding||state.buildMode||state.sailing||state.sittingSpot||state.fishingPhase!=='idle'||islandFamily.busy)return;
   const p=state.pos,x=p.x-X,z=p.z-Z;
   if(abs(x)>13||z>11||z< -39)return;
   if(state.inWater)return Villa.swimming(p)?['shore','💦 回泳池階梯']:null;
   if(!state.grounded||onStairs(x,z))return;
   let best=null,score=1;
   for(let i=0;i<spots.length;i++){
     const s=spots[i],u=s[2],v=s[4];
     if(abs(s[3]-p.y)>.4||inside(u,v)!==inside(x,z))continue;
     if(s[3]===U&&((x>7)!==(u>7)||x<1.37&&u>1.37||x> -1.37&&u< -1.37))continue;
     const dist=((x-u)**2+(z-v)**2)/(s[5]**2);
     if(dist<score){score=dist;best=s}
   }
   return best;
 }
 function prompt(){
   const s=closest();if(!s)return null;
   const action=s[0],label=action==='hearth'?(diary.fire?'熄滅壁爐':'🔥 點燃壁爐'):
     action==='blocks'&&diary.blocks===5?'收好積木':s[1];
   return {type:'villa',label,action,valid55:()=>closest()?.[0]===action}
 }
 function page(title,text){
   state.whisperTitle=title;state.whisperText=text;state.whisperTimer=5.3
 }
 function gesture(mode,x,z){
   state.facing=Math.atan2(x+X-state.pos.x,z+Z-state.pos.z);
   state.emote=mode;state.emoteTimer=2.12;
   spawnHearts(state.pos.clone().add(new THREE.Vector3(0,1.12,0)),4)
 }
 function rest(villa,name,leave,x,y,z,facing,yaw,pitch=.42){
   const spot={villa,name,leave,x:X+x,y,z:Z+z,facing,returnPos:state.pos.clone(),start:elapsed,yaw:state.camYaw,pitch:state.camPitch};
   state.sittingSpot=spot;state.emote=null;state.emoteTimer=0;
   state.pos.set(spot.x,spot.y,spot.z);state.facing=facing;state.vel.set(0,0,0);
   state.inWater=false;state.camYaw=yaw;state.camPitch=pitch;
   state.nearestInteract=null;state._smoothCamTarget=null;
   updateView();return spot
 }
 function leave(s){
   if(meal){islandFamily.banquet(false);meal=null}
   state.pos.copy(s.returnPos);state.camYaw=s.yaw;state.camPitch=s.pitch;
   state.vel.set(0,0,0);state.grounded=true;state.inWater=false;
   if(s.sky&&state.skyMode==='night'){state.skyMode=s.sky;state.currentSkyMix=s.mix}
   playerGroup.rotation.set(0,state.facing,0,'YXZ');
   state._smoothCamTarget=null;toy.visible=tray.visible=false;Villa.sync()
 }
 function dine(kind){
   if(meal||state.sittingSpot||!islandFamily.members.dad)return;
   const indoor=kind==='dinner',x=indoor?3.92:4.43,z=indoor?1.19:-8;
   rest(kind,indoor?'一家人的晚餐':'海風裡的晚餐','離席',x,Y+.58,z+(indoor?.985:1.01),PI,indoor?2.84:-2.79,.39);
   meal={x,z,indoor,age:0};
   showToast(diary.bakes?'剛出爐的披薩，大家趁熱吃！':'爸爸端來熱湯，法鬥也湊過來了。',2450)
 }
 function bite(a,t){
   const k=.5+.5*sin(3.57*t),j=a.j;
   j['arm-1'].rotation.x=-.82-.34*k;j['elbow-1'].rotation.x=-.68-1.05*k;
   j.head.rotation.x+=.112*k;j.mouth.scale.y+=.18*k
 }
 function serve(t,dt){
   if(view()!=='dinner'&&view()!=='supper'){
     islandFamily.banquet(false);meal=null;return
   }
   const {x,z,indoor}=meal,u=meal.age+=dt;
   tray.visible=true;tray.position.set(x,Y+.806,z);
   for(const a of islandFamily.actors){
     const id=a.id;
     const dog=id==='pup',s=id==='dad'?-1:1;
     a.mesh.visible=true;a.trip='family-table';
     a.mesh.position.set(X+x+(dog?-1.093:s*(indoor?1.452:1.397)),Y+(dog?0:.18),Z+z+(dog?(indoor?1.32:1.02):0));
     a.mesh.rotation.y=dog?1.3:-s*PI/2;
     a.mode=dog?(u<6?'eat':'sit'):'seat';
     familyMotion.pose(a,a.mode,t+a.offset,dt,0,s*.23*sin(u));
     if(!dog){a.spoon.visible=true;bite(a,t+a.offset)}
   }
   if(littleGirl){hipLantern.visible=false;familyMotion.pose(littleGirl,'seat',t,dt,0,.37*sin(2.01*u));bite(littleGirl,t)}
   if(u>=9.6){
     meal=null;diary.meals++;save();islandFamily.banquet(true);
     IslandRail.stand();updateView();audio.playShardCollect(4);
     showToast(islandFamily.status.meals===1?'第一張全家福，掛在客廳裡了！':'法鬥把碗舔得亮晶晶，媽媽笑著收走盤子。',2600)
   }
 }
 function board(){
   if(!openHull(X+5.04,Z-35.9,PI)){showToast('等碼頭外的水面空出來再試一次。');return}
   moored={...boatState};skipper=true;
   Object.assign(boatState,{x:X+5.04,z:Z-35.9,yaw:PI,speed:0});
   boatGroup.visible=false;state.sailing=true;state.vel.set(0,0,0);
   state.camYaw=0;state.camPitch=.26;audio.playSplash();
   showToast('推搖桿划船，離船後木舟會回到別墅。',2900)
 }
 function row(t){
   if(!state.sailing){dock();return}
   skiff.position.set(boatState.x-X,.075*sin(t*1.7),boatState.z-Z);
   skiff.rotation.set(0,boatState.yaw,.048*cos(t*1.61),'YXZ');
   const effort=min(1,abs(boatState.speed)*.3);
   for(const s of [-1,1])draws['oar'+s].rotation.set(0,-s*.54*sin(t*4.08)*effort,s*(.022-effort*(.247+.229*cos(t*4.08))),'YXZ')
 }
 function dock(){
   if(!skipper)return false;
   skipper=false;Object.assign(boatState,moored);moored=null;
   for(const s of [-1,1])draws['oar'+s].rotation.set(0,s*PI/2,0);
   boatGroup.visible=true;skiff.position.set(5.04,0,-35.9);skiff.rotation.set(0,0,0);
   return true
 }
 function use(k){
   const spot=closest();if(spot?.[0]!==k)return;
   const p=state.pos,x=p.x-X,z=p.z-Z;
   switch(k){
     case 'dinner':case 'supper':return dine(k);
     case 'ball':return islandFamily.gather('ball');
     case 'skiff':return board();
     case 'cook':return openCookModal('recipes');
     case 'oven':
       gesture('work',-6.24,-7);diary.bakes++;audio.playShardCollect(4);
       showToast('披薩烤好了！到右邊露臺餐桌叫家人開飯。',2850);break;
     case 'hearth':
       diary.fire=!diary.fire;gesture('work',-6.23,3.14);
       showToast(diary.fire?'木柴劈啪作響，來沙發坐坐吧。':'留一點餘溫，晚安。',2250);break;
     case 'album':{
       const {meals,games}=islandFamily.status;
       gesture('wave',-6.23,3.04);
       const pages=[['相簿 · 一家人',meals?'第一次一起吃飯的照片，現在就掛在壁爐上。':'第一頁還空著。找爸媽一起吃頓飯吧！'],
        ['相簿 · 一頓飯的時間','一起吃飯 '+meals+' 次，烤了 '+diary.bakes+' 份披薩。'],
        ['相簿 · 草地上的腳印','陪法鬥玩了 '+games+' 場球，盪過 '+diary.swing+' 次鞦韆。'],
        ['相簿 · 窗外的海','在陽台數了 '+diary.stars+' 次星星，給花澆了 '+diary.garden+' 次水。']];
       page(...pages[book++%pages.length]);return
     }
     case 'read':
       gesture('play',-3.43,-3);
       page('小燈塔的睡前故事',['那晚，雲遮住月亮。小燈塔踮起腳，替海面點了一盞燈。','一艘木舟跟著光回了家。岸上，有兩雙大鞋和四個小腳印。','後來，燈塔每晚都收到三盞小小的回信。是別墅的三扇窗。'][diary.nights%3]);diary.nights++;break;
     case 'feed':gesture('pet',4.7,4.7);islandFamily.feed();showToast('飼料補好了，法鬥聞著香味就會來。',2200);return;
     case 'water':gesture('water',spot[2],6.19);diary.garden++;
       audio.playSplash();showToast(diary.garden===1?'花苞開了！門廊多了幾簇新花。':'花瓣上閃著小水珠。',2100);break;
     case 'story':gesture('hug',-4.42,3.68);page('爸爸媽媽的晚安','「明早醒來，記得看看枕頭旁邊。法鬥最愛把球藏在那裡。」');return;
     case 'blocks':
       diary.blocks=(diary.blocks+1)%6;gesture('work',4.31,-4.05);audio.playShardCollect(2+diary.blocks);
       showToast(['一塊一塊收回架上。','紅瓦當地基。','加一扇綠窗。','藍色是大海。','點亮一層燈光。','小燈塔蓋好了！'][diary.blocks],1570);break;
     case 'bed':return rest(k,'躺在小床聽海浪','起床',2.57,U+.83,3.97,0,-1.5,.57);
     case 'teddy':return rest(k,'抱著小熊','放下小熊',x,U+.02,z,PI,2.82,.38);
     case 'horse':return rest(k,'騎著小木馬','下木馬',4.86,U+.81,1.69,0,.85,.34);
     case 'tea':return rest(k,'藤架下的午茶','站起來',-2.826,Y+.57,-7.57,-1.97,-2.52,.42);
     case 'sea':return rest(k,'陽台上聽海風','站起來',x<8.46?7.89:9.03,U+.58,3.67,PI,.03,.29);
     case 'star':{
       const s=rest(k,'陽台觀星','收起望遠鏡',8.43,U,-.04,PI,0,.26);
       s.sky=state.skyMode;s.mix=state.currentSkyMix;
       state.skyMode='night';state.currentSkyMix=1;diary.stars++;
       page('海邊的星空','把望遠鏡往上抬，看看星星從哪裡升起。');break
     }
     case 'swing':diary.swing++;rest(k,'花樹下盪鞦韆','下鞦韆',7.05,6.64,-12.28,0,-.65,.29);break;
     case 'sun':return rest(k,'在池畔曬太陽','站起來',-9.81,6.61,spot[4],0,1.76,.41);
     case 'dip':return rest(k,'池畔踢水','站起來',-1.99,6.12,-16.81,-PI/2,-1.08,.32);
     case 'swim':case 'shore':{
       const enter=k==='swim';p.set(X+max(-7.58,min(-2.91,x)),enter?5.56:6.09,Z+(enter?-14.34:-11.65));
       state.inWater=enter;state.grounded=!enter;state.facing=enter?PI:0;state.vel.set(0,0,0);state.emote=null;
       audio.playSplash();spawnExpandingRing(local(p.x-X,6.04,enter?-14.35:-12.79),0xc9f6ff,.54,2.37,.73);return
     }
   }
   save()
 }
 function mode(base){
   if(view()==='bed')return 'sleep';
   if(view()==='teddy')return 'hug';
   if(view()==='star')return 'idle';
   return base
 }
 function pose(t,dt){
   const k=view(),a=state.sittingSpot;
   scarfRibbon.visible=!(littleGirl&&(k||state.inHouse||state.inWater||skipper));
   if(!littleGirl||!k&&!skipper)return;
   hipLantern.visible=false;
   const j=littleGirl.j,p=playerGroup.position,r=playerGroup.rotation;
   const u=t-(a?.start||0);
   if(k){p.copy(state.pos);p.y-=.36;r.set(0,state.facing,0,'YXZ')}
   if(k==='swing'||k==='horse'){
     const swinging=k==='swing',ang=(swinging?swing:horse).rotation.x;
     const y=swinging?-2.665:.752,d=swinging?.033:-.096;
     p.y=(swinging?9.311:U+.06)+(y-.36)*cos(ang)-d*sin(ang);
     p.z=Z+(swinging?-12.28:1.69)+(y-.36)*sin(ang)+d*cos(ang);
     r.x=ang;
     for(const s of [-1,1]){
       j['thigh'+s].rotation.z=s*(swinging?.09:.61);
       j['arm'+s].rotation.set(swinging?-1.63:-1.25,0,s*(swinging?.74:.08));
       j['elbow'+s].rotation.x=swinging?-1.01:-.49;
       if(swinging)j['calf'+s].rotation.x-=.27+.36*cos(1.77*t)
     }
   }else if(k==='bed'){
     p.set(X+2.57,U+1.151,Z+3.536);r.set(-PI/2,PI,0,'YXZ');
     j.eyes.scale.y=.031;j.head.rotation.y=.195*sin(.87*u);
   }else if(k==='star'){p.y=U;j.head.rotation.x=-.34}
   else if(k==='teddy'){
     p.y=U+.018;toy.position.set(p.x-X,p.y+.457,p.z-Z-.295);
     toy.rotation.y=PI;toy.rotation.z=.09*cos(2.55*u);j.head.rotation.x=.213;
     for(const s of [-1,1]){
       j['arm'+s].rotation.set(-.933,0,-s*.06);
       j['elbow'+s].rotation.set(-1.19,-s*.8,-s*.08)
     }
   }else if(k==='sun'){j.spine.rotation.x=-.526;j.eyes.scale.y=.06}
   else if(k==='dip')for(const s of [-1,1])j['calf'+s].rotation.x+=s*.566*sin(t*4);
   else if(k==='tea')bite(littleGirl,t);
   else if(skipper){
     const v=sin(t*4.08);
     p.y=skiff.position.y+.088;r.x=.04+.161*v*min(1,boatState.speed*.2);
     for(const s of [-1,1]){j['arm'+s].rotation.x=-1.18+.31*v;j['elbow'+s].rotation.x=-.76-.4*v}
   }
 }
 return {art,tick,pose,mode,range,lift,camera:cameraPass,prompt,use,leave,diary,dine,dock,
    get serving(){return !!meal},get rowing(){return skipper}};
})();
