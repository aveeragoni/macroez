'use strict';
/* Bogkeeper: Real life mode. The clock runs at real speed or a minute a second and nothing faster, time keeps passing while the game is
   closed, nobody helps, and every pot, bag of soil, jug of water and plant is bought. Sales, letters, goals and prizes pay twice as much as in the other modes. */
const REAL_CASH=150,REAL_PAY=2;
const RealSteps=()=>{
  const s=stock,own=()=>W.plants.length>0,L=[
  {k:'needs',t:'Choose what to grow',d:'The plant guide says what each one needs, and what it costs to start.',b:'Open the plant guide',ok:own,go(){tut('needs');UI.A.needall()}},
  {k:'rwater',t:'Buy water',d:'Start with a jug of distilled water. Tap water is free, but its minerals kill these plants.',b:'Open supplies',ok:()=>own()||s().dist>0||s().butt>2,go(){UI.A.supplies()}},
  {k:'rpot',t:'Buy a pot',d:'Every plant needs its own. The shop says which pot each plant wants.',b:'Open supplies',ok:()=>own()||Object.values(s().pots||{}).some(n=>n>0),go(){UI.A.supplies()}},
  {k:'rsoil',t:'Buy a potting mix',d:'Peat and perlite suits most bog plants. Nepenthes want sphagnum and perlite.',b:'Open supplies',ok:()=>own()||Object.values(s().soil).some(n=>n>0),go(){UI.A.supplies()}},
  {k:'rplant',t:'Buy your first plant',d:'Start with an easy one, such as a sundew, a flytrap or a Ventrata.',b:'Open the shop',ok:own,go(){UI.sheet('shop')}},
  {k:'rbare',t:'Pot it yourself',d:'Open the box. The plant has bare roots, so choose the mix, the pot and how deep it sits, then water it in.',b:'Show me',ok:()=>own()&&!W.plants.some(p=>p.bare),go(){const p=W.plants.find(p=>p.bare);if(!p)return;if(p.box){UI.sheet(null);Cam.focus(p);UI.say('Click the box to open it.')}else UI.A.potup()}}];
  return L.concat(STEPS.filter(x=>x.k!=='lapse').map(x=>x.k==='mail'?{...x,wd:'The first one comes after a few days.',go(){UI.sheet('mail')}}:x.k==='trip'?{...x,d:'Click the map by the house door. Nobody waters while you are away, so go when the trays are full.',ok:x.ok}:x));
};
let realS=null;
const steps=()=>W.real?realS||(realS=RealSteps()):STEPS;
/* what a plant from the shop has to be potted in */
function homeOf(id,big){const{sp,f}=kind(id),s=SP({sp,f}),nb=sp==='flava'||sp==='leucophylla';
  return{soil:Object.entries(s.soil).sort((a,b)=>b[1]-a[1])[0][0],pot:GEO({f}).pot||s.pot||(s.place==='hook'?'b20':nb?(big?'p17':'p12'):'p9')}}
const potHave=k=>W.real?((stock().pots||{})[k]||0):1e9;
function potUse(k){if(!W.real)return true;const P=stock().pots=stock().pots||{};if(!(P[k]>0))return false;P[k]--;return true}
function potBack(k){if(W.real&&POTS[k]){const P=stock().pots=stock().pots||{};P[k]=(P[k]||0)+1}}
/* null when you have what it takes, or what is missing */
function potMiss(pot,soil,n=1){
  if(!W.real)return null;const a=[];if(potHave(pot)<n)a.push((n>1?n+' × ':'a ')+POTS[pot].n.toLowerCase());if(soilHave(soil)<SOILL[pot]*n-1e-6)a.push(fmtL(SOILL[pot]*n)+' of '+SOILS[soil].n.toLowerCase());
  return a.length?'You still need '+a.join(' and ')+'. Look in the shop, under Supplies.':null}
Object.assign(UI.A,{buypot(v){const c=POTS[v].cost;if(W.money<c)return UI.say('You need $'+c+'.');W.money-=c;potBack(v);Snd.coin();UI.cash();UI.say('You have '+potHave(v)+' × '+POTS[v].n.toLowerCase()+'.');UI.sheet(UI.open==='needs'?'needs':'supplies')},needs(v){if(v)UI.gk=v;UI.sheet('needs')},needall(){UI.gk=null;UI.sheet('needs')}});

/* ---------- the plant guide: what every plant needs, worked out from the same numbers the simulation uses ---------- */
const Needs={
  water(s){const m=s.moist;return s.aq?'It floats, so keep the tub nearly full of soft, clean water.':m[3]>1.05&&s.place!=='hook'?'Keep it wet. Stand the pot in 1 to 2 cm of water, and top the saucer up before it runs dry.':m[0]<.15?'Let the top of the mix dry between waterings. Never leave water in the saucer.':m[2]<.97?'Keep it damp, never soggy. Water when the top starts to dry, and empty the saucer.':'Keep it damp all the time. Water when the top feels less wet.'},
  minerals(s){return'Rain or distilled water only. Roots suffer above about '+s.tds[0]+' ppm, and tap water is 270.'},
  light(s){const g=s.light[1];return(g<12?'Bright, but out of the midday sun':g<17?'Bright light with a few hours of sun':g<23?'Sun for a good part of the day':'Full sun, as much as you can give')+'. About '+g+' mol a day, and no more than '+s.light[2]+'.'},
  warmth(s){const t=s.temp;return'Grows best at '+deg(t[2])+' to '+deg(t[3])+'. In trouble below '+deg(t[1])+' or above '+deg(t[4])+'.'},
  air(s){const r=s.rh;return s.aq?'Makes no difference. It lives in water.':r[1]>=60?'Humid: '+r[1]+'% or more.':r[1]>=45?'Fairly humid: '+r[1]+'% or more.':'Ordinary air is fine, from about '+r[0]+'% up.'},
  rest(s){return s.dorm==='cold'?'About three months of cold, below 10 °C, with short days. It dies back, and that is normal.':s.dorm==='dry'?'Keep it nearly dry in winter, while it sits as a small tight rosette.':'None. It grows all year.'},
  food(s){return s.trap==='suction'?'It feeds itself, on animals too small to see.':s.bugs?'Flies and gnats, but only its own assassin bugs can turn them into food. Never spray it.':s.trap==='snap'?'A live fly or ant every two weeks or so. Each trap works only a few times.':s.trap==='sticky'?'Gnats or fruit flies, one every week or two. Nothing much bigger than the leaf.':'An insect or two a month in each open pitcher.'},
  cost(k){const s=SP(kind(k)),H=homeOf(k);return s.price+POTS[H.pot].cost+SOILS[H.soil].cost+1}};