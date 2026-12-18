'use strict';
/* Bogkeeper: the parts that make it a game. Pollen and crosses, the insect net, slow motion, time-lapse, letters, plant shows, the next-step card. */
const WDEF=()=>({stock:{dist:8,butt:60,soil:{peat:5,nep:5}},gear:{},hyb:{},pollen:[],jar:{},mail:[],mailN:0,nextMail:1.4,rep:0,show:{t:26,n:0},tut:{},step:0,known:{},rib:0});
function fixWorld(){const d=WDEF();for(const k in d)if(W[k]===undefined||W[k]===null)W[k]=d[k];if(W.show.t===undefined)W.show=d.show;const s=W.stats;for(const k of['net','cross','letters','lapse'])s[k]=s[k]||0;loadHyb()}
const RANKS=[[0,'Windowsill grower'],[6,'Keen grower'],[16,'Nursery hand'],[32,'Collector'],[55,'Plant breeder'],[90,'Master grower']];
const rank=()=>{let i=0;while(i<RANKS.length-1&&W.rep>=RANKS[i+1][0])i++;return i};
const alive=p=>p.stage==='plant'&&p.h>0,open=p=>p.organs.filter(o=>openTrap(p,o));
const tut=k=>{if(!W.tut[k]){W.tut[k]=1;Guide.t=0}};

/* ---------- looking closely at one leaf ---------- */
function aimAt(p,o,k=1,pitch){
  const v=Views.get(p.id),q=v&&v.org.get(o.id),a=q&&q.anch;if(!a||!(a.trap||a.center))return false;const s=SP(p),nep=p.sp==='ventrata',g=Cam.g,c=a.center||a.trap,t=a.trap||a.center;
  const P=o.k==='scape'?v.toWorld(q,t):nep?v.toWorld(q,c).lerp(v.toWorld(q,t),.45):v.toWorld(q,t),R=o.k==='scape'?clamp((a.r||3)*5,9,60):nep?Math.max(15,(a.H||6)*2.7):s.trap==='snap'?Math.max(6,o.S*9.5):s.trap==='sticky'?clamp(o.S*11,7,24):clamp((a.r||4)*3.6,10,50);
  g.tg=P;g.dist=R*k/Math.min(1,Cam.asp()*.92)*Cam.fit();g.pitch=pitch!==undefined?pitch:o.k==='scape'?.22:nep?.18:s.trap==='snap'?.5:s.trap==='sticky'?.95:.5;g.yaw=clamp(Math.atan2(Math.cos(o.az||0),Math.sin(o.az||0)),-.9,.9)*.75;
  if(s.trap==='snap'&&a.pt&&o.k!=='scape'){const m=(v,u)=>vmix(a.pt(u,v,1),a.pt(u,v,-1),.5),d=v.toWorld(q,m(1,.5)).sub(v.toWorld(q,m(.05,.5))).normalize().multiplyScalar(1.1).add(V3(0,.42,.62)).normalize();g.yaw=clamp(Math.atan2(d.x,d.z),-1.2,1.2);g.pitch=clamp(Math.asin(d.y),.35,1.15)}return true;
}
/* ---------- slow motion ---------- */
const Cine={on:null,
  start(p,o,d,mo,k,pitch){if(Play.slowmo===false||Cam.plant!==p.id||Play.under||this.on||Lapse.on||UI.open)return false;const b={...Cam.g,tg:Cam.g.tg.clone()};if(!aimAt(p,o,k,pitch))return false;this.on={t:d,mo,b};$('slow').textContent='Slowed down '+Math.round(1/mo)+' times';return true},
  end(back){const c=this.on;if(!c)return;this.on=null;$('slow').textContent='Real speed while your hands are busy';if(back&&Cam.plant)Cam.g=c.b},
  step(dt){const c=this.on;if(!c){Play.mo=1;return}Play.slow(.3);c.t-=dt;Play.mo=c.t>.8?c.mo:lerp(1,c.mo,clamp(c.t/.8));if(c.t<-.7)this.end(true)}};
const Falls=[];                              // insects on their way down a pitcher
function dropIn(p,o,k){
  const v=Views.get(p.id),q=v&&v.org.get(o.id),a=q&&q.anch;if(!a||!a.pool)return;const g=BUG.make(k),A=v.toWorld(q,a.trap),B=v.toWorld(q,a.pool);A.y+=PREY[k].len*1.6;g.position.copy(A);G.scene.add(g);Falls.push({g,A,B,v,q,t:0,k,d:Cine.on?1.35:.4});
}
function stepFalls(dt){for(const f of[...Falls]){f.t+=dt;const k=clamp(f.t/f.d),e=k*k;if(f.q.anch&&f.q.anch.tube)Pits.slide(f.g,f.k,f.v,f.q,e,f.t*5);else f.g.position.lerpVectors(f.A,f.B,e);BUG.pose(f.g,'stuck',Play.T*2);if(k>=1){Snd.plop();for(let i=0;i<9;i++)World.spurt(f.B,V3((Math.random()-.5)*9,9+Math.random()*12,(Math.random()-.5)*9),.025+Math.random()*.03,.5,{g:60});G.scene.remove(f.g);Falls.splice(Falls.indexOf(f),1)}}}

/* ---------- time-lapse: run the clock until something worth seeing has happened ---------- */
const Lapse={on:null,
  start(o){if(W.real)return UI.say('Real life mode can’t skip ahead. The fastest it goes is a minute a second.');if(o.p&&FP.on)FP.close(o.p);if(this.on)this.stop();Cine.end();UI.tool('look');this.on={...o,t0:W.t,old:W.speed<=3600?W.speed:1,n:0};{const b=$('lapsego');if(b)b.hidden=true}if(o.p)o.p.helped=0;W.speed=o.speed;Play.paused=false;Play.hold=0;Ev.helper=true;W.stats.lapse++;if(!o.skip)tut('lapse');UI.sheet(null);UI.clock(true);$('lapse').hidden=false},
  stop(msg){const L=this.on;if(!L)return;this.on=null;{const h=hourOf();if(L.speed>2e4&&(h<7.5||h>18.5)&&W.plants.length)stepWorld(((9-h+24)%24)/24)}Ev.helper=false;W.speed=L.old;$('lapse').hidden=true;UI.clock(true);if(L.p&&Cam.plant===L.p.id&&!UI.open){if(L.o&&L.p.organs.includes(L.o))aimAt(L.p,L.o);else if(W.plants.includes(L.p))Cam.focus(L.p);UI.live(true)}const m=msg||L.done;if(m)UI.say(typeof m==='function'?m():m);if(L.then)L.then()},
  step(dt){const L=this.on;if(!L)return;const want=L.held?60:L.speed;if(W.speed!==want||Play.paused){L.old=W.speed===want?L.old:W.speed;L.done='';return this.stop()}
    if(L.held&&this.cared(L.held))this.go(L.held.p.h>0&&W.plants.includes(L.held.p)?'That’s better. Back to watching.':'Back to watching.');
    const d=W.t-L.t0;L.n+=dt;$('lapset').textContent=d<1?Math.round(d*24)+' hours':d<60?Math.round(d)+(Math.round(d)===1?' day':' days'):(d/30.4).toFixed(0)+' months';
    if(L.feed&&L.p.n<.5)L.p.n=.8;
    if(L.p){if(!W.plants.includes(L.p)||L.p.h<=0)return this.stop('Stopped: '+(W.plants.includes(L.p)?pname(L.p)+' has died.':'the plant is gone.'));if(!L.skip&&L.p.h<.5&&L.h0>.6&&!L.held&&!L.p.helped){L.p.helped=1;this.hold(L.p,pname(L.p)+' needs help.')}if(L.h0===undefined)L.h0=L.p.h;
      if(Cam.plant===L.p.id&&!L.free){if(L.o){const g=Cam.g,y=g.yaw,pi=g.pitch,ds=g.dist;if(L.p.organs.includes(L.o)&&aimAt(L.p,L.o)&&L.set){g.yaw=y;g.pitch=pi;g.dist=Math.max(ds,g.dist)}L.set=1}else if(L.n>(L.nx||.4)){L.nx=L.n+.6;const g=Cam.g,y=g.yaw,pi=g.pitch;Cam.focus(L.p);Cam.g.yaw=y;Cam.g.pitch=pi}}}
    if(L.until&&L.until())this.stop();else if(d>L.max)this.stop(L.late||L.done)},
  /* something needs looking after: time drops to a minute a second until it is */
  hold(p,m){const L=this.on;if(!L)return;const c=causes(p)[0];L.held={p,k:c&&c.k,t:W.t};W.speed=60;UI.clock(true);
    let b=$('lapsego');if(!b){$('lapse').insertAdjacentHTML('beforeend','<button data-a="lapsego" id="lapsego">Keep watching</button>');b=$('lapsego')}b.hidden=false;
    UI.say(m+' Time slows to a minute a second so you can help. Watching carries on once it’s sorted.','warn');Snd.warn&&Snd.warn()},
  cared(h){const p=h.p;if(!W.plants.includes(p)||p.h<=0||p.h>.62)return true;if(h.k){const T=STT.get(p),x=T&&T[h.k];return(x!==undefined&&x<(h.k==='pest'?.1:h.k==='mould'?.12:.18))||!causes(p).some(c=>c.k===h.k)}return p.h>.55||W.t-h.t>.5},
  go(m){const L=this.on;if(!L||!L.held)return;L.held=null;W.speed=L.speed;UI.clock(true);const b=$('lapsego');if(b)b.hidden=true;if(m)UI.say(m,'good')},
  event(k,d){const L=this.on;if(!L)return;
    if(k==='pick'&&(L.skip||L.p===d))return this.stop('');
    if(k==='show'){if(L.skip)return this.stop('It’s the day of the plant show.');return UI.say('It’s the day of the plant show. Enter a plant from your Letters when you’re ready.')}
    if(k==='log'&&!L.skip&&Play.guard&&d.p&&/ is (struggling|dying)[:.]/.test(d.m)){if(!L.held)this.hold(d.p,d.m);return}
    if(!L.skip||W.t-L.t0<.4)return;
    if(k==='mail')return this.stop('A letter has come from '+mid(d.who)+'.');if(k==='log'&&/good|warn|bad/.test(d.kind)&&!/^Goal/.test(d.m)){const p=d.p;if(!p||/^The lid/.test(d.m)&&Cam.plant!==p.id)return;const m=d.m.split(pname(p)).join('').slice(0,24),S=W.seen=W.seen||{},was=S[m];S[m]=W.t;if(was!==undefined&&W.t-was<(/dying|died/.test(d.m)?1:16)&&W.t>=was)return;this.stop(d.m);if(p&&W.plants.includes(p)&&!UI.open)setTimeout(()=>{if(!Lapse.on&&!UI.open&&W.plants.includes(p))Cam.focus(p)},30)}}
};
/* what is worth watching on this plant right now */
function shows(p){
  const s=SP(p),g=Math.max(.05,p.gr||.05),L=[],day=86400,face=o=>Math.sin(o.az||0);
  if(p.h<=0||W.real)return L;
  if(p.stage==='seed'){const need=s.strat&&(p.cold||0)<s.strat*.85;return need&&zoneEnv(SPOT[p.spot].z).T>12&&!W.seeds.length?[{label:'Watch for seedlings',p,until:()=>p.stage!=='seed',speed:4*day,max:240,late:'Still nothing. These seeds need cold first: a winter in the cold house.'}]:[{label:'Watch for seedlings',p,until:()=>p.stage!=='seed',speed:4*day,max:240,done:'There they are.',late:'Still nothing after 8 months. Check warmth and water.'}]}
  if(p.stage==='cut')return[{label:'Watch it root',p,until:()=>p.stage!=='cut',speed:4*day,max:160,done:()=>p.stage==='plant'?'It has rooted. One plant became two.':'It didn’t make it. Cuttings don’t always take.'}];
  const org=p.organs;
  if(p.sp==='ventrata'){const o=org.filter(o=>o.k==='leaf'&&!o.nop&&!o.dying&&o.g>=.97&&o.pg<POPEN).sort((a,b)=>b.pg-a.pg)[0];if(o){const d=(POPEN+.06-o.pg)*s.pit/(g*1.12);L.push({label:o.pg>.04?'Watch this pitcher grow':'Watch a pitcher form',p,o,until:()=>o.pg>=POPEN+.06||o.nop||o.dying,speed:clamp(d/9,.2,6)*day,max:d*3+10,done:()=>o.pg>=POPEN?'The lid has popped. It took '+Math.round(d)+' days for real.':'That bud dried up. The air is too dry or the light too weak.'})}}
  if(s.trap==='snap'){const o=org.find(o=>o.phase==='seal'&&o.prey.length&&!o.leak);if(o)L.push({label:'Watch it digest',p,o,until:()=>o.phase==='open'&&o.cl<.12||o.dying,speed:1.4*day,max:30,done:'It opens again. Only the shell is left.'})}
  if(s.trap==='sticky'&&p.sp!=='ping'){const o=org.find(o=>!o.dying&&o.prey.some(q=>q.d<.5&&(q.b||0)<.85));if(o)L.push({label:'Watch the leaf curl',p,o,until:()=>!o.prey.some(q=>q.d<.6&&(q.b||0)<.97),speed:(p.sp==='capensis'?.055:.09)*day,max:3,done:'Curled around its catch. The glands are drinking it now.'})}
  const f=org.filter(o=>o.k==='scape'&&!o.dead&&!o.cut).sort((a,b)=>b.g-a.g)[0];if(f&&p.sp!=='utricularia'){if(f.fl<.95)L.push({label:'Watch it flower',p,o:f,until:()=>f.fl>=.98||f.dead>0,speed:3*day,max:90,done:'In full flower. Use the brush while it lasts.'});else if(f.pol&&!f.ripe)L.push({label:'Watch the seed ripen',p,o:f,until:()=>f.ripe||f.dead>0,speed:5*day,max:120,done:'The seed is ripe. Harvest it with Trim.'})}
  if(p.size<.93&&p.dorm<.5)L.push({label:p.size<.3?'Watch it grow up':'Watch it grow a year',p,feed:1,until:()=>p.size>=.97,speed:(p.size<.3?26:16)*day,max:p.size<.3?1500:365,done:()=>p.size>=.97?'Full grown.':'A year older.'});
  return L;
}
const skip=()=>Lapse.start({skip:1,speed:2.5*86400,max:30,late:'Thirty quiet days.'});

/* ---------- the net ---------- */
const Net={L:[],next:5,T:0,
  init(){
    const g=this.g=new THREE.Group(),st=new THREE.MeshStandardMaterial({color:0x9a6b3c,roughness:.6}),me=new THREE.MeshStandardMaterial({color:0xf2f4ec,transparent:true,opacity:.34,side:THREE.DoubleSide,roughness:.9,depthWrite:false}),ri=new THREE.MeshStandardMaterial({color:0x8c1a36,roughness:.4});
    const r=[];for(let i=0;i<=28;i++){const a=i/28*TAU;r.push([Math.cos(a)*1.2,Math.sin(a)*1.2,0])}const M=new Mesher();M.rod(r,.06,8);const h=new Mesher();h.rod([[0,-1.2,0],[0,-3.6,0],[0,-7,0]],.09,8);
    const n=new Mesher();n.sheet(28,10,(u,v,o)=>{const a=u*TAU,q=1.2*Math.sqrt(1-v*v*.96);o.x=Math.cos(a)*q;o.y=Math.sin(a)*q;o.z=-v*2.2},{wrap:true});for(const[m,t]of[[M,ri],[h,st],[n,me]]){const x=new THREE.Mesh(m.build(),t);x.raycast=()=>{};g.add(x)}g.visible=false;G.scene.add(g);
  },
  at(nx,ny,D){const C=G.camera,v=V3(nx,ny,.5).unproject(C).sub(C.position).normalize(),f=V3(0,0,0);C.getWorldDirection(f);return C.position.clone().addScaledVector(v,D/Math.max(.3,v.dot(f)))},
  D(){if(FP.on)return clamp(Cam.dist*.8,45,90);return Cam.plant?Math.max(9,Cam.dist*.92):Cam.dist*.5},
  spawn(k){
    const h=hourOf(),night=h>20.5||h<5.5;k=k||pick(night?['moth','moth','gnat']:['fly','fly','fruitfly','gnat','fly','moth']);const s=Math.random()<.5?-1:1,D=this.D(),g=BUG.make(k);g.scale.setScalar(PREY[k].len*clamp(D/42,1,2.6));g.position.copy(this.at(s*1.2,rnd2(-.1,.7),D));g.traverse(o=>{o.raycast=()=>{}});G.scene.add(g);
    this.L.push({g,k,v:V3(0,0,0),to:this.at(-s*rnd2(0,.5),rnd2(-.3,.6),D),n:5+Math.random()*4|0,w:0,s:Math.random()*9});return this.L[this.L.length-1];
  },
  kill(b){G.scene.remove(b.g);this.L.splice(this.L.indexOf(b),1)},
  px(b){const v=b.g.position.clone().project(G.camera);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight,v.z]},
  step(dt,T){
    if(this.t>0){this.t-=dt;const k=1-this.t/.5,g=this.g;g.visible=true;const C=G.camera;g.quaternion.copy(C.quaternion);g.rotateZ(lerp(-1.1,.5,smooth(0,.6,k)));g.rotateY(lerp(1.2,-.2,smooth(0,.6,k)));g.position.copy(this.p).addScaledVector(V3(1,0,0).applyQuaternion(C.quaternion),lerp(this.sc*3,0,smooth(0,.45,k))).addScaledVector(V3(0,-1,0).applyQuaternion(C.quaternion),smooth(.6,1,k)*this.sc*4);g.scale.setScalar(this.sc);if(this.t<=0)g.visible=false}
    const calm=Play.sp>0&&Play.sp<=3600&&!Play.under&&!Lapse.on&&!UI.open&&!Cine.on;if(!calm){if(!Cine.on)for(const b of[...this.L])this.kill(b);return}
    this.next-=dt;if(this.next<0&&this.L.length<2){this.next=14+Math.random()*22;if(weather().T>7||Cam.zone!=='cold')this.spawn()}
    const D=this.D();for(const b of[...this.L]){const d=b.to.clone().sub(b.g.position),L=d.length();if(L<D*.06||b.w>2.5){b.w=0;b.n--;b.to=b.n<=0?this.at(Math.random()<.5?-1.5:1.5,rnd2(.2,1),D):this.at(rnd2(-.75,Cam.plant?.35:.75),rnd2(-.45,.7),D);b.h=b.n>0&&Math.random()<.6?.5+Math.random()*.7:0}b.w+=dt;b.h=Math.max(0,(b.h||0)-dt);
      const sp=b.h>0?D*.03:D*.42;d.normalize().multiplyScalar(sp);d.y+=Math.sin(T*6+b.s)*D*.05;d.x+=Math.cos(T*4.3+b.s)*D*.06;b.v.lerp(d,1-Math.exp(-dt*(b.h>0?7:4)));b.g.position.addScaledVector(b.v,dt);Visit.face(b.g,b.v,dt*9);BUG.pose(b.g,'fly',T);const q=this.px(b);if(b.n<=0&&(q[0]<-40||q[0]>innerWidth+40)||q[2]>1||b.n<-2)this.kill(b)}
    if(this.L.length&&!W.tut.net&&!this.told&&W.tut.snap){this.told=1;UI.say('Something has flown in. Click it to catch it in your net.')}
  },
  hit(x,y,touch){
    let b=null,m=1e9;for(const q of this.L){const p=this.px(q),d=Math.hypot(p[0]-x,p[1]-y);if(d<m){m=d;b=q}}const r=touch?62:46;if(!b||m>r*2.1)return false;
    const D=this.D();this.t=.5;this.p=this.at(x/innerWidth*2-1,1-y/innerHeight*2,D*.98);this.sc=D*.052;Snd.swish();
    if(m>r){b.v.add(this.at(Math.random()*2-1,.7,D).sub(b.g.position).normalize().multiplyScalar(D*1.5));b.w=9;UI.say('Missed. It dodged your net.');return true}
    const k=b.k;this.kill(b);W.jar[k]=(W.jar[k]||0)+1;W.stats.net++;tut('net');if(W.stats.net>=5)goal('net');Snd.pop();UI.say(PREY[k].n+' caught. You have '+W.jar[k]+' in the jar. Choose Feed to give it to a plant.');UI.opts();return true;
  }
};
const rnd2=(a,b)=>a+Math.random()*(b-a);

/* ---------- pollen ---------- */
const kname=k=>SP(kind(k)).short;
function addPollen(k,pid,male){const e=W.pollen.find(x=>x.k===k&&x.pid===pid);if(e){e.t=W.t;return e}const q={id:W.id++,k,sp:kind(k).sp,pid:pid||0,t:W.t};W.pollen.unshift(q);if(W.pollen.length>8)W.pollen.length=8;return q}
function doPollinate(p,o){
  if(!o||o.k!=='scape')return'Touch the brush to an open flower.';if(p.f==='tarnok')return'There is nothing to pollinate: this double flower is made of sepals only.';if(o.fl<.5||o.fade>.6)return o.pod>.1?'The petals have gone and the seed pod is swelling.':'This flower isn’t open.';
  const F=SP(p).flower,nep=p.sp==='ventrata';if(F.self==='none')return'This hybrid is sterile, so it can’t set seed or father any. Multiply it from a leaf cutting.';let c=W.pollen.find(x=>x.id===Play.opt.pol),pre='';
  if(c&&grp(c.sp)!==grp(p.sp)){pre=kname(c.k)+' can’t cross with '+COMMON[p.sp]+'. ';c=null}
  if(c&&c.pid!==p.id){
    if(nep&&p.male)return'These are male flowers: yellow pollen, no ovary. Use your brush on a female plant, or clean it to collect this pollen.';
    if(o.dad)return'Already crossed with '+kname(o.dad)+'.';if(o.pol&&F.self!=='auto')return'Already pollinated.';
    o.pol=true;o.dad=c.k;W.stats.cross++;tut('cross');goal('pollen');if(c.k!==kindOf(p)){goal('cross');Snd.good()}say(p,pname(p)+' was crossed with '+kname(c.k)+'.');return'Crossed with '+kname(c.k)+'. When the seed is ripe, every seedling will be different.';
  }
  if(nep&&!p.male)return pre+'A female plant: she has no pollen of her own. Collect some from a male, or send for pollen from the shop.';
  if(!c||c.pid!==p.id){const q=addPollen(kindOf(p),p.id);Play.opt.pol=q.id;UI.opts();if(F.self==='buzz')o.buzz=1;return pre+(F.self==='buzz'?'You hum a tuning fork against the flower and the pollen showers out. ':'')+'Pollen collected. Now touch '+(nep?'a female plant’s flower.':'a different plant’s flower to cross them, or click this one again to use its own.')}
  return pollinate(p,o);
}

/* ---------- portraits: photograph a plant that isn't there yet ---------- */
const Photo={Q:[],C:{},
  get(k,cb){if(this.C[k])return cb(this.C[k]);const q=this.Q.find(x=>x.k===k);q?q.cb.push(cb):this.Q.push({k,cb:[cb]})},
  after(T){const q=this.Q.shift();if(!q)return;let u='';try{u=this.take(q.k,T)}catch(e){console.error(e&&e.stack||e)}this.C[q.k]=u;for(const f of q.cb)f(u)},
  take(k,T){
    const K=kind(k),sp=K.sp,s=SP(K),keep={t:W.t,P:W.plants,id:Cam.plant,log:W.log,tool:Play.tool,fov:G.camera.fov},vis=[],C=G.camera,m=Views.map;if(!SPECIES[sp])return'';
    const spot={ventrata:'h1',darlingtonia:'k0',cephalotus:'k2',heliamphora:'k3',flava:'c02',leucophylla:'c02'}[sp]||'w12',N={ventrata:9,dionaea:8,capensis:10,spatulata:13,ping:7,flava:5,leucophylla:5,purpurea:6,darlingtonia:6,cephalotus:9,heliamphora:7}[sp]||Math.min(s.trunk?22:9,s.max);
    let v;try{
      for(const x of m.values()){vis.push([x,x.g.visible]);x.g.visible=false}for(const x of Object.values(Hand.m))x.visible=false;for(const n of Net.L)if(n.g){vis.push([n,n.g.visible]);n.g.visible=false}W.t=51.13;W.plants=[];W.log=[];
      const p=addPlant(sp,spot,.95,{f:K.f,soil:Object.entries(s.soil).sort((a,b)=>b[1]-a[1])[0][0],pot:GEO(K).pot||{ventrata:'b20',flava:'p17',leucophylla:'p17',purpurea:'p12',darlingtonia:'p12'}[sp]||s.pot||'p9',leaves:N});p.num=0;p.az=1.1;for(const o of p.organs){o.red=.95;if(o.pg>=1)o.pr=1;o.prey=[];o.pdead=0}if(sp==='ping')flowerStalk(p,1,1);
      World.last=-1;World.light(.01,T,weather(),{steady:false,zone:SPOT[spot].z,tx:SPOT[spot].x,lamp:false,jump:1});
      v=new PlantView(p);Cam.plant=p.id;Views.queue.length=0;for(let i=0;i<3;i++){v.update(.02,T);for(const j of Views.queue.splice(0))j.v.build(j.o,j.key)}
      let tg=v.center(),d=v.radius()/Math.tan(17*DEG)*(sp==='dionaea'?.67:sp==='cephalotus'||sp==='purpurea'?.64:.70),pi={flava:.14,leucophylla:.14,purpurea:.42,darlingtonia:.25,dionaea:.62,spatulata:1,ping:.62,capensis:.5,cephalotus:.5,heliamphora:.4}[sp]||.36,ya=.3;
      if(sp==='ventrata'){let b=null,bs=-1e9;for(const o of p.organs){const q=v.org.get(o.id);if(!q||!q.anch||!q.anch.H||o.pg<1)continue;const a=v.toWorld(q,q.anch.trap),z=q.anch.H*1.2+a.z*.5-Math.abs(a.x-SPOT[spot].x)*.25;if(z>bs){bs=z;b=[a,v.toWorld(q,q.anch.center),q.anch.H]}}if(b){tg=b[1].lerp(b[0],.45);d=b[2]*2.9;pi=.18;ya=clamp((b[0].x-SPOT[spot].x)*.04,-.5,.5)}}
      if(sp==='ping'){const o=p.organs.find(o=>o.k==='scape'),q=o&&v.org.get(o.id);if(q&&q.anch){const a=v.toWorld(q,q.anch.trap),c=v.center();tg=c.clone().lerp(a,.62);d=Math.max(c.distanceTo(a)*2.35,7);pi=.3;ya=clamp(Math.atan2(a.x-c.x,a.z-c.z),-.7,.7)*.5}}
      const w=innerWidth,h=innerHeight,ch=Math.min(h,w*.75),cw=ch/.75;d*=h/ch;C.fov=34;C.position.copy(Cam.at(ya,pi,d,tg));C.position.z=Math.max(-50,C.position.z);C.lookAt(tg);C.aspect=w/h;C.near=clamp(d*.06,.25,8);C.setViewOffset(w,h,0,0,w,h);C.updateMatrixWorld();
      G.fitShadow(tg,Math.max(10,d*.52));G.renderer.shadowMap.needsUpdate=true;Post.focus=d;Post.dead=clamp(.1+d*.0012,.1,.24);Post.ap=15;Post.render(T);
      const el=G.renderer.domElement,c=document.createElement('canvas'),r=el.width/w;c.width=420;c.height=315;c.getContext('2d').drawImage(el,(w-cw)/2*r,(h-ch)/2*r,cw*r,ch*r,0,0,420,315);return c.toDataURL('image/jpeg',.86);
    }finally{C.fov=keep.fov;if(v)v.dispose();W.t=keep.t;W.plants=keep.P;W.log=keep.log;Cam.plant=keep.id;for(const[x,y]of vis)x.g.visible=y;Views.queue.length=0;World.last=-1;World.light(.01,T,weather(),{steady:W.speed>2e4&&!Play.paused,zone:Cam.zone,tx:Cam.tg.x,lamp:Play.lamp,jump:1});G.shadowDirty=3}
  },
  fill(e){for(const i of e.querySelectorAll('img[data-k]'))if(!i.src)this.get(i.dataset.k,u=>{if(u&&i.isConnected)i.src=u})}
};

/* ---------- letters ---------- */
const mid=w=>w.replace(/^(A|The) /,m=>m.toLowerCase());
const Mail={
  why(p,n){                                  // what still stands between this plant and the request
    const s=SP(p),a=[];if(n.f&&p.f!==n.f||n.trap&&s.trap!==n.trap||n.sp&&!n.sp.includes(p.sp))return null;if(n.hyb&&!(p.f&&FORMS[p.f].x))return null;if(n.mix){const f=FORMS[p.f];if(!f||!f.x||new Set([kind(f.ma).sp,kind(f.pa).sp]).size<2)return null}if(n.plain&&p.f)return null;
    if(!alive(p))return p.stage==='plant'?null:['it has to root or sprout first'];if(p.pick)return['choose a seedling first'];
    if(n.size&&p.size<n.size-.005)a.push('it’s '+pct(p.size)+' grown and needs '+pct(n.size));if(p.h<(n.h||.6))a.push('it doesn’t look healthy enough');if(p.pest>.1)a.push('it has aphids');
    if(n.open){const k=open(p).length;if(k<n.open)a.push('it has '+k+' open '+(s.trap==='sticky'?'sticky leaves':TRAPWORD[s.trap]+(k===1?'':'s'))+' and needs '+n.open)}
    if(n.red){const L=open(p),r=L.length?L.reduce((q,o)=>q+(p.sp==='ventrata'?o.pr*o.red:o.red),0)/L.length:0;if(r<n.red)a.push('it needs more red: give it more sun')}
    if(n.bloom&&!p.organs.some(o=>o.k==='scape'&&o.fl>.5&&o.fade<.7&&o.dead<=0))a.push('it isn’t in flower');return a;
  },
  asks(n){if(n.bug)return n.n+' live '+({fly:'house flies',moth:'moths',gnat:'fungus gnats'}[n.bug]);if(n.seed)return n.n+' '+SPECIES[n.seed].short+' seeds';const a=[];a.push(n.f?kname(n.f):n.mix?'A cross between two species, raised by you':n.hyb?'Any hybrid you raised yourself':n.trap==='sticky'?'Any sundew or butterwort':n.trap==='pit'?'Any pitcher plant':n.sp?n.sp.map(k=>SPECIES[k].short).join(' or '):'Any plant');if(n.size)a.push('at least '+pct(n.size)+' grown');if(n.open)a.push(n.open+' or more open traps');if(n.red)a.push('well coloured');if(n.bloom)a.push('in flower');a.push('healthy');return a.join(', ')},
  T:[
  ()=>({who:'Tomasz, who runs a café',txt:'Fruit flies have found my cake counter and I refuse to spray. Could you spare something sticky? It will live in the window.',need:{trap:'sticky',size:.5},pay:17}),
  ()=>({who:'Ms. Abara, Class 4',txt:'The class wants to see a plant that eats. Could we have a flytrap with a few traps open? I’ll explain the two-touch rule before anyone pokes it.',need:{sp:['dionaea'],size:.5,open:4},pay:21}),
  ()=>({who:'Ines, photographer',txt:'I’m shooting a series on red. I need a hanging pitcher plant with properly coloured pitchers, not a green one.',need:{sp:['ventrata'],size:.6,open:3,red:.55},pay:46}),
  ()=>({who:'Button’s owner',txt:'Button is a tree frog and she has gone off crickets. Real flies, please, the livelier the better.',need:{bug:'fly',n:3},pay:11}),
  ()=>({who:'Old Mr. Finch',txt:'My late wife kept a bog garden. I’d like a trumpet pitcher to start it up again. Any kind she might have liked.',need:{sp:['flava','leucophylla','purpurea'],size:.5},pay:36}),
  ()=>({who:'Priya, first apartment',txt:'I kill everything. Is there anything that eats gnats and forgives me? Something in flower would make me feel like I’m winning.',need:{trap:'sticky',bloom:1},pay:24}),
  ()=>({who:'The Harbour Hotel',txt:'We would like one large pitcher plant for the front desk. It must be full and healthy, as guests will stare at it.',need:{trap:'pit',size:.85,open:4},pay:62,r:1}),
  ()=>({who:'Night garden club',txt:'We’re setting up a moth evening and need a few to show the children. We let them go after.',need:{bug:'moth',n:2},pay:12}),
  ()=>({who:'Dr. Okafor, botanist',txt:'I study how trumpet pitchers cross in the wild. A hybrid between two species, with its parents written down, would help my work a great deal.',need:{mix:1,size:.2},pay:95,r:1,gift:{pollen:'ghost'}}),
  ()=>({who:'Lena, who collects',txt:'Everyone has the same plants. I want one nobody else has. If you raised it yourself, I don’t mind if it’s small.',need:{hyb:1,size:.3},pay:80,r:1}),
  ()=>({who:'Savanna seed bank',txt:'Our flytrap seed is running low after a dry year. We’d be glad of a packet from a grower.',need:{seed:'dionaea',n:15},pay:22,gift:{pollen:'b52'}}),
  ()=>({who:'Marcus, age 9',txt:'I have saved $16 and I want a plant that BITES. It can be small. I will water it with rain water only, I read about it.',need:{sp:['dionaea'],size:.3},pay:16,gift:{seed:'dionaea',n:10}}),
  ()=>({who:'The science museum',txt:'For our new hall we need a cobra lily or a sun pitcher. Few people can grow them well, and you come recommended.',need:{sp:['darlingtonia','heliamphora'],size:.6},pay:88,r:2}),
  ()=>{const k=pick(Object.keys(FORMS).filter(k=>!FORMS[k].x&&FORMS[k].price<=30+rank()*14)),s=FORMS[k].spec;return{who:pick(['A collector in Leeds','Yuki, balcony grower','Sam from the swap table','A grower in Lisbon']),txt:'I’ve been looking for '+s.short+' for two years. Half the ones for sale are mislabelled. If yours is the real thing, name a date.',need:{f:k,size:.6},pay:Math.round(s.price*1.9+10)}},
  ()=>({who:'Rosa’s greenhouse',txt:'We have gnats in every seed tray. A butterwort or two would sort them out. Can you help?',need:{sp:['ping'],size:.6},pay:26}),
  ()=>({who:'A nervous beginner',txt:'I’d like to start with a Ventrata, and everyone says to get one from a person and not a shelf. A young one is fine.',need:{sp:['ventrata'],size:.3,plain:1},pay:34})],
  make(i){const a=this.T[i]();if(W.real){a.txt=a.txt.replace('$'+a.pay,'$'+a.pay*REAL_PAY);a.pay*=REAL_PAY}a.id=W.id++;a.i=i;a.t=W.t;a.due=W.t+(a.need.bug?25:a.r?110:70);a.rep=a.r===2?5:a.r?4:a.need.bug?1:2;W.mail.push(a);W.mailN++;Ev.fire('mail',a);say(null,'A letter has come from '+mid(a.who)+'.');UI.badge();return a},
  day(){
    for(const a of[...W.mail])if(W.t>a.due){W.mail.splice(W.mail.indexOf(a),1);say(null,a.who+' found a plant elsewhere.');UI.badge()}
    if(W.t>=W.nextMail&&W.mail.length<4){const n=W.mailN;W.nextMail=W.t+(n<2?3:6+Math.random()*12);if(n===0)return this.make(0);if(n===1)return this.make(3);
      const r=rank(),own=new Set(W.plants.map(p=>p.sp)),ok=this.T.map((f,i)=>i).filter(i=>{const a=this.T[i]();return(a.r||0)<=r&&!W.mail.some(m=>m.i===i)&&i!==W.lastMail&&(!(a.need.hyb||a.need.mix)||Object.keys(W.hyb).length||r>1)});const i=pick(ok.length?ok:[3]);W.lastMail=i;this.make(i)}
    if(!W.tut.gift&&W.plants.some(p=>p.sp==='dionaea'&&p.organs.some(o=>o.k==='scape'&&o.fl>.4&&!o.dead))){W.tut.gift=1;addPollen('akai');W.mail.unshift({id:W.id++,who:'Hana, a grower up the coast',txt:'I heard your flytrap is flowering. Here’s a twist of pollen from my ‘Akai Ryu’, the deep red one. Brush it on your flower and see what comes up. Mine always surprise me.',note:'A packet of ‘Akai Ryu’ pollen is in your tin. Choose it with the Pollinate tool and touch your flytrap’s flower.',t:W.t,due:W.t+60});Ev.fire('mail',W.mail[0]);say(null,'A letter has come from Hana, with something inside.');UI.badge()}
  },
  pay(a){W.money+=a.pay;W.rep+=a.rep;W.stats.letters++;tut('sent');if(W.stats.letters>=5)goal('letters');W.mail.splice(W.mail.indexOf(a),1);Snd.coin();Snd.good();let m=a.who+' sends $'+a.pay+' and thanks you.';if(a.gift){if(a.gift.pollen){addPollen(a.gift.pollen);m+=' Tucked inside: pollen from '+kname(a.gift.pollen)+'.'}else{addSeed(a.gift.seed,a.gift.n);m+=' Tucked inside: '+a.gift.n+' '+SPECIES[a.gift.seed].short+' seeds.'}}say(null,m,'good');UI.say(m);UI.badge()},
  send(a,p){if(p){p.spot='gone';W.plants=W.plants.filter(x=>x!==p);if(Cam.plant===p.id)Cam.zoneView(Cam.zone)}this.pay(a)}
};

/* ---------- the plant show ---------- */
const PLACE=['First','Second','Third'],PRIZE=[70,40,22];
const Show={
  name(){return['Winter','Spring','Summer','Autumn'][Math.floor(((dateOf(W.show.t).m+1)%12)/3)]+' plant show'},
  judge(p){
    const s=SP(p),L=open(p),dead=p.organs.filter(o=>o.dead>.35||(o.pdead>.4&&!o.nop)).length,r=[],af=p.f&&(FORMS[p.f].x?FORMS[p.f].af:AFREE[p.f])===2,add=(n,v,m,t)=>r.push({n,v:Math.round(clamp(v,0,m)),m,t});
    add('Health',30*p.h,30,p.h<.85?'Not at its best yet.':'A picture of health.');add('Grooming',20-dead*5-p.pest*30-p.mould*20,20,dead?'Trim the dead parts before a show.':p.pest>.1?'Aphids! The judge stepped back.':'Not a dead leaf in sight.');
    add('Size',15*clamp(p.size),15,p.size<.6?'Still young for a show bench.':'A good size.');
    const need=p.sp==='utricularia'?8:Math.max(3,s.max*.5),n=p.sp==='utricularia'?p.organs.filter(o=>o.fl>.6).length:L.length;add(p.sp==='utricularia'?'Flowers':'Traps',15*n/need,15,n<need?'More open '+(p.sp==='utricularia'?'flowers':'traps')+' would help.':'Full and generous.');
    const c=p.sp==='utricularia'||af?p.h:s.trap==='sticky'?L.reduce((a,o)=>a+o.dew*.6+o.red*.4,0)/Math.max(1,L.length):L.reduce((a,o)=>a+(p.sp==='ventrata'?(.3+.7*o.pr)*o.red:o.red),0)/Math.max(1,L.length);add(s.trap==='sticky'?'Dew and colour':'Colour',12*c*1.1,12,c<.6?'More sun would bring out the colour.':'Lovely colour.');
    const fl=p.organs.some(o=>o.k==='scape'&&o.fl>.6&&o.fade<.5),x=p.f&&FORMS[p.f].x;add('Interest',(fl?3:0)+(x?5:p.f?2:0)+(s.hard-1)*1.6,8,x?'A hybrid the judge has never seen.':fl?'In flower, too.':s.hard>2?'A hard plant, grown well.':'A familiar face.');return r;
  },
  day(){const s=W.show;if(!s.told&&W.t>s.t-6&&W.t<s.t){s.told=1;say(null,'The '+this.name().toLowerCase()+' is in six days. Trim, feed and colour up your best plant.')}
    if(!s.open&&W.t>=s.t&&!s.done){s.open=1;say(null,'It’s the day of the '+this.name().toLowerCase()+'.');Ev.fire('show');UI.badge();if(!UI.open&&Play.T>20&&!(Lapse.on&&!Lapse.on.skip))UI.sheet('show')}
    if(s.open&&W.t>s.t+5){s.open=0;this.roll();UI.badge()}},
  roll(){const s=W.show;W.show={t:Math.max(W.t,s.t)+44,n:s.n+(s.res?1:0),last:s.res||s.last}},
  enter(p){
    const j=this.judge(p),me=j.reduce((a,x)=>a+x.v,0),s=W.show,base=Math.min(84,50+W.rep*.5+s.n*2),R=[{n:pname(p),k:kindOf(p),by:'You',v:me,me:1}],K=Object.values(CATALOG).flat();
    for(const by of['Dorothy Pell','The Aldous twins','Marsh Street Nursery','Viktor Hahn'])R.push({n:kname(pick(K)),by,v:Math.round(clamp(base+rnd2(-9,10),30,97))});R.sort((a,b)=>b.v-a.v||(a.me?-1:1));const i=R.findIndex(x=>x.me);
    s.res={R,j,i,name:this.name(),t:W.t};s.done=1;s.open=0;if(i<3){W.money+=PRIZE[i]*payX();W.rep+=[6,4,2][i];p.rib=Math.min(p.rib===undefined?9:p.rib,i);W.rib++;tut('ribbon');if(i===0)goal('ribbon');Snd.good();say(p,pname(p)+' won '+PLACE[i].toLowerCase()+' place at the '+this.name().toLowerCase()+'. +$'+PRIZE[i]*payX(),'good')}else{W.rep+=1;Snd.tick();say(p,pname(p)+' came '+['','','','fourth','fifth'][i]+' at the '+this.name().toLowerCase()+'.')}
    this.roll();UI.badge();return s.res;
  }
};
/* a pleated rosette on the pot */
function rosette(i){const g=new THREE.Group(),col=[0x1f4fa8,0xa81c30,0xf0eee6][i],m=new THREE.MeshStandardMaterial({color:col,roughness:.45,side:THREE.DoubleSide}),w=new THREE.MeshStandardMaterial({color:i===2?0xc9a24a:0xf3efe2,roughness:.5,side:THREE.DoubleSide}),A=new Mesher(),B=new Mesher(),D=new Mesher();
  A.sheet(112,3,(u,v,o)=>{const a=u*TAU,r=lerp(.45,1.35,v);o.x=Math.cos(a)*r;o.y=Math.sin(a)*r;o.z=.10*v*Math.cos(a*28)+.05},{wrap:true});A.sheet(84,2,(u,v,o)=>{const a=u*TAU,r=lerp(.4,.98,v);o.x=Math.cos(a)*r;o.y=Math.sin(a)*r;o.z=.08*v*Math.cos(a*21)+.17},{wrap:true});B.sheet(40,3,(u,v,o)=>{const a=u*TAU,r=.56*v;o.x=Math.cos(a)*r;o.y=Math.sin(a)*r;o.z=.30-.08*v*v},{wrap:true});
  for(const s of[-1,1])D.sheet(2,8,(u,v,o)=>{const x=(u-.5)*.72;o.x=s*(.28+.42*v)+x;o.y=-.7-2.5*v-(v>.99?Math.abs(x)*-.8+.15:0);o.z=.02+.10*Math.sin(v*5+s)});for(const[M,t]of[[A,m],[B,w],[D,m]]){const x=new THREE.Mesh(M.build(),t);x.castShadow=true;x.userData.own=true;g.add(x)}return g}

/* ---------- what to do next ---------- */
const find=(sp,f)=>W.plants.find(p=>p.sp===sp&&alive(p)&&(!f||f(p)))||W.plants.find(p=>p.sp===sp&&alive(p));
const feedP=()=>find('ventrata')||W.plants.find(p=>alive(p)&&p.stage==='plant'&&SP(p).trap!=='suction');
const STEPS=[
{k:'look',t:'Look around',d:'Click the view, then move the mouse. Press Esc to get the pointer back.',td:'Drag anywhere on the view to look around.',b:'Got it',go(){tut('look')}},
{k:'walk',t:'Walk about',d:'W A S D or the arrow keys walk. Shift runs, Space jumps, C crouches. H lists every control.',td:'Use the stick at the bottom left to walk.',b:'Got it',go(){tut('walk')}},
{k:'water',t:'Water a plant',d:'Press 2 for the watering can. Aim at a pot and hold the mouse button.',td:'Choose the watering can, then hold your finger on a pot.',b:'Show me',go(){const p=find('ventrata')||W.plants[0];if(!p)return;UI.tool('water');Cam.focus(p)}},
{k:'closer',t:'Take a close look',d:'Aim at a plant and press E. Then fly the camera with W A S D, Space and C, and hold the right mouse button to look. E stands you back up.',td:'Tap the eye button to lean in, then drag to look and use the stick to fly.',b:'Show me',go(){const p=find('dionaea')||W.plants.find(alive);if(p)FP.close(p)}},
{k:'ladder',t:'Climb the stepladder',d:'The hanging baskets are up high. Press L to bring the stepladder and climb it. Space or a walking key gets you down.',td:'Tap the ladder button to climb up to the hanging baskets.',b:'Show me',ok:()=>!W.plants.some(p=>SPOT[p.spot]&&SPOT[p.spot].hook),go(){const p=W.plants.find(p=>SPOT[p.spot]&&SPOT[p.spot].hook);if(p)Cam.focus(p)}},
{k:'snap',t:'Feed the flytrap',d:'Click inside an open trap with an ant. It shuts in a tenth of a second.',b:'Show me',ok:()=>!find('dionaea'),go(){const p=find('dionaea');if(!p)return UI.sheet('shop');Cam.focus(p);Play.opt.prey='ant';UI.tool('feed')}},
{k:'net',t:'Catch a fly',d:'Flies wander in all day. Click one as it passes and your net does the rest.',b:'Let one in',go(){UI.tool('look');if(!Cam.plant)Cam.zoneView('warm');Net.told=1;Net.spawn('fly')}},
{k:'pit',get t(){const p=feedP();return'Feed it to your '+(p?pname(p):'plant')},get d(){const p=feedP();return p&&p.sp==='ventrata'?'Drop the fly into an open pitcher and watch it go down.':'Feed the fly to an open trap and watch what happens.'},b:'Show me',ok:()=>!feedP(),go(){const p=feedP();if(!p)return UI.sheet('shop');Cam.focus(p);Play.opt.prey=['fly','moth','fruitfly','gnat'].find(k=>W.jar[k])||'ant';UI.tool('feed')}},
{k:'lapse',get t(){const p=feedP();return p&&p.sp==='ventrata'?'Grow a pitcher in seconds':'Watch it grow in seconds'},get d(){const p=feedP();return'Press the green button on the '+(p?esc(pname(p)):'plant')+'’s tag. Weeks go by while you watch.'},b:'Show me',ok:()=>!feedP(),go(){const p=feedP();if(!p)return;UI.tab='now';UI.tool('look');Cam.focus(p)}},
{k:'mail',t:'Read your first letter',d:'People write to you for plants. They pay better than the shop does.',b:'Open letters',wait:()=>!W.mail.length,wd:'Press Skip ahead until a letter comes.',go(){W.mail.length?UI.sheet('mail'):skip()}},
{k:'sent',t:'Answer a letter',d:'Net three flies for the frog, or send a plant. A leaf cutting first means you keep one.',b:'Open letters',go(){UI.sheet('mail')}},
{k:'form',t:'Get a named variety',d:'A dark red flytrap, perhaps, or a cream-coloured ventricosa.',b:'Open the shop',ok:()=>W.plants.some(p=>p.f),go(){UI.sheet('shop')}},
{k:'cross',t:'Cross two plants',d:'Put one plant’s pollen on another’s flower. The shop sells pollen by post.',b:'How it works',go(){UI.sheet('cross')}},
{k:'ribbon',t:'Win a ribbon',d:'Enter a tidy, well-coloured plant in the next plant show.',b:'See the show',go(){UI.sheet('show')}},
{k:'hybrid',t:'Raise your own hybrid',d:'Sow crossed seed, pick the best seedling and give it a name.',b:'Open seeds',ok:()=>!!W.goals.hybrid,go(){UI.sheet('seeds')}}];
const Guide={t:0,
  step(dt){this.t-=dt;if(this.t>0)return;this.t=.5;const e=$('next');const ST=steps();let s=ST[W.step],n=0;while(s&&(W.tut[s.k]||(s.ok&&s.ok()))){W.step++;n++;s=ST[W.step]}if(n&&!W.sandbox&&this.was){const a=5*n*payX();W.money+=a;Snd.good();this.ok='<b class="ok">Done. You earn $'+a+'.</b>';this.okT=7}this.was=1;
    const hide=!s||W.sandbox||W.noGuide||UI.open||Lapse.on||Play.under;e.hidden=!!hide;document.body.classList.toggle('guide',!hide);if(hide)return;const w=s.wait&&s.wait(),h=(this.ok||'')+`<b>${s.t}</b><span>${w?s.wd:FP.touch&&s.td?s.td:s.d}</span>${w&&W.real?'':`<button data-a="guide">${w?'Skip ahead':s.b}</button>`}`;if(this.h!==h){this.h=h;e.innerHTML=h}if(this.ok&&(this.okT-=.5)<=0)this.ok=''}};

/* ---------- panels ---------- */
const card=(img,h,em,p,b)=>`<article>${img}<h3>${h}</h3><em>${em}</em>${p}<div>${b}</div></article>`;
const SHEETS={
  mail(){const L=W.mail,r=rank(),nx=RANKS[r+1];return['Letters',`<p>You’re known as a <b>${RANKS[r][1].toLowerCase()}</b>.${nx?' '+(nx[0]-W.rep)+' more points make you a '+nx[1].toLowerCase()+'.':''}</p>`+(L.length?'<ul class="rows letters">'+L.map(a=>{
      if(a.note)return`<li><div><b>${a.who}</b><p>${a.txt}</p><span>${a.note}</span></div><button data-a="filed" data-v="${a.id}">Keep the pollen</button></li>`;const n=a.need;let b='';
      if(n.bug){const h=W.jar[n.bug]||0;b=h>=n.n?`<button data-a="sendbug" data-v="${a.id}">Send ${n.n}</button>`:`<span>You have ${h} in the jar. Catch them with a click as they fly past.</span>`}
      else if(n.seed){const q=W.seeds.find(x=>x.sp===n.seed&&!x.x&&x.n>=n.n);b=q?`<button data-a="sendseed" data-v="${a.id}">Send ${n.n} seeds</button>`:'<span>Harvest them from a pollinated flower.</span>'}
      else{const c=W.plants.map(p=>[p,Mail.why(p,n)]).filter(x=>x[1]).sort((x,y)=>x[1].length-y[1].length),ok=c.filter(x=>!x[1].length);b=ok.length?ok.slice(0,4).map(([p])=>`<button data-a="sendplant" data-v="${a.id}:${p.id}">Send ${esc(pname(p))}</button>`).join(''):c.length?`<span>${esc(pname(c[0][0]))}: ${c[0][1].join(', ')}.</span>`:'<span>You don’t have one yet.</span>'}
      return`<li><div><b>${a.who}</b><p>${a.txt}</p><span>${Mail.asks(n)}. Pays $${a.pay}. ${Math.max(1,Math.ceil(a.due-W.t))} days left.</span></div><div class="bt">${b}</div></li>`}).join('')+'</ul>':'<p>No letters at the moment. One comes every week or two.</p>')+`<h3>${Show.name()}</h3><p>${W.show.open?'It’s on today.':'In '+Math.ceil(W.show.t-W.t)+' days. Ribbons pay $'+PRIZE.map(x=>x*payX()).join(', $')+'.'}</p><div class="bt"><button data-a="sheet" data-v="show">${W.show.open?'Choose a plant':'What the judge looks for'}</button></div>`]},
  show(){const s=W.show,r=this.res;if(r){this.res=null;return[r.i<3?PLACE[r.i]+' place':'The results',`<ol class="rows res">${r.R.map((x,i)=>`<li class="${x.me?'me':''}"><i class="rb r${i}"></i><div><b>${esc(x.n)}</b><span>${x.by}</span></div><b>${x.v}</b></li>`).join('')}</ol><h3>The judge’s card</h3><ul class="rows jc">${r.j.map(x=>`<li><div><b>${x.n}</b><span>${x.t}</span></div><b>${x.v} of ${x.m}</b></li>`).join('')}</ul>${r.i<3?`<p>You win $${PRIZE[r.i]*payX()}. The ribbon is pinned to the pot.</p>`:'<p>No ribbon this time. The card says what to work on.</p>'}<div class="bt"><button class="go" data-a="close">Back to the greenhouse</button></div>`]}
    const L=W.plants.filter(p=>alive(p)&&p.size>.25&&!p.pick);return[Show.name(),s.open?`<p>Choose one plant to enter. The judge looks at health, grooming, size, open traps, colour and how unusual it is.</p><ul class="rows">${L.map(p=>{const j=Show.judge(p),w=j.slice(0,5).sort((a,b)=>a.v/a.m-b.v/b.m)[0];return`<li><div><b>${esc(pname(p))}</b><span>${w.v/w.m<.75?'Weak point: '+w.n.toLowerCase()+'. '+w.t:'No weak points.'}</span></div><button class="q" data-a="go" data-v="${p.id}">Look</button><button data-a="enter" data-v="${p.id}">Enter</button></li>`}).join('')||'<li>Nothing is big enough to show yet.</li>'}</ul>`
      :`<p>The next show is in ${Math.ceil(s.t-W.t)} days. One plant each, judged out of 100.</p><ul class="care"><li>Health, 30. A thriving plant, not a tired one.</li><li>Grooming, 20. Trim every dead leaf and brown pitcher, and treat pests.</li><li>Size, 15, and open traps, 15.</li><li>Colour, 12. Red comes from strong light over several weeks.</li><li>Interest, 8. Flowers, hard species, and above all your own hybrids.</li></ul>${W.plants.filter(p=>alive(p)&&p.size>.25).length?'<h3>If it were today</h3><ul class="rows jc">'+L.map(p=>[p,Show.judge(p)]).map(([p,j])=>[p,j,j.reduce((a,x)=>a+x.v,0)]).sort((a,b)=>b[2]-a[2]).slice(0,5).map(([p,j,v])=>{const w=j.slice(0,5).sort((a,b)=>(b.m-b.v)-(a.m-a.v))[0];return`<li><div><b>${esc(pname(p))}</b><span>${w.m-w.v>3?w.t:'Ready to show.'}</span></div><b>${v}</b></li>`}).join('')+'</ul>':''}`]},
  cross(){return['Crossing plants',`<ol class="care"><li>Wait for a flower, or press “Watch it flower” on the plant’s tag.</li><li>Choose Pollinate and click a flower to collect its pollen. It keeps in the tin for months, so the two plants don’t have to flower together. The shop also sells pollen by post.</li><li>With that pollen on the brush, click a flower on a different plant.</li><li>When the pod is ripe, harvest it with Trim and sow the seed. Flytrap and trumpet seed needs a month in the fridge first.</li><li>Four seedlings come up, each different. Keep the one you like and name it.</li></ol><p>Plants only cross with close relatives: flytraps with flytraps, Nepenthes with Nepenthes, and the three trumpets with each other. Each Nepenthes is either male or female, so you need one of each, or pollen by post.</p><p>Green plants without any red, such as ‘Justina Davis’, carry a hidden trait. Their children are red, but cross two of those and about one in four comes up pure green.</p><div class="bt"><button data-a="sheet" data-v="shop">Open the shop</button></div>`]},
  pick(){const p=W.plants.find(q=>q.id===UI.pk&&q.pick)||W.plants.find(q=>q.pick);if(!p)return['Seedlings','<p>No seedlings to choose from.</p>'];UI.pk=p.id;UI.pn=UI.pn||suggest(p.sp);const free=SPOTS.filter(s=>!s.hook&&!plantAt(s.id)).length;
    return[p.kept?'Keep another?':'Choose a seedling',`<p>${p.kept?'The others are still here. Potting one up takes a bench space.':'Four seedlings of '+esc(FORMS[p.pick[0]].sci.replace(/^.*?, /,''))+' came up. This is how each should look when it’s grown.'}</p><label class="nm">Name <input id="hnm" maxlength="22" value="${esc(UI.pn)}" aria-label="Name of your hybrid" spellcheck="false"><button class="q" data-a="rename2">Another name</button></label><div class="shop picks">${p.pick.map(id=>{const f=FORMS[id];return f?card(`<img data-k="${id}" alt="">`,f.star?'A rare one':'Seedling '+(p.pick.indexOf(id)+1),'',`<p class="lk">${f.look}</p>`,`<button data-a="keep" data-v="${id}"${p.kept&&!free?' disabled':''}>${p.kept?'Keep this too':'Keep this one'}</button>`):''}).join('')}</div>${p.kept?'<div class="bt"><button data-a="pickdone">Done</button></div>':''}`]},
  goals(){const t=UI.book||'goals',seg=`<div class="seg">${[['goals','Goals'],['how','Guide'],...(W.real?[['needs','Plant guide']]:[]),['coll','Collection'],['hyb','My hybrids'],['notes','Field notes'],['log','Diary']].map(([k,n])=>`<button data-a="book" data-v="${k}" aria-pressed="${t===k}">${n}</button>`).join('')}</div>`;
    if(t==='how')return['Book',seg+howHTML()];if(t==='notes')return['Book',seg+Trip.notes()];
    if(t==='goals')return['Book',seg+'<ul class="rows goals">'+GOALS.map(g=>`<li class="${W.goals[g[0]]?'done':''}"><div><b>${g[1]}</b><span>${g[2]}</span></div><span>${W.goals[g[0]]?when(W.goals[g[0]]):'$'+g[3]*payX()}</span></li>`).join('')+'</ul>'];
    if(t==='coll'){const K=Object.values(CATALOG).flat(),n=K.filter(k=>W.known[k]).length;return['Book',seg+`<p>You have grown ${n} of ${K.length} kinds.</p><div class="coll">${K.map(k=>`<figure class="${W.known[k]?'':'no'}"><img src="img/${k}.jpg" alt="" loading="lazy"><figcaption>${kname(k)}</figcaption></figure>`).join('')}</div>`]}
    const H=Object.keys(W.hyb).filter(k=>W.hyb[k].named);return['Book',seg+(H.length?`<div class="shop">${H.map(k=>{const f=FORMS[k],q=W.plants.filter(p=>p.f===k&&p.h>0);return card(`<img data-k="${k}" alt="">`,esc(f.spec.short),esc(f.sci),`<p class="lk">${f.look}</p><p>${q.length?'You have '+q.length+'.':'None left.'}</p>`,q.length?`<button data-a="go" data-v="${q[0].id}">Go to it</button>`:'')}).join('')}</div>`:'<p>You haven’t raised a hybrid yet.</p><div class="bt"><button data-a="sheet" data-v="cross">How to cross plants</button></div>')]}
};
Object.assign(UI.A,{
  skip(){Lapse.on?Lapse.stop():skip()},stoplapse(){Lapse.on&&(Lapse.on.done='',Lapse.stop())},lapsego(){Lapse.go('Back to watching.')},guide(){const s=steps()[W.step];if(s){s.wait&&s.wait()?skip():s.go()}},
  watch(v){const p=Play.plant(),s=p&&shows(p)[+v];if(s)Lapse.start(s)},book(v){if(v==='log')return UI.sheet('log');if(v==='needs')return UI.A.needall();UI.book=v;UI.sheet('goals')},
  filed(v){W.mail=W.mail.filter(a=>a.id!=v);const p=find('dionaea',p=>p.organs.some(o=>o.k==='scape'&&o.fl>.4));UI.sheet(null);UI.badge();const q=W.pollen.find(x=>x.k==='akai');if(q)Play.opt.pol=q.id;if(p){Cam.focus(p);UI.tool('pollinate');seeFlower(true)}},
  sendplant(v,e){if(!e.dataset.sure){e.dataset.sure=1;e.textContent='Click again to send it';return}const[a,b]=v.split(':'),m=W.mail.find(x=>x.id==a),p=W.plants.find(x=>x.id==b);if(m&&p){Mail.send(m,p);UI.sheet('mail')}},sendbug(v){const m=W.mail.find(x=>x.id==v),n=m&&m.need;if(m&&(W.jar[n.bug]||0)>=n.n){W.jar[n.bug]-=n.n;Mail.send(m);UI.sheet('mail')}},
  sendseed(v){const m=W.mail.find(x=>x.id==v),q=m&&W.seeds.find(x=>x.sp===m.need.seed&&!x.x&&x.n>=m.need.n);if(q){q.n-=m.need.n;if(q.n<=0)W.seeds=W.seeds.filter(x=>x!==q);Mail.send(m);UI.sheet('mail')}},
  enter(v){const p=W.plants.find(x=>x.id==v);if(p){SHEETS.res=Show.enter(p);UI.sheet('show')}},
  rename2(){const p=W.plants.find(q=>q.id===UI.pk);if(p){UI.pn=suggest(p.sp);$('hnm').value=UI.pn}},
  keep(v){const p=W.plants.find(q=>q.id===UI.pk);if(!p||!p.pick)return;const nm=($('hnm').value.trim()||suggest(p.sp)).slice(0,22);if(!p.kept){p.f=v;p.kept=1;p.name='';delete p.num}else{const s=SPOTS.find(x=>!x.hook&&!plantAt(x.id));if(!s)return UI.say('There is no free bench space.');const q=addPlant(p.sp,s.id,p.size,{f:v,soil:p.soil,pot:'p9',leaves:0});q.h=p.h;q.n=p.n;q.sinceChill=0;q.male=Math.random()<.5;for(let i=0;i<3;i++){const o=newOrgan(q,'leaf');o.g=.5+.2*i}}
    const h=W.hyb[v];h.short=nm;h.named=1;W.known[v]=1;p.pick=p.pick.filter(x=>x!==v);UI.pn='';goal('hybrid');Snd.good();say(p,'‘'+nm+'’ is potted up. Nobody else has one.','good');Views.sync(0,Play.T);p.pick.length?UI.sheet('pick'):UI.A.pickdone()},
  pickdone(){const p=W.plants.find(q=>q.id===UI.pk);if(p&&p.pick){for(const k of p.pick)dropHyb(k);delete p.pick;delete p.kept}UI.sheet(null);if(p)Cam.focus(p);UI.say('Press “Watch it grow up” on its tag to see it through.')},
  choose(){UI.sheet('pick')},pol(v){Play.opt.pol=+v;UI.opts()},clean(){Play.opt.pol=0;UI.opts()},
  buypollen(v){if(W.money<4)return UI.say('You need $4.');W.money-=4;const q=addPollen(v);Play.opt.pol=q.id;Snd.coin();UI.cash();UI.say('Pollen from '+kname(v)+' is in your tin. Use it with the Pollinate tool.')},
  slowmo(){Play.slowmo=Play.slowmo===false;UI.sheet('set')},noguide(){W.noGuide=!W.noGuide;UI.sheet('set')}
});
UI.badge=function(){const b=$('mailb');if(b){const n=W.mail.length+(W.show.open?1:0);b.textContent=n;b.hidden=!n}};

/* ---------- joining in with the rest ---------- */
const Life={
  day(){Mail.day();Show.day();for(const p of W.plants)if(p.pick&&p.size>.3){const h=W.hyb[p.f];h.short=suggest(p.sp);h.named=1;for(const k of p.pick)if(k!==p.f)dropHyb(k);delete p.pick;delete p.kept}for(const p of W.plants)if(p.stage==='plant'&&p.h>0&&p.size>.3)W.known[kindOf(p)]=1;const n=Object.keys(CATALOG).length&&Object.values(CATALOG).flat().filter(k=>W.known[k]).length;if(n>=10)goal('ten');if(n>=25)goal('more');if(n>=45)goal('every')},
  step(dt,T){Cine.step(dt);stepFalls(dt);Lapse.step(dt);Net.step(dt,T);Guide.step(dt)}
};
Ev.daily=()=>Life.day();Ev.fix=fixWorld;
Ev.on((k,d)=>{Lapse.event(k,d);
  if(k==='pick'){UI.pn='';const f=()=>{if(W.plants.includes(d)&&d.pick){UI.pk=d.id;Cam.focus(d);UI.sheet('pick')}};if(!UI.open&&!Lapse.on)setTimeout(f,60)}
  if(k==='died')UI.badge()});
