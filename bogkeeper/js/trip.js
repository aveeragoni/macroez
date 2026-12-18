'use strict';
/* Bogkeeper: trips to where the plants grow wild. You walk the habitat, photograph what you find for your field notes,
   and where a permit allows it, bring home a little seed. The laws in the notes are real. */
const TRIPS=[
{id:'carolina',name:'Green Swamp',place:'North Carolina, USA',lon:-78.3,lat:34.1,days:3,cost:40,hab:'savanna',plants:[['dionaea',10,.5,.95],['flava',6,.7,1],['purpurea',4,.6,.9]],
  law:'Wild Venus flytraps grow only within about 120 km of Wilmington. Since 2014, taking one from the wild in North Carolina is a felony, and this is a nature preserve. You look and photograph, nothing else.',
  about:'Longleaf pine savanna on wet sandy peat. Fire every few years keeps the grass short enough for flytraps to get light.'},
{id:'alabama',name:'Splinter Hill Bog',place:'Alabama, USA',lon:-87.6,lat:31,days:3,cost:50,hab:'savanna',plants:[['leucophylla',9,.7,1],['purpurea',4,.6,.9],['flava',3,.7,1]],
  law:'A Nature Conservancy preserve. Nothing may be collected, but anyone may walk it in April when the white tops are up.',
  about:'One of the largest stands of white-topped pitcher plants left. The bogs sit on seepage slopes, wet all year.'},
{id:'oregon',name:'Darlingtonia State Natural Site',place:'Oregon, USA',lon:-124.1,lat:44.05,days:3,cost:70,hab:'fen',plants:[['darlingtonia',14,.6,1]],
  law:'A state natural site with a boardwalk. Plants and seed stay where they are.',
  about:'A coastal fen fed by cold seepage. The roots sit in water that stays cool even in summer, which is what cobra lilies need.'},
{id:'mexico',name:'Sierra Madre Oriental',place:'Hidalgo, Mexico',lon:-99.3,lat:21.2,days:4,cost:90,hab:'limestone',plants:[['ping',12,.5,1]],take:{sp:'ping',n:20},
  law:'Mexican law protects wild plants. A collecting permit from SEMARNAT covers a pinch of seed. Whole plants stay.',
  about:'Butterworts here grow on damp limestone cliffs and mossy banks in oak and pine forest, flowering in the wet summer.'},
{id:'cape',name:'Cape Peninsula',place:'Western Cape, South Africa',lon:18.4,lat:-34.2,days:5,cost:140,hab:'fynbos',plants:[['capensis',14,.5,1]],take:{sp:'capensis',n:40},
  law:'Wild plants in the Western Cape are protected. Your CapeNature permit allows a little seed from plants outside the national park.',
  about:'Fynbos: tough, fine-leaved shrubs on poor sandstone soil. Cape sundews grow in the seeps where water trickles all winter.'},
{id:'albany',name:'Albany',place:'Western Australia',lon:117.9,lat:-35,days:6,cost:170,hab:'heath',plants:[['cephalotus',12,.5,1]],take:{sp:'cephalotus',n:15},
  law:'Cephalotus is protected flora in Western Australia. A licence from the state covers a small amount of seed, and nothing else.',
  about:'The only place on Earth Cephalotus grows: peaty swamp edges in the heath along a short stretch of coast.'},
{id:'tepui',name:'Auyán-tepui',place:'Canaima National Park, Venezuela',lon:-62.5,lat:5.9,days:7,cost:240,hab:'tepui',plants:[['heliamphora',12,.6,1]],
  law:'A national park, and every Heliamphora is on CITES Appendix II. You fly in, look, photograph, and fly out with pictures only.',
  about:'A sandstone table mountain above the clouds. It rains almost every day and the rock is so poor that pitcher plants do well where little else can.'},
{id:'luzon',name:'Northern Luzon',place:'Philippines',lon:120.9,lat:16.6,days:6,cost:200,hab:'montane',plants:[['ventrata',6,.6,1,'alata'],['ventrata',6,.6,1,'ventricosa']],take:{sp:'ventrata',f:['alata','ventricosa'],n:15},
  law:'Every Nepenthes is on CITES Appendix II and protected by Philippine law. A permit from the government and a CITES export permit cover a little seed.',
  about:'Alata and ventricosa both grow in these mountains. Where they meet, wild Ventratas turn up, which is how the plant was first found.'}];
const HAB={
  savanna:{gc:[[.25,.22,.16],[.46,.40,.29]],g:[1,1,.92],trees:[40,0xffffff],grass:[900,0xffffff],rocks:[0],soil:'peat',dress:'sand'},
  fen:{gc:[[.16,.24,.07],[.34,.42,.13]],g:[.72,.88,.66],trees:[80,0x7f9a84],grass:[600,0xb4d08c],rocks:[0],soil:'sphag',dress:'moss'},
  limestone:{gc:[[.30,.28,.22],[.50,.48,.40]],g:[.86,.9,.74],trees:[55,0x9fbb92],grass:[350,0xb8c890],rocks:[80,0xd2cec2,1.4],soil:'min'},
  fynbos:{gc:[[.46,.43,.37],[.66,.62,.53]],g:[1.06,.96,.82],trees:[0],grass:[700,0x9da874,2.2],rocks:[45,0xb5a68b,1],soil:'peat',dress:'sand'},
  heath:{gc:[[.20,.17,.12],[.38,.33,.24]],g:[.95,.95,.84],trees:[26,0xaab49e],grass:[650,0xc4c48c,1.4],rocks:[16,0xa8a49a,1],soil:'peat',dress:'sand'},
  tepui:{gc:[[.08,.075,.065],[.27,.23,.18]],g:[.5,.5,.46],trees:[0],grass:[320,0x8a9a60,.8],rocks:[130,0x3a3530,1.8],soil:'sphag',dress:'moss',fog:[220,2600]},
  montane:{gc:[[.14,.16,.07],[.30,.28,.13]],g:[.68,.85,.58],trees:[100,0x5e8452],grass:[900,0x8cc070,1.2],rocks:[10,0x77746a,1],soil:'sphag',dress:'moss',fog:[700,5200]}};
/* clumps of real 3D grass blades around the walking area; flat cards only far away */
function tufts(R,spots,H,n){const P=[],C=[],I=[],k=15,S=4;let v=0;const c0=new THREE.Color(H.grass[1]).multiply(new THREE.Color(.30,.34,.16)),c1=new THREE.Color(H.grass[1]).multiply(new THREE.Color(.78,.80,.50)),c=new THREE.Color();
  for(let b=0;b<k;b++){const a=b/k*TAU+R.n()*.5,h=R.r(.65,1),lean=R.r(.15,.55),w=R.r(.35,.6),tw=R.n()*.6;for(let j=0;j<=S;j++){const t=j/S,r=lean*t*t*h,y=h*(t-.25*lean*t*t),hw=w*(1-t*.85)*.028+.001,ax=Math.cos(a),az=Math.sin(a),px=-az,pz=ax;
      for(const s of[-1,1]){P.push(ax*r*.5+px*hw*s*Math.cos(tw*t),y,az*r*.5+pz*hw*s);c.copy(c0).lerp(c1,Math.pow(t,.8));C.push(c.r,c.g,c.b)}
      if(j<S){I.push(v,v+1,v+2,v+1,v+3,v+2)}v+=2}}
  const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G2.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G2.setIndex(I);G2.computeVertexNormals();G2.scale(30,30,30);
  const m=new THREE.InstancedMesh(G2,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.85}),n),d=new THREE.Object3D();let i=0;
  for(let q=0;q<n*3&&i<n;q++){const a=R()*TAU,r=Math.pow(R(),.7)*640,x=Math.sin(a)*r,z=Math.cos(a)*r+40;if(spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<17))continue;d.position.set(x,0,z);d.rotation.set(R.n()*.12,R()*6,R.n()*.12);const s=R.r(.5,1.25)*(H.grass[2]||1);d.scale.set(s*R.r(.8,1.4),s,s*R.r(.8,1.4));d.updateMatrix();m.setMatrixAt(i++,d.matrix)}
  m.count=i;m.receiveShadow=true;m.frustumCulled=false;return m}
const Trip={on:null,clk:[],views:new Map(),wild:[],tool:'photo',
  find(id){return this.wild.find(p=>p.id===id)||null},
  kname(p){return p.f?SP(p).short:SPECIES[p.sp].short},
  /* leave home */
  go(id){
    const t=TRIPS.find(x=>x.id===id);if(!t||this.on)return;const c=W.sandbox?0:t.cost;if(W.money<c)return UI.say('That trip costs $'+c+'.');
    if(Lapse.on)Lapse.stop();Cine.end();if(!FP.on)FP.walk();if(FP.lad)Ladder.down(true);if(Ladder.carry)Ladder.cancel();if(FP.carry)FP.drop(false);W.money-=c;Ev.helper=true;let k=t.days;while(k>0){const s=Math.min(.5,k);stepWorld(s);k-=s}Ev.helper=false;
    W.trips=W.trips||{};const r=W.trips[id]=W.trips[id]||{n:0,seed:0};r.n++;r.seed=0;say(null,'A friend looked after the greenhouse for '+t.days+' days while you went to '+t.name+'.');
    this.start(t);
  },
  start(t){
    this.on=t;this.back=FP.save();this.hid=[];const S=G.scene;for(const o of S.children)if(o.visible&&!o.isLight&&!o.userData.keep&&o!==World.motes){o.visible=false;this.hid.push(o)}
    const H=HAB[t.hab],g=this.g=new THREE.Group();S.add(g);const R=rng(t.id.length*97+7);this.fog=[S.fog.near,S.fog.far];if(H.fog){S.fog.near=H.fog[0];S.fog.far=H.fog[1]}
    const v3=a=>`vec3(${a.map(x=>x.toFixed(3)).join(',')})`,gm=SH.std(512,512,`vec4 paint(vec2 p){float f=fbm(p*6.),g=fbm(p*48.),n=fbm(p*16.+3.);vec3 c=mix(${v3(H.gc[0])},${v3(H.gc[1])},f*.6+g*.4);c=mix(c,${v3(H.gc[0])}*.6,step(.66,n)*.5);return vec4(c,g);}`,{bump:1.5});gm.roughness=1;for(const m of[gm.map,gm.bumpMap]){m.wrapS=m.wrapT=THREE.MirroredRepeatWrapping;m.repeat.set(160,160)}gm.color.setScalar(.36);gm.vertexColors=true;const PG=new THREE.PlaneGeometry(16000,16000,96,96),pa=PG.attributes.position,col=[];for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),f=.5+.22*Math.sin(x*.0021+y*.0013)+.16*Math.sin(x*.0057-y*.0049+1.3)+.12*Math.sin(-x*.011+y*.0093+2.1);col.push(.78+.4*f,.78+.4*f,.74+.38*f)}PG.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const gd=new THREE.Mesh(PG,gm);gd.rotation.x=-PI/2;gd.receiveShadow=true;g.add(gd);
    const dm=new THREE.Object3D(),bill=(tex,n,w,h,tint,place)=>{if(!n)return;const G2=new THREE.PlaneGeometry(w,h);G2.translate(0,h/2-1,0);const m=new THREE.InstancedMesh(G2,new THREE.MeshBasicMaterial({map:tex,color:tint,side:THREE.DoubleSide,alphaTest:.35}),n);m.frustumCulled=false;for(let i=0;i<n;i++){place(dm,i);dm.updateMatrix();m.setMatrixAt(i,dm.matrix)}g.add(m)};
    // where the wild plants grow
    const spots=[];for(let i=0;i<400&&spots.length<t.plants.reduce((a,b)=>a+b[1],0);i++){const x=R.r(-250,250),z=R.r(-250,110);if(Math.hypot(x,z-200)<90||spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<48))continue;spots.push([x,z])}
    if(H.trees[0])for(let k=0;k<3;k++)bill(cTex(pineCanvas(t.id.charCodeAt(0)+k*13)),Math.round(H.trees[0]/3),620,1240,H.trees[1],(d,i)=>{const a=R()*TAU,r=R.r(650,4200);d.position.set(Math.sin(a)*r,-2,Math.cos(a)*r);d.rotation.set(0,-a+R.n()*.2,0);const s=R.r(.6,1.2);d.scale.set(s*(R()<.5?-1:1),s*R.r(.85,1.2),1)});
    const gs=H.grass[2]||1;g.add(tufts(R,spots,H,Math.round(H.grass[0]*4)));bill(cTex(grassCanvas()),Math.round(H.grass[0]*.6),130,58,H.grass[1],(d,i)=>{let x,z,n=0;do{const a=R()*TAU,r=650+Math.pow(R(),1.3)*2400;x=Math.sin(a)*r;z=Math.cos(a)*r+60}while(n++<6&&spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<30));d.position.set(x,-1,z);d.rotation.set(0,R.n()*1.5,0);const s=R.r(.5,1.2)*gs*clamp(Math.hypot(x,z-60)/500,.35,1);d.scale.set(s*R.r(.8,1.3),s*(gs>1.5?.8:1),1)});
    if(H.rocks[0]){const G3=new THREE.IcosahedronGeometry(1,1),a=G3.attributes.position;for(let i=0;i<a.count;i++){const k=.78+.4*R();a.setXYZ(i,a.getX(i)*k,a.getY(i)*k*.7,a.getZ(i)*k)}G3.computeVertexNormals();const m=new THREE.InstancedMesh(G3,new THREE.MeshStandardMaterial({color:H.rocks[1],roughness:.9,flatShading:true}),H.rocks[0]);
      for(let i=0;i<H.rocks[0];i++){let x,z,n=0;do{const a=R()*TAU,r=Math.pow(R(),.8)*1800+30;x=Math.sin(a)*r;z=Math.cos(a)*r}while(n++<8&&(spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<40)||Math.hypot(x,z-200)<70));const s=R.r(8,40)*(H.rocks[2]||1)*(Math.hypot(x,z)>600?2.2:1);dm.position.set(x,-s*.25,z);dm.rotation.set(R.n()*.3,R()*6,R.n()*.3);dm.scale.set(s*R.r(.8,1.6),s,s*R.r(.8,1.4));dm.updateMatrix();m.setMatrixAt(i,dm.matrix)}m.castShadow=m.receiveShadow=true;g.add(m)}
    // the plants themselves
    let j=0;this.wild=[];for(const[sp,n,a,b,f]of t.plants)for(let i=0;i<n&&j<spots.length;i++,j++){const[x,z]=spots[j],id='wild'+j;SPOT[id]={id,z:'wild',x,y:0,zz:z,wild:1};
      const p=addPlant(sp,id,R.r(a,b),{f,soil:H.soil,dress:H.dress,pot:'p9',leaves:Math.round(SP({sp,f}).max*R.r(.6,1))});W.plants.splice(W.plants.indexOf(p),1);p.wild=1;p.dress=H.dress;p.wet=.85;p.tray=0;p.n=.8;p.h=.95;p.az=R()*6;this.wild.push(p)}
    for(const p of this.wild){const v=new PlantView(p);this.views.set(p.id,v)}const T=Play.T;for(let i=0;i<3;i++){for(const v of this.views.values())v.update(.02,T);for(const q of Views.queue.splice(0))q.v.build(q.o,q.key)}
    FP.BOX0=FP.BOX;FP.BOX=[[-1e4,1e4,-1e4,-330],[-1e4,-330,-1e4,1e4],[330,1e4,-1e4,1e4],[-1e4,1e4,330,1e4]];FP.place({x:0,z:230,yaw:0,pitch:-.28});FP.pick(null);Cam.zone='cold';
    this.tbar=$('tools').innerHTML;$('tools').innerHTML=`<button data-a="ttool" data-v="photo">${ic('look')}<span>Camera</span><kbd>1</kbd></button><button data-a="ttool" data-v="seed">${ic('bag')}<span>Seed${t.take?'':' (no permit)'}</span><kbd>2</kbd></button><button data-a="home">${ic('close')}<span>Go home</span></button>`;
    this.setTool('photo');UI.tip(null);UI.plant();G.shadowDirty=3;tut('trip');Snd.ui();UI.say(t.name+', '+t.place+'. '+t.about);
  },
  setTool(k){this.tool=k;for(const b of $('tools').children)b.setAttribute('aria-pressed',b.dataset.v===k)},
  key(n){if(n===1)this.setTool('photo');else if(n===2)this.setTool('seed')},
  label(a,inR){if(!a)return'';const p=a.p,n='<b>'+esc(this.kname(p))+'</b>';if(!inR)return n+'Walk closer';if(this.tool==='photo')return n+(this.done(p)?'Already in your notes. Click for another photo':'Click to photograph it');
    const T=this.on.take;return n+(!T||!this.can(p)?'No permit to collect this here':(W.trips[this.on.id].seed>=1?'You have taken your share this trip':'Click to collect a little seed'))},
  can(p){const T=this.on.take;return!!T&&T.sp===p.sp&&(!T.f||T.f.includes(p.f))},
  done(p){return(W.notes||[]).some(n=>n.trip===this.on.id&&n.k===(p.f||p.sp))},
  use(a){
    if(!a||a.d>FP.reach)return UI.say(a?'Walk closer.':'Aim at a plant.');const p=a.p,t=this.on;
    if(this.tool==='photo'){this.snap={p,t};Snd.tick();const f=$('flash');if(f){f.hidden=false;f.style.opacity=.85;setTimeout(()=>{f.style.opacity=0;setTimeout(()=>f.hidden=true,260)},60)}return}
    if(!this.can(p))return UI.say(t.take?'Your permit only covers '+(t.take.f?t.take.f.map(k=>SP(kind(k)).short).join(' and '):SPECIES[t.take.sp].short)+' seed.':'Nothing may be collected here. '+t.law.split('. ')[0]+'.');
    const r=W.trips[t.id];if(r.seed>=1)return UI.say('You have taken the little your permit allows. The rest stays for the wild plants.');
    r.seed=1;addSeed(p.sp,t.take.n,p.f);if(p.f)(W.known=W.known||{});Snd.soil();tut('wild');goal('wild');UI.say('You take '+t.take.n+' wild '+this.kname(p)+' seeds and label them with the place and date. They are in your bag.');
  },
  /* a photo for the field notes, read off the frame just drawn */
  after(){const s=this.snap;if(!s)return;this.snap=null;try{const el=G.renderer.domElement,w=el.width,h=el.height,ch=h*.7,cw=ch*4/3,c=document.createElement('canvas');c.width=200;c.height=150;c.getContext('2d').drawImage(el,(w-cw)/2,(h-ch)/2,cw,ch,0,0,200,150);
      const img=c.toDataURL('image/jpeg',.72),N=W.notes=W.notes||[],k=s.p.f||s.p.sp,o=N.find(n=>n.trip===s.t.id&&n.k===k);if(o){o.img=img;o.t=W.t}else{N.push({trip:s.t.id,k,t:W.t,img});UI.say('In your field notes: '+this.kname(s.p)+', '+s.t.name+'.');goal('notes')}}catch(e){}},
  step(dt,T){if(!this.on)return;for(const v of this.views.values())v.update(dt,T);for(const v of Views.map.values())v.g.visible=false},
  home(){
    const t=this.on;if(!t)return;for(const v of this.views.values())v.dispose();this.views.clear();for(const p of this.wild)delete SPOT[p.spot];this.wild=[];
    G.scene.remove(this.g);this.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();if(o.material.bumpMap)o.material.bumpMap.dispose();o.material.dispose()}});
    for(const o of this.hid)o.visible=true;this.hid=[];G.scene.fog.near=this.fog[0];G.scene.fog.far=this.fog[1];for(const v of Views.map.values())v.g.visible=true;
    if(FP.BOX0)FP.BOX=FP.BOX0;this.on=null;FP.place(this.back);$('tools').innerHTML=this.tbar;UI.tool(Play.tool);UI.plant();G.shadowDirty=3;Save.write();UI.say('Home again. Your seeds and notes are in the bag and the Book.');
  },
  notes(){const N=W.notes||[];if(!N.length)return'<p>No field notes yet. Open Travel, or click the map by the door, and go and see a plant where it grows wild. Every photo you take there lands here.</p>';
    return'<div class="coll notes">'+N.slice().reverse().map(n=>{const t=TRIPS.find(x=>x.id===n.trip);return`<figure><img src="${n.img}" alt=""><figcaption><b>${esc(SP(kind(n.k)).short)}</b>${t?esc(t.name)+', '+when(n.t):''}</figcaption></figure>`}).join('')+'</div>'}
};
SHEETS.trip=function(){
  const r=W.trips||{};setTimeout(()=>{const c=$('tmap');if(c)drawWorld(c.getContext('2d'),c.width,c.height,{paper:1})},0);
  return['Travel',`<canvas id="tmap" width="960" height="470" aria-label="World map with the places you can visit"></canvas><p>Go and see the plants where they grow wild. A friend looks after the greenhouse while you are away. Every place has real rules about what may be taken, and you keep to them.</p><ul class="rows">${TRIPS.map(t=>`<li><div><b>${t.name}, ${t.place}</b><span>${t.plants.map(x=>x[4]?SP(kind(x[4])).short:SPECIES[x[0]].short).filter((v,i,a)=>a.indexOf(v)===i).join(', ')}. ${t.days} days. ${t.take?'Seed with a permit.':'Photographs only.'}${r[t.id]?' Been '+r[t.id].n+(r[t.id].n>1?' times.':' time.'):''}</span><small>${t.law}</small></div><button data-a="trip" data-v="${t.id}">${W.sandbox?'Go':'Go, $'+t.cost}</button></li>`).join('')}</ul>`]};
Object.assign(UI.A,{trip(v){UI.sheet(null);Trip.go(v)},ttool(v){Trip.setTool(v)},home(){Trip.home()}});
/* ---------- the grower's guide: after the tutorial, how to breed, sell and travel ---------- */
const HOW={
  cross:['Make a hybrid',[
    ['Wait for a flower','Flytraps bloom in spring, sundews most of the year, Ventrata in autumn. To skip the wait, open a plant’s card and press <b>Watch it flower</b>.','flower'],
    ['Pick up pollen','Press <kbd>7</kbd> for the pollen brush and click an open flower. The pollen goes in your tin and keeps for months.','brush'],
    ['Dust another flower','Click a flower on a <i>different</i> plant of a related kind: flytrap with flytrap, Nepenthes with Nepenthes, any trumpet with any trumpet.',''],
    ['Harvest the pod','Weeks later the pod turns brown. Press <kbd>5</kbd> to trim, and click the pod to collect the seed.',''],
    ['Sow and choose','Open <b>Bag</b> and sow. Four different seedlings come up. Keep the one you like best and give it a name. That hybrid is yours.','bag'],
    ['Or plan one','The <b>Plant designer</b> in the shop lets you plan a cross with sliders and have it grown for you.','design']]],
  sell:['Sell what you grow',[
    ['Choose a plant','Aim at it and press <b>More about it</b> on its card. The price is on the Sell button. Click twice to sell.',''],
    ['What sets the price','The kind of plant, its size and health, and extra crowns. A rare variety is worth more, and your own named hybrids most of all.',''],
    ['Keep a copy first','Take a leaf cutting, or divide a clump when you repot, so you sell one and keep one.',''],
    ['Letters pay better','People write asking for plants, seed or insects, and pay more than a straight sale. Open <b>Letters</b>.','mail'],
    ['Win a ribbon','A ribbon at the plant show pays a prize, and the plant is worth more to collectors afterwards.','show']]],
  trip:['Travel for wild plants',[
    ['Pick a place','Open <b>Travel</b>, or click the map on the wall by the house door. Each trip costs money and takes days. A friend waters while you are away.','trip'],
    ['Walk and photograph','In the wild, press <kbd>1</kbd> for the camera and click a plant. The photo goes in your <b>Field notes</b> in the Book.',''],
    ['Collect seed, legally','Where the trip says <i>Seed with a permit</i>, press <kbd>2</kbd> and click a plant to take a little seed. Real laws apply: no wild flytraps, and nothing from parks.',''],
    ['Grow it at home','Press <b>Go home</b> and sow the seed from your Bag. From Luzon you bring back alata and ventricosa: cross the two and you have made your own Ventrata.','bag']]]};
const howGo={flower(){const p=W.plants.find(q=>alive(q)&&q.stage==='plant'&&shows(q).some(s=>/flower/i.test(s.label)));if(!p)return UI.say('Nothing is old enough to flower yet. Grow one on, or buy a bigger plant.');UI.sheet(null);FP.on?FP.face(p):Cam.focus(p)},
  brush(){UI.sheet(null);UI.tool('pollinate')},bag(){UI.sheet('seeds')},design(){UI.sheet('design')},mail(){UI.sheet('mail')},show(){UI.sheet('show')},trip(){UI.sheet('trip')}};
function howHTML(){const t=UI.how||'cross';return`<div class="seg">${Object.entries(HOW).map(([k,v])=>`<button data-a="how" data-v="${k}" aria-pressed="${t===k}">${v[0]}</button>`).join('')}</div><ol class="howl">${HOW[t][1].map(([a,b,g])=>`<li><b>${a}</b><span>${b}</span>${g?`<button class="q" data-a="howgo" data-v="${g}">Show me</button>`:''}</li>`).join('')}</ol>`}
SHEETS.how=function(){return['Grower’s guide','<p>The tutorial is done. These are the three big things to do next.</p>'+howHTML()]};
Object.assign(UI.A,{how(v){UI.how=v;UI.sheet(UI.open||'how')},howgo(v){howGo[v]&&howGo[v]()}});
{const at=STEPS.findIndex(s=>s.k==='lapse')+1,old=new Set(['mail','sent','form','cross','ribbon','hybrid']),keep=STEPS.filter(s=>old.has(s.k)),by=k=>keep.find(s=>s.k===k);
  STEPS.splice(at,STEPS.length-at,
  {k:'guide2',t:'Tutorial done',d:'Next, the grower’s guide: make hybrids, sell what you grow, and travel to collect wild seed.',b:'Open the guide',go(){tut('guide2');UI.how='cross';UI.sheet('how')}},
  {k:'sell',t:'Sell a plant',d:'Open a plant’s card, press More about it, then Sell. Your own hybrids fetch the most.',b:'How selling works',ok:()=>W.stats.sold>0,go(){UI.how='sell';UI.sheet('how')}},
  {k:'trip',t:'Take a trip',d:'Click the map by the house door. A friend waters while you are away. Photograph what you find.',b:'Choose a trip',ok:()=>!!W.trips,go(){UI.sheet('trip')}},
  {k:'wild',t:'Bring home wild seed',d:'Where a permit allows it, press 2 and click a wild plant. Luzon has both Ventrata parents.',b:'Choose a trip',ok:()=>!!W.goals.wild,go(){UI.sheet('trip')}},
  {...by('cross'),d:'Pick up pollen with the brush (7), then dust a flower on another plant. The guide shows each step.',b:'How it works',go(){UI.how='cross';UI.sheet('how')}},
  {k:'seed',t:'Harvest the seed',d:'When the pod is brown, trim it (5) to collect the seed.',b:'Open seeds',ok:()=>!!W.goals.seed,go(){UI.sheet('seeds')}},
  by('hybrid'),by('mail'),by('sent'),by('form'),by('ribbon'))}
GOALS.push(['notes','Field notes','Photograph a plant growing wild',15],['wild','Seed hunter','Bring home seed from the wild, with a permit',30]);
