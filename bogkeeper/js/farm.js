'use strict';
/* Bogkeeper: the farm. A door in the east end of the greenhouse opens on a yard. Build a bog garden, a highland house and
   growing tunnels there, one at a time, until there is room for a few hundred plants. Everything in cm, south is -z. */
const DOORZ=[128,176],PATHX=700;
const FARM=[
 {id:'bog',name:'Bog garden',price:200,z:'out',x0:300,x1:660,z0:-150,z1:100,kind:'beds',
  about:'Two raised beds of peat and sand outside. Trumpets, flytraps and Cape sundews grow in the ground here, rained on and frosted as they would be in the wild. Nepenthes, Cephalotus and Heliamphora would not live through a winter outside.'},
 {id:'high',name:'Highland house',price:650,z:'warm',x0:740,x1:1160,z0:40,z1:230,kind:'glass',mode:1,eave:200,ridge:300,
  about:'A freestanding glasshouse on the same heating as the warm house, with long benches and a row of hanging baskets. Room for a proper Nepenthes collection.'},
 {id:'tun1',name:'Growing tunnel',price:1600,z:'cold',x0:740,x1:1520,z0:-390,z1:-70,kind:'tunnel',mode:2,eave:0,ridge:300,
  about:'A long polythene tunnel kept frost-free like the cold house, with three-row benches down both sides. A nursery.'},
 {id:'tun2',name:'Second tunnel',price:2800,z:'cold',x0:740,x1:1520,z0:-760,z1:-440,kind:'tunnel',need:'tun1',mode:2,eave:0,ridge:300,
  about:'Another tunnel the same size. With both of them you are running a carnivorous plant farm.'}];
const FX=Object.fromEntries(FARM.map(f=>[f.id,f]));
const Farm={built:{},box:[],marks:null,
  /* planting places of one expansion */
  spots(f){const a=[],id=f.id==='bog'?'gb':f.id==='high'?'gh':f.id==='tun1'?'gt':'gu';
    if(f.kind==='beds')for(const[b,z0,z1]of[[0,20,100],[1,-150,-70]])for(const[r,zz]of[[0,z0+20],[1,z1-20]])for(let i=0;i<9;i++)a.push({id:id+b+r+'_'+i,z:f.z,x:322+i*39.5,y:35,zz,wild:1,bed:1});
    if(f.kind==='glass'){for(const[b,rows]of[[0,[60,90]],[1,[180,210]]])rows.forEach((zz,r)=>{for(let i=0;i<12;i++)a.push({id:id+b+r+'_'+i,z:f.z,x:772+i*31.5,y:81.6,zz})});
      for(let k=0;k<4;k++)for(const[j,zz]of[[0,104],[1,166]])a.push({id:id+'h'+j+k,z:f.z,hook:1,x:800+k*90,y:150,zz})}
    if(f.kind==='tunnel'){const L=[f.z0+26,f.z0+54,f.z0+82,f.z1-82,f.z1-54,f.z1-26];L.forEach((zz,r)=>{for(let i=0;i<23;i++)a.push({id:id+r+'_'+i,z:f.z,x:772+i*32,y:81.6,zz})})}
    return a},
  places(f){return this.spots(f).length},
  /* a saved game names places in buildings that are not built yet when it loads: make the places first */
  spotsFor(E){for(const f of FARM)if(E&&E[f.id])for(const s of this.spots(f))if(!SPOT[s.id]){SPOTS.push(s);SPOT[s.id]=s}},
  /* where a point is: the greenhouse, the yard, or inside one of the buildings */
  where(x,z){if(x<GH.x1)return'gh';for(const f of FARM)if(this.built[f.id]&&f.kind!=='beds'&&x>f.x0&&x<f.x1&&z>f.z0&&z<f.z1)return f.id;return'yard'},
  zoneAt(x,z){const w=this.where(x,z);return w==='yard'?'out':FX[w]?FX[w].z:'warm'},
  aisle(f){return(f.z0+f.z1)/2},
  /* where to stand to work on a plant, and the way to get there from where you are */
  stand(s){for(const f of FARM){if(!this.built[f.id])continue;const sp=this.spots(f).find(q=>q.id===s.id);if(!sp)continue;
      if(f.kind==='beds'){const bed=s.zz>-10?[20,100]:[-150,-70];return{f,x:s.x,z:Math.abs(s.zz-bed[0])<Math.abs(s.zz-bed[1])?bed[0]-40:bed[1]+40}}
      const a=this.aisle(f),half=f.kind==='glass'?14:30;return{f,x:clamp(s.x,f.x0+40,f.x1-40),z:s.zz<a?a-half:a+half}}return null},
  route(fx,fz,tx,tz,tf){const way=[],from=this.where(fx,fz),to=tf&&tf.kind!=='beds'?tf.id:tx<GH.x1?'gh':'yard',door=f=>[[f.x0+40,this.aisle(f)],[f.x0-40,this.aisle(f)]],dm=(DOORZ[0]+DOORZ[1])/2;let cz=fz;
    if(from===to&&from!=='yard')return way;
    if(FX[from]){way.push(...door(FX[from]));cz=this.aisle(FX[from])}
    if(from==='gh'){way.push(...Wing.cross(fx,GH.x1),[GH.x1-40,dm],[GH.x1+50,dm]);cz=dm}
    if(to==='gh'){if(from!=='gh')way.push([PATHX-20,cz],[PATHX-20,dm],[GH.x1+50,dm],[GH.x1-40,dm]);return way}
    if(FX[to]){const a=this.aisle(FX[to]);way.push([PATHX,cz],[PATHX,a],...door(FX[to]).reverse())}
    else if(tf)way.push([PATHX-20,cz],[PATHX-20,tz]);
    return way},
  /* ---------- building ---------- */
  sync(){const W2=W.exp||{};for(const f of FARM){const has=!!W2[f.id];if(has&&!this.built[f.id])this.build(f);else if(!has&&this.built[f.id])this.raze(f)}this.plots();this.walls()},
  buy(id){const f=FX[id];if(!f||(W.exp||{})[id])return;if(f.need&&!(W.exp||{})[f.need])return UI.say('Build the '+FX[f.need].name.toLowerCase()+' first.');const c=landFree()?0:f.price;if(W.money<c)return UI.say('That costs $'+c+'.');
    W.money-=c;(W.exp=W.exp||{})[id]=W.t||1e-6;this.sync();Snd.good();goal('farm'+FARM.indexOf(f));say(null,'The '+f.name.toLowerCase()+' is built: '+this.places(f)+' new places for plants. Walk out of the door in the east end to see it.','good');UI.sheet(null);G.shadowDirty=3;Save.write()},
  raze(f){const b=this.built[f.id];if(!b)return;G.scene.remove(b.g);b.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});for(const s of b.spots){const i=SPOTS.indexOf(s);if(i>=0)SPOTS.splice(i,1);delete SPOT[s.id]}delete this.built[f.id]},
  build(f){const g=new THREE.Group(),sp=this.spots(f).map(s=>SPOT[s.id]||(SPOTS.push(s),SPOT[s.id]=s));this.built[f.id]={g,spots:sp};G.scene.add(g);
    const add=(geo,m,cast=true)=>{const x=new THREE.Mesh(geo,m);x.castShadow=cast;x.receiveShadow=true;g.add(x);return x},wood=World.wood,paint=World.paint;
    if(f.kind==='beds'){const B=new Beams(1/60);for(const[z0,z1]of[[20,100],[-150,-70]]){B.box(f.x0,-6,z0-15,f.x1,35,z0).box(f.x0,-6,z1,f.x1,35,z1+15).box(f.x0-15,-6,z0-15,f.x0,35,z1+15).box(f.x1,-6,z0-15,f.x1+15,35,z1+15);
        const s=add(new THREE.PlaneGeometry(f.x1-f.x0,z1-z0),this.bedM(),false);s.rotation.x=-PI/2;s.position.set((f.x0+f.x1)/2,34.6,(z0+z1)/2)}add(B.build(),wood)}
    else{const fl=add(new THREE.BoxGeometry(f.x1-f.x0,6,f.z1-f.z0),this.slabM(),false);fl.position.set((f.x0+f.x1)/2,-3,(f.z0+f.z1)/2);
      const a=this.aisle(f),D=new Beams(1/70),bench=(z0,z1)=>{const n=Math.max(4,Math.round((z1-z0)/14)),w=(z1-z0+1.3)/n;for(let i=0;i<n;i++)D.box(f.x0+20,79.4,z0+i*w,f.x1-20,81.6,z0+i*w+w-1.3);D.box(f.x0+20,72.6,z0-1,f.x1-20,79.3,z0+1).box(f.x0+20,72.6,z1-1,f.x1-20,79.3,z1+1);for(let x=f.x0+24;x<f.x1-20;x+=96)for(const z of[z0+2,z1-2])D.box(x-2.5,-1,z-2.5,x+2.5,79,z+2.5)};
      if(f.kind==='glass'){bench(f.z0+5,a-27);bench(a+27,f.z1-5)}else{bench(f.z0+12,f.z0+96);bench(f.z1-96,f.z1-12)}add(D.build(),wood);
      if(f.kind==='glass')this.glasshouse(f,g,add,paint);else this.tunnel(f,g,add)}
    G.shadowDirty=3},
  glasshouse(f,g,add,paint){const B=new Beams(),eave=200,ridge=300,a=this.aisle(f),dz=[a-24,a+24],gl=World.glassM;
    const pane=(w,h,p,r)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),gl);m.position.set(...p);m.rotation.set(...r);m.renderOrder=3;m.raycast=()=>{};g.add(m);return m};
    const n=Math.round((f.x1-f.x0)/60),bw=(f.x1-f.x0)/n,half=(f.z1-f.z0)/2,rl=Math.hypot(half,ridge-eave),rs=Math.atan2(ridge-eave,half);
    for(let i=0;i<=n;i++){const x=f.x0+i*bw;for(const z of[f.z0,f.z1])B.add([x,0,z],[x,eave,z],4,6,[0,0,1]);B.add([x,eave,f.z0],[x,ridge,a],3.4,7).add([x,eave,f.z1],[x,ridge,a],3.4,7)}
    for(const z of[f.z0,f.z1])B.add([f.x0,eave,z],[f.x1,eave,z],4,6).add([f.x0,22,z],[f.x1,22,z],5,6);B.add([f.x0,ridge,a],[f.x1,ridge,a],4,7);
    for(const x of[f.x0,f.x1]){for(const z of[f.z0+half*.5,f.z1-half*.5])B.add([x,0,z],[x,eave+(ridge-eave)*.5,z],3.4,5,[0,0,1]);for(const z of dz)if(x===f.x0)B.add([x,0,z],[x,192,z],4,6,[0,0,1]);if(x===f.x0)B.add([x,192,dz[0]],[x,192,dz[1]],4,6)}
    add(B.build(),paint);
    for(let i=0;i<n;i++){const x=f.x0+bw*(i+.5);for(const z of[f.z0,f.z1])pane(bw-2,eave-24,[x,(eave+24)/2,z],[0,0,0]);pane(bw-2,rl,[x,(eave+ridge)/2,f.z0+half/2],[-PI/2-rs,0,0]);pane(bw-2,rl,[x,(eave+ridge)/2,f.z1-half/2],[-PI/2+rs,0,0])}
    for(const x of[f.x0,f.x1]){if(x===f.x1)pane(f.z1-f.z0,eave-24,[x,(eave+24)/2,a],[0,PI/2,0]);else{pane(dz[0]-f.z0,eave-24,[x,(eave+24)/2,(f.z0+dz[0])/2],[0,PI/2,0]);pane(f.z1-dz[1],eave-24,[x,(eave+24)/2,(dz[1]+f.z1)/2],[0,PI/2,0]);pane(dz[1]-dz[0],eave-192,[x,(eave+192)/2,a],[0,PI/2,0])}
      const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute([x,eave,f.z0,x,eave,f.z1,x,ridge,a],3));t.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,.5,1],2));t.computeVertexNormals();const m=new THREE.Mesh(t,gl);m.renderOrder=3;m.raycast=()=>{};g.add(m)}
    // a row of baskets hangs from two pipes over the benches' front edges
    const P=new Mesher();for(const z of[104,166]){P.rod([[f.x0+10,196,z],[f.x1-10,196,z]],.95,12);for(let x=f.x0+60;x<f.x1;x+=120)P.rod([[x,196,z],[x,ridge-(ridge-eave)*Math.abs(z-a)/half-2,z]],.35,6)}add(P.build(),SH.wire)},
  tunnel(f,g,add){const a=this.aisle(f),R=(f.z1-f.z0)/2,H=300,dz=[a-34,a+34],L=f.x1-f.x0,N=48,M=24,pos=[],uv=[],idx=[];
    for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const t=j/M*PI,x=f.x0+i/N*L;pos.push(x,Math.sin(t)*H,a+Math.cos(t)*R);uv.push(i/N,j/M)}
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){const k=i*(M+1)+j;idx.push(k,k+M+1,k+1,k+1,k+M+1,k+M+2)}
    const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));cg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));cg.setIndex(idx);cg.computeVertexNormals();
    const poly=this.polyM||(this.polyM=new THREE.MeshStandardMaterial({color:0xf4f6f0,roughness:.55,transparent:true,opacity:.30,side:THREE.DoubleSide,depthWrite:false})),cv=new THREE.Mesh(cg,poly);cv.renderOrder=3;cv.raycast=()=>{};g.add(cv);
    const P=new Mesher();for(let x=f.x0;x<=f.x1+1;x+=L/Math.round(L/150)){const q=[];for(let j=0;j<=20;j++){const t=j/20*PI;q.push([x,Math.sin(t)*H,a+Math.cos(t)*R])}P.rod(q,1.6,8)}P.rod([[f.x0,H,a],[f.x1,H,a]],1.2,8);add(P.build(),SH.wire);
    for(const x of[f.x0,f.x1]){const s=new THREE.Shape();s.moveTo(-R,0);for(let j=1;j<=24;j++){const t=PI-j/24*PI;s.lineTo(Math.cos(t)*R,Math.sin(t)*H)}s.lineTo(-R,0);
      if(x===f.x0){const h=new THREE.Path();h.moveTo(dz[0]-a,0);h.lineTo(dz[1]-a,0);h.lineTo(dz[1]-a,200);h.lineTo(dz[0]-a,200);h.lineTo(dz[0]-a,0);s.holes.push(h)}
      const e=new THREE.Mesh(new THREE.ShapeGeometry(s),poly);e.rotation.y=PI/2;e.position.set(x,0,a);e.renderOrder=3;e.raycast=()=>{};g.add(e)}
    const B=new Beams();for(const z of dz)B.add([f.x0,0,z],[f.x0,206,z],7,7,[0,0,1]);B.add([f.x0,203,dz[0]-3],[f.x0,203,dz[1]+3],7,7);add(B.build(),World.wood)},
  /* materials made once */
  bedM(){return this._bed||(this._bed=(()=>{const m=SH.std(512,512,`vec4 paint(vec2 p){float f=fbm(p*5.),g=fbm(p*40.),n=fbm(p*9.+4.);vec3 c=mix(vec3(.13,.09,.06),vec3(.25,.18,.11),f*.6+g*.4);c=mix(c,vec3(.30,.40,.12)*(.7+.6*g),ss(.55,.75,n)*.85);c=mix(c,vec3(.55,.50,.40),step(.82,fbm(p*70.+2.))*.5);return vec4(c,g);}`,{bump:1.5});for(const t of[m.map,m.bumpMap]){t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.repeat.set(5,1.2)}m.roughness=1;return m})())},
  slabM(){return this._slab||(this._slab=new THREE.MeshStandardMaterial({color:0x8d8a82,roughness:.95}))},
  /* plots marked out with stakes and string, and a sign you can click, for everything not built yet */
  plots(){if(this.marks){G.scene.remove(this.marks);this.marks.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map)o.material.map.dispose()})}
    const g=this.marks=new THREE.Group();G.scene.add(g);World.clk=World.clk.filter(c=>!c.farm);const B=new Beams(1/60),S=new Mesher();
    for(const f of FARM){if(this.built[f.id])continue;const c=[[f.x0,f.z0],[f.x1,f.z0],[f.x1,f.z1],[f.x0,f.z1]];for(const[x,z]of c)B.box(x-1.5,-6,z-1.5,x+1.5,36,z+1.5);for(let i=0;i<4;i++){const[x0,z0]=c[i],[x1,z1]=c[(i+1)%4];S.rod([[x0,30,z0],[x1,30,z1]],.18,4)}
      const sx=f.id==='bog'?f.x0+60:f.x0-14,sz=f.id==='bog'?f.z1+20:this.aisle(f)+44;B.box(sx-2,-6,sz-2,sx+2,62,sz+2);
      const cv=document.createElement('canvas');cv.width=512;cv.height=320;const x=cv.getContext('2d');x.fillStyle='#efe6cc';x.fillRect(0,0,512,320);x.strokeStyle='#6c5a37';x.lineWidth=10;x.strokeRect(5,5,502,310);x.fillStyle='#2f3a1c';x.textAlign='center';x.font='700 58px Alegreya, Georgia, serif';x.fillText(f.name,256,110);
      x.font='500 40px "Alegreya Sans", sans-serif';x.fillText(this.places(f)+' places for plants',256,175);x.fillStyle='#9c1c3d';x.font='700 54px "Alegreya Sans", sans-serif';x.fillText(f.need&&!this.built[f.need]?'Coming later':landFree()?'Free':'$'+f.price,256,262);
      const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Group(),bd=new THREE.Mesh(new THREE.BoxGeometry(66,44,3),World.wood),fc=new THREE.Mesh(new THREE.PlaneGeometry(64,40),new THREE.MeshStandardMaterial({map:t,roughness:.8}));
      fc.position.z=1.6;bd.castShadow=true;m.add(bd,fc);m.position.set(sx,78,sz+(f.id==='bog'?3:0));m.rotation.y=f.id==='bog'?0:-PI/2;g.add(m);World.clk.push({o:m,a:'farm',n:'Plot for a '+f.name.toLowerCase(),get h(){return(landFree()?'Build it free':'Build it for $'+f.price)+'. Click to see the plans'},farm:1})}
    const b=new THREE.Mesh(B.build(),World.wood);b.castShadow=true;g.add(b);const s=new THREE.Mesh(S.build(),new THREE.MeshStandardMaterial({color:0xe9e2cc,roughness:.9}));g.add(s);
    if(!this.yard){this.yard=1;this.ground()}},
  /* the yard: lit lawn that takes shadows, gravel paths, and the open greenhouse door */
  ground(){const gm=World.grass.clone();gm.color=new THREE.Color(.82,.82,.78);const x0=GH.x1-20,x1=1800,z0=-900,z1=GH.z1,PG=new THREE.PlaneGeometry(x1-x0,z1-z0),u=PG.attributes.uv,pa=PG.attributes.position;
    for(let i=0;i<pa.count;i++){const X=pa.getX(i)+(x0+x1)/2,Z=-pa.getY(i)+(z0+z1)/2;u.setXY(i,(X+8000)/16000,(-Z+8000)/16000)}const m=new THREE.Mesh(PG,gm);m.rotation.x=-PI/2;m.position.set((x0+x1)/2,-5.8,(z0+z1)/2);m.receiveShadow=true;G.scene.add(m);
    const pv=this.slabM().clone();pv.color=new THREE.Color(0xa59c8c);const path=(a,b,c,d)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(b-a,1,d-c),pv);q.position.set((a+b)/2,-5.4,(c+d)/2);q.receiveShadow=true;G.scene.add(q)};
    path(GH.x1,PATHX+30,DOORZ[0]-4,DOORZ[1]+4);path(PATHX-30,PATHX+30,-760,DOORZ[1]+4);for(const f of FARM)if(f.kind!=='beds')path(PATHX+30,f.x0+2,this.aisle(f)-26,this.aisle(f)+26)},
  /* walls you cannot walk through */
  walls(){const b=[];for(const f of FARM){if(!this.built[f.id])continue;if(f.kind==='beds'){b.push([f.x0-15,f.x1+15,5,115],[f.x0-15,f.x1+15,-165,-55]);continue}
      const a=this.aisle(f),dw=f.kind==='glass'?24:34,t=3;b.push([f.x0,f.x1,f.z0-t,f.z0+t],[f.x0,f.x1,f.z1-t,f.z1+t],[f.x1-t,f.x1+t,f.z0,f.z1],[f.x0-t,f.x0+t,f.z0,a-dw],[f.x0-t,f.x0+t,a+dw,f.z1]);
      if(f.kind==='glass')b.push([f.x0+20,f.x1-20,f.z0,a-27],[f.x0+20,f.x1-20,a+27,f.z1]);else b.push([f.x0+20,f.x1-20,f.z0,f.z0+96],[f.x0+20,f.x1-20,f.z1-96,f.z1])}
    this.box=b;if(FP.base){FP.BOX=FP.base.concat(b);if(Trip.on)FP.BOX0=FP.BOX}}};
SHEETS.farm=function(){const E=W.exp||{},n=SPOTS.length,full=SPOTS.filter(s=>plantAt(s.id)).length;
  return['Grow the farm',`<p>You have ${n} places for plants and ${full} are in use. Everything here is built outside the door in the east end of the greenhouse.</p><ul class="rows farm">${FARM.map(f=>{const has=E[f.id],need=f.need&&!E[f.need];
    return`<li><div><b>${f.name}</b><span>${Farm.places(f)} places, ${f.z==='out'?'outdoors':f.z==='warm'?'heated like the warm house':'frost-free like the cold house'}. ${f.about}</span></div>${has?'<b class="ok">Built</b>':need?'<span>Build the '+FX[f.need].name.toLowerCase()+' first</span>':`<button data-a="build" data-v="${f.id}">${W.sandbox?'Build':'Build, $'+f.price}</button>`}</li>`}).join('')}</ul>`]};
Object.assign(UI.A,{build(v){Farm.buy(v)}});
GOALS.push(['farm0','Out in the rain','Build the bog garden',20],['farm1','Up in the clouds','Build the highland house',40],['farm2','Nursery','Build a growing tunnel',60],['farm3','The farm','Build the second tunnel',100]);
HOW.farm=['Grow the farm',[
  ['Find the door','The east end of the greenhouse, past the cool cabinet, has a door to the yard. The plots are marked out with string.',''],
  ['Build','Click a plot’s sign, or open <b>Shop</b> and press <b>Grow the farm</b>. Start with the bog garden: it is cheap, and trumpets and flytraps love it.','farm'],
  ['Fill it','Buy plants, sow seed, or use <kbd>9</kbd> Move to carry pots out. Outdoor beds are watered by the rain.',''],
  ['Keep going','The highland house is for Nepenthes; the tunnels give you more than a hundred places each.','farm']]];
howGo.farm=()=>UI.sheet('farm');
STEPS.push({k:'farm',t:'Grow the farm',d:'Walk out of the door in the east end and click a plot’s sign. The bog garden comes first.',b:'See the plans',ok:()=>!!(W.exp&&W.exp.bog),go(){UI.sheet('farm')}});
