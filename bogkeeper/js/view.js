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
    moss:std(1024,1024,`vec4 paint(vec2 p){float f=fbm(p*7.);vec3 k=vec3(.13,.09,.04);float h=.2;for(int i=0;i<4;i++){float a=float(i)*1.1+.5;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*(p+.012*vec2(fbm(p*22.+float(i)),fbm(p*22.+9.+float(i))))*(30.+6.*float(i));q.y+=.8*sin(q.x*.9+float(i)*2.+h1(vec2(floor(q.y),3.))*4.);float s=abs(fract(q.y)-.5);float l=ln(s,.40)*step(.25,h1(vec2(floor(q.y),floor(q.x*.22+h1(vec2(floor(q.y),8.))*5.))));float id=h1(vec2(floor(q.y),float(i)));vec3 c=mix(vec3(.40,.31,.14),vec3(.66,.57,.33),id);k=mix(k,c*(.55+.6*l),l*.8);h=mix(h,.4+.12*float(i)+.2*l,l);}vec3 w=cells(p*15.+3.,15.,.95);float pe=step(.52,w.y)*ss(.48,.34,w.z);k=mix(k,vec3(.74,.72,.67)*(.8+.3*f),pe);return vec4(k*(.7+.5*f),max(h,pe));}`,{bump:6}),
    grit:std(1024,1024,`vec4 paint(vec2 p){float f=fbm(p*9.),g=fbm(p*90.);vec3 k=vec3(.055,.034,.020)*(.5+g);float h=.1+.2*g;for(int i=0;i<3;i++){float s=i==0?88.:i==1?56.:34.;vec3 c=cells(p*s+float(i)*3.1,s,.9);float r=(.30+.16*fract(c.y*7.3));float m=step(i==0?.35:i==1?.55:.76,c.y)*ss(r,r*.72,c.z+(fbm(p*s*1.7)-.5)*.25);float t=fract(c.y*13.7);vec3 q=t<.38?vec3(.52,.43,.31):t<.66?vec3(.62,.60,.55):t<.86?vec3(.20,.115,.06):vec3(.36,.33,.30);k=mix(k,q*(.65+.5*g)*(1.1-.9*c.z),m);h=mix(h,.35+.18*float(i)+.45*(1.-c.z/r*.8),m);}return vec4(k*(.75+.45*f),h);}`,{bump:6}),
    loam:std(1024,1024,`vec4 paint(vec2 p){float f=fbm(p*9.),g=fbm(p*40.);vec3 c=cells(p*30.,30.,.95);vec3 k=mix(vec3(.030,.018,.010),vec3(.13,.080,.045),f*.5+c.y*.5);float b=step(.86,c.y);k=mix(k,vec3(.30,.18,.09),b);return vec4(k*(.6+.7*g),.3+.5*ss(0.,.3,c.x)*c.y+.2*g);}`,{bump:5})
  };
  const pl=(c,r=.5)=>new THREE.MeshStandardMaterial({color:c,roughness:r,side:THREE.DoubleSide,envMapIntensity:.7});
  SH.plast={p9:pl(0x23301f),p12:pl(0x1d1f1e),p17:pl(0x2a2321),b20:pl(0xc8683f,.55)};SH.saucer=pl(0x17191a,.35);
  SH.wire=new THREE.MeshStandardMaterial({color:0x70716c,roughness:.35,metalness:.8});
  SH.perl=new THREE.MeshStandardMaterial({color:0xd9d5ca,roughness:.95});SH.perlG=new THREE.IcosahedronGeometry(1,1);{const a=SH.perlG.attributes.position;for(let i=0;i<a.count;i++){const k=.8+.4*hash1(Math.round(a.getX(i)*50)+Math.round(a.getY(i)*50)*3.1+Math.round(a.getZ(i)*50)*7.7);a.setXYZ(i,a.getX(i)*k,a.getY(i)*k,a.getZ(i)*k)}SH.perlG.computeVertexNormals()}
  SH.aph=new THREE.MeshStandardMaterial({color:0x93b04a,roughness:.4});SH.aphG=new THREE.SphereGeometry(1,8,6);SH.aphG.scale(1,.75,.72);
  SH.seed=new THREE.MeshStandardMaterial({color:0x1a1512,roughness:.35});
  SH.pots={};for(const k in POTS){const P=POTS[k],r=P.r,h=P.h,pts=[],bk=k==='b20';
    const pr=P.aq?[[0,0],[r*.82,0],[r*.96,.5],[r*1.0,h*.45],[r*1.0,h],[r*.975,h],[r*.975,h*.45],[r*.93,.55],[0,.5]]:[[0,0],[r*(bk?.62:.74),0],[r*(bk?.66:.75),.15],[r*(bk?.90:.94),h-1.6],[r*(bk?.90:.94),h-1.5],[r*1.02,h-1.45],[r*1.04,h-.1],[r*1.02,h],[r*.965,h],[r*.95,h-.15],[r*.90,h-1.6],[r*.72,.4]];for(const[x,y]of pr)pts.push(new THREE.Vector2(x,y));
    const g=new THREE.LatheGeometry(pts,72);if(bk){const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),q=Math.hypot(x,z);if(y>.1&&y<h-1.5&&q>r*.63){const t=1+.018*Math.sin(Math.atan2(z,x)*14+y*.42);a.setX(i,x*t);a.setZ(i,z*t)}}}
    const n=bk?72:0;if(bk){const pts2=[];for(let i=0;i<=14;i++){const t=i/14;pts2.push(new THREE.Vector2(r*lerp(.66,.91,t)*1.004,lerp(.15,h-1.6,t)))}const s=new THREE.LatheGeometry(pts2,168),a=s.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),t=1.004+.020*Math.max(0,Math.sin(Math.atan2(z,x)*13+y*.40));a.setX(i,x*t);a.setZ(i,z*t)}s.computeVertexNormals();SH.ridge=s}
    g.computeVertexNormals();SH.pots[k]=g;
    const R=r*1.35,sp=[[0,0],[R*.86,0],[R*.9,.1],[R,2.5],[R*1.02,2.6],[R*.97,2.6],[R*.87,.3],[0,.25]].map(([x,y])=>new THREE.Vector2(x,y));P.sauG=new THREE.LatheGeometry(sp,56);P.sauR=R*.9;}
}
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
class PlantView{
  constructor(p){this.p=p;this.g=new THREE.Group();this.org=new Map();this.seed=p.id*7+3;this.lod=-1;G.scene.add(this.g);this.sway=Math.random()*9;this.potKey='';this.spot=''}
  get spotO(){const s=SPOT[this.p.spot];if(this.p.sp!=='ventrata'||s.hook||s.wild||this.p.stage==='cut'||this.p.size<.3)return s;return this.rs&&this.rs.id===s.id?this.rs:(this.rs={...s,y:s.y+LIFT,lift:1})}
  dispose(){G.scene.remove(this.g);this.g.traverse(o=>{if(o.geometry&&o.userData.own)o.geometry.dispose();if(o.material&&o.userData.ownM){o.material.dispose()}if(o.isInstancedMesh)o.dispose()})}
  soilTop(){const P=POTS[this.p.pot];return P.aq?2.6+(P.h-3.9)*clamp(this.p.wet):P.h-.62}
  /* how far above the soil the roof is, for a hanging basket under a hole; 0 elsewhere */
  cap(){const s=this.spotO;return s&&s.hole&&!s.wild?GH.roofY(s.zz)-s.y-this.soilTop():0}
  /* no hole above: which way the vine turns before it reaches the roof (see runAt in plants2.js) */
  run(){const s=this.spotO,p=this.p;if(!s||s.hole||p.sp!=='ventrata')return null;const k=s.id+(s.lift||0)+p.pot+GH.x0;if(this.rnK===k)return this.rn;this.rnK=k;return this.rn=vineRun(s,this.soilTop(),this.seed)}
  /* leaves inside a building press flat against the glass (1); those that went out through a roof hole lie on top of it (2) */
  wall(o,v){const s=this.spotO;if(!s||o.k==='stem'||o.k==='carpet')return 0;const h=houseOf(s);if(!h)return 0;if(h===CAB)return 1;if(h!==GH){if(this.hw===undefined||this.hwK!==s.id){this.hwK=s.id;this.hw=Math.min(s.x-h.x0,h.x1-s.x,s.zz-h.z0,h.z1-s.zz)<62||roofOf(h,s.zz)-s.y<150}if(!this.hw&&this.p.stemH<30)return 0}return v.above?2:1}
  buildPot(){
    const p=this.p,P=POTS[p.pot];if(this.pot){this.g.remove(this.pot);this.pot.traverse(o=>{if(o.userData.own&&o.geometry)o.geometry.dispose()})}
    const g=this.pot=new THREE.Group(),hook=this.spotO.hook,mk=(geo,m,own)=>{const x=new THREE.Mesh(geo,m);x.castShadow=x.receiveShadow=true;x.userData.own=own;x.userData.plant=p.id;g.add(x);return x};
    const wild=this.spotO.wild,pm=potMat(p);const aq=P.aq&&!wild;if(!wild){mk(SH.pots[p.pot],aq?SH.glass:pm);if(p.pot==='b20')mk(SH.ridge,pm)}this.pond=null;if(aq){const w=this.pond=new THREE.Mesh(new THREE.CircleGeometry(P.r*.985,56),SH.pond);w.rotation.x=-PI/2;w.position.y=this.soilTop()+.04;w.renderOrder=2;w.userData.own=true;w.userData.plant=p.id;g.add(w)}const dz=p.dress&&DRESS[p.dress];
    const M=new Mesher(),r=wild?P.r*(this.spotO.bed?1.5:2.6):P.r*.93,y0=aq?2.2:this.soilTop(),s=this.seed;if(!(wild&&SP(p).flat))M.sheet(48,18,(u,v,o)=>{const a=u*TAU,d=v*r,x=Math.cos(a)*d,z=Math.sin(a)*d;o.x=x;o.z=z;o.y=y0+soilY(x,z,s)+(v>.9?-(v-.9)*2.2:0)+.12*(1-v*v);o.u=x/14+.5;o.v=z/14+.5},{wrap:true});
    const sm=SH.soil[dz?dz.c:SOILS[p.soil].c].clone();this.soilM=sm;this.tint=dz&&dz.tint?new THREE.Color(...dz.tint):null;const so=mk(M.build(),sm,true);so.castShadow=false;so.visible=!(wild&&SP(p).flat);so.userData.soil=1;this.soilMesh=so;
    if(dz&&dz.peb)g.add(pebbles(r,y0,s));
    if(SOILS[p.soil].c!=='sphag'&&!dz&&!wild&&!aq){const R=rng(s),n=SOILS[p.soil].c==='moss'?150:p.soil==='pot'?16:80,im=new THREE.InstancedMesh(SH.perlG,SH.perl,n),q=new THREE.Object3D();for(let i=0;i<n;i++){const a=R()*TAU,d=Math.sqrt(R())*r*.95,x=Math.cos(a)*d,z=Math.sin(a)*d,k=R.r(.05,.15);q.position.set(x,y0+soilY(x,z,s)+.08+k*.1,z);q.rotation.set(R()*6,R()*6,R()*6);q.scale.setScalar(k);q.updateMatrix();im.setMatrixAt(i,q.matrix)}im.castShadow=im.receiveShadow=true;g.add(im)}
    if(wild){this.water=null;this.tray=0}else if(aq){this.water=null;this.tray=0}else if(!hook){mk(P.sauG,SH.saucer);const w=this.water=new THREE.Mesh(new THREE.RingGeometry(P.r*.70,P.sauR,56,1),SH.tray);w.rotation.x=-PI/2;w.userData.own=true;g.add(w);this.tray=1}else{this.water=null;
      const top=44;for(let i=0;i<3;i++){const a=i/3*TAU+.4,W=new Mesher();W.rod([[Math.cos(a)*P.r,P.h-.3,Math.sin(a)*P.r],[Math.cos(a)*P.r*.5,P.h+(top-P.h)*.5,Math.sin(a)*P.r*.5],[0,top,0]],.09,6);mk(W.build(),SH.wire,true)}const W=new Mesher(),h=[];for(let i=0;i<=12;i++){const a=-1.2+i/12*4.2;h.push([0,top+2+Math.sin(a)*1.2,Math.cos(a)*1.1-.1])}W.rod([[0,top-.2,0],[0,top+1,0],...h],.13,6);mk(W.build(),SH.wire,true)}
    if(this.spotO.lift){const M2=new Mesher(),q=[[8.4,0],[8.4,.1],[8.9,.1],[8.9,2.6],[8.2,2.8],[6.1,LIFT-.6],[5.9,LIFT-.1],[1.1,LIFT-.1]];M2.sheet(48,q.length-1,(u,v,o)=>{const a=u*TAU,c=q[Math.round(v*(q.length-1))];o.x=Math.cos(a)*c[0];o.z=Math.sin(a)*c[0];o.y=c[1]-LIFT;o.u=u*3;o.v=v},{wrap:true,flip:true});mk(M2.build(),SH.clay||(SH.clay=new THREE.MeshStandardMaterial({color:0xa9623c,roughness:.92,side:THREE.DoubleSide})),true)}
    if(p.rib!==undefined&&p.rib<3){const z=rosette(p.rib),k=clamp(P.r/7,.62,1.2);z.scale.setScalar(k);z.position.set(P.r*.18,P.h*.66,P.r*.95);z.rotation.x=-.06;g.add(z)}
    // name tag
    const tg=new THREE.Mesh(new THREE.BoxGeometry(1.35,6.4,.06),[0,0,0,0,1,0].map(i=>i?new THREE.MeshStandardMaterial({map:tagTexture(pname(p),TAGC[p.tagc]&&TAGC[p.tagc].c),roughness:.4}):tagSide(p.tagc)));tg.position.set(-P.r*.62,y0+1.8,-P.r*.50);tg.rotation.set(-.10,.35,.06);tg.castShadow=true;tg.userData.own=true;g.add(tg);this.tag=tg;tg.visible=!wild||!!this.spotO.bed;
    if(p.stage==='seed'){const R=rng(s+5),im=new THREE.InstancedMesh(SH.aphG,SH.seed,14),q=new THREE.Object3D();for(let i=0;i<14;i++){const a=R()*TAU,d=Math.sqrt(R())*r*.6,x=Math.cos(a)*d,z=Math.sin(a)*d;q.position.set(x,y0+soilY(x,z,s)+.15,z);q.rotation.y=R()*6;q.scale.setScalar(.055);q.updateMatrix();im.setMatrixAt(i,q.matrix)}g.add(im)}
    this.g.add(g);
  }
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
    const C=G.camera.position,d=Math.hypot(C.x-s.x,C.y-s.y-10,C.z-s.zz),lod=Cam.plant===p.id||d<42?2:d<120?1:0;if(lod!==this.lod){this.lod=lod;for(const[,v]of this.org)this.setLod(v)}
    if(this.org.size&&!Views.hurry&&(lod===0||lod===1&&p.h<=0)){this.adt=(this.adt||0)+dt;this.skp=((this.skp||0)+1)%3;if(this.skp)return;dt=this.adt}this.adt=0;   // far away or dead: every third frame is plenty
    this.soilM.color.setScalar(lerp(1.75,.72,smooth(.1,.9,p.wet)));if(this.tint)this.soilM.color.multiply(this.tint);this.soilM.roughness=lerp(1,.60,smooth(.55,1,p.wet));this.soilM.envMapIntensity=.75;
    this.tag.visible=!(Cam.plant===p.id&&Cam.g.dist<(p.sp==='spatulata'?9:21));
    if(this.water){const mm=trayMM(p);this.water.visible=mm>.6;this.water.position.y=.28+mm*.1}if(this.pond)this.pond.position.y=this.soilTop()+.04;
    // organs
    const sp=SP(p),seen=new Set();
    if(p.sp==='utricularia'&&p.stage!=='seed'){const c={id:'c',k:'carpet',seed:this.seed,S:sp.S,g:1,red:.3,dead:p.h<=0?1:p.st.dry>.5?(p.st.dry-.5):0,crk:p.h<=0?p.crk:0,leg:0,prey:[],dew:0,droop:0,p:0,az:0};seen.add('c');this.organ(c,dt,T)}
    const grown=p.stage==='plant'||p.stage==='dead'&&!p.cutD;if(BUILD[p.sp].tuft&&grown){const c=this.tuftO||(this.tuftO={id:'t',k:'tuft',seed:this.seed,prey:[],dew:0,droop:0,p:0,az:0,g:1,leg:0,red:.2});c.S=sp.S*clamp(p.size,.15,1.1);c.dead=p.h<=0?1:clamp(smooth(.35,.9,p.dorm)*.8+(p.st.dry>.5?p.st.dry-.5:0));c.crk=p.h<=0?p.crk:0;c.win=smooth(.5,1,p.dorm);seen.add('t');this.organ(c,dt,T)}
    if(TRUNK[p.sp]&&grown){const c=this.trunkO||(this.trunkO={id:'k',k:'trunk',seed:this.seed,prey:[],dew:0,droop:0,p:0,az:0,g:1,leg:0,red:.3});c.h=TRUNK[p.sp](p)[0];c.S=clamp(p.size,.3,1.1);c.dead=p.h<=0?1:0;c.crk=p.h<=0?p.crk:0;seen.add('k');this.organ(c,dt,T)}
    if(p.sp==='ventrata'&&p.stemH>.2&&p.stage!=='cut'){const c={id:'s',k:'stem',seed:this.seed,S:clamp(p.size,.2,1.1),h:p.stemH+.5,g:1,red:.3,dead:p.h<=0?1:0,crk:p.h<=0?p.crk:0,leg:0,prey:[],dew:0,droop:0,p:0,az:0};seen.add('s');this.organ(c,dt,T)}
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
    const p=this.p,sp=SP(p);let v=this.org.get(o.id);
    if(!v){v={out:new THREE.Group(),in:new THREE.Group(),tip:new THREE.Group(),meshes:[],key:'',o,cl:o.cl||0,vp:null,prey:new Map()};v.out.add(v.in);v.in.add(v.tip);this.g.add(v.out);this.org.set(o.id,v)}
    v.o=o;
    // lean: young leaves stand up, old ones lie down
    const fx=o.k==='stem'||o.k==='carpet'||o.k==='tuft'||o.k==='trunk',tp=o.k==='scape'||fx?0:p.stage==='cut'?(p.sp==='ventrata'?1.15:.22):lerp(sp.low>1?1.46:1.34,sp.low,smooth(0,1,o.rank));
    if(v.vp===null)v.vp=v.pb=tp;v.vp+=(tp-v.vp)*(1-Math.exp(-dt*(W.speed>2e4?3:.5)));
    if(p.sp==='ventrata'&&o.k==='leaf'){if(Math.abs(v.vp-v.pb)>.09)v.pb=v.vp}
    const age=o.rank||0,off=(SOW_OFF[p.sp]||0)*clamp(p.size)*(.25+age*1.1)*(o.k==='scape'?.15:1)+(o.k==='scape'&&UMB[p.sp]?UMB[p.sp]*clamp(p.size):0),y0=this.soilTop();
    if(o.k==='scape'&&o.ox!==undefined){v.out.position.set(o.ox,y0,o.oz)}
    else{let x=Math.cos(o.az)*off,z=Math.sin(o.az)*off,y=y0;const c=o.cr||0;if(c){const a=c*2.4+.7,r=(p.sp==='ventrata'?3.5:sp.trap==='pit'?3.2:2.6)*Math.sqrt(c)*clamp(p.size);x+=Math.cos(a)*r;z+=Math.sin(a)*r}if(p.sp==='ventrata'&&(o.k==='leaf'||o.k==='scape')&&p.stage!=='cut'){const cp=this.cap(),q=vineAt(this.seed,o.k==='scape'?p.stemH:o.hgt||0,cp,this.run());v.above=cp>0&&q[1]>cp+1;x+=q[0];y+=q[1];z+=q[2]}if(!fx&&!sp.flat&&!(p.sp==='ventrata'&&p.stage!=='cut')){const R=POTS[p.pot].r*(this.spotO.bed?1.5:this.spotO.wild?2.6:.93),q=Math.min(1,(x*x+z*z)/(R*R));y+=soilY(x,z,this.seed)+.12*(1-q)-.03}else if(!fx&&!sp.flat)y+=.05;if(p.sp==='spatulata'||p.sp==='ping'||p.sp==='dionaea')y+=(.02+.3*clamp(p.size))*(1-age);if(p.sp==='capensis')y+=.5*clamp(p.size);if(p.sp==='ping')y+=.22;if(p.stage==='cut')y+=.25;if(sp.flat&&!fx)y=y0-.15;else if(TRUNK[p.sp]&&!fx&&(p.stage==='plant'||p.stage==='dead'&&!p.cutD)){const[h,k]=TRUNK[p.sp](p);y+=o.k==='scape'?h*.85:h*(1-k*clamp(o.rank||0))}v.out.position.set(x,y,z)}
    v.out.rotation.set(0,fx?0:-o.az,0);
    const sw=(o.k==='scape'?.02:.006)*Math.sin(T*1.1+this.sway+(o.seed%9))*(SKY.wind||.5);v.in.rotation.z=sp.flat?0:(p.sp==='ventrata'?0:v.vp-v.pb)+sw;v.in.rotation.x=sp.flat?0:sw*.6;
    /* growth is movement: a new organ rises from the crown, circles slowly as it grows (circumnutation, plain to see in time-lapse),
       bends toward the light, and some leaves wander sideways or lean */
    if(!fx&&!sp.flat&&p.stage!=='cut'){const so=this.spotO,gr=1-clamp(o.g===undefined?1:o.g),R0=(o.seed%997)/997,R1=(o.seed*7%991)/991,R2=(o.seed*13%983)/983;
      if(v.yw===undefined){v.yw=(R0-.5)*.42+(R1<.15?(R2<.5?-1:1)*.5:0);v.rx=p.sp==='ventrata'?0:(R2-.5)*.24;v.nph=R1*TAU}
      v.nph+=Math.min(dt*(W.speed||1)/5400*TAU,dt*2.6);const fast=Lapse.on||W.speed>600,amp=gr>0?(.06+.22*gr)*(fast?1:.4):0,lt=so.wild||so.hook?0:.26*Math.sin(-PI/2-o.az)*(o.k==='scape'?.5:1);
      if(o.k==='scape'){v.in.rotation.x+=Math.sin(v.nph)*amp*.6;v.in.rotation.z+=Math.cos(v.nph)*amp*.5}
      else{/* a growing leaf droops under its own weight until it firms up. Pitcher plants shake slowly as they grow, and about one leaf in three
           heads off sideways: Nepenthes leaves swing round, upright pitchers lean over; a little of it stays when they are grown */
        const pit=sp.trap==='pit',up=pit&&p.sp!=='ventrata'&&p.sp!=='cephalotus',side=pit&&R1<.3?(R2<.5?-1:1)*(.35+.35*R0):0,sk=pit&&gr>0?Math.sin(T*(.5+.3*R0)+R2*TAU)*.1*Math.sqrt(gr):0,dr=(.26+.24*R0)*Math.pow(Math.sin(PI*Math.min(1,gr*1.15)),.7)*(up?.35:1);
        v.in.rotation.y=v.yw-lt*(1-.4*clamp(o.rank||0))+Math.sin(v.nph)*amp+(up?0:side*(.5+.5*gr)*1.6+sk);v.in.rotation.x+=v.rx*(1-gr*.6)+(up?side*(.35+.65*gr)+sk:0);
        const baby=(p.sp==='dionaea'||p.sp==='capensis')&&p.size<.35&&o.k==='leaf';if(p.sp!=='ventrata')v.in.rotation.z+=Math.cos(v.nph)*amp*.22+(baby?-.6*(1-p.size/.35):-dr);else v.in.rotation.z+=-dr*.8+sk*.5}}
    if(v.pts&&o.k==='leaf'){if(v.upT<0||(Views.tick+o.id)%10===0){const f=v.upT<0;v.upT=this.rest(v,o);if(f)v.up=v.upT}v.up+=(v.upT-v.up)*Math.min(1,dt*3);v.in.rotation.z+=v.up}
    // the trap snaps in real time, whatever speed the clock runs at
    const tc=o.cl||0;if(tc>v.cl+.4&&v.cl<.95)v.snap=1;
    if(v.snap){v.cl=Math.min(1,v.cl+dt/.13*(.35+v.cl*1.6));if(v.cl>=1)v.snap=0}else v.cl+=(tc-v.cl)*(1-Math.exp(-dt*6));
    if(this.lod===2||p.h<=0||!v.key||(Views.tick+o.id%8)%8===0){
      const q=this.lod===2?1:this.lod===1?.7:.4,r=(x,n)=>Math.round((x||0)*n);let key;
      if(o.k==='carpet')key='c'+r(p.size,14)+r(q,10)+p.pot+'_'+r(o.dead,3);else if(o.k==='stem')key='s'+r(o.h,1.2)+'_'+r(o.S,12)+'_'+r(this.cap(),1)+(this.run()?'r'+r(this.rn.top,1)+this.rn.d:'');
      else if(o.k==='tuft')key='t'+r(o.S,14)+'_'+r(o.dead,8)+'_'+r(o.win,4)+q;else if(o.k==='trunk')key='k'+r(o.h,2)+'_'+r(o.S,10)+'_'+r(o.dead,2);else if(o.k==='scape')key='f'+r(o.g,26)+'_'+r(o.fl,p.sp==='capensis'||p.sp==='spatulata'?40:12)+'_'+r(o.fade,8)+'_'+r(o.pod,6)+'_'+r(p.male?1:0,1);
      else key=r(o.g,o.g<1?30:1)+'_'+r(o.leg,7)+'_'+r(o.droop,9)+'_'+r(v.cl,v.snap?60:26)+'_'+r(v.pb,12)+'_'+(sp.trap==='sticky'?r(o.dew,5)+'_'+q+'_'+r(o.dead,4)+'_'+r(o.red,4)+'_'+o.prey.map(b=>r(b.b,9)+':'+r(b.s,20)).join():'')+(p.sp==='ventrata'?r(o.pg,o.pg<1?50:1)+(o.nop?'n':'')+r(v.pb,11)+p.pot+(this.spotO.hook?'H':this.spotO.lift?'L':''):'')+(o.prey.length&&sp.trap==='snap'?'p':'')+(sp.ageKey?'a'+Math.floor((o.age||0)/3):'')+(sp.bugs&&p.bugs?'b':'')+(o.win&&sp.flat?'w'+r(this.soilTop(),1):'');
      if(o.crk>.03||o.pcr>.03)key+='_x'+r(o.crk,14)+'_'+r(o.pcr,14);
      if(key!==v.key)Views.queue.push({v:this,o,key,pri:v.snap?99:!v.key?60:this.lod===2?40+(v.key?0:20):10+Math.random()*5});
    }
    // colours
    const dd=o.dead||0,wm=this.wall(o,v),pl=sp.trap==='pit'&&p.sp!=='ventrata'&&o.k==='leaf';
    if(p.sp==='ventrata'&&o.k==='leaf'){if(wm&&(v.lk!==v.key||(Views.tick+o.seed)%5===0||Views.hurry)){const nw=v.lk!==v.key;v.lk=v.key;Lean.hang(v,wm,nw?dt:dt*5,houseOf(this.spotO))}}
    else if(pl){if(wm&&(v.lk!==v.key||(Views.tick+o.seed)%9===0||Views.hurry)){const nw=v.lk!==v.key;v.lk=v.key;Lean.stand(v,nw?dt:dt*9,houseOf(this.spotO))}if(v.ln){const a=v.ln.length();if(a>1e-4)v.out.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(v.ln.clone().multiplyScalar(1/a),a))}}
    for(const m of v.meshes){const u=m.material.u;if(!u)continue;const ck=Math.max(o.crk||0,m.userData.grp==='p'?o.pcr||0:0);if(ck>0||m.userData.ck){const U=m.userData;if(U.b0===undefined){U.b0=u.uBump.value;U.c0=u.cD.value.clone()}U.ck=ck;u.uBump.value=U.b0*(1+1.6*ck);u.cD.value.copy(U.c0).lerp(DRYC,ck*(u.uX.value.y>.3?.18:.5))}if(u.uWall){u.uWall.value=m.userData.grp==='p'||pl?0:wm;if(wm){const h=boxU(houseOf(this.spotO));u.uGHa.value=h.ua;u.uGHb.value=h.ub}}if(u.uBend){if(m.userData.grp!=='p'&&v.bd)u.uBend.value.set(v.bd.x,v.bd.y,v.bd.z,v.bw);}m.material.envMapIntensity=this.spotO.z==='cabinet'?.5:1;const pt=m.userData.grp==='p';u.uS.value.set(pt?Math.max(dd,o.pdead||0):m.userData.grp==='f'?Math.max(dd,(o.fade||0)*.95):dd,m.userData.ripe?(p.sp==='ventrata'?clamp((o.pr||0)*1.0)*(.35+.65*o.red):o.red):pt?o.red*(o.pg<POPEN?.12*smooth(.3,POPEN,o.pg):.12+.88*clamp((o.pr||0)*1.6)):o.red*lerp(.15,1,smooth(.25,1,o.g)),o.g<1&&!pt?(1-o.g)*.9:pt?(o.pg<POPEN?.46-.22*smooth(.4,POPEN,o.pg):.24*(1-clamp((o.pr||0)*2.5))):0,0);u.uT.value.set(clamp((p.st.salt||0)*.35+(p.st.soil||0)*.3+(p.n<.06?.10:0)+(1-p.h)*.35),p.mould*(dd>.3?1:.45)*(p.mould>.12?1:0),v.hot||0,0);u.uX.value.y=SURF[m.userData.mat].deadDark||0}
    if(v.dewM)v.dewM.visible=dd<.6&&o.dew>.04;
    this.preys(v,o,dt,T);
  }
  build(o,key){
    const v=this.org.get(o.id);if(!v)return;const p=this.p,sp=SP(p),B=BUILD[p.sp];v.key=key;G.shadowDirty=2;
    const a={seed:o.seed,g:o.g,S:o.S,pitch:v.pb,leg:o.leg||0,droop:o.droop||0,red:o.red,dew:o.dew,q:this.lod===2?1:this.lod===1?.7:.4,dead:o.dead,cl:v.cl,win:o.win,prey:sp.trap==='sticky'?o.prey.map(b=>({s:b.s,b:b.b||0})):[],hasPrey:o.prey.length>0&&!(o.prey[0]||{}).husk,pg:o.pg,nop:o.nop,fill:o.fill,h:o.h,fl:o.fl,fade:o.fade,pod:o.pod,male:p.male!==false,v:GEO(p),age:o.age,bugs:p.bugs,depth:this.soilTop()-2.3,h:o.h};
    if(p.sp==='ventrata'&&o.k==='leaf'&&p.stage!=='cut'){const P=POTS[p.pot],s=this.spotO,q=v.out.position,c=Math.cos(o.az),n=Math.sin(o.az);a.env={fl:this.soilTop()-q.y,ph:(s.wild?this.soilTop():P.h+.1)-q.y,pr:s.wild?0:P.r,lx:q.x*c+q.z*n,lz:-q.x*n+q.z*c,oy:q.y,hook:!!s.hook,lift:s.lift?LIFT:0}}
    let res;if(o.k==='scape')res=SCAPE[p.sp](a);else if(o.k==='carpet')res=B.carpet({...a,cover:clamp(p.size),rad:POTS[p.pot].r*.92,y:(x,z)=>{const r=POTS[p.pot].r*.93;return soilY(x,z,this.seed)+.12*(1-(x*x+z*z)/(r*r))+.02},S:sp.S});else if(o.k==='stem')res=B.stem({...a,S:o.S,cap:this.cap(),run:this.run()});else res=(B[o.k]||B.leaf)(a);
    if(o.crk>.03||o.pcr>.03)Wither.apply(res,p,o);v.anch=res.anch;
    const old=new Map(v.meshes.map(m=>[m.userData.mat+(m.userData.grp||'')+(m.userData.ix||''),m]));v.meshes=[];const cnt={};
    for(const q of res.parts){const id=q.mat+(q.grp||''),ix=cnt[id]=(cnt[id]||0)+1,kk=id+(ix>1?ix:'');let m=old.get(kk);if(m){m.geometry.dispose();m.geometry=q.geo;old.delete(kk)}else{m=new THREE.Mesh(q.geo,surf(q.mat,p.f));m.material.u.uSeed.value=(o.seed||1)%61;m.castShadow=m.receiveShadow=true;m.userData={mat:q.mat,grp:q.grp,ripe:q.ripe,ix:ix>1?ix:'',own:true,ownM:true,plant:p.id,organ:o.id};(q.grp==='p'&&p.sp==='ventrata'?v.tip:v.in).add(m)}v.meshes.push(m)}
    v.tp=p.sp==='ventrata'&&o.k==='leaf'?Lean.sample(v.meshes.filter(m=>m.userData.grp==='p'),45):null;
    for(const[,m]of old){m.parent&&m.parent.remove(m);m.geometry.dispose();m.material.dispose()}
    const inst=(slot,I,geo,mat,sh)=>{let m=v[slot];if(!I||!I.n){if(m){v.in.remove(m);m.dispose();v[slot]=null}return}
      if(!m||m.instanceMatrix.count<I.n){if(m){v.in.remove(m);m.dispose()}m=v[slot]=new THREE.InstancedMesh(geo,mat(),Math.ceil(I.n*1.15));m.frustumCulled=false;m.castShadow=sh;m.receiveShadow=sh;m.userData.plant=p.id;m.raycast=()=>{};if(I.c.length)m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3),3);v.in.add(m)}
      m.count=I.n;m.instanceMatrix.array.set(I.m);m.instanceMatrix.needsUpdate=true;if(I.c.length&&m.instanceColor){m.instanceColor.array.set(I.c);m.instanceColor.needsUpdate=true}};
    inst('hairM',res.hair,hairGeo(),()=>SH.hair,true);
    if(!res.hairOnly){inst('dewM',res.dew,SH.drop[1],()=>dewMaterial({gland:res.gland,rg:res.rg}),false);if(v.dewM)v.dewM.material.u.uRg.value=res.rg}
    inst('insM',res.inst,utriLeafGeo(),()=>{const m=surf('utri',p.f);v.insMat=m;return m},true);if(v.insMat)v.insMat.u.uS.value.set(o.dead||0,.2,0,0);
    if(v.fl){v.fl.parent.remove(v.fl);v.fl.geometry.dispose();v.fl=null}if(res.fluid){v.fl=new THREE.Mesh(res.fluid,SH.water);v.fl.renderOrder=1;this.host(v).add(v.fl)}
    this.setLod(v);
    if(o.k==='leaf'&&p.sp!=='ventrata'&&p.sp!=='utricularia'&&!sp.noRest){const L=[];for(const m of v.meshes){const a=m.geometry.attributes.position,st=Math.max(1,Math.floor(a.count/140));let lo=0,ly=1e9;for(let i=0;i<a.count;i++){const y=a.getY(i);if(y<ly){ly=y;lo=i}if(i%st===0)L.push(a.getX(i),y,a.getZ(i))}L.push(a.getX(lo),ly,a.getZ(lo))}v.pts=new Float32Array(L);v.upT=-1}
  }
  /* how far a leaf must tilt up so that no part of it is in the soil or through the pot */
  rest(v,o){
    const P=POTS[this.p.pot],st=this.soilTop()-.12,ph=this.spotO.wild?st:P.h+.05,q=v.out.position,b=v.in.rotation.z,ca=Math.cos(o.az),sa=Math.sin(o.az),A=v.pts;
    for(let u=0;u<.75;u+=.05){const c=Math.cos(b+u),s=Math.sin(b+u);let ok=true;
      for(let i=0;i<A.length;i+=3){const x=A[i],y=A[i+1],z=A[i+2];if(x*x+z*z<1.4)continue;const xr=x*c-y*s,Y=q.y+x*s+y*c,X=q.x+xr*ca-z*sa,Z=q.z+xr*sa+z*ca,r=Math.hypot(X,Z);
        if(r<P.r*.93?Y<st:r<P.r+.35&&Y<ph){ok=false;break}}
      if(ok)return u}
    return .75;
  }
  setLod(v){const l=this.lod;if(v.dewM)v.dewM.geometry=SH.drop[l===2?2:l===1?1:0];if(v.hairM)v.hairM.castShadow=l===2}
  preys(v,o,dt,T){
    const p=this.p,sp=SP(p),A=v.anch;if(!A)return;const L=o.prey;
    if(this.lod<1||!L.length||(sp.trap==='snap'&&!L[0].husk&&v.cl>1.3)){if(v.prey.size){for(const[,b]of v.prey)b.parent.remove(b);v.prey.clear()}return}
    const seen=new Set();let i=0;
    for(const q of L.slice(-7)){const id=q.id||(q.id=W.id++);seen.add(id);let b=v.prey.get(id);if(!b||b.kind!==q.k){if(b)b.parent.remove(b);b=BUG.make(q.k);v.prey.set(id,b);this.host(v).add(b);b.rotation.set(0,q.a||0,0)}
      const live=PREY[q.k].live&&!q.husk&&(q.die?W.t<q.die:q.d<.06),dead=q.die&&!live&&!q.husk,f=live&&q.die?.2+.8*Math.pow(clamp((q.die-W.t)/Math.max(1e-9,q.die-q.t0)),.6):1;
      b.visible=true;if(sp.trap==='snap'&&A.hit)Traps.hold(b,q,A.hit,v.cl,i,dt);
      else if(sp.trap==='sticky'&&A.on){const c=A.on(q.s,.03),f=A.frame(q.s);b.position.set(c[0]+f.B[0]*q.q*.1,c[1]+f.B[1]*q.q*.1,c[2]+f.B[2]*q.q*.1);b.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...f.T),new THREE.Vector3(...f.N),new THREE.Vector3(...f.B))).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),q.a||0));b.scale.setScalar(PREY[q.k].len*(q.husk?.8:1))}
      else if(A.pool&&A.tube){Pits.float(b,q,A,i,o.seed,v.key,clamp(q.d*1.5)+(dead?.6:0));b.visible=!(q.at&&T<q.at)}else b.visible=false;
      BUG.pose(b,live?'stuck':dead?'dead':'rest',T+i,sp.trap==='snap'?f*(1-.7*clamp(v.cl)):sp.trap==='pit'?f*.45:f);i++}
    for(const[id,b]of v.prey)if(!seen.has(id)){b.parent.remove(b);v.prey.delete(id)}
  }
}
