'use strict';
/* Bogkeeper: the Specials counter (full-grown plants, rare plants, the whole farm at once, a month a second), and the Hybrid book. */

/* two rare plants, sold only at the Specials counter */
Object.assign(FORMS,{
goldvent:{sp:'ventrata',rare:1,short:'Golden Ventrata',sci:'Nepenthes × ventrata, golden sport',price:90,hard:1,seed:0,from:'A rare sport found in a nursery batch',
  look:'Butter-yellow pitchers with no red at all, not even on the rim.',o:{note:'It cannot make red pigment, like the green flytrap ‘Justina Davis’. Cuttings keep it; seedlings will not.'},
  g:{},mat:{nepOut:{cA:'#e6dc78',cB:'#c8c052',cR:'#d6cc66',cW:'#f2ecb4',iA:'#f0eab8',iB:'#dcd690',iR:'#d8d080',flush:0},nepLid:{cA:'#e0d874',cB:'#c4bc50',cR:'#d0c860',flush:0},peri:{cA:'#e0d470',cB:'#c0b448',cR:'#c8bc50',flush:0},nepLeaf:{cA:'#b8c860',cB:'#8aa840'}}},
garnet:{sp:'dionaea',rare:1,short:'Bohemian Garnet',sci:'Dionaea muscipula ‘Bohemian Garnet’',price:60,hard:3,seed:0,from:'A registered cultivar from the Czech Republic',
  look:'Deep garnet red all over, with traps that lie flat on the soil.',o:{note:'Slow and compact. The red is darkest in full sun.'},
  g:{pet:.75,trap:.85,wid:1.1},mat:{dioIn:{cR:'#7a0a1c',flush:.5},dioOut:{cA:'#8a2a24',cB:'#6a1a18',cR:'#7a0a1c',flush:.6},dioPet:{cA:'#8a3428',cB:'#5a1a14',cR:'#6a1418',flush:.55}}}});
for(const k of['goldvent','garnet']){const f=FORMS[k],b=SPECIES[f.sp];f.id=k;f.spec=Object.assign(Object.create(b),{short:f.short,sci:f.sci,from:f.from,price:f.price,hard:f.hard,n:f.short,look:f.look},f.o||{})}
AFREE.goldvent=2;
GOALS.push(['grex','A name of its own','Make a named hybrid by crossing two plants',30]);

/* extras bought with real money (only on macroez.com and in the Windows app: app/shop.js fills this in). They belong to the
   player's account, so they work in every greenhouse. Real life mode ignores them: there everything is earned. */
const RARE=['goldvent','garnet','rajah','hamata','kinabaluensis','lowii'],GROWN=5;
const Paid={own:()=>false,has(k){return!W.real&&this.own(k)},left(){return this.has('grown')?Math.max(0,GROWN-(W.pg||0)):0},rare(k){return RARE.includes(k)&&this.has('rare')&&!(W.pr||{})[k]}};
const MONTH=2592000,SPEED0=SPEEDS.slice();
const Specials={
  perk(k){return!!(W.perks&&W.perks[k])||(k==='month'&&Paid.has('speed'))},
  /* the month-a-second speed only exists once bought */
  speeds(){if(this.real!==!!W.real){this.real=!!W.real;document.body.classList.toggle('real',this.real);SPEEDS.length=0;SPEEDS.push(...(W.real?SPEED0.slice(0,2):SPEED0));if(W.real&&W.speed>60)W.speed=60;UI.clock(true)}if(W.real)return;const has=SPEEDS.some(s=>s[0]===MONTH),want=this.perk('month');if(want&&!has)SPEEDS.push([MONTH,'1 month/s']);else if(!want&&has){SPEEDS.splice(SPEEDS.findIndex(s=>s[0]===MONTH),1);if(W.speed===MONTH)W.speed=604800}},
  buyPerk(k){const c={month:40}[k];if(this.perk(k))return;if(W.money<c)return UI.say('You need $'+c+'.');W.money-=c;(W.perks=W.perks||{})[k]=W.t||1e-6;this.speeds();Snd.coin();UI.cash();UI.say('Time can now run at a month a second. Click the speed button until it shows “1 month/s”.');UI.sheet('specials')},
  farmPrice(){return Math.round(FARM.filter(f=>!(W.exp||{})[f.id]).reduce((a,f)=>a+f.price,0)*.48/50)*50},
  buyFarm(){if(!this.farmPrice())return;const c=Paid.has('land')?0:this.farmPrice();if(W.money<c)return UI.say('You need $'+c+'.');W.money-=c;W.exp=W.exp||{};for(const f of FARM)if(!W.exp[f.id]){W.exp[f.id]=W.t||1e-6;goal('farm'+FARM.indexOf(f))}Farm.sync();Snd.good();G.shadowDirty=3;UI.cash();Save.write();UI.sheet(null);UI.say('The whole farm is built: bog garden, highland house and both tunnels. Walk out of the east door to see it.')}};

/* the shop's plant cards get a second price: the same plant, full grown */
const bigPrice=k=>Math.round(SP(kind(k)).price*2.5);
SHEETS.specials=function(){const fp=Specials.farmPrice();
  return['Specials',`<p>Shortcuts and rare things. Any plant in the shop can also be bought full grown: press “Full grown” on its card.${Paid.left()?` <b>You have ${Paid.left()} full-grown ${Paid.left()===1?'plant':'plants'} left to pick for free.</b>`:''}</p><ul class="rows sup">`+
  (W.real?'':`<li><div><b>A month a second</b><span>Adds a faster time setting: a whole month passes every second. Seasons fly by.</span></div>${Specials.perk('month')?'<span class="have">Yours</span>':'<button data-a="buyperk" data-v="month">$40</button>'}</li>`)+
  `<li><div><b>The whole farm at once</b><span>Every building on the farm, put up in one go, for about half what they cost one by one.</span></div>${fp?`<button data-a="buyfarm">${Paid.has('land')?'Build it free':'$'+fp}</button>`:'<span class="have">All built</span>'}</li>`+
  (Paid.has('rare')?RARE:RARE.slice(0,2)).map(k=>{const s=SP(kind(k));return`<li><img class="thumb" src="img/${k}.jpg" alt="" width="96" height="72"><div><b>${s.short}</b><span>${s.look} Full grown.</span></div><button data-a="buybig" data-v="${k}">${Paid.rare(k)||Paid.left()?'Free':'$'+bigPrice(k)}</button></li>`}).join('')+`</ul>`]};

/* every named hybrid, and whether you have made it yet */
SHEETS.grex=function(){const got=W.grex||{},n=Object.keys(got).length;
  return['Hybrid book',`<p>These hybrids are never sold. The only way to get one is to cross its two parents yourself: collect pollen from one with Pollinate, and dust it on the other’s flower. You have made ${n} of ${Object.keys(GREX).length}.</p><ul class="rows sup">`+
  Object.entries(GREX).map(([k,g])=>`<li><div><b>${got[k]?'✓ ':''}${g.sci}</b><span>${g.d}</span>${got[k]?'<span class="have">Made</span>':''}</div></li>`).join('')+`</ul>`]};

Object.assign(UI.A,{buyperk(v){Specials.buyPerk(v)},buyfarm(){Specials.buyFarm()},
  buybig(v){const r=Paid.rare(v),g=!r&&Paid.left()>0,p=buy(v,true,r||g);if(typeof p==='string')return UI.say(p);if(r)(W.pr=W.pr||{})[v]=W.t||1e-6;if(g)W.pg=(W.pg||0)+1;Snd.coin();UI.sheet(null);Views.sync(0,Play.T);UI.tool('look');Cam.focus(p);UI.say('A full-grown '+SP(kind(v)).short+'. It needs a week or two to settle in.')}});
