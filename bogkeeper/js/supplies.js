'use strict';
/* Bogkeeper: supplies you use up and buy again. Distilled water comes in jugs; rainwater comes from the water butt, which only
   fills when it rains and holds 100 litres; potting mixes come in bags. Tap water and plant food are free, and harmful. */
const BUTT=100,SOILL={p9:.5,p12:1.1,p17:2.8,b20:3.2,tub:.8};
const BAGS={peat:5,nep:5,sphag:5,min:5,pot:10},JUG=4;
const stock=()=>W.stock||(W.stock={dist:0,butt:0,soil:{}});
const fmtL=L=>L<.95?Math.round(L*1000/50)*50+' ml':(Math.round(L*10)/10)+' L';
function waterHave(kind){if(W.sandbox)return 1e9;const s=stock();return kind==='rain'?s.butt:kind==='dist'?s.dist:1e9}
/* takes what it can and says how many ml it got */
function waterUse(kind,ml){if(W.sandbox||(kind!=='rain'&&kind!=='dist'))return ml;const s=stock(),k=kind==='rain'?'butt':'dist',a=Math.min(ml/1000,Math.max(0,s[k]));s[k]-=a;return a*1000}
/* clean water for the auto-waterer: rain first, then distilled */
function cleanWater(){return waterHave('rain')>.05?'rain':waterHave('dist')>.05?'dist':null}
function soilHave(k){return W.sandbox?1e9:(stock().soil[k]||0)}
function soilUse(k,L,force){if(W.sandbox)return true;const s=stock();if(!force&&(s.soil[k]||0)<L-1e-6)return false;s.soil[k]=Math.max(0,(s.soil[k]||0)-L);return true}
const seedSoil=seed=>{const s=SP(seed);return seed.sp==='ventrata'?'sphag':s.soil.peat>.7?'peat':s.soil.sphag>.8?'sphag':'min'};
const needSoil=k=>`You need ${fmtL(SOILL.p9)} of ${SOILS[k].n.toLowerCase()}, and you have ${fmtL(soilHave(k))}. Bags are in the shop, under Supplies.`;

const Supplies={t:0,warned:{},
  buyWater(n){const c=n===5?4.5:1;if(W.money<c)return UI.say('You need $'+c+'.');W.money-=c;stock().dist+=JUG*n;Snd.coin();UI.cash();UI.say(fmtL(JUG*n)+' of distilled water bought.');UI.sheet(UI.open==='needs'?'needs':'supplies')},
  buySoil(k){const c=SOILS[k].cost;if(W.money<c)return UI.say('You need $'+c+'.');W.money-=c;const s=stock();s.soil[k]=(s.soil[k]||0)+BAGS[k];Snd.soil();UI.cash();UI.say('A '+BAGS[k]+' litre bag of '+SOILS[k].n.toLowerCase()+'.');UI.sheet(UI.open==='needs'?'needs':'supplies')},
  /* the butt fills with rain, its water level shows, and you hear about it before you run out */
  step(dt){if(!W||W.sandbox)return;this.t-=dt;if(this.t>0)return;this.t=1;const s=stock(),bw=World.buttW;if(bw)bw.position.y=-4+80*clamp(s.butt/BUTT);
    const low=s.dist+s.butt<3&&W.plants.length>0;if(low&&!this.warned.low){this.warned.low=1;UI.say('Nearly out of clean water: '+fmtL(s.dist+s.butt)+' left. Buy distilled water in the shop, under Supplies.','warn')}else if(!low)this.warned.low=0},
  dry(){if(W.t-(this.dryT||-9)<1)return;this.dryT=W.t;say(null,'No clean water left, so nothing was watered. Buy distilled water in the shop, or wait for rain to fill the butt.','warn')}};

SHEETS.supplies=function(){const s=stock(),row=(n,d,have,btn)=>`<li><div><b>${n}</b><span>${d}</span><span class="have">${have}</span></div>${btn}</li>`;
  return['Supplies',`${Supplies.from==='repot'&&Play.plant()?'<div class="bt"><button class="go" data-a="repot">Back to repotting</button></div>':''}<p>Carnivorous plants need clean water and poor, sour soil. Both get used up.</p>${W.real?'<button class="wide dsg" data-a="needall">Plant guide: what each plant needs</button>':''}<h3>Water</h3><ul class="rows sup">`+
    row('Distilled water','Pure, 0 ppm. Use it when the butt runs dry.','You have '+fmtL(s.dist),`<button data-a="buywater" data-v="1">${JUG} L, $1</button><button data-a="buywater" data-v="5">${JUG*5} L, $4.50</button>`)+
    row('Rainwater','The butt behind the greenhouse holds '+BUTT+' litres. Only rain fills it.',fmtL(s.butt)+' in the butt','')+
    row('Tap water','Free, but hard: about 270 ppm. The minerals build up and kill the roots.','','')+
    `</ul><h3>Potting mixes</h3><ul class="rows sup">`+Object.entries(SOILS).map(([k,q])=>row(q.n,q.d,'You have '+fmtL(soilHave(k)),`<button data-a="buysoil" data-v="${k}">${BAGS[k]} L, $${q.cost}</button>`)).join('')+
    (W.real?`</ul><h3>Pots</h3><ul class="rows sup">`+Object.entries(POTS).map(([k,q])=>row(q.n,k==='b20'?'For Nepenthes, up on a hook.':q.aq?'For the waterwheel, which floats in it.':k==='p9'?'For most small plants, seed and cuttings.':k==='p12'?'For young trumpets and bigger clumps.':'For full-grown trumpets.','You have '+potHave(k),`<button data-a="buypot" data-v="${k}">$${q.cost}</button>`)).join(''):'')+
    `</ul><p class="fine">A 9 cm pot takes ${fmtL(SOILL.p9)}, a 12 cm pot ${fmtL(SOILL.p12)}, a 17 cm pot ${fmtL(SOILL.p17)} and a hanging basket ${fmtL(SOILL.b20)}. Sowing seed or taking a cutting uses a 9 cm pot.</p>`]};
Object.assign(UI.A,{supplies(v){Supplies.from=v||null;UI.sheet('supplies')},buywater(v){Supplies.buyWater(+v)},buysoil(v){Supplies.buySoil(v)}});
