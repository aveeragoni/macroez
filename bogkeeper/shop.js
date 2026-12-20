/* Bogkeeper shop for real money (macroez.com and the Windows app only). The prices, the payment page and the list of who owns what
   all live on the server (app/shop/worker/worker.js); this only shows them. Card details are typed on Stripe's page and never touch the game.
   Nothing shows here until the server says the shop is open for this player. */
(function(){'use strict';
const O=window.Online;if(!O)return;
/* the shop has its own server program on Cloudflare: app/shop/worker. Accounts stay on Supabase */
const URL0='https://shop.macroez.com/',INFO='https://macroez.com/bogkeeper/shop.html',KEEP='bogkeeper-owned',PAYING='bogkeeper-paying';
const IS={grown:`Pick any ${GROWN} plants from the shop, full grown, for free. You get ${GROWN} in every greenhouse you start.`,
  rare:'One of each, full grown: '+RARE.map(k=>SP(kind(k)).short).join(', ')+'. You get them in every greenhouse you start.',
  collect:'Six famous plants that are only sold here, one of each, full grown: '+COLLECT.map(k=>SP(kind(k)).short).join(', ')+'.',
  land:'Every greenhouse size, every house and every farm building, free to put up in every greenhouse you start.',
  mansion:'A glass-roofed mansion with its own room for every kind of carnivorous plant, '+HOMEX.mn.spots.length+' places in all. Each room keeps the weather its plants like.',
  ...Object.fromEntries(MAGIC.map(k=>[k,FORMS[k].look+' A made-up plant, full grown, one in every greenhouse you start.'])),
  glass:'Turns one plant of your choice to clear glass, so you can see the bugs and the fluid inside. Each one you buy gives you one in every greenhouse you start.',
  all:'All the plants, all the buildings and the mansion, for less. Glass plants and Trap Coins are separate.'};
const cash=c=>'$'+(c/100).toFixed(2),nm=n=>fmtN(n)+' Trap Coins';
/* things that can be bought again and again: coins, and glass for one plant at a time */
const pack=k=>/^coins\d+$/.test(k),many=k=>k==='glass'||pack(k);
/* what one coin costs in a pack, and what the pack gives on top of the price of the dearest one */
const rate=p=>p.cents/p.coins,ct=p=>rate(p).toFixed(2)+'¢ a coin',base=()=>Math.max(...Shop.packs.map(rate)),more=p=>Math.round((base()/rate(p)-1)*100),extra=p=>Math.round(p.coins-p.cents/base());
/* ---------- tasks: coins for things done in the greenhouse. How many coins, and that each one pays only once, is up to the server ---------- */
const G1=k=>()=>W.goals&&W.goals[k]?1:0,ST=k=>()=>+((W.stats||{})[k])||0;
const TASKS=[['catch10','trap','Ten down','Your plants catch 10 insects',10,ST('caught')],['net','feed','Good with a net','Catch 5 insects yourself, with the net',5,ST('net')],['fed10','feed','Dinner time','Feed your plants by hand 10 times',10,ST('fed')],
  ['flower','flower','In bloom','One of your plants opens a flower',1,G1('flower')],['notes','cam','Wild photo','Photograph a plant growing wild on a trip',1,G1('notes')],['pit5','pitcher','Five pitchers','Five new pitchers open on your hanging plants',5,ST('pitchers')],
  ['seed','seeds','Seed keeper','Harvest ripe seed',1,G1('seed')],['sprout','sprout','From nothing','Grow a seedling from seed',1,G1('sprout')],['divide','split','Split the clump','Divide a plant while repotting it',1,G1('divide')],['sell5','coin','Open for business','Sell 5 plants',5,ST('sold')],
  ['cutting','trim','Two from one','Root a cutting',1,G1('cutting')],['letters','mail','Good neighbour','Answer 5 letters',5,ST('letters')],['wild','trip','Seed hunter','Bring home wild seed, with a permit',1,G1('wild')],
  ['alive12','pot','Full shelves','Have 12 living plants at the same time',12,()=>W.plants.filter(p=>p.stage==='plant'&&p.h>0).length],['trips3','trip','Explorer','Visit 3 different places',3,()=>Object.keys(W.trips||{}).length],['winter','snow','Through the winter','Bring a resting plant back to growth in spring',1,G1('winter')],
  ['ten','log','Ten kinds','Grow 10 different kinds over time',1,G1('ten')],['ribbon','ribbon','Best in show','Win a blue ribbon',1,G1('ribbon')],['hybrid','pollinate','Plant breeder','Raise and name your own hybrid',1,G1('hybrid')],
  ['catch100','trap','Hundred down','Your plants catch 100 insects',100,ST('caught')],['grex3','flower','Three crosses','Make 3 of the named hybrids by crossing plants',3,()=>Object.keys(W.grex||{}).length],['more','star','Collector','Grow 25 different kinds over time',1,G1('more')]]
  .map(([id,ic,n,d,need,at])=>({id,ic,n,d,need,at}));
const Tasks={told:null,
  on(){return Shop.open&&!O.visiting&&this.list().length>0},
  list(){return TASKS.filter(t=>Shop.tasks[t.id]>0)},
  got(t){return Shop.done.includes(t.id)},
  /* a sandbox has every plant and endless money, so nothing done there counts */
  at(t){return W.sandbox?0:Math.min(t.need,Math.floor(t.at())||0)},
  ready(){return this.on()?this.list().filter(t=>!this.got(t)&&this.at(t)>=t.need):[]},
  /* say once that coins are waiting */
  look(){if(UI.open||document.hidden||Trip.on||!O.user||!this.on())return;const L=this.ready(),N=this.told?L.filter(t=>!this.told.has(t.id)):L;this.told=this.told||new Set();if(!N.length)return;for(const t of N)this.told.add(t.id);
    UI.say(N.length===1?'Task done: '+N[0].n+'. Get your '+Shop.tasks[N[0].id]+' Trap Coins in the Book, under Tasks.':N.length+' tasks are done. Get your Trap Coins in the Book, under Tasks.','good')},
  async take(v){if(this.busy)return;const L=this.ready().filter(t=>v==='all'||t.id===v).map(t=>t.id);if(!L.length)return;this.busy=true;const uid=O.user.id;
    try{const j=await Shop.call('',{tasks:L});if(!O.user||O.user.id!==uid)return;Shop.take(j);Snd.coin();Snd.good();UI.say(j.earned?'You earned '+nm(j.earned)+'.':'You already had those coins.','good')}catch(e){UI.say(e.status?e.message:'The shop didn’t answer. Try again: nothing is lost.','warn')}finally{this.busy=false}if(UI.open==='tasks')UI.sheet('tasks')}};
const Shop=window.Shop={open:false,test:false,items:[],packs:[],owned:[],coins:0,glass:0,tasks:{},done:[],wait:null,pick:null,err:'',cerr:'',
  own(k){return!many(k)&&(this.owned.includes(k)||(this.owned.includes('all')&&k in IS))},
  item(k){return this.items.find(i=>i.id===k)||this.packs.find(i=>i.id===k)},
  /* what this player owned last time, so it works offline too. The server's answer replaces it */
  recall(){try{const k=JSON.parse(localStorage.getItem(KEEP)||'null');if(k&&O.user&&k.uid===O.user.id)this.take(k)}catch(e){}},
  /* what the server says this player has */
  take(j){this.owned=Array.isArray(j.owned)?j.owned.filter(k=>IS[k]):[];this.coins=Math.max(0,+j.coins||0);this.glass=Math.max(0,+j.glass||0);this.done=Array.isArray(j.done)?j.done.filter(k=>typeof k==='string'):[];try{localStorage.setItem(KEEP,JSON.stringify({uid:O.user.id,owned:this.owned,coins:this.coins,glass:this.glass,done:this.done}))}catch(e){}},
  async call(q,body){const{data}=await O.sb.auth.getSession(),tok=data&&data.session&&data.session.access_token;if(!tok)throw new Error('Sign in first.');
    const r=await fetch(URL0+(q||''),{method:body?'POST':'GET',cache:'no-store',headers:{Authorization:'Bearer '+tok,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error||j.message||'The shop didn’t answer ('+r.status+').'),{status:r.status});return j},
  /* payment pages that were opened and not heard from yet. They are kept on this computer, so closing or reloading the game loses nothing */
  paying(L){try{const all=JSON.parse(localStorage.getItem(PAYING)||'[]').filter(x=>Date.now()-x.t<2592e5),me=x=>O.user&&x.uid===O.user.id;if(L){localStorage.setItem(PAYING,JSON.stringify([...all.filter(x=>!me(x)),...L].slice(-12)));return L}return all.filter(me)}catch(e){return L||[]}},
  /* ask the shop about each of them again */
  async check(item){if(this.checking||!O.user)return;this.checking=true;this.seen=Date.now();try{for(const x of this.paying())if((!item||x.item===item)&&!this.own(x.item))await this.load(x.id)}finally{this.checking=false}},
  async load(ses){if(!O.user||!O.prof)return;const uid=O.user.id;let j;try{j=await this.call(ses?'?session='+encodeURIComponent(ses):'')}catch(e){if(ses){this.warn='The payment could not be checked just now. The game keeps trying.'+(this.test?' ('+e.message+')':'');this.show()}return false}if(!O.user||O.user.id!==uid)return;this.warn='';
    const had=this.owned.slice();this.open=!!j.open;this.test=!!j.test;this.only=!!j.only;this.items=(j.items||[]).filter(i=>IS[i.id]);this.packs=(j.packs||[]).filter(i=>pack(i.id));this.tasks=j.tasks&&typeof j.tasks==='object'?j.tasks:{};this.take(j);if(j.note)this.warn=j.note;
    const P=this.paying(),hit=ses&&j.got&&P.find(x=>x.id===ses),mine=this.owned.filter(k=>!had.includes(k)&&P.some(x=>x.item===k)),done=x=>this.own(x.item)||x===hit;if(hit&&many(hit.item))mine.push(hit.item);
    if(P.some(done))this.paying(P.filter(x=>!done(x)));if(mine.length){this.arrived(mine);return true}this.show();return true},
  /* something was paid for, by card or with coins: say so, and go to where it can be used */
  arrived(L){const w=this.wait,at=UI.open,N=L.map(k=>(this.item(k)||{}).name||(pack(k)?nm(+k.slice(5)):k));if(w&&L.includes(w.item)){this.wait=null;this.pick=null}this.err=this.cerr='';Snd.good();UI.say('Thank you! '+N.join(' and ')+(N.length>1||/s$/.test(N[0])?' are':' is')+' yours.','good');if(O.visiting||Trip.on)return;
    const g=L.includes('glass')&&this.tgt;if(g){this.tgt=null;if(at==='realbuy'&&Glass.use(g))return}
    const k=this.want,i=L.some(pack)&&this.item(k);if(i&&this.coins>=i.coins&&!this.own(k)){this.want=null;this.start(k);return}UI.sheet('iap')},
  show(){if(/^(specials|iap|realbuy|tasks)$/.test(UI.open||''))UI.sheet(UI.open)},
  clear(){this.open=false;this.items=[];this.packs=[];this.owned=[];this.coins=this.glass=0;this.tasks={};this.done=[];Tasks.told=null;this.wait=this.pick=this.tgt=this.want=this.once=null;this.err=this.warn=this.cerr=''},
  /* the payment page opens in its own tab. Keep asking until the purchase shows up */
  async start(k){if(!this.item(k))return;this.pick=k;this.err=this.cerr='';this.wait=null;UI.sheet('realbuy');const here=()=>UI.open==='realbuy'&&this.pick===k;
    try{if(this.paying().some(x=>x.item===k)){await this.check(k);if(this.own(k)||!here())return}const j=await this.call('',{item:k});if(this.pick===k)this.wait={item:k,id:j.id,url:j.url,t0:Date.now(),went:false}}catch(e){if(this.pick===k)this.err=e.message}if(here())UI.sheet('realbuy')},
  /* pay with Trap Coins. Every press has its own number, kept until the shop gives a clear answer, so trying again after a lost answer never pays twice */
  async spend(k){const i=this.item(k);if(!i||!i.coins||pack(k)||this.busy)return;if(this.coins<i.coins)return UI.say('You need '+nm(i.coins-this.coins).replace(' Trap',' more Trap')+'.');
    this.busy=true;this.cerr='';if(!this.once||this.once.k!==k)this.once={k,id:(Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,10))};const uid=O.user.id;UI.sheet('realbuy');
    try{const j=await this.call('',{item:k,pay:'coins',once:this.once.id});this.once=null;if(!O.user||O.user.id!==uid)return;this.take(j);this.busy=false;this.wait=null;this.pick=null;this.arrived([k])}
    catch(e){if(e.status&&e.status<500){this.once=null;this.load()}this.cerr=e.status?e.message:'The shop didn’t answer. Try again: you will not pay twice.'}finally{this.busy=false}if(UI.open==='realbuy')UI.sheet('realbuy')},
  async poll(){const w=this.wait;if(!w||!w.went){if(!document.hidden&&O.user&&O.prof&&this.paying().length){const t=Math.max(...this.paying().map(x=>x.t));if(Date.now()-(this.seen||0)>(Date.now()-t<36e5?3e4:9e5))this.check()}return}if(this.asking||Date.now()-w.t0>36e5)return;if(document.hidden||Date.now()-(this.last||0)<(Date.now()-w.t0<6e5?5000:30000))return;this.last=Date.now();this.asking=true;try{await this.load(w.id)}finally{this.asking=false}}};
Paid.own=k=>!O.visiting&&Shop.own(k);
Paid.glassN=()=>O.visiting?0:Shop.glass;

const SICO={grown:['pitcher','5 grown plants'],rare:['star','Rare plants'],collect:['flower','Collector plants'],land:['glass','All buildings'],mansion:['mansion','The mansion'],glass:['gem','Glass plants'],all:['gift','Everything'],...Object.fromEntries(MAGIC.map(k=>[k,['moon',FORMS[k].short]]))};
/* handing over what was bought. n: how much is still waiting in this greenhouse, w: the word on the tile */
const unbuilt=()=>FARM.filter(f=>!(W.exp||{})[f.id]).length+WINGS.length-(W.ext||0)+HOMESOLD.filter(k=>!Homes.own(k)).length;
/* unpack every plant of one collection */
const unpack=(L,mine,word)=>({n:()=>L.filter(mine).length,w:n=>'Get '+n,go(){let c=0,p=null,why='';for(const k of L.filter(mine)){const q=buy(k,true,true);if(typeof q==='string'){why=q;break}(W.pr=W.pr||{})[k]=W.t||1e-6;p=q;c++}if(c){Snd.good();Save.write();Views.sync(0,Play.T);UI.sheet(null);UI.tool('look');Cam.focus(p)}UI.say((c?c+' '+word+' '+(c===1?'plant has':'plants have')+' arrived in boxes. ':'')+why,why?'warn':'good')}});
const GIVE={grown:{n:()=>Paid.left(),w:n=>'Pick '+n,go(){UI.sheet('shop');UI.say('Flip to any plant and press Grown. '+Paid.left()+' are free.','good')}},
  rare:unpack(RARE,k=>Paid.rare(k),'rare'),collect:unpack(COLLECT,k=>Paid.col(k),'collector'),
  land:{n:()=>Paid.has('land')?unbuilt():0,w:()=>'Build',go(){W.exp=W.exp||{};for(const f of FARM)if(!W.exp[f.id]){W.exp[f.id]=W.t||1e-6;goal('farm'+FARM.indexOf(f))}while((W.ext||0)<WINGS.length){W.ext=(W.ext||0)+1;goal('wing'+W.ext)}
    for(const k of HOMESOLD)if(!Homes.own(k)){(W.homes=W.homes||{})[k]={t:W.t||1e-6};Homes.set(k);goal('home_'+k)}Farm.sync();Snd.good();G.shadowDirty=3;UI.cash();Save.write();UI.sheet(null);UI.say('Everything is built: three wings, the whole farm and both houses. The farm is through the east door; the houses are under Travel.','good')}},
  glass:{n:()=>Paid.glass(),w:n=>'Use '+n,go(){UI.A.glasspage('')}},
  mansion:{n:()=>Paid.has('mansion')&&Homes.at!=='mn'?1:0,w:()=>'Go',go(){UI.sheet(null);Homes.go('mn')}},
  ...Object.fromEntries(MAGIC.map(k=>[k,unpack([k],k=>Paid.magic(k),'magic')]))};
/* magic plants show their picture, everything else an icon */
const face=k=>MAGIC.includes(k)?{img:k}:{ic:SICO[k][0]};
const getTile=k=>{const n=GIVE[k].n();return n?tile({a:'realget',v:k,...face(k),n:SICO[k][1],ok:1,p:MAGIC.includes(k)?'Get':GIVE[k].w(n),i:IS[k]}):''},waiting=()=>W.real?[]:Object.keys(GIVE).filter(k=>k!=='mansion').map(getTile).filter(Boolean);
const refunds=`<a href="${INFO}" target="_blank" rel="noopener">Refunds and contact</a>`;
/* the top of the In-App Purchases tab (the rest of it is in js/pages.js): what is waiting for you, and Trap Coins */
UI.iapTop=function(){const Y=waiting(),warn=Shop.warn?`<p class="onerr">${esc(Shop.warn)}</p>`:'';
  if(W.real)return`<p class="warn">${ic('info')}Extras do not work in a Real life mode greenhouse. There, everything is earned. Start a Relaxed one to use them.</p>`;
  return warn+(Y.length?`<h3>${ic('gift')}Ready for you</h3>`+tiles(Y):'')+
   (Shop.open?`<p class="lead">Everything below costs <b>real money</b>: pay by card, or with Trap Coins. The whole game works without it.</p>${Shop.test?'<p class="onerr">Test shop: only you see it, and no real money moves. Card 4242 4242 4242 4242, any future date, any three digits.</p>':Shop.only?'<p class="onerr">Only you can see this shop for now, but the money is real.</p>':''}`+
     (Shop.packs.length?`<h3 id="tcoins">${ic('trapcoin')}Trap Coins<small>You have ${fmtN(Shop.coins)}. Bigger packs cost less per coin.</small></h3>`+tiles(Shop.packs.map(p=>tile({a:'realask',v:p.id,ic:'trapcoin',tint:'#9a6a12',n:fmtN(p.coins)+(more(p)>0?` <em style="font-style:normal;font-size:.8em;color:var(--green)">+${more(p)}%</em>`:''),s:ct(p),p:cash(p.cents),i:nm(p.coins)+', '+ct(p)+'.'+(extra(p)>0?' That is '+extra(p)+' more coins than at the price of the smallest pack.':'')+' They never expire. An adult has to pay.'})),'sm')+
      (Tasks.on()?`<div class="acts">${btn('goals','Earn coins','sheet','tasks',{c:Tasks.ready().length?'go':'',p:Tasks.ready().length?Tasks.ready().length+' ready':'Free',i:'Do tasks in your greenhouse and get Trap Coins for free.'})}</div>`:''):''):
   !O.user?`<p class="lead">These cost <b>real money</b>. Sign in first, so they stay yours.</p><div class="acts">${btn('user','Sign in','sheet','online',{c:'go'})}</div>`:'<p class="lead">The shop for real money is closed right now.</p>')};
UI.iapFoot=()=>(Shop.paying().length?`<div class="acts">${btn('redo','I paid: check again','recheck','',{i:'Asks the shop again about a payment that has not arrived yet.'})}</div>`:'')+`<p class="fine">An adult has to do the paying. ${refunds}</p>`;
/* the tasks for coins, on the Tasks page of the Book, under the quick ones (js/jobs.js) */
UI.coinTasks=function(){if(!Tasks.on())return'';const R=Tasks.ready(),L=Tasks.list(),o=t=>Tasks.got(t)?-1:Tasks.at(t)/t.need,sum=R.reduce((n,t)=>n+Shop.tasks[t.id],0);
  return`<h3>${ic('trapcoin')}Trap Coin tasks <small>Each pays once</small></h3>`+facts([fact('trapcoin',fmtN(Shop.coins)+' Trap Coins'),fact('check',L.filter(t=>Tasks.got(t)).length+' / '+L.length+' done')])+(W.sandbox?`<p class="warn">${ic('info')}Tasks do not count in a sandbox greenhouse.</p>`:'')+
   (R.length>1?`<div class="acts">${btn('trapcoin','Get all','taskget','all',{c:'go',p:'+'+sum})}</div>`:'')+
   tiles(L.slice().sort((a,b)=>o(b)-o(a)).map(t=>{const d=Tasks.got(t),r=R.includes(t),n=Shop.tasks[t.id];return tile({a:r?'taskget':null,v:t.id,ic:t.ic,n:t.n,ok:d,c:r?'best':'',s:d?'':r?'Done':t.need>1?fmtN(Tasks.at(t))+' / '+t.need:'',p:d?'':(r?'Get&nbsp;':'')+ic('trapcoin')+n,i:t.d+'. '+(d?'You already got the coins for this.':n+' Trap Coins.')})}),'sm')+
   `<p class="fine">Each task pays once for your account. What you have already done in this greenhouse counts.</p>`};
UI.A.taskget=v=>{Tasks.take(v)};
UI.coinTxt=()=>Shop.open&&Shop.packs.length?ic('trapcoin')+fmtN(Shop.coins):'';
/* one thing to buy: with coins, or by card */
SHEETS.realbuy=function(){const i=Shop.item(Shop.pick);if(!i)return SHEETS.iap();const w=Shop.wait,pk=pack(i.id),co=pk?0:i.coins||0,enough=Shop.coins>=co,err=t=>t?`<p class="onerr">${esc(t)}</p>`:'';
  return[i.name,`<div class="gd buy1">${MAGIC.includes(i.id)?`<figure>${pic(i.id)}</figure>`:`<div class="big1${pk?' gold':''}">${ic(pk?'trapcoin':SICO[i.id][0])}</div>`}<div class="inf"><h3>${esc(i.name)}</h3><p>${pk?'<b>'+ct(i)+'.</b> '+(extra(i)>0?'You get '+extra(i)+' more coins than at the price of the smallest pack. ':'')+'To spend on anything in this tab. They never expire. They only work in Bogkeeper, and they cannot be turned back into money or given to other players.':IS[i.id]}</p>`+
   (co?err(Shop.cerr)+`<div class="acts">${enough?btn('trapcoin',Shop.busy?'Paying…':'Use coins','coinpay',i.id,{c:'go',p:fmtN(co),off:Shop.busy,i:'Takes '+nm(co)+' straight away. You have '+fmtN(Shop.coins)+'.'}):btn('trapcoin','Get coins','coinget',i.id,{p:fmtN(co),i:'This costs '+nm(co)+'. You have '+fmtN(Shop.coins)+', so you need '+fmtN(co-Shop.coins)+' more.'})}</div>`:'')+
   (Shop.err?err(Shop.err)+`<div class="acts">${btn('redo','Try again','realask',i.id)}</div>`:
    !w?'<p>Getting the payment page ready…</p>':
    `<div class="acts"><a class="ac${co&&enough?'':' go'} paylink" href="${esc(w.url)}" target="_blank" rel="noopener" data-a="realgo">${ic('card')}<span>${w.went?'Open the payment page again':'Pay by card'}</span><b>${cash(i.cents)}</b></a></div>${w.went?'<p>Waiting for the payment. Come back here when it is done: it unlocks by itself within a few seconds.</p>':''}`)+err(Shop.warn)+
   `<div class="acts">${btn('prev','Back','sheet','iap')}</div></div></div>`+
   `<p class="fine">${Shop.test?'This is the test shop, so nothing is really paid. ':''}Paying by card is <b>real money</b>, paid once. If you are under 18, a parent or guardian has to do it with their own card. The payment page belongs to Stripe, and the game never sees the card. You can ask for the money back within 21 days. ${refunds}</p>`]};
Object.assign(UI.A,{realask(v){if(v!=='glass'&&!pack(v))Shop.tgt=null;Shop.start(v)},coinpay(v){Shop.spend(v)},coinget(v){Shop.want=v;UI.sheet('iap');const h=$('tcoins'),b=h&&h.nextElementSibling;if(b&&b.firstElementChild)Menu.to(b.firstElementChild)},
  realget(v){if(GIVE[v]&&GIVE[v].n())GIVE[v].go()},recheck(){UI.say('Checking…');Shop.check().then(()=>{if(Shop.paying().length)UI.say(Shop.warn||'No finished payment found yet. If you paid, try again in a minute.')})},realgo(){if(Shop.wait){const w=Shop.wait;Shop.paying([...Shop.paying().filter(x=>x.id!==w.id),{uid:O.user.id,id:w.id,item:w.item,t:Date.now()}]);Shop.wait.went=true;Shop.wait.t0=Date.now();setTimeout(()=>{if(UI.open==='realbuy')UI.sheet('realbuy')},300)}}});
/* what the menus may offer for real money here, and why not */
UI.paid=k=>Shop.open&&!O.visiting&&!W.real&&(!k||Shop.items.some(i=>i.id===k));
UI.paidCash=k=>{const i=Shop.item(k);return i?cash(i.cents):''};UI.paidCoins=k=>{const i=Shop.item(k);return i&&i.coins||0};
UI.paidWhy=()=>O.visiting?'Go home to buy this.':!O.user?'Sign in under Online first. This costs real money.':Shop.open?'This is not for sale yet.':'The shop for real money is closed right now.';
UI.A.paid=v=>{Shop.tgt=Shop.want=null;if(UI.paid(v))Shop.start(v);else UI.say(W.real?'Extras do not work in Real life mode.':UI.paidWhy())};
/* glass for one plant: g is a kind to buy, or one that is already growing here. It turns to glass as soon as it is paid */
UI.paidGlass=g=>{UI.A.paid('glass');if(UI.paid('glass'))Shop.tgt=g};
{const h0=SHEETS.hello;SHEETS.hello=function(){const r=h0.apply(this,arguments);if(waiting().length)r[1]=r[1].replace(/<\/div>$/,btn('gift','Your extras','sheet','iap')+'</div>');return r};
 const sh0=UI.sheet.bind(UI);UI.sheet=function(k){if(O.visiting&&/^(iap|real|tasks)/.test(k||''))return UI.say('Go home to do that.');return sh0(k)}}
/* signing in loads what you own; signing out forgets it */
{const c0=O.connect,o0=O.out;O.connect=async function(){Shop.recall();const r=await c0.apply(this,arguments);Shop.load().then(()=>Shop.check());return r};O.out=function(){Shop.clear();return o0.apply(this,arguments)}}
setInterval(()=>Shop.poll(),1000);setInterval(()=>Tasks.look(),4000);window.Tasks=Tasks;
})();
