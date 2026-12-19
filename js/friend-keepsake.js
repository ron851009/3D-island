'use strict';
// One temporary object in the scene, with geometry cached across encounters.
// It has no pickup, value, quest flag, notification or inventory slot.
(()=>{
  const F=IslandFriends,S=ShoreFriends,{cos,sin,PI}=Math;
  const foot=new THREE.Vector3(),from=new THREE.Vector3(),nose=new THREE.Vector3();
  let a,item,kind,phase='',age=0;
  function shape(id){
    return S.craft(id,(oval,turned,add)=>{
      if(id==='scallop'){
        for(let i=-4;i<=4;i++){
          const angle=i*.213;
          oval(i%2?0xffc6a2:0xffe1c4,.078*sin(angle),.01,.078*cos(angle)-.04,.029,.037-.002*Math.abs(i),.101,0,angle);
        }
        oval(0xe79981,0,.012,-.053,.073,.026,.033);
      }else if(id==='sunflower'){
        for(let i=0;i<9;i++){
          const r=i*2*PI/9;
          oval(0xffc659,.071*cos(r),.025,.071*sin(r),.048,.018,.026,0,-r);
        }
        oval(0x985130,0,.044,0,.052,.028,.052);
        oval(0x619558,-.056,0,.053,.104,.015,.05,0,.81);
      }else if(id==='sunbite'){
        turned(0xd98d47,[[0,0],[.082,.006],[.092,.037],[.082,.064],[0,.064]]);
        for(let i=0;i<7;i++)oval(0xffdc86,.05*cos(i*.897),.066,.05*sin(i*.897),.027,.013,.027);
        oval(0x975a39,0,.071,0,.033,.012,.033);
      }else{
        oval(0xeb7951,0,.078,0,.113,.109,.111);
        oval(0xffbea0,.073,.119,.065,.027,.014,.024,-.3);
        oval(0x7b4932,.01,.191,0,.013,.053,.013,-.25);
        oval(0x78aa58,.063,.204,0,.083,.021,.045,.22);
      }
    });
  }
  function clear(){S.detach(item);item=null;phase='';a=null}
  function open(actor,species,id,mode){
    clear();a=actor;kind=species;item=shape(id);age=0;phase=mode;
    item.rotation.set(0,0,0);item.scale.setScalar(.01);
    item.position.copy(a.group.position);scene.add(item);
  }
  function bring(actor,species,memory){
    if(!memory)return;
    open(actor,species,memory.food==='sunflower'?'sunflower':
      ['cat','crab','turtle'].includes(species)?'scallop':'orchard-fruit','carry');
  }
  function drop(){
    if(phase!=='carry')return;
    from.copy(item.position);
    const p=state.pos,d=Math.max(.01,F.distance(a,p)),r=Math.min(.58,d*.55);
    foot.set(p.x+(a.x-p.x)*r,0,p.z+(a.z-p.z)*r);
    foot.y=treeGround(foot.x,foot.z)+.036;
    age=0;phase='place';
  }
  function feed(actor,species){
    open(actor,species,'sunbite','feed');
    from.copy(state.pos);from.y+=.91;
  }
  function tick(dt){
    if(!item)return;
    age+=dt;
    if(phase==='carry'||phase==='feed'){
      const head=a.greetingHead||a.head||a.headG;
      if(head)head.getWorldPosition(nose);
      if(!head||F.distance(nose,a)>2.3){
        nose.copy(a.group.position);nose.y+=kind==='crab'?.28:.43;
      }
      const yaw=a.group.rotation.y;
      nose.x+=sin(yaw)*.185;nose.z+=cos(yaw)*.185;
      nose.y=Math.max(a.group.position.y+.16,nose.y-.115);
      if(phase==='feed'){
        item.position.copy(from).lerp(nose,THREE.MathUtils.smoothstep(age,0,.76));
        item.scale.setScalar(1-THREE.MathUtils.smoothstep(age,.78,1.49));
        if(age>=1.5)clear();
      }else{
        item.position.copy(nose);item.scale.setScalar(Math.min(1,age*4));
      }
    }else{
      const u=THREE.MathUtils.smoothstep(age,0,.74);
      item.position.copy(from).lerp(foot,u);item.position.y+=.18*sin(u*PI);
      item.scale.setScalar(1-THREE.MathUtils.smoothstep(age,4.1,5.4));
      if(age>=5.4)clear();
    }
  }
  F.keepsake={bring,drop,feed,tick,clear};
})();
