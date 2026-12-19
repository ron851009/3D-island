'use strict';
// One centreline for track, footings, train axles and the ride clock.
// The first span is straight and level through both cars at the station.
const CoastTrack=(()=>{
  const {art,at,boxWall,path,cream,gold,wood,blue,honey,rose}=TideArt;
  const {sin,cos,hypot,atan2,abs}=Math;
  const x=176,y=5.8,z=-79.3,gx=173.1,gz=-75.9;
  const knots=[
    [176,6.34,-76.7],[176,6.34,-79.3],[176,6.34,-81.9],
    [176,6.34,-84.5],[176,10.4,-89],[175,17.7,-99],
    [176,19.7,-109],[185,19.9,-114],[194,16.3,-110],
    [197,6.9,-100],[195,6.12,-93],[193,6.15,-84],
    [195,9.2,-78],[190,11.1,-71],[184,7.9,-70.5],
    [180.5,6.34,-73.5],[176,6.34,-72.9],[176,6.34,-76.7]
  ];
  // Periodic cubic B-spline. Use a shared arc-length lookup so joints don't
  // change the cart's speed. The last point is the first point of span zero.
  const spans=knots.length-1,steps=spans*32,points=[],dist=[0];
  for(let i=0;i<=steps;i++){
    const k=i>>5,t=i/32-k,v=1-t;
    const a=knots[k%spans],b=knots[(k+1)%spans],c=knots[(k+2)%spans],d=knots[(k+3)%spans];
    const axis=j=>(v*v*v*a[j]+(4-6*t*t+3*t*t*t)*b[j]+(4-6*v*v+3*v*v*v)*c[j]+t*t*t*d[j])/6;
    const p=new THREE.Vector3(axis(0)-x,axis(1)-y,axis(2)-z);
    if(i)dist.push(dist[i-1]+p.distanceTo(points[i-1]));
    points.push(p);
  }
  const length=dist[steps];
  function point(s,p){
    s-=length*Math.floor(s/length);
    let lo=0,hi=steps;
    while(lo+1<hi){const mid=(lo+hi)>>1;if(dist[mid]<=s)lo=mid;else hi=mid}
    return p.lerpVectors(points[lo],points[hi],(s-dist[lo])/(dist[hi]-dist[lo]));
  }
  const a=new THREE.Vector3(),b=a.clone(),c=a.clone(),e=new THREE.Euler();
  function frame(s,p,q){
    point(s,p);point(s-.52,a);point(s+.52,b);
    c.subVectors(b,a);
    const yaw=atan2(c.x,c.z),pitch=-atan2(c.y,hypot(c.x,c.z));
    point(s-2.4,a);point(s+2.4,b);
    const change=atan2(b.x-p.x,b.z-p.z)-atan2(p.x-a.x,p.z-a.z);
    // Bank into the fast outer curve. Keep the brakes and platform flat.
    const bank=-.33*Math.tanh(2.8*sin(change))*THREE.MathUtils.smoothstep(p.y,.7,1.84);
    q.setFromEuler(e.set(pitch,yaw,bank,'YXZ'));
  }
  const piers=[];
  for(let i=1;i<18;i++){
    const s=i*length/18,p=point(s,new THREE.Vector3());
    const h=p.y-.36;
    piers.push({s,p,h});
    const pole={x:x+p.x,z:z+p.z,r:.36,minY:-5,maxY:y+h,tag:'coast-pier',solidCam:false};
    colliders.push(pole);
    if(h>1.1)marineWalls.push({x:pole.x,z:pole.z,r:pole.r});
  }
  boxWall('coast-platform',x,z,1.76,3.16,0,y-.36,y+2.82);
  for(const side of [-1,1])boxWall('coast-gate',173.75,gz+side*1.18,.15,.15,0,y-.1,y+.92);
  // Match low rails at the approach. Sailing boats keep their existing lane.
  const p0=new THREE.Vector3(),p1=p0.clone();
  for(let i=0;i<48;i++){
    const s=length/48;
    point(i*s,p0);point((i+1)*s,p1);
    const cx=x+(p0.x+p1.x)/2,cz=z+(p0.z+p1.z)/2;
    const yaw=atan2(p1.x-p0.x,p1.z-p0.z);
    boxWall('coast-rail',cx,cz,.89,hypot(p1.x-p0.x,p1.z-p0.z)/2+.04,yaw,
      y+Math.min(p0.y,p1.y)-.43,y+Math.max(p0.y,p1.y)+.1);
  }
  function station(root){
    at(root,art('coast-platform',p=>{
      const {block,tube,line,ball}=p;
      path(p,-7.5,8.3,-2.5,3.4,1.96);
      path(p,-2.64,3.4,-1.17,2.34,1.91);
      for(const k of [-1,1]){
        for(const end of [-1,1]){
          const X=k*1.51,Z=end*2.72;
          tube(wood,X,-2.9,Z,.153,6.04,.159,12);
          tube(gold,X,-.33,Z,.189,.087,.189,12);
        }
      }
      block(wood,0,.108,0,3.55,.31,6.3);
      for(const side of [-1,1]){
        const X=side*1.44;
        for(let j=0;j<16;j++)block(j%2?honey:0xeeb17a,X,.336,(j-7.5)*.389,.72,.15,.38);
        for(const end of [-1,1]){
          const u=2.92*end;
          // A cantilever keeps the boarding edge open to the ride camera.
          if(side>0){
            tube(blue,X,1.866,u,.132,3.05,.121,12);
            for(const h of [.57,2.96])tube(gold,X,h,u,.167,.16,.167,12);
            line(cream,X,2.65,u,X,3.32,u-end*.58,.099);
            line(blue,X,3.32,u,-X,3.32,u,.125);
            line(gold,X,2.32,u,.37,3.32,u,.125);
            line(cream,.37,3.32,u,-.48,3.68,u,.095);
          }else{
            tube(blue,X,.511,u,.091,.211,.091,12);
            ball(gold,X,.648,u,.114,.092,.114);
          }
        }
        block(blue,X,3.32,0,.24,.22,6.45);
        for(let j=0;j<14;j++){
          const t=(j-6.5)*.465;
          block(j%2?cream:0xe4725c,side*.87,3.668,t,1.84,.135,.468,-side*.31);
          ball(j%2?cream:0xe4725c,side*1.72,3.34,t,.094,.204,.239);
        }
      }
      block(gold,0,3.97,0,.185,.17,6.61);
      for(const side of [-1,1]){
        const Z=3.4+1.18*side;
        tube(blue,-2.25,.436,Z,.112,.827);
        ball(gold,-2.25,.828,Z,.127,.117,.127);
        line(blue,-1.44,3.32,side<0?2.22:3.14,-2.25,3.36,Z,.148);
        tube(cream,-2.25,.185,Z,.18,.37);
        ball(gold,-2.25,3.60,Z,.168,.236,.168);
        block(cream,0,3.36,3.14*side,3.1,.174,.15);
        block(wood,1.66,1.04,1.47*side,.103,.122,2.96);
      }
      block(blue,-2.25,3.36,3.4,.257,.38,2.57);
      // Enamel station crest, visible on the walk up from the lawn.
      ball(blue,-2.25,3.434,3.4,.19,.463,.463);
      for(const d of [-1,1]){
        ball(cream,-2.4,3.516,3.4+d*.532,.078,.12,.41,0,0,-d*.32);
        ball(cream,-2.4,3.392,3.4+d*.526,.074,.081,.278,0,0,-d*.25);
        ball(rose,-2.4,3.38,3.4+d*1.063,.066,.106,.106);
      }
      for(let j=0;j<5;j++){
        const a=j*2*Math.PI/5;
        line(gold,-2.45,3.46,3.4,-2.45,3.46+.324*Math.cos(a),3.4+.324*Math.sin(a),.12);
      }
      ball(cream,-2.495,3.46,3.4,.066,.108,.108);
      for(const d of [-1,1])block(gold,-2.25,3.36+.193*d,3.4,.291,.057,2.63);
    }),0,.026,0);
  }
  function reserved(u,v,r){
    return (abs(u-x)<2.3+r&&abs(v-z)<3.85+r)||
      (abs(u-gx)<1.6+r&&abs(v-gz)<1.65+r)||
      piers.some(({p})=>hypot(u-x-p.x,v-z-p.z)<.54+r);
  }
  return {x,y,z,gx,gz,length,frame,point,piers,station,reserved};
})();
