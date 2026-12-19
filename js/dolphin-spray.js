'use strict';
// One reusable water mesh for all three wakes and collision spray.
function dolphinSpray(root){
  const {tau,sin,cos}=TideArt;
  const capacity=56,water=DolphinBay.water;
  const mesh=new THREE.InstancedMesh(new THREE.SphereGeometry(1,5,4),
    new THREE.MeshBasicMaterial({color:0xffffff}),capacity);
  mesh.name='dolphin-spray';
  mesh.visible=false;mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for(let i=0;i<capacity;i++)mesh.setColorAt(i,new THREE.Color([0xfffdf4,0x91edf9,0xd6fdff][i%3]));
  root.add(mesh);
  const drops=Array.from({length:capacity},()=>({life:0})),mat=new THREE.Matrix4();
  let cursor=0,wake=0;
  function emit(x,z,vx,vz,vy,size,life){
    const d=drops[cursor];
    cursor=(cursor+1)%capacity;
    d.x=x;d.z=z;d.vx=vx;d.vz=vz;d.vy=vy;d.size=size;d.life=life;d.age=0;
  }
  function start(run){
    run.hitTime=run.lastSound=run.lastSpray=-2;
    run.splash=(x,z,speed,player,boat)=>{
      if(player&&boat)run.hitTime=run.t;
      if(player&&run.t-run.lastSound>.44){
        run.lastSound=run.t;
        if(audio.audible()&&audio.levels.effects){
          audio._playTone(boat?247:185,.13,'sine',.036,audio.sfxGain);
          audio._playTone(boat?587:392,.18,'sine',.017,audio.sfxGain);
        }
      }
      if(run.t-run.lastSpray<.099)return;
      run.lastSpray=run.t;
      for(let i=0;i<13;i++){
        const a=i*tau/13+cursor*.37,v=.57+i%5*.24;
        const up=1.45+.28*Math.min(6,speed)+.34*(i%4);
        emit(x,z,v*cos(a),v*sin(a),up,.045+.014*(i%4),up/6.5);
      }
    };
  }
  function update(run,dt){
    wake-=dt;
    if(wake<=0){
      wake=.083;
      for(const b of run.fleet){
        const v=Math.hypot(b.vx,b.vz);
        if(v<.59)continue;
        const x=b.vx/v,z=b.vz/v;
        for(const s of [-1,1]){
          const u=s*z,w=-s*x;
          emit(b.x-.76*x+.84*u,b.z-.76*z+.84*w,.59*u,.59*w,0,.069,.396);
        }
      }
    }
    let n=0;
    for(const d of drops){
      if(d.age>=d.life||d.life<=0)continue;
      const t=d.age,u=t/d.life,r=d.size*(1-u*u);
      d.age+=dt;
      const px=d.x+t*d.vx,pz=d.z+t*d.vz;
      if(px*px+pz*pz>4.89**2)continue;
      const y=water+.044+t*(d.vy-6.5*t);
      if(d.vy)mat.makeScale(r,r*1.37,r).setPosition(px,y,pz);
      else mat.makeScale(r*1.56,.018,r).setPosition(px,water+.027,pz);
      mesh.setMatrixAt(n++,mat);
    }
    mesh.visible=n>0;mesh.count=n;
    if(n)mesh.instanceMatrix.needsUpdate=true;
  }
  function clear(){
    for(const d of drops)d.life=0;
    mesh.visible=false;mesh.count=0;wake=0;
  }
  return {mesh,start,update,clear};
}
