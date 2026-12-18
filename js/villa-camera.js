'use strict';
// The follow distance blends on the approaches, independently of when doors open.
// The same orbit follows both landings and both ends of the path to the sea.
const VillaCamera=(()=>{
 const {abs,min,max,exp}=Math,{X,Z,Y,U}=Villa;
 const view={active:false,inside:0,range:0,aim:0,limit:-.18,x:0,z:0,onDeck:false};
 const clamp=THREE.MathUtils.clamp;
 let floorPitch=-.18;
 let boarded=false,transfer=0,dx=0,dz=0;
 function track(s,dt){
   const p=s.pos,x=p.x-X,z=p.z-Z;
   // Compensate the discontinuity between the boarding point and the
   // seat. A moving hull and touch steering still have their normal lag.
   const last=s._smoothCamTarget;
   if(boarded!==s.sailing||!last){
     transfer=0;boarded=s.sailing;
     if(last&&abs(x)<19&&z< -18&&z> -49&&last.distanceToSquared(p)<38){
       dx=last.x-p.x;dz=last.z-p.z;transfer=.53
     }
   }
   transfer=max(0,transfer-dt);
   const weight=smoothstep(0,.53,transfer);
   view.x=p.x+weight*dx;view.z=p.z+weight*dz;
   view.onDeck=x>.32&&x<3.69&&z< -15.2&&z> -37.65&&p.y>=.74&&!s.sailing;
   if(!s.inHouse&&s.camPitch<-.18)s.camPitch=min(-.18,s.camPitch+dt*1.04);
   view.active=false;view.inside=0;view.range=0;view.aim=p.y+(s.inHouse?1.05:1.65);view.limit=-.18;
   if(abs(x)>31||z>23||z< -52||p.y>U+5||s.trainRiding||s.balloonRiding||s.ferrisRiding||s.gliding)return view;
   // Fade in from the front path and keep a porch-sized frame until
   // completely past the pergola. The lateral blend includes the balcony.
   const land=smoothstep(4.2,6,p.y)*(1-smoothstep(U+2.8,U+4.8,p.y));
   const porch=(1-smoothstep(5.65,13.54,z))*(1-smoothstep(7.66,16,-z))*
     (1-smoothstep(7.14,13.75,abs(x)))*land;
   const room=max(porch,smoothstep(U-.81,U,p.y)*land*(1-smoothstep(9.91,15,x))*
     (1-smoothstep(2.6,7,abs(z-1.5)))*smoothstep(5,7,x));
   const seaside=(1-smoothstep(12.2,24.3,abs(x+1)))*smoothstep(10.5,21.4,-z)*(1-smoothstep(36,50,-z));
   const coast=seaside*(1-smoothstep(6.62,9,p.y));
   const home=max(room,coast);
   if(!home&&!s.inHouse)return view;
   view.active=true;
   const base=s.sailing?14.2:11.2;
   // Both floors share one preferred distance. Obstacles such as chairs,
   // treads and rails never change it.
   const approach=1-smoothstep(5.67,10.55,max(abs(z),abs(x)-1.4));
   const close=s.sailing?0:approach*smoothstep(.08,.98,room);
   view.inside=close;
   view.range=base-4.78*room-2.86*close-(s.sailing?2.75:1.46)*coast;
   // Interpolate the noses of successive treads. Physics stays stepped
   // so footsteps, landings and furniture tests still use the real floor.
   let y=VillaLife.rowing?.46:p.y;
   if(s.grounded&&!s.sittingSpot&&!s.sailing){
     let h;
     if(Villa.onStairs(x,z)){
       h=x>=-4.96?Y+2.2+.2*clamp(.5+(x+4.96)/.36,0,7):
         Y+.2*clamp(.5+(.5-z)*11/3.9,0,11);
     }else if(x>.73&&x<3.21&&z< -19.8&&z> -30.55)h=6-.2*clamp(.5+(-20-z)/.4,0,26);
     else if(abs(x)<2&&z>7.8&&z<9.24)h=6+.15*clamp((9-z)/.4-.5,0,3);
     else if(abs(x)<1.7&&z< -9.6&&z> -11.04)h=6+.15*clamp((z+10.81)/.4034-.5,0,3);
     if(abs(h-y)<.17)y=h;
   }
   view.aim=y+1.65-.58*room-(s.sailing?.42:.26)*coast;
   if(s.sittingSpot&&s.inHouse){
     const seat=s.sittingSpot.villa;
     if(seat==='bed')view.aim=y+.32;
     else if(seat==='horse'||seat==='dinner')view.aim=y+.67;
   }
   // Only the dock needs the elevated overview. In the house a drag can
   // cross the horizon, even while the follow pivot climbs a staircase.
   view.limit=-.18-.34*close+.684*coast;
   if((s.sittingSpot&&(!s.inHouse||x>7))||islandFamily.closeView)view.limit=-.18;
   return view
 }
 function pitch(manual,v,dt,reset){
   // On leaving the garden or pushing off from the jetty, finish easing
   // down even if the player cleared the blending zone at running speed.
   if(!v.active&&(reset||floorPitch<-.179)){floorPitch=-.18;return manual}
   if(reset||v.inside>.99)floorPitch=v.limit;
   else{
     const delta=(v.limit-floorPitch)*(1-exp(-4.2*dt));
     floorPitch+=clamp(delta,-.29*dt,.33*dt)
   }
   return max(manual,floorPitch)
 }
 function drag(value){
   return clamp(value,state.inHouse?-.52:-.18,1.28)
 }
 const look=new THREE.Vector3();
 function easeCap(span,clear){
   const margin=min(.86,clear*.56);
   if(span<clear-margin)return span;
   return clear-margin*exp((clear-margin-span)/margin)
 }
 // Use the four continuous sides of the house and the two upstairs
 // partitions. The doorway clearances follow the actual line of sight,
 // independent of the animation of the sliding panels.
 let arm=0;
 function wallLimit(p,s,c,dist){
   const x=p.x-X,z=p.z-Z,dx=max(.02,abs(s)),dz=max(.02,abs(c));
   const side=(7-(s<0?-x:x))/dx,end=(5.6-(c<0?-z:z))/dz;
   const east=s>0?smoothstep(U-.5,U+.65,p.y)*(1-smoothstep(.76,1.55,abs(z+c*side-1.55))):0;
   const porch=1-smoothstep(c>0?.79:1.13,c>0?1.67:2.09,abs(x+s*end));
   const door=porch*(1-smoothstep(Y+1.58,Y+2.89,p.y));
   let clear=min(side-.64+(dist+2.4)*east,end-.64+(dist+2.4)*door);
   if(p.y>U-.15&&abs(s)>.03){
     const upper=smoothstep(U-.15,U+.64,p.y);
     for(const [u,center,width] of Villa.partition){
       const t=(u-x)/s;
       if(t<0||t>dist+.98)continue;
       const lip=abs(z+c*t-center)-width*.5;
       const cover=upper*(1-smoothstep(-.26,.82,lip))*smoothstep(.02,.44,abs(u-x));
       clear=min(clear,t-.22+dist*(1-cover));
     }
   }
   // Keep the ordinary outdoor orbit beyond the porch.
   const zone=1-smoothstep(5.58,7.04,max(abs(z),abs(x)-1.4));
   return dist+(easeCap(dist,max(1.04,clear))-dist)*zone
 }
 // Constrain the eye, not the gaze. Once it is close to the floor or a
 // beam, continue rotating the sightline around the eye. Never feed the
 // resulting aim offset back into the lagged walking pivot.
 function compose(pivot,cam,angle,v,dt,reset){
   const blend=v.inside;
   const outsideSeat=state.sittingSpot&&(!state.inHouse||state.pos.x>X+7);
   if(!blend||outsideSeat||islandFamily.closeView){arm=0;return pivot}
   const yaw=state._boomYaw,s=Math.sin(yaw),c=Math.cos(yaw);
   const goal=wallLimit(pivot,s,c,state.camDist);
   // Track a sustained change, with a slower release. A quick turn past
   // an edge uses a local fade instead of a sudden rush toward the player.
   if(reset||!arm||abs(arm-goal)<.001)arm=goal;
   else{
     const rate=goal<arm?9.8:4.7;
     arm+=clamp((goal-arm)*(1-exp(-rate*dt)),-4.3*dt,3.1*dt)
   }
   const distance=arm;
   const theta=angle>.39?.39+.31*(1-exp(-3.23*(angle-.39))):angle;
   // Ease through both ends of travel, leaving clearance for the near plane.
   const rise=Math.sin(theta)*distance;
   let offset=rise;
   if(rise<-.39)offset=-.39-.29*(1-exp((rise+.39)/.29));
   if(rise>1.23)offset=1.23+.46*(1-exp((1.23-rise)/.46));
   const p=state.pos;
   const stair=Villa.onStairs(p.x-X,p.z-Z);
   const upstairs=p.y>U-.42||stair;
   const cap=upstairs?U+2.72:U-.66;
   const shoulder=1-smoothstep(1.01,2.45,distance);
   const low=upstairs?clamp(p.y-.17,Y,U):Y;
   const h=clamp(pivot.y+offset+shoulder*.15,low+.34,cap);
   const span=Math.sqrt(max(.1,distance*distance-offset*offset));
   cam.x+=(pivot.x+s*span-cam.x)*blend;
   cam.z+=(pivot.z+c*span-cam.z)*blend;
   cam.y+=(h-cam.y)*blend;
   look.copy(pivot);
   // On jumps the ceiling may force the eye down before the character
   // lands. Keep the head in frame until there is space to tilt again.
   let focusY=h-Math.tan(theta)*span;
   if(!state.sittingSpot){
     const head=stair&&state.grounded?pivot.y+.21:p.y+1.28;
     const margin=span*.37;
     focusY=clamp(focusY,head-margin,head+margin)
   }
   look.y+=(focusY-pivot.y)*blend;
   return look
 }
 // Use the same screen-space pattern for every layer of a solid part.
 // Unlike layered alpha blending the far faces cannot darken the silhouette.
 // Only a transitioning part or a potential foreground obstacle uses this
 // shader. The rest keep the original material and shadow pass.
 const aim=new THREE.Vector3(),axis=new THREE.Vector3(),delta=new THREE.Vector3();
 const eye={value:aim},line={value:axis},reach={value:0},interior={value:0};
 const parts=new WeakMap();
 let elapsed=0,snap=false;
 function begin(cam,p,dt,reset){
   elapsed=dt;snap=reset;
   // Taper the opening towards the lens. A fixed sphere at the eye
   // punches holes in adjacent walls, floorboards and stair stringers.
   interior.value=state.sailing?0:1-smoothstep(5.7,8.6,max(abs(p.x-X)-1.4,abs(p.z-Z)));
   aim.copy(p);
   const seat=state.sittingSpot;
   const height=seat?(seat.villa==='bed'?.32:.87):1.02;
   aim.y+=state.sailing?.87:state.inWater?.69:height;
   axis.subVectors(cam,aim);
   reach.value=max(.25,axis.length());axis.multiplyScalar(1/reach.value)
 }
 function adapt(src,values){
   const mat=src.clone();
   const finish=src.userData.waterside;
   mat.customProgramCacheKey=()=>finish?'villa-view-'+finish:'villa-view-25';
   mat.onBeforeCompile=shader=>{
     if(finish)src.onBeforeCompile(shader);
     shader.uniforms.villaAim=eye;
     shader.uniforms.villaAxis=line;
     shader.uniforms.villaReach=reach;
     shader.uniforms.villaInside=interior;
     shader.uniforms.villaFade=values;
     shader.vertexShader='varying vec3 villaPos;\n'+shader.vertexShader.replace('#include <project_vertex>',
       '#include <project_vertex>\n villaPos=(modelMatrix*vec4(transformed,1.)).xyz;');
     shader.fragmentShader=`
       varying vec3 villaPos;
       uniform vec3 villaAxis, villaAim;
       uniform float villaReach, villaInside;
       uniform vec3 villaFade;
       float villaMask(vec2 v){
         vec2 b=mod(floor(v),2.);
         return 2.*b.x+3.*b.y-4.*b.x*b.y;
       }
     `+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
       #include <clipping_planes_fragment>
       float showPart=villaFade.x;
       if(villaFade.y>0.){
         vec3 relative=villaPos-villaAim;
         float d=dot(relative,villaAxis);
         if(d>.12){
           float t=clamp(d/villaReach,0.,1.);
           vec3 off=relative-d*villaAxis;
           float radius=villaFade.y*(.80+.28*t)+1.30*smoothstep(.78,1.,t);
           radius+=villaFade.z*smoothstep(.10,.56,t);
           float across=dot(off,off);
           if(villaInside>0.){
             float taper=1.-t;
             radius=mix(radius,villaFade.y*taper*(1.1+.45*t),villaInside);
             across-=villaInside*.28*max(0.,across-off.y*off.y);
           }
           float rr=max(.00001,radius*radius);
           float windowEdge=smoothstep(rr,(1.44+villaInside*.56)*rr,across);
           showPart*=mix(1.,windowEdge,smoothstep(.12,.37,d));
         }
       }
       if(showPart<1.){
         float gate=(villaMask(gl_FragCoord.xy)*4.+villaMask(gl_FragCoord.xy*.5)+.5)/16.;
         if(showPart<gate)discard;
       }
     `);
   };
   return mat
 }
 function display(o,show,radius=0,immediate=false,wide=0){
   let b=parts.get(o);
   if(!b){
     b={alpha:+show,hold:0,source:o.material,values:{value:new THREE.Vector3()},mat:null};
     parts.set(o,b);
   }
   if(snap||immediate){b.alpha=+show;b.hold=0}
   else{
     // Short crossings of a corner must not flash a wall back into view.
     if(!show)b.hold=.15;
     else b.hold=max(0,b.hold-elapsed);
     if(!show)b.alpha=max(0,b.alpha-elapsed/.26);
     else if(!b.hold)b.alpha=min(1,b.alpha+elapsed/.37);
   }
   const light=b.alpha*b.alpha*(3-2*b.alpha);
   o.visible=light>.015;
   if(!o.visible){o.material=b.source;return}
   if(light>.985&&!radius){o.material=b.source;return}
   if(!b.mat)b.mat=adapt(b.source,b.values);
   b.values.value.set(light,radius,wide);
   if(b.source.emissiveMap)b.mat.emissiveIntensity=b.source.emissiveIntensity;
   o.material=b.mat;
 }
 function release(){
   this.traverse(o=>{
     const b=parts.get(o);
     if(!b)return;
     o.material=b.source;
     if(b.mat)b.mat.dispose();
     parts.delete(o);
   });
 }
 // A fading shell cannot be used as a solid screen for distant scenery.
 function opaque(o){
   const b=parts.get(o);
   return o.visible&&b&&b.alpha>=.999&&o.material===b.source
 }
 // Expose the same depth and aperture rule to geometric checks.
 function covers(o,point){
   const b=parts.get(o);
   if(!b)return o.visible;
   if(b.alpha<.5)return false;
   const r=b.values.value.y;
   if(!r||o.material===b.source)return true;
   const d=delta.subVectors(point,aim).dot(axis),t=clamp(d/reach.value,0,1);
   const room=interior.value;
   const base=r*(.8+.28*t)+1.3*smoothstep(.78,1,t)+b.values.value.z*smoothstep(.1,.56,t);
   const radius=base+(r*(1-t)*(1.1+.45*t)-base)*room;
   const offset=delta.addScaledVector(axis,-d).lengthSq();
   return d<.245||offset-room*.28*max(0,offset-delta.y*delta.y)>max(.00001,radius*radius)*(1.22+room*.28)
 }
 // Only scripted changes of view use this path. Keep the input orbit
 // and the follow pivot independent from the temporary display camera.
 const veil=document.getElementById('view-fade');
 const fromEye=new THREE.Vector3(),fromRot=new THREE.Quaternion(),focus=new THREE.Vector3();
 let changing=false,age=0,cut=false,opacity=0;
 function change(){
   fromEye.copy(camera.position);fromRot.copy(camera.quaternion);
   changing=true;age=0;
 }
 function shade(value){
   if(value===opacity)return;
   opacity=value;veil.style.opacity=String(value);
 }
 function cancel(){
   changing=false;shade(0);
 }
 function frame(target,dt){
   if(!changing)return target;
   camera.lookAt(target);
   if(!age)cut=opacity>0||fromRot.angleTo(camera.quaternion)>.44||
     fromEye.distanceToSquared(camera.position)>25;
   age+=dt;
   if(cut){
     // Hold the old direction, cover the cut for at least two frames
     // (dt <= 50 ms), then reveal the final framing. No orbit through walls.
     if(age>=.43){cancel();return target}
     if(age<.16){
       shade(max(opacity,smoothstep(0,.105,age)));
       camera.position.copy(fromEye);camera.quaternion.copy(fromRot);
     }else{
       shade(1-smoothstep(.22,.43,age));
       return target
     }
   }else{
     if(age>=.42){cancel();return target}
     const k=1-smoothstep(0,.42,age);
     camera.position.lerp(fromEye,k);
     camera.quaternion.slerp(fromRot,k);
   }
   return focus.set(0,0,-1).applyQuaternion(camera.quaternion).add(camera.position);
 }
 return {track,pitch,drag,compose,begin,display,opaque,covers,release,change,frame,cancel,get covered(){return opacity===1}};
})();
