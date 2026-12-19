'use strict';
/* Bogkeeper: other homes. A normal house in Washington (a spare room with a south window, LED shelves and a deck) and a flat with a balcony in
   Singapore. Each has its own weather, day length and places for plants, and you grow there as you do in the greenhouse: the rooms stand far off
   to the east (ox) and everything else is hidden while you are in one. W.homes holds the homes you own and their settings. The rooms are built
   in rooms.js. */
const HCLIM={wa:{at:'Seattle, Washington',lat:47.4,hi:[8.9,10.2,12.3,15.2,19.1,21.7,25.2,25.3,22,15.8,11.2,8.3],lo:[3.2,3.2,4.6,6.4,9.7,12.2,14.3,14.5,12.2,8.4,5.3,3],va:.8,cb:[.28,.2,.14,.08,.02,-.02,-.22,-.2,-.04,.14,.26,.3],rh:.02,sd:311},
  sg:{...CLIM.tropical,sd:127}};
const HOMEX={
 wa:{id:'wa',name:'House in Washington',the:'the house in Washington',price:500,ox:30000,x0:-520,x1:200,z0:-62,z1:250,h:245,win:[[-45,95,84,208],[104,192,0,205],[-500,-345,84,208]],env:.29,
  about:'A normal house near Seattle. The long plant room has two south windows with hooks over them, and wire shelves with LED lights you control. Outside is a wide deck, where winters are cool, wet and mild: trumpets and flytraps live out there all year.'},
 sg:{id:'sg',name:'Flat in Singapore',the:'the flat in Singapore',price:900,ox:60000,x0:-480,x1:190,z0:-62,z1:112,h:255,win:[[-480,190,62,250]],env:.56,
  about:'Nine floors up, with a balcony along the whole flat. It is hot and humid every day of the year, so lowland Nepenthes grow as they do wild on the island. There is no winter, so plants that need one fail here.'}};
for(const h of Object.values(HOMEX)){h.box={x0:h.ox+h.x0,x1:h.ox+h.x1,z0:h.id==='sg'?-150:h.z0,z1:h.z1,eave:h.h,ridge:h.h,mode:0};
  const a=h.spots=[],add=(ar,n,z,x,y,zz,o)=>a.push({id:ar+n,ar,home:h.id,z,x:h.ox+x,y,zz,hb:null,...o});
  if(h.id==='wa'){[136,88,40].forEach((y,r)=>{for(let i=0;i<8;i++)add('yr',r+'_'+i,'wa_rack',i<4?-172+i*30:-214-(i-4)*30,y,-36,{low:1})});
    for(let i=0;i<10;i++)add('yw',i,'wa_win',i<5?-33+i*29:-488+(i-5)*33,78,-38,{hb:h.box});for(let i=0;i<6;i++)add('yh',i,'wa_win',i<3?-22+i*47:-478+(i-3)*55,150,-34,{hook:1,hb:h.box});
    for(let r=0;r<2;r++)for(let i=0;i<18;i++)add('yo',r+'_'+i,'wa_out',i<9?-150+i*34:-198-(i-9)*34,46,r?-222:-250)}
  else{for(let r=0;r<2;r++)for(let i=0;i<20;i++)add('zb',r+'_'+i,'sg_bal',i<11?-150+i*30:-180-(i-11)*30,70,r?-16:-42,{hb:h.box});for(let i=0;i<8;i++)add('zb','2_'+i,'sg_bal',-232-i*31,70,84,{hb:h.box});for(let i=0;i<11;i++)add('zh',i,'sg_bal',i<6?-150+i*60:-210-(i-6)*60,158,-30,{hook:1,hb:h.box})}
  for(const s of a)SPOT[s.id]=s}
/* the homes you can buy with the money you earn. The mansion (mansion.js) is not one of them */
const HOMESOLD=['wa','sg'];
/* the climate in each part of a home */
const satRH=(w,T)=>w.rh*satV(w.T)/satV(T);
const HZ={
 wa_win:{n:'Spare room, Washington',home:'wa',bug:.12,env(w,h,S){const set=h>=7&&h<22?S.heat:S.heat-2.5,o=w.T+2.5,T=o>set?lerp(set,o,.65):set;return{T,rh:clamp(Math.max(satRH(w,T)+7,S.hum||0),22,85),ppfd:w.ppfd*.3,air:.3}}},
 wa_rack:{n:'LED shelves, Washington',home:'wa',bug:.1,env(w,h,S){const E=HZ.wa_win.env(w,h,S),on=Homes.ledOn(S,h);return{T:E.T+(on?1.5:0),rh:E.rh,ppfd:w.ppfd*.03+(on?330*S.led/100:0),air:.35,day:S.led?S.hrs:0}}},
 wa_out:{n:'Deck, Washington',home:'wa',out:1,bug:1,env(w){return{T:w.T,rh:w.rh,ppfd:w.ppfd,air:1}}},
 sg_bal:{n:'Balcony, Singapore',home:'sg',bug:.8,env(w){return{T:w.T-.4,rh:w.rh,ppfd:w.ppfd*.42,air:.9}}},
 /* buildings in the garden with a climate of their own: they have no home, so they share the greenhouse's weather */
 frame:{n:'Cold frames',bug:.9,env(w){const s=w.ppfd/2000;let T=w.T+1.6+4*s;if(T>30)T=lerp(T,w.T+.5,.7);return{T:Math.max(T,-5),rh:clamp(w.rh+5-6*s,30,97),ppfd:w.ppfd*.88,air:.9}}},
 dry:{n:'Dry house',bug:.5,env(w,h){const s=w.ppfd/2000;let T=Math.max(w.T+8*s,h>7&&h<20?13:8);if(T>31)T=lerp(T,31,.6);return{T,rh:clamp(indoorRH(w,T)-12-10*s,24,58),ppfd:w.ppfd*.86,air:1}}},
 cloud:{n:'Cloud house',bug:.3,env(w,h){const d=h>7&&h<19?20.5:12.5;return{T:clamp(lerp(w.T,d,.86),9,24.5),rh:clamp(90-8*w.ppfd/2000,80,95),ppfd:Math.min(w.ppfd*.52,780),air:.8}}},
 tropic:{n:'Palm house',bug:.5,env(w,h){const d=h>7&&h<20?28.5:23.5;return{T:clamp(Math.max(d,w.T+1.5),22,34),rh:clamp(87-7*w.ppfd/2000,76,94),ppfd:w.ppfd*.55,air:.7}}}};
for(const k in HZ)Object.defineProperty(ZNAME,k,{value:HZ[k].n,enumerable:false});
Object.assign(ZV,{wa_win:{x:30020,y:110,z:-30,d:230},wa_rack:{x:29807,y:105,z:-30,d:240},wa_out:{x:29826,y:62,z:-236,d:340},sg_bal:{x:60000,y:100,z:-28,d:230}});
for(const x of[['yw','Washington: window table'],['yh','Washington: window hooks'],['yr','Washington: LED shelves'],['yo','Washington: deck'],['zb','Singapore: balcony bench'],['zh','Singapore: balcony hooks']])AREAS.push(x);
Object.assign(ZV,{frame:{x:480,y:30,z:-300,d:260},dry:{x:1930,y:95,z:80,d:230},cloud:{x:1990,y:100,z:-260,d:240},tropic:{x:2040,y:110,z:-700,d:260}});
const TALL=['flava','leucophylla','darlingtonia','ventrata','drosophyllum','roridula'];

const Homes={at:'',gh:null,built:{},clk:[],hid:[],door:0,wx:{},
  here(p){const s=SPOT[p.spot];return!!s&&!s.cg&&(s.home||'')===this.at},
  own(id){return!!(W.homes&&W.homes[id])},
  set(id){const d={led:80,hrs:14,heat:20,hum:0},S=(W.homes&&W.homes[id])||d;for(const k in d)if(S[k]===undefined)S[k]=d[k];return S},
  ledOn:(S,h)=>S.led>0&&h>=7&&h<7+S.hrs,
  /* the weather outside that home, worked out once for each moment */
  weather(id){if(!HCLIM[id])return weather();const c=this.wx[id];if(c&&c.t===W.t&&c.W===W)return c.w;const w=weather(W.t,HCLIM[id]);this.wx[id]={t:W.t,W,w};return w},
  now(){return this.at?this.weather(this.at):weather()},
  env(z,h){const H=HZ[z],E=H.env(this.weather(H.home),h,H.home?this.set(H.home):null);E.lat=HCLIM[H.home]?HCLIM[H.home].lat*DEG:lat();return E},
  /* every place you own, wherever you are */
  all(){return[...(this.at?this.gh:SPOTS),...Object.values(HOMEX).filter(h=>this.own(h.id)).flatMap(h=>h.spots)]},
  /* does this plant do well there? */
  suits(z,p){const s=SP(p),hk=s.place==='hook',d=s.dorm,t=s.temp;return z==='frame'?d==='cold'&&!TALL.includes(p.sp):z==='dry'?d==='dry'||p.sp==='drosophyllum'||p.sp==='roridula':z==='cloud'?!d&&t[2]<=14.5&&t[3]<=29&&!['drosophyllum','roridula'].includes(p.sp)||p.sp==='darlingtonia':z==='tropic'?!d&&t[2]>=17:z==='wa_out'?s.dorm==='cold':z==='sg_bal'?!s.dorm&&s.temp[3]>=29:z==='wa_win'?hk&&s.temp[2]<=20:z==='wa_rack'?!hk&&s.dorm!=='cold'&&!s.aq&&!TALL.includes(p.sp):false},
  /* where a new plant goes when you buy it at a home */
  best(id,sp,s){return id==='sg'?(s.place==='hook'?'zh':'zb'):s.place==='hook'?'yh':s.dorm==='cold'?'yo':TALL.includes(sp)?'yw':'yr'},
  price(h){return landFree()?0:h.price},
  buy(id){const h=HOMEX[id];if(!h||!HOMESOLD.includes(id)||this.own(id))return;const c=this.price(h);if(W.money<c)return UI.say('That costs $'+c+'.');W.money-=c;(W.homes=W.homes||{})[id]={t:W.t||1e-6};this.set(id);Snd.good();goal('home_'+id);UI.cash();say(null,h.the[0].toUpperCase()+h.the.slice(1)+' is yours: '+h.spots.length+' more places for plants.','good');Save.write();UI.sheet('homes')},

  /* ---------- coming and going ---------- */
  go(id){id=id||'';if(id===this.at)return UI.sheet(null);if(id&&!this.own(id))return UI.sheet('homes');if(Trip.on)return UI.say('Come home from your trip first.');
    if(Lapse.on)Lapse.stop();Cine.end();if(!FP.on)FP.walk();if(FP.lad)Ladder.down(true);if(Ladder.carry)Ladder.cancel();if(FP.carry)FP.drop(false);Flies.clear();for(const b of[...Net.L])Net.kill(b);Marks.hide();UI.sheet(null);FP.auto=null;FP.pick(null);
    if(this.at)this.leave();else this.back=FP.save();
    if(id)this.enter(id);else FP.place(this.back);
    Cam.zone=FP.zoneAt();World.last=-1;UI.zones();Views.hurry=350;Views.sync(.001,0);Views.hurry=false;UI.plant();G.shadowDirty=3;Snd.ui();Save.write();   // the nearest plants at once, the rest over the next few frames
   
    if(id){const h=HOMEX[id],seen=W.homes[id].seen;UI.say(seen?h.name+'. The door behind you leads back to the greenhouse.':'Welcome to '+h.the+'. Buy plants here, or send some from the greenhouse with Move to. The door behind you leads back.');W.homes[id].seen=1}else UI.say('Back at the greenhouse.')},
  enter(id){const h=HOMEX[id],S=G.scene,keep=new Set([...Views.map.values()].map(v=>v.g));this.gh=SPOTS.slice();this.at=id;this.hid=[];
    for(const o of S.children){if(!o.visible||o.isLight||o.userData.keep||o===World.motes||keep.has(o)||o.userData.home||o.getObjectByProperty('isLight',true))continue;o.visible=false;this.hid.push(o)}
    if(!this.built[id]){const b=this.built[id]={g:new THREE.Group(),clk:[],m:{}};b.g.userData.home=1;b.g.position.x=h.ox;S.add(b.g);Rooms[id](b,h)}
    this.b=this.built[id];this.b.g.visible=true;this.clk=this.b.clk;SPOTS.splice(0,SPOTS.length,...h.spots);
    this.rx=[World.rainL.position.x,World.rainL.scale.x];World.rainL.position.x=h.ox;World.rainL.scale.x=1;World.dome.position.x=h.ox;
    // the cabinet's lamp is not needed here: it becomes the light of the LED shelves
    const c=World.cabL;this.cab=this.lampOf(c);if(id==='wa'){c.position.set(h.ox-193,330,-36);c.target.position.set(h.ox-193,0,-36);c.angle=.62;c.penumbra=.45;c.distance=0}
    this.box0=FP.BOX;const X=h.ox;FP.BOX=Rooms.walls[id].map(([a,b,p,q])=>[a+X,b+X,p,q]);FP.place(id==='wa'?{x:X-20,z:150,yaw:0,pitch:-.14}:{x:X+10,z:74,yaw:.25,pitch:-.12});this.door=0;this.lv=undefined},
  lampOf:c=>[c.position.clone(),c.target.position.clone(),c.angle,c.penumbra,c.distance],
  lampTo(c,q){c.position.copy(q[0]);c.target.position.copy(q[1]);c.angle=q[2];c.penumbra=q[3];c.distance=q[4];c.target.updateMatrixWorld()},
  leave(){const b=this.b;if(b)b.g.visible=false;for(const o of this.hid)o.visible=true;this.hid=[];this.at='';this.clk=[];SPOTS.splice(0,SPOTS.length,...this.gh);this.gh=null;World.rainL.position.x=this.rx[0];World.rainL.scale.x=this.rx[1];World.dome.position.x=0;
    this.lampTo(World.cabL,this.cab);FP.BOX=this.box0;if(this.envG)this.envG.visible=false;World.last=-1},
  /* before another world is loaded, or a trip: straight back to the greenhouse */
  reset(){if(!this.at)return;this.leave();if(FP.el)FP.place(this.back);Cam.zone=FP.zoneAt()},
  stand(s){const X=HOMEX[s.home].ox;return s.home==='sg'?{x:clamp(s.x,X-455,X+165),z:s.hook?18:s.zz>50?26:30}:s.z==='wa_out'?{x:clamp(s.x,X-498,X+178),z:-184}:{x:clamp(s.x,X-498,X+178),z:s.hook?8:20}},
  zoneAt(){return this.at==='sg'?'sg_bal':FP.z<-64?'wa_out':FP.x<HOMEX.wa.ox-60&&FP.x>HOMEX.wa.ox-332&&FP.z<70?'wa_rack':'wa_win'},
  /* through the deck door */
  cross(fz,tz){if(this.at!=='wa'||(fz<-66)===(tz<-66))return[];const X=HOMEX.wa.ox+148,L=[[X,10],[X,-120]];return fz<-66?L.reverse():L},
  /* the way in for a fly: the deck door, or over the balcony railing */
  flyIn(s,at){const X=HOMEX[s.home].ox,r=rnd2;if(s.z==='wa_out')return null;if(s.home==='sg')return[V3(at.x+r(-120,120),r(150,230),-r(220,320)),V3(clamp(at.x+r(-60,60),X-450,X+160),r(140,200),-80),V3(clamp(at.x+r(-40,40),X-450,X+160),r(110,180),r(-10,40))];
    return[V3(X+148+r(-60,60),r(90,170),-r(190,280)),V3(X+148,r(95,165),-78),V3(X+146,r(100,160),-20),V3(X+r(-60,100),r(110,180),r(20,90))]},

  /* ---------- light ---------- */
  inside(){return!!this.at&&!(HZ[Cam.zone]||{}).out},
  /* called every frame after World.light: the lamp, the LED shelves and how much daylight gets in */
  light(dt){if(!this.at)return;const h=HOMEX[this.at],S=this.set(this.at),inn=this.inside(),hr=hourOf(),st=W.speed>2e4&&!Play.paused,wa=h.id==='wa';
    if(inn!==this.wasIn){this.wasIn=inn;World.last=-1}
    const L=G.lampL;L.position.set(h.ox+(wa?-150:-145),h.h-6,wa?90:60);L.target.position.set(h.ox+(wa?-155:-145),0,wa?50:10);L.angle=1.16;L.target.updateMatrixWorld();if(inn)SKY.expo*=1.12;
    const on=wa&&(st?S.led>0:this.ledOn(S,hr))?S.led/100:0;this.lv=(this.lv===undefined?on:this.lv)+(on-(this.lv===undefined?on:this.lv))*(1-Math.exp(-dt*6));World.cabL.intensity=this.lv*4.2;World.cabL.target.updateMatrixWorld();
    const m=this.b.m;if(m.led)m.led.color.setScalar(.06+this.lv*3.4);if(m.shade)m.shade.emissiveIntensity=SKY.lamp*1.1;
    // the deck door opens when you come near it
    if(m.door){const X=h.ox+148,d=Math.hypot(FP.x-X,FP.z+66),to=FP.on&&d<125?1:0;this.door+=(to-this.door)*(1-Math.exp(-dt*5));m.door.rotation.y=-this.door*1.62;if(Math.abs(to-this.door)>.02)G.shadowDirty=2}},
  /* what the room sends back: walls round the sky picture that lights everything, with a hole for the window */
  envBake(){if(!this.at||!this.inside()){if(this.envG)this.envG.visible=false;return}const h=HOMEX[this.at];
    if(!this.envG){const g=this.envG=new THREE.Group();G.envScene.add(g);this.envM={};for(const k of['wall','ceil','floor'])this.envM[k]=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
      const q=(w,d,p,r,m)=>{const x=new THREE.Mesh(new THREE.PlaneGeometry(w,d),this.envM[m]);x.position.set(...p);x.rotation.set(...r);g.add(x);return x};
      q(60,60,[0,0,28],[0,0,0],'wall');q(60,60,[-30,0,0],[0,PI/2,0],'wall');q(60,60,[30,0,0],[0,PI/2,0],'wall');q(60,60,[0,24,0],[PI/2,0,0],'ceil');q(60,60,[0,-20,0],[PI/2,0,0],'floor');
      this.envF=[0,1,2,3].map(()=>q(1,1,[0,0,-28],[0,0,0],'wall'))}
    this.envG.visible=true;const[x0,x1,y0,y1]=h.id==='wa'?[-19,22,-5,17]:[-29,29,-5,20],put=(m,a,b,c,d)=>{m.geometry.dispose();m.geometry=new THREE.PlaneGeometry(b-a,d-c);m.position.set((a+b)/2,(c+d)/2,-28)},F=this.envF;
    put(F[0],-30,30,-30,y0);put(F[1],-30,30,y1,30);put(F[2],-30,x0,y0,y1);put(F[3],x1,30,y0,y1);
    const c=SKY.top.clone().lerp(SKY.hor,.7),gy=(c.r+c.g+c.b)/3;c.lerp(new THREE.Color(gy*1.03,gy,gy*.95),.65);const k=h.env*(1+SKY.sunI*.9),lp=SKY.lamp,set=(m,r,g,b,a)=>m.color.setRGB(c.r*k*r+lp*.30*a,c.g*k*g+lp*.25*a,c.b*k*b+lp*.18*a);
    set(this.envM.wall,1.1,1.04,.92,1);set(this.envM.ceil,1.2,1.15,1.05,1.1);set(this.envM.floor,.75,.56,.38,.6)},
  /* the picture studio for the shop needs the greenhouse back for a moment */
  peek(f){if(!this.at)return f();const at=this.at,b=this.b,c=World.cabL,now=this.lampOf(c);this.at='';b.g.visible=false;World.dome.position.x=0;for(const o of this.hid)o.visible=true;this.lampTo(c,this.cab);
    try{return f()}finally{this.at=at;b.g.visible=true;World.dome.position.x=HOMEX[at].ox;for(const o of this.hid)o.visible=false;this.lampTo(c,now);World.last=-1}}
};

/* ---------- the rest of the game learns about homes ---------- */
{const st=Farm.stand,fs=Farm.sync,ts=Trip.start,be=G.bakeEnv,ph=Photo.take,us=UI.sheet,rt=Save.read,fb=Farm.buy,bf=Specials.buyFarm,wb=Wing.buy;
 Farm.stand=function(s){return s.home?Homes.stand(s):st.call(this,s)};
 Farm.sync=function(){Homes.reset();fs.call(this)};
 Trip.start=function(t){Homes.reset();ts.call(this,t)};
 Save.read=function(s){Homes.reset();return rt.call(this,s)};
 G.bakeEnv=function(){Homes.envBake();be.call(this)};
 Photo.take=function(k,T){return Homes.peek(()=>ph.call(this,k,T))};
 UI.sheet=function(k,...a){return us.call(this,k==='climate'&&Homes.at?'homeset':k,...a)};
 const first=f=>function(...a){if(Homes.at)return UI.say('Go back to the greenhouse first, then build.');return f.apply(this,a)};
 Farm.buy=first(fb);Specials.buyFarm=first(bf);Wing.buy=first(wb)}
Object.assign(UI.A,{homes(){UI.sheet('homes')},homebuy(v){Homes.buy(v)},homego(v){Homes.go(v)},homeset(){UI.sheet('homeset')},
  hset(v){const[k,x]=v.split(':');if(!Homes.own('wa'))return;Homes.set('wa')[k]=+x;Snd.ui();UI.sheet('homeset')}});
/* Move to… can send a plant to any home */
UI.A.mvto=function(a){const p=Play.plant();if(!p)return;const n=(AREAS.find(x=>x[0]===a)||[])[1]||'',s=Homes.all().find(x=>areaOf(x)===a&&x.id!==p.spot&&fits(p.sp,x)&&!plantAt(x.id));if(!s)return UI.say('No room there.');
  if(FP.carry===p.id)FP.drop(true);const z=SPOT[p.spot].z,spot=s.home==='mn'?(s.ar==='mg'?'great hall':n.split(': ')[1]+(s.hook?'':' room').replace('garden room','garden')):s.home?n.split(': ')[1]:n.toLowerCase();movePlant(p,s.id);Snd.soil();UI.sheet(null);Marks.hide();if(Play.tool==='move')UI.tool('look');Views.sync(0,Play.T);tut('move');const far=!Homes.here(p);
  if(far){Cam.plant=0;if(!FP.on)FP.walk();UI.plant();G.shadowDirty=2}else if(!FP.on)Cam.focus(p);else UI.plant();
  UI.say(far?pname(p)+' is now at '+(s.home?HOMEX[s.home].the:'the greenhouse')+', '+(s.home&&s.home!=='mn'&&s.ar!=='yh'&&s.ar!=='zh'?'on':'in')+' the '+spot+'. It may sulk for a week or two.':pname(p)+' moved to the '+spot+(z!==s.z?'. It may sulk for a week or two.':'.'))};
GOALS.push(['home_wa','Evergreen State','Get the house in Washington',30],['home_sg','One degree north','Get the flat in Singapore',30]);
HOW.homes=['Other homes',[
  ['Buy one','Open <b>Travel</b>, then <b>Homes</b>: a house near Seattle, or a flat in Singapore.','homes'],
  ['Bring plants','Open a plant’s tag and press <b>Move to</b>.',''],
  ['Match the climate','Trumpets and flytraps like the deck. Lowland Nepenthes love the balcony.',''],
  ['Set it up','In Washington, click the thermostat, the humidifier or the shelf timer.','']]];
howGo.homes=()=>UI.sheet('homes');
