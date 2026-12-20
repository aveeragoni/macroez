'use strict';
/* Bogkeeper: the simulation. Time is in days. Nothing here draws anything. */
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
/* typical highs and lows for Wilmington, North Carolina, home of the Venus flytrap (about, C) */
/* where the greenhouse stands: monthly average highs and lows (°C), latitude, how much the weather swings, extra cloud by month, and humidity */
const CLIM={
  carolina:{n:'Carolina coast',at:'Wilmington, North Carolina',lat:34.2,hi:[13.5,15,18.7,23,26.8,30,32,31.2,28.7,24,19,15],lo:[2,3,6.3,10.8,15.6,20.2,22.6,22,19,12.6,7,3.5],va:1,cb:0,rh:0,
    d:'Hot, humid summers and short, mild winters. Venus flytraps grow wild nearby.'},
  maritime:{n:'Mild and damp',at:'London, England',lat:51.5,hi:[8.4,9,11.7,14.9,18.3,21.4,23.7,23.2,20.2,15.7,11.6,8.9],lo:[2.3,2.1,3.6,5.3,8.2,11.2,13.6,13.4,11.1,8.3,5,2.8],va:.7,cb:[.12,.1,.06,.02,0,-.02,-.04,-.02,.02,.08,.12,.14],rh:.03,
    d:'Cool summers, grey winters and light frosts. Short winter days, so the warm house needs its lights.'},
  continental:{n:'Hard winters',at:'Minneapolis, Minnesota',lat:45,hi:[-4.7,-2,5.2,13.3,20.3,25.7,28.3,26.9,22.2,14.5,5.4,-2.3],lo:[-13.2,-10.9,-4,2.6,9.1,14.8,17.7,16.4,11.4,4.5,-2.6,-9.8],va:1.3,cb:0,rh:-.04,
    d:'Warm summers and long winters far below freezing. Purple pitcher plants grow wild in the bogs up north.'},
  med:{n:'Dry summers',at:'Los Angeles, California',lat:34.1,hi:[20.1,20.3,21.2,22.6,23.6,25.6,28.6,29.2,28.7,26.1,22.8,19.7],lo:[9.2,10.1,11.2,12.6,14.5,16.3,18.3,18.7,17.8,15.2,11.3,8.8],va:.6,cb:[.04,.04,0,-.1,-.18,-.24,-.32,-.32,-.24,-.12,-.02,.04],rh:-.1,
    d:'Sunny, with dry summers and hardly any frost. Winters are too mild to give flytraps and trumpets a proper rest.'},
  tropical:{n:'Tropical',at:'Singapore',lat:1.35,hi:[30.6,31.8,32.3,32.5,32,31.5,31,31,31,31.5,30.9,30.3],lo:[23.6,24,24.3,24.8,25.2,25.3,25,24.9,24.7,24.6,24.1,23.7],va:.3,cb:[.2,.12,.1,.1,.1,.08,.08,.08,.1,.12,.18,.22],rh:.06,
    d:'Hot and humid every day of the year, and lowland Nepenthes grow wild. There is no winter, so plants that need one never get it.'}};
const clim=()=>CLIM[W&&W.clim]||CLIM.carolina,lat=()=>clim().lat*DEG;

const SPOTS=(()=>{const a=[];
  for(let r=0;r<2;r++)for(let i=0;i<6;i++)a.push({id:'c'+r+i,z:'cold',x:-166+i*30,y:81.6,zz:r?-2:-27});
  for(let r=0;r<2;r++)for(let i=0;i<5;i++)a.push({id:'w'+r+i,z:'warm',x:37+i*28,y:81.6,zz:r?-1:-27});
  for(let i=0;i<3;i++)a.push({id:'h'+i,z:'warm',hook:1,hole:1,x:44+i*44,y:150,zz:-6});
  for(let i=0;i<2;i++)a.push({id:'h'+(3+i),z:'warm',hook:1,hole:1,x:66+i*44,y:146,zz:-36});
  for(let i=0;i<4;i++)a.push({id:'k'+i,z:'cabinet',x:187+(i%2)*29,y:82.6,zz:i<2?-25:-3});
  for(let i=0;i<4;i++)a.push({id:'u'+i,z:'cold',loft:1,x:-92+i*24,y:246,zz:221});        // the bench up on the gallery
  return a})();
const SPOT=Object.fromEntries(SPOTS.map(s=>[s.id,s]));
/* the community glasshouse (online): four raised beds and a rail of hooks, shared by every player. Kept out of SPOTS, so nothing at home
   ever lands there by itself. The cool beds are on the left, the warm ones on the right */
const CGSPOTS=(()=>{const a=[];let n=0;
  for(const[x0,z0]of[[-640,140],[-640,-340],[120,140],[120,-340]])for(const zz of[z0+50,z0+150])for(let i=0;i<6;i++){const x=x0+50+i*84;a.push({id:'m'+String(n++).padStart(2,'0'),z:x<0?'cold':'warm',cg:1,wild:1,bed:1,x,y:35,zz})}
  let k=0;for(const x of[-500,-260,260,500])for(const zz of[-110,110])a.push({id:'mh'+k++,z:'warm',cg:1,hook:1,x,y:150,zz});
  for(const s of a)SPOT[s.id]=s;return a})();
/* a vine stops getting longer when it has run as far as it can where it stands (on a trip or in the community glasshouse: two metres) */
function vineLen(p){const s=SPOT[p.spot],h=s&&typeof vineRun==='function'&&houseOf(s);if(!h)return 190;const q=s.hook||p.size<.3?s:{...s,y:s.y+LIFT},soil=POTS[p.pot].h-.62;return vineMax(p.id*7+3,s.hole?GH.roofY(s.zz)-s.y-soil:0,s.hole?null:vineRun(q,soil,p.id*7+3))}
const ZNAME={cold:'Cold house',warm:'Warm house',cabinet:'Cool cabinet',out:'Outside'};

let W=null;                                  // the whole world: this object is what gets saved
const Ev={list:[],on(f){this.list.push(f)},fire(k,d){for(const f of this.list)f(k,d)}};

function newWorld(sandbox,seeds,o){
  const y=new Date().getFullYear();
  W={v:1,t:0,y0:y,d0:109.395,seed:Math.random()*1e6|0,id:1,money:sandbox?9999:60,sandbox:!!sandbox,plants:[],seeds:[],log:[],goals:{},stats:{caught:0,fed:0,pitchers:0,died:0,sold:0},
    set:{warm:{min:18,rh:65,shade:.45},cold:{min:-3,shade:0},cabinet:{day:21,night:12,rh:82,ppfd:380,hours:13,fan:1}},known:{}};W.clim=o&&CLIM[o.clim]?o.clim:'carolina';if(Ev.fix)Ev.fix();if(o&&o.real){W.real=1;W.money=REAL_CASH;W.speed=1;W.stock={dist:0,butt:0,soil:{},pots:{}};say(null,'You start with an empty greenhouse and $'+REAL_CASH+'. Everything else is up to you.');return W}const K=o&&o.kind&&(SPECIES[o.kind]||FORMS[o.kind])?o.kind:null;
  if(K){if(seeds){W.seedStart=1;W.money=75;starterSeed(K)}else starterPlant(K)}
  else if(seeds){W.seedStart=1;W.money=75;for(const[sp,n,x,spot]of[['ventrata',20,{m:'alata',d:'ventricosa'},'w10'],['dionaea',15,null,'w11'],['capensis',30,null,'w12']]){addSeed(sp,n,undefined,x||undefined);const q=W.seeds[W.seeds.length-1],p=sow(q,spot);if(sp==='ventrata'){p.soil='sphag'}}W.log.length=0;for(const k of['snap','pit','lapse'])(W.tut=W.tut||{})[k]=1}
  else{const v=addPlant('ventrata','h0',.66,{soil:'nep',pot:'b20',leaves:9});v.male=true;
  addPlant('dionaea','c12',.72,{soil:'peat',pot:'p9',leaves:7});
  addPlant('capensis','w11',.62,{soil:'peat',pot:'p9',leaves:9})}
  if(sandbox){addPlant('flava','c01',.9,{soil:'peat',pot:'p17',leaves:5});addPlant('leucophylla','c03',.9,{soil:'peat',pot:'p17',leaves:5});addPlant('purpurea','c13',.85,{soil:'peat',pot:'p12',leaves:6});addPlant('darlingtonia','k0',.8,{soil:'sphag',pot:'p12',leaves:6});
    addPlant('cephalotus','k2',.85,{soil:'min',pot:'p9',leaves:8});addPlant('heliamphora','k3',.85,{soil:'sphag',pot:'p9',leaves:7});addPlant('spatulata','w12',.9,{soil:'peat',pot:'p9',leaves:13});addPlant('ping','w13',.85,{soil:'min',pot:'p9',leaves:7});addPlant('utricularia','w14',.85,{soil:'peat',pot:'p9'});const v2=addPlant('ventrata','h2',.95,{soil:'nep',pot:'b20',leaves:9});v2.male=false;v2.stems=2;addPlant('ventrata','h1',.9,{f:'bloody',soil:'nep',pot:'b20',leaves:9});addPlant('dionaea','c14',.85,{f:'akai',soil:'peat',pot:'p9',leaves:8});addPlant('flava','c05',.9,{f:'rubricorpora',soil:'peat',pot:'p17',leaves:5});addPlant('cephalotus','k1',.85,{f:'eden',soil:'min',pot:'p9',leaves:8})}
  say(null,K?(seeds?'You start with an empty greenhouse and a pot of fresh seed.':'You start with one plant: '+pname(W.plants[0])+'.'):seeds?'You start with an empty greenhouse and three pots of fresh seed.':'You take over the greenhouse. The Ventrata hangs in the warm half.');
  return W;
}
/* the one plant you start with. Nepenthes go straight up in a hanging basket */
function starterPlant(K){const{sp,f}=kind(K),s=SP({sp,f}),hook=s.place==='hook',z=['heliamphora','cephalotus','darlingtonia'].includes(sp)?'cabinet':s.dorm==='cold'?'cold':'warm',
  spot=hook?'h0':{cabinet:'k0',cold:'c12',warm:'w11'}[z],soil=sp==='ventrata'?'nep':Object.entries(s.soil).sort((a,b)=>b[1]-a[1])[0][0],g=GEO({f}).pot,
  p=addPlant(sp,spot,sp==='ventrata'?.4:.36,{f,soil,pot:hook?'b20':g||s.pot||((sp==='flava'||sp==='leucophylla')?'p17':sp==='purpurea'||sp==='darlingtonia'?'p12':'p9'),leaves:Math.round(Math.min(s.max,9)*.65)});p.male=sp==='ventrata'&&!f?true:Math.random()<.5;return p}
/* or a pot of its seed, already chilled if it needs cold first */
function starterSeed(K){const{sp,f}=kind(K),s=SP({sp,f}),x=sp==='ventrata'&&!f?{m:'alata',d:'ventricosa'}:undefined;addSeed(sp,20,x?undefined:f,x);const q=W.seeds[W.seeds.length-1];q.cold=Math.max(q.cold||0,s.strat||0);
  const p=sow(q,sp==='ventrata'?'w10':'w11');if(sp==='ventrata')p.soil='sphag';W.log.length=0;W.tut=W.tut||{};for(const k of['snap','pit','lapse'])W.tut[k]=1;return p}
const starterSeedOk=K=>{const{sp,f}=kind(K);return f?!!FORMS[f].seed:true};
const doy=(t=W.t)=>((W.d0+t)%365+365)%365;
const hourOf=(t=W.t)=>(((W.d0+t)%1)+1)%1*24;
function dateOf(t=W.t){let d=Math.floor(doy(t)),m=0;const L=[31,28,31,30,31,30,31,31,30,31,30,31];while(d>=L[m]){d-=L[m];m++}return{m,d:d+1,y:W.y0+Math.floor((W.d0+t)/365)}}
const monthly=(a,d)=>{const x=d/30.417-.5,i=Math.floor(x),f=x-i;return lerp(a[(i+12)%12],a[(i+13)%12],f*f*(3-2*f))};
function solar(d,h,LAT=lat()){const de=-23.44*DEG*Math.cos(TAU*(d+10)/365),H=(h-12.2)*15*DEG,s=Math.sin(LAT)*Math.sin(de)+Math.cos(LAT)*Math.cos(de)*Math.cos(H),el=Math.asin(clamp(s,-1,1));
  const az=Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(LAT)-Math.tan(de)*Math.cos(LAT));return{el:el/DEG,az:az/DEG,s}}     // az 0 = south, + = west
const dayLen=(d,LAT=lat())=>{const de=-23.44*DEG*Math.cos(TAU*(d+10)/365);return 24/PI*Math.acos(clamp(-Math.tan(LAT)*Math.tan(de),-1,1))};
function weather(t=W.t,C=clim()){
  const D=W.d0+t,d=doy(t),h=hourOf(t),s=(W.seed+(C.sd||0))%997,cb=typeof C.cb==='number'?C.cb:monthly(C.cb,d);
  const an=(noise1(D/5.3,s)*.65+noise1(D/2.1,s+1)*.35)*(6.2-2.6*Math.sin(PI*clamp((d-100)/180)))*C.va,cl=clamp(.36+cb+.62*noise1(D/1.7,s+2)+.28*noise1(D*3.1,s+3));
  const hi=monthly(C.hi,d)+an-cl*2.4,lo=monthly(C.lo,d)+an+cl*1.4,k=h<6?(h+9)/15:h<15?(h-6)/9:(h-15)/15;
  const T=h>=6&&h<15?lerp(lo,hi,.5-.5*Math.cos(PI*k)):lerp(hi,lo,.5-.5*Math.cos(PI*k)),rain=clamp((cl-.74)/.26)*smooth(-.2,.5,noise1(D*5,s+5)+.35);
  const so=solar(d,h,C.lat*DEG),ppfd=so.s>0?2050*Math.pow(so.s,1.12)*(1-.78*cl*cl):0;
  return{T,hi,lo,cloud:cl,rain,rh:clamp(.93+C.rh-(T-lo)*.032+cl*.08,.3,.99)*100,el:so.el,az:so.az,ppfd};
}
const satV=T=>.611*Math.exp(17.3*T/(T+237.3));
/* warming air dries it: same water vapour, more room for it. Wet benches add a little back */
const indoorRH=(w,T)=>w.rh*satV(w.T)/satV(T)+11;
/* conditions in each part of the greenhouse */
function zoneEnv(z,w=weather(),h=hourOf()){
  if(HZ[z])return Homes.env(z,h);
  if(z==='out'||z==='wild')return{T:w.T,rh:w.rh,ppfd:w.ppfd,air:1};
  const S=W.set[z],sun=w.ppfd/2000;
  if(z==='cold'){let T=w.T+5.5*sun*(1-S.shade*.6);if(T>27)T=lerp(T,Math.max(27,w.T+1.5),.75);T=Math.max(T,w.T+1.2,S.min);return{T,rh:clamp(indoorRH(w,T)-sun*4,26,97),ppfd:w.ppfd*.80*(1-S.shade),air:1}}
  if(z==='warm'){let T=w.T+7*sun*(1-S.shade*.7);if(T>29)T=lerp(T,Math.max(29,w.T+1),.7);T=Math.max(T,h>7&&h<20?S.min+3.5:S.min);return{T,rh:clamp(Math.max(S.rh-3*sun,indoorRH(w,T)-sun*4),20,95),ppfd:w.ppfd*.80*(1-S.shade),air:.8}}
  const on=h>=6&&h<6+S.hours;let T=on?S.day:S.night;T=Math.max(T,w.T-16);return{T,rh:S.rh,ppfd:(on?S.ppfd:0)+w.ppfd*.06,air:S.fan?.8:.12};
}

/* ---------- plants ---------- */
function potOf(p){return POTS[p.pot]}
const capML=p=>PI*potOf(p).r**2*potOf(p).h*.82*(potOf(p).aq?1.05:SOILS[p.soil].hold);
const trayMax=p=>SPOT[p.spot]&&SPOT[p.spot].hook||POTS[p.pot].aq?0:PI*(potOf(p).r*1.35)**2*3.0*.55;          // ml a saucer holds around the pot
const trayMM=p=>p.tray/Math.max(1,PI*(potOf(p).r*1.35)**2*.55)*10;
const ppm=p=>p.salt/Math.max(.02,p.wet*capML(p)/1000);
function addPlant(sp,spot,size,o={}){
  const s=SP({sp,f:o.f}),p={id:W.id++,sp,f:o.f||undefined,spot,name:'',born:W.t-(size>.15?s.years*365*size:0),size,crowns:1,soil:o.soil||'peat',pot:o.pot||s.pot||(s.place==='hook'?'b20':'p9'),soilAge:30,wet:.86,tray:0,salt:0,h:.92,n:.45,e:.7,dli:s.light[1]*.9,T7:20,Tn:14,rh7:65,root:20,dorm:0,chill:0,sinceChill:60,st:{},pest:0,mould:0,mist:0,shock:0,acc:.4,fl:0,flYear:-1,organs:[],az:Math.random()*6,stage:'plant',vig:1,stemH:0,stems:1,dry:0,hist:[]};
  p.salt=SOILS[p.soil].tds*capML(p)*p.wet/1000;if(s.moist[3]>1&&!(SPOT[spot]||{}).hook)p.tray=trayMax(p)*.55;else p.wet=.66;if(s.aq)p.wet=.96;if(s.bugs&&size>.15)p.bugs=1;
  if(s.dorm==='cold'){p.chill=0;p.sinceChill=45}
  const same=W.plants.filter(q=>q.sp===sp&&(q.f||'')===(p.f||''));if(same.length)p.num=1+Math.max(1,...same.map(q=>q.num||1));
  W.plants.push(p);
  const n=o.leaves||0;
  if(sp==='utricularia'){if(size>.1)for(let i=0;i<Math.round(size*5);i++)flowerStalk(p,.9+Math.random()*.1,Math.random()*.9)}
  else for(let i=0;i<n;i++){const k=(n-1-i)/Math.max(1,n-1),g=newOrgan(p,(s.phyll&&i%3===0)?'phyll':'leaf');g.age=s.mature*1.05+k*s.life*.62;g.g=1;g.red=.7+Math.random()*.2;g.leg=.04;
    if(sp==='ventrata'){const a=k*.9;g.pg=1;g.page=s.pit+a*s.pitLife*.8;g.pr=clamp(a*1.1);g.fill=.5;if(i===0)g.pdead=1,g.nop=true;if(i===n-1){g.g=.55;g.age=13;g.pg=0;g.page=0;g.red=.12;g.fill=0}if(i===n-2){g.pg=.62;g.page=0;g.pr=0;g.fill=0;g.red=.3}g.hgt=p.stemH;p.stemH+=.6*size;}
    else if(i===n-1){g.g=.5;g.age=s.mature*.5;g.red=.15}
    if(i<n-2&&s.trap==='pit'&&Math.random()<.5&&g.pg!==0)g.prey.push({k:'fly',d:Math.random()*.8,s:.5,q:0,b:0})}
  return p;
}
function newOrgan(p,k){
  const s=SP(p),i=p.cnt=(p.cnt||0)+1,g={id:W.id++,k,seed:(Math.random()*1e6)|0,born:W.t,age:0,g:.02,S:clamp(p.size,.05,1.25)*s.S*(.93+Math.random()*.12)*(.72+.28*p.vig),az:p.az+i*2.39996,p:1.25,life:s.life*(.85+Math.random()*.3),dead:0,red:.06,leg:0,win:0,dew:.9,cl:0,prey:[],uses:0,cr:i%Math.max(1,Math.round(p.crowns)),pg:0,page:0,pdead:0,pr:0,fill:.5,droop:0};
  if(k==='leaf'){if(p.dorm>.35&&s.dorm){g.win=1;g.S*=.85}if(p.sp==='ventrata'){g.hgt=p.stemH;p.stemH=Math.max(p.stemH,Math.min(vineLen(p),p.stemH+(p.size>1.02?3.4:.7)*p.size*Math.min(1,p.vig)))}}
  p.organs.push(g);return g;
}
function flowerStalk(p,g=.02,fl=0){const o=newOrgan(p,'scape');if(p.sp!=='utricularia')o.az=PI/2+(Math.random()-.5)*1.1;o.g=g;o.fl=fl;o.fade=0;o.pod=0;o.pol=SP(p).flower.self==='auto';o.p=1.5;o.life=1e9;o.S=clamp(p.size,.3,1.15)*SP(p).S/(p.sp==='utricularia'?.62:1)*(.9+Math.random()*.2);if(p.sp==='utricularia'){const r=potOf(p).r*.75*Math.sqrt(Math.random())*clamp(p.size*1.2),a=Math.random()*TAU;o.ox=Math.cos(a)*r;o.oz=Math.sin(a)*r}return o}
function say(p,m,kind='note'){W.log.unshift({t:W.t,id:p?p.id:0,m,kind});if(W.log.length>160)W.log.length=160;Ev.fire('log',{p,m,kind})}
const pname=p=>p.name||(p.glass>0?'Glass ':'')+SP(p).short+(p.num?' '+p.num:'')+(p.stage==='cut'?' cutting':p.stage==='seed'?' seeds':'');
const EARN=.65;                                        // what everything you can earn is worth, next to the prices in the shop
const payX=()=>EARN*(W&&W.real?REAL_PAY:1);            // Real life mode pays double
const earn=n=>Math.max(1,Math.round(n*payX()));
function goal(k){if(!W.goals[k]){W.goals[k]=W.t+.001;const g=GOALS.find(x=>x[0]===k);if(g){const a=earn(g[3]);W.money+=a;say(null,'Goal reached: '+g[1]+'. +$'+a,'good');Ev.fire('goal',g)}}}
const GOALS=[
['water','Give a plant the right water','Rain or distilled water on any plant',5],['catch','First catch','A plant of yours traps an insect',8],['pitcher','A new Ventrata pitcher','Grow a pitcher from leaf tip to open lid',15],
['digest','Dinner is done','A trap finishes digesting its prey',10],['red','Sun-kissed','Grow a Ventrata pitcher with a fully red rim',12],['flower','In bloom','Any plant opens a flower',12],['pollen','Busy as a bee','Pollinate a flower by hand',12],
['seed','Seed keeper','Harvest ripe seed',12],['sprout','From nothing','Germinate a seedling',18],['cutting','Two from one','Root a cutting',18],['divide','Split the clump','Divide a plant while repotting',15],['winter','Through the winter','Bring a cold-resting plant back to growth in spring',30],
['cobra','Cold feet','Keep a cobra lily healthy through July',30],['vine','Climber','Grow a Ventrata vine over 30 cm tall',25],['six','Half a dozen','Own six different species',20],['net','Good with a net','Catch five insects yourself',8],['cross','Matchmaker','Cross two different plants',20],['hybrid','Plant breeder','Raise and name your own hybrid',40],['letters','Good neighbour','Answer five letters',30],['ribbon','Best in show','Win a blue ribbon',40],['ten','Ten kinds','Grow ten different kinds over time',40],['more','Twenty-five kinds','Grow 25 different kinds over time',120],['every','The whole shelf','Grow every kind the shop sells',400],['forms','Variety show','Own five named forms at once',40],['all','Complete collection','Own all twelve species at once',100]];

/* ---------- one step of time ---------- */
function stepWorld(dt){
  const help=!W.real&&(Ev.helper||(W.speed>=86400&&W.set.help!==false));
  const n=Math.max(1,Math.ceil(dt/(1/36)));const h=dt/n;
  for(let i=0;i<n;i++){W.t+=h;const w=weather(),hr=hourOf();if(w.rain>.02&&W.stock)W.stock.butt=Math.min(BUTT,W.stock.butt+w.rain*h*160);const E={cold:zoneEnv('cold',w,hr),warm:zoneEnv('warm',w,hr),cabinet:zoneEnv('cabinet',w,hr),out:zoneEnv('out',w,hr)};for(const p of W.plants)if(p.spot!=='gone'){const sz=(SPOT[p.spot]||{}).z||'warm',hz=HZ[sz],rn=hz&&hz.home?Homes.weather(hz.home).rain:w.rain;if((SPOT[p.spot]||{}).pool)p.wet=1;if((sz==='out'||hz&&hz.out)&&rn>.05)p.wet=Math.min(1.02,p.wet+rn*h*2.6);stepPlant(p,h,gearEnv(p,E[sz]||(E[sz]=zoneEnv(sz,w,hr)),hr),w);if(W.set.auto&&!W.real||help)autoWater(p);if(help&&p.stage==='plant'){if(p.pest>.14){p.pest=0;p.seenPest=0}if(p.organs.length>8)for(let k=p.organs.length-1;k>=0;k--){const o=p.organs[k];if(o.dead>=1&&o.k!=='scape'){p.organs.splice(k,1);break}}}}for(const s of W.seeds)if(s.fridge)s.cold=(s.cold||0)+h}
  W.plants=W.plants.filter(p=>p.spot!=='gone');
  if(Math.floor(W.t)!==W.lastDay){W.lastDay=Math.floor(W.t);daily();if(Ev.daily)Ev.daily()}
}
function daily(){
  const sp=new Set(W.plants.filter(p=>p.stage==='plant'&&p.h>0).map(p=>p.sp));if(sp.size>=6)goal('six');if(sp.size>=12)goal('all');if(new Set(W.plants.filter(p=>p.f&&p.stage==='plant'&&p.h>0).map(p=>p.f)).size>=5)goal('forms');
  for(const p of W.plants){
    if(p.h<=0)continue;
    if(SP(p).bugs&&!p.bugs&&p.stage==='plant'&&Math.random()<.04&&W.plants.some(q=>q!==p&&q.bugs&&SPOT[q.spot]&&SPOT[p.spot]&&SPOT[q.spot].z===SPOT[p.spot].z)){p.bugs=1;say(p,'Assassin bugs have walked over to '+pname(p)+' from a neighbour. Now it can feed again.','good')}
    if(p.sp==='darlingtonia'&&dateOf().m===7&&p.h>.6&&W.t>40)goal('cobra');if(p.sp==='ventrata'&&!trueF(p)&&p.stemH>30)goal('vine');
    p.hist.push([+W.t.toFixed(1),+p.h.toFixed(2),+p.wet.toFixed(2),Math.round(ppm(p))]);if(p.hist.length>120)p.hist.shift();
    // pests arrive on the wind, mostly in spring
    if(p.stage==='plant'&&p.pest<=0&&Math.random()<.0016*(doy()>80&&doy()<200?2.2:.7)*(SPOT[p.spot].z==='cabinet'?.3:1)&&p.sp!=='utricularia'){p.pest=.04}
  }
}
function tempF(T,c){return T<=c[1]?0:T<c[2]?(T-c[1])/(c[2]-c[1]):T<=c[3]?1:T<c[4]?1-.75*(T-c[3])/(c[4]-c[3]):clamp(.25-(T-c[4])*.1)}
function stepPlant(p,dt,E,w){
  const s=SP(p),P=potOf(p),cap=capML(p),so=SOILS[p.soil],ema=(k,v,tau)=>p[k]+=(v-p[k])*(1-Math.exp(-dt/tau));
  /* water: evaporation, the tray soaking in, minerals left behind */
  const vpd=.611*Math.exp(17.3*E.T/(E.T+237.3))*(1-Math.min(99,E.rh+p.mist*25)/100),area=PI*P.r*P.r,gone=p.h<=0?0:Math.min(1.5,p.size);
  let et=area*(.035+.22*clamp(vpd,0,3)*(.45+.55*Math.min(1,E.ppfd/900)))*(.55+.75*gone)*dt*(p.wet<.35?p.wet/.35:1)*(p.pc==='terra'?1.4:1)*(p.dress==='moss'?.84:p.dress==='pebble'?.92:1);
  if(p.pc==='terra')p.salt+=cap/1000*dt*.9*Math.max(.15,1-p.soilAge/200);   // unglazed clay wicks water out through its walls, and new clay can give up minerals
  if(p.tray>0){const tppm=p.tsalt||0,ev=Math.min(p.tray,area*.06*clamp(vpd,.05,3)*dt);p.tray-=ev;const wick=Math.min(p.tray,(1-p.wet)*cap*Math.min(1,dt*9)+et);const ms=p.tray>0?(p.trs||0)*wick/(p.tray+ev):0;p.tray-=wick;p.trs=Math.max(0,(p.trs||0)-ms);p.salt+=ms;p.wet+=wick/cap;}
  p.wet=clamp(p.wet-et/cap,0,1);
  if(so.feed)p.salt+=so.feed*cap/1000*dt*8;
  p.mist=Math.max(0,p.mist-dt*14);if(p.wash)p.wash=Math.max(0,p.wash-dt*.6);p.soilAge+=dt;const rot=p.tray>0&&p.wet>.9;
  ema('T7',E.T,5);ema('rh7',E.rh+p.mist*18,2.2);ema('dli',E.ppfd*.0864,3.2);ema('root',E.T+(w?0:0),.16);
  if(p.stage==='dead'){wither(p,dt);return}
  if(p.stage==='seed')return stepSeed(p,dt,s,E);
  if(p.stage==='cut')return stepCut(p,dt,s,E);
  /* winter rest */
  const day=Math.max(dayLen(doy(),E.lat===undefined?lat():E.lat),E.day||0);let dt2=0;   // grow lights make long days
  if(s.dorm==='cold')dt2=(day<11.3&&p.T7<(p.rest?18.5:14.5))||p.T7<8.5?1:0;else if(s.dorm==='dry')dt2=day<11.1?1:0;
  const was=p.dorm;p.dorm+=(dt2-p.dorm)*(1-Math.exp(-dt/14));
  if(s.dorm==='cold'){if(E.T<11)p.chill+=dt;p.sinceChill+=dt;if(p.rest===undefined)p.rest=p.dorm>.5?1:0;if(p.rest&&p.dorm<.35){p.rest=0;if(p.chill>=60){p.sinceChill=0;say(p,pname(p)+' wakes from its winter rest. New growth is on the way.','good');if(W.t>90)goal('winter')}else say(p,pname(p)+' starts growing, but its winter was too short or too warm.','warn');p.chill=0}
    if(!p.rest&&p.dorm>.6){p.rest=1;p.chill=Math.min(p.chill,25);say(p,pname(p)+' is going dormant. Leaves dying back now is normal.')}}
  /* stresses, each 0 to 1 */
  let T0=STT.get(p);if(!T0)STT.set(p,T0={});
  if((SPOT[p.spot]||0).cg){const m=s.moist;p.wet=Math.max(p.wet,(m[1]+m[2])/2*(p.dorm>.5&&s.dorm==='dry'?.45:1));p.n=Math.max(p.n,.55)}   // the glasshouse keeper waters and feeds
  const c=s.temp,Z=p.st,set=(k,v,tau=2)=>{const x=T0[k]=clamp(v);Z[k]=(Z[k]||0)+(x-(Z[k]||0))*(1-Math.exp(-dt/tau))};
  const salts=ppm(p),m=s.moist,win=p.dorm>.5&&s.dorm==='dry',cold=s.dorm==='cold'?lerp(0,0,p.dorm):0;
  set('dry',1-smooth(m[0]*.35,m[1]*.82,p.wet+(win?.22:0)),.8);
  set('wet',Math.max(0,m[3]<1.05?smooth(m[3]-.06,m[3]+.04,p.wet)*(rot?1:.45):0)+(win&&p.wet>.55?.5:0),9);
  set('salt',smooth(s.tds[0],s.tds[1]*1.6,salts),6);
  set('cold',smooth(c[1]+1,c[0],E.T+(s.dorm==='cold'?p.dorm*8:0)),.35);set('heat',Math.max(smooth(c[4]-1,c[5],E.T),s.coolRoots?smooth(s.coolRoots,s.coolRoots+8,p.root)*.9:0),.8);
  set('dim',1-smooth(s.light[0]*.35,s.light[0]*1.35,p.dli+(p.dorm*20)),8);set('burn',smooth(s.light[2]*.82,s.light[2]*1.25,p.dli)+p.shock*.5*smooth(20,40,p.dli),5);
  set('air',1-smooth(s.rh[0]-14,s.rh[1],p.rh7),3);set('soil',1-(so?SP(p).soil[p.soil]:1),20);set('old',smooth(so.age,so.age*1.9,p.soilAge)*.6,20);
  set('norest',s.dorm==='cold'?smooth(400,720,p.sinceChill):0,20);
  p.shock=Math.max(0,p.shock-dt/16);
  if(p.pest>0){p.pest=clamp(p.pest*Math.exp(dt*.075*(E.T>12?1:.1)),0,1);if(p.pest>.12&&!p.seenPest){p.seenPest=1;say(p,'Tiny green aphids are clustering on the new growth of '+pname(p)+'.','warn')}}else p.seenPest=0;
  set('pest',p.pest*1.1,2);
  const deadBits=p.organs.filter(o=>o.dead>.9).length/Math.max(4,p.organs.length),damp=smooth(80,94,p.rh7)*(1-E.air);
  p.mould=clamp(p.mould+dt*(deadBits*(.004+.11*damp)+(Z.wet||0)*.006-.012-.03*E.air*(deadBits<.1?1:.3)));set('mould',p.mould,2);
  /* sugar and nitrogen */
  const fL=clamp(Math.pow(p.dli/s.light[1],.75),0,1.08)*(1-.4*Z.burn),fT=tempF(p.T7,c),fW=clamp((p.wet-m[0]*.6)/(m[1]-m[0]*.6))*(1-.75*Z.wet)*(1-.85*Z.salt),fS=SP(p).soil[p.soil];
  p.e=clamp(p.e+dt*(.030*fL*fW*(.3+.7*fT)-.016*Math.pow(2,(p.T7-20)/10)*(1-.8*p.dorm)),0,1.2);
  const gr=p.gr=fL*(.15+.85*fT)*(fT>0?1:0)*fW*(.35+.65*fS)*(.30+.70*smooth(0,.5,p.e))*(.46+.54*smooth(0,.55,p.n))*(1-.97*p.dorm*(s.dorm==='dry'?.35:1))*(1-.6*p.shock)*(.3+.7*p.h)*(1-.5*Z.pest);
  p.n=clamp(p.n-dt*.0065*gr,0,1.4);if(s.selfFeed){p.n=clamp(p.n+dt*s.selfFeed*clamp((p.wet-.55)/.35)*(p.T7>12?1:.15)*(1-p.dorm),0,1.2);if(p.size>.4)goal('catch')}ema('vig',clamp(gr*1.15,.2,1.1),18);
  /* health */
  const bad=Z.dry*Z.dry*.22+Z.wet*Z.wet*.019+Z.salt*Z.salt*.045+Z.cold*Z.cold*(E.T<c[0]?3.5:.10)+Z.heat*Z.heat*(E.T>c[5]?2.5:.055)+Z.dim*.0075+Z.burn*.012+Z.soil*.010+Z.old*.003+Z.norest*.014+Z.pest*.020+Z.mould*.035+Z.air*.003;
  const was2=p.h;p.h=clamp(p.h+dt*(.030*(1-p.h)*(.35+gr)*(1-Math.min(1,bad*28))-bad),0,1);
  if(p.h<=.001){die(p);return}
  for(const[a,t]of[[.6,'is struggling'],[.3,'is dying']])if(was2>=a&&p.h<a){const b=causes(p)[0];say(p,pname(p)+' '+t+(b?': '+b.t.toLowerCase():'')+'.','warn')}
  /* size, crowns, new leaves */
  const ad=1.04;p.size+=dt*gr*(1.35/(s.years*365))*(1-Math.pow(p.size/(ad*1.12),6))*(.75+.5*clamp(p.n));p.size=clamp(p.size,.02,ad*1.1);
  if(p.size>.85&&gr>.4)p.crowns+=dt*gr/(p.sp==='ventrata'?420:p.sp==='darlingtonia'?260:300)*(p.crowns<5?1:0);
  if(p.sp==='utricularia'){stepCarpet(p,dt,gr);}
  else{
    p.acc+=dt*gr/s.leaf*(.8+.2*Math.min(3,p.crowns));
    const alive=p.organs.filter(o=>(o.k==='leaf'||o.k==='phyll')&&o.dead<.5).length,mx=s.max*Math.min(3,.6+.4*Math.round(p.crowns))*(.55+.45*clamp(p.size*1.4));
    if(p.acc>=1){p.acc=0;let k='leaf';const md=dateOf().m;if(p.sp==='cephalotus'&&p.T7<17&&Math.random()<.75)k='phyll';else if(p.sp==='cephalotus'&&Math.random()<.3)k='phyll';else if((p.sp==='flava'||p.sp==='leucophylla')&&md>=9&&Math.random()<.6)k='phyll';if(!s.season||s.season.includes(md))newOrgan(p,k);if(alive>=mx){const o=p.organs.find(o=>(o.k==='leaf'||o.k==='phyll')&&o.dead<=0&&!o.dying);if(o)o.dying=1}}
  }
  if(p.organs.length>60){const i=p.organs.findIndex(o=>o.dead>=1);if(i>=0)p.organs.splice(i,1)}
  let cat=0;for(const o of p.organs)cat+=stepOrgan(p,o,dt,s,gr,E)||0;
  p.organs=p.organs.filter(o=>!o.gone);
  wild(p,s,dt,E);stepFlower(p,s,dt,gr,E);
}
function die(p){p.h=0;p.stage='dead';p.pest=0;for(const o of p.organs){o.dying=1;o.dead=Math.max(o.dead,.75);o.pdead=1;o.dew=0;o.droop=Math.max(o.droop,.8)}W.stats.died++;const b=causes(p)[0];p.cause=b?b.t:'';say(p,pname(p)+' has died'+(b?'. Main cause: '+b.t.toLowerCase():'')+'.','bad');Ev.fire('died',p)}
function stepOrgan(p,o,dt,s,gr,E){
  const Z=p.st;o.age+=dt;
  const tur=clamp((Z.dry||0)*1.05+(Z.cold||0)*.5);o.droop+=(tur-o.droop)*(1-Math.exp(-dt/(tur>o.droop?.5:.35)));
  if(o.k==='scape')return 0;
  if(o.dead<=0&&!o.dying){
    if(o.g<1)o.g=Math.min(1,o.g+dt*Math.max(.02,gr)*1.12/s.mature);
    const rt=clamp(smooth(s.light[0]*.5,s.light[1]*1.15,p.dli)*(p.T7<14?1.12:1),.08,1);o.red+=(rt-o.red)*(1-Math.exp(-dt/(o.g<1?10:20)));
    if(o.g<.9)o.leg+=((1-smooth(s.light[0]*.7,s.light[1]*.85,p.dli))-o.leg)*(1-Math.exp(-dt/6));
    if(s.trap==='sticky'){const dw=(1-.9*smooth(.15,.75,Z.air||0))*(1-(Z.dry||0)*.95)*(1-.75*(Z.dim||0))*(1-.8*(p.wash||0));o.dew+=(clamp(dw)*smooth(.35,.95,o.g)-o.dew)*(1-Math.exp(-dt/.9))}
    const stress=Math.max(Z.dry||0,Z.salt||0,Z.cold||0,Z.heat||0);
    if(o.age>s.mature+o.life*(1-.55*stress)*(p.dorm>.6&&s.dorm&&!o.win?(p.sp==='purpurea'||p.sp==='darlingtonia'?.8:.12):1)||(o.g>=1&&Math.random()<dt*.16*stress*stress*stress))o.dying=1;
    if(o.win&&p.dorm<.15&&s.dorm&&o.age>30)o.dying=1;
  }
  if(o.dying&&o.dead<1)o.dead=Math.min(1,o.dead+dt/(s.trap==='snap'?9:p.sp==='ventrata'?40:s.trap==='pit'?22:8));
  if(o.dead>=.9)o.crk=Math.min(1,(o.crk||0)+dt/(DRYD(p)*1.3));if(o.pdead>=.95&&!o.nop)o.pcr=Math.min(1,(o.pcr||0)+dt/DRYD(p));
  if(p.sp==='ventrata')stepPitcher(p,o,dt,s,gr);
  const pr=o.prey;if(pr.length&&o.dead<.6)digest(p,o,dt,s,E);
  if(s.trap==='snap')stepSnap(p,o,dt,s);
  return 0;
}
/* Ventrata: the pitcher swells at the end of the tendril weeks after its leaf */
function stepPitcher(p,o,dt,s,gr){
  if(o.k!=='leaf'||o.nop)return;const Z=p.st;
  if(o.g>=.97&&o.pg<1&&!o.dying){
    const need=(Z.air||0)<.42&&p.dli>s.light[0]*1.1&&p.size>.10;
    if(need){const b=o.pg;o.pg=Math.min(1,o.pg+dt*Math.max(.02,gr)*1.12/s.pit);if(o.pg>=.66&&o.pg<POPEN)o.fill=Math.max(o.fill||0,.5*smooth(.66,POPEN,o.pg));if(b<POPEN&&o.pg>=POPEN){say(p,'The lid of a new '+pname(p)+' pitcher has popped open. It will grow a little more and colour up over the next few weeks.','good');W.stats.pitchers++;if(!trueF(p))goal('pitcher');Ev.fire('open',p);o.fill=.5;o.pr=0;o.page=0}}
    else{o.abort=(o.abort||0)+dt;if(o.abort>24){o.nop=o.pg<.35;if(!o.nop&&o.abort>40)o.pdead=Math.min(1,o.pdead+.2);if(o.nop)say(p,'A pitcher bud on '+pname(p)+' dried up. The air is too dry or the light too weak.','warn')}}
  }
  if(o.pg>=POPEN){o.page+=dt;o.pr=clamp(o.pr+dt/26*(.25+.75*o.red));if(o.pr>=.98&&o.red>.7&&!p.f)goal('red');
    const st=Math.max(Z.dry||0,Z.heat||0,Z.cold||0,(Z.air||0)*.6);if(!o.pdy&&(o.page>s.pitLife*(1.1-.5*st)||Math.random()<dt*.12*st*st))o.pdy=1}
  if((o.pdy||o.dying)&&o.pdead<1)o.pdead=Math.min(1,o.pdead+dt/18);
}
/* flytrap: 2 = sealed and digesting, 1 = shut loosely, 0 = open */
function stepSnap(p,o,dt,s){
  if(o.k!=='leaf'||o.g<.97)return;
  if(o.phase==='shut'){o.wait-=dt;o.sh=(o.sh||0)+dt;
    if(o.prey.length&&o.ap>=5&&o.sh>.03){o.phase='seal';say(p,'The trap has sealed shut. Digestion takes about a week.')}
    else if(o.wait<=0){o.phase='open';o.ap=0;if(o.prey.length){const q=o.prey[0];if(PREY[q.k].live&&Math.random()<.5)o.prey.length=0}}}
  const tg=o.phase==='seal'?(o.leak?1.15:2):o.phase==='shut'?1:0,tau=o.phase==='seal'?.45:.30;
  if(o.phase!=='shut'||o.cl<1)o.cl+=(tg-o.cl)*(1-Math.exp(-dt/tau));
}
function digest(p,o,dt,s,E){
  const rt=clamp(Math.pow(2,(E.T-24)/10),.12,1.6)*(.35+.65*p.h);
  if(s.trap==='snap'){if(o.phase!=='seal')return;const q=o.prey[0];q.d+=dt*rt/(s.digest*(.7+.6*clamp(PREY[q.k].len/o.S/1.2)));
    if(o.leak||PREY[q.k].bad){o.rot=(o.rot||0)+dt;if(o.rot>3.5){o.dying=1;o.prey=[];say(p,'A trap went black: '+(PREY[q.k].bad?'it can’t digest fatty meat, which rots.':'its meal was too big, so it never sealed.'),'warn');return}}
    if(q.d>=1){p.n=clamp(p.n+PREY[q.k].food*1.9,0,1.4);o.prey=[{k:q.k,d:1,husk:1,s:.5,q:0}];o.phase='open';o.ap=0;o.uses++;goal('digest');say(p,'A trap reopens. Only the dry shell of the '+PREY[q.k].n.toLowerCase()+' is left.');if(o.uses>=3)o.dying=1}
    return}
  let load=0;for(const q of o.prey){if(q.husk)continue;load+=PREY[q.k].len;
    if(s.trap==='sticky'){q.b=Math.min(1,(q.b||0)+dt*rt*(q.d<.75?1/(p.sp==='capensis'?.28:p.sp==='ping'?4:.5):0));if(q.d>.82)q.b=Math.max(0,q.b-dt/1.6)}
    const b=q.d;q.d+=dt*rt/(s.digest*(.6+.5*PREY[q.k].len));
    if(b<1&&q.d>=1){p.n=clamp(p.n+PREY[q.k].food*(s.trap==='sticky'?1.5:1.25)*(s.bugs&&!p.bugs?0:1),0,1.4);q.husk=1;goal('digest')}
    if(PREY[q.k].bad&&q.d>.5){p.mould=clamp(p.mould+.10);q.husk=1;if(s.trap==='sticky')o.dying=1;else if(p.sp==='ventrata')o.pdy=1;say(p,'The ham rotted on '+pname(p)+' and grew mould.','warn')}}
  if(s.trap==='sticky'){if(load>s.cap*o.S*1.1&&!o.dying){o.dying=1;say(p,'A leaf of '+pname(p)+' caught more than it can digest and is dying back.')}if(o.prey.length>10)o.prey.splice(0,o.prey.length-10)}
  else{const full=load/(s.cap*Math.max(.15,o.S/s.S));if(full>1.15){o.rot=(o.rot||0)+dt;if(o.rot>6){if(p.sp==='ventrata'){if(!o.pdy){o.pdy=1;say(p,'Too much food: a pitcher on '+pname(p)+' is rotting from the inside.','warn')}}else if(full>1.5&&!o.dying)o.dying=1}}if(o.prey.length>24)o.prey.splice(0,o.prey.length-24)}
}
/* ---------- wild visitors ---------- */
const WILDP={ventrata:['ant','ant','fly','gnat'],dionaea:['ant','ant','fly','fruitfly'],capensis:['gnat','gnat','fruitfly','moth'],spatulata:['gnat','fruitfly'],ping:['gnat','gnat','fruitfly'],flava:['fly','fly','moth','fly'],leucophylla:['fly','moth','moth'],purpurea:['ant','ant','fly'],darlingtonia:['fly','ant'],cephalotus:['ant','ant','fruitfly'],heliamphora:['ant','gnat'],triantha:['gnat','gnat','fruitfly'],byblis:['gnat','fruitfly','gnat'],drosophyllum:['fruitfly','gnat','fly','moth'],roridula:['fly','moth','fly','gnat']};
const openTrap=(p,o)=>{const s=SP(p);if(o.k!=='leaf'||o.stub||o.dead>.15||o.dying||o.g<.97||o.win)return false;if(p.sp==='ventrata')return o.pg>=POPEN+.03&&!o.pdy&&o.pdead<.1&&!o.nop;if(s.trap==='snap')return o.cl<.1&&o.phase!=='seal'&&o.phase!=='shut';if(s.trap==='sticky')return o.dew>.35;return true};
function wild(p,s,dt,E){
  if(!s.lure||E.T<11)return;const z=SPOT[p.spot].z,k=(HZ[z]?HZ[z].bug:z==='cold'?1:z==='warm'?.55:.12)*smooth(11,22,E.T)*(.35+.65*Math.min(1,p.size))*(E.ppfd>20?1.6:.4);
  for(const o of p.organs)if(openTrap(p,o)&&Math.random()<dt*s.lure*k*(1+.4*o.red)){const b=pick(WILDP[p.sp]);if(s.trap==='snap'&&PREY[b].len>o.S*2.55*.6)continue;if(Ev.visit&&Ev.visit(p,o,b))continue;catchPrey(p,o,b,true)}
}
function catchPrey(p,o,k,wildOne){
  const s=SP(p),q={k,d:0,s:.25+Math.random()*.65,q:Math.random()-.5,b:0,a:Math.random()*6};
  if(s.trap==='snap'){if(o.cl>.1||o.phase==='seal')return'shut';o.prey=[q];o.phase='shut';o.cl=1;o.sh=0;o.ap=PREY[k].live?5+(Math.random()*20|0):2;o.wait=.55;o.leak=PREY[k].len>o.S*2.55*.62;o.snapAt=W.t}
  else{if(o.prey.length&&o.prey[0].husk&&s.trap==='sticky')o.prey=o.prey.filter(x=>!x.husk);o.prey.push(q)}
  W.stats.caught++;goal('catch');if(wildOne)Ev.fire('caught',{p,o,k});return'ok';
}
/* a touch on a trigger hair. Two within 20 s close the trap */
function touchTrap(p,o){
  const now=W.t*86400;
  if(o.dead>.1||o.dying)return'dead';if(o.g<.97)return'young';if(o.phase==='seal')return'sealed';
  if(o.phase==='shut'){o.ap=(o.ap||0)+1;if(o.prey.length){if(o.ap===5)return'go';return o.ap<5?'rub':'more'}return'empty'}
  o.ap=(o.ap||0);if(o.lastT&&now-o.lastT<20&&now>=o.lastT){o.phase='shut';o.cl=1;o.ap=2;o.sh=0;o.wait=.55;o.lastT=0;o.snapAt=W.t;o.fires=(o.fires||0)+1;p.e=Math.max(0,p.e-.03);if(o.fires+o.uses*3>9)o.dying=1;return'snap'}
  o.lastT=now;return'one';
}
/* ---------- flowers and seed ---------- */
function stepFlower(p,s,dt,gr,E){
  const F=s.flower,m=dateOf().m,y=dateOf().y;
  if(p.sp==='utricularia'){for(const o of p.organs)if(o.k==='scape'){o.g=Math.min(1,o.g+dt*Math.max(.05,gr)/9);if(o.g>=.95)o.fl=Math.min(1,(o.fl||0)+dt/3);if(o.fl>=1){o.hold=(o.hold||0)+dt;if(o.hold>22)o.fade=Math.min(1,o.fade+dt/6);if(o.fade>=1)o.gone=1}}if(p.size>F.size&&gr>.3&&Math.random()<dt*gr*.42*(s.bloom||1)*p.size&&p.organs.length<22)flowerStalk(p);if(p.organs.some(o=>o.fl>.9))goal('flower');return}
  if(F.m.includes(m)&&p.flYear!==y&&p.size>F.size&&p.h>.62&&p.e>.35&&(s.dorm!=='cold'||p.sinceChill<160)&&Math.random()<dt*.14){p.flYear=y;flowerStalk(p);say(p,pname(p)+' is sending up a flower stalk.','good')}
  for(const o of p.organs)if(o.k==='scape'&&!o.gone){
    if(o.dead>0||o.cut){o.dead=Math.min(1,o.dead+dt/12);if(o.dead>=.9)o.crk=Math.min(1,(o.crk||0)+dt/12);continue}
    o.g=Math.min(1,o.g+dt*Math.max(.12,gr)*1.3/(F.days*.5));p.e=Math.max(0,p.e-dt*.006);
    if(o.g>=.9){const b=o.fl;o.fl=Math.min(1,o.fl+dt/(p.sp==='capensis'||p.sp==='spatulata'?F.days*.6:6));if(b<.6&&o.fl>=.6){goal('flower');say(p,pname(p)+' is in flower.','good');Ev.fire('flower',p)}if(o.fl>=1){o.hold=(o.hold||0)+dt;if(o.hold>F.days*.4){o.fade=Math.min(1,o.fade+dt/6);if(o.pol)o.pod=Math.min(1,o.pod+dt/(F.days*.8));else if(o.fade>=1)o.dead=Math.min(1,o.dead+dt/10)}}
      if(o.pod>=1&&!o.ripe){o.ripe=1;say(p,'Seed on '+pname(p)+' is ripe. Harvest it with the scissors.','good')}if(o.ripe){o.rh=(o.rh||0)+dt;if(o.rh>35)o.dead=.02}}}
}
function pollinate(p,o){
  const F=SP(p).flower;if(o.k!=='scape')return'Touch the brush to an open flower.';if(o.fl<.5||o.fade>.6)return'This flower isn’t open.';if(o.pol)return F.self==='auto'?'This species pollinates itself.':'Already pollinated.';
  if(p.f==='tarnok')return'There is nothing to pollinate: this double flower is made of sepals only.';if(F.self==='sex'){const mate=W.plants.find(x=>x.sp===p.sp&&x!==p&&!!x.male!==!!p.male&&x.organs.some(a=>a.k==='scape'&&a.fl>.5&&a.fade<.6));if(p.male)return'These are male flowers: yellow pollen, no ovary. Nepenthes needs a female plant in flower too.';if(!mate)return'A female plant. She needs pollen from a male Nepenthes in flower at the same time.';}
  if(F.self==='buzz'){o.buzz=1}
  o.pol=true;goal('pollen');return F.self==='buzz'?'You hum a tuning fork against the flower. Pollen showers out onto the stigma.':'Pollen is on the stigma. Seed pods will swell over the next weeks.';
}
function harvest(p,o){const n=Math.round({capensis:60,spatulata:50,dionaea:18,ping:12,ventrata:30}[p.sp]||22);const me=p.f||p.sp,d=o.dad||me,x=d!==me||(p.f&&(FORMS[p.f].x||FORMS[p.f].seed<1))?{m:me,d}:undefined;addSeed(p.sp,n,p.f,x);o.dead=.4;o.ripe=0;o.pod=0;o.cut=1;goal('seed');say(p,'You collect about '+n+' seeds from '+pname(p)+'.','good');return n}
const seedPay=q=>Math.min(10,Math.floor(q.n/5));          // spare seed: a dollar for five
function addSeed(sp,n,f,x){const k=x?x.m+'*'+x.d:'',s=W.seeds.find(q=>q.sp===sp&&(q.f||'')===(f||'')&&(q.x?q.x.m+'*'+q.x.d:'')===k&&!q.fridge);s?s.n+=n:W.seeds.push({id:W.id++,sp,f:f||undefined,x,n,cold:0})}
const seedName=q=>q.x?(q.x.m===q.x.d?SP(q).short+', selfed':SP(kind(q.x.m)).short+' × '+SP(kind(q.x.d)).short):SP(q).short;
/* ---------- seed pots and cuttings ---------- */
function stepSeed(p,dt,s,E){
  const ok=p.wet>.45&&E.T>s.temp[1]+4?tempF(E.T,s.temp):0,strat=s.strat&&(p.cold||0)<s.strat*.85?.06:1;if(E.T<9)p.cold=(p.cold||0)+dt;
  p.prog=(p.prog||0)+dt*ok*strat*clamp(p.dli/5,.2,1)*(p.soil==='pot'?0:1)*(ppm(p)>s.tds[1]?.1:1)*(p.deep?.08:1)/s.germ;if(p.wet<.15)p.prog-=dt*.2;
  if(p.prog>=1){p.stage='plant';p.size=.05;p.h=.8;p.n=.25;p.e=.6;p.acc=.9;p.sinceChill=0;p.born=W.t;goal('sprout');if(p.x){const x=p.x;delete p.x;p.pick=[0,1,2,3].map(()=>addHyb(cross(x.m,x.d)));{const g=grexOf(x.m,x.d);if(g)grexFound(g)}p.f=p.pick[0];delete p.num;for(let i=0;i<3;i++){const o=newOrgan(p,'leaf');o.g=.5+.2*i}say(p,'Four different seedlings are up. Choose the one to grow on.','good');Ev.fire('pick',p);return}const f0=p.f;if(f0&&Math.random()>FORMS[f0].seed)p.f=undefined;say(p,SP({sp:p.sp,f:f0}).short+' seedlings are up.'+(f0&&!p.f?' The strongest one looks like the ordinary kind: this form doesn’t always come true from seed.':f0&&FORMS[f0].seed<1?' The strongest one has taken after its parent.':''),'good');if(p.sp!=='utricularia')for(let i=0;i<3;i++){const o=newOrgan(p,'leaf');o.g=.5+.2*i}}
}
function stepCut(p,dt,s,E){
  const ok=tempF(E.T,s.temp)*(p.wet>.35?1:.1)*(p.rh7>58?1:.45)*clamp(p.dli/6,.25,1);p.prog=(p.prog||0)+dt*ok/(p.cutDays||40);
  p.risk=(p.risk||0)+dt*((p.wet<.2?.05:0)+(p.rh7<42?.012:0)+(ppm(p)>s.tds[1]?.03:0));
  if(p.risk>1||(p.prog>=1&&p.fail)){p.stage='dead';p.cutD=1;p.h=0;p.cause='The cutting rotted before it rooted';say(p,'The '+SP(p).short+' cutting turned to mush'+(p.why?': '+p.why+'.':p.risk>1?'. It was too dry.':'. About one in four fails even in good conditions.'),'warn');for(const o of p.organs)o.dead=1;return}
  if(p.prog>=1){delete p.how;delete p.why;p.stage='plant';p.size=p.sp==='ventrata'?.34:p.sp==='utricularia'?.25:.16;p.h=.8;p.n=.3;p.e=.5;p.acc=.8;goal('cutting');say(p,'The '+SP(p).short+' cutting has rooted and is sprouting.','good');if(p.sp!=='ventrata')p.organs=[];for(let i=0;i<(p.sp==='ventrata'?1:4);i++){const o=newOrgan(p,'leaf');o.g=.4+.15*i}}
}
function stepCarpet(p,dt,gr){p.n=clamp(p.n+dt*.02*clamp((p.wet-.7)/.25)*(p.T7>10?1:0),0,1);p.fired=(p.fired||0)+dt*(p.wet>.8?900*p.size:60*p.size);if(p.size>.4)goal('catch')}

/* ---------- things you do ---------- */
/* the helper who waters for you: rainwater, the way each species likes it */
function autoWater(p){
  const s=SP(p),hook=SPOT[p.spot].hook,m=s.moist;if(p.stage==='dead')return;const R=cleanWater();if(!R){if(p.wet<m[1]+.08)Supplies.dry();return}
  if(POTS[p.pot].aq){if(p.wet<.9)pour(p,R,capML(p)*(.98-p.wet),1);if(ppm(p)>s.tds[0]*.7)pour(p,R,capML(p)*1.2,1);return}
  if(s.dorm==='dry'&&p.dorm>.5){if(p.wet<.12)pour(p,R,capML(p)*.12,1);return}
  if(p.stage!=='plant'||(m[3]>1&&!hook)){if(hook){if(p.wet<.5)pour(p,R,capML(p)*.4,1)}else if(p.tray<trayMax(p)*.2)pourTray(p,R,trayMax(p)*.55,1);if(ppm(p)>s.tds[0]*.7){pour(p,R,capML(p)*1.3,1);emptyTray(p);pourTray(p,R,trayMax(p)*.5,1)}return}
  if(p.wet<m[1]+.08){pour(p,R,capML(p)*(ppm(p)>s.tds[0]*.6?1.6:Math.max(.05,m[2]-p.wet)),1);p.wet=Math.min(p.wet,m[2]+.04);emptyTray(p)}
}
function pour(p,kind,ml,auto){
  const w=WATERS[kind],cap=capML(p);ml=waterUse(kind,ml);if(ml<=0)return 0;
  const room=(1-p.wet)*cap,inS=Math.min(room,ml),out=ml-inS;p.salt+=w.tds*inS/1000;p.wet=clamp(p.wet+inS/cap);
  if(out>0){const c=ppm(p),L=cap/1000;const keep=Math.exp(-out/cap*1.0),mix=w.tds;const before=p.salt;p.salt=mix*L+(p.salt-mix*L)*keep;p.trs=(p.trs||0)+Math.max(0,before+mix*out/1000-p.salt);p.tray+=out;const mx=trayMax(p);if(p.tray>mx){p.trs*=mx/p.tray;p.tray=mx}}   // extra water rinses minerals out below
  p.root-=Math.min(9,out/cap*7+inS/cap*3);if(w.tds<30&&!auto)goal('water');return out;
}
function pourTray(p,kind,ml,auto){const w=WATERS[kind],mx=trayMax(p),a=waterUse(kind,Math.min(ml,Math.max(0,mx-p.tray)));p.tray+=a;p.trs=(p.trs||0)+w.tds*a/1000;if(a>0&&w.tds<30&&!auto)goal('water');return a}
function emptyTray(p){p.tray=0;p.trs=0}
function trim(p,o){
  if(o.k==='scape'){if(o.ripe){const n=harvest(p,o);return'Harvested '+n+' seeds.'}p.organs=p.organs.filter(x=>x!==o);p.e=Math.min(1.2,p.e+.12);return'Flower stalk cut. The plant puts that energy back into its traps.'}
  if(p.sp==='ventrata'&&o.pg>.3&&o.pdead>.4&&!o.nop){o.nop=true;o.prey=[];return'Brown pitcher snipped off. The leaf keeps feeding the plant.'}
  if(p.sp==='ventrata'&&o.pg>.3&&!o.nop&&o.dead<.4){o.nop=true;o.prey=[];p.e=Math.max(0,p.e-.05);return'You cut a living pitcher. That leaf will never grow another.'}
  const d=o.dead;p.organs=p.organs.filter(x=>x!==o);if(d<.4){p.e=Math.max(0,p.e-.08);p.h=Math.max(.05,p.h-.02);return'You cut a living leaf. The plant loses a little strength.'}
  p.mould=Math.max(0,p.mould-.05);return'Dead leaf removed. Less for mould to grow on.';
}
function repot(p,soil,pot,divide){
  if(W.real){if(pot!==p.pot){potUse(pot);potBack(p.pot)}if(divide)for(let i=1;i<Math.min(4,Math.floor(p.crowns));i++)potUse(pot)}else W.money-=pot!==p.pot?POTS[pot].cost:0;const made=[];
  if(divide){const n=Math.min(4,Math.floor(p.crowns)),free=SPOTS.filter(s=>fits(p.sp,s)&&!plantAt(s.id));for(let i=1;i<n&&free.length;i++){const s=free.shift(),q=addPlant(p.sp,s.id,p.size*.82,{f:p.f,soil,pot,leaves:0});q.male=p.male;q.organs=p.organs.filter(o=>o.cr===i&&o.k!=='scape');q.organs.forEach(o=>o.cr=0);p.organs=p.organs.filter(o=>o.cr!==i||o.k==='scape');q.h=p.h*.9;q.shock=.7;q.n=p.n;made.push(q)}p.crowns=1;if(made.length)goal('divide')}
  soilUse(soil,SOILL[pot]*(1+made.length),true);p.soil=soil;p.pot=pot;p.soilAge=0;p.wet=.8;p.tray=0;p.trs=0;p.salt=SOILS[soil].tds*capML(p)*p.wet/1000;p.shock=clamp(p.shock+(p.sp==='cephalotus'?.95:p.dorm>.5?.15:.35));if(p.sp==='cephalotus'&&Math.random()<.18&&p.h>.2)p.h-=.35;
  say(p,pname(p)+' repotted into '+SOILS[soil].n.toLowerCase()+(made.length?' and split into '+(made.length+1)+' plants':'')+'.');return made;
}
const CUTTABLE={ventrata:['Stem cutting',45,.24],dionaea:['Leaf pull',50,.40],capensis:['Leaf cutting',26,.12],spatulata:['Leaf cutting',26,.15],ping:['Leaf pull',32,.15],cephalotus:['Leaf cutting',80,.40],genlisea:['Leaf cutting',30,.25],roridula:['Stem cutting',60,.5],utricularia:['Plug of carpet',10,.03]};
function takeCutting(p){
  const c=CUTTABLE[p.sp];if(!c)return'This one is only split at repotting or grown from seed.';if(p.size<.35)return'The plant is still too small to take cuttings from.';
  const s=SPOTS.find(s=>!s.hook&&!plantAt(s.id)&&s.z!=='cold')||SPOTS.find(s=>!s.hook&&!plantAt(s.id));if(!s)return'There is no free bench space for another pot.';
  const L=p.organs.filter(o=>o.k!=='scape'&&o.dead<.1&&o.g>.9);if(L.length<3&&p.sp!=='utricularia')return'It needs at least three healthy leaves before you take one.';
  const sk=p.sp==='ventrata'?'sphag':SP(p).soil.sphag>.8?'sphag':'peat';if(W.real&&potMiss('p9',sk))return potMiss('p9',sk);if(!soilUse(sk,SOILL.p9))return needSoil(sk);potUse('p9');
  const q=addPlant(p.sp,s.id,.16,{f:p.f,soil:sk,pot:'p9',leaves:0});q.stage='cut';q.cutDays=c[1];q.fail=Math.random()<c[2];q.male=p.male;q.tray=0;q.wet=.9;
  if(p.sp==='utricularia'){q.stage='plant';q.size=.25;q.h=.9;goal('cutting')}
  else{const o=L[0];p.organs=p.organs.filter(x=>x!==o);const a={...o,id:W.id++,cr:0,prey:[],nop:true,S:o.S*(p.sp==='ventrata'?.55:.9),hgt:p.sp==='ventrata'?2.7:0,p:.35,cl:0,phase:'open'};q.organs=[a];p.e=Math.max(0,p.e-.08);if(p.sp==='ventrata'){q.stemH=3.4;q.stS=.46;p.stemH=Math.max(0,p.stemH-4);p.crowns+=.25}}
  say(p,c[0]+' taken from '+pname(p)+'. Keep it humid, about '+c[1]+' days to root.');return'ok';
}
function sow(seed,spot,w){const s=SP(seed),p=addPlant(seed.sp,spot,.03,{f:seed.f,soil:s.soil.peat>.7?'peat':s.soil.sphag>.8?'sphag':'min',pot:s.pot||'p9',leaves:0});p.stage='seed';p.prog=0;if(w){p.soil=w.soil;p.pot=w.pot;if(w.deep)p.deep=1}if(seed.x)p.x=seed.x;p.cold=seed.cold||0;p.male=Math.random()<.5;p.wet=.95;const n=Math.min(10,seed.n);seed.n-=n;if(seed.n<=0)W.seeds=W.seeds.filter(x=>x!==seed);say(p,'You sow '+n+' '+seedName(seed)+(p.deep?' seeds and cover them with mix.':' seeds on the surface. They need light, so no covering.'));return p}
const plantAt=id=>W.plants.find(p=>p.spot===id);
const fits=(sp,s)=>s.pool?!!SPECIES[sp].aq:s.bed&&SPECIES[sp].aq||s.low&&TALL.includes(sp)?false:SPECIES[sp].place==='hook'?true:!s.hook&&!(s.z==='cabinet'&&(sp==='flava'||sp==='leucophylla'));
function movePlant(p,id){const a=SPOT[p.spot].z,b=SPOT[id].z,q=plantAt(id),o=p.spot;const re=(x,h)=>{if(x.sp==='ventrata')x.pot=h?'b20':x.pot==='b20'?'p17':x.pot};if(q){q.spot=o;re(q,SPOT[o].hook);if(SPOT[o].hook)q.tray=0}p.spot=id;re(p,SPOT[id].hook);if(SPOT[id].hook){p.tray=0;p.trs=0}if(a!==b)p.shock=clamp(p.shock+.18)}
function treat(p,k){
  if(k==='spray'){W.money-=2;const had=p.pest;p.pest=0;p.seenPest=0;p.wash=0;if(SP(p).bugs&&p.bugs){p.bugs=0;return'The spray killed the assassin bugs that live on '+pname(p)+'. Without them it can’t use anything it catches, until new bugs find it.'}return had>0?'Pyrethrin spray knocks the aphids down. Check again in two weeks.':'Nothing to treat, but no harm done.'}
  if(k==='sulphur'){W.money-=2;p.mould=Math.max(0,p.mould-.7);return'Sulphur dusted on. Remove dead leaves too, or the mould returns.'}
  if(k==='dunk'){p.pest*=.06;p.wet=1;for(const o of p.organs)o.dew=0;return'Dunked in rainwater for a night. Most aphids drown, and the dew regrows in a day or two.'}
}
/* honest reading of what is wrong, worst first */
/* where each stress is heading right now: water a dry plant and 'dry' heads for 0 at once, though the stress itself fades over hours */
const STT=new WeakMap();
function causes(p){
  const Z=p.st,s=SP(p),a=[],w=SPOT[p.spot],add=(k,t,fix,min=.18)=>{if((Z[k]||0)>min)a.push({k,v:Z[k],t,fix})};
  add('dry','Soil too dry','Water it now. Wilting leaves recover within hours if caught early.');
  add('wet',s.dorm==='dry'&&p.dorm>.5?'Too wet for its winter rest':'Roots are waterlogged','Empty the saucer and let the top of the soil dry a little.');
  add('salt','Minerals in the soil: '+Math.round(ppm(p))+' ppm','Pour plenty of rain or distilled water through the pot, or repot.');
  add('cold','Too cold','Move it to the warm house.');add('heat',s.coolRoots?'Roots too warm':'Too hot',s.coolRoots?'Flush with cold water, shade the pot, or use the cool cabinet.':'Add shade or move it somewhere cooler.');
  add('dim','Not enough light','Move it into more sun or turn up the cabinet lamp.');add('burn','Too much sun','Give it more shade cloth.');
  add('air','Air too dry',p.sp==='ventrata'?'New pitchers dry up below about 50% humidity. Raise the humidity.':'Raise the humidity.');
  add('soil','Wrong soil','Repot into a mix that suits it.');add('old','Old, broken-down soil','Repot in late winter.');add('norest','Worn out: no cold winter rest','It needs about three months below 10 °C.');
  add('pest','Aphids','Use pyrethrin spray, or dunk the pot in rainwater overnight.',.10);add('mould','Grey mould','Cut away dead leaves, move the air, dust with sulphur.',.12);
  return a.sort((x,y)=>y.v-x.v);
}
/* plants sell for small money, 1 to 10 dollars. Letters are where the bigger sums are */
function price(p){if(p.stage!=='plant'||p.h<.3)return 0;return Math.max(1,Math.min(10,Math.round((3.4+6.6*Math.pow(clamp(SP(p).price/60),.6))*Math.pow(clamp(p.size),1.1)*p.h*(1+.2*(Math.floor(p.crowns||1)-1))*(W.real?1.3:1)+(p.rib<3?1:0))))+(p.glass&&!p.paidGl&&!W.sandbox?Glass.B:0)}
function buy(id,big,free){const{sp,f}=kind(id),s=SP({sp,f}),pr=free?0:big?Math.round(s.price*2.5):s.price,spot=(Homes.at&&SPOTS.find(x=>x.ar===Homes.best(Homes.at,sp,s)&&fits(sp,x)&&!plantAt(x.id)))||SPOTS.find(x=>(s.place==='hook'?x.hook:!x.hook&&fits(sp,x)&&x.z===(sp==='heliamphora'||sp==='cephalotus'||sp==='darlingtonia'?'cabinet':s.dorm==='cold'?'cold':'warm'))&&!plantAt(x.id))||SPOTS.find(x=>fits(sp,x)&&!x.hook===!(s.place==='hook')&&!plantAt(x.id))||(s.place==='hook'?SPOTS.find(x=>!x.hook&&(x.z==='warm'||x.home&&fits(sp,x))&&!plantAt(x.id)):null);
  if(!spot)return'No free spot for it. Sell or move something first.';if(W.money<pr)return'You need $'+pr+'.';if(W.real&&s.aq){const H=homeOf(id,big),m=potMiss(H.pot,H.soil);if(m)return m;potUse(H.pot);soilUse(H.soil,SOILL[H.pot],true)}W.money-=pr;
  const soil=Object.entries(s.soil).sort((a,b)=>b[1]-a[1])[0][0],p=addPlant(sp,spot.id,big?1:sp==='ventrata'?.5:.48,{f,soil,pot:GEO({f}).pot?GEO({f}).pot:s.pot?s.pot:s.place==='hook'?(spot.hook?'b20':big?'p17':'p12'):(sp==='flava'||sp==='leucophylla')?(big?'p17':'p12'):'p9',leaves:big?Math.min(s.max,12):Math.round(Math.min(s.max,9)*.7)});p.male=Math.random()<.5;p.shock=.2;p.box={from:'Bogkeeper Nursery',big:!!big};if(W.real&&!s.aq){p.bare=1;p.soil='sphag';p.wet=.6}say(p,(big?'A full-grown ':'A young ')+(f?s.short:s.n)+' arrives by post, in a box.');return p}
