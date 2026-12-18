'use strict';
/* Bogkeeper: named forms and cultivars. Each one is a species plus what makes it different:
   mat = colours per surface, g = shape numbers handed to the plant builder, seed = share of selfed seedlings that come true. */
const F1=x=>x.toFixed(3);
/* yellow trumpets differ mostly in how the red is laid on: V veins, N net between them, T throat blotch, A all over */
const flTube=(V,N,T,A,a=.35,b=1)=>[1024,1024,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(8.,6.));float n=longv(p,22.,.13,.55);vec3 c=nets(vec2(p.x*34.,p.y*19.),34.);float net=1.-ss(.02,.12,c.x);float bk=1.-abs(p.x-.5)*2.;
 float red=n*${F1(V)}*ss(${F1(a)},${F1(b)},p.y)+net*${F1(N)}*ss(.35,.9,p.y)+ss(.90,1.,p.y)*ss(.78,1.,bk)*${F1(T)}+${F1(A)}*ss(.02,.30,p.y+.10*f)*(.78+.35*f);
 return vec4(.30+.45*p.y+.22*f-.12*n*${F1(Math.min(1,V))},clamp(red,0.,1.),0.,.45+.16*n+.1*f);}`];
const flIn=(V,T,A)=>[1024,1024,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(8.,5.));float n=longv(p,22.,.15,.55);float bk=1.-abs(p.x-.5)*2.;float th=ss(.60,.98,p.y)*ss(.45,.95,bk+.22*f);
 return vec4(.62+.2*f-.1*n*${F1(Math.min(1,V))},clamp(n*ss(.45,1.,p.y)*${F1(V)}+th*${F1(T)}+${F1(A)}*ss(.3,.7,p.y),0.,1.),.12,.5+.15*n);}`];
const flLid=(V,N,T,A)=>[1024,1024,VEIN+`vec4 paint(vec2 p){vec2 q=vec2((p.x-.5)*1.15,p.y+.10);float r=length(q);float a=atan(q.x,q.y)/3.14159;float f=fbm(p*6.);
 float a2=a+.018*sin(r*13.+a*9.)+.02*(f-.5);float n=ln(fract(a2*15.)-.5,.12*(1.3-r*.5));vec3 c=nets(vec2(a2*28.,r*13.),0.);float net=1.-ss(.02,.10,c.x);float th=ss(.46,.12,r+.16*(f-.5))*ss(.5,.1,abs(a));
 return vec4(.72+.22*f-.10*net*${F1(Math.min(1,V+N))},clamp(n*(1.-.45*r)*${F1(V)}+net*${F1(N)}*(1.15-.6*r)+th*${F1(T)}+${F1(A)}*(.75+.4*f),0.,1.),0.,.45+.22*n+.12*net);}`];
Object.assign(PAINT,{
flTorn:flTube(1.15,.75,.5,.06,.02,.45),flIorn:flIn(1.1,.75,0),flLorn:flLid(1.1,.60,.9,0),
flTrub:flTube(.5,.3,.2,.86),flIrub:flIn(1.0,.5,0),flLrub:flLid(1.05,.32,.8,0),
flTatr:flTube(.4,.3,.3,.95),flIatr:flIn(.8,.6,.55),flLatr:flLid(.6,.4,.6,.85),
flTcup:flTube(.75,.25,.4,0),flIcup:flIn(.75,.6,0),flLcup:flLid(.8,.25,.8,.10),
flTrug:flTube(0,0,.95,0),flIrug:flIn(0,1.15,0),flLrug:flLid(0,0,1.5,0),
/* cream hourglass with a few red flecks on the neck */
nepVen:[1024,1024,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(7.,8.));float fine=fbm(p*vec2(90.,70.));float g=fbm(p*vec2(60.,11.)+3.);float n=longv(p,14.,.05,.35);
 float up=ss(.42,.80,p.y+.2*(f-.5));float sp=ss(.60,.68,g)*ss(.45,.62,p.y)*ss(1.02,.80,p.y);float fr=min(p.x,1.-p.x);float rb=ln(fr-.055,.010)*ss(.10,.3,p.y);
 return vec4(.50+.34*f+.14*fine,clamp(up*.20+sp*.75+n*.06*up+rb*.18,0.,1.),.25,.46+.12*n+.06*fine+.15*rb);}`],
nepDark:[1024,1024,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(6.,7.));float fine=fbm(p*vec2(80.,60.));float n=longv(p,14.,.05,.35);float fr=min(p.x,1.-p.x);float rb=ln(fr-.055,.012)*ss(.10,.3,p.y);
 return vec4(.38+.50*f+.14*fine-.06*n,clamp(.30+.55*f+n*.2+rb*.5,0.,1.),.0,.45+.14*n+.06*fine+.2*rb);}`],
nepGaya:[1024,1024,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(7.,8.));float a=fbm(p*vec2(38.,12.)+2.)+.34*(fbm(p*vec2(120.,34.))-.5);float bl=ss(.545,.60,a);float n=longv(p,14.,.05,.35);float up=ss(.62,.86,p.y);
 bl*=1.-.35*up;return vec4(.45+.4*f,clamp((1.-bl)*(.92+.25*(f-.5)),0.,1.),bl*.35,.45+.12*n+.1*bl);}`],
dioDrac:[1024,512,VEIN+`vec4 paint(vec2 p){float v=p.y;vec3 c=cells(p*vec2(96.,48.),0.,.75);float gl=1.-ss(.12,.40,c.z);float f=fbm(p*vec2(7.,4.));float rib=abs(fract(p.x*22.+.5*fbm(p*6.))-.5)*2.;
 float w=v+.03*(f-.5);float band=ss(.74,.60,w);float l=(w-.775)/.030;float line=exp(-l*l);float mid=ss(.10,.03,v);
 return vec4(.55+.25*f+.3*mid+gl*.1,clamp(band*(1.-mid*.6)*(.50+.40*f)+line*.95+gl*.18*band,0.,1.),.10,.42+gl*.36*(1.-mid)+.14*rib);}`],
helThin:[1024,1024,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(7.,6.));float n=longv(p,15.,.055,1.5)*(.45+.7*fbm(p*8.));float bk=ln(p.x-.5,.018);float ed=ss(.94,.995,p.y);
 return vec4(.45+.32*p.y+.25*f,clamp(n*.22*ss(.3,.8,p.y)+bk*.55*ss(.35,.6,p.y)+ed*.9+ss(.55,.8,f)*.12,0.,1.),0.,.42+.2*n+.2*bk+.1*f);}`],
petStar:[256,512,`vec4 paint(vec2 p){float x=p.x*2.-1.;float a=x/(.35+p.y*.9);float f=fbm(p*vec2(8.,5.));float k=a*4.5+.10*(f-.5);float w=abs(fract(k+.5)-.5);float ray=ss(.30,.12,w+.5*ss(.12,.62,p.y));float n=ln(fract(a*5.5+.5)-.5,.07)*ss(.1,.5,p.y)*ss(1.,.8,p.y);
 return vec4(.5+.4*f,n*.7,max(ray,ss(.12,.04,p.y)),.45+.15*n+.08*f);}`],
petStreak:[256,512,`vec4 paint(vec2 p){float x=p.x*2.-1.;float f=fbm(p*vec2(8.,5.));float s=ss(.30,.16,abs(x)+.32*ss(.35,.80,p.y)+.05*(f-.5))*ss(.82,.55,p.y);float n=ln(fract(x/(.35+p.y*.9)*5.5+.5)-.5,.08)*ss(.05,.4,p.y)*ss(1.,.75,p.y)*(1.-s);
 return vec4(.5+.4*f,n*.8,s,.45+.15*n+.08*f);}`]
});
const GREENFL={pm:'ptYel',sm:'sepYel',um:'umbYel',st:'stalkG'};
const VENT={h:.92,rb:.212,waist:.56,flare:1.52,tf:.90,per:1.15,flute:1,lid:.86,tub:.20};
const nepCare=['Bright light with shade from the midday summer sun.','Keep the soil damp and airy. Water from the top and let it drain.','Humidity above 50%, better around 70%.'],nepFeed=['One or two small insects per pitcher.','Never fertilise the soil.'];
const FORMS={
/* --- Nepenthes --- */
ventricosa:{sp:'ventrata',short:'Ventricosa',sci:'Nepenthes ventricosa',price:30,hard:2,seed:1,from:'Mountain forest at 1,000 to 2,000 m on Luzon, Panay and Sibuyan, Philippines',
  look:'One of Ventrata’s two parents. Creamy hourglass pitchers with a ruby, ridged rim.',
  o:{temp:[3,8,14,27,33,39],care:[...nepCare,'A mountain plant: 22 to 30 °C by day and 12 to 20 °C at night suits it best, so let the nights cool down.',...nepFeed],note:'Put it next to your Ventrata. The narrow waist and flat mouth come from this parent. The other one is Nepenthes alata.'},
  g:VENT,mat:{nepOut:{o:'nepVen',cA:'#eeecc8',cB:'#c2cd8c',cR:'#b4344c',cW:'#f2efd6',iA:'#eeeccb',iB:'#d8ddaa',iR:'#c0606a',flush:.05},nepLid:{o:'nepVen',cA:'#e4e6ac',cB:'#c6d184',cR:'#c05a56',flush:.03},peri:{cA:'#c8405c',cB:'#8e1638',cR:'#7c0a30',flush:.35}}},
alata:{sp:'ventrata',short:'Alata',sci:'Nepenthes alata',price:24,hard:1,seed:1,from:'Forest edges and scrub from near sea level to 2,000 m, across most of the Philippines',
  look:'Ventrata’s other parent. Slim pitchers with a hip, pale green flecked with red, and a narrow rim.',
  o:{care:[...nepCare,'It copes with warm nights better than Ventricosa does.',...nepFeed],note:'Cross it with a Ventricosa and you have made Ventrata again, which is how the first ones came about.'},
  g:{h:1.1,rb:.148,waist:.80,flare:1.16,tf:.80,per:.68,lid:.92,lidw:.85,lw:.92,ll:1.08,tub:.14},mat:{nepOut:{cA:'#c1d384',cB:'#93b25a',cR:'#a33038',cW:'#d6e2a4',iA:'#dfe6b0',iB:'#c7d690',iR:'#a8505a',flush:.22},nepLid:{cA:'#b9cc78',cB:'#8faa52',cR:'#9a3a34',flush:.18},peri:{cA:'#b8404a',cB:'#7c1a2a',cR:'#640c1e',flush:.3}}},
ventred:{sp:'ventrata',short:'Red ventricosa',sci:'Nepenthes ventricosa, red form',price:36,hard:2,seed:.4,from:'Mountain forest, Philippines',
  look:'The same hourglass, flushed rose to plum all over with a dark wine rim.',
  o:{temp:[3,8,14,27,33,39],care:[...nepCare,'Cool nights, 12 to 20 °C, and strong light bring out the darkest red.',...nepFeed],note:'Colour in this species runs from ivory through orange and pink to deep red. In weak light even a red one opens pale.'},
  g:VENT,mat:{nepOut:{cA:'#cf8f88',cB:'#a85a5c',cR:'#7e1e3c',cW:'#d9a89a',iA:'#d8c09a',iB:'#c28a78',iR:'#8a2a48',flush:.30},nepLid:{cA:'#cc9a86',cB:'#a8645a',cR:'#86263c',flush:.25},peri:{cA:'#8e2444',cB:'#5c0f2c',cR:'#520822',flush:.3},tendril:{cA:'#c08a70',cB:'#a05a50',cR:'#8a2c3c',flush:.4}}},
porcelain:{sp:'ventrata',short:'Porcelain',sci:'Nepenthes ventricosa ‘Porcelain’',price:45,hard:2,seed:0,from:'A selected ivory clone of the Philippine species',
  look:'A prized clone with ivory pitchers and a soft shell-pink rim.',
  o:{temp:[3,8,14,27,33,39],care:[...nepCare,'Cool nights, 12 to 20 °C.',...nepFeed],note:'Only cuttings are sure to stay ivory white. Seedlings come up in mixed colours.'},
  g:VENT,mat:{nepOut:{o:'nepVen',cA:'#f6f3e0',cB:'#d9dfb6',cR:'#e6bda8',cW:'#faf7ea',iA:'#f2f0dc',iB:'#dfe4c0',iR:'#e6c2b0',flush:0},nepLid:{o:'nepVen',cA:'#ecebc4',cB:'#d0d99c',cR:'#e0b8a0',flush:0},peri:{cA:'#f3d3c2',cB:'#e2b09c',cR:'#d98e84',flush:.1}}},
bloody:{sp:'ventrata',short:'Bloody Mary',sci:'Nepenthes ‘Bloody Mary’',price:28,hard:1,seed:0,from:'A garden hybrid: N. ventricosa × N. ampullaria',
  look:'Squat, glossy, dark red barrels with small fringed wings.',
  o:{temp:[5,11,18,30,35,42],leaf:16,pit:28,care:[...nepCare,'Warm, 20 to 30 °C. It copes with a bright windowsill.',...nepFeed],note:'The barrel shape comes from its ampullaria parent, which catches falling leaves. The digestive fluid comes from ventricosa, so it still eats insects.'},
  g:{h:.66,rb:.262,waist:.90,flare:1.04,tf:.925,per:1.2,lid:.62,lidw:.75,wing:1,lw:1.12,ll:.86,tub:.1},mat:{nepOut:{o:'nepDark',cA:'#b0323c',cB:'#6c1422',cR:'#4e0816',cW:'#b86050',iA:'#c9b868',iB:'#a86a48',iR:'#7c1824',flush:.18,coat:.6,rough:.26},nepLid:{o:'nepDark',cA:'#a82e38',cB:'#701826',cR:'#560a1a',flush:.2},peri:{cA:'#7c1c38',cB:'#480c20',cR:'#380618',flush:.3},tendril:{cA:'#a85a4a',cB:'#8a3038',cR:'#7a1828',flush:.6},nepLeaf:{cR:'#7a1c2c',flush:.10}}},
gaya:{sp:'ventrata',short:'Gaya',sci:'Nepenthes ‘Gaya’',price:28,hard:1,seed:0,from:'A garden hybrid: N. khasiana × (N. ventricosa × N. maxima)',
  look:'Peanut-shaped pitchers, red with pale green streaks and a dark wine rim.',
  o:{temp:[4,9,16,30,35,42],care:[...nepCare,'18 to 30 °C. Forgiving about nights.',...nepFeed],note:'One parent, Nepenthes khasiana, comes from the hills of north-east India.'},
  g:{h:.84,rb:.205,waist:.80,flare:1.16,tf:.80,per:.95,lid:1.05,lidw:1.25,lw:1.25,ll:1,tub:.06},mat:{nepOut:{o:'nepGaya',cA:'#bccb92',cB:'#93ab68',cR:'#861a1c',cW:'#cfdaa8',iA:'#e6e8cc',iB:'#cdd6a4',iR:'#a8505a',flush:.06,coat:.4},nepLid:{o:'nepGaya',cA:'#b4b464',cB:'#8f9c4a',cR:'#94502c',flush:.1},peri:{cA:'#7a2230',cB:'#4c0e1c',cR:'#420816',flush:.35},nepLeaf:{cA:'#6ea038',cB:'#2c6420',coat:.5,rough:.2}}},
/* --- flytraps --- */
akai:{sp:'dionaea',short:'Akai Ryu',sci:'Dionaea muscipula ‘Akai Ryu’',price:14,hard:2,seed:.5,from:'A registered cultivar. The name is Japanese for red dragon',
  look:'Deep red from leaf to trap, the whole plant.',o:{leaf:9.5,note:'In weak light it fades towards green. Some of its seedlings are red and some are not.'},
  mat:{dioPet:{cA:'#8e2a2c',cB:'#54151e',cR:'#4c0a16',flush:.25},dioOut:{cA:'#96283a',cB:'#5e1424',cR:'#4c0a18',flush:.3},dioIn:{cA:'#b03040',cB:'#7c1426',cR:'#6e0a1c',flush:.3},dioCil:{cA:'#a83844',cB:'#7c1c2c',cR:'#5a0c1c',flush:.3}}},
b52:{sp:'dionaea',short:'B52',sci:'Dionaea muscipula ‘B52’',price:18,hard:2,seed:.25,from:'A registered cultivar',
  look:'Known for some of the largest traps of any flytrap.',o:{note:'A bigger trap can seal around a bigger meal. The rule stays the same: about a third of the trap’s length.'},
  g:{trap:1.34,pet:.85,wid:1.15,view:1.16},mat:{dioIn:{cR:'#a80c20',flush:.10}}},
dracula:{sp:'dionaea',short:'Dracula',sci:'Dionaea muscipula ‘Dracula’',price:20,hard:2,seed:.25,from:'A garden cultivar',
  look:'Short, jagged teeth and a red line running along under the rim.',o:{note:'The line darkens in strong light. Plants sold under this name are not always the real one.'},
  g:{tn:17,tl:.105,tw:.040,tj:.4,trap:1.12,bow:.10},mat:{dioIn:{o:'dioDrac',cA:'#d8dd82',cB:'#b7c456',cR:'#a01240',cW:'#eab8ac'},dioOut:{cA:'#c3d060',cB:'#92ae3c'},dioCil:{cA:'#d6dd80',cB:'#bac858',cR:'#c8ce6a'}}},
alien:{sp:'dionaea',short:'Alien',sci:'Dionaea muscipula ‘Alien’',price:24,hard:3,seed:.2,from:'A garden cultivar from Europe',
  look:'Long, narrow, curved traps that look like a pod.',o:{note:'Grown for its looks. The slim lobes leave little room for a meal, so keep the insects small.'},
  g:{tn:15,tl:.14,tw:.022,tj:.25,tin:.9,trap:1.22,lobe:.46,bow:.34,wid:1.2,pet:.8},mat:{dioIn:{cA:'#c9c455',cB:'#a3a63a',cR:'#a8482a'},dioOut:{cA:'#c6c850',cB:'#95a636'},dioPet:{cA:'#b9c648',cB:'#79962c'}}},
justina:{sp:'dionaea',short:'Justina Davis',sci:'Dionaea muscipula ‘Justina Davis’',price:16,hard:2,seed:1,from:'A registered cultivar',
  look:'Stays completely green, even in full sun.',o:{note:'It doesn’t make the red pigment. That trait is recessive, so when it pollinates itself the seedlings are green too.'},
  mat:{dioPet:{cR:'#79a832'},dioOut:{cR:'#93b840'},dioIn:{cA:'#bccd54',cB:'#8db03a',cR:'#a4be46'},dioCil:{cR:'#bccd5c'}}},
/* --- sundews and butterworts --- */
capalba:{sp:'capensis',short:'Cape ‘Albino’',sci:'Drosera capensis ‘Albino’',price:9,hard:1,seed:1,from:'Cape fynbos marshes, South Africa',
  look:'Green leaves, clear to palest pink tentacles and white flowers.',o:{note:'It can’t redden to tell you it has enough light. Judge by the size of the dew drops instead.'},
  g:{c:{gland:'#dccfc4',hair:[.80,.70,.58],hair0:[.70,.74,.42]}},mat:{capLeaf:{cA:'#bcd048',cB:'#86ac30',cR:'#cfc578'},ptPink:{cA:'#f6f6ea',cB:'#eef0e6',cR:'#dfe2d2',cW:'#fbfbf6'}}},
capred:{sp:'capensis',short:'Cape red',sci:'Drosera capensis, red form',price:10,hard:1,seed:1,from:'Cape fynbos marshes, South Africa',
  look:'Slim leaves that turn blood red in full sun.',o:{note:'Give it all the sun you can. In shade it turns green again.'},
  g:{c:{wid:.20,lam:5.0,gland:'#6c0816',hair:[.42,.012,.03],hair0:[.55,.18,.08]}},mat:{capLeaf:{cA:'#b07a34',cB:'#7c5a24',cR:'#7a0e16',flush:.65}}},
capnarrow:{sp:'capensis',short:'Cape narrow-leaf',sci:'Drosera capensis, narrow-leaved form',price:9,hard:1,seed:1,from:'Cape fynbos marshes, South Africa',
  look:'Longer, thinner leaves with fewer hairs. Rarely makes a tall stem.',o:{note:'The typical Cape sundew is the wide-leaved one.'},g:{c:{wid:.165,lam:5.9,pet:4.6,mar:29,inn:52,l1:.36}}},
tokai:{sp:'spatulata',short:'Tokai sundew',sci:'Drosera tokaiensis',price:9,hard:1,seed:1,from:'Japan',
  look:'Rounder spoons than spatulata, and often mistaken for it.',o:{note:'This species began as a cross between Drosera rotundifolia and Drosera spatulata. It carries the full chromosomes of both parents.'},
  g:{c:{pet:1.05,lam:1.05,wid:.45,arc:.28}},mat:{spaLeaf:{cA:'#c9bb44',cB:'#92a032',flush:.20}}},
sethos:{sp:'ping',short:'Sethos',sci:'Pinguicula ‘Sethos’',price:14,hard:1,seed:0,from:'A registered garden hybrid: P. moranensis × P. ehlersiae',
  look:'Vivid pink-violet flowers with one white streak down the lowest petal.',o:{note:'Easily confused with ‘Weser’, a sister from the same cross. The flower is the way to tell them apart.'},
  g:{low:1,lw:1.02,s:.88},mat:{ping:{flush:.22,cR:'#b04a6c'},ptPing:{cA:'#d94cc6',cB:'#b52aae',cR:'#86107e',cW:'#c93abb'},ptPingL:{o:'petStreak',cA:'#d94cc6',cB:'#b52aae',cR:'#86107e',cW:'#fdf4fb'}}},
weser:{sp:'ping',short:'Weser',sci:'Pinguicula ‘Weser’',price:14,hard:1,seed:0,from:'A registered garden hybrid: P. moranensis × P. ehlersiae',
  look:'Large orchid-purple flowers with a many-rayed white star in the middle.',o:{note:'Sister to ‘Sethos’. Growers say most plants sold under this name are really something else.'},
  g:{s:.88},mat:{ping:{flush:.18,cR:'#b04a6c'},ptPing:{o:'petStar',cA:'#bf6ad8',cB:'#9c48c0',cR:'#742a98',cW:'#fcf6ff'}}},
pingalba:{sp:'ping',short:'White butterwort',sci:'Pinguicula moranensis ‘Alba’',price:15,hard:1,seed:1,from:'Mexico, by way of cultivation',
  look:'Pale leaves and white flowers.',o:{note:'Grown around the world under several uncertain names.'},mat:{ping:{flush:0,cR:'#c8cf8a'},ptPing:{cA:'#f4f6e2',cB:'#eef0ea',cR:'#d6dcc4',cW:'#fbfbfa'}}},
/* --- trumpets and cobra lilies --- */
ornata:{sp:'flava',short:'Ornate yellow',sci:'Sarracenia flava var. ornata',price:24,hard:2,seed:1,from:'Mostly the Carolinas',
  look:'Heavy red veins over the whole pitcher.',o:{note:'Side veins can link up as the season goes on until some pitchers are almost solid red.'},mat:{flvTube:{o:'flTorn',i:'flIorn'},flvLid:{o:'flLorn'}}},
rubricorpora:{sp:'flava',short:'Red-tube yellow',sci:'Sarracenia flava var. rubricorpora',price:30,hard:2,seed:1,from:'The Florida panhandle',
  look:'A deep red tube under a yellow-green, red-veined lid.',o:{note:'The red needs full sun. Shaded plants stay mostly green.'},mat:{flvTube:{o:'flTrub',i:'flIrub',cR:'#7a1018',flush:.22},flvLid:{o:'flLrub'}}},
cuprea:{sp:'flava',short:'Copper-top yellow',sci:'Sarracenia flava var. cuprea',price:24,hard:2,seed:1,from:'The Carolinas',
  look:'A copper-coloured lid on a green tube.',o:{note:'Older books call this one “typica”.'},mat:{flvTube:{o:'flTcup',i:'flIcup'},flvLid:{o:'flLcup',cA:'#cf9a48',cB:'#ad652c',cR:'#74241a'}}},
atropurpurea:{sp:'flava',short:'All-red yellow',sci:'Sarracenia flava var. atropurpurea',price:36,hard:2,seed:1,from:'South-eastern United States',
  look:'A yellow pitcher plant that is deep red all over, tube and lid.',o:{note:'It needs full sun to colour up.'},mat:{flvTube:{o:'flTatr',i:'flIatr',cR:'#6e0c16',iR:'#70101c',flush:.3},flvLid:{o:'flLatr',cR:'#740e18',flush:.25}}},
rugelii:{sp:'flava',short:'Cut-throat yellow',sci:'Sarracenia flava var. rugelii',price:22,hard:2,seed:1,from:'Southern Georgia and north-western Florida',
  look:'Clean yellow-green with a big lid and one dark red blotch in the throat.',o:{note:'No veins at all, only the throat patch.'},g:{c:{W:5.1,L:9.2}},mat:{flvTube:{o:'flTrug',i:'flIrug'},flvLid:{o:'flLrug',cA:'#d9d940',cB:'#b4c238'}}},
ghost:{sp:'leucophylla',short:'Schnell’s Ghost',sci:'Sarracenia leucophylla ‘Schnell’s Ghost’',price:38,hard:2,seed:.9,from:'A registered cultivar from the Gulf Coast',
  look:'White tops veined in green instead of red, and yellow flowers.',o:{note:'Registered in 1989. A trace of red is left in the growing point, but none in the pitchers.'},
  g:{fw:GREENFL},mat:{leuTube:{cR:'#8fae4e',iR:'#a9bd70',flush:0},leuLid:{cR:'#a6bd68',flush:0}}},
hurricane:{sp:'leucophylla',short:'Hurricane Creek',sci:'Sarracenia leucophylla ‘Hurricane Creek White’',price:38,hard:2,seed:.5,from:'Hurricane Creek, Alabama',
  look:'Almost pure white tops with faint pink veins.',o:{note:'A whole group of pale plants from one creek rather than a single clone.'},mat:{leuTube:{cR:'#c08a92',iR:'#d4aeb0'},leuLid:{cR:'#d3a4aa'}}},
tarnok:{sp:'leucophylla',short:'Tarnok',sci:'Sarracenia leucophylla ‘Tarnok’',price:34,hard:2,seed:0,from:'Baldwin County, Alabama',
  look:'Its flower is a pompom: every inner part has turned into a sepal.',o:{note:'Found by Coleman Tarnok. The flower has no petals, pollen or style, so it never sets seed.'},g:{fw:{dbl:1}}},
purgreen:{sp:'purpurea',short:'Green purpurea',sci:'Sarracenia purpurea subsp. purpurea f. heterophylla',price:24,hard:2,seed:1,from:'Northern bogs of eastern North America',
  look:'A purple pitcher plant with no purple in it: clear lime green.',o:{temp:[-28,2,14,27,33,42],note:'The northern subspecies, slimmer and smoother than its southern cousin. It lacks the red pigment completely, and selfed seed comes true.'},
  g:{c:{H:17,W:3.7,wave:.07,r:t=>lerp(.36,2.1,Math.pow(smooth(0,.66,t),1.25))*(1-.18*smooth(.70,.96,t))*(1+.08*smooth(.92,1,t))},fw:GREENFL},mat:{purTube:{cA:'#c6d352',cB:'#7dac34',cR:'#8fb63e',iR:'#a3c24c',flush:0},purLid:{cA:'#ccd85a',cB:'#92b83e',cR:'#93b840',flush:0}}},
burkii:{sp:'purpurea',short:'Gulf purpurea',sci:'Sarracenia purpurea subsp. venosa var. burkii',price:20,hard:1,seed:1,from:'Gulf coastal plain of the United States',
  look:'Fat pitchers and pale pink flowers on a short, stout stalk.',o:{temp:[-12,5,18,32,38,46],note:'Some botanists count it as its own species, Sarracenia rosea.'},
  g:{c:{H:13.5,W:4.6,r:t=>lerp(.40,2.85,Math.pow(smooth(0,.60,t),1.2))*(1-.20*smooth(.68,.96,t))*(1+.08*smooth(.92,1,t))},fw:{H:20,pl:4.1}},mat:{purTube:{cA:'#c2bf5c',cB:'#7f9238',cR:'#8e2038',flush:.28},purLid:{cA:'#c8c85e',cR:'#8e1c34',flush:.22},ptMar:{cA:'#f0bccb',cB:'#e39ab2',cR:'#cc7494',cW:'#f5ccd6'},sepMar:{cA:'#c9b070',cB:'#b07a6a',cR:'#a04a5c',cW:'#c08a7a'}}},
othello:{sp:'darlingtonia',short:'Othello',sci:'Darlingtonia californica ‘Othello’',price:48,hard:4,seed:1,from:'A seep in the Sierra Nevada, California',
  look:'A cobra lily with no red anywhere. Even the flower is yellow-green.',o:{note:'Found in 1997. Also written Darlingtonia californica f. viridiflora.'},
  mat:{darl:{cR:'#93bb38',flush:0},darlT:{cA:'#cfd852',cB:'#9cbc40',cR:'#b2c84a',flush:0},ptDarl:{cA:'#d8e07c',cB:'#c0d060',cR:'#aac44e',cW:'#dde684'}}},
/* --- small jewels --- */
eden:{sp:'cephalotus',short:'Eden Black',sci:'Cephalotus follicularis ‘Eden Black’',price:75,hard:3,seed:.3,from:'A registered cultivar',
  look:'Pitchers so dark they are nearly black.',o:{note:'Registered in 2006 and named after its grower’s house as well as its colour.'},
  mat:{cepOut:{cA:'#4e1a20',cB:'#260c14',cR:'#16050b',iA:'#b8ac78',iB:'#7c5a44',iR:'#240610',flush:.45},cepLid:{cA:'#4a1a20',cB:'#2a0e16',cR:'#1c060e',cW:'#e6dcb8'},cepClaw:{cA:'#5a2a24',cB:'#240a10',cR:'#16040a'},stalkG:{cA:'#8a5040',cB:'#5c2a28',cR:'#3c1018',flush:.4}}},
hummer:{sp:'cephalotus',short:'Hummer’s Giant',sci:'Cephalotus follicularis ‘Hummer’s Giant’',price:65,hard:3,seed:0,from:'A registered cultivar',
  look:'Pitchers up to about 8 cm long, against 5 cm for a big ordinary one.',o:{S:1.5,mature:48,cap:5,note:'Size depends on growing it well. Growers find that pitchers stay smaller in harsh direct sun.'},g:{view:1.42,pot:'p12'}},
nutans:{sp:'heliamphora',short:'Nodding sun pitcher',sci:'Heliamphora nutans',price:50,hard:4,seed:1,from:'Mount Roraima and its neighbours, where Venezuela, Guyana and Brazil meet',
  look:'Taller, plain green pitchers with a red edge.',o:{note:'The first sun pitcher known to science.'},g:{h:1.42,waist:.24,spoon:.72,view:1.35,pot:'p12'},mat:{helOut:{o:'helThin',cA:'#bcd05c',cB:'#78a63a',flush:.08},helSpoon:{cA:'#c0604a',cB:'#9c2c28'}}},
pilosa:{sp:'heliamphora',short:'Hairy sun pitcher',sci:'Heliamphora minor var. pilosa',price:52,hard:4,seed:1,from:'Auyán-tepui, Venezuela',
  look:'The inside of the pitcher is lined with long white hairs.',o:{note:'The long hairs set it apart from the ordinary variety.'},g:{pil:1}},
sandblue:{sp:'utricularia',short:'Blue bladderwort',sci:'Utricularia sandersonii, blue form',price:11,hard:2,seed:1,from:'A cultivated clone of the South African species',
  look:'Wider, lavender-blue flowers with shorter ears.',o:{bloom:.5,note:'Growers find it flowers less freely than the white one.'},g:{uw:1.25,ue:.78},mat:{ptUtr:{cA:'#dfe0f8',cB:'#a9aee6',cR:'#6c6cc4',cW:'#b4b9ee'}}}
};
for(const k in FORMS){const f=FORMS[k],b=SPECIES[f.sp];f.id=k;f.spec=Object.assign(Object.create(b),{short:f.short,sci:f.sci,from:f.from,price:f.price,hard:f.hard,n:f.short,look:f.look},f.o||{});f.g=f.g||{}}
SPECIES.ventrata.look='The classic: green bulb, red neck, pointed lid.';SPECIES.dionaea.look='The wild type: green leaves, red inside the trap.';SPECIES.capensis.look='Strap leaves that curl around their catch.';SPECIES.spatulata.look='A flat red rosette the size of a coin.';SPECIES.ping.look='Greasy flypaper leaves and big magenta flowers.';
SPECIES.flava.look='Tall yellow trumpets with red veins in the throat.';SPECIES.leucophylla.look='White lace tops, at their best in autumn.';SPECIES.purpurea.look='Low, open pitchers that fill with rain.';SPECIES.darlingtonia.look='Hooded pitchers with a forked tongue.';SPECIES.cephalotus.look='Thumb-sized pitchers with a striped lid and claws.';SPECIES.heliamphora.look='Rolled leaves with a red nectar spoon.';SPECIES.utricularia.look='Moss-like leaves under tiny white rabbits.';
const NOGEO={},SP=p=>(p.f&&FORMS[p.f]&&FORMS[p.f].sp===p.sp)?FORMS[p.f].spec:SPECIES[p.sp],GEO=p=>(p.f&&FORMS[p.f])?FORMS[p.f].g:NOGEO;
const kind=id=>FORMS[id]?{sp:FORMS[id].sp,f:id}:{sp:id};
const CATALOG=Object.fromEntries(ORDER.map(s=>[s,[s,...Object.keys(FORMS).filter(k=>FORMS[k].sp===s)]]));
const SHELVES=[['nep','Ventrata and kin',['ventrata']],['snap','Flytraps',['dionaea']],['sticky','Sundews, butterworts',['capensis','spatulata','ping']],['tall','Trumpets, cobras',['flava','leucophylla','purpurea','darlingtonia']],['small','Small jewels',['cephalotus','heliamphora','utricularia']]];
