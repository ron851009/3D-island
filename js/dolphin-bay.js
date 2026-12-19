'use strict';
// A raised, sealed basin in the southern lawn. The park paths, sea level,
// wave simulation and ocean navigation all retain their original heights.
const DolphinBay=(()=>{
  const {art,at,tau,sin,cos,cream,gold,blue}=TideArt;
  const {teal,ink,star,brass,shining}=WishArt;
  const x=92.65,y=WishSite.y,z=-89.2,radius=5.28,water=.48,inside=4.91;
  const gx=x,gz=z+6.83;
  const coral=0xef796b,shell=0xffeedb,mint=0x9ce8dc,cyan=0x47c7c6;
  const polar=(a,r,h)=>[r*sin(a),h,r*cos(a)];
  function basin(p){
    const {add,block,tube,ring,ball}=p;
    // Open lathed strips avoid any overlapping caps under the water.
    const band=(c,...points)=>add(new THREE.LatheGeometry(
      points.map(q=>new THREE.Vector2(...q)),80),c,0,0,0);
    band(ink,[5.26,-.05],[5.26,.118],[5.2,.15]);
    band(teal,[5.2,.15],[5.2,.464]);
    band(gold,[5.2,.464],[5.26,.496],[5.26,.55]);
    band(cream,[5.26,.55],[5.26,.677],[5.21,.728],[5,.728],[4.92,.65],[4.92,.448]);
    band(blue,[4.92,.448],[4.92,.28]);
    for(let i=0;i<60;i++){
      const a=tau*i/60;
      block(i%3===0?coral:cyan,...polar(a,5.104,.736),.493,.02,.15,0,a);
      if(i%3)block(i%2?mint:shell,...polar(a,5.203,.309),.093,.093,.022,Math.PI/4,a);
      else star(p,gold,...polar(a,5.212,.303),.125,a);
    }
    // A flush landing reaches the inside edge of the parade lane. The
    // bollards stay inside the non-walkable perimeter, away from the gate.
    for(let j=0;j<7;j++){
      const l=5.18+j*.169;
      block(j%2?0xd99762:0xe7ae77,0,.013,l,2.26,.078,.162);
      for(const s of [-1,1])block(brass,1.041*s,.057,l,.043,.01,.043);
    }
    for(const s of [-1,1]){
      const u=s*1.21;
      tube(ink,u,.632,4.95,.138,1.33,.116,10);
      for(const h of [.79,1.167,1.31])tube(gold,u,h,4.95,.15,.062,.15,12);
      tube(teal,u,1.66,4.95,.246,.185,.052,12);
      star(p,gold,u,1.86,4.95,.163);
      ring(coral,u,.907,5.116,.229,.067,22,0);
      for(let i=0;i<4;i++){
        const a=tau*i/4;
        ball(shell,u+.229*sin(a),.907+.229*cos(a),5.116,.078,.072,.074);
      }
    }
    // Scallop and pearl crest, facing the entrance.
    for(let i=-4;i<=4;i++){
      const a=i*.289;
      ball(i%2?0xffab9b:0xffd2ba,1.02*sin(a),.732+1.02*cos(a),-5.043-.016*i*i,
        .244,.756,.14,-a);
      ball(gold,1.635*sin(a),.732+1.635*cos(a),-5.056-.016*i*i,.082,.082,.092);
    }
    ball(0xb95868,0,.876,-4.98,.772,.28,.39);
    star(p,gold,0,1.326,-4.64,.418);
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const a=Math.PI+s*(.475+.197*j);
      tube(blue,...polar(a,5.096,.844),.097,.34,.094,9);
      ball(j===1?coral:mint,...polar(a,5.096,1.053),.208,.194,.208);
    }
  }
  function lights(p){
    for(const s of [-1,1])p.ball(cream,1.21*s,1.467,4.95,.17,.21,.17);
    p.ball(cream,0,1.294,-4.981,.391,.391,.391);
    for(let i=0;i<16;i++)if(i%8)p.ball(cream,...polar(tau*i/16,5.11,.81),.072,.078,.072);
  }
  function pool(p){
    // A continuous gradient across a single opaque water surface.
    p.add(new THREE.CircleGeometry(4.945,80),0x218fca,0,water,0,1,1,1,0,0,-Math.PI/2);
  }
  function glints(p){
    // Tapered wavelets, drawn in a single pass with no alpha sorting.
    for(let i=0;i<30;i++){
      const a=i*2.39996,r=1+3.73*((i*17)%30)/30;
      const v=[],ix=[];
      for(let j=0;j<=10;j++){
        const t=j/10,b=a+(t-.5)*1.15/r;
        for(const s of [-1,1])v.push(...polar(b,r+.039*sin(t*tau)+s*(.003+.021*sin(t*Math.PI)),0));
        if(j){const k=2*j;ix.push(k-2,k-1,k,k,k-1,k+1)}
      }
      p.add(WishArt.geometry(v,ix),i%3?0x83e2e0:0xc1fff2,0,0,0);
    }
  }
  const parts={basin,lights,pool,glints};
  const id=k=>'dolphin-'+k;
  function prepare(){
    for(const k in parts){
      const key=id(k);
      if(TideArt.staged.has(key))continue;
      TideArt.staged.set(key,art(key,parts[k]).geometry);
      return false;
    }
    return true;
  }
  function build(root){
    const shore=at(root,art(id('basin'),basin));
    at(root,shining(id('lights'),lights));
    const surface=at(root,art(id('pool'),pool));
    const {position,color}=surface.geometry.attributes;
    for(let i=1;i<position.count;i++)color.setXYZ(i,.19,.798,.872);
    const ripples=at(root,art(id('glints'),glints),0,water+.014,0);
    ripples.castShadow=surface.castShadow=false;
    function wave(t){
      ripples.rotation.y=t*.044;
      ripples.scale.setScalar(.965+.033*sin(t*1.22));
    }
    return {wave,surface,shore,ripples};
  }
  return {x,y,z,gx,gz,radius,inside,water,prepare,build};
})();
