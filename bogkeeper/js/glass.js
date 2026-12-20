'use strict';
/* Bogkeeper: glass plants. Any plant can be had in clear glass: the same plant, growing, drinking and catching bugs as before, but you look
   straight through its walls and see only its outline. p.glass is 1 when it shows as glass, and -1 when it is paid for but switched back. */
const GLASS_U={uPx:{value:1}};
const GLASS_PARS=`uniform vec4 uFl;uniform float uDp,uPx;float gL,gNv,gMen,gFl;
`;
/* how far (in screen dots) this dot is from an edge: the side of a round wall as you see it, or the real rim of a leaf (aux.y is 1 there; from 2 up it is a thin stalk) */
const GLASS_LINE=`{float sn=dot(normalize(vNormal),normalize(vViewPosition));gNv=abs(sn);float lw=uPx*clamp(40./vViewPosition.z,1.15,1.45),fn=max(length(vec2(dFdx(sn),dFdy(sn))),1e-5),ds=gNv/(2.*fn),ed=vAux.y,ew=length(vec2(dFdx(ed),dFdy(ed))),de=ew>1e-5?(1.-ed)/ew:99.;
  if(ed>1.5){ds=99.;de=99.;gL=1.-smoothstep(ed-2.,ed-1.74,gNv);}
  else gL=max(1.-smoothstep(lw*.5,lw*1.75,ds),1.-smoothstep(lw*.55,lw*1.5,de));if(ed>.999&&ed<1.5&&ew<=1e-5)gL=max(gL,.30);gMen=gFl=0.;
  if(uFl.y>.5&&vAux.w<.4){float h=uFl.x-vObj.y,hw=fwidth(vObj.y)+1e-5;gFl=smoothstep(0.,hw,h);gMen=1.-smoothstep(hw*.5,hw*1.7,abs(h));}
  float dk=1.-smoothstep(lw*1.3,lw*3.6,min(ds,de));gRm=dk*(1.-gL);
  if(uDp>.5&&uS.x<.05&&max(gL,gMen)<.28)discard;}
`;
/* light on the glass: what it mirrors, a bright line along every edge with a thin dark one beside it (so it shows on light and dark alike),
   a breath of the plant's own colour, and the fluid standing inside. Dead parts turn to smoky brown */
const GLASS_OUT=`{vec3 lit=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/.85,ice=vec3(.90,.975,1.),tn=min(gT*1.7,vec3(1.));float rim=pow(1.-gNv,3.),pt=.6*rp+.4*mk.b;
  vec3 ln=mix(ice,tn,.30);float fl=.018+.035*pt,al=.03+fl+rim*.20+gL*.74+gRm*.42;
  vec3 oo=totalSpecular*(1.-.5*gFl)+lit*(ln*gL*1.25+mix(ice,tn,.55)*(rim*.20+fl*1.4))+totalEmissiveRadiance*(.30+.9*max(gL,rim*.6))+uT.z*vec3(.10,.14,.06)*lit;
  oo=mix(oo,oo*.8+lit*vec3(.60,.58,.24)*.17,gFl);al=mix(al,al*.8+.17,gFl);oo+=lit*ice*gMen*.42;al+=gMen*.28;
  float dd=lfDead;oo=mix(oo,totalSpecular*.35+lit*(gT*.62+ln*gL*.25),dd);al=mix(al,.70+.2*gL,dd);
  gl_FragColor=vec4(oo,clamp(al,0.,1.));}
`;
const isGlass=p=>!!(p&&p.glass>0);
const Glass={
  P:999,B:500,
  cost(){return W.sandbox?0:this.P},
  /* called by leafMaterial (gfx.js) for glass versions of a surface */
  mat(m,u){u.uFl={value:new THREE.Vector4(0,0,0,0)};u.uDp={value:0};u.uPx=GLASS_U.uPx;m.transparent=true;m.depthWrite=false;m.premultipliedAlpha=true;m.forceSinglePass=true;m.metalness=0;m.envMapIntensity=1},
  shade(s){
    const R=(a,b)=>{if(!s.fragmentShader.includes(a))console.error('glass: missing '+a);s.fragmentShader=s.fragmentShader.replace(a,()=>b)};
    R(LEAF_PARS,LEAF_PARS+GLASS_PARS+'float gRm;\n');
    R('if(uCut>0.&&length(vObj)>uCut)discard;','if(uCut>0.&&length(vObj)>uCut)discard;'+GLASS_LINE);
    R('#include <color_fragment>','vec3 gT=diffuseColor.rgb;diffuseColor.rgb=vec3(.85);lfTr=.9;lfCol=vec3(1.);');
    R('float roughnessFactor=mix(uRough,.92,lfDead);','float roughnessFactor=mix(.045,.8,lfDead);');
    R('uBump*2.2','uBump*.75');
    R('#include <opaque_fragment>',GLASS_OUT);
    R('#include <premultiplied_alpha_fragment>','');
    R('#include <fog_fragment>',THREE.ShaderChunk.fog_fragment.replace(/fogColor/g,'(fogColor*gl_FragColor.a)'));
  },
  /* ---- edges: which corners of a mesh lie on its rim or on a sharp fold. Written into aux.y, which nothing else reads ---- */
  edges(g,old){
    const x=g.attributes.aux;if(!x||!g.index)return;const A=x.array,n=x.count,I=g.index.array,e0=old&&old.eg;
    if(e0&&e0.length===n&&old.egi===I.length){for(let i=0;i<n;i++)A[i*4+1]=e0[i];g.eg=e0;g.egi=I.length;return}
    const P=g.attributes.position.array,id=new Int32Array(n);let sz=1;while(sz<n*2)sz*=2;const T=new Int32Array(sz).fill(-1),k=4096,E=new Map(),F=new Uint8Array(n);
    for(let i=0;i<n;i++){const a=Math.round(P[i*3]*k),b=Math.round(P[i*3+1]*k),c=Math.round(P[i*3+2]*k);let h=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))&(sz-1);
      for(;;){const j=T[h];if(j<0){T[h]=i;id[i]=i;break}if(Math.round(P[j*3]*k)===a&&Math.round(P[j*3+1]*k)===b&&Math.round(P[j*3+2]*k)===c){id[i]=j;break}h=(h+1)&(sz-1)}}
    for(const[b,nu,nv]of g.userData.w||[])for(let j=0;j<=nv;j++){const a=b+j*(nu+1),z=id[a+nu];if(z!==id[a])id[a+nu]=id[a]}
    const nt=I.length/3,N=new Float32Array(nt*3);
    for(let t=0;t<nt;t++){const a=id[I[t*3]],b=id[I[t*3+1]],c=id[I[t*3+2]];if(a===b||b===c||a===c)continue;
      const ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],vx=P[c*3]-P[a*3],vy=P[c*3+1]-P[a*3+1],vz=P[c*3+2]-P[a*3+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;N[t*3]=nx/l;N[t*3+1]=ny/l;N[t*3+2]=nz/l;
      for(const[p,q]of[[a,b],[b,c],[c,a]]){const key=p<q?p*n+q:q*n+p,f=E.get(key);
        if(f===undefined)E.set(key,t);else if(f>=0)E.set(key,N[f*3]*N[t*3]+N[f*3+1]*N[t*3+1]+N[f*3+2]*N[t*3+2]<.15?-2:-1)}}   // -1: a smooth join, -2: a sharp fold
    for(const[key,f]of E)if(f!==-1){F[Math.floor(key/n)]=1;F[key%n]=1}
    const fl=new Float32Array(n);for(let i=0;i<n;i++)fl[i]=F[id[i]];
    for(const[b,nu,nv]of g.userData.w||[])if(nu<=10)for(let i=b,e=b+(nu+1)*(nv+1);i<e;i++)fl[i]=2+Math.sin(PI/nu);   // thin round stalks have few sides, so theirs is drawn by how far the wall turns away
    for(let i=0;i<n;i++)A[i*4+1]=fl[i];g.eg=fl;g.egi=I.length;x.needsUpdate=true;
  },
  /* ---- shadow: a light one, with the outline a little darker ---- */
  shadow(){
    if(this.sh)return this.sh;const m=this.sh=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
    m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aux;varying float vEd;').replace('#include <begin_vertex>','#include <begin_vertex>\nvEd=aux.y;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vEd;').replace('void main() {','void main() {\nvec2 gq=mod(floor(gl_FragCoord.xy),2.);if(vEd<.8&&gq.x+gq.y>.5)discard;')};
    m.customProgramCacheKey=()=>'glassShadow';return m;
  },
  /* the outline also goes into the depth picture, last of all, so the lens keeps it sharp while what is behind stays soft */
  dress(m){
    this.strip(m);const a=m.material,d=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:0,side:a.side});this.mat(d,{});d.depthWrite=true;d.colorWrite=false;d.u=a.u;
    d.onBeforeCompile=s=>{a.onBeforeCompile(s);s.uniforms.uDp={value:1}};d.customProgramCacheKey=a.customProgramCacheKey;
    const c=new THREE.Mesh(m.geometry,d);Object.defineProperty(c,'geometry',{get:()=>m.geometry,configurable:true});c.renderOrder=60;c.raycast=()=>{};c.userData={ownM:true};m.add(c);m.userData.deep=c;m.customDepthMaterial=this.shadow();
  },
  strip(m){const c=m.userData.deep;if(c){m.remove(c);c.material.dispose();m.userData.deep=null}m.customDepthMaterial=undefined},
  /* the fluid inside a pitcher, seen through its wall */
  fluid(v){const A=v.anch,on=!!(v.fl&&A&&A.pool);let w=null;if(on)w=v.meshes.find(m=>/nepOut|cepOut|helOut/.test(m.userData.mat))||v.meshes[0];for(const m of v.meshes){const q=m.material.u&&m.material.u.uFl;if(q)q.value.set(on?A.pool[1]:0,m===w?1:0,0,0)}},
  water(){return this.wt||(this.wt=new THREE.MeshPhysicalMaterial({color:0xd8d6a0,roughness:.04,transparent:true,opacity:.20,envMapIntensity:1.3,depthWrite:false}))},
  /* what is caught sinks as it is digested, and the empty shells end up at the bottom, as in a real pitcher. Through glass you can watch it */
  sink(b,q,A,key,dt){
    const u=b.u,T=A.tube,id=key+'~'+Math.round(clamp(q.d)*12)+u.pk;
    if(u.gk!==id){const first=!u.gk;u.gk=id;u.py=b.position.clone();let lo=0;for(let i=1;i<T.length&&T[i].c[1]<A.pool[1];i++)if(T[i].c[1]<T[lo].c[1])lo=i;let hi=lo;while(hi<T.length-1&&T[hi].c[1]<A.pool[1])hi++;
      const k=q.husk?1:smooth(.05,.95,clamp(q.d)),y0=T[lo].c[1]+T[lo].r*.25,y=lerp(A.pool[1],y0,k);let i=lo;while(i<hi-1&&T[i+1].c[1]<y)i++;
      const a=T[i],c=T[Math.min(i+1,T.length-1)],f=clamp((y-a.c[1])/(c.c[1]-a.c[1]||1)),r=lerp(a.r,c.r,f),P=u.py;if(k>.04)P.set(lerp(a.c[0],c.c[0],f)+(P.x-A.pool[0])*.8*Math.min(1,r/(A.poolR||r)),y,lerp(a.c[2],c.c[2],f)+(P.z-A.pool[2])*.8*Math.min(1,r/(A.poolR||r)));
      Pits.size(b,Pits.fit(T,q.k,P,b.quaternion,Math.min(PREY[q.k].len,r*1.5)*(q.husk?.85:1)));if(first)b.position.copy(P)}
    b.position.lerp(u.py,1-Math.exp(-dt*1.5));
  },
  hair(){return this.hr||(this.hr=hairMaterial(1))},
  /* small animals caught by plants whose traps are too small to open up: they show only through glass */
  bug(){if(!this.bg){const M=new Mesher();M.blob([0,.5,0],[.5,.5,.5],{su:8,sv:6});this.bg=M.build();this.bm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.35})}return this.bg},
  /* ---- the close-ups under the soil and in the water ---- */
  under(on){World.ug.traverse(m=>{if(!m.isMesh)return;const U=m.userData,k=U.gk?[U.gk]:m.material.sk;if(U.was){if(on)return;this.strip(m);m.material=U.was;U.was=null;return}
    if(!on)return;if(m.material===SH.hair){U.was=m.material;m.material=this.hair();return}if(!k||!m.geometry.attributes.aux)return;this.edges(m.geometry);const w=U.was=m.material;m.material=w.gm||(w.gm=surf(k[0],k[1],1));this.dress(m)})},
  /* for its picture: a few bugs inside, so you can see what glass is good for */
  show(p){const t=SP(p).trap,R=rng(p.sp.length*7+3),K=['fly','ant','gnat','fruitfly'].filter(k=>PREY[k]);let n=0;for(const o of p.organs){if(o.k!=='leaf'||o.g<1||p.sp==='ventrata'&&(o.nop||o.pg<1))continue;
    if(t==='pit')for(let i=0;i<3;i++)o.prey.push({k:K[(n+i)%K.length],d:.1+.25*i,s:.5,q:0,b:0,a:R()*6});else if(t==='snap'&&n%2===0){o.prey.push({k:'fly',d:.2,s:.5,q:0,b:0,a:.4});o.cl=2;o.phase='seal'}n++}},
  /* ---- getting one ---- */
  ok(){const c=this.cost();return W.money>=c?'':'You need $'+c+'. You have $'+fmtN(Math.floor(W.money))+'.'},
  buy(k){const no=this.ok();if(no)return UI.say(no);const p=buy(k,false,true);if(typeof p==='string')return UI.say(p);W.money-=this.cost();p.glass=1;this.done(p,'Your '+pname(p)+' is here. It grows like any other, but you can see right into it.')},
  turn(p){if(!p||p.glass)return;const no=p.h<=0?'It is dead. Glass will not save it.':this.ok();if(no)return UI.say(no);W.money-=this.cost();p.glass=1;say(p,pname(p)+' turned to clear glass.');this.done(p,'Clear glass, from root to tip. It is still alive: water it and feed it as before.')},
  done(p,t){Snd.good();UI.sheet(null);UI.cash();Views.sync(0,Play.T);UI.tool('look');Cam.focus(p);UI.plant();UI.say(t);Save.write()},
  /* one that was paid for with real money or Trap Coins. g: {k} a new plant of that kind, or {id} one you have. It sells for no more than
     the plain plant, so real money never turns into game money. Gives back whether it worked */
  use(g){
    if(!Paid.glass())return false;let p;
    if(g.k){p=buy(g.k,false,true);if(typeof p==='string'){UI.say(p+' Your glass plant is still waiting for you.','warn');return false}}
    else{p=W.plants.find(x=>x.id===g.id);if(!p||p.glass||p.h<=0||p.stage!=='plant')return false;say(p,pname(p)+' turned to clear glass.')}
    W.gl=(W.gl||0)+1;p.glass=1;p.paidGl=1;this.done(p,g.k?'Your '+pname(p)+' is here. It grows like any other, but you can see right into it.':'Clear glass, from root to tip. It is still alive: water it and feed it as before.');return true},
  flip(p){if(!p||!p.glass)return;p.glass=-p.glass;Snd.ui();UI.plant();G.shadowDirty=2;UI.say(isGlass(p)?'Glass again.':'Back to its real colours. Switch it to glass again whenever you like, for free.')}
};

/* the glass page: flip through the plants as they look in glass, or see what the one in front of you would look like */
SHEETS.glass=function(){
  const q=UI.gl||0,p=q&&W.plants.find(x=>x.id===q),k=p?kindOf(p):nowAt('glass'),s=SP(kind(k)),L=p?[]:shelfOf(k)[2].flatMap(x=>CATALOG[x]),c=Glass.cost(),have=Paid.glass(),real=!have&&UI.paidWhy&&c&&!W.real,
    in1={pit:['pitcher','Bugs + fluid','You can see the fluid standing in each pitcher, and the bugs that fell in.'],snap:['trap','Bug inside','You can see the bug inside a closed trap.'],sticky:['drop','Dew + hairs','You can see every drop of glue and the hairs that carry it.'],suction:['trap','Tiny prey','You can see the tiny animals inside its traps. Look under the water or the soil too.']}[s.trap];
  const body=`<figure class="gls"><img data-k="${k}~g" alt="" width="480" height="360"></figure><div class="inf"><h3>${p?esc(pname(p)):'Glass '+esc(s.short)}</h3><em>${s.sci}</em>${facts([fact('gem','Clear','','See-through glass with a bright outline'),fact(in1[0],in1[1],'',in1[2]),fact('sprout',p?'Yours':'Young','',p?'This very plant, with everything it has grown and caught':'A young plant. It grows like any other')])}
  <div class="acts">${btn('gem',real?'Game':p?'Turn to glass':'Buy','glassbuy',p?'':k,{c:'go',p:c?'$'+c:'',i:(p?'Turns this plant to clear glass. After that you can switch between glass and its real colours for free.':'A young plant made of clear glass.')+' Game money, not real money. Cuttings and seed from it are ordinary plants.'})}${have?btn('gift','Use yours','glassuse',p?'':k,{p:have+' left',i:'You paid for '+(have===1?'this one':'these')+' with real money or Trap Coins. '+(p?'Turns this plant to glass.':'A young plant of this kind, in glass.')}):real?btn('card','Real','glassreal',p?'':k,{p:UI.paidCash('glass')||'$0.99',i:'The same glass plant for real money or Trap Coins, instead of game money. An adult has to pay.'}):''}${btn('prev',p?'Back':'Shop',p?'close':'toshop',p?'':k)}</div></div>`;
  return['Glass',(p?`<div class="deck one"><div class="dk">${body}</div></div>`:deck('glass',body,{n:'Glass '+s.short,i:in1[2]+' Bought with game money, it sells for $'+Glass.B+' more than the plain plant.'})+film(L,k))]};
FLIP.glass=()=>FLIP.shop();
Object.assign(UI.A,{
  glasspage(v){UI.gl=0;if(v)UI.m.glass=v;UI.sheet('glass')},
  glassthis(){const p=Play.plant();if(!p)return;UI.gl=p.id;UI.sheet('glass')},
  glassbuy(v){v?Glass.buy(v):Glass.turn(W.plants.find(x=>x.id===UI.gl))},
  glassflip(){Glass.flip(Play.plant())},
  glassuse(v){Glass.use(v?{k:v}:{id:UI.gl})},
  glassreal(v){UI.paidGlass(v?{k:v}:{id:UI.gl})}
});
{const su=setUnder;setUnder=function(on){su(on);Glass.under(Play.under&&isGlass(Play.plant()))};
 const ac=UI.acts;UI.acts=function(p){const h=ac.call(this,p);if(p.box||p.wild||p.stage!=='plant'||p.h<=0&&!p.glass)return h;
  return h.replace('<button data-a="rename">',()=>(p.glass?`<button data-a="glassflip">${isGlass(p)?'Real colours':'Glass'}</button>`:`<button data-a="glassthis">Glass${W.sandbox?'':' $'+Glass.P}</button>`)+'<button data-a="rename">')}}
