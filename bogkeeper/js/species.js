'use strict';
/* Bogkeeper: what each plant needs. Light is mol/m2/day, temperatures C, minerals ppm, times in days.
   temp: [killed below, stops below, best from, best to, stressed above, killed above]
   moist: [wilts below, good from, good to, roots suffocate above] as a share of what the soil can hold */
const SPECIES={
ventrata:{n:'Ventrata pitcher plant',short:'Ventrata',sci:'Nepenthes × ventrata',from:'Philippines. A natural cross of N. alata and N. ventricosa',trap:'pit',place:'hook',price:25,hard:1,
  light:[3,9,30],temp:[4,10,18,29,35,42],rh:[38,55],moist:[.16,.34,.84,.94],tds:[220,600],soil:{nep:1,sphag:.92,min:.6,peat:.5,pot:.12},
  leaf:19,mature:26,pit:34,life:330,pitLife:100,max:9,years:2.4,dorm:null,flower:{m:[8,9,10],size:.95,days:42,self:'sex'},germ:50,strat:0,digest:14,cap:6,S:1,low:.55,lure:.10,
  care:['Bright light, but shade it from the midday summer sun. A few hours of morning sun turns the pitchers red.','Keep the soil damp and airy. Water from the top and let it drain: sitting in a tray of water rots the roots.','Humidity above 50%. Too dry, and new pitchers shrivel as tiny buds at the end of the tendril.','18 to 29 °C by day and a little cooler at night. No winter rest.','One or two small insects per pitcher is plenty. An overstuffed pitcher rots.','Never fertilise the soil. Trim pitchers only once they are brown.'],
  note:'Pitchers open sealed and already holding their own digestive fluid. The rim starts green and reddens over a few weeks. Each pitcher lasts about three months, and the leaf lives on long after it.'},
dionaea:{n:'Venus flytrap',short:'Flytrap',sci:'Dionaea muscipula',from:'Wet pine savannas of North and South Carolina',trap:'snap',place:'bench',price:8,hard:2,
  light:[9,24,62],temp:[-9,5,20,32,38,45],rh:[22,45],moist:[.28,.48,1,1.2],tds:[85,190],soil:{peat:1,sphag:.95,min:.8,nep:.72,pot:0},
  leaf:8,mature:22,life:88,max:9,years:3.4,dorm:'cold',flower:{m:[4,5],size:.62,days:34,self:'hand'},germ:24,strat:0,digest:8,cap:1,S:1,low:.10,lure:.035,
  care:['Full sun, the more the better. Weak light gives long floppy leaves and pale traps.','Stand the pot in 1 to 2 cm of rain or distilled water.','Tap water builds up minerals that kill the roots within weeks.','A cold winter rest of about three months, down to light frost.','A trap snaps when its hairs are touched twice in about 20 seconds. Five touches or more start digestion, so dead food needs a gentle rub.','A trap only works a handful of times. Don’t fire them for fun.'],
  note:'Pick prey about a third of the trap’s length. If a leg sticks out, the trap can’t seal and it rots.'},
capensis:{n:'Cape sundew',short:'Cape sundew',sci:'Drosera capensis',from:'Cape fynbos marshes, South Africa',trap:'sticky',place:'bench',price:8,hard:1,
  light:[5,15,55],temp:[-4,6,16,29,36,43],rh:[32,48],moist:[.25,.45,1,1.2],tds:[130,320],soil:{peat:1,sphag:.9,min:.85,nep:.75,pot:.02},
  leaf:5.5,mature:16,life:72,max:13,years:1,dorm:null,flower:{m:[3,4,5,6,7,8,9],size:.6,days:48,self:'auto'},germ:16,strat:0,digest:6,cap:3,S:1,low:.36,lure:.16,
  care:['Bright sun brings out the red hairs and the dew.','Sit it in a shallow tray of rain or distilled water.','Never wipe or soak the leaves: it washes the glue off.','Gnats and fruit flies are ideal. The whole leaf curls around a catch within hours.','It seeds itself everywhere. Cut the flower stalk if you don’t want babies in every pot.'],
  note:'No winter rest needed. After a frost it often comes back from the roots.'},
spatulata:{n:'Spoon-leaved sundew',short:'Spoon sundew',sci:'Drosera spatulata',from:'East Asia to Australia and New Zealand',trap:'sticky',place:'bench',price:8,hard:1,
  light:[7,18,58],temp:[-2,7,17,30,36,43],rh:[35,50],moist:[.28,.48,1,1.2],tds:[120,300],soil:{peat:1,sphag:.85,min:.9,nep:.7,pot:.02},
  leaf:4.6,mature:12,life:62,max:17,years:.8,dorm:null,flower:{m:[3,4,5,6,7,8],size:.6,days:34,self:'auto'},germ:16,strat:0,digest:5,cap:2,S:1,low:.06,lure:.10,
  care:['Strong light keeps it low, flat and red. In shade it turns green and stretches.','Shallow tray of mineral-free water.','Feed it things no bigger than a fruit fly.','Short-lived but seeds freely, so keep a few seeds back.'],
  note:'Tiny: a full-grown rosette is only about four centimetres across.'},
ping:{n:'Mexican butterwort',short:'Butterwort',sci:'Pinguicula moranensis',from:'Mossy limestone banks in Mexico and Guatemala',trap:'sticky',place:'bench',price:12,hard:1,
  light:[4,10,25],temp:[0,8,16,27,33,40],rh:[32,48],moist:[.08,.22,.78,.93],tds:[260,650],soil:{min:1,nep:.75,peat:.6,sphag:.55,pot:.2},
  leaf:7,mature:24,life:78,max:8,years:1.4,dorm:'dry',flower:{m:[1,2,3,4],size:.55,days:28,self:'hand'},germ:20,strat:0,digest:5,cap:4,S:1,low:.36,lure:.12,
  care:['Bright shade or an east window. Midday sun scorches it.','Gritty soil, damp in summer, nearly dry in winter.','In winter it swaps its sticky leaves for a small fleshy rosette. Water very little until sticky leaves return.','A single pulled leaf laid on damp soil grows a new plant.'],
  note:'Excellent at clearing up fungus gnats.'},
flava:{n:'Yellow pitcher plant',short:'Yellow pitcher',sci:'Sarracenia flava var. flava',from:'Wet savannas of the south-eastern United States',trap:'pit',place:'bench',price:18,hard:2,
  light:[14,30,75],temp:[-15,5,20,33,39,47],rh:[26,45],moist:[.28,.5,1,1.2],tds:[85,190],soil:{peat:1,sphag:.9,min:.85,nep:.7,pot:0},
  leaf:13,mature:38,life:170,max:6,years:5,dorm:'cold',flower:{m:[3],size:.6,days:24,self:'hand'},germ:28,strat:35,digest:20,cap:40,S:.72,low:1.18,lure:.55,
  care:['All the sun you can give it. Without it the pitchers flop over.','Stand it in water through spring and summer.','Needs three to four months of winter cold. Cut back dead pitchers in late winter.','No need to feed: a good trumpet fills with flies by itself.','Flowers in early spring, before the pitchers, so it doesn’t eat its pollinators.'],
  note:'The nectar under the lid contains coniine, which makes insects woozy.'},
leucophylla:{n:'White-topped pitcher plant',short:'White-top',sci:'Sarracenia leucophylla',from:'Gulf Coast bogs, Florida to Mississippi',trap:'pit',place:'bench',price:22,hard:2,
  light:[14,30,75],temp:[-12,5,20,33,39,47],rh:[28,48],moist:[.28,.5,1,1.2],tds:[85,190],soil:{peat:1,sphag:.9,min:.85,nep:.7,pot:0},
  leaf:14,mature:38,life:150,max:6,years:5,dorm:'cold',flower:{m:[3],size:.6,days:24,self:'hand'},germ:28,strat:35,digest:20,cap:30,S:.70,low:1.20,lure:.50,
  care:['Full sun, always. The white top only develops properly in strong light.','Stand it in mineral-free water while growing.','Three to four months of winter cold.','Its best pitchers come in early autumn.'],
  note:'White windows let light into the pitcher, which draws moths at night.'},
purpurea:{n:'Purple pitcher plant',short:'Purple pitcher',sci:'Sarracenia purpurea subsp. venosa',from:'Atlantic coastal plain, New Jersey to Georgia',trap:'pit',place:'bench',price:15,hard:1,
  light:[12,26,75],temp:[-18,4,17,30,37,45],rh:[26,45],moist:[.28,.5,1,1.2],tds:[90,200],soil:{peat:1,sphag:1,min:.8,nep:.75,pot:0},
  leaf:15,mature:36,life:320,max:8,years:4.5,dorm:'cold',flower:{m:[4],size:.6,days:26,self:'hand'},germ:28,strat:40,digest:24,cap:14,S:1.05,low:.42,lure:.28,
  care:['Full sun and a wet tray.','Water from above now and then: unlike its cousins it has no lid and drowns its prey in rainwater.','Cold winter rest. It keeps its leaves and turns deep purple.'],
  note:'A living pond: mosquito and midge larvae live in its water and help break down the prey.'},
darlingtonia:{n:'Cobra lily',short:'Cobra lily',sci:'Darlingtonia californica',from:'Cold mountain seeps in Oregon and northern California',trap:'pit',place:'bench',price:30,hard:4,
  light:[12,23,55],temp:[-12,3,13,24,30,37],rh:[34,52],moist:[.34,.55,1,1.2],tds:[60,140],soil:{sphag:1,peat:.8,min:.85,nep:.85,pot:0},
  leaf:17,mature:44,life:300,max:8,years:6.5,dorm:'cold',flower:{m:[3,4],size:.7,days:26,self:'hand'},germ:30,strat:45,digest:26,cap:16,S:.62,low:1.02,lure:.22,coolRoots:24,
  care:['The leaves take sun. The roots must stay cold, under about 24 °C.','On hot days, pour cold water through the pot.','Pure water only.','Cold winter rest like a flytrap.','The cool cabinet makes summer far easier.'],
  note:'Insects crawl up inside, then exhaust themselves flying at the clear windows in the hood instead of the hidden exit below.'},
cephalotus:{n:'Albany pitcher plant',short:'Albany pitcher',sci:'Cephalotus follicularis',from:'Coastal swamps near Albany, Western Australia',trap:'pit',place:'bench',price:40,hard:3,
  light:[8,20,50],temp:[-3,5,14,25,32,38],rh:[38,55],moist:[.18,.34,.80,.92],tds:[100,240],soil:{min:1,nep:.92,peat:.7,sphag:.75,pot:0},
  leaf:15,mature:40,life:270,max:12,years:4,dorm:null,flower:{m:[5,6],size:.8,days:40,self:'hand'},germ:50,strat:45,digest:18,cap:4,S:1,low:.15,lure:.14,phyll:1,
  care:['Bright light turns the pitchers maroon. In shade they stay green.','Airy, gritty mix, damp but never swampy.','Cool nights help.','It hates root disturbance and can collapse weeks after a rough repot.','Leaf cuttings work, slowly.'],
  note:'Makes flat ordinary leaves in the cool months and pitchers in the warm ones. The pitchers are only as big as a thumb.'},
heliamphora:{n:'Sun pitcher',short:'Sun pitcher',sci:'Heliamphora minor',from:'Rain-soaked summits of Auyán-tepui, Venezuela',trap:'pit',place:'bench',price:45,hard:4,
  light:[10,20,48],temp:[2,6,13,23,28,34],rh:[58,74],moist:[.32,.48,.90,.98],tds:[60,140],soil:{sphag:1,nep:.95,min:.7,peat:.6,pot:0},
  leaf:17,mature:42,life:300,max:9,years:5,dorm:null,flower:{m:[0,1,2,10,11],size:.8,days:38,self:'buzz'},germ:40,strat:0,digest:28,cap:6,S:.85,low:.62,lure:.10,
  care:['Strong light, cool air and very high humidity, all at once: use the cool cabinet.','Above about 28 °C it suffers.','Pour pure water over the top so it overflows the pitchers.','Very sensitive to minerals.','Its pollen only falls out when shaken at a bee’s buzz.'],
  note:'The red spoon at the top drips nectar over the slippery funnel below.'},
utricularia:{n:'Rabbit-ear bladderwort',short:'Bladderwort',sci:'Utricularia sandersonii',from:'Wet rock faces in South Africa',trap:'suction',place:'bench',price:9,hard:1,
  light:[4,11,34],temp:[1,8,16,28,34,41],rh:[36,52],moist:[.5,.68,1,1.3],tds:[110,280],soil:{peat:1,sphag:.8,min:.8,nep:.6,pot:.02},
  leaf:1,mature:8,life:60,max:1,years:.45,dorm:null,flower:{m:[0,1,2,3,4,5,6,7,8,9,10,11],size:.45,days:30,self:'auto'},germ:20,strat:0,digest:1,cap:99,S:.62,low:0,lure:0,
  care:['Keep it soaking wet, with water up to near the soil surface.','Its traps are underground and about a millimetre wide, so it feeds itself on tiny swimming creatures.','Bright shade or soft sun keeps it flowering all year.','Pull off a plug and drop it in a new pot to make another.'],
  note:'A bladder trap fires in under a millisecond, one of the fastest movements in any plant.'}
};
const ORDER=['ventrata','dionaea','capensis','spatulata','ping','flava','leucophylla','purpurea','darlingtonia','cephalotus','heliamphora','utricularia'];

const SOILS={
nep:{n:'Sphagnum and perlite',d:'Half long-fibre sphagnum, half perlite. Airy and fast-draining. For Nepenthes.',cost:4,hold:.50,tds:12,age:800,c:'moss'},
peat:{n:'Peat and perlite',d:'Two parts peat moss, one part perlite. Sour and poor. For bog plants.',cost:3,hold:.62,tds:15,age:730,c:'peat'},
sphag:{n:'Long-fibre sphagnum',d:'Pure dried moss. Holds lots of water and stays airy.',cost:5,hold:.74,tds:10,age:600,c:'sphag'},
min:{n:'Gritty mix',d:'Peat, perlite, sand and pumice. For butterworts and Albany pitchers.',cost:4,hold:.40,tds:20,age:1000,c:'grit'},
pot:{n:'Houseplant potting soil',d:'Full of fertiliser and lime. Kills carnivorous plants.',cost:2,hold:.55,tds:1500,age:365,c:'loam',feed:9}
};
const WATERS={
rain:{n:'Rainwater',tds:8,d:'From the water butt, which fills when it rains. About 8 ppm.'},
dist:{n:'Distilled water',tds:0,d:'Pure, 0 ppm. Bought in jugs from the shop.'},
tap:{n:'Tap water',tds:270,d:'Hard water, about 270 ppm of minerals.'},
fert:{n:'Water with plant food',tds:1100,d:'Houseplant fertiliser, about 1100 ppm.'}
};
/* len in cm, n = nitrogen, dead food doesn't struggle */
const PREY={
fruitfly:{n:'Fruit fly',len:.28,food:.05,live:1,cost:0},
gnat:{n:'Fungus gnat',len:.30,food:.04,live:1,cost:0},
ant:{n:'Ant',len:.45,food:.07,live:1,cost:0},
fly:{n:'House fly',len:.72,food:.20,live:1,cost:.2},
moth:{n:'Small moth',len:1.1,food:.22,live:1,cost:.3},
cricket:{n:'Cricket',len:1.7,food:.45,live:1,cost:.4},
worm:{n:'Dried bloodworms',len:.9,food:.22,live:0,cost:.1},
pellet:{n:'Betta fish pellet',len:.18,food:.12,live:0,cost:.1},
ham:{n:'Bit of ham',len:.9,food:.12,live:0,cost:0,bad:1}
};
const POTS={p9:{n:'9 cm pot',r:4.5,h:8.5,cost:1},p12:{n:'12 cm pot',r:6,h:11,cost:2},p17:{n:'17 cm pot',r:8.5,h:15,cost:3},b20:{n:'20 cm hanging basket',r:10,h:12,cost:5}};
