'use strict';
// All cuts use the existing bind pose, finger joints and cloth springs.
// The player and the fitting room share immutable geometry only. No updater,
// new skeleton, texture download, render group, or additional light.
const islandTailor=(()=>{
  const {sin,cos,PI,min,max,abs,hypot,round}=Math, tau=PI*2;
  const ss=(x,a,b)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
  const cache=new WeakMap();
  const sides=[-1,1];
  const ivory=0xfff1d3,gold=0xf5b347,butter=0xffdf8e,navy=0x244472,sky=0x567fa7,
    red=0xcb3940,brick=0x9e293a,pine=0x246553,mint=0x589678,cream=0xfff7e9,
    pink=0xdf6881,peach=0xffb3af,plum=0x9a355e,leather=0x9b4d2c;
  function shade(c,t){
    return min(255,round((c>>16)*t))*65536+min(255,round((c>>8&255)*t))*256+min(255,round((c&255)*t))
  }

  // Cut only at hidden seams inside the neckline, cuffs and socks. Keep
  // the original head, hair, moving hands, footwear, UVs and skin weights.
  function pattern(m,live){
    const g=m.geometry,src=g.attributes,indices=g.index.array;
    const names=m.skeleton.bones.map(b=>b.name.replace(/^mixamorig:?/,''));
    const id=Object.fromEntries(names.map((n,i)=>[n,i]));
    const remap=new Int32Array(src.position.count).fill(-1),order=[],kept=[];
    for(let i=0;i<remap.length;i++){
      const x=abs(src.position.getX(i)),y=src.position.getY(i),z=src.position.getZ(i);
      const hand=x>.36&&y>.73&&(x-.4676)*.70+(.9352-y)*.65+(z-.0223)*.26>.029;
      const keep=live?(y>1.385||y<.242||hand):
        /^(head|locks|eyes|mouth|shoe|neck|hand|thumb|fingers|thigh|calf)/.test(names[src.skinIndex.getX(i)]);
      if(keep){remap[i]=order.length;order.push(i)}
    }
    for(let i=0;i<indices.length;i+=3){
      const a=remap[indices[i]],b=remap[indices[i+1]],c=remap[indices[i+2]];
      if((a|b|c)>=0)kept.push(a,b,c)
    }
    const count=order.length;
    const a={};
    for(const [key,{itemSize:k,array}] of Object.entries(src)){
      const r=new array.constructor(count*k);
      for(let i=0;i<count;i++)for(let u=0;u<k;u++)r[i*k+u]=array[order[i]*k+u];
      a[key]=r
    }
    return {id,live,base:g,a,count,kept:Uint16Array.from(kept),styles:new Map()}
  }

  // Keep a single shader when changing clothes. The imported atlas uses
  // positive U. Cloth only uses its UV pair as an RGB8 swatch (negative U).
  // Decode in the vertex stage, before interpolation. A cloth triangle never
  // contains a face or a shoe, so it can reuse the bind-position varying.
  function shader(s){
    // Tag triangles before rasterisation. At MSAA edges interpolated
    // atlas coordinates may extend beyond a seam, even below U=0.
    const tag='varying float islandPanel;\n';
    s.vertexShader=tag+s.vertexShader.replace('facePoint=position;',`
      facePoint=position;
      islandPanel=0.;
      if(uv.x<0.){
        islandPanel=1.;
        float green=floor(uv.y/256.);
        facePoint=vec3(-uv.x-1.,green,uv.y-256.*green)/255.;
        vUv=vec2(0.);
      }`);
    s.fragmentShader=tag+s.fragmentShader.replace('vec4 originalTexel=texture2D(map,vUv);',`
      vec4 originalTexel=texture2D(map,vUv);
      if(islandPanel>.5)originalTexel=vec4(facePoint,1.);
    `).replace('#include <normal_fragment_maps>',`
      vec3 clothNormal=normal;
      #include <normal_fragment_maps>
      if(islandPanel>.5){
        normal=clothNormal;
        roughnessFactor=.88;
        metalnessFactor=0.;
      }
    `)
  }
  function fit(m,cut,live){
    if(!m)return;
    let p=cache.get(m.geometry);
    if(!cut&&!p)return;
    if(!p){
      p=pattern(m,live);
      cache.set(p.base,p)
    }
    let next=cut?p.styles.get(cut):p.base;
    if(!next){
      next=sew(p,cut);
      p.styles.set(cut,next);cache.set(next,p)
    }
    m.geometry=next;
    if(!live){
      const side=cut?THREE.DoubleSide:THREE.FrontSide;
      if(m.material.side!==side){m.material.side=side;m.material.needsUpdate=true}
    }
  }

  function sew(p,cut){
    const park=cut==='parkdress',navy=park?0x167b80:0x244472,red=park?0xffac54:0xcb3940,brick=park?0xd56336:0x9e293a;
    const {id,live}=p,sail=park||cut==='regatta',berry=cut==='blossom',work=cut==='harvest',coat=cut==='postman';
    const points=[],rgb=[],joints=[],weights=[],ix=[];
    const hips=live?id.Hips:id.hips,chest=live?id.Spine2:id.spine;
    const part=(s,n,h)=>id[live?(s===1?'Left':'Right')+n:h+s];
    const skin=live?0xffceb8:0xffb582;
    const spine=y=>{
      if(!live)return [hips,chest,ss(y,725,960)];
      return y<954?[hips,id.Spine1,ss(y,829,955)]:[id.Spine1,chest,ss(y,955,1030)]
    };
    function hem(x,y,z){
      if(y>=865)return spine(y);
      const l=ss(x,-158,158),deep=ss(abs(z),30,186);
      if(!live){
        const edge=z>=0?'front':'back',waist=ss(y,745,927);
        const swing=deep*(1-ss(y,494,755))*(1-waist);
        return [id.hem,id.spine,waist,id[edge+1],swing*l,id[edge+'-1'],swing*(1-l)]
      }
      const swing=(1-ss(y,621,870))*(.97-.18*deep*(1-abs(2*l-1)));
      return [hips,id.DenimL,swing*l,id.DenimR,swing*(1-l)]
    }
    // All pattern dimensions are millimetres in the traveller's rest pose.
    // The lightweight family rig has a shorter torso and straighter arms.
    let bind=(x,y)=>spine(y);
    function vertex(x,y,z,color,bone,local=false){
      const [a,b=0,t=0,d=0,u=0,e=0,v=0]=bone||bind(x,y,z);
      joints.push(a,b,d,e);weights.push(max(0,1-t-u-v),t,u,v);
      if(!live&&!local){x*=.819;y=y*.752+3;z*=.826}
      points.push(x*.001,y*.001,z*.001);
      rgb.push(color>>16,(color>>8)&255,color&255)
    }
    function surface(n,rows,draw,closed=true,flip=false){
      const base=points.length/3,stride=closed?n:n+1;
      for(let k=0;k<rows;k++)for(let i=0;i<stride;i++){
        draw(i/n,k,i);
        if(!k||i===n)continue;
        const b=base+k*stride+i,a=b-stride,d=i===stride-1?1-stride:1;
        if(!flip)ix.push(a,a+d,b,b,a+d,b+d);
        else ix.push(a,b,a+d,b,b+d,a+d)
      }
    }
    // [height,half width,half depth,base colour,offset x,offset z]
    function lathe(rows,n=32,warp){
      surface(n,rows.length,(t,k,i)=>{
        const a=t*tau,[y,w,h,c,x=0,z=0]=rows[k],v=[x+w*sin(a),y,z+h*cos(a),c];
        if(warp)warp(v,a,k,i);
        vertex(v[0],v[1],v[2],shade(v[3],.987+.012*cos(2*a)+.012*sin(v[1]*.128+v[0]*.075)))
      })
    }
    function oval(c,x,y,z,w,h,d,r=0,n=10){
      const rows=n>=10?6:4;
      surface(n,rows+1,(u,k)=>{
        const a=tau*u,b=PI*(k/rows-.5),dx=w*sin(a)*cos(b),dy=h*sin(b);
        vertex(x+dx*cos(r)-dy*sin(r),y+dy*cos(r)+dx*sin(r),z+d*cos(a)*cos(b),shade(c,.953+.065*sin(b)))
      })
    }
    function button(x,y,z,r=12){
      oval(0xa65a2e,x,y,z,r+2,r+2,6);oval(gold,x,y+1,z+4,r,r,6);
      oval(0xffefaa,x-2,y+4,z+9,3.6,3,1.5,0,6)
    }
    function bow(x,y,z,size,sign,c,edge){
      for(const s of sides){
        const dx=size*s;
        oval(edge,x+dx*.54,y+2,z,size*.595,size*.37,size*.21,s*.19);
        oval(c,x+dx*.51,y+5,z+sign*.007*size,size*.56,size*.34,size*.26,s*.19);
        oval(edge,x+dx*.37,y+1,z+sign*.21*size,size*.30,size*.067,size*.055,s*.12,7);
        oval(c,x+dx*.37,y-size*.45,z-sign*.074*size,size*.18,size*.64,size*.124,s*.55)
      }
      oval(c,x,y,z+sign*size*.18,size*.245,size*.243,size*.17)
    }
    // A ribbon with a raised centre. Nodes are ordered from bottom to top.
    function tape(nodes,c,w){
      surface(4,nodes.length,(t,k)=>{
        const [x,y,z,r=w]=nodes[k],q=t*2-1;
        vertex(x+q*r,y,z+Math.sign(z)*3*(1-q*q),abs(q)>.9?shade(c,.84):c)
      },false,nodes[0][2]<0)
    }
    // Neck and bodice.
    if(live){
      bind=(_,y)=>[chest,id.Neck,ss(y,1290,1370)];
      lathe([[1260,109,95,skin,0,-15],[1323,86,83,skin,0,-19],[1378,87,84,0xf4baa8,0,-17],[1421,88,88,skin,0,-18]],24)
    }
    bind=(_,y)=>spine(y);
    const top=sail?cream:berry?pink:work?0xffdf91:0x387861;
    lathe([[840,179,136,top],[904,209,164,top],[939,220,171,top],[1000,222,179,top],
      [1090,222,183,top],[1167,223,170,top],[1236,232,151,top,0,-9],
      [1286,226,136,top,0,-14],[1321,177,117,top,0,-18],[1335,107,93,top,0,-17],[1330,60,51,top,0,-16]],40,
      (v,a,k)=>{v[2]+=sin(9*a+.15*k)*2.2;if(k===1||k===2)v[3]=shade(top,.96+.046*cos(12*a));if(work&&k===5)v[3]=0xffc262});
    for(const s of sides){
      // The tube is perpendicular to the arm, including the bend at the
      // elbow. The same joint blend drives its trim and the wrist lining.
      const arm=part(s,'Arm','arm'),elbow=part(s,'ForeArm','elbow'),hand=part(s,'Hand','hand');
      const A=live?[200,1277,-37]:[189,940,0],B=live?[327,1069,-30]:[230,751,0],C=live?[468,935,22]:[242,558,16];
      const rows=[
        [2.43,17,skin],[2.33,46,skin],[2.22,55,skin],[2.12,53,skin],[2.04,51,skin],[1.88,54,skin],
        [1.73,59,skin],[1.45,66,skin],[1.18,71,skin],[.91,73,skin],[.79,68,skin]
      ];
      const rim=sail?navy:berry?plum:work?0xcf7539:0x1b514b;
      const length=work?1.24:berry?1.68:2.06;
      while(rows.length&&rows[rows.length-1][0]<length)rows.pop();
      rows.push([length,43,rim],[length,76,rim],[length-.045,79,rim],[length-.068,80,sail?cream:butter],
        [length-.113,80,sail?cream:butter],[length-.14,79,rim],[length-.21,78,rim],
        [length-.224,73,shade(rim,.80)]);
      if(work)rows.push([.98,91,top],[.79,105,top],[.52,106,top]);
      else if(berry)rows.push([1.41,99,peach],[1.22,114,peach],[1,112,peach],[.87,99,pink],[.77,104,pink],[.52,129,pink]);
      else rows.push([1.82,74,top],[1.75,85,top],[1.49,90,top],[1.16,86,top],[1,87,top],[.84,89,top],[.59,95,top],[.35,101,top]);
      rows.push([.21,berry?128:105,top],[0,berry?111:94,top],[-.163,82,top],[-.27,48,top],[-.36,3,top]);
      surface(20,rows.length,(u,k)=>{
        const [t,r,c]=rows[k],a=u*tau,l=t>1?t-1:t,from=t>1?B:A,to=t>1?C:B;
        const q=ss(t,.65,1.28),dx=(B[0]-A[0])*(1-q)+(C[0]-B[0])*q,
          dy=(B[1]-A[1])*(1-q)+(C[1]-B[1])*q,dz=(B[2]-A[2])*(1-q)+(C[2]-B[2])*q;
        const len=hypot(dx,dy),full=hypot(len,dz);
        const rad=r*(live?1:.783)*(1+((c===top||c===peach) ? .041 : 0)*sin(8*a+.4*t));
        const U=rad*sin(a)/len,V=rad*cos(a)/full;
        const x=from[0]+l*(to[0]-from[0])-dy*U-dx*dz*V/len;
        const y=from[1]+l*(to[1]-from[1])+dx*U-dy*dz*V/len;
        const z=from[2]+l*(to[2]-from[2])+len*V;
        const bone=t<.49?[arm,chest,.38*(1-ss(t,-.18,.37))]:t<1.54?[arm,elbow,ss(t,.71,1.27)]:[elbow,hand,ss(t,1.84,2.14)];
        vertex(s*x,y,z,shade(c,.971+.03*sin(a*7+.39*k)),bone,true)
      },true,s<0);
    }
    // The original legs stop under the fused denim. Build the hidden
    // undershorts and bridge each leg down into its existing sock.
    for(const s of sides){
      const thigh=part(s,'UpLeg','thigh'),knee=part(s,'Leg','calf');
      bind=(_,y)=>[thigh,knee,1-ss(y,331,481)];
      if(live)lathe([[200,56,60,skin,147*s,-9],[236,67,71,skin,146*s,-6],
        [278,74,79,skin,144*s,-4],[345,78,78,skin,142*s,-2],[383,79,84,skin,141*s,4],
        [401,79,83,0xffc4b0,141*s,8],[426,80,84,skin,140*s,5],[471,86,92,skin,138*s],
        [539,89,95,skin,136*s],[595,90,91,skin,132*s]],20);
      bind=(_,y)=>[thigh,hips,ss(y,575,829)];
      const c=work?0x217477:coat?0x633845:berry?0xb65074:navy;
      const end=work?387:coat?451:523;
      const rows=work?[[end,83,85,c,137*s],[end,117,136,0x124451,137*s],
        [end+8,123,142,0xffdf96,137*s],[end+16,125,144,0x4c9f95,137*s],
        [end+61,127,147,0x68b5a4,137*s],[end+64,120,140,0x165555,137*s],
        [end+78,122,145,c,137*s],[525,126,155,c,136*s],[605,136,171,c,127*s],
        [673,140,178,c,119*s],[738,134,175,c,109*s],[814,126,143,c,91*s]]:
        [[end,78,80,c,131*s],[end+5,106,114,c,132*s],[end+36,111,119,c,132*s],
         [611,117,129,c,127*s],[701,127,139,c,118*s],[811,125,137,c,105*s]];
      lathe(rows,24,(v,a,k)=>{
        if(work&&k>5){v[2]+=4*cos(6*a+.29*k);v[3]=shade(c,.93+.07*sin(6*a+.3*k))}
      });
    }
    if(work){
      bind=hem;
      lathe([[625,78,70,0x18565d],[665,184,141,0x20666c],[730,244,177,0x217477],[781,239,181,0x217477],
        [843,230,184,0x247f7c],[877,222,179,0x217477],[918,212,170,0x236869]],40);
    }else{
      bind=hem;
      const base=sail?468:berry?454:525;
      // Each pleat is carried by the two spring joints. The sewing lines,
      // facing and frills use the same surface evaluator and joint weights.
      function panel(a,y,extra=0,frill=0){
        const t=ss(y,base,923),k=(y-base)/(923-base),mix=max(0,1-k);
        const pleat=sail?cos(a*16):berry?sin(14*a+.6*k):cos(8*a-.5);
        const fold=(sail?16:berry?13:8)*pleat*(1-.64*t)+extra+frill*(.61+.39*cos(24*a));
        const x=220+(sail?109:berry?131:78)*mix+15*sin(PI*k)+fold;
        const d=173+(sail?92:berry?103:70)*mix+18*sin(PI*k)+fold;
        const h=y+mix*(sail?3*cos(8*a):berry?7*cos(12*a):4*cos(6*a));
        return [x*sin(a),h,d*cos(a),pleat]
      }
      function band(arr,n=64,shadeBy=.064){
        surface(n,arr.length,(u,k)=>{
          const [y,c,e=0,r=0]=arr[k],a=tau*u,[x,h,z,f]=panel(a,y,e,r);
          vertex(x,h,z,shade(c,.973+shadeBy*f+.018*sin(3*a+.015*y)))
        })
      }
      if(park){
        band([[473,0x22526c,-12],[469,ivory,0,9],[484,gold,0,8],[498,ivory,0,7],[517,navy,0,6],[609,navy],[665,0x48a7a2],[748,navy],[855,navy],[918,0x236578]],80);
        // A second, scalloped overskirt with embroidered stars sewn on the same joints.
        surface(80,7,(u,k)=>{
          const a=tau*u,y=[614,621,634,647,689,793,893][k]+(6-k)*5*cos(10*a);
          const [x,h,z]=panel(a,y,6,5);
          vertex(x,h,z,[gold,ivory,ivory,0x55b1ae,navy,navy,0x155762][k]);
        });
        for(let i=0;i<12;i++){
          const a=i*tau/12,y=553+(i%2)*33,b=points.length/3;
          const stitch=(q,r,c)=>{
            const v=a+r*sin(q)/302,[x,h,z]=panel(v,y+r*cos(q),7,1);
            vertex(x+7*sin(v),h,z+7*cos(v),c)
          };
          stitch(0,0,ivory);
          for(let j=0;j<10;j++){
            stitch(-j*tau/10,j%2?12:28,gold);ix.push(b,b+j+1,b+(j+1)%10+1)
          }
        }
      }else if(sail){
        band([[472,0x172d52,-16],[468,0x243962],[478,navy],[490,navy],[492,ivory],
          [501,ivory],[504,navy],[516,navy],[519,ivory],[525,ivory],[527,navy],
          [560,navy],[640,0x305388],[722,navy],[805,0x365c92],[857,navy],[896,navy],[925,navy]],80,.105)
      }else if(berry){
        band([[459,0xc87772,-10],[454,ivory,0,8],[479,cream,0,9],[493,plum],[530,pink],
          [615,pink],[690,0xb94266],[742,pink],[808,pink],[932,pink]],72);
        for(const [y,h] of [[486,195],[652,273]]){
          band([[y+8,plum,3,5],[y,peach,10,20],[y+12,ivory,11,19],[y+23,ivory,10,17],
            [y+26,0xdd5975,10,16],[y+53,pink,9,13],[y+99,0xe97085,8,12],
            [y+h*.77,pink,5,9],[y+h,0xbd4567,1,3]],72,.082);
          for(let i=0;i<12;i++){
            const a=i*PI/6+(y>500?PI/12:0),h=y+75+24*(i%2),b=points.length/3;
            const stitch=(d,rise,c,raise)=>{
              const [x,Y,z]=panel(a+d/303,h+rise,17,9);
              vertex(x+raise*sin(a),Y,z+raise*cos(a),c)
            };
            stitch(0,0,gold,6);
            for(let j=0;j<15;j++){
              const q=j*tau/15,r=j%3?17:8;
              stitch(r*cos(q),r*sin(q),j%3?cream:peach,3);
              ix.push(b,b+j+1,b+(j+1)%15+1)
            }
          }
        }
      }else{
        band([[536,0x153f39,-17],[525,0x1c5041],[537,0x437f5b],[542,0xc8d982],[550,0xf4da87],
          [555,0x286350],[612,0x347157],[697,0x3a8060],[784,0x387657],[878,0x326952],[941,0x407e5a]]);
        const line=[552,606,697,784,863,917];
        tape(line.map(y=>{const [x,h,z]=panel(.032,y,8);return [x,h,z]}),pine,19);
        for(const y of [636,766]){
          const [,h,z]=panel(.032,y,14);button(9,h,z,12)
        }
      }
    }
    bind=(_,y)=>spine(y);
    if(sail){
      lathe([[868,232,190,0x142c51],[876,235,193,navy],[912,231,187,navy],[919,227,186,sky],[925,207,159,navy]],40);
      // Broad sailor collar. A square back yoke meets the V at the front.
      for(const s of sides){
        const shape=[[5,1112,193,9],[34,1139,185,32],[77,1188,168,51],
          [116,1246,131,70],[144,1299,82,75],[151,1330,12,78]];
        tape(shape.map(([x,y,z,r])=>[s*x,y,z,r]),navy);
        for(const f of [.65,.83]){
          tape(shape.map(([x,y,z,r])=>[s*(x+f*r),y,z+5,3]),ivory)
        }
      }
      surface(32,7,(u,k)=>{
        const x=2*u-1,y=[1131,1144,1151,1164,1171,1265,1329][k];
        const z=-(k<5?195:k===5?166:103)+x*x*48;
        vertex(213*x,y+9*x*x,z,[navy,ivory,ivory,navy,navy,navy,navy][k])
      },false,true);
      lathe([[1294,208,132,navy,0,-15],[1306,233,148,navy,0,-15],[1317,222,140,ivory,0,-15],
        [1326,202,127,navy,0,-15],[1344,104,95,navy,0,-17],[1335,72,70,navy,0,-18]],36);
      for(const s of sides){
        tape([[s*52,951,180,12],[s*45,978,189,22],[s*22,1079,201,22],[s*6,1130,207,14]],red);
        button(s*118,1030,158,11)
      }
      bow(0,1124,212,park?83:65,1,red,brick);
      if(park){
        for(let j=0;j<5;j++)oval(cream,21*sin(tau*j/5),1124+21*cos(tau*j/5),239,11,18,9,-j*tau/5);
        button(0,1124,248,11);bow(0,909,-206,88,-1,red,brick)
      }
    }else if(work){
      // Rolled trouser legs, split bib, patch pocket, crossed suspenders.
      lathe([[866,238,191,0x1c565c],[876,241,193,0x327f77],[906,232,190,0x347e78],[912,223,183,0x8ac4aa]],40);
      for(const s of sides){
        tape([[s*128,1110,166],[s*132,1180,159],[s*132,1240,132],[s*127,1292,110],[s*133,1325,79],[s*136,1343,0]],0x216e70,26);
        tape([[-s*146,890,-156],[-s*81,1010,-195],[s*16,1156,-194],[s*102,1265,-156],[s*136,1323,-104],[s*136,1343,0]],0x226962,25)
      }
      const bib=[[890,1.55,0x226867],[927,1.4,0x237474],[984,1.04,0x2a8481],[1050,.80,0x287f7c],
        [1119,.76,0x247876],[1143,.75,0x236e6b],[1150,.75,0x77b7a3],[1154,.75,0x75bca9]];
      surface(24,bib.length,(t,k)=>{
        const [y,a,c]=bib[k],phi=(t*2-1)*a;
        vertex(237*sin(phi),y,195*cos(phi),shade(c,.968+.031*cos(8*phi)))
      },false);
      for(const s of sides)button(125*s,1121,169,17);
      tape([[0,935,204,21],[0,963,202,78],[0,1044,201,85],[0,1054,205,86]],0x17565b);
      tape([[0,1037,209,82],[0,1052,210,85]],0x80c4a3);
      oval(butter,0,979,219,3,25,4);oval(0xadcf73,-16,996,219,18,9,5,-.53);oval(0xe0e996,16,1008,219,21,11,5,.61);
      lathe([[1286,114,101,0xc0672f,0,-13],[1296,153,123,0xffbb46,0,-14],
        [1337,121,105,0xffcb61,0,-16],[1349,76,70,0xffe19a,0,-16]]);
      button(0,1228,147,11)
    }else if(berry){
      lathe([[877,241,191,plum],[889,243,195,0xbf3a58],[940,232,190,plum],[954,221,176,0xc7485c]],40);
      bow(0,922,-210,91,-1,plum,0x83254b);
      for(const s of sides){
        oval(ivory,s*84,1256,140,84,66,27,s*.38,18);
        oval(cream,s*85,1265,142,81,58,29,s*.38,18)
      }
      lathe([[1295,195,121,ivory,0,-14],[1317,212,132,cream,0,-15],[1343,104,94,ivory,0,-16],[1340,60,50,ivory,0,-15]],40,
       (v,a,k)=>{if(k===0)v[1]-=18*(1+cos(9*a))});
      for(const y of [994,1066,1140])button(0,y,189,10);
      bow(0,1214,183,54,1,plum,brick)
    }else{
      // Wool capelet with raised hood, toggle fasteners and a satchel.
      lathe([[1060,253,193,0x275b46],[1051,274,220,0x194b41],[1064,273,221,0xf4cc76],
        [1072,271,221,0x2e7151],[1168,273,207,0x418361],[1255,256,179,0x4e8e68],
        [1321,223,142,0x499068],[1342,127,102,pine],[1343,79,70,pine]],48,(v,a,k)=>{
          if(k<5){v[1]+=38*cos(a)+11*cos(4*a);v[2]+=5*cos(7*a)}
          v[3]=shade(v[3],.962+.054*cos(a*9))
        });
      oval(0x265e4a,0,1212,-174,209,160,90,0,24);
      oval(0x4c8762,0,1227,-184,202,140,92,0,24);
      lathe([[1259,145,175,0xb95627],[1266,173,176,0xe78f31],[1284,186,164,0xffbd41],
        [1318,180,150,0xf5aa33],[1326,161,136,0xffcd53],[1352,144,119,0xef9e31],[1353,74,72,0xffcf72]],40,
        (v,a,k)=>{v[1]+=18*sin(a+.55*k);v[2]-=11});
      for(const y of [972,1156]){
        const z=y>1000?219:183;
        oval(leather,0,y,z,53,11,10);oval(butter,0,y,z+8,29,8,8)
      }
      tape([[-122,966,222],[-92,998,198],[-78,1050,208],[-68,1090,229],[-61,1143,232],[-40,1198,222],
        [14,1252,198],[81,1306,167],[126,1332,123],[146,1355,63],[148,1356,0]],leather,17);
      tape([[-180,933,-140],[-110,993,-188],[-45,1036,-233],[13,1096,-256],[53,1160,-283],
        [100,1224,-279],[136,1284,-248],[157,1347,-142],[148,1356,0]],leather,17);
      const belt=[[-180,933,-140],[-228,910,-85],[-248,911,-8],[-237,920,69],[-219,931,126],[-199,942,174]];
      surface(4,belt.length,(u,k)=>{
        const [x,y,z]=belt[k],r=2*u-1;
        vertex(x-4*(1-r*r),y+16*r,z,abs(r)>.9?0x78361c:leather)
      },false);
      // Keep both ends up at the waist so the knees can flex freely.
      // Anchor the whole pouch to the belt. Blending its lower edge
      // to the skirt bones folds it into the coat on a high step.
      bind=()=>spine(914);
      const bag=(rows,c)=>lathe(rows.map(([y,w,d,z])=>[y,w,d,c,-142,z]),28,(v,a)=>{
        v[2]+=(v[0]+142)*.48;v[1]-=(v[0]+142)*.083;
        v[3]=shade(c,1+.045*cos(a*3))
      });
      bag([[847,69,22,226],[855,102,44,226],[957,109,51,219],[988,101,39,217]],0x914527);
      bag([[911,104,52,225],[919,111,56,223],[988,107,54,219],[1005,94,35,215]],0xc47439);
      for(const s of sides)tape([[-142,913,285,6],[-142+s*58,944,276+s*28,7],[-142+s*102,979,248+s*49,5]],0xffd58c);
      oval(gold,-142,913,282,17,18,9);oval(0x85462d,-142,913,290,6,6,4)
    }
    // Compute the cloth normals in isolation, then append without changing
    // any imported normals, UV seams, weights, draw count or shadow pass.
    const cloth=new THREE.BufferGeometry(),g=new THREE.BufferGeometry();
    const count=points.length/3,edge=p.count;
    cloth.setIndex(ix);cloth.setAttribute('position',new THREE.Float32BufferAttribute(points,3));cloth.computeVertexNormals();
    function merge(name,d,k){
      const base=p.a[name],v=new base.constructor((edge+count)*k);
      v.set(base);v.set(d,base.length);g.setAttribute(name,new THREE.BufferAttribute(v,k))
    }
    merge('position',points,3);merge('normal',cloth.attributes.normal.array,3);
    merge('skinIndex',joints,4);merge('skinWeight',weights,4);
    if(live){
      const paint=new Float32Array(count*2);
      for(let i=0;i<count;i++){
        paint[2*i]=-1-rgb[i*3];
        paint[2*i+1]=rgb[i*3+1]*256+rgb[i*3+2]
      }
      merge('uv',paint,2)
    }else merge('color',rgb.map(v=>v/255),3);
    const indices=new Uint16Array(p.kept.length+ix.length);
    indices.set(p.kept);for(let i=0;i<ix.length;i++)indices[i+p.kept.length]=ix[i]+edge;
    g.setIndex(new THREE.BufferAttribute(indices,1));
    g.boundingSphere=p.base.boundingSphere.clone();
    g.name='island-'+cut;
    return g
  }
  // A late GLB can replace a dressed fallback while the studio is open.
  // Drop only this hidden rig's generated buffers. Its source is reusable.
  function retire(m){
    const p=m&&cache.get(m.geometry);
    if(!p||p.live)return;
    m.geometry=p.base;
    for(const g of p.styles.values()){cache.delete(g);g.dispose()}
    cache.delete(p.base)
  }
  return {fit,shader,retire}
})();
