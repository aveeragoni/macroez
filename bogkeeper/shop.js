/* Bogkeeper shop for real money (macroez.com and the Windows app only). The prices, the payment page and the list of who owns what
   all live on the server (app/shop/index.ts); this only shows them. Card details are typed on Stripe's page and never touch the game.
   Nothing shows here until the server says the shop is open for this player. */
(function(){'use strict';
const O=window.Online;if(!O)return;
/* Supabase shows this function as "shop", but its address kept the name it was made with */
const URL0=O.url+'/functions/v1/smart-service',INFO='https://macroez.com/bogkeeper/shop.html',KEEP='bogkeeper-owned',PAYING='bogkeeper-paying';
const IS={grown:`Pick any ${GROWN} plants from the shop, full grown, for free. You get ${GROWN} in every greenhouse you start.`,
  rare:'One of each, full grown: '+RARE.map(k=>SP(kind(k)).short).join(', ')+'. You get them in every greenhouse you start.',
  collect:'Six famous plants that are only sold here, one of each, full grown: '+COLLECT.map(k=>SP(kind(k)).short).join(', ')+'.',
  land:'Every greenhouse size, every house and every farm building, free to put up in every greenhouse you start.',
  mansion:'A glass-roofed mansion with its own room for every kind of carnivorous plant, '+HOMEX.mn.spots.length+' places in all. Each room keeps the weather its plants like.',
  ...Object.fromEntries(MAGIC.map(k=>[k,FORMS[k].look+' A made-up plant, full grown, one in every greenhouse you start.'])),
  all:'Everything on this page, for less: all the plants, all the buildings and the mansion.'};
const cash=c=>'$'+(c/100).toFixed(2),names=L=>L.map(k=>(Shop.items.find(i=>i.id===k)||{}).name||k);
const Shop=window.Shop={open:false,test:false,items:[],owned:[],wait:null,pick:null,err:'',
  own(k){return this.owned.includes(k)||(this.owned.includes('all')&&k in IS)},
  /* what this player owned last time, so it works offline too. The server's answer replaces it */
  recall(){try{const k=JSON.parse(localStorage.getItem(KEEP)||'null');if(k&&O.user&&k.uid===O.user.id)this.owned=k.owned}catch(e){}},
  async call(q,body){const{data}=await O.sb.auth.getSession(),tok=data&&data.session&&data.session.access_token;if(!tok)throw new Error('Sign in first.');
    const r=await fetch(URL0+(q||''),{method:body?'POST':'GET',cache:'no-store',headers:{apikey:O.key,Authorization:'Bearer '+tok,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||j.message||'The shop didn’t answer ('+r.status+').');return j},
  /* payment pages that were opened and not heard from yet. They are kept on this computer, so closing or reloading the game loses nothing */
  paying(L){try{const all=JSON.parse(localStorage.getItem(PAYING)||'[]').filter(x=>Date.now()-x.t<2592e5),me=x=>O.user&&x.uid===O.user.id;if(L){localStorage.setItem(PAYING,JSON.stringify([...all.filter(x=>!me(x)),...L].slice(-12)));return L}return all.filter(me)}catch(e){return L||[]}},
  /* ask the shop about each of them again */
  async check(item){if(this.checking||!O.user)return;this.checking=true;this.seen=Date.now();try{for(const x of this.paying())if((!item||x.item===item)&&!this.own(x.item))await this.load(x.id)}finally{this.checking=false}},
  async load(ses){if(!O.user||!O.prof)return;const uid=O.user.id;let j;try{j=await this.call(ses?'?session='+encodeURIComponent(ses):'')}catch(e){if(ses){this.warn='The payment could not be checked just now. The game keeps trying.'+(this.test?' ('+e.message+')':'');this.show()}return false}if(!O.user||O.user.id!==uid)return;this.warn='';
    const had=this.owned.slice();this.open=!!j.open;this.test=!!j.test;this.items=(j.items||[]).filter(i=>IS[i.id]);this.owned=Array.isArray(j.owned)?j.owned.filter(k=>IS[k]):[];
    try{localStorage.setItem(KEEP,JSON.stringify({uid,owned:this.owned}))}catch(e){}if(j.note)this.warn=j.note;
    const got=this.owned.filter(k=>!had.includes(k)),P=this.paying(),mine=got.filter(k=>P.some(x=>x.item===k));if(P.some(x=>this.own(x.item)))this.paying(P.filter(x=>!this.own(x.item)));
    if(mine.length){if(this.wait&&this.own(this.wait.item)){this.wait=null;this.pick=null}this.err='';Snd.good();UI.say('Thank you! '+names(mine).join(' and ')+(mine.length>1?' are':' is')+' yours.','good');if(!O.visiting&&!Trip.on){UI.sheet('real');return true}}
    this.show();return true},
  show(){if(/^(specials|real|realbuy)$/.test(UI.open||''))UI.sheet(UI.open)},
  clear(){this.open=false;this.items=[];this.owned=[];this.wait=null;this.pick=null;this.err=this.warn=''},
  /* the payment page opens in its own tab. Keep asking until the purchase shows up */
  async start(k){const it=this.items.find(i=>i.id===k);if(!it)return;this.pick=k;this.err='';this.wait=null;this.busy=true;UI.sheet('realbuy');
    try{if(this.paying().some(x=>x.item===k)){await this.check(k);if(this.own(k)){this.busy=false;return}}const j=await this.call('',{item:k});this.wait={item:k,id:j.id,url:j.url,t0:Date.now(),went:false}}catch(e){this.err=e.message}this.busy=false;if(UI.open==='realbuy')UI.sheet('realbuy')},
  async poll(){const w=this.wait;if(!w||!w.went){if(!document.hidden&&O.user&&O.prof&&this.paying().length){const t=Math.max(...this.paying().map(x=>x.t));if(Date.now()-(this.seen||0)>(Date.now()-t<36e5?3e4:9e5))this.check()}return}if(this.asking||Date.now()-w.t0>36e5)return;if(document.hidden||Date.now()-(this.last||0)<(Date.now()-w.t0<6e5?5000:30000))return;this.last=Date.now();this.asking=true;try{await this.load(w.id)}finally{this.asking=false}}};
Paid.own=k=>!O.visiting&&Shop.own(k);

const SICO={grown:['pitcher','5 grown plants'],rare:['star','Rare plants'],collect:['flower','Collector plants'],land:['glass','All buildings'],mansion:['mansion','The mansion'],all:['gift','Everything'],...Object.fromEntries(MAGIC.map(k=>[k,['moon',FORMS[k].short]]))},ORD=Object.keys(SICO);
/* handing over what was bought. n: how much is still waiting in this greenhouse, w: the word on the tile */
const unbuilt=()=>FARM.filter(f=>!(W.exp||{})[f.id]).length+WINGS.length-(W.ext||0)+HOMESOLD.filter(k=>!Homes.own(k)).length;
/* unpack every plant of one collection */
const unpack=(L,mine,word)=>({n:()=>L.filter(mine).length,w:n=>'Get '+n,go(){let c=0,p=null,why='';for(const k of L.filter(mine)){const q=buy(k,true,true);if(typeof q==='string'){why=q;break}(W.pr=W.pr||{})[k]=W.t||1e-6;p=q;c++}if(c){Snd.good();Save.write();Views.sync(0,Play.T);UI.sheet(null);UI.tool('look');Cam.focus(p)}UI.say((c?c+' '+word+' '+(c===1?'plant has':'plants have')+' arrived in boxes. ':'')+why,why?'warn':'good')}});
const GIVE={grown:{n:()=>Paid.left(),w:n=>'Pick '+n,go(){UI.sheet('shop');UI.say('Flip to any plant and press Grown. '+Paid.left()+' are free.','good')}},
  rare:unpack(RARE,k=>Paid.rare(k),'rare'),collect:unpack(COLLECT,k=>Paid.col(k),'collector'),
  land:{n:()=>Paid.has('land')?unbuilt():0,w:()=>'Build',go(){W.exp=W.exp||{};for(const f of FARM)if(!W.exp[f.id]){W.exp[f.id]=W.t||1e-6;goal('farm'+FARM.indexOf(f))}while((W.ext||0)<WINGS.length){W.ext=(W.ext||0)+1;goal('wing'+W.ext)}
    for(const k of HOMESOLD)if(!Homes.own(k)){(W.homes=W.homes||{})[k]={t:W.t||1e-6};Homes.set(k);goal('home_'+k)}Farm.sync();Snd.good();G.shadowDirty=3;UI.cash();Save.write();UI.sheet(null);UI.say('Everything is built: three wings, the whole farm and both houses. The farm is through the east door; the houses are under Travel.','good')}},
  mansion:{n:()=>Paid.has('mansion')&&Homes.at!=='mn'?1:0,w:()=>'Go',go(){UI.sheet(null);Homes.go('mn')}},
  ...Object.fromEntries(MAGIC.map(k=>[k,unpack([k],k=>Paid.magic(k),'magic')]))};
/* magic plants show their picture, everything else an icon */
const face=k=>MAGIC.includes(k)?{img:k}:{ic:SICO[k][0]};
const getTile=k=>{const n=GIVE[k].n();return n?tile({a:'realget',v:k,...face(k),n:SICO[k][1],ok:1,p:MAGIC.includes(k)?'Get':GIVE[k].w(n),i:IS[k]}):''},waiting=()=>Object.keys(GIVE).map(getTile).filter(Boolean);
/* big tiles for the sets, then small picture tiles for the single plants */
const two=(L,id,f,head)=>{const a=L.filter(x=>!MAGIC.includes(id(x))),b=L.filter(x=>MAGIC.includes(id(x)));return(a.length?tiles(a.map(f),'big'):'')+(b.length?(head||'')+tiles(b.map(f)):'')};
SHEETS.real=function(){if(!Shop.open&&!Shop.owned.length)return['Real-money shop','<p>The real-money shop is closed right now.</p>'];
  const buy1=i=>tile({a:'realask',v:i.id,...face(i.id),n:SICO[i.id][1],p:cash(i.cents),i:IS[i.id]+' It works in all your greenhouses, except in Real life mode.'}),mine=Object.keys(GIVE).filter(k=>Shop.own(k)),L=Shop.items.filter(i=>!Shop.own(i.id)).sort((a,b)=>ORD.indexOf(a.id)-ORD.indexOf(b.id)),P=Shop.paying();
  return['Real-money shop',(Shop.warn?`<p class="onerr">${esc(Shop.warn)}</p>`:'')+(mine.length?`<h3>${ic('gift')}Yours</h3>${W.real?'<p class="warn">'+ic('info')+'Extras do not work in a Real life mode greenhouse.</p>':''}`+two(mine,k=>k,k=>getTile(k)||tile({...face(k),n:SICO[k][1],ok:1,p:W.real?'Off here':'Done',i:IS[k]})):'')+
   (L.length?(mine.length?`<h3>${ic('card')}More</h3>`:'')+`<p class="lead"><b>Real money</b>, paid once. The whole game works without it.</p>${Shop.test?'<p class="onerr">Test shop: only you see it, and no real money moves. Card 4242 4242 4242 4242, any future date, any three digits.</p>':''}`+two(L,i=>i.id,buy1,`<h3>${ic('moon')}Magic plants<small>made up, sold one by one</small></h3>`):'')+
   (P.length?`<div class="acts">${btn('redo','I paid: check again','recheck','',{i:'Asks the shop again about a payment that has not arrived yet.'})}</div>`:'')+
   `<p class="fine">An adult has to do the paying. <a href="${INFO}" target="_blank" rel="noopener">Refunds and contact</a></p>`]};
SHEETS.realbuy=function(){const i=Shop.items.find(x=>x.id===Shop.pick);if(!i)return SHEETS.real();const w=Shop.wait;
  return[i.name,(MAGIC.includes(i.id)?`<div class="bigp">${pic(i.id)}</div>`:`<div class="big1">${ic(SICO[i.id][0])}</div>`)+`<p>${IS[i.id]}</p><p><b>${cash(i.cents)} in real money</b>, paid once. ${Shop.test?'This is the test shop, so nothing is really paid.':'If you are under 18, ask a parent or guardian to do this part with their own card.'}</p>`+
   (Shop.err?`<p class="onerr">${esc(Shop.err)}</p><div class="acts">${btn('redo','Try again','realask',i.id,{c:'go'})}</div>`:
    !w?'<p>Getting the payment page ready…</p>':
    `<div class="acts"><a class="ac go paylink" href="${esc(w.url)}" target="_blank" rel="noopener" data-a="realgo">${ic('card')}<span>${w.went?'Open the payment page again':'Go to the payment page'}</span></a>${btn('close','Not now','sheet','real')}</div>${w.went?'<p>Waiting for the payment. Come back here when it is done: it unlocks by itself within a few seconds.</p>':''}`)+(Shop.warn?`<p class="onerr">${esc(Shop.warn)}</p>`:'')+
   `<p class="fine">The payment page belongs to Stripe. The game never sees the card. You can ask for the money back within 14 days: <a href="${INFO}" target="_blank" rel="noopener">refunds and contact</a>.</p>`]};
Object.assign(UI.A,{realask(v){Shop.start(v)},realget(v){if(GIVE[v]&&GIVE[v].n())GIVE[v].go()},recheck(){UI.say('Checking…');Shop.check().then(()=>{if(Shop.paying().length)UI.say(Shop.warn||'No finished payment found yet. If you paid, try again in a minute.')})},realgo(){if(Shop.wait){const w=Shop.wait;Shop.paying([...Shop.paying().filter(x=>x.id!==w.id),{uid:O.user.id,id:w.id,item:w.item,t:Date.now()}]);Shop.wait.went=true;Shop.wait.t0=Date.now();setTimeout(()=>{if(UI.open==='realbuy')UI.sheet('realbuy')},300)}}});
/* what the Specials counter may offer for real money here, and why not */
UI.paid=k=>Shop.open&&!O.visiting&&!W.real&&(!k||Shop.items.some(i=>i.id===k));
UI.paidCash=k=>{const i=Shop.items.find(i=>i.id===k);return i?cash(i.cents):''};
UI.paidWhy=()=>O.visiting?'Go home to buy this.':!O.user?'Sign in under Online first. This costs real money.':'The real-money shop is closed right now.';
UI.A.paid=v=>{if(UI.paid(v))Shop.start(v);else UI.say(W.real?'Extras do not work in Real life mode.':UI.paidWhy())};
/* a way in from the Specials counter */
{UI.realTile=()=>O.visiting?'':W.real?(Shop.owned.length?tile({ic:'card',n:'Your extras',s:'Off here',i:'What you bought does not work in a Real life mode greenhouse. Start a Relaxed one to use it.'}):''):(Shop.open?tile({a:'sheet',v:'real',ic:'card',n:'Real money',s:Shop.test?'Test shop':'',p:'Open',i:'Extras that cost real money. An adult has to pay.'}):'');
 const h0=SHEETS.hello;SHEETS.hello=function(){const r=h0.apply(this,arguments);if(waiting().length)r[1]=r[1].replace(/<\/div>$/,btn('gift','Your extras','sheet','real')+'</div>');return r};
 const sh0=UI.sheet.bind(UI);UI.sheet=function(k){if(O.visiting&&/^real/.test(k||''))return UI.say('Go home to do that.');return sh0(k)}}
/* signing in loads what you own; signing out forgets it */
{const c0=O.connect,o0=O.out;O.connect=async function(){Shop.recall();const r=await c0.apply(this,arguments);Shop.load().then(()=>Shop.check());return r};O.out=function(){Shop.clear();return o0.apply(this,arguments)}}
setInterval(()=>Shop.poll(),1000);
})();
