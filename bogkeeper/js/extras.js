'use strict';
/* Bogkeeper: the Specials counter. A month a second costs a fortune in game money. Full-grown plants, rare and collector plants, the whole
   farm at once and the mansion are sold for real money only, on the In-App Purchases tab. Also the Hybrid book. */

/* two rare plants, sold only at the Specials counter */
Object.assign(FORMS,{
goldvent:{sp:'ventrata',rare:1,short:'Golden Ventrata',sci:'Nepenthes × ventrata, golden sport',price:90,hard:1,seed:0,from:'A rare sport found in a nursery batch',
  look:'Butter-yellow pitchers with no red at all, not even on the rim.',o:{note:'It cannot make red pigment, like the green flytrap ‘Justina Davis’. Cuttings keep it; seedlings will not.'},
  g:{},mat:{nepOut:{cA:'#e6dc78',cB:'#c8c052',cR:'#d6cc66',cW:'#f2ecb4',iA:'#f0eab8',iB:'#dcd690',iR:'#d8d080',flush:0},nepLid:{cA:'#e0d874',cB:'#c4bc50',cR:'#d0c860',flush:0},peri:{cA:'#e0d470',cB:'#c0b448',cR:'#c8bc50',flush:0},nepLeaf:{cA:'#b8c860',cB:'#8aa840'}}},
garnet:{sp:'dionaea',rare:1,short:'Bohemian Garnet',sci:'Dionaea muscipula ‘Bohemian Garnet’',price:60,hard:3,seed:0,from:'A registered cultivar from the Czech Republic',
  look:'Deep garnet red all over, with traps that lie flat on the soil.',o:{note:'Slow and compact. The red is darkest in full sun.'},
  g:{pet:.75,trap:.85,wid:1.1},mat:{dioIn:{cR:'#7a0a1c',flush:.5},dioOut:{cA:'#8a2a24',cB:'#6a1a18',cR:'#7a0a1c',flush:.6},dioPet:{cA:'#8a3428',cB:'#5a1a14',cR:'#6a1418',flush:.55}}}});
/* the collector plants: famous named plants, sold for real money only */
Object.assign(PAINT,{
/* 'Adrian Slack': white top, heavy red veins, a solid red lip */
leuSlack:[1024,1024,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(8.,6.));float n=longv(p,20.,.16,.6);vec3 c=nets(vec2(p.x*30.,p.y*17.),30.);float net=1.-ss(.02,.13,c.x);float up=ss(.42,.86,p.y+.10*(f-.5));
 float red=n*(.35+.65*ss(.15,.7,p.y))+net*.75*ss(.35,.8,p.y)+ss(.955,1.,p.y)*1.1;return vec4(.35+.35*p.y+.2*f,clamp(red,0.,1.),clamp(up*(1.-.55*net),0.,1.),.45+.16*n+.1*f);}`]});
Object.assign(FORMS,{
queen:{sp:'ventrata',tsp:'robcantleyi',rare:1,short:'Queen of Hearts',sci:'Nepenthes robcantleyi ‘Queen of Hearts’',price:160,hard:3,seed:0,from:'Mindanao, Philippines. Shown at the Chelsea Flower Show before the species had a name',
  look:'Huge pitchers, about 30 cm tall, with a broad, flattened, almost black rim.',o:{S:1.35,temp:[7,12,16,29,33,39],care:[...nepCare,'Intermediate: warm days and nights of 15 to 18 °C.',...nepFeed],note:'Described as a new species in 2011 from this very plant. The rim can be 9 cm wide at the back and darkens as it ages.'},
  g:{h:1.3,rb:.215,waist:.88,flare:1.34,tf:.84,per:2.35,flute:1,lid:1.1,lidw:1.15,wing:1,lw:1.35},mat:{nepOut:{cA:'#8a4c34',cB:'#5c2a22',cR:'#3a1014',cW:'#a8705a',iA:'#d8cc90',iB:'#b4a468',iR:'#6a2a2c',flush:.35},nepLid:{cA:'#8c6a3c',cB:'#5e3a26',cR:'#3e1216',flush:.35},peri:{cA:'#3a1218',cB:'#1c080b',cR:'#140507',flush:.45,rough:.42,coat:.22},tendril:{cA:'#8a6a44',cB:'#6a4030',cR:'#5a2020',flush:.3}}},
miranda:{sp:'ventrata',tsp:'miranda',rare:1,short:'Miranda',sci:'Nepenthes ‘Miranda’',price:70,hard:2,seed:0,from:'A garden hybrid with N. maxima and N. northiana in its blood',
  look:'Long green pitchers splashed with maroon, and a wide, red-striped rim.',o:{S:1.25,temp:[6,11,17,30,35,41],care:[...nepCare,'Easy for its size. It likes warm, bright rooms.',...nepFeed],note:'One of the most widely grown big Nepenthes. Pitchers of 30 cm are nothing special on an old plant.'},
  g:{h:1.36,rb:.165,waist:.88,flare:1.36,tf:.88,per:1.7,lid:1.15,lidw:1.1,wing:1,tub:.24,lw:1.2},mat:{nepOut:{o:'nepGaya',cA:'#c6cf7c',cB:'#93ab4e',cR:'#7a1e34',cW:'#dfe2b0',iA:'#e6e2b4',iB:'#ccd092',iR:'#90304a',flush:.12},nepLid:{o:'nepGaya',cA:'#bcc870',cB:'#8ca448',cR:'#7a1e34',flush:.12},peri:{cA:'#b83450',cB:'#7c1430',cR:'#5c0a20',flush:.2}}},
piranha:{sp:'dionaea',rare:1,short:'Red Piranha',sci:'Dionaea muscipula ‘Red Piranha’',price:40,hard:2,seed:.1,from:'A registered cultivar raised in the United States by Ed Read and Ivan Snyder',
  look:'Red all over, with short jagged teeth like a piranha’s.',o:{note:'An all-red flytrap crossed with a short-toothed one. Give it full sun or the red fades to green.'},
  g:{tn:22,tl:.11,tw:.055,tj:.12,trap:1},mat:{dioIn:{cR:'#8e0c1e',flush:.42},dioOut:{cA:'#96342a',cB:'#76201c',cR:'#86101f',flush:.5},dioPet:{cA:'#94402e',cB:'#661e18',cR:'#78141c',flush:.48}}},
regia:{sp:'capensis',tsp:'regia',rare:1,short:'King sundew',sci:'Drosera regia',price:80,hard:3,seed:.6,from:'A single mountain valley near Bain’s Kloof, South Africa',
  look:'Sword-shaped leaves up to 70 cm long, the biggest of any sundew.',o:{S:1.45,temp:[0,6,12,25,30,35],max:9,care:['Full sun and cool roots. It sulks above 30 °C.','Keep the soil wet but airy, in a deep pot.','Feed it flies: the whole leaf folds round its catch.'],flower:{m:[0,1,11],size:2.2,days:30,self:'none'},note:'It grows wild in one place on Earth, and the plants there number only a few dozen. Yours came from a nursery.'},
  g:{pot:'p17',c:{pet:.7,lam:11.5,wid:.205,pw:.15,n:48,arc:.30,coil:10,wrap:.5,cup:.10,mar:70,inn:120,tip:3,l1:.34,l0:.16,prof:s=>s<0?0:Math.pow(Math.sin(PI*Math.pow(clamp(.10+.90*s),.62)),.75)}},mat:{capLeaf:{cA:'#b4c850',cB:'#86a43a',cR:'#a84030',flush:.10}}},
slack:{sp:'leucophylla',tsp:'moorei',rare:1,short:'Adrian Slack',sci:'Sarracenia × moorei ‘Adrian Slack’',price:90,hard:2,seed:0,from:'A wild cross of S. flava and S. leucophylla found in Florida',
  look:'A pure white lid netted with red, over deep red lips.',o:{S:1.1,note:'Named after the grower and writer Adrian Slack. Many people call it the best-looking Sarracenia there is.'},
  g:{c:{H:52,L:9.2,W:5.4,wave:.12,lipRed:1}},mat:{leuTube:{o:'leuSlack',cA:'#c6cf6a',cB:'#86a444',cR:'#9c1024',cW:'#f8f6ee',flush:.10},leuLid:{cA:'#f2f0e2',cB:'#dfe2c8',cR:'#a80f26',cW:'#fbfaf4'}}},
judith:{sp:'leucophylla',tsp:'judith',rare:1,short:'Judith Hindle',sci:'Sarracenia ‘Judith Hindle’',price:60,hard:1,seed:0,from:'A garden hybrid made in England by Alan Hindle in 1985 and named after his wife',
  look:'Maroon trumpets with a ruffled hood, marbled white between red veins.',o:{S:.82,note:'Its parents are S. leucophylla, S. flava and S. purpurea. The colour deepens all summer.'},
  g:{c:{H:38,L:7.6,W:5.6,wave:.30,wf:11,r:t=>lerp(.40,2.5,Math.pow(t,1.45))*(1+.10*smooth(.9,1,t))}},mat:{leuTube:{cA:'#a04a44',cB:'#7c3034',cR:'#76101e',cW:'#f0dcd8',flush:.5},leuLid:{cA:'#d8a8a0',cB:'#b06a66',cR:'#8a1020',cW:'#f6ecea',flush:.28}}}});
for(const k of['goldvent','garnet','queen','miranda','piranha','regia','slack','judith']){const f=FORMS[k],b=SPECIES[f.sp];f.id=k;f.spec=Object.assign(Object.create(b),{short:f.short,sci:f.sci,from:f.from,price:f.price,hard:f.hard,n:f.short,look:f.look},f.o||{})}
AFREE.goldvent=2;
GOALS.push(['grex','A name of its own','Make a named hybrid by crossing two plants',30]);

/* extras bought with real money (only on macroez.com and in the Windows app: app/shop.js fills this in). They belong to the
   player's account, so they work in every greenhouse. Real life mode ignores them: there everything is earned. */
const RARE=['goldvent','garnet','rajah','hamata','kinabaluensis','lowii'],COLLECT=['queen','miranda','piranha','regia','slack','judith'],GROWN=5,MONTHP=50000;
const Paid={own:()=>false,has(k){return!W.real&&this.own(k)},left(){return this.has('grown')?Math.max(0,GROWN-(W.pg||0)):0},rare(k){return RARE.includes(k)&&this.has('rare')&&!(W.pr||{})[k]},col(k){return COLLECT.includes(k)&&this.has('collect')&&!(W.pr||{})[k]},
  /* glass plants bought for real: how many were ever bought (app/shop.js knows), less the ones already used in this greenhouse */
  glassN:()=>0,glass(){return W.real||W.sandbox?0:Math.max(0,this.glassN()-(W.gl||0))}};
const fmtN=n=>Math.round(n).toLocaleString('en-US');
const MONTH=2592000,SPEED0=SPEEDS.slice();
const Specials={
  perk(k){return!!(W.perks&&W.perks[k])||(k==='month'&&Paid.has('speed'))},
  /* the month-a-second speed only exists once bought */
  speeds(){if(this.real!==!!W.real){this.real=!!W.real;document.body.classList.toggle('real',this.real);SPEEDS.length=0;SPEEDS.push(...(W.real?SPEED0.slice(0,2):SPEED0));if(W.real&&W.speed>60)W.speed=60;UI.clock(true)}if(W.real)return;const has=SPEEDS.some(s=>s[0]===MONTH),want=this.perk('month');if(want&&!has)SPEEDS.push([MONTH,'1 month/s']);else if(!want&&has){SPEEDS.splice(SPEEDS.findIndex(s=>s[0]===MONTH),1);if(W.speed===MONTH)W.speed=604800}},
  buyPerk(k){const c={month:MONTHP}[k];if(!c||W.real||this.perk(k))return;if(W.money<c)return UI.say('You need $'+fmtN(c)+'. You have $'+fmtN(Math.floor(W.money))+'.');W.money-=c;(W.perks=W.perks||{})[k]=W.t||1e-6;this.speeds();Snd.coin();UI.cash();UI.say('Time can now run at a month a second. Click the speed button until it shows “1 month/s”.');UI.sheet('specials')},
  /* the whole farm at once, for players who own the buildings */
  unbuilt(){return FARM.filter(f=>!(W.exp||{})[f.id]).length},
  buyFarm(){if(!Paid.has('land')||!this.unbuilt())return;W.exp=W.exp||{};for(const f of FARM)if(!W.exp[f.id]){W.exp[f.id]=W.t||1e-6;goal('farm'+FARM.indexOf(f))}Farm.sync();Snd.good();G.shadowDirty=3;UI.cash();Save.write();UI.sheet(null);UI.say('The whole farm is built. Walk out of the east door to see it.')}};

/* every named hybrid, and whether you have made it yet */
Object.assign(UI.A,{buyperk(v){Specials.buyPerk(v)},buyfarm(){Specials.buyFarm()},
  /* a full-grown plant: one of the five free picks, or a rare, collector or magic plant that belongs to you */
  buybig(v){const r=Paid.rare(v)||Paid.col(v)||Paid.magic(v),f=FORMS[v],g=!r&&Paid.left()>0&&!(f&&f.rare);if(!r&&!g)return UI.A.paid?UI.A.paid(MAGIC.includes(v)?v:COLLECT.includes(v)?'collect':RARE.includes(v)?'rare':'grown'):UI.say('Full-grown plants are sold for real money, in the version on macroez.com.');const p=buy(v,true,true);if(typeof p==='string')return UI.say(p);if(r)(W.pr=W.pr||{})[v]=W.t||1e-6;if(g)W.pg=(W.pg||0)+1;Snd.coin();UI.sheet(null);Views.sync(0,Play.T);UI.tool('look');Cam.focus(p);UI.say('A full-grown '+SP(kind(v)).short+'. It needs a week or two to settle in.')}});
