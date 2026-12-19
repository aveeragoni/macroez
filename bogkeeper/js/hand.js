'use strict';
/* Bogkeeper: Real life mode by hand. Nothing is done for you there. The scissors cut exactly where you point them, so it matters where that is; a cutting
   has to be cut in the right place, then potted in the right mix and the right way up; seed has to be sown; a plant from the post has to be potted.
   What you still have to pot waits on the potting tray: W.tray. */
const HAND={
 /* how a piece can go into the pot, and how well that works for each kind */
 how:{flat:['Flat','Lying on the mix, right side up.'],base:['Base in','The cut end just in the mix, the leaf slanting up.'],down:['Face down','Lying on the mix, upside down.'],deep:['Buried','All of it under the mix.'],
  up:['Upright','The lower end in the mix, with one joint covered.'],inv:['Upside down','The top end in the mix.'],level:['Level','The crown level with the top of the mix.'],high:['High','Some of the roots above the mix.'],top:['On top','Scattered on the surface.']},
 ok:{dionaea:{base:1,flat:.6,down:.1,deep:0},capensis:{flat:1,base:.5,down:.3,deep:.05},spatulata:{flat:1,base:.5,down:.3,deep:.05},ping:{base:1,flat:.9,down:.1,deep:0},cephalotus:{base:1,flat:.7,down:.15,deep:.05},genlisea:{flat:.9,base:1,down:.4,deep:.1},utricularia:{flat:1,deep:.35,down:.05},stem:{up:1,inv:0,deep:.05}},
 /* where to cut, for the plant guide */
 tip:{ventrata:'Cut the vine just under a leaf, with two to four leaves above the cut. Leave at least two leaves on the plant.',roridula:'Cut the woody stem below the top leaves.',dionaea:'Take a whole leaf from right at the base. The white part at the bottom is what grows.',ping:'Take a whole leaf from right at the base.',cephalotus:'Take a whole leaf with all of its stalk, from right at the base.',capensis:'Cut off a whole leaf near the base. Any piece with tentacles can sprout.',spatulata:'Cut off a whole leaf near the base.',genlisea:'Cut off a whole leaf near the base.',utricularia:'Cut a plug out of the carpet with the scissors.'},
 put:{ventrata:'Upright, with the lowest joint in damp sphagnum.',roridula:'Upright in gritty mix.',dionaea:'White end just in the mix, leaf slanting up.',ping:'Cut end touching gritty mix.',cephalotus:'Cut end just in the mix.',capensis:'Flat on wet peat or sphagnum, tentacles up.',spatulata:'Flat on wet peat or sphagnum, tentacles up.',genlisea:'Cut end in wet sphagnum or peat.',utricularia:'On top of wet peat.'}};
const Cut={
 /* the part of a leaf that was cut off is gone: it can't be pointed at either */
 seen(q){const u=q.object.userData;if(!u.organ)return true;const p=W.plants.find(x=>x.id===u.plant),o=p&&p.organs.find(x=>x.id===u.organ);if(!o||!o.cutAt)return true;return q.object.parent.worldToLocal(q.point.clone()).length()<=o.cutAt*1.02},
 len(v){let L=0;const k=v.meshes[0]&&v.meshes[0].userData.mat;for(const m of v.meshes){if(m.userData.grp==='p'||m.userData.mat!==k)continue;const g=m.geometry;if(g.cutL===undefined){const a=g.attributes.position;let b=0;for(let i=0;i<a.count;i++){const d=a.getX(i)**2+a.getY(i)**2+a.getZ(i)**2;if(d>b)b=d}g.cutL=Math.sqrt(b)}L=Math.max(L,g.cutL)}return L||1},
 /* what the scissors are on, and where on it */
 at(p,hit){
  if(!hit)return null;const V=Views.get(p.id),u=hit.object.userData,id=u.organ,v=V&&V.org.get(id);if(!v)return null;const l=v.in.worldToLocal(hit.point.clone()),o=p.organs.find(x=>x.id===id);
  if(id==='c')return{k:'plug',n:'A plug of carpet'};if(id==='t')return{k:'tuft',n:'Grassy leaves'};
  if(id==='k'){const H=TRUNK[p.sp](p)[0],h=clamp(l.y,0,H);return{k:'trunk',t:h/H,h,n:h/H>.45?'Upper stem':'Lower stem'}}
  if(id==='s'){let h=0,b=1e9;for(let y=0;y<=p.stemH+.4;y+=.25){const q=vineAt(V.seed,y,V.cap(),V.run()),d=(q[0]-l.x)**2+(q[1]-l.y)**2+(q[2]-l.z)**2;if(d<b){b=d;h=y}}
   const L=p.organs.filter(x=>x.k==='leaf'&&x.dead<.4),up=L.filter(x=>(x.hgt||0)>h-.1).sort((a,b)=>a.hgt-b.hgt),g=up.length?up[0].hgt-h:99;
   return{k:'stem',h,up,dn:L.length-up.length,g,j:g<.12?'on':g<1.5?'under':g<90?'between':'bare',n:g<.12?'Through a leaf joint':g<1.5?'Just under a leaf':g<90?'Between two leaves':'Above the last leaf'}}
  if(!o)return null;const d=l.length(),L=this.len(v),t=clamp(d/L);
  if(u.grp==='p')return{k:'pit',o,t,d,n:'Pitcher'};if(p.sp==='ventrata'&&o.k==='leaf'&&u.mat!=='nepLeaf')return{k:'ten',o,t,d,n:'Tendril'};
  return{k:o.k,o,t,d,L,n:(o.k==='scape'?['The foot of the stalk','The stalk','The top of the stalk']:['The base of the leaf','The middle of the leaf','The end of the leaf'])[t<.24?0:t<.7?1:2],crown:o.k!=='scape'&&d<.35&&t<.05}},
 /* a cut piece, a packet of seed or a plant from the post waits here until you pot it */
 tray(x){const T=W.tray=W.tray||[];x.id=W.id++;x.t=W.t;T.push(x);UI.pu=x.id;return x},
 piece(p,q,why,o){return CUTTABLE[p.sp]?this.tray({k:'cut',sp:p.sp,f:p.f,male:p.male,q,why,...o}):null},
 stub(o,d){o.cutAt=d;o.stub=1;o.prey=[];o.nop=true},
 /* one snip. Returns what to say; opens the potting page when there is something to pot */
 snip(p,c){
  const o=c.o,rm=()=>p.organs=p.organs.filter(x=>x!==o),s=SP(p),can=CUTTABLE[p.sp];let x=null,m='';
  if(c.k==='tuft')return'Leave the grassy leaves: they feed it. Cut one leaf or one flower stalk at a time.';
  if(c.k==='plug'){if(p.size<.35)return'The carpet is still too small to take a plug from.';p.size=Math.max(.2,p.size-.06);x=this.piece(p,1,'',{part:'plug'});m='You cut a plug out of the carpet.'}
  else if(c.k==='trunk'){
   if(p.stage!=='plant')return'Let it root first.';if(!can)return'This one can’t grow back from the old wood. Cut leaves or flower stalks.';if(p.size<.35||c.t<.3)return'Cut higher up. The plant needs some of its stem, with leaves on it.';
   const L=p.organs.filter(a=>a.k==='leaf'),T=L.slice(-Math.ceil(L.length*.45));p.organs=p.organs.filter(a=>!T.includes(a)&&a.k!=='scape');p.size=Math.max(.3,p.size*lerp(.6,.95,c.t));p.e=Math.max(0,p.e-.15);
   x=this.piece(p,c.t>.45?1:.7,c.t>.45?'':'the piece was old wood from low on the stem',{part:'stem',S:L.length?L[0].S:1});m='You cut the top off the stem.'}
  else if(c.k==='stem'){
   if(p.stage!=='plant')return'Let it root first.';if(c.dn<2)return'Cut higher. At least two healthy leaves have to stay on the vine, or it has nothing to grow back with.';const n=c.up.length;if(!n)m='You cut off the bare tip of the vine.';
   const cut=c.up.slice(0,4).map(a=>({...a,h0:a.hgt-c.h})),len=p.stemH-c.h;p.organs=p.organs.filter(a=>(a.hgt||0)<=c.h-.1||a.k==='scape'&&(a.hgt||0)<=c.h);p.stemH=c.h;p.crowns+=.25;p.e=Math.max(0,p.e-.1);
   if(n){const q=(c.j==='under'?1:c.j==='on'?.5:.7)*(n>1?1:.65)*(n>6?.75:1);x=this.piece(p,q,c.j==='on'?'the cut went through the joint the roots grow from':c.j==='between'?'the bare end below the joint rotted':n<2?'it had a single leaf to live on':n>6?'so many leaves dried it out before it had roots':'',{part:'stem',leaves:cut,len});
    m='You cut the vine '+(c.j==='under'?'just under a leaf':c.j==='on'?'right through a leaf joint':'between two leaves')+'. The piece has '+n+(n===1?' leaf.':' leaves.')}}
  else if(c.k==='pit'||c.k==='ten'){const dead=o.pdead>.4;if(o.nop||c.k==='ten'&&o.pg<=.3){if(o.nop&&c.k==='pit')return'There is nothing left to cut there.';o.nop=true;return dead?'You trimmed the dry tendril.':'You cut the tendril. This leaf won’t make a pitcher now.'}
   o.nop=true;o.prey=[];if(dead){p.mould=Math.max(0,p.mould-.03);return'Brown pitcher off. The leaf keeps feeding the plant.'}p.e=Math.max(0,p.e-.05);return'That pitcher was alive. The leaf will never grow another.'}
  else if(o.k==='scape'){const foot=c.t<.2;
   if(o.ripe){const n0=harvest(p,o);let n=n0;if(c.t>.82){n=Math.ceil(n0/2);const q=W.seeds.filter(a=>a.sp===p.sp&&(a.f||'')===(p.f||'')&&!a.fridge).pop();if(q)q.n=Math.max(1,q.n-(n0-n))}if(foot)rm();else this.stub(o,c.d);
    return c.t>.82?'You cut through the seed heads and spilled half. You saved '+n+' seeds. Next time cut lower.':'You have '+n+' seeds.'+(foot?'':' The stalk you left will dry up. Cut it at the foot when it is brown.')}
   if(foot){rm();if(o.dead<.3)p.e=Math.min(1.2,p.e+.12);return o.dead>.3?'Dry stalk off at the foot. Clean.':'Flower stalk off at the foot. The plant puts that energy back into its leaves.'}
   this.stub(o,c.d);if(o.dead<.3){p.e=Math.min(1.2,p.e+.05);o.cut=1;o.dead=Math.max(o.dead,.05)}return'You left a stub of stalk. It will brown and can go mouldy. Cut at the foot next time.'}
  else{const b=clamp(1.14-o.dead*1.45),base=c.t<.24,dead=o.dead>=.7,part=o.dead>.12&&!dead;
   if(dead){if(base){rm();p.mould=Math.max(0,p.mould-.05);return'Dead leaf off at the base. Nothing is left to go mouldy.'}if(o.cutAt&&c.d>o.cutAt*.9)return'There is nothing left to cut there.';this.stub(o,c.d);return'You left a dead stub. Mould starts on those. Cut close to the base.'}
   if(part&&!base){this.stub(o,c.d);if(c.t>=b-.14){p.mould=Math.max(0,p.mould-.03);return'Just the brown end. The green part goes on feeding the plant.'}o.dying=1;p.e=Math.max(0,p.e-.04);return'You cut into the green. The rest of that leaf will die back now.'}
   if(base){rm();if(part){p.e=Math.max(0,p.e-.03);return'Leaf off at the base. Some of it was still green.'}
    if(c.crown){p.shock=clamp(p.shock+.15);p.h=Math.max(.05,p.h-.04);m='You nicked the crown. The plant will sulk for a week or two.'}else m='Cut cleanly at the base.';p.e=Math.max(0,p.e-.08)}
   else{this.stub(o,c.d);o.dying=1;p.e=Math.max(0,p.e-.08*(1-c.t));m='You cut a living leaf part way. The stub will die back.'}
   const small=p.size<.35,pull={dionaea:1,ping:1,cephalotus:1}[p.sp];
   if(can&&!['ventrata','roridula'].includes(p.sp)&&!small){const young=o.g<.9,old=o.age>s.mature+o.life*.7;let q=pull?(c.t<.1?1:c.t<.24?.75:.06):c.t<.5?1:.6;const why=q<.5?'it had no base, and that is the part that grows':old?'the leaf was old':young?'the leaf was too young':'';if(young)q*=.6;if(old)q*=.7;
    x=this.piece(p,q,why,{part:'leaf',leaf:{...o,cutAt:undefined,stub:undefined,nop:true,dying:undefined},S:o.S,t0:c.t})}
   else m+=' '+(p.sp==='ventrata'?'A Nepenthes leaf never grows by itself. For a cutting, cut the vine.':p.sp==='roridula'?'For a cutting, cut the woody stem.':small&&can?'It is still too small to grow a new plant from.':can?'':'This kind doesn’t grow from a leaf.')}
  if(x)setTimeout(()=>{if(!UI.open&&Cut.cur()===x)UI.sheet('potup')},900);return m},
 /* ---------- into the pot ---------- */
 cur(){const T=W.tray=(W.tray||[]).filter(x=>x.k==='plant'?W.plants.some(p=>p.id===x.p&&p.bare):x.k==='seed'?W.seeds.some(s=>s.id===x.seed):true),x=T.find(a=>a.id===UI.pu)||T[T.length-1];if(x)UI.pu=x.id;return x},
 ways(x){return x.k==='seed'?['top','deep']:x.k==='plant'?['level','deep','high']:x.part==='stem'?['up','inv','deep']:x.part==='plug'?['flat','down','deep']:['flat','base','down','deep']},
 pots(x){if(x.k==='plant'){const p=W.plants.find(q=>q.id===x.p);return Object.keys(POTS).filter(k=>SPOT[p.spot].hook?k==='b20':k!=='b20'&&k!=='tub')}return SPECIES[x.sp].aq?['tub']:['p9','p12','p17']},
 fit(x,k){const v=SP({sp:x.sp,f:x.f}).soil[k]||0;return k==='pot'?0:x.sp==='ventrata'?{sphag:1,nep:.95,peat:.5,min:.4}[k]:clamp(v*1.15)},
 plant(x){
  const r=UI.pt||{},miss=r.pot&&r.mix?potMiss(r.pot,r.mix):null;if(!r.mix||!r.pot||!r.how)return UI.say('Choose a mix, a pot and how it goes in.');if(miss)return UI.say(miss,'warn');
  let p;const dry=q=>{q.wet=SP(q).aq?.96:.22;q.tray=0;q.trs=0;q.salt=SOILS[r.mix].tds*capML(q)*q.wet/1000},use=()=>{potUse(r.pot);soilUse(r.mix,SOILL[r.pot],true)};
  if(x.k==='plant'){p=W.plants.find(q=>q.id===x.p);use();p.pot=r.pot;p.soil=r.mix;p.soilAge=0;delete p.bare;dry(p);if(r.how==='deep'){p.mould=clamp(p.mould+.4);p.shock=clamp(p.shock+.5);p.h=Math.max(.1,p.h-.15)}else if(r.how==='high')p.shock=clamp(p.shock+.35);else p.shock=clamp(p.shock*.5);say(p,pname(p)+' is potted.')}
  else{const fr=s=>!s.hook&&!s.pool&&!s.bed&&!plantAt(s.id)&&fits(x.sp,s),at=SPOTS.find(s=>fr(s)&&s.z===Cam.zone)||SPOTS.find(fr);if(!at)return UI.say('There is no free bench space for another pot.');
   if(x.k==='seed'){const s=W.seeds.find(q=>q.id===x.seed);use();p=sow(s,at.id,{soil:r.mix,pot:r.pot,deep:r.how==='deep'});dry(p)}
   else{use();const c=CUTTABLE[x.sp],fresh=Math.exp(-Math.max(0,W.t-x.t)*.9),hq=(HAND.ok[x.part==='stem'?'stem':x.sp]||{})[r.how]||0,sq=this.fit(x,r.mix),ch=(1-c[2])*x.q*hq*sq*fresh;
    p=addPlant(x.sp,at.id,.16,{f:x.f,soil:r.mix,pot:r.pot,leaves:0});p.stage='cut';p.cutDays=c[1];p.male=x.male;p.how=r.how;p.fail=Math.random()>ch;
    const bad=[[hq,r.how==='inv'?'it was planted upside down':r.how==='down'?'it lay upside down':r.how==='deep'?'it was buried':'it would have rooted better another way in'],[sq,r.mix==='pot'?'potting soil burned it':'the mix was wrong for it'],[fresh,'it had dried out before you potted it'],[x.q,x.why]].sort((a,b)=>a[0]-b[0])[0];if(bad[0]<.72&&bad[1])p.why=bad[1];dry(p);
    if(x.part==='plug'){p.size=.25;p.h=.9;if(!p.fail){p.stage='plant';delete p.how;goal('cutting')}}
    else if(x.part==='stem'&&x.sp==='ventrata'){const L=x.leaves||[];p.stemH=3.4+Math.max(0,L.length-1)*1.5;p.stS=.46;p.organs=L.map((a,i)=>({...a,id:W.id++,cr:0,prey:[],nop:true,S:a.S*.55,hgt:2.7+i*1.5,p:.35,cl:0}))}
    else if(x.part==='stem'){const n=p.organs.length;for(let i=0;i<4;i++){const a=newOrgan(p,'leaf');a.g=.6;a.S=(x.S||1)*.6}p.organs.splice(0,n)}
    else p.organs=[{...x.leaf,id:W.id++,cr:0,prey:[],nop:true,S:(x.S||1)*.9,hgt:0,p:.35,cl:0,phase:'open',dew:0}];
    if(p.stage==='cut')say(p,c[0]+' potted. Keep it damp and humid: about '+c[1]+' days to root.')}}
  this.drop(x);Snd.soil();UI.sheet(null);UI.pt=null;Views.sync(0,Play.T);
  if(x.k==='plant')return UI.say('Potted. The mix is dry, so water it in now.');if(!FP.on)FP.walk();FP.lift(p);UI.say('Carry the pot to a white ring and click to set it down. The mix is dry, so water it there.')},
 drop(x){W.tray=(W.tray||[]).filter(a=>a!==x)},
 /* ---------- the mark on the leaf ---------- */
 step(){
  let m=this.m,e=this.e;const on=W.real&&Play.tool==='trim'&&!UI.open&&!Trip.on&&!Cine.on&&!Play.under&&!FP.carry;if(!on){if(m)m.visible=false;if(e)e.hidden=true;return}
  this.n=(this.n||0)+1;if(this.n%3)return;let p=null,h=null,x=innerWidth/2,y=innerHeight/2;
  if(FP.on){if(!FP.lock&&FP.ax!==undefined){x=FP.ax;y=FP.ay}const a=FP.aim;if(a&&a.d<=FP.reach){p=a.p;h=a.hit}}else if(Play.inside){p=Play.plant();x=Play.px;y=Play.py;h=p?cast(x,y):null}
  const c=p&&h&&p.h>0&&!p.box?this.at(p,h):null;if(!c){if(m)m.visible=false;if(e)e.hidden=true;return}
  if(!m){m=this.m=new THREE.Mesh(new THREE.TorusGeometry(1,.075,8,40),new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false,transparent:true,opacity:.92,fog:false}));m.renderOrder=9;m.raycast=()=>{};m.userData.keep=1;G.scene.add(m);e=this.e=document.createElement('div');e.id='cutl';document.body.appendChild(e)}
  const v=Views.get(p.id).org.get(h.object.userData.organ),d=h.point.clone().sub(v.in.getWorldPosition(V3(0,0,0)));if(c.k==='stem'||c.k==='trunk'||d.lengthSq()<1e-6)d.set(0,1,0);
  m.visible=true;m.position.copy(h.point);m.quaternion.setFromUnitVectors(V3(0,0,1),d.normalize());m.scale.setScalar(clamp(G.camera.position.distanceTo(h.point)*.016,.12,1.1));e.hidden=false;e.textContent=c.n;e.style.left=x+18+'px';e.style.top=y+14+'px'}
};
/* ---------- the potting page ---------- */
SHEETS.potup=function(){const x=Cut.cur();if(!x)return['Potting',`<div class="none">${ic('pot')}<p>Nothing to pot. Cut a leaf or a vine with the scissors, or sow some seed.</p></div>`];
 if(!UI.pt||UI.pt.id!==x.id)UI.pt={id:x.id,mix:'',pot:'',how:''};const r=UI.pt,s=SP({sp:x.sp,f:x.f}),nm=x.k==='seed'?'Seed':x.k==='plant'?'Bare roots':x.part==='stem'?'Stem':x.part==='plug'?'Plug':x.t0<.1?'Whole leaf':x.t0<.24?'Most of a leaf':'Piece of leaf',
  hi={deep:'sack',top:'seeds'},rot={down:'transform:rotate(180deg)',inv:'transform:rotate(180deg)',flat:'transform:rotate(90deg)',base:'transform:rotate(35deg)'},txt=k=>x.k==='seed'&&k==='deep'?['Covered','Under a layer of mix.']:x.k==='plant'&&k==='deep'?['Deep','The crown under the mix.']:HAND.how[k];
 return['Pot it up',facts([fact(x.k==='seed'?'seeds':'sprout',esc(s.short)),fact('trim',nm),x.leaves?fact('flower',x.leaves.length+(x.leaves.length===1?' leaf':' leaves')):null])+
  `<h3>${ic('sack')}Mix</h3>`+tiles(Object.entries(SOILS).map(([k,q])=>tile({a:'ptmix',v:k,ic:'sack',tint:r.mix===k?'':mixW[k][1],n:mixW[k][0],on:r.mix===k,s:'Have '+fmtL(soilHave(k)),i:q.n+'. '+q.d})),'sm')+
  `<h3>${ic('pot')}Pot</h3>`+tiles(Cut.pots(x).map(k=>tile({a:'ptpot',v:k,ic:potW[k][1],n:potW[k][0],on:r.pot===k,s:'Have '+potHave(k),i:POTS[k].n+'. It takes '+fmtL(SOILL[k])+' of mix.'})),'sm')+
  `<h3>${ic('sprout')}How</h3>`+tiles(Cut.ways(x).map(k=>tile({a:'pthow',v:k,raw:`<span class="ti" style="${rot[k]||''}">${ic(hi[k]||'sprout')}</span>`,n:txt(k)[0],on:r.how===k,i:txt(k)[1]})),'sm')+
  `<div class="acts">${btn('jug','Supplies','supplies')}${x.k==='plant'?'':btn('prev',x.k==='seed'?'Not now':'Compost','ptbin')}${W.tray.length>1?btn('skip','Next one','ptnext'):''}${btn('pot','Pot it','ptgo','',{c:'go',off:!(r.mix&&r.pot&&r.how)})}</div>`]};
Object.assign(UI.A,{potup(){UI.sheet('potup')},ptmix(v){UI.pt.mix=v;UI.sheet('potup')},ptpot(v){UI.pt.pot=v;UI.sheet('potup')},pthow(v){UI.pt.how=v;UI.sheet('potup')},
 ptnext(){const T=W.tray,i=T.findIndex(x=>x.id===UI.pu);UI.pu=T[(i+1)%T.length].id;UI.sheet('potup')},ptbin(){const x=Cut.cur();if(x)Cut.drop(x);UI.sheet(null);if(x&&x.k==='cut')UI.say('Onto the compost heap.')},ptgo(){const x=Cut.cur();if(x)Cut.plant(x)}});
/* ---------- what changes elsewhere, in Real life mode only ---------- */
{const dt=doTrim;doTrim=function(p,o,hit){if(!W.real)return dt(p,o,hit);const c=Cut.at(p,hit);if(!c)return UI.say('Point the scissors at the exact place you want to cut.');
  if(p.h<=0){if(!c.o)return UI.say('It is dead. Throw it out, or cut the leaves off one by one.');p.organs=p.organs.filter(x=>x!==c.o);Snd.snip();return UI.say('Off with it.')}
  const a=c.o,key=c.k+(a?a.id+'_'+Math.round(c.t*4):Math.round((c.h||0)/1.5)),live=!a?c.k!=='tuft':c.k==='pit'?a.pdead<.4:c.k==='ten'?a.pdead<.4&&!a.nop:a.k==='scape'?!a.ripe&&a.dead<.3&&a.fade<.8:a.dead<.12;
  if(live&&cutWarn!==key){cutWarn=key;return UI.say(c.n+'. It is alive. Click the same place again to cut there.')}cutWarn=0;Hand.sn=1;Snd.snip();UI.say(Cut.snip(p,c));Play.hit=null;UI.tip(null);UI.opts();G.shadowDirty=2;Save.write()};
 const tc=UI.A.cut;UI.A.cut=function(...a){if(!W.real)return tc.apply(this,a);const p=Play.plant();if(!p)return;UI.sheet(null);UI.tool('trim');UI.say(HAND.tip[p.sp]||'Point the scissors at the place to cut.')};
 const so=UI.A.sow;UI.A.sow=function(v,...a){if(!W.real)return so.call(this,v,...a);const s=W.seeds.find(x=>x.id==v);if(!s)return;W.tray=(W.tray||[]).filter(x=>x.k!=='seed');Cut.tray({k:'seed',seed:s.id,sp:s.sp,f:s.f});UI.sheet('potup')};
 const un=BOX.unpack;BOX.unpack=function(p){const b=p&&p.box&&W.real&&p.bare;un.call(this,p);if(b&&!p.box){Cut.tray({k:'plant',p:p.id,sp:p.sp,f:p.f});UI.say('It is wrapped in damp moss, with bare roots. Pot it yourself before it dries out.');setTimeout(()=>{if(!UI.open)UI.sheet('potup')},2100)}};
 const ac=UI.acts;UI.acts=function(p){let h=ac.call(this,p);if(!W.real)return h;const L=W.tray||[],T=p.bare&&!p.box&&L.find(x=>x.k==='plant'&&x.p===p.id);if(T){UI.pu=T.id;h=h.replace('<button data-a="repot">Repot</button>','<button data-a="potup">Pot it up</button>')}else if(L.length)h=h.replace('<div class="bt">','<div class="bt"><button data-a="potup">Pot the '+{seed:'seed',cut:'cutting',plant:'new plant'}[L[L.length-1].k]+'</button>');return h};
 const nd=SHEETS.needs;SHEETS.needs=function(){const r=nd.call(this);if(!UI.gk||!W.real||!r)return r;const k=kind(UI.gk),t=(i,n,v,x)=>tile({ic:i,n:v,s:n,i:x}),c=CUTTABLE[k.sp];
  r[1]+=`<h3>${ic('trim')}By hand</h3>`+tiles([t('trim','Trim','At the base','Cut a dead leaf or stalk close to the base. A stub left behind goes mouldy. If only the end is brown, cut off just the brown.'),c?t('trim','Cutting',{ventrata:'Under a leaf',roridula:'Top of stem',utricularia:'A plug'}[k.sp]||'Whole leaf',HAND.tip[k.sp]):t('split','Cutting','Split only','It doesn’t grow from a leaf. Split a clump, or grow it from seed.'),
   ...(c?[t('pot','Goes in',{ventrata:'Upright',roridula:'Upright',capensis:'Flat',spatulata:'Flat',utricularia:'Flat'}[k.sp]||'Base in',HAND.put[k.sp])]:[]),t('seeds','Seed','On top','Scatter it on wet mix and don’t cover it: it needs light.'),t('sprout','Potting','Crown level','Keep the crown level with the mix. Buried, it rots. Water it in afterwards: fresh mix is dry.')],'sm');return r};
 const st=Hand.step;Hand.step=function(...a){st.apply(this,a);Cut.step()}}
