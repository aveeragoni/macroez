'use strict';
/* Bogkeeper: renderer helpers. Textures are painted on the graphics card from plant-vein maths, not from photos. */
const GLSL_LIB=`
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+17.13));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
vec2 wr(vec2 c,float per){if(per>0.)c.x=mod(c.x,per);return c;}
/* cells: x = distance to the nearest wall, y = cell id, z = distance to centre */
vec3 cells(vec2 p,float per,float jit){
  vec2 n=floor(p),f=fract(p),mg,mr;float md=8.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j);vec2 o=.5+(h2(wr(n+g,per))-.5)*jit;vec2 r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
  float c=md;md=8.;
  for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j);vec2 o=.5+(h2(wr(n+g,per))-.5)*jit;vec2 r=g+o-f;if(dot(mr-r,mr-r)>1e-5)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}
  return vec3(md,h1(wr(n+mg,per)+3.7),sqrt(c));
}
/* net veins: cells with wandering, uneven walls */
vec3 nets(vec2 p,float per){vec2 w=vec2(fbm(p*.9+3.),fbm(p*.9+21.))-.5;return cells(p+w*1.15,per,.98);}
float ln(float d,float w){return 1.-smoothstep(w*.45,w,abs(d));}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
`;
const G={};   // renderer, scene, camera, environment
const Bake={
  q:null,cam:null,
  init(){this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new THREE.Scene();this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc.add(this.q)},
  run(w,h,body,{wrapX=true,wrapY=false,srgb=false}={}){
    const R=G.renderer,rt=new THREE.WebGLRenderTarget(w,h,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,wrapS:wrapX?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping,wrapT:wrapY?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping,colorSpace:srgb?THREE.SRGBColorSpace:THREE.NoColorSpace});
    rt.texture.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
    const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,
      vertexShader:'in vec3 position;in vec2 uv;out vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'precision highp float;in vec2 vU;out vec4 O;'+GLSL_LIB+'\n'+body+'\nvoid main(){O=clamp(paint(vU),0.,1.);}'});
    this.q.material=m;const old=R.getRenderTarget();R.setRenderTarget(rt);R.render(this.sc,this.cam);R.setRenderTarget(old);m.dispose();
    return rt.texture;
  }
};

/* ---- leaf material -----------------------------------------------------
   Mask texture: R = light/dark tone, G = where red pigment forms, B = pale window or white, A = height.
   Real leaves glow when the sun is behind them, so light passes through according to thickness. */
const LEAF_PARS=`uniform float uCut;
uniform sampler2D tO,tI;uniform vec3 cA,cB,cR,cW,cD,iA,iB,iR,iW;uniform vec4 uS;uniform vec4 uT;uniform vec4 uX;uniform float uBump,uRough,uTrans,uSeed,uTwo;uniform vec2 uTx;
varying vec4 vAux;varying vec3 vObj;varying vec2 vUv2;
float lfTr,lfDead;vec3 lfCol;vec3 rawC;
uniform vec4 uMic;float lfV,lfH;
float hh(vec3 p){return fract(sin(dot(floor(p),vec3(12.99,78.23,37.7)))*43758.55);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float lfRidge(vec3 p){return 1.-abs(n3(p)*2.-1.);}
`;
/* plants that shine by themselves (magic.js). Only their own shader has this in it, so real plants cost nothing extra.
   uGl = colour, uG2 = second colour, uGk = how much the red mask, the pale mask, the ridges and the whole surface shine,
   uGm = pattern (1 stars, 2 cracks, 3 rainbow), strength, size, pulse. uGn = how dark it is outside, uGt = seconds */
const GLOW_U={uGn:{value:0},uGt:{value:0}};
const GLOW_PARS=`uniform vec3 uGl,uG2;uniform vec4 uGk,uGm;uniform float uGn,uGt;vec3 glC;
const mat3 GR=mat3(.36,.48,-.80,-.80,.60,0.,.48,.64,.60);
vec3 gh3(vec3 i){return vec3(hh(i+.5),hh(i+31.5),hh(i+67.5));}
float gfb(vec3 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*n3(p);p=GR*p*2.03+7.1;a*=.5;}return s/.875;}
float gstar(vec3 p,float r){vec3 i=floor(p),f=p-i;vec3 c=.22+.56*gh3(i);float on=step(.38,hh(i+11.5)),sz=r*(.40+.9*hh(i+91.5)),d=length(f-c);return on*(smoothstep(sz,sz*.25,d)*1.8+.16*smoothstep(sz*3.,0.,d))*(.60+.40*sin(uGt*(.8+2.2*hh(i+5.5))+40.*hh(i+17.5)));}
float gvor(vec3 p){vec3 i=floor(p),f=p-i;float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z);float d=length(g+.12+.76*gh3(i+g)-f);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}
vec3 ghue(float h){return .5+.5*cos(6.2832*(h+vec3(0.,.333,.667)));}
`;
const GLOW_FS=`{vec3 gq=GR*vObj+uSeed*3.7;float lv=1.-lfDead,gv=.55+.9*n3(gq*1.1);glC=uGl*gv*(uGk.x*mk.g+uGk.y*mk.b+uGk.z*smoothstep(.50,.95,mk.a)+uGk.w);
  if(uGm.x>2.5){vec3 rb=ghue(vObj.y*uGm.z+.30*gfb(gq*.45)+.10*sin(vObj.x*.6)-uGt*.02);rb=mix(rb*rb*(1.25-.5*rb),vec3(1.),.10+.14*mk.b);rb*=1.-.55*mk.g;vec3 bc=rb*(.42+.36*mk.r);diffuseColor.rgb=mix(diffuseColor.rgb,bc*mix(.42,1.,vAux.z),lv*.96);lfCol=mix(lfCol,rb,lv);glC=rb*(uGk.x*mk.g+uGk.w);}
  else if(uGm.x>1.5){vec3 q=gq*uGm.z+.35*vec3(n3(gq*2.3),n3(gq*2.3+9.),n3(gq*2.3+17.));float r=gvor(q),fl=.55+.75*n3(gq*.8-vec3(0.,uGt*.30,0.));
    glC+=(uG2*smoothstep(.20,.0,r)*.40+uGl*smoothstep(.075,.015,r)*1.9)*fl;diffuseColor.rgb*=1.-.6*smoothstep(.16,.03,r);}
  else if(uGm.x>.5){float cl=gfb(gq*.55*uGm.z*.4+vec3(uGt*.02,0.,uGt*.013));cl=smoothstep(.44,.74,cl);vec3 bl=vec3(uG2.r*.12,uG2.g*2.2+.02,uG2.b);
    glC+=mix(uG2,bl,smoothstep(.35,.65,gfb(gq*.45+20.)))*cl*.30+uGl*(gstar(gq*uGm.z,.14)+gstar(GR*gq*uGm.z*2.1+13.,.17)*.55);}
  glC*=lv*uGm.y*(1.-uGm.w+uGm.w*sin(uGt*1.3+uSeed*7.)*.9)*mix(.45,1.,uGn);}
`;
/* uS = dead, red, young, wet ; uT = pale(chlorosis), mould, select, dry ; uX = flush, deadDark, gloss, veinDark */
/* the walls of the building a plant is in, for leaves that grow into the glass: they press flat against it instead of going through.
   uGHa = x0, x1, z0, z1; uGHb = eave, ridge, shape of the roof (see houseOf in world.js). Every plant gets its own building's (view.js) */
const NOBOX=[new THREE.Vector4(-1e4,1e4,-1e4,1e4),new THREE.Vector4(1e4,1e4,0,0)];
const WALL_GLSL=`uniform vec4 uBend;uniform float uWall,uFlo;uniform vec4 uGHa,uGHb;float wsoft(float d,float k){return d>k?d:k*exp((d-k)/k);}
float roofAt(float z){float m=.5*(uGHa.z+uGHa.w),h=.5*(uGHa.w-uGHa.z);return uGHb.z>1.5?uGHb.y*sqrt(max(0.,1.-(z-m)*(z-m)/(h*h))):uGHb.z>.5?uGHb.y-(uGHb.y-uGHb.x)*abs(z-m)/h:uGHb.x+(z-uGHa.z)/(uGHa.w-uGHa.z)*(uGHb.y-uGHb.x);}`;
const WALL_VS=`
#ifndef USE_INSTANCING
if(uFlo>-9e4){vec3 wq=(modelMatrix*vec4(transformed,1.)).xyz;float fd=wq.y-uFlo,fw=smoothstep(.6,2.4,length(position));if(fd<.5&&fw>0.){wq.y+=(wsoft(fd,.5)-fd)*fw;transformed=(inverse(modelMatrix)*vec4(wq,1.)).xyz;}}
if(uBend.w>.01)transformed+=uBend.xyz*pow(clamp(length(position)/uBend.w,0.,1.),1.7);
if(uWall>.5){vec3 wp=(modelMatrix*vec4(transformed,1.)).xyz,w0=wp;
  if(uWall<1.5){float z0=uGHa.z,z1=uGHa.w;if(uGHb.z>1.5){float q=.5*(z1-z0)*sqrt(max(.04,1.-pow(clamp(wp.y/uGHb.y,0.,.98),2.))),m=.5*(z0+z1);z0=m-q;z1=m+q;}wp.z=z0+1.5+wsoft(wp.z-z0-1.5,4.);wp.z=z1-1.5-wsoft(z1-1.5-wp.z,4.);wp.x=uGHa.x+1.5+wsoft(wp.x-uGHa.x-1.5,4.);wp.x=uGHa.y-1.5-wsoft(uGHa.y-1.5-wp.x,4.);
    float ry=roofAt(wp.z)-2.;wp.y=ry-wsoft(ry-wp.y,5.);}
  else{float ry=roofAt(wp.z)+2.;wp.y=ry+wsoft(wp.y-ry,3.);}
  if(distance(wp,w0)>.0005)transformed=(inverse(modelMatrix)*vec4(wp,1.)).xyz;}
#endif
`;
function leafMaterial(o){
  const gs=o.glass;if(gs)o={...o,coat:0,metal:0};
  const u={tO:{value:o.tO},tI:{value:o.tI||o.tO},uTx:{value:new THREE.Vector2(1/(o.tw||512),1/(o.th||1024))},
    uS:{value:new THREE.Vector4(0,1,0,0)},uT:{value:new THREE.Vector4(0,0,0,0)},uX:{value:new THREE.Vector4(o.flush||0,o.deadDark||0,o.gloss||0,0)},
    uBump:{value:o.bump===undefined?1:o.bump},uRough:{value:o.rough||.5},uTrans:{value:o.trans===undefined?.9:o.trans},uSeed:{value:0},uM:{value:1},uTwo:{value:o.tI?1:0},uWall:{value:0},uFlo:{value:-1e5},uCut:{value:0},uBend:{value:new THREE.Vector4(0,0,0,0)},uGHa:{value:NOBOX[0]},uGHb:{value:NOBOX[1]},uMic:{value:new THREE.Vector4(o.mv===undefined?.6:o.mv,o.mc===undefined?.7:o.mc,o.ms||1,o.mm===undefined?.6:o.mm)}};
  const C=(k,d)=>u[k]={value:new THREE.Color(o[k]||d)};
  C('cA','#9fb83c');C('cB','#4f7a22');C('cR','#7d1226');C('cW','#f4f5e6');C('cD','#6b4a2a');
  u.iA={value:new THREE.Color(o.iA||o.cA||'#9fb83c')};u.iB={value:new THREE.Color(o.iB||o.cB||'#4f7a22')};u.iR={value:new THREE.Color(o.iR||o.cR||'#7d1226')};u.iW={value:new THREE.Color(o.iW||o.cW||'#f4f5e6')};
  const m=new (o.coat?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial)({color:0xffffff,roughness:.5,metalness:0,side:o.side===undefined?THREE.DoubleSide:o.side,envMapIntensity:o.env||1});
  if(o.coat){m.clearcoat=o.coat;m.clearcoatRoughness=.14}
  const gl=o.glow;if(o.metal)m.metalness=o.metal;
  if(gl){const V=(a)=>new THREE.Vector4(...a);Object.assign(u,GLOW_U,{uGl:{value:new THREE.Color(gl.c)},uG2:{value:new THREE.Color(gl.c2||gl.c)},uGk:{value:V(gl.k)},uGm:{value:V([{star:1,crack:2,rain:3}[gl.m]||0,gl.s||1,gl.z||1,gl.p||0])}})}
  m.u=u;m.shadowSide=THREE.DoubleSide;if(gs)Glass.mat(m,u);
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aux;attribute vec3 p0;attribute vec3 n0;uniform float uM;varying vec4 vAux;varying vec3 vObj;varying vec2 vUv2;'+WALL_GLSL).replace('#include <beginnormal_vertex>','vec3 objectNormal=uM<1.?mix(n0,normal,uM):normal;').replace('#include <begin_vertex>','#include <begin_vertex>\nif(uM<1.)transformed=mix(p0,position,uM);vAux=aux;vObj=transformed;vUv2=uv;'+WALL_VS);
    let L=THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );rawC=directLight.color;')
      .replace(/RE_Direct\( directLight,[^;]*;/g,t=>t+`{float bk=saturate(-dot(geometryNormal,directLight.direction));float wp=saturate(.5-.5*dot(geometryNormal,directLight.direction));
        reflectedLight.directDiffuse+=(directLight.color*bk*.8+rawC*wp*.10)*lfTr*lfCol*RECIPROCAL_PI*PI*.55;}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+LEAF_PARS)
    .replace('#include <map_fragment>',`
      if(uCut>0.&&length(vObj)>uCut)discard;bool ins=uTwo>.5&&!gl_FrontFacing;
      vec4 mk=ins?texture2D(tI,vUv2):texture2D(tO,vUv2);
      vec3 a0=ins?iA:cA,b0=ins?iB:cB,w0=ins?iW:cW,r0=ins?iR:cR;
      vec3 c0=mix(b0,a0,mk.r);
      c0=mix(c0,w0,mk.b);
      float rp=clamp(mk.g*clamp(uS.y*1.35,0.,1.25)+vAux.w*uS.y+uX.x*uS.y*uS.y*(.65+.5*n3(vObj*.6+uSeed)),0.,1.);
      c0=mix(c0,r0*mix(1.,.8+.4*mk.r,.6),rp);
      c0=mix(c0,mix(vec3(.70,.74,.34),a0,.35),uS.z*.55);
      c0=mix(c0,vec3(.80,.78,.36),uT.x*(.6+.25*mk.r));
      float nn=n3(vObj*vec3(1.7)+uSeed)*.6+n3(vObj*5.+uSeed)*.4;
      float dd=uS.x*1.45-(1.-vAux.x)-.14+(nn-.5)*.34;
      float sn=smoothstep(.0,.05,uS.x),dk=smoothstep(0.,.10,dd)*sn,ye=smoothstep(-.18,.02,dd)*(1.-dk)*sn;
      c0=mix(c0,vec3(.62,.50,.13),ye*.8);
      vec3 dc=mix(cD*(1.15-.45*nn)*(.75+.5*mk.r),vec3(.022,.018,.016)*(1.+nn),uX.y);
      c0=mix(c0,dc,dk);
      float mo=uT.y*smoothstep(.42,.62,n3(vObj*2.6+uSeed+9.)*.7+n3(vObj*23.)*.3);
      c0=mix(c0,vec3(.55,.56,.53)*(.75+.5*n3(vObj*40.)),mo);
      {vec3 mp=vObj*uMic.z+uSeed*7.3;float fw=length(fwidth(mp));
       float vA=pow(lfRidge(mp*2.6),7.)*(1.-smoothstep(.03,.09,fw)),vB=pow(lfRidge(mp*6.3+3.7),9.)*(1.-smoothstep(.012,.035,fw));
       lfV=(vA+.6*vB)*uMic.x;float cu=(n3(mp*31.)*.6+n3(mp*71.)*.4)*(1.-smoothstep(.005,.016,fw))*uMic.y;
       lfH=lfV*.012+cu*.0022;
       float mt=n3(mp*.7+11.)*.65+n3(mp*2.3+5.)*.35;c0*=1.+(mt-.5)*.20*uMic.w;
       c0=mix(c0,c0*vec3(1.07,1.09,.84),lfV*.30*(1.-rp*.6));}
      lfDead=max(dk,mo);c0*=mix(.42,1.,vAux.z);
      lfTr=uTrans*(1.+mk.b*.9)*(1.-.75*dk)*(1.-mo);
      lfCol=pow(max(c0,vec3(0.)),vec3(.86))*mix(vec3(1.06,1.08,.72),vec3(1.12,.82,.7),rp);
      lfTr*=1.+.30*lfV;lfCol=mix(lfCol,lfCol*vec3(1.10,1.10,.70),lfV*.55);
      diffuseColor.rgb=c0+uT.z*vec3(.05,.07,.02);`)
    .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(uRough,.92,lfDead);roughnessFactor=mix(roughnessFactor,roughnessFactor*.35,uS.w*(1.-lfDead));roughnessFactor=clamp(roughnessFactor+(mk.r-.5)*.12,.05,1.);roughnessFactor=clamp(roughnessFactor*(.80+.40*n3(vObj*uMic.z*7.+uSeed))+lfV*.07,.05,1.);`)
    .replace('#include <normal_fragment_maps>',`{
      vec2 e=uTx*1.5;
      #define HH(q) (ins?texture2D(tI,q).a:texture2D(tO,q).a)
      float hx=HH(vUv2+vec2(e.x,0.))-HH(vUv2-vec2(e.x,0.)),hy=HH(vUv2+vec2(0.,e.y))-HH(vUv2-vec2(0.,e.y));
      vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vUv2),s1=dFdy(vUv2);
      vec3 q1p=cross(q1,normal),q0p=cross(normal,q0);
      vec3 TT=q1p*s0.x+q0p*s1.x,BB=q1p*s0.y+q0p*s1.y;float dt=max(dot(TT,TT),dot(BB,BB));float sc=dt==0.?0.:inversesqrt(dt);
      float sg=gl_FrontFacing?1.:-1.;
      normal=normalize(normal-(TT*sc*hx+BB*sc*hy)*uBump*2.2*sg*mix(1.,1.6,lfDead));
      float hx2=dFdx(lfH),hy2=dFdy(lfH);vec3 r1=cross(q1,normal),r2=cross(normal,q0);float de=dot(q0,r1)*faceDirection;
      normal=normalize(abs(de)*normal-sign(de)*(hx2*r1+hy2*r2)*(.5+.5*min(uBump,1.5))*(1.+lfDead));}`)
    .replace('#include <lights_fragment_begin>','rawC=vec3(0.);\n'+L)
    .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
      #if defined(USE_ENVMAP)
      irradiance+=getIBLIrradiance(-geometryNormal)*lfTr*.42*lfCol/max(diffuseColor.rgb,vec3(.06));
      #endif`)
    .replace('#include <opaque_fragment>','outgoingLight*=mix(.55,1.,vAux.z);\n#include <opaque_fragment>');
    if(gl)s.fragmentShader=s.fragmentShader.replace(LEAF_PARS,LEAF_PARS+GLOW_PARS).replace('diffuseColor.rgb=c0+uT.z*vec3(.05,.07,.02);','diffuseColor.rgb=c0+uT.z*vec3(.05,.07,.02);\n'+GLOW_FS)
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*(1.-lfDead);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=glC;');
    if(gs)Glass.shade(s);
  };
  m.customProgramCacheKey=()=>(gs?'glass':'')+(gl?'glow':'leaf')+(o.coat?1:0)+(o.side===undefined?2:o.side);
  return m;
}

/* ---- dew: every drop is traced as a small ball lens, so it shows the greenhouse upside down ---- */
const DEW_U={uEnv:{value:null},uSun:{value:new THREE.Vector3(0,1,0)},uSunC:{value:new THREE.Color(1,1,1)},uLit:{value:1},uAmb:{value:new THREE.Color(.5,.5,.5)}};
function dewMaterial(o={}){
  const u={...DEW_U,uGl:{value:new THREE.Color(o.gland||'#8c0d1e')},uRg:{value:o.rg===undefined?.46:o.rg},uFade:{value:1},uLeaf:{value:new THREE.Color(o.leaf||'#f1e9d8')},uGw:{value:new THREE.Color(o.glow||0)},uGn:GLOW_U.uGn};
  const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,vertexShader:`varying vec3 vN,vW;
    void main(){vec4 p=vec4(position,1.);vec3 n=normal;
    #ifdef USE_INSTANCING
    p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
    #endif
    vN=normalize(mat3(modelMatrix)*n);p=modelMatrix*p;vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 vN,vW;uniform samplerCube uEnv;uniform vec3 uSun,uSunC,uGl;uniform vec3 uLeaf,uAmb;uniform float uRg,uLit,uFade,uGn;uniform vec3 uGw;
    void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float nv=clamp(dot(N,V),0.,1.);
      vec3 r=refract(-V,N,1./1.33);float l=-2.*dot(N,r);vec3 N2=normalize(N+r*l);vec3 ex=refract(r,-N2,1.33);if(dot(ex,ex)<.01)ex=r;
      vec3 c=textureCube(uEnv,ex).rgb*.96;vec3 lf=uLeaf*(uAmb*1.1+uSunC*(.30+.25*max(0.,uSun.y)));c=mix(c,lf*(.45+.55*smoothstep(-1.,.1,ex.y)),smoothstep(.12,-.30,ex.y)*.55);float al=.50;
      float b=dot(N,r),q=b*b-(1.-uRg*uRg);
      if(q>0.&&uRg>.02){vec3 g=normalize(N+r*(-b-sqrt(q)));float li=.35+.65*max(0.,dot(g,uSun));vec3 gc=uGl*(uAmb*1.2+uSunC*li*.62)+pow(max(0.,dot(reflect(r,g),uSun)),30.)*uSunC*.15;c=mix(c,gc,smoothstep(0.,.10,q)*.93);al=mix(al,1.,smoothstep(0.,.10,q));}
      else c=mix(c,c*(uGl*.6+.55),.25);
      float F=.02+.98*pow(1.-nv,5.);vec3 R=reflect(-V,N);
      c=mix(c,textureCube(uEnv,R).rgb,F);al=mix(al,1.,F);
      vec3 hl=uSunC*(pow(max(0.,dot(R,uSun)),900.)*34.+pow(max(0.,dot(-N2,-uSun)),60.)*pow(max(0.,dot(ex,uSun)),24.)*2.2);c+=hl;al=clamp(al+dot(hl,vec3(.4)),0.,1.);if(uGw.r+uGw.g+uGw.b>0.){c=mix(c,uGw*(.25+1.5*nv*nv)*mix(.9,1.5,uGn),.86);al=max(al,.92);}
      gl_FragColor=vec4(c,al);}`});
  m.u=u;return m;
}
/* glandular hairs. gs: the glass ones, for glass plants */
function hairMaterial(gs){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:gs?.06:.35,envMapIntensity:1});if(gs){m.transparent=true;m.opacity=.34}
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace(/RE_Direct\( directLight,[^;]*;/g,t=>t+'reflectedLight.directDiffuse+=directLight.color*(.35+.35*saturate(-dot(geometryNormal,directLight.direction)))*diffuseColor.rgb*.8;'));if(gs)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.98,1.),.72);')};
  m.customProgramCacheKey=()=>gs?'hairG':'hair';return m;
}
