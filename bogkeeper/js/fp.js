'use strict';
/* Bogkeeper: first person. You walk the greenhouse and garden with floating tools: no hands.
   E (or the eye button) leans in for a close look at one plant: a free camera you can fly anywhere.
   A stepladder gets you up to the hanging baskets. Keyboard and mouse, touch, or a game controller. */
const FOCUS=Cam.focus,ZONEV=Cam.zoneView;
const EYE=146,EYEC=102,WALK=215,RUN=330,SLOW=95,LAD={top:105,step:78};
const VERB={look:'Click for a note · E to look closely',water:'Hold to water',feed:'Click an open trap',touch:'Click to touch',trim:'Click what to cut',mist:'Hold to mist',pollinate:'Click a flower',treat:'Click to treat it',move:'Click to pick it up'};
const FP={
  on:true,x:74,z:52,yaw:-.12,pitch:-.42,cr:0,crouch:false,zoom:0,zt:0,cz:0,lock:false,canLock:true,touch:false,keys:new Set(),joy:{x:0,y:0,id:null},
  v:{x:0,z:0},ph:0,aim:null,thing:null,ax:0,ay:0,auto:null,carry:0,blend:null,R:16,reach:190,fd:100,turn:0,walked:0,seen:0,
  jy:0,jv:0,lad:null,lk:0,fly:null,pad:null,pj:{x:0,y:0},padT:0,run:false,
  init(el){
    this.el=el;const g=GH;
    this.base=Wing.base([[-3000,g.x1+2,-900,13],[-3000,g.x0,-900,900],[g.x1-1,g.x1+4,-900,DOORZ[0]],[g.x1-1,g.x1+4,DOORZ[1],900],[-3000,3000,g.z1,3000],[g.x1,3000,-3000,-800],[1700,3000,-3000,3000],[-180,-30,198,900],[g.part-2,g.part+2,0,98],[g.part-2,g.part+2,172,900],[LOFT.sx1-1,LOFT.sx1+3,LOFT.sz0+18,LOFT.sz1+3],[-70.2,-65.8,148,152.4],[1.8,6.2,148,152.4]]);this.BOX=this.base.concat(Farm.box);
    document.addEventListener('pointerlockchange',()=>{this.lock=document.pointerLockElement===el;if(!this.lock){this.zt=0;this.rlook=false;this.unT=performance.now();Play.down=false}else{tut('look');Play.down=false;this.fails=0}this.hud(1)});
    document.addEventListener('pointerlockerror',()=>{this.lock=false;if(performance.now()-(this.unT||0)>1600){this.fails=(this.fails||0)+1;if(this.fails>1)this.canLock=false}this.hud(1)});
    addEventListener('keyup',e=>this.key(e,false));addEventListener('blur',()=>{this.keys.clear();this.zt=0;Play.down=false});
    addEventListener('gamepadconnected',e=>{if(e.gamepad&&e.gamepad.mapping==='standard')UI.say('Controller connected. Press its View or Back button to see every control.')});
    this.touch=matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches;this.setTouch(this.touch);
    document.body.classList.add('fp');if(UI.small())$('plant').classList.add('fold');Ladder.init();
  },
  eyeH(){return lerp(EYE,EYEC,this.cr)+this.lk*LAD.step+this.jy+(this.fyS||0)},
  /* which floor you are on: 0 the ground, 1 the stairs, 2 the gallery. The stairs are a ramp you walk up */
  level(dt){const L=LOFT;if(Trip.on||Homes.at){this.lv=0;this.fy=this.fyS=0;return}const inS=this.x>L.sx0-2&&this.x<L.sx1+2&&this.z>=L.sz0&&this.z<=L.sz1;
    if(inS)this.lv=1;else if(this.lv===1)this.lv=this.z>L.sz1?2:0;
    this.fy=this.lv===2?L.y:this.lv===1?L.y*clamp((this.z-L.sz0)/(L.sz1-L.sz0)):0;const k=dt>=1?1:1-Math.exp(-dt*16);this.fyS=(this.fyS||0)+(this.fy-(this.fyS||0))*k},
  /* what you bump into depends on the floor you are on */
  boxes(){const L=LOFT;if(!this.lv||Trip.on)return this.BOX;if(this.lv===1)return[[-900,L.sx0,Wing.n?92:-900,900],[-900,3000,-900,13],[L.sx1,3000,-900,900],[-900,3000,GH.z1,3000]];
    return[[-900,L.x0,-900,900],[L.x1,3000,-900,900],[-900,3000,L.z1,3000],[L.sx1,3000,-900,L.z0],[L.sx1-1,L.sx1+3,L.z0,L.sz1],[-106,-4,206,900]]},
  fovB(){return clamp(Play.opt.fov||70,50,95)},
  setTouch(t){if(t===this.touch&&this.tset)return;this.tset=1;this.touch=t;document.body.classList.toggle('touch',t);this.hud(1);UI.tools&&UI.tools()},
  place(d){const p0=W.plants.find(q=>SPOT[q.spot]&&!SPOT[q.spot].bed&&Homes.here(q)),h=p0?SPOT[p0.spot]:SPOT.h0,x=h.x+(h.hook?30:0),z=Math.max(h.zz+80,40),o=d&&isFinite(d.x)&&isFinite(d.z)?d:{x,z,yaw:Math.atan2(x-h.x,z-h.zz),pitch:Math.atan2(h.y+8-EYE,Math.hypot(x-h.x,z-h.zz))};this.x=o.x;this.z=o.z;this.yaw=o.yaw;this.pitch=o.pitch;this.crouch=!!o.cr;this.cr=this.crouch?1:0;this.v={x:0,z:0};this.lad=null;this.lk=0;this.jy=this.jv=0;{const L=LOFT;this.lv=o.lv===2&&this.x>L.x0&&this.x<L.x1&&this.z>L.z0&&this.z<L.z1?2:o.lv===1?1:0}this.level(1);this.collide()},
  save(){return{x:+this.x.toFixed(1),z:+this.z.toFixed(1),yaw:+this.yaw.toFixed(3),pitch:+this.pitch.toFixed(3),cr:this.crouch?1:0,lv:this.lv||0}},
  /* the mouse */
  grab(){if(!this.canLock||this.lock||UI.open)return;clearTimeout(this.gto);this.gto=setTimeout(()=>{if(!this.lock&&this.on&&performance.now()-(this.unT||0)>1600){this.fails=(this.fails||0)+1;if(this.fails>1)this.canLock=false;this.hud(1)}},900);try{const r=this.el.requestPointerLock({unadjustedMovement:true});if(r&&r.catch)r.catch(()=>{try{const q=this.el.requestPointerLock();if(q&&q.catch)q.catch(()=>{})}catch(e){}})}catch(e){try{this.el.requestPointerLock()}catch(e2){}}},
  free(){if(document.pointerLockElement)try{document.exitPointerLock()}catch(e){}},
  look(dx,dy,k){if(!this.on)return;k=(k||.0022)*(Play.sens||1)*lerp(1,.3,this.zoom);this.yaw-=dx*k;this.pitch=clamp(this.pitch-dy*k*(Play.opt.inv?-1:1),-1.45,1.35);this.turn+=Math.abs(dx*k)+Math.abs(dy*k);if(this.turn>1.2)tut('look');this.auto=null},
  key(e,down){
    const k=e.key.toLowerCase(),mv=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'];
    if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return false;
    const fly=!this.on&&!!Cam.plant&&!Play.under&&!UI.open;
    if(mv.includes(k)){if(!this.on){if(k.startsWith('arrow')||!fly&&down)return false;if(down&&!this.fly)this.flyOn()}if(down)this.keys.add(k);else this.keys.delete(k);if(down&&k.startsWith('arrow'))e.preventDefault();this.auto=null;return true}
    if(k==='shift'){down?this.keys.add(k):this.keys.delete(k);return true}
    if(!this.on){if(k===' '||k==='c'){if(!down){this.keys.delete(k);return true}if(!fly)return false;if(!this.fly)this.flyOn();this.keys.add(k);e.preventDefault();return true}return false}
    if(k===' '){if(e.target.tagName==='BUTTON')return false;e.preventDefault();if(down&&!e.repeat)this.space();return true}
    if(k==='c'&&down){this.crouch=!this.crouch;return true}
    if(k==='l'&&down&&!e.repeat&&!UI.open){Ladder.here();return true}
    return false;
  },
  /* Space: off the ladder, onto it, or a little jump */
  space(){if(UI.open)return;if(this.lad)return Ladder.down();const t=this.thing;if(t&&t.lad&&this.thingD<this.reach+40&&!Ladder.carry)return Ladder.climb();if(this.jy<=0&&this.cr<.3&&!this.carry&&!Ladder.carry){this.jv=290;tut('jump')}},
  /* the touch stick: walks, or flies the close-up camera */
  joyDown(e){if((!this.on&&!(Cam.plant&&!Play.under))||e.pointerType!=='touch')return false;const j=$('joy');if(j.hidden)return false;const r=j.getBoundingClientRect();if(e.clientX>r.right+24||e.clientY<r.top-24||e.clientX<r.left-24||e.clientY>r.bottom+24)return false;
    this.joy.id=e.pointerId;this.joy.cx=r.left+r.width/2;this.joy.cy=r.top+r.height/2;this.joyMove(e);return true},
  joyMove(e){if(e.pointerId!==this.joy.id)return false;let x=(e.clientX-this.joy.cx)/48,y=(e.clientY-this.joy.cy)/48;const n=Math.hypot(x,y);if(n>1){x/=n;y/=n}this.joy.x=x;this.joy.y=y;$('joy').firstChild.style.transform=`translate(${x*36}px,${y*36}px)`;this.auto=null;if(!this.on&&!this.fly&&n>.1)this.flyOn();return true},
  joyUp(e){if(e.pointerId!==this.joy.id)return false;this.joy={x:0,y:0,id:null};$('joy').firstChild.style.transform='';return true},
  /* walking */
  collide(){const r=this.R,L=this.lv?null:Ladder.box(),B0=this.boxes(),B=L?B0.concat([L]):B0;for(let n=0;n<2;n++)for(const[a,b,c,d]of B){const cx=clamp(this.x,a,b),cz=clamp(this.z,c,d),dx=this.x-cx,dz=this.z-cz,q=Math.hypot(dx,dz);
    if(q>=r)continue;if(q>1e-6){this.x=cx+dx/q*r;this.z=cz+dz/q*r}else{const o=[[this.x-a+r,-1,0],[b-this.x+r,1,0],[this.z-c+r,0,-1],[d-this.z+r,0,1]].sort((p,q)=>p[0]-q[0])[0];this.x+=o[1]*o[0];this.z+=o[2]*o[0]}}},
  zoneAt(){if(Homes.at)return Homes.zoneAt();const w=Wing.at(this.x);return w?w.z:this.x>GH.x1?Farm.zoneAt(this.x,this.z):this.x<GH.part?'cold':this.x>166&&this.z<70?'cabinet':'warm'},
  /* walk to a plant and look at it: used by "Show me". Hanging baskets: the stepladder comes too */
  face(p){if(!p||!W.plants.includes(p))return;if((SPOT[p.spot]||0).cg&&!(Trip.on&&Trip.on.garden))return UI.say(pname(p)+' is in the community glasshouse. Open Online to go and see it.');if(!Trip.on&&!Homes.here(p)){Homes.go((SPOT[p.spot]||0).home||'');if(!Homes.here(p))return}if(this.lad)Ladder.down(true);if(Ladder.carry)Ladder.cancel();const s=SPOT[p.spot],v=Views.get(p.id),c=v?v.center():V3(s.x,s.y+8,s.zz),small=v&&v.radius()<9&&!s.hook,hook=!!s.hook&&!Trip.on&&!s.home;
    const up=!!s.loft,lv=this.lv||0,sx=(LOFT.sx0+LOFT.sx1)/2,st=up?null:Farm.stand(s),x=up?clamp(s.x,-100,-10):st?st.x:clamp(s.x+(s.z==='cold'?-4:4),GH.x0+this.R+6,GH.x1-this.R-6),z=up?188:st?st.z:13+this.R+(hook?2:small?6:14);
    // up on the gallery you get round the top of the stair rail by the back wall
    const land=this.x<LOFT.sx1+4,top=[[sx,LOFT.sz1+20],[-124,192]],pre=up?(lv===2?(land?top.slice(1):[]):lv===1?top:null):(lv===2?(land?[]:[[-124,192],[-150,218]]).concat([[sx,LOFT.sz1+8],[sx,LOFT.sz0-14]]):lv===1?[[sx,LOFT.sz0-14]]:[]);
    let way;if(up&&lv===0){way=Farm.route(this.x,this.z,sx,LOFT.sz0-14);const fx=way.length?way[way.length-1][0]:this.x;way.push(...Wing.cross(fx,sx),[sx,LOFT.sz0-14],...top)}
    else{const ox=pre.length?pre[pre.length-1][0]:this.x,oz=pre.length?pre[pre.length-1][1]:this.z;way=pre.concat(up?[]:Farm.route(ox,oz,x,z,st&&st.f));const fx=way.length?way[way.length-1][0]:this.x;
      if(!up&&!(st&&st.f))way.push(...(Homes.at?Homes.cross(this.z,z):Wing.cross(fx,x)))}way.push([x,z]);
    this.auto={way,c,id:p.id,crouch:small,ladder:hook};this.carry&&this.drop(false);this.pick(p)},
  /* lean in: the close-up camera, starting from where your eyes are */
  close(p){if(!p)return;if(this.carry)this.drop(false);if(Ladder.carry)Ladder.cancel();this.free();this.on=false;this.fly=null;this.auto=null;this.zt=0;const C=G.camera,v=Views.get(p.id),tg=v?v.center():Cam.tg.clone(),d=Math.max(20,C.position.distanceTo(tg)),dir=C.position.clone().sub(tg).normalize();
    Cam.tg.copy(tg);Cam.dist=d;Cam.yaw=Math.atan2(dir.x,dir.z);Cam.pitch=Math.asin(clamp(dir.y,-1,1));Cam.off=[0,0];FOCUS.call(Cam,p);document.body.classList.remove('fp');UI.plant();tut('closer');this.flyHint=performance.now();this.hud(1)},
  closeAim(key){const a=this.aim,near=a&&a.d<=this.reach+40;
    // E with no plant in front of you lets go of the mouse; a click on the view takes it again
    if(key&&!near&&this.lock){this.free();Play.px=innerWidth/2;Play.py=innerHeight/2;Play.inside=true;Snd.ui();UI.say('Mouse free. Click the view to lock it again.');return}
    const p=near?a.p:Play.plant();if(!p)return UI.say('Aim at a plant first.');this.close(p)},
  walk(){if(this.ring0)this.ring0.visible=false;if(this.on)return;if(Play.under)setUnder(false);if(Lapse.on){Lapse.on.done='';Lapse.stop()}Cine.end();const C=G.camera;this.blend={p:C.position.clone(),q:C.quaternion.clone(),f:C.fov,t:0};this.on=true;this.fly=null;for(const k of[' ','c'])this.keys.delete(k);Play.bloom=false;
    for(const v of Views.map.values())v.g.visible=true;document.body.classList.add('fp');UI.plant();this.hud(1)},
  /* ---------- the free camera when you look closely ---------- */
  flyOn(){const C=G.camera;C.updateMatrixWorld();const e=new THREE.Euler().setFromQuaternion(C.quaternion,'YXZ');this.fly={p:C.position.clone(),yaw:e.y,pitch:e.x,v:V3(0,0,0),d:Cam.dist,turn:0};for(const v of Views.map.values())v.g.visible=true;tut('fly')},
  /* hold the right button to look: the cursor stays frozen where it is until you let go */
  flyGrab(){if(!this.fly)this.flyOn();this.rlook=true;if(!this.canLock||this.lock)return;try{const r=this.el.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}},
  flyRelease(){if(!this.rlook)return;this.rlook=false;if(this.lock&&!this.on)this.free()},
  flyLook(dx,dy,k){const F=this.fly;if(!F)return;k=(k||.0042)*(Play.sens||1)*(this.zt?.35:1);F.yaw-=dx*k;F.pitch=clamp(F.pitch-dy*k*(Play.opt.inv?-1:1),-1.56,1.56);F.turn=.15},
  flyFw(){const F=this.fly,c=Math.cos(F.pitch);return V3(-Math.sin(F.yaw)*c,Math.sin(F.pitch),-Math.cos(F.yaw)*c)},
  dolly(n){if(!this.fly)this.flyOn();this.fly.p.addScaledVector(this.flyFw(),-n*Math.max(3,Cam.dist)*.0035)},
  flyStep(dt){
    const F=this.fly;if(!F||this.on||Cine.on||Play.under||!Cam.plant){if(this.ring0)this.ring0.visible=false;return false}
    const K=this.keys,j=this.joy,pj=this.pj;let f=(K.has('w')||K.has('arrowup')?1:0)-(K.has('s')||K.has('arrowdown')?1:0)-j.y-pj.y,s=(K.has('d')?1:0)-(K.has('a')?1:0)+j.x+pj.x,u=(K.has(' ')?1:0)-(K.has('c')?1:0)+(this.padU||0);
    const fw=this.flyFw(),rt=V3(Math.cos(F.yaw),0,-Math.sin(F.yaw)),sp=clamp(Cam.dist*.9,6,90)*(K.has('shift')||this.run?3.5:1),tv=fw.clone().multiplyScalar(f*sp).addScaledVector(rt,s*sp).add(V3(0,u*sp,0));
    F.v.lerp(tv,1-Math.exp(-dt*8));F.p.addScaledVector(F.v,dt);F.p.set(clamp(F.p.x,(Homes.at?HOMEX[Homes.at].ox:0)-3000,(Homes.at?HOMEX[Homes.at].ox:0)+3000),clamp(F.p.y,-30,900),clamp(F.p.z,-3000,3000));
    const C=G.camera,w=innerWidth,h=innerHeight,k=1-Math.exp(-dt*5.5),ox=UI.inset.r/2,oy=(UI.inset.b-UI.inset.t)/2;Cam.off[0]+=(ox-Cam.off[0])*k;Cam.off[1]+=(oy-Cam.off[1])*k;
    C.position.copy(F.p);C.rotation.order='YXZ';C.rotation.set(F.pitch,F.yaw,0);C.fov+=((this.zt?13:34)-C.fov)*k;C.aspect=w/h;C.near=clamp(Cam.dist*.05,.12,4);C.setViewOffset(w,h,Cam.off[0],Cam.off[1],w,h);C.updateMatrixWorld();
    // what is in the middle of the view sets the focus, for depth of field and shadows
    if(frames%3===0){Ray.setFromCamera(new THREE.Vector2(0,0),C);Ray.far=900;let d=null;const v=Views.get(Cam.plant);if(v){const q=Ray.intersectObject(v.g,true)[0];if(q)d=q.distance}if(d===null)for(const[id,x]of Views.map){if(id===Cam.plant||!x.g.visible)continue;const c=x.center(),r=x.radius()*1.3+8;if(Ray.ray.distanceSqToPoint(c)>r*r)continue;const q=Ray.intersectObject(x.g,true)[0];if(q&&(d===null||q.distance<d))d=q.distance}if(d!==null)F.d=d}
    Cam.dist+=(clamp(F.d,1.5,800)-Cam.dist)*(1-Math.exp(-dt*6));Cam.tg.copy(F.p).addScaledVector(fw,Cam.dist);
    // keep the orbit camera in step, so slow motion and time-lapse start from here
    Cam.yaw=Cam.g.yaw=Math.atan2(-fw.x,-fw.z);Cam.pitch=Cam.g.pitch=Math.asin(clamp(-fw.y,-1,1));Cam.g.dist=Cam.dist;Cam.g.tg=Cam.tg.clone();
    F.turn=Math.max(0,F.turn-dt);Cam.moving=F.v.lengthSq()>1||F.turn>0;if(frames%6===0&&!Lapse.on)this.flyArea();this.areaRing();return true},
  /* every plant has an area around it; fly into another plant's area and you are working on that plant */
  area(p){const v=Views.get(p.id);if(!v||!v.g.visible)return null;const c=v.center();return{c,r:Math.max(16,v.radius()*1.25)}},
  inArea(a,P,k=1){const dy=P.y-a.c.y;return Math.hypot(P.x-a.c.x,P.z-a.c.z)<a.r*k&&dy>-a.r*k-12&&dy<a.r*k+25},
  flyArea(){const P=this.fly.p,cur=Play.plant(),ca=cur&&this.area(cur);if(ca&&this.inArea(ca,P,.85))return;let best=null,bd=1e9;
    for(const p of W.plants){if(p.id===Cam.plant)continue;const a=this.area(p);if(!a||!this.inArea(a,P))continue;const d=Math.hypot(P.x-a.c.x,P.z-a.c.z)+Math.abs(P.y-a.c.y)*.5;if(d<bd){bd=d;best=p}}
    if(!best)return;Cam.plant=best.id;Play.bloom=false;cutWarn=0;UI.tip(null);UI.plant();if(Play.tool==='move')Marks.show(best);Snd.ui();UI.say('Working on '+pname(best)+'.')},
  /* a faint ring shows the area of the plant you are working on */
  areaRing(){let g=this.ring0;const p=this.fly&&!this.on&&Play.plant(),a=p&&this.area(p);if(!a){if(g)g.visible=false;return}
    if(!g){g=this.ring0=new THREE.Mesh(new THREE.RingGeometry(.97,1,72),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.28,depthWrite:false,fog:false,side:THREE.DoubleSide}));g.rotation.x=-PI/2;g.raycast=()=>{};g.renderOrder=5;G.scene.add(g)}
    const s=SPOT[p.spot],v=Views.get(p.id);g.visible=true;g.scale.setScalar(a.r);g.position.set(a.c.x,(s.hook?v.g.position.y:s.y)+.4,a.c.z)},
  /* aiming */
  aimAt(x,y){
    const C=G.camera;this.ax=x;this.ay=y;Ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),C);Ray.far=800;let best=null;
    for(const[id,v]of(Trip.on?Trip.views:Views.map)){if(!v.g.visible||id===this.carry||!v.p||v.p.wild&&!Trip.on)continue;const c=v.center(),r=v.radius()*1.3+10;if(Ray.ray.distanceSqToPoint(c)>r*r)continue;const h=Ray.intersectObject(v.g,true).find(q=>q.object.userData.plant);if(h&&(!best||h.distance<best.distance))best=h}
    const P=best&&(Trip.on?Trip.find(best.object.userData.plant):W.plants.find(q=>q.id===best.object.userData.plant));this.aim=P?{p:P,hit:best,d:best.distance}:null;this.thing=null;
    const L=Trip.on?Trip.clk:Homes.at?Homes.clk:World.clk;if(L&&L.length&&(!this.aim||this.aim.d>60)){const h=Ray.intersectObjects(L.filter(c=>c.o.visible!==false).map(c=>c.o),true)[0];if(h&&h.distance<300&&(!this.aim||h.distance<this.aim.d)){const c=L.find(c=>{let q=h.object;while(q){if(q===c.o)return true;q=q.parent}return false});if(c){this.thing=c;this.thingD=h.distance;if(this.aim&&this.aim.d>h.distance)this.aim=null}}}
    return this.aim;
  },
  inReach(){const a=this.aim;return!!(a&&a.d<=this.reach)},
  canHold(){return(Play.tool==='water'||Play.tool==='mist')&&this.inReach()&&!Trip.on&&!Ladder.carry&&(this.pick(this.aim.p),true)},
  pick(p){const id=p?p.id:0;if(id===Cam.plant)return;Cam.plant=id;Play.bloom=false;cutWarn=0;UI.tip(null);UI.plant()},
  /* a click or a tap */
  use(x,y,touch){
    if(Play.under)return;if(Ladder.carry)return Ladder.put();if(this.carry)return this.putDown();
    if(Play.tool!=='move'&&Net.hit(x,y,touch))return;
    const a=this.aimAt(x,y);
    if(Trip.on)return Trip.use(a,this.thing);
    const th=this.thing,near=th&&this.thingD<this.reach+40;
    if(near&&th.lad)return Play.tool==='move'?Ladder.lift():this.lad?Ladder.down():Ladder.climb();
    if(Play.tool==='move'){if(a&&a.d<=this.reach)return this.lift(a.p);return UI.say(a?'Too far to reach. Walk closer.':'Aim at a pot to pick it up.')}
    if(!a||a.d>this.reach){if(near){Snd.ui();return th.fn?th.fn():UI.sheet(th.a)}UI.tip(null);if(a)return UI.say(SPOT[a.p.spot]&&SPOT[a.p.spot].hook&&!this.lad?'Too high to reach. Press L for the stepladder.':'Too far to reach. Walk closer.');return}
    this.pick(a.p);Play.hit=a.hit;tut('aim');act(a.p,this.assist(a.p,a.hit));
  },
  /* small targets: snap to the nearest open trap or flower on screen */
  assist(p,hit){
    const t=Play.tool,s=SP(p),v=Views.get(p.id);if(!v||!hit)return hit;const o=p.organs.find(x=>x.id===hit.object.userData.organ);let want=null;
    if(t==='feed'||t==='touch'&&s.trap==='snap')want=x=>x.k==='leaf'&&openTrap(p,x);else if(t==='pollinate')want=x=>x.k==='scape'&&x.fl>.5&&x.fade<.6&&!x.dead;else return hit;
    if(o&&want(o))return hit;let b=null,bd=1e9;const C=G.camera;
    for(const x of p.organs){if(!want(x))continue;const q=v.org.get(x.id);if(!q||!q.anch)continue;const a=q.anch,P=v.toWorld(q,a.trap||a.center||[0,0,0]),w=P.clone().project(C);if(w.z>1)continue;const d=Math.hypot((w.x+1)/2*innerWidth-this.ax,(1-w.y)/2*innerHeight-this.ay);if(d<bd){bd=d;b={x,P}}}
    return b&&bd<Math.max(48,innerHeight*.075)?{object:{userData:{organ:b.x.id,plant:p.id}},point:b.P,distance:hit.distance}:hit;
  },
  /* carrying a pot */
  lift(p){if(p.pick)return UI.say('Choose a seedling first.');if(this.lad)Ladder.down(true);this.carry=p.id;this.pick(p);Marks.show(p);Snd.soil();UI.say('Carry it to a white ring and click to set it down. Esc puts it back.')},
  ring(){let b=null,d=Math.max(64,innerHeight*.09);for(const m of Marks.L){const v=m.position.clone().project(G.camera);if(v.z>1)continue;const e=Math.hypot((v.x+1)/2*innerWidth-this.ax,(1-v.y)/2*innerHeight-this.ay);if(e<d&&m.position.distanceTo(G.camera.position)<this.reach+80){d=e;b=m.userData.s}}return b},
  putDown(){const m=this.ring(),p=W.plants.find(q=>q.id===this.carry);if(!p)return this.drop(false);if(!m)return UI.say('Aim at one of the white rings to set it down.');const z=SPOT[p.spot].z;movePlant(p,m);Snd.soil();this.drop(true);Views.sync(0,Play.T);tut('move');
    UI.say(pname(p)+' moved to the '+placeName(m)+(z!==SPOT[m].z?'. It may sulk for a week or two.':'.'))},
  drop(ok){const v=Views.get(this.carry);if(v){v.spot='';v.g.rotation.y=0}this.carry=0;Marks.hide();if(!ok)Snd.soil();UI.plant()},
  /* ---------- a game controller (standard mapping) ---------- */
  padPoll(dt){
    const L=navigator.getGamepads?navigator.getGamepads():null,gp=L&&[...L].find(g=>g&&g.connected&&g.mapping==='standard');if(!gp){if(this.pad){this.pad=null;this.pj={x:0,y:0};this.padU=0}return}
    const P=this.pad||(this.pad={b:[]}),b=gp.buttons.map(x=>x.pressed||x.value>.5),was=P.b,pr=i=>b[i]&&!was[i],rl=i=>!b[i]&&was[i];P.b=b;
    const dz=v=>Math.abs(v)<.16?0:(v-Math.sign(v)*.16)/.84,lx=dz(gp.axes[0]||0),ly=dz(gp.axes[1]||0),rx=dz(gp.axes[2]||0),ry=dz(gp.axes[3]||0);
    if(lx||ly||rx||ry||b.some(Boolean))this.padT=performance.now();
    if(pr(8))return UI.sheet(UI.open==='keys'?null:'keys');if(pr(9)){Play.paused=!Play.paused;UI.clock(true);return}
    if(UI.open){if(pr(1))UI.sheet(null);return}
    this.pj={x:lx,y:ly};const r=2.6*(Play.sens||1)*dt;
    if(!this.on){if(pr(3)||pr(1))return this.walk();if((lx||ly)&&!this.fly&&Cam.plant)this.flyOn();if(this.fly){if(rx||ry){this.flyLook(-rx*Math.abs(rx)*r/.0042,-ry*Math.abs(ry)*r/.0042)}this.padU=(b[0]?1:0)-(b[2]?1:0);if(pr(10))this.run=!this.run}
      this.zt=b[6]?1:(was[6]&&rl(6)?0:this.zt);if(pr(7)){Play.inside=true;Play.px=innerWidth/2;Play.py=innerHeight/2;tap(Play.px,Play.py,false)}return}
    if(rx||ry){this.yaw-=rx*Math.abs(rx)*r*lerp(1,.3,this.zoom);this.pitch=clamp(this.pitch-ry*Math.abs(ry)*r*lerp(1,.3,this.zoom)*(Play.opt.inv?-1:1),-1.45,1.35);this.turn+=Math.abs(rx)+Math.abs(ry);if(this.turn>40)tut('look');this.auto=null}
    if(pr(0))this.space();if(pr(1)){if(Ladder.carry)Ladder.cancel();else if(this.carry)this.drop(false);else if(this.lad)Ladder.down();else UI.tool('look')}
    if(pr(2))this.crouch=!this.crouch;if(pr(3))this.closeAim();if(pr(4))UI.cycle(-1);if(pr(5))UI.cycle(1);if(pr(10))this.run=!this.run;if(pr(12))Ladder.here();
    if(b[6]!==was[6])this.zt=b[6]?1:0;
    const cx=innerWidth/2,cy=innerHeight/2;if(pr(7)){Play.inside=false;this.aimAt(cx,cy);if(this.canHold()){Play.down=true;this.padDown=true}else this.use(cx,cy)}if(rl(7)&&this.padDown){Play.down=false;this.padDown=false}
  },
  /* every frame */
  step(dt,T){
    if(!this.on)return false;
    const K=this.keys,joy=this.joy,pj=this.pj;let f=(K.has('w')||K.has('arrowup')?1:0)-(K.has('s')||K.has('arrowdown')?1:0)-joy.y-pj.y,s=(K.has('d')||K.has('arrowright')?1:0)-(K.has('a')||K.has('arrowleft')?1:0)+joy.x+pj.x;
    const n=Math.hypot(f,s);if(n>1){f/=n;s/=n}if(n>.05)this.auto=null;else if(n<.02)this.run=false;
    if(this.lad&&n>.3&&this.lk>.6)Ladder.down();
    let spd=(this.crouch?SLOW:K.has('shift')||this.run?RUN:WALK)*(this.zoom>.5?.5:1),sy=Math.sin(this.yaw),cy=Math.cos(this.yaw),tx=(-sy*f+cy*s)*spd,tz=(-cy*f-sy*s)*spd;
    const A=this.auto;if(A){const w=A.way[0],dx=w[0]-this.x,dz=w[1]-this.z,d=Math.hypot(dx,dz),last=A.way.length===1,v=Math.min(300,d*4+(last?0:140));if(d<(last?2:14)){if(!last)A.way.shift();tx=tz=0}else{tx=dx/d*v;tz=dz/d*v}
      if(last){if(d<2.5&&A.ladder){A.ladder=false;Ladder.bring(this.x,this.z,Math.atan2(-(A.c.x-this.x),-(A.c.z-this.z)))}this.crouch=A.crouch&&!this.lad;const e=V3(this.x,this.eyeH(),this.z),q=A.c.clone().sub(e),yw=Math.atan2(-q.x,-q.z),pt=Math.atan2(q.y,Math.hypot(q.x,q.z)),k=1-Math.exp(-dt*5);this.yaw+=angd(this.yaw,yw)*k;this.pitch+=(pt-this.pitch)*k;if(d<2.5&&(!this.lad||this.lk>.97)&&Math.abs(angd(this.yaw,yw))<.01&&Math.abs(pt-this.pitch)<.01)this.auto=null}
      else{const yw=Math.atan2(-dx,-dz);this.yaw+=angd(this.yaw,yw)*(1-Math.exp(-dt*6));this.pitch+=(-.25-this.pitch)*(1-Math.exp(-dt*4))}}
    if(this.lad){const st=Ladder.stand(),k=1-Math.exp(-dt*9);this.x+=(st.x-this.x)*k;this.z+=(st.z-this.z)*k;this.v.x=this.v.z=0;if(this.ladT>0){this.ladT-=dt;const L=this.ladLook,k=1-Math.exp(-dt*6);if(L){const q=L.clone().sub(V3(this.x,this.eyeH(),this.z));this.yaw+=angd(this.yaw,Math.atan2(-q.x,-q.z))*k;this.pitch+=(Math.atan2(q.y,Math.hypot(q.x,q.z))-this.pitch)*k}else{this.yaw+=angd(this.yaw,Ladder.yaw)*k;this.pitch+=(Math.min(this.pitch,-.35)-this.pitch)*k}}}
    else{const a=1-Math.exp(-dt*(n>.05||A?10:13));this.v.x+=(tx-this.v.x)*a;this.v.z+=(tz-this.v.z)*a;this.x+=this.v.x*dt;this.z+=this.v.z*dt;this.collide()}
    this.level(dt);this.lk+=((this.lad?1:0)-this.lk)*(1-Math.exp(-dt*6));if(!this.lad&&this.lk<.002)this.lk=0;
    if(this.jv||this.jy>0){this.jv-=980*dt;this.jy=Math.max(0,this.jy+this.jv*dt);if(this.jy===0){if(this.jv<-150)Snd.foot(1.3);this.jv=0}}
    const sp=Math.hypot(this.v.x,this.v.z);this.walked+=sp*dt;if(this.walked>300)tut('walk');
    const ph0=this.ph;this.ph+=sp*dt*.034;if(Math.floor(ph0/PI)!==Math.floor(this.ph/PI)&&sp>40&&this.jy===0)Snd.foot(this.crouch?.5:sp>260?1.25:1);
    this.cr+=((this.crouch&&!this.lad?1:0)-this.cr)*(1-Math.exp(-dt*8));this.zoom+=(this.zt-this.zoom)*(1-Math.exp(-dt*9));
    const bob=Play.opt.bob===false?0:Math.sin(this.ph*2)*.6*Math.min(1,sp/150)*(this.jy>0?0:1),eye=this.eyeH()+bob;
    // slow motion: turn towards the catch and narrow the view, then hand the view back
    const ci=Cine.on&&Cine.on.p;this.cz+=((ci?1:0)-this.cz)*(1-Math.exp(-dt*(ci?7:4)));let yw=this.yaw,pi=this.pitch,fov=lerp(this.fovB(),20,this.zoom);
    if(ci){const v=Views.get(ci.id),q=v&&v.org.get(Cine.on.o.id);if(q&&q.anch){const P=v.toWorld(q,q.anch.trap||q.anch.center),e=V3(this.x,eye,this.z),d=P.clone().sub(e);this.cp={yaw:Math.atan2(-d.x,-d.z),pitch:Math.atan2(d.y,Math.hypot(d.x,d.z)),fov:clamp(2*Math.atan((q.anch.r||3)*2.4/d.length())/DEG,11,34)}}}
    if(this.cp&&this.cz>.001){yw=this.yaw+angd(this.yaw,this.cp.yaw)*this.cz;pi=lerp(this.pitch,this.cp.pitch,this.cz);fov=lerp(fov,Math.min(fov,this.cp.fov),this.cz)}
    const C=G.camera,w=innerWidth,h=innerHeight;C.fov=fov;C.position.set(this.x,eye,this.z);C.rotation.order='YXZ';C.rotation.set(pi,yw,0);
    if(this.blend){const b=this.blend;b.t+=dt/.45;const k=smooth(0,1,b.t);C.updateMatrixWorld();const q=C.quaternion.clone();C.position.lerpVectors(b.p,C.position.clone(),k);C.quaternion.slerpQuaternions(b.q,q,k);C.fov=lerp(b.f,fov,k);if(b.t>=1)this.blend=null}
    C.aspect=w/h;C.near=2;C.setViewOffset(w,h,0,0,w,h);C.updateMatrixWorld();
    // what you are looking at
    const ctr=this.lock||!Play.inside||this.touch&&!Play.down||performance.now()-this.padT<4000,ax=ctr?w/2:Play.px,ay=ctr?h/2:Play.py;
    if(frames%2===0||Play.down||this.blend)this.aimAt(ax,ay);
    const fw=V3(0,0,-1).applyQuaternion(C.quaternion),a2=this.aim,tg=a2&&a2.d<this.reach*1.6?a2.hit.point:C.position.clone().addScaledVector(fw,110);
    this.fd+=(C.position.distanceTo(tg)-this.fd)*(1-Math.exp(-dt*6));Cam.tg.copy(tg);Cam.dist=C.position.distanceTo(tg);Cam.g.dist=999;const tr=Math.abs(this.yaw-(this.ly||0))+Math.abs(this.pitch-(this.lp||0));this.ly=this.yaw;this.lp=this.pitch;Cam.moving=sp>8||!!this.blend||tr>.0004||this.cz>.01||Math.abs(this.lk-(this.lad?1:0))>.01||this.jy>0;
    if(!Trip.on){if(this.inReach()&&!this.carry&&!Play.down)this.pick(a2.p);else if(Cam.plant&&!this.carry&&!this.auto&&!Lapse.on){const p=Play.plant();if(!p)this.pick(null);else{const s=SPOT[p.spot],dx=s.x-this.x,dz=s.zz-this.z,d=Math.hypot(dx,dz),f=(-Math.sin(this.yaw)*dx-Math.cos(this.yaw)*dz)/Math.max(1,d);this.away=d>230||f<.35&&d>60?(this.away||0)+dt:0;if(this.away>.6)this.pick(null)}}
      if(Play.down&&!this.inReach())this.lost=(this.lost||0)+dt;else this.lost=0;if(this.lost>.35)Play.down=false;
      const zn=Trip.on?'cold':this.zoneAt();if(zn!==Cam.zone)Cam.zone=zn}
    Play.hit=this.inReach()&&a2.p.id===Cam.plant?a2.hit:null;
    // a pot you are carrying floats in front of you
    if(this.carry){Marks.follow();const v=Views.get(this.carry);if(v){const r=V3(1,0,0).applyQuaternion(C.quaternion);fw.y=0;fw.normalize();v.g.position.copy(C.position).addScaledVector(fw,44).addScaledVector(r,6).add(V3(0,v.spotO.hook?-30:-40,0));v.g.rotation.y=Math.sin(T*1.3)*.04}}
    this.hud();return true;
  },
  /* the cross in the middle and the words under it */
  hud(force){
    const e=$('aim');if(!e)return;const on=this.on&&!UI.open&&!(Lapse.on&&!Lapse.on.skip),free=!this.lock&&!this.touch&&performance.now()-this.padT>4000;e.hidden=!on;
    if(on){const x=free&&Play.inside?Play.px:innerWidth/2,y=free&&Play.inside?Play.py:innerHeight/2;if(x!==this.hx||y!==this.hy){this.hx=x;this.hy=y;e.style.left=x+'px';e.style.top=y+'px'}}
    const a=this.aim,inR=this.inReach(),tc=this.touch?'Tap':'Click';let t='',c=inR||!!(this.thing&&this.thingD<this.reach+40);
    if(Ladder.carry){const ok=Ladder.spot();t='<b>Stepladder</b>'+(ok?tc+' to stand it here':'No room for it here');c=!!ok}
    else if(this.carry){const p=W.plants.find(q=>q.id===this.carry);t='<b>'+esc(p?pname(p):'')+'</b>'+(this.ring()?tc+' to set it down here':'Find a white ring');c=!!this.ring()}
    else if(Trip.on)t=Trip.label(a,inR,this.thing);
    else if(inR)t='<b>'+esc(pname(a.p))+'</b>'+(this.touch?VERB[Play.tool].replace(/^Click/,'Tap').replace(' · E to look closely',''):VERB[Play.tool]);
    else if(this.thing&&this.thingD<this.reach+40)t='<b>'+this.thing.n+'</b>'+this.thing.h;else if(a&&a.d<600)t='<b>'+esc(pname(a.p))+'</b>'+(SPOT[a.p.spot]&&SPOT[a.p.spot].hook&&!this.lad&&a.d<this.reach+120?'Up high · press L for the stepladder':'Walk closer');
    if(t!==this.ht||force){this.ht=t;$('aimL').innerHTML=t}if(c!==this.hc){this.hc=c;e.classList.toggle('on',c)}
    const flyH=!this.on&&Cam.plant&&!UI.open&&!Lapse.on&&!Play.under&&performance.now()-(this.flyHint||0)<7000&&!this.fly;
    const hint=(this.on&&!this.lock&&!this.touch&&performance.now()-this.padT>4000||flyH)&&!UI.open&&!(Lapse.on&&!Lapse.on.skip);{const hs=$('hint').style,l=flyH?Math.round((innerWidth-UI.inset.r)/2)+'px':'';if(hs.left!==l)hs.left=l}if(hint){const t=flyH?(this.touch?'Drag to look · stick flies · pinch moves in':'Free camera · hold right button to look · W A S D fly · Space up · C down · E stands up'):this.canLock&&!Play.nolock?'Click the view to look around':'Drag to look around · W A S D to walk';if(t!==this.htx){this.htx=t;$('hint').textContent=t}}$('hint').hidden=!hint;
    const j=$('joy');if(j){const tj=!((this.on||Cam.plant&&!Play.under)&&this.touch&&!UI.open);if(j.hidden!==tj)j.hidden=tj;const fb=$('fpb'),tf=!(this.touch&&!UI.open);if(fb.hidden!==tf)fb.hidden=tf}
  }
};
const angd=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
Cam.focus=function(p){if(FP.on)return FP.face(p);FP.fly=null;return FOCUS.call(this,p)};
Cam.zoneView=function(z){if(z)this.zone=z;if(!FP.on)FP.walk();if(FP.carry)FP.drop(false);this.plant=0;UI.plant()};
if(!Snd.foot)Snd.foot=function(k=1){if(Play.opt.steps===false)return;this.hit(150+Math.random()*70,1.1,.07,.085*k,'lowpass');this.hit(900+Math.random()*700,.9,.035,.03*k,'bandpass',.004)};

/* ---------- the stepladder: aluminium, three treads and a top cap; you stand on the third tread ---------- */
const Ladder={x:60,z:212,yaw:PI,carry:false,g:null,
  init(){const d=W.lad||{x:60,z:212,yaw:PI};this.x=d.x;this.z=d.z;this.yaw=d.yaw;this.carry=false;if(!this.g)this.build();this.g.visible=true;this.sync();
    if(!World.clk.includes(this.clk))World.clk.push(this.clk)},
  clk:{o:null,n:'Stepladder',lad:1,get h(){return FP.lad?'Space or any walking key to climb down':Play.tool==='move'?'Click to carry it':'Click or press Space to climb · Move (9) carries it'}},
  build(){const g=this.g=new THREE.Group(),B=new Beams(1/40),al=new THREE.MeshStandardMaterial({color:0xbfc4c9,metalness:.7,roughness:.36}),T=LAD.top-4,fz=y=>30-25*y/T,bz=y=>-27+22*y/T;
    for(const s of[-1,1]){B.add([s*22,0,30],[s*18,T,5],2.4,6.5);B.add([s*21,0,-27],[s*18,T,-5],2.2,4.6)}
    for(const y of[26,52,78]){const z=fz(y)-2,w=22-4*y/T;B.add([-w,y,z],[w,y,z],9,2.2)}
    for(const y of[30,62])B.add([-20+2*y/T,y,bz(y)],[20-2*y/T,y,bz(y)],1.6,1.6);
    for(const s of[-1,1])B.add([s*21,46,fz(46)],[s*20,46,bz(46)],1.2,2.6);
    const m=new THREE.Mesh(B.build(),al),cap=new THREE.Mesh(new THREE.BoxGeometry(42,5,17),new THREE.MeshStandardMaterial({color:0xd0521d,roughness:.55}));cap.position.set(0,LAD.top-2.5,0);
    const ft=new THREE.MeshStandardMaterial({color:0x202020,roughness:.9});for(const[x,z]of[[-22,30],[22,30],[-21,-27],[21,-27]]){const q=new THREE.Mesh(new THREE.BoxGeometry(5,2.4,8),ft);q.position.set(x,1.2,z);g.add(q)}
    g.add(m,cap);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});G.scene.add(g);this.clk.o=g},
  ground(x,z){return x>GH.x1&&Farm.where(x,z)==='yard'?-5.6:0},
  sync(){if(this.carry)return;this.g.position.set(this.x,this.ground(this.x,this.z),this.z);this.g.rotation.set(0,this.yaw,0);W.lad={x:+this.x.toFixed(1),z:+this.z.toFixed(1),yaw:+this.yaw.toFixed(3)};G.shadowDirty=2},
  /* where you stand when you are on it */
  stand(){return{x:this.x+Math.sin(this.yaw)*13,z:this.z+Math.cos(this.yaw)*13}},
  box(){return this.carry||FP.lad||FP.auto||Trip.on||Homes.at?null:[this.x-22,this.x+22,this.z-22,this.z+22]},
  climb(){if(Trip.on||Homes.at)return;if(this.carry)return;const st=this.stand();if(Math.hypot(st.x-FP.x,st.z-FP.z)>170)return UI.say('Walk closer to the stepladder.');if(FP.carry)FP.drop(false);FP.ladLook=FP.inReach()?FP.aim.hit.point.clone():null;FP.lad=1;FP.ladT=.7;FP.crouch=false;FP.jy=FP.jv=0;FP.auto=null;Snd.foot(1.1);setTimeout(()=>Snd.foot(1),260);tut('ladder')},
  down(quiet){if(!FP.lad)return;FP.lad=null;const d=58,x=this.x+Math.sin(this.yaw)*d,z=this.z+Math.cos(this.yaw)*d;FP.x=x;FP.z=z;FP.v={x:0,z:0};FP.collide();if(!quiet){Snd.foot(1.2)}},
  lift(){if(FP.lad)return;if(FP.carry)FP.drop(false);this.carry=true;Snd.soil();UI.say('Carry it under a hanging basket and click to stand it there. Esc puts it back.')},
  /* the place in front of you, pushed clear of benches and walls; null if there is no room */
  spot(){const d=60,x0=FP.x-Math.sin(FP.yaw)*d,z0=FP.z-Math.cos(FP.yaw)*d;let x=x0,z=z0;const r=20;
    for(let n=0;n<3;n++)for(const[a,b,c,e]of FP.BOX){const cx=clamp(x,a,b),cz=clamp(z,c,e),dx=x-cx,dz=z-cz,q=Math.hypot(dx,dz);if(q>=r)continue;if(q>1e-6){x=cx+dx/q*r;z=cz+dz/q*r}else return null}
    for(const[a,b,c,e]of FP.BOX)if(x>a-r+1&&x<b+r-1&&z>c-r+1&&z<e+r-1)return null;
    return Math.hypot(x-x0,z-z0)<45?{x,z}:null},
  put(){const s=this.spot();if(!s)return UI.say('No room for the stepladder there.');this.carry=false;this.x=s.x;this.z=s.z;this.yaw=FP.yaw;this.sync();Snd.soil();UI.say('Space, or a click on it, climbs up.')},
  cancel(){this.carry=false;this.sync()},
  /* stand the ladder where you are now and climb it: L, the ladder button, and "Show me" for hanging baskets */
  bring(x,z,yaw){const far=Math.hypot(this.x-x,this.z-z)>160;this.carry=false;this.yaw=yaw;this.x=x-Math.sin(yaw)*13;this.z=z-Math.cos(yaw)*13;this.sync();if(far)UI.say('You fetch the stepladder.');FP.ladLook=FP.auto?null:FP.aim&&FP.aim.d<FP.reach+120?FP.aim.hit.point.clone():null;FP.lad=1;FP.ladT=.7;FP.crouch=false;FP.jy=FP.jv=0;tut('ladder')},
  here(){if(Trip.on)return UI.say('The stepladder is at home.');if(Homes.at)return UI.say('The stepladder is in the greenhouse. You can reach everything here without it.');if(!FP.on)FP.walk();if(FP.lad)return this.down();if(this.carry)return this.put();if(FP.carry)FP.drop(false);
    const st=this.stand();if(Math.hypot(st.x-FP.x,st.z-FP.z)<90)return this.climb();
    // stand it right in front of where you are, facing the way you look
    const x=FP.x-Math.sin(FP.yaw)*6,z=FP.z-Math.cos(FP.yaw)*6;this.bring(x,z,FP.yaw)},
  step(){if(!this.carry||!this.g)return;const C=G.camera,fw=V3(0,0,-1).applyQuaternion(C.quaternion);fw.y=0;fw.normalize();const r=V3(-fw.z,0,fw.x);
    this.g.position.copy(C.position).addScaledVector(fw,46).addScaledVector(r,34);this.g.position.y=C.position.y-118;this.g.rotation.set(0,FP.yaw+PI/2,.08)}
};

/* ---------- every control, and the options that go with first person ---------- */
SHEETS.keys=function(){const o=Play.opt,row=(a,b)=>`<tr><th>${a}</th><td>${b}</td></tr>`;
  return['Controls',`<div class="seg">${[['kb','Keyboard and mouse'],['pad','Controller'],['tch','Touch']].map(([k,n])=>`<button data-a="kseg" data-v="${k}" aria-pressed="${(UI.kseg||'kb')===k}">${n}</button>`).join('')}</div>`+
  ({kb:`<table class="keys">${row('Look','Mouse. Click the view first; Esc gives the pointer back')+row('Walk','W A S D or the arrow keys')+row('Run','Hold Shift')+row('Jump','Space')+row('Crouch','C. It stays down until you press C again')+row('Tools','1 to 9, or the mouse wheel')+row('Use a tool','Click. Hold to water or mist')+row('Zoom','Hold the right button, or Z')+row('Stepladder','L brings it and climbs it. Space or a walking key gets down. Move (9) carries it')+row('Free the mouse','E while looking at no plant. Click the view to lock it again')+row('Look closely','E at a plant. The free camera: hold the right button and move the mouse to look (the cursor stays put), W A S D fly, Space up, C down, Shift faster, wheel moves in, E stands you up')+row('Next plant','Arrow keys, while looking closely')+row('Pause','P')+row('Speed','[ and ]')+row('Back','Esc')+row('This list','H')}</table>`,
    pad:`<table class="keys">${row('Left stick','Walk; flies the free camera when you look closely')+row('Right stick','Look')+row('Right trigger','Use a tool. Hold to water or mist')+row('Left trigger','Zoom')+row('A','Jump, or climb onto and off the stepladder. Up, in the free camera')+row('B','Back: put things down, climb down, put tools away')+row('X','Crouch. Down, in the free camera')+row('Y','Look closely, and stand up again')+row('Bumpers','Change tool')+row('Left stick click','Run')+row('D-pad up','Bring the stepladder')+row('Menu','Pause')+row('View','This list')}</table>`,
    tch:`<table class="keys">${row('Walk','The stick at the bottom left')+row('Look','Drag anywhere')+row('Use','Tap a plant. Hold to water or mist')+row('Look closely','The eye button. Drag to look, the stick flies, pinch to move in')+row('Stepladder','The ladder button')+row('Crouch','C button: tap to crouch, tap again to stand')}</table>`})[UI.kseg||'kb']+
  `<h3>Options</h3><label class="sl"><span>Field of view</span><output>${FP.fovB()}°</output><input type="range" id="kfov" min="55" max="95" step="1" value="${FP.fovB()}"></label><label class="sl"><span>Look speed</span><input type="range" id="ksens" min="30" max="250" value="${Math.round((Play.sens||1)*100)}"></label>`+
  `<label class="ck"><input type="checkbox" id="kinv" ${o.inv?'checked':''}> Invert looking up and down</label><label class="ck"><input type="checkbox" id="kbob" ${o.bob===false?'':'checked'}> Head bob while walking</label><label class="ck"><input type="checkbox" id="kstep" ${o.steps===false?'':'checked'}> Footsteps</label>`]};
Object.assign(UI.A,{kseg(v){UI.kseg=v;UI.sheet('keys')},ladder(){Ladder.here()}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='kfov'){Play.opt.fov=+t.value;const o=t.parentNode.querySelector('output');if(o)o.textContent=t.value+'°'}else if(t.id==='ksens')Play.sens=+t.value/100});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='kinv')Play.opt.inv=t.checked;else if(t.id==='kbob')Play.opt.bob=t.checked;else if(t.id==='kstep')Play.opt.steps=t.checked;else return;Save.write()});

/* ---------- Move to…: send the plant to any room straight from its tag, standing or close up ---------- */
const AREAS=[['c','Cold house'],['u','Upstairs gallery'],['w','Warm house'],['h','Hanging baskets'],['k','Cool cabinet'],['gb','Bog garden'],['gh','Highland house'],['ghh','Highland house baskets'],['gt','Growing tunnel'],['gu','Second tunnel']];
const placeName=id=>{const s=SPOT[id],a=s&&AREAS.find(x=>x[0]===areaOf(s));return a?a[1].toLowerCase():s?ZNAME[s.z].toLowerCase():''};
const areaOf=s=>s.ar?s.ar:s.wg?'x'+s.wg+(s.hook?'h':''):s.id.startsWith('g')?(s.id.startsWith('gh')&&s.hook?'ghh':s.id.slice(0,2)):s.id[0];
const bestZone=p=>{const s=SP(p);return['heliamphora','cephalotus','darlingtonia'].includes(p.sp)?'cabinet':s.place==='hook'?'warm':s.dorm==='cold'?'cold':'warm'};
SHEETS.moveto=function(){const p=Play.plant();if(!p)return['Move','<p>Choose a plant first.</p>'];const here=areaOf(SPOT[p.spot]),best=bestZone(p);
  const rows=AREAS.map(([a,n])=>{const L=Homes.all().filter(s=>areaOf(s)===a);if(!L.length)return'';const free=L.filter(s=>s.id!==p.spot&&fits(p.sp,s)&&!plantAt(s.id)).length,ok=L.some(s=>fits(p.sp,s)),z=L[0].z,E=zoneEnv(z);
    return`<li><div><b>${n}${a===here?'<span class="tag">it is here</span>':(z===best||Homes.suits(z,p))&&ok?'<span class="tag ok">suits it</span>':''}</b><small>Now ${deg(E.T)}, ${Math.round(E.rh)}% humidity · ${ok?free+(free===1?' free place':' free places'):'not for this plant'}</small></div><button data-a="mvto" data-v="${a}" ${free&&ok?'':'disabled'}>Move here</button></li>`}).join('');
  return['Move '+esc(pname(p)),`<p>Or pick it up with the Move tool (9) and carry it to a white ring.</p><ul class="rows mv">${rows}</ul>`]};
Object.assign(UI.A,{mvto(a){const p=Play.plant();if(!p)return;const n=(AREAS.find(x=>x[0]===a)||[])[1]||'',s=SPOTS.find(x=>areaOf(x)===a&&x.id!==p.spot&&fits(p.sp,x)&&!plantAt(x.id));if(!s)return UI.say('No room there.');
  if(FP.carry===p.id)FP.drop(true);const z=SPOT[p.spot].z;movePlant(p,s.id);Snd.soil();UI.sheet(null);Marks.hide();if(Play.tool==='move')UI.tool('look');Views.sync(0,Play.T);if(!FP.on)Cam.focus(p);else UI.plant();tut('move');
  UI.say(pname(p)+' moved to the '+n.toLowerCase()+(z!==s.z?'. It may sulk for a week or two.':'.'))}});
