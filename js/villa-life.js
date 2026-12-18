'use strict';
const VillaLife=(()=>{
 const {X,Y,Z,U,inside,onStairs,balcony}=Villa,{abs,min,max,sin,cos,PI,hypot}=Math;
 const art=buildVillaArt(),{draws,doors,root,water,blocks,horse,fire,foam,swing,spill,skiff,toy,tray,blooms}=art;
 const local=(x,y,z)=>new THREE.Vector3(x+X,y,z+Z);
 const key='sunset-villa-24',diary={fire:true,blocks:0,garden:0,bakes:0,nights:0,stars:0,swing:0,meals:0};
 try{let o=JSON.parse(trialStorage.getItem(key));if(o)for(const k in diary)if(typeof diary[k]===typeof o[k])diary[k]=o[k]}catch(_){}
 const save=()=>{try{trialStorage.setItem(key,JSON.stringify(diary))}catch(_){}};
 let elapsed=0,loft=false,skipper=false,moored=null,meal=null,book=0;
 const view=()=>state.sittingSpot?.villa;
 function range(){
   const k=view();
   if(k==='star')return 2.79;
   if(k==='swing')return 4.79;
   if(k==='bed'||k==='horse'||k==='teddy')return 3.12;
   if(k==='sun'||k==='sea'||k==='tea'||k==='dip')return 4.53;
   if(k==='supper')return 5.35;
   if(state.inHouse&&k)return k==='dinner'?4.18:5.78;
   if(meal)return 6.82;
   return 0;
 }
 // Clip the actual segment against each interval. Sampling along it used
 // to miss slender posts and alternately reveal and hide large sections.
 function through(x,y,z,dx,dy,dz,x0,x1,y0,y1,z0,z1){
   let a=0,b=1;
   if(abs(dx)<1e-6){if(x<x0||x>x1)return false}
   else{const l=(x0-x)/dx,r=(x1-x)/dx;a=max(a,min(l,r));b=min(b,max(l,r))}
   if(abs(dz)<1e-6){if(z<z0||z>z1)return false}
   else{const l=(z0-z)/dz,r=(z1-z)/dz;a=max(a,min(l,r));b=min(b,max(l,r))}
   if(abs(dy)<1e-6){if(y<y0||y>y1)return false}
   else{const l=(y0-y)/dy,r=(y1-y)/dy;a=max(a,min(l,r));b=min(b,max(l,r))}
   return a<=b
 }
 const {display}=VillaCamera;
 let exposed=false;
 function cameraPass(target,dt,reset=false){
   const cam=camera.position;
   if(view()==='star'){
     cam.set(X+9.89,U+2.864,Z-2.36);
     target.set(cam.x+6.8+sin(elapsed*.21)*2+13*sin(state.camYaw),cam.y+6+14*state.camPitch,cam.z-13*cos(state.camYaw));
   }
   const shown=VillaCamera.frame(target,dt);
   camera.lookAt(shown);
   layers(dt,reset||VillaCamera.covered);
   return shown
 }
 function layers(dt,reset){
   const p=state.pos,x=p.x-X,y=p.y,z=p.z-Z,cam=camera.position,a=cam.x-X,b=cam.z-Z;
   const dist2=a*a+b*b,near=x*x+z*z;
   root.visible=skipper||dist2<142*142||near<96*96;
   if(!root.visible){exposed=false;return}
   const stair=onStairs(x,z)&&y<U+.5&&y>Y-.2;
   const atDoors=abs(x)<2.07&&abs(z)<7.66&&y>Y-.65&&y<Y+2.8;
   const across=(l,r,t,end,h1,h2)=>through(x,y+1,z,a-x,cam.y-y-1,b-z,l,r,h1,h2,t,end);
   const pad=exposed&&!reset?.71:.21;
   const room=exposed=y<U+3.35&&(state.inHouse||atDoors||near<625&&
     across(-7.23-pad,7.23+pad,-5.93-pad,5.93+pad,5.89,U+6.95));
   // Bring up the landing as the traveller rounds the L. Keep the lower
   // floor through the open stairwell until it is actually out of view.
   const upstairs=y<U+3.35&&(stair?y>=U-1.21:y>U-.41);
   loft=room&&upstairs;
   const approaching=abs(x)<3.18&&abs(z)<10.65&&y>Y-.7&&y<Y+2.8;
   // When walking out the rear door the camera can still be in the
   // kitchen. Clear that foreground until the eye is past the patio.
   const leaving=room&&!state.inHouse&&(z< -8.7||z>8.21||abs(x)>8.78);
   const interior=!leaving&&(room||approaching||dist2<29*29&&doors.some(d=>d.key!=='east'&&d.v>.018));
   const low=!loft||stair;
   const shell=room||approaching||inside(a,b)&&cam.y>Y-.4&&cam.y<U+3.32;
   const nearHouse=near<25*25,d=dist2<78*78;
   // Crossing a wall plane only changes the portion between the eye and
   // the child. The rest of the wall and its windows remain in the scene.
   const farSide={north:b>1,south:b< -1,east:a< -1,west:a>1};
   const inShade=across(-7.4,-1,-10,-5.11,8.1,10.8)||z< -5.34&&z> -10.3&&x< -1.03&&x> -7.6&&y<Y+2.78;
   const rearHidden=!room&&b>7&&abs(a)<5.8&&cam.y<13.7;
   const frontHidden=!room&&b< -7&&abs(a)<5.72&&cam.y<13.7;
   const eaves=nearHouse&&(across(-8.1,8.1,-6.48,6.52,13.04,17.29)||across(6.76,10.54,-2.82,5.96,12.4,14.21));
   const offPier=z< -10&&z> -52&&abs(x)<27&&y<5.98&&!Villa.swimming(p);
   const seaCut=offPier?(state.sailing?2.58:.78):0;
   // Widen the foreground opening for the deep stone plinth. A narrow
   // aperture alone leaves the camera staring at the inside of the pool.
   const cliff=seaCut&&x>-26&&x<15&&z> -45&&min(x,a)<1.52?seaCut:0;
   const width=cliff?10.4*(1-smoothstep(-.72,1.52,min(x,a)))*
     (1-smoothstep(4.7,5.98,y))*smoothstep(-33.7,-27,max(z,b)):0;
   const bank=seaCut&&across(-.8,10,-20.32,-9.33,-1,6.65);
   const nearCut=nearHouse?.78:0,seat=view();
   // Use a smaller opening for slender rails and furniture so the edges
   // of a stair flight remain in view as the child climbs between them.
   const railCut=nearCut*.43,propCut=nearCut*.64;
   // Side walls are opaque while both endpoints are in the room.
   const occluder={
     west:smoothstep(6.44,6.89,-min(a,x)),east:smoothstep(6.44,6.89,max(a,x)),
     north:smoothstep(5.04,5.49,-min(b,z)),south:smoothstep(5.04,5.49,max(b,z))
   };
   const slab=nearCut*smoothstep(U-.72,U-.28,max(cam.y,y+1.02))*(1-smoothstep(U+.02,U+.27,min(cam.y,y+1.02)));
   VillaCamera.begin(cam,p,dt,reset);
   for(const {o,level,name} of art.sections){
     let show=true,radius=0,wide=0;
     switch(level){
       case 'down':case 'up':{
         const side=o.userData.face;
         show=shell||interior||!farSide[side]||dist2<=12*12;
         if(shell||nearHouse&&!show)radius=nearCut*occluder[side];
         break
       }
       case 'roof':show=!room&&!eaves;radius=(room||eaves)?nearCut:0;break;
       case 'ceiling':show=shell;radius=slab;break;
       case 'loft':show=shell;radius=name==='guard'?railCut:slab;break;
       case 'cover':show=!frontHidden;radius=nearCut;break;
       case 'porch':show=!frontHidden;radius=nearCut;break;
       case 'terrace':show=!(room&&!upstairs&&a>6.2&&x<6.84)&&!(room&&x>9.6&&y<U);radius=nearCut;break;
       case 'partition':{
         const u=name==='partition1'?1.32:-1.32;
         show=shell;radius=nearCut*(1-smoothstep(0,.34,max(0,min(x,a)-u,u-max(x,a))));
         break
       }
       case 'stairs':show=interior;radius=name==='handles'?railCut:nearCut;break;
       case 'living':{
         show=low&&interior&&(name!=='fire'||diary.fire);
         const dining=seat==='dinner'&&(name==='dining'||name==='pendant'&&cam.y<Y+2.76);
         radius=dining?0:propCut;
         break
       }
       case 'child':case 'parents':
         show=loft||stair;
         // The mattress and rocking horse support the child in these poses.
         radius=(seat==='bed'&&name==='child'||seat==='horse'&&name==='horse')?0:propCut;
         break;
       case 'shade':show=d&&!inShade&&!rearHidden&&!(room&&b< -5.02);radius=nearCut;break;
       case 'deck':show=d&&(name==='deck'||!rearHidden);radius=nearCut;break;
       case 'tree':show=d;radius=nearCut;break;
       case 'garden':
         if(name==='skiff'||name==='blooms')continue;
         show=d||name==='poolDeck'||name==='jetty'||name==='lawn'||name==='spill';
         if(name==='poolDeck'||name==='foam'||name==='spill'){radius=cliff;wide=width}
         if(bank&&name==='lawn')radius=seaCut;
         if(name==='tree'||name==='swing'||name==='canopy')radius=nearCut;
         if(name==='jetty'&&offPier)radius=state.sailing?seaCut:.52;
         break;
       case 'prop':continue;
       default:
         if(name==='light'){show=!frontHidden;radius=nearCut}
     }
     display(o,show,radius,near>33*33,wide);
   }
   display(water,dist2<120*120,cliff,true,width);
   display(blooms,!frontHidden&&diary.garden>0,nearCut);
   skiff.visible=skipper||d;
   const home=window.islandFamily;
   if(home){
     if(!(interior&&low))home.hidePrep();
     const f=home.layers;
     if(f.room){
       f.room.visible=interior&&low;
       if(f.portrait)f.portrait.visible=draws.hearth.visible&&home.hasPhoto;
     }
     if(f.yard)f.yard.visible=d;
     for(const actor of home.actors){
       const v=actor.mesh.position,up=v.y>U-.37;
       if(!actor.mesh.visible)continue;
       if(room&&inside(v.x-X,v.z-Z)&&up!==upstairs&&abs(v.y-y)>2.03&&!onStairs(v.x-X,v.z-Z))actor.mesh.visible=false;
     }
   }
   // Low furniture below the sight line stays put. Only cut the individual
   // foreground surfaces of high items, including furniture moved by players.
   for(const e of indoorBuilds){
     const show=interior&&((e.y>Y+2)?loft:low);
     if(!show&&!e.mesh.visible)continue;
     if(!e.mesh.hasEventListener('removed',VillaCamera.release))e.mesh.addEventListener('removed',VillaCamera.release);
     const v=bounds57.get(e.type),u=rect57(e),w=abs(u.c)*u.w+abs(u.t)*u.d,h=abs(u.t)*u.w+abs(u.c)*u.d;
     const cut=show&&(!state.sittingSpot||e.restRef!==state.sittingSpot)&&across(u.x-X-w-.4,u.x-X+w+.4,u.z-Z-h-.4,u.z-Z+h+.4,e.y+.13,e.y+v.height+.38);
     let live=false;
     e.mesh.traverse(child=>{
       if(!child.isMesh)return;
       display(child,show,cut?.77:0,reset||!nearHouse||state.buildMode);
       if(child.visible)live=true
     });
     e.mesh.visible=live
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
     // The sink is inside the broad rear-door approach zone. A parent
     // already working there is stationary. Keep all crossing triggers.
     const open=close(p)||islandFamily.actors.some(a=>
       a.mesh.visible&&a.job!=='wash'&&a.job!=='stir'&&close(a.mesh.position));
     d.v+=((open?1:0)-d.v)*(1-Math.exp(-(open?19:5)*dt));
     const l=d.s*d.w*(.25+.521*d.v);
     // Recess the fittings as each leaf slides into its wall pocket.
     d.o.scale.z=1-.61*smoothstep(.09,.82,d.v);
     d.o.position.x=d.x+l*cos(d.ry);d.o.position.z=d.z-l*sin(d.ry);
   }
   if(root.visible)draws.floor.material.emissiveIntensity=.097+.914*state.currentSkyMix;
   fire.scale.y=.94+.12*sin(9*t)+.061*cos(14*t);
   if(x*x+z*z<42*42){
     foam.position.set(.119*sin(t),.032+.027*sin(t*2.72),.124*cos(t*1.27));
     spill.position.y=.016*cos(t*4.2);
     if(!skipper){skiff.position.y=freeboard(X+5.04,Z-35.9,t);skiff.rotation.z=.04*cos(t*1.39)}
   }
   swing.rotation.x=(view()==='swing'?.316:.029)*sin(1.77*t);
   horse.rotation.x=view()==='horse'?.194*sin(3.22*t):0;
   for(let i=0;i<5;i++){
     const o=blocks[i],stack=i<(diary.blocks%6);
     o.position.set(stack?4.31:4.48+.416*i,stack?U+.132+i*.26:U+1.241,stack?-3.84:-5.03);
     o.rotation.y=stack?.22*sin(i*4):0
   }
   toy.visible=view()==='teddy';tray.visible=false;
   if(meal)serve(t,dt);
 }
 // Every trigger belongs to one floor. A wall or a floor between the
 // traveller and a prop must not turn a nearby action into a shortcut.
 const spots=[
   ['hearth','🔥 壁爐',-5.68,Y,2.36,1.57],['album','🖼️ 翻家庭相簿',-5.64,Y,3.93,1.54],
   ['read','📖 讀睡前故事',-3.43,Y,-2.33,1.56],
   ['cook','🥣 在中島做料理',3.23,Y,-1.96,1.64],['cook','🍳 開火做料理',5.41,Y,-4,1.8],
   ['dinner','🍽️ 叫大家吃飯',3.92,Y,1.19,2.94],['feed','🐾 替熊熊加餐',4.73,Y,4.65,1.56],
   ['bed','🛏️ 爬上小床',2.57,U,3.94,2.01],['story','🌙 說晚安',-4.36,U,1.71,1.99],
   ['horse','🐴 騎搖搖馬',4.86,U,1.69,1.73],['blocks','🧱 疊積木',4.49,U,-4.32,2.27],
   ['teddy','🧸 抱抱小熊',5.26,U,4.46,1.51],
   ['star','🔭 看星星',8.44,U,-.94,1.91],['sea','🌊 陽台吹風',8.46,U,3.02,1.64],
   ['water','🌷 澆花',-2.7,6,7.55,1.87],['water','🌷 澆花',2.7,6,7.55,1.87],
   ['oven','🍕 烤窯烤披薩',-5.86,Y,-6.7,1.74],['tea','🫖 露臺喝茶',-3.39,Y,-7.33,1.83],
   ['supper','🥗 全家露臺晚餐',4.43,Y,-8,2.63],
   ['swing','🌸 盪鞦韆',7.05,6,-12.28,2.32],['ball','🎾 陪熊熊玩球',4.22,6,-14.72,2.36],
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
   VillaCamera.change();
   const spot={villa,name,leave,x:X+x,y,z:Z+z,facing,returnPos:state.pos.clone(),start:elapsed,yaw:state.camYaw,pitch:state.camPitch};
   state.sittingSpot=spot;state.emote=null;state.emoteTimer=0;
   state.pos.set(spot.x,spot.y,spot.z);state.facing=facing;state.vel.set(0,0,0);
   state.inWater=false;state.camYaw=yaw;state.camPitch=pitch;
   state.nearestInteract=null;state._smoothCamTarget=null;
   updateView();return spot
 }
 function leave(s){
   VillaCamera.change();
   if(meal)endDinner(false)
   state.pos.copy(s.returnPos);state.camYaw=s.yaw;state.camPitch=s.pitch;
   state.vel.set(0,0,0);state.grounded=true;state.inWater=false;
   if(s.sky&&state.skyMode==='night'){state.skyMode=s.sky;state.currentSkyMix=s.mix}
   playerGroup.rotation.set(0,state.facing,0,'YXZ');
   state._smoothCamTarget=null;toy.visible=tray.visible=false;Villa.sync()
 }
 function dine(kind){
   if(meal||state.sittingSpot||!islandFamily.members.dad)return;
   const indoor=kind==='dinner',x=indoor?3.92:4.43,z=indoor?1.19:-8;
   rest(kind,indoor?'一家人的晚餐':'海風裡的晚餐','離席',x,Y+.58,z+(indoor?.985:1.01),PI,indoor?2.97:-2.79,indoor?.28:.39);
   meal={x,z,indoor,age:0,seatX:art.seatFamily(indoor,true)};
   showToast(diary.bakes?'剛出爐的披薩，大家趁熱吃！':'爸爸端來熱湯，熊熊也湊過來了。',2450)
 }
 function bite(a,t){
   const k=.5+.5*sin(3.57*t),j=a.j;
   j['arm-1'].rotation.x=-.82-.34*k;j['elbow-1'].rotation.x=-.68-1.05*k;
   j.head.rotation.x+=.112*k;j.mouth.scale.y+=.18*k
 }
 function endDinner(done){
   art.seatFamily(meal.indoor,false);
   meal=null;islandFamily.banquet(done)
 }
 function serve(t,dt){
   if(view()!=='dinner'&&view()!=='supper'){
     endDinner(false);return
   }
   const {x,z,indoor}=meal,u=meal.age+=dt;
   tray.visible=true;tray.position.set(x,Y+.806,z);
   for(const a of islandFamily.actors){
     const id=a.id;
     const dog=id==='pup',s=id==='dad'?-1:1;
     a.mesh.visible=true;a.trip='family-table';
     a.mesh.position.set(X+x+(dog?-1.093:s*meal.seatX),Y+(dog?0:.18),Z+z+(dog?(indoor?1.32:1.02):0));
     a.mesh.rotation.y=dog?1.3:-s*PI/2;
     a.mode=dog?(u<6?'eat':'sit'):'seat';
     familyMotion.pose(a,a.mode,t+a.offset,dt,0,s*.23*sin(u));
     if(!dog){a.spoon.visible=true;bite(a,t+a.offset)}
   }
   if(littleGirl){hipLantern.visible=false;familyMotion.pose(littleGirl,'seat',t,dt,0,.37*sin(2.01*u));bite(littleGirl,t)}
   if(u>=9.6){
     diary.meals++;save();endDinner(true);
     IslandRail.stand();updateView();audio.playShardCollect(4);
     showToast(islandFamily.status.meals===1?'第一張全家福，掛在客廳裡了！':'熊熊把碗舔得亮晶晶，媽媽笑著收走盤子。',2600)
   }
 }
 function board(){
   if(!openHull(X+5.04,Z-35.9,PI)){showToast('等碼頭外的水面空出來再試一次。');return}
   moored={...boatState};skipper=true;
   islandPost.mark('skiff');
   Object.assign(boatState,{x:X+5.04,z:Z-35.9,yaw:PI,speed:0});
   boatGroup.visible=false;state.sailing=true;state.vel.set(0,0,0);
   audio.playSplash();
   showToast('推搖桿划船，離船後木舟會回到別墅。',2900)
 }
 function freeboard(x,z,t){
   // Same two swells as the ocean vertex shader. The keel stays below
   // their trough and the floorboards above their crest during a roll.
   return .119+.071*sin(x*.09+t*1.3)+.059*cos(z*.11+t*1.1);
 }
 function row(t){
   if(!state.sailing){dock();return}
   skiff.position.set(boatState.x-X,freeboard(boatState.x,boatState.z,t),boatState.z-Z);
   skiff.rotation.set(0,boatState.yaw,.048*cos(t*1.61),'YXZ');
   const effort=min(1,abs(boatState.speed)*.3);
   const fold=1-smoothstep(3.08,4.46,hypot(skiff.position.x-1.97,skiff.position.z+35.9));
   for(const s of [-1,1])draws['oar'+s].rotation.set(0,s*(fold*PI/2-(1-fold)*.54*sin(t*4.08)*effort),s*(.022-effort*(.247+.229*cos(t*4.08))),'YXZ')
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
   if(k==='album'||k==='hearth')islandPost.mark(k);
   if(k==='blocks'||k==='horse'||k==='teddy')islandPost.mark('play');
   if(k==='feed')islandPost.mark('pup');
   if(k==='swim')islandPost.mark('swim');
   const p=state.pos,x=p.x-X,z=p.z-Z;
   switch(k){
     case 'dinner':case 'supper':return dine(k);
     case 'ball':return islandFamily.gather('ball');
     case 'skiff':return board();
     case 'cook':return openCookModal('recipes');
     case 'oven':
       gesture('work',-6.24,-7);diary.bakes++;audio.field?.cook();audio.playShardCollect(4);
       showToast('披薩烤好了！到右邊露臺餐桌叫家人開飯。',2850);break;
     case 'hearth':
       diary.fire=!diary.fire;gesture('work',-6.23,3.14);
       showToast(diary.fire?'木柴劈啪作響，來沙發坐坐吧。':'留一點餘溫，晚安。',2250);break;
     case 'album':{
       const {meals,games}=islandFamily.status;
       gesture('wave',-6.23,3.04);
       const pages=[['相簿 · 一家人',meals?'第一次一起吃飯的照片，現在就掛在壁爐上。':'第一頁還空著。找爸媽一起吃頓飯吧！'],
        ['相簿 · 一頓飯的時間','一起吃飯 '+meals+' 次，烤了 '+diary.bakes+' 份披薩。'],
        ['相簿 · 草地上的腳印','陪熊熊玩了 '+games+' 場球，盪過 '+diary.swing+' 次鞦韆。'],
        ['相簿 · 窗外的海','在陽台數了 '+diary.stars+' 次星星，給花澆了 '+diary.garden+' 次水。']];
       const [title,line]=pages[book++%pages.length];
       page(title,line+'　到「家人」翻看回憶相簿。');return
     }
     case 'read':
       gesture('play',-3.43,-3);
       page('小燈塔的睡前故事',['那晚，雲遮住月亮。小燈塔踮起腳，替海面點了一盞燈。','一艘木舟跟著光回了家。岸上，有兩雙大鞋和四個小腳印。','後來，燈塔每晚都收到三盞小小的回信。是別墅的三扇窗。'][diary.nights%3]);diary.nights++;break;
     case 'feed':gesture('pet',4.7,4.7);islandFamily.feed();showToast('飼料補好了，熊熊聞著香味就會來。',2200);return;
     case 'water':gesture('water',spot[2],6.19);diary.garden++;
       audio.playSplash();showToast(diary.garden===1?'花苞開了！門廊多了幾簇新花。':'花瓣上閃著小水珠。',2100);break;
     case 'story':gesture('hug',-4.42,3.68);page('爸爸媽媽的晚安','「明早醒來，記得看看枕頭旁邊。熊熊最愛把球藏在那裡。」');return;
     case 'blocks':
       diary.blocks=(diary.blocks+1)%6;gesture('work',4.31,-4.05);audio.playShardCollect(2+diary.blocks);
       showToast(['一塊一塊收回架上。','紅瓦當地基。','加一扇綠窗。','藍色是大海。','點亮一層燈光。','小燈塔蓋好了！'][diary.blocks],1570);break;
     case 'bed':return rest(k,'躺在小床聽海浪','起床',2.57,U+.83,3.97,0,1.84,.52);
     case 'teddy':return rest(k,'抱著小熊','放下小熊',x,U+.02,z,PI,-2.65,.24);
     case 'horse':return rest(k,'騎著小木馬','下木馬',4.86,U+.81,1.69,0,-1.03,.22);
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
       audio.playSplash();state.wasInWater=enter;
       waterMotion.poolStep(p.x,Z+(enter?-14.35:-12.79),enter);return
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
 function plantFeet(){
   if(!state.grounded||state.inWater||state.gliding||state.sittingSpot||state.emote==='sit'||state.emote==='dance'||
      state.sailing||state.trainRiding||state.balloonRiding||state.ferrisRiding||islandFamily.busy)return;
   const x=state.pos.x-X,z=state.pos.z-Z;
   // Start at the low edge, using the same runs and landings as the carpenter.
   const step=familyMotion.stairs;
   // The porch and deck have three wooden caps raised above their step
   // colliders. Use the visible tops; leave both doorway triggers alone.
   if(abs(x)<1.91&&z>7.55&&z<9.65)
     step(littleGirl,playerGroup,'z',-1,Z+9,.4,.15,3,6,0);
   if(abs(x)<1.65&&z< -9.35&&z> -11.46)
     step(littleGirl,playerGroup,'z',1,Z-10.81,.403,.15,3,6,0);
   if(x< -4.96&&x>=-7&&z>=-4.1&&z<1.18)
     step(littleGirl,playerGroup,'z',-1,Z+.5,3.9/11,.2,11,Y,.018);
   if(z< -3.4&&z>=-5.6&&x> -5.61&&x< -2.1)
     step(littleGirl,playerGroup,'x',1,X-4.96,.36,.2,7,Y+2.2,.027);
   if(x>=.73&&x<=3.21&&z< -19.35&&z> -30.66)
     step(littleGirl,playerGroup,'z',1,Z-30,.4,.2,26,.8,.004);
 }
 function pose(t,dt){
   const k=view(),a=state.sittingSpot;
   scarfRibbon.visible=state.ribbonId!=='none'&&!(littleGirl&&(k||state.inHouse||state.inWater||skipper));
   if(littleGirl&&!k&&!skipper)plantFeet();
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
 function locate(k){
   const s=spots.find(p=>p[0]===k);
   if(s)return {x:X+s[2],y:s[3],z:Z+s[4]};
 }
 return {art,tick,pose,mode,range,camera:cameraPass,prompt,use,leave,diary,dine,dock,locate,
    get serving(){return !!meal},get rowing(){return skipper}};
})();
