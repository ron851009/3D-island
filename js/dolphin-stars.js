'use strict';
// Keep three stars within driving distance. Parents can push the player
// toward a star, but only the blue boat may actually pick it up.
function dolphinStars(root){
  const {tau,sin,cos,at,art,cream}=TideArt;
  const {star}=WishArt;
  const notes=[523,659,784,880,1046];
  const model=art('dolphin-star',p=>{
    star(p,0xe07e28,0,0,0,.412);
    star(p,0xffcf36,0,0,.047,.352);
    star(p,0xfff5ad,0,.02,.103,.168);
    for(const s of [-1,1]){
      star(p,cream,s*.354,.29*s,0,.066);
      p.ball(cream,s*.24,-.3*s,0,.044,.044,.044);
    }
    p.ring(cream,0,-.48,0,.36,.026,22);
  });
  model.castShadow=model.receiveShadow=false;
  model.material=new THREE.MeshStandardMaterial({vertexColors:true,emissive:0xffa300,emissiveIntensity:.41});
  const stars=[model,model.clone(),model.clone()].map(mesh=>{
    at(root,mesh);mesh.visible=false;
    return {mesh,x:0,z:0,ready:0};
  });
  function put(q,x,z){
    q.x=x;q.z=z;q.ready=0;
    q.mesh.visible=true;
  }
  function start(run){
    run.lastStar=-1;
    run.next=0;
    put(stars[0],0,.47);put(stars[1],2.96,1.28);put(stars[2],-.5,-3.1);
  }
  function scatter(q,run){
    // Deterministic spiral. Prefer open water and never respawn inside
    // the player's bumper or another pickup. No changes to the world RNG.
    let best=-Infinity,x=0,z=0;
    for(let j=0;j<36;j++){
      const k=run.next++,a=k*tau*.381966,r=1.07+2.43*(k%7)/6;
      const u=sin(a)*r,v=cos(a)*r;
      let gap=Infinity;
      for(let i=0;i<run.fleet.length;i++){
        const b=run.fleet[i];
        gap=Math.min(gap,Math.hypot(b.x-u,b.z-v)-(i?1.52:2.56));
      }
      for(const s of stars)if(s!==q&&s.mesh.visible)
        gap=Math.min(gap,Math.hypot(s.x-u,s.z-v)-2.1);
      if(gap>best){best=gap;x=u;z=v}
      if(best>=0)break;
    }
    if(best>=-.15)put(q,x,z);
    else q.ready=run.t+.25;
  }
  function tick(run){
    const t=run.t,b=run.fleet[0];
    for(let i=0;i<3;i++){
      const q=stars[i],m=q.mesh;
      if(!m.visible&&t>=q.ready)scatter(q,run);
      if(!m.visible)continue;
      if(Math.hypot(b.x-q.x,b.z-q.z)<1.19){
        m.visible=false;q.ready=t+.61;
        run.score++;run.lastStar=t;
        if(audio.audible()&&audio.levels.effects)
          audio._playTone(notes[(run.score-1)%5],.225,'sine',.044,audio.sfxGain);
        continue;
      }
      m.position.set(q.x,DolphinBay.water+.628+.081*sin(3.8*t+i),q.z);
      m.rotation.set(-.54,state.camYaw,.12*sin(3*t+i),'YXZ');
    }
  }
  function clear(){for(const s of stars)s.mesh.visible=false}
  return {stars,start,tick,clear};
}
