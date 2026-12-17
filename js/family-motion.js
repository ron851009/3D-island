// Distances in metres. Each character owns its gait, gaze and pose transitions.
const familyMotion=(()=>{
 const {sin,cos,acos,PI,exp}=Math, clamp=x=>Math.min(1,Math.max(0,x));
 const sides=[-1,1],modes=['sit','seat','eat','wave','work','water','dance','play','hug','sleep','sniff','jump','glide','swim','fish','pet','walk','run'];
 // Phase is a complete left + right cycle. Movement uses world units at
 // adventure speed, so a long sprint must lengthen the stride, not overcrank it.
 const smooth=(x)=>{x=clamp(x);return x*x*(3-2*x)};
 function cadence(a,dt,travel,mode,kid,dog){
   const speed=dt>0&&(mode==='walk'||mode==='run')?Math.min(11,travel/dt):0;
   const v=a.pace+=(speed-a.pace)*(1-exp(-dt*13));
   const run=smooth((v-(dog?1.05:kid?1.32:1.74))/(dog?1.7:kid?2.1:2.15));
   const hz=dog?Math.min(2.48,.88+.50*Math.min(2,v)+.14*Math.max(0,v-2)):
     kid?Math.min(1.95,.78+.32*Math.min(1.5,v)+.12*Math.max(0,v-1.5)):
     Math.min(1.73,.63+.28*Math.min(1.7,v)+.105*Math.max(0,v-1.7));
   a.phase=(a.phase+dt*2*PI*hz*smooth(v/.32))%(PI*2);
   a.run=run;
   a.amplitude=Math.min(1,v/(kid?.99:dog?.93:1.18));
   // Stance moves backwards at ground speed during a walk. At a run the
   // shorter contact window leaves time for toe-off, flight and recovery.
   const limit=dog?.112:kid?.172:.274;
   a.stance=Math.max(dog?.19:kid?.17:.185,Math.min(.5-.19*run,2*hz*limit/Math.max(.01,v)));
   a.reach=Math.min(v*a.stance/(2*hz),limit);
 }
 // Sixteen poses per run cycle (thigh, knee, toe), in degrees. The bent
 // knee passes under the pelvis, then opens before the heel returns.
 const hips=[-46,-44,-39,-35,-25,-8,11,21,26,26,18,1,-24,-48,-57,-53];
 const knees=[36,24,20,31,48,43,31,30,41,64,92,113,119,109,86,59];
 const toes=[-5,-6,-4,0,0,0,9,25,39,52,62,58,39,16,2,-3];
 function sample(track,t){
   const i=Math.floor(t),u=t-i,a=track[(i+15)%16],b=track[i%16],c=track[(i+1)%16],d=track[(i+2)%16];
   return (b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)-a+d))))*PI/180;
 }
 function pose(a,mode,t,dt,travel=0,look=0){
   const j=a.j,r=a.rest,kid=a.id==='girl',dog=a.id==='pup',mom=a.id==='mom',gain=1-exp(-dt*11);
   if(kid){a.action=mode;a.flight=null}
   if(!a.mix){a.mix={};for(const k of modes)a.mix[k]=0;a.phase=0;a.look=0;a.pace=0;}
   if(mode==="seat"||a.mix.seat>.999)for(const k of modes)a.mix[k]=k===mode?1:0;
   const m=a.mix;
   for(const k of modes)m[k]+=((k===mode?1:0)-m[k])*gain;
   a.look+=(look-a.look)*gain;
   cadence(a,dt,travel,mode,kid,dog);
   const moving=(m.walk+m.run)*a.amplitude,run=a.run*moving;
   const p=a.phase,breath=sin(t*2.55),blink=1-.962*Math.pow(Math.max(0,cos(t*1.68+sin(.81*t)*.47)),205);
   j.eyes.scale.y=blink*(1-m.sleep)+m.sleep*.034;
   if(dog){
     const nap=m.sleep,sit=m.sit,nose=m.eat*(.93+.07*sin(t*8))+m.sniff*.72,bow=m.play*(.65+.33*sin(t*5));
     const bounce=.007*cos(2*p)*moving+.009*run*cos(2*p-.65);
     j.hips.position.y=r.hips.y-.162*sit-.127*nap+bounce+.004*breath;
     j.hips.rotation.z=.03*sin(p)*moving;
     j.spine.position.y=r.spine.y+.178*sit-.064*nose-.107*bow+.003*breath;
     j.spine.rotation.y=.065*sin(p)*moving;
     j.tail.rotation.set(.2*sin(10*t),(.54+.33*moving)*sin(t*12)*(1-nap),0);
     j.neck.position.y=r.neck.y-.021*nose;
     j.neck.rotation.x=.14*nose+.05*nap;
     j.head.position.y=r.head.y-.088*nap;
     j.head.position.z=r.head.z+.047*nap-.034*sit;
     j.head.rotation.set(.355*nose+.10*nap+.13*bow-.15*sit+.046*sin(p*2)*moving+.023*breath,
       (a.look+.133*sin(t*1.67))*(1-nap-nose),(.17*cos(t*1.7)+.07*bow)*(1-nap-nose)+.085*nap);
     j.jaw.rotation.x=(.05+.075*sin(t*9))*(1-nap)+nose*.13;
     j.tongue.scale.setScalar(.002+(.82+.18*sin(t*9))*clamp((.95*run+m.play+.15*smooth((sin(t*1.22)-.78)/.22))*(1-nap-m.sniff-m.sit-m.eat)));
     if(a.nuzzle){j.head.rotation.z+=.18*sin(t*3.2);j.neck.rotation.x-=.12;j.tail.rotation.y+=.26*sin(t*16)}
     for(const s of sides){
       j['ear'+s].rotation.set(.11*sin(2*p+s*.23)*moving-.38*nap,.1*s,s*(-.12*nap+.16*Math.pow(Math.max(0,sin(t*3+s)),9)));
       for(const front of [true,false]){
         const key=(front?'F':'H')+s,L='leg'+key,K='knee'+key,F='paw'+key,phase=p+(front===(s>0)?0:PI);
         const fold=front?nap+bow*.73+nose*.58:sit+nap,leg=j[L];
         // Diagonal pairs, with a small rear-foot delay at a stroll.
         const phi=phase+(front?0:.38*(1-a.run));

         const u=((phi/PI+.5)%2)-1,edge=Math.abs(u)-a.stance;
         const v=clamp(u>0?edge/(2-2*a.stance):1-edge/(2-2*a.stance));
         const stride=(edge<=0?-u/a.stance:2*smooth(v)-1-.22*sin(2*PI*v))*a.reach*(m.walk+m.run);
         const swing=sin(PI*v)**2*moving;
         const dy=.266-.007*moving-.021*stride*stride/.014-.065*swing;
         const knee=(front?-1:1)*acos(Math.min(1,(dy*dy+stride*stride-.158**2-.113**2)/(2*.158*.113)));
         const upper=Math.atan2(-stride,dy)-Math.atan2(.113*sin(knee),.158+.113*cos(knee));
         // Bring the stifle forward at rest. The old backwards fold placed
         // the hind knee below the path of the planted foot.
         const restUpper=front?-.24*nap+.24*bow*.73+.17*nose*.58:-1.34*sit-1.58*nap;
         const restKnee=front?-1.38*nap-1.17*bow*.73-.91*nose*.58:1.58*sit+1.12*nap;
         leg.rotation.x=upper*(1-fold)+restUpper;
         leg.rotation.z=s*(front?.095:.14)*fold;
         j[K].rotation.x=knee*(1-fold)+restKnee;
         const theta=leg.rotation.x+j[K].rotation.x;
         j[F].rotation.x=-theta+.21*swing;
         leg.position.x=r[L].x+s*(front?.022*nap:.054*fold);
         leg.position.z=r[L].z+(front?.076*nap+.025*sit:-.021*sit);
         leg.position.y=.061+(.158*cos(leg.rotation.x)+.113*cos(theta))*cos(leg.rotation.z)+.059*swing;
       }
     }
     return;
   }
   const ground=m.sit+m.eat,down=ground+m.seat,hug=m.hug,stoop=m.pet+.45*m.work+.38*m.water;
   const nod=.04*sin(t*2.3),beat=sin(t*5.55),float=m.dance;
   const reach=a.reach*(m.walk+m.run),leg1=-r['calf1'].y,leg2=-r['shoe1'].y;
   const stroke=cos(p-.06)*moving;
   const swivel=-(.064+.061*a.run)*stroke;
   const mid=Math.abs((p/PI)%1-.5);
   const extension=reach*sin(PI*.5*Math.min(1,mid/(.33+.18*a.stance)));
   const cycle=p*(8/PI);
   const runY=.105+(leg1+leg2)*(.961+(mom?.035:.052)*cos(2*p));
   const walkDip=extension*extension/(2*(leg1+leg2));
   const crouch=(.003+.005*moving+walkDip)*(1-run)+(r.hips.y-runY)*run+.054*float*(1+beat)+.087*stoop+(kid?0:.19)*hug;
   const y=r.hips.y-crouch*(1-down)-(r.hips.y-(kid?.158:.198))*ground-(r.hips.y-(kid?.4574:.468))*m.seat;
   j.hips.position.set((kid?.018:.027)*(moving-.58*run)*sin(p-.18)+.036*float*beat+.007*sin(1.6*t)*(1-down),y,-.055*stoop);
   j.hips.rotation.y=swivel+float*.24*beat;
   j.spine.position.y=r.spine.y+.0035*breath;
   j.spine.rotation.set(.016*breath+.026*moving+.116*run+.5*stoop+.08*m.eat+.20*hug-.08*ground,
       -1.85*swivel+float*.32*beat+.12*a.look-.16*m.wave,
       -.035*moving*sin(p-.17)-float*.115*beat+.026*sin(1.47*t));
   j.neck.rotation.x=-.025*moving-.071*run-.055*float+.1*m.eat+.11*m.fish;
   j.head.rotation.set(nod+.08*m.work+.05*m.eat*sin(t*6)-.07*m.wave-.72*m.swim+.13*stoop+(kid?-.19:.13)*hug,
     a.look+.1*sin(t*1.31)*cos(.72*t)+.68*swivel,.045*sin(1.58*t)+.109*m.wave-.086*float*beat);
   j.mouth.scale.y=1+.036*breath+.097*m.wave*beat+.18*m.eat*sin(t*6);
   j.locks.rotation.set(.057*moving*sin(2*p)+.047*float*beat-.18*stoop,0,.05*moving*cos(p)+.09*float*beat);
   j.hem.rotation.set(-.017*moving+.049*run*sin(p*2-.48)-1.49*ground-1.37*m.seat-.38*m.jump-.49*stoop-.16*float-.42*hug,.033*beat*moving,.036*sin(p-.45)*moving+.14*float*beat);
   j.hem.position.y=r.hem.y+.016*ground+.006*hug;
   j.hem.scale.z=1+(mom?.18:.097)*moving+.097*run+.48*stoop+.25*float+.32*m.jump+.47*hug-.21*down;
   j.hem.scale.x=1+.15*down+.18*float;
   j.hem.position.z=.016*moving+.019*run+.03*stoop;
   for(const s of sides){
     // In the local cycle contact is centred at zero. Only the free foot
     // lifts. Cubic recovery matches the sign of the support leg at both ends.
     const u=((p/PI+(s>0?.5:1.5))%2)-1;
     const support=a.stance,air=1-support,edge=Math.abs(u)-support;
     const q=u>0?edge/air*.5:1-edge/air*.5;
     const v=clamp(q),arch=sin(PI*v)**2;
     const swing=arch*moving,lag=sin(2*PI*v);
     const flight=2*smooth(v)-1-lag*(.185+.19*a.run);
     const path=edge<=0?-u/support:flight;
     let pitch=swing*(.23+.31*a.run+(.35+.42*a.run)*lag);
     const lift=swing*((kid?.065:.095)+(kid?.104:.174)*a.run)*(1+.34*lag);
     const z=reach*path+s*r.thigh1.x*sin(swivel);
     const h=y-.105-lift-.002*float;
     const d=Math.min(leg1+leg2-.000001,Math.max(.04,Math.hypot(h,z)));
     let knee=acos(clamp((d*d-leg1*leg1-leg2*leg2)/(2*leg1*leg2)*.5+.5)*2-1);
     let thigh=Math.atan2(-z,h)-Math.atan2(leg2*sin(knee),leg1+leg2*cos(knee));
     const frame=cycle+(s<0?8:0);
     if(run>.0001){
       let upper=sample(hips,frame),lower=sample(knees,frame),toe=sample(toes,frame);
       // Long skirt: keep the recovering ankle below the hem.
       if(mom){
         const adjust=smooth((Math.abs(u)-.2)*3);
         upper*=1-(upper>0?.44:.24)*adjust;
         lower*=1-.375*adjust;
         toe*=1-.23*adjust;
       }
       // Plant over the middle of stance without snapping to full extension.
       const load=1-smooth((Math.abs(u)-.05)/.17);
       if(load>0){
         const depth=-leg1*sin(upper)-leg2*sin(upper+lower);
         const height=runY-.105*cos(toe)-(toe>0?.154:-.081)*sin(toe);
         const bend=acos(Math.min(.945,(depth*depth+height*height-leg1*leg1-leg2*leg2)/(2*leg1*leg2)));
         lower+=(bend-lower)*load;
         upper+=(Math.atan2(-depth,height)-Math.atan2(leg2*sin(bend),leg1+leg2*cos(bend))-upper)*load;
       }
       thigh+=(upper-thigh)*run;
       knee+=(lower-knee)*run;
       pitch+=(toe-pitch)*run;
     }
     const blend=1-down;
     j['thigh'+s].rotation.set(thigh*blend-1.49*m.seat-1.65*ground-(s===1?.89:.13)*m.jump+.18*m.glide+.39*s*sin(7*t)*m.swim,0,s*(.085*ground+.129*float+.1*m.glide));
     j['calf'+s].rotation.x=knee*blend+1.43*m.seat+(kid?.30:.36)*ground+.73*m.jump+.23*m.swim+.32*m.glide;
     j['shoe'+s].rotation.x=-(thigh+knee)*blend+pitch+.18*m.glide+.37*ground+.23*m.jump;
     if(j['front'+s]){
       const front=j['front'+s],back=j['back'+s];
       const forward=smooth((-thigh-.16)/.87);
       const trail=smooth((thigh+knee-.14)/.86);
       front.position.z=(mom?.121:.038)*forward*moving;
       front.position.y=(mom?.081:.028)*forward*moving;
       back.position.z=-(mom?.178:.024)*trail*moving;
       back.position.y=(mom?.052:.017)*trail*moving;
     }
     const wave=s===-1?m.wave:0,eat=s===-1?m.eat:0;
     const use=s===1?m.water+m.work:m.work*.4;
     const scoop=.5+.5*sin(4*t),dig=.5+.5*sin(2.5*t),play=m.play*(s===1?1:.35);
     const twist=wave*(1.36+.19*sin(8*t)),hold=ground+m.seat;
     const X=.09+s*((kid?.29:.31)*moving+.28*run)*cos(p-.21)+.27*run-.27*wave-.4*hold-.46*eat*scoop-.72*m.fish-1.18*hug-.71*use-.58*m.pet-.53*play-.72*float*beat;
     const roll=.10+.027*breath+.045*moving+.026*run+1.04*wave+.61*hug+.97*float+.96*m.jump+1.92*m.swim+2.71*m.glide+.21*play;
     j['arm'+s].rotation.set(X+(s*.69*cos(6*t))*m.swim,-s*(.18*hold+.18*wave+.25*m.fish),s*roll);
     j['elbow'+s].rotation.set(-.204-.82*run-.19*wave-.087*s*moving*cos(p-.50)-(mom?.75:.39)*hold-(mom?.93:1.17)*eat*scoop-.47*m.fish-.24*hug-.65*use*dig-.38*m.pet*scoop-.72*play*dig,-s*.036,s*(twist-(mom?.045:.15)*hold+.13*float));
     j['hand'+s].rotation.set(-.11*use+.24*eat,.15*s*wave,s*(.36*wave*sin(8*t-.52)+.22*m.water*sin(t*3)+.23*m.pet*beat));
     j['fingers'+s].rotation.z=-s*(.14-.18*wave+.4*m.run+.62*m.glide+.44*use+.4*m.eat);
     j['thumb'+s].rotation.x=-.14-.33*m.glide-.27*use;
   }
 }
 // Project each shoe onto a flight in the uphill direction. The shoulder
 // and hip swing, gait timing, bone lengths and rest pose still come from pose().
 function stairs(a,root,axis,sign,start,run,rise,n,base,lip){
   const j=a.j,r=a.rest,b=j.hips;
   const u=(root.position[axis]-start)*sign,top=(n-1)*run;
   const amount=smooth(Math.min(u+.64,top+.64-u)/.28);
   const floor=base+rise*Math.max(0,Math.min(n,u/run+.5));
   if(!amount||Math.abs(root.position.y-floor)>rise*1.55)return;
   // A replacement costume has its own leg length and footprint. Its solve
   // needs the actual tread profile, including the overhanging lip.
   if(a.id==='girl'){
     const f=a.flight=a.stepProfile||(a.stepProfile={});
     f.axis=axis;f.sign=sign;f.start=start;f.run=run;f.rise=rise;
     f.n=n;f.base=base;f.lip=lip;f.amount=amount;
   }
   // Render a continuous rise. Never write to the physics position.
   root.position.y+=(floor-root.position.y)*amount;
   const load=smooth(Math.min(u+.38,top+.38-u)/.38);
   b.position.y+=(r.hips.y-.032-.011*cos(2*a.phase)*a.amplitude-b.position.y)*load;
   b.updateWorldMatrix(true,false);
   const e=b.matrixWorld.elements,i=axis==='x'?0:2;
   const along=e[8+i]*sign,across=e[i]*sign;
   // The sole rings are centred 34 mm forward of the ankle. Include the
   // overhanging trim, and raise the toe just before reaching the next edge.
   const extent=Math.hypot(.074*across,.125*along)+lip+.003;
   const upper=-r.calf1.y,lower=-r.shoe1.y;
   // Leave the resting feet slightly staggered along the flight instead of
   // lifting both together if the character stops beside a riser.
   const stagger=.080*(1-smooth(a.amplitude))*smooth(Math.abs(along))*load;
   let raised=0;
   for(const side of sides){
     const thigh=j['thigh'+side],knee=j['calf'+side],shoe=j['shoe'+side];
     const angle=thigh.rotation.x,shin=angle+knee.rotation.x;
     const x=thigh.position.x;
     const stride=-upper*sin(angle)-lower*sin(shin);
     const pivot=(e[12+i]-start)*sign+x*across;
     let z=.121*Math.tanh(stride/.144)+side*stagger-.033*load;
     // Ease the planted shoe towards the usable flat of the tread, then
     // let the swinging leg cross the edge. The phase reverses on descent.
     const center=(pivot+(z+.034)*along)/run;
     z+=run*.146*along*load*cos(2*PI*(center-.047));
     const lead=pivot+(z+.034)*along+extent;
     const q=lead/run,step=Math.floor(q);
     const level=Math.max(0,Math.min(n,step+1+smooth(1+(q-step-1)*run/.076)));
     const ground=base+level*rise;
     const lift=Math.max(0,b.position.y-.105-upper*cos(angle)-lower*cos(shin));
     const sole=ground+.042*Math.tanh(lift/.116)*smooth((floor+rise+.002-ground)/.13);
     const h=Math.max(.055,(e[13]+x*e[1]+z*e[9]-sole)/e[5]-.105);
     const bend=acos(Math.max(-1,Math.min(.99999,(h*h+z*z-upper*upper-lower*lower)/(2*upper*lower))));
     const swing=Math.atan2(-z,h)-Math.atan2(lower*sin(bend),upper+lower*cos(bend));
     thigh.rotation.x+=(swing-angle)*amount;
     thigh.rotation.z*=1-amount;
     knee.rotation.x+=(bend-knee.rotation.x)*amount;
     shoe.rotation.x+=(-swing-bend-shoe.rotation.x)*amount;
     // Lift the front panel with the bent knee instead of cutting through it.
     const panel=j['front'+side],flex=smooth((-swing-.16)/.87);
     panel.position.z+=.061*flex*amount;
     panel.position.y+=.022*flex*amount;
     raised=Math.max(raised,flex*amount);
   }
   j.hem.rotation.x-=.095*raised;
   j.hem.scale.z+=.087*raised;
 }
 return {pose,stairs};
})();
