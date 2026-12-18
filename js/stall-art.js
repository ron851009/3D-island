'use strict';
// The awning and front counter are separate so a player can walk behind the counter.
const StallArt=(()=>{
  const {at,art,group,wood,honey,cream,blue,gold,rose,boxWall}=TideArt;
  const {x,z}=MarketLedger.spot;
  const root=new THREE.Group();
  root.name='我的料理攤';root.position.set(x,6.2,z);
  boxWall('my-counter',x,z+.64,1.56,.345,0,6.14,7.12,true);
  for(const s of [-1,1])boxWall('my-stand-post',x+s*1.49,z-.75,.075,.075,0,6.16,8.97);
  let flag,board,ink,shown='',last='',style=-1,roof;
  const foods=new Map(),roofs=[],display=group(root);
  function sample(id){
    if(foods.has(id))return foods.get(id);
    const dish=art('dish-'+id,({tube,ring,block,ball,line})=>{
      const berry=0xd95155,mint=0x609757,milk=0xfff6df;
      tube(blue,0,.019,0,.218,.037,.244,18);
      tube(cream,0,.042,0,.231,.025,.249,18);
      if(id==='pancake'){
        for(let i=0;i<3;i++)tube(i%2?honey:0xe4a353,.009*i,.088+i*.067,0,.186,.068,.18,16);
        block(gold,.035,.272,.01,.123,.033,.105,0,.31);
        for(let i=0;i<3;i++)ball(berry,-.078+i*.061,.265,.107,.035,.035,.035);
      }else if(id==='sundae'){
        tube(rose,0,.133,0,.085,.156,.155,14);
        for(let i=0;i<3;i++)ball([0xf79598,milk,0xf8c264][i],(i-1)*.077,.222+(i===1?.071:0),0,.09,.092,.09);
        ball(berry,0,.386,0,.046,.05,.046);line(wood,0,.4,0,.043,.466,0,.011);
      }else if(id==='bento'){
        block(wood,0,.118,0,.381,.143,.291);
        block(0x83342c,0,.18,0,.393,.056,.306);
        block(milk,-.08,.211,0,.184,.054,.26);
        ball(berry,-.088,.249,0,.039,.027,.039);
        for(let j=0;j<3;j++)ball([mint,rose,gold][j],.09,.216,(j-1)*.077,.066,.055,.043);
      }else if(id==='grilledshell'||id==='honeybread'){
        for(let i=-2;i<=2;i++){
          const shell=id==='grilledshell';
          ball(shell?0xffbf9b:i%2?0xcd712d:0xf09842,.072*i,.116,.025*i*i,
            .061,.093-.023*Math.abs(i),.145,-i*.28,-i*.2);
        }
        if(id==='grilledshell')ball(milk,0,.192,.034,.118,.069,.096);
      }else{
        const tea=id==='osmanthustea',pot=id==='fondue',c=tea?blue:pot?0x9e4b3c:rose;
        tube(c,0,.145,0,.118,.187,.195,16);
        tube(tea?0xc99f4c:pot?0xf39255:0xffe4ac,0,.24,0,.179,.012,.176,16);
        if(tea)ring(blue,.183,.161,0,.064,.018,10,0);
        else for(const side of [-1,1])block(wood,.204*side,.191,0,.095,.044,.096);
        for(let i=0;i<5;i++)ball(tea?gold:[mint,cream,rose][i%3],.102*Math.sin(i*2.5),.25,.085*Math.cos(i*2.5),
          tea?.019:.052,tea?.01:.034,tea?.011:.034);
      }
    });
    foods.set(id,dish);return dish;
  }
  const cordHeight=i=>2.23+i*i*.005;
  function shade(k){
    if(roofs[k])return roofs[k];
    const g=new THREE.Group();
    g.add(art('sailcloth-'+k,({block,ball,line,bloom,tube})=>{
      for(let i=-5;i<=5;i++){
        const c=i%2?[blue,rose,0x435884][k]:k===2?0x7081a7:cream;
        for(const side of [-1,1])block(c,i*.316,2.724,.08+side*.563,.32,.085,1.225,0,0,side*.369);
        block(c,i*.316,2.395,1.212,.318,.228,.067);
        ball(c,i*.316,2.292,1.216,.158,.102,.043);
        if(k===1){
          ball(0x649258,i*.316,2.414,1.252,.234,.061,.061,i%2?.21:-.21);
          bloom(i*.316,2.445,1.315,.108,i%2?cream:gold);
        }
        if(k===2){
          const y=cordHeight(i);
          if(i<5)line(wood,i*.316,y,1.302,(i+1)*.316,cordHeight(i+1),1.302,.02);
          block(gold,i*.316,y-.034,1.302,.073,.065,.07);
        }
      }
      block(wood,0,2.963,.08,3.65,.104,.194);
      if(k===1)for(const side of [-1,1]){
        tube(0xc05438,side*1.335,1.034,.63,.097,.208,.155);
        for(let j=-1;j<=1;j++)bloom(side*1.335+.132*j,1.242-.055*Math.abs(j),.64,.13,j?cream:rose);
      }
    }));
    if(k===2){
      const lamps=art('lanterns',({ball})=>{
        for(let i=-5;i<=5;i++)ball(i%2?0xffcf73:0xffeeae,i*.316,cordHeight(i)-.126,1.302,.084,.107,.078);
      });
      lamps.material=new THREE.MeshBasicMaterial({vertexColors:true});lamps.castShadow=false;g.add(lamps);
    }
    roofs[k]=g;return g;
  }
  let shelf;
  function refresh(b){
    if(b.style!==style){
      if(roof)root.remove(roof);
      style=b.style;shown='';roof=shade(style);root.add(roof);
    }
    const label=MarketLedger.signs[b.sign]+(b.open?'  •  營業中':'  •  休息中');
    if(label!==shown){
      ink.fillStyle=['#216763','#964456','#364564'][style];ink.fillRect(0,0,512,128);
      ink.fillStyle='#fff1c9';ink.textAlign='center';ink.textBaseline='middle';
      ink.font='bold 51px sans-serif';ink.fillText(label,256,66,490);
      board.material.map.needsUpdate=true;shown=label;
    }
    const id=Object.keys(b.list),key=id.join('/')+b.raised;
    if(key!==last){
      display.clear();
      if(b.raised){
        shelf??=art('risers',({block})=>{
          block(wood,0,1.012,.61,.748,.161,.452);
          block(cream,0,1.113,.611,.784,.052,.497);
          for(let j=-3;j<=3;j++)block(rose,.097*j,1.01,.843,.045,.116,.012);
        });
        display.add(shelf);
      }
      id.forEach((name,i)=>at(display,sample(name),[0,-.79,.79][i],b.raised&&!i?1.14:.93,.621));
      last=key;
    }
    flag.visible=b.open;
  }
  function build(){
    root.add(art('cedar-counter',({block,line,ball,tube,bloom})=>{
      block(wood,0,.421,.64,3.06,.84,.646);
      for(let i=-7;i<=7;i++){
        block(i%2?0xd28b54:0xe5a464,i*.2,.46,.971,.19,.76,.048);
        for(const y of [.19,.72])ball(0xa15b3c,i*.2,y,1,.018,.018,.009);
      }
      block(0x95452f,0,.815,.62,3.22,.062,.78);
      block(honey,0,.885,.62,3.25,.086,.805);
      for(const s of [-1,1]){
        for(const d of [-.75,.79]){
          block(wood,s*1.49,1.32,d,.126,2.64,.133);
          block(honey,s*1.49,1.32,d+.068,.063,2.6,.01);
          for(const y of [.16,2.08,2.24])block(gold,s*1.49,y,d,.151,.055,.154);
        }
        line(honey,s*1.49,1.93,.79,s*1.02,2.46,.79,.09);
        for(let j=0;j<3;j++)bloom(s*(1.36-.22*j),.422+.08*(j%2),1.01,.128,j%2?gold:cream);
      }
      block(blue,0,.45,1.021,1.55,.6,.06);
      for(const y of [.191,.703])block(gold,0,y,1.061,1.489,.027,.02);
    }));
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=128;ink=canvas.getContext('2d');
    const map=new THREE.CanvasTexture(canvas);
    board=new THREE.Mesh(new THREE.PlaneGeometry(1.45,.432),new THREE.MeshBasicMaterial({map}));
    at(root,board,0,.449,1.074);
    flag=group(root,0,2.834,1.244);
    flag.add(art('sunrise',({ball,block,line})=>{
      block(wood,0,-.038,-.064,1.235,.53,.093);
      block(blue,0,-.038,-.013,1.156,.474,.026);
      for(const s of [-1,1])block(wood,s*.42,-.235,-.08,.078,.301,.074);
      ball(gold,0,.042,0,.174,.174,.03);
      for(let j=0;j<3;j++)block(cream,.068*(j-1),-.049-j*.051,.028,.811-.155*j,.032,.03);
      for(const s of [-1,1])line(cream,s*.49,.09,.02,s*.345,.042,.02,.032);
    }));
  }
  let previous=-1;
  function tick(){
    const p=state.pos;
    if(state.inHouse||(x-p.x)**2+(z-p.z)**2>104**2){
      if(root.parent)scene.remove(root);return;
    }
    if(!flag)build();
    if(!root.parent)scene.add(root);
    const b=MarketLedger.current();
    if(b.revision!==previous){refresh(b);previous=b.revision}
  }
  // Prepare the small static counter during a quiet frame if available.
  // It stays detached until the player enters the existing market zone.
  if(window.requestIdleCallback)window.requestIdleCallback(deadline=>{
    if(!flag&&deadline.timeRemaining()>14)build();
  });
  return {root,tick};
})();
