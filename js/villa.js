'use strict';
// Local x,z are measured from the centre of the house. Heights here are world
// heights. Only map/build shortcuts reposition a player. All doors are openings.
const Villa=(()=>{
 const X=INTERIOR_X,Z=INTERIOR_Z,Y=INTERIOR_Y,U=Y+3.6;
 const {abs,min,max,hypot,sin,cos,PI}=Math;
 const boxes=[],fittings=[],keep=[];
 const rect=(x,z,w,d)=>({x:X+x,z:Z+z,w:w/2,d:d/2,c:1,t:0});
 function solid(x,z,w,d,low,top,tag='wall'){
   const c={x:X+x,z:Z+z,hx:w/2,hz:d/2,type:'box',rot:0,minY:low,maxY:top,tag:'villa-'+tag};
   colliders.push(c);boxes.push(c);return c;
 }
 function item(x,z,w,d,y,h,tag='fixture'){
   fittings.push([rect(x,z,w,d),y]);return solid(x,z,w,d,y-.035,y+h,tag)
 }
 // Wall intervals shared by collision and the carpenter. Openings line up
 // all the way from the exterior trim to the inner face of each reveal.
 const sides=[
   ['south',0,5.6,0,14],['north',0,-5.6,PI,14],
   ['east',7,0,PI/2,11.2],['west',-7,0,-PI/2,11.2]];
 function aperture(name,up){
   if(!up&&name==='south')return [0,2.42];
   if(!up&&name==='north')return [0,3.15];
   if(up&&name==='east')return [-1.55,2.4];
 }
 function walls(){
   for(const [name,x,z,ry,w] of sides)for(const y of [Y,U]){
     const hole=aperture(name,y===U),u=cos(ry),v=-sin(ry);
     function strip(a,b,base=y-.48){
       const len=b-a,m=.5*(a+b);
       solid(x+u*m,z+v*m,abs(u)>.5?len:.27,abs(v)>.5?len:.27,base,y+3.59)
     }
     if(!hole){strip(-w/2,w/2);continue}
     let [a,b]=[hole[0]-hole[1]/2,hole[0]+hole[1]/2];
     strip(-w/2,a);strip(b,w/2);strip(a,b,y+2.77);
   }
   for(const [x,z,d] of partition)solid(x,z,.18,d,U-.1,U+3.52);
   // Slabs are split around the entire L. No continuous invisible floor
   // above the stairs. A player can turn on the intermediate landing.
   const slab=(x,z,w,d)=>solid(x,z,w,d,U-.21,U-.0001,'slab');
   slab(2.55,0,8.9,11.2);slab(-3.7,1.1,2.52,9);slab(-5.98,3.05,2.04,5.1);
   slab(8.36,1.5,2.72,7);
   solid(0,0,14.4,11.6,U+3.24,U+3.57,'attic');
   // Gabled roof sections also support landings after gliding.
   for(let i=0;i<15;i++)for(const s of [-1,1])
     solid(s*(i+.5)*.5,0,.5,12.34,U+3.5,U+3.83+(14-i)*.232,'tiles');
   solid(0,6.71,4.7,2.83,Y+2.85,Y+3.2,'canopy');
   for(const s of [-1,1]){
     solid(1.86*s,7.6,.24,.24,6,Y+3.05);
     solid(1.89*s,6.72,.12,1.94,6,Y+1.03,'rail');
     solid(1.86*s,-9.09,.18,.18,6,Y+2.84);
     solid(6.78*s,-9.09,.18,.18,6,Y+2.84);
   }
   solid(-4.31,-7.46,5.26,3.85,Y+2.78,Y+3.05,'canopy');
   solid(9.68,1.5,.16,7,U-.2,U+3.42,'rail');
   for(const z of [-2,5])solid(8.36,z,2.72,.15,U-.2,U+3.35,'rail');
   solid(8.35,1.5,3,7.5,U+2.98,U+3.51,'canopy');
   solid(-4.96,-1.45,.145,4.03,Y-.1,U+1.8,'rail');
   solid(-3.7,-3.4,2.65,.15,Y-.1,U+1.8,'rail');
   solid(-5.98,.5,2.08,.12,U-.18,U+1.8,'rail');
   // Soft furnishings, cooking and the star deck.
   item(-6.54,3.04,.94,2.75,Y,3.34);
   item(-3.36,-3.05,2.18,.58,Y,1.48);
   item(4.14,-5.04,5.6,.89,Y,2.39);
   item(6.39,-3.49,.91,2.35,Y,2.26);
   item(3.26,-2.55,3.03,.84,Y,1.02);
   item(3.92,1.19,3.57,2.42,Y,1.03,'dining');
   item(4.63,4.82,.5,1.05,Y,.29);
   item(-4.42,3.66,3.25,3.49,U,1.19);
   for(const s of [-1,1])item(-4.42+s*2.03,4.74,.8,.82,U,1.32);
   item(-6.54,1.55,.66,1.58,U,1.85);
   item(2.57,4.09,1.65,2.67,U,1.05);
   item(4.35,-5.07,4.1,.79,U,1.36);
   item(4.86,1.69,.87,1.57,U,1.12);
   item(5.34,4.68,1.55,.94,U,.87);
   item(8.44,-1.12,1.22,1.15,U,1.68);
   item(8.46,3.67,2.13,1.13,U,1.17);
   item(-6.26,-7.49,1.04,2.84,Y,2.84);
   item(-3.77,-7.64,2.41,1.64,Y,1.04);
   item(4.43,-8,3.47,1.91,Y,1.09);item(4.43,-6.89,.84,.69,Y,1.12);
   item(-9.81,-14.88,1.41,4.91,6.09,.95);
   item(7.05,-12.28,1.59,1.94,6,1.91);
   item(8.87,-12.23,.96,1.1,6,4.2);
   for(const [x,z,w,d] of beds)item(x,z,w,d,6,.67);
   // Pool rim, the far lip, terrace walls and stair stringers.
   solid(-5.24,-26.93,6.57,.13,-1,7.51,'lip');
   solid(-11.02,-18.65,.1,16.68,-1,6.89,'rail');
   for(const x of [-9.66,-1.43])solid(x,-26.96,2.84,.16,-1,6.91,'rail');
   solid(-.65,-23.38,.13,7.22,-1,6.98,'rail');
   // The overhanging rockwork is above the original seabed. Register its
   // actual waterline with both swimmers and boat hulls. Split the long
   // footprint to fit the marine broad phase, including the waterfall lip.
   const site={x:X,z:Z,yaw:0};
   for(const mid of [-14.55,-22.85])
     seaBox(site,'villa-foundation',-5.86,mid,5.28,4.15,-2,4.33);
   seaBox(site,'villa-spill',-5.23,-27.25,3.21,.39,-2,4.33);
   // Reserve room to turn and sweep the oars past the masonry.
   marineWalls.push({x:X-5.86,z:Z-24.15,hx:6.57,hz:4.64,cos:1,sin:0});
   // Pier sides follow the step height and leave a real boarding gap.
   for(let i=0;i<26;i++)for(const x of [.76,3.18])
      solid(x,-20-(i+.5)*.4,.145,.405,-2,6-i*.2+1.28,'rail');
   for(const z of [-30.55,-33.9,-37.22])for(const x of [.65,3.29])solid(x,z,.22,.22,-1,1.91,'pier');
   for(const x of [.65,3.29])solid(x,-32.2,.11,3.25,.73,1.56,'pier');
 }
 const partition=[[-1.32,-2.64,1.88],[-1.32,2.93,5.34],[1.32,-3.28,4.64],[1.32,3.42,4.36]];
 const beds=[[-4.97,6.12,3.64,.91],[4.93,6.12,3.66,.91],[-2.68,7.55,.85,.86],[2.68,7.55,.85,.86],[-7.65,1.53,.84,4.38],[7.73,-3.24,.8,3.31],[-7.69,-6.76,.77,2.6]];
 walls();
 // Local floor resolver. The two stair runs line up with the model's 18
 // solid treads. CurY distinguishes stacked surfaces with the same x/z.
 const inPool=(x,z)=>x>-8.35&&x< -2.1&&z< -12.2&&z> -26.87;
 const onStairs=(x,z)=>x>=-7&&z>=-5.6&&((x< -4.96&&z<=.5)||(x< -2.44&&z< -3.4));
 function floor(x,z,y,h,walk=true,step=.48){
   if(z>5.6){
     if(z<=7.8&&abs(x)<=2.05)return Y;
     if(z<9&&abs(x)<=1.91)return 6+.15*Math.floor((9-z)/.4);
     return h;
   }
   if(z>=-5.6){
     if(abs(x)<=7){
       if(onStairs(x,z)){
         if(x>=-4.96)return Y+2.2+.2*min(7,1+Math.floor((x+4.96)/.36));
         return Y+.2*min(11,1+Math.floor((.5-z)*11/3.9));
       }
       return y>=U-step-.00001?U:Y;
     }
     if(x>7&&x<=9.72&&z>=-2&&z<=5&&y>=U-step-.00001)return U;
     return h;
   }
   if(abs(x)<7.1&&z>=-9.6)return Y;
   if(abs(x)<=1.65&&z>=-10.81)return 6+.15*Math.floor((z+10.81)/.4034);
   if(inPool(x,z)){
     if(z> -14.2)return max(4.76,5.91-.23*Math.floor((-z-12.2)/.4));
     return 4.76;
   }
   if(x>=-11.05&&x<=(z>=-19.99?1.08:-.61)&&z>=-27&&z<=-9.6)return 6.09;
   if(x>-.61&&x<=9.65&&z>=-20&&z< -9.55)return 6;
   if(x>=.73&&x<=3.21&&z<=-20&&z> -30.4)return 6-.2*min(26,1+Math.floor((-z-20)/.4));
   if(x>=.56&&x<=3.38&&z<=-30.4&&z>=-37.38&&(!walk||y>=.8-step))return .8;
   return h;
 }
 const inside=(x,z)=>abs(x)<7.01&&abs(z)<5.61;
 const balcony=(x,z,y)=>x>7&&x<9.8&&z>=-2.1&&z<=5.1&&y>=U-.25;
 function level(){return state.pos.y>U-.2?U:Y}
 function sync(){
   const {x,y,z}=state.pos,a=x-X,b=z-Z;
   const here=(inside(a,b)&&y>Y-.82&&y<U+3.22)||balcony(a,b,y)&&y<U+3.1;
   if(here!==state.inHouse){
     state.inHouse=here;
     if(state.buildMode){clearBuildSelection();renderBuildCatalog();refreshBuildGhost()}
   }
 }
 function swimming(p){return inPool(p.x-X,p.z-Z)&&p.y<5.76&&p.z-Z< -13.08}
 function buildCheck(r,y,indoors){
   if(!indoors){
     return keep.some(b=>overlaps57(b,r))?'留給別墅、家人和庭院通行':'';
   }
   const upper=abs(y-U)<.03;
   if(abs(y-Y)>.03&&!upper)return '請在平坦的樓面擺設';
   if(abs(r.x-X)+abs(r.c)*r.w+abs(r.t)*r.d>6.75||abs(r.z-Z)+abs(r.t)*r.w+abs(r.c)*r.d>5.35)return '太靠近外牆';
   if(fittings.some(([b,fy])=>abs(y-fy)<.1&&overlaps57(b,r)))return '請留出家具使用空間';
   if([rect(0,0,2.25,11.2),rect(-5.9,-1.84,2.51,7.52),rect(-3.98,-4.39,3.46,2.6),
      ...(upper?[rect(-1.37,0,.24,11.2),rect(1.37,0,.24,11.2),rect(0,-4.28,5.8,2.66),rect(-3,-.78,3,1.68),rect(4.1,.31,6,1.22),rect(6.25,1.51,1.54,2.6)]:
      [rect(-3.1,1.1,4.7,1.25),rect(3.57,-1.39,5.3,1.33),rect(4.44,4.72,3.9,1.53)])].some(b=>overlaps57(b,r)))return '請留出樓梯及通道';
   return '';
 }
 keep.push(rect(0,0,14.6,11.7),rect(0,7.51,6.55,4.17),rect(0,-13.04,22.4,15.2),rect(-4,-23,15.1,7.99),rect(2,-32,3.5,11.3),rect(0,11.7,2.8,5.2),...beds.map(v=>rect(...v)));
 // The stones and the narrow furniture clearance follow the same line.
 // Neither changes the walking surface or adds player/camera collisions.
 const station=window.__trainStations.find(s=>s.key==='Home');
 const end=new THREE.Vector2(station.entrance.x-X,station.entrance.z-Z);
 const approach=new THREE.CubicBezierCurve(new THREE.Vector2(1.32,14.04),
   new THREE.Vector2(8.8,14.12),new THREE.Vector2(end.x-4.8*station.si,end.y-4.8*station.co),end);
 const stones=approach.getSpacedPoints(18);
 for(let i=0;i<stones.length-1;i+=3){
   const a=stones[i],b=stones[i+3],len=a.distanceTo(b);
   keep.push({x:X+(a.x+b.x)/2,z:Z+(a.y+b.y)/2,w:len/2,d:.61,c:(b.x-a.x)/len,t:(a.y-b.y)/len});
 }
 for(const c of colliders)if(c.tag==='home-lamp'&&c.z>Z+8)
   keep.push(rect(c.x-X,c.z-Z,.28,.28));
 // Try the closest clear position first. Unplaceable items stay in storage.
 function restore(rec,inside,originalOnly=false){
   if(inside){
     if(Math.abs(rec.x+255)<12){rec.x+=X+255;rec.z+=Z-185}
     rec.y=abs(rec.y-U)<.07?U:Y;
   }
   // Include the whole island out to the shore. The new outer trestle
   // reaches the sloping bank beyond the flat lawn. Keep the pier too.
   if(!inside){
     const byHouse=abs(rec.x-X)<17&&rec.z>Z-40&&rec.z<Z+19;
     if(!byHouse&&hypot(rec.x+88,rec.z-86)>27)return rec;
   }
   const clear=b=>!reason57(b,null,inside,true);
   if(clear(rec))return rec;
   if(originalOnly)return null;
   if(inside){
     for(const y of [rec.y,rec.y===Y?U:Y]){
       let best=Infinity,pos=null;
       for(let i=-12;i<=12;i++)for(let j=-10;j<=10;j++){
         const x=X+i/2,z=Z+j/2,s=(rec.x-x)**2+(rec.z-z)**2;
         if(s>=best)continue;
         const b={...rec,x,z,y};if(clear(b)){pos=b;best=s}
       }
       if(pos)return pos;
     }
   }else{
     for(let i=0;i<35;i++)for(let j=0;j<2*i+1;j++){
       const a=2*PI*j/(2*i+1),x=rec.x+.75*i*sin(a),z=rec.z+.75*i*cos(a);
       if(hypot(x+88,z-86)>19.9||treeGround(x,z)<5.96)continue;
       // Use save precision here too so the next reload can't round into a post.
       const b={...rec,x:+x.toFixed(2),z:+z.toFixed(2),y:6};if(clear(b))return b;
     }
   }
   return null;
 }
 window.__homeCottageDoor={x:X,z:Z+5.6,y:Y,exitX:X,exitZ:Z+9.8};
 return {X,Y,Z,U,boxes,partition,beds,sides,aperture,sync,inside,balcony,onStairs,swimming,level,floor,restore,buildCheck,stash:[[],[]],station,stones};
})();
window.villaGround=Villa.floor;
