'use strict';
// Forward is +Z. Keep each complete boat in one opaque draw, including
// the split flukes, the rounded bow, its inflatable collar and the seats.
const DolphinBoats=(()=>{
  const {art,group,at,cream,gold,tau,sin,cos}=TideArt;
  const {ink,brass,star}=WishArt;
  const radius=1.115,level=.445;
  const colors=[
    [0x428fce,0x8eddf6,0x235896],
    [0xe67281,0xffb2a0,0xb34868],
    [0x49b3a2,0x9be7c9,0x247681]
  ];
  const pearl=0xfffae9,eye=0x2e2340,blush=0xff918a;
  const spawn=[[0,3.54,Math.PI],[-2.55,-1.37,.81],[2.55,-1.37,-.81]];
  const helmX=-.308;
  function pod(p,i){
    const {ring,ball,tube,block,line}=p;
    const [coat,sky,deep]=colors[i],cx=i?0:helmX;
    tube(deep,0,.046,0,.796,.226,.98,36);
    ring(ink,0,.084,0,.958,.157,40);
    ring(sky,0,.04,0,1.096,.02,42);
    ring(coat,0,.188,0,.888,.126,40);
    ring(pearl,0,.223,0,.869,.107,40);
    tube(sky,0,.163,0,.826,.07,.846,36);
    // Teak floor, padded bench and brass tiller.
    tube(0xb77850,0,.196,0,.724,.048,.724,32);
    const pillow=(u,w)=>{
      block(deep,u,.299,-.15,w+.04,.19,.504);
      block(cream,u,level-.061,-.15,w,.122,.485);
      block(coat,u,.545,-.412,w,.457,.114,0,0,-.1);
      ball(sky,u,.733,-.436,w*.501,.115,.093);
      star(p,gold,u,.57,-.489,.097,Math.PI);
    };
    pillow(cx,i?.706:.563);
    if(!i)pillow(.333,.522);
    line(brass,cx,.27,.453,cx,.631,.282,.052);
    ring(ink,cx,.635,.28,.149,.026,18,.63);
    for(let j=0;j<3;j++){
      const a=tau*j/3;
      line(gold,cx,.635,.28,cx+.149*sin(a),.635+.12*cos(a),.28+.088*cos(a),.028);
    }
    ball(brass,cx,.635,.28,.046,.046,.046);
    // The nose is shorter than the bumper so two boats meet rubber first.
    ball(coat,0,.359,.661,.619,.303,.325);
    // One smooth forehead. An inset lighter sphere used to intersect the
    // outer skin in the close-up. Keep highlights well clear of that skin.
    ball(coat,0,.533,.696,.449,.342,.294);
    star(p,cream,0,.751,.928,.061);
    ball(pearl,0,.385,.778,.416,.139,.195);
    ball(pearl,0,.382,.932,.205,.08,.17);
    ball(deep,0,.419,.939,.21,.059,.17);
    ball(sky,0,.46,.932,.219,.07,.178);
    for(const s of [-1,1]){
      const u=s*.278;
      ball(eye,u,.597,.919,.057,.074,.045,0,.43*s);
      ball(pearl,u+.007,.622,.958,.018,.021,.017);
      ball(blush,s*.35,.487,.864,.052,.028,.033,0,s*.67);
      // Pectoral fins, flank inlays and grab rails.
      ball(coat,s*.624,.393,.533,.263,.081,.146,-s*.245,s*.469);
      ball(sky,s*.765,.393,.221,.146,.164,.346,s*.176,s*.286);
      line(brass,s*.746,.338,-.33,s*.746,.503,-.3,.045);
      line(brass,s*.746,.503,-.3,s*.746,.494,.13,.044);
      line(brass,s*.746,.494,.13,s*.746,.36,.136,.044);
      star(p,cream,s*.895,.439,.206,.097,s*1.312);
      // Two soft, swept blades over the stern, clear of the backrest.
      ball(coat,s*.187,.596,-.803,.264,.091,.122,s*.489,s*.103);
      ball(sky,s*.359,.721,-.841,.164,.066,.098,s*.842,s*.16);
      for(let j=0;j<5;j++){
        const a=s*(.834+j*.367);
        ball(j%2?cream:gold,.99*sin(a),.274,.99*cos(a),.047,.028,.047);
      }
    }
    ball(coat,0,.394,-.805,.159,.242,.133,0,0,-.206);
  }
  const name=i=>'dolphin-hull-'+i;
  function prepare(){
    for(let i=0;i<3;i++){
      const key=name(i);
      if(TideArt.staged.has(key))continue;
      TideArt.staged.set(key,art(key,p=>pod(p,i)).geometry);
      return false;
    }
    return true;
  }
  function build(root){
    const boats=[],seats=[];
    for(let i=0;i<3;i++){
      const [x,z,a]=spawn[i];
      const boat=group(root,x,DolphinBay.water,z,a);
      boat.rotation.order='YXZ';
      at(boat,art(name(i),p=>pod(p,i)));
      boats.push(boat);
      seats[i]=group(boat,i?0:helmX,level,-.128);
    }
    seats[3]=group(boats[0],.333,level,-.128);
    return {boats,seats};
  }
  return {build,prepare,radius,spawn};
})();
