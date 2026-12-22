'use strict';
/* Bogkeeper: camera, hands, time and saving. */
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const Play={tool:'look',opt:{water:'rain',where:'top',prey:'fruitfly',treat:'spray'},hold:0,paused:false,px:0,py:0,down:false,pour:0,under:false,lamp:true,away:false,guard:true,quality:'auto',T:0,fast:0};
const SPEEDS=[[1,'Real time'],[60,'1 min/s'],[3600,'1 h/s'],[86400,'1 day/s'],[604800,'1 week/s']];
const ZV={cold:{x:-91,y:101,d:205},warm:{x:93,y:122,d:214},cabinet:{x:203,y:108,d:122}};
const Cam={
  plant:0,zone:'warm',yaw:0,pitch:.16,dist:210,tg:V3(93,120,-14),g:{yaw:0,pitch:.16,dist:210,tg:V3(93,120,-14)},moving:false,off:[0,0],
  asp(){const w=innerWidth-UI.inset.r,h=innerHeight-UI.inset.b-UI.inset.t;return Math.max(.3,w/Math.max(120,h))},
  fit(){const h=innerHeight-UI.inset.b-UI.inset.t;return innerHeight/Math.max(160,h)},
  zoneView(z){const v=ZV[z];this.plant=0;this.zone=z;const a=this.asp(),g=this.g;g.tg=V3(v.x,v.y,v.z===undefined?-14:v.z);g.yaw=z==='cabinet'?.05:0;g.pitch=z==='warm'?.05:.22;g.dist=clamp(v.d*Math.max(1,1.75/a*.92),v.d*.8,430);UI.plant()},
  focus(p){const v=Views.get(p.id);if(!v)return;Play.bloom=false;this.plant=p.id;this.zone=SPOT[p.spot].z;UI.plant();const g=this.g,r=v.radius();g.tg=v.center();g.dist=r/Math.tan(17*DEG)/Math.min(1,this.asp()*.92)*this.fit()*.86;const hk=SPOT[p.spot].hook;g.pitch=hk?.14:({flava:.16,leucophylla:.16,purpurea:.5,darlingtonia:.25,dionaea:.62,spatulata:.85,ping:.72,utricularia:.36,cephalotus:.95,heliamphora:.42}[p.sp]||.42);g.yaw=.18;if(p.stage==='seed')g.dist=Math.max(26,g.dist*.7)},
  at(yaw,pitch,dist,tg){const c=Math.cos(pitch);return V3(tg.x+Math.sin(yaw)*c*dist,tg.y+Math.sin(pitch)*dist,tg.z+Math.cos(yaw)*c*dist)},
  step(dt){
    const g=this.g,p=W.plants.find(x=>x.id===this.plant);if(this.plant&&!p)this.zoneView(this.zone);
    const lim=this.plant?1.35:.75;g.yaw=clamp(g.yaw,-lim,lim);g.pitch=clamp(g.pitch,this.plant?(p&&SPOT[p.spot].hook?-.75:-.05):-.10,this.plant?1.38:.8);
    const R=p&&Views.get(p.id)?Views.get(p.id).radius():60;g.dist=clamp(g.dist,this.plant?Math.max(4.5,R*.25):70,this.plant?Math.max(60,R*9):430);
    const k=1-Math.exp(-dt*5.5),d0=this.tg.distanceTo(g.tg)+Math.abs(g.dist-this.dist);this.tg.lerp(g.tg,k);this.yaw+=(g.yaw-this.yaw)*k;this.pitch+=(g.pitch-this.pitch)*k;this.dist*=Math.pow(g.dist/this.dist,k);
    this.moving=d0>this.dist*.02||Math.abs(g.yaw-this.yaw)>.02||Math.abs(g.pitch-this.pitch)>.02;
    const C=G.camera,w=innerWidth,h=innerHeight;C.position.copy(this.at(this.yaw,this.pitch,this.dist,this.tg));if(!Play.under){C.position.y=Math.max(6,C.position.y);C.position.z=Math.max(Homes.at||this.tg.z<-60||this.tg.x>GH.x1||this.tg.z>GH.z1?-9000:-50,C.position.z)}C.lookAt(this.tg);
    const ox=UI.inset.r/2,oy=(UI.inset.b-UI.inset.t)/2;this.off[0]+=(ox-this.off[0])*k;this.off[1]+=(oy-this.off[1])*k;
    C.fov+=(34-C.fov)*k;C.aspect=w/h;C.near=clamp(this.dist*.06,.25,8);C.setViewOffset(w,h,this.off[0],this.off[1],w,h);C.updateMatrixWorld();
    // plants standing in the way step out of the picture
    for(const[id,v]of Views.map){if(!this.plant||id===this.plant||Play.under){v.g.visible=true;continue}const s=v.spotO,a=C.position,b=this.tg,m=V3(s.x,s.y+(s.hook?0:Math.min(9,v.radius()*.5)+5),s.zz),ab=b.clone().sub(a),t=m.clone().sub(a).dot(ab)/ab.lengthSq(),d=m.distanceTo(a.clone().addScaledVector(ab,clamp(t)));v.g.visible=!(t>-.1&&t<.93&&d<v.radius()*.75+R*.7+3)}
  }
};
/* ---------- tools you hold ---------- */
const Hand={
  m:{},
  init(){
    const st=new THREE.MeshStandardMaterial({color:0xb8bcbd,roughness:.24,metalness:.95}),red=new THREE.MeshStandardMaterial({color:0x8c1a36,roughness:.4}),wd=new THREE.MeshStandardMaterial({color:0x9a6b3c,roughness:.6}),grp=(...a)=>{const g=new THREE.Group();for(const[M,m]of a){const x=new THREE.Mesh(M.build?M.build():M,m);x.castShadow=true;x.raycast=()=>{};g.add(x)}g.visible=false;G.scene.add(g);return g};
    const t=new Mesher();for(const s of[-1,1])t.rod([[s*.05,0,0],[s*.16,.5,0],[s*.45,3.2,0],[s*.62,7,0],[s*.40,10.5,0],[0,12,0]],q=>lerp(.05,.20,smooth(0,.5,q)),8);this.m.feed=grp([t,st]);
    const s1=new Mesher(),s2=new Mesher();for(const s of[-1,1]){s1.rod([[s*.05,0,0],[s*.10,1.5,0],[s*.05,3.4,0],[-s*.5,5,0]],q=>lerp(.04,.26,Math.min(1,q*2)),8);const r=[];for(let i=0;i<=18;i++){const a=i/18*TAU;r.push([-s*1.45+Math.cos(a)*.95*1,7+Math.sin(a)*1.9,0])}s2.rod([[-s*.5,5,0],[-s*.8,5.5,0]],.22,8);s2.rod(r,.23,8)}this.m.trim=grp([s1,st],[s2,red]);
    const b1=new Mesher(),b2=new Mesher();b1.rod([[0,1.6,0],[0,5,0],[0,12,0]],q=>.20-.08*q,10);const R=rng(3);for(let i=0;i<46;i++){const a=R()*TAU,r=R()*.14;b2.rod([[Math.cos(a)*r,1.7,Math.sin(a)*r],[Math.cos(a)*r*1.4,.7,Math.sin(a)*r*1.4],[Math.cos(a)*r*.3,0,Math.sin(a)*r*.3]],.018,3)}this.m.pollinate=grp([b1,wd],[b2,new THREE.MeshStandardMaterial({color:0xd8c9a4,roughness:.9})]);
    const tp=new Mesher();tp.rod([[0,0,0],[0,2,0],[0,9,0]],q=>lerp(.035,.12,smooth(0,.25,q)),8);this.m.touch=grp([tp,wd]);
    const L=(a,n=32)=>new THREE.LatheGeometry(a.map(q=>new THREE.Vector2(...q)),n),bt=L([[0,-14],[3.1,-14],[3.3,-13.6],[3.3,-5],[1.4,-2.2],[1.3,-1]]),hd=new Mesher();hd.rod([[0,-1,0],[0,.6,0]],1.45,14);hd.rod([[2.2,.3,0],[-3.2,.5,0]],.85,10);hd.rod([[-1.5,.1,0],[-2.6,-1.8,0],[-2.2,-3.6,0]],.28,8);this.m.mist=grp([bt,new THREE.MeshPhysicalMaterial({color:0xbfd0c8,roughness:.12,transparent:true,opacity:.55})],[hd,red]);this.m.treat=this.m.mist;
    const c=this.m.water=World.can.clone();const i=new THREE.Group();c.position.set(31,-25,0);c.rotation.set(0,0,0);c.traverse(o=>{o.raycast=()=>{}});i.add(c);i.visible=false;G.scene.add(i);this.m.water=i;this.p=V3(0,0,0);this.sn=0;this.tilt=0;
  },
  bug(k){if(this.bk===k)return;this.bk=k;if(this.b)this.m.feed.remove(this.b);this.b=null;if(k){this.b=BUG.make(k);this.b.traverse(o=>{o.raycast=()=>{}});this.b.position.y=-PREY[k].len*.12;this.m.feed.add(this.b)}},
  step(dt,T){
    const tool=Play.tool,fp=FP.on,work=!!(Cam.plant&&!Play.under&&(fp||Play.inside)&&!Cine.on&&(!fp||Play.hit&&!FP.carry)),on=tool!=='look'&&tool!=='move'&&(fp?!Play.under&&!FP.carry&&!Cine.on&&!UI.open&&!Trip.on:work),m=on?this.m[tool]:null;for(const k in this.m)if(this.m[k]!==m)this.m[k].visible=false;if(!m){this.vis=false;return}m.visible=true;this.fk=(this.fk||0)+((work?1:0)-(this.fk||0))*(1-Math.exp(-dt*9));
    const C=G.camera,r=Play.ray,tp=V3(0,0,0),h=Play.hit;if(h&&work)tp.copy(h.point);else if(fp){C.getWorldDirection(tp);tp.multiplyScalar(70).add(C.position)}else{const n=V3(0,0,0);C.getWorldDirection(n);const t=Cam.tg.clone().sub(r.origin).dot(n)/r.direction.dot(n);tp.copy(r.origin).addScaledVector(r.direction,Math.max(2,t))}
    if(!this.vis)this.p.copy(tp);this.vis=on;this.p.lerp(tp,1-Math.exp(-dt*22));
    const R=V3(0,0,0).setFromMatrixColumn(C.matrixWorld,0),U=V3(0,0,0).setFromMatrixColumn(C.matrixWorld,1),B=V3(0,0,0).setFromMatrixColumn(C.matrixWorld,2),sc=clamp(Cam.dist/46,.28,1.35),q=new THREE.Quaternion();this.sn=Math.max(0,this.sn-dt*6);
    if(tool==='water'){const p=work&&Play.plant(),tray=p&&Play.opt.where==='tray'&&!SPOT[p.spot].hook,s=p&&SPOT[p.spot],po=p&&POTS[p.pot];this.tilt+=((Play.pour?1:0)-this.tilt)*(1-Math.exp(-dt*9));const k=clamp(Cam.dist/80,.32,1);
      const ty=!p?this.p.y:tray?s.y+6:Math.max(this.p.y,s.y+po.h)+3+k*3;m.position.set(this.p.x,ty,this.p.z);m.scale.setScalar(k);m.rotation.set(0,Math.atan2(-R.z,R.x)+(.25),-.12+this.tilt*.42,'YXZ');this.tip=m.position.clone()}
    else if(tool==='mist'||tool==='treat'){const d=clamp(Cam.dist*.30,5,15);m.position.copy(this.p).addScaledVector(B,d).addScaledVector(R,d*.35).addScaledVector(U,-d*.05);const f=this.p.clone().sub(m.position).normalize(),X=f.clone().negate(),Z=V3(0,0,0).crossVectors(X,V3(0,1,0)).normalize(),Y=V3(0,0,0).crossVectors(Z,X);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));m.scale.setScalar(sc*.62);this.tip=m.position.clone().addScaledVector(X,-3.4*sc*.62)}
    else{const Y=R.clone().multiplyScalar(.62).addScaledVector(U,.55).addScaledVector(B,.72).normalize(),Z=V3(0,0,0).crossVectors(R,Y).normalize(),X=V3(0,0,0).crossVectors(Y,Z);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));m.position.copy(this.p).addScaledVector(Y,this.sn*-.25*sc);m.scale.setScalar(sc*(tool==='trim'?.9:1));
      if(tool==='feed'){this.bug(Play.opt.prey);if(this.b){this.b.scale.setScalar(PREY[Play.opt.prey].len/sc);this.b.visible=!Play.fed||T-Play.fed>.7;BUG.pose(this.b,PREY[Play.opt.prey].live?'stuck':'rest',T)}}
      if(tool==='trim')m.scale.x=m.scale.y*(1-this.sn*.45)}
    if(fp){const k=this.fk,hw=30*Math.tan(C.fov*DEG/2)*C.aspect,rest=C.position.clone().addScaledVector(B,-30).addScaledVector(R,Math.min(12,hw*.6)).addScaledVector(U,-9.4+Math.sin(FP.ph*2)*.25),q=m.scale.x/m.scale.y;m.position.lerpVectors(rest,m.position,k);m.scale.setScalar(lerp((RS[tool]||.3)*clamp(C.aspect*1.1,.62,1),m.scale.y,k));m.scale.x*=q;if(k<.97)this.tip=null}
  }
};
const RS={water:.39,feed:.47,touch:.44,trim:.44,mist:.31,pollinate:.47,treat:.31};   // tool sizes when they float beside you
/* ---------- what your hands do ---------- */
Play.plant=()=>W.plants.find(p=>p.id===Cam.plant);
Play.slow=s=>{Play.hold=Math.max(Play.hold,s)};
const TRAPWORD={snap:'trap',sticky:'sticky leaf',pit:'pitcher'};
function whyNot(p,o){
  const s=SP(p);if(p.sp==='utricularia')return'Its traps are underground and feed themselves. Use “Look under the soil”.';if(p.sp==='genlisea')return'Its traps are corkscrews under the soil, and they feed it by themselves. Use “Look under the soil”.';if(p.sp==='aldrovanda')return'Its traps are a few millimetres across and under the water. They catch water fleas and mosquito larvae by themselves. Use “Look into the water”.';if(p.sp==='triantha'&&(!o||o.k!=='leaf'))return'Only the top of its flower stalks is sticky. Aim there, in summer.';if(!o||o.k!=='leaf')return'Aim for an open '+(s.tw||TRAPWORD[s.trap])+'.';
  if(o.dead>.15||o.dying)return'That leaf is dying back and can’t digest anything.';if(o.g<.97)return'That leaf is still growing.';if(o.win)return'Winter leaves don’t catch insects.';
  if(p.sp==='ventrata'){if(o.nop)return'That leaf has no pitcher.';if(o.pg<POPEN)return'That pitcher hasn’t opened yet. Its fluid is still sealed inside.';return'That pitcher is past its best.'}
  if(s.trap==='snap')return o.phase==='seal'?'It’s busy digesting. Try another trap.':'That trap is shut. If it caught nothing, it opens again in about a day.';if(s.trap==='sticky')return'There is no dew on that leaf, so nothing will stick.';return'That one isn’t open.';
}
function doFeed(p,o){
  const k=Play.opt.prey,P=PREY[k],s=SP(p);if(p.stage!=='plant')return UI.say('There is nothing here to feed yet.');if(!o||!openTrap(p,o))return UI.say(whyNot(p,o));const J=W.jar[k]>0;if(!J&&P.cost>W.money)return UI.say('You can’t afford that.');
  if(J)W.jar[k]--;else W.money=Math.round((W.money-P.cost)*100)/100;UI.opts();Play.slow(7);Play.fed=Play.T;Hand.sn=1;W.stats.fed++;const r=catchPrey(p,o,k);if(r!=='ok')return UI.say(whyNot(p,o));if(s.trap==='sticky')o.prey[o.prey.length-1].s=.58+Math.random()*.24;
  if(s.trap==='snap'){tut('snap');Cine.start(p,o,2.1,.1)?Snd.slowSnap():Snd.snap();if(o.leak)UI.say('It shut, but the '+P.n.toLowerCase()+' is too big to seal in. This trap will probably rot.','warn');else UI.say(P.live?'It brushed two hairs and the trap shut in a tenth of a second. Its struggling will seal the trap.':'It shut, but dead food doesn’t struggle. Use Touch and rub the trap a few times, or it opens again tomorrow.')}
  else if(s.trap==='sticky'){Snd.tick();Cine.start(p,o,1.8,.5,.8);UI.say(p.sp==='capensis'?'Stuck fast. The tentacles bend within minutes, and the leaf curls around it over a few hours.':p.sp==='roridula'?(p.bugs?'Stuck in the resin. An assassin bug is already stalking over to it.':'Stuck in the resin, but with no bugs on this plant it will just dry out there.'):['byblis','drosophyllum','triantha'].includes(p.sp)?'Stuck fast. These leaves never move: the glue holds it while the glands start to digest.':p.sp==='ping'?'Stuck fast. The leaf edges curl up a little and the enzymes start to flow.':'Stuck fast. The tentacles lean in over the next minutes.')}
  else{if(p.sp==='ventrata')tut('pit');Cine.start(p,o,2,.4,p.sp==='ventrata'?.82:1,p.sp==='ventrata'?.5:.8);{const q=o.prey[o.prey.length-1];q.at=Play.T+(Cine.on?1.35:.4);dropIn(p,o,k)}const load=o.prey.filter(q=>!q.husk).reduce((a,q)=>a+PREY[q.k].len,0)/(s.cap*Math.max(.15,o.S/s.S));UI.say(load>1.15?'That pitcher is overfull now. Too much food rots it.':load>.6?'In it goes. That’s plenty for this pitcher.':'It slips off the waxy wall into the fluid.',load>1.15?'warn':'')}
  if(P.bad)UI.say('Plants can’t digest fatty, salted meat. This will rot.','warn');
}
function doTouch(p,o,hit){
  const s=SP(p);if(!o||o.k!=='leaf'){Snd.rustle();return UI.say(o&&o.k==='scape'?'The flower stalk sways.':'Touch a leaf or a trap.')}
  Play.slow(21);if(s.trap!=='snap'){Snd.tick();return UI.say(s.trap==='sticky'?'Clear glue stretches from your stick in long threads. The plant feels it, but won’t bend for something that isn’t food.':p.sp==='heliamphora'?'Downward hairs line the mouth. Easy to slide in, hard to climb out.':p.sp==='darlingtonia'?'The forked tongue is sticky with nectar.':'The rim is slick. When it’s wet, an ant can’t hold on to it.')}
  const V=Views.get(p.id),v=V.org.get(o.id);if(hit&&v&&v.anch&&V.toWorld(v,v.anch.trap||[0,0,0]).distanceTo(hit.point)>o.S*2.0)return UI.say('The trigger hairs are inside the trap, about three on each side.');
  const r=touchTrap(p,o);Hand.sn=1;if(r==='snap'){tut('snap');Cine.start(p,o,2.1,.1)?Snd.slowSnap():Snd.snap()}else Snd.tick();
  UI.say({dead:'That trap has died back.',young:'That trap is still growing and can’t close yet.',sealed:'It’s sealed tight and digesting.',one:'One touch. It’s waiting: a second touch within about 20 seconds shuts it.',snap:'Shut in about a tenth of a second. With nothing inside, it opens again in about a day. Each false alarm costs the plant energy.',empty:'Shut on nothing. It will open by itself in about a day.',rub:'You rub the trap gently. The hairs inside are moving ('+(o.ap||0)+' of 5).',go:'Five touches: the plant is convinced. The trap starts to seal and make enzymes.',more:'It’s sealing already.'}[r]);
}
let cutWarn=0;
function doTrim(p,o){
  if(!o)return UI.say('Aim for the leaf, pitcher or flower stalk you want to cut.');const deadPit=p.sp==='ventrata'&&o.pg>.3&&!o.nop&&o.pdead>.4;
  const alive=o.k==='scape'?!o.ripe&&o.dead<.3&&o.fade<.8:o.dead<.4&&!deadPit;if(alive&&cutWarn!==o.id){cutWarn=o.id;return UI.say(o.k==='scape'?'That stalk is alive. Click it again to cut it and save the plant’s energy.':'That part is alive. Click it again if you really want to cut it.')}
  cutWarn=0;Hand.sn=1;Snd.snip();UI.say(trim(p,o));Play.hit=null;UI.tip(null);
}
function doTreat(p){if(W.money<2&&Play.opt.treat!=='dunk')return UI.say('You can’t afford that.');const k=Play.opt.treat;UI.say(treat(p,k));if(k==='dunk')Snd.plop();else{Snd.set(Snd.mistL&&Snd.mistL.g,.2,.02);setTimeout(()=>Snd.set(Snd.mistL&&Snd.mistL.g,0,.1),350);sprayDrops(26)}}
function sprayDrops(n){if(!Hand.tip)return;const d=Hand.p.clone().sub(Hand.tip),L=d.length();d.normalize();for(let i=0;i<n;i++){const v=d.clone().multiplyScalar(L*(2.6+Math.random()*2.4)).add(V3((Math.random()-.5),(Math.random()-.5),(Math.random()-.5)).multiplyScalar(L*1.5));World.spurt(Hand.tip,v,L*.0022+Math.random()*L*.0022,.55,{g:25,drag:2.2})}}
function stepHold(dt){
  const p=Play.plant(),t=Play.tool,act=Play.down&&p&&Play.inside&&!Play.under;Play.pour=act&&t==='water'?1:0;
  if(Play.pour&&p.stage!=='gone'){if(Play.tool==='water')tut('water');
    const o=Play.opt,hook=SPOT[p.spot].hook,tray=o.where==='tray'&&!hook,ml=dt*(p.pot==='p9'?26:p.pot==='p12'?45:85);if(waterHave(o.water)<.001){UI.say(o.water==='rain'?'The water butt is empty. Wait for rain, or buy distilled water in the shop, under Supplies.':'You are out of distilled water. Buy more in the shop, under Supplies.','warn');Play.down=false;return}
    if(Hand.tilt>.6){Play.slow(1.2);let out=0;if(tray){const a=pourTray(p,o.water,ml);if(a<ml*.5&&!Play.full){Play.full=1;UI.say('The saucer is full.')}}else{out=pour(p,o.water,ml);if(SP(p).trap==='sticky')p.wash=Math.min(1,(p.wash||0)+dt*.5);if(p.sp==='purpurea'||p.sp==='heliamphora')for(const x of p.organs)if(x.k==='leaf')x.fill=Math.min(.9,x.fill+dt*.08)}
      Play.ml=(Play.ml||0)+ml;const s=SPOT[p.spot],fl=tray?s.y+1:s.y+POTS[p.pot].h-.9,k=clamp(Cam.dist/80,.32,1);for(let i=0;i<5;i++)World.spurt(Hand.tip,V3((Math.random()-.5)*7,-18-Math.random()*20,(Math.random()-.5)*7),k*(.10+Math.random()*.10),1.4,{floor:fl});
      if(out>ml*.3&&hook)for(let i=0;i<2;i++){const a=Math.random()*TAU,r=POTS[p.pot].r*.5*Math.random();World.spurt(V3(s.x+Math.cos(a)*r,s.y-.3,s.zz+Math.sin(a)*r),V3(0,-5,0),.14,1.2,{floor:.5})}
      if(p.wet>=.995&&!Play.full){Play.full=1;UI.say(hook||!tray&&trayMM(p)>20?'Water runs out of the bottom'+(hook?'':' into the saucer')+' and carries minerals away with it.':'The soil is soaked.')}}
  }else if(!Play.down&&Play.ml){if(p){const w=WATERS[Play.opt.water];if(Play.opt.water==='tap')UI.say('Tap water: '+w.tds+' ppm of minerals. They stay in the soil when the water evaporates.','warn');else if(Play.opt.water==='fert')UI.say('Plant food burns carnivorous roots. Flush it out with rainwater now.','warn');else if(SP(p).trap==='sticky'&&p.wash>.4&&Play.opt.where==='top')UI.say('The water washed the glue off. It grows back in a day or two. Filling the saucer avoids this.')}Play.ml=0;Play.full=0}
  const mi=act&&t==='mist';if(mi){Play.slow(1);p.mist=Math.min(1.4,p.mist+dt*.5);sprayDrops(5)}Snd.on&&(Snd.set(Snd.pourL.g,Play.pour&&Hand.tilt>.6?.20:0,.06),Play.pour&&Snd.set(Snd.pourL.f,820+Math.random()*420,.08),t!=='treat'&&Snd.set(Snd.mistL.g,mi?.09:0,.04));
}
function release(p){const L=p.organs.filter(o=>openTrap(p,o));if(!L.length)return UI.say('No open traps at the moment.');if(SP(p).trap==='snap')L.sort(()=>Math.random()-.5);let n=0;for(let i=0;i<5;i++){const o=pick(L);if(Visit.add(p,o,'fruitfly'))n++}Play.slow(16);UI.say(n?'You open the jar. A few fruit flies drift towards the plant.':'The flies have gone elsewhere.')}
function act(p,hit){
  const o=hit&&p.organs.find(x=>x.id===hit.object.userData.organ);
  switch(Play.tool){case'look':UI.tip(o?{p,o}:null);break;case'feed':doFeed(p,o);break;case'touch':doTouch(p,o,hit);break;case'trim':doTrim(p,o,hit);break;case'treat':doTreat(p);break;
    case'pollinate':{if(!o||o.k!=='scape')return UI.say('Touch the brush to an open flower.');const m=doPollinate(p,o);Hand.sn=1;o.buzz?Snd.fork():Snd.tick();UI.say(m);break}}
}
/* ---------- pointing ---------- */
const Ray=new THREE.Raycaster();Play.ray=Ray.ray;
function cast(x,y,all){
  const C=G.camera;Ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),C);Ray.far=1200;const p=Play.plant();
  if(p&&!all){const v=Views.get(p.id);const h=v?Ray.intersectObject(v.g,true):[];return h.find(q=>q.object.userData.organ&&Cut.seen(q))||h.find(q=>!q.object.userData.organ)||null}
  const L=[];for(const v of Views.map.values())if(v.g.visible)L.push(v.g);const h=Ray.intersectObjects(L,true);return h.find(q=>q.object.userData.plant)||null;
}
function input(el){
  const P=new Map();let sx=0,sy=0,moved=0,pd=0,btn=0,grab=0,wh=0,wt=0;
  const orbit=(dx,dy)=>{if(Cam.plant&&!Play.under&&!FP.on){if(!FP.fly)FP.flyOn();FP.flyLook(dx,dy);return}const g=Cam.g,k=3.4/Math.min(innerWidth,innerHeight);if(Cam.plant&&btn===2&&!Play.under){const C=G.camera,k2=Cam.dist*.0011,v=Views.get(Cam.plant),c=v.center(),r=v.radius()*1.5+12,t=g.tg.clone().addScaledVector(V3(0,0,0).setFromMatrixColumn(C.matrixWorld,0),-dx*k2).addScaledVector(V3(0,0,0).setFromMatrixColumn(C.matrixWorld,1),dy*k2);if(t.distanceTo(c)>r)t.sub(c).setLength(r).add(c);g.tg=t}else if(Cam.plant||btn===2||Play.under){g.yaw-=dx*k;g.pitch+=dy*k}else{g.tg.x=clamp(g.tg.x-dx*Cam.dist*.0011,-170,215);g.pitch+=dy*k*.5;const x=g.tg.x,z=x<10?'cold':x<160?'warm':'cabinet';if(z!==Cam.zone){Cam.zone=z;UI.zones()}}};
  el.addEventListener('pointerdown',e=>{Snd.start();if(FP.on&&e.pointerType==='touch'&&!FP.touch)FP.setTouch(true);else if(FP.touch&&e.pointerType==='mouse')FP.setTouch(false);
    // no pointer capture while the mouse is locked: the browser refuses it, and the click would be lost
    const cap=()=>{if(!document.pointerLockElement)try{el.setPointerCapture(e.pointerId)}catch(x){}};
    if(FP.joyDown(e)){cap();return}
    cap();P.set(e.pointerId,[e.clientX,e.clientY]);moved=0;btn=e.button;Cine.end(true);UI.away();if(!FP.lock){sx=Play.px=e.clientX;sy=Play.py=e.clientY;Play.inside=true}
    if(FP.on){grab=0;if(btn===2){FP.zt=1;return}if(P.size>1||btn!==0){Play.down=false;return}
      if(!FP.lock&&!FP.touch&&FP.canLock&&!Play.nolock){grab=1;FP.grab()}
      const c=FP.lock;FP.aimAt(c?innerWidth/2:e.clientX,c?innerHeight/2:e.clientY);if(FP.canHold())Play.down=true;return}
    if(P.size===2){const[a,b]=[...P.values()];pd=Math.hypot(a[0]-b[0],a[1]-b[1]);Play.down=false}else if(btn===2&&e.pointerType==='mouse'&&Cam.plant&&!Play.under){FP.flyGrab()}else if(btn===0){Play.hit=Cam.plant?cast(sx,sy):null;if(Cam.plant&&(Play.tool==='water'||Play.tool==='mist'))Play.down=true}});
  el.addEventListener('pointermove',e=>{if(FP.joyMove(e))return;if(FP.on&&FP.lock){FP.look(e.movementX,e.movementY);return}if(!FP.on&&FP.rlook){if(FP.lock)FP.flyLook(e.movementX,e.movementY,.0028);else{const l=P.get(e.pointerId);if(l){FP.flyLook(e.clientX-l[0],e.clientY-l[1]);l[0]=e.clientX;l[1]=e.clientY}}return}
    const l=P.get(e.pointerId);Play.px=e.clientX;Play.py=e.clientY;Play.inside=true;if(!l)return;const dx=e.clientX-l[0],dy=e.clientY-l[1];l[0]=e.clientX;l[1]=e.clientY;moved=Math.max(moved,Math.hypot(e.clientX-sx,e.clientY-sy));
    if(FP.on){if(!Play.down&&moved>5&&btn!==2)FP.look(dx,dy,1.7/Math.min(innerWidth,innerHeight));return}   // drag the same way as the free camera
    if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(Cam.plant&&!Play.under){if(pd)FP.dolly((pd-d)*2.2);pd=d;btn=2;return}if(pd)Cam.g.dist*=clamp(pd/d,.8,1.25);pd=d;btn=2;orbit(dx/2,dy/2)}else if(!Play.down&&moved>5)orbit(dx,dy)});
  const up=e=>{if(FP.joyUp(e))return;if(e.button===2||e.type==='pointercancel')FP.flyRelease();if(!P.has(e.pointerId))return;P.delete(e.pointerId);const wasDown=Play.down;Play.down=false;
    if(FP.on){if(btn===2){FP.zt=0;return}const t=e.pointerType==='touch';if(t&&!P.size)Play.inside=false;if(e.type==='pointercancel'||wasDown||P.size||btn!==0)return;if(FP.lock){if(!grab)FP.use(innerWidth/2,innerHeight/2);return}if(moved>6||grab&&FP.lock)return;FP.use(e.clientX,e.clientY,t);return}
    if(e.type==='pointercancel'||moved>6||btn!==0||wasDown||P.size)return;tap(e.clientX,e.clientY,e.pointerType==='touch');if(e.pointerType==='touch')Play.inside=Play.tool!=='look'};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',()=>{if(!P.size&&!FP.lock)Play.inside=false});
  el.addEventListener('wheel',e=>{e.preventDefault();if(FP.on){wh+=clamp(e.deltaY,-120,120);if(Math.abs(wh)>=60){if(Trip.on)Trip.setTool(Trip.tool==='photo'?'seed':'photo');else UI.cycle(Math.sign(wh));wh=0}clearTimeout(wt);wt=setTimeout(()=>wh=0,250);return}if(Cam.plant&&!Play.under)return FP.dolly(clamp(e.deltaY,-120,120));Cam.g.dist*=Math.exp(clamp(e.deltaY,-90,90)*.0022)},{passive:false});el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('dblclick',e=>{if(FP.on){if(Play.tool==='look'&&FP.inReach())FP.close(FP.aim.p);return}const h=Cam.plant&&Play.tool==='look'&&cast(e.clientX,e.clientY);if(h&&h.object.userData.organ){Cam.g.tg=h.point.clone();Cam.g.dist*=.5}});
  addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(FP.key(e,true))return;const k=e.key,kl=k.toLowerCase();
    if(k==='Escape'){if(Ladder.carry)Ladder.cancel();else if(FP.carry)FP.drop(false);else if(UI.open)UI.sheet(null);else if(Play.under)setUnder(false);else if(!FP.on&&Play.tool==='move')UI.tool('look');else if(!FP.on)FP.walk();else if(Play.tool!=='look')UI.tool('look')}
    else if(kl==='e'&&!e.repeat){if(UI.open)UI.sheet(null);else if(FP.on)FP.closeAim(true);else FP.walk()}
    else if(kl==='h'&&!e.repeat)UI.sheet(UI.open==='keys'?null:'keys')
    else if((k===' '||kl==='p')&&e.target.tagName!=='BUTTON'){e.preventDefault();Play.paused=!Play.paused;UI.clock(true)}
    else if(k>='1'&&k<='9'){if(Trip.on)Trip.key(+k);else{const t=TOOLS[+k-1];if(t)UI.tool(t[0])}}
    else if(k==='['||k===']'||k==='-'||k==='='||k==='+')UI.A.cyc(k===']'||k==='='||k==='+'?1:-1)
    else if(kl==='z'&&FP.on)FP.zt=1
    else if(!FP.on&&(k==='ArrowLeft'||k==='ArrowRight'))nextPlant(k==='ArrowRight'?1:-1)});
  addEventListener('keyup',e=>{if(e.key.toLowerCase()==='z')FP.zt=0});
}
function seeFlower(on){const p=Play.plant(),v=p&&Views.get(p.id);if(!v)return;FP.fly=null;if(!on)return Cam.focus(p);const o=p.organs.filter(o=>o.k==='scape').sort((a,b)=>(b.ripe?2:b.fl)-(a.ripe?2:a.fl))[0],q=o&&v.org.get(o.id);if(!q||!q.anch)return;const r=q.anch.r||3;Cam.g.tg=v.toWorld(q,q.anch.trap);Cam.g.dist=clamp(r*5,9,60);Cam.g.pitch=.22;Cam.g.yaw=p.sp==='utricularia'?Cam.g.yaw:clamp(PI/2-(o.az||0),-.7,.7)+.3;Play.bloom=true;UI.live(true)}
function nextPlant(d){const cg=!!(Trip.on&&Trip.on.garden),L=W.plants.filter(p=>SPOT[p.spot]&&(cg?!!SPOT[p.spot].cg:Homes.here(p))).sort((a,b)=>SPOT[a.spot].x-SPOT[b.spot].x||SPOT[a.spot].zz-SPOT[b.spot].zz);if(!L.length)return;let i=L.findIndex(p=>p.id===Cam.plant);if(i<0)i=d>0?-1:0;setUnder(false);Cam.focus(L[(i+d+L.length)%L.length])}
function tap(x,y,touch){
  if(Play.under)return;if(Play.tool!=='move'&&Net.hit(x,y,touch))return;if(Play.tool==='move'){const m=Marks.hit(x,y);if(m){const p=Play.plant()||W.plants.find(q=>q.id===Marks.id);if(p){const z=SPOT[p.spot].z;movePlant(p,m);Snd.soil();UI.tool('look');Views.sync(0,Play.T);Cam.focus(p);UI.say(pname(p)+' moved to the '+placeName(m)+(z!==SPOT[m].z?'. It may sulk for a week or two.':'.'))}}return}
  if(Cam.plant){const p=Play.plant(),h=cast(x,y);Play.hit=h;if(h||Play.tool!=='look')return act(p,h);const o=cast(x,y,true);if(o&&o.object.userData.plant!==p.id){const q=W.plants.find(a=>a.id===o.object.userData.plant);if(q)return Cam.focus(q)}UI.tip(null);return}
  const h=cast(x,y,true);if(h){const p=W.plants.find(a=>a.id===h.object.userData.plant);if(p){Snd.ui();Cam.focus(p)}}
}
/* rings that show where a pot can go */
const Marks={
  L:[],at:null,
  /* rings for every place the plant could go; in first person only the ones near you, and they follow you as you carry it */
  show(p){this.hide();this.id=p.id;this.at=FP.on?[FP.x,FP.z]:null;if(!this.geo){this.geo=[new THREE.TorusGeometry(7,.45,8,48),new THREE.TorusGeometry(5,.45,8,48)];this.mat=[0xffffff,0xe8c8b0].map(c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9,fog:false}))}
    for(const s of SPOTS){if(s.id===p.spot||!fits(p.sp,s)||FP.on&&Math.hypot(s.x-FP.x,s.zz-FP.z)>650)continue;const q=plantAt(s.id);if(q&&!fits(q.sp,SPOT[p.spot]))continue;const m=new THREE.Mesh(this.geo[s.hook?1:0],this.mat[q?1:0]);m.rotation.x=s.hook?0:PI/2;m.position.set(s.x,s.hook?s.y+36:s.y+(q?1:.8),s.zz);m.userData.s=s.id;G.scene.add(m);this.L.push(m)}},
  follow(){if(!this.at||!FP.on||!FP.carry||Math.hypot(FP.x-this.at[0],FP.z-this.at[1])<150)return;const p=W.plants.find(q=>q.id===FP.carry);if(p)this.show(p)},
  hide(){for(const m of this.L)G.scene.remove(m);this.L.length=0;this.at=null},
  hit(x,y){let b=null,d=34;for(const m of this.L){const v=m.position.clone().project(G.camera),e=Math.hypot((v.x+1)/2*innerWidth-x,(1-v.y)/2*innerHeight-y);if(e<d){d=e;b=m.userData.s}}return b}
};
function setUnder(on){if(on===Play.under)return;Play.under=on;if(on){const p=Play.plant();World.pickUnder(p&&(p.sp==='genlisea'||p.sp==='aldrovanda')?p.sp:'utricularia')}World.ug.visible=on;if(on){Play.back={...Cam.g,tg:Cam.g.tg.clone()};Cam.tg.set(0,-3000,0);Cam.g={yaw:0,pitch:0,dist:19,tg:V3(0,-3000,0)};Cam.dist=26;UI.tool('look')}else if(Play.back){Cam.g=Play.back;Cam.tg.copy(Cam.g.tg);Cam.dist=Cam.g.dist*1.3}UI.plant()}
/* ---------- saving ---------- */
const KEY='bogkeeper1';
const Save={
  pack(){return JSON.stringify({w:W,o:{...Play.opt},lamp:Play.lamp,away:Play.away,guard:Play.guard,slowmo:Play.slowmo!==false,motion:Play.motion,q:Play.quality,vol:Snd.vol,at:Date.now(),cam:Cam.plant,fp:Trip.on?Trip.back:Homes.at?Homes.back:FP.save(),sens:Play.sens||1})},
  /* never over a good save with nothing, and never when the game did not open properly */
  write(){if(!W||!Array.isArray(W.plants)||window.ready===false)return;try{localStorage.setItem(KEY,this.pack())}catch(e){}},
  read(s){const d=typeof s==='string'?JSON.parse(s):s;if(!d||!d.w||!Array.isArray(d.w.plants)||!d.w.set)throw 0;Farm.spotsFor(d.w.exp);d.w.plants=d.w.plants.filter(p=>SP(p)&&SPOT[p.spot]&&SOILS[p.soil]&&POTS[p.pot]&&Array.isArray(p.organs));W=d.w;W.seeds=(W.seeds||[]).filter(x=>SPECIES[x.sp]);fixWorld();if(!SPEEDS.some(s=>s[0]===W.speed))W.speed=1;Play.slowmo=d.slowmo!==false;Play.motion=typeof d.motion==='boolean'?d.motion:undefined;Object.assign(Play.opt,d.o||{});Play.lamp=d.lamp!==false;Play.away=!!d.away;Play.guard=d.guard!==false;Play.quality=d.q||'auto';if(d.vol!==undefined)Snd.vol=d.vol;Play.fpAt=d.fp;Play.sens=d.sens||1;return d},
  async code(){const b=new Blob([this.pack()]).stream().pipeThrough(new CompressionStream('gzip')),a=new Uint8Array(await new Response(b).arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return'BOG1.'+btoa(s)},
  async load(c){const t=c.trim();if(!t.startsWith('BOG1.'))throw 0;const b=Uint8Array.from(atob(t.slice(5)),x=>x.charCodeAt(0));return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text()},
  catchUp(at){if(!Play.away||!at)return;const d=Math.min(45,(Date.now()-at)/864e5);if(d>.0005){const n=W.plants.filter(p=>p.h>0).length;let k=d;while(k>0){const s=Math.min(.5,k);stepWorld(s);k-=s}if(d>.04)say(null,'While you were away, '+(d<1?Math.round(d*24)+' hours':d.toFixed(1)+' days')+' passed.'+(W.plants.filter(p=>p.h>0).length<n?' Something died.':''))}}
};
function restart(sandbox,seeds,o){Homes.reset();if(Lapse.on)Lapse.stop();Cine.on=null;Photo.C={};Guide.was=0;for(const v of Views.map.values())v.dispose();Views.map.clear();Marks.hide();setUnder(false);newWorld(sandbox,seeds,o);Farm.sync();FP.lad=null;FP.lk=0;Ladder.init();W.speed=1;Views.hurry=true;Views.sync(.001,0);Views.hurry=false;UI.tool('look');if(!FP.on)FP.walk();FP.place(null);Save.write();UI.all();UI.badge()}
/* ---------- the loop ---------- */
let lastT=0,slowF=0,fastF=0,frames=0;
function quality(q){Play.quality=q;const a=q==='low'?[.62,0,false,false]:q==='mid'?[.82,2,true,true]:[1,4,true,true];Post.scale=a[0]*Math.min(devicePixelRatio||1,q==='low'?1:1.75);Post.ms=a[1];Post.ao=a[2];Post.dofOn=a[3];Play.ql=q;TEX_U.uTq.value=q==='low'?0:q==='mid'?.5:1}
function frame(now){
  requestAnimationFrame(frame);let dt=(now-lastT)/1000;lastT=now;if(!(dt>0)||document.hidden)return;const raw=dt;dt=Math.min(.06,dt);Play.T+=dt;const T=Play.T;
  if(Play.quality==='auto'&&frames>90&&raw<.3){if(raw>1/34)slowF++;else slowF=Math.max(0,slowF-.5);if(slowF>70){slowF=0;const n=Play.ql==='auto'||Play.ql==='high'?'mid':'low';if(Play.ql!=='low'){quality(n);Play.quality='auto'}}}frames++;
  Play.hold=Math.max(0,Play.hold-dt);const sp=Play.paused?0:Play.hold>0?Math.min(1,W.speed):W.speed;Play.sp=sp;stepWorld((sp<=1?Math.min(raw,.25):dt)*sp/86400);
  const w=Homes.now(),st=W.speed>2e4&&!Play.paused;Views.tick=frames;Views.sync(dt*(Play.mo||1),T);Trip.step(dt,T);Gear.step(dt,T);Supplies.step(dt);Specials.speeds();Flies.step(dt*(Play.mo||1),T);Visit.step(dt*(Play.mo||1),T);Life.step(dt,T);
  FP.padPoll(dt);const fpOn=FP.step(dt,T);Ladder.step();if(!fpOn){if(!FP.flyStep(dt))Cam.step(dt);if(Play.inside&&(Cam.plant&&Play.tool!=='look'&&Play.tool!=='move')){if(frames%(Play.down?9:4)===0)Play.hit=cast(Play.px,Play.py);else Ray.setFromCamera(new THREE.Vector2(Play.px/innerWidth*2-1,1-Play.py/innerHeight*2),G.camera)}}
  Hand.step(dt,T);stepHold(dt);World.light(dt,T,w,{steady:st,zone:Trip.on&&Trip.zone||Cam.zone,tx:Cam.tg.x,lamp:Play.lamp});Homes.light(dt);World.stepDrops(dt);if(Play.under)World.stepUnder(dt,T);
  const mo=World.motes.material.uniforms;mo.uT.value=T;mo.uC.value.copy(Cam.tg);mo.uS.value=clamp(Cam.dist*.42,6,90);mo.uP.value=Post.h||1080;World.motes.visible=SKY.sunI>.2&&!Play.under;
  for(const m of Marks.L)m.scale.setScalar(1+.06*Math.sin(T*4));
  if(!Trip.on&&!Homes.at&&(FP.on||!Cam.plant&&Cam.zone!=='cabinet'))Shade.fit();else if(FP.on){const C=G.camera,f=V3(0,0,-1).applyQuaternion(C.quaternion);f.y=0;f.normalize();G.fitShadow(V3(C.position.x+f.x*95,92,C.position.z+f.z*95),Trip.on?420:HOMEX[Homes.at].shr||260)}else{const foc=Cam.plant?Math.max(10,Cam.dist*.52):Cam.zone==='cabinet'?74:150;G.fitShadow(Cam.tg,foc)}if(G.shadowDirty>0||Cam.moving||frames%45===0){G.renderer.shadowMap.needsUpdate=true;G.shadowDirty=Math.max(0,G.shadowDirty-1)}
  const R=G.renderer,cw=innerWidth,ch=innerHeight;if(Play.cw!==cw||Play.ch!==ch||Play.cs!==Post.scale){Play.cw=cw;Play.ch=ch;Play.cs=Post.scale;R.setSize(Math.round(cw*Post.scale),Math.round(ch*Post.scale),false)}
  Post.size(cw/1,ch/1);const fc=!FP.on&&FP.fly&&!Play.under,cl=!fc&&(!FP.on&&Cam.plant||Play.under);Post.dof=Post.dofOn;Post.focus=FP.on?FP.fd:FP.fly&&Cam.plant&&Views.get(Cam.plant)?Math.max(3,Views.get(Cam.plant).center().distanceTo(G.camera.position)*.8):Cam.dist;Post.dead=Play.under?.12:cl?clamp(.10+Cam.dist*.0012,.1,.24):.55;Post.ap=cl?clamp(26-Cam.dist*.07,13,24):fc?6:9;R.info.reset();Post.render(T);Photo.after(T);Trip.after();
  const fly=Flies.near(),zT=zoneEnv(Cam.zone,w);Snd.step(T,{rain:st?0:w.rain,wind:st?.2:w.cloud,day:SKY.day,temp:w.T,cab:Cam.zone==='cabinet'&&W.set.cabinet.fan?1:.12,fly:fly?clamp(1.2-fly.g.position.distanceTo(G.camera.position)/70):0,pitch:fly?(fly.k==='fly'?190:260):200,steady:sp>60});
  UI.step(dt,w,zT);if(T-(Play.sv||0)>12){Play.sv=T;Save.write()}
}
Ev.visit=(p,o,k)=>Cam.plant===p.id&&Play.sp>0&&Play.sp<=60&&!Play.under&&Visit.add(p,o,k);
Ev.hair=(p,o)=>{touchTrap(p,o);Snd.tick()};
Ev.on((k,d)=>{if(k==='log'){UI.log(d);if(Play.guard&&W.speed>(W.real?1:60)&&!(Lapse.on&&!Lapse.on.skip)&&d.p&&/ is (struggling|dying)[:.]/.test(d.m)&&!(W.t-d.p.guardT<25)){d.p.guardT=W.t;W.speed=1;UI.clock(true);UI.say(d.m+' Time is back to real speed so you can help.','warn')}}else if(k==='goal'){Snd.good();UI.goal(d)}else if(k==='caught'){if(Cam.plant===d.p.id&&Play.sp<=3600){if(SP(d.p).trap==='snap'){tut('snap');Play.sp<=60&&Cine.start(d.p,d.o,2.1,.1)?Snd.slowSnap():Snd.snap()}if(Play.sp<=60)UI.say((d.k==='ant'?'An ':'A ')+PREY[d.k].n.toLowerCase()+(SP(d.p).trap==='snap'?' touched two hairs. Snap.':SP(d.p).trap==='sticky'?' is stuck fast.':' slipped in.'))}}});
async function boot(state){
  const fail=m=>{if(window.Loader)Loader.fail(m);else if($('load'))$('load').innerHTML='<p>'+m+'</p>'};if(!window.THREE)return fail('The 3D library didn’t load. Check your connection and reload the page.');
  const LD=window.Loader||{set(p,m){if(m&&$('loadt'))$('loadt').textContent=m},done(cb){const l=$('load');if(l)l.classList.add('gone');setTimeout(()=>{if(l)l.remove();cb()},900)}};
  /* show the step, and let one frame paint so the fluid starts rising before the next heavy step */
  const say1=async(m,p)=>{LD.set(p,m);await new Promise(r=>{let k=0;const go=()=>{if(!k++)r()};requestAnimationFrame(()=>setTimeout(go,16));setTimeout(go,60)})};
  try{
    await say1('Opening the greenhouse',.1);try{await Promise.race([Promise.all([document.fonts.load('600 40px Alegreya'),document.fonts.load('600 25px "Alegreya Sans"'),document.fonts.load('700 92px "Alegreya Sans"')]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
    G.init($('c'));await say1('Mixing soil',.24);shared();BUG.init();await say1('Putting in the glass',.4);World.init();Hand.init();Net.init();
    let d=null;if(state&&state.save){try{d=Save.read(state.save)}catch(e){}}if(!d){try{const s=localStorage.getItem(KEY);if(s)d=Save.read(s)}catch(e){W=null}}
    if(!d||!W){newWorld(false,false,{kind:'ventrata'});W.unpicked=1;Play.first=true}else{W.exp=W.exp||{};Save.catchUp(d.at);if(!W.sandbox&&!W.step&&!Object.keys(W.tut||{}).length)Play.first=true}W.speed=W.speed||1;quality(Play.quality==='auto'?'high':Play.quality);if(!d||d.q==='auto'||!d.q)Play.quality='auto';
    await say1('Unpacking the plants',.58);Farm.sync();UI.init();input($('c'));FP.init($('c'));FP.place(Play.fpAt||null);if(!W.fp){W.fp=1;W.step=0}Views.hurry=true;Views.tick=0;World.light(.01,0,weather(),{steady:false,zone:'warm',tx:74,lamp:Play.lamp,jump:1});Views.sync(.001,0);const f=W.plants.find(p=>d&&p.id===d.cam)||W.plants[0];
    Cam.plant=0;Cam.zone=FP.zoneAt();FP.step(.001,0);Views.sync(.001,0);Views.hurry=false;G.shadowDirty=3;UI.all();
    lastT=performance.now();requestAnimationFrame(frame);await say1('Raking the gravel',.66);
    /* the game runs behind the screen while the photo surfaces arrive, so nothing pops in; never longer than 8 s */
    {const t0=performance.now(),n0=Math.max(1,Tex.pend);while(Tex.pend>0&&performance.now()-t0<8000){LD.set(.66+.28*(1-Tex.pend/n0));await new Promise(r=>setTimeout(r,100))}}
    await say1('Letting the sun in',1);
    addEventListener('visibilitychange',()=>{if(document.hidden){Save.write()}else if(Play.away){const at=Play.hid;if(at)Save.catchUp(at)}Play.hid=document.hidden?Date.now():0});addEventListener('pagehide',()=>Save.write());
    const h=window.claude&&window.claude.hot;if(h&&h.snapshot)h.snapshot(()=>({save:Save.pack()}));LD.done(()=>{window.ready=true});
  }catch(e){console.error(e&&e.stack||e);fail(String(e&&e.message)==='webgl2'?'This game needs WebGL 2, and this browser doesn’t offer it. A current Chrome, Edge, Firefox or Safari will work.':'Something went wrong while opening the greenhouse. Reloading usually helps.');window.ready=false}
}
