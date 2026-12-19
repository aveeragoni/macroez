'use strict';
/* Flies that find their own way in: through the greenhouse door (or out of the sky at the farm), a buzz round the house,
   then a trap. Stand close and you can watch the catch, the struggle, and the end. Only at real time, up to 60×;
   faster than that the simulation counts catches without showing them. */
const Flies={L:[],next:7,last:{},told:0,saw:0,
  calm(){return W&&W.set.flies!==false&&!Play.under&&!Lapse.on&&!Cine.on&&!Trip.on&&Play.sp<=60},
  /* a plant near you with an open trap, chosen by how strongly it lures */
  target(){const C=G.camera.position,now=performance.now()/1000,c=[];
    for(const p of W.plants){const sp=SPOT[p.spot],s=SP(p);if(!sp||!Homes.here(p)||!s.lure||p.stage!=='plant'||p.h<=0||sp.z==='cabinet'||now<(this.last[p.id]||0))continue;
      const v=Views.get(p.id);if(!v||!v.g.visible)continue;const d=v.center().distanceTo(C);if(d>520)continue;
      const os=p.organs.filter(o=>{const ov=v.org.get(o.id);return ov&&ov.anch&&openTrap(p,o)});if(!os.length)continue;
      c.push({p,v,os,w:s.lure*(d<240?3:1)*(Cam.plant===p.id?4:1)})}
    if(!c.length)return null;let r=Math.random()*c.reduce((a,b)=>a+b.w,0);for(const x of c)if((r-=x.w)<=0)return x;return c[0]},
  kind(p,o,night){let L=night?['moth','moth','gnat']:(WILDP[p.sp]||['fly']).filter(k=>k!=='ant');if(!L.length)L=['fly','fruitfly','gnat'];
    if(SP(p).trap==='snap'){L=L.filter(k=>PREY[k].len<=o.S*2.55*.6);if(!L.length)L=['fruitfly','gnat']}return pick(L)},
  /* the way in: outside the door, through it, a loop or two round the house */
  route(p,v){const sp=SPOT[p.spot],at=v.center(),R=[],g=GH;if(sp.home){const q=Homes.flyIn(sp,at);if(q)return q}
    if(/^[cwhx]\d/.test(sp.id)){const z=rnd2(DOORZ[0]+9,DOORZ[1]-9),n=1+(Math.random()*2|0);
      R.push(V3(g.x1+rnd2(170,280),rnd2(60,170),z+rnd2(-90,90)),V3(g.x1+12,rnd2(181,185),z),V3(g.x1-26,rnd2(150,176),z+rnd2(-8,8)));
      for(let i=0;i<n;i++){const k=(i+1)/(n+1);R.push(V3(clamp(lerp(g.x1-40,at.x,k)+rnd2(-70,70),Math.min(g.x0+20,at.x),g.x1-30),rnd2(115,182),clamp(lerp(z,at.z,k)+rnd2(-60,60),g.z0+15,g.z1-15)))}}
    else{const a=Math.random()*TAU,D=sp.z==='out'||sp.z==='wa_out'?rnd2(260,380):rnd2(110,160);R.push(V3(at.x+Math.cos(a)*D,at.y+rnd2(60,140),at.z+Math.sin(a)*D),V3(at.x+Math.cos(a+.7)*D*.45,at.y+rnd2(25,70),at.z+Math.sin(a+.7)*D*.45))}
    return R},
  spawn(){const t=this.target();if(!t)return null;const{p,v}=t,s=SP(p),o=s.trap==='snap'?t.os.slice().sort((a,b)=>b.S-a.S)[Math.random()*Math.min(3,t.os.length)|0]:pick(t.os),h=hourOf(),night=h>20.5||h<5.5;
    const k=this.kind(p,o,night),R=this.route(p,v),g=BUG.make(k);g.position.copy(R[0]);g.traverse(x=>{x.raycast=()=>{}});G.scene.add(g);
    /* most go for the trap; some have a look and leave, as real ones do */
    const f={g,k,p,o,R,i:1,v:V3(0,0,0),s:Math.random()*9,fate:Math.random()<.78?'eat':'look',st:'in',t:0};this.L.push(f);this.last[p.id]=performance.now()/1000+50;
    const d=v.center().distanceTo(G.camera.position);if((d<260||Cam.plant===p.id)&&this.told<2){this.told++;UI.say(`${k==='ant'?'An':'A'} ${PREY[k].n.toLowerCase()} has come in${/^[cwhx]\d/.test(SPOT[p.spot].id)?' through the vent over the door':''}. It is heading for ${pname(p)}.`)}return f},
  kill(f){G.scene.remove(f.g);this.L.splice(this.L.indexOf(f),1)},
  clear(){for(const f of[...this.L])this.kill(f)},
  /* the nearest flying insect, for the buzz you hear */
  near(){const C=G.camera.position;let b=null,bd=1e9;for(const f of this.L){const d=f.g.position.distanceTo(C);if(d<bd){bd=d;b=f}}for(const f of Visit.list)if(!f.walk&&f.st==='in'){const d=f.g.position.distanceTo(C);if(d<bd){bd=d;b=f}}return b},
  fly(f,to,dt,T,fast){const d=to.clone().sub(f.g.position),L=d.length(),sp=clamp(L*2.2,18,fast||90);d.normalize().multiplyScalar(sp);const w=sp*.42;d.x+=Math.sin(T*3.1+f.s)*w+Math.sin(T*7.7+f.s)*w*.4;d.y+=Math.cos(T*2.7+f.s*2)*w*.55;d.z+=Math.sin(T*3.9+f.s*3)*w;
    f.v.lerp(d,1-Math.exp(-dt*4.5));const was=f.g.position.clone();f.g.position.addScaledVector(f.v,dt);if(Traps.fly(f.g,f.k,was))f.v.multiplyScalar(.6);Visit.face(f.g,f.v,dt*9);BUG.pose(f.g,'fly',T);return L},
  step(dt,T){if(!W)return;
    if(Play.sp>60||Trip.on||Lapse.on||Play.under||W.set.flies===false){if(this.L.length)this.clear();return}
    if(!(Play.sp>0)||Cine.on)return;
    if(this.calm()){this.next-=dt;if(this.next<0){const h=hourOf(),night=h>20.5||h<5.5;this.next=rnd2(24,46)*(night?2.2:1);if(this.L.length<3&&Homes.now().T>(night?13:10))this.spawn()}}
    const C=G.camera.position;
    for(const f of[...this.L]){f.t+=dt;const v=Views.get(f.p.id);let ov=v&&v.org.get(f.o.id);if(f.t>90){this.kill(f);continue}
      /* nearer real size up close, a little larger far off so you can follow it */
      const L0=PREY[f.k].len;f.g.scale.setScalar(L0*clamp(f.g.position.distanceTo(C)/90,1,2.3));
      if(f.st==='out'){if(this.fly(f,f.R[f.i],dt,T)<14&&--f.i<0)this.kill(f);continue}
      const gone=()=>{f.st='out';f.i=f.R.length-1};
      if(!ov||!ov.anch||f.p.spot==='gone'||!openTrap(f.p,f.o)){const o=f.p.organs.find(o=>{const q=v&&v.org.get(o.id);return q&&q.anch&&openTrap(f.p,o)});if(o){f.o=o;ov=v.org.get(o.id)}else{gone();continue}}
      const A=ov.anch,tg=v.toWorld(ov,A.land||A.trap);
      if(f.i<f.R.length){if(this.fly(f,f.R[f.i],dt,T)<16)f.i++;continue}
      if(f.st==='in'){const hov=tg.clone().add(V3(Math.sin(f.s)*9,10+v.radius()*.2,Math.cos(f.s)*9)),L=this.fly(f,hov,dt,T,55);
        if(L<6){if(f.fate==='eat'&&Visit.take(f.g,f.p,f.o,f.k,f.v)){f.g.scale.setScalar(L0);this.L.splice(this.L.indexOf(f),1);continue}f.st='look';f.t2=rnd2(1.5,3.5)}}
      else if(f.st==='look'){f.t2-=dt;this.fly(f,tg.clone().add(V3(Math.sin(T*1.3+f.s)*7,6+Math.sin(T*2.1)*3,Math.cos(T*1.1+f.s)*7)),dt,T,30);if(f.t2<0)gone()}}},
  /* called when one of them is caught: it lives a while, fighting less and less, then dies */
  caught(b,q){if(!q||!PREY[q.k].live)return;q.t0=W.t;q.die=W.t+clamp(rnd2(45,90)*Math.max(1,Play.sp),45,1500)/86400;
    const d=b.g.position.distanceTo(G.camera.position),s=SP(b.p);if(Cam.plant!==b.p.id&&d<200&&this.saw<3){this.saw++;UI.say(`${pname(b.p)} caught ${b.k==='ant'?'an':'a'} ${PREY[b.k].n.toLowerCase()}. ${s.trap==='snap'?'It is shut in the trap, struggling, which makes the trap seal tight.':s.trap==='sticky'?'It is stuck in the glue and will struggle for a minute or so before it dies.':'It slipped into the fluid and will drown.'}`)}}};
