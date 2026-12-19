'use strict';
(()=>{
  const S=ShoreFriends;
  // An outline of a little boat, folded back into the existing brass star dial.
  // One stitched mesh shares the dial's bone, including while the wrist turns.
  function chart(){
    return S.craft('star-skiff',(oval,turned,add)=>{
      const knots=[[-.35,.12],[-.19,0],[.22,.024],[.36,.17],[-.35,.12],[-.07,.14],[-.056,.55],[.22,.21],[-.07,.14]];
      const twig=new THREE.CylinderGeometry(.004,.004,1,5);
      knots.forEach(([x,y],i)=>{
        if(i!==4&&i!==8){
          const size=i===6?.059:.038;
          oval(0xffde83,x,y,0,size,.011,.013);
          oval(0xffedc1,x,y,0,.013,size*1.36,.013);
        }
        if(!i)return;
        const [a,b]=knots[i-1];
        add(twig,0x8bc7ca,(a+x)/2,(b+y)/2,0,1,Math.hypot(a-x,b-y),1,Math.atan2(a-x,y-b));
      });
    });
  }
  S.add({id:'scholar',at:[144,-136],speed:1.14,when:()=>state.currentSkyMix>.42&&state.weatherMode!=='rain',
    invite:(m,f)=>m?.event==='listen'?'上次和你說完，心裡輕多了。':m?'還記得那艘船嗎？今晚有帆了。':
      f?'你常去的'+f+'，也看得見這片星。':'星圖還差一筆。陪我待一會兒？',
    options:[['stars','一起找星星','從這顆連到那顆……','是艘小船。帆就留給風吧。'],
      ['listen','聽他說說','有時候，我也怕自己認錯了路。','謝謝你聽我說。星星還在呢。']],
    start(c){
      if(c.event==='listen')return;
      c.n.stargazing=true;c.chart=chart();c.chart.scale.setScalar(.001);
      c.chart.position.set(0,.12,.029);c.n.motion.joints.dial.add(c.chart);
    },
    play(c,t,dt){
      c.path.aim(c.p,dt);
      if(c.event==='stars'){
        const fade=THREE.MathUtils.smoothstep(t,.5,1.65)*(1-THREE.MathUtils.smoothstep(t,3.75,4.6));
        c.chart.scale.setScalar(.001+fade*(1+.05*Math.sin(t*3)));
      }
      return t>4.6;
    },
    stopPlay(c){c.n.stargazing=false;S.detach(c.chart);c.chart=null}});
})();
