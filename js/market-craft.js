'use strict';
// Table samples, the player's keepsakes and villa decorations share the same artwork.
const MarketCraft=(()=>{
  const {at,art,cream,blue,rose,wood,gold,honey,sin,cos,tau}=TideArt;
  const patterns=new Map();
  const menu=[
    ['skyband',-1,'氣球髮箍',0,'hair','第一枚遊園印章的紀念品。'],
    ['merry',-1,'木製小摩天輪',0,'home','阿榆親手做的模型，擺在家裡會慢慢轉。'],
    ['plush',-1,'小鯨魚玩偶',0,'hand','飛鯨逐浪的紀念布偶，帶著牠去吹吹風。'],
    ['petal',-1,'茶花髮箍',0,'hair','花瓣茶杯上的小茶花，開在妳的頭髮上。'],
    ['wishlamp',-1,'星潮許願燈',0,'home','把小船的暖光帶回家。'],
    ['waffle',0,'鯨魚雞蛋糕',12,'food','鬆軟的小鯨魚，可以拿在手上或吃掉。'],
    ['berry',0,'草莓糖葫蘆',18,'food','串著三顆新鮮草莓。吃完讓腳步輕快一陣子。'],
    ['cotton',0,'星星棉花糖',24,'food','雲朵上藏了一顆甜甜的星星。'],
    ['daisy',1,'晨露花冠',68,'hair','奶油色小花和嫩葉編成的花冠。'],
    ['clip',1,'海棠髮夾',56,'hair','戴在耳邊的兩朵小海棠。'],
    ['flowers',1,'給你的花束',20,'flower','拿著花走到島民身旁，可親手送給對方。'],
    ['windmill',2,'彩葉風車',42,'hand','隨腳步轉動的彩色紙風車。'],
    ['boatbox',2,'小帆船擺飾',80,'home','阿榆用漂流木削成的帆船，帶回家放吧。'],
    ['duck',2,'木頭小鴨',66,'home','有四個小木輪的小鴨玩具，適合擺在床邊。'],
    ['glass',3,'海玻璃風鈴',86,'home','藍綠色海玻璃串成的桌上風鈴。','玻璃'],
    ['pearl',3,'珍珠髮箍',65,'hair','海風穿過一圈小珍珠。','玻璃'],
    ['bunny',3,'布兔髮箍',78,'hair','一對會歪頭聽妳說話的絨布長耳。','布藝'],
    ['bowbag',3,'蝴蝶結提包',70,'hand','一個紅色小提袋，正好裝起今天的好心情。','布藝'],
    ['nightcap',3,'月牙髮飾',76,'hair','月牙和星星停在頭髮上。','星光'],
    ['starstick',3,'摘星棒',56,'hand','舉著小星星去海橋看夜色。','星光'],
    ['planter',1,'窗邊花盆',100,'home','放進別墅或前庭都能開花。'],
    ['unicornband',-1,'星羽獨角獸髮箍',0,'hair','在星願遊樂島轉完一圈，帶回一點木馬鬃毛的粉色和星光。'],
    ['fireband',-1,'星夜煙火髮箍',0,'hair','小葵把最後一朵煙火，折成了髮箍上的星星。'],
    ['jellywand',-1,'水母星光棒',0,'hand','小水母頂著星星，到了夜裡，裙邊的珍珠還會發亮。'],
    ['starpin',-1,'星帆船髮夾',0,'hair','船帆上有一顆小星星。還記得我們盪到最高時，海面也在發亮嗎？'],
    ['dolphinpin',-1,'海豚泡泡髮夾',0,'hair','藍色小海豚躍過星光，一路把池邊的笑聲帶回家。'],
    ['gullpin',-1,'海鷗船長髮夾',0,'hair','海岸小飛車的紀念品。歪歪的小藍帽上，還沾著一點海風。']
  ];
  function mesh(id){
    if(patterns.has(id))return patterns.get(id).clone();
    const item=art('keepsake-'+id,({block,ball,ring,tube,line,bloom})=>{
      const leaf=(x,y,z,s,c=0x78a962)=>ball(c,x,y,z,.034*s,.075*s,.022*s,.77);
      const stick=()=>tube(honey,0,.072,0,.012,.32,.012,10);
      if(id==='merry'){
        tube(honey,0,.043,0,.326,.086,.302,32);
        tube(cream,0,.101,0,.309,.047);
        for(const s of [-1,1])for(const j of [-1,1])line(wood,s*.174,.114,.134*j,0,.541,.134*j,.048);
        for(const j of [-1,1])ball(gold,0,.549,.147*j,.068,.068,.05);
      }else if(id==='spokes'){
        ring(honey,0,0,0,.352,.024,40,0);
        for(let i=0;i<8;i++){
          const a=tau*i/8,x=.343*sin(a),y=.343*cos(a);
          line(wood,0,0,0,x,y,0,.018);
          ball([rose,blue,0x8b89c2,gold][i%4],x,y,0,.061,.066,.054);
          ball(cream,x,y,.044,.032,.031,.017);
        }
        bloom(0,0,.053,.089);
      }else if(id==='wishlamp'){
        tube(wood,0,.04,0,.153,.08,.186);
        tube(blue,0,.105,0,.174,.065,.124);ball(0xffbd61,0,.315,0,.184,.209,.184);
        for(let j=0;j<6;j++){
          const a=j*tau/6;
          tube(wood,.164*sin(a),.309,.164*cos(a),.012,.371,.012,8);
        }
        tube(blue,0,.536,0,.196,.142,.048,24);ring(gold,0,.614,0,.067,.017,20,0);
        bloom(0,.311,.186,.061,cream);
      }else if(id==='plush'){
        ball(0x52aaca,0,.122,0,.205,.125,.121);
        ball(cream,.023,.079,.012,.18,.077,.122);
        for(const s of [-1,1]){
          ball(blue,-.18,.163+s*.046,.003,.088,.04,.053,-s*.604);
          ball(blue,.003,.082,.102*s,.054,.042,.093);
        }
        ball(wood,.096,.131,.096,.016,.019,.016);ball(cream,.102,.14,.108,.005,.005,.005);
        bloom(-.036,.214,.036,.042,rose);
      }else if(id==='skyband'||id==='petal'){
        for(let j=-9;j<=9;j++){
          const a=j*.174;
          ball(0x489e9b,.254*sin(a),.248*cos(a)-.08,.01,.036,.027,.026);
        }
        for(const s of [-1,1]){
          if(id==='skyband'){
            ball(s>0?blue:rose,s*.139,.283,0,.083,.107,.083);
            ring(gold,s*.139,.249,0,.082,.009,18);
            tube(honey,s*.139,.164,0,.033,.054);
          }else{
            bloom(.148*s,.145,.071,.085,rose);
            bloom(.054*s,.17,.071,.059,cream);
            bloom(.216*s,.078,.067,.055,0xeaa0b9);
          }
        }
      }else if(id==='windmill'||id==='starstick'||id==='rotor'||id==='stem'){
        const h=id==='rotor'?0:.357;
        if(id!=='rotor'){stick();tube(wood,0,.255,0,.011,.24)}
        if(id==='stem')return;
        for(let i=0;i<5;i++){
          const a=i*tau/5,s=sin(a),c=cos(a);
          if(id!=='starstick')ball([rose,cream,blue,gold,0xb17dc6][i],s*.09,h+c*.09,0,.047,.097,.016,.37-a);
          else line(gold,0,.355,0,s*.137,.355+c*.137,0,.061,.043);
        }
        ball(cream,0,h,.016,.035,.035,.028);
      }else if(id==='boatbox'){
        block(wood,0,.05,0,.48,.1,.22);
        ball(blue,0,.15,0,.33,.113,.126);block(cream,0,.186,0,.621,.064,.23);
        tube(wood,0,.457,0,.02,.59);
        for(let i=0;i<12;i++){
          const w=.256-.02*i;
          for(const s of [-1,1])block(s<0?cream:rose,s*(w/2+.015),.27+i*.035,0,w,.037,.027);
        }
        ball(gold,0,.774,0,.042,.042,.042);
      }else if(id==='duck'){
        for(const s of [-1,1]){
          block(wood,s*.121,.078,0,.036,.032,.237);
          for(const j of [-1,1])ball(rose,s*.121,.074,.121*j,.077,.076,.034);
          ball(gold,.033,.254,s*.093,.147,.067,.043,.13);
          ball(wood,-.14,.404,s*.091,.017,.022,.017);
        }
        block(honey,0,.123,0,.438,.065,.221);ball(0xffce6a,0,.249,0,.206,.126,.115);
        ball(cream,-.123,.385,0,.111,.106,.103);ball(0xe88838,-.228,.372,0,.067,.036,.075);
      }else if(id==='glass'){
        tube(wood,0,.04,0,.196,.074);line(wood,-.134,.044,0,-.134,.684,0,.029);
        line(wood,-.134,.68,0,.127,.68,0,.029);tube(honey,.054,.608,0,.135,.115,.038);
        for(let i=0;i<5;i++){
          let x=.054+.097*sin(i*tau/5),z=.097*cos(i*tau/5),y=.24+.041*i;
          tube(cream,x,(.56+y)/2,z,.005,.56-y,.005,6);
          ball([blue,0x57babb,0x538eae,0x72d8b8,gold][i],x,y,z,.034,.081,.034);
        }
      }else if(['pearl','bunny','nightcap'].includes(id)){
        for(let i=-8;i<=8;i++){
          const a=i*.195;
          ball(id==='pearl'?cream:id==='bunny'?rose:0x515083,.256*sin(a),.245*cos(a)-.099,0,.031,.036,.036);
        }
        if(id==='bunny')for(const s of [-1,1]){
          ball(cream,s*.136,.276,0,.073,.195,.057,-s*.23);
          ball(0xf49b99,s*.136,.281,.042,.041,.141,.019,-s*.23);
        }
        if(id==='nightcap'){
          for(let i=0;i<=10;i++)ball(gold,-.142-.084*sin(Math.PI*i/10),.113+.095*cos(Math.PI*i/10),.145,.014+.013*sin(i*.314),.019,.02);
          bloom(-.135,.124,.164,.046,cream);
        }
      }else if(id==='bowbag'){
        ring(honey,0,-.057,0,.071,.012,18,0);
        block(rose,0,-.183,0,.285,.176,.114);
        for(const s of [-1,1])ball(cream,s*.043,-.149,.065,.051,.032,.018,s*.42);
        ball(gold,0,-.15,.079,.021,.021,.021);
      }else if(id==='waffle'){
        block(cream,0,.042,0,.20,.11,.09,.16);
        ball(0xd58937,0,.132,0,.13,.083,.055);
        ball(0xffc977,-.018,.12,.01,.116,.062,.051);
        for(const s of [-1,1])ball(honey,.124+s*.027,.192,0,.024,.057,.02,s*-.61);
        ball(0x703b2c,-.069,.146,.056,.009,.011,.008);
        ball(honey,.02,.11,.062,.036,.022,.01,-.37);
      }else if(id==='berry'){
        stick();
        for(let i=0;i<3;i++){
          const y=.119+i*.105;
          ball(0xdb3840,0,y,0,.055,.064,.054);
          for(let j=0;j<7;j++)ball(cream,.051*sin(j*.9),y-.012+.016*(j%2),.051*cos(j*.9),.004,.008,.004);
          for(let j=-1;j<=1;j++)ball(0x68a443,.024*j,y+.056,0,.014,.012,.036,.2*j);
        }
      }else if(id==='cotton'){
        stick();
        for(let i=0;i<6;i++)ball(i%2?0xffb8ca:0xffdae1,.071*sin(i*2.4),.22+i*.032,.062*cos(i*2.4),.107,.095,.106);
        for(let i=0;i<5;i++)line(gold,0,.32,.167,.091*sin(i*tau/5),.32+.091*cos(i*tau/5),.166,.044,.014);
      }else if(id==='unicornband'){
        for(let i=-9;i<=9;i++){
          const a=i*.174;
          ball(0xb38ad7,.254*sin(a),.248*cos(a)-.08,.016,.036,.028,.027);
        }
        for(const side of [-1,1]){
          ball(cream,side*.158,.167,0,.052,.097,.034,-side*.32);
          ball(0xffa2b3,side*.165,.178,.023,.025,.067,.017,-side*.32);
          bloom(.107*side,.16,.056,.058,side>0?rose:0x77cacb);
        }
        tube(gold,0,.261,.012,.049,.203,.003,12);
        for(let j=0;j<3;j++)ring(cream,0,.217+.044*j,.036-.01*j,.006,16);
        bloom(0,.176,.057,.065,0xffa1af);
      }else if(id==='fireband'){
        for(let j=-10;j<=10;j++){
          const a=.153*j;
          ball(j%2?0x7860a7:0x9974bb,.255*sin(a),.246*cos(a)-.077,.019,.029,.027,.032,-a);
        }
        for(const d of [-1,1]){
          const x=.179*d,h=d<0?.179:.151;
          line(gold,x,.093,.026,x,h,.035,.014);
          for(let j=0;j<9;j++){
            const a=j*tau/9,r=(j%2?.061:.089)*(d<0?1:.83);
            line(j%2?cream:gold,x,h,.037,x+r*sin(a),h+r*cos(a),.041,.009);
            ball(j%2?rose:0x8de0df,x+r*sin(a),h+r*cos(a),.041,.016,.016,.016);
          }
        }
      }else if(id==='jellywand'){
        stick();
        const mint=0x7edcca,ink=0x324770;
        tube(blue,0,.164,0,.016,.311,.013,10);
        for(const y of [.099,.218,.263])tube(gold,0,y,0,.021,.021,.021,10);
        ball(mint,0,.366,0,.132,.103,.119);
        for(let i=0;i<8;i++){
          const a=i*tau/8;
          ball(i%2?rose:0xffb4cb,.103*sin(a),.311,.093*cos(a),.046,.031,.035,0,a);
        }
        for(const d of [-1,1]){
          ball(ink,.044*d,.368,.113,.011,.015,.009);
          ball(rose,.076*d,.35,.1,.019,.008,.009);
          line(ink,0,.343,.118,d*.018,.352,.118,.006);
          line(0x9a86cb,d*.082,.303,0,d*.105,.248,0,.014);
          line(0x9a86cb,d*.105,.248,0,d*.087,.208,0,.014);
        }
      }else if(id==='starpin'){
        const x=-.167,y=.022,z=.197,ink=0x263c62;
        ball(gold,x,y-.014,z-.017,.112,.017,.019,.25);
        ball(ink,x,y-.012,z,.094,.032,.033);
        for(const d of [-1,1]){
          ball(ink,x+.071*d,y-.003,z,.032,.017,.019,d*.53);
          ball(gold,x+.036*d,y-.018,z+.031,.008,.008,.005);
        }
        line(honey,x-.013,y,z,x-.013,y+.122,z,.009);
        ball(rose,x-.033,y+.114,z,.031,.014,.013,.11);
        ball(cream,x+.016,y+.051,z,.032,.052,.014,.34);
        ball(0x69c6bd,x-.044,y+.04,z,.024,.039,.015,-.46);
        for(let i=0;i<5;i++){
          const a=i*tau/5;
          line(gold,x+.017,y+.05,z+.02,x+.017+.023*sin(a),y+.05+.023*cos(a),z+.02,.011);
        }
        line(gold,x-.092,y+.004,z+.025,x+.092,y+.004,z+.025,.009);
      }else if(id==='dolphinpin'){
        const x=-.173,y=.033,z=.196,sea=0x378bc4;
        ball(gold,x,y-.024,z-.016,.113,.024,.022,.31);
        ball(sea,x,y,z,.082,.049,.039,-.18);
        ball(0x7ddcf3,x+.036,y+.009,z+.009,.059,.044,.037);
        ball(cream,x+.032,y-.017,z+.019,.052,.018,.026,-.16);
        ball(0x7ddcf3,x+.087,y,z+.014,.034,.014,.018);
        ball(0x293857,x+.051,y+.012,z+.044,.009,.011,.008);
        ball(cream,x+.053,y+.016,z+.05,.003,.004,.003);
        ball(sea,x-.019,y+.039,z,.017,.032,.019,.42);
        for(const s of [-1,1])ball(sea,x-.084,y+.023*s,z-.012,.032,.014,.017,-s*.64);
        for(let j=0;j<3;j++)ball(j===1?gold:cream,x+.025+.032*j,y+.085-.014*(j%2),z,.014,.014,.014);
      }else if(id==='gullpin'){
        // A miniature of the gull on the front of the car.
        const x=-.185,y=.026,z=.188,ink=0x314568;
        ball(0x45a6a8,x,y-.023,z,.093,.033,.044,-.2);
        for(const k of [-1,1]){
          ball(cream,x+k*.062,y,z,.046,.017,.018,k*.38);
          ball(gold,x+k*.097,y+.015,z,.01,.01,.01);
        }
        ball(0xfff5da,x,y,z+.021,.057,.053,.047);
        for(const k of [-1,1])ball(ink,x+.022*k,y+.003,z+.064,.006,.009,.005);
        ball(gold,x,y-.012,z+.069,.017,.009,.016);
        ball(blue,x-.005,y+.051,z+.025,.047,.017,.035,-.17);
        ball(ink,x,y+.043,z+.046,.045,.006,.033,-.17);
        ball(gold,x,y+.054,z+.062,.008,.008,.006);
      }else if(id==='daisy'||id==='clip'){
        if(id==='daisy'){
          ring(0x628a4c,0,0,0,.254,.014);
          for(let i=0;i<16;i++){
            const a=i*tau/16,x=.259*sin(a),z=.259*cos(a);
            leaf(x,.021,z,.68);
            for(let j=0;j<5;j++)ball(i%3===0?rose:cream,x+.025*cos(a)*sin(j*tau/5),.014+.025*cos(j*tau/5),z-.025*sin(a)*sin(j*tau/5),.02,.02,.02);
            ball(gold,x*1.067,.017,z*1.067,.018,.019,.018);
          }
        }else{
          leaf(-.155,.015,.175,.85);bloom(-.194,.03,.185,.061);bloom(-.222,-.035,.16,.044,cream);
        }
      }else if(id==='flowers'||id==='planter'){
        const pot=id==='planter',base=pot?.21:0;
        if(pot){
          tube(0xe39a60,0,.126,0,.135,.26,.18);tube(cream,0,.24,0,.19,.041);
          tube(wood,0,.267,0,.164,.011);bloom(0,.145,.164,.061,cream);
        }else{
          tube(0xffdfb2,0,.072,0,.026,.26,.129);
          ring(rose,0,.017,0,.067,.014);
          for(const s of [-1,1])ball(rose,s*.038,.02,.068,.042,.023,.015,s*.44);
        }
        for(let i=0;i<8;i++){
          const x=.117*sin(i*2.39),z=.105*cos(i*2.39),y=base+.21+.036*(i%3);
          line(0x548449,0,base+.022,0,x,y,z,.011);leaf(x,y-.068,z,.87);
          bloom(x,y,z,.067,[cream,rose,0xf6b436,0xd188ab][i%4]);
        }
      }
    });
    if(id==='fireband'){
      at(item,WishArt.shining('parade-crown',p=>{
        for(const d of [-1,1]){
          WishArt.star(p,cream,.179*d,d<0?.179:.151,.048,d<0?.048:.039);
          WishArt.star(p,gold,.079*d,.164,.045,.021);
        }
      }));
    }
    if(id==='jellywand'){
      // Reuse the promenade lamps. No point light, texture or update loop.
      at(item,WishArt.shining('wand-pearls',p=>{
        WishArt.star(p,gold,0,.483,0,.059);
        for(let i=0;i<8;i++){
          const a=i*tau/8;
          p.ball(cream,.105*sin(a),.288,.095*cos(a),.013,.014,.013);
        }
        for(const d of [-1,1])p.ball(cream,.087*d,.208,0,.019,.022,.019);
      }));
    }
    patterns.set(id,item);return item.clone();
  }
  function home(id,parent){
    const m=mesh(id);parent.add(m);
    if(id==='merry')parent.userData.tideWheel=at(parent,mesh('spokes'),0,.55,0);
    // Placed objects and construction ghosts are individually disposable.
    parent.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=o.material.clone()}});
  }
  function kiosk(k,coat,trim){
    const counter=art('awning-'+k,({tube,block,bloom,ball,line,ring})=>{
      block(wood,0,.41,.57,3.3,.82,.65);
      for(let j=-7;j<=7;j++)block(j%2?0xd6925e:0xd39762,j*.216,.45,.906,.203,.74,.035);
      block(honey,0,.86,.57,3.47,.14,.79);
      for(const y of [.123,.752])block(cream,0,y,.94,3.29,.055,.04);
      block(trim,0,.444,.962,1.25,.51,.056);
      for(const s of [-1,1]){
        for(const v of [-.84,.84]){
          tube(wood,s*1.56,1.36,v,.078,2.72,.078,10);
          for(const y of [.24,2.08,2.27])tube(gold,s*1.56,y,v,.097,.061,.097,10);
        }
        line(honey,s*1.56,1.88,.84,s*1.07,2.45,.84,.089);
        block(honey,s*1.22,1.065,-.79,.56,.07,.38);
        for(let j=0;j<3;j++){
          tube(j===1?trim:cream,s*(1.01+.19*j),1.245,-.79,.084,.28,.076,14);
          tube(gold,s*(1.01+.19*j),1.4,-.79,.077,.042);
        }
        for(let j=0;j<2;j++)bloom(s*(1.4-j*.225),.44,.956,.126,j?cream:coat);
        line(wood,s*1.51,2.39,.98,s*1.51,2.21,.98,.025);
        ball(0xffbe68,s*1.51,2.07,.98,.141,.185,.141);
        for(const y of [1.91,2.23])tube(wood,s*1.51,y,.98,.087,.05);
      }
      for(let i=-5;i<=5;i++){
        const c=i%2?coat:cream;
        for(const s of [-1,1])block(c,i*.329,2.705,s*.59,.331,.088,1.29,0,0,s*.407);
        block(c,i*.329,2.36,1.175,.331,.218,.072);
        ball(c,i*.329,2.25,1.175,.165,.117,.042);
      }
      block(trim,0,2.99,0,3.74,.113,.17);
      for(let j=-4;j<=4;j++)ball(j%2?cream:gold,j*.288,2.19+.013*j*j,1.18,.047,.054,.047);
      if(!k){
        tube(0x544039,.27,.95,.487,.228,.044);
        for(let j=0;j<3;j++)ball(honey,.175+j*.078,.987,.52,.055,.022,.063);
      }else if(k===1)for(let j=0;j<5;j++)bloom(.15+j*.068,1,.55,.061,j%2?rose:gold);
      for(const s of [-1,1])bloom(s*.413,.441,1.01,.112,cream);
    });
    const tool=art('market-tool-'+k,({block,tube,ball,line,bloom})=>{
      if(k===0){line(wood,0,0,0,.024,-.06,.172,.033);block(0x839c9c,.024,-.065,.21,.12,.017,.145)}
      else if(k===1){tube(0x628851,0,.05,0,.011,.3);bloom(0,.19,.01,.069)}
      else if(k===2){block(honey,0,.078,0,.032,.271,.04);block(wood,0,.195,0,.106,.088,.214)}
      else {block(cream,0,.054,0,.15,.19,.054,.15);block(rose,0,.054,.024,.035,.192,.012,.15)}
    });
    return {counter,tool};
  }
  return {menu,mesh,home,kiosk};
})();
