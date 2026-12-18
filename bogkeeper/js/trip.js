'use strict';
/* Bogkeeper: trips to where the plants grow wild. You walk the habitat, photograph what you find for your field notes,
   and where a permit allows it, bring home a little seed. The laws in the notes are real. */
/* plants: [kind, how many, smallest, largest, form, rare]. Rare ones are few and tucked away; your first photo of one sells to a magazine.
   take: what a permit lets you collect seed of, once per kind per trip. shop: seed of the local plants, grown in cultivation, from the stall by the car park */
const TRIPS=[
{id:'carolina',name:'Green Swamp',place:'North Carolina, USA',lon:-78.3,lat:34.1,days:3,cost:40,hab:'savanna',
  plants:[['dionaea',26,.4,.95],['flava',12,.7,1],['flava',6,.7,1,'cuprea'],['purpurea',10,.6,.9],['flava',7,.5,.85,'rubra'],['spatulata',10,.6,1,'intermedia'],['flava',1,.8,1,'atropurpurea',1]],
  shop:[['dionaea',null,20,6],['flava',null,20,5],['purpurea',null,20,5],['flava','rubra',20,7]],hint:{atropurpurea:'All red, inside and out. Look out at the far edge of the savanna.'},
  law:'Wild Venus flytraps grow only within about 120 km of Wilmington. Since 2014, taking one from the wild in North Carolina is a felony, and this is a nature preserve. You look and photograph, nothing else.',
  about:'Longleaf pine savanna on wet sandy peat. Fire every few years keeps the grass short enough for flytraps to get light.'},
{id:'alabama',name:'Splinter Hill Bog',place:'Alabama, USA',lon:-87.6,lat:31,days:3,cost:50,hab:'savanna',
  plants:[['leucophylla',26,.7,1],['purpurea',8,.6,.9,'burkii'],['flava',8,.5,.85,'rubra'],['leucophylla',1,.8,1,'ghost',1]],
  shop:[['leucophylla',null,20,6],['purpurea','burkii',20,7],['flava','rubra',20,7]],hint:{ghost:'A white top with no red veins at all. One grows alone, away from the rest.'},
  law:'A Nature Conservancy preserve. Nothing may be collected, but anyone may walk it in April when the white tops are up.',
  about:'One of the largest stands of white-topped pitcher plants left. The bogs sit on seepage slopes, wet all year.'},
{id:'florida',name:'Apalachicola National Forest',place:'Florida, USA',lon:-84.7,lat:30.2,days:4,cost:70,hab:'savanna',
  plants:[['flava',14,.7,1,'rubricorpora'],['flava',10,.7,1,'rugelii'],['leucophylla',12,.7,1],['purpurea',7,.6,.9,'burkii'],['flava',6,.5,.85,'rubra']],
  shop:[['flava','rubricorpora',20,8],['flava','rugelii',20,7],['leucophylla',null,20,6]],
  law:'National forest land, and Florida lists every one of its pitcher plants as threatened or commercially exploited. Collecting needs permits you do not have, so you look and photograph.',
  about:'Wet pine flatwoods and seepage bogs. The red-tubed yellow pitcher plant grows almost nowhere else, and four kinds of trumpet share the same ground.'},
{id:'oregon',name:'Darlingtonia State Natural Site',place:'Oregon, USA',lon:-124.1,lat:44.05,days:3,cost:70,hab:'fen',
  plants:[['darlingtonia',38,.5,1],['darlingtonia',1,.8,1,'othello',1]],
  shop:[['darlingtonia',null,15,9]],hint:{othello:'Cobras in full sun turn deep red. One clump on the open side of the fen is almost black-red.'},
  law:'A state natural site with a boardwalk. Plants and seed stay where they are.',
  about:'A coastal fen fed by cold seepage. The roots sit in water that stays cool even in summer, which is what cobra lilies need.'},
{id:'mexico',name:'Sierra Madre Oriental',place:'Hidalgo, Mexico',lon:-99.3,lat:21.2,days:4,cost:90,hab:'limestone',
  plants:[['ping',22,.5,1],['ping',7,.5,1,'agnata'],['ping',2,.6,1,'moctezumae',1],['ping',1,.6,1,'pingalba',1]],take:[{sp:'ping',f:[undefined,'agnata'],n:20}],
  shop:[['ping',null,20,6],['ping','agnata',20,7]],hint:{moctezumae:'Long, narrow leaves on the steepest rock, far from the path.',pingalba:'Pure white flowers instead of pink.'},
  law:'Mexican law protects wild plants. A collecting permit from SEMARNAT covers a pinch of seed. Whole plants stay.',
  about:'Butterworts here grow on damp limestone cliffs and mossy banks in oak and pine forest, flowering in the wet summer.'},
{id:'cape',name:'Kogelberg mountains',place:'Western Cape, South Africa',lon:18.95,lat:-34.3,days:5,cost:140,hab:'fynbos',
  plants:[['capensis',24,.5,1],['capensis',8,.5,1,'capnarrow'],['spatulata',10,.6,1,'aliciae'],['roridula',9,.5,1],['capensis',2,.6,1,'capred',1]],take:[{sp:'capensis',f:[undefined,'capnarrow'],n:40},{sp:'spatulata',f:['aliciae'],n:40}],
  shop:[['capensis',null,40,4],['spatulata','aliciae',40,5],['roridula',null,10,14]],hint:{capred:'Leaves red all over, not just the tentacles. Look in the sunniest seep.'},
  law:'Wild plants in the Western Cape are protected. Your CapeNature permit allows a little sundew seed from plants outside the reserve.',
  about:'Fynbos: tough, fine-leaved shrubs on poor sandstone soil. Cape sundews grow in the mountain seeps where water trickles all winter, and so does the bug bush, with its assassin bugs running about on it.'},
{id:'albany',name:'Albany',place:'Western Australia',lon:117.9,lat:-35,days:6,cost:170,hab:'heath',
  plants:[['cephalotus',24,.5,1],['cephalotus',1,.9,1,'hummer',1]],take:[{sp:'cephalotus',n:15}],
  shop:[['cephalotus',null,15,10]],hint:{hummer:'Pitchers twice the usual size, half hidden under the shrubs.'},
  law:'Cephalotus is protected flora in Western Australia. A licence from the state covers a small amount of seed, and nothing else.',
  about:'The only place on Earth Cephalotus grows: peaty swamp edges in the heath along a short stretch of coast.'},
{id:'tepui',name:'Auy\u00e1n-tepui',place:'Canaima National Park, Venezuela',lon:-62.5,lat:5.9,days:7,cost:240,hab:'tepui',
  plants:[['heliamphora',26,.6,1],['heliamphora',3,.6,1,'pilosa',1]],
  shop:[['heliamphora',null,10,14]],hint:{pilosa:'The same sun pitcher, but furry all over the outside. It grows here and nowhere else.'},
  law:'A national park, and every Heliamphora is on CITES Appendix II. You fly in, look, photograph, and fly out with pictures only.',
  about:'A sandstone table mountain above the clouds. It rains almost every day and the rock is so poor that pitcher plants do well where little else can.'},
{id:'luzon',name:'Northern Luzon',place:'Philippines',lon:120.9,lat:16.6,days:6,cost:200,hab:'montane',
  plants:[['ventrata',9,.6,1,'alata'],['ventrata',9,.6,1,'ventricosa'],['ventrata',1,.7,1,undefined,1]],take:[{sp:'ventrata',f:['alata','ventricosa'],n:15}],
  shop:[['ventrata','alata',15,9],['ventrata','ventricosa',15,9]],hint:{ventrata:'Where alata and ventricosa grow side by side, look for a plant halfway between the two.'},
  law:'Every Nepenthes is on CITES Appendix II and protected by Philippine law. A permit from the government and a CITES export permit cover a little seed.',
  about:'Alata and ventricosa both grow in these mountains. Where they meet, wild Ventratas turn up, which is how the plant was first found.'},
{id:'bako',name:'Bako National Park',place:'Sarawak, Borneo, Malaysia',lon:110.45,lat:1.72,days:7,cost:230,hab:'kerangas',
  plants:[['ventrata',14,.6,1,'rafflesiana'],['ventrata',14,.5,1,'ampullaria']],
  shop:[['ventrata','rafflesiana',15,10],['ventrata','ampullaria',15,10]],
  law:'A national park. Under Sarawak law every Nepenthes in a park is protected, and all of them are on CITES Appendix II. Photographs only.',
  about:'Kerangas: heath forest on white sand and sandstone by the sea. Rafflesiana climbs through the scrub, and ampullaria lays its round pitchers on the ground in carpets.'},
{id:'cameron',name:'Cameron Highlands',place:'Pahang, Malaysia',lon:101.38,lat:4.47,days:6,cost:210,hab:'mossy',
  plants:[['ventrata',20,.6,1,'sanguinea']],
  shop:[['ventrata','sanguinea',15,10]],
  law:'Forest reserve. Nepenthes are on CITES Appendix II and protected in Malaysia\u2019s forests. You look, and leave them be.',
  about:'Mossy cloud forest at 1,800 m, cool and wet. Sanguinea hangs its long blood-red pitchers along the trail edges.'},
{id:'brunei',name:'Peat-swamp jungle',place:'Belait, Brunei, Borneo',lon:114.3,lat:4.5,days:7,cost:260,hab:'jungle',
  plants:[['ventrata',14,.6,1,'bicalcarata'],['ventrata',16,.4,1,'ampullaria'],['ventrata',14,.6,1,'rafflesiana'],['ventrata',14,.5,.95,'gracilis'],['ventrata',12,.6,1,'mirabilis'],['ventrata',2,.7,1,'hookeriana',1],['ventrata',1,.6,1,'trichocarpa',1]],
  shop:[['ventrata','bicalcarata',10,14],['ventrata','ampullaria',15,10],['ventrata','rafflesiana',15,10],['ventrata','gracilis',20,6],['ventrata','mirabilis',20,6]],
  hint:{hookeriana:'Halfway between an Ampullaria and a Rafflesiana. Look where both grow close together.',trichocarpa:'A small round pitcher like an Ampullaria, on a thin stem like a Gracilis.'},
  law:'A forest reserve. Every Nepenthes is on CITES Appendix II, and nothing may be taken from a reserve without a permit. You keep to the boardwalk and take photographs.',
  about:'Tea-coloured water, tall trees and deep shade. Borneo has more kinds of pitcher plant than anywhere else on Earth: fanged Bicalcarata by the swamp, Ampullaria carpets on the ground, and pitchers perched on mossy snags.'},
{id:'kinabalu',name:'Kinabalu Park',place:'Sabah, Borneo, Malaysia',lon:116.55,lat:6.07,days:7,cost:280,hab:'cloud',
  plants:[['ventrata',12,.6,1,'rajah'],['ventrata',10,.6,1,'villosa'],['ventrata',10,.6,1,'edwardsiana'],['ventrata',14,.5,.9,'tentaculata'],['ventrata',1,.8,1,'kinabaluensis',1],['ventrata',1,.8,1,'harryana',1]],
  shop:[['ventrata','tentaculata',15,10],['ventrata','edwardsiana',6,30]],
  hint:{kinabaluensis:'Rajah crossed with Villosa: a big red urn with a ribbed rim. It grows alone, well off the trail.',harryana:'Edwardsiana crossed with Villosa: red and yellow, widest in the middle.'},
  law:'Kinabalu Park is a UNESCO World Heritage Site and nothing may be collected. Rajah is on CITES Appendix I, the strictest list there is. You look and photograph.',
  about:'Mossy cloud forest on the slopes of Borneo’s highest mountain. Rajah sits its giant urns on bare serpentine soil, and Villosa and Edwardsiana grow in the moss.'},
{id:'sulawesi',name:'Central Sulawesi highlands',place:'Sulawesi, Indonesia',lon:120.1,lat:-1.6,days:6,cost:220,hab:'cloud',
  plants:[['ventrata',16,.6,1,'maxima'],['ventrata',14,.5,.9,'tentaculata'],['ventrata',6,.6,1,'hamata']],
  shop:[['ventrata','maxima',15,10],['ventrata','tentaculata',15,10]],
  law:'Nepenthes are protected by Indonesian law and on CITES Appendix II. Without a collecting permit you take photographs only.',
  about:'Cool, wet mountain forest at 1,400 to 2,500 m. Maxima holds up tall funnel pitchers, and Hamata hides its hooked teeth in the moss.'},
{id:'grandbay',name:'Grand Bay Savanna',place:'Mississippi, USA',lon:-88.4,lat:30.42,days:3,cost:50,hab:'savanna',
  plants:[['flava',22,.6,1,'salata'],['leucophylla',16,.7,1],['capensis',14,.6,1,'tracyi'],['leucophylla',1,.7,1,'areolata',1]],
  shop:[['flava','salata',20,7],['leucophylla',null,20,6],['capensis','tracyi',30,6]],
  hint:{areolata:'Pale pitcher plant crossed with White trumpet: yellow-green tubes under a white top.'},
  law:'A nature reserve and a National Estuarine Research Reserve. Nothing may be collected. You look and photograph.',
  about:'Wet pine savanna on the Gulf coast, kept open by fire. The Pale pitcher plant grows here with the White trumpet, and where they meet you might find their hybrid.'},
{id:'tokai',name:'T\u014dkai hill seeps',place:'Aichi, Japan',lon:137.2,lat:35.1,days:4,cost:120,hab:'seep',
  plants:[['spatulata',18,.6,1,'tokai'],['spatulata',14,.6,1],['spatulata',8,.6,1,'rotundifolia']],
  shop:[['spatulata','tokai',30,5],['spatulata',null,30,4],['spatulata','rotundifolia',30,5]],
  law:'Many of these spring-fed wetlands are protected as natural monuments. You stay on the path and take photographs.',
  about:'Small spring-fed wetlands on sandy hillsides among the pines. The Tokai sundew began as a cross between the Spoon-leaved and the Round-leaved sundew, and now breeds true.'},
{id:'cascades',name:'North Cascades fen',place:'Washington, USA',lon:-121.2,lat:48.6,days:3,cost:60,hab:'meadow',
  plants:[['triantha',24,.6,1],['spatulata',22,.6,1,'rotundifolia']],
  shop:[['triantha',null,20,7],['spatulata','rotundifolia',30,5]],
  law:'A national park. Plants, seeds and flowers all stay where they are. You look and photograph.',
  about:'A wet mountain meadow. Western false asphodel grew here unnoticed until 2021, when scientists showed that its sticky flower stalk traps and digests small insects. Round-leaved sundews grow in the moss between.'},
{id:'alcornocales',name:'Los Alcornocales',place:'C\u00e1diz, Spain',lon:-5.6,lat:36.4,days:4,cost:110,hab:'dryheath',
  plants:[['drosophyllum',26,.5,1]],
  shop:[['drosophyllum',null,10,9]],
  law:'A natural park, and the dewy pine is protected by law as a threatened species. You look and photograph.',
  about:'Open heath on poor, acid soil that bakes dry all summer. The dewy pine drinks from sea fog and dew, and comes back from seed after a fire clears the shrubs.'},
{id:'cipo',name:'Serra do Cip\u00f3',place:'Minas Gerais, Brazil',lon:-43.5,lat:-19.3,days:6,cost:180,hab:'campo',
  plants:[['genlisea',18,.6,1,'genviolacea'],['genlisea',16,.6,1,'genaurea']],
  shop:[['genlisea','genviolacea',20,9],['genlisea','genaurea',20,9]],
  law:'A national park. Nothing may be collected without a research permit, so you take photographs only.',
  about:'Campo rupestre: white sand and rock outcrops high in the hills, with wet seeps between. Corkscrew plants look like tiny green rosettes here. Their traps are all underground.'},
{id:'topend',name:'Top End lagoons',place:'Near Darwin, Australia',lon:131.1,lat:-12.5,days:6,cost:190,hab:'lagoon',
  plants:[['aldrovanda',14,.6,1],['byblis',20,.5,1],['aldrovanda',2,.7,1,'aldred',1]],
  shop:[['byblis',null,20,7],['byblis','filifolia',20,8]],hint:{aldred:'Most waterwheels here are green. A few turn deep red in full sun. Look along the edges of the lagoons.'},
  law:'Waterwheels are endangered: they have vanished from most of the places they once grew. You have no permit to collect, so you look and photograph.',
  about:'Shallow lagoons among the paperbarks, full after the wet season. Waterwheels float just under the surface at the edges, and rainbow plants grow on the damp sand round about.'}];
const HAB={
  savanna:{gc:[[.25,.22,.16],[.46,.40,.29]],g:[1,1,.92],trees:[40,0xffffff],grass:[900,0xffffff],rocks:[0],soil:'peat',dress:'sand',inner:22,pools:3},
  fen:{gc:[[.16,.24,.07],[.34,.42,.13]],g:[.72,.88,.66],trees:[80,0x7f9a84],grass:[600,0xb4d08c],rocks:[0],soil:'sphag',dress:'moss',inner:10,pools:3,walk:'board'},
  limestone:{gc:[[.30,.28,.22],[.50,.48,.40]],g:[.86,.9,.74],trees:[55,0x9fbb92],grass:[350,0xb8c890],rocks:[80,0x9d978a,1.4],soil:'min',inner:12},
  fynbos:{gc:[[.46,.43,.37],[.66,.62,.53]],g:[1.06,.96,.82],trees:[0],grass:[700,0x9da874,2.2],rocks:[45,0xb5a68b,1],soil:'peat',dress:'sand',pools:1},
  heath:{gc:[[.20,.17,.12],[.38,.33,.24]],g:[.95,.95,.84],trees:[26,0xaab49e],grass:[650,0xc4c48c,1.4],rocks:[16,0xa8a49a,1],soil:'peat',dress:'sand',inner:6,pools:1},
  tepui:{gc:[[.08,.075,.065],[.27,.23,.18]],g:[.5,.5,.46],trees:[0],grass:[320,0x8a9a60,.8],rocks:[130,0x3a3530,1.8],soil:'sphag',dress:'moss',fog:[220,2600],pools:4,walk:'rock'},
  kerangas:{gc:[[.56,.52,.42],[.80,.76,.64]],g:[1.02,1,.9],trees:[70,0x7d9466],grass:[420,0x96a866,1],rocks:[40,0xc8bca2,1.2],soil:'sphag',dress:'sand',inner:18,pools:2},
  mossy:{gc:[[.10,.15,.06],[.24,.31,.12]],g:[.62,.8,.56],trees:[150,0x4d6b46],grass:[700,0x7caf5c,1.3],rocks:[24,0x5a5a50,1],soil:'sphag',dress:'moss',fog:[450,3600],inner:34,pools:1},
  jungle:{gc:[[.07,.05,.03],[.19,.14,.08]],g:[.55,.7,.48],trees:[140,0x3a5a2c],grass:[160,0x4a7a30,1.1],rocks:[0],soil:'sphag',dress:'moss',fog:[200,2300],pools:6,walk:'board',jungle:{trunks:80,lianas:36,ferns:700,snags:.35,canopy:0x2c4a20},lazy:[560,640,860]},
  cloud:{gc:[[.08,.10,.05],[.20,.25,.12]],g:[.6,.78,.55],trees:[120,0x50704a],grass:[380,0x7caf5c,1.2],rocks:[40,0x5a5a50,1.1],soil:'sphag',dress:'moss',fog:[180,1900],pools:1,jungle:{trunks:55,lianas:8,ferns:480,snags:.25,canopy:0x34522a,moss:1},lazy:[560,640,860]},
  seep:{gc:[[.30,.27,.20],[.52,.47,.36]],g:[1,.98,.9],trees:[70,0xd0d8c0],grass:[700,0xa8b878,1.2],rocks:[10,0xa09888,1],soil:'peat',dress:'sand',inner:20,pools:3},
  meadow:{gc:[[.15,.21,.07],[.33,.39,.14]],g:[.72,.88,.62],trees:[150,0x5f8070],grass:[900,0xa6c47e,1.1],rocks:[26,0x8a8c8c,1.3],soil:'sphag',dress:'moss',inner:20,pools:4},
  dryheath:{gc:[[.36,.26,.17],[.58,.45,.31]],g:[1.02,.92,.76],trees:[30,0x8fa070],grass:[560,0x98a068,1.9],rocks:[60,0xb09a80,1.3],soil:'min',dress:'sand',inner:9,pools:0},
  campo:{gc:[[.50,.46,.38],[.74,.70,.60]],g:[1.02,1,.86],trees:[10,0x9aa884],grass:[700,0xb4b676,1.2],rocks:[95,0xb8b0a2,1.6],soil:'min',dress:'sand',pools:3},
  lagoon:{gc:[[.30,.22,.14],[.50,.39,.26]],g:[1,1,.85],trees:[80,0x9db08a],grass:[800,0xb8be78,1.5],rocks:[0],soil:'peat',dress:'sand',inner:24,pools:8},
  montane:{gc:[[.14,.16,.07],[.30,.28,.13]],g:[.68,.85,.58],trees:[100,0x5e8452],grass:[900,0x8cc070,1.2],rocks:[10,0x77746a,1],soil:'sphag',dress:'moss',fog:[700,5200],inner:30,pools:1}};
/* clumps of real 3D grass blades around the walking area; flat cards only far away */
const JUNGLE_FOG=new THREE.Color(.72,.86,.72);
/* a clump of fern fronds, painted once per trip */
function fernCanvas(seed){const c=document.createElement('canvas');c.width=c.height=256;const k=c.getContext('2d'),R=rng(seed);
  for(let f=0;f<8;f++){const a=-PI/2+(f-3.5)*.36+R.n()*.12,L=R.r(150,225),cu=(a<-PI/2?-1:1)*R.r(.6,1.1);let x=128+R.n()*10,y=255,an=a;const P=[];for(let i=0;i<=26;i++){P.push([x,y,an]);x+=Math.cos(an)*L/26;y+=Math.sin(an)*L/26;an+=cu*.045*(i/26)*2.6}
    const l=18+R()*10;k.strokeStyle=`hsl(95,40%,${l}%)`;k.lineWidth=2.2;k.beginPath();P.forEach(([x,y],i)=>i?k.lineTo(x,y):k.moveTo(x,y));k.stroke();
    for(let i=2;i<26;i++){const[x,y,an]=P[i],s=(1-i/26)*24+3;for(const sd of[-1,1]){const b=an+sd*1.2;k.fillStyle=`hsl(${92+R.n()*10},${42+R()*18}%,${l+R()*12}%)`;k.beginPath();k.ellipse(x+Math.cos(b)*s*.52,y+Math.sin(b)*s*.52,s*.56,s*.17,b,0,TAU);k.fill()}}}
  return c}
function tufts(R,spots,H,n,rad=640,cz=40,pools=[]){const wet=(x,z)=>pools.some(([a,b,r,s,t])=>{const u=x-a,w=b-z,c=Math.cos(t),d=Math.sin(t);return Math.hypot(u*c+w*d,(w*c-u*d)/s)<r*1.02});const P=[],C=[],I=[],k=15,S=4;let v=0;const c0=new THREE.Color(H.grass[1]).multiply(new THREE.Color(.30,.34,.16)),c1=new THREE.Color(H.grass[1]).multiply(new THREE.Color(.78,.80,.50)),c=new THREE.Color();
  for(let b=0;b<k;b++){const a=b/k*TAU+R.n()*.5,h=R.r(.65,1),lean=R.r(.15,.55),w=R.r(.35,.6),tw=R.n()*.6;for(let j=0;j<=S;j++){const t=j/S,r=lean*t*t*h,y=h*(t-.25*lean*t*t),hw=w*(1-t*.85)*.028+.001,ax=Math.cos(a),az=Math.sin(a),px=-az,pz=ax;
      for(const s of[-1,1]){P.push(ax*r*.5+px*hw*s*Math.cos(tw*t),y,az*r*.5+pz*hw*s);c.copy(c0).lerp(c1,Math.pow(t,.8));C.push(c.r,c.g,c.b)}
      if(j<S){I.push(v,v+1,v+2,v+1,v+3,v+2)}v+=2}}
  const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G2.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G2.setIndex(I);G2.computeVertexNormals();G2.scale(30,30,30);
  const m=new THREE.InstancedMesh(G2,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.85}),n),d=new THREE.Object3D();let i=0;
  for(let q=0;q<n*3&&i<n;q++){const a=R()*TAU,r=Math.pow(R(),.7)*rad,x=Math.sin(a)*r,z=Math.cos(a)*r+cz;if(spots.some(s=>Math.abs(s[0]-x)<17&&Math.abs(s[1]-z)<17&&Math.hypot(s[0]-x,s[1]-z)<17)||wet(x,z))continue;d.position.set(x,0,z);d.rotation.set(R.n()*.12,R()*6,R.n()*.12);const s=R.r(.5,1.25)*(H.grass[2]||1);d.scale.set(s*R.r(.8,1.4),s,s*R.r(.8,1.4));d.updateMatrix();m.setMatrixAt(i++,d.matrix)}
  m.count=i;m.receiveShadow=true;m.frustumCulled=false;return m}
const Trip={on:null,clk:[],views:new Map(),wild:[],tool:'photo',
  find(id){return this.wild.find(p=>p.id===id)||null},
  kname(p){return p.f?SP(p).short:SPECIES[p.sp].short},
  /* leave home */
  go(id){
    const t=TRIPS.find(x=>x.id===id);if(!t||this.on)return;const c=W.sandbox?0:t.cost;if(W.money<c)return UI.say('That trip costs $'+c+'.');
    if(Lapse.on)Lapse.stop();Cine.end();if(!FP.on)FP.walk();if(FP.lad)Ladder.down(true);if(Ladder.carry)Ladder.cancel();if(FP.carry)FP.drop(false);W.money-=c;Ev.helper=true;let k=W.real?0:t.days;while(k>0){const s=Math.min(.5,k);stepWorld(s);k-=s}Ev.helper=false;
    W.trips=W.trips||{};const r=W.trips[id]=W.trips[id]||{n:0,seed:0};r.n++;r.seed={};say(null,W.real?'You went to '+t.name+'. Nobody is minding the greenhouse, so don’t stay too long.':'A friend looked after the greenhouse for '+t.days+' days while you went to '+t.name+'.');
    this.start(t);
  },
  start(t){
    this.on=t;this.back=FP.save();this.hid=[];this.clk=[];const S=G.scene;for(const o of S.children)if(o.visible&&!o.isLight&&!o.userData.keep&&o!==World.motes){o.visible=false;this.hid.push(o)}
    const H=HAB[t.hab],g=this.g=new THREE.Group();S.add(g);const R=rng(t.id.length*97+7);this.fog=[S.fog.near,S.fog.far];if(H.fog){S.fog.near=H.fog[0];S.fog.far=H.fog[1]}
    const v3=a=>`vec3(${a.map(x=>x.toFixed(3)).join(',')})`,gm=SH.std(512,512,`vec4 paint(vec2 p){float f=fbm(p*6.),g=fbm(p*48.),n=fbm(p*16.+3.);vec3 c=mix(${v3(H.gc[0])},${v3(H.gc[1])},f*.6+g*.4);c=mix(c,${v3(H.gc[0])}*.6,step(.66,n)*.5);return vec4(c,g);}`,{bump:1.5});gm.roughness=1;for(const m of[gm.map,gm.bumpMap]){m.wrapS=m.wrapT=THREE.MirroredRepeatWrapping;m.repeat.set(160,160)}gm.color.setScalar(.36);gm.vertexColors=true;const PG=new THREE.PlaneGeometry(16000,16000,96,96),pa=PG.attributes.position,col=[];for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),f=.5+.22*Math.sin(x*.0021+y*.0013)+.16*Math.sin(x*.0057-y*.0049+1.3)+.12*Math.sin(-x*.011+y*.0093+2.1);col.push(.78+.4*f,.78+.4*f,.74+.38*f)}PG.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const gd=new THREE.Mesh(PG,gm);gd.rotation.x=-PI/2;gd.receiveShadow=true;g.add(gd);
    const dm=new THREE.Object3D(),bill=(tex,n,w,h,tint,place)=>{if(!n)return;const G2=new THREE.PlaneGeometry(w,h);G2.translate(0,h/2-1,0);const m=new THREE.InstancedMesh(G2,new THREE.MeshBasicMaterial({map:tex,color:tint,side:THREE.DoubleSide,alphaTest:.35}),n);m.frustumCulled=false;for(let i=0;i<n;i++){place(dm,i);dm.updateMatrix();m.setMatrixAt(i,dm.matrix)}g.add(m)};
    const A=1100,ST=[0,960],box=[],add=(geo,m,cast=true)=>{const x=new THREE.Mesh(geo,m);x.castShadow=cast;x.receiveShadow=true;g.add(x);return x};
    // a trail (or boardwalk) that loops through the place, so there is always a way round
    const WP=[[0,ST[1]],[0,600],[-400,260],[-600,-160],[-240,-580],[300,-720],[700,-260],[560,300],[200,440],[0,600]].map(([x,z],i)=>i<2?[x,z]:[x+R.r(-70,70),z+R.r(-60,60)]);
    const CV=new THREE.CatmullRomCurve3(WP.map(([x,z])=>V3(x,0,z)),false,'centripetal'),PP=CV.getSpacedPoints(Math.round(CV.getLength()/22)),dPath=(x,z)=>{let d=1e9;for(const q of PP){const e=(q.x-x)*(q.x-x)+(q.z-z)*(q.z-z);if(e<d)d=e}return Math.sqrt(d)};
    if(H.walk==='board'){const B=new Beams(1/60);for(let i=0;i<PP.length-1;i++){const a=PP[i],b=PP[i+1],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;for(let k=0;k<2;k++){const c=V3(a.x+dx*k/2,0,a.z+dz*k/2);B.add([c.x-nx*46,9,c.z-nz*46],[c.x+nx*46,9,c.z+nz*46],9.5,3)}if(i%6===0)for(const s of[-1,1])B.box(a.x+nx*s*44-3,-20,a.z+nz*s*44-3,a.x+nx*s*44+3,8,a.z+nz*s*44+3)}add(B.build(),World.wood)}
    else if(H.walk==='rock'){const M=new THREE.MeshStandardMaterial({color:0x4a443d,roughness:.95,flatShading:true}),G3=new THREE.DodecahedronGeometry(1,0);for(let i=0;i<PP.length;i+=3){const q=PP[i],m=add(G3,M);m.position.set(q.x+R.r(-8,8),-2,q.z+R.r(-8,8));m.scale.set(R.r(26,36),R.r(5,8),R.r(24,34));m.rotation.y=R()*6}}
    else{const pm=SH.std(256,256,`vec4 paint(vec2 p){float f=fbm(p*14.),g=fbm(p*60.);vec3 c=mix(${v3(H.gc[1])}*1.05,mix(${v3(H.gc[0])},${v3(H.gc[1])},.5),f*.7+g*.3);c*=.85+.3*g;return vec4(c,g);}`,{bump:1.4});pm.roughness=1;pm.color.setScalar(.40);for(const m of[pm.map,pm.bumpMap]){m.wrapS=m.wrapT=THREE.RepeatWrapping}pm.polygonOffset=true;pm.polygonOffsetFactor=-2;pm.polygonOffsetUnits=-2;
      const P=[],U=[],I=[];for(let i=0;i<PP.length;i++){const a=PP[Math.max(0,i-1)],b=PP[Math.min(PP.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,q=PP[i],w=34+6*Math.sin(i*.4);P.push(q.x-nx*w,.6,q.z-nz*w,q.x+nx*w,.6,q.z+nz*w);U.push(0,i*.3,1.2,i*.3);if(i)I.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i)}
      const G4=new THREE.BufferGeometry();G4.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G4.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G4.setIndex(I);G4.computeVertexNormals();add(G4,pm,false)}
    // still water
    const pools=[];for(let i=0;i<60&&pools.length<(H.pools||0);i++){const x=R.r(-850,850),z=R.r(-850,700),r=R.r(60,130);if(dPath(x,z)<r+60||Math.hypot(x-ST[0],z-ST[1])<300||pools.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+r+80))continue;pools.push([x,z,r])}
    const wm=new THREE.MeshPhysicalMaterial({color:H.dress==='moss'?0x141e10:0x1e1a10,roughness:.08,envMapIntensity:.55,clearcoat:.6});for(const[x,z,r]of pools){const m=add(new THREE.CircleGeometry(r,40),wm,false);m.rotation.x=-PI/2;m.position.set(x,1.2,z);m.scale.y=R.r(.6,1);m.rotation.z=R()*6;pools.find(p=>p[0]===x&&p[1]===z).push(m.scale.y,m.rotation.z);box.push([x-r*.8,x+r*.8,z-r*.8,z+r*.8])}
    // where the wild plants grow: each kind in clumps, the rare ones alone and away from the path
    const KEEP=[[-175,ST[1]-230,95],[190,ST[1]-250,115]],kept=(x,z,d=0)=>KEEP.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+d);
    const spots=[],kinds=[],free=(x,z,d)=>!kept(x,z,20)&&Math.abs(x)<A-60&&z>-A+60&&z<A-120&&Math.hypot(x-ST[0],z-ST[1])>200&&dPath(x,z)>48&&!pools.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+25)&&!spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<d);
    for(const e of t.plants){const[sp,n,a,b,f,rare]=e;if(POTS[SPECIES[sp].pot||'p9'].aq&&pools.length){for(let i=0,k=0;i<n&&k<400;k++){const P=pools[(R()*pools.length)|0],d=P[2]*R.r(.80,.9),q=R()*TAU,u=Math.cos(q)*d,w=Math.sin(q)*d*P[3],x=P[0]+u*Math.cos(P[4])-w*Math.sin(P[4]),z=P[1]-(u*Math.sin(P[4])+w*Math.cos(P[4]));if(spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<26)||Math.abs(x)>A-60||z>A-140)continue;spots.push([x,z,22,1.55]);kinds.push(e);i++}continue}if(rare){for(let i=0,k=0;i<n&&k<300;k++){const x=R.r(-A+120,A-120),z=R.r(-A+120,A-200);if(!free(x,z,90)||dPath(x,z)<180||Math.hypot(x-ST[0],z-ST[1])<650)continue;spots.push([x,z,22]);kinds.push(e);i++}continue}
      const np=Math.max(1,Math.round(n/7)),first=e===t.plants[0];let left=n;for(let c=0;c<np&&left>0;c++){let cx=0,cz=0;for(let k=0;k<80;k++){if(first&&c===0){cx=R.r(-260,260);cz=R.r(560,700)}else{cx=R.r(-900,900);cz=R.r(-900,760)}if(free(cx,cz,60)&&dPath(cx,cz)<420)break}
        const m=Math.ceil(left/(np-c));for(let i=0,k=0;i<m&&k<200;k++){const r=Math.sqrt(R())*R.r(90,170),q=R()*TAU,x=cx+Math.cos(q)*r,z=cz+Math.sin(q)*r;if(!free(x,z,36))continue;spots.push([x,z,22]);kinds.push(e);i++;left--}}}
    this.spots=spots;
    if(H.jungle){const J=H.jungle,bark=SH.std(512,512,`vec4 paint(vec2 p){float f=fbm(vec2(p.x*22.,p.y*3.)),g=fbm(p*40.),m=fbm(p*5.+4.);vec3 c=mix(vec3(.17,.14,.10),vec3(.33,.28,.21),f*.7+g*.3);c=mix(c,vec3(.13,.22,.06)*(.7+.6*g),ss(.48,.7,m)*${J.moss?'.95':'.55'});return vec4(c,f);}`,{bump:2.2});bark.roughness=1;for(const m of[bark.map,bark.bumpMap])m.wrapS=m.wrapT=THREE.RepeatWrapping;
      const mossM=new THREE.MeshStandardMaterial({color:0x3c5a1c,roughness:1}),cyl=new THREE.CylinderGeometry(.82,1,1,14,1,true);cyl.translate(0,.5,0);
      // pitchers perched on mossy snags, at eye height
      const PERCH=['rafflesiana','mirabilis','gracilis','edwardsiana','maxima','veitchii','hamata','sanguinea'],sn=[];spots.forEach((q,i)=>{if(PERCH.includes(kinds[i][4])&&R()<J.snags*2){q[3]=R.r(40,150);sn.push(q)}});
      if(sn.length){const sb=bark.clone();sb.color=new THREE.Color(.62,.56,.5);const m=new THREE.InstancedMesh(cyl,sb,sn.length),c=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),mossM,sn.length);sn.forEach(([x,z,,y],i)=>{const r=R.r(10,15);dm.position.set(x,-4,z);dm.rotation.set(R.n()*.04,R()*6,R.n()*.04);dm.scale.set(r,y+3,r);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);dm.position.set(x,y-2.6,z);dm.rotation.set(R.n()*.1,R()*6,R.n()*.1);dm.scale.set(r*1.18,6.5,r*1.18);dm.updateMatrix();c.setMatrixAt(i,dm.matrix);box.push([x-r,x+r,z-r,z+r])});m.castShadow=c.castShadow=m.receiveShadow=c.receiveShadow=true;g.add(m,c)}
      // the big trees, some with buttress roots, and a roof of leaves
      const tr=[];for(let i=0;i<900&&tr.length<J.trunks;i++){const x=R.r(-A+40,A-40),z=R.r(-A+40,A-140),r=R.r(16,58)*(R()<.3?.55:1);if(dPath(x,z)<r+70||kept(x,z,r+40)||Math.hypot(x-ST[0],z-ST[1])<240||pools.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+r+10)||spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<r+40)||tr.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+r+110))continue;tr.push([x,z,r,r<25?R.r(500,900):R.r(1100,2100)])}
      for(let i=0;i<36;i++){const a=R()*TAU,d=R.r(A+150,A+900),r=R.r(25,60);tr.push([Math.sin(a)*d,Math.cos(a)*d,r,R.r(1100,2000)])}
      {const m=new THREE.InstancedMesh(cyl,bark,tr.length);tr.forEach(([x,z,r,h],i)=>{dm.position.set(x,-6,z);dm.rotation.set(R.n()*.03,R()*6,R.n()*.03);dm.scale.set(r,h,r);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);if(Math.abs(x)<A&&Math.abs(z)<A)box.push([x-r*.85,x+r*.85,z-r*.85,z+r*.85])});m.castShadow=m.receiveShadow=true;g.add(m)}
      {const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(1,0);sh.quadraticCurveTo(.18,.18,0,1);sh.lineTo(0,0);const fg=new THREE.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false,curveSegments:6});fg.translate(0,0,-.5);const big=tr.filter(q=>q[2]>34),n=big.length*4;
        if(n){const m=new THREE.InstancedMesh(fg,bark,n);let k=0;for(const[x,z,r]of big){const a0=R()*TAU;for(let j=0;j<4;j++){const a=a0+j*TAU/4+R.n()*.3,L=r*R.r(1.6,2.6);dm.position.set(x+Math.cos(a)*r*.6,-2,z-Math.sin(a)*r*.6);dm.rotation.set(0,a,0);dm.scale.set(L,r*R.r(2.2,3.4),R.r(5,8));dm.updateMatrix();m.setMatrixAt(k++,dm.matrix)}if(Math.abs(x)<A&&Math.abs(z)<A)box.push([x-r*1.5,x+r*1.5,z-r*1.5,z+r*1.5])}m.castShadow=m.receiveShadow=true;g.add(m)}}
      {const blobs=[];for(const[x,z,r,h]of tr)for(let j=0;j<(r<25?3:7);j++){const a=R()*TAU,d=R.r(0,r<25?110:340);blobs.push([x+Math.cos(a)*d,h*R.r(.8,1.06),z+Math.sin(a)*d,(r<25?.55:1)*R.r(170,330)])}
        const LG=new THREE.IcosahedronGeometry(1,2),la=LG.attributes.position;for(let i=0;i<la.count;i++){const x=la.getX(i),y=la.getY(i),z=la.getZ(i),k=1+.26*Math.sin(x*5.1+y*3.3)*Math.cos(z*4.7-y*2.1)+.12*Math.sin(x*11+z*9)-.1*Math.max(0,-y);la.setXYZ(i,x*k,y*k,z*k)}LG.computeVertexNormals();
        const m=new THREE.InstancedMesh(LG,new THREE.MeshStandardMaterial({color:J.canopy,roughness:1}),blobs.length);blobs.forEach(([x,y,z,s],i)=>{dm.position.set(x,y,z);dm.rotation.set(R.n()*.3,R()*6,R.n()*.3);dm.scale.set(s,s*R.r(.5,.78),s*R.r(.8,1.15));dm.updateMatrix();m.setMatrixAt(i,dm.matrix)});m.castShadow=true;m.frustumCulled=false;g.add(m)}
      // lianas hanging out of the canopy
      if(J.lianas){const M=new Mesher();for(let i=0;i<J.lianas;i++){const[x,z,r,h]=tr[(R()*Math.min(tr.length,J.trunks))|0]||[0,0,20,1500];const a=R()*TAU,y0=h*R.r(.55,.8),ex=x+Math.cos(a)*R.r(120,320),ez=z+Math.sin(a)*R.r(120,320),P=[];if(dPath(ex,ez)<60)continue;
          for(let k=0;k<=18;k++){const t=k/18,sx=lerp(x+Math.cos(a)*r,ex,t),sz=lerp(z+Math.sin(a)*r,ez,t),y=lerp(y0,0,Math.pow(t,.7))-Math.sin(PI*t)*R.r(30,90);P.push([sx+Math.sin(t*9+i)*14,Math.max(-2,y),sz+Math.cos(t*7+i)*14])}M.rod(P,t=>2.6+1.4*(1-t),6,{})}
        const m=new THREE.Mesh(M.build(),new THREE.MeshStandardMaterial({color:0x3a3220,roughness:.9}));m.castShadow=true;g.add(m)}
      // ferns
      if(J.ferns){const ft=cTex(fernCanvas(t.id.length*13)),FG=new THREE.PlaneGeometry(1,1);FG.translate(0,.48,0);const n=J.ferns,m=new THREE.InstancedMesh(FG,new THREE.MeshStandardMaterial({map:ft,side:THREE.DoubleSide,alphaTest:.4,roughness:.8}),n*2);let k=0;
        for(let i=0;i<n*4&&k<n*2;i++){const x=R.r(-A,A),z=R.r(-A,A-100);if(dPath(x,z)<(H.walk==='board'?52:40)||kept(x,z,10)||Math.hypot(x-ST[0],z-ST[1])<150||spots.some(q=>Math.hypot(q[0]-x,q[1]-z)<28)||pools.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]))continue;const s=R.r(60,150),ry=R()*PI;for(const r2 of[0,PI/2]){dm.position.set(x,-1,z);dm.rotation.set(0,ry+r2,0);dm.scale.set(s*1.5,s,1);dm.updateMatrix();m.setMatrixAt(k++,dm.matrix)}}
        m.count=k;m.receiveShadow=true;m.frustumCulled=false;g.add(m)}
    }
    // trees you walk between, crossed so they look solid from every side
    const inner=[];for(let i=0;i<200&&inner.length<(H.inner||0);i++){const x=R.r(-A+80,A-80),z=R.r(-A+80,A-160);if(dPath(x,z)<90||kept(x,z,40)||Math.hypot(x-ST[0],z-ST[1])<260||pools.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+40)||spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<45)||inner.some(q=>Math.hypot(q[0]-x,q[1]-z)<160))continue;inner.push([x,z])}
    if(inner.length){const tm=new THREE.MeshBasicMaterial({map:cTex(pineCanvas(t.id.charCodeAt(1)*7)),color:H.trees[1]||0xffffff,side:THREE.DoubleSide,alphaTest:.4}),TG=new THREE.PlaneGeometry(520,1040);TG.translate(0,519,0);const m=new THREE.InstancedMesh(TG,tm,inner.length*2);m.frustumCulled=false;let k=0;
      for(const[x,z]of inner){const s=R.r(.6,1.05),ry=R()*PI;for(const r2 of[0,PI/2]){dm.position.set(x,-2,z);dm.rotation.set(0,ry+r2,0);dm.scale.set(s,s*R.r(.9,1.15),1);dm.updateMatrix();m.setMatrixAt(k++,dm.matrix)}box.push([x-13,x+13,z-13,z+13])}g.add(m)}
    // far trees and grass all round
    if(H.trees[0])for(let k=0;k<3;k++)bill(cTex(pineCanvas(t.id.charCodeAt(0)+k*13)),Math.round(H.trees[0]/3),620,1240,H.trees[1],(d,i)=>{const a=R()*TAU,r=R.r(1300,4400);d.position.set(Math.sin(a)*r,-2,Math.cos(a)*r);d.rotation.set(0,-a+R.n()*.2,0);const s=R.r(.6,1.2);d.scale.set(s*(R()<.5?-1:1),s*R.r(.85,1.2),1)});
    const ex=spots.concat(PP.filter((q,i)=>i%2===0).map(q=>[q.x,q.z,H.walk==='board'?50:38]),pools.map(p=>[p[0],p[1],p[2]+4]));
    const gs=H.grass[2]||1;g.add(tufts(R,ex,H,Math.round(H.grass[0]*8),A+80,0,pools));bill(cTex(grassCanvas()),Math.round(H.grass[0]*.7),130,58,H.grass[1],(d,i)=>{const a=R()*TAU,r=A+150+Math.pow(R(),1.3)*2400;d.position.set(Math.sin(a)*r,-1,Math.cos(a)*r);d.rotation.set(0,R.n()*1.5,0);const s=R.r(.5,1.2)*gs;d.scale.set(s*R.r(.8,1.3),s*(gs>1.5?.8:1),1)});
    if(H.rocks[0]){const G3=new THREE.IcosahedronGeometry(1,1),a=G3.attributes.position;for(let i=0;i<a.count;i++){const k=.78+.4*R();a.setXYZ(i,a.getX(i)*k,a.getY(i)*k*.7,a.getZ(i)*k)}G3.computeVertexNormals();const m=new THREE.InstancedMesh(G3,new THREE.MeshStandardMaterial({color:H.rocks[1],roughness:.9,flatShading:true}),H.rocks[0]);
      for(let i=0;i<H.rocks[0];i++){let x,z,n=0;do{const a=R()*TAU,r=Math.pow(R(),.8)*1900+30;x=Math.sin(a)*r;z=Math.cos(a)*r}while(n++<10&&(spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<45)||Math.hypot(x-ST[0],z-ST[1])<240||kept(x,z,30)||dPath(x,z)<70));const s=R.r(8,40)*(H.rocks[2]||1)*(Math.hypot(x,z)>A?2.2:1);dm.position.set(x,-s*.25,z);dm.rotation.set(R.n()*.3,R()*6,R.n()*.3);dm.scale.set(s*R.r(.8,1.6),s,s*R.r(.8,1.4));dm.updateMatrix();m.setMatrixAt(i,dm.matrix);if(s>22&&Math.abs(x)<A&&Math.abs(z)<A)box.push([x-s*.9,x+s*.9,z-s*.8,z+s*.8])}m.castShadow=m.receiveShadow=true;g.add(m)}
    // where you arrive: a notice board with the rules, and a local nursery's stall that sells seed grown in cultivation
    const card=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return new THREE.MeshStandardMaterial({map:cTex(c),roughness:.7})},wood=World.wood;
    {const bg=new THREE.Group(),B=new Beams(1/60),X=-175,Z=ST[1]-230;B.box(-62,0,-3,-56,190,3).box(56,0,-3,62,190,3).box(-66,186,-10,66,192,10).box(-60,40,-4,60,46,-1);const bm=new THREE.Mesh(B.build(),wood);bm.castShadow=bm.receiveShadow=true;bg.add(bm);
      const m=new THREE.Mesh(new THREE.PlaneGeometry(116,82),card(1024,724,(k,w,h)=>{k.fillStyle='#2c3a2a';k.fillRect(0,0,w,h);k.fillStyle='#efe9d6';k.textAlign='center';k.font='700 64px Alegreya, Georgia, serif';k.fillText(t.name,w/2,96);k.font='500 38px "Alegreya Sans",sans-serif';k.fillText(t.place,w/2,150);
        k.textAlign='left';k.font='500 34px "Alegreya Sans",sans-serif';const words=t.law.split(' ');let line='',y=240;for(const wd of words){if(k.measureText(line+wd).width>w-120){k.fillText(line,60,y);y+=46;line=''}line+=wd+' '}k.fillText(line,60,y);k.font='italic 500 32px Alegreya, Georgia, serif';k.fillStyle='#d9c98c';k.fillText('Stay on the trail. Take only photographs.',60,h-50)}));m.position.set(0,128,1);m.castShadow=true;bg.add(m);
      const bk=new THREE.Mesh(new THREE.PlaneGeometry(116,82),new THREE.MeshStandardMaterial({color:0x3a2c1c,roughness:.9}));bk.position.set(0,128,-.5);bk.rotation.y=PI;bg.add(bk);
      bg.position.set(X,0,Z);bg.rotation.y=.5;g.add(bg);this.clk.push({o:bg,a:'tlaw',n:'Notice board',h:'Click to read the rules here'});box.push([X-50,X+50,Z-30,Z+30])}
    {const sg=new THREE.Group(),X=190,Z=ST[1]-250,B=new Beams(1/60);B.box(-70,0,-22,70,92,22).box(-70,92,-25,70,200,-21);for(const dx of[-66,66])for(const dz of[-20,20])B.box(dx-3,92,dz-3,dx+3,215,dz+3);B.box(-78,212,-30,78,218,30);const bm=new THREE.Mesh(B.build(),wood);bm.castShadow=bm.receiveShadow=true;sg.add(bm);
      const cols=[0x9c1c3d,0x2f5d2a,0xc08a1e,0x2f6db5,0x7a4b8f];for(let i=0;i<10;i++){const pk=new THREE.Mesh(new THREE.BoxGeometry(9,13,1.2),new THREE.MeshStandardMaterial({color:cols[i%5],roughness:.6}));pk.position.set(-50+i*11,99,-6+(i%2)*9);pk.rotation.set(-.35,R.r(-.15,.15),0);sg.add(pk)}
      const sm=new THREE.Mesh(new THREE.PlaneGeometry(120,32),card(768,205,(k,w,h)=>{k.fillStyle='#f1ead6';k.fillRect(0,0,w,h);k.fillStyle='#2f5d2a';k.fillRect(0,0,w,14);k.fillRect(0,h-14,w,14);k.textAlign='center';k.font='700 76px Alegreya, Georgia, serif';k.fillText('Seeds',w/2,104);k.font='500 34px "Alegreya Sans",sans-serif';k.fillStyle='#3b3a34';k.fillText('nursery grown · legal to take home',w/2,160)}));sm.position.set(0,190,23);sg.add(sm);
      sg.position.set(X,0,Z);sg.rotation.y=-.5;g.add(sg);this.clk.push({o:sg,a:'tshop',n:'Nursery stall',h:'Click to buy seed of the plants here'});box.push([X-70,X+70,Z-55,Z+55])}
    // the plants themselves; only the ones near you are drawn, the rest wait until you walk over
    let j=0;this.wild=[];for(let i=0;i<spots.length;i++,j++){const[sp,,a,b,f]=kinds[i],[x,z,,py]=spots[i],id='wild'+j;SPOT[id]={id,z:'wild',x,y:py||0,zz:z,wild:1};
      const p=addPlant(sp,id,R.r(a,b),{f,soil:H.soil,dress:H.dress,pot:'p9',leaves:Math.round(SP({sp,f}).max*R.r(.6,1))});W.plants.splice(W.plants.indexOf(p),1);p.wild=1;p.dress=H.dress;p.wet=.85;p.tray=0;p.n=.8;p.h=.95;p.az=R()*6;p.rare=!!kinds[i][5];if(SP(p).bugs)p.bugs=1;this.wild.push(p)}
    FP.BOX0=FP.BOX;FP.BOX=[[-1e4,1e4,-1e4,-A],[-1e4,-A,-1e4,1e4],[A,1e4,-1e4,1e4],[-1e4,1e4,A,1e4]].concat(box);FP.place({x:ST[0],z:ST[1],yaw:0,pitch:-.2});FP.pick(null);this.zone=H.jungle?'jungle':null;Cam.zone='cold';
    this.lazy(true);const T=Play.T;for(let i=0;i<3;i++){for(const v of this.views.values())v.update(.02,T);for(const q of Views.queue.splice(0))q.v.build(q.o,q.key)}
    this.tbar=$('tools').innerHTML;$('tools').innerHTML=`<button data-a="ttool" data-v="photo">${ic('look')}<span>Camera</span><kbd>1</kbd></button><button data-a="ttool" data-v="seed">${ic('bag')}<span>Seed${t.take?'':' (no permit)'}</span><kbd>2</kbd></button><button data-a="tguide" id="tgb">${ic('goals')}<span>Field guide</span></button><button data-a="home">${ic('close')}<span>Go home</span></button>`;
    this.setTool('photo');this.gbtn();UI.tip(null);UI.plant();G.shadowDirty=3;tut('trip');Snd.ui();UI.say(t.name+', '+t.place+'. '+t.about+' Follow the trail: there are '+this.kinds(t).length+' kinds to find.');
  },
  /* only plants near you are drawn */
  lazy(now){const x=FP.x,z=FP.z,L=(this.on&&HAB[this.on.hab]&&HAB[this.on.hab].lazy)||[650,760,980];for(const p of this.wild){const s=SPOT[p.spot];if(!s)continue;const d=Math.hypot(s.x-x,s.zz-z),v=this.views.get(p.id);if(!v&&d<(now?L[0]:L[1]))this.views.set(p.id,new PlantView(p));else if(v&&d>L[2]){v.dispose();this.views.delete(p.id)}}},
  kinds(t){return[...new Set(t.plants.map(x=>x[4]||x[0]))]},
  found(t){const N=W.notes||[];return this.kinds(t).filter(k=>N.some(n=>n.trip===t.id&&n.k===k))},
  gbtn(){const b=$('tgb'),t=this.on;if(!b||!t||t.garden)return;const s=b.querySelector('span');if(s)s.textContent='Field guide '+this.found(t).length+'/'+this.kinds(t).length},
  setTool(k){this.tool=k;for(const b of $('tools').children)b.setAttribute('aria-pressed',b.dataset.v===k)},
  key(n){if(n===1)this.setTool('photo');else if(n===2)this.setTool('seed')},
  label(a,inR,th){if(th&&th.a&&(!a||a.d>FP.thingD))return'<b>'+th.n+'</b>'+(FP.thingD<FP.reach+40?th.h:'Walk closer');if(!a)return'';const p=a.p,n='<b>'+esc(this.kname(p))+(p.rare?' · rare':'')+'</b>';if(!inR)return n+'Walk closer';if(this.tool==='photo')return n+(this.done(p)?'Already in your notes. Click for another photo':'Click to photograph it');
    return n+(!this.can(p)?'No permit to collect this here':(this.took(p)?'You have taken your share of this one':'Click to collect a little seed'))},
  permit(t){return[].concat(t.take||[]).map(x=>x.f?x.f.map(k=>k?SP(kind(k)).short:SPECIES[x.sp].short).join(', '):SPECIES[x.sp].short).join(', ')},
  can(p){const T=this.on&&this.on.take;return!!T&&!p.rare&&[].concat(T).find(x=>x.sp===p.sp&&(!x.f||x.f.includes(p.f)))||null},
  took(p){const r=W.trips[this.on.id];return!!(r&&r.seed&&typeof r.seed==='object'&&r.seed[p.f||p.sp])},
  done(p){return(W.notes||[]).some(n=>n.trip===this.on.id&&n.k===(p.f||p.sp))},
  use(a,th){
    if(th&&th.a&&(!a||a.d>FP.thingD)){if(FP.thingD>FP.reach+40)return UI.say('Walk closer.');return UI.A[th.a]()}
    if(!a||a.d>FP.reach)return UI.say(a?'Walk closer.':'Aim at a plant.');const p=a.p,t=this.on;
    if(this.tool==='photo'){this.snap={p,t};Snd.tick();const f=$('flash');if(f){f.hidden=false;f.style.opacity=.85;setTimeout(()=>{f.style.opacity=0;setTimeout(()=>f.hidden=true,260)},60)}return}
    const T=this.can(p);if(!T)return UI.say(p.rare&&t.take?'Too rare to take anything from. Your photo of it is worth far more.':t.take?'Your permit only covers '+this.permit(t)+' seed.':'Nothing may be collected here. '+t.law.split('. ')[0]+'. The nursery stall by the car park sells seed grown in cultivation.');
    const r=W.trips[t.id];if(!r.seed||typeof r.seed!=='object')r.seed={};const k=p.f||p.sp;if(r.seed[k])return UI.say('You have taken the little your permit allows from these. The rest stays for the wild plants.');
    r.seed[k]=1;addSeed(p.sp,T.n,p.f);Snd.soil();tut('wild');goal('wild');UI.say('You take '+T.n+' wild '+this.kname(p)+' seeds and label them with the place and date. They are in your bag.');
  },
  /* a photo for the field notes, read off the frame just drawn */
  after(){const s=this.snap;if(!s)return;this.snap=null;try{const el=G.renderer.domElement,w=el.width,h=el.height,ch=h*.7,cw=ch*4/3,c=document.createElement('canvas');c.width=200;c.height=150;c.getContext('2d').drawImage(el,(w-cw)/2,(h-ch)/2,cw,ch,0,0,200,150);
      const img=c.toDataURL('image/jpeg',.72),N=W.notes=W.notes||[],k=s.p.f||s.p.sp,o=N.find(n=>n.trip===s.t.id&&n.k===k);if(o){o.img=img;o.t=W.t}else{N.push({trip:s.t.id,k,t:W.t,img});const f=this.found(s.t).length,n=this.kinds(s.t).length;let m='In your field notes: '+this.kname(s.p)+', '+s.t.name+'. '+f+' of '+n+' found here.';if(s.p.rare){const c=W.sandbox?0:60+Math.round(s.t.cost/4);W.money+=c;W.rep+=3;Snd.coin();m='A rare find! '+this.kname(s.p)+' is in your field notes'+(c?', and a magazine buys the photo for $'+c:'')+'.'}else if(f===n){W.rep+=2;m+=' That is every kind here.'}UI.say(m);this.gbtn();goal('notes')}}catch(e){}},
  step(dt,T){if(!this.on)return;if(this.zone==='jungle'&&typeof SKY!=='undefined')G.scene.fog.color.copy(SKY.hor).multiply(JUNGLE_FOG);if(!this.on.garden&&(this.lt=(this.lt||0)+dt)>.4){this.lt=0;this.lazy()}for(const v of this.views.values())v.update(dt,T);for(const v of Views.map.values())v.g.visible=false},
  home(){
    const t=this.on;if(!t)return;for(const v of this.views.values())v.dispose();this.views.clear();for(let i=Views.queue.length-1;i>=0;i--)if(Views.get(Views.queue[i].v.p.id)!==Views.queue[i].v)Views.queue.splice(i,1);for(const p of this.wild)delete SPOT[p.spot];this.wild=[];this.clk=[];
    G.scene.remove(this.g);this.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==World.wood){if(o.material.map)o.material.map.dispose();if(o.material.bumpMap)o.material.bumpMap.dispose();o.material.dispose()}});
    this.zone=null;for(const o of this.hid)o.visible=true;this.hid=[];G.scene.fog.near=this.fog[0];G.scene.fog.far=this.fog[1];for(const v of Views.map.values())v.g.visible=true;
    if(FP.BOX0)FP.BOX=FP.BOX0;this.on=null;FP.place(this.back);$('tools').innerHTML=this.tbar;UI.tool(Play.tool);UI.plant();G.shadowDirty=3;Save.write();UI.say('Home again. Your seeds and notes are in the bag and the Book.');
  },
  notes(){const N=W.notes||[];if(!N.length)return'<p>No field notes yet. Open Travel, or click the map by the door, and go and see a plant where it grows wild. Every photo you take there lands here.</p>';
    return'<div class="coll notes">'+N.slice().reverse().map(n=>{const t=TRIPS.find(x=>x.id===n.trip);return`<figure><img src="${n.img}" alt=""><figcaption><b>${esc(SP(kind(n.k)).short)}</b>${t?esc(t.name)+', '+when(n.t):''}</figcaption></figure>`}).join('')+'</div>'}
};
SHEETS.trip=function(){
  const r=W.trips||{};setTimeout(()=>{const c=$('tmap');if(c)drawWorld(c.getContext('2d'),c.width,c.height,{paper:1})},0);
  return['Travel',`<canvas id="tmap" width="960" height="470" aria-label="World map with the places you can visit"></canvas><p>Go and see the plants where they grow wild. ${W.real?'In Real life mode no days are skipped and nobody minds the greenhouse while you are out.':'A friend looks after the greenhouse while you are away.'} Every place has real rules about what may be taken, and you keep to them.</p><ul class="rows">${TRIPS.map(t=>`<li><div><b>${t.name}, ${t.place}</b><span>${t.plants.filter(x=>!x[5]).map(x=>x[4]?SP(kind(x[4])).short:SPECIES[x[0]].short).filter((v,i,a)=>a.indexOf(v)===i).join(', ')}${t.plants.some(x=>x[5])?', and something rare':''}. ${W.real?'':t.days+' days. '}${t.take?'Wild seed with a permit.':'Photographs only.'} Seed stall.${r[t.id]?' Been '+r[t.id].n+(r[t.id].n>1?' times':' time')+', found '+Trip.found(t).length+' of '+Trip.kinds(t).length+'.':' '+Trip.kinds(t).length+' kinds to find.'}</span><small>${t.law}</small></div><button data-a="trip" data-v="${t.id}">${W.sandbox?'Go':'Go, $'+t.cost}</button></li>`).join('')}</ul>`]};
SHEETS.tguide=function(){const t=Trip.on;if(!t||t.garden)return['Field guide','<p>Only on a trip.</p>'];const N=W.notes||[],r=(W.trips||{})[t.id]||{},sd=r.seed&&typeof r.seed==='object'?r.seed:{},H=t.hint||{};
  const ks=Trip.kinds(t),f=Trip.found(t);return['Field guide',`<p><b>${esc(t.name)}</b>, ${esc(t.place)}. You have photographed ${f.length} of the ${ks.length} kinds that grow here. Walk the trail and look off it too: rare plants grow alone, away from the rest.</p><ul class="rows">${ks.map(k=>{const e=t.plants.find(x=>(x[4]||x[0])===k),n=N.find(q=>q.trip===t.id&&q.k===k),nm=SP(kind(k)).short,rare=!!e[5],T=Trip.on&&[].concat(t.take||[]).some(x=>x.sp===e[0]&&(!x.f||x.f.includes(e[4])))&&!rare;
    return`<li>${n?`<img src="${n.img}" alt="" style="width:72px;height:54px;object-fit:cover;border-radius:6px;margin-right:10px">`:`<span style="display:inline-block;width:72px;height:54px;border-radius:6px;margin-right:10px;background:#0001;text-align:center;line-height:54px;font-size:22px;color:#0005">?</span>`}<div><b>${n||!rare?esc(nm)+(rare?' · rare':''):'Something rare'}</b><span>${n?'Photographed.':rare?esc(H[k]||'Grows alone, well away from the path.'):'Not photographed yet.'}${T?(sd[k]?' Seed collected.':' Your permit covers a little seed.'):''}</span></div></li>`}).join('')}</ul><p>Click the notice board by the car park for the rules here, and the stall next to it for seed grown in cultivation.</p>`]};
SHEETS.tshop=function(){const t=Trip.on;if(!t||!t.shop)return['Nursery stall','<p>Nobody is here.</p>'];return['Nursery stall',`<p>A local grower sells seed from plants raised in cultivation, with the paperwork to take it home. Wild plants stay wild, and you still get to grow them.</p><ul class="rows">${t.shop.map(([sp,f,n,c],i)=>`<li><div><b>${esc(f?SP(kind(f)).short:SPECIES[sp].short)}</b><span>${n} seeds, grown in cultivation. ${esc(f?FORMS[f].sci||'':SPECIES[sp].sci)}</span></div><button data-a="tbuy" data-v="${i}">${W.sandbox?'Take':'$'+c}</button></li>`).join('')}</ul>`]};
SHEETS.tlaw=function(){const t=Trip.on;if(!t||t.garden)return['Notice board',''];return['Notice board',`<p><b>${esc(t.name)}</b>, ${esc(t.place)}</p><p>${esc(t.about)}</p><p>${esc(t.law)}</p><p>${t.take?'Your permit covers a little seed of: '+esc(Trip.permit(t))+'. One small collection of each, never from a rare plant.':'Photographs only. The seed stall sells cultivated seed you can take home.'}</p>`]};
Object.assign(UI.A,{trip(v){UI.sheet(null);Trip.go(v)},ttool(v){Trip.setTool(v)},home(){Trip.home()},tguide(){UI.sheet('tguide')},tshop(){UI.sheet('tshop')},tlaw(){UI.sheet('tlaw')},
  tbuy(v){const t=Trip.on,e=t&&t.shop&&t.shop[+v];if(!e)return;const c=W.sandbox?0:e[3];if(W.money<c)return UI.say('That costs $'+c+'.');W.money-=c;addSeed(e[0],e[2],e[1]||undefined);Snd.coin();UI.say(e[2]+' '+(e[1]?SP(kind(e[1])).short:SPECIES[e[0]].short)+' seeds are in your bag.');UI.sheet('tshop')}});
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
