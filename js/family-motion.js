// Distances in metres. Each character owns its gait, gaze and pose transitions.
const familyMotion=(()=>{
 const {sin,cos,acos,PI,exp}=Math, clamp=x=>Math.min(1,Math.max(0,x));
 const sides=[-1,1],modes=['sit','seat','eat','wave','work','water','dance','play','hug','sleep','sniff','jump','glide','swim','fish','pet','walk','run'];
 function pose(a,mode,t,dt,travel=0,look=0){
   const j=a.j,r=a.rest,kid=a.id==='girl',dog=a.id==='pup',mom=a.id==='mom',gain=1-exp(-dt*11);
   if(!a.mix){a.mix={};for(const k of modes)a.mix[k]=0;a.phase=0;a.look=0;}
   if(mode==="seat"||a.mix.seat>.999)for(const k of modes)a.mix[k]=k===mode?1:0;
   const m=a.mix;
   for(const k of modes)m[k]+=((k===mode?1:0)-m[k])*gain;
   a.look+=(look-a.look)*gain;
   const moving=m.walk+m.run;
   a.phase=(a.phase+Math.min(.22,Math.max(0,travel))*PI/(dog?.29:kid?.305:.482))%(PI*2);
   const p=a.phase,breath=sin(t*2.55),blink=1-.962*Math.pow(Math.max(0,cos(t*1.68+sin(.81*t)*.47)),205);
   j.eyes.scale.y=blink*(1-m.sleep)+m.sleep*.034;
   if(dog){
     const nap=m.sleep,sit=m.sit,nose=m.eat*(.93+.07*sin(t*8))+m.sniff*.72,bow=m.play*(.65+.33*sin(t*5));
     const bounce=(1-cos(2*p))*.012*moving;
     j.hips.position.y=r.hips.y-.178*sit-.158*nap+bounce+.004*breath;
     j.spine.position.y=r.spine.y+.151*sit-.078*nose-.107*bow+.003*breath;
     j.spine.rotation.y=.065*sin(p)*moving;
     j.tail.rotation.set(.2*sin(10*t),(.54+.33*moving)*sin(t*12)*(1-nap),0);
     j.neck.position.y=r.neck.y-.06*nap-.024*nose;
     j.neck.rotation.x=.14*nose+.05*nap;
     j.head.position.z=r.head.z+.058*nap;
     j.head.rotation.set(.39*nose+.11*nap+.13*bow-.15*sit+.046*sin(p*2)*moving+.023*breath,
       (a.look+.133*sin(t*1.67))*(1-nap-nose),(.17*cos(t*1.7)+.07*bow)*(1-nap-nose)+.085*nap);
     j.jaw.rotation.x=(.05+.075*sin(t*9))*(1-nap)+nose*.13;
     j.tongue.scale.setScalar(.002+(.82+.18*sin(t*9))*clamp(1-nap-m.sniff-m.sit-m.eat));
     for(const s of sides){
       j['ear'+s].rotation.set(.11*sin(2*p+s*.23)*moving-.38*nap,.1*s,s*(-.12*nap+.16*Math.pow(Math.max(0,sin(t*3+s)),9)));
       for(const front of [true,false]){
         const key=(front?'F':'H')+s,L='leg'+key,K='knee'+key,F='paw'+key,phase=p+(front===(s>0)?0:PI);
         const fold=front?nap+bow*.73+nose*.58:sit+nap,leg=j[L];
         leg.position.y=r[L].y-.172*fold+bounce*.2;
         const stride=-.48*cos(phase)*moving,swing=.64*Math.max(0,sin(phase))*moving;
         leg.rotation.x=stride+(front?.35:-.47)*swing+(front?-.57:-1.92)*fold;
         leg.rotation.z=s*(front?.09:.23)*fold;
         j[K].rotation.x=(front?-1:1)*(swing+(front?1.45:2.32)*fold);
         j[F].rotation.x=-leg.rotation.x-j[K].rotation.x;
         // Keep pads in contact even with a folded haunch.
         leg.position.y=.061+(.158*cos(leg.rotation.x)+.113*cos(-j[F].rotation.x))*cos(leg.rotation.z)+.055*swing;
       }
     }
     return;
   }
   const ground=m.sit+m.eat,down=ground+m.seat,hug=m.hug,stoop=m.pet+.45*m.work+.38*m.water;
   const nod=.04*sin(t*2.3),beat=sin(t*5.55),float=m.dance;
   const stride=kid?.153:.242,foot=cos(p)*stride*moving,leg1=-r['calf1'].y,leg2=-r['shoe1'].y;
   const crouch=(.007+.015*moving+foot*foot/(2*(leg1+leg2))+.054*float*(1+beat)+.087*stoop+(kid?0:.19)*hug);
   const y=r.hips.y-crouch*(1-down)-(r.hips.y-(kid?.151:.19))*ground-(r.hips.y-.461)*m.seat;
   j.hips.position.set((kid?.019:.027)*moving*sin(p)+.036*float*beat+.007*sin(1.6*t)*(1-down),y,-.055*stoop);
   j.hips.rotation.y=-.085*moving*cos(p)+float*.24*beat;
   j.spine.position.y=r.spine.y+.0035*breath;
   j.spine.rotation.set(.016*breath+.09*moving+.12*m.run+.5*stoop+.08*m.eat+.20*hug-.08*ground,
       .17*moving*cos(p)+float*.32*beat+.12*a.look-.16*m.wave,
       -.045*moving*sin(p)-float*.115*beat+.026*sin(1.47*t));
   j.neck.rotation.x=-.05*moving-.055*float+.1*m.eat+.11*m.fish;
   j.head.rotation.set(nod+.08*m.work+.05*m.eat*sin(t*6)-.07*m.wave-.72*m.swim+.13*stoop+(kid?-.19:.13)*hug,
     a.look+.1*sin(t*1.31)*cos(.72*t)-.07*moving*cos(p),.045*sin(1.58*t)+.109*m.wave-.086*float*beat);
   j.mouth.scale.y=1+.16*breath+.34*m.wave*beat+.49*m.eat*sin(t*6);
   j.locks.rotation.set(.057*moving*sin(2*p)+.047*float*beat-.18*stoop,0,.05*moving*cos(p)+.09*float*beat);
   j.hem.rotation.set(-.045*moving-1.49*ground-1.37*m.seat-.38*m.jump-.49*stoop-.16*float-.44*hug,.033*beat*moving,.063*sin(p)*moving+.14*float*beat);
   j.hem.position.y=r.hem.y+.016*ground;
   j.hem.scale.z=1+(mom?.68:.27)*moving+.48*stoop+.25*float+.32*m.jump+.47*hug-.21*down;
   j.hem.scale.x=1+.15*down+.18*float;
   j.hem.position.z=.025*moving+.03*stoop;
   for(const s of sides){
     const swing=Math.max(0,s*sin(p))*moving;
     const h=y-.105-(kid?.079:.12)*swing,z=s*foot;
     const d=Math.min(leg1+leg2-.00001,Math.max(.04,Math.hypot(h,z)));
     const knee=acos((d*d-leg1*leg1-leg2*leg2)/(2*leg1*leg2));
     const thigh=Math.atan2(-z,h)-acos((d*d+leg1*leg1-leg2*leg2)/(2*d*leg1));
     const u=1-down;
     j['thigh'+s].rotation.set(thigh*u-1.49*m.seat-1.65*ground-(s===1?.89:.13)*m.jump+.18*m.glide+.39*s*sin(7*t)*m.swim,0,s*(.085*ground+.17*float+.1*m.glide));
     j['calf'+s].rotation.x=knee*u+1.43*m.seat+.45*ground+.73*m.jump+.23*m.swim+.32*m.glide;
     j['shoe'+s].rotation.x=-(thigh+knee)*u+.35*swing+.18*m.glide+.37*ground+.23*m.jump;
     const wave=s===-1?m.wave:0,eat=s===-1?m.eat:0;
     const use=s===1?m.water+m.work:m.work*.4;
     const reach=.5+.5*sin(4*t),dig=.5+.5*sin(2.5*t),play=m.play*(s===1?1:.35);
     const twist=wave*(.45+.31*sin(9*t)),hold=ground+m.seat;
     const X=.08+s*(kid?.45:.39)*moving*cos(p)+.11*m.run-.54*wave-.4*hold-.46*eat*reach-.72*m.fish-1.18*hug-.71*use-.58*m.pet-.53*play-.72*float*beat;
     const roll=.10+.027*breath+.058*moving+1.65*wave+.61*hug+.97*float+.96*m.jump+1.92*m.swim+2.71*m.glide+.21*play;
     j['arm'+s].rotation.set(X+(s*.69*cos(6*t))*m.swim,-s*(.18*hold+.37*wave+.25*m.fish),s*roll);
     j['elbow'+s].rotation.set(-.235-.47*m.run-.39*hold-1.17*eat*reach-.47*m.fish-.24*hug-.65*use*dig-.38*m.pet*reach-.72*play*dig,-s*.036,s*(twist-.15*hold+.13*float));
     j['hand'+s].rotation.set(-.11*use+.24*eat,.15*s*wave,s*(.23*wave*sin(9*t)+.22*m.water*sin(t*3)+.23*m.pet*beat));
     j['fingers'+s].rotation.z=-s*(.14+.4*m.run+.62*m.glide+.44*use+.4*m.eat);
     j['thumb'+s].rotation.x=-.14-.33*m.glide-.27*use;
   }
 }
 return {pose};
})();
