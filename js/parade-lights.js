'use strict';
// Local axes face the water. One reusable stream for the lantern trail,
// ascending comets and all of the fireworks, including a player's salute.
const ParadeLights=(()=>{
  const {sin,cos,exp,PI}=Math,tau=2*PI;
  const {smoothstep}=THREE.MathUtils;
  const sky=[[32.85,-2.7,10.4,36,0],[34.14,3.35,12.8,39,1],
    [34.81,-4.65,11.67,38,0],[35.77,-.8,14.41,40,2],[36.82,3.47,12,36,0],
    [37.69,-3.97,11,37,1],[38.19,4.15,10.83,39,0],[39.21,-1.68,10.15,36,2],
    [40.1,0,13.11,38,3],[40.94,-4.86,11.9,41,0],[41.18,4.86,11.32,40,1],[41.82,0,10.43,35,2]];
  const paints=[[1,.68,.25],[.27,.87,1],[1,.4,.63],[1,.88,.54]];
  const trail=[1,.82,.47],ice=[.51,.92,1];
  const total=60;
  const sparks=Array.from({length:total},(_,k)=>{
    const a=tau*k/total,b=Math.floor(k/6),u=b*tau/10,v=(b+1)*tau/10;
    const f=k%6/6,m=(b%2?.474:1)*(1-f),n=(b%2?1:.474)*f;
    return {x:sin(a),y:cos(a),z:.51*sin(7*a),speed:.91+.088*cos(17*a),
      // Six embers on each edge of a star. Even spacing along each side
      // holds the silhouette as the sparks spread, slow down and fall.
      sx:m*sin(u)+n*sin(v),sy:m*cos(u)+n*cos(v),flower:.77+.23*cos(6*a),
      ring:k%4?.93+.06*cos(5*a):.5};
  });
  const opening=[[.41,523],[.77,659],[1.13,784],[1.77,988],[4.42,784],[4.86,659],[5.3,587],
    [14.69,587],[15.16,740],[15.63,880],[16.21,988],[25.52,659],[26,784],[26.51,988],[27,1175]];
  function bell(hz,gain=.029){
    if(!audio.audible()||!audio.levels.effects)return;
    audio._playTone(hz,.64,'sine',gain,audio.sfxGain);
    audio._playTone(hz*2,.22,'sine',gain*.36,audio.sfxGain);
  }
  function build(root){
    const count=896,geo=new THREE.BufferGeometry(),indices=[];
    const positions=new THREE.BufferAttribute(new Float32Array(count*12),3).setUsage(THREE.DynamicDrawUsage);
    const colors=new THREE.BufferAttribute(new Float32Array(count*12),3).setUsage(THREE.DynamicDrawUsage);
    for(let k=0;k<count*4;k+=4)indices.push(k,k+1,k+2,k,k+2,k+3);
    geo.setAttribute('position',positions);geo.setAttribute('color',colors);
    geo.setIndex(indices);geo.setDrawRange(0,0);
    const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,
      opacity:.98,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
    mesh.name='parade-fireflies';mesh.frustumCulled=false;mesh.visible=false;
    TideArt.at(root,mesh,0,0,0,ParadeRoute.yaw);
    const extra=[-30,0,11.8,34,3];
    let size=0,beat=0;
    // Small tapered quads instead of wide WebGL lines (often clamped to 1px).
    function streak(x,y,z,dx,dy,w,c,power){
      if(power<.016||size>=count)return;
      const k=4*size++,d=w/Math.max(.0001,Math.hypot(dx,dy)),px=-dy*d,py=dx*d;
      positions.setXYZ(k,x-dx,y-dy,z);
      positions.setXYZ(k+1,x+px,y+py,z);
      positions.setXYZ(k+2,x+dx*d,y+dy*d,z);
      positions.setXYZ(k+3,x-px,y-py,z);
      colors.setXYZ(k,0,0,0);
      for(let j=1;j<4;j++){
        const v=power*(j===2?1.4:.79);
        colors.setXYZ(k+j,v*c[0],v*c[1],v*c[2]);
      }
    }
    function shell(t,s,dt){
      const age=t-s[0],x=s[1],h=s[2],z=-s[3],kind=s[4],c=paints[kind];
      if(age<0||age>2.86)return;
      if(age<.83){
        const u=age/.83,y=1+(h-1)*u*(1.52-.52*u);
        streak(x,y,z,0,Math.min(2.37,y),.119,trail,1.16);
        for(let j=0;j<9;j++)streak(x+.094*sin(8*j+t*12),y-.16*j,z,0,.18,.05,c,1-.106*j);
        return;
      }
      const v=age-.83;
      if(v<dt)bell([523,659,784,988][kind],.019);
      const r=(kind===3?6.38:4.61)*(1-exp(-v*2.75)),fall=1.52*v*v;
      const tail=.36*(1-smoothstep(v,.08,1.17))+.099;
      const power=(1-smoothstep(v,.86,2.03))*(1.74+.54*exp(-v*5));
      const width=.181-.054*smoothstep(v,.5,1.4);
      for(let j=0;j<total;j++){
        const a=sparks[j];
        const length=kind===1?a.flower:kind===2?a.ring:a.speed;
        const tx=r*(kind===3?a.sx:length*a.x),ty=r*(kind===3?a.sy:length*a.y);
        const X=x+tx+.28*v*v,Y=h+ty-fall,Z=z+a.z*r*.56;
        const dx=tx*tail+.01,dy=ty*tail-v*.21+.078;
        const dim=power*(.78+.21*sin(j*19+v*13));
        streak(X,Y,Z,dx,dy,width,c,dim);
        if(j%2===0)streak(X-.97*dx,Y-.97*dy,Z,dx*.7,dy*.7,width*.69,trail,.73*dim);
        if(j%3===0)streak(X,Y,Z,-dy*.3,dx*.3,.057,trail,dim);
      }
    }
    function start(){
      extra[0]=-30;extra[1]=0;beat=0;mesh.visible=true;
    }
    function tap(t){
      if(t<31.1||t>41.8||t-extra[0]<1.57)return false;
      extra[0]=t;extra[1]=extra[1]>0?-1.9:1.9;
      return true;
    }
    function pose(r,dt){
      const t=r.t;
      size=0;
      while(beat<opening.length&&t>=opening[beat][0]){
        if(t-opening[beat][0]<.16)bell(opening[beat][1],.021);
        beat++;
      }
      if(r.replyAt>=0&&t-r.replyAt<dt)bell([659,784,988][r.reply]);
      const glow=smoothstep(t,.18,2.2)*(1-smoothstep(t,41.7,44.5));
      // Tiny glints drift up above the road between two carts.
      for(let i=0;i<48;i++){
        const u=(i*.618+t*.167)%1,x=5.21*sin(i*17.2+t*.39),y=.12+2.79*u*u;
        const z=-16.1+.033*x*x+.72*cos(i*2.4);
        const w=.021+.014*sin(i*43+t*3),a=glow*sin(u*PI);
        streak(x,y,z,0,w*3,w,i%3?trail:ice,a);
        if(i%3===0)streak(x,y,z,w*2,0,w*.7,trail,a);
      }
      for(const s of sky)shell(t,s,dt);
      shell(t,extra,dt);
      if(t>=31.1){
        r.action='點亮煙火';
        r.readout=t>=43?'晚安，星願島':t-extra[0]<1.64?'這一朵，送給妳':'看海的那一邊';
      }
      geo.setDrawRange(0,size*6);
      if(!size)return;
      for(const attr of [positions,colors]){
        attr.updateRange.offset=0;attr.updateRange.count=size*12;
        attr.needsUpdate=true;
      }
    }
    function stop(){mesh.visible=false;geo.setDrawRange(0,0)}
    return {start,tap,pose,stop,mesh};
  }
  return {build,bell};
})();
