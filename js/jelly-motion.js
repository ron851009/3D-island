'use strict';
// All segments use absolute ride time. Dropping frames cannot skip a brake,
// add energy to a fall or unlock the restraint above the platform.
const JellyMotion=(()=>{
  const {rise}=JellySite,g=9.81,duration=30,depart=1.45,top=9.45,release=15.75,home=28.55;
  const smooth=u=>u*u*u*(10+u*(6*u-15));
  const brake=u=>u-u*u*u*(1-.5*u);
  const slow=u=>1-u*u*(3-2*u);
  function fall(start,from,to){
    // v = gt, then a smooth magnetic brake lasting 1.5 times the free
    // interval. The integral under the braking velocity is v0 * dt / 2.
    const free=Math.sqrt(2*(from-to)/(2.5*g));
    return {start,from,to,free,stop:free*1.5,end:start+2.5*free};
  }
  const first=fall(release,rise,13.2),second=fall(21.4,first.to,2.2);
  function start(r){
    r.drop=!!r.booking.drop;r.aborted=false;r.plan=null;r.hold=1;
    r.height=r.speed=r.lock=0;r.stage='board';
  }
  function place(r,stage,height,speed=0){
    r.stage=stage;r.height=height;r.speed=speed;
  }
  function glide(r,t,a,b,from,to,stage){
    const u=(t-a)/(b-a),v=u*(1-u);
    place(r,stage,from+(to-from)*smooth(u),(to-from)*30*v*v/(b-a));
  }
  function descend(r,t,leg){
    const time=t-leg.start;
    if(time<leg.free){
      place(r,'fall',leg.from-.5*g*time*time,-g*time);
    }else{
      const u=(time-leg.free)/leg.stop,v=g*leg.free;
      place(r,'brake',leg.from-v*(.5*leg.free+leg.stop*brake(u)),-v*slow(u));
    }
  }
  function dock(r){
    if(r.aborted)return;
    r.aborted=true;
    const t=r.t;
    if(t>=home)return;
    // Finish the current free fall and brake before diverting to the dock.
    const leg=r.drop&&(t>=first.start&&t<first.end?first:t>=second.start&&t<second.end?second:null);
    let begin=leg?leg.end:t,h=leg?leg.to:r.height,v=leg?0:r.speed;
    const turn=v>0?Math.min(.95,1.8*(rise-h)/v):0;
    const from=h+.5*v*turn;
    begin+=turn;
    // Bound the starting tangent of the cubic so the car never undershoots.
    const span=from>0?Math.min(home-begin,Math.max(1.52,from*.35),v<0?2.75*from/-v:Infinity):0;
    r.plan={begin,from,turn,h,v,span};
    r.hold=r.lock;r.duration=begin+span+duration-home;
  }
  function step(r){
    const t=r.t,plan=r.plan,end=r.duration-(duration-home);
    r.lock=Math.min(r.hold,smooth(Math.min(1,Math.max(0,(t-.1)/1.18))))*
      smooth(Math.min(1,Math.max(0,(r.duration-t-.12)/1.18)));
    if(t>=end-1e-8)return place(r,'land',0);
    if(plan&&t>=plan.begin-1e-8){
      const u=Math.max(0,(t-plan.begin)/plan.span),k=1-u,v=Math.min(0,plan.v);
      return place(r,'return',k*k*(plan.from*(1+2*u)+plan.span*v*u),
        k*(v*(1-3*u)-6*plan.from*u/plan.span));
    }
    if(plan?.turn){
      const u=1+(t-plan.begin)/plan.turn;
      return place(r,'brake',plan.h+plan.v*plan.turn*brake(u),plan.v*slow(u));
    }
    if(t<depart)return place(r,'board',0);
    if(t<top)return glide(r,t,depart,top,0,rise,'lift');
    if(t<release)return place(r,'view',rise);
    if(!r.drop)return glide(r,t,release,home,rise,0,'drift');
    if(t<first.end)return descend(r,t,first);
    if(t<second.start)return place(r,'pause',first.to);
    if(t<second.end)return descend(r,t,second);
    if(t<25.05)return place(r,'low',second.to);
    glide(r,t,25.05,home,second.to,0,'return');
  }
  return {duration,start,step,dock};
})();
