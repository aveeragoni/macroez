/* Bogkeeper shop for real money (macroez.com and the Windows app only). The prices, the payment page and the list of who owns what
   all live on the server (app/shop/index.ts); this only shows them. Card details are typed on Stripe's page and never touch the game.
   Nothing shows here until the server says the shop is open for this player. */
(function(){'use strict';
const O=window.Online;if(!O)return;
/* Supabase shows this function as "shop", but its address kept the name it was made with */
const URL0=O.url+'/functions/v1/smart-service',INFO='https://macroez.com/bogkeeper/shop.html',KEEP='bogkeeper-owned';
const IS={speed:'Adds a faster time setting: a whole month passes every second.',
  grown:`Pick any ${GROWN} plants from the shop, full grown, for free. You get ${GROWN} in every greenhouse you start.`,
  rare:'One of each, full grown: '+RARE.map(k=>SP(kind(k)).short).join(', ')+'. You get them in every greenhouse you start.',
  land:'Every greenhouse size, every house and every farm building, free to put up in every greenhouse you start.',
  all:'All four of the above, for less.'};
const cash=c=>'$'+(c/100).toFixed(2),names=L=>L.map(k=>(Shop.items.find(i=>i.id===k)||{}).name||k);
const Shop=window.Shop={open:false,test:false,items:[],owned:[],wait:null,pick:null,err:'',
  own(k){return this.owned.includes(k)||(this.owned.includes('all')&&k in IS)},
  /* what this player owned last time, so it works offline too. The server's answer replaces it */
  recall(){try{const k=JSON.parse(localStorage.getItem(KEEP)||'null');if(k&&O.user&&k.uid===O.user.id)this.owned=k.owned}catch(e){}},
  async call(q,body){const{data}=await O.sb.auth.getSession(),tok=data&&data.session&&data.session.access_token;if(!tok)throw new Error('Sign in first.');
    const r=await fetch(URL0+(q||''),{method:body?'POST':'GET',cache:'no-store',headers:{apikey:O.key,Authorization:'Bearer '+tok,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||j.message||'The shop didn’t answer ('+r.status+').');return j},
  async load(ses){if(!O.user||!O.prof)return;const uid=O.user.id;let j;try{j=await this.call(ses?'?session='+encodeURIComponent(ses):'')}catch(e){return false}if(!O.user||O.user.id!==uid)return;
    const had=this.owned.slice();this.open=!!j.open;this.test=!!j.test;this.items=(j.items||[]).filter(i=>IS[i.id]);this.owned=Array.isArray(j.owned)?j.owned.filter(k=>IS[k]):[];
    try{localStorage.setItem(KEEP,JSON.stringify({uid,owned:this.owned}))}catch(e){}if(j.note)this.err=j.note;
    const got=this.owned.filter(k=>!had.includes(k));if(this.wait&&got.includes(this.wait.item)){this.wait=null;this.pick=null;this.err='';Snd.good();UI.say('Thank you! '+names(got).join(' and ')+(got.length>1?' are':' is')+' yours, in every greenhouse you have.','good');if(UI.open==='realbuy')UI.sheet('real')}
    if(/^(specials|real|realbuy)$/.test(UI.open||''))UI.sheet(UI.open);return true},
  clear(){this.open=false;this.items=[];this.owned=[];this.wait=null;this.pick=null},
  /* the payment page opens in its own tab. Keep asking until the purchase shows up */
  async start(k){const it=this.items.find(i=>i.id===k);if(!it)return;this.pick=k;this.err='';this.wait=null;this.busy=true;UI.sheet('realbuy');
    try{const j=await this.call('',{item:k});this.wait={item:k,id:j.id,url:j.url,t0:Date.now(),went:false}}catch(e){this.err=e.message}this.busy=false;if(UI.open==='realbuy')UI.sheet('realbuy')},
  async poll(){const w=this.wait;if(!w||!w.went||this.asking||Date.now()-w.t0>36e5)return;if(document.hidden||Date.now()-(this.last||0)<(Date.now()-w.t0<6e5?5000:30000))return;this.last=Date.now();this.asking=true;try{await this.load(w.id)}finally{this.asking=false}}};
Paid.own=k=>!O.visiting&&Shop.own(k);

SHEETS.real=function(){if(!Shop.open)return['Real-money shop','<p>The real-money shop is closed right now.</p>'];
  const row=i=>`<li><div><b>${i.name}</b><span>${IS[i.id]}</span></div>${Shop.own(i.id)?'<span class="have">Yours</span>':`<button data-a="realask" data-v="${i.id}">${cash(i.cents)}</button>`}</li>`;
  return['Real-money shop',`<p>These cost <b>real money</b>, paid once. You never need them: everything here can also be earned with the money you make in the game. They belong to your account, so they work in all your greenhouses, except in Real life mode.</p>${Shop.test?'<p class="onerr">Test shop: only you can see it, and no real money moves. Pay with the card number 4242 4242 4242 4242, any future date and any three digits.</p>':''}${Shop.err?`<p class="onerr">${esc(Shop.err)}</p>`:''}<ul class="rows sup">${Shop.items.map(row).join('')}</ul><p class="fine">An adult has to do the paying. <a href="${INFO}" target="_blank" rel="noopener">Refunds and contact</a></p>`]};
SHEETS.realbuy=function(){const i=Shop.items.find(x=>x.id===Shop.pick);if(!i)return SHEETS.real();const w=Shop.wait;
  return[i.name,`<p>${IS[i.id]}</p><p><b>${cash(i.cents)} in real money</b>, paid once. ${Shop.test?'This is the test shop, so nothing is really paid.':'If you are under 18, ask a parent or guardian to do this part with their own card.'}</p>`+
   (Shop.err?`<p class="onerr">${esc(Shop.err)}</p><div class="bt"><button data-a="realask" data-v="${i.id}">Try again</button></div>`:
    !w?'<p>Getting the payment page ready…</p>':
    `<div class="bt"><a class="go paylink" href="${esc(w.url)}" target="_blank" rel="noopener" data-a="realgo">${w.went?'Open the payment page again':'Go to the payment page'}</a><button data-a="sheet" data-v="real">Not now</button></div>${w.went?'<p>Waiting for the payment. Come back here when it is done: it unlocks by itself within a few seconds.</p>':''}`)+
   `<p class="fine">The payment page belongs to Stripe. The game never sees the card. You can ask for the money back within 14 days: <a href="${INFO}" target="_blank" rel="noopener">refunds and contact</a>.</p>`]};
Object.assign(UI.A,{realask(v){Shop.start(v)},realgo(){if(Shop.wait){Shop.wait.went=true;Shop.wait.t0=Date.now();setTimeout(()=>{if(UI.open==='realbuy')UI.sheet('realbuy')},300)}}});
/* a way in from the Specials counter */
{const s0=SHEETS.specials;SHEETS.specials=function(){const r=s0();if(Shop.open&&!W.real)r[1]+=`<div class="bt"><button data-a="sheet" data-v="real">Real-money shop${Shop.test?' (test)':''}</button></div>`;return r};
 const sh0=UI.sheet.bind(UI);UI.sheet=function(k){if(O.visiting&&/^real/.test(k||''))return UI.say('Go home to do that.');return sh0(k)}}
/* signing in loads what you own; signing out forgets it */
{const c0=O.connect,o0=O.out;O.connect=async function(){Shop.recall();const r=await c0.apply(this,arguments);Shop.load();return r};O.out=function(){Shop.clear();return o0.apply(this,arguments)}}
setInterval(()=>Shop.poll(),1000);
{const st=document.createElement('style');st.textContent='a.paylink{display:inline-flex;align-items:center;min-height:40px;padding:8px 16px;border-radius:10px;background:var(--green);color:#fff;font-weight:700;text-decoration:none}';document.head.appendChild(st)}
})();
