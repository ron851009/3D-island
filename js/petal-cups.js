'use strict';
(()=>{
  const {group,at,art,tau,sin,cos,wood,blue,gold,cream,rose,honey}=TideArt;
  const {cap,palette,deck,star}=StarRides;
  function build(root){
    const pots=[],seats=[];
    const enamel=(p,color,rows)=>p.add(new THREE.LatheGeometry(rows.map(k=>new THREE.Vector2(...k)),40),color,0,0,0);
    root.add(art('rose-garden',p=>{
      deck(p,5.52,0xde948b);
      const {line,ball,tube,ring,block,bloom}=p;
      for(let i=0;i<18;i++){
        const a=i*tau/18,s=sin(a),c=cos(a);
        ball(i%2?0xffdfb2:0xffc1a0,2.94*s,.414,2.94*c,.475,.018,1.98,0,a);
        if(i%3)continue;
        ball(0x76a973,1.383*s,.553,1.383*c,.359,.138,.427,0,a);
        ball(cream,1.323*s,.677,1.323*c,.217,.125,.281,0,a);
      }
      tube(cream,0,.626,0,1.46,.372,1.295,48);
      ring(gold,0,.791,0,1.34,.071);
      enamel(p,0xf9dbc3,[[0,.815],[.771,.815],[1.037,1.068],[1.128,1.49],[1.035,1.944],[.672,2.206],[.62,2.27],[0,2.27]]);
      for(let i=0;i<10;i++){
        const a=i*tau/10,x=sin(a),z=cos(a);
        ball(i%2?rose:0x66b1a0,.991*x,1.208,.991*z,.201,.287,.184,0,a);
        ball(gold,1.053*x,1.55,1.053*z,.12,.137,.153);
      }
      ring(gold,0,2.208,0,.678,.054);ball(blue,0,2.29,0,.778,.27,.778);
      ball(gold,0,2.641,0,.171,.178,.171);
      ring(rose,-1.11,1.583,0,.573,.114,32,0);
      for(let j=0;j<8;j++)ball(cream,.921+.117*j,1.335+.123*j,.011,.281-.013*j,.259,.235-.009*j);
      ring(gold,1.747,2.259,0,.188,.051);
      for(let j=0;j<3;j++){
        const y=2.65+j*.34;
        ball(0xeee4d6,1.736+.077*sin(j*4),y,0,.17-j*.03,.181-j*.02,.154-j*.02);
      }
      for(const s of [-1,1]){
        bloom(.545*s,1.797,.92,.251,rose);
        ball(0x659f66,.352*s,1.628,1.068,.135,.074,.042,-s*.63);
      }
      star(p,0,1.844,1.094,.248);
    }));
    for(let i=0;i<6;i++){
      const color=[0xeb8079,0x6cb6b1,0xd59bcd,0xe3b358,0x72add8,0xa7b861][i];
      const pot=group(root,0,.441,0);
      pot.add(art('petal-cup-'+i,p=>{
        const {ball,tube,block,ring,line}=p;
        tube(color,0,.127,0,1.146,.22,1.239,40);
        ring(gold,0,.226,0,1.218,.047,48);
        tube(cream,0,.28,0,.676,.101,.671,36);
        enamel(p,color,[[.644,.314],[.824,.421],[.968,.638],[1.076,1.066],[1.11,1.236],[1.042,1.247],[.998,1.078],[.851,.621],[.726,.436],[.623,.412]]);
        tube(cream,0,.383,0,.744,.096,.756,36);
        ring(cream,0,1.234,0,1.082,.073,44);ring(gold,0,1.127,0,1.097,.033,44);
        ring(gold,1.184,.838,0,.346,.065,28,0);
        ring(cream,1.184,.838,0,.346,.041,28,0);
        for(let j=0;j<8;j++){
          const a=j*tau/8;
          for(let k=0;k<5;k++){
            const q=k*tau/5,u=a+.119*sin(q),y=.812+.116*cos(q),r=1.015+.026*cos(q);
            ball(cream,sin(u)*r,y,cos(u)*r,.089,.102,.054,-q,u);
          }
          ball(gold,1.036*sin(a),.823,1.036*cos(a),.081,.082,.078);
        }
        for(const z of [-.483,.483])block(honey,0,.704,z,1.219,.149,.405);
        tube(wood,0,.731,0,.065,.583);ring(gold,0,1.058,0,.223,.032);
        for(let k=0;k<3;k++)line(gold,0,1.056,0,.225*sin(k*tau/3),1.056,.225*cos(k*tau/3),.032);
      }));
      seats.push(group(pot,0,.781,-.503));pots.push(pot);
    }
    let phase=0,angle=0;
    function start(run){run.spin=.32;run.arc=0}
    function drag(run,x){run.spin=cap(run.spin+x*.021,-2.86,2.86)}
    function pose(t,dt,run){
      phase+=dt*(run?.53:.119);
      if(run){
        run.spin*=Math.exp(-dt*.564);
        run.arc+=Math.abs(run.spin)*dt;
        angle+=(run.spin+.08)*dt;
        run.score=Math.floor(run.arc/tau);
        run.hint='轉了 '+run.score+' 圈　'+(run.spin<-.2?'逆轉':run.spin>.2?'正轉':'輕輕轉');
      }else angle+=dt*.139;
      for(let i=0;i<6;i++){
        const a=phase+i*tau/6;
        const cup=pots[i];
        cup.position.set(3.656*sin(a),.441+.037*sin(t*2.14+i),3.656*cos(a));
        cup.rotation.y=i?a+(i%2?1:-1)*t*.469:angle;
      }
    }
    return {start,drag,pose,seats};
  }
  StarRides.add({id:'tea',name:'花瓣茶杯',label:'🌸 搭乘花瓣茶杯',action:'← 滑動轉杯 →',x:153,z:-52,gx:156,gz:-58.1,reach:3.92,radius:5.54,top:9.14,yaw:1.97,pitch:.43,range:7.73,duration:26,build});
})();
