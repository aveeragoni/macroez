'use strict';
/* Bogkeeper: quick tasks. Three small jobs at a time, new ones every five real minutes, each worth a few dollars of play money.
   A job counts by itself while you do it and pays at once. Kept in the save, so a reload never deals new ones. */
const Jobs={
  EVERY:300000,T:0,w0:0,cp:0,cn:0,hold:{},
  away:()=>typeof Online!=='undefined'&&!!Online.visiting,
  on(){return!!(W&&W.plants&&!W.sandbox&&!this.away())},
  plants:()=>W.plants.filter(p=>p.stage==='plant'&&p.h>0&&!p.box&&SPOT[p.spot]),
  dry:p=>SP(p).aq||SP(p).dorm==='dry',
  dead(){return this.plants().reduce((n,p)=>n+p.organs.filter(o=>o.dead>.7||p.sp==='ventrata'&&o.pg>.3&&o.pdead>.4&&!o.nop).length,0)},
  /* icon, short name, how many, pay, what to do, the tool for it, and whether it can be done right now */
  L:{
    water:['water','Water',[2,4],2,n=>'Water '+n+' different plants. Hold the button down on each.','water',(n,J)=>J.plants().filter(p=>!J.dry(p)).length>=n&&(waterHave('rain')>.3||waterHave('dist')>.3)],
    mist:['mist','Mist',[2,4],1,n=>'Mist '+n+' different plants. Hold the button down for a moment.','mist',(n,J)=>J.plants().length>=n],
    feed:['feed','Feed',[1,3],3,n=>'Feed an insect to an open trap'+(n>1?', '+n+' times':'')+'.','feed',(n,J)=>J.plants().reduce((a,p)=>a+(/^(utricularia|genlisea|aldrovanda|triantha)$/.test(p.sp)?0:p.organs.filter(o=>openTrap(p,o)).length),0)>=n],
    touch:['touch','Touch',[2,3],1,n=>'Touch the leaves of '+n+' different plants.','touch',(n,J)=>J.plants().length>=n],
    snap:['trap','Snap',[1,1],2,()=>'Shut a flytrap: touch the hairs inside an open trap twice.','touch',(n,J)=>J.plants().some(p=>p.sp==='dionaea'&&p.organs.some(o=>openTrap(p,o)))],
    trim:['trim','Trim',[1,3],2,n=>'Cut off '+(n>1?n+' dead leaves.':'a dead leaf.'),'trim',(n,J)=>!W.real&&J.dead()>=n],
    net:['feed','Net',[1,2],3,n=>'Catch '+(n>1?n+' insects':'an insect')+' with your net: click one that flies past.','look',(n,J)=>J.plants().length>0&&Play.sp<=3600&&weather().T>9],
    look:['look','Inspect',[2,4],1,n=>'Look closely at '+n+' different plants.','look',(n,J)=>J.plants().length>=n],
    walk:['goals','Walk',[20,40],1,n=>'Walk '+n+' metres.','look',()=>FP.on],
    move:['move','Move',[1,1],1,()=>'Move a plant to another spot.','move',(n,J)=>J.plants().length>0],
    sow:['seeds','Sow',[1,1],2,()=>'Sow some seeds from your Bag.','',()=>W.seeds.length>0],
    sell:['coin','Sell',[1,1],3,()=>'Sell a plant.','look',(n,J)=>J.plants().filter(p=>price(p)>0).length>=8]},
  pay(k){return this.L[k][3]*(W.real?2:1)},
  /* three new ones. A job that was started but not finished stays for one more round */
  deal(){const old=W.jobs&&W.jobs.L||[],keep=old.filter(j=>this.L[j.k]&&!j.done&&j.have>0&&!j.kept).map(j=>({...j,kept:1})),was=old.map(j=>j.k),all=Object.keys(this.L).map(k=>{const[a,b]=this.L[k][2];let n=a+Math.floor(Math.random()*(b-a+1));if(k==='walk')n=Math.round(n/5)*5;while(n>a&&!this.L[k][6](n,this))n--;return[k,n]}).filter(([k,n])=>!keep.some(j=>j.k===k)&&this.L[k][6](n,this));
    const mix=all.map(x=>[x,Math.random()+(was.includes(x[0])?1:0)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);while(keep.length<3&&mix.length){const[k,n]=mix.shift();keep.push({k,n,have:0,ids:[]})}W.jobs={at:Date.now(),L:keep.slice(0,3)};this.hold={};if(UI.open==='tasks')UI.sheet('tasks')},
  left(){return Math.max(0,this.EVERY-(Date.now()-W.jobs.at))},
  clock(){const s=Math.ceil(this.left()/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},
  /* something was done. With an id, the same plant counts once */
  hit(k,id,n=1){if(!this.on()||Trip.on||!W.jobs)return;const j=W.jobs.L.find(j=>j.k===k&&!j.done);if(!j)return;if(id!==undefined){if(j.ids.includes(id))return;j.ids.push(id)}j.have=Math.min(j.n,j.have+n);if(j.have>=j.n-1e-6)this.done(j);else if(UI.open==='tasks')UI.sheet('tasks')},
  done(j){j.done=1;j.ids=[];const m=this.pay(j.k);W.money+=m;W.stats.jobs=(W.stats.jobs||0)+1;Snd.coin();UI.bit(m);const all=W.jobs.L.every(x=>x.done);UI.say('Task done: '+this.L[j.k][1].toLowerCase()+'. You earn $'+m+'.'+(all?' That was all three. New ones in '+Math.max(1,Math.ceil(this.left()/60000))+' min.':''));if(UI.open==='tasks')UI.sheet('tasks')},
  tick(){if(window.ready!==true||!this.on())return;const g=Date.now()-(W.jobs?W.jobs.at:0);if(!W.jobs||!Array.isArray(W.jobs.L)||g>=this.EVERY||g<-2000||!W.jobs.L.length&&g>15000)this.deal();
    const e=$('jobt');if(e)e.textContent=this.clock();
    const d=FP.walked-this.w0;this.w0=FP.walked;if(FP.on&&d>0&&d<3000)this.hit('walk',undefined,d/100);
    if(Cam.plant&&Cam.plant===this.cp){if(++this.cn===2&&W.plants.some(p=>p.id===Cam.plant))this.hit('look',Cam.plant)}else{this.cp=Cam.plant;this.cn=0}
    if(!W.tut.jobs&&Play.T>80&&!UI.open&&!Trip.on&&!Lapse.on&&!Cine.on){W.tut.jobs=1;UI.say('Quick tasks are in the Book: three small jobs for a few dollars, and new ones every 5 minutes.')}},
  html(){if(!W.jobs)this.deal();const N=W.jobs.L;return`<h3>${ic('coin')}Quick tasks <small>New ones in <span id="jobt">${this.clock()}</span></small></h3>`+(N.length?tiles(N.map(j=>{const x=this.L[j.k];return tile({a:j.done?null:'jobgo',v:j.k,ic:x[0],n:x[1],ok:!!j.done,s:j.done?'Done':j.n>1?Math.floor(j.have)+' / '+j.n+(j.k==='walk'?' m':''):'',p:j.done?'':'$'+this.pay(j.k),i:x[4](j.n)})}),'sm'):'<p class="fine">Nothing to do right now. Get a plant first.</p>')}
};
/* what the jobs listen to */
{const water=stepHold;let ml=0,ms=0;stepHold=function(dt){water(dt);const p=Play.plant();if(!p||!Play.down){Jobs.hold={};return}const h=Jobs.hold;if(h.id!==p.id||h.t!==Play.tool)Jobs.hold={id:p.id,t:Play.tool,s:0};if(Play.tool==='water'?Play.pour&&Hand.tilt>.6:Play.tool==='mist'&&Play.inside&&!Play.under){Jobs.hold.s+=dt;if(Jobs.hold.s>.4)Jobs.hit(Play.tool,p.id)}};
 const feed=doFeed;doFeed=function(p,o){const n=W.stats.fed;feed(p,o);if(W.stats.fed>n)Jobs.hit('feed')};
 const touch=doTouch;doTouch=function(p,o,h){touch(p,o,h);if(o&&o.k==='leaf')Jobs.hit('touch',p.id)};
 const tt=touchTrap;touchTrap=function(p,o){const r=tt(p,o);if(r==='snap')Jobs.hit('snap');return r};
 const tr=trim;trim=function(p,o){const d=o.dead>.4||p.sp==='ventrata'&&o.pg>.3&&o.pdead>.4&&!o.nop,r=tr(p,o);if(d)Jobs.hit('trim');return r};
 const sw=sow;sow=function(...a){const r=sw(...a);Jobs.hit('sow');return r};
 const mv=movePlant;movePlant=function(p,id){const a=p.spot,r=mv(p,id);if(p.spot!==a)Jobs.hit('move');return r};
 const nt=Net.hit;Net.hit=function(...a){const n=W.stats.net,r=nt.apply(this,a);if(W.stats.net>n)Jobs.hit('net');return r};
 const sl=UI.A.sell;UI.A.sell=function(...a){const n=W.stats.sold,r=sl.apply(this,a);if(W.stats.sold>n)Jobs.hit('sell');return r}}
/* the Tasks page in the Book. app/shop.js adds the tasks for Trap Coins below */
SHEETS.tasks=function(){const c=UI.coinTasks?UI.coinTasks():'';return['Tasks',(Jobs.on()?Jobs.html():c?'':'<p class="fine">Tasks do not count here.</p>')+c]};
{const g0=ROOM.goals[1];ROOM.goals[1]=()=>{const L=g0();if(!Jobs.away()&&(Jobs.on()||UI.coinTasks&&UI.coinTasks()))L.splice(1,0,['tasks','check','Tasks']);return L}}
UI.A.jobgo=k=>{const x=Jobs.L[k],j=W.jobs.L.find(j=>j.k===k);if(!x||!j)return;if(k==='sow')return UI.sheet('seeds');UI.sheet(null);if(x[5]&&(FP.on||Cam.plant))UI.tool(x[5]);UI.say(x[4](j.n))};
setInterval(()=>{try{Jobs.tick()}catch(e){console.error(e&&e.stack||e)}},500);
