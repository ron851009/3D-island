'use strict';
// Surface colour is independent of navigation, the buoyancy clock and the
// visibility grid. The same small, tileable paint field is used on every island.
const islandWater=(()=>{
  const {floor,round,abs,sqrt,min,max,imul}=Math;
  const {DataTexture,RGBAFormat,RepeatWrapping,LinearFilter}=THREE;
  function makeWash(){
    // R/G are two independent, seamless swells. B stores light focused along
    // cell edges and A stores clusters of tiny, shaded stones in the sand.
    const side=128,data=new Uint8Array(side*side*4);
    let seed=719;
    const random=()=>((seed=imul(seed,1664525)+1013904223>>>0)/4294967296);
    const sites=new Float32Array(16*16*4);
    for(let k=0;k<sites.length;k++)sites[k]=random();
    for(let y=0;y<side;y++)for(let x=0;x<side;x++){
      const idx=4*(y*side+x),u=x/8,v=y/8,i=floor(u),j=floor(v);
      let a=u-i,b=v-j;
      a=a*a*(3-2*a);b=b*b*(3-2*b);
      const k=(i+j*16)*4,l=(((i+1)&15)+j*16)*4;
      for(let c=0;c<2;c++){
        const s=sites[k+c]*(1-a)+sites[l+c]*a;
        const t=sites[(k+64+c)&1023]*(1-a)+sites[(l+64+c)&1023]*a;
        data[idx+c]=round(255*(s*(1-b)+t*b));
      }
      const px=u*.5+.21*(data[idx]/255-.5),py=v*.5+.21*(data[idx+1]/255-.5);
      let first=8,second=8;
      for(let r=(j>>1)-1;r<=(j>>1)+1;r++)for(let q=(i>>1)-1;q<=(i>>1)+1;q++){
        const n=4*((r&7)*16+(q&7));
        const dx=px-q-.12-.76*sites[n+2],dy=py-r-.12-.76*sites[n+3];
        const d=dx*dx+dy*dy;
        second=min(second,max(d,first));first=min(first,d);
      }
      const light=max(0,1-5.4*(sqrt(second)-sqrt(first)));
      data[idx+2]=round(255*light*light);
      data[idx+3]=128;
    }
    for(let k=0;k<21;k++){
      const x0=random()*side,y0=random()*side;
      for(let n=0;n<6;n++){
        const cx=x0+(random()-.5)*16,cy=y0+(random()-.5)*12;
        const rx=.8+random()*1.9,ry=rx*(.53+.43*random());
        for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
          const dx=(round(cx)-cx+i)/rx,dy=(round(cy)-cy+j)/ry;
          const fall=min(1,(1-dx*dx-dy*dy)*3);
          if(fall>0)data[4*(((round(cy)+j)&127)*side+((round(cx)+i)&127))+3]=
            round(128+fall*max(-125,min(125,-50-78*dx-104*dy)));
        }
      }
    }
    const tex=new DataTexture(data,side,side,RGBAFormat);
    tex.wrapS=tex.wrapT=RepeatWrapping;
    tex.magFilter=LinearFilter;tex.minFilter=LinearFilter;
    tex.needsUpdate=true;
    return tex;
  }
  function depthCode(x,z,y,radius){
    const edge=max(abs(x),abs(z));
    if(edge>=346)return 29;
    let bed=y;
    if(radius>152 && y<-.64){
      const u=min(1,(radius-152)/110),v=min(1,(-y-.64)*.5);
      bed-=1.28*(u*u*(3-2*u))*(v*v*(3-2*v));
    }
    if(edge>331)bed+=(-4.5-bed)*smoothstep(331,346,edge);
    // Signed square-root encoding favours the tide line.
    return 63+(bed<0?-1:1)*min(63,round(16*sqrt(abs(bed))));
  }
  function seabed(code){
    // A sea cell spans almost ten metres. Trace the finer terrain instead,
    // including each diagonal fitted by fitShoreTriangles. Four heights share
    // one texel and the spare high bit identifies the diagonal.
    const n=terrainSegs,w=n+1,map=new Uint8Array(n*n*4);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const k=i+w*j,q=4*(i+j*n);
      map[q]=code[k]+128*slopeSplits[k];map[q+1]=code[k+1];
      map[q+2]=code[k+w];map[q+3]=code[k+w+1];
    }
    const tex=new DataTexture(map,n,n,RGBAFormat);
    tex.magFilter=tex.minFilter=THREE.NearestFilter;
    tex.needsUpdate=true;
    return tex;
  }

  const rainGLSL=`
    uniform float uRain;
    // One landing per cell, phased independently in world space. An inner
    // shadow and a bright rim expand together, then dissolve before resetting.
    float rainMarks(vec2 p,float dist){
      if(uRain<.003 || dist>24.)return 0.;
      vec2 cell=p*1.08;
      vec2 i=floor(cell);
      float seed=fract(dot(i,vec2(.75487767,.56984029)));
      vec3 rnd=fract(seed*vec3(17.91,41.71,11.43));
      float a=fract(uTime*(1.24+.43*rnd.y)+rnd.z);
      float r=length(fract(cell)-.29-.42*rnd.xy);
      float d=r-.238*a-.012;
      float w=.014+.0018*dist;
      float q=d/w;
      float ring=max(0.,1.-abs(q));
      float pit=max(0.,1.-abs(q+1.));
      return uRain*(ring-.41*pit)*min(1.,14.*a)*(1.-a)*clamp(1.6-dist/15.,0.,1.);
    }
  `;
  const washGLSL=`
    uniform sampler2D uWash;
    // Slightly different scale and drift break up the cell outlines.
    float sunLace(vec2 p,vec2 flow){
      vec2 uv=p*.147+flow*.052;
      vec4 a=texture2D(uWash,uv+uTime*vec2(.018,-.013));
      vec4 b=texture2D(uWash,uv.yx*1.21+uTime*vec2(-.012,.015));
      return (a.b+b.b)*(.44+.20*a.g)+.48*a.b*b.b;
    }
  `;
  // These colours change with the sky, never across a pixel. Evaluate them
  // once per atmosphere update, in place, without another material variant.
  function light(uniforms){
    const u=uniforms,t=u.uNightMix.value,r=u.uRain.value;
    const vista=u.vista.value,dir=u.uSunDir.value;
    u.uLagoon.value.setRGB(.17-.082*t,.79-.472*t,.747-.355*t);
    const deep=u.uIndigo.value.copy(u.uDeepColor.value).lerp(u.uShallowColor.value,.064);
    deep.r*=.75;deep.g*=.88;deep.b*=.98;
    const haze=u.uMist.value;
    if(vista>.5)haze.copy(u.uSeaHaze.value);
    else haze.setRGB(.98-.87*t,.78-.62*t,.62-.32*t);
    const sun=u.uPearl.value.copy(u.uReflectColor.value),a=.19*(1-t);
    sun.r+=(1-sun.r)*a;sun.g+=(.96-sun.g)*a;sun.b+=(.76-sun.b)*a;
    u.uFoam.value.setRGB(1-.44*t,.981-.226*t,.892+.032*t);
    const shift=vista>.5?0:smoothstep(.59,.98,t);
    u.uOrb.value.set(dir.x+(.625-dir.x)*shift,dir.y,dir.z+(-.825-dir.z)*shift);
    u.uLight.value.set(1-.62*t,.34*(1-.48*t),(1-.23*t)*(1-.66*r),(1-.68*r)*(.62+.38*vista));
  }
  function ocean(uniforms,code){
    for(const key of ['uLagoon','uIndigo','uMist','uPearl','uFoam'])uniforms[key]={value:new THREE.Color()};
    uniforms.uOrb={value:new THREE.Vector3()};
    uniforms.uLight={value:new THREE.Vector4()};
    uniforms.uBed={value:seabed(code)};
    uniforms.uWash={value:makeWash()};
    uniforms.uRain={value:0};
    uniforms.uGrid={value:new THREE.Vector3(terrainSegs/terrainSize,terrainSegs*.5,1/terrainSegs)};
    return new THREE.ShaderMaterial({
      uniforms,transparent:true,
      vertexShader:`
        attribute float aGroundY;
        uniform float uTime;
        varying vec3 vSea;
        void main(){
          vec3 p=position;
          // Same amplitude, direction and phase as baySurface and the skiff.
          float amp=1.-smoothstep(-1.8,.2,aGroundY);
          p.y+=(sin(p.x*.09+uTime*1.3)*.12+cos(p.z*.11+uTime*1.1)*.10)*amp;
          vec4 wp=modelMatrix*vec4(p,1.);
          vSea=wp.xyz;
          gl_Position=projectionMatrix*viewMatrix*wp;
        }`,
      fragmentShader:`
        uniform float uTime;
        uniform vec3 uLagoon,uIndigo,uMist,uPearl,uFoam,uOrb;
        uniform vec4 uLight;
        uniform sampler2D uBed;
        uniform vec3 uGrid;
        varying vec3 vSea;
        ${rainGLSL}
        ${washGLSL}

        float bedHeight(vec2 p){
          vec2 grid=p*uGrid.x+uGrid.y;
          vec2 f=fract(grid);
          vec4 h=texture2D(uBed,grid*uGrid.z)*255.;
          float split=step(127.,h.x);
          h.x-=128.*split;
          h-=63.;
          h*=abs(h);
          float diag=mix(max(0.,f.x+f.y-1.),min(f.x,f.y),split);
          float y=h.x+dot(f,h.yz-h.xx)+(h.x+h.w-h.y-h.z)*diag;
          return y*(1./256.);
        }

        // A smooth periodic parabola, corrected to within .0011 of sine.
        // Only for painted strokes. Vertex waves keep their exact buoyancy.
        vec2 wavePair(vec2 phase){
          vec2 a=fract(phase*.15915494309+.5)*2.-1.;
          vec2 y=4.*a*(1.-abs(a));
          return y*(.775+.225*abs(y));
        }

        void main(){
          vec2 p=vSea.xz;
          vec3 eye=cameraPosition-vSea;
          float d2=max(.000001,dot(eye,eye)),inv=inversesqrt(d2);
          float dist=d2*inv;
          vec3 view=eye*inv;
          float up=clamp(view.y,0.,1.);
          float t=uTime;
          float depth=max(0.,vSea.y-bedHeight(p));
          // Fade the short wind strokes before they become sub-pixel.
          float nearWater=clamp(1.43-.026*dist,0.,1.);
          vec2 pulse=vec2(dot(p,vec2(.57,.74))+t*.83,dot(p,vec2(-.42,1.15))-t*1.2);
          vec2 drift=.264*wavePair(pulse);
          vec2 bend=vec2(p.x+.19*p.y,p.y-.098*p.x);
          vec4 lines=texture2D(uWash,bend*vec2(.071,.218)+drift*.125+t*vec2(-.018,-.036));
          float crisp=clamp(up*7.6-dist*.018,0.,1.);
          float swell=drift.x+.16*(lines.g-.5)*crisp;
          float stroke=dot(lines.rg,vec2(.63,.37));
          float brush=clamp(4.5*stroke+swell-2.83,0.,1.);
          float aqua=1.-smoothstep(.47,3.92,depth+.4*swell);
          vec3 sea=mix(uIndigo,uLagoon,aqua);
          float warmth=uLight.x;
          float detail=clamp(1.58-.74*depth,0.,1.)*nearWater;
          float alpha=.95-.575*detail;
          sea+=vec3(.116,.195,.217)*(swell+.44*(brush+.25*stroke)*crisp)*warmth;
          if(detail>0.){
            vec2 sand=p-view.xz*depth*.65;
            vec4 grain=texture2D(uWash,sand*.133+drift*.026);
            float stone=grain.a-.502;
            float lace=grain.b*(.37+.69*lines.g+.23*lines.b);
            sea+=detail*warmth*(vec3(.52,.64,.52)*lace*(1.-.72*uRain)+.55*stone);
            alpha+=detail*(.17*lace+.25*abs(stone));
          }

          // The moon traverses the same arc as the sun in the painted sky.
          vec2 dir=uOrb.xz;
          float align=dot(-view.xz,dir);
          float side=dot(-view.xz,vec2(-dir.y,dir.x));
          float width=abs(side+.097*drift.x+.056*(lines.g-.5)*crisp);
          float silk=clamp(1.15-3.63*width,0.,1.)*clamp(align*2.4-1.,0.,1.);
          float pearl=clamp(5.1*lines.r+.8*lines.b-3.91,0.,1.)*crisp;
          float rim=(1.-up)*(1.-up);
          sea=mix(sea,uMist,rim*uLight.y);
          vec3 sun=uPearl;
          float fleck=.058*brush*crisp+.145*pearl;
          if(silk>0.){
            float path=clamp(1.34-9.*width,0.,1.)*silk;
            float reach=clamp(1.31-2.15*abs(up-uOrb.y+.127*drift.y),0.,1.);
            float glint=.5+crisp*(clamp(2.7*stroke+.63*swell-1.045,0.,1.)-.5);
            float gleam=(.20*silk+path*.48+(.39*silk+path*.34)*glint+.29*pearl*silk)
               *reach*uLight.z;
            sea=mix(sea,sun,min(gleam,.94));
            fleck+=(.73*pearl+.28*glint)*path*reach;
            alpha+=gleam*.36;
          }
          sea+=sun*(fleck*uLight.w);
          alpha=min(.95,alpha+rim*.19);

          // Positive phase speed moves each breaker into decreasing water
          // depth. The foam thins as the wash recedes.
          if(depth<1.28){
            vec2 wash=wavePair(vec2(t*1.52+drift.x*1.8+drift.y,depth*9.1+t*2.26+drift.x*1.64+.53*lines.g));
            float d=depth-.163-.119*wash.x-.105*drift.y-.10*(stroke-.5);
            float wave=wash.y;
            float fizz=lines.b*.55+.57*stroke;
            float front=clamp(2.64*wave+fizz-1.58,0.,1.)*clamp(1.42-1.11*depth,0.,1.);
            float sheet=clamp(.6-d*9.,0.,1.);
            float lip=max(0.,1.-abs(d)*13.);
            float foam=min(1.,lip*.8+sheet*(.25+.61*fizz)+front*(.39+.58*fizz));
            sea=mix(sea,uFoam,foam*.94);
            alpha=mix(alpha,1.,foam*.93);
          }
          sea=mix(sea,vec3(.21,.36,.50),uRain*(.13+.08*rim));
          sea+=vec3(.53,.72,.86)*rainMarks(p,dist)*warmth;
          sea=mix(sea,uMist,.8*smoothstep(115.,510.,dist));
          gl_FragColor=vec4(sea,min(alpha,1.));
        }`
    });
  }
  // Preserve the original Phong surface, tiled bottom, see-through camera
  // aperture and lighting. Paint the moving light over the existing material.
  function villa(mat,fall=false){
    mat.userData.waterside=fall?'cascade':'pool';
    mat.customProgramCacheKey=()=>mat.userData.waterside;
    mat.onBeforeCompile=shader=>{
      const {uWash,uTime,uRain,uNightMix,uReflectColor,uSunDir}=oceanUniforms;
      Object.assign(shader.uniforms,{uWash,uTime,uRain,uNightMix,uReflectColor,uSunDir});
      const vary='varying vec3 waterPoint;\n';
      shader.vertexShader=vary+'uniform float uTime;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        ${fall?'':'transformed.z+=.029*sin(position.x*3.6+uTime*2.4)*cos(position.y*3.3+uTime*.8);'}
        #include <project_vertex>
        waterPoint=(modelMatrix*vec4(transformed,1.)).xyz;
      `);
      const layer=fall?`
        vec2 drop=waterPoint.xy;
        vec2 brook=texture2D(uWash,drop*vec2(.19,.043)+vec2(0.,uTime*.132)).rg;
        float wisp=texture2D(uWash,drop*vec2(.34,.093)+vec2(.003*brook.x,uTime*.33)).r;
        float lace=smoothstep(.52,.89,.52*brook.x+.48*wisp);
        float brim=1.-smoothstep(.07,.97,min(5.99-drop.y,drop.y)+.42*(brook.y-.5));
        vec3 veil=mix(vec3(.18,.72,.76),vec3(.72,.95,.94),.35*brook.x+.37*wisp);
        veil=mix(veil,vec3(.99,.98,.9),min(1.,.84*lace+.92*brim));
        gl_FragColor.rgb=mix(gl_FragColor.rgb,veil*mix(vec3(1.),vec3(.4,.56,.83),uNightMix),.69);
      `:`
        vec2 pool=waterPoint.xz;
        vec3 ray=cameraPosition-waterPoint;
        vec3 look=normalize(ray);
        float range=length(ray);
        vec2 wobble=texture2D(uWash,pool*.038+uTime*vec2(.009,.016)).rg-.5;
        float caustic=sunLace(pool-look.xz*.61,wobble)*(1.-smoothstep(18.,43.,range));
        float rim=max(0.,dot(look.xz,-uSunDir.xz)+.16*wobble.y);
        float glint=smoothstep(.85,1.0,rim)*smoothstep(-.2,.27,wobble.x);
        vec3 blue=mix(vec3(.068,.733,.78),vec3(.043,.27,.465),uNightMix);
        vec3 tile=mix(gl_FragColor.rgb,blue,.56);
        tile+=vec3(.32,.43,.37)*caustic*(1.-.41*uNightMix)*(1.-.69*uRain);
        tile=mix(tile,uReflectColor,glint*.56*(1.-.63*uRain));
        tile+=vec3(.69,.86,.91)*rainMarks(pool,range);
        gl_FragColor=vec4(tile,.546+.132*caustic+.22*glint);
      `;
      shader.fragmentShader=vary+`
        uniform float uTime,uNightMix;
        uniform vec3 uReflectColor,uSunDir;
        ${washGLSL}
        ${rainGLSL}
      `+shader.fragmentShader.replace('#include <fog_fragment>',layer+'\n#include <fog_fragment>');
    };
  }
  return {depthCode,ocean,light,rainGLSL,villa};
})();
