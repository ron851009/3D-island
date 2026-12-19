'use strict';
(()=>{
  const S=ShoreFriends,{sin,cos,PI}=Math,gap=IslandFriends.distance;
  S.add({id:'grandma',at:[-16,22],yaw:1.56,walk:true,when:()=>state.currentSkyMix<.83,
    invite:(m,f)=>m?'上回你扶著籃子，桃子一顆也沒滾。':f?'剛從'+f+'回來？陪我走一段吧。':'桃子老往外滾，幫我提一小段？',
    options:[['basket','幫忙提一籃','往前走吧，我跟著你。','聞到了嗎？連手心都香了。']],
    start(c){
      c.item=S.craft('peaches',(oval,turned,add)=>{
        turned(0xc68a54,[[0,-.24],[.11,-.24],[.16,-.12],[.15,-.108],[.135,-.13],[.115,-.18],[0,-.18]],.8);
        for(let i=0;i<4;i++){
          const r=.12+.012*i,h=-.217+.029*i;
          turned(0xefd49a,[[r,h],[r+.002,h+.01]],.81);
        }
        for(let i=-1;i<=1;i++){
          oval(0xffab79,i*.083,-.116,.025*i,.061,.06,.061);
          oval(0x7b9a5a,i*.083+.023,-.052,.025*i,.034,.01,.017,.4);
        }
        add(new THREE.TorusGeometry(.15,.012,5,16,PI),0xe2ad68,0,-.132,0);
      });
      S.hold(c.item);c.replan=0;c.side=0;c.from={x:c.n.x,z:c.n.z};
    },
    play(c,t,dt){
      const {p,n,path}=c;
      const d=gap(p,n);
      // A player may start straight towards her. Step out of that lane before
      // following, even if the collision solver has already stopped the player.
      if(d<1.22&&c.side===0&&d>.03){
        const x=(n.z-p.z)*1.38/d,z=(p.x-n.x)*1.38/d;
        const moved=path.route({x:n.x+x,z:n.z+z})||path.route({x:n.x-x,z:n.z-z});
        c.side=moved?.74:-1;c.replan=0;
      }
      if(c.side>0){
        c.side=Math.max(0,c.side-dt);
        if(path.walk(1.94,dt))c.side=0;
      }else if(d>2.04&&state.grounded){
        c.side=0;
        c.replan-=dt;
        if(c.replan<=0){
          path.route(p,1.63);c.replan=.65;
        }
        path.walk(Math.min(3.36,1.5+.53*gap(p,n)),dt);
      }else path.aim(p,dt);
      c.item.rotation.z=.057*sin(5*t);
      return gap(p,c.start)>2.35&&gap(n,c.from)>1.06&&gap(p,n)<3.85&&state.grounded;
    }});

  // Two lines, one patch of water. Ordinary catches, bait and timers stay separate.
  let cord;
  const tip=new THREE.Vector3(),end=new THREE.Vector3();
  function water(){
    if(!state.grounded||state.pos.y>=4.5)return null;
    const point=findFishingWaterPoint();
    if(point)return point;
    for(let i=0;i<12;i++){
      const yaw=i*PI/6,x=state.pos.x+sin(yaw)*5.2,z=state.pos.z+cos(yaw)*5.2;
      if(getTerrainHeight(x,z)<-.15&&clearLine55(x,WATER_LEVEL,z))return {x,z,yaw};
    }
  }
  S.add({id:'captain',at:[28,36],yaw:-1.76,height:2.45,ready:water,when:()=>state.weatherMode!=='rain',
    invite:m=>m?.fish==='silver'?'上回那尾銀魚，又在水面畫圈了。':m?'那尾藍背魚，你還認得嗎？':'陪我下竿？有條魚想給你看。',
    options:[['fishing','一起下竿','噓，輕輕看著浮標。',c=>c.extra.fish==='silver'?'銀光一閃！牠跟你打招呼呢。':'看，背上帶著一小片天空。']],
    start(c){
      const w=water();if(!w)return false;
      c.casting=c.n.angling=true;state.facing=w.yaw;
      state.fishingPhase='together';state.fishingTimer=0;
      state.bobberPos.set(w.x,WATER_LEVEL,w.z);
      bobberGroup.position.copy(state.bobberPos);
      fishingRodGroup.visible=bobberGroup.visible=fishLine.visible=true;
      end.copy(state.bobberPos);end.y+=.043;
      audio.playSplash();spawnExpandingRing(end.clone(),0xffefbe,.22,1.3,.7);
      c.rod=S.craft('bamboo',(oval,turned)=>{
        turned(0x966140,[[.027,-.15],[.026,.28],[.018,1.06],[.009,1.94],[0,1.95]]);
        for(const h of [.11,.2,.7,1.2,1.92])oval(0xefbd71,0,h,0,.029,.016,.029);
        oval(0x49717b,0,.073,-.041,.034,.049,.05);
      });
      c.n.motion.joints.hand1.add(c.rod);c.rod.rotation.x=1.06;
      if(!cord){
        const geo=new THREE.BufferGeometry().setFromPoints([tip,end]);
        cord=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xffe6b3,transparent:true,opacity:.61}));
        cord.frustumCulled=false;
      }
      scene.add(cord);
      const silver=c.memory?.fish!=='silver';
      c.extra.fish=silver?'silver':'blue';
      c.fish=S.craft(c.extra.fish,(oval)=>{
        const color=silver?0xb9e3da:0x509eba;
        oval(color,0,0,0,.105,.159,.306);
        oval(0xffeac5,0,-.057,.02,.1,.103,.243);
        for(const side of [-1,1]){
          oval(0x315768,side*.072,.034,.187,.023,.025,.025);
          oval(0xf3ae71,0,.06*side,-.314,.029,.078,.123,0,0,.62*side);
          oval(color,.09*side,-.046,-.051,.079,.026,.108,0,.57*side);
        }
      });
      c.fish.visible=false;scene.add(c.fish);c.splash=false;
    },
    play(c,t,dt){
      if(state.fishingPhase!=='together')return 'cancel';
      c.path.aim(end,dt);
      c.rod.rotation.x=1.06+.016*sin(2*t)-.16*Math.max(0,sin((t-2.5)*3))*(t>2.5?1:0);
      tip.set(0,1.94,0);c.rod.localToWorld(tip);
      const attr=cord.geometry.attributes.position;
      attr.setXYZ(0,tip.x,tip.y,tip.z);attr.setXYZ(1,end.x,end.y,end.z);attr.needsUpdate=true;
      const u=(t-2.4)/1.25,a=state.facing+PI/2;
      c.fish.visible=u>=0&&u<1;
      if(c.fish.visible){
        c.fish.position.set(end.x+(u-.5)*1.6*sin(a),end.y+4.3*u*(1-u),end.z+(u-.5)*1.6*cos(a));
        c.fish.rotation.set((u-.5)*2.65,a,0,'YXZ');
      }else if(u>=1&&!c.splash){
        c.splash=true;audio.playSplash();spawnExpandingRing(end.clone(),0xf7ffff,.16,2,.84);
      }
      return t>4.6;
    },
    stopPlay(c){
      if(state.fishingPhase==='together')stopFishing(true);
      c.casting=c.n.angling=false;S.detach(c.rod);S.detach(cord);S.detach(c.fish);
    }});
})();
