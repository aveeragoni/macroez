'use strict';
/* Bogkeeper: the menus that open from buttons. Pictures and icons with one word each, flipped through with the arrow keys (or the arrows
   on screen, a swipe, or a controller). Longer facts wait in the single line at the bottom, for whatever is picked: press I for all of it.
   What is on screen while you play (top bar, tools, plant tag) lives in ui.js and is not touched here. */
Object.assign(IC,{
sprout:'<path d="M12 21v-9M12 12c0-4 2.500-6.500 7.500-6.500 0 4.500-2.500 6.500-7.500 6.500zM12 14.500c0-3-2-5-6.500-5 0 3.500 2 5 6.500 5z"/>',
pitcher:'<path d="M8 8.500h8c0 4 1.500 5.500 1.500 8.500a5.500 5.500 0 0 1-11 0c0-3 1.500-4.500 1.500-8.500zM8 8.500c0-1.600 8-1.600 8 0M9 7c-1-3 4-5.500 7-3.500"/>',
flower:'<circle cx="12" cy="8.500" r="2"/><circle cx="12" cy="4.700" r="1.900"/><circle cx="15.700" cy="7.400" r="1.900"/><circle cx="14.300" cy="11.700" r="1.900"/><circle cx="9.700" cy="11.700" r="1.900"/><circle cx="8.300" cy="7.400" r="1.900"/><path d="M12 13.500V21M12 19c2 0 3.500-1 4-2.500"/>',
jug:'<path d="M9 3h5v3l3 4v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-9l3-4zM17 11h2.500v5H17M6 14h11"/>',
drop:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',tap:'<path d="M4 9h9a4 4 0 0 1 4 4v2h-4v-1.500H4zM9 9V5M6 5h6M15 18v2.500"/>',
sack:'<path d="M7 4h10l-1.500 3.500C18.500 10 19.500 13 19 18a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3c-.5-5 .5-8 3.500-10.500zM8.500 7.500h7"/>',
pot:'<path d="M4.500 9h15v3h-15zM6 12l1.500 9h9l1.500-9M12 9V5M12 5c0-1.500 1.500-2.500 4-2.500C16 4.500 14.500 5 12 5zM12 7c0-1.300-1.500-2.300-4-2.300C8 6.500 9.500 7 12 7z"/>',
basket:'<path d="M12 2v3M12 5l-7 7M12 5l7 7M4 12h16l-2 8H6z"/>',tub:'<path d="M4 7h16l-1.500 13h-13zM5 12c2 1.500 3.500 1.500 5 0s3-1.500 4.500 0 3 1.300 4.500 0"/>',
led:'<path d="M3 7h18v3H3zM6 13l-1 4M12 13v5M18 13l1 4"/>',mat:'<path d="M3 17h18v3H3zM7 13c0-2.500 2-2.500 2-5M12 13c0-2.500 2-2.500 2-5M17 13c0-2.500 2-2.500 2-5"/>',
humid:'<path d="M7 21h10v-9H7zM12 12V9M8.500 6.500c1-1.500 2.500 1 3.500 0s2.500 1.500 3.500 0M8.500 3.500c1-1.500 2.500 1 3.500 0s2.500 1.500 3.500 0"/>',fan:'<circle cx="12" cy="10" r="7"/><path d="M12 10l3-5M12 10l-6 .5M12 10l3 5M12 17v4M8 21h8"/>',
glass:'<path d="M3 10l9-6 9 6v10H3zM3 10h18M12 4v16M7.500 7v13M16.500 7v13"/>',house:'<path d="M3 11l9-7 9 7M5.500 9.500V20h13V9.500M10 20v-6h4v6"/>',tower:'<path d="M6 21V3h12v18M3.500 21h17M9.500 7h1M13.500 7h1M9.500 11h1M13.500 11h1M9.500 15h1M13.500 15h1"/>',
mansion:'<path d="M2.500 20V11h4V7.500L12 3l5.500 4.500V11h4v9zM6.500 11v9M17.500 11v9M10 20v-5a2 2 0 0 1 4 0v5M10.500 8.500h3"/>',tunnel:'<path d="M3 20v-6a9 9 0 0 1 18 0v6zM9 20v-5a3 3 0 0 1 6 0v5M7 6.500v3M12 5v4M17 6.500v3"/>',bed:'<path d="M3 14h18v6H3zM7 14c0-4-1-6-3-7M7 14c0-4 1-7 3-8M12 14V8M17 14c0-4-1-6-3-7M17 14c0-4 1-6 3-7"/>',
cab:'<path d="M5 3h14v18H5zM5 12h14M9 7v2M9 15v2"/>',stairs:'<path d="M3 20h5v-5h4v-5h4V5h5"/>',lock:'<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>',
star:'<path d="M12 3.500l2.600 5.500 6 .8-4.400 4.100 1.100 6-5.300-2.900-5.300 2.900 1.100-6L3.400 9.800l6-.8z"/>',check:'<path d="M5 12.500l5 5L19.500 7"/>',cam:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>',
ribbon:'<circle cx="12" cy="9" r="6"/><circle cx="12" cy="9" r="2.500"/><path d="M8.500 14 7 21l5-2.500 5 2.500-1.500-7"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.500V5M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M5.300 18.700 7 17M17 7l1.700-1.700"/>',
gem:'<path d="M6.500 4h11L21.500 9.500 12 21 2.500 9.500zM2.500 9.500h19M9 9.500 12 21l3-11.500L12 4z"/>',moon:'<path d="M19 14.500A8 8 0 0 1 9.500 5a8 8 0 1 0 9.500 9.500z"/>',snow:'<path d="M12 2.500v19M3.800 7.200l16.400 9.600M3.800 16.800l16.400-9.600M9.500 4l2.500 2 2.500-2M9.500 20l2.500-2 2.500 2"/>',cloud:'<path d="M7 18a4.500 4.500 0 0 1-.5-9 6 6 0 0 1 11.500 1.500A3.800 3.800 0 0 1 17.500 18z"/>',
shade:'<path d="M3 13a9 9 0 0 1 18 0zM12 13v6a2 2 0 0 0 4 0M12 4V2.500"/>',clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',cal:'<path d="M4 6h16v14H4zM4 10h16M8 3.500V7M16 3.500V7"/>',
permit:'<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 14l2 2 4-4"/>',info:'<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8v.2"/>',bulb:'<path d="M8.500 15c-2-1.500-3-3.500-3-5.500a6.500 6.500 0 0 1 13 0c0 2-1 4-3 5.500V18h-7zM9.500 21h5"/>',
disk:'<path d="M4 4h13l3 3v13H4zM8 4v5h7V4M8 20v-6h8v6"/>',down:'<path d="M12 3v12M7.500 11l4.500 4.500 4.500-4.500M4 20h16"/>',load:'<path d="M12 16V4M7.500 8.500 12 4l4.500 4.500M4 20h16"/>',copy:'<path d="M8 8h12v12H8zM16 8V4H4v12h4"/>',redo:'<path d="M19.500 12a7.500 7.500 0 1 1-2.500-5.600M19.500 3v4.500H15"/>',
keys:'<path d="M3 6h18v12H3zM6.500 10h.1M10 10h.1M14 10h.1M17.500 10h.1M7.500 14.500h9"/>',pad:'<path d="M7 8h10a4.500 4.500 0 0 1 4.400 5.300l-.5 2.700a2.300 2.300 0 0 1-4.100 1L15 15H9l-1.800 2a2.300 2.300 0 0 1-4.100-1l-.5-2.700A4.500 4.500 0 0 1 7 8zM7.500 10v3M6 11.500h3M16 10.500h.1M17.800 12.500h.1"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20c0-4.500 3.500-7 7.500-7s7.500 2.500 7.500 7"/>',people:'<circle cx="9" cy="8" r="3"/><path d="M3 19c0-4 3-6 6-6s6 2 6 6M16 5.500a3 3 0 0 1 0 5.500M17.500 13.500c2.500.6 3.500 2.700 3.500 5.500"/>',gift:'<path d="M4 9h16v4H4zM5.500 13v8h13v-8M12 9v12M12 9C8 9 7 3.500 10 3.500c1.500 0 2 2.500 2 5.500 0-3 .5-5.500 2-5.500 3 0 2 5.500-2 5.500z"/>',
chat:'<path d="M4 5h16v11H11l-5 4v-4H4z"/>',find:'<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5.500 5.500"/>',out:'<path d="M14 4H5v16h9M10 12h11M17.500 8.500 21 12l-3.500 3.500"/>',door:'<path d="M6 21V3h12v18M3.500 21h17M14.500 12h.1"/>',card:'<path d="M3 6h18v12H3zM3 10h18M6.500 14.500h4"/>',
brush:'<path d="M14 4l6 6-8.500 5.500-3-3zM8.500 12.500c-3 0-3.500 2-3.500 4S3.500 20 3 20.500c4 .5 8.500 0 8.500-5"/>',split:'<path d="M12 21v-7M12 14 5 7M12 14l7-7M5 11V7h4M19 11V7h-4"/>',size:'<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>',trap:'<path d="M3 13c2-7 7-8 9-2 2-6 7-5 9 2M3 13c3 5 15 5 18 0M6 12l1.500-3M9 13l.5-3.500M15 13l-.5-3.500M18 12l-1.500-3M12 17v4"/>',
vol:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',shield:'<path d="M12 3l8 3c0 7-2.500 12-8 15-5.500-3-8-8-8-15z"/>',coin:'<circle cx="12" cy="12" r="8.500"/><path d="M14.500 9c-1-1.500-5-1.500-5 .8 0 2.600 5.200 1.600 5.200 4.200 0 2.400-4.200 2.400-5.400.7M12 6.500v11"/>',
box:'<path d="M4 7.500 12 3l8 4.500v9L12 21l-8-4.500zM4 7.500l8 4.500 8-4.500M12 12v9"/>',
/* a Trap Coin: a coin with a flytrap on it */
trapcoin:'<circle cx="12" cy="12" r="9"/><path d="M6.800 13.500c.8-4.700 4-5.300 5.200-1.200 1.200-4.100 4.400-3.500 5.200 1.200M6.800 13.500c2 3.300 8.400 3.300 10.400 0M8.600 10.200 7.600 8.600M10.400 9.600l-.2-2M13.600 9.600l.2-2M15.400 10.200l1-1.600"/>'});

/* ---------- building blocks ---------- */
const at2=s=>esc(String(s).replace(/<[^>]+>/g,''));
/* the picture of a kind: a photo from img/, or one taken in the game for hybrids raised here */
const HAVE=k=>!FORMS[k]||!FORMS[k].x&&!/^xd\d/.test(k);
const pic=(k,c='')=>HAVE(k)?`<img${c?` class="${c}"`:''} src="img/${k}.jpg" alt="" width="480" height="360" decoding="sync">`:`<img${c?` class="${c}"`:''} data-k="${k}" alt="" width="480" height="360">`;
const pair=(a,b)=>`<span class="pair">${pic(a)}<i>+</i>${pic(b)}</span>`;
/* a tile: a picture or an icon, one word, and a price or a state. o: a action, v value, n word, s small line, p pill, i info, on pressed, ok done, lock reason */
const tile=o=>`<button class="tl${o.img||o.pair?' ph':''}${o.ok?' ok':''}${o.lock?' lk0':''}${o.c?' '+o.c:''}" data-a="${o.lock?'nope':o.a||'nope'}" data-v="${at2(o.lock||(o.a?(o.v===undefined?'':o.v):o.i||''))}"${o.on===undefined?'':` aria-pressed="${!!o.on}"`}${o.i?` data-i="${at2(o.i)}"`:''}>${o.pair||(o.img?pic(o.img):o.raw||`<span class="ti"${o.tint?` style="color:${o.tint}"`:''}>${ic(o.ic)}</span>`)}<b>${o.n}</b>${o.s?`<small>${o.s}</small>`:''}${o.lock?`<i class="pl">${ic('lock')}</i>`:o.ok&&!o.p?`<i class="pl">${ic('check')}</i>`:o.p?`<i class="pl">${o.p}</i>`:''}</button>`;
const tiles=(L,c='')=>`<div class="tls ${c}">${L.join('')}</div>`;
const fact=(k,t,c='',i='')=>`<span class="fc ${c}"${i?` title="${at2(i)}"`:''}>${ic(k)}${t}</span>`;
const facts=L=>`<div class="fcs">${L.filter(Boolean).join('')}</div>`;
const btn=(k,n,a,v='',o={})=>`<button class="ac${o.c?' '+o.c:''}" data-a="${a}" data-v="${at2(v)}"${o.i?` data-i="${at2(o.i)}"`:''}${o.off?' disabled':''}>${ic(k)}<span>${n}</span>${o.p?`<b>${o.p}</b>`:''}</button>`;
/* choices in a row: moving along it with the arrows picks straight away */
const pickRow=(L,c='')=>`<div class="pr auto ${c}">${L.map(o=>`<button data-a="${o.a}" data-v="${at2(o.v)}" aria-pressed="${!!o.on}"${o.i?` data-i="${at2(o.i)}"`:''}${o.off?' disabled':''}>${o.img?pic(o.img):o.ic?ic(o.ic):o.raw||''}<span>${o.n}</span></button>`).join('')}</div>`;
const arrow=(d,a,v)=>`<button class="ar ${d<0?'p':'n'}" data-a="${a}" data-v="${v}" tabindex="-1" aria-label="${d<0?'Previous':'Next'}">${ic(d<0?'prev':'next')}</button>`;
/* one thing at a time, with an arrow on each side */
const deck=(id,body,o={})=>`<div class="deck ${o.c||''}" tabindex="0" data-deck="${id}" role="group" aria-label="${at2(o.n||'')}. Left and right arrows flip."${o.i?` data-i="${at2(o.i)}"`:''}>${arrow(-1,'flip',-1)}<div class="dk">${body}</div>${arrow(1,'flip',1)}</div>`;
const film=(L,cur,a='card')=>`<div class="film">${L.map(k=>`<button data-a="${a}" data-v="${k}" tabindex="-1" aria-label="${at2(SP(kind(k)).short)}"${k===cur?' aria-current="true"':''}>${pic(k)}</button>`).join('')}</div>`;
const slide=(id,k,n,a,b,s,i,m=1)=>{const[z,q]=id.split('.');return`<label class="sl2" data-i="${at2(i||n)}">${ic(k)}<span>${n}</span><input type="range" id="${id}" data-set="${id}" data-k="${m}" min="${a}" max="${b}" step="${s}" value="${W.set[z][q]/m}" aria-label="${n}"><output>${UI.setTxt(id)}</output></label>`};
const bar=(k,n,v,m,i)=>`<span class="mb${v/m<.6?' lo':''}"${i?` title="${at2(i)}"`:''}>${ic(k)}<b>${n}</b><i><u style="width:${Math.round(clamp(v/m)*100)}%"></u></i><em>${v}</em></span>`;
const EZ=['','Easy','Medium','Tricky','Hard'];
const mixW={nep:['Moss + perlite','#8a9a5a'],peat:['Peat + perlite','#5a3a22'],sphag:['Moss','#7f9a3f'],min:['Grit','#9a8f7c'],pot:['Potting soil','#3a2a1c']},potW={p9:['Small','pot','9 cm'],p12:['Medium','pot','12 cm'],p17:['Large','pot','17 cm'],b20:['Basket','basket','20 cm'],tub:['Tub','tub','water']};
const placeW=k=>{const K=kind(k),s=SP(K);return s.aq?['tub','Tub']:s.place==='hook'?['basket','Basket']:['heliamphora','cephalotus','darlingtonia'].includes(K.sp)?['cab','Cabinet']:s.dorm==='cold'?['snow','Cold']:['sun','Warm']};
const ownN=k=>W.plants.filter(p=>kindOf(p)===k&&p.h>0).length;
const cash$=n=>'$'+(n%1?n.toFixed(2):n);

/* ---------- moving about in a menu ---------- */
const ROOM={shop:['Shop',()=>[['shop','sprout','Plants'],...(W.real?[['needs','log','Guide']]:[]),['supplies','jug','Supplies'],['gear','led','Gear'],['farm','glass','Build'],['specials','star','Specials'],['iap','trapcoin','In-App Purchases'],['grex','flower','Hybrids'],['design','brush','Design']]],
  trip:['Travel',()=>[['trip','trip','Trips'],['homes','house','Homes']]],
  mail:['Letters',()=>[['mail','mail','Letters'],['show','ribbon','Show']]],
  goals:['Book',()=>[['goals','goals','Goals'],['how','bulb','Guide'],...(W.real?[['needs','log','Care']]:[]),['coll','sprout','Plants'],['hyb','flower','Mine'],['notes','cam','Photos'],['log','log','Diary']]],
  set:['Settings',()=>[['set','set','Options'],['climate','climate','Climate'],['keys','keys','Controls'],['save','disk','Save']]]};
const Menu={root:null,key1:'',
  /* which row of tabs a page belongs to */
  room(k){if(k==='homeset')k='climate';if(k==='realbuy')k='iap';if(k==='glass'){if(UI.gl)return null;k='shop'}const has=r=>ROOM[r]&&ROOM[r][1]().some(t=>t[0]===k);if(this.root&&has(this.root))return this.root;return Object.keys(ROOM).find(has)||null},
  tabs(k){const r=this.root=this.room(k);if(!r)return'';const c=k==='homeset'?'climate':k==='glass'?'shop':k==='realbuy'?'iap':k;return`<nav class="tabs auto" aria-label="${ROOM[r][0]}">${ROOM[r][1]().map(([v,i,n])=>`<button data-a="tab2" data-v="${v}" aria-pressed="${v===c}">${ic(i)}<span>${n}</span></button>`).join('')}</nav>`},
  turn(s){const L=[...$('sheet').querySelectorAll('.tabs button')],i=L.findIndex(b=>b.getAttribute('aria-pressed')==='true');if(L.length)L[(i+s+L.length)%L.length].click()},
  list(){return[...$('sheet').querySelectorAll('button,input,textarea,a[href],[data-deck]')].filter(e=>!e.disabled&&e.tabIndex>=0&&e.getClientRects().length)},
  /* remember what was picked, so it stays picked when the page is drawn again */
  mark(){const e=document.activeElement,S=$('sheet');if(!e||!S.contains(e)||e===S)return null;return{d:e.dataset.deck,a:e.dataset.a,v:e.dataset.v,id:e.id,n:this.list().indexOf(e),tab:!!e.closest('.tabs')}},
  back(m,same){const L=this.list();if(!L.length)return;let e=null;if(m&&(same||m.tab)){e=L.find(x=>m.d?x.dataset.deck===m.d:m.id?x.id===m.id:m.a&&x.dataset.a===m.a&&x.dataset.v===m.v)||(m.tab&&L.find(x=>x.closest('.tabs')&&x.getAttribute('aria-pressed')==='true'))||(same&&L.find(x=>m.a&&x.dataset.a===m.a&&x.closest('.auto')&&x.getAttribute('aria-pressed')==='true'))||(same&&L[clamp(m.n,0,L.length-1)])}
    e=e||this.first(L);if(e)e.focus({preventScroll:true});this.cap(e)},
  first(L){const B=$('sheet').querySelector('.bd');L=L.filter(e=>B.contains(e)&&!/INPUT|TEXTAREA/.test(e.tagName));return L.find(e=>e.dataset.deck)||L.find(e=>e.classList.contains('tl'))||L[0]},
  to(e){e.focus({preventScroll:true});const r=e.closest('.tls,.pr,.tabs')?e:e.closest('.deck')||e;r.scrollIntoView({block:'nearest',inline:'nearest'});this.cap(e)},
  near(c,d,L){const r=c.getBoundingClientRect(),cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;let b=null,bs=1e9;
    for(const e of L){const q=e.getBoundingClientRect(),x=(q.left+q.right)/2,y=(q.top+q.bottom)/2,gx=Math.max(0,q.left-r.right,r.left-q.right),gy=Math.max(0,q.top-r.bottom,r.top-q.bottom);let s;
      if(d==='l'||d==='r'){if(gy>0||Math.min(q.bottom,r.bottom)-Math.max(q.top,r.top)<6||(d==='r'?x<=cx+4:x>=cx-4))continue;s=gx+Math.abs(y-cy)*.3}
      else{if(d==='d'?q.top<r.bottom-8:q.bottom>r.top+8)continue;s=gy*1.5+gx*2+Math.abs(x-cx)*.02}if(s<bs){bs=s;b=e}}return b},
  move(d){const S=$('sheet'),all=this.list(),c=document.activeElement,lr=d==='l'||d==='r',f=d==='r'||d==='d'?1:-1;if(!S.contains(c)||!all.includes(c)){const e=this.first(all);if(e)this.to(e);return}
    const dk=c.closest('[data-deck]');
    if(dk===c){if(lr){const b=c.querySelector(f>0?'.ar.n':'.ar.p');if(b)b.click();return}if(d==='d'){const b=c.querySelector('.ac:not(:disabled),a.ac');if(b)return this.to(b)}}
    const L=all.filter(e=>{if(e===c||e===dk)return false;const q=e.closest('[data-deck]');return!q||q===e||q===dk&&dk!==c});let n=this.near(c,d,L);
    if(dk&&dk!==c&&d==='u'&&!(n&&dk.contains(n)))return this.to(dk);
    if(n){const row=n.closest('.auto');if(row&&!lr)n=row.querySelector('[aria-pressed=true]')||n;this.to(n);if(row&&lr&&row===c.closest('.auto'))n.click();return}
    if(lr){const g=c.closest('.tls');if(g){const T=all.filter(e=>g.contains(e)),i=T.indexOf(c)+f;if(T[i])this.to(T[i])}}else S.querySelector('.bd').scrollBy({top:f*120,behavior:'smooth'})},
  /* the one line at the bottom: what is picked, in a sentence; I shows all of it */
  cap(e){const c=$('sheet').querySelector('.cap');if(!c)return;const q=e&&e.closest&&e.closest('[data-i]'),b=$('sheet').querySelector('.bd [data-deck][data-i]');const t=(q||b||{dataset:{}}).dataset.i||'';const p=c.querySelector('p'),m=t.match(/^.{34,}?[a-z0-9)%’][.!?](?=\s+[A-Z‘“0-9])/s),s=m?m[0]:t;p.textContent=UI.info?t:s;c.classList.toggle('all',!!UI.info);c.querySelector('button').hidden=s===t&&!UI.info||!t;c.classList.toggle('no',!t)},
  key(e){if(!UI.open||e.ctrlKey||e.altKey||e.metaKey)return;const t=e.target,g=t.tagName,rng=t.type==='range',txt=g==='TEXTAREA'||g==='INPUT'&&!rng&&t.type!=='checkbox',k=e.key,d={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'}[k],eat=()=>{e.preventDefault();e.stopPropagation()};
    if(k==='Escape'&&g==='INPUT'||k==='Escape'&&g==='TEXTAREA'){eat();return UI.sheet(null)}
    if(d){if(g==='TEXTAREA'||(rng||txt)&&(d==='l'||d==='r'))return;eat();document.body.classList.add('kb');return this.move(d)}if(txt)return;
    if(k==='Enter'||k===' '){if(t.dataset&&t.dataset.deck){eat();const b=t.querySelector('.ac:not(:disabled)');if(b){document.body.classList.add('kb');this.to(b)}}else if(!$('sheet').contains(t)&&k==='Enter'&&g!=='BUTTON'){eat();this.move('d')}return}
    if(k==='PageUp'||k==='PageDown'){eat();return this.turn(k==='PageDown'?1:-1)}
    if((k==='i'||k==='I')&&!e.repeat){eat();UI.A.minfo()}},
  /* a controller: the pad moves, A picks, the bumpers change the tab. pr(i) is true when button i has just gone down */
  pad(pr,x,y){for(const[i,d]of[[12,'u'],[13,'d'],[14,'l'],[15,'r']])if(pr(i)){document.body.classList.add('kb');this.move(d);return}
    const now=performance.now(),d=Math.abs(x)>.5?(x>0?'r':'l'):Math.abs(y)>.5?(y>0?'d':'u'):'';if(!d)this.pd='';else if(d!==this.pd||now-this.pt>260){this.pt=now+(d!==this.pd?200:0);this.pd=d;document.body.classList.add('kb');this.move(d);return}
    if(pr(4))this.turn(-1);else if(pr(5))this.turn(1);else if(pr(0)){const e=document.activeElement;if(e&&e.dataset.deck){const b=e.querySelector('.ac:not(:disabled)');if(b)this.to(b)}else if(e&&$('sheet').contains(e))e.click();else this.move('d')}},
  /* how much the menus move: 2 all of it, 1 softly (when the computer asks for less motion and nothing else was picked), 0 not at all. Options, Animations */
  motion(){const m=Play.motion===undefined?matchMedia('(prefers-reduced-motion:reduce)').matches?1:2:Play.motion?2:0,c=document.body.classList;c.toggle('mo1',m===1);c.toggle('mo0',m===0);return m},
  /* the coloured marker glides from the old tab to the new one, and the page slides in from that side */
  at(nav){const b=nav&&nav.querySelector('[aria-pressed=true]');return b?{i:[...nav.children].indexOf(b),left:b.offsetLeft,top:b.offsetTop,width:b.offsetWidth,height:b.offsetHeight,sc:nav.scrollLeft}:null},
  slide(nav,o,body){const n=this.at(nav);if(!o||!n||!this.motion())return;const d=Math.sign(n.i-o.i);body.classList.add(d>0?'tabR':d<0?'tabL':'tabF');if(!d)return;
    const px=q=>({left:q.left+'px',top:q.top+'px',width:q.width+'px',height:q.height+'px'}),i=document.createElement('i');i.className='pill';i.setAttribute('aria-hidden','true');nav.append(i);nav.classList.add('mv');
    i.animate([px(o),px(n)],{duration:280,easing:'cubic-bezier(.25,.9,.3,1)',fill:'both'}).onfinish=()=>{i.remove();nav.classList.remove('mv')};
    if(nav.scrollWidth>nav.clientWidth){const to=nav.scrollLeft;nav.scrollLeft=o.sc;nav.scrollTo({left:to,behavior:'smooth'})}},
  /* draw a page */
  draw(k,t,h){this.motion();const e=$('sheet'),same=e.dataset.k===k,was=this.vis,rm=this.root,old=was&&!same?this.at(e.querySelector('.tabs')):null,y=same&&e.querySelector('.bd')?e.querySelector('.bd').scrollTop:0,m=this.mark(),tabs=this.tabs(k),r=this.root&&tabs?this.root:null,typed=same?[...e.querySelectorAll('input:not([type=range]):not([type=checkbox]),textarea')].filter(x=>x.id&&x.value).map(x=>[x.id,x.value]):[];e.dataset.k=k;e.className='s-'+k+(tabs?' tb':'');
    e.innerHTML=`<header><h2>${r?ROOM[r][0]:t}</h2>${tabs}${/^(shop|trip)$/.test(r||'')?`<b class="mny">${/^(iap|realbuy)$/.test(k)?UI.coinTxt?UI.coinTxt():'':$('cash').textContent}</b>`:''}<button class="x" data-a="close" aria-label="Close" tabindex="-1">${ic('close')}</button></header><div class="bd">${h}</div><footer class="cap"><button data-a="minfo" tabindex="-1" aria-label="More about this">${ic('info')}</button><p aria-live="polite"></p><span class="kh" aria-hidden="true"><kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> move <kbd>Enter</kbd> pick</span></footer>`;
    e.querySelector('.bd').scrollTop=y;for(const[id,v]of typed){const x=$(id);if(x&&!x.value)x.value=v}for(const f of e.querySelectorAll('.film')){const c=f.querySelector('[aria-current]');if(c)f.scrollLeft=c.offsetLeft-f.clientWidth/2+c.clientWidth/2}
    for(const f of e.querySelectorAll('.auto')){const c=f.querySelector('[aria-pressed=true]');if(c&&f.scrollWidth>f.clientWidth)f.scrollLeft=c.offsetLeft-f.clientWidth/2+c.clientWidth/2}
    if(same&&this.dir){const c=e.querySelector('.deck .dk');if(c)c.classList.add(this.dir>0?'inR':'inL')}this.dir=0;Photo.fill(e);this.back(m,same);this.vis=true;
    if(!was)e.classList.add('opn');else if(!same){const b=e.querySelector('.bd'),nav=e.querySelector('.tabs');if(old&&nav&&this.root===rm)this.slide(nav,old,b);else b.classList.add('tabF')}}};
addEventListener('keydown',e=>Menu.key(e),true);
addEventListener('pointerdown',()=>document.body.classList.remove('kb'),true);
document.addEventListener('pointerover',e=>{if(UI.open&&e.pointerType!=='touch'&&e.target.closest){const q=e.target.closest('#sheet [data-i]');if(q)Menu.cap(q)}});
document.addEventListener('focusin',e=>{if(UI.open&&e.target.closest&&e.target.closest('#sheet'))Menu.cap(e.target)});
{let x0=null;document.addEventListener('pointerdown',e=>{const d=e.target.closest&&e.target.closest('#sheet .deck');x0=d&&e.pointerType==='touch'?{x:e.clientX,y:e.clientY,d}:null});
 document.addEventListener('pointerup',e=>{if(!x0)return;const dx=e.clientX-x0.x,dy=e.clientY-x0.y,d=x0.d;x0=null;if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.6&&d.isConnected){const b=d.querySelector(dx<0?'.ar.n':'.ar.p');if(b)b.click()}})}

/* what each flip-through page flips through, and where it is now */
UI.m={};
const shopList=()=>SHELVES.flatMap(x=>x[2].flatMap(sp=>CATALOG[sp])),shelfOf=k=>SHELVES.find(x=>x[2].includes(kind(k).sp))||SHELVES[0],tripList=()=>TRIPS.slice().sort((a,b)=>a.lon-b.lon).map(t=>t.id),showList=()=>W.plants.filter(p=>alive(p)&&p.size>.25&&!p.pick).map(p=>[p,Show.judge(p).reduce((a,x)=>a+x.v,0)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0].id);
const FLIP={shop:shopList,trip:tripList,mail:()=>W.mail.map(a=>a.id),show:showList,how:()=>HOW[UI.how||'cross'][1].map((_,i)=>i)};
const nowAt=k=>{const L=FLIP[k]();let v=UI.m[k];if(!L.includes(v))v=UI.m[k]=L[0];return v};
Object.assign(UI.A,{
  tab2(v){if(v==='needs')UI.gk=null;if(v==='supplies')Supplies.from=null;UI.sheet(v)},
  flip(v){const k=UI.open,f=FLIP[k];if(!f)return;const L=f(),i=L.indexOf(nowAt(k));if(L.length<2)return;Menu.dir=+v;UI.m[k]=L[(i+ +v+L.length)%L.length];UI.sheet(k)},
  card(v){const k=UI.open,f=FLIP[k];if(!f)return;const L=f(),x=L.find(y=>String(y)===v);if(x===undefined)return;Menu.dir=L.indexOf(x)-L.indexOf(nowAt(k));UI.m[k]=x;UI.sheet(k)},
  toshop(v){UI.m.shop=v;UI.sheet('shop')},shelf(v){const x=SHELVES.find(s=>s[0]===v);if(x){UI.m.shop=x[2][0];UI.sheet('shop')}},
  minfo(){UI.info=!UI.info;Menu.cap(document.activeElement)},nope(v){if(v)UI.say(v)},
  book(v){UI.sheet(v)},dflip(v){const[w,d]=v.split(':'),D=Design;D.fix();const L=w==='a'?D.kinds(D.sp):D.mates(D.sp);D[w]=L[(L.indexOf(D[w])+ +d+L.length)%L.length];UI.sheet('design')}});
