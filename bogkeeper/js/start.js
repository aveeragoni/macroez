'use strict';
/* Bogkeeper: starting a new greenhouse. Choose where it stands (the climate outside) and one plant, any plant, to begin with.
   Nepenthes go straight up in a hanging basket. */
const EASE=['','Easy','Fairly easy','Takes care','Difficult'];
const startWhere=K=>{const{sp}=kind(K),s=SP(kind(K));return s.place==='hook'?'up in a hanging basket in the warm house':['heliamphora','cephalotus','darlingtonia'].includes(sp)?'in the cool cabinet':s.dorm==='cold'?'on the cold house bench':'on the warm house bench'};
SHEETS.start=function(){
  const S=UI.st||(UI.st={clim:W.clim||'carolina',kind:'ventrata',seed:false}),K=kind(S.kind),s=SP(K),sOk=starterSeedOk(S.kind);if(!sOk)S.seed=false;const C=CLIM[S.clim];
  const clims=Object.entries(CLIM).map(([k,c])=>`<button data-a="stclim" data-v="${k}" aria-pressed="${S.clim===k}"><b>${c.n}</b><small>Like ${c.at}</small><span>${c.d}</span><small>January ${deg(c.hi[0])} by day, ${deg(c.lo[0])} at night. July ${deg(c.hi[6])} and ${deg(c.lo[6])}.</small></button>`).join('');
  const plants=SHELVES.map(([,n,L])=>`<h4>${n}</h4><div class="stp">`+L.map(sp=>CATALOG[sp].filter(q=>SPECIES[q]||FORMS[q]&&!FORMS[q].mine).map(q=>{const x=SP(kind(q));return`<button data-a="stkind" data-v="${q}" aria-pressed="${S.kind===q}"><img src="img/${q}.jpg" alt="" loading="lazy" width="300" height="225"><b>${x.short}</b><small>${EASE[x.hard]}</small></button>`}).join('')).join('')+'</div>').join('');
  const cold=s.dorm==='cold'&&S.clim==='tropical'?' It needs a cold winter rest, and it will not get one here unless you find a way.':'';
  const sum=S.seed?`A pot of ${S.kind==='ventrata'?'<i>N. alata</i> × <i>N. ventricosa</i>':s.short} seed, on the warm house bench where it will come up fastest.`:`${s.short} goes ${startWhere(S.kind)}.${s.place==='hook'?' Nepenthes are hung up for you.':''}`;
  return['A new greenhouse',`<h3>Where is your greenhouse?</h3><p>The weather outside follows a real climate: the seasons, the frosts and the length of the days.</p><div class="stc">${clims}</div>`+
    `<h3>Your first plant</h3><p>Pick one, any plant you like. The shop sells more once you are growing.</p>${plants}`+
    `<h3>Start with</h3><div class="seg"><button data-a="stseed" data-v="0" aria-pressed="${!S.seed}">A grown plant</button><button data-a="stseed" data-v="1" aria-pressed="${S.seed}" ${sOk?'':'disabled'}>A pot of its seed</button></div>${sOk?'':'<p class="fx">This variety is a clone. Its seed would not come true, so it only comes as a plant.</p>'}`+
    `<p class="sum"><b>${C.n}</b>, like ${C.at}. ${sum}${cold}</p><div class="bt"><button class="go" data-a="begin">Start growing</button></div>`]};
Object.assign(UI.A,{
  stclim(v){UI.st.clim=v;UI.sheet('start')},
  stkind(v){UI.st.kind=v;UI.sheet('start')},
  stseed(v){UI.st.seed=v==='1';UI.sheet('start')},
  begin(v,b){const S=UI.st;if(!S)return;if(!W.unpicked&&W.t>.05&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Click again: this replaces your greenhouse';return}
    UI.sheet(null);restart(false,S.seed,{clim:S.clim,kind:S.kind});UI.sheet('hello')}});
/* the welcome after starting: what you have, and how to play */
SHEETS.hello=function(){const tc=FP.touch,p=W.plants[0],s=p&&SP(p),C=clim();let h;
  if(!p)h='<p>Your greenhouse is empty. The shop has plants and seed.</p>';
  else if(W.seedStart&&W.plants.length===1&&p.stage==='seed')h=`<p>A pot of ${p.x?'<i>Nepenthes alata</i> × <i>N. ventricosa</i> seed. Those are the two parents of Ventrata, so you are raising Ventratas of your own':esc(SP(p).short)+' seed'}. It sits on the warm house bench.</p><p>Keep it wet, warm and bright. ${s.germ<25?'It should come up in two or three weeks':s.germ<35?'It takes about a month to come up':'It takes one to two months to come up'}, so press Skip ahead.</p>`;
  else if(W.seedStart)h='<p>Three pots of seed are yours. One is a cross between <i>Nepenthes alata</i> and <i>N. ventricosa</i>, the two parents of Ventrata, so you are raising Ventratas of your own. The others are Venus flytrap and Cape sundew.</p><p>Keep them wet, warm and bright. Sundews come up in two or three weeks, Nepenthes take one to two months, so press Skip ahead.</p>';
  else if(W.plants.length===1)h=`<p>Your ${esc(pname(p))} is ${SPOT[p.spot].hook?'up in a hanging basket in the warm house':'in the '+placeName(p.spot)}. Catch insects for it, sell and show what you grow, buy more plants, cross them to make new ones, and travel to see them growing wild.</p>`;
  else h='<p>The Ventrata in the hanging basket is yours, along with a flytrap and a Cape sundew. Catch insects for them, sell and show what you grow, cross plants to make new ones, and travel to see them growing wild.</p>';
  h+=`<p class="fx">Outside: ${C.n.toLowerCase()}, like ${C.at}.</p>`;
  return['Your greenhouse',h+`<ul class="care">${tc?'<li><b>Look and walk.</b> Drag the view to look. The stick at the bottom left walks.</li><li><b>Garden.</b> Pick a tool from the bar, then tap a plant. The eye button leans in close, and the ladder button climbs up to the hanging baskets.</li>':'<li><b>Look and walk.</b> Click the view, then move the mouse to look. W A S D walk, Shift runs, Space jumps, C crouches. Esc gives you the pointer back.</li><li><b>Garden.</b> Keys 1 to 9 or the mouse wheel pick a tool. Aim and click. There are no hands, just the tools.</li><li><b>Look closely.</b> Aim at a plant and press E for a free camera you can fly anywhere.</li><li><b>Up high.</b> L brings the stepladder for the hanging baskets. H lists every control, and a game controller works too.</li>'}<li>Time runs at real speed. The speed button and Skip make it go faster, and a helper waters and tidies while time flies.</li></ul><p>The card on the left always has something to do next.</p><div class="bt"><button class="go" data-a="close">Start growing</button>${W.t>1?'':'<button data-a="sheet" data-v="start">Choose a different start</button>'}</div>`]};
