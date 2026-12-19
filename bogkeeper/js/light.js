'use strict';
/* Bogkeeper: where the light falls. The shade cloth, the lamp in the roof and the lamp in the cabinet belong to a place, so every surface works
   out for itself whether they reach it. It does not matter where you stand: the shaded half is shaded and the open half is open.
   SHD holds: 0 towards the sun, and how much darker it is outside when the lamp is on (the sky picture that lights everything has the lamp in it); 1 the box the roof lamp lights; 2 the box of the cabinet lamp; 3 its height from and to, how softly the roof
   lamp fades outside its box, how much of the cabinet lamp gets out; then two for each shade cloth: its box, and its slope, strength and lowest edge */
const SHD=new Float32Array(4*10);
{const SC=THREE.ShaderChunk,SL=THREE.ShaderLib;for(const k of['standard','physical','lambert','phong','toon'])SL[k].uniforms.uSh={value:SHD};
 SC.lights_pars_begin=`uniform vec4 uSh[10];
float shIn(vec2 p,vec4 b,float s){vec2 a=smoothstep(b.xz-s,b.xz+s,p)*(1.-smoothstep(b.yw-s,b.yw+s,p));return a.x*a.y;}
float shCloth(vec3 p,vec4 b,vec4 r){if(r.z<.002)return 0.;vec3 L=uSh[0].xyz;float c=0.,d=L.y-r.y*L.z;
 if(d>.02){float t=(r.x+r.y*p.z-p.y)/d;if(t>0.)c=shIn(p.xz+L.xz*t,b,2.5);}
 if(L.z<-.02&&p.z>b.z){float t=(b.z-p.z)/L.z;vec2 q=p.xy+L.xy*t;c=max(c,smoothstep(b.x-2.5,b.x+2.5,q.x)*(1.-smoothstep(b.y-2.5,b.y+2.5,q.x))*smoothstep(r.w-2.,r.w+2.,q.y)*(1.-smoothstep(r.x+r.y*b.z-1.,r.x+r.y*b.z+3.,q.y)));}
 return r.z*c;}
float shRoof(vec3 p,vec4 b,vec4 r){return r.z*shIn(p.xz,b,5.)*step(p.y,r.x+r.y*p.z);}
`+SC.lights_pars_begin;
 const put=(k,a,b)=>{if(!SC[k].includes(a))console.error('light: '+k+' has changed');SC[k]=SC[k].replace(a,b)};
 put('lights_fragment_begin','vec3 geometryPosition = - vViewPosition;',`vec3 geometryPosition = - vViewPosition;
vec3 shW=cameraPosition+geometryPosition*mat3(viewMatrix);
float shSun=1.-max(shCloth(shW,uSh[4],uSh[5]),max(shCloth(shW,uSh[6],uSh[7]),shCloth(shW,uSh[8],uSh[9])));
float shLamp=shIn(shW.xz,uSh[1],uSh[3].z),shSky=(1.-.4*max(shRoof(shW,uSh[4],uSh[5]),max(shRoof(shW,uSh[6],uSh[7]),shRoof(shW,uSh[8],uSh[9]))))*mix(1.-uSh[0].w,1.,shLamp),shCab=mix(uSh[3].w,1.,shIn(shW.xz,uSh[2],1.5)*step(uSh[3].x,shW.y)*step(shW.y,uSh[3].y));`);
 put('lights_fragment_begin','directionalLight = directionalLights[ i ];','directionalLight = directionalLights[ i ];directionalLight.color*=shSun;');
 put('lights_fragment_begin','spotLight = spotLights[ i ];','spotLight = spotLights[ i ];spotLight.color*=UNROLLED_LOOP_INDEX==0?shLamp:UNROLLED_LOOP_INDEX==1?shCab:1.;');
 SC.lights_fragment_end=`#if defined( RE_IndirectSpecular )
iblIrradiance*=shSky;radiance*=shSky;
#endif
#if defined( RE_IndirectDiffuse )
irradiance*=shSky;
#endif
`+SC.lights_fragment_end}
const Shade={
  cloths:[],                                        // {x0,x1,z0,z1,a,b,y,s()}: height a+b*z, lowest edge y, strength s() from 0 to 1
  set(i,a,b,c,d){const k=i*4;SHD[k]=a;SHD[k+1]=b;SHD[k+2]=c;SHD[k+3]=d},
  /* the building you are in, or null for the open air */
  house(x,z){if(x>Wing.west()&&x<GH.x1&&z>GH.z0&&z<GH.z1)return GH;const w=Farm.where(x,z);return FX[w]||null},
  step(away){const L=SKY.sun;this.set(0,L.x,L.y,L.z,away?0:.86*(World.lp||0));
    if(away){this.set(1,-1e6,1e6,-1e6,1e6);this.set(2,-1e6,1e6,-1e6,1e6);this.set(3,-1e6,1e6,10,1);for(let i=4;i<10;i++)this.set(i,0,0,0,0);return}
    const P=G.camera.position,h=this.house(P.x,P.z)||GH,w=Wing.west(),gh=h===GH;
    this.in=this.house(P.x,P.z);
    const b=gh?[w,GH.x1,GH.z0,GH.z1]:[h.x0,h.x1,h.z0,h.z1];this.set(1,b[0]-40,b[1]+40,b[2]-40,b[3]+40);
    this.set(2,CAB.x0-.5,CAB.x1+.5,CAB.z0-.5,CAB.z1+1.5);this.set(3,81.4,145,55,.03);
    let i=4;for(const c of this.cloths.filter(c=>!c.on||c.on()).sort((a,b)=>this.far(a,P)-this.far(b,P)).slice(0,3)){this.set(i,c.x0,c.x1,c.z0,c.z1);this.set(i+1,c.a,c.b,c.s(),c.y);i+=2}for(;i<10;i++)this.set(i,0,0,0,0);
    /* the roof lamp hangs in the middle of the house, so both halves get the same. In the long greenhouse it comes along with you */
    const l=G.lampL,cx=gh?clamp(P.x,Math.min(24,w+240),24):(b[0]+b[1])/2,cz=(b[2]+b[3])/2,y=gh?330:Math.max(200,(h.ridge||300)-14);l.position.set(cx,y,gh?125:cz);l.target.position.set(cx,0,gh?40:cz);l.angle=1.32;l.penumbra=.35},
  far:(c,P)=>Math.hypot(Math.max(c.x0-P.x,0,P.x-c.x1),Math.max(c.z0-P.z,0,P.z-c.z1)),
  /* what the sun's shadows have to cover: the whole house you are in, or a good piece of the garden */
  fit(){const P=G.camera.position,h=this.in,f=V3(0,0,-1).applyQuaternion(G.camera.quaternion);f.y=0;f.normalize();
    if(h===GH)return G.fitShadow(V3(clamp(P.x,Math.min(24,Wing.west()+220),24),130,85),310);
    if(h)return G.fitShadow(V3(clamp(P.x,h.x0+260,Math.max(h.x0+260,h.x1-260)),110,(h.z0+h.z1)/2),330);
    G.fitShadow(V3(P.x+f.x*330,90,P.z+f.z*330),620)}
};
