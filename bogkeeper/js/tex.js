'use strict';
/* Bogkeeper: surfaces from real photos (Poly Haven, CC0), with real depth.
   Each set is three pictures in img/tex: <name>_c (colour), <name>_n (the surface's tilt, a normal map) and <name>_a (R crevice shading,
   G roughness, B height). The height sinks the gaps between bricks, pebbles and planks into the surface as you look across it
   (parallax occlusion), and the sun throws small shadows into them. The picture is laid on by position in the world, so a brick is
   the same real size on every wall, whatever the shape it is on. Until the photos have arrived a surface shows their average colour. */
/* name: [cm of the real thing one picture covers, average colour] */
const TEXSET={forest:[200,'#908759'],mud:[210,'#645333'],sand:[150,'#916e4c'],rock:[230,'#826850'],mossrock:[190,'#6c6a56'],bark:[105,'#5e553f'],
  pinebark:[100,'#665240'],planks:[110,'#5f4b39'],brick:[108,'#8e6650'],pebbles:[80,'#7f7569'],concrete:[210,'#555654'],plaster:[200,'#8d877a'],
  woodfloor:[100,'#7f5f42'],marble:[190,'#b19c79'],lawn:[170,'#97835a'],trail:[220,'#92806a']};
/* uTq: 1 full depth and shadows, .5 fewer steps, 0 none (Low picture setting). uTWet: how wet everything outdoors is, from rain */
const TEX_U={uTq:{value:1},uTSun:{value:new THREE.Vector3(0,1,0)},uTWet:{value:0}};
const TEX_MODE={top:0,box:1,tri:2,uv:3,obj:4};
const TEX_PARS=`uniform sampler2D tTc,tTn,tTa;uniform vec4 uTx,uTy;uniform vec3 uTm,uTint;uniform float uTon,uTq,uTWet,uTwk,uTon2,uTk;uniform vec3 uTSun;uniform sampler2D tTc2,tTn2,tTa2;uniform vec4 uTv;uniform vec3 uTv2;
varying vec3 vTW;varying vec3 vTN;varying vec2 vTU;
float texSh=1.,texAO=1.,texR=1.;vec3 texNW;
float tHash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float tNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(tHash(i),tHash(i+vec2(1,0)),f.x),mix(tHash(i+vec2(0,1)),tHash(i+vec2(1,1)),f.x),f.y);}
float tFbm(vec2 p){return tNoise(p)*.5+tNoise(p*2.03+7.1)*.3+tNoise(p*4.1+3.3)*.2;}
vec3 tUnpack(vec3 n){n=n*2.-1.;n.xy*=uTy.z;return normalize(n);}
/* parallax occlusion: walk down into the height picture along the view ray until it goes under the surface */
vec2 tPom(vec2 uv,vec3 vt,float dep,int N,vec2 gx,vec2 gy,out float hd){
  hd=0.;if(N<2||vt.z<.04||dep<=0.)return uv;
  float ls=1./float(N);vec2 dl=vt.xy/max(vt.z,.12)*dep*ls;
  vec2 u=uv,pu=uv;float d=0.,pd=0.,h=1.-textureGrad(tTa,u,gx,gy).b,ph=h;
  for(int i=0;i<40;i++){if(i>=N||d>=h)break;pu=u;pd=d;ph=h;u-=dl;d+=ls;h=1.-textureGrad(tTa,u,gx,gy).b;}
  float a=h-d,b=ph-pd,w=clamp(a/(a-b+1e-5),0.,1.);hd=mix(d,pd,w);return mix(u,pu,w);}
/* from that point, look towards the sun: anything higher on the way throws a soft shadow */
float tShade(vec2 u,float hd,vec3 lt,float dep,vec2 gx,vec2 gy){
  if(lt.z<=.02||hd<.004)return 1.;const int M=10;float ls=hd/float(M);vec2 st=lt.xy/max(lt.z,.15)*dep*ls;float d=hd,s=0.;
  for(int i=1;i<=M;i++){u+=st;d-=ls;float h=1.-textureGrad(tTa,u,gx,gy).b;s=max(s,(d-h)*(1.-float(i)/float(M+1)));}
  return 1.-smoothstep(0.,.06,s)*.88;}
`;
/* everything is worked out in one place, before the light: colour, roughness, crevice shading, the tilted surface and the little shadows */
const TEX_FS=`{
  vec3 tN=normalize(vTN);
  #ifdef DOUBLE_SIDED
  tN*=gl_FrontFacing?1.:-1.;
  #endif
  texNW=tN;vec3 tc=uTm;vec4 ta=vec4(1.,1.,.5,1.);float md=uTx.z;
  if(uTon>.5){
    vec3 P=vTW*uTx.x;float cr=cos(uTy.w),sr=sin(uTy.w);mat2 rot=mat2(cr,sr,-sr,cr);
    if(md<1.5||md>2.5&&md<3.5){
      /* one picture, laid along a plane: the ground (top), the side a box face looks to (box), or the model's own uv (uv) */
      vec3 T,B,A=abs(tN);vec2 uv;
      if(md>2.5){uv=vTU*uTx.x;vec3 q1=dFdx(vTW),q2=dFdy(vTW);vec2 s1=dFdx(uv),s2=dFdy(uv);vec3 c1=cross(q2,tN),c2=cross(tN,q1);T=c1*s1.x+c2*s2.x;B=c1*s1.y+c2*s2.y;float im=inversesqrt(max(dot(T,T),dot(B,B))+1e-12);T*=im;B*=im;}
      else if(md<.5||A.y>=max(A.x,A.z)){float s=sign(tN.y+1e-4);uv=vec2(P.x,-s*P.z);T=vec3(1.,0.,0.);B=vec3(0.,0.,-s);}
      else if(A.x>A.z){float s=sign(tN.x);uv=vec2(-s*P.z,P.y);T=vec3(0.,0.,-s);B=vec3(0.,1.,0.);}
      else{float s=sign(tN.z);uv=vec2(s*P.x,P.y);T=vec3(s,0.,0.);B=vec3(0.,1.,0.);}
      uv=rot*uv;vec3 T2=T*cr-B*sr,B2=T*sr+B*cr;T=T2;B=B2;
      if(md<2.5){T=normalize(T-tN*dot(tN,T));B=cross(tN,T)*sign(dot(cross(T,B),tN)+1e-5);}
      vec2 gx=dFdx(uv),gy=dFdy(uv);
      vec3 V=normalize(cameraPosition-vTW),vt=vec3(dot(V,T),dot(V,B),dot(V,tN));
      float dist=length(cameraPosition-vTW),far=1.-smoothstep(350.,1400.,dist),dep=uTx.y*uTx.x*far*step(.01,uTq)*step(md,2.5);
      int N=int(mix(6.,30.,uTq)*mix(.35,1.,smoothstep(.75,.2,vt.z))*far+.5);
      float hd;vec2 u=tPom(uv,vt,dep,N,gx,gy,hd);
      tc=textureGrad(tTc,u,gx,gy).rgb;ta=textureGrad(tTa,u,gx,gy);vec3 tn=tUnpack(textureGrad(tTn,u,gx,gy).rgb);
      if(uTx.w>0.){vec2 w=uv*.27+vec2(.31,.67);vec3 c2=texture(tTc,w).rgb;vec4 a2=texture(tTa,w);float m=smoothstep(.30,.75,tNoise(uv*.21+3.1))*uTx.w;
        tc=mix(tc,c2,m*.65);ta.rg=mix(ta.rg,a2.rg,m*.65);tc*=1.+(tNoise(uv*.083)-.5)*.30*uTx.w;}
      texNW=normalize(T*tn.x+B*tn.y+tN*tn.z);
      if(dep>0.&&uTq>.4){vec3 L=uTSun,lt=vec3(dot(L,T),dot(L,B),dot(L,tN));texSh=tShade(u,hd,lt,dep,gx,gy);}
      /* a second photo in patches over the first: turf or leaf litter over bare ground. Thicker far from the trail */
      if(uTv.w*uTon2>0.){vec2 wz=vTW.xz,w2=wz*uTv.x;float k=mix(uTv.w,1.1,smoothstep(700.,2100.,length(wz)));vec4 a2=texture(tTa2,w2);
        float f=tFbm(wz*.0042)*.62+tFbm(wz*.028)*.28+a2.b*.30,a=smoothstep(-.06,.06,f-mix(.78,.16,k));
        if(a>0.){vec3 n2=tUnpack(texture(tTn2,w2).rgb);tc=mix(tc,texture(tTc2,w2).rgb*uTv2*(.88+.24*tFbm(wz*.0016+7.)),a);ta.rg=mix(ta.rg,a2.rg,a);texNW=normalize(mix(texNW,T*n2.x+B*n2.y+tN*n2.z,a));texSh=mix(texSh,1.,a*.75);}}
    }else{
      /* three pictures from three sides, blended by which way the surface faces: rocks, trunks, anything round */
      vec3 bw=pow(abs(tN),vec3(5.));bw/=bw.x+bw.y+bw.z;vec3 sg=sign(tN+1e-5);
      vec2 ux=rot*vec2(P.z*sg.x,P.y),uy=rot*vec2(P.x*sg.y,P.z),uz=rot*vec2(-P.x*sg.z,P.y);
      tc=texture(tTc,ux).rgb*bw.x+texture(tTc,uy).rgb*bw.y+texture(tTc,uz).rgb*bw.z;
      ta=texture(tTa,ux)*bw.x+texture(tTa,uy)*bw.y+texture(tTa,uz)*bw.z;
      vec3 nx=tUnpack(texture(tTn,ux).rgb),ny=tUnpack(texture(tTn,uy).rgb),nz=tUnpack(texture(tTn,uz).rgb);
      nx.x*=sg.x;ny.x*=sg.y;nz.x*=-sg.z;
      nx=vec3(nx.xy+tN.zy,abs(nx.z)*tN.x);ny=vec3(ny.xy+tN.xz,abs(ny.z)*tN.y);nz=vec3(nz.xy+tN.xy,abs(nz.z)*tN.z);
      texNW=normalize(nx.zyx*bw.x+ny.xzy*bw.y+nz.xyz*bw.z);
      if(uTx.w>0.)tc*=1.+(tNoise(P.xz*.083+P.y*.05)-.5)*.30*uTx.w;
    }
  }
  /* rain darkens the dust and fills the low places with a shine */
  float wt=uTWet*uTwk;if(wt>0.){float pd=wt*smoothstep(.45,.15,ta.b)*step(.5,tN.y);tc*=1.-.42*wt;ta.g=mix(ta.g,.18,wt*.55+pd*.4);texNW=normalize(mix(texNW,tN,pd*.8));}
  tc=mix(uTm,tc,uTk);diffuseColor.rgb*=tc*uTint;texAO=mix(1.,ta.r,uTy.y);texR=ta.g*uTy.x;
}`;
const Tex={pend:0,
  sets:{},
  mean(n){return new THREE.Color(TEXSET[n][1])},
  /* a tint that makes photo n average out at plain white: the surface keeps the colour it is painted, with the photo's texture */
  unit(n,k=1){const m=this.mean(n);return new THREE.Color(k/m.r,k/m.g,k/m.b)},
  /* the tint that makes photo n as bright as linear colour c, and moves its hue part of the way (h) towards c: the photo keeps most of its real colour */
  tintFor(n,c,h=.3){const m=this.mean(n),L=x=>x[0]*.2126+x[1]*.7152+x[2]*.0722,k=L(c)/L([m.r,m.g,m.b]);return new THREE.Color(...[c[0]/m.r,c[1]/m.g,c[2]/m.b].map(x=>k+(x-k)*h))},
  url(n,k){return(window.IMGS||{})['tex/'+n+'_'+k]||'img/tex/'+n+'_'+k+'.jpg'},
  /* the three pictures of a set, loaded once. `on` is shared by every surface that uses them, so all switch over together */
  set(n){let s=this.sets[n];if(s)return s;if(!TEXSET[n])throw new Error('no texture '+n);
    const L=this.L||(this.L=new THREE.TextureLoader()),an=Math.min(8,G.renderer.capabilities.getMaxAnisotropy());let left=3;this.pend++;
    s=this.sets[n]={on:{value:0},m:{value:new THREE.Color(TEXSET[n][1])}};
    const fin=()=>{if(--left===0){this.pend--;if(!s.bad){s.on.value=1;G.shadowDirty=2}}};
    const mk=(k,srgb)=>{const t=L.load(this.url(n,k),fin,undefined,()=>{s.bad=1;fin();console.warn('texture '+n+'_'+k+' did not load')});
      t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=an;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t};
    s.c=mk('c',1);s.n=mk('n');s.a=mk('a');TEX_U.uTSun.value=SKY.sun;return s},
  /* a new surface. o: mode (top, box, tri, uv, obj), size (cm one picture covers; uv mode: repeats), depth (cm the gaps sink in),
     tint, rough (times the photo's), ao (how much of the crevice shading), nrm (how strongly the surface tilts), rot (radians),
     vary (breaks up the repeat on big floors), wet (how much rain shows), and any MeshStandardMaterial setting */
  mat(n,o={}){const{mode,size,depth,tint,rough,ao,nrm,rot,vary,wet,cover,...rest}=o;
    const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,...rest});return this.hook(m,n,o)},
  /* perlite: white volcanic glass puffed full of tiny holes */
  porous(m){const old=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(old)old.call(m,s,r);
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPo=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vPo;float prH;
float qH(vec3 p){return fract(sin(dot(floor(p),vec3(12.99,78.23,37.7)))*43758.55);}
float qN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(qH(i),qH(i+vec3(1,0,0)),f.x),mix(qH(i+vec3(0,1,0)),qH(i+vec3(1,1,0)),f.x),f.y),mix(mix(qH(i+vec3(0,0,1)),qH(i+vec3(1,0,1)),f.x),mix(qH(i+vec3(0,1,1)),qH(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <map_fragment>',`#include <map_fragment>
{float a=qN(vPo*5.3),b=qN(vPo*11.+4.);float po=smoothstep(.66,.80,a)*.7+smoothstep(.70,.86,b)*.5;
 diffuseColor.rgb*=(1.-.55*clamp(po,0.,1.))*(.92+.16*qN(vPo*2.));prH=(a*.6+b*.4)*.05-po*.04;}`)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);float hx=dFdx(prH),hy=dFdy(prH);vec3 r1=cross(q1,normal),r2=cross(normal,q0);float de=dot(q0,r1)*faceDirection;normal=normalize(abs(de)*normal-sign(de)*(hx*r1+hy*r2)*6.);}')};
    m.customProgramCacheKey=()=>'porous';m.needsUpdate=true;return m},
  /* a smooth lump: a ball with shared corners (so it shades round), dented, with a few flat chipped faces */
  lump(d,seed,amp,cuts){const g=new THREE.IcosahedronGeometry(1,d),a=g.attributes.position,K=new Map(),P=[],I=[],R=rng(seed),ph=[0,1,2,3,4,5].map(()=>R()*6.3),C=[];
    for(let i=0;i<cuts;i++){const v=new THREE.Vector3(R.n(),R.n(),R.n()).normalize();C.push([v,R.r(.55,.85)])}
    for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=Math.round(x*1e4)+','+Math.round(y*1e4)+','+Math.round(z*1e4);let j=K.get(k);
      if(j===undefined){j=P.length/3;K.set(k,j);const v=new THREE.Vector3(x,y,z);v.multiplyScalar(1+amp*(Math.sin(x*2.3+ph[0])*Math.sin(y*1.9+ph[1])+.6*Math.sin(z*3.1+ph[2])*Math.sin(x*2.7+ph[3])+.4*Math.sin(y*4.3+ph[4])*Math.sin(z*3.7+ph[5])));
        for(const[n,c]of C){const e=v.dot(n);if(e>c)v.addScaledVector(n,c-e)}P.push(v.x,v.y,v.z)}I.push(j)}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();g.dispose();return q},
  /* used plastic (pots, saucers, labels): a fine moulded grain, a few scuffs that catch the light, soil marks low down and on the rim. dirt 0 keeps it clean */
  plastic(m,dirt=1){const U={uPd:{value:dirt}},old=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(old)old.call(m,s,r);Object.assign(s.uniforms,U);
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPo=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vPo;uniform float uPd;float plH,plR;
float pH(vec3 p){return fract(sin(dot(floor(p),vec3(12.99,78.23,37.7)))*43758.55);}
float pN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(pH(i),pH(i+vec3(1,0,0)),f.x),mix(pH(i+vec3(0,1,0)),pH(i+vec3(1,1,0)),f.x),f.y),mix(mix(pH(i+vec3(0,0,1)),pH(i+vec3(1,0,1)),f.x),mix(pH(i+vec3(0,1,1)),pH(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <map_fragment>',`#include <map_fragment>
{float fw=length(fwidth(vPo));float g=pN(vPo*7.)*.55+pN(vPo*19.+3.)*.45;
 float sc=pow(1.-abs(pN(vPo*1.7+9.)*2.-1.),38.)*smoothstep(.62,.8,pN(vPo*.55+2.))*(1.-smoothstep(.04,.12,fw));
 float lo=1.-smoothstep(.0,2.2,vPo.y),dm=smoothstep(.45,.75,pN(vPo*.9+5.)*.7+pN(vPo*4.1)*.3);
 float d=uPd*clamp(lo*(.35+.65*dm)*.85+dm*.18,0.,1.);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.058,.042),d*.55);diffuseColor.rgb*=1.+sc*.35+(pN(vPo*.35)-.5)*.10;
 plR=(.82+.36*g)+sc*.45+d*.5;plH=g*.0035*(1.-smoothstep(.01,.04,fw));}`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*plR,.04,1.);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);float hx=dFdx(plH),hy=dFdy(plH);vec3 r1=cross(q1,normal),r2=cross(normal,q0);float de=dot(q0,r1)*faceDirection;normal=normalize(abs(de)*normal-sign(de)*(hx*r1+hy*r2));}')};
    const ok=old&&m.customProgramCacheKey.bind(m);m.customProgramCacheKey=()=>'plast|'+(ok?ok():'');m.needsUpdate=true;return m},
  /* still water mirrors the dark trees or walls round it near the horizon and the sky only higher up. tl: how high the treeline stands (0 open, 1 walls all round) */
  water(m,tl=.45){const U={uWtl:{value:tl},uWamb:DEW_U.uAmb},old=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(old)old.call(m,s,r);Object.assign(s.uniforms,U);
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uWtl;uniform vec3 uWamb;').replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
#if defined( RE_IndirectSpecular )
{vec3 rw=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix);float az=atan(rw.z,rw.x);
 float h=uWtl*(.62+.22*sin(az*5.+1.3)+.12*sin(az*13.+.4)+.07*sin(az*31.+2.));float tr=1.-smoothstep(h-.05,h+.03,rw.y);
 vec3 fol=uWamb*vec3(.055,.075,.04)*(.55+.9*smoothstep(-.05,h,rw.y));radiance=mix(radiance,fol,tr);
 #ifdef USE_CLEARCOAT
 clearcoatRadiance=mix(clearcoatRadiance,fol,tr);
 #endif
}
#endif`)};const ok=m.customProgramCacheKey.bind(m);m.customProgramCacheKey=()=>'wat|'+ok();m.needsUpdate=true;return m},
  hook(m,n,o={}){const s=this.set(n),md=TEX_MODE[o.mode||'box'];if(md===undefined)throw new Error('texture mode '+o.mode);
    const u=m.tu={tTc:{value:s.c},tTn:{value:s.n},tTa:{value:s.a},uTon:s.on,uTm:{value:s.m.value.clone()},
      uTx:{value:new THREE.Vector4(md===3?(o.size||1):1/(o.size||TEXSET[n][0]),o.depth===undefined?1.2:o.depth,md,o.vary===undefined?(md===0?1:0):o.vary)},
      uTy:{value:new THREE.Vector4(o.rough===undefined?1:o.rough,o.ao===undefined?1:o.ao,o.nrm===undefined?1:o.nrm,o.rot||0)},
      uTint:{value:new THREE.Color(o.tint===undefined?0xffffff:o.tint)},uTwk:{value:o.wet||0},uTk:{value:o.con===undefined?1:o.con},uTq:TEX_U.uTq,uTSun:TEX_U.uTSun,uTWet:TEX_U.uTWet};
    /* o.cover: [set, how much (0 to 1), tint] */
    const cv=o.cover&&this.set(o.cover[0]),c2=cv||s;Object.assign(u,{tTc2:{value:c2.c},tTn2:{value:c2.n},tTa2:{value:c2.a},uTon2:cv?cv.on:{value:0},
      uTv:{value:new THREE.Vector4(cv?1/TEXSET[o.cover[0]][0]:1,0,0,cv?o.cover[1]:0)},uTv2:{value:new THREE.Color(cv&&o.cover[2]!==undefined?o.cover[2]:0xffffff)}});
    m.userData.tex=n;const old=m.onBeforeCompile;
    m.onBeforeCompile=(sh,r)=>{if(old)old.call(m,sh,r);Object.assign(sh.uniforms,u);Tex.patch(sh)};
    const ok=old&&m.customProgramCacheKey.bind(m);m.customProgramCacheKey=()=>'tex2|'+(ok?ok():'');m.needsUpdate=true;return m},
  patch(sh){
    const v='#include <project_vertex>',f=s=>{if(!sh.fragmentShader.includes(s))throw new Error('tex: '+s);};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform vec4 uTx;varying vec3 vTW;varying vec3 vTN;varying vec2 vTU;')
      .replace(v,v+`
{vec4 tw=vec4(transformed,1.);vec3 tn=objectNormal;
#ifdef USE_INSTANCING
tw=instanceMatrix*tw;tn=mat3(instanceMatrix)*tn;
#endif
if(uTx.z>3.5){vTW=transformed;vTN=objectNormal;}else{vTW=(modelMatrix*tw).xyz;vTN=normalize(mat3(modelMatrix)*tn);}
vTU=uv;}`);
    f('#include <map_fragment>');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+TEX_PARS)
      .replace('#include <map_fragment>','#include <map_fragment>\n'+TEX_FS)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor*=texR;')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize((viewMatrix*vec4(texNW,0.)).xyz);')
      .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin).replace('directionalLight.color*=shSun;','directionalLight.color*=shSun*texSh;')
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\n{reflectedLight.indirectDiffuse*=texAO;reflectedLight.directDiffuse*=mix(1.,texAO,.35);\n#if defined( USE_ENVMAP ) && defined( STANDARD )\nreflectedLight.indirectSpecular*=computeSpecularOcclusion(saturate(dot(geometryNormal,geometryViewDir)),texAO,material.roughness);\n#endif\n}');
    if(!sh.fragmentShader.includes('shSun*texSh'))console.error('tex: the sun line in light.js has changed');}
};
