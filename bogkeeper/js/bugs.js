'use strict';
/* Bogkeeper: the insects. Modelled one body-length long, then scaled to real size. */
const BUG={
  geo:{},mat:null,wing:null,
  merge(list){                                            // join coloured pieces into one mesh
    const g=list.map(([m,c])=>{const b=m.build(),n=b.attributes.position.count,a=new Float32Array(n*3),k=new THREE.Color(c);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);return[b,a]});
    let v=0,t=0;for(const[b]of g){v+=b.attributes.position.count;t+=b.index.count}
    const P=new Float32Array(v*3),N=new Float32Array(v*3),C=new Float32Array(v*3),I=new Uint32Array(t);let o=0,q=0;
    for(const[b,a]of g){P.set(b.attributes.position.array,o*3);N.set(b.attributes.normal.array,o*3);C.set(a,o*3);for(let i=0;i<b.index.count;i++)I[q+i]=b.index.array[i]+o;q+=b.index.count;o+=b.attributes.position.count}
    const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));r.setAttribute('color',new THREE.BufferAttribute(C,3));r.setIndex(new THREE.BufferAttribute(I,1));return r;
  },
  init(){
    this.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.05});
    this.gloss=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.25,clearcoat:.6,clearcoatRoughness:.2});
    const vt=Bake.run(256,128,'vec4 paint(vec2 p){float v=0.;for(int i=0;i<5;i++){float f=float(i);v=max(v,ln(p.y-(.12+.18*f)-.10*sin(p.x*(2.+.5*f)+f)*p.x,.020));}v=max(v,ln(p.x-.46-.2*(p.y-.5),.016)*step(.3,p.y));v=max(v,ln(p.x-.72+.15*p.y,.014)*step(p.y,.75));float e=max(ss(.94,.99,p.y),ss(.96,.995,p.x));v=max(v,e);return vec4(vec3(.16+.84*v),1.);}',{wrapX:false});
    this.wing=new THREE.MeshPhysicalMaterial({color:0xb9b29a,alphaMap:vt,transparent:true,opacity:.75,side:THREE.DoubleSide,roughness:.18,iridescence:.9,iridescenceIOR:1.4,depthWrite:false});
    this.wool=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide});
  },
  legs(sets,len,r,col,span=.30){                          // two tripods that swing against each other
    const out=[];
    for(let t=0;t<2;t++){const M=new Mesher();
      sets.forEach((x,i)=>{for(const sd of[-1,1]){if((i+(sd>0?1:0))%2!==t)continue;const l=len[i]||len[0],f=(i-1)*.8,a=[x,-.02,sd*.07],b=vadd(a,[f*l*.35,l*.42,sd*l*.55]),c=vadd(a,[f*l*.62,-.14,sd*l*.95]),d=vadd(a,[f*l*.86,-span*.62,sd*l*1.12]);M.rod([a,vmix(a,b,.55),b],r*1.35,5);M.rod([b,vmix(b,c,.5),c],r,5);M.rod([c,d],r*.7,4)}});
      out.push(this.merge([[M,col]]))}
    return out;
  },
  build(k){
    if(this.geo[k])return this.geo[k];const B=(l)=>this.merge(l),E=()=>new Mesher(),o={};
    const R=rng(5);
    if(k==='fly'||k==='fruitfly'||k==='gnat'){
      const slim=k==='gnat',tan=k==='fruitfly',th=E(),ab=E(),hd=E(),ey=E(),br=E(),st=E();
      th.blob([.06,.03,0],[.17*(slim?.75:1),.22,.18*(slim?.62:1)],{su:18,sv:12,dir:[1,.1,0]});
      if(slim)ab.blob([-.26,-.02,0],[.075,.27,.075],{su:14,sv:12,dir:[-1,-.15,0],f:(u,v)=>1+.07*Math.sin(v*38)});else ab.blob([-.24,-.01,0],[.165,.26,.18],{su:18,sv:14,dir:[-1,-.10,0],f:(u,v)=>1+.03*Math.sin(v*30)});
      hd.blob([.31,slim?-.04:.01,0],[.10,.11,.13],{su:14,sv:10});for(const s of[-1,1]){ey.blob([.325,slim?-.02:.035,s*.085],[.085,.105,.065],{su:14,sv:10});br.rod([[.40,.04,s*.03],[.45,.02,s*.05]],slim?.010:.014,5);if(slim)br.rod([[.40,.02,s*.03],[.52,.08,s*.10],[.60,.02,s*.16]],.008,4)}
      br.rod([[.36,-.07,0],[.39,-.16,0]],.022,6);
      for(let i=0;i<(slim?14:54);i++){const a=R()*TAU,x=R.r(-.4,.2),r=x<-.05?.16:.19,c=[x,.02+Math.abs(Math.sin(a))*r*.9,Math.cos(a)*r*.85];br.rod([c,vadd(c,vnorm([-.5,Math.abs(Math.sin(a)),Math.cos(a)]),.075)],.0035,3)}
      if(!slim&&!tan)for(const z of[-.09,-.03,.03,.09])st.rod([[.20,.20-Math.abs(z)*.5,z],[.05,.215-Math.abs(z)*.5,z],[-.08,.19-Math.abs(z)*.5,z]],.012,4);
      o.body=B([[th,tan?'#9a6a30':slim?'#3a302a':'#4c4c4a'],[ab,tan?'#8a5a24':slim?'#4a3a2c':'#3c3a30'],[hd,tan?'#a87838':'#3a3834'],[ey,tan?'#a01c14':slim?'#1c1614':'#6a1a12'],[br,'#141210'],[st,'#17161a']].filter(x=>x[0].n));
      const W=E(),wl=slim?.62:.78,ww=slim?.20:.27;W.sheet(8,12,(u,v,q)=>{const y=(u-.36)*ww*Math.pow(Math.sin(PI*clamp(Math.pow(v*.97+.03,.62))),.6);q.x=-v*wl;q.z=y*2;q.y=.02*Math.sin(v*5)*(u-.5);q.u=v;q.v=u});o.wing=W.build();
      o.wp=[.06,.17*(slim?.8:1),.085];o.rest=[.10,.34,.14];o.legs=this.legs([.16,.05,-.06],slim?[.44,.5,.62]:[.34,.38,.44],slim?.011:.016,tan?'#8a6430':'#1c1a18',slim?.45:.36);o.h=slim?.26:.20;
    }else if(k==='ant'){
      const b=E(),br=E();b.blob([.34,.03,0],[.105,.14,.115],{su:14,sv:10,dir:[1,-.2,0]});b.blob([.12,.02,0],[.065,.15,.065],{su:12,sv:9,dir:[1,.1,0]});b.blob([-.03,.02,0],[.035,.04,.035],{su:8,sv:7});b.blob([-.25,.03,0],[.135,.20,.14],{su:16,sv:12,dir:[-1,.05,0],f:(u,v)=>1+.02*Math.sin(v*26)});
      for(const s of[-1,1]){br.rod([[.43,.06,s*.04],[.50,.20,s*.14]],.011,5);br.rod([[.50,.20,s*.14],[.62,.14,s*.20],[.70,.05,s*.22]],.011,5);br.rod([[.45,-.02,s*.05],[.53,-.03,s*.01]],.016,5);br.blob([.37,.08,s*.085],.022,{su:6,sv:5})}
      o.body=B([[b,'#2a1610'],[br,'#1a0e0a']]);o.legs=this.legs([.20,.12,.04],[.36,.38,.46],.012,'#20110c',.34);o.h=.20;o.gl=1;
    }else if(k==='cricket'){
      const b=E(),d=E(),l=E(),w=E();b.blob([.0,.0,0],[.13,.36,.13],{su:16,sv:14,dir:[1,0,0],f:(u,v)=>1+.04*Math.sin(v*34)});b.blob([.30,.03,0],[.135,.12,.135],{su:14,sv:10,dir:[1,0,0]});b.blob([.42,.02,0],[.12,.09,.12],{su:14,sv:10,dir:[1,0,0]});
      for(const s of[-1,1]){d.blob([.45,.06,s*.085],.030,{su:8,sv:6});d.rod([[.49,.05,s*.03],[.70,.25,s*.14],[.95,.30,s*.28]],.006,4);l.rod([[-.05,.0,s*.12],[-.28,.26,s*.18],[-.34,.28,s*.19]],t=>.055*(1-t*.62),7);l.rod([[-.34,.28,s*.19],[-.46,-.02,s*.20],[-.52,-.16,s*.21]],.015,5);d.rod([[-.36,.0,s*.05],[-.52,.04,s*.12]],.009,4);w.sheet(4,6,(u,v,q)=>{q.x=.20-v*.46;q.y=.12-.02*v+.02*u;q.z=s*(.01+u*.11)})}
      o.body=B([[b,'#7a5a30'],[d,'#1c1410'],[l,'#86663a'],[w,'#5c4224']]);o.legs=this.legs([.26,.16],[.26,.28],.013,'#7a5a30',.28);o.h=.18;
    }else if(k==='moth'){
      const b=E(),w=E(),e=E();b.blob([-.12,0,0],[.075,.28,.075],{su:12,sv:10,dir:[1,0,0]});b.blob([.16,.02,0],[.11,.13,.11],{su:12,sv:9,dir:[1,0,0]});b.blob([.29,.02,0],[.07,.06,.075],{su:10,sv:8});
      for(const s of[-1,1]){e.blob([.31,.04,s*.055],.028,{su:8,sv:6});e.rod([[.33,.05,s*.02],[.44,.14,s*.10],[.52,.14,s*.19]],.007,4);w.sheet(10,10,(u,v,q)=>{const l=.80*v,z=.03+u*(.06+.36*Math.pow(v,.75));q.x=.20-l*(.92-.22*u);q.y=.12-u*.10-.03*v;q.z=s*z},{flip:s<0})}
      o.body=B([[b,'#b8a888'],[w,'#cbbfa2'],[e,'#2c241c']]);o.legs=this.legs([.16,.08,.0],[.2,.22,.26],.010,'#8a7a5c',.22);o.h=.14;o.wool=1;
    }else if(k==='worm'){const M=E();for(let i=0;i<7;i++){const p=[],a=R()*TAU;for(let j=0;j<=10;j++){const t=j/10;p.push([Math.cos(a)*(t-.5)*.8+R.n()*.05,.05+i*.022+Math.sin(t*7+i)*.04,Math.sin(a)*(t-.5)*.5+Math.sin(t*9+i)*.07])}M.rod(p,.022,5)}o.body=B([[M,'#5c1410']]);o.h=.04;
    }else if(k==='pellet'){const M=E();M.blob([0,0,0],.5,{su:14,sv:10,f:(u,v)=>1+.06*Math.sin(u*31+v*17)});o.body=B([[M,'#6a4226']]);o.h=.5;
    }else if(k==='ham'){const M=E();M.blob([0,0,0],[.42,.10,.30],{su:16,sv:8,f:(u,v)=>1+.10*Math.sin(u*TAU*3)});o.body=B([[M,'#d98a86']]);o.h=.1}
    return this.geo[k]=o;
  },
  make(k){
    const d=this.build(k),g=new THREE.Group(),i=new THREE.Group();g.add(i);const b=new THREE.Mesh(d.body,d.wool?this.wool:d.gl?this.gloss:this.mat);b.castShadow=b.receiveShadow=true;i.add(b);g.u={i,wings:[],legs:[]};
    if(d.wing)for(const s of[-1,1]){const p=new THREE.Group();p.position.set(d.wp[0],d.wp[1],d.wp[2]*s);const w=new THREE.Mesh(d.wing,this.wing);w.scale.z=s;p.add(w);i.add(p);g.u.wings.push([p,s])}
    if(d.legs)for(const l of d.legs){const m=new THREE.Mesh(l,this.mat);m.castShadow=true;i.add(m);g.u.legs.push(m)}
    i.position.y=d.h;const L=PREY[k].len;g.scale.setScalar(L);g.kind=k;this.pose(g,'rest',0);return g;
  },
  pose(g,st,t,f=1){                                        // rest, walk, fly, stuck (f: how hard it still fights), dead
    const u=g.u,r=this.geo[g.kind].rest,burst=Math.sin(t*2.1)>.2+.75*(1-f);
    for(const[p,s]of u.wings){if(st==='fly'){const f=Math.sin(t*190)*1.15;p.rotation.set(f*s,-s*1.25,0)}else if(st==='stuck')p.rotation.set((.25+Math.sin(t*60)*.35*f*(burst?1:0))*s,-s*.55,0);else if(st==='dead')p.rotation.set(.32*s,-s*.95,.12);else p.rotation.set(-.06*s,-s*(r?r[1]:.3)*.55,-.10)}
    u.legs.forEach((m,i)=>{const a=st==='walk'?Math.sin(t*26+i*PI)*.22:st==='stuck'?Math.sin(t*17+i*2)*.16*f*(burst?1:.15):st==='dead'?(i%2?.18:-.18):0;m.rotation.y=a});
    u.i.rotation.z=st==='stuck'?Math.sin(t*11)*.07*f*(Math.sin(t*1.7)>.75*(1-f)?1:0):st==='dead'?.1:0;
  }
};

/* visitors that fly or walk in while you watch */
const Visit={
  list:[],
  add(p,o,k){
    const v=Views.get(p.id),ov=v&&v.org.get(o.id);if(!ov||!ov.anch||this.list.length>8)return false;
    const g=BUG.make(k),walk=k==='ant',a=Math.random()*TAU,tgt=v.toWorld(ov,ov.anch.land||ov.anch.trap);g.position.copy(tgt).add(walk?new THREE.Vector3(Math.cos(a)*6,-2,Math.sin(a)*6):new THREE.Vector3(Math.cos(a)*38,16+Math.random()*16,Math.sin(a)*24+14));
    if(walk&&ov.anch.path){g.position.copy(v.toWorld(ov,ov.anch.path[0])).add(new THREE.Vector3(Math.cos(a)*2.4,0,Math.sin(a)*2.4))}
    G.scene.add(g);this.list.push({g,p,o,k,walk,st:'in',t:0,s:Math.random()*9,v:new THREE.Vector3(),from:g.position.clone()});return true;
  },
  /* a fly that came in on its own (Flies) and has reached its trap */
  take(g,p,o,k,vel){if(this.list.length>8)return false;this.list.push({g,p,o,k,walk:false,st:'in',t:0,s:Math.random()*9,v:vel.clone(),from:g.position.clone(),wild:1});return true},
  step(dt,T){
    for(const b of[...this.list]){
      const v=Views.get(b.p.id),ov=v&&v.org.get(b.o.id);b.t+=dt;const drop=()=>{G.scene.remove(b.g);this.list.splice(this.list.indexOf(b),1)};
      if(!ov||!ov.anch||b.t>40){drop();continue}
      if(b.ls===undefined)b.ls=.3+Math.random()*.55;const A=ov.anch,s=SP(b.p),box=s.trap==='snap'&&A.hit,tg=box&&!b.over?b.walk?v.toWorld(ov,A.path[Math.min(b.pi||0,A.path.length-1)]):Traps.above(v,ov):s.trap==='sticky'&&A.on?v.toWorld(ov,A.on(b.ls,.02)):s.trap==='pit'&&!b.over&&!b.walk?(()=>{const l=v.toWorld(ov,A.land),c=v.toWorld(ov,A.trap),d=l.clone().sub(c),late=b.t>7;return l.add(d.setY(0).setLength(late?.2:Math.max(1.2,(A.H||6)*.12))).add(new THREE.Vector3(0,late?4:1.2,0))})():v.toWorld(ov,A.land||A.trap);
      if(b.st==='in'){
        const d=tg.clone().sub(b.g.position),L=d.length(),was=b.g.position.clone();
        if(b.walk&&s.trap==='pit'&&A.tube){BUG.pose(b.g,'walk',T);if(Pits.walk(b,v,ov,dt)){b.st='on';b.t2=0}}
        else if(b.walk){b.g.position.addScaledVector(d.normalize(),Math.min(L,dt*3));if(L>.1)this.face(b.g,d,dt*8);BUG.pose(b.g,'walk',T);if(L<.1){if(box&&(b.pi=(b.pi||0)+1)<A.path.length)continue;b.st='on';b.t2=0}}
        else{const sp=clamp(L*1.5,4,34);d.normalize().multiplyScalar(sp);const w=Math.min(1,L/14);d.x+=Math.sin(T*3.1+b.s)*16*w+Math.sin(T*7.7+b.s)*7*w;d.y+=Math.cos(T*2.7+b.s*2)*10*w;d.z+=Math.sin(T*3.9+b.s*3)*14*w;b.v.lerp(d,1-Math.exp(-dt*5));b.g.position.addScaledVector(b.v,dt);this.face(b.g,b.v,dt*9);BUG.pose(b.g,'fly',T);if(box){if(Traps.fly(b.g,b.k,was))b.v.multiplyScalar(.6);Traps.detour(b,v,ov,L,dt);if(b.out>0);else if(!b.over){if(L<1.2)b.over=1}else if(L<.5+PREY[b.k].len*.5){b.st='on';b.t2=0}}else if(s.trap==='pit'&&A.tube&&(!(b.over&&b.t>7)&&Traps.fly(b.g,b.k,was,b.over?ov:null)&&(b.v.multiplyScalar(.6),b.v.y+=dt*30),!b.over)){if(L<1)b.over=1}else if(L<.35){b.st='on';b.t2=0;b.g.position.copy(tg)}}
      }else if(b.st==='on'){
        b.t2+=dt;const wait=s.trap==='snap'?1.7:s.trap==='sticky'?.15:2.1,k=clamp(b.t2/wait);
        if(box){Traps.stand(b,ov,b.walk?lerp(.06,.36+.2*Math.sin(b.s),k):lerp(.95,.38+.2*Math.sin(b.s),k),dt);BUG.pose(b.g,'walk',T)}else{const to=s.trap==='sticky'?tg:v.toWorld(ov,A.trap);
        const p=tg.clone().lerp(to,s.trap==='pit'?smooth(.55,1,k):k*.9);if(s.trap==='pit')p.add(new THREE.Vector3(0,Math.sin(PI*smooth(.55,1,k))*PREY[b.k].len*.45,0)).add(new THREE.Vector3(Math.sin(b.t2*3)*.12*(1-k),0,Math.cos(b.t2*2.3)*.12*(1-k)));if(s.trap==='pit'){const f=p.clone().sub(b.g.position);if(k<.55)f.copy(v.toWorld(ov,A.trap)).sub(p);Pits.stance(b.g,f,new THREE.Vector3(0,1,0),dt*7)}else this.face(b.g,p.clone().sub(b.g.position),dt*7);b.g.position.copy(p);BUG.pose(b.g,'walk',T)}
        if(k>=1){if(s.trap==='snap'&&!b.one){b.one=1;b.t2=wait*.55;if(Ev.hair)Ev.hair(b.p,b.o);continue}b.st='caught';b.t3=0}
      }else{b.t3+=dt;if(s.trap==='pit'){const e=clamp(b.t3/.5);Pits.slide(b.g,b.k,v,ov,e*e,b.t3*6);if(e>=1){this.got(b);Snd.plop();drop()}}else{this.got(b);drop()}}
    }
  },
  got(b){if(openTrap(b.p,b.o)&&catchPrey(b.p,b.o,b.k,true)==='ok'){const q=b.o.prey[b.o.prey.length-1];if(SP(b.p).trap==='sticky'){q.s=b.ls;q.q=0;q.a=-b.g.rotation.y}Traps.keep(b,q);Flies.caught(b,q)}},
  face(g,d,k){if(d.lengthSq()<1e-6)return;const a=Math.atan2(-d.z,d.x);let e=a-g.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));g.rotation.y+=e*Math.min(1,k)}
};
