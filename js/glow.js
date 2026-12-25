'use strict';
// A soft halo around lanterns, the sun path and bright petals. The island is
// drawn to the screen exactly as before. This reads the finished picture, blurs
// its highlights at a fraction of the size and lays them back on top.
const islandGlow=(()=>{
  const off={draw(){},on:false};
  if(!renderer||!renderer.capabilities.isWebGL2)return off;
  const gl=renderer.getContext();
  const format=gl.getContextAttributes()?.alpha?THREE.RGBAFormat:THREE.RGBFormat;
  const lens=new THREE.OrthographicCamera(-1,1,1,-1,0,1),stage=new THREE.Scene();
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));
  quad.frustumCulled=false;stage.add(quad);
  const vertexShader='varying vec2 vUv;\nvoid main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  function pass(uniforms,fragmentShader,extra){
    return new THREE.ShaderMaterial({uniforms,vertexShader,fragmentShader:'varying vec2 vUv;\n'+fragmentShader,
      depthTest:false,depthWrite:false,toneMapped:false,...extra});
  }
  const bright=pass({tPic:{value:null},uStep:{value:new THREE.Vector2()},uKnee:{value:.8}},`
    uniform sampler2D tPic;uniform vec2 uStep;uniform float uKnee;
    void main(){
      vec3 c=.25*(texture2D(tPic,vUv+uStep).rgb+texture2D(tPic,vUv-uStep).rgb+
        texture2D(tPic,vUv+vec2(uStep.x,-uStep.y)).rgb+texture2D(tPic,vUv+vec2(-uStep.x,uStep.y)).rgb);
      float l=dot(c,vec3(.3,.59,.11));
      float k=clamp((l-uKnee)/(1.-uKnee),0.,1.);
      gl_FragColor=vec4(c*k*k*(3.-2.*k),1.);
    }`);
  const blur=pass({tPic:{value:null},uStep:{value:new THREE.Vector2()}},`
    uniform sampler2D tPic;uniform vec2 uStep;
    void main(){
      vec3 c=texture2D(tPic,vUv).rgb*.227027;
      c+=(texture2D(tPic,vUv+uStep*1.384615).rgb+texture2D(tPic,vUv-uStep*1.384615).rgb)*.316216;
      c+=(texture2D(tPic,vUv+uStep*3.230769).rgb+texture2D(tPic,vUv-uStep*3.230769).rgb)*.070270;
      gl_FragColor=vec4(c,1.);
    }`);
  // Source alpha scales what is already on screen: a faint darkening of the
  // corners costs nothing extra. A screen blend keeps white walls from clipping.
  const lay=pass({tNear:{value:null},tWide:{value:null},uGain:{value:0},uRim:{value:0}},`
    uniform sampler2D tNear,tWide;uniform float uGain,uRim;
    void main(){
      vec3 c=((texture2D(tNear,vUv).rgb+texture2D(tWide,vUv).rgb)*.55)*uGain;
      vec2 p=vUv-.5;
      float keep=1.-uRim*smoothstep(.16,.52,dot(p,p));
      gl_FragColor=vec4(c,keep*(1.-max(c.r,max(c.g,c.b))));
    }`,{transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,
      blendSrc:THREE.OneFactor,blendDst:THREE.SrcAlphaFactor});
  const target=()=>new THREE.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false});
  const quarter=target(),nearA=target(),nearB=target(),wideA=target(),wideB=target();
  let picture=null,w=0,h=0,gain=0,room=0,slow=0,frames=0,resting=false;
  function fit(){
    if(picture&&w===canvas.width&&h===canvas.height)return;
    w=canvas.width;h=canvas.height;
    picture?.dispose();
    picture=new THREE.DataTexture(null,w,h,format);
    picture.minFilter=picture.magFilter=THREE.LinearFilter;
    picture.unpackAlignment=1;
    picture.needsUpdate=true;
    const part=(t,n)=>t.setSize(Math.max(1,Math.round(w/n)),Math.max(1,Math.round(h/n)));
    part(quarter,4);part(nearA,8);part(nearB,8);part(wideA,20);part(wideB,20);
  }
  function run(mat,out){
    quad.material=mat;
    renderer.setRenderTarget(out);
    renderer.render(stage,lens);
  }
  function soften(from,a,b){
    blur.uniforms.tPic.value=from.texture;
    blur.uniforms.uStep.value.set(1/a.width,0);run(blur,a);
    blur.uniforms.tPic.value=a.texture;
    blur.uniforms.uStep.value.set(0,1/a.height);run(blur,b);
  }
  // A phone that cannot keep a steady pace gets its frames back for good.
  // Deliberate 30 fps saving is not a sign of trouble.
  function pace(dt){
    if(resting||!state.started||islandPower.limited||document.hidden)return;
    slow+=dt>1/42?1:0;
    if(++frames<240)return;
    if(slow>150)resting=true;
    slow=frames=0;
  }
  function draw(dt){
    pace(dt);
    const want=highQuality&&vOn.value&&!resting&&!graphicsPaused;
    gain+=((want?1:0)-gain)*Math.min(1,dt*3);
    room+=((state.inHouse?1:0)-room)*Math.min(1,dt*4);
    if(!want&&gain<.02){gain=0;return}
    if(!canvas.width||!canvas.height)return;
    fit();
    renderer.state.activeTexture(gl.TEXTURE0);
    renderer.setRenderTarget(null);
    if(!renderer.properties.get(picture).__webglTexture||picture.version!==renderer.properties.get(picture).__version)
      renderer.initTexture(picture);
    renderer.state.bindTexture(gl.TEXTURE_2D,renderer.properties.get(picture).__webglTexture);
    gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
    const night=oceanUniforms.uNightMix.value,clear=renderer.autoClear;
    bright.uniforms.tPic.value=picture;
    bright.uniforms.uStep.value.set(1/w,1/h);
    bright.uniforms.uKnee.value=.80-.26*night*(1-room);
    lay.uniforms.uGain.value=gain*(.34+.34*night)*(1-.6*room);
    lay.uniforms.uRim.value=gain*.15;
    renderer.autoClear=false;
    try{
      run(bright,quarter);
      soften(quarter,nearA,nearB);
      soften(nearB,wideA,wideB);
      lay.uniforms.tNear.value=nearB.texture;
      lay.uniforms.tWide.value=wideB.texture;
      run(lay,null);
    }finally{renderer.setRenderTarget(null);renderer.autoClear=clear}
  }
  return {draw,get on(){return gain>0}};
})();
