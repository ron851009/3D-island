'use strict';
// Share each merchant's finished costume buffers. The performance rig has
// its own pose, so a quick return to the stall never moves the shopkeeper.
const ParadeGuests=(()=>{
  const {pass,phase,stand,lane}=ParadeRoute;
  const names=['小麥','小葵','阿榆'];
  const greetings=['小麥「信裡有餅乾喔！」','小葵「花是留給妳的。」','阿榆「看，月亮在搖！」'];
  const again=['小麥「又來接信啦！」','小葵「小兔認得妳。」','阿榆「還記得這艘船嗎？」'];
  const crafts=['鯨魚信差','花茶小兔','月牙星船'];
  const ready=()=>DreamMarket.shops.length>=3;
  function build(model){
    const cast=model.carts.map(({obj},i)=>{
      const seller=DreamMarket.shops[i].seller;
      const motion=rigIslandVillager(null,'market',seller.motion.mesh.geometry);
      const group=TideArt.group(obj,.786,ParadeArt.deck,0);
      motion.mesh.castShadow=false;motion.mesh.material.emissive.setHex(0x25190f);
      group.add(motion.mesh);
      return {seller,motion,group,x:0,z:0,yaw:0,curYaw:0,homeX:seller.x,baseY:0,deckView:new THREE.Vector3()};
    });
    let epoch=0;
    function start(r){
      epoch+=60;
      r.waveAt=-20;r.replyAt=-20;r.pending=-1;r.reply=-1;r.again=!!state.market.stamps.parade;
      for(const n of cast){
        n.wasVisible=n.seller.group.visible;n.seller.group.visible=false;
        n.seller.onParade=true;n.group.visible=false;
      }
    }
    function stop(){
      for(const n of cast){
        n.seller.onParade=false;n.seller.group.visible=n.wasVisible;
        n.group.visible=false;
      }
      if(state.emote==='wave'){state.emote=null;state.emoteTimer=0}
    }
    function tap(r){
      if(r.t-r.waveAt<1.75||r.t>pass[2]+2.6)return false;
      const i=r.t<=pass[0]+2.6?0:r.t<=pass[1]+2.6?1:2;
      state.emote='wave';state.emoteTimer=1.94;
      r.waveAt=r.t;r.pending=i;
      return true;
    }
    function pose(r,dt){
      const t=r.t;
      let visible=-1;
      for(let i=0;i<cast.length;i++){
        const n=cast[i],q=phase(t,i),delta=t-pass[i];
        // The performance camera only sees the seaward arc. Move the base
        // around the entire island but don't animate skeletons behind it.
        n.group.visible=Math.abs(q)<1.43;
        if(!n.group.visible)continue;
        n.deckView.set(-stand*Math.sin(q)-n.group.position.x,-ParadeArt.deck,lane-stand*Math.cos(q));
        const here=Math.abs(delta)<3.65;
        if(here)visible=i;
        if(i===r.pending&&delta>=-2.65){
          r.pending=-1;r.reply=i;r.replyAt=t;
          n.motion.react('wave');
        }
        n.motion.update(n,here?4:8,epoch+t,dt);
        if(r.reply===i){
          const u=t-r.replyAt,toy=model.carts[i].toy;
          if(u<2){
            const k=Math.sin(Math.PI*u*.5)**2;
            if(!i)toy.position.y+=.162*k;
            else if(i===1)toy.rotation.z+=.244*k;
            else toy.rotation.y+=.38*k;
          }
        }
      }
      r.action='揮揮手';
      if(t-r.replyAt<2.6){
        r.readout=r.again?again[r.reply]:greetings[r.reply];
      }else if(r.pending>=0&&t-r.waveAt<2.6)r.readout=names[r.pending]+'，這裡！';
      else if(visible>=0)r.readout=names[visible]+' · '+crafts[visible];
      else r.readout=t<pass[0]?'星燈亮起了':'聽，下一輛來了';
    }
    return {cast,start,stop,tap,pose};
  }
  return {build,ready};
})();
