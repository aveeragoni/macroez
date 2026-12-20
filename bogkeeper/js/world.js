'use strict';
/* Bogkeeper: the greenhouse. South is -z, so you look through the plants towards the sun. Everything in cm. */
const GH={x0:-200,x1:248,z0:-62,z1:240,eave:190,ridge:450,sill:68,part:10,mode:0,roofY:z=>GH.eave+(z-GH.z0)/(GH.z1-GH.z0)*(GH.ridge-GH.eave)};
const GX0=-200;                                             // the west end as first built; wings go on beyond it (wing.js)
/* every building is a box with a roof that leaves, pitchers and vines have to stay inside of. mode 0: the roof climbs from the eave at the
   front to the ridge at the back (a flat ceiling when both are the same); 1: the ridge runs along the middle; 2: a round tunnel */
const CAB={x0:170.6,x1:235.4,z0:-41.6,z1:11.4,eave:142.5,ridge:142.5,mode:0};
const roofOf=(h,z)=>{const m=(h.z0+h.z1)/2,r=(h.z1-h.z0)/2;return h.mode===2?h.ridge*Math.sqrt(Math.max(0,1-(z-m)*(z-m)/(r*r))):h.mode===1?h.ridge-(h.ridge-h.eave)*Math.abs(z-m)/r:h.eave+(z-h.z0)/(h.z1-h.z0)*(h.ridge-h.eave)};
function houseOf(s){if(!s||s.wild||s.cg||s.z==='out')return null;if(s.hb!==undefined)return s.hb;
  return s.hb=s.z==='cabinet'?CAB:s.id[0]==='g'?FARM.find(f=>f.mode&&s.x>f.x0&&s.x<f.x1&&s.zz>f.z0&&s.zz<f.z1)||null:s.home?HOMEX[s.home]:GH}
const boxU=h=>h.ua?h:Object.assign(h,{ua:new THREE.Vector4(h.x0,h.x1,h.z0,h.z1),ub:new THREE.Vector4(h.eave,h.ridge,h.mode||0,0)});
/* the gallery over the back of the cold house, and the stairs up to it along the left wall (sx, sz: the stair's footprint, rising to the back) */
const LOFT={x0:-198,x1:6,z0:150,z1:238,y:170,sx0:-198,sx1:-140,sz0:72,sz1:198};
/* holes in the roof above the hanging baskets: a vine that reaches the glass goes out through them */
boxU(GH);
const HOLES=()=>SPOTS.filter(s=>s.hole&&!s.wg).map(s=>({id:s.id,x:s.x,z:s.zz,y:GH.roofY(s.zz),r:6.5}));
class Beams{                                              // square timbers between two points, joined in one mesh
  constructor(k=1/60){this.p=[];this.n=[];this.t=[];this.i=[];this.k=k;this.c=0}
  add(a,b,w,h,up=[0,1,0]){
    const T=vnorm(vsub(b,a)),L=vlen(vsub(b,a)),S=vnorm(vcross(Math.abs(vdot(T,up))>.95?[0,0,1]:up,T)),U=vcross(T,S),k=this.k,o=hash1(this.c++*3.7)*7,q=hash1(this.c*5.1)*7;
    const P=(x,y,z)=>vadd(vadd(vadd(a,T,x*L),S,y*w/2),U,z*h/2);
    const face=(v,n,uv)=>{const b0=this.p.length/3;for(let i=0;i<4;i++){this.p.push(...v[i]);this.n.push(...n);this.t.push(uv[i][0]*k+o,uv[i][1]*k+q)}this.i.push(b0,b0+2,b0+1,b0,b0+3,b0+2)};
    face([P(0,-1,1),P(0,1,1),P(1,1,1),P(1,-1,1)],U,[[0,0],[0,w],[L,w],[L,0]]);face([P(0,1,-1),P(0,-1,-1),P(1,-1,-1),P(1,1,-1)],vscale(U,-1),[[0,0],[0,w],[L,w],[L,0]]);
    face([P(0,1,1),P(0,1,-1),P(1,1,-1),P(1,1,1)],S,[[0,0],[0,h],[L,h],[L,0]]);face([P(0,-1,-1),P(0,-1,1),P(1,-1,1),P(1,-1,-1)],vscale(S,-1),[[0,0],[0,h],[L,h],[L,0]]);
    face([P(1,-1,1),P(1,1,1),P(1,1,-1),P(1,-1,-1)],T,[[0,0],[0,w],[h,w],[h,0]]);face([P(0,1,1),P(0,-1,1),P(0,-1,-1),P(0,1,-1)],vscale(T,-1),[[0,0],[0,w],[h,w],[h,0]]);return this;
  }
  box(x0,y0,z0,x1,y1,z1){return this.add([x0,(y0+y1)/2,(z0+z1)/2],[x1,(y0+y1)/2,(z0+z1)/2],z1-z0,y1-y0)}
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(this.n),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(this.t),2));g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.i),1));return g}
}
/* longleaf pine, painted needle by needle: bare trunk, open crown, pompoms of long needles */
function pineCanvas(seed){
  const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d'),R=rng(seed),bend=R.r(-26,26),X=t=>256+bend*Math.sin(t*2.6),Y=t=>1020-t*930;
  const tuft=(px,py,s,l)=>{for(let i=0;i<46;i++){const a=-PI/2+R.n()*1.9,L=s*R.r(.6,1.1),ex=px+Math.cos(a)*L,ey=py+Math.sin(a)*L*.8+L*.22;x.strokeStyle=`hsl(${R.r(74,98)|0} ${R.r(26,44)|0}% ${(l+R.r(-7,9))|0}%)`;x.lineWidth=R.r(.8,1.7);x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+Math.cos(a)*L*.6,py+Math.sin(a)*L*.75,ex,ey);x.stroke()}};
  const br=[];for(let i=0;i<17;i++){const t=R.r(.46,.97),s=R()<.5?-1:1;br.push([t,s,(1.06-t)*R.r(190,330)+26,R.r(-.15,.5)])}br.sort((a,b)=>a[0]-b[0]);
  const bough=(b,l)=>{const[t,s,L,u]=b,x0=X(t),y0=Y(t),x1=clamp(x0+s*L,42,470),y1=y0-L*u*.6;x.strokeStyle='#4a3a30';x.lineWidth=2.5+5*(1-t);x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo((x0+x1)/2,y0+6,x1,y1);x.stroke();const n=3+(L/34|0);for(let i=0;i<n;i++){const k=.35+.65*i/(n-1);tuft(lerp(x0,x1,k)+R.n()*16,lerp(y0,y1,k*k)-R.r(0,18),R.r(24,42),l)}};
  br.forEach((b,i)=>{if(i%3===0)bough(b,17)});
  for(const[c,o,k]of[['#5d4536',0,1],['#8d6a54',-.14,.62],['#a88468',-.2,.28]]){x.fillStyle=c;x.beginPath();for(const s of[-1,1])for(let i=0;i<=60;i++){const t=(s<0?i:60-i)/60*.985,w=17*(1-t*.82);x.lineTo(X(t)+o*w+s*w*k/2,Y(t)+(i?0:6))}x.fill()}
  for(let i=0;i<230;i++){const t=R()*.93,w=15*(1-t*.82);x.fillStyle=R()<.5?'rgba(44,30,22,.40)':'rgba(190,150,120,.35)';x.fillRect(X(t)+R.r(-.45,.35)*w,Y(t),R.r(1,3.4),R.r(3,11))}
  br.forEach((b,i)=>{if(i%3)bough(b,27)});tuft(X(.98),Y(.985),40,30);return c;
}
function grassCanvas(){const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),R=rng(8);for(let i=0;i<620;i++){const px=R.r(20,492),l=R.r(60,225)*(1-Math.abs(px-256)/420),b=R.n()*70;x.strokeStyle=`hsl(${R.r(44,72)|0} ${R.r(24,38)|0}% ${R.r(38,64)|0}%)`;x.lineWidth=R.r(1.2,2.6);x.beginPath();x.moveTo(px,256);x.quadraticCurveTo(px+b*.2,256-l*.7,px+b,256-l);x.stroke()}return c}
const cTex=(c,o={})=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;Object.assign(t,o);return t};
function label(w,h,bg,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,w,h);draw(x);return cTex(c)}

/* a hand-drawn world map: rough coastlines, longitude and latitude in degrees */
const LANDS=[
[-168,66,-162,70,-140,70,-128,70,-110,73,-95,72,-80,73,-65,62,-60,55,-55,52,-66,45,-70,43,-76,38,-76,35,-81,31,-80,25,-84,30,-90,29,-97,26,-97,22,-92,18,-87,21,-88,16,-83,10,-78,8,-80,8,-86,12,-92,15,-105,20,-110,24,-112,31,-117,32,-122,37,-124,42,-124,48,-132,55,-140,60,-150,60,-158,58,-165,60],
[-55,60,-45,60,-20,70,-20,80,-40,83,-60,82,-70,78,-60,75,-55,68],
[-78,8,-72,12,-62,11,-52,5,-50,0,-35,-5,-35,-10,-40,-20,-48,-26,-58,-35,-65,-40,-68,-50,-72,-54,-75,-50,-73,-40,-71,-30,-70,-18,-76,-14,-81,-5,-80,0,-77,4],
[-10,36,-9,43,-2,44,-4,48,0,50,6,53,8,57,5,62,14,68,25,71,40,68,60,70,80,73,100,77,120,73,140,72,160,70,180,68,180,65,170,60,160,58,156,51,142,46,140,40,128,35,122,30,120,24,110,20,106,10,103,1,98,8,97,16,92,22,88,22,80,15,77,8,73,18,68,24,60,25,56,26,52,28,48,30,50,26,56,26,57,22,52,15,43,13,39,22,35,28,36,36,28,36,26,40,23,36,21,40,19,42,14,45,12,44,16,40,15,38,12,42,8,44,3,43,-1,38,-5,36],
[-17,21,-17,14,-12,7,-8,4,0,5,9,4,9,-1,13,-6,12,-17,15,-27,18,-34,22,-34,28,-33,33,-27,35,-20,40,-15,40,-5,43,0,51,11,44,11,39,16,35,23,33,30,25,32,20,32,11,33,10,37,0,36,-6,36,-10,30],
[44,-25,47,-25,50,-15,49,-12,44,-18],
[114,-22,114,-34,118,-35,124,-33,131,-31,138,-35,141,-38,147,-38,150,-37,153,-30,153,-25,146,-19,142,-11,136,-12,130,-12,126,-14,122,-18],
[130,31,135,34,140,36,142,40,141,45,140,41,136,36,132,34],[-5,50,1,51,2,53,-1,57,-5,58,-6,56,-3,54,-5,52],
[172,-35,178,-38,175,-42,171,-44,167,-46,172,-40],[109,1,117,7,119,5,117,-1,114,-4,110,-2],[95,5,98,4,106,-6,103,-5,96,2],
[120,18,122,18,126,7,125,6,122,10,119,11,120,15],[131,-1,141,-3,150,-10,142,-9,138,-8,132,-3],[-24,64,-14,66,-13,65,-22,63],[144,-41,148,-41,147,-43]];
const mapXY=(lon,lat,w,h)=>[(lon+180)/360*w,(90-lat)/180*h*1.0];
function drawWorld(x,w,h,o={}){
  x.fillStyle=o.paper?'#efe6cc':'#dfe9e4';x.fillRect(0,0,w,h);if(o.paper){const g=x.createRadialGradient(w/2,h/2,h*.2,w/2,h/2,w*.7);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(95,70,30,.28)');x.fillStyle=g;x.fillRect(0,0,w,h)}
  x.strokeStyle=o.paper?'rgba(90,70,40,.18)':'rgba(40,80,70,.12)';x.lineWidth=Math.max(1,w/900);for(let l=-150;l<=180;l+=30){const[a]=mapXY(l,0,w,h);x.beginPath();x.moveTo(a,0);x.lineTo(a,h);x.stroke()}for(let l=-60;l<=60;l+=30){const[,b]=mapXY(0,l,w,h);x.beginPath();x.moveTo(0,b);x.lineTo(w,b);x.stroke()}
  x.fillStyle=o.paper?'#b9b28a':'#a7bf8f';x.strokeStyle=o.paper?'#6c5a37':'#5f7f4c';x.lineWidth=Math.max(1.2,w/600);x.lineJoin='round';
  for(const L of LANDS){x.beginPath();for(let i=0;i<L.length;i+=2){const[a,b]=mapXY(L[i],L[i+1],w,h);i?x.lineTo(a,b):x.moveTo(a,b)}x.closePath();x.fill();x.stroke()}
  if(o.paper===1){x.fillStyle='#4a3a22';x.textAlign='center';x.font=`700 ${w*.045|0}px Alegreya, Georgia, serif`;x.fillText('Where they grow',w/2,h*.09);for(const t of(typeof TRIPS==='undefined'?[]:TRIPS)){const[a,b]=mapXY(t.lon,t.lat,w,h);x.fillStyle='#9c1c3d';x.beginPath();x.arc(a,b,w*.009,0,TAU);x.fill()}}
}
const World={
  out:[],
  init(){
    const S=G.scene,mesh=(g,m,cast=true,rec=true)=>{const x=new THREE.Mesh(g,m);x.castShadow=cast;x.receiveShadow=rec;S.add(x);return x};this.mesh=mesh;
    G.camera.far=9000;S.fog=new THREE.Fog(0xffffff,1400,8200);
    /* sky and savanna */
    const dome=new THREE.Mesh(new THREE.SphereGeometry(7600,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:G.skyU,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKY_GLSL+'varying vec3 vD;void main(){gl_FragColor=vec4(skyCol(normalize(vD),true)*1.25,1.);}'}));dome.renderOrder=-5;dome.userData.keep=1;S.add(dome);this.dome=dome;
    const gr=this.grass=SH.std(512,512,`vec4 paint(vec2 p){float f=fbm(p*8.),g=fbm(p*60.);vec3 c=mix(vec3(.15,.17,.06),vec3(.36,.32,.15),f*.55+g*.45);float b=step(.72,fbm(p*14.+9.));c=mix(c,vec3(.10,.075,.045),b*.45);return vec4(c,g);}`,{bump:2});
    
    const R=rng(21),basic=o=>{const m=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,alphaTest:.35,...o});this.out.push(m);return m},dm=new THREE.Object3D();
    const bill=(tex,n,w,h,place,k)=>{const g=new THREE.PlaneGeometry(w,h);g.translate(0,h/2-2,0);const m=new THREE.InstancedMesh(g,basic({map:tex,alphaTest:k}),n);m.castShadow=false;m.frustumCulled=false;for(let i=0;i<n;i++){place(dm,i);{const P=dm.position;/* pictures only stand beyond the fence */const k=Math.max(Math.abs(P.x-400)/4300,Math.abs(P.z+800)/3700);if(k<1){P.x=400+(P.x-400)/k*R.r(1,1.3);P.z=-800+(P.z+800)/k*R.r(1,1.3)}}dm.updateMatrix();m.setMatrixAt(i,dm.matrix);const q=R.r(.78,1.12);m.setColorAt(i,new THREE.Color(q,q,q))}S.add(m);return m};
    for(let k=0;k<4;k++)bill(cTex(pineCanvas(31+k*7)),26,620,1240,(d,i)=>{const near=i<3,a=R.r(-1.25,1.25),r=near?R.r(1700,2300):R.r(2400,6400);d.position.set(Math.sin(a)*r,-6,-Math.cos(a)*r);d.rotation.set(0,-a+R.n()*.2,0);const s=R.r(.72,1.25);d.scale.set(s*(R()<.5?-1:1),s*R.r(.9,1.15),1)},.4);
    bill(cTex(grassCanvas()),900,130,58,d=>{const a=R.r(-1.4,1.4),r=160+Math.pow(R(),1.7)*2600;d.position.set(Math.sin(a)*r*1.1,-6,-70-Math.cos(a)*r);d.rotation.set(0,R.n()*.7,0);const s=R.r(.6,1.35);d.scale.set(s,s,1)},.3);
    for(let k=0;k<3;k++)bill(cTex(pineCanvas(70+k*9)),20,620,1240,(d,i)=>{const a=(i%2?1:-1)*R.r(1.3,2.7),r=R.r(900,4600);d.position.set(Math.sin(a)*r,-6,-Math.cos(a)*r);d.rotation.set(0,-a+R.n()*.2,0);const s=R.r(.72,1.25);d.scale.set(s*(R()<.5?-1:1),s*R.r(.9,1.15),1)},.4);
    bill(cTex(grassCanvas()),520,130,58,(d,i)=>{const a=(i%2?1:-1)*R.r(1.35,2.5),r=260+Math.pow(R(),1.6)*2200;d.position.set(Math.sin(a)*r,-6,-Math.cos(a)*r);d.rotation.set(0,R.n()*.7,0);const s=R.r(.6,1.35);d.scale.set(s,s,1)},.3);
    {const c=document.createElement('canvas');c.width=2048;c.height=256;const x=c.getContext('2d');for(let l=0;l<3;l++){for(let i=0;i<420;i++){const px=R()*2048,h=Math.max(22,R.r(60,200)-l*34);x.fillStyle=`hsl(${R.r(80,106)|0} ${18+l*5}% ${30-l*5+R.r(-3,3)}%)`;x.beginPath();x.ellipse(px,256-h*.55,R.r(9,24),h*.55,0,0,TAU);x.fill()}}x.fillRect(0,215,2048,41);const t=cTex(c,{wrapS:THREE.RepeatWrapping});t.repeat.set(3,1);const m=new THREE.Mesh(new THREE.CylinderGeometry(6900,6900,900,64,1,true,PI/2,PI),basic({map:t,side:THREE.BackSide,alphaTest:.2}));m.position.y=430;S.add(m)}
    /* frame */
    const paint=this.paint=SH.std(512,512,`vec4 paint(vec2 p){float g=fbm(vec2(p.x*5.,p.y*60.)),f=fbm(p*4.);float ch=ss(.70,.76,fbm(p*17.+5.))*ss(.45,.65,f);vec3 c=mix(vec3(.74,.75,.70)*(.90+.16*f),vec3(.33,.25,.17),ch*.7);return vec4(c,.5+.2*g-ch*.3);}`,{bump:1.2,rough:.5});
    const B=new Beams(),g=GH;for(let i=0;i<=8;i++){const x=g.x0+i*56;B.add([x,g.sill,g.z0],[x,g.eave,g.z0],4.4,7,[0,0,1]);B.add([x,g.eave,g.z0],[x,g.ridge,g.z1],3.6,8);if(i<8)B.add([x+28,g.sill,g.z0],[x+28,g.eave,g.z0],1.5,3,[0,0,1]).add([x+28,g.eave+3,g.z0],[x+28,g.ridge+3,g.z1],1.5,3)}
    B.box(g.x0-3,g.sill-5,g.z0-6,g.x1+3,g.sill,g.z0+6).box(g.x0-3,g.eave-4,g.z0-5,g.x1+3,g.eave+5,g.z0+4).box(g.x0,138,g.z0-1,g.x1,139.6,g.z0+1.4);
    for(const z of[30,140])B.add([g.x0,g.roofY(z)-5,z],[g.x1,g.roofY(z)-5,z],3,5);
    {const x=g.x1;for(const z of[-10,42,94,198])B.add([x,g.sill,z],[x,g.roofY(z),z],3,4.4,[0,0,1]);for(const z of[DOORZ[0]-2,DOORZ[1]+2])B.add([x,0,z],[x,g.roofY(z),z],4,5,[0,0,1]);B.add([x,g.sill-2,g.z0],[x,g.sill-2,DOORZ[0]-2],7,5).add([x,g.sill-2,DOORZ[1]+2],[x,g.sill-2,g.z1],7,5);B.add([x,g.eave,g.z0],[x,g.eave,g.z1],3,5)}
    for(const z of[g.z0+3,34,98,172,g.z1-3])B.add([g.part,0,z],[g.part,g.roofY(z),z],4,4,[0,0,1]);B.add([g.part,g.eave,g.z0],[g.part,g.eave,g.z1],4,6).add([g.part,g.sill,g.z0],[g.part,g.sill,34],3.4,4);
    mesh(B.build(),paint);
    const K=new Beams(1/90);for(let i=0;i<32;i++){const x=g.x0+i*14;K.box(x+.2,-6,g.z0-2,x+13.8,g.sill-4,g.z0+1)}mesh(K.build(),paint);
    /* panes */
    const gl=this.glassM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uEnv:DEW_U.uEnv,uAmb:DEW_U.uAmb,uT:{value:0},uRain:{value:0},uFog:{value:0},uHole:{value:[0,1,2,3,4,5].map(()=>new THREE.Vector4(0,-9999,0,0))}},vertexShader:'varying vec3 vW,vN;varying vec2 vU;void main(){vU=uv;vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:GLSL_LIB+`varying vec3 vW,vN;varying vec2 vU;uniform samplerCube uEnv;uniform vec3 uAmb;uniform float uT,uRain,uFog;uniform vec4 uHole[6];
      vec3 dr(vec2 p,float s,float sl){p*=s;float c=floor(p.x);p.y+=uT*sl*(.4+h1(vec2(c,3.)))+h1(vec2(c,9.))*20.;vec2 i=floor(p),f=fract(p)-.5;vec2 o=(h2(i)-.5)*.6;float r=(.10+.26*h1(i+7.))*step(h1(i+4.),uRain*.9+.05*step(sl,.01));vec2 d=(f-o)/vec2(1.,.8);float L=length(d)/max(r,.001);return vec3(d/max(r,.001),smoothstep(1.,.75,L)*step(.01,r));}
      void main(){for(int i=0;i<6;i++){if(distance(vW,uHole[i].xyz)<uHole[i].w)discard;}vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float F=.03+.97*pow(1.-dot(N,V),5.);vec3 c=textureCube(uEnv,reflect(-V,N)).rgb;float a=F*.55;vec3 o=c*a;
        float ed=min(min(vU.x,1.-vU.x),min(vU.y,1.-vU.y));float di=smoothstep(.06,0.,ed)*.16*fbm(vW.xy*.2+vW.z)+smoothstep(.16,0.,vU.y)*fbm(vW.xy*.35+vW.z*.3)*.34;o+=uAmb*vec3(.55,.62,.42)*di;a+=di;
        float fg=uFog*(.35+.65*smoothstep(1.,.1,vU.y))*(.55+.6*fbm(vW.xy*.06+vW.z*.06));o+=uAmb*fg*.85;a+=fg*.9;
        if(uRain>.01){vec2 q=abs(vN.y)>.3?vW.xz:(abs(vN.x)>.5?vW.zy:vW.xy);for(int i=0;i<3;i++){vec3 d=dr(q+float(i)*3.7,i==0?.8:i==1?.42:.30,i==2?1.3:0.);vec3 Q=normalize(N+vec3(d.x,d.y,0.)*.75);vec3 k=textureCube(uEnv,refract(-V,Q,.75)).rgb*.9;o=mix(o,k,d.z*.7);a=mix(a,.8,d.z*.7);}}
        gl_FragColor=vec4(o/max(a,.001),clamp(a,0.,1.));}`});
    const pane=(w,h,p,r)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),gl);m.position.set(...p);m.rotation.set(...r);m.renderOrder=3;m.raycast=()=>{};S.add(m);return m},rs=Math.atan2(g.ridge-g.eave,g.z1-g.z0),rl=Math.hypot(g.z1-g.z0,g.ridge-g.eave);this.rs=rs;
    for(let i=0;i<8;i++){const x=g.x0+28+i*56;for(const[y0,y1]of[[g.sill,138],[139.6,g.eave-4]])pane(54,y1-y0,[x,(y0+y1)/2,g.z0],[0,0,0]);pane(54,rl,[x,(g.eave+g.ridge)/2+1,(g.z0+g.z1)/2],[-PI/2-rs+0,0,0]).rotation.x=-PI/2-rs}
    {const a=g.z0+1,b=DOORZ[0]-4,c=DOORZ[1]+4,d=g.z1-1;pane(b-a,g.eave-g.sill,[g.x1,(g.sill+g.eave)/2,(a+b)/2],[0,PI/2,0]);pane(d-c,g.eave-g.sill,[g.x1,(g.sill+g.eave)/2,(c+d)/2],[0,PI/2,0]);}pane(92,120,[g.part,129,-14],[0,PI/2,0]).material=this.dryM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:gl.vertexShader,fragmentShader:gl.fragmentShader,uniforms:{uEnv:DEW_U.uEnv,uAmb:DEW_U.uAmb,uT:{value:0},uRain:{value:0},uFog:{value:.02}}});
    /* shade cloth over the warm half */
    const sc=this.shade=new THREE.Mesh(new THREE.PlaneGeometry(g.x1-g.part-4,rl),new THREE.MeshBasicMaterial({color:0x0d1410,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));sc.position.set((g.x1+g.part)/2,(g.eave+g.ridge)/2-7,(g.z0+g.z1)/2);sc.rotation.x=-PI/2-rs;sc.renderOrder=2;sc.raycast=()=>{};S.add(sc);
    {const fr=new THREE.Mesh(new THREE.PlaneGeometry(g.x1-g.part-4,g.eave-g.sill),sc.material);fr.position.set((g.x1+g.part)/2,(g.eave+g.sill)/2,g.z0+5);fr.renderOrder=2;fr.raycast=()=>{};S.add(fr);const k=(g.ridge-g.eave)/(g.z1-g.z0);Shade.cloths.push({x0:g.part,x1:g.x1,z0:g.z0,z1:g.z1,a:g.eave-k*g.z0,b:k,y:g.sill,s:()=>W.set.warm.shade*.62})}
    /* floor */
    const fl=this.floorM=SH.std(1024,1024,`vec4 paint(vec2 p){float f=fbm(p*6.);vec3 c=cells(p*26.,26.,.95),d=cells(p*52.+4.,52.,.95);vec3 k=mix(vec3(.15,.145,.13),vec3(.46,.43,.38),c.y);k=mix(k,vec3(.42,.30,.20),step(.80,c.y)*.6);k*=.30+1.5*ss(0.,.26,c.x);k*=.75+.4*d.y;return vec4(k*(.7+.5*f),ss(0.,.3,c.x)*.9+.1*d.y);}`,{bump:7});fl.map.repeat.set(7,5);fl.bumpMap.repeat.set(7,5);
    const f=mesh(new THREE.PlaneGeometry(g.x1-g.x0,g.z1-g.z0+40),fl,false);f.rotation.x=-PI/2;f.position.set((g.x0+g.x1)/2,0,(g.z0+g.z1)/2+20);
    /* benches */
    const wood=this.wood=SH.std(1024,512,`vec4 paint(vec2 p){float w=fbm(vec2(p.x*1.5,p.y*9.));float r=sin((p.y*26.+w*6.+.35*sin(p.x*9.))*3.);float g=fbm(vec2(p.x*9.,p.y*150.));vec3 c=mix(vec3(.30,.195,.115),vec3(.46,.325,.205),.5+.35*r);c*=.72+.5*g;c=mix(c,vec3(.36,.335,.295)*(.7+.5*g),.38*fbm(p*5.+2.));vec3 k=cells(p*vec2(3.,5.)+w*.3,0.,.9);float kn=ss(.13,.02,k.z)*step(.62,k.y);c=mix(c,vec3(.10,.055,.03),kn*.85);float al=ss(.66,.80,fbm(p*8.+30.));c=mix(c,vec3(.13,.16,.07),al*.35);return vec4(c,.4+.3*g+.2*r);}`,{bump:2.5,rough:.85});
    const D=new Beams(1/70),bench=(x0,x1,y,z0,z1)=>{const n=6,w=(z1-z0+1.3)/n;for(let i=0;i<n;i++)D.box(x0,y-2.2,z0+i*w,x1,y,z0+i*w+w-1.3);D.box(x0,y-9,z1-1,x1,y-2.3,z1+1).box(x0,y-9,z0-1,x1,y-2.3,z0+1);const m=Math.round((x1-x0)/72);for(let i=0;i<=m;i++){const x=lerp(x0+3,x1-3,i/m);D.box(x-2.5,0,z0+.5,x+2.5,y-2.3,z0+5.5).box(x-2.5,0,z1-6,x+2.5,y-2.3,z1-1).box(x-2,y-9,z0,x+2,y-2.4,z1).box(x-1.8,21,z0,x+1.8,25,z1)}for(let i=0;i<4;i++)D.box(x0,25,z0+3+i*13,x1,26.6,z0+14+i*13)};
    bench(-186,3,81.6,-43,13);bench(20,166,81.6,-43,13);bench(169,238,81.6,-43,13);mesh(D.build(),wood);
    /* pipe the baskets hang from */
    const steel=SH.wire,P=new Mesher();P.rod([[12,196.05,-6],[90,196.05,-6],[168,196.05,-6]],.95,14);for(const x of[22,66,110,160])P.rod([[x,196,-6],[x,205,-6],[x,g.roofY(-6)-3,-6]],.35,8);P.rod([[12,192.05,-36],[90,192.05,-36],[168,192.05,-36]],.95,14);for(const x of[30,88,146])P.rod([[x,192,-36],[x,g.roofY(-36)-3,-36]],.35,8);mesh(P.build(),steel);
    this.cabinet(mesh);this.props(mesh,steel);this.room(mesh,steel);this.loft(mesh,steel);this.weather();this.under();
    const mt=new THREE.BufferGeometry(),mp=new Float32Array(150*3);for(let i=0;i<150;i++)mp.set([R.r(-1,1),R.r(-1,1),R.r(-1,1)],i*3);mt.setAttribute('position',new THREE.BufferAttribute(mp,3));
    this.motes=new THREE.Points(mt,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uC:{value:new THREE.Vector3()},uS:{value:20},uL:DEW_U.uSunC,uP:{value:1}},vertexShader:'uniform float uT,uS,uP;uniform vec3 uC;varying float a;void main(){vec3 p=position;p+=vec3(sin(uT*.11+p.y*9.),sin(uT*.07+p.z*7.)+uT*.012,cos(uT*.09+p.x*8.))*.35;p=mod(p+1.,2.)-1.;a=(1.-dot(p,p)*.6)*(.4+.6*sin(uT*.6+position.x*40.)*sin(uT*.35+position.z*31.));vec4 q=viewMatrix*vec4(uC+p*uS,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(uP*uS*.0042/-q.z,1.,3.);}',fragmentShader:'uniform vec3 uL;varying float a;void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(uL*.30*max(a,0.)*smoothstep(.5,.1,length(p)),1.);}'}));this.motes.frustumCulled=false;this.motes.raycast=()=>{};S.add(this.motes);
  },
  cabinet(mesh){
    const blk=new THREE.MeshStandardMaterial({color:0x1b1d1e,roughness:.42,metalness:.5}),wh=new THREE.MeshStandardMaterial({color:0xdcdad4,roughness:.6,envMapIntensity:.38}),F=new Beams(),x0=170,x1=236,y0=81.7,y1=143,z0=-42,z1=12;
    for(const x of[x0,x1])for(const z of[z0,z1])F.add([x,y0,z],[x,y1,z],1.8,1.8,[0,0,1]);for(const y of[y0+.5,y1]){F.add([x0,y,z0],[x1,y,z0],1.8,1.8).add([x0,y,z1],[x1,y,z1],1.8,1.8).add([x0,y,z0],[x0,y,z1],1.8,1.8).add([x1,y,z0],[x1,y,z1],1.8,1.8)}F.box(x0,y1,z0,x1,y1+2,z1);mesh(F.build(),blk);
    const I=new Beams();I.box(x0+.5,y0,z0-.4,x1-.5,y1,z0+.2).box(x0-.3,y0,z0,x0+.2,y1,z1).box(x1-.2,y0,z0,x1+.3,y1,z1);mesh(I.build(),wh);
    const T=new Beams();T.box(x0+1,81.7,z0+1,x1-1,82.5,z1-1);mesh(T.build(),new THREE.MeshStandardMaterial({color:0x2c2e2c,roughness:.55,envMapIntensity:.35}));
    const led=this.led=new THREE.MeshBasicMaterial({color:0xffffff});const L=new Beams();for(let i=0;i<4;i++)L.box(x0+6,y1-1.6,z0+8+i*12,x1-6,y1-1,z0+10.5+i*12);mesh(L.build(),led,false,false);
    const s=this.cabL=new THREE.SpotLight(0xfff4e4,0,120,1.3,1,0);s.position.set(203,y1-2,-15);s.target.position.set(203,82,-15);G.scene.add(s,s.target);
    const gm=this.glassM,p=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0-2,y1-y0-2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:gm.vertexShader,fragmentShader:gm.fragmentShader}));p.material.uniforms={uEnv:DEW_U.uEnv,uAmb:DEW_U.uAmb,uT:{value:0},uRain:{value:0},uFog:{value:0}};p.material.uniforms.uFog.value=.10;p.position.set((x0+x1)/2,(y0+y1)/2,z1);p.renderOrder=4;p.raycast=()=>{};G.scene.add(p);this.cabG=p;
    const fb=new Mesher();for(let i=0;i<5;i++)fb.sheet(3,6,(u,v,o)=>{const a=i/5*TAU+(u-.5)*.75+v*.35,r=.5+v*3;o.x=Math.cos(a)*r;o.y=Math.sin(a)*r;o.z=(u-.5)*1.0});const fan=this.fan=new THREE.Mesh(fb.build(),new THREE.MeshStandardMaterial({color:0x202224,roughness:.4,side:THREE.DoubleSide}));fan.position.set(230,132,z0+2.2);G.scene.add(fan);const rg=new THREE.Mesh(new THREE.TorusGeometry(4,.4,8,40),blk);rg.position.copy(fan.position);G.scene.add(rg);
  },
  props(mesh,steel){
    const R=rng(4),terra=SH.std(512,512,`vec4 paint(vec2 p){float f=fbm(p*6.),g=fbm(p*50.);vec3 c=mix(vec3(.36,.135,.070),vec3(.52,.22,.12),f);c=mix(c,vec3(.62,.55,.47),ss(.55,.8,fbm(p*9.+4.))*.45);return vec4(c*(.8+.35*g),g);}`,{bump:1});
    const pot=(r,h)=>new THREE.LatheGeometry([[0,0],[r*.70,0],[r*.92,h*.78],[r,h*.78],[r*1.03,h],[r*.94,h],[r*.86,h*.76],[r*.64,.8]].map(a=>new THREE.Vector2(...a)),48);
    const a=pot(6,11),b=pot(8.5,15);for(let i=0;i<5;i++){const m=mesh(a,terra);m.position.set(-20+R.n()*.6,27+i*2.6,-8+R.n()*.5);m.rotation.set(R.n()*.03,R()*6,R.n()*.03)}for(let i=0;i<4;i++){const m=mesh(b,terra);m.position.set(-42,27+i*3.4,-12);m.rotation.y=R()*6}{const m=mesh(b,terra);m.position.set(-60,35.6,2);m.rotation.set(PI/2-.05,0,1)}
    // bags of peat and moss
    const bag=(x,z,ry,w,h,tx)=>{const g=new THREE.BoxGeometry(w,h,15,18,18,6),p=g.attributes.position;for(let i=0;i<p.count;i++){let X=p.getX(i)/w*2,Y=p.getY(i)/h*2,Z=p.getZ(i)/7.5;const k=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(X),5)))*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(Y),7)));p.setXYZ(i,X*w/2*(1-.05*Math.abs(Y)),Y*h/2,Z*7.5*(.12+.88*k)+noise2(X*2.2+x,Y*2.6,3)*1.2)}g.computeVertexNormals();const m=mesh(g,new THREE.MeshStandardMaterial({map:tx,roughness:.45}));m.position.set(x,27+h/2,z);m.rotation.set(-.14,ry,0);return m};
    const words=(bg,fg,l,sub,c2)=>label(512,720,bg,x=>{x.fillStyle=c2;x.fillRect(0,430,512,290);x.fillStyle=fg;x.textAlign='center';x.font='700 92px "Alegreya Sans",sans-serif';l.forEach((t,i)=>x.fillText(t,256,150+i*96));x.font='500 38px "Alegreya Sans",sans-serif';x.fillStyle='#f4f3ec';x.fillText(sub,256,500)});
    bag(-168,-6,.12,38,50,words('#e7e3d4','#31401f',['Peat','moss'],'no added fertiliser','#5b4128'));bag(-128,-10,-.10,36,44,words('#dfe6d2','#3b4a1e',['Sphagnum'],'long-fibre, dried','#7c8a3e'));bag(46,-8,.08,34,42,words('#f0efe9','#4a5552',['Perlite'],'coarse grade','#8b9694'));
    this.bagF=bag;this.words=words;this.terra=terra;this.potG=pot;
    // watering can
    const can=this.can=new THREE.Group(),cm=new THREE.MeshStandardMaterial({color:0xa3aaa9,roughness:.38,metalness:.45,side:THREE.DoubleSide});const lathe=(l,n=40)=>new THREE.LatheGeometry(l.map(q=>new THREE.Vector2(...q)),n);
    const add=g=>{const m=new THREE.Mesh(g,cm);m.castShadow=m.receiveShadow=true;can.add(m)};add(lathe([[0,0],[8.6,0],[8.8,.4],[8.4,17],[8.7,17.5],[8,17.5],[8,1]]));const M=new Mesher();M.rod([[-8,3.5,0],[-15,9,0],[-21,18,0],[-27,24,0],[-31,25,0]],t=>lerp(1.5,.62,t),12);M.rod([[-8,15,0],[-18,17,0],[-22,19.5,0]],.3,6);const hd=[];for(let i=0;i<=16;i++){const q=i/16;hd.push([lerp(-3,8.6,q)+Math.sin(q*PI)*5.5,lerp(17.5,4,q)+Math.sin(q*PI)*9.5,0])}M.rod(hd,.55,8);add(M.build());can.position.set(80,26.6,-8);can.rotation.y=.5;G.scene.add(can);
    // water butt
    const bt=mesh(lathe([[0,0],[22,0],[25,22],[26,44],[25,66],[22.5,86],[23.5,86.5],[23.5,88.5],[21.4,88.5],[21.4,70]],56),new THREE.MeshStandardMaterial({color:0x24402f,roughness:.55}));bt.position.set(-128,-6,-96);const bw=this.buttW=mesh(new THREE.CircleGeometry(21.5,40),SH.water,false);bw.rotation.x=-PI/2;bw.position.set(-128,76,-96);{const M=new Mesher();M.rod([[-112,196,-70],[-112,180,-74],[-124,150,-94],[-124,84,-96]],1.6,12);M.rod([[GH.x0,194,-70],[0,193,-70],[GH.x1,192,-70]],2.6,12);mesh(M.build(),this.paint)}
    // thermometers, with needles that tell the truth
    this.dials={};for(const[z,x,y]of[['cold',-88,151],['warm',80,151]]){const face=label(256,256,'#f3f2ea',c=>{c.translate(128,128);c.strokeStyle='#22302a';c.fillStyle='#22302a';c.textAlign='center';c.textBaseline='middle';c.font='600 25px "Alegreya Sans",sans-serif';for(let t=-10;t<=50;t+=2){const q=(t-20)/60*4.4-PI/2,m=t%10===0;c.lineWidth=m?5:2;c.beginPath();c.moveTo(Math.cos(q)*112,Math.sin(q)*112);c.lineTo(Math.cos(q)*(m?95:102),Math.sin(q)*(m?95:102));c.stroke();if(m)c.fillText(t,Math.cos(q)*74,Math.sin(q)*74)}c.font='500 22px "Alegreya Sans",sans-serif';c.fillText('°C',0,52)});
      const d=mesh(new THREE.CylinderGeometry(6.2,6.2,1.4,48),[steel,new THREE.MeshStandardMaterial({map:face,roughness:.3}),steel]);d.rotation.set(PI/2,PI/2,0);d.position.set(x,y,GH.z0+5);(this.dialM=this.dialM||{})[z]=d;const n=new THREE.Mesh(new THREE.BoxGeometry(.28,4.6,.1),new THREE.MeshStandardMaterial({color:0x9c1c3d,roughness:.4}));n.geometry.translate(0,1.7,0);n.position.set(x,y,GH.z0+5.8);G.scene.add(n);this.dials[z]=n}
  },
  /* the gallery: a timber floor on posts over the back of the cold house, stairs up the left wall, a rail, and a bench of its own.
     The roof above has holes over the hanging baskets, each with a rubber collar */
  loft(mesh,steel){
    const L=LOFT,wood=this.wood,B=new Beams(1/70),F=new Beams(1/70),y=L.y,t=3;
    F.box(L.x0,y-t,L.sz1,L.x1,y,L.z1).box(L.sx1,y-t,L.z0,L.x1,y,L.sz1);                                            // boards, with the stairwell left open
    B.box(L.sx1,y-12,L.z0-2,L.x1,y-t,L.z0+2).box(L.sx1-2,y-12,L.z0,L.sx1+2,y-t,L.sz1).box(L.x0,y-12,L.z1-4,L.x1,y-t,L.z1).box(L.x1-4,y-12,L.z0,L.x1,y-t,L.z1).box(L.x0,y-12,L.sz1,L.sx1,y-t,L.sz1+3);
    for(let x=L.sx1+30;x<L.x1-10;x+=34)B.box(x-2,y-10,L.z0,x+2,y-t,L.z1);                                          // joists
    for(const x of[L.sx1,-68,L.x1-2])B.box(x-2.2,0,L.z0-2,x+2.2,y-12,L.z0+2.4);B.box(L.sx1-2.2,0,L.sz1-2,L.sx1+2.2,y-12,L.sz1+2.4);   // posts
    // the rail round the open edges
    const R=new Beams(1/60),rh=y+94;R.box(L.sx1,rh-3,L.z0-1.6,L.x1,rh,L.z0+1.6).box(L.sx1,y+44,L.z0-1,L.x1,y+46.5,L.z0+1);R.add([L.sx1,rh-1.5,L.z0],[L.sx1,rh-1.5,L.sz1],3.2,3).add([L.sx1,y+45,L.z0],[L.sx1,y+45,L.sz1],2,2.5);
    for(let x=L.sx1;x<=L.x1;x+=12)R.box(x-.8,y,L.z0-.8,x+.8,rh-3,L.z0+.8);for(let z=L.z0+12;z<L.sz1;z+=12)R.box(L.sx1-.8,y,z-.8,L.sx1+.8,rh-3,z+.8);
    // the stairs: two strings, ten treads, a handrail on the open side
    const n=10,run=(L.sz1-L.sz0)/n,rise=y/n,S=new Beams(1/70),ang=Math.atan2(y,L.sz1-L.sz0);
    for(const x of[L.sx0+2.5,L.sx1-2.5])S.add([x,-6,L.sz0-6],[x,y-6,L.sz1+2],4,20,[0,Math.cos(ang),-Math.sin(ang)]);
    for(let i=1;i<=n;i++)S.box(L.sx0+4,rise*i-3,L.sz0+(i-1)*run-1.5,L.sx1-4,rise*i,L.sz0+i*run+.5);
    R.add([L.sx1-1,rise+88,L.sz0+run],[L.sx1-1,y+92,L.sz1],3.4,3.4);for(let i=1;i<n;i+=2)R.box(L.sx1-2,rise*i,L.sz0+i*run-.8,L.sx1,rise*i+88,L.sz0+i*run+.8);
    mesh(F.build(),wood);mesh(B.build(),wood);mesh(R.build(),this.paint);mesh(S.build(),wood);
    // a bench up here, against the house wall
    const D=new Beams(1/70),by=y+76,bz0=206,bz1=236,bx0=-106,bx1=-4;for(let i=0;i<6;i++){const w=(bz1-bz0)/6;D.box(bx0,by-2.2,bz0+i*w,bx1,by,bz0+i*w+w-1.2)}
    for(const x of[bx0+3,bx1-3,(bx0+bx1)/2])for(const z of[bz0+3,bz1-3])D.box(x-2.4,y,z-2.4,x+2.4,by-2.2,z+2.4);D.box(bx0,by-9,bz0-1,bx1,by-2.3,bz0+1);mesh(D.build(),wood);
    // roof holes: the glass shader cuts them, and a black rubber collar seals each one
    const hs=HOLES(),u=this.glassM.uniforms.uHole.value,rub=new THREE.MeshStandardMaterial({color:0x1a1b1a,roughness:.7});hs.forEach((h,i)=>{if(i<u.length)u[i].set(h.x,h.y,h.z,h.r);
      const c=mesh(new THREE.TorusGeometry(h.r+.6,1.1,10,40),rub);c.position.set(h.x,h.y,h.z);c.rotation.x=-PI/2-this.rs})},
  /* the walkway side: the house wall the greenhouse leans on, the glass ends, the partition and the potting bench */
  room(mesh,steel){
    const g=GH,S=G.scene,R=rng(77),wood=this.wood,clk=this.clk=[],zw=g.z1,dx0=150,dx1=234,dh=205;
    const uvs=(geo,su,sv)=>{const a=geo.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*su,a.getY(i)*sv);return geo};
    const brick=this.brick=SH.std(1024,1024,`vec4 paint(vec2 p){vec2 q=p*vec2(10.,30.);float r=floor(q.y);q.x+=fract(r*.5);vec2 f=fract(q),i=floor(q);float m=ss(0.,.045,f.x)*ss(1.,.955,f.x)*ss(0.,.10,f.y)*ss(1.,.90,f.y);float n=h1(i),k=fbm(p*40.+n*9.);vec3 b=mix(vec3(.34,.14,.09),vec3(.56,.29,.18),n*.7+.3*k);b=mix(b,vec3(.30,.27,.24),ss(.62,.95,fbm(p*5.))*.4);vec3 mo=vec3(.64,.61,.55)*(.75+.35*fbm(p*60.));return vec4(mix(mo,b,m),m*(.55+.3*k)+.1);}`,{bump:3,rough:.92});
    const wall=(x0,x1,y0,y1)=>{const w=x1-x0,h=y1-y0,m=mesh(uvs(new THREE.PlaneGeometry(w,h),w/215,h/195),brick,true,true);m.position.set((x0+x1)/2,(y0+y1)/2,zw);m.rotation.y=PI;return m};
    wall(HOUSE.x0,dx0,-8,520);wall(dx1,HOUSE.x1,-8,520);wall(dx0,dx1,dh,520);
    {const B=new Beams(1/60);B.box(HOUSE.x0-52,474,zw-46,HOUSE.x1+52,490,zw-40);mesh(B.build(),new THREE.MeshStandardMaterial({color:0x2a2724,roughness:.8}))}
    // the door into the house
    const dk=new THREE.MeshStandardMaterial({color:0x2c4a37,roughness:.5}),brass=new THREE.MeshStandardMaterial({color:0xb48f4c,roughness:.28,metalness:.9}),dm=(x,y)=>(x+y)/2;
    {const D=new Beams(1/60);D.box(dx0+2,0,zw-4,dx1-2,dh-3,zw-.5);for(const[y0,y1]of[[16,92],[106,192]])for(const[a,b]of[[dx0+11,dm(dx0,dx1)-4],[dm(dx0,dx1)+4,dx1-11]])D.box(a,y0,zw-5.4,b,y1,zw-4);const d=mesh(D.build(),dk);
      const F=new Beams(1/60);F.box(dx0-6,0,zw-7,dx0+2,dh+5,zw).box(dx1-2,0,zw-7,dx1+6,dh+5,zw).box(dx0-6,dh-3,zw-7,dx1+6,dh+6,zw);mesh(F.build(),this.paint);
      const kn=mesh(new THREE.SphereGeometry(2.4,20,14),brass);kn.position.set(dx0+12,101,zw-8);const kp=mesh(new THREE.CylinderGeometry(.8,.8,4,10),brass);kp.rotation.x=PI/2;kp.position.set(dx0+12,101,zw-5.5);
      clk.push({o:d,a:'mail',n:'The door to the house',h:'Letters come in here'})}
    // a rack for letters by the door
    {const B=new Beams(1/40);B.box(124,104,zw-1.6,146,134,zw-.2).box(124,104,zw-7,146,106,zw-1.5).box(124,104,zw-7,125.5,118,zw-1.5).box(144.5,104,zw-7,146,118,zw-1.5).box(124,112,zw-7.2,146,118,zw-5.8);const r=mesh(B.build(),wood);
      const pm=new THREE.MeshStandardMaterial({color:0xf2eee2,roughness:.8});this.env=[];for(let i=0;i<4;i++){const e=mesh(new THREE.BoxGeometry(17,11,.3),pm);e.position.set(135+(i-1.5)*.9,113+i*1.2,zw-3.2-i*.8);e.rotation.set(-.12,0,(i-1.5)*.08);e.visible=false;this.env.push(e)}
      clk.push({o:r,a:'mail',n:'Letter rack',h:'Read your letters'})}
    // a map of where the plants come from
    {const c=document.createElement('canvas');c.width=1024;c.height=640;const x=c.getContext('2d');drawWorld(x,1024,640,{paper:1});const m=mesh(new THREE.PlaneGeometry(92,57.5),new THREE.MeshStandardMaterial({map:cTex(c),roughness:.8}),false,true);m.position.set(62,166,zw-.6);m.rotation.y=PI;
      const B=new Beams(1/60);B.box(15,136.5,zw-1.6,109,138.5,zw-.2).box(15,193.5,zw-1.6,109,195.5,zw-.2).box(14.5,136.5,zw-1.6,16.5,195.5,zw-.2).box(107.5,136.5,zw-1.6,109.5,195.5,zw-.2);mesh(B.build(),wood);
      clk.push({o:m,a:'trip',n:'Map of the world',h:'Plan a trip to see plants in the wild'})}
    // potting bench along the back wall of the cold house
    {const B=new Beams(1/70),x0=-178,x1=-32,z0=200,z1=236,y=88;B.box(x0,y-3.4,z0,x1,y,z1);for(const x of[x0+3,x1-3])for(const z of[z0+3,z1-3])B.box(x-2.6,0,z-2.6,x+2.6,y-3.4,z+2.6);B.box(x0,28,z0+2,x1,30.6,z1-2).box(x0,y,z1-2.4,x1,y+16,z1-.4).box(x0,y,z0-.4,x0+1.6,y+4,z1).box(x1-1.6,y,z0-.4,x1,y+4,z1);const b=mesh(B.build(),wood);
      const tp=this.terra,pg=this.potG,a=pg(6,11),c=pg(8.5,15);for(let i=0;i<4;i++){const m=mesh(a,tp);m.position.set(-160,y+i*2.6,216);m.rotation.y=R()*6}for(let i=0;i<3;i++){const m=mesh(c,tp);m.position.set(-138,y+i*3.4,222);m.rotation.y=R()*6}
      const tray=new Beams(1/40);tray.box(-110,y,206,-74,y+5,228);const t=mesh(tray.build(),new THREE.MeshStandardMaterial({color:0x1d1f1e,roughness:.5}));const so=mesh(new THREE.PlaneGeometry(34,20),this.soilTray||(this.soilTray=SH.soil.peat.clone()),false,true);so.rotation.x=-PI/2;so.position.set(-92,y+4.4,217);
      const tin=new THREE.Group(),tm=new THREE.MeshStandardMaterial({color:0x8a2a2a,roughness:.35,metalness:.6}),tl=new THREE.Mesh(new THREE.CylinderGeometry(6,6,9,32),tm),tc=new THREE.Mesh(new THREE.CylinderGeometry(6.3,6.3,1.6,32),new THREE.MeshStandardMaterial({color:0xc9a54f,roughness:.3,metalness:.8}));tc.position.y=5;tin.add(tl,tc);tin.position.set(-60,y+4.5,214);tl.castShadow=tc.castShadow=true;S.add(tin);
      const cat=mesh(new THREE.BoxGeometry(21,1.2,28),[0,0,1,0,0,0].map(i=>i?new THREE.MeshStandardMaterial({map:label(420,560,'#f1ead6',x=>{x.fillStyle='#2f5d2a';x.fillRect(0,0,420,150);x.fillStyle='#f7f3e6';x.textAlign='center';x.font='700 64px Alegreya, Georgia, serif';x.fillText('Bogkeeper',210,80);x.font='500 34px "Alegreya Sans",sans-serif';x.fillText('plants by post',210,128);x.fillStyle='#2b2a26';x.font='600 40px Alegreya, Georgia, serif';x.fillText('Catalogue',210,230);x.fillStyle='#9c1c3d';for(let i=0;i<6;i++){x.beginPath();x.ellipse(110+(i%3)*100,330+Math.floor(i/3)*130,36,46,0,0,TAU);x.fill()}}),roughness:.7}):new THREE.MeshStandardMaterial({color:0xece6d4,roughness:.8})));cat.position.set(-36-14,y+.6,214);cat.rotation.y=.3;
      clk.push({o:cat,a:'shop',n:'Plant catalogue',h:'Order plants, seeds and pollen'},{o:tin,a:'seeds',n:'Seed tin',h:'Your seeds, pollen and insects'},{o:b,a:'seeds',n:'Potting bench',h:'Your seeds, pollen and insects'},{o:t,a:'seeds',n:'Seed tray',h:'Sow seeds'})}
    // glass gables and low walls at the ends
    const gab=new THREE.BufferGeometry();gab.setAttribute('position',new THREE.Float32BufferAttribute([0,g.eave,g.z0,0,g.eave,g.z1,0,g.ridge,g.z1],3));gab.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1],2));gab.setAttribute('normal',new THREE.Float32BufferAttribute([1,0,0,1,0,0,1,0,0],3));
    for(const x of[g.x1,g.part]){const m=new THREE.Mesh(gab,x===g.part?this.dryM:this.glassM);m.position.x=x;m.renderOrder=3;m.raycast=()=>{};S.add(m)}
    {const K=new Beams(1/90),lo=DOORZ[0]-4,hi=DOORZ[1]+4;S.add(this.west=this.endWall(g.x0));for(const x of[g.x1])for(let z=g.z0+2;z<g.z1-1;z+=14){let a=z+.2,b=Math.min(g.z1,z+13.8);if(x===g.x1&&b>lo&&a<hi){if(a<lo)b=lo;else if(b>hi)a=hi;else continue}K.box(x-1.5,-6,a,x+1.5,g.sill-4,b)}/* the boarding stops at the door posts */for(const[a,b]of[[34,98],[172,g.z1]])for(let z=a;z<b-1;z+=14)K.box(g.part-1.2,0,z+.2,g.part+1.2,g.sill-4,Math.min(b,z+13.8));mesh(K.build(),this.paint)}
    for(const[a,b]of[[34,98],[172,g.z1]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(b-a,g.eave-g.sill),this.dryM);m.position.set(g.part,(g.sill+g.eave)/2,(a+b)/2);m.rotation.y=PI/2;m.renderOrder=3;m.raycast=()=>{};S.add(m)}
    {const B=new Beams();B.add([g.part,g.sill,34],[g.part,g.sill,98],3.4,4).add([g.part,g.sill,172],[g.part,g.sill,g.z1],3.4,4);for(const z of[66,206])B.add([g.part,g.sill,z],[g.part,g.eave,z],1.5,3,[0,0,1]);mesh(B.build(),this.paint)}
    // thermometers set the climate
    for(const z in this.dialM)clk.push({o:this.dialM[z],a:'climate',n:ZNAME[z]+' thermometer',h:'Set the heating, shade and humidity'});
  },
  weather(){
    const n=1700,g=new THREE.BufferGeometry(),p=new Float32Array(n*6),R=rng(77);for(let i=0;i<n;i++){const x=R.r(-420,470),z=-75-Math.pow(R(),1.4)*760,y=R()*520;p.set([x,y,z,x,y,z+.001],i*6)}g.setAttribute('position',new THREE.BufferAttribute(p,3));const e=new Float32Array(n*2);for(let i=0;i<n;i++)e[i*2+1]=1;g.setAttribute('e',new THREE.BufferAttribute(e,1));
    this.rainM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uA:{value:0},uC:DEW_U.uAmb,uB:{value:Array.from({length:8},()=>new THREE.Vector4(1,0,1,0))}},vertexShader:'attribute float e;uniform float uT;uniform vec4 uB[8];varying float vA;void main(){vec3 p=position;p.y=mod(p.y-uT*900.,520.);p.x+=e*1.4;vec3 w=(modelMatrix*vec4(p,1.)).xyz;w.y=p.y+e*13.;vA=1.;for(int i=0;i<8;i++)if(w.x>uB[i].x&&w.x<uB[i].y&&w.z>uB[i].z&&w.z<uB[i].w)vA=0.;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'uniform float uA;uniform vec3 uC;varying float vA;void main(){if(vA<.99)discard;gl_FragColor=vec4(uC*1.5,uA);}'});
    this.rainL=new THREE.LineSegments(g,this.rainM);this.rainL.frustumCulled=false;this.rainL.raycast=()=>{};this.rainL.userData.keep=1;G.scene.add(this.rainL);
    // droplets used by the watering can, sprays and drips
    const m=dewMaterial({rg:0});m.u.uRg.value=0;this.dropN=420;const d=this.drops=new THREE.InstancedMesh(SH.drop[1],m,this.dropN);d.frustumCulled=false;d.count=0;d.raycast=()=>{};G.scene.add(d);this.parts=[];
  },
  spurt(p,v,r,life=1.2,o={}){if(this.parts.length<this.dropN)this.parts.push({p:p.clone(),v,r,life,t:0,g:o.g===undefined?480:o.g,floor:o.floor===undefined?-1e9:o.floor,drag:o.drag||0})},
  stepDrops(dt){
    const a=this.parts,I=this.drops,q=this._q||(this._q=new THREE.Object3D()),u=new THREE.Vector3(0,1,0),n=new THREE.Vector3();let c=0;
    for(let i=a.length-1;i>=0;i--){const d=a[i];d.t+=dt;d.v.y-=d.g*dt;if(d.drag)d.v.multiplyScalar(Math.exp(-dt*d.drag));d.p.addScaledVector(d.v,dt);if(d.t>d.life||d.p.y<d.floor){if(d.p.y<d.floor&&d.r>.05&&Math.random()<.22)this.spurt(d.p.clone().setY(d.floor+.05),new THREE.Vector3((Math.random()-.5)*30,25+Math.random()*25,(Math.random()-.5)*30),d.r*.45,.2);a[i]=a[a.length-1];a.pop()}}
    for(const d of a){const s=d.v.length();q.position.copy(d.p);q.quaternion.setFromUnitVectors(u,n.copy(d.v).multiplyScalar(1/(s||1)));const k=1+Math.min(3.2,s*.016);q.scale.set(d.r/Math.sqrt(k),d.r*k,d.r/Math.sqrt(k));q.updateMatrix();I.setMatrixAt(c++,q.matrix)}
    I.count=c;if(c)I.instanceMatrix.needsUpdate=true;
  },
  /* the bladderwort's other half: what happens under the soil, shown about ten times life size */
  under(){
    const g=this.ug=new THREE.Group();g.position.set(0,-3000,0);g.visible=false;G.scene.add(g);const R=rng(12);
    const bg=new THREE.Mesh(new THREE.SphereGeometry(60,32,20),new THREE.MeshBasicMaterial({color:0x0d0805,side:THREE.BackSide,fog:false}));g.add(bg);
    const q=new THREE.Object3D(),gm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8}),gr=new THREE.InstancedMesh(SH.perlG,gm,520);for(let i=0;i<520;i++){const z=-3.5-Math.pow(R(),.8)*14;q.position.set(R.r(-19,19),R.r(-11,11),z);q.rotation.set(R()*6,R()*6,R()*6);const s=R.r(.4,1.7);q.scale.set(s*R.r(.6,1.6),s*.8,s);q.updateMatrix();gr.setMatrixAt(i,q.matrix);const b=R()<.10;gr.setColorAt(i,b?new THREE.Color(.42,.40,.36):new THREE.Color(.060,.034,.018).multiplyScalar(R.r(.5,1.7)))}g.add(gr);
    const M=new Mesher(),pts=[];for(let s=0;s<3;s++){const L=[];for(let i=0;i<=24;i++){const t=i/24;L.push([lerp(-15,15,t),(s-1)*3.6+Math.sin(t*5+s*2)*1.0,-1.6+s*.5+Math.sin(t*7+s)*.5])}M.rod(L,.13,8,{});for(let i=3;i<22;i+=3)pts.push([L[i+(s%2)],s])}
    const bl=this.blad=[],bgz=bladderGeo(),pale=m=>{m.u.cA.value.set('#dfe6bd');m.u.cB.value.set('#b4c488');return m},bm=pale(surf('utri'));bm.transparent=true;bm.opacity=.52;bm.depthWrite=true;bm.u.uTrans.value=1.2;bm.roughness=.15;
    pts.forEach(([p,s],i)=>{const d=R()<.5?1:-1,k=R.r(1.0,1.5),c=[p[0]+R.n()*.3,p[1]+d*1.25,p[2]+.3];const b=new THREE.Mesh(bgz,bm);b.position.set(...c);b.rotation.set(R.n()*.4,R.n()*.5,d>0?.1:-.4);const a1=new THREE.Vector3(.345*k,.04*k,0).applyEuler(b.rotation).toArray(),a2=new THREE.Vector3(.98*k,-d*.12*k,0).applyEuler(b.rotation).toArray(),e0=vadd(c,a1),e1=vadd(c,a2),e2=vadd(p,[a2[0]*.35,d*.35,.05]),sp=[];for(let j=0;j<=14;j++){const t=j/14,m=1-t;sp.push([0,1,2].map(x=>m*m*m*p[x]+3*m*m*t*e2[x]+3*m*t*t*e1[x]+t*t*t*e0[x]))}M.rod(sp,.055,7,{});b.renderOrder=2;g.add(b);bl.push({m:b,k,v:.35+R()*.3,in:R()<.4?1:0});const pr=new THREE.Mesh(SH.aphG,new THREE.MeshStandardMaterial({color:0x8a5a30,roughness:.5}));pr.scale.setScalar(.15*k);pr.visible=false;b.add(pr);pr.position.set(.08,-.05,0);bl[bl.length-1].p=pr;b.scale.set(k,k,k*.6)});
    const st=new THREE.Mesh(M.build(),pale(surf('utri')));g.add(st);
    const sw=new Mesher();sw.blob([0,0,0],[.16,.10,.10],{su:12,sv:9,dir:[1,0,0]});for(const s of[-1,1])sw.rod([[.12,.04,s*.03],[.22,.12,s*.12],[.20,.22,s*.2]],.008,4);sw.rod([[-.15,0,0],[-.27,-.02,0]],.015,4);const wg=sw.build(),wm=new THREE.MeshPhysicalMaterial({color:0xe6c48c,roughness:.2,transparent:true,opacity:.9,emissive:0x2a1c0a});this.swim=[];for(let i=0;i<9;i++){const m=new THREE.Mesh(wg,wm);m.scale.setScalar(1.5);m.position.set(R.r(-6,6),R.r(-3.4,3.4),R.r(-.5,1.2));g.add(m);this.swim.push({m,t:R()*9,tg:null})}
    this.fires=0;this.ugs={utricularia:g};this.uk='utricularia';
  },
  /* which close-up to show: the bladderwort's, the corkscrew plant's or the waterwheel's. The last two are made the first time they're needed */
  pickUnder(k){if(!this.ugs[k])this.ugs[k]=k==='genlisea'?this.underG():this.underA();if(this.uk===k)return;this.ug.visible=false;this.ug=this.ugs[k];this.uk=k},
  /* the corkscrew plant's trap, about ten times life size: a white stalk, a stomach, and two spiral arms with a slit winding round each */
  underG(){
    const g=new THREE.Group();g.position.set(0,-3000,0);g.visible=false;G.scene.add(g);const R=rng(31);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(60,32,20),new THREE.MeshBasicMaterial({color:0x0e0a06,side:THREE.BackSide,fog:false})));
    const q=new THREE.Object3D(),gr=new THREE.InstancedMesh(SH.perlG,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85}),420);
    for(let i=0;i<420;i++){q.position.set(R.r(-20,20),R.r(-13,13),-3.5-Math.pow(R(),.8)*14);q.rotation.set(R()*6,R()*6,R()*6);const s=R.r(.4,1.6);q.scale.set(s*R.r(.6,1.6),s*.8,s);q.updateMatrix();gr.setMatrixAt(i,q.matrix);gr.setColorAt(i,R()<.12?new THREE.Color(.42,.40,.36):new THREE.Color(.07,.045,.02).multiplyScalar(R.r(.5,1.6)))}g.add(gr);
    const wall=new THREE.MeshPhysicalMaterial({color:0xf2ead6,roughness:.25,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide}),M=new Mesher(),S=new Mesher(),Hr=new Mesher();
    M.rod([[0,13,0],[.2,9,0],[0,6.2,0]],.32,10);M.blob([0,4.9,0],[1.1,1.5,1.1],{su:20,sv:14});M.rod([[0,3.5,0],[0,1.5,0],[0,.3,0]],.38,10);
    const arms=[];for(const sd of[-1,1]){const P=[],L=[];for(let i=0;i<=80;i++){const t=i/80,a=sd*t*5*TAU,w=.7*smooth(0,.12,t),c=[sd*3.0*t+Math.cos(a)*w,-10.5*t,Math.sin(a)*w];P.push(c);const ps=t*26*TAU;L.push(vadd(c,[Math.cos(ps)*.31,0,Math.sin(ps)*.31]))}
      M.rod(P,.30,10);S.rod(L,.05,4);for(let i=6;i<78;i+=3){const c=P[i];Hr.rod([c,vadd(c,[(Math.random()-.5)*.3,.28,(Math.random()-.5)*.3])],.018,3)}arms.push(P)}
    const tm=new THREE.Mesh(M.build(),wall);tm.userData.gk='genTrap';tm.renderOrder=2;g.add(tm);g.add(new THREE.Mesh(S.build(),new THREE.MeshStandardMaterial({color:0x3e2e18,roughness:.6})));g.add(new THREE.Mesh(Hr.build(),new THREE.MeshStandardMaterial({color:0xd8ccae,roughness:.5})));
    const c=new Mesher();c.blob([0,0,0],[.36,.19,.19],{su:12,sv:8,dir:[1,0,0]});const cg=c.build(),cm=new THREE.MeshPhysicalMaterial({color:0xe8d8a0,roughness:.3,transparent:true,opacity:.85,emissive:0x221a08});
    this.gsw=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(cg,cm);m.position.set(R.r(-9,9),R.r(-9,6),R.r(-1,2));m.renderOrder=3;g.add(m);this.gsw.push({m,t:R()*9,st:0,to:null})}
    this.garms=arms;return g;
  },
  stepG(dt,T){
    for(const s of this.gsw){s.t+=dt;
      if(s.st===0){                                                    // swimming free. Now and then one heads for a slit
        if(!s.to||s.t>7){s.t=0;if(Math.random()<.5){const A=pick(this.garms),i=10+(Math.random()*65|0);s.arm=A;s.i=i;s.to=new THREE.Vector3(...A[i]).add(new THREE.Vector3((Math.random()-.5)*.7,0,(Math.random()-.5)*.7));s.aim=1}else{s.to=new THREE.Vector3((Math.random()-.5)*18,(Math.random()-.5)*16,Math.random()*2-.5);s.aim=0}}
        const d=s.to.clone().sub(s.m.position),L=d.length();d.multiplyScalar(1/(L||1));s.m.position.addScaledVector(d,Math.min(L,dt*1.5));s.m.rotation.z=Math.atan2(d.y,d.x)+Math.sin(T*7+s.t)*.2;s.m.rotation.y=Math.sin(T*3+s.t)*.4;
        if(s.aim&&L<.25){s.st=1;s.k=s.i;Snd.tick();this.fires++;Ev.fire('bladder')}}
      else{s.k-=dt*5;const A=s.arm;                                    // inside: up the arm, past hairs that only point one way, to the stomach
        if(s.k>0){const i=Math.floor(s.k),f=s.k-i,a=A[i],b=A[Math.min(80,i+1)];s.m.position.set(lerp(a[0],b[0],f),lerp(a[1],b[1],f),lerp(a[2],b[2],f));s.m.rotation.z=PI/2}
        else{const y=s.m.position.y+dt*1.2;s.m.position.set(s.m.position.x*.95,y,s.m.position.z*.95);if(y>4.6){s.st=0;s.to=null;s.m.position.set((Math.random()<.5?-1:1)*12,(Math.random()-.5)*10,.5)}}}}
  },
  /* a waterwheel shoot, about seven times life size, under tea-brown water. Water fleas bump into the traps, which snap shut */
  underA(){
    const g=new THREE.Group();g.position.set(0,-3000,0);g.visible=false;G.scene.add(g);const R=rng(47);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(60,32,20),new THREE.MeshBasicMaterial({color:0x2a200c,side:THREE.BackSide,fog:false})));
    const q=new THREE.Object3D(),sp=new THREE.InstancedMesh(SH.perlG,new THREE.MeshBasicMaterial({color:0x6a5a34}),260);for(let i=0;i<260;i++){q.position.set(R.r(-24,24),R.r(-14,14),R.r(-16,4));q.scale.setScalar(R.r(.03,.09));q.updateMatrix();sp.setMatrixAt(i,q.matrix)}g.add(sp);
    const M=new Mesher();M.rod([[-17,0,0],[0,.1,0],[17,-.1,0]],.16,10);g.add(new THREE.Mesh(M.build(),surf('aldStem')));
    const lob=new Mesher();lob.sheet(10,6,(u,v,z)=>{const hw=.5*Math.pow(Math.sin(PI*clamp(u*.92+.04)),.6)*v;z.x=u;z.y=hw*hw*1.1;z.z=hw;z.e=v});const LG=lob.build(),tm=surf('aldTrap');
    const pet=new Mesher(),H=new Insts();this.atr=[];
    for(let w=0;w<5;w++){const x0=-10+w*5;for(let j=0;j<8;j++){const a=j/8*TAU+w*.4,U=[0,Math.cos(a),Math.sin(a)],T0=[1,0,0],Wv=vcross(U,T0),P0=vadd([x0,0,0],U,.15),P1=vadd(P0,U,2.4);
      pet.sheet(4,2,(u,v,z)=>{const p=vadd(vadd(P0,U,2.4*v),T0,lerp(.1,.5,v)*(u*2-1));z.x=p[0];z.y=p[1];z.z=p[2]});
      for(let b=0;b<4;b++){const e=(b-1.5)*.3,d=vnorm(vadd(vadd(vscale(U,Math.cos(e)),Wv,Math.sin(e)),T0,.12));H.add(P1,d,3.6,.035,[.6,.72,.42])}
      const piv=new THREE.Group();piv.position.set(...P1);piv.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...U),new THREE.Vector3(...T0),new THREE.Vector3(...Wv)));g.add(piv);
      const Lt=1.7,A=new THREE.Mesh(LG,tm),B=new THREE.Mesh(LG,tm);A.scale.setScalar(Lt);B.scale.set(Lt,Lt,-Lt);piv.add(A,B);
      this.atr.push({A,B,ang:.55,st:0,t:0,c:new THREE.Vector3(...vadd(vadd(P1,U,Lt*.5),T0,.45))})}}
    g.add(new THREE.Mesh(pet.build(),surf('aldStem')));
    const hm=new THREE.InstancedMesh(hairGeo(),SH.hair,H.n);hm.instanceMatrix.array.set(H.m);hm.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(H.c),3);g.add(hm);
    const f=new Mesher(),e=new Mesher();f.blob([0,0,0],[.55,.42,.26],{su:14,sv:10,dir:[1,0,0]});f.blob([.55,.12,0],[.22,.2,.18],{su:10,sv:8});for(const s of[-1,1])f.rod([[.6,.2,s*.1],[.7,.65,s*.45],[.4,.95,s*.8]],.035,4);e.blob([.68,.16,0],[.09,.09,.09],{su:8,sv:6});
    const fg=f.build(),eg=e.build(),fm=new THREE.MeshPhysicalMaterial({color:0xe0c890,roughness:.25,transparent:true,opacity:.7,emissive:0x1a1206}),em=new THREE.MeshBasicMaterial({color:0x0a0806});
    this.flea=[];for(let i=0;i<7;i++){const m=new THREE.Group();m.add(new THREE.Mesh(fg,fm),new THREE.Mesh(eg,em));m.position.set(R.r(-12,12),R.r(-7,7),R.r(-2,3));g.add(m);this.flea.push({m,v:new THREE.Vector3(),t:R(),to:null})}
    return g;
  },
  stepA(dt,T){
    for(const r of this.atr){if(r.st===1){r.ang=Math.min(1.47,r.ang+dt/.05*1.0);r.t+=dt;if(r.t>16){r.st=2;if(r.flea){r.flea.held=null;r.flea.m.position.set((Math.random()<.5?-1:1)*14,(Math.random()-.5)*10,1);r.flea=null}}}
      else if(r.st===2){r.ang=Math.max(.55,r.ang-dt*.3);if(r.ang<=.55)r.st=0}r.A.rotation.x=-r.ang;r.B.rotation.x=r.ang}
    for(const s of this.flea){if(s.held){s.m.position.copy(s.held.c);continue}s.t-=dt;
      if(s.t<=0){s.t=.35+Math.random()*.4;if(!s.to||Math.random()<.15){const o=Math.random()<.6?pick(this.atr.filter(r=>r.st===0)):null;s.to=o?o.c.clone():new THREE.Vector3((Math.random()-.5)*24,(Math.random()-.5)*12,Math.random()*4-1)}
        const d=s.to.clone().sub(s.m.position).normalize();s.v.copy(d).multiplyScalar(5+Math.random()*3);s.m.rotation.z=Math.atan2(d.y,d.x)*.4}
      s.v.multiplyScalar(Math.exp(-dt*5));s.v.y-=dt*.8;s.m.position.addScaledVector(s.v,dt);
      for(const r of this.atr)if(r.st===0&&r.c.distanceTo(s.m.position)<.55){r.st=1;r.t=0;r.flea=s;s.held=r;s.to=null;Snd.tick();this.fires++;Ev.fire('bladder');break}}
  },
  stepUnder(dt,T){
    if(this.uk==='genlisea')return this.stepG(dt,T);if(this.uk==='aldrovanda')return this.stepA(dt,T);
    for(const b of this.blad){b.v=Math.max(0,b.v-dt*.035);b.m.scale.z=b.k*(.52+.48*b.v);b.p.visible=b.in>0}
    for(const s of this.swim){s.t+=dt;if((!s.tg&&!s.to)||s.t>(s.tg?14:9)){s.t=0;s.tg=Math.random()<.65?pick(this.blad.filter(b=>b.v<.25&&!b.in))||null:null;s.to=s.tg?null:new THREE.Vector3((Math.random()-.5)*15,(Math.random()-.5)*8,Math.random()*2-.4);if(!s.tg&&!s.to)s.to=new THREE.Vector3()}
      const to=s.tg?s.tg.m.localToWorld(new THREE.Vector3(-.62,.26,0)).sub(this.ug.position):s.to,d=to.clone().sub(s.m.position),L=d.length(),hop=Math.max(0,Math.sin(T*6+s.m.id))**3*3.4+.15;d.multiplyScalar(1/(L||1));s.m.position.addScaledVector(d,Math.min(L,dt*hop*2.4));s.m.rotation.z=Math.atan2(d.y,d.x)+Math.sin(T*9)*.15;
      if(s.tg&&L<.16){s.tg.v=1;s.tg.in=1;const b=s.tg;setTimeout(()=>b.in=0,24000);Snd.tick();this.fires++;Ev.fire('bladder');s.m.position.set((Math.random()<.5?-1:1)*12,(Math.random()-.5)*8,.5);s.tg=null;s.t=0}else if(!s.tg&&L<.6)s.t=9.1}
  },
  /* light and weather for this moment */
  last:-99,
  light(dt,T,w,o){                                        // o.steady: time is flying, so hold an even daylight
    let el=w.el,az=w.az,cl=w.cloud,rain=w.rain;if(o.steady){const d=doy();const s=solar(d,10.2);el=Math.max(26,s.el);az=s.az;cl=.22+.3*this.avgCloud(w,dt);rain=0}
    const lampOn=o.lamp&&el<7?smooth(7,-1,el)*(Magic.look()?.06:1):0,u=this;u.cl=u.cl===undefined?cl:u.cl+(cl-u.cl)*(1-Math.exp(-dt*(o.jump?99:1.4)));u.el=u.el===undefined||o.jump||Math.abs(el-u.el)>25&&!o.steady?el:u.el+(el-u.el)*(1-Math.exp(-dt*5));u.az=u.az===undefined||Math.abs(az-u.az)>90||o.jump?az:u.az+(az-u.az)*(1-Math.exp(-dt*5));u.lp=u.lp===undefined?lampOn:u.lp+(lampOn-u.lp)*(1-Math.exp(-dt*3));u.rn=(u.rn||0)+(rain-(u.rn||0))*(1-Math.exp(-dt*1.2));
    const key=[u.el*1.2,u.az*.8,u.cl*16,u.lp*9].map(Math.round).join();
    G.setSky(u.el,u.az,u.cl,u.lp);const z=o.zone,sh=z==='jungle'?.6:0;   // a forest roof dims everything; the shade cloth only what is under it (light.js)
    this.zs=this.zs===undefined?sh:this.zs+(sh-this.zs)*(1-Math.exp(-dt*3));G.sun.intensity*=1-this.zs;
    if((key!==this.key&&T-this.last>.12)||this.last<0){this.key=key;this.last=T;G.bakeEnv();G.shadowDirty=2;
      const c=new THREE.Color().copy(SKY.sunC).multiplyScalar(.30).add(new THREE.Color().copy(SKY.top).lerp(SKY.hor,.6).multiplyScalar(.85));for(const m of this.out)m.color.copy(c);G.scene.fog.color.copy(SKY.hor).multiplyScalar(1.1)}
    SKY.wind=.4+.8*u.cl;this.glassM.uniforms.uT.value=T;this.glassM.uniforms.uRain.value=u.rn;this.glassM.uniforms.uFog.value=clamp(smooth(9,0,w.T)*.45+u.rn*.12);G.skyU.uT.value=o.steady?T*.5:W.t*86400*.02%4000;
    this.rainL.visible=u.rn>.03;this.rainM.uniforms.uT.value=T%60;this.rainM.uniforms.uA.value=u.rn*.34;this.shade.material.opacity=W.set.warm.shade*.62;
    const h=hourOf(),C=W.set.cabinet,on=o.steady||(h>=6&&h<6+C.hours);this.cv=(this.cv===undefined?1:this.cv)+((on?1:0)-(this.cv===undefined?1:this.cv))*(1-Math.exp(-dt*6));this.cabL.intensity=this.cv*C.ppfd/380*5.5;this.led.color.setScalar(.05+this.cv*C.ppfd/380*5);if(C.fan)this.fan.rotation.z-=dt*26;
    for(const z in this.dials){const t=zoneEnv(z,w).T;this.dials[z].rotation.z=-(t-20)/60*4.4}
    if(Trip.on||Homes.at){const lx=clamp(o.tx,-170,220);G.lampL.position.set(lx,212,66);G.lampL.target.position.set(lx,92,-14);G.lampL.angle=.95;G.lampL.penumbra=.8}Shade.step(!!(Trip.on||Homes.at));if(!Trip.on&&!Homes.at&&!Shade.in&&SKY.elev<4){const k=smooth(4,-4,SKY.elev);SKY.expo*=1+.45*k;G.sun.intensity*=1+1.6*k}
    G.lampL.target.updateMatrixWorld();this.cabL.target.updateMatrixWorld();
  },
  avgCloud(w,dt){this.ac=this.ac===undefined?w.cloud:this.ac+(w.cloud-this.ac)*(1-Math.exp(-dt*.5));return this.ac}
};
