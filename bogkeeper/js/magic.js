'use strict';
/* Bogkeeper: magic plants. Every other plant in the game is real. These eight are made up, and say so. Each one is sold on its own,
   for real money only. They grow, eat and get thirsty exactly like the real plant they are based on, but they are sterile. */
Object.assign(FORMS,{
glowfly:{sp:'dionaea',short:'Glow flytrap',price:60,hard:1,look:'Blue-green light shines out of every trap. Brightest at night.',o:{S:1.1},
  g:{trap:1.12,tn:20},mat:{dioIn:{cA:'#124a48',cB:'#0a2e34',cR:'#084440',glow:{c:'#12e8b4',k:[.20,0,1.8,.10],s:1.1,p:.14}},dioOut:{cA:'#6fa850',cB:'#2f7048',cR:'#1c7a68',glow:{c:'#12e8b4',k:[.30,0,0,.015],s:.8,p:.14}},
   dioCil:{cA:'#4ecfae',cB:'#2a9a86',cR:'#2ab89a',glow:{c:'#30ffd0',k:[.2,0,0,.55],s:1,p:.14}},dioPet:{cA:'#7fb850',cB:'#2c6c34',cR:'#1c7a68',glow:{c:'#12e8b4',k:[.16,0,.10,.004],s:.8,p:.14}}}},
midas:{sp:'dionaea',lit:1,short:'Gold flytrap',price:75,hard:1,look:'Polished gold from root to tooth, with ruby-red traps.',o:{S:1.1},
  g:{trap:1.1},mat:{dioIn:{cA:'#c01228',cB:'#8a0a1c',cR:'#d0102c',metal:.6,rough:.34,trans:.1,bump:1.1,glow:{c:'#ff1028',k:[.05,0,.25,.02],s:.8}},dioOut:{cA:'#f4c552',cB:'#d79a2c',cR:'#e0a03a',metal:1,rough:.24,trans:0,bump:.5,glow:{c:'#ffb030',k:[0,0,0,.02],s:.6}},
   dioCil:{cA:'#ffd970',cB:'#e8b040',cR:'#f0b848',metal:1,rough:.20,trans:0,glow:{c:'#ffb030',k:[0,0,0,.03],s:.6}},dioPet:{cA:'#f0c04c',cB:'#c88c26',cR:'#d8982f',metal:1,rough:.28,trans:0,bump:.6,glow:{c:'#ffb030',k:[0,0,0,.02],s:.6}}}},
galaxy:{sp:'ventrata',short:'Galaxy pitcher',price:90,hard:1,look:'Midnight-blue pitchers full of drifting purple clouds and twinkling stars.',o:{S:1.1},
  g:{},mat:{nepOut:{cA:'#1b1a4e',cB:'#0a0c2c',cR:'#3a1560',cW:'#2a2a78',iA:'#2a2468',iB:'#14123c',iR:'#4a1c74',flush:.25,coat:.6,glow:{m:'star',c:'#cfe0ff',c2:'#8a34e8',z:2.6,k:[0,0,0,0],s:1.2}},nepLid:{cA:'#241c5c',cB:'#100f38',cR:'#4a1a70',flush:.2,coat:.5,glow:{m:'star',c:'#cfe0ff',c2:'#8a34e8',z:3,k:[0,0,0,0],s:1.2}},
   peri:{cA:'#7a3cc8',cB:'#3a1a80',cR:'#b048e0',flush:.2,glow:{c:'#8030ff',k:[.2,0,.25,.04],s:1}},tendril:{cA:'#3a3a80',cB:'#22225c',cR:'#4a2a80',flush:.2},nepLeaf:{cA:'#2f5a68',cB:'#16324a',cR:'#3a2a70',flush:.1,glow:{m:'star',c:'#cfe0ff',c2:'#2a2a90',z:1.6,k:[0,0,0,0],s:.6}}}},
rainbow:{sp:'ventrata',short:'Rainbow pitcher',price:80,hard:1,look:'Every colour of the rainbow runs down each pitcher, and slowly moves.',o:{S:1.1},
  g:{},mat:{nepOut:{cW:'#ffffff',flush:0,coat:.7,glow:{m:'rain',c:'#ffffff',z:.075,k:[0,0,0,.13],s:1}},nepLid:{flush:0,coat:.6,glow:{m:'rain',c:'#ffffff',z:.075,k:[0,0,0,.13],s:1}},peri:{flush:0,glow:{m:'rain',c:'#ffffff',z:.22,k:[0,0,0,.2],s:1}},
   tendril:{flush:0,glow:{m:'rain',c:'#ffffff',z:.09,k:[0,0,0,.08],s:1}}}},
ember:{sp:'capensis',short:'Ember sundew',price:50,hard:1,look:'Charcoal leaves, and every drop of glue glows like a hot coal.',o:{},dew:'#ff6a12',
  g:{c:{gland:'#ff5a10',hair:[.95,.22,.02],hair0:[.30,.06,.02],dew:.041}},mat:{capLeaf:{cA:'#4a2a20',cB:'#221614',cR:'#5a1408',trans:.5,flush:.2,glow:{m:'crack',c:'#ff9028',c2:'#e02a04',z:2.6,k:[0,0,0,.01],s:.6,p:.2}}}},
lavapot:{sp:'cephalotus',short:'Lava pitcher',price:90,hard:2,look:'Black rock pitchers, split by cracks of glowing lava.',o:{S:1.15},
  g:{},mat:{cepOut:{cA:'#2c2523',cB:'#141010',cR:'#1c0c0a',iA:'#5a1c0c',iB:'#30100a',iR:'#4a0c06',iW:'#a03a14',rough:.78,trans:0,bump:1.8,flush:.1,glow:{m:'crack',c:'#ffa030',c2:'#f03004',z:1.6,k:[0,0,0,0],s:1.3}},cepLid:{cA:'#2e2624',cB:'#151010',cR:'#200c0a',cW:'#4a1c10',rough:.75,trans:.1,bump:1.8,glow:{m:'crack',c:'#ffa030',c2:'#f03004',z:1.9,k:[0,.02,0,0],s:1.2}},
   cepClaw:{cA:'#5a1a0a',cB:'#2a0c08',cR:'#a02a08',coat:.4,glow:{c:'#ff3a08',k:[.3,0,0,.22],s:1,p:.2}},cepLeaf:{cA:'#3a342e',cB:'#1c1816',cR:'#3a120a',rough:.6,trans:.1,bump:1.2,glow:{m:'crack',c:'#ff9028',c2:'#e02a04',z:1.5,k:[0,0,0,0],s:.8}}}},
frost:{sp:'leucophylla',short:'Frost trumpet',price:80,hard:1,look:'Trumpets of pale blue ice, with cold light running through the veins.',o:{},
  g:{},mat:{leuTube:{cA:'#8cc8e8',cB:'#3f86b8',cR:'#2a6cb4',cW:'#f2fbff',iA:'#b8e2f6',iB:'#78b4dc',iR:'#3a80c4',iW:'#f6fcff',rough:.14,trans:1.2,bump:1.1,coat:.9,glow:{c:'#309eff',k:[.75,.02,0,.015],s:1.25}},leuLid:{cA:'#b8e4f8',cB:'#78b8e0',cR:'#2a78c8',cW:'#fafeff',rough:.12,trans:1.3,bump:1.1,coat:.9,glow:{c:'#309eff',k:[.75,.02,0,.02],s:1.25}}}},
phantom:{sp:'darlingtonia',short:'Ghost cobra',price:80,hard:2,look:'A bone-white cobra lily. Its windows glow green in the dark.',o:{},
  g:{},mat:{darl:{cA:'#f0eee6',cB:'#b8bcb4',cR:'#8a9a90',cW:'#c8ffd0',rough:.40,trans:1.1,flush:0,glow:{c:'#30ff50',k:[0,1.1,0,.006],s:1,p:.12}},darlT:{cA:'#e0e4d8',cB:'#a8b4a4',cR:'#3a6a48',flush:.1,glow:{c:'#30ff50',k:[.30,0,0,.05],s:.9,p:.12}}}}
});
const MAGIC=['glowfly','midas','galaxy','rainbow','lavapot','ember','frost','phantom'];
for(const k of MAGIC){const f=FORMS[k],b=SPECIES[f.sp];
  Object.assign(f,{id:k,rare:1,magic:1,seed:0,sci:'A made-up plant, based on '+b.sci,from:'Made up for this game. You will not find it in real life'});
  f.spec=Object.assign(Object.create(b),{short:f.short,sci:f.sci,from:f.from,price:f.price,hard:f.hard,n:f.short,look:f.look,flower:{...b.flower,self:'none'},note:'This plant is not real. It needs the same water, light and food as the real '+b.short+' it is based on. It makes no seed, but you can grow more from cuttings.'},f.o)}
/* looking closely at one at night dims the greenhouse lamp, so it is the plant that lights up (not for gold, which needs light to shine), and bright spots get a wider halo */
const Magic={k:0,t:0,is:p=>!!(p&&p.f&&FORMS[p.f]&&FORMS[p.f].magic),
  look(){const p=Cam.plant&&!FP.on&&!Trip.on&&W.plants.find(p=>p.id===Cam.plant);return this.is(p)&&!FORMS[p.f].lit},
  near(){if(this.look())return 1;if(!FP.on||Trip.on)return 0;const c=G.camera.position;let b=0;for(const p of W.plants)if(this.is(p)&&SPOT[p.spot]){const s=SPOT[p.spot];b=Math.max(b,smooth(320,110,Math.hypot(s.x-c.x,s.y-c.y,s.zz-c.z)))}return b},
  step(t){const d=clamp(t-this.t,0,.2);this.t=t;this.k+=(this.near()*GLOW_U.uGn.value-this.k)*(1-Math.exp(-d*4));return this.k}};
/* yours, and not unpacked in this greenhouse yet */
Paid.magic=function(k){return MAGIC.includes(k)&&this.has(k)&&!(W.pr||{})[k]};
