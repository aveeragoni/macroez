'use strict';
/* Bogkeeper: light, sky, and the camera lens (contact shadows, depth of field, bloom, film tone). */
const SKY={sun:new THREE.Vector3(.3,.8,-.5),elev:50,day:1,cloud:.2,top:new THREE.Color(),hor:new THREE.Color(),sunC:new THREE.Color(),gnd:new THREE.Color(),lamp:0,expo:1};
const SKY_GLSL=`
uniform vec3 uSun,uTop,uHor,uSunC,uGnd;uniform float uCloud,uT,uDay;
float sh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh(i),sh(i+vec2(1,0)),f.x),mix(sh(i+vec2(0,1)),sh(i+vec2(1,1)),f.x),f.y);}
float sf(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*sn(p);p=p*2.04+vec2(7.1,3.2);a*=.5;}return s;}
vec3 skyCol(vec3 d,bool cl){
  float h=max(d.y,0.);vec3 c=mix(uHor,uTop,pow(h,.52));
  float m=max(dot(d,uSun),0.);c+=uSunC*(pow(m,8.)*.10+pow(m,64.)*.28+pow(m,900.)*2.5)*(1.-uCloud*.85);
  if(cl&&d.y>.015){vec2 q=d.xz/(d.y+.14)*1.15+uT*.008;float n=sf(q*1.3);float k=smoothstep(.78-uCloud*.58,1.02-uCloud*.42,n);
    float lit=sf(q*1.3+uSun.xz*.16);vec3 cc=mix(uHor*1.25+uSunC*.16,(uTop+uHor)*.42,clamp(n*1.1-.30+lit*.2,0.,1.));c=mix(c,cc,k*smoothstep(.015,.16,d.y)*.94);}
  return c;}
`;
Object.assign(G,{
  init(canvas){
    const R=this.renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});
    if(!R.capabilities.isWebGL2)throw new Error('webgl2');
    R.outputColorSpace=THREE.LinearSRGBColorSpace;R.toneMapping=THREE.NoToneMapping;
    R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.info.autoReset=false;
    Bake.init();
    this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(34,1,1,6000);
    const s=this.sun=new THREE.DirectionalLight(0xffffff,3);s.castShadow=true;s.shadow.mapSize.set(4096,4096);s.shadow.bias=-.00035;s.shadow.normalBias=.012;s.shadow.radius=2.2;this.scene.add(s,s.target);
    const f=this.lampL=new THREE.SpotLight(0xfff1dc,0,0,.95,.8,0);f.castShadow=false;this.scene.add(f,f.target);
    this.envRT=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
    this.envCam=new THREE.CubeCamera(1,100,this.envRT);this.envScene=new THREE.Scene();
    const U=this.skyU={uSun:{value:SKY.sun},uTop:{value:SKY.top},uHor:{value:SKY.hor},uSunC:{value:SKY.sunC},uGnd:{value:SKY.gnd},uCloud:{value:.2},uT:{value:0},uDay:{value:1},uLamp:{value:0}};
    this.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:U,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:SKY_GLSL+`varying vec3 vD;uniform float uLamp;void main(){vec3 d=normalize(vD);vec3 c=skyCol(vec3(d.x,abs(d.y),d.z),true);
        float tree=.10+.10*sn(vec2(atan(d.x,d.z)*9.,1.))+.05*sn(vec2(atan(d.x,d.z)*31.,4.));
        vec3 tc=uHor*vec3(.16,.21,.10);c=mix(tc,c,smoothstep(tree-.02,tree+.03,d.y));
        // the greenhouse itself: white bars across the panes, a pale inner wall behind the viewer
        float az=atan(d.x,-d.z);float bar=smoothstep(.030,.018,abs(fract(az*1.91+.5)-.5)/1.91*max(.25,1.-d.y));bar=max(bar,smoothstep(.022,.012,abs(d.y-.46)));
        float back=smoothstep(-.1,.45,d.z);c=mix(c,(uHor*.30+uTop*.16)*vec3(1.,.97,.90),back*.78);c=mix(c,uHor*.42,bar*(1.-back*.6)*.85);
        vec3 g=uGnd*(.75+.5*sn(d.xz*9./max(.12,-d.y)));c=mix(c,g,smoothstep(.02,-.05,d.y));
        float lp=smoothstep(.90,.97,d.y)*uLamp;c+=vec3(1.,.93,.82)*lp*5.+uLamp*vec3(.05,.045,.038);
        c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.60);gl_FragColor=vec4(c*vec3(1.05,1.,.94)*1.45,1.);}`})));
    this.pm=new THREE.PMREMGenerator(R);this.pm.compileCubemapShader();
    DEW_U.uEnv.value=this.envRT.texture;
    Post.init();
  },
  /* sun height and cloud decide every colour in the scene */
  setSky(elev,azim,cloud,lamp){
    const e=elev*DEG,a=azim*DEG,day=smooth(-6,12,elev),gold=gauss(4,11,elev),S=SKY;
    S.elev=elev;S.cloud=cloud;S.day=day;S.lamp=lamp;
    const el=Math.max(elev,1.5)*DEG;S.sun.set(Math.sin(a)*Math.cos(el),Math.sin(el),-Math.cos(a)*Math.cos(el)).normalize();   // -z is south, -x is east
    const night=1-day,ov=cloud*cloud;
    S.top.setRGB(lerp(.10,.17,gold),lerp(.24,.23,gold),lerp(.58,.42,gold)).multiplyScalar(day).add(new THREE.Color(.006,.010,.024).multiplyScalar(night));
    S.hor.setRGB(lerp(.62,1.05,gold),lerp(.76,.62,gold),lerp(.92,.40,gold)).multiplyScalar(day*.95).add(new THREE.Color(.012,.017,.034).multiplyScalar(night));
    const gray=new THREE.Color(.50,.54,.58).multiplyScalar(day);S.top.lerp(gray,ov*.85);S.hor.lerp(gray,ov*.6);
    const sE=smooth(-1.5,14,elev),sI=(1-.94*ov)*sE;S.sunC.setRGB(1,lerp(.48,.93,smooth(0,32,elev)),lerp(.20,.82,smooth(0,38,elev)));
    this.sun.color.copy(S.sunC);this.sun.intensity=5.2*sI;S.sunI=sI;S.sunC.multiplyScalar(2.6*sI+.002);
    if(sE<=0){this.sun.color.setRGB(.5,.62,.9);this.sun.intensity=.10}           // moonlight
    S.gnd.setRGB(.085,.066,.045).multiplyScalar(.12+day*(1-ov*.35)+lamp*.35);
    this.skyU.uCloud.value=cloud;this.skyU.uLamp.value=lamp;this.lampL.intensity=lamp*1.7;
    S.expo=lerp(1.9,1.34,day)*lerp(1,1.36,ov*day)*lerp(1,.82,lamp*night);
    GLOW_U.uGn.value=night;DEW_U.uSun.value.copy(S.sun);DEW_U.uSunC.value.copy(S.sunC);DEW_U.uAmb.value.copy(S.top).lerp(S.hor,.6).multiplyScalar(1.1);
  },
  bakeEnv(){
    const R=this.renderer,o=R.getRenderTarget(),sh=R.shadowMap.needsUpdate;this.envCam.update(R,this.envScene);R.setRenderTarget(o);
    const n=this.pm.fromCubemap(this.envRT.texture,this.pmRT||null);this.pmRT=n;this.scene.environment=n.texture;R.shadowMap.needsUpdate=sh;
  },
  fitShadow(c,r){const s=this.sun,cam=s.shadow.camera,d=r*3+60+(Homes.at?420:0);   // in a room, walls and ceilings well away from the plant still have to throw their shade
    s.position.set(c.x+SKY.sun.x*d,c.y+SKY.sun.y*d,c.z+SKY.sun.z*d);s.target.position.copy(c);s.target.updateMatrixWorld();
    if(cam.right!==r||this._sd!==d){cam.left=cam.bottom=-r;cam.right=cam.top=r;cam.near=1;cam.far=d*2;this._sd=d;cam.updateProjectionMatrix()}
    const tx=2*r/s.shadow.mapSize.x;s.shadow.normalBias=tx*1.6;s.shadow.bias=-.0004*(r*3+60)/d;}
});
const FS_V='out vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
const Post={
  on:true,q:1,ao:true,dof:true,scale:1,focus:40,dead:.05,ap:10,dim:0,
  init(){
    this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new THREE.Scene();this.m=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.m.frustumCulled=false;this.sc.add(this.m);
    const mk=(u,f)=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:u,vertexShader:FS_V,fragmentShader:'in vec2 vU;out vec4 O;uniform vec2 uR;\n'+f,depthTest:false,depthWrite:false}),v=x=>({value:x}),R=()=>v(new THREE.Vector2());
    const lin='uniform sampler2D tD;uniform vec2 uN;float lz(vec2 u){float d=texture(tD,u).r;return uN.x*uN.y/(uN.y-d*(uN.y-uN.x));}\n';
    this.mAO=mk({tD:v(null),uN:R(),uR:R(),uP:R(),uRad:v(1),uF:v(0)},lin+`uniform vec2 uP;uniform float uRad,uF;
      vec3 vp(vec2 u){float z=lz(u);return vec3((u*2.-1.)*uP*z,-z);}
      void main(){vec3 p=vp(vU);if(-p.z>uN.y*.5){O=vec4(1.);return;}vec2 e=uR;vec3 r=vp(vU+vec2(e.x,0.)),l=vp(vU-vec2(e.x,0.)),t=vp(vU+vec2(0.,e.y)),b=vp(vU-vec2(0.,e.y));
      vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(b.z-p.z)?t-p:p-b;vec3 n=normalize(cross(dx,dy));
      float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))+uF)*6.283;float rd=uRad,sc=min(rd/(-p.z*uP.y)*.5,.12);float o=0.;
      for(int i=0;i<12;i++){float f=(float(i)+.5)/12.;float an=a+float(i)*2.39996;vec2 q=vU+vec2(cos(an)*uP.y/uP.x,sin(an))*sqrt(f)*sc;vec3 d=vp(q)-p;float L=length(d);o+=max(0.,dot(n,d)/L-.10)*smoothstep(rd*1.6,rd*.2,L);}
      O=vec4(clamp(1.-o/12.*2.3,0.,1.));}`);
    this.mBl=mk({tA:v(null),tD:v(null),uN:R(),uR:R()},lin+`uniform sampler2D tA;void main(){float z=lz(vU),s=0.,w=0.;for(int j=-2;j<2;j++)for(int i=-2;i<2;i++){vec2 q=vU+(vec2(i,j)+.5)*uR;float k=max(.001,1.-abs(lz(q)-z)/(z*.03));s+=texture(tA,q).r*k;w+=k;}O=vec4(s/w);}`);
    const coc='uniform float uF,uA,uDz,uMx;float coc(float z){float c=(z-uF)/z;float a=max(0.,abs(c)-uDz);return clamp(sign(c)*a*uA,-uMx,uMx);}\n';
    this.mDn=mk({tC:v(null),tD:v(null),tA:v(null),uN:R(),uR:R(),uF:v(1),uA:v(1),uDz:v(0),uMx:v(10)},lin+coc+`uniform sampler2D tC,tA;void main(){vec3 c=vec3(0.);float k=0.,near=1e9;for(int i=0;i<4;i++){vec2 q=vU+(vec2(i&1,i>>1)-.5)*uR;vec3 s=min(texture(tC,q).rgb,vec3(60.));float w=1./(1.+dot(s,vec3(.15)));c+=s*w;k+=w;near=min(near,lz(q));}O=vec4(c/k*texture(tA,vU).r,coc(near));}`);
    this.mDo=mk({tC:v(null),uR:R(),uMx:v(10),uS:v(0)},`uniform sampler2D tC;uniform float uMx,uS;void main(){vec4 c0=texture(tC,vU);float cc=abs(c0.a);vec3 s=c0.rgb;float w=1.,nr=0.;const int N=44;
      float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
      for(int i=0;i<N;i++){float r=sqrt((float(i)+.5)/float(N))*uMx;float a=float(i)*2.39996+j*.35;vec4 t=texture(tC,vU+vec2(cos(a),sin(a))*r*uR);float tc=abs(t.a);if(t.a>c0.a)tc=min(tc,cc*1.6);float k=smoothstep(r-1.2,r+1.2,tc);s+=mix(s/w,t.rgb,k);w+=1.;if(t.a<-.6)nr+=k;}
      O=vec4(s/w,clamp(nr/float(N)*2.4,0.,1.));}`);
    this.mB0=mk({tC:v(null),uR:R(),uK:v(0)},`uniform sampler2D tC;uniform float uK;void main(){vec3 s=vec3(0.);float w=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 c=texture(tC,vU+vec2(i,j)*uR).rgb;if(uK>.5){c=min(c,vec3(40.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(.9,2.6,l);}float k=uK>.5?1./(1.+dot(c,vec3(.33))):1.;s+=c*k;w+=k;}O=vec4(s/w,1.);}`);
    this.mB1=mk({tC:v(null),tP:v(null),uR:R(),uW:v(.8)},`uniform sampler2D tC,tP;uniform float uW;void main(){vec3 s=vec3(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)s+=texture(tP,vU+vec2(i,j)*uR).rgb*(i==0?2.:1.)*(j==0?2.:1.);O=vec4(texture(tC,vU).rgb+s/16.*uW,1.);}`);
    this.mF=mk({tS:v(null),uSh:v(0),tC:v(null),tD:v(null),tA:v(null),tB:v(null),tG:v(null),uN:R(),uR:R(),uF:v(1),uA:v(1),uDz:v(0),uMx:v(10),uE:v(1),uT:v(0),uDf:v(1),uG:v(.045),uDim:v(0)},lin+coc+`uniform sampler2D tC,tA,tB,tG,tS;uniform float uE,uT,uDf,uG,uDim,uSh;
      vec3 aces(vec3 x){mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
      void main(){vec3 c=texture(tC,vU).rgb*texture(tA,vU).r;if(uDf>.5){vec4 b=texture(tB,vU);float k=max(smoothstep(.35,1.6,abs(coc(lz(vU)))),b.a);c=mix(c,b.rgb,k);}
      c+=texture(tG,vU).rgb*uG+texture(tS,vU).rgb*uSh;vec2 q=vU-.5;c*=1.-dot(q,q)*.62;c*=uE;c=aces(c*1.12);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.98);c=pow(max(c,0.),vec3(1./2.2));
      float n=fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.9898,78.233)))*43758.5453);c+=(n-.5)*.018;c*=1.-uDim;O=vec4(c,1.);}`);
    this.mSk=mk({tC:v(null),tD:v(null),uN:R(),uS:R(),uK:v(1)},lin+`uniform sampler2D tC;uniform vec2 uS;uniform float uK;void main(){float z=lz(vU);vec3 c=min(texture(tC,vU).rgb,vec3(30.));float sky=step(uN.y*.9,z);float l=dot(c,vec3(.3,.59,.11));vec2 d=(vU-uS)*vec2(uK,1.);O=vec4(c*sky*smoothstep(.3,2.,l)*exp(-dot(d,d)*4.5),1.);}`);
    this.mSh=mk({tA:v(null),uS:R(),uDn:v(1)},`uniform sampler2D tA;uniform vec2 uS;uniform float uDn;void main(){vec2 d=(uS-vU)*uDn/40.,q=vU+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 s=vec3(0.);float w=1.;for(int i=0;i<40;i++){s+=texture(tA,q).rgb*w;w*=.965;q+=d;}O=vec4(s/40.*2.2,1.);}`);
    this.w=0;
  },
  size(w,h){
    const s=this.scale;w=Math.max(2,Math.round(w*s));h=Math.max(2,Math.round(h*s));if(w===this.w&&h===this.h&&this.ms===this.msN)return;this.w=w;this.h=h;this.msN=this.ms;
    for(const k of['rt','ra','rb','rh','rd'])if(this[k])this[k].dispose();if(this.bl)this.bl.forEach(x=>{x[0].dispose();x[1].dispose()});
    const H=THREE.HalfFloatType,o={type:H,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
    const dt=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);this.rt=new THREE.WebGLRenderTarget(w,h,{type:H,samples:this.ms===undefined?4:this.ms,depthTexture:dt});
    const hw=Math.ceil(w/2),hh=Math.ceil(h/2);this.ra=new THREE.WebGLRenderTarget(hw,hh,{depthBuffer:false});this.rb=new THREE.WebGLRenderTarget(hw,hh,{depthBuffer:false});
    this.rh=new THREE.WebGLRenderTarget(hw,hh,o);this.rd=new THREE.WebGLRenderTarget(hw,hh,o);this.bl=[];let a=hw,b=hh;
    for(let i=0;i<5;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);this.bl.push([new THREE.WebGLRenderTarget(a,b,o),new THREE.WebGLRenderTarget(a,b,o),a,b])}
    for(const k of['rs1','rs2']){if(this[k])this[k].dispose();this[k]=new THREE.WebGLRenderTarget(Math.max(2,hw>>1),Math.max(2,hh>>1),o)}
  },
  pass(m,rt){this.m.material=m;const R=G.renderer;R.setRenderTarget(rt);R.render(this.sc,this.cam)},
  render(t){
    GLOW_U.uGt.value=performance.now()/1000%6000;const R=G.renderer,c=G.camera,N=[c.near,c.far],hx=1/this.rb.width,hy=1/this.rb.height;
    R.setRenderTarget(this.rt);R.clear();R.render(G.scene,c);
    const D=this.rt.depthTexture,ty=Math.tan(c.fov*DEG/2),f=this.focus;
    const set=(m,o)=>{for(const k in o){const u=m.uniforms[k];if(u)Array.isArray(o[k])?u.value.set(...o[k]):u.value=o[k]}};
    if(this.ao){set(this.mAO,{tD:D,uN:N,uR:[hx,hy],uP:[ty*c.aspect,ty],uRad:clamp(f*.055,.35,9),uF:0});this.pass(this.mAO,this.ra);set(this.mBl,{tA:this.ra.texture,tD:D,uN:N,uR:[hx,hy]});this.pass(this.mBl,this.rb)}
    else{R.setRenderTarget(this.rb);R.setClearColor(0xffffff,1);R.clear();R.setClearColor(0,1)}
    const A=this.ap*this.h/1080,Mx=22*this.h/1080,cc={uF:f,uA:A,uDz:this.dead,uMx:Mx},df=this.dof&&this.ap>.4;
    set(this.mDn,{tC:this.rt.texture,tD:D,tA:this.rb.texture,uN:N,uR:[1/this.w,1/this.h],...cc});this.mDn.uniforms.uA.value=A/2;this.mDn.uniforms.uMx.value=Mx/2;this.pass(this.mDn,this.rh);
    if(df){set(this.mDo,{tC:this.rh.texture,uR:[hx,hy],uMx:Mx/2*1.0});this.pass(this.mDo,this.rd)}
    let src=(df?this.rd:this.rh),pw=this.rb.width,ph=this.rb.height;
    for(let i=0;i<5;i++){const b=this.bl[i];set(this.mB0,{tC:src.texture,uR:[1/pw,1/ph],uK:i?0:1});this.pass(this.mB0,b[0]);src=b[0];pw=b[2];ph=b[3]}
    let up=this.bl[4][0];for(let i=3;i>=0;i--){const b=this.bl[i],p=this.bl[i+1];set(this.mB1,{tC:b[0].texture,tP:up.texture,uR:[1/p[2],1/p[3]],uW:.85});this.pass(this.mB1,b[1]);up=b[1]}
    let sh=0;if(this.ao&&SKY.sun.y>-.02){const s=SKY.sun,P=c.position.clone().addScaledVector(s,c.far*.5).project(c),fw=c.getWorldDirection(new THREE.Vector3()).dot(s);
      sh=smooth(.15,.55,fw)*smooth(-.02,.12,s.y)*(1-.7*smooth(.35,.9,s.y))*.6;if(Math.abs(P.x)>2.2||Math.abs(P.y)>2.2)sh*=0;
      if(sh>.001){const S=[P.x*.5+.5,P.y*.5+.5];set(this.mSk,{tC:this.rt.texture,tD:D,uN:N,uS:S,uK:c.aspect});this.pass(this.mSk,this.rs1);set(this.mSh,{tA:this.rs1.texture,uS:S,uDn:1});this.pass(this.mSh,this.rs2);set(this.mSh,{tA:this.rs2.texture,uS:S,uDn:.35});this.pass(this.mSh,this.rs1)}}
    set(this.mF,{tS:this.rs1.texture,uSh:sh,tC:this.rt.texture,tD:D,tA:this.rb.texture,tB:this.rd.texture,tG:up.texture,uN:N,...cc,uE:SKY.expo,uT:(t*60|0)%997,uDf:df?1:0,uG:.05+.13*Magic.step(t),uDim:this.dim});this.pass(this.mF,null);
  }
};
