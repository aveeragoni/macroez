'use strict';
/* Bogkeeper: turns simulated plants into meshes and keeps them up to date as they grow. */
const Views={map:new Map(),get(id){return this.map.get(id)},queue:[],
  sync(dt,T){
    for(const[id,v]of this.map)if(!W.plants.includes(v.p)){v.dispose();this.map.delete(id)}
    for(const p of W.plants){let v=this.map.get(p.id);if(!v){v=new PlantView(p);this.map.set(p.id,v)}v.update(dt,T)}
    this.queue.sort((a,b)=>b.pri-a.pri);const t0=performance.now(),lim=this.hurry===true?1e9:this.hurry||(Cam.moving?3.5:6);
    for(const j of this.queue){if(performance.now()-t0>lim&&j.pri<90)break;j.v.build(j.o,j.key)}this.queue.length=0;
  }};
const SH={};                                              // shared geometry and materials
function shared(){
  SH.hair=hairMaterial();SH.drop=[0,1,2,3].map(d=>new THREE.IcosahedronGeometry(1,d));
  SH.water=new THREE.MeshPhysicalMaterial({color:0x2c2a14,roughness:.04,transparent:true,opacity:.72,envMapIntensity:1.5});
  SH.tray=new THREE.MeshPhysicalMaterial({color:0x1c1a12,roughness:.03,transparent:true,opacity:.55,envMapIntensity:1.4});
  const std=(w,h,body,o={})=>{const m=Bake.run(w,h,body,{wrapY:true,srgb:true}),b=Bake.run(w,h,body.replace('vec4 paint(','vec4 pnt(')+'\nvec4 paint(vec2 p){return pnt(p).aaaa;}',{wrapY:true});return new THREE.MeshStandardMaterial({map:m,bumpMap:b,bumpScale:o.bump||1,roughness:o.rough===undefined?.95:o.rough,...o.x})};
  SH.std=std;SH.glass=new THREE.MeshPhysicalMaterial({color:0xe6f0ec,roughness:.04,transparent:true,opacity:.20,side:THREE.DoubleSide,envMapIntensity:1.7,depthWrite:false});SH.pond=new THREE.MeshPhysicalMaterial({color:0x5c3c16,roughness:.03,transparent:true,opacity:.40,envMapIntensity:1.3,depthWrite:false});
  SH.soil={
    peat:std(1024,1024,`vec4 paint(vec2 p){float f=fbm(p*9.),g=fbm(p*70.);vec2 wp=vec2(fbm(p*60.),fbm(p*60.+9.))*1.5;vec3 c=cells(p*80.+wp,0.,.98),w=cells(p*38.+3.+wp,0.,.98);vec3 k=mix(vec3(.026,.015,.008),vec3(.115,.066,.036),f*.5+g*.5);k*=.62+.7*c.y;k*=.72+.5*ss(0.,.42,c.x);k*=.8+.4*w.y;float h=.25+.30*ss(0.,.5,w.x)*w.y+.30*c.y*ss(0.,.5,c.x)+.25*g;for(int i=0;i<3;i++){float a=float(i)*1.3+.4;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p*vec2(16.,46.);q.y+=.9*sin(q.x*1.9+float(i)*2.);vec2 d=floor(q);float l=ln(fract(q.y)-.5,.10)*step(.80,h1(d+float(i)*7.))*ss(0.,.12,fract(q.x))*ss(1.,.88,fract(q.x));k=mix(k,vec3(.25,.145,.065)*(.6+.8*h1(d)),l*.8);h+=l*.3;}return vec4(k,h);}`,{bump:6}),
    sphag:std(1024,1024,`vec4 paint(vec2 p){float f=fbm(p*7.);vec3 k=vec3(.16,.11,.05);float h=.2;for(int i=0;i<4;i++){float a=float(i)*1.1+.5;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*(p+.012*vec2(fbm(p*22.+float(i)),fbm(p*22.+9.+float(i))))*(30.+6.*float(i));q.y+=.8*sin(q.x*.9+float(i)*2.+h1(vec2(floor(q.y),3.))*4.);float s=abs(fract(q.y)-.5);float l=ln(s,.40)*step(.25,h1(vec2(floor(q.y),floor(q.x*.22+h1(vec2(floor(q.y),8.))*5.))));float id=h1(vec2(floor(q.y),float(i)));vec3 c=mix(vec3(.44,.33,.15),vec3(.70,.60,.34),id);k=mix(k,c*(.55+.6*l),l*.8);h=mix(h,.4+.12*float(i)+.2*l,l);}return vec4(k*(.7+.5*f),h);}`,{bump:6}),
    moss:std(1024,1024,`vec4 paint(vec2 p){float f=fbm(p*7.);vec3 k=vec3(.13,.09,.04);float h=.2;for(int i=0;i<4;i++){float a=float(i)*1.1+.5;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*(p+.012*vec2(fbm(p*22.+float(i)),fbm(p*22.+9.+float(i))))*(30.+6.*float(i));q.y+=.8*sin(q.x*.9+float(i)*2.+h1(vec2(floor(q.y),3.))*4.);float s=abs(fract(q.y)-.5);float l=ln(s,.40)*step(.25,h1(vec2(floor(q.y),floor(q.x*.22+h1(vec2(floor(q.y),8.))*5.))));float id=h1(vec2(floor(q.y),float(i)));vec3 c=mix(vec3(.40,.31,.14),vec3(.66,.57,.33),id);k=mix(k,c*(.55+.6*l),l*.8);h=mix(h,.4+.12*float(i)+.2*l,l);}return vec4(k*(.7+.5*f),h);}`,{bump:6}),
    grit:std(1024,1024,`vec4 paint(vec2 p){float f=fbm(p*9.),g=fbm(p*90.);vec3 k=vec3(.055,.034,.020)*(.5+g);float h=.1+.2*g;for(int i=0;i<3;i++){float s=i==0?88.:i==1?56.:34.;vec3 c=cells(p*s+float(i)*3.1,s,.9);float r=(.30+.16*fract(c.y*7.3));float m=step(i==0?.35:i==1?.55:.76,c.y)*ss(r,r*.72,c.z+(fbm(p*s*1.7)-.5)*.25);float t=fract(c.y*13.7);vec3 q=t<.38?vec3(.52,.43,.31):t<.66?vec3(.62,.60,.55):t<.86?vec3(.20,.115,.06):vec3(.36,.33,.30);k=mix(k,q*(.65+.5*g)*(1.1-.9*c.z),m);h=mix(h,.35+.18*float(i)+.45*(1.-c.z/r*.8),m);}return vec4(k*(.75+.45*f),h);}`,{bump:6}),
    loam:std(1024,1024,`vec4 paint(vec2 p){float f=fbm(p*9.),g=fbm(p*80.);vec2 wp=vec2(fbm(p*34.),fbm(p*34.+9.))*1.9;vec3 c=cells(p*62.+wp,0.,.98),w=cells(p*24.+3.+wp,0.,.98);vec3 k=mix(vec3(.020,.012,.007),vec3(.105,.062,.034),f*.4+g*.6);k*=.6+.7*c.y;k*=.6+.6*ss(0.,.45,c.x);k*=.75+.5*w.y;float h=.2+.34*ss(0.,.5,w.x)*w.y+.32*c.y*ss(0.,.5,c.x)+.22*g;for(int i=0;i<2;i++){float a=float(i)*1.7+.6;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p*vec2(13.,30.);vec2 d=floor(q);float l=ss(.34,.20,abs(fract(q.y)-.5+.25*(g-.5)))*ss(.04,.16,fract(q.x))*ss(.96,.84,fract(q.x))*step(.88,h1(d+float(i)*5.));k=mix(k,vec3(.21,.125,.060)*(.55+.8*g),l);h=mix(h,.75+.15*g,l);}return vec4(k,h);}`,{bump:5})
  };
  const pl=(c,r=.5)=>new THREE.MeshStandardMaterial({color:c,roughness:r,side:THREE.DoubleSide,envMapIntensity:.7});
  SH.plast={p9:pl(0x23301f),p12:pl(0x1d1f1e),p17:pl(0x2a2321),b20:pl(0xc8683f,.55)};SH.saucer=pl(0x17191a,.35);
  SH.wire=new THREE.MeshStandardMaterial({color:0x70716c,roughness:.35,metalness:.8});
  SH.perl=new THREE.MeshStandardMaterial({color:0xd9d5ca,roughness:.95});SH.perlG=new THREE.IcosahedronGeometry(1,1);{const a=SH.perlG.attributes.position;for(let i=0;i<a.count;i++){const k=.8+.4*hash1(Math.round(a.getX(i)*50)+Math.round(a.getY(i)*50)*3.1+Math.round(a.getZ(i)*50)*7.7);a.setXYZ(i,a.getX(i)*k,a.getY(i)*k,a.getZ(i)*k)}SH.perlG.computeVertexNormals()}
  /* loose pieces that lie on the soil: crumbs, dried moss strands and the starry heads of living moss */
  {const g=SH.crumbG=new THREE.IcosahedronGeometry(1,1),a=g.attributes.position,u=g.attributes.uv;for(let i=0;i<a.count;i++){const k=.62+.66*hash1(Math.round(a.getX(i)*40)*1.3+Math.round(a.getY(i)*40)*3.7+Math.round(a.getZ(i)*40)*9.1);a.setXYZ(i,a.getX(i)*k,a.getY(i)*k,a.getZ(i)*k);u.setXY(i,.3+u.getX(i)*.05,.3+u.getY(i)*.05)}g.computeVertexNormals();
    const small=m=>{const g=m.build(),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,.4+u.getX(i)*.03,.4+u.getY(i)*.09);return g};
    const st=new Mesher(),R=rng(4),P=[];for(let i=0;i<=11;i++){const t=i/11;P.push([t-.5,.055*Math.sin(t*PI)+.02*Math.sin(t*9),.20*Math.sin(t*3.6)+.07*Math.sin(t*8+1)])}st.rod(P,t=>.030*(1-.55*t)+.004,5);
    for(let i=1;i<11;i++)for(const e of[-1,1]){const p=P[i],l=R.r(.07,.15),a=R.r(.4,1.1)*e,up=R.r(0,.5);st.rod([p,[p[0]+Math.cos(a)*l*.55,p[1]+up*l*.5,p[2]+Math.sin(a)*l*.55],[p[0]+Math.cos(a)*l,p[1]+up*l*.2,p[2]+Math.sin(a)*l*1.05]],t=>.017*(1-.85*t),3)}SH.strandG=small(st);
    const cp=new Mesher();for(let r=0;r<3;r++){const n=[5,7,8][r],el=[1.15,.62,.12][r],l=[.42,.78,1][r];for(let i=0;i<n;i++){const a=(i+r*.5)/n*TAU,c=Math.cos(a),s=Math.sin(a),h=[];for(let j=0;j<4;j++){const t=j/3,q=l*(t*Math.cos(el)+.02);h.push([c*q,l*t*Math.sin(el)-(r===2?.28*t*t:0)+.1,s*q])}cp.rod(h,t=>.085*Math.sin(PI*Math.min(1,t*.8+.2))+.012,4)}}SH.capG=small(cp)}
  SH.aph=new THREE.MeshStandardMaterial({color:0x93b04a,roughness:.4});SH.aphG=new THREE.SphereGeometry(1,8,6);SH.aphG.scale(1,.75,.72);
  SH.seed=new THREE.MeshStandardMaterial({color:0x1a1512,roughness:.35});
  SH.pots={};for(const k in POTS){const P=POTS[k],r=P.r,h=P.h,pts=[],bk=k==='b20';
    const pr=P.aq?[[0,0],[r*.82,0],[r*.96,.5],[r*1.0,h*.45],[r*1.0,h],[r*.975,h],[r*.975,h*.45],[r*.93,.55],[0,.5]]:[[0,0],[r*(bk?.62:.74),0],[r*(bk?.66:.75),.15],[r*(bk?.90:.94),h-1.6],[r*(bk?.90:.94),h-1.5],[r*1.02,h-1.45],[r*1.04,h-.1],[r*1.02,h],[r*.965,h],[r*.95,h-.15],[r*.90,h-1.6],[r*.72,.4]];for(const[x,y]of pr)pts.push(new THREE.Vector2(x,y));
    const g=new THREE.LatheGeometry(pts,72);if(bk){const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),q=Math.hypot(x,z);if(y>.1&&y<h-1.5&&q>r*.63){const t=1+.018*Math.sin(Math.atan2(z,x)*14+y*.42);a.setX(i,x*t);a.setZ(i,z*t)}}}
    const n=bk?72:0;if(bk){const pts2=[];for(let i=0;i<=14;i++){const t=i/14;pts2.push(new THREE.Vector2(r*lerp(.66,.91,t)*1.004,lerp(.15,h-1.6,t)))}const s=new THREE.LatheGeometry(pts2,168),a=s.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),t=1.004+.020*Math.max(0,Math.sin(Math.atan2(z,x)*13+y*.40));a.setX(i,x*t);a.setZ(i,z*t)}s.computeVertexNormals();SH.ridge=s}
    g.computeVertexNormals();SH.pots[k]=g;
    const R=r*1.35,sp=[[0,0],[R*.86,0],[R*.9,.1],[R,2.5],[R*1.02,2.6],[R*.97,2.6],[R*.87,.3],[0,.25]].map(([x,y])=>new THREE.Vector2(x,y));P.sauG=new THREE.LatheGeometry(sp,56);P.sauR=R*.9;}
}
/* close up the soil gets small lumps, with darker hollows between them, and a second, finer layer of texture */
const LUMP={peat:1,loam:1.5,sphag:1.5,moss:1.5,grit:.6};
const soilC=(x,z,s)=>{const a=1-Math.abs(noise2(x*2.9+7,z*2.9,s%5)),b=noise2(x*6.3,z*6.3+3,s%11);return(.052*a*a*a+.026*Math.abs(b))*smooth(.25,1.5,Math.hypot(x,z))};
function soilDetail(m){
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_pars_fragment>','#include <map_pars_fragment>\nvec2 sF(vec2 u){return abs(fract((u*3.7+.37)*.5)*2.-1.);}')
    .replace('#include <map_fragment>','#include <map_fragment>\n{float l=dot(texture2D(map,sF(vMapUv)).rgb,vec3(1.))/max(.006,dot(textureLod(map,vec2(.5),10.).rgb,vec3(1.)));diffuseColor.rgb*=mix(1.,clamp(l,.3,2.1),.6);}')
    .replace('#include <bumpmap_pars_fragment>',THREE.ShaderChunk.bumpmap_pars_fragment.replace('uniform float bumpScale;','uniform float bumpScale;\nfloat sB(vec2 u){return texture2D(bumpMap,u).x+.42*texture2D(bumpMap,sF(u)).x;}').replace(/texture2D\( bumpMap, ([^)]*) \)\.x/g,'sB( $1 )'))};
  m.customProgramCacheKey=()=>'soil';return m}
const soilY=(x,z,s)=>.16*noise2(x*.55,z*.55,s%9)+.07*noise2(x*1.9,z*1.9,s%7);
function tagTexture(t,bg){const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d');x.fillStyle=bg||'#f4f3ec';x.fillRect(0,0,128,512);x.save();x.translate(64,18);x.rotate(PI/2);x.fillStyle='#23262e';x.textBaseline='middle';let s=54;const set=()=>x.font='600 '+s+'px Alegreya, Georgia, serif';set();while(x.measureText(t).width>360&&s>22){s-=2;set()}x.fillText(t,0,0);x.restore();const q=new THREE.CanvasTexture(c);q.colorSpace=THREE.SRGBColorSpace;q.anisotropy=8;return q}

const UMB={flava:3.6,leucophylla:3.4,purpurea:1.6};
const SOW_OFF={triantha:.3,byblis:.1,drosophyllum:.25,roridula:.35,genlisea:.05,flava:2.1,leucophylla:1.9,purpurea:1.1,darlingtonia:1.9,heliamphora:1.5,cephalotus:.5,dionaea:.28,capensis:.12,spatulata:.06,ping:.12,ventrata:0};
/* the way a vine goes when it nears the roof. Up the slope of the glass where there is room, or else along the house */
function vineRun(s,soil,seed){const r=vineRun0(s,soil,seed);if(r){const h=houseOf(s),g=h===CAB?2:4;let z0=h.z0,z1=h.z1;if(h.mode===2){const y=(s.y+soil+r.top)/h.ridge,m=(z0+z1)/2,w=(z1-z0)/2*Math.sqrt(Math.max(.1,1-y*y));z0=m-w;z1=m+w}r.b=[h.x0+g-s.x,h.x1-g-s.x,z0+g-s.zz,z1-g-s.zz]}return r}
function vineRun0(s,soil,seed){const h=houseOf(s);if(!h)return null;const y0=s.y+soil,room=roofOf(h,s.zz)-y0,j=(seed*37%101)/101;
  if(h===CAB)return{top:Math.max(10,room-12),ring:12,d:[1,0,0],max:60};
  const m=(h.z0+h.z1)/2,top=clamp(room-34-j*8,12,96+j*12),sl=h.mode===1?(h.ridge-h.eave)/((h.z1-h.z0)/2):h.mode===2?0:(h.ridge-h.eave)/(h.z1-h.z0);
  if(sl>.05&&!s.loft){const up=h.mode===1?(s.zz<m?1:-1):1,end=h.mode===1?m-up*8:h===GH&&s.x<GH.part?128:h.z1-30,q=Math.hypot(1,sl),max=(end-s.zz)*up*q-BEND;if(max>90)return{top,d:[0,sl/q,up/q],max}}
  const x0=h===GH?(s.loft?LOFT.x0:s.x<GH.part?h.x0:GH.part):h.x0,x1=h===GH?(s.loft?LOFT.x1:s.x<GH.part?GH.part:h.x1):h.x1,rt=x1-s.x>s.x-x0,max=Math.max(10,Math.min(260,(rt?x1-s.x:s.x-x0)-32));
  return{top,d:[rt?1:-1,0,0],max}}
const LIFT=17;                                // Nepenthes on a bench stand on an upturned clay pot, so the pitchers can hang
const DRYC=new THREE.Color('#a08a62');
/* ---------- smooth growth ----------
   A growing leaf is built again every little while. Each time it starts from the shape that was on screen and slides into the new one,
   taking about as long as it will be until the next build, so the movement never stops and starts. */
const SLOTS=['hairM','dewM','insM'];
const Blend={
  /* hand the old points over to the new geometry. f: how far the old one had got, ring: points round a stalk that gets longer at the tip */
  hand(g0,g1,f,ring){const a=g0.attributes,b=g1.attributes,n=a.position.count,m=b.position.count;if(n!==m&&!(ring&&n>ring))return;const has=f<1&&a.p0;
    if(n===m&&!has){g1.setAttribute('p0',a.position);g1.setAttribute('n0',a.normal);return}
    const go=(x,y)=>{const r=new Float32Array(m*3);for(let i=0;i<m;i++){const j=(i<n?i:n-ring+i%ring)*3,k=i*3;for(let c=0;c<3;c++)r[k+c]=x?x[j+c]+(y[j+c]-x[j+c])*f:y[j+c]}return new THREE.BufferAttribute(r,3)};
    g1.setAttribute('p0',go(has&&a.p0.array,a.position.array));g1.setAttribute('n0',go(has&&a.n0.array,a.normal.array))},
  step(v,dt){v.mt=Math.min(1,v.mt+dt/v.md);const f=v.mt;for(const m of v.meshes)if(m.geometry.attributes.p0)m.material.u.uM.value=f;
    for(const s of SLOTS){const m=v[s];if(!m||!m.A0)continue;const A=m.instanceMatrix.array,a=m.A0,b=m.A1;for(let i=0;i<b.length;i++)A[i]=a[i]+(b[i]-a[i])*f;m.instanceMatrix.needsUpdate=true;if(f>=1)m.A0=m.A1=null}}};
const BSTEP=[1.2,.6,.28];                      // seconds between builds of one organ: far away, near, close up
const fx0=o=>o.k==='stem'||o.k==='carpet'||o.k==='tuft'||o.k==='trunk'||o.k==='scape';
class PlantView{
  constructor(p){this.p=p;this.gls=isGlass(p);this.g=new THREE.Group();this.org=new Map();this.seed=p.id*7+3;this.lod=-1;G.scene.add(this.g);this.sway=Math.random()*9;this.potKey='';this.spot=''}
  get spotO(){const s=SPOT[this.p.spot];if(this.p.sp!=='ventrata'||s.hook||s.wild||this.p.stage==='cut'||this.p.size<.3)return s;return this.rs&&this.rs.id===s.id?this.rs:(this.rs={...s,y:s.y+LIFT,lift:1})}
  soilFree(){for(const g of[this.soil0,this.soilF])if(g)g.dispose();this.soilF=null}
  dispose(){G.scene.remove(this.g);this.soilFree();this.g.traverse(o=>{if(o.geometry&&o.userData.own)o.geometry.dispose();if(o.material&&o.userData.ownM){o.material.dispose()}if(o.isInstancedMesh)o.dispose()})}
  soilTop(){const P=POTS[this.p.pot];return P.aq?2.6+(P.h-3.9)*clamp(this.p.wet):P.h-.62}
  /* how far above the soil the roof is, for a hanging basket under a hole; 0 elsewhere */
  cap(){const s=this.spotO;return s&&s.hole&&!s.wild?GH.roofY(s.zz)-s.y-this.soilTop():0}
  /* no hole above: which way the vine turns before it reaches the roof (see runAt in plants2.js) */
  run(){const s=this.spotO,p=this.p;if(!s||s.hole||p.sp!=='ventrata')return null;const k=s.id+(s.lift||0)+p.pot+GH.x0;if(this.rnK===k)return this.rn;this.rnK=k;return this.rn=vineRun(s,this.soilTop(),this.seed)}
  /* leaves inside a building press flat against the glass (1); those that went out through a roof hole lie on top of it (2) */
  wall(o,v){const s=this.spotO;if(!s||o.k==='stem'||o.k==='carpet')return 0;const h=houseOf(s);if(!h)return 0;if(h===CAB)return 1;if(h!==GH){if(this.hw===undefined||this.hwK!==s.id){this.hwK=s.id;this.hw=Math.min(s.x-h.x0,h.x1-s.x,s.zz-h.z0,h.z1-s.zz)<62||roofOf(h,s.zz)-s.y<150}if(!this.hw&&this.p.stemH<30)return 0}return v.above?2:1}
  buildPot(){
    const p=this.p,P=POTS[p.pot];if(this.pot){this.g.remove(this.pot);this.pot.traverse(o=>{if(o.userData.own&&o.geometry)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()});this.soilFree()}
    const g=this.pot=new THREE.Group(),hook=this.spotO.hook,mk=(geo,m,own)=>{const x=new THREE.Mesh(geo,m);x.castShadow=x.receiveShadow=true;x.userData.own=own;x.userData.plant=p.id;g.add(x);return x};
    const wild=this.spotO.wild,pm=potMat(p);const aq=P.aq&&!wild;if(!wild){mk(SH.pots[p.pot],aq?SH.glass:pm);if(p.pot==='b20')mk(SH.ridge,pm)}this.pond=null;if(aq){const w=this.pond=new THREE.Mesh(new THREE.CircleGeometry(P.r*.985,56),SH.pond);w.rotation.x=-PI/2;w.position.y=this.soilTop()+.04;w.renderOrder=2;w.userData.own=true;w.userData.plant=p.id;g.add(w)}const dz=p.dress&&DRESS[p.dress];
    const r=wild?P.r*(this.spotO.bed?1.5:2.6):P.r*.93,y0=aq?2.2:this.soilTop(),s=this.seed;const kind=dz?dz.c:SOILS[p.soil].c,lump=p.sp==='utricularia'||aq?0:LUMP[kind]||1;
    this.gy=(x,z,c=0)=>{const v=Math.hypot(x,z)/r;return y0+soilY(x,z,s)+(v>.9?-(v-.9)*2.2:0)+.12*(1-v*v)+c*lump*soilC(x,z,s)};
    const soilG=(nu,nv,c)=>{const M=new Mesher(),C=[];if(wild&&SP(p).flat)return M.build();M.sheet(nu,nv,(u,v,o)=>{const a=u*TAU,d=v*r,x=Math.cos(a)*d,z=Math.sin(a)*d;o.x=x;o.z=z;o.y=this.gy(x,z,c);o.u=x/14+.5;o.v=z/14+.5;const k=c&&lump?.58+.5*smooth(0,.052,soilC(x,z,s)+.05*(1-smooth(.25,1.5,d))):.9;C.push(k,k,k)},{wrap:true});const g=M.build();g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(C),3));return g};
    const sm=soilDetail(SH.soil[kind].clone());sm.vertexColors=true;this.soilM=sm;this.tint=dz&&dz.tint?new THREE.Color(...dz.tint):null;const so=mk(soilG(48,18,0),sm,true);this.soilG=lump&&so?()=>soilG(150,40,1):null;this.soil0=so.geometry;this.bits=this.bitM=null;so.castShadow=false;so.visible=!(wild&&SP(p).flat);so.userData.soil=1;this.soilMesh=so;
    if(dz&&dz.peb)g.add(pebbles(r,y0,s));
    if(!wild&&!aq&&lump&&!(dz&&dz.peb)){const R=rng(s+3),A=r*r*PI,long=kind==='sphag'||kind==='moss',live=dz&&dz.c==='moss',n=Math.round(Math.min(live?420:long?240:560,A*(live?3.2:long?1.9:5))),bm=this.bitM=sm.clone(),im=this.bits=new THREE.InstancedMesh(live?SH.capG:long?SH.strandG:SH.crumbG,bm,n),q=new THREE.Object3D(),c=new THREE.Color();bm.vertexColors=false;bm.onBeforeCompile=THREE.Material.prototype.onBeforeCompile;bm.bumpMap=null;
      for(let i=0;i<n;i++){const a=R()*TAU,d=lerp(.4,r*.93,Math.sqrt(R())),x=Math.cos(a)*d,z=Math.sin(a)*d,y=this.gy(x,z,1);let b;
        if(live){const k=R.r(.20,.36);q.position.set(x,y-.02,z);q.rotation.set(R.r(-.3,.3),R()*TAU,R.r(-.3,.3));q.scale.set(k,k*R.r(.7,1.1),k);b=R.r(1.2,2.1);c.setRGB(b*R.r(.9,1.15),b,b*R.r(.7,.95))}
        else if(long){const k=R.r(1.1,2.5)*Math.min(1,r/5);q.position.set(x,y+R.r(-.01,.05),z);q.rotation.set(R.r(-.5,.5),R()*TAU,R.r(-.07,.07),'YXZ');q.scale.set(k,k*R.r(.7,1.1),k*R.r(.8,1.9)*(R()<.5?-1:1));b=R.r(1.5,2.7);c.setRGB(b,b*R.r(.93,1),b*R.r(.74,.92))}
        else{const t=R(),chip=kind==='loam'&&t<.13,fib=kind==='peat'&&t<.06,k=.045+.13*Math.pow(R(),2.6)*(kind==='loam'?1.3:1);q.position.set(x,y+k*.12,z);q.rotation.set(chip||fib?R.r(-.25,.25):R()*6,R()*6,chip||fib?R.r(-.2,.2):R()*6);
          if(chip)q.scale.set(R.r(.18,.42),R.r(.035,.06),R.r(.07,.13));else if(fib)q.scale.set(R.r(.25,.5),.022,.028);else q.scale.set(k*R.r(.9,1.4),k*R.r(.6,.9),k);
          b=chip?R.r(2.2,3.4):fib?R.r(2.2,3.6):kind==='grit'?R.r(.6,3.2):R.r(.55,1.5);c.setRGB(b,b*(chip||fib?.86:.97),b*(chip||fib?.68:.92))}
        q.updateMatrix();im.setMatrixAt(i,q.matrix);im.setColorAt(i,c)}im.receiveShadow=true;im.castShadow=false;im.userData.n=n;g.add(im)}
    this.slod=undefined;
    if(kind!=='sphag'&&!dz&&!wild&&!aq){const R=rng(s),mo=kind==='moss',n=Math.round(clamp(r*r*(mo?3.6:p.soil==='pot'?.4:2),8,260)),im=new THREE.InstancedMesh(SH.perlG,SH.perl,n),q=new THREE.Object3D();for(let i=0;i<n;i++){const a=R()*TAU,d=Math.sqrt(R())*r*.95,x=Math.cos(a)*d,z=Math.sin(a)*d,k=mo?.08+.17*Math.pow(R(),1.6):.05+.12*Math.pow(R(),1.5);q.position.set(x,this.gy(x,z,.6)+k*.28,z);q.rotation.set(R()*6,R()*6,R()*6);q.scale.setScalar(k);q.updateMatrix();im.setMatrixAt(i,q.matrix)}im.castShadow=im.receiveShadow=true;g.add(im)}
    if(wild){this.water=null;this.tray=0}else if(aq){this.water=null;this.tray=0}else if(!hook){mk(P.sauG,SH.saucer);const w=this.water=new THREE.Mesh(new THREE.RingGeometry(P.r*.70,P.sauR,56,1),SH.tray);w.rotation.x=-PI/2;w.userData.own=true;g.add(w);this.tray=1}else{this.water=null;
      const top=44;for(let i=0;i<3;i++){const a=i/3*TAU+.4,W=new Mesher();W.rod([[Math.cos(a)*P.r,P.h-.3,Math.sin(a)*P.r],[Math.cos(a)*P.r*.5,P.h+(top-P.h)*.5,Math.sin(a)*P.r*.5],[0,top,0]],.09,6);mk(W.build(),SH.wire,true)}const W=new Mesher(),h=[];for(let i=0;i<=12;i++){const a=-1.2+i/12*4.2;h.push([0,top+2+Math.sin(a)*1.2,Math.cos(a)*1.1-.1])}W.rod([[0,top-.2,0],[0,top+1,0],...h],.13,6);mk(W.build(),SH.wire,true)}
    if(this.spotO.lift){const M2=new Mesher(),q=[[8.4,0],[8.4,.1],[8.9,.1],[8.9,2.6],[8.2,2.8],[6.1,LIFT-.6],[5.9,LIFT-.1],[1.1,LIFT-.1]];M2.sheet(48,q.length-1,(u,v,o)=>{const a=u*TAU,c=q[Math.round(v*(q.length-1))];o.x=Math.cos(a)*c[0];o.z=Math.sin(a)*c[0];o.y=c[1]-LIFT;o.u=u*3;o.v=v},{wrap:true,flip:true});mk(M2.build(),SH.clay||(SH.clay=new THREE.MeshStandardMaterial({color:0xa9623c,roughness:.92,side:THREE.DoubleSide})),true)}
    if(p.rib!==undefined&&p.rib<3){const z=rosette(p.rib),k=clamp(P.r/7,.62,1.2);z.scale.setScalar(k);z.position.set(P.r*.18,P.h*.66,P.r*.95);z.rotation.x=-.06;g.add(z)}
    // name tag
    const tg=new THREE.Mesh(new THREE.BoxGeometry(1.35,6.4,.06),[0,0,0,0,1,0].map(i=>i?new THREE.MeshStandardMaterial({map:tagTexture(pname(p),TAGC[p.tagc]&&TAGC[p.tagc].c),roughness:.4}):tagSide(p.tagc)));tg.position.set(-P.r*.62,y0+1.8,-P.r*.50);tg.rotation.set(-.10,.35,.06);tg.castShadow=true;tg.userData.own=true;g.add(tg);this.tag=tg;tg.visible=!wild||!!this.spotO.bed;
    if(p.stage==='seed'){const R=rng(s+5),im=new THREE.InstancedMesh(SH.aphG,SH.seed,14),q=new THREE.Object3D();for(let i=0;i<14;i++){const a=R()*TAU,d=Math.sqrt(R())*r*.6,x=Math.cos(a)*d,z=Math.sin(a)*d;q.position.set(x,this.gy(x,z,.8)+.035,z);q.rotation.y=R()*6;q.scale.setScalar(.055);q.updateMatrix();im.setMatrixAt(i,q.matrix)}g.add(im)}
    this.g.add(g);
  }
  /* fine soil only close up, one pot a frame */
  soilLod(l){
    if(l===2&&this.soilG&&!this.soilF){if(Views.tick===Views.soilT&&!Views.hurry)return;Views.soilT=Views.tick;this.soilF=this.soilG()}
    this.slod=l;this.soilMesh.geometry=l===2&&this.soilF||this.soil0;if(l===0&&this.soilF){this.soilF.dispose();this.soilF=null}
    const b=this.bits;if(b){b.visible=l>0;b.count=l===2?b.userData.n:Math.ceil(b.userData.n*.35)}}
  /* hanging pitchers and what is in them sit in their own group, so they can move clear of a wall in one piece */
  host(ov){return this.p.sp==='ventrata'&&ov.o.k==='leaf'?ov.tip:ov.in}
  toWorld(ov,a,leaf){const v=new THREE.Vector3(a[0],a[1],a[2]),H=leaf?ov.in:this.host(ov);H.updateWorldMatrix(true,false);return v.applyMatrix4(H.matrixWorld)}
  center(){const p=this.p,s=this.spotO;let y=this.soilTop()+clamp(p.size)*(GEO(p).cy||{flava:21,leucophylla:20,purpurea:6,darlingtonia:11,heliamphora:5,cephalotus:2,ventrata:-4,capensis:3.5,dionaea:2,aldrovanda:-.5,genlisea:1.2,triantha:12,byblis:8,drosophyllum:10,roridula:15}[p.sp]||1.2);if(p.sp==='ventrata'&&p.size<.4)y=this.soilTop()+3;return new THREE.Vector3(s.x,s.y+y,s.zz)}
  radius(){const z=clamp(this.p.size,.12,1.1);return(GEO(this.p).rad||{flava:37,leucophylla:36,purpurea:17,darlingtonia:20,heliamphora:11,cephalotus:8,ventrata:27,capensis:12,dionaea:9,ping:7,spatulata:4.2,utricularia:7,aldrovanda:10,genlisea:5,triantha:14,byblis:9,drosophyllum:16,roridula:15}[this.p.sp]||10)*(GEO(this.p).view||1)*(.35+.65*z)}
  update(dt,T){
    if(!this.p.wild&&!this.cgOK&&!Homes.here(this.p)&&SPOT[this.p.spot]){this.g.visible=false;this.gone=1;return}if(this.gone){this.gone=0;this.g.visible=true}   // at home: it is away in the community glasshouse
    const p=this.p,s=this.spotO,sk=p.spot+(s.lift||0)+(s.wild?p.pot:''),pk=p.pot+p.soil+(p.pc||'')+(p.dress||'')+(p.tagc||'')+(s.hook?1:0)+(s.lift||0)+pname(p)+p.stage+(p.rib===undefined?'':p.rib);
    if(this.spot!==sk){if(this.spot!==undefined)for(const[,v]of this.org)v.key='';this.spot=sk;this.g.position.set(s.x,s.wild?s.y-(POTS[p.pot].h-.62)-.15:s.y,s.zz)}
    if(pk!==this.potKey){this.potKey=pk;this.buildPot()}
    const C=G.camera.position,d=Math.hypot(C.x-s.x,C.y-s.y-10,C.z-s.zz),lod=Cam.plant===p.id||d<42?2:d<120?1:0;if(lod!==this.lod){this.lod=lod;for(const[,v]of this.org)this.setLod(v)}if(lod!==this.slod)this.soilLod(lod);
    if(this.org.size&&!Views.hurry&&(lod===0||lod===1&&p.h<=0)){this.adt=(this.adt||0)+dt;this.skp=((this.skp||0)+1)%3;if(this.skp)return;dt=this.adt}this.adt=0;   // far away or dead: every third frame is plenty
    this.soilM.color.setScalar(lerp(1.75,.72,smooth(.1,.9,p.wet)));if(this.tint)this.soilM.color.multiply(this.tint);this.soilM.roughness=lerp(1,.60,smooth(.55,1,p.wet));this.soilM.envMapIntensity=.75;if(this.bitM){this.bitM.color.copy(this.soilM.color);this.bitM.roughness=this.soilM.roughness;this.bitM.envMapIntensity=.75}
    this.tag.visible=!(Cam.plant===p.id&&Cam.g.dist<(p.sp==='spatulata'?9:21));
    if(this.water){const mm=trayMM(p);this.water.visible=mm>.6;this.water.position.y=.28+mm*.1}if(this.pond)this.pond.position.y=this.soilTop()+.04;
    if(this.gls!==isGlass(p))this.reglass();
    // organs
    const sp=SP(p),seen=new Set();
    if(p.sp==='utricularia'&&p.stage!=='seed'){const c={id:'c',k:'carpet',seed:this.seed,S:sp.S,g:1,red:.3,dead:p.h<=0?1:p.st.dry>.5?(p.st.dry-.5):0,crk:p.h<=0?p.crk:0,leg:0,prey:[],dew:0,droop:0,p:0,az:0};seen.add('c');this.organ(c,dt,T)}
    const grown=p.stage==='plant'||p.stage==='dead'&&!p.cutD;if(BUILD[p.sp].tuft&&grown){const c=this.tuftO||(this.tuftO={id:'t',k:'tuft',seed:this.seed,prey:[],dew:0,droop:0,p:0,az:0,g:1,leg:0,red:.2});c.S=sp.S*clamp(p.size,.15,1.1);c.dead=p.h<=0?1:clamp(smooth(.35,.9,p.dorm)*.8+(p.st.dry>.5?p.st.dry-.5:0));c.crk=p.h<=0?p.crk:0;c.win=smooth(.5,1,p.dorm);seen.add('t');this.organ(c,dt,T)}
    if(TRUNK[p.sp]&&grown){const c=this.trunkO||(this.trunkO={id:'k',k:'trunk',seed:this.seed,prey:[],dew:0,droop:0,p:0,az:0,g:1,leg:0,red:.3});c.h=TRUNK[p.sp](p)[0];c.S=clamp(p.size,.3,1.1);c.dead=p.h<=0?1:0;c.crk=p.h<=0?p.crk:0;seen.add('k');this.organ(c,dt,T)}
    if(p.sp==='ventrata'&&p.stemH>.2){const c={id:'s',k:'stem',seed:this.seed,S:Math.max(p.stS||0,clamp(p.size,.2,1.1)),h:p.stemH+.5,g:1,red:.3,dead:p.h<=0?1:0,crk:p.h<=0?p.crk:0,leg:0,prey:[],dew:0,droop:0,p:0,az:0};seen.add('s');this.organ(c,dt,T)}
    const L=p.organs.filter(o=>o.k!=='scape'),n=L.length;
    for(let i=0;i<n;i++){L[i].rank=(n-1-i)/Math.max(5,Math.min(n-1,sp.max+3));}
    for(const o of p.organs){seen.add(o.id);this.organ(o,dt,T)}
    for(const[id,v]of this.org)if(!seen.has(id)){this.g.remove(v.out);v.out.traverse(o=>{if(o.userData.own)o.geometry.dispose();if(o.userData.ownM)o.material.dispose();if(o.isInstancedMesh)o.dispose()});this.org.delete(id);G.shadowDirty=2}
    this.aphids();
  }
  aphids(){const p=this.p,n=p.pest>.06?Math.round(6+p.pest*70):0;if(n===this.an)return;this.an=n;if(this.aph){this.g.remove(this.aph);this.aph.dispose();this.aph=null}if(!n)return;
    const L=p.organs.filter(o=>o.dead<.3).slice(-4),q=new THREE.Object3D(),im=new THREE.InstancedMesh(SH.aphG,SH.aph,n),R=rng(9);let c=0;
    for(let i=0;i<n&&L.length;i++){const v=this.org.get(L[i%L.length].id);const m=v&&v.meshes.length&&v.meshes[0];if(!m)continue;const a=m.geometry.attributes.position,k=Math.floor(R()*a.count*.6),w=this.toWorld(v,[a.getX(k),a.getY(k),a.getZ(k)],1);this.g.worldToLocal(w);q.position.copy(w);q.rotation.set(R()*6,R()*6,0);q.scale.setScalar(R.r(.045,.085));q.updateMatrix();im.setMatrixAt(c++,q.matrix)}im.count=c;im.castShadow=true;this.aph=im;this.g.add(im)}
  organ(o,dt,T){
    const p=this.p,sp=SP(p),vine=p.sp==='ventrata'&&(p.stage!=='cut'||p.stemH>.2);let v=this.org.get(o.id);
    if(!v){v={out:new THREE.Group(),in:new THREE.Group(),tip:new THREE.Group(),meshes:[],key:'',o,cl:o.cl||0,vp:null,prey:new Map()};v.out.add(v.in);v.in.add(v.tip);this.g.add(v.out);this.org.set(o.id,v)}
    v.o=o;
    // lean: young leaves stand up, old ones lie down
    const fx=o.k==='stem'||o.k==='carpet'||o.k==='tuft'||o.k==='trunk',tp=o.k==='scape'||fx?0:p.stage==='cut'?(p.sp==='ventrata'?p.stemH>.2?.62:1.15:.22):lerp(sp.low>1?1.46:1.34,sp.low,smooth(0,1,o.rank));
    if(v.vp===null)v.vp=v.pb=tp;v.vp+=(tp-v.vp)*(1-Math.exp(-dt*(W.speed>2e4?3:.5)));
    if(p.sp==='ventrata'&&o.k==='leaf'){if(Math.abs(v.vp-v.pb)>.03)v.pb=v.vp}
    if(v.ag===undefined)v.ag=o.rank||0;v.ag+=((o.rank||0)-v.ag)*(1-Math.exp(-dt*(W.speed>2e4?3:1)));const age=v.ag,off=(SOW_OFF[p.sp]||0)*clamp(p.size)*(.25+age*1.1)*(o.k==='scape'?.15:1)+(o.k==='scape'&&UMB[p.sp]?UMB[p.sp]*clamp(p.size):0),y0=this.soilTop();
    if(o.k==='scape'&&o.ox!==undefined){v.out.position.set(o.ox,y0,o.oz)}
    else{let x=Math.cos(o.az)*off,z=Math.sin(o.az)*off,y=y0;const c=o.cr||0;if(c){const a=c*2.4+.7,r=(p.sp==='ventrata'?3.5:sp.trap==='pit'?3.2:2.6)*Math.sqrt(c)*clamp(p.size);x+=Math.cos(a)*r;z+=Math.sin(a)*r}if(vine&&(o.k==='leaf'||o.k==='scape')){const cp=this.cap(),q=vineAt(this.seed,o.k==='scape'?p.stemH:o.hgt||0,cp,this.run());v.above=cp>0&&q[1]>cp+1;x+=q[0];y+=q[1];z+=q[2]}if(!fx&&!sp.flat&&!vine){const R=POTS[p.pot].r*(this.spotO.bed?1.5:this.spotO.wild?2.6:.93),q=Math.min(1,(x*x+z*z)/(R*R));y+=soilY(x,z,this.seed)+.12*(1-q)-.03}else if(!fx&&!sp.flat)y+=.05;if(p.sp==='spatulata'||p.sp==='ping'||p.sp==='dionaea')y+=(.02+.3*clamp(p.size))*(1-age);if(p.sp==='capensis')y+=.5*clamp(p.size);if(p.sp==='ping')y+=.22*clamp(p.size*1.5);if(p.stage==='cut'&&!vine)y-=.1+(p.sp==='ventrata'?.4:0);if(sp.flat&&!fx)y=y0-.15;else if(TRUNK[p.sp]&&!fx&&(p.stage==='plant'||p.stage==='dead'&&!p.cutD)){const[h,k]=TRUNK[p.sp](p);y+=o.k==='scape'?h*.85:h*(1-k*clamp(age))}v.out.position.set(x,y,z)}
    v.out.rotation.set(0,fx?0:-o.az,0);const hw=p.stage==='cut'&&p.how;if(hw==='deep')v.out.position.y-=vine?p.stemH*.8:1.1;else if(hw==='inv'){v.out.position.y=2*y0+Math.max(1,p.stemH||3)-v.out.position.y;v.out.rotation.x=PI}
    const sw=(o.k==='scape'?.02:.006)*Math.sin(T*1.1+this.sway+(o.seed%9))*(SKY.wind||.5);v.in.rotation.z=sp.flat?0:(p.sp==='ventrata'?0:v.vp-v.pb)+sw;v.in.rotation.x=sp.flat?0:sw*.6;if(hw==='down')v.in.rotation.x+=PI;else if(hw==='base'&&!fx)v.in.rotation.z+=.6;
    /* growth is movement: a new organ rises from the crown, circles slowly as it grows (circumnutation, plain to see in time-lapse),
       bends toward the light, and some leaves wander sideways or lean */
    if(!fx&&!sp.flat&&p.stage!=='cut'){const so=this.spotO,gr=1-clamp(o.g===undefined?1:o.g),R0=(o.seed%997)/997,R1=(o.seed*7%991)/991,R2=(o.seed*13%983)/983;
      if(v.yw===undefined){v.yw=(R0-.5)*.42+(R1<.15?(R2<.5?-1:1)*.5:0);v.rx=p.sp==='ventrata'?0:(R2-.5)*.24;v.nph=R1*TAU}
      v.nph+=Math.min(dt*(W.speed||1)/5400*TAU,dt*2.6);const fast=Lapse.on||W.speed>600,amp=gr>0?(.06+.22*gr)*(fast?1:.4):0,lt=so.wild||so.hook?0:.26*Math.sin(-PI/2-o.az)*(o.k==='scape'?.5:1);
      if(o.k==='scape'){v.in.rotation.x+=Math.sin(v.nph)*amp*.6;v.in.rotation.z+=Math.cos(v.nph)*amp*.5}
      else{/* a growing leaf droops under its own weight until it firms up. Pitcher plants shake slowly as they grow, and about one leaf in three
           heads off sideways: Nepenthes leaves swing round, upright pitchers lean over; a little of it stays when they are grown */
        const pit=sp.trap==='pit',up=pit&&p.sp!=='ventrata'&&p.sp!=='cephalotus',side=pit&&R1<.3?(R2<.5?-1:1)*(.35+.35*R0):0,sk=pit&&gr>0?Math.sin(T*(.5+.3*R0)+R2*TAU)*.1*Math.sqrt(gr):0,dr=(.26+.24*R0)*Math.pow(Math.sin(PI*Math.min(1,gr*1.15)),.7)*(up?.35:1);
        v.in.rotation.y=v.yw-lt*(1-.4*clamp(age))+Math.sin(v.nph)*amp+(up?0:side*(.5+.5*gr)*1.6+sk);v.in.rotation.x+=v.rx*(1-gr*.6)+(up?side*(.35+.65*gr)+sk:0);
        const baby=(p.sp==='dionaea'||p.sp==='capensis')&&p.size<.35&&o.k==='leaf';if(p.sp!=='ventrata')v.in.rotation.z+=Math.cos(v.nph)*amp*.22+(baby?-.6*(1-p.size/.35):-dr);else v.in.rotation.z+=-dr*.8+sk*.5}}
    if(v.pts){if(v.upT<0||(Views.tick+o.id)%10===0){v.upT=this.rest(v,o);if(v.up===undefined)v.up=v.upT}v.up+=(v.upT-v.up)*Math.min(1,dt*3);v.in.rotation.z+=v.up}
    // the trap snaps in real time, whatever speed the clock runs at
    const tc=o.cl||0;if(tc>v.cl+.4&&v.cl<.95)v.snap=1;
    if(v.snap){v.cl=Math.min(1,v.cl+dt/.13*(.35+v.cl*1.6));if(v.cl>=1)v.snap=0}else v.cl+=(tc-v.cl)*(1-Math.exp(-dt*6));
    if(v.mt<1)Blend.step(v,dt);
    if(this.lod===2||p.h<=0||!v.key||(Views.tick+o.id%8)%8===0){
      const q=this.lod===2?1:this.lod===1?.7:.4,r=(x,n)=>Math.round((x||0)*n);let key;
      if(o.k==='carpet')key='c'+r(p.size,14)+r(q,10)+p.pot+'_'+r(o.dead,3);else if(o.k==='stem')key='s'+r(o.h,6)+'_'+r(o.S,40)+'_'+r(this.cap(),1)+(this.run()?'r'+r(this.rn.top,1)+this.rn.d:'');
      else if(o.k==='tuft')key='t'+r(o.S,40)+'_'+r(o.dead,16)+'_'+r(o.win,4)+q;else if(o.k==='trunk')key='k'+r(o.h,8)+'_'+r(o.S,40)+'_'+r(o.dead,2);else if(o.k==='scape')key='f'+r(o.g,150)+'_'+r(o.fl,p.sp==='capensis'||p.sp==='spatulata'?120:60)+'_'+r(o.fade,24)+'_'+r(o.pod,18)+'_'+r(p.male?1:0,1);
      else key=r(o.g,o.g<1?160:1)+'_'+r(o.leg,20)+'_'+r(o.droop,40)+'_'+r(v.cl,v.snap?60:80)+'_'+r(v.pb,30)+'_'+(sp.trap==='sticky'?r(o.dew,10)+'_'+q+'_'+r(o.dead,8)+'_'+r(o.red,8)+'_'+o.prey.map(b=>r(b.b,60)+':'+r(b.s,20)).join():'')+(p.sp==='ventrata'?r(o.pg,o.pg<1?260:1)+(o.nop?'n':'')+p.pot+(this.spotO.hook?'H':this.spotO.lift?'L':''):'')+(o.prey.length&&sp.trap==='snap'?'p':'')+(sp.ageKey?'a'+Math.floor((o.age||0)/3):'')+(sp.bugs&&p.bugs?'b':'')+(o.win&&sp.flat?'w'+r(this.soilTop(),1):'');
      if(o.crk>.03||o.pcr>.03)key+='_x'+r(o.crk,36)+'_'+r(o.pcr,36);
      if(key!==v.key){const gap=Play.T-(v.tb||-99);if(!v.key||v.snap||Views.hurry||gap>=BSTEP[Math.max(0,this.lod)])Views.queue.push({v:this,o,key,pri:v.snap?99:!v.key?60:(this.lod===2?40:10)+Math.min(15,gap*3)+Math.random()*3})}
    }
    // colours
    const dd=o.dead||0,wm=this.wall(o,v),pl=sp.trap==='pit'&&p.sp!=='ventrata'&&o.k==='leaf';
    if(p.sp==='ventrata'&&o.k==='leaf'){if(wm&&(v.lk!==v.key||(Views.tick+o.seed)%5===0||Views.hurry)){const nw=v.lk!==v.key;v.lk=v.key;Lean.hang(v,wm,nw?dt:dt*5,houseOf(this.spotO))}}
    else if(pl){if(wm&&(v.lk!==v.key||(Views.tick+o.seed)%9===0||Views.hurry)){const nw=v.lk!==v.key;v.lk=v.key;Lean.stand(v,nw?dt:dt*9,houseOf(this.spotO))}if(v.ln){const a=v.ln.length();if(a>1e-4)v.out.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(v.ln.clone().multiplyScalar(1/a),a))}}
    for(const m of v.meshes){const u=m.material.u;if(!u)continue;if(m.userData.deep)m.userData.deep.visible=this.lod===2&&(FP.on||Cam.plant===p.id);const ck=Math.max(o.crk||0,m.userData.grp==='p'?o.pcr||0:0);if(ck>0||m.userData.ck){const U=m.userData;if(U.b0===undefined){U.b0=u.uBump.value;U.c0=u.cD.value.clone()}U.ck=ck;u.uBump.value=U.b0*(1+1.6*ck);u.cD.value.copy(U.c0).lerp(DRYC,ck*(u.uX.value.y>.3?.18:.5))}if(u.uCut){const c=o.cutAt||0;if(u.uCut.value!==c){u.uCut.value=c;m.castShadow=!c;G.shadowDirty=2}}if(u.uFlo){const s=this.spotO;u.uFlo.value=s.wild&&!s.perch&&!sp.flat&&!fx&&m.userData.grp!=='p'?s.y+.02:-1e5}if(u.uWall){u.uWall.value=m.userData.grp==='p'||pl?0:wm;if(wm){const h=boxU(houseOf(this.spotO));u.uGHa.value=h.ua;u.uGHb.value=h.ub}}if(u.uBend){if(m.userData.grp!=='p'&&v.bd)u.uBend.value.set(v.bd.x,v.bd.y,v.bd.z,v.bw);}m.material.envMapIntensity=this.spotO.z==='cabinet'?.5:1;const pt=m.userData.grp==='p';u.uS.value.set(pt?Math.max(dd,o.pdead||0):m.userData.grp==='f'?Math.max(dd,(o.fade||0)*.95):dd,m.userData.ripe?(p.sp==='ventrata'?clamp((o.pr||0)*1.0)*(.35+.65*o.red):o.red):pt?o.red*(o.pg<POPEN?.12*smooth(.3,POPEN,o.pg):.12+.88*clamp((o.pr||0)*1.6)):o.red*lerp(.15,1,smooth(.25,1,o.g)),o.g<1&&!pt?(1-o.g)*.9:pt?(o.pg<POPEN?.46-.22*smooth(.4,POPEN,o.pg):.24*(1-clamp((o.pr||0)*2.5))):0,0);u.uT.value.set(clamp((p.st.salt||0)*.35+(p.st.soil||0)*.3+(p.n<.06?.10:0)+(1-p.h)*.35),p.mould*(dd>.3?1:.45)*(p.mould>.12?1:0),v.hot||0,0);u.uX.value.y=SURF[m.userData.mat].deadDark||0}
    if(v.dewM)v.dewM.visible=dd<.6&&o.dew>.04&&!o.cutAt;if(v.hairM)v.hairM.visible=!o.cutAt;
    this.preys(v,o,dt,T);
  }
  build(o,key){
    const v=this.org.get(o.id);if(!v)return;const p=this.p,sp=SP(p),B=BUILD[p.sp],gap=Play.T-(v.tb===undefined?1e9:v.tb),was=v.mt===undefined?1:v.mt,md=!v.key||v.snap||Views.hurry||this.lod<1||gap<0?0:gap<12?Math.max(.1,gap*1.06):2.5;v.key=key;v.tb=Play.T;v.md=md;v.mt=md?0:1;G.shadowDirty=2;
    const a={gls:this.gls,seed:o.seed,g:o.g,S:o.S,pitch:v.pb,leg:o.leg||0,droop:o.droop||0,red:o.red,dew:o.dew,q:this.lod===2?1:this.lod===1?.7:.4,dead:o.dead,cl:v.cl,win:o.win,prey:sp.trap==='sticky'?o.prey.map(b=>({s:b.s,b:b.b||0})):[],hasPrey:o.prey.length>0&&!(o.prey[0]||{}).husk,pg:o.pg,nop:o.nop,fill:o.fill,h:o.h,fl:o.fl,fade:o.fade,pod:o.pod,male:p.male!==false,v:GEO(p),age:o.age,bugs:p.bugs,depth:this.soilTop()-2.3,h:o.h};
    if(p.sp==='ventrata'&&o.k==='leaf'&&p.stage!=='cut'){const P=POTS[p.pot],s=this.spotO,q=v.out.position,c=Math.cos(o.az),n=Math.sin(o.az);a.env={fl:this.soilTop()-q.y,ph:(s.wild?this.soilTop():P.h+.1)-q.y,pr:s.wild?s.perch||0:P.r,lx:q.x*c+q.z*n,lz:-q.x*n+q.z*c,oy:q.y,hook:!!s.hook||!!s.perch,wild:!!s.wild,lift:s.lift?LIFT:0}}
    if(this.spotO.wild&&!sp.flat)a.gy=this.soilTop()-v.out.position.y;
    Mesher.fine=this.gls;let res;if(o.k==='scape')res=SCAPE[p.sp](a);else if(o.k==='carpet')res=B.carpet({...a,cover:clamp(p.size),rad:POTS[p.pot].r*.92,y:(x,z)=>{const r=POTS[p.pot].r*.93;return soilY(x,z,this.seed)+.12*(1-(x*x+z*z)/(r*r))+.02},S:sp.S});else if(o.k==='stem')res=B.stem({...a,S:o.S,cap:this.cap(),run:this.run()});else res=(B[o.k]||B.leaf)(a);Mesher.fine=false;
    if(o.crk>.03||o.pcr>.03)Wither.apply(res,p,o);v.anch=res.anch;
    const old=new Map(v.meshes.map(m=>[m.userData.mat+(m.userData.grp||'')+(m.userData.ix||''),m]));v.meshes=[];const cnt={};
    for(const q of res.parts){const id=q.mat+(q.grp||''),ix=cnt[id]=(cnt[id]||0)+1,kk=id+(ix>1?ix:'');let m=old.get(kk);if(m){if(md)Blend.hand(m.geometry,q.geo,was,o.k==='stem'?this.gls?19:10:0);if(this.gls)Glass.edges(q.geo,m.geometry);m.geometry.dispose();m.geometry=q.geo;m.material.u.uM.value=q.geo.attributes.p0?0:1;old.delete(kk)}else{m=new THREE.Mesh(q.geo,surf(q.mat,p.f,this.gls));m.material.u.uSeed.value=(o.seed||1)%61;m.castShadow=m.receiveShadow=true;m.userData={mat:q.mat,grp:q.grp,ripe:q.ripe,ix:ix>1?ix:'',own:true,ownM:true,plant:p.id,organ:o.id};(q.grp==='p'&&p.sp==='ventrata'?v.tip:v.in).add(m);if(this.gls){Glass.edges(q.geo);Glass.dress(m)}}v.meshes.push(m)}
    v.tp=p.sp==='ventrata'&&o.k==='leaf'?Lean.sample(v.meshes.filter(m=>m.userData.grp==='p'),45):null;
    for(const[,m]of old){if(this.gls)Glass.strip(m);m.parent&&m.parent.remove(m);m.geometry.dispose();m.material.dispose()}
    const inst=(slot,I,geo,mat,sh)=>{let m=v[slot];if(!I||!I.n){if(m){v.in.remove(m);m.dispose();v[slot]=null}return}
      if(!m||m.instanceMatrix.count<I.n){if(m){v.in.remove(m);m.dispose()}m=v[slot]=new THREE.InstancedMesh(geo,mat(),Math.ceil(I.n*1.15));m.frustumCulled=false;m.castShadow=sh;m.receiveShadow=sh;m.userData.plant=p.id;m.raycast=()=>{};if(I.c.length)m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3),3);v.in.add(m)}
      if(md&&m.count===I.n&&m.built){m.A0=m.instanceMatrix.array.slice(0,I.n*16);m.A1=Float32Array.from(I.m)}else{m.A0=m.A1=null;m.count=I.n;m.instanceMatrix.array.set(I.m)}m.built=1;m.instanceMatrix.needsUpdate=true;if(I.c.length&&m.instanceColor){m.instanceColor.array.set(I.c);m.instanceColor.needsUpdate=true}};
    inst('hairM',res.hair,hairGeo(),()=>this.gls?Glass.hair():SH.hair,true);inst('bugM',this.gls?res.bugs:null,Glass.bug(),()=>Glass.bm,false);
    if(!res.hairOnly){inst('dewM',res.dew,SH.drop[1],()=>dewMaterial({gland:res.gland,rg:res.rg,glow:p.f&&FORMS[p.f]&&FORMS[p.f].dew}),false);if(v.dewM)v.dewM.material.u.uRg.value=res.rg}
    inst('insM',res.inst,utriLeafGeo(),()=>{const m=surf('utri',p.f,this.gls);v.insMat=m;return m},true);if(v.insMat)v.insMat.u.uS.value.set(o.dead||0,.2,0,0);
    if(v.fl){v.fl.parent.remove(v.fl);v.fl.geometry.dispose();v.fl=null}if(res.fluid){v.fl=new THREE.Mesh(res.fluid,this.gls?Glass.water():SH.water);v.fl.renderOrder=1;this.host(v).add(v.fl)}if(this.gls)Glass.fluid(v);
    this.setLod(v);
    const cut=p.stage==='cut'&&!fx0(o);v.pts=null;if((cut||o.k==='leaf'&&!sp.noRest)&&p.sp!=='ventrata'&&p.sp!=='utricularia'){const L=[];for(const m of cut?v.meshes.slice(0,1):v.meshes){const a=m.geometry.attributes.position,st=Math.max(1,Math.floor(a.count/140));let lo=0,ly=1e9;for(let i=0;i<a.count;i++){const y=a.getY(i);if(y<ly){ly=y;lo=i}if(i%st===0)L.push(a.getX(i),y,a.getZ(i))}L.push(a.getX(lo),ly,a.getZ(lo))}v.pts=new Float32Array(L);v.upT=-1}
  }
  /* how far a leaf must tilt up so that no part of it is in the soil or through the pot */
  rest(v,o){
    const P=POTS[this.p.pot],cut=this.p.stage==='cut',near=cut?.12:1.4,st=cut?this.gy(0,0)+.03:this.soilTop()-.12,wl=this.spotO.wild&&!cut,ph=this.spotO.wild?st:P.h+.05,q=v.out.position,b=v.in.rotation.z,ca=Math.cos(o.az),sa=Math.sin(o.az),A=v.pts;
    const clear=u=>{const c=Math.cos(b+u),s=Math.sin(b+u);
      for(let i=0;i<A.length;i+=3){const x=A[i],y=A[i+1],z=A[i+2];if(x*x+z*z<near)continue;const xr=x*c-y*s,Y=q.y+x*s+y*c,X=q.x+xr*ca-z*sa,Z=q.z+xr*sa+z*ca,r=Math.hypot(X,Z);
        if(wl?r<8&&Y<st-.5:r<P.r*.93?Y<st:r<P.r+.35&&Y<ph)return false}
      return true};
    if(clear(0))return 0;for(let u=.05;u<.75;u+=.05)if(clear(u)){let a=u-.05,z=u;for(let i=0;i<4;i++){const m=(a+z)/2;if(clear(m))z=m;else a=m}return z}
    return .75;
  }
  /* clear glass, or back to its own colours (glass.js) */
  reglass(){
    const g=this.gls=isGlass(this.p),f=this.p.f;
    for(const v of this.org.values()){
      for(const m of v.meshes){const a=m.material,n=surf(m.userData.mat,f,g);for(const k of['uSeed','uM'])n.u[k].value=a.u[k].value;if(m.userData.b0!==undefined)m.userData.b0=m.userData.c0=undefined;m.material=n;a.dispose();if(g){Glass.edges(m.geometry);Glass.dress(m)}else Glass.strip(m)}
      if(g)Glass.fluid(v);if(v.hairM)v.hairM.material=g?Glass.hair():SH.hair;if(v.insM){const u=v.insMat.u.uS.value;v.insMat.dispose();v.insM.material=v.insMat=surf('utri',f,g);v.insMat.u.uS.value.copy(u)}v.key='';this.setLod(v)}
    G.shadowDirty=2;
  }
  setLod(v){const l=this.lod;if(v.dewM)v.dewM.geometry=SH.drop[l===2?2:l===1?1:0];if(v.hairM)v.hairM.castShadow=l===2}
  preys(v,o,dt,T){
    const p=this.p,sp=SP(p),A=v.anch;if(!A)return;const L=o.prey;
    if(this.lod<1||!L.length||(sp.trap==='snap'&&!L[0].husk&&v.cl>1.3&&!this.gls)){if(v.prey.size){for(const[,b]of v.prey)b.parent.remove(b);v.prey.clear()}return}
    const seen=new Set();let i=0;
    for(const q of L.slice(-7)){const id=q.id||(q.id=W.id++);seen.add(id);let b=v.prey.get(id);if(!b||b.kind!==q.k){if(b)b.parent.remove(b);b=BUG.make(q.k);v.prey.set(id,b);this.host(v).add(b);b.rotation.set(0,q.a||0,0)}
      const live=PREY[q.k].live&&!q.husk&&(q.die?W.t<q.die:q.d<.06),dead=q.die&&!live&&!q.husk,f=live&&q.die?.2+.8*Math.pow(clamp((q.die-W.t)/Math.max(1e-9,q.die-q.t0)),.6):1;
      b.visible=true;if(sp.trap==='snap'&&A.hit)Traps.hold(b,q,A.hit,v.cl,i,dt);
      else if(sp.trap==='sticky'&&A.on){const c=A.on(q.s,.03),f=A.frame(q.s),ek=b.pl&&v.mt<1?1-Math.exp(-dt*5):1;b.pl=1;b.position.lerp(V3(c[0]+f.B[0]*q.q*.1,c[1]+f.B[1]*q.q*.1,c[2]+f.B[2]*q.q*.1),ek);b.quaternion.slerp(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...f.T),new THREE.Vector3(...f.N),new THREE.Vector3(...f.B))).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),q.a||0)),ek);b.scale.setScalar(PREY[q.k].len*(q.husk?.8:1))}
      else if(A.pool&&A.tube){Pits.float(b,q,A,i,o.seed,v.key,clamp(q.d*1.5)+(dead?.6:0));if(this.gls)Glass.sink(b,q,A,v.key,dt);b.visible=!(q.at&&T<q.at)}else b.visible=false;
      BUG.pose(b,live?'stuck':dead?'dead':'rest',T+i,sp.trap==='snap'?f*(1-.7*clamp(v.cl)):sp.trap==='pit'?f*.45:f);i++}
    for(const[id,b]of v.prey)if(!seen.has(id)){b.parent.remove(b);v.prey.delete(id)}
  }
}
