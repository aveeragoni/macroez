'use strict';
/* Bogkeeper: the greenhouse grows longer. Up to three wings go on at the west end, one at a time, each four bays long with a partition and an
   open doorway between. W.ext is how many are built. GH itself stays the size it was first built. */
const WING_W=224;
const WINGS=[
 {name:'First wing',z:'warm',price:400,about:'Two benches and two rows of hanging baskets. The front baskets have holes in the roof above them.'},
 {name:'Second wing',z:'cold',price:900,about:'Long benches front and back. Trumpets, flytraps and sundews get a proper winter in here.'},
 {name:'Third wing',z:'warm',price:1500,about:'Another warm wing, with baskets and benches like the first. The greenhouse is now eleven metres long.'}];
WINGS.forEach((w,i)=>{w.k=i+1;w.x1=GX0-i*WING_W;w.x0=w.x1-WING_W;w.box={x0:w.x0,x1:w.x1,z0:GH.z0,z1:GH.z1,eave:GH.eave,ridge:GH.ridge,mode:0};
  const a=w.spots=[],add=(id,x,y,zz,o)=>a.push({id:'x'+w.k+id,wg:w.k,z:w.z,x,y,zz,hb:w.box,...o});
  for(const[r,zz]of[[0,-27],[1,-2],[2,198],[3,223]])for(let n=0;n<7;n++)add(r+'_'+n,w.x0+25+n*29,81.6,zz);
  if(w.z==='warm'){for(let n=0;n<4;n++)add('h0'+n,w.x0+37+n*50,150,-6,{hook:1,hole:1});for(let n=0;n<3;n++)add('h1'+n,w.x0+52+n*60,186,212,{hook:1})}
  for(const s of a)SPOT[s.id]=s});
/* the doorways in the partitions: z from, z to */
const WDOOR=[[14,70],[72,136],[72,136]];
/* everything bought for the land: free in the sandbox and for players who own the "land" pack */
const landFree=()=>W.sandbox||Paid.has('land');
const Wing={n:0,g:null,
  /* the way through the doorways between two places in the greenhouse */
  gates:[{x:GH.part,p:[[42,135],[-22,135]]},{x:GX0,p:[[-118,46],[-170,44],[-232,44]]},{x:GX0-WING_W,p:[[GX0-WING_W+32,104],[GX0-WING_W-32,104]]},{x:GX0-2*WING_W,p:[[GX0-2*WING_W+32,104],[GX0-2*WING_W-32,104]]}],
  cross(fx,tx){const L=this.gates.filter(g=>fx<g.x!==tx<g.x);return fx>tx?L.flatMap(g=>g.p):L.reverse().flatMap(g=>g.p.slice().reverse())},
  at(x){return x>=GX0?null:WINGS[Math.min(this.n,Math.floor((GX0-x)/WING_W)+1)-1]||null},
  west(){return GX0-this.n*WING_W},
  stand(s){return{x:s.x,z:s.zz<90?13+FP.R+(s.hook?2:14):184-FP.R-(s.hook?2:12)}},
  /* what you bump into: the far wall, the partitions (a little wider open than they look) and the benches at the back */
  base(b){FP.base0=b;const L=b.slice();L[1]=[-3000,this.west(),-900,900];for(let k=1;k<=this.n;k++){const w=WINGS[k-1],d=WDOOR[k-1];L.push([w.x1-2,w.x1+2,-900,d[0]-(k>1?5:1)],[w.x1-2,w.x1+2,d[1]+6,900],[w.x0,w.x1,184,900])}return L},
  price(){return landFree()?0:WINGS[this.n]?WINGS[this.n].price:0},
  buy(){const w=WINGS[W.ext||0];if(!w)return;const c=landFree()?0:w.price;if(W.money<c)return UI.say('That costs $'+c+'.');W.money-=c;W.ext=(W.ext||0)+1;Farm.sync();Snd.good();goal('wing'+W.ext);
    say(null,'The '+w.name.toLowerCase()+' is built: '+w.spots.length+' new places for plants. '+(W.ext===1?'Walk past the foot of the stairs in the cold house to get to it.':'Keep walking west to get to it.'),'good');UI.cash();UI.sheet(null);G.shadowDirty=3;Save.write()},
  sync(){const n=Math.min(WINGS.length,W.ext||0);for(let i=SPOTS.length-1;i>=0;i--)if(SPOTS[i].wg&&SPOTS[i].wg>n)SPOTS.splice(i,1);
    for(const w of WINGS)if(w.k<=n&&!SPOTS.includes(w.spots[0]))SPOTS.push(...w.spots);
    if(!this.g||this.n!==n){this.n=n;this.build()}else this.sign();
    if(FP.base0)FP.base=this.base(FP.base0);World.rainL.position.x=(this.west()-GX0)/2;World.rainL.scale.x=1+(GX0-this.west())/890},
  /* ---------- building ---------- */
  free(g){G.scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose()})},
  build(){if(this.g)this.free(this.g);const g=this.g=new THREE.Group();G.scene.add(g);World.west.visible=this.n===0;
    for(let k=1;k<=this.n;k++){this.wing(g,WINGS[k-1]);this.part(g,WINGS[k-1].x1,...WDOOR[k-1])}
    if(this.n)g.add(World.endWall(this.west()));this.sign();G.shadowDirty=3},
  add(g,geo,m,cast=true){const x=new THREE.Mesh(geo,m);x.castShadow=cast;x.receiveShadow=true;g.add(x);return x},
  glass(g,geo,m,order=3){const x=new THREE.Mesh(geo,m);x.renderOrder=order;x.raycast=()=>{};g.add(x);return x},
  /* glass with its own roof holes: everything else is shared with the old panes */
  glassM(k){this.gm=this.gm||{};if(this.gm[k])return this.gm[k];const a=World.glassM,m=this.gm[k]=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader});
    m.uniforms={...a.uniforms,uHole:{value:[0,1,2,3,4,5].map(()=>new THREE.Vector4(0,-9999,0,0))}};return m},
  wing(g,w){const H=GH,x0=w.x0,x1=w.x1,B=new Beams(),paint=World.paint,wood=World.wood,rs=World.rs;
    for(let i=0;i<4;i++){const x=x0+i*56;B.add([x,H.sill,H.z0],[x,H.eave,H.z0],4.4,7,[0,0,1]).add([x,H.eave,H.z0],[x,H.ridge,H.z1],3.6,8).add([x+28,H.sill,H.z0],[x+28,H.eave,H.z0],1.5,3,[0,0,1]).add([x+28,H.eave+3,H.z0],[x+28,H.ridge+3,H.z1],1.5,3)}
    B.box(x0-3,H.sill-5,H.z0-6,x1,H.sill,H.z0+6).box(x0-3,H.eave-4,H.z0-5,x1,H.eave+5,H.z0+4).box(x0,138,H.z0-1,x1,139.6,H.z0+1.4);for(const z of[30,140])B.add([x0,H.roofY(z)-5,z],[x1,H.roofY(z)-5,z],3,5);
    for(let i=0;i<16;i++)B.box(x0+i*14+.2,-6,H.z0-2,x0+i*14+13.8,H.sill-4,H.z0+1);this.add(g,B.build(),paint);
    // the panes of one wing are one mesh
    const gl=this.glassM(w.k),P=[],N=[],U=[],I=[],quad=(a,b,c,d,n)=>{const k=P.length/3;P.push(...a,...b,...c,...d);for(let i=0;i<4;i++)N.push(...n);U.push(0,0,1,0,1,1,0,1);I.push(k,k+1,k+2,k,k+2,k+3)};
    const rn=[0,Math.cos(rs),-Math.sin(rs)];for(let i=0;i<4;i++){const a=x0+i*56+1,b=a+54;for(const[y0,y1]of[[H.sill,138],[139.6,H.eave-4]])quad([a,y0,H.z0],[b,y0,H.z0],[b,y1,H.z0],[a,y1,H.z0],[0,0,1]);quad([a,H.eave+1,H.z0],[b,H.eave+1,H.z0],[b,H.ridge+1,H.z1],[a,H.ridge+1,H.z1],rn)}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setIndex(I);this.glass(g,q,gl);
    const rl=Math.hypot(H.z1-H.z0,H.ridge-H.eave);if(w.z==='warm'){const sc=this.glass(g,new THREE.PlaneGeometry(WING_W-6,rl),World.shade.material,2);sc.position.set((x0+x1)/2,(H.eave+H.ridge)/2-7,(H.z0+H.z1)/2);sc.rotation.x=-PI/2-rs}
    const fg=new THREE.PlaneGeometry(WING_W,H.z1-H.z0+40),uv=fg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*.5+w.k*.37);const f=this.add(g,fg,World.floorM,false);f.rotation.x=-PI/2;f.position.set((x0+x1)/2,0,(H.z0+H.z1)/2+20);
    // benches
    const D=new Beams(1/70),bench=(y,z0,z1)=>{const a=x0+8,b=x1-8,n=6,s=(z1-z0+1.3)/n;for(let i=0;i<n;i++)D.box(a,y-2.2,z0+i*s,b,y,z0+i*s+s-1.3);D.box(a,y-9,z1-1,b,y-2.3,z1+1).box(a,y-9,z0-1,b,y-2.3,z0+1);for(let i=0;i<=3;i++){const x=lerp(a+3,b-3,i/3);D.box(x-2.5,0,z0+.5,x+2.5,y-2.3,z0+5.5).box(x-2.5,0,z1-6,x+2.5,y-2.3,z1-1).box(x-2,y-9,z0,x+2,y-2.4,z1).box(x-1.8,21,z0,x+1.8,25,z1)}for(let i=0;i<4;i++)D.box(a,25,z0+3+i*(z1-z0-4)/4,b,26.6,z0+3+i*(z1-z0-4)/4+11)};
    bench(81.6,-43,13);bench(81.6,184,236);this.add(g,D.build(),wood);
    if(w.z==='warm'){const R=new Mesher(),pipe=(y,z,n)=>{R.rod([[x0+8,y,z],[(x0+x1)/2,y,z],[x1-8,y,z]],.95,14);for(let i=0;i<n;i++){const x=x0+20+i*(WING_W-40)/(n-1);R.rod([[x,y,z],[x,H.roofY(z)-3,z]],.35,8)}};pipe(196.05,-6,4);pipe(232.05,212,3);this.add(g,R.build(),SH.wire);
      const rub=this.rub||(this.rub=new THREE.MeshStandardMaterial({color:0x1a1b1a,roughness:.7}));w.spots.filter(s=>s.hole).forEach((s,i)=>{const y=H.roofY(s.zz);gl.uniforms.uHole.value[i].set(s.x,y,s.zz,6.5);const c=this.add(g,new THREE.TorusGeometry(7.1,1.1,10,40),rub);c.position.set(s.x,y,s.zz);c.rotation.x=-PI/2-rs})}},
  /* a glass partition across the house with an open doorway from z a to z b */
  part(g,x,a,b){const H=GH,B=new Beams(),dry=World.dryM,m=(H.sill+H.eave)/2,h=H.eave-H.sill;
    for(const z of[H.z0+3,a-2,b+2,H.z1-3])B.add([x,0,z],[x,H.roofY(z),z],4,4,[0,0,1]);B.add([x,H.eave,H.z0],[x,H.eave,H.z1],4,6).add([x,H.sill,H.z0],[x,H.sill,a-2],3.4,4).add([x,H.sill,b+2],[x,H.sill,H.z1],3.4,4);
    const n=Math.round((H.z1-b)/52);for(let i=1;i<n;i++){const z=lerp(b+2,H.z1,i/n);B.add([x,H.sill,z],[x,H.eave,z],1.5,3,[0,0,1])}
    for(const[p,q]of a>30?[[16,a-4],[b+4,H.z1]]:[[b+4,H.z1]])for(let z=p;z<q-1;z+=14)B.box(x-1.2,0,z+.2,x+1.2,H.sill-4,Math.min(q,z+13.8));this.add(g,B.build(),World.paint);
    for(const[p,q]of[[H.z0,a-4],[b+4,H.z1]]){const w=this.glass(g,new THREE.PlaneGeometry(q-p,h),dry);w.position.set(x,m,(p+q)/2);w.rotation.y=PI/2}
    const t=this.glass(g,World.gableG(),dry);t.position.x=x},
  /* a board on the far wall: the next wing */
  sign(){if(this.sg){G.scene.remove(this.sg);this.sg.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map)o.material.map.dispose()});this.sg=null}World.clk=World.clk.filter(c=>!c.wing);const w=WINGS[this.n];if(!w)return;
    const cv=document.createElement('canvas');cv.width=512;cv.height=320;const x=cv.getContext('2d');x.fillStyle='#efe6cc';x.fillRect(0,0,512,320);x.strokeStyle='#6c5a37';x.lineWidth=10;x.strokeRect(5,5,502,310);x.fillStyle='#2f3a1c';x.textAlign='center';x.font='700 43px Alegreya, Georgia, serif';x.fillText('Room for a '+(this.n?w.name.toLowerCase():'new wing'),256,104);
    x.font='500 40px "Alegreya Sans", sans-serif';x.fillText(w.spots.length+' places, '+(w.z==='warm'?'warm':'cold')+' house',256,170);x.fillStyle='#9c1c3d';x.font='700 54px "Alegreya Sans", sans-serif';x.fillText(landFree()?'Free':'$'+w.price,256,256);
    const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=this.sg=new THREE.Group(),bd=new THREE.Mesh(new THREE.BoxGeometry(50,32,2.4),World.wood),fc=new THREE.Mesh(new THREE.PlaneGeometry(47.5,29.6),new THREE.MeshStandardMaterial({map:t,roughness:.8}));fc.position.z=1.3;bd.castShadow=true;m.add(bd,fc);
    m.position.set(this.west()+4,118,this.n?120:34);m.rotation.y=PI/2;G.scene.add(m);World.clk.push({o:m,a:'farm',n:'Make the greenhouse longer',get h(){return(landFree()?'Free':'$'+w.price)+'. Click to see the plans'},wing:1})}};
Object.assign(World,{
  gableG(){const g=GH,q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([0,g.eave,g.z0,0,g.eave,g.z1,0,g.ridge,g.z1],3));q.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1],2));q.setAttribute('normal',new THREE.Float32BufferAttribute([1,0,0,1,0,0,1,0,0],3));return q},
  /* the glass end of the house, at whichever x it is now */
  endWall(x){const g=GH,E=new THREE.Group(),B=new Beams();for(const z of[-10,42,94,146,198])B.add([x,g.sill,z],[x,g.roofY(z),z],3,4.4,[0,0,1]);B.add([x,g.sill-2,g.z0],[x,g.sill-2,g.z1],7,5).add([x,g.eave,g.z0],[x,g.eave,g.z1],3,5);
    for(let z=g.z0+2;z<g.z1-1;z+=14)B.box(x-1.5,-6,z+.2,x+1.5,g.sill-4,Math.min(g.z1,z+13.8));Wing.add(E,B.build(),this.paint);
    const p=Wing.glass(E,new THREE.PlaneGeometry(g.z1-g.z0-2,g.eave-g.sill),this.glassM);p.position.set(x,(g.sill+g.eave)/2,(g.z0+g.z1)/2);p.rotation.y=PI/2;Wing.glass(E,this.gableG(),this.glassM).position.x=x;return E}});
/* the farm's own functions learn about the wings */
{const st=Farm.stand,sy=Farm.sync;Farm.stand=function(s){return s.wg?Wing.stand(s):st.call(this,s)};Farm.sync=function(){Wing.sync();sy.call(this)}}
for(const w of WINGS){AREAS.push(['x'+w.k,w.name]);if(w.z==='warm')AREAS.push(['x'+w.k+'h',w.name+' baskets'])}
GOALS.push(['wing1','Room to grow','Build a wing on the greenhouse',25],['wing3','The long house','Build all three wings',80]);
/* everything you can build, on one sheet */
const BUILD_SECT=[];
SHEETS.farm=function(){const E=W.exp||{},all=SPOTS.filter(s=>!s.home),n=all.length,full=all.filter(s=>plantAt(s.id)).length,fr=landFree(),cost=c=>fr?'free':'$'+c,
  zt=z=>z==='out'?'outdoors':z==='warm'?'heated like the warm house':'frost-free like the cold house';
  return['Build',`<p>You have ${n} places for plants at the greenhouse and ${full} are in use.</p><h3>A longer greenhouse</h3><ul class="rows farm">${WINGS.map(w=>{const has=(W.ext||0)>=w.k,next=(W.ext||0)===w.k-1;
    return`<li><div><b>${w.name}</b><span>${w.spots.length} places, ${zt(w.z)}. ${w.about}</span></div>${has?'<b class="ok">Built</b>':next?`<button data-a="wing">Build, ${cost(w.price)}</button>`:'<span>Build the '+WINGS[w.k-2].name.toLowerCase()+' first</span>'}</li>`}).join('')}</ul>`+
  `<h3>Outside the east door</h3><ul class="rows farm">${FARM.map(f=>{const has=E[f.id],need=f.need&&!E[f.need];
    return`<li><div><b>${f.name}</b><span>${Farm.places(f)} places, ${zt(f.z)}. ${f.about}</span></div>${has?'<b class="ok">Built</b>':need?'<span>Build the '+FX[f.need].name.toLowerCase()+' first</span>':`<button data-a="build" data-v="${f.id}">Build, ${cost(f.price)}</button>`}</li>`}).join('')}</ul>`+BUILD_SECT.map(f=>f()).join('')]};
Object.assign(UI.A,{wing(){Wing.buy()}});
HOW.farm[0]='Build';HOW.farm[1].unshift(['Make the greenhouse longer','A board hangs on the west end wall, by the foot of the stairs. Each of the three wings adds about thirty places, warm or cold.','farm']);
