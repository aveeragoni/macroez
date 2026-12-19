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

const O=window.Online={url:SB_URL,key:SB_KEY,sb:null,user:null,prof:null,state:'off',form:{mode:'in',name:'',email:''},err:'',busy:false,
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
    if(it.type==='plant'){const p=it.p;p.id=W.id++;p.spot=spot.id;p.f=p.f?fix(p.f):p.f;if(p.x)p.x={m:fix(p.x.m),d:fix(p.x.d)};W.id=Math.max(W.id,...p.organs.map(o=>(+o.id||0)+1));p.shock=Math.max(p.shock||0,.3);if(spot.hook)p.pot='b20';else if(p.pot==='b20')p.pot='p12';p.box={from:String(clean(g.from_name)).slice(0,24),gift:1,big:p.size>.9};W.plants.push(p);say(p,clean(g.from_name)+' gave you '+pname(p)+'.','good');UI.say(clean(g.from_name)+' gave you '+pname(p)+'. It came in a box, in the '+(ZNAME[spot.z]||'greenhouse').toLowerCase()+'. Open its card to unpack it.','good')}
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
    h+=`<h3>Players online now</h3>${o.online.length?`<ul class="rows sup">${o.online.map(p=>`<li><div><b><span class="ondot" style="background:${esc2(p.color)}"></span>${esc2(p.name)}</b><span>${p.at==='home'?'In their greenhouse':p.at==='garden'?'In the community glasshouse':'Visiting someone'}</span></div>${p.open?`<button data-a="onvisit" data-v="${esc2(p.uid)}">Visit</button>`:''}</li>`).join('')}</ul>`:'<p class="fine">Nobody else is on right now.</p>'}`;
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

/* ================= the community glasshouse: one big glasshouse every signed-in player shares =================
   Walk round it with everyone online, look at what they grow, and plant up to four of your own in its beds or on its rail.
   Your plants there stay yours: they keep growing in your own game, and everyone sees them. */
const CG={id:'garden',name:'Community glasshouse',place:'Online',garden:true,days:0,cost:0,take:null,about:''};
const GD={max:4,others:new Map(),occ:new Map(),rings:new Map(),mats:[],seq:0,sel:null,signT:'',
  on(){return!!(Trip.on&&Trip.on.garden)},
  mine(){return W.plants.filter(p=>SPOT[p.spot]&&SPOT[p.spot].cg)},
  /* what goes online with your snapshot: your plants in the glasshouse */
  pack(){return{plants:this.mine().map(p=>{const q=JSON.parse(JSON.stringify(p));delete q.box;return q}),at:Date.now()}},
  /* someone else's plant, made safe to draw: markup stripped, unknown hybrids drawn as their species */
  theirs(uid,name,raw){const p=clean(raw);if(!okPlant(p))return null;const s=SPOT[p.spot];if(!s||!s.cg||!fits(p.sp,s))return null;
    if(p.f&&(String(p.f)[0]==='x'||!FORMS[p.f]))delete p.f;delete p.box;delete p.x;p.st=p.st&&typeof p.st==='object'?p.st:{};p.organs=p.organs.filter(o=>o&&typeof o==='object');
    p.uid=uid;p.owner=String(clean(String(name||'someone'))).slice(0,20);p.id=-(++this.seq+1e5);p.name=typeof p.name==='string'?p.name.slice(0,22):'';p.cgAt=+p.cgAt||0;return p},
  got(uid,name,list,quiet){if(!O.user||uid===O.user.id)return;const L=(Array.isArray(list)?list:[]).slice(0,this.max).map(x=>this.theirs(uid,name,x)).filter(Boolean);
    if(L.length)this.others.set(uid,{name:String(clean(String(name||'someone'))).slice(0,20),plants:L});else this.others.delete(uid);if(!quiet&&this.on())this.layout()},
  /* who has which spot: whoever planted there first keeps it */
  layout(){if(!O.user||!O.prof)return;const all=[];for(const p of this.mine())all.push({p,uid:O.user.id,name:O.prof.name,mine:1});
    for(const[uid,o]of this.others)for(const p of o.plants)all.push({p,uid,name:o.name,mine:0});all.sort((a,b)=>(a.p.cgAt||0)-(b.p.cgAt||0)||a.mine-b.mine);
    const occ=new Map(),bump=[];for(const e of all){if(occ.has(e.p.spot)){if(e.mine)bump.push(e.p);continue}occ.set(e.p.spot,e)}
    this.occ=occ;if(bump.length){for(const p of bump)this.toHome(p,'Someone else planted in that spot first, so '+pname(p)+' came back home.');return this.changed()}this.draw()},
  draw(){if(!this.on())return;const want=new Map();for(const e of this.occ.values())want.set(e.p.id,e);
    for(const[id,v]of[...Trip.views])if(!want.has(id)||want.get(id).p!==v.p){v.dispose();Trip.views.delete(id)}
    for(const[id,e]of want)if(!Trip.views.has(id)){const v=new PlantView(e.p);v.cgOK=true;Trip.views.set(id,v)}
    Trip.wild=[...this.occ.values()].map(e=>e.p);for(const[id,r]of this.rings)r.visible=!this.occ.has(id);this.sign()},
  entry(p){for(const e of this.occ.values())if(e.p===p)return e;return null},
  /* tell everyone here, and save it online */
  send(){if(O.gh&&this.on()&&O.user&&O.prof)O.gh.send({type:'broadcast',event:'cg',payload:{uid:O.user.id,name:O.prof.name,...this.pack()}})},
  changed(){this.layout();this.send();O.dirty=true;Save.write();O.snap().catch(()=>{})},
  toHome(p,msg){const s=SP(p),x=SPOTS.find(q=>fits(p.sp,q)&&!plantAt(q.id)&&(s.place==='hook'?q.hook:!q.hook))||SPOTS.find(q=>fits(p.sp,q)&&!plantAt(q.id));
    if(!x){UI.say('There is no free spot for '+pname(p)+' at home. Sell or move something first.');return false}movePlant(p,x.id);delete p.cgAt;if(msg)UI.say(msg);return true},
  /* what everyone has planted, from the snapshots saved online */
  async fetch(){try{const{data,error}=await O.sb.from('greenhouses').select('user_id,name,updated_at,garden:snapshot->garden').not('snapshot->garden','is',null).order('updated_at',{ascending:false}).limit(150);
      if(error)throw error;for(const r of data||[]){const g=r.garden;if(r.user_id!==O.user.id&&g&&Array.isArray(g.plants)&&g.plants.length&&!this.others.has(r.user_id))this.got(r.user_id,r.name,g.plants,true)}}
    catch(e){console.warn('glasshouse',e);UI.say('Couldn’t load everyone’s plants just now. The ones from players here will still appear.')}this.layout()},
  /* the live room: the same as a greenhouse visit, plus plants coming and going */
  chan(){if(O.gh){O.sb.removeChannel(O.gh);O.gh=null}Av.clear();const me=O.user.id,c=O.gh=O.sb.channel('gh-garden',{config:{presence:{key:me},broadcast:{self:false}}});
    c.on('presence',{event:'sync'},()=>{const st=c.presenceState(),here=new Set(Object.keys(st));for(const uid of[...Av.M.keys()])if(!here.has(uid))Av.drop(uid);for(const k of here){const p=st[k][0];if(p&&p.uid!==me)Av.get(p.uid,p.name,p.color)}this.sign()});
    c.on('presence',{event:'join'},({newPresences})=>{for(const p of newPresences||[])if(p.uid!==me){Av.get(p.uid,p.name,p.color);UI.say(p.name+' came into the glasshouse.');setTimeout(()=>this.send(),400+Math.random()*900)}});
    c.on('broadcast',{event:'pos'},({payload:p})=>{if(p&&p.uid!==me)Av.move(p)});
    c.on('broadcast',{event:'say'},({payload:p})=>{if(p&&p.uid!==me)O.heard(p)});
    c.on('broadcast',{event:'cg'},({payload:p})=>{if(p&&p.uid&&p.uid!==me){if(!this.others.has(p.uid)&&Array.isArray(p.plants)&&p.plants.length&&Date.now()-this.t0>4000)UI.say(clean(String(p.name))+'’s plants are here now.');this.got(p.uid,p.name,p.plants)}});
    c.subscribe(s=>{if(s==='SUBSCRIBED'){c.track(O.me());O.lastPos=null;this.send()}})},
  /* ---------- going there and coming back ---------- */
  async go(){if(!O.can())return UI.say(O.visiting?'Go home first.':'Sign in first: press Online.');if(Trip.on)return UI.say(this.on()?'You are already here.':'Come home from your trip first.');Homes.reset();
    UI.sheet(null);if(Lapse.on){Lapse.on.done='';Lapse.stop()}Cine.end();if(!FP.on)FP.walk();if(FP.lad)Ladder.down(true);if(Ladder.carry)Ladder.cancel();if(FP.carry)FP.drop(false);
    Trip.on=CG;Trip.back=FP.save();Trip.hid=[];for(const o of G.scene.children)if(o.visible&&!o.isLight&&!o.userData.keep&&o!==World.motes&&!o.userData.av){o.visible=false;Trip.hid.push(o)}
    Trip.fog=[G.scene.fog.near,G.scene.fog.far];G.scene.fog.near=1600;G.scene.fog.far=9000;this.t0=Date.now();this.others.clear();this.build();
    FP.BOX0=FP.BOX;FP.BOX=this.boxes();FP.place({x:0,z:-380,yaw:PI,pitch:-.06});FP.pick(null);Cam.zone='cold';
    Trip.tbar=$('tools').innerHTML;$('tools').innerHTML=`<button data-a="cgmy">${ic('look')}<span>My plants here</span></button><button data-a="onsay">${ic('mail')}<span>Say something</span></button><button data-a="home">${ic('trip')}<span>Go home</span></button>`;
    UI.tip(null);UI.plant();G.shadowDirty=3;Snd.ui();this.layout();this.chan();O.track();
    UI.say('The community glasshouse. Everyone online can come in. Walk round, see what people grow, and click an empty spot to plant one of yours.','good');await this.fetch()},
  leave(msg){if(!this.on())return;for(const v of Trip.views.values())v.dispose();Trip.views.clear();Trip.wild=[];Trip.clk=[];
    if(Trip.g){G.scene.remove(Trip.g);Trip.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});for(const m of this.mats){if(m.map)m.map.dispose();if(m.bumpMap)m.bumpMap.dispose();m.dispose()}this.mats=[];Trip.g=null}
    for(const o of Trip.hid)o.visible=true;Trip.hid=[];G.scene.fog.near=Trip.fog[0];G.scene.fog.far=Trip.fog[1];for(const v of Views.map.values())v.g.visible=true;
    if(FP.BOX0)FP.BOX=FP.BOX0;Trip.on=null;FP.place(Trip.back);$('tools').innerHTML=Trip.tbar;UI.tool(Play.tool);UI.plant();G.shadowDirty=3;this.rings.clear();this.occ=new Map();this.others.clear();
    if(O.user)O.joinGh(O.user.id);else{if(O.gh)O.sb.removeChannel(O.gh);O.gh=null;Av.clear()}O.track();Save.write();UI.say(msg||'Back home. Your plants in the glasshouse keep growing while you are away.')},
  /* ---------- the building ---------- */
  M(m){this.mats.push(m);return m},
  build(){const g=Trip.g=new THREE.Group();G.scene.add(g);const X=720,Z=440,E=330,RID=560,R=rng(77);Trip.clk=[];this.rings.clear();
    const add=(geo,m,cast=true,rec=true)=>{const x=new THREE.Mesh(geo,m);x.castShadow=cast;x.receiveShadow=rec;g.add(x);return x};
    const paint=World.paint,wood=World.wood,steel=SH.wire;
    // the land round it
    const grass=this.M(new THREE.MeshStandardMaterial({color:0x5f6c35,roughness:1})),gr=add(new THREE.CircleGeometry(7000,48),grass,false);gr.rotation.x=-PI/2;gr.position.y=-1.5;
    const pine=this.M(new THREE.MeshBasicMaterial({map:cTex(pineCanvas(41)),transparent:true,alphaTest:.45,side:THREE.DoubleSide,fog:true}));for(let i=0;i<34;i++){const a=R()*TAU,r=R.r(1500,4200),s=R.r(.7,1.25),P=new THREE.PlaneGeometry(620*s,1240*s);P.translate(0,620*s-8,0);for(const k of[0,PI/2]){const m=add(P,pine,false,false);m.position.set(Math.sin(a)*r,0,Math.cos(a)*r);m.rotation.y=k+a}}
    // floor: gravel, with stone paths crossing in the middle
    const fl=this.M(SH.std(1024,1024,`vec4 paint(vec2 p){float f=fbm(p*6.);vec3 c=cells(p*26.,26.,.95),d=cells(p*52.+4.,52.,.95);vec3 k=mix(vec3(.15,.145,.13),vec3(.46,.43,.38),c.y);k=mix(k,vec3(.42,.30,.20),step(.80,c.y)*.6);k*=.30+1.5*ss(0.,.26,c.x);k*=.75+.4*d.y;return vec4(k*(.7+.5*f),ss(0.,.3,c.x)*.9+.1*d.y);}`,{bump:7}));fl.map.repeat.set(14,9);fl.bumpMap.repeat.set(14,9);
    const f=add(new THREE.PlaneGeometry(2*X,2*Z),fl,false);f.rotation.x=-PI/2;
    const st=this.M(SH.std(512,512,`vec4 paint(vec2 p){vec2 q=fract(p*vec2(3.,3.));float e=min(min(q.x,1.-q.x),min(q.y,1.-q.y));float f=fbm(p*24.),g=fbm(p*6.+3.);vec3 c=mix(vec3(.50,.48,.44),vec3(.68,.65,.59),f*.7+g*.3);c*=.5+.5*ss(0.,.05,e);return vec4(c,ss(0.,.06,e)*.8+.2*f);}`,{bump:3,rough:.85}));
    for(const[w,d,x,z]of[[2*X-40,180,0,0],[180,2*Z-40,0,0]]){const P2=new THREE.PlaneGeometry(w,d),uv=P2.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/180,uv.getY(i)*d/180);const m=add(P2,st,false);m.rotation.x=-PI/2;m.position.set(x,.4+(w<d?.1:0),z)}
    // the four raised beds: timber sides, peat and moss on top
    const peat=this.M(SH.std(512,512,`vec4 paint(vec2 p){float f=fbm(p*9.),g=fbm(p*40.);vec3 c=mix(vec3(.10,.07,.05),vec3(.25,.18,.11),f*.7+g*.3);c=mix(c,vec3(.27,.36,.13),ss(.58,.78,fbm(p*4.+7.))*.7);return vec4(c,g*.7+f*.3);}`,{bump:4}));peat.map.repeat.set(3,1.2);peat.bumpMap.repeat.set(3,1.2);
    const B=new Beams(1/70);for(const[x0,z0]of[[-640,140],[-640,-340],[120,140],[120,-340]]){const x1=x0+520,z1=z0+200;B.box(x0,0,z0,x1,36,z0+5).box(x0,0,z1-5,x1,36,z1).box(x0,0,z0,x0+5,36,z1).box(x1-5,0,z0,x1,36,z1);B.box(x0-1,36,z0-1,x1+1,38.5,z0+7).box(x0-1,36,z1-7,x1+1,38.5,z1+1);
      const t=add(new THREE.PlaneGeometry(510,190),peat,false);t.rotation.x=-PI/2;t.position.set(x0+260,33.6,z0+100)}
    add(B.build(),wood);
    // little signs on the beds
    const lab=(t1,t2,x,z,ry)=>{const c=document.createElement('canvas');c.width=512;c.height=220;const k=c.getContext('2d');k.fillStyle='#2f5d2a';k.fillRect(0,0,512,220);k.strokeStyle='#e9e3cf';k.lineWidth=6;k.strokeRect(10,10,492,200);k.fillStyle='#f4efdf';k.textAlign='center';k.font='700 64px Alegreya, Georgia, serif';k.fillText(t1,256,100);k.font='500 34px "Alegreya Sans",sans-serif';k.fillText(t2,256,160);
      const m=add(new THREE.PlaneGeometry(52,22),this.M(new THREE.MeshStandardMaterial({map:cTex(c),roughness:.6})));m.position.set(x,62,z);m.rotation.y=ry;const post=add(new THREE.BoxGeometry(3,62,3),wood);post.position.set(x,31,z-Math.cos(ry)*1.6)};
    lab('Cool beds','Flytraps, trumpets, cool sundews',-380,-128,0);lab('Warm beds','Tropical sundews, butterworts',380,-128,0);lab('Cool beds','Rest them in winter',-380,128,PI);lab('Warm beds','Warm all year',380,128,PI);
    // the pond and fountain in the middle
    const stone=this.M(SH.std(512,512,`vec4 paint(vec2 p){vec3 c=cells(p*8.,8.,.9);float f=fbm(p*20.);vec3 k=mix(vec3(.42,.40,.36),vec3(.62,.60,.55),c.y*.6+f*.4);k*=.55+.45*ss(0.,.12,c.x);return vec4(k,ss(0.,.1,c.x));}`,{bump:4,rough:.8}));
    const rim=add(new THREE.TorusGeometry(92,10,12,72),stone);rim.rotation.x=-PI/2;rim.position.y=6;rim.scale.z=.7;
    const water=add(new THREE.CircleGeometry(90,64),this.M(new THREE.MeshPhysicalMaterial({color:0x173430,roughness:.05,metalness:.1,envMapIntensity:1.6,clearcoat:1})),false);water.rotation.x=-PI/2;water.position.y=9;
    const lily=this.M(new THREE.MeshStandardMaterial({color:0x3d6b2a,roughness:.5,side:THREE.DoubleSide}));for(let i=0;i<9;i++){const a=R()*TAU,r=R.r(35,78),s=R.r(5,9),m=add(new THREE.CircleGeometry(s,20,.3,TAU-.3),lily,false);m.rotation.set(-PI/2,0,R()*TAU);m.position.set(Math.cos(a)*r,9.4,Math.sin(a)*r)}
    const col=add(new THREE.CylinderGeometry(7,10,48,20),stone);col.position.y=24;const bowl=add(new THREE.CylinderGeometry(28,12,9,32,1,true),stone);bowl.position.y=52;const bw=add(new THREE.CircleGeometry(26,32),water.material,false);bw.rotation.x=-PI/2;bw.position.y=55;const tip=add(new THREE.SphereGeometry(5,16,12),stone);tip.position.y=60;
    // benches
    const BB=new Beams(1/60);for(const x of[-420,420]){const z=-405;for(let i=0;i<4;i++)BB.box(x-90,42,z-18+i*9,x+90,45,z-11+i*9);BB.box(x-90,62,z+16,x+90,82,z+19);for(const dx of[-80,80])BB.box(x+dx-3,0,z-18,x+dx+3,42,z+19)}add(BB.build(),wood);
    // the glass house: low brick wall, white frame, glass, and a door at the front
    const brick=this.M(new THREE.MeshStandardMaterial({color:0x8e5b45,roughness:.9}));for(const[w,d,x,z]of[[2*X,14,0,-Z],[2*X,14,0,Z],[14,2*Z,-X,0],[14,2*Z,X,0]]){if(z===-Z){for(const s of[-1,1]){const m=add(new THREE.BoxGeometry(X-60,60,14),brick);m.position.set(s*(X+60)/2,30,-Z)}}else{const m=add(new THREE.BoxGeometry(w,60,d),brick);m.position.set(x,30,z)}}
    const F=new Beams(1/60),gl=World.glassM,pane=(w,h,x,y,z,ry,rx)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),gl);m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,0,'YXZ');m.renderOrder=3;m.raycast=()=>{};g.add(m)};
    const a=Math.atan2(RID-E,Z),L=Math.hypot(Z,RID-E);
    for(let x=-X;x<=X+1;x+=120){for(const z of[-Z,Z]){if(!(z===-Z&&Math.abs(x)<60))F.box(x-3,60,z-3,x+3,E,z+3)}F.add([x,E,-Z],[x,RID,0],5,7).add([x,E,Z],[x,RID,0],5,7)}
    for(let z=-Z;z<=Z+1;z+=110)for(const x of[-X,X])F.box(x-3,60,z-3,x+3,z===-Z||z>Z-1?E:E+(RID-E)*(1-Math.abs(z)/Z),z+3);
    for(const z of[-Z,Z])F.box(-X,E-3,z-4,X,E+4,z+4);F.box(-X,RID-4,-4,X,RID+4,4);for(const x of[-X,X])F.box(x-4,E-3,-Z,x+4,E+4,Z);for(const z of[-Z,Z])F.box(-X,58,z-8,X,64,z+8);for(const x of[-X,X])F.box(x-8,58,-Z,x+8,64,Z);
    F.box(-62,0,-Z-4,-56,230,-Z+4).box(56,0,-Z-4,62,230,-Z+4).box(-62,226,-Z-4,62,232,-Z+4);add(F.build(),paint);
    for(let x=-X;x<X-1;x+=120){const cx=x+60;for(const z of[-Z,Z]){if(z===-Z&&Math.abs(cx)<61){pane(116,E-232,cx,232+(E-232)/2,z,0);continue}pane(116,E-62,cx,62+(E-62)/2,z,0)}pane(116,L,cx,(E+RID)/2,-Z/2,0,-(PI/2-a));pane(116,L,cx,(E+RID)/2,Z/2,0,PI/2-a)}
    for(let z=-Z;z<Z-1;z+=110)for(const x of[-X,X])pane(108,E-62,x,62+(E-62)/2,z+55,PI/2);
    const gab=new THREE.BufferGeometry();gab.setAttribute('position',new THREE.Float32BufferAttribute([0,E,-Z,0,E,Z,0,RID,0],3));gab.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,.5,1],2));gab.setAttribute('normal',new THREE.Float32BufferAttribute([1,0,0,1,0,0,1,0,0],3));
    for(const x of[-X,X]){const m=new THREE.Mesh(gab,gl);m.position.x=x;m.renderOrder=3;m.raycast=()=>{};g.add(m)}
    // the rail for hanging baskets
    const P=new Mesher();for(const zz of[-110,110])for(const s of[-1,1]){P.rod([[s*160,196.05,zz],[s*600,196.05,zz]],.95,12);for(const x of[s*170,s*380,s*590])P.rod([[x,196,zz],[x,E+(RID-E)*(1-Math.abs(zz)/Z)-2,zz]],.4,6)}add(P.build(),steel);
    // the sign by the door, with how many plants and people are here
    const sc=this.signC=document.createElement('canvas');sc.width=1024;sc.height=640;this.signM=this.M(new THREE.MeshStandardMaterial({map:cTex(sc),roughness:.6}));
    const sg=add(new THREE.PlaneGeometry(110,69),this.signM);sg.position.set(-150,120,-386);for(const dx of[-48,48]){const p2=add(new THREE.BoxGeometry(5,150,5),wood);p2.position.set(-150+dx,75,-388)}this.signT='';
    // white rings mark the empty spots; click one to plant there
    const rm=this.M(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,depthWrite:false}));
    for(const s of CGSPOTS){let m;if(s.hook){m=new THREE.Mesh(new THREE.TorusGeometry(10,.9,8,36),rm);m.position.set(s.x,165,s.zz)}else{m=new THREE.Mesh(new THREE.RingGeometry(10,12.5,40),rm);m.rotation.x=-PI/2;m.position.set(s.x,35,s.zz)}
      g.add(m);this.rings.set(s.id,m);Trip.clk.push({o:m,cg:s.id,n:s.hook?'Empty hook':'Empty spot in the '+(s.z==='cold'?'cool':'warm')+' bed',h:'Click to plant something here'})}
    G.shadowDirty=3},
  boxes(){const b=[[-1e4,1e4,-1e4,-424],[-1e4,1e4,424,1e4],[-1e4,-704,-1e4,1e4],[704,1e4,-1e4,1e4],[-104,104,-74,74],[-74,74,-104,104]];
    for(const[x0,z0]of[[-640,140],[-640,-340],[120,140],[120,-340]])b.push([x0,x0+520,z0,z0+200]);for(const x of[-420,420])b.push([x-92,x+92,-424,-385]);b.push([-200,-100,-392,-384]);return b},
  sign(){if(!this.signC)return;const n=this.occ.size,who=Av.M.size+1,t=n+'/'+who;if(t===this.signT)return;this.signT=t;const c=this.signC,k=c.getContext('2d');
    k.fillStyle='#2b4a26';k.fillRect(0,0,1024,640);k.strokeStyle='#e8e0c8';k.lineWidth=10;k.strokeRect(18,18,988,604);k.fillStyle='#f4efdf';k.textAlign='center';
    k.font='700 92px Alegreya, Georgia, serif';k.fillText('Community glasshouse',512,150);k.font='500 46px "Alegreya Sans",sans-serif';k.fillText('Plant up to four of yours.',512,250);k.fillText('Everyone online sees them grow.',512,310);
    k.font='italic 500 40px Alegreya, Georgia, serif';k.fillText('The keeper waters and feeds everything here.',512,390);k.font='700 54px "Alegreya Sans",sans-serif';k.fillStyle='#e3c86a';k.fillText(n+(n===1?' plant':' plants')+' · '+who+(who===1?' person':' people')+' here now',512,520);
    if(this.signM.map)this.signM.map.needsUpdate=true}
};
/* trips already know how to walk round a place full of plants: the glasshouse plugs into the same hooks */
{const label0=Trip.label.bind(Trip),use0=Trip.use.bind(Trip),key0=Trip.key.bind(Trip),home0=UI.A.home;
  Trip.label=function(a,inR,th){if(!GD.on())return label0(a,inR,th);const near=th&&th.cg&&FP.thingD<FP.reach+40;
    if(th&&th.cg&&(!a||a.d>FP.thingD))return'<b>'+th.n+'</b>'+(near?th.h:'Walk closer');if(!a)return'';const e=GD.entry(a.p);if(!e)return'';
    return'<b>'+esc(pname(a.p))+'</b>'+(!inR?(e.mine?'Yours':'Planted by '+esc2(e.name)):e.mine?'Yours · click for options':'Planted by '+esc2(e.name)+' · click')};
  Trip.use=function(a,th){if(!GD.on())return use0(a,th);if(th&&th.cg&&(!a||a.d>FP.thingD)){if(FP.thingD>FP.reach+40)return UI.say('Walk closer.');GD.sel=th.cg;return UI.sheet('cgplant')}
    if(!a)return;if(a.d>FP.reach)return UI.say('Walk closer.');const e=GD.entry(a.p);if(!e)return;GD.sel=a.p.spot;UI.sheet(e.mine?'cgmine':'cgtheirs')};
  Trip.key=function(n){if(!GD.on())return key0(n)};
  UI.A.home=function(){if(GD.on())return GD.leave();return home0.apply(this,arguments)}}
const cgName=s=>s.hook?'the hanging rail':(s.z==='cold'?'the cool beds':'the warm beds');
SHEETS.cgplant=function(){const s=SPOT[GD.sel];if(!s||!GD.on())return['Plant here','<p>Walk to an empty spot first.</p>'];if(GD.occ.has(s.id))return['Taken','<p>Someone has just planted here.</p>'];
  const n=GD.mine().length,full=n>=GD.max,P=W.plants.filter(p=>!SPOT[p.spot].cg&&p.h>0&&!p.box&&!p.pick&&p.stage!=='cut'&&fits(p.sp,s)),E=zoneEnv(s.z);
  let h=`<p>A spot in ${cgName(s)}: ${s.hook?'warm, and humid under the glass':s.z==='cold'?'cool, with a cold winter rest':'warm all year'}, about ${deg(E.T)} today. The keeper waters and feeds everything here. It stays your plant and keeps growing while you are away, and everyone who comes in sees it.</p>`;
  if(full)return['Plant here',h+`<p><b>You already have ${GD.max} plants here.</b> Take one home first to make room.</p>`];
  h+=`<h3>Your plants that suit this spot</h3>${P.length?`<ul class="rows sup">${P.map(p=>`<li><div><b>${esc(pname(p))}</b><span>${esc(SP(p).short||SP(p).n)}, now in the ${placeName(p.spot)}</span></div><button class="go" data-a="cgput" data-v="${p.id}">Plant it here</button></li>`).join('')}</ul>`:`<p class="fine">None of your plants ${s.hook?'grow in a hanging basket':'suit a bed spot'}.</p>`}`;
  const S=s.hook?[]:W.seeds.filter(q=>q.n>0);if(S.length)h+=`<h3>Or sow some seed</h3><ul class="rows sup">${S.map(q=>`<li><div><b>${esc(seedName(q))}</b><span>${q.n} seeds. Sows up to 10.</span></div><button data-a="cgsow" data-v="${q.id}">Sow here</button></li>`).join('')}</ul>`;
  return['Plant here',h+`<p class="fine">You have ${n} of ${GD.max} spots in use.</p>`]};
SHEETS.cgmine=function(){const e=GD.occ.get(GD.sel);if(!e||!e.mine)return['Your plant','<p>It is not here any more.</p>'];const p=e.p,[a,b,c]=UI.state(p);
  return[esc(pname(p)),`<p class="st ${c}"><b>${a}.</b> ${b}</p><p>In ${cgName(SPOT[p.spot])} since ${when(p.cgAt)}. Everyone who comes in can see it.</p><div class="bt"><button class="go" data-a="cgtake">Take it home</button></div>`]};
SHEETS.cgtheirs=function(){const e=GD.occ.get(GD.sel);if(!e||e.mine)return['A plant','<p>It is not here any more.</p>'];const p=e.p,s=SP(p),[a,b,c]=UI.state(p);
  return[esc(pname(p)),`<p><i>${esc(s.sci)}</i>, planted by <b>${esc2(e.name)}</b> ${when(p.cgAt)}.</p><p class="st ${c}"><b>${a}.</b></p><div class="bt"><button data-a="onphrase" data-v="Nice plants!">Say “Nice plants!”</button><button data-a="onphrase" data-v="How do you grow this?">Ask how they grow it</button></div>`]};
SHEETS.cgmy=function(){const L=GD.mine();return['My plants here',L.length?`<ul class="rows sup">${L.map(p=>`<li><div><b>${esc(pname(p))}</b><span>In ${cgName(SPOT[p.spot])}, ${UI.state(p)[0].toLowerCase()}</span></div><button data-a="cgfind" data-v="${p.id}">Show me</button></li>`).join('')}</ul><p class="fine">${L.length} of ${GD.max} spots in use.</p>`:'<p>You have not planted anything here yet. Click a white ring in a bed, or an empty hook on the rail.</p>']};
Object.assign(UI.A,{
  cgjoin(){GD.go()},cgmy(){UI.sheet('cgmy')},
  cgput(v){const p=W.plants.find(q=>q.id===+v),s=SPOT[GD.sel];if(!p||!s||!GD.on())return;if(GD.occ.has(s.id))return UI.say('Someone has just planted there.');if(GD.mine().length>=GD.max)return UI.say('You already have '+GD.max+' plants here.');
    if(FP.carry===p.id)FP.drop(false);if(Cam.plant===p.id)FP.pick(null);movePlant(p,s.id);p.cgAt=Date.now();p.tray=0;Snd.soil();UI.sheet(null);GD.changed();UI.say(pname(p)+' is planted in '+cgName(s)+'. Everyone here can see it now.','good')},
  cgsow(v){const q=W.seeds.find(x=>x.id==v),s=SPOT[GD.sel];if(!q||!s||!GD.on()||GD.occ.has(s.id))return;if(GD.mine().length>=GD.max)return UI.say('You already have '+GD.max+' plants here.');const p=sow(q,s.id);p.cgAt=Date.now();Snd.soil();UI.sheet(null);GD.changed();UI.say('Sown in '+cgName(s)+'. Seedlings will show in a few weeks.','good')},
  cgtake(){const e=GD.occ.get(GD.sel);if(!e||!e.mine)return;const p=e.p;if(GD.toHome(p)){Snd.soil();UI.sheet(null);GD.changed();UI.say(pname(p)+' is back home, in the '+placeName(p.spot)+'.')}},
  cgfind(v){const p=W.plants.find(q=>q.id===+v);if(!p)return;UI.sheet(null);const s=SPOT[p.spot],x=clamp(s.x,-680,680),z=s.zz>0?(s.hook?s.zz-40:s.zz<240?120:370):(s.hook?s.zz+40:s.zz>-240?-120:-370);FP.place({x,z,yaw:Math.atan2(x-s.x,z-s.zz),pitch:-.3})}});
/* the Online page gets a door to the glasshouse; the lobby says who is in it */
{const on0=SHEETS.online;SHEETS.online=function(){const r=on0();if(O.user&&O.prof&&!O.visiting){const n=O.online.filter(p=>p.at==='garden').length,me=GD.on();
    r[1]=r[1].replace(/(<p class="onme">[\s\S]*?<\/p>)/,`$1<div class="cgdoor"><h3>Community glasshouse</h3><p>One big glasshouse for everyone online. Walk round with other players, and plant up to ${GD.max} of yours for all to see.${n?` <b>${n} ${n===1?'player is':'players are'} in there now.</b>`:''}</p><div class="bt">${me?'<button class="go" data-a="home">Leave the glasshouse</button>':'<button class="go" data-a="cgjoin">Go to the community glasshouse</button>'}</div></div>`)}
    return r}}
O.track=function(){if(this.lobby)this.lobby.track({...this.me(),at:GD.on()?'garden':this.visiting?this.visiting.uid:'home',open:W.shareGh!==false&&!this.visiting})};
O.snap=async function(){if(!this.user||!this.prof)return;this.lastSnap=Date.now();const w={...W,log:[],mail:[]};
  await this.sb.from('greenhouses').upsert({user_id:this.user.id,name:this.prof.name,snapshot:{w,at:Date.now(),garden:GD.pack()},plants:alive(W),open:W.shareGh!==false,updated_at:new Date().toISOString()})};
/* while you are there your plants grow, so tell everyone now and then; and leave before signing out or visiting */
O.garden=GD;O.av=Av;
setInterval(()=>{if(GD.on())GD.send()},120000);
{const out0=O.signOut.bind(O),vis0=O.visit.bind(O);O.signOut=async function(){if(GD.on())GD.leave();return out0()};O.visit=async function(uid){if(GD.on())GD.leave(' ');return vis0(uid)}}
{const st2=document.createElement('style');st2.textContent='.cgdoor{background:rgba(58,125,68,.09);border:1px solid rgba(58,125,68,.3);border-radius:10px;padding:2px 12px 10px;margin:8px 0 6px}.cgdoor h3{margin-top:8px}';document.head.appendChild(st2)}

})();
