/* Bogkeeper online (website and Windows app only): accounts, saves kept online, visits to other players' greenhouses with
   everyone there shown live, quick chat, and gifts of plants and seeds. Runs on Supabase; the claude.ai copy never loads it. */
(function(){'use strict';
const SB_URL='https://vkflxtilvmwqjetxymkq.supabase.co',SB_KEY='sb_publishable_EvfDaFyLesHqk8pXKkxvTg_I9n4zYcP',
  LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/dist/umd/supabase.js';
const COLORS=['#3a7d44','#b5412c','#2f6db5','#8a4fb3','#c08a1e','#1f8a8a','#c2457a','#5d6b2f'];
const PHRASES=['Hi!','Nice plants!','Wow, look at this one','Want to trade?','I sent you a gift','Thanks!','How do you grow this?','Follow me','Bye!'],EMO=['👍','😮','🌱','❤️','😂'];
const esc2=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const when=t=>{const d=(Date.now()-new Date(t).getTime())/6e4;return d<1.5?'just now':d<90?Math.round(d)+' min ago':d<36*60?Math.round(d/60)+' h ago':Math.round(d/1440)+' days ago'};
const alive=w=>(w.plants||[]).filter(p=>p.h>0&&p.spot!=='gone').length;
/* anything that came from another player: no markup can ride along in a name */
const clean=v=>typeof v==='string'?v.replace(/[<>]/g,''):Array.isArray(v)?v.map(clean):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,clean(x)])):v;
const okPlant=p=>p&&SPECIES[p.sp]&&SOILS[p.soil]&&POTS[p.pot]&&Array.isArray(p.organs)&&p.organs.length<600;

const O=window.Online={sb:null,user:null,prof:null,state:'off',form:{mode:'in',name:'',email:''},err:'',busy:false,
  visiting:null,home:null,pending:null,dirty:false,lastUp:0,lastSnap:0,list:[],found:[],gifts:[],chat:[],online:[],give:null,
  can(){return!!(this.user&&this.prof&&!this.visiting)},

  /* ---------- start up ---------- */
  load(){if(this.sb||this.state==='loading')return;this.state='loading';const s=document.createElement('script');s.src=LIB;s.async=true;
    s.onload=()=>{try{this.sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'bogkeeper-auth'}});this.state='ready';this.boot()}catch(e){this.state='off';console.error(e)}};
    s.onerror=()=>{this.state='off'};document.head.appendChild(s)},
  /* the auth library calls back while it holds a lock: do the work a moment later */
  boot(){this.sb.auth.onAuthStateChange((ev,ses)=>{const u=ses&&ses.user;if(ev==='SIGNED_OUT'||!u){if(this.user)this.out();this.refresh();return}
    if(!this.user||this.user.id!==u.id){this.user=u;setTimeout(()=>this.signedIn(),0)}})},
  async signedIn(){const uid=this.user&&this.user.id;if(!uid)return;
    const{data,error}=await this.sb.from('profiles').select('name,color').eq('id',uid).maybeSingle();if(error)return this.fail('Couldn’t reach the server: '+error.message);if(data)this.prof=data;
    if(!this.prof){this.refresh();return}await this.connect()},
  /* once per sign-in, however many times the library says so */
  async connect(){const uid=this.user.id;if(this.conn===uid)return;this.conn=uid;this.joinLobby();this.joinGh(uid);this.watchGifts();await this.syncSave();this.inbox();if(this.greet){this.greet=0;UI.say('Signed in as '+this.prof.name+'.')}this.refresh()},
  out(){for(const c of[this.lobby,this.gh,this.gw])if(c)this.sb.removeChannel(c);this.lobby=this.gh=this.gw=null;this.user=null;this.prof=null;this.conn=null;this.pending=null;this.online=[];this.list=[];this.gifts=[];Av.clear();this.refresh()},
  refresh(){if(UI.open&&/^on/.test(UI.open))UI.sheet(UI.open);this.btn()},

  /* ---------- accounts ---------- */
  read(){const v=id=>{const e=document.getElementById(id);return e?e.value.trim():''};this.form.name=v('onname')||this.form.name;this.form.email=v('onmail')||this.form.email;return{name:v('onname'),email:v('onmail'),pw:(document.getElementById('onpw')||{}).value||''}},
  okName(n){return/^[A-Za-z0-9 _.\-]{2,20}$/.test(n)&&/[A-Za-z0-9]/.test(n)},
  async signUp(){const f=this.read();if(this.user&&!this.prof)return this.setName();if(!this.okName(f.name))return this.fail('Pick a player name of 2 to 20 letters or numbers.');if(!/^\S+@\S+\.\S+$/.test(f.email))return this.fail('That email address doesn’t look right.');if(f.pw.length<6)return this.fail('Use a password of at least 6 characters.');
    this.busy=true;this.refresh();const{data,error}=await this.sb.auth.signUp({email:f.email,password:f.pw});this.busy=false;if(error)return this.fail(error.message);
    if(!data.session)return this.fail('Account made, but Supabase wants the email confirmed first. Check your inbox, then sign in.');this.user=data.user;await this.makeProfile(f.name)},
  async makeProfile(n){const c=pick(COLORS),{error}=await this.sb.from('profiles').insert({id:this.user.id,name:n,color:c});if(error)return this.fail(error.code==='23505'?'Someone already has that name. Try another.':error.code==='42501'||/permission denied/i.test(error.message||'')?'Your name is fine, but the server isn’t finished being set up: its owner still has to give players permission to save (the second setup step in Supabase). Try again once that’s done.':error.message);
    this.err='';this.prof={name:n,color:c};await this.connect();UI.say('Welcome, '+n+'. Your greenhouse is now saved online.')},
  async setName(){const f=this.read();if(!this.okName(f.name))return this.fail('Pick a player name of 2 to 20 letters or numbers.');await this.makeProfile(f.name)},
  async signIn(){const f=this.read();if(!f.email||!f.pw)return this.fail('Type your email and password.');this.busy=true;this.greet=1;this.refresh();const{error}=await this.sb.auth.signInWithPassword({email:f.email,password:f.pw});this.busy=false;
    if(error){this.greet=0;return this.fail(error.message==='Invalid login credentials'?'Wrong email or password.':error.message)}this.err='';this.refresh()},
  async signOut(){if(this.visiting)this.goHome();await this.up(true);await this.sb.auth.signOut();this.out();UI.say('Signed out. The game still saves on this computer.')},
  fail(m){this.err=m;this.busy=false;this.refresh();return false},

  /* ---------- saves kept online ---------- */
  wid(){if(!W.wid)W.wid=Math.random().toString(36).slice(2)+Date.now().toString(36);return W.wid},
  async syncSave(){this.wid();const{data,error}=await this.sb.from('saves').select('data,updated_at').eq('user_id',this.user.id).maybeSingle();if(error)return;
    const r=data&&data.data;if(!r||!r.w){await this.up(true);return}
    if(r.w.wid===W.wid){if((r.w.t||0)>W.t+.01)this.apply(JSON.stringify(r),'Loaded your newer save from online.');else await this.up(true);return}
    /* two different greenhouses: ask, and save nothing online until they choose */
    this.pending={r,at:data.updated_at};UI.say('You have a different greenhouse saved online. Open Online to choose which to keep.','warn');this.refresh()},
  async keepLocal(){this.pending=null;await this.up(true);this.refresh();UI.say('This greenhouse is now the one saved online.')},
  useOnline(){const r=this.pending&&this.pending.r;this.pending=null;if(r)this.apply(JSON.stringify(r),'Loaded your greenhouse from online.')},
  apply(t,msg){const d=Save.read(t);for(const v of Views.map.values())v.dispose();Views.map.clear();for(const k in Photo.C)if(k[0]==='x')delete Photo.C[k];setUnder(false);Farm.sync();
    quality(Play.quality==='auto'?'high':Play.quality);if(d.q==='auto')Play.quality='auto';Views.hurry=true;Views.sync(.001,0);Views.hurry=false;UI.sheet(null);FP.place(d.fp||null);UI.all();if(msg)UI.say(msg);return d},
  async up(force){if(!this.user||!this.prof||this.pending||this.visiting)return;if(!force&&!this.dirty)return;this.dirty=false;this.lastUp=Date.now();this.wid();
    const d=JSON.parse(Save.pack());await this.sb.from('saves').upsert({user_id:this.user.id,data:d,updated_at:new Date().toISOString()});
    if(force||Date.now()-this.lastSnap>18e4)await this.snap()},
  async snap(){this.lastSnap=Date.now();const w={...W,log:[],mail:[]};
    await this.sb.from('greenhouses').upsert({user_id:this.user.id,name:this.prof.name,snapshot:{w,at:Date.now()},plants:alive(W),open:W.shareGh!==false,updated_at:new Date().toISOString()})},
  /* the last save as the page closes, if it is small enough to go */
  beacon(){if(!this.user||!this.prof||this.pending||this.visiting||!this.dirty)return;try{const s=this.sb.auth&&JSON.parse(localStorage.getItem('bogkeeper-auth')||'null'),tok=s&&(s.access_token||(s.currentSession&&s.currentSession.access_token));if(!tok)return;
    const body=JSON.stringify({user_id:this.user.id,data:JSON.parse(Save.pack()),updated_at:new Date().toISOString()});if(body.length>63000)return;
    fetch(SB_URL+'/rest/v1/saves',{method:'POST',keepalive:true,headers:{apikey:SB_KEY,Authorization:'Bearer '+tok,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates'},body})}catch(e){}},

  /* ---------- visiting ---------- */
  async findGh(q){let r=this.sb.from('greenhouses').select('user_id,name,plants,updated_at').eq('open',true).neq('user_id',this.user.id).order('updated_at',{ascending:false}).limit(40);if(q)r=r.ilike('name','%'+q.replace(/[%_]/g,'')+'%');
    const{data}=await r;this.list=data||[];this.refresh()},
  async visit(uid){if(Trip.on)return UI.say('Come home from your trip first.');if(this.visiting&&this.visiting.uid===uid)return;
    const{data,error}=await this.sb.from('greenhouses').select('name,snapshot').eq('user_id',uid).maybeSingle();if(error||!data||!data.snapshot||!data.snapshot.w)return UI.say('That greenhouse can’t be visited right now.');
    if(!this.visiting){await this.up(true);this.home=Save.pack();this.homePaused=Play.paused}
    const w=clean(data.snapshot.w);w.noGuide=1;w.sandbox=0;w.plants=(w.plants||[]).filter(okPlant);
    const s={w,o:{...Play.opt},lamp:Play.lamp,guard:Play.guard,slowmo:Play.slowmo!==false,q:Play.quality,vol:Snd.vol,sens:Play.sens||1,away:false};
    const was=this.visiting;this.visiting={uid,name:clean(data.name)};try{this.apply(JSON.stringify(s))}catch(e){console.error(e);this.visiting=was;if(!was){const h=this.home;this.home=null;this.apply(h)}return UI.say('That greenhouse couldn’t be opened.','warn')}
    Play.paused=true;UI.clock(true);this.joinGh(uid);this.track();this.banner();UI.say('You are visiting '+this.visiting.name+'’s greenhouse. Look around: nothing you do here is kept.')},
  goHome(){if(!this.visiting)return;const h=this.home;this.visiting=null;this.home=null;Av.clear();const d=this.apply(h,'Back in your own greenhouse.');Play.paused=!!this.homePaused;Save.catchUp(d.at);UI.clock(true);this.joinGh(this.user&&this.user.id);this.track();this.banner()},
  banner(){let b=document.getElementById('onvisit');if(!this.visiting){if(b)b.remove();return}if(!b){b=document.createElement('div');b.id='onvisit';document.body.appendChild(b)}
    b.innerHTML=`<span>Visiting <b>${esc2(this.visiting.name)}</b>’s greenhouse</span><button data-a="onsay">Say something</button><button class="go" data-a="onhome">Go home</button>`},

  /* ---------- live: who is online, who is in this greenhouse ---------- */
  me(){return{uid:this.user.id,name:this.prof.name,color:this.prof.color}},
  joinLobby(){if(this.lobby)return;const c=this.lobby=this.sb.channel('lobby',{config:{presence:{key:this.user.id}}});
    c.on('presence',{event:'sync'},()=>{const st=c.presenceState();this.online=Object.values(st).map(a=>a[0]).filter(x=>x&&x.uid!==this.user.id);if(UI.open==='online')this.refresh()});
    c.subscribe(s=>{if(s==='SUBSCRIBED')this.track()})},
  track(){if(this.lobby)this.lobby.track({...this.me(),at:this.visiting?this.visiting.uid:'home',open:W.shareGh!==false&&!this.visiting})},
  joinGh(owner){if(this.gh){this.sb.removeChannel(this.gh);this.gh=null}Av.clear();if(!owner||!this.user)return;const c=this.gh=this.sb.channel('gh-'+owner,{config:{presence:{key:this.user.id},broadcast:{self:false}}});
    c.on('presence',{event:'sync'},()=>{const st=c.presenceState(),here=new Set(Object.keys(st));for(const uid of[...Av.M.keys()])if(!here.has(uid))Av.drop(uid);for(const k of here){const p=st[k][0];if(p&&p.uid!==this.user.id)Av.get(p.uid,p.name,p.color)}});
    c.on('presence',{event:'join'},({newPresences})=>{for(const p of newPresences||[])if(p.uid!==this.user.id){Av.get(p.uid,p.name,p.color);UI.say(p.name+(owner===this.user.id?' came to visit your greenhouse.':' is here.'))}});
    c.on('broadcast',{event:'pos'},({payload:p})=>{if(p&&p.uid!==this.user.id)Av.move(p)});
    c.on('broadcast',{event:'say'},({payload:p})=>{if(p&&p.uid!==this.user.id)this.heard(p)});
    c.subscribe(s=>{if(s==='SUBSCRIBED'){c.track(this.me());this.lastPos=null}})},
  /* where you are, a few times a second, while anyone else is around */
  tick(){if(!this.gh||!this.user||!this.prof||!Av.M.size)return;const t=performance.now();if(t-(this.posT||0)<180)return;this.posT=t;
    const C=G.camera,e=new THREE.Euler().setFromQuaternion(C.quaternion,'YXZ'),p={uid:this.user.id,fp:FP.on?1:0,x:+C.position.x.toFixed(1),y:+C.position.y.toFixed(1),z:+C.position.z.toFixed(1),yaw:+e.y.toFixed(2),cr:FP.crouch?1:0};
    const l=this.lastPos;if(l&&Math.abs(l.x-p.x)+Math.abs(l.y-p.y)+Math.abs(l.z-p.z)<.8&&Math.abs(l.yaw-p.yaw)<.03&&t-(this.posSent||0)<3000)return;this.lastPos=p;this.posSent=t;this.gh.send({type:'broadcast',event:'pos',payload:p})},
  say(text){if(!this.gh||!this.user||!this.prof)return;const p={uid:this.user.id,name:this.prof.name,text};this.gh.send({type:'broadcast',event:'say',payload:p});this.heard(p,true);UI.sheet(null)},
  heard(p,mine){if(!PHRASES.includes(p.text)&&!EMO.includes(p.text))return;this.chat.push({name:p.name,text:p.text,at:Date.now()});if(this.chat.length>30)this.chat.shift();if(!mine){Av.bubble(p.uid,p.text);UI.say(p.name+': '+p.text)}},

  /* ---------- gifts ---------- */
  watchGifts(){if(this.gw)return;this.gw=this.sb.channel('gifts-'+this.user.id).on('postgres_changes',{event:'INSERT',schema:'public',table:'gifts',filter:'to_user=eq.'+this.user.id},({new:g})=>{if(g){this.gifts.push(g);UI.say(g.from_name+' sent you a gift. Open Online to unwrap it.','good');Snd.good();this.btn();this.refresh()}}).subscribe()},
  async inbox(){if(!this.user)return;const{data}=await this.sb.from('gifts').select('*').eq('to_user',this.user.id).eq('claimed',false).order('created_at');this.gifts=data||[];this.btn();this.refresh()},
  async findPlayer(q){q=(q||'').replace(/[%_]/g,'').trim();if(q.length<1){this.found=this.online.map(p=>({id:p.uid,name:p.name}));this.refresh();return}
    const{data}=await this.sb.from('profiles').select('id,name').ilike('name','%'+q+'%').neq('id',this.user.id).limit(20);this.found=data||[];this.refresh()},
  hybOf(k,out){if(k&&k[0]==='x'&&W.hyb[k])out[k]=W.hyb[k];return out},
  async sendGift(to,toName){const g=this.give;if(!g||!this.can())return;let item;
    if(g.type==='plant'){const p=W.plants.find(q=>q.id===g.id);if(!p||p.spot==='gone')return UI.say('That plant is gone.');if(FP.carry===p.id)return UI.say('Put it down first.');
      const hy={};this.hybOf(p.f,hy);if(p.x){this.hybOf(p.x.m,hy);this.hybOf(p.x.d,hy)}item={type:'plant',p:JSON.parse(JSON.stringify(p)),hyb:hy,label:pname(p)}}
    else{const s=W.seeds.find(q=>q.id===g.id);if(!s||s.n<1)return UI.say('Those seeds are gone.');const n=Math.min(s.n,g.n||10),hy={};this.hybOf(s.f,hy);if(s.x){this.hybOf(s.x.m,hy);this.hybOf(s.x.d,hy)}
      item={type:'seed',s:{sp:s.sp,f:s.f,x:s.x,n,cold:s.cold||0},hyb:hy,label:n+' '+seedName(s)+' seeds'}}
    const{error}=await this.sb.from('gifts').insert({to_user:to,from_name:this.prof.name,item});if(error)return UI.say('The gift didn’t send: '+error.message,'warn');
    if(g.type==='plant'){const p=W.plants.find(q=>q.id===g.id);if(p){p.spot='gone';W.plants=W.plants.filter(q=>q!==p);if(Cam.plant===p.id)Cam.zoneView(Cam.zone)}}
    else{const s=W.seeds.find(q=>q.id===g.id);if(s){s.n-=item.s.n;if(s.n<=0)W.seeds=W.seeds.filter(q=>q!==s)}}
    this.give=null;Save.write();this.dirty=true;this.up(true);UI.sheet(null);UI.plant();UI.say('Sent '+item.label+' to '+toName+'.','good')},
  async claim(id){if(!this.can())return UI.say('Go home first.');const g=this.gifts.find(x=>x.id===id);if(!g)return;const it=clean(g.item||{});
    if(it.type==='plant'?!okPlant(it.p):!(it.s&&SPECIES[it.s.sp]&&it.s.n>0&&it.s.n<=10))return UI.say('This game doesn’t know what that gift is.');
    let spot=null;if(it.type==='plant'){const p=it.p;spot=SPOTS.find(x=>fits(p.sp,x)&&!plantAt(x.id)&&(SPECIES[p.sp].place==='hook'?x.hook:!x.hook))||SPOTS.find(x=>fits(p.sp,x)&&!plantAt(x.id));if(!spot)return UI.say('No free spot for it. Sell or move something first.')}
    const{data,error}=await this.sb.from('gifts').update({claimed:true}).eq('id',id).eq('claimed',false).select('id');if(error||!data||!data.length){this.inbox();return UI.say('That gift was already unwrapped.')}
    const map={};for(const k in it.hyb||{}){const nid=addHyb(it.hyb[k]);map[k]=nid;W.known[nid]=1}const fix=k=>map[k]||k;
    if(it.type==='plant'){const p=it.p;p.id=W.id++;p.spot=spot.id;p.f=p.f?fix(p.f):p.f;if(p.x)p.x={m:fix(p.x.m),d:fix(p.x.d)};W.id=Math.max(W.id,...p.organs.map(o=>(+o.id||0)+1));p.shock=Math.max(p.shock||0,.3);if(spot.hook)p.pot='b20';else if(p.pot==='b20')p.pot='p12';W.plants.push(p);say(p,clean(g.from_name)+' gave you '+pname(p)+'.','good');UI.say(clean(g.from_name)+' gave you '+pname(p)+'. It is in the '+(ZNAME[spot.z]||'greenhouse').toLowerCase()+'.','good')}
    else{const s=it.s;addSeed(s.sp,s.n,s.f?fix(s.f):undefined,s.x?{m:fix(s.x.m),d:fix(s.x.d)}:undefined);const q=W.seeds[W.seeds.length-1];if(q&&s.cold)q.cold=Math.max(q.cold||0,s.cold);say(null,clean(g.from_name)+' gave you '+it.label+'. They are in your Bag.','good');UI.say(clean(g.from_name)+' gave you '+it.label+'. They are in your Bag.','good')}
    this.gifts=this.gifts.filter(x=>x.id!==id);Save.write();this.dirty=true;Snd.good();this.btn();this.refresh()},

  /* ---------- the button in the menu ---------- */
  btn(){const m=document.getElementById('menu');if(!m)return;let b=m.querySelector('[data-a=online]');if(!b){const s=m.querySelector('[data-v=set]');if(!s)return;
      s.insertAdjacentHTML('beforebegin','<button data-a="online" aria-label="Online" title="Play online: accounts, visits and gifts"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.4c3 .1 5.5 2.2 5.5 5.6"/></svg><span>Online</span><i id="onb" hidden></i></button>');b=m.querySelector('[data-a=online]')}
    const d=document.getElementById('onb');if(d)d.hidden=!(this.gifts.length||this.pending)}};

/* ---------- other players, drawn in the greenhouse ---------- */
const Av={M:new Map(),box:null,
  /* names and speech are page text over the view, so they stay sharp at any distance */
  tag(name,color){if(!this.box){this.box=document.createElement('div');this.box.id='onlabs';document.body.appendChild(this.box)}const e=document.createElement('div');e.className='onlab';e.innerHTML=`<span class="onbub" hidden></span><b><i style="background:${esc2(color)}"></i>${esc2(name)}</b>`;this.box.appendChild(e);return e},
  get(uid,name,color){let a=this.M.get(uid);if(a)return a;const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color,roughness:.75}),sk=new THREE.MeshStandardMaterial({color:0xe2b48e,roughness:.6}),dk=new THREE.MeshStandardMaterial({color:0x2a2f35,roughness:.8});
    const body=new THREE.Group(),torso=new THREE.Mesh(new THREE.CapsuleGeometry(15,52,6,16),m);torso.position.y=98;const head=new THREE.Mesh(new THREE.SphereGeometry(11,20,16),sk);head.position.y=146;const vis=new THREE.Mesh(new THREE.BoxGeometry(12,4,6),dk);vis.position.set(0,148,-9.5);
    const legs=[-7,7].map(x=>{const l=new THREE.Mesh(new THREE.CapsuleGeometry(6,52,4,10),dk);l.position.set(x,34,0);return l});body.add(torso,head,vis,...legs);body.traverse(o=>{if(o.isMesh){o.castShadow=true;o.raycast=()=>{}}});
    const orb=new THREE.Mesh(new THREE.SphereGeometry(3.5,16,12),new THREE.MeshBasicMaterial({color}));orb.raycast=()=>{};g.add(body,orb);G.scene.add(g);
    a={g,body,orb,el:this.tag(name,color),name,to:null,yaw:0,ty:0,fp:1,ly:174,bubT:0};a.bub=a.el.firstChild;this.M.set(uid,a);a.g.visible=false;a.el.hidden=true;return a},
  move(p){const a=this.M.get(p.uid);if(!a)return;a.fp=p.fp;a.cr=p.cr;a.to=V3(p.x,p.y,p.z);a.ty=p.yaw;if(!a.g.visible){a.g.position.copy(a.fp?V3(p.x,p.y-(p.cr?96:146),p.z):a.to);a.yaw=a.ty;a.g.visible=true}},
  bubble(uid,text){const a=this.M.get(uid);if(!a)return;a.bub.textContent=text;a.bub.hidden=false;a.bubT=performance.now()+5000},
  drop(uid){const a=this.M.get(uid);if(!a)return;G.scene.remove(a.g);a.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});a.el.remove();this.M.delete(uid)},
  clear(){for(const k of[...this.M.keys()])this.drop(k)},
  step(dt){const now=performance.now(),k=1-Math.exp(-dt*9),v=new THREE.Vector3();for(const[uid,a]of this.M){if(!a.to)continue;
      if(a.fp){const base=V3(a.to.x,a.to.y-(a.cr?96:146),a.to.z);a.g.position.lerp(base,k);let e=a.ty-a.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));a.yaw+=e*k;a.body.rotation.y=a.yaw;a.body.visible=true;a.orb.visible=false;a.body.scale.y=a.cr?.68:1;a.ly=a.cr?120:172}
      else{a.g.position.lerp(a.to,k);a.body.visible=false;a.orb.visible=true;a.ly=8}
      if(a.bubT&&now>a.bubT){a.bub.hidden=true;a.bubT=0}
      v.copy(a.g.position);v.y+=a.ly;v.project(G.camera);const off=!a.g.visible||v.z>1||Math.abs(v.x)>1.1||Math.abs(v.y)>1.1;a.el.hidden=off;
      if(!off)a.el.style.transform=`translate(${((v.x+1)/2*innerWidth).toFixed(1)}px,${((1-v.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-100%)`}}};
O.Av=Av;

/* ---------- the Online page ---------- */
SHEETS.online=function(){const o=O;let h='';
  if(o.state!=='ready')h=`<p>${o.state==='loading'?'Connecting…':'Online play needs an internet connection. It works on macroez.com and in the Windows app.'}</p><div class="bt"><button data-a="onretry">Try again</button></div>`;
  else if(!o.user){const up=o.form.mode==='up';h=`<p>${up?'Make an account to keep your greenhouse online, visit other players and swap plants.':'Sign in to keep your greenhouse online, visit other players and swap plants.'}</p>
    <form class="onf" onsubmit="return false">${up?`<label>Player name<input id="onname" maxlength="20" autocomplete="nickname" value="${esc2(o.form.name)}" placeholder="What others see"></label>`:''}
    <label>Email<input id="onmail" type="email" autocomplete="email" value="${esc2(o.form.email)}"></label><label>Password<input id="onpw" type="password" autocomplete="${up?'new-password':'current-password'}" placeholder="${up?'At least 6 characters':''}"></label>
    ${o.err?`<p class="onerr">${esc2(o.err)}</p>`:''}<div class="bt"><button class="go" data-a="${up?'onup':'onin'}"${o.busy?' disabled':''}>${up?'Make my account':'Sign in'}</button><button data-a="onmode">${up?'I already have an account':'Make a new account'}</button></div></form>
    <p class="fine">Your email is only used to sign in. Other players only ever see your player name.</p>`}
  else if(!o.prof)h=`<p>One more thing: choose the name other players will see.</p><form class="onf" onsubmit="return false"><label>Player name<input id="onname" maxlength="20" value="${esc2(o.form.name)}"></label>${o.err?`<p class="onerr">${esc2(o.err)}</p>`:''}<div class="bt"><button class="go" data-a="onsetname">Save name</button></div></form>`;
  else{const v=o.visiting;
    h=`<p class="onme"><span class="ondot" style="background:${o.prof.color}"></span>Signed in as <b>${esc2(o.prof.name)}</b> <button class="lnk" data-a="onout">Sign out</button></p>`;
    if(o.pending){const r=o.pending.r.w;h+=`<div class="onpick"><h3>Which greenhouse do you want to keep?</h3><p>Online you have a greenhouse with ${alive(r)} plants and $${Math.round(r.money||0)}, saved ${when(o.pending.at)}. This computer has one with ${alive(W)} plants and $${Math.round(W.money)}.</p><div class="bt"><button class="go" data-a="onuse">Load the online one</button><button data-a="onkeep">Keep this one and save it online</button></div><p class="fine">Nothing is saved online until you choose.</p></div>`}
    if(v)h+=`<div class="bt"><button class="go" data-a="onhome">Go home from ${esc2(v.name)}’s greenhouse</button><button data-a="onsay">Say something</button></div>`;
    if(o.gifts.length)h+=`<h3>Gifts for you</h3><ul class="rows sup">${o.gifts.map(g=>`<li><div><b>${esc2((g.item||{}).label||'A gift')}</b><span>From ${esc2(g.from_name)}, ${when(g.created_at)}</span></div><button class="go" data-a="onclaim" data-v="${g.id}">Unwrap</button></li>`).join('')}</ul>`;
    h+=`<h3>Players online now</h3>${o.online.length?`<ul class="rows sup">${o.online.map(p=>`<li><div><b><span class="ondot" style="background:${esc2(p.color)}"></span>${esc2(p.name)}</b><span>${p.at==='home'?'In their greenhouse':'Visiting someone'}</span></div>${p.open?`<button data-a="onvisit" data-v="${esc2(p.uid)}">Visit</button>`:''}</li>`).join('')}</ul>`:'<p class="fine">Nobody else is on right now.</p>'}`;
    h+=`<h3>Visit a greenhouse</h3><div class="onsr"><input id="onq" placeholder="Player name"><button data-a="onfind">Search</button></div>${o.list.length?`<ul class="rows sup">${o.list.map(g=>`<li><div><b>${esc2(g.name)}</b><span>${g.plants} plants, updated ${when(g.updated_at)}</span></div><button data-a="onvisit" data-v="${esc2(g.user_id)}">Visit</button></li>`).join('')}</ul>`:'<p class="fine">Press Search to see greenhouses you can visit.</p>'}`;
    if(!v)h+=`<h3>Your greenhouse</h3><label class="ck"><input type="checkbox" data-a="onopen" ${W.shareGh!==false?'checked':''}> Let other players visit it</label><div class="bt"><button data-a="onseeds">Send seeds to someone</button></div><p class="fine">To give a plant, open it and press “Give to a player”. Your game saves online every minute${o.lastUp?', last '+when(o.lastUp):''}.</p>`;
    if(o.chat.length)h+=`<h3>Said here</h3><ul class="onchat">${o.chat.slice(-8).map(c=>`<li><b>${esc2(c.name)}</b> ${esc2(c.text)}</li>`).join('')}</ul>`}
  return['Online',h]};
SHEETS.onsay=function(){return['Say something',`<p>Everyone in this greenhouse sees it above your head.</p><div class="onph">${PHRASES.map(t=>`<button data-a="onphrase" data-v="${esc2(t)}">${esc2(t)}</button>`).join('')}</div><div class="onph emo">${EMO.map(t=>`<button data-a="onphrase" data-v="${t}">${t}</button>`).join('')}</div>`]};
SHEETS.ongive=function(){const g=O.give;if(!g)return['Give',''];const what=g.type==='plant'?esc2(pname(W.plants.find(p=>p.id===g.id)||{sp:'dionaea'})):'seeds';
  return['Give '+what,`<p>Who should get it? It leaves your greenhouse as soon as you send it.</p>${g.type==='seed'?`<ul class="rows pick">${W.seeds.filter(s=>s.n>0).map(s=>`<li><button data-a="onseedpick" data-v="${s.id}" aria-pressed="${g.id===s.id}"><b>${esc2(seedName(s))}</b><span>${s.n} seeds. Sends up to 10.</span></button></li>`).join('')||'<li>You have no seeds.</li>'}</ul>`:''}
    <div class="onsr"><input id="onwho" placeholder="Player name"><button data-a="onwho">Find</button></div><ul class="rows sup">${O.found.map(p=>`<li><div><b>${esc2(p.name)}</b></div><button class="go" data-a="onsend" data-v="${esc2(p.id)}">Send to ${esc2(p.name)}</button></li>`).join('')||'<li><span class="fine">Search for a name, or leave it empty to see who is online.</span></li>'}</ul>`]};

/* ---------- actions ---------- */
const val=id=>{const e=document.getElementById(id);return e?e.value:''};
Object.assign(UI.A,{
  online(){if(O.state==='off')O.load();UI.sheet(UI.open==='online'?null:'online');if(O.user&&O.prof&&!O.list.length)O.findGh('')},
  onretry(){O.state='off';O.load();UI.sheet('online')},onmode(){O.read();O.form.mode=O.form.mode==='up'?'in':'up';O.err='';UI.sheet('online')},
  onin(){O.signIn()},onup(){O.signUp()},onsetname(){O.setName()},onout(){O.signOut()},onuse(){O.useOnline()},onkeep(){O.keepLocal()},
  onfind(){O.findGh(val('onq').trim())},onvisit(v){O.visit(v)},onhome(){O.goHome()},onsay(){UI.sheet('onsay')},onphrase(v){O.say(v)},
  onopen(){W.shareGh=W.shareGh===false;Save.write();O.dirty=true;O.snap();O.track();UI.sheet('online')},
  onclaim(v){O.claim(+v)},ongive(){const p=Play.plant();if(!p||!O.can())return;O.give={type:'plant',id:p.id};O.found=O.online.map(q=>({id:q.uid,name:q.name}));UI.sheet('ongive')},
  onseeds(){const s=W.seeds.find(q=>q.n>0);if(!s)return UI.say('You have no seeds to send.');O.give={type:'seed',id:s.id,n:10};O.found=O.online.map(q=>({id:q.uid,name:q.name}));UI.sheet('ongive')},
  onseedpick(v){if(O.give)O.give.id=+v;UI.sheet('ongive')},onwho(){O.findPlayer(val('onwho'))},
  onsend(v){const p=O.found.find(x=>x.id===v);O.sendGift(v,p?p.name:'them')}});
/* Enter in a form field does the obvious thing */
addEventListener('keydown',e=>{if(e.key!=='Enter')return;const id=e.target&&e.target.id;if(id==='onpw'||id==='onmail'||id==='onname'){e.preventDefault();UI.A[O.user&&!O.prof?'onsetname':O.form.mode==='up'?'onup':'onin']()}else if(id==='onq'){e.preventDefault();UI.A.onfind()}else if(id==='onwho'){e.preventDefault();UI.A.onwho()}});

/* while visiting: look around freely, but nothing changes and nothing is saved over your own greenhouse */
const LOOK=new Set(['sheet','close','closer','more','crouch','zone','tab','out','prev','next','fold','under','bloom','qual','book','how','howgo','slowmo','noguide','ladder','lamp','kseg','tool','opt','watch','stoplapse','guide']);
for(const k of Object.keys(UI.A)){if(LOOK.has(k)||k.startsWith('on')||k==='online')continue;const f=UI.A[k];UI.A[k]=function(){if(O.visiting){UI.say('You are visiting '+O.visiting.name+'’s greenhouse. Go home to do that.');return}return f.apply(this,arguments)}}
const tool0=UI.tool.bind(UI);UI.tool=function(k){if(O.visiting&&k!=='look'){UI.say('You can only look while visiting.');return tool0('look')}return tool0(k)};
const pack0=Save.pack.bind(Save);Save.pack=function(){return O.visiting&&O.home?O.home:pack0()};
const write0=Save.write.bind(Save);Save.write=function(){write0();if(!O.visiting){O.dirty=true;if(Date.now()-O.lastUp>6e4)O.up()}};
const acts0=UI.acts.bind(UI);UI.acts=function(p){const h=acts0(p);return O.can()&&p&&p.stage==='plant'?h.replace(/<\/div>$/,'<button data-a="ongive">Give to a player</button></div>'):h};
const sheet0=UI.sheet.bind(UI);UI.sheet=function(k){if(O.visiting&&/^(shop|seeds|trip|mail|climate|gear|supplies|specials|repot|start|farm)$/.test(k||'')){UI.say('Go home to do that.');return}return sheet0(k)};
addEventListener('pagehide',()=>O.beacon());
/* the Online page and the visiting bar */
const st=document.createElement('style');st.textContent=`
.onf{display:grid;gap:10px;margin:10px 0}.onf label{display:grid;gap:4px;font-weight:600}.onf input,.onsr input{font:inherit;font-weight:400;padding:9px 11px;border:1px solid var(--line);border-radius:9px;background:#fff;color:var(--ink);min-width:0}
.onerr{color:var(--red);font-weight:600;margin:0}.onme{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.lnk{background:none;border:0;padding:0 4px;color:var(--green);text-decoration:underline;cursor:pointer;font:inherit;min-height:0}
.ondot{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;vertical-align:-1px;flex:none}.onsr{display:flex;gap:8px;margin:6px 0}.onsr input{flex:1}
.onpick{border:2px solid var(--green);border-radius:12px;padding:4px 14px 10px;margin:10px 0;background:var(--soft)}.onph{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.onph.emo button{font-size:22px;min-width:52px}
.onchat{list-style:none;padding:0;margin:4px 0;display:grid;gap:3px}
#onvisit{position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:30;display:flex;align-items:center;gap:10px;padding:7px 8px 7px 16px;border-radius:999px;background:rgba(22,33,15,.88);color:#fff;font:500 16px "Alegreya Sans",sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.3)}
#onvisit button{min-height:34px;padding:4px 12px}
#onlabs{position:fixed;inset:0;pointer-events:none;z-index:5;overflow:hidden}.onlab{position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;gap:4px;will-change:transform}
.onlab b{display:flex;align-items:center;gap:6px;padding:3px 10px 3px 7px;border-radius:999px;background:rgba(20,26,18,.78);color:#fff;font:600 15px "Alegreya Sans",sans-serif;white-space:nowrap}.onlab i{width:10px;height:10px;border-radius:50%}
.onbub{background:#fffdf6;color:var(--ink);padding:5px 12px;border-radius:14px;font:600 17px "Alegreya Sans",sans-serif;box-shadow:0 3px 10px rgba(0,0,0,.25);white-space:nowrap}
#menu [data-a=online]{background:var(--green);color:#fff;border-radius:999px;padding-right:11px}#menu [data-a=online] svg{stroke:#fff}#menu [data-a=online] span{display:inline!important;font-weight:700}
#onb{position:absolute;top:1px;right:-2px;width:11px;height:11px;border-radius:50%;background:var(--red)}`;document.head.appendChild(st);
addEventListener('visibilitychange',()=>{if(document.hidden)O.up()});

/* each frame: other players move, and you tell them where you are */
let last=performance.now();(function loop(){const t=performance.now(),dt=Math.min(.1,(t-last)/1000);last=t;try{if(typeof G!=='undefined'&&G.scene){Av.step(dt);O.tick();if(O.visiting)Play.paused=true;O.btn()}}catch(e){}requestAnimationFrame(loop)})();
/* start connecting a moment after the game is up, if this browser has been signed in before */
setTimeout(()=>{let seen=1;try{if(localStorage.getItem('bogkeeper-auth'))O.load();seen=localStorage.getItem('bogkeeper-online-hint');localStorage.setItem('bogkeeper-online-hint','1')}catch(e){}O.btn();if(!seen&&!O.user)UI.say('New: play online. Press the green Online button at the top right to make an account, visit friends and send plants.','good')},2500);
})();
