'use strict';
// One shared sheet with the market. Rebuilding a page retires its prior buttons.
const PlayerStall=(()=>{
  const {spot,current,toggle}=MarketLedger;
  const {page,button,launch,close,note,trip,panel}=DreamMarket.sheet;
  let managing=false;
  function near(){
    const p=state.pos;
    return free55()&&state.grounded&&!state.inHouse&&!state.inWater&&state.fishingPhase==='idle'&&
      Math.abs(p.y-6.2)<1.28&&(p.x-spot.x)**2+(p.z-spot.z)**2<3.45**2;
  }
  function prompt(){
    if(near())return {type:'myStall',valid55:near,label:current().open?'照看我的攤位':'我的攤位 · 開攤'};
  }
  function enter(){
    if(!near())return;
    launch();managing=true;panel.classList.add('stall-panel');home();
  }
  function visit(){
    if(near()){enter();return}
    if(trip(spot.x-.87,spot.z+2.42,'carnival')){
      state.camYaw=0;state.camPitch=.2;state.facing=Math.PI;state._smoothCamTarget=null;
    }
  }
  function act(ok,msg){
    if(!near()){close();return}
    home(ok?msg:'未能完成，已保留原本的物品和金額。');
  }
  function home(msg){
    const b=current();
    page('我的料理攤',msg||(b.open?'攤位已開張。從左右兩側走到攤後就能招呼客人。':'沿著海風吹來的方向，擺一桌自己做的好菜。'));
    if(!b.open){
      button('掛牌開攤',()=>act(toggle(b.revision,true),'開張了！'),true);return;
    }
    button('繼續顧攤',close,true);
    button('收攤',()=>{
      page('準備收攤','收回攤上所有剩餘料理，已賺的貝殼幣會保留。');
      button('確認收攤',()=>act(toggle(b.revision,false),'收好攤位了。'),true);
      button('繼續營業',home);
    });
  }
  function tick(t,dt){
    if(managing&&!near())close();
    StallArt.tick();
  }
  return {prompt,enter,visit,tick,near,reset(){managing=false;panel.classList.remove('stall-panel')}};
})();
