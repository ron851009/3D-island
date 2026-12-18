'use strict';
(()=>{
  const {at,group,art,wood,honey,cream,gold,blue,rose,sin,cos,tau,boxWall}=TideArt;
  const {star,cap}=StarRides;
  const V=THREE.Vector3,duration=38;
  const origin={x:170,z:-35,yaw:0};
  const points=[[0,0],[9,-2],[17,-7],[21,-3],[18,5],[8,10],[-3,12],[-12,7],[-12,2],[-7,.03]];
  const route=new THREE.CatmullRomCurve3(points.map(([x,z])=>new V(x,0,z)),true);
  const post=(dx,dz,r,y)=>{colliders.push({x:170+dx,z:-35+dz,r,minY:-1.7,maxY:y,tag:'cruise-post',solidCam:false});marineWalls.push({x:170+dx,z:-35+dz,r})};
  // The stairs and the walkable surface both use the same 22 tread heights.
  for(const s of [-1,1]){
    const x=170+s*1.42;
    for(let i=0;i<5;i++){
      const z=-48.55+2.4*i;
      boxWall('pier-rail',x,z,.078,1.213,0,baySteps(z+1.2)-.28,baySteps(z-1.2)+.97);
    }
    marineWalls.push({x,z:-40,hx:.08,hz:3.57,cos:1,sin:0});
  }
  for(const [x,z] of [[7,-5.91],[11,1.91]])post(x,z,.425,5.21);
  const barge=[-1.22,0,1.22].map(()=>({x:170,z:-35,r:1.01}));
  marineWalls.push(...barge);
  function pier(root){
    root.add(art('star-lantern-pier',p=>{
      const {tube,block,line,ring,ball,bloom}=p;
      function boards(z,y,d,i){
        block(i%2?honey:0xe1a06b,0,y-.101,z+35,2.93,.202,d-.008);
        for(const s of [-1,1])block(cream,s*1.262,y+.004,z+35,.046,.015,d);
      }
      for(let i=0;i<10;i++)boards(-50.06+.4*i,5.89,.4,i);
      for(let i=0;i<22;i++)boards(-46.26+.335*(i+.5),5.89-(i+1)*.235,.335,i);
      for(let j=0;j<6;j++)boards(-38.71+.36*j,.72,.36,j);
      for(const s of [-1,1]){
        const x=1.42*s;
        for(const z of [-49.73,-46.26,-43.804,-41.348,-38.89,-36.89]){
          const y=baySteps(z-.02)+.976;
          tube(wood,x,y*.5-.66,z+35,.098,y+1.32,.098,12);
          tube(gold,x,y-.138,z+35,.129,.102);
          ball(cream,x,y+.031,z+35,.139,.18,.139);
        }
        for(const y of [.344,.86]){
          line(blue,x,5.89+y,-14.76,x,5.89+y,-11.26,.087);
          line(blue,x,5.89+y,-11.26,x,.72+y,-3.89,.087);
          line(blue,x,.72+y,-3.89,x,.72+y,-1.76,.087);
        }
        tube(wood,x,7.18,-14.61,.104,2.8);
        block(blue,x,8.26,-14.61,.411,.189,.463);
        ball(0xffc866,x,7.818,-14.61,.242,.361,.242);
        for(const y of [7.56,8.092])ring(honey,x,y,-14.61,.196,.038);
      }
      for(let i=-8;i<=8;i++){
        const x=i*.217;
        block(blue,x,8.47+.376*cos(x*1.061),-14.61,.247,.167,.61,-.36*sin(x*1.061));
        if(i%2)ball(gold,x,8.29+.376*cos(x*1.061),-14.346,.089,.097,.113);
      }
      for(const s of [-1,1])bloom(.556*s,8.702,-14.26,.15,cream);
      star(p,0,8.793,-14.212,.34);
    }));
  }
  function build(root){
    pier(root);
    const ferry=group(root,0,0,0),seats=[];
    ferry.add(art('moon-skiff',p=>{
      const {tube,block,ring,ball,line,bloom}=p;
      ball(0x226775,0,.012,0,1.258,.419,2.244);
      ball(cream,0,.153,0,1.295,.337,2.215);
      block(honey,0,.43,0,1.84,.103,2.84);
      for(let j=-6;j<=6;j++)block(0xf2c286,j*.141,.488,0,.13,.016,2.476);
      for(const s of [-1,1]){
        for(let j=0;j<16;j++){
          const a=t=>[s*(1.113-.0259*t*t*.456),.497+.0034*t*t,t*.249];
          const [x,y,z]=a(j-8),[X,Y,Z]=a(j-7);
          for(const dy of [-.165,-.013,.115])line(dy===.115?gold:blue,x,y+dy,z,X,Y+dy,Z,.129,.169);
        }
        for(const z of [-.735,.293]){
          block(wood,s*.753,.67,z,.127,.372,.426);
          block(wood,0,.847,z,1.882,.106,.46);
          block(rose,0,.924,z,1.802,.085,.432);
          block(honey,0,1.029,z-.21,1.851,.396,.078);
        }
        ball(blue,0,.604,s*1.74,.677,.27,.61);
        tube(wood,0,.985,s*1.787,.055,.704);
        ball(0xffca6d,0,1.373,s*1.787,.203,.251,.203);
        for(const y of [1.163,1.591])tube(blue,0,y,s*1.787,.159,.063);
        bloom(s*.82,.732,.989,.187,cream);
      }
      star(p,0,.731,2.352,.247);
    }));
    for(const [x,z] of [[-.36,.296],[-.411,-.738],[.417,-.738],[.441,.303]])seats.push(group(ferry,x,.967,z));
    const arch=group(root,9,0,-2,Math.atan2(.891,-.455));
    arch.add(art('starlit-arch',p=>{
      const {line,tube,ring,ball,block}=p;
      for(const s of [-1,1]){
        tube(blue,s*4.39,1.23,0,.291,5.324,.235,18);
        for(const y of [.31,2.912,3.133,3.782])tube(gold,s*4.39,y,0,.341,.159);
        ball(cream,s*4.39,4.278,0,.316,.429,.316);
        line(wood,s*4.39,2.459,0,s*2.79,4.329,0,.26,.418);
      }
      const h=x=>3.849+1.084*cos(.334*x);
      for(let i=-12;i<12;i++){
        const x=i*.395;
        line(honey,x,h(x),0,x+.395,h(x+.395),0,.22,.891);
        line(blue,x,h(x)+.638,0,x+.395,h(x+.395)+.638,0,.105,.13);
        block(wood,x,h(x)+.279,0,.086,.711,.142);
        if(i%2===0){
          line(gold,x,h(x),.302,x,h(x)-.43,.302,.027);
          ball(rose,x,h(x)-.557,.302,.219,.261,.219);
        }
      }
      star(p,0,5.327,.32,.445);
    }));
    const glow=new THREE.MeshBasicMaterial({vertexColors:true});
    const clusters=[];
    for(let k=0;k<3;k++){
      const lights=art('wishlights-'+k,({ball})=>{
        for(let j=0;j<12;j++){
          if(k===0){const x=(j-6)*.79;ball(0xffde86,x,3.258+1.084*cos(.334*x),.325,.226,.247,.226)}
          if(k===1)ball(j%2?0xffed98:0xaeffaf,12+5.38*sin(2.34*j),.56+(j%4)*.356,7.9+5.148*cos(2.34*j),.062,.074,.062);
          if(k===2)ball(0xffda83,-8.17+3.628*sin(j*2.44),.296+(j%3)*.08,3.46+2.69*cos(j*2.44),.126,.196,.126);
        }
      });
      lights.material=glow;(k===0?arch:root).add(lights);clusters.push(lights);
    }
    root.add(art('lotus-bank',({ball,block,tube})=>{
      for(let j=0;j<18;j++){
        const a=tau*j/18,x=11.87+3.16*sin(a),z=6.77+1.517*cos(a);
        ball(0x629663,x,.123,z,.58,.063,.466);
        for(let k=0;k<6;k++){
          const q=k*tau/6;
          ball(k%2?0xffa3b6:cream,x+.19*sin(q),.237,z+.19*cos(q),.115,.169,.185,.297,q,.42);
        }
        ball(gold,x,.294,z,.134,.095,.134);
      }
    }));
    const calf=group(root,-8.17,0,3.46);
    calf.add(art('moon-calf',({ball,line})=>{
      ball(0x58a4b5,0,.31,0,.992,.677,1.229);
      ball(cream,0,.108,.247,.891,.474,1.114);
      for(const s of [-1,1]){
        ball(wood,.617*s,.489,.902,.073,.082,.068);
        ball(cream,.628*s,.513,.945,.023,.028,.024);
        ball(blue,1.022*s,.22,.143,.579,.157,.253,.38*s);
        ball(blue,.327*s,.589,-1.223,.477,.136,.27,.35*s);
        line(0x94e5fc,0,.91,0,.2*s,1.584,.018,.047);
        ball(0xc7f3ff,s*.375,1.582,.03,.086,.151,.092,-s*.434);
      }
    }));
    const names=['燈橋','螢火花園','小鯨魚'],pos=new V(),dir=new V();
    function start(r){r.lit=[false,false,false];r.k=0}
    function tap(r){if(!r.lit[r.k]){r.lit[r.k]=true;r.score++;audio.playShardCollect(r.score)}}
    function pose(t,dt,r){
      const a=r?r.t/duration:0,u=a-.064*sin(tau*a);
      route.getPointAt(u,pos);route.getTangentAt(u,dir);
      ferry.position.copy(pos);ferry.position.y+=.049*sin(t*1.736);
      ferry.rotation.set(.017*sin(t*1.424),Math.atan2(dir.x,dir.z),.024*sin(t*2.02),'YXZ');
      for(let i=0;i<3;i++){
        const d=(i-1)*1.22;
        barge[i].x=170+pos.x+d*dir.x;barge[i].z=-35+pos.z+d*dir.z;
        clusters[i].visible=!!r?.lit[i]||!r;
      }
      clusters[1].position.y=.232*sin(2.14*t);clusters[2].position.y=.057*sin(t*2.87);
      calf.position.y=.178*sin(t*1.23)+(r?.lit[2]?.48:0);calf.rotation.set(.157*sin(2*t),-.644,.118*sin(2.87*t));
      if(!r)return;
      r.k=u<.31?0:u<.655?1:2;
      r.hint=names[r.k]+'　'+r.score+'/3';
      r.action=r.lit[r.k]?'已亮起 ✦':'點亮'+names[r.k];
    }
    return {seats,pose,tap,start,route};
  }
  StarRides.add({id:'cruise',name:'星燈小船',label:'🏮 搭乘星燈小船',action:'點亮燈橋',x:170,y:0,z:-35,gx:170,gz:-50.54,reach:3.43,duration,yaw:.33,pitch:.301,range:8.53,build});
})();
