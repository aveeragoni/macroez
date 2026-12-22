'use strict';
/* Bogkeeper: the farm. A door in the east end of the greenhouse opens on a yard. Build a bog garden, a highland house and
   growing tunnels there, ten buildings in all, until there is room for hundreds of plants. Everything in cm, south is -z. */
const DOORZ=[128,176],PATHX=700;
const FARM=[
 {id:'bog',name:'Bog garden',price:200,z:'out',x0:300,x1:660,z0:-150,z1:100,kind:'beds',
  about:'Two raised beds of peat and sand outside. Trumpets, flytraps and Cape sundews grow in the ground here, rained on and frosted as they would be in the wild. Nepenthes, Cephalotus and Heliamphora would not live through a winter outside.'},
 {id:'high',name:'Nepenthes house',price:650,z:'warm',x0:740,x1:1160,z0:40,z1:230,kind:'glass',mode:1,eave:200,ridge:300,
  about:'A freestanding glasshouse on the same heating as the warm house, with long benches and a row of hanging baskets. Room for a proper Nepenthes collection.'},
 {id:'tun1',name:'Growing tunnel',price:1600,z:'cold',x0:740,x1:1520,z0:-390,z1:-70,kind:'tunnel',mode:2,eave:0,ridge:300,
  about:'A long polythene tunnel kept frost-free like the cold house, with three-row benches down both sides. A nursery.'},
 {id:'tun2',name:'Second tunnel',price:2800,z:'cold',x0:740,x1:1520,z0:-760,z1:-440,kind:'tunnel',need:'tun1',mode:2,eave:0,ridge:300,
  about:'Another tunnel the same size. With both of them you are running a carnivorous plant farm.'},
 {id:'frame',name:'Cold frames',price:120,z:'frame',x0:300,x1:660,z0:-350,z1:-250,kind:'frames',
  about:'A long brick frame under glass lids. It keeps the worst of the frost and the wind off, and plants still get a real winter. Good for flytraps, small trumpets and temperate sundews.'},
 {id:'pond',name:'Water garden',price:350,z:'out',x0:300,x1:640,z0:-640,z1:-470,kind:'pond',h:34,beds:[[-640,-600],[-510,-470]],
  about:'A raised pond with peat shelves along both sides. Waterwheels float free in the middle. Purple pitchers, sundews and false asphodel grow on the wet edges.'},
 {id:'meadow',name:'Trumpet meadow',price:450,z:'out',x0:240,x1:660,z0:-920,z1:-720,kind:'beds',h:-5.4,beds:[[-920,-850],[-790,-720]],
  about:'Two wide strips of wet peat in the open ground. Trumpets grow here as they do in a savanna, tall and close together.'},
 {id:'desert',name:'Dry house',price:900,z:'dry',x0:1720,x1:2140,z0:40,z1:230,kind:'glass',mode:1,eave:200,ridge:300,
  about:'Sunny, airy and dry. Mexican butterworts, the Portuguese dewy pine and the bug bush come from places like this.'},
 {id:'cloud',name:'Cloud house',price:3200,z:'cloud',x0:1720,x1:2260,z0:-330,z1:-60,kind:'glass',mode:1,deep:1,eave:220,ridge:350,
  about:'Cooled and misted day and night, like a mountain top in the clouds. Highland Nepenthes, sun pitchers and cobra lilies want exactly this.'},
 {id:'palm',name:'Palm house',price:4500,z:'tropic',x0:1720,x1:2360,z0:-780,z1:-420,kind:'glass',mode:1,deep:1,dw:34,eave:320,ridge:520,need:'cloud',
  about:'A tall glasshouse kept as hot and damp as a lowland jungle. For Nepenthes ampullaria, rafflesiana and bicalcarata, and for everything else from the tropics.'}];
/* the first two letters of every place in a building */
const FID={bog:'gb',high:'gh',tun1:'gt',tun2:'gu',frame:'gf',pond:'gw',meadow:'gm',desert:'gd',cloud:'gc',palm:'gp'};
Object.assign(FARM[0],{h:35,beds:[[20,100],[-150,-70]]});
const FX=Object.fromEntries(FARM.map(f=>[f.id,f]));
const Farm={built:{},box:[],marks:null,
  /* planting places of one expansion */
  spots(f){const a=[],id=FID[f.id],R=f.deep?[26,54,82]:[20,50];
    if(f.beds&&f.kind==='beds'){const n=f.id==='bog'?9:11,s=f.id==='bog'?39.5:37.5,x0=f.x0+22;f.beds.forEach(([z0,z1],b)=>{for(const[r,zz]of[[0,z0+20],[1,z1-20]])for(let i=0;i<n;i++)a.push({id:id+b+r+'_'+i,z:f.z,x:x0+i*s,y:f.h,zz,wild:1,bed:1})})}
    if(f.kind==='pond'){f.beds.forEach(([z0,z1],b)=>{for(let i=0;i<9;i++)a.push({id:id+b+'0_'+i,z:f.z,x:f.x0+24+i*36.5,y:f.h,zz:(z0+z1)/2,wild:1,bed:1})});for(let i=0;i<10;i++)a.push({id:id+'20_'+i,z:f.z,x:f.x0+26+i*32,y:f.h-3,zz:(f.z0+f.z1)/2+(i%2?13:-13),wild:1,bed:1,pool:1})}
    if(f.kind==='frames')for(let r=0;r<3;r++)for(let i=0;i<11;i++)a.push({id:id+'0'+r+'_'+i,z:f.z,x:f.x0+24+i*31.2,y:3,zz:f.z0+20+r*30,open:1});
    if(f.kind==='glass'){const n=Math.floor((f.x1-f.x0-50)/31.5);for(const b of[0,1])(b?R.slice().reverse():R).forEach((o,r)=>{for(let i=0;i<n;i++)a.push({id:id+b+r+'_'+i,z:f.z,x:f.x0+32+i*31.5,y:81.6,zz:b?f.z1-o:f.z0+o})});
      if(f.z!=='dry'){const A=(f.z0+f.z1)/2,h=f.id==='high'?31:f.deep&&f.dw?62:34,m=f.id==='high'?4:Math.floor((f.x1-f.x0-90)/84);for(let k=0;k<m;k++)for(const[j,zz]of[[0,A-h],[1,A+h]])a.push({id:id+'h'+j+k,z:f.z,hook:1,x:f.x0+60+k*(f.id==='high'?90:84),y:150,zz})}}
    if(f.kind==='tunnel'){const L=[f.z0+26,f.z0+54,f.z0+82,f.z1-82,f.z1-54,f.z1-26];L.forEach((zz,r)=>{for(let i=0;i<23;i++)a.push({id:id+r+'_'+i,z:f.z,x:772+i*32,y:81.6,zz})})}
    return a},
  places(f){return this.spots(f).length},
  /* a saved game names places in buildings that are not built yet when it loads: make the places first */
  spotsFor(E){for(const f of FARM)if(E&&E[f.id])for(const s of this.spots(f))if(!SPOT[s.id]){SPOTS.push(s);SPOT[s.id]=s}},
  /* where a point is: the greenhouse, the yard, or inside one of the buildings */
  where(x,z){if(x>Wing.west()-4&&x<GH.x1+2&&z>GH.z0-4&&z<GH.z1+4)return'gh';for(const f of FARM)if(this.built[f.id]&&f.mode&&x>f.x0&&x<f.x1&&z>f.z0&&z<f.z1)return f.id;return'yard'},
  zoneAt(x,z){const w=this.where(x,z);return w==='yard'?'out':FX[w]?FX[w].z:'warm'},
  aisle(f){return(f.z0+f.z1)/2},
  /* where to stand to work on a plant, and the way to get there from where you are */
  stand(s){for(const f of FARM){if(!this.built[f.id])continue;const sp=this.spots(f).find(q=>q.id===s.id);if(!sp)continue;
      if(f.kind==='frames')return{f,x:s.x,z:f.z0-34};
      if(f.kind==='pond')return{f,x:s.x,z:s.zz<(f.z0+f.z1)/2?f.z0-36:f.z1+36};
      if(f.beds){const bed=f.beds.find(b=>s.zz>b[0]&&s.zz<b[1]);if(f.h<0)return{f,x:s.x,z:bed===f.beds[0]?bed[0]-30:bed[1]+30};return{f,x:s.x,z:Math.abs(s.zz-bed[0])<Math.abs(s.zz-bed[1])?bed[0]-(f.h>0?40:30):bed[1]+(f.h>0?40:30)}}
      const a=this.aisle(f),e=f.kind==='tunnel'?126:f.deep?118:87,z=s.zz<a?Math.min(a,f.z0+e):Math.max(a,f.z1-e);return{f,x:clamp(s.x,f.x0+40,f.x1-40),z}}return null},
  route(fx,fz,tx,tz,tf){if(Homes.at)return Homes.path?Homes.path(fx,fz,tx,tz):[];const way=[],from=this.where(fx,fz),to=tf?(tf.mode?tf.id:'yard'):this.where(tx,tz),door=f=>[[f.x0+40,this.aisle(f)],[f.x0-40,this.aisle(f)]],dm=(DOORZ[0]+DOORZ[1])/2;let c=[fx,fz];
    if(from===to&&from!=='yard')return way;
    if(FX[from]){const d=door(FX[from]);way.push(...d);c=d[1]}
    if(from==='gh'){way.push(...Wing.cross(fx,GH.x1),[GH.x1-40,dm],[GH.x1+50,dm]);c=[GH.x1+50,dm]}
    const e=to==='gh'?[GH.x1+50,dm]:FX[to]?door(FX[to])[1]:[tx,tz];way.push(...Nav.path(c[0],c[1],e[0],e[1]));
    if(to==='gh')way.push(e,[GH.x1-40,dm]);else if(FX[to])way.push(e,door(FX[to])[0]);
    return way},
  /* ---------- building ---------- */
  sync(){const W2=W.exp||{};for(const f of FARM){const has=!!W2[f.id];if(has&&!this.built[f.id])this.build(f);else if(!has&&this.built[f.id])this.raze(f)}this.plots();this.walls()},
  buy(id){const f=FX[id];if(!f||(W.exp||{})[id])return;if(f.need&&!(W.exp||{})[f.need])return UI.say('Build the '+FX[f.need].name.toLowerCase()+' first.');const c=landFree()?0:f.price;if(W.money<c)return UI.say('That costs $'+c+'.');
    W.money-=c;(W.exp=W.exp||{})[id]=W.t||1e-6;this.sync();Snd.good();goal('farm'+FARM.indexOf(f));say(null,'The '+f.name.toLowerCase()+' is built: '+this.places(f)+' new places for plants. It is in the garden.','good');UI.sheet(null);G.shadowDirty=3;Save.write()},
  raze(f){const b=this.built[f.id];if(!b)return;Flora.drop(b.g);G.scene.remove(b.g);b.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});for(const s of b.spots){const i=SPOTS.indexOf(s);if(i>=0)SPOTS.splice(i,1);delete SPOT[s.id]}delete this.built[f.id]},
  build(f){const g=new THREE.Group(),sp=this.spots(f).map(s=>SPOT[s.id]||(SPOTS.push(s),SPOT[s.id]=s));this.built[f.id]={g,spots:sp};G.scene.add(g);
    const add=(geo,m,cast=true)=>{const x=new THREE.Mesh(geo,m);x.castShadow=cast;x.receiveShadow=true;g.add(x);return x},wood=World.wood,paint=World.paint;
    if(f.kind==='frames')this.frames(f,g,add);else if(f.kind==='pond')this.pool(f,g,add);else if(f.kind==='beds'){const B=new Beams(1/60),t=f.h>0?f.h:4,e=f.h>0?15:7;for(const[z0,z1]of f.beds){B.box(f.x0,-6,z0-e,f.x1,t,z0).box(f.x0,-6,z1,f.x1,t,z1+e).box(f.x0-e,-6,z0-e,f.x0,t,z1+e).box(f.x1,-6,z0-e,f.x1+e,t,z1+e);
        const s=add(new THREE.PlaneGeometry(f.x1-f.x0,z1-z0),this.bedM(),false);s.rotation.x=-PI/2;s.position.set((f.x0+f.x1)/2,f.h-.4,(z0+z1)/2)}add(B.build(),wood)}
    else{const fl=add(new THREE.BoxGeometry(f.x1-f.x0,6,f.z1-f.z0),this.slabM(),false);fl.position.set((f.x0+f.x1)/2,-3,(f.z0+f.z1)/2);
      const a=this.aisle(f),D=new Beams(1/70),bench=(z0,z1)=>{const n=Math.max(4,Math.round((z1-z0)/14)),w=(z1-z0+1.3)/n;for(let i=0;i<n;i++)D.box(f.x0+20,79.4,z0+i*w,f.x1-20,81.6,z0+i*w+w-1.3);D.box(f.x0+20,72.6,z0-1,f.x1-20,79.3,z0+1).box(f.x0+20,72.6,z1-1,f.x1-20,79.3,z1+1);for(let x=f.x0+24;x<f.x1-20;x+=96)for(const z of[z0+2,z1-2])D.box(x-2.5,-1,z-2.5,x+2.5,79,z+2.5)};
      if(f.kind==='glass'&&!f.deep){bench(f.z0+5,f.z0+68);bench(f.z1-68,f.z1-5)}else{bench(f.z0+12,f.z0+96);bench(f.z1-96,f.z1-12)}add(D.build(),wood);
      if(f.kind==='glass')this.glasshouse(f,g,add,paint);else this.tunnel(f,g,add);this.decor(f,g)}
    G.shadowDirty=3},
  decor(f,g){const a=this.aisle(f),p=f.id==='cloud'?[['treefernlow',f.x1-34,.5],['moss',f.x1-52,.5]]:f.id==='palm'?[['fanpalm',f.x1-60,.85],['aroid',f.x1-118,.62],['heliconia',f.x1-38,.72]]:f.id==='desert'?[['yucca',f.x1-34,.6]]:[];if(!p.length)return;const r=f.id==='palm'?66:f.id==='cloud'?26:17;
    const B=new Beams(1/60);B.box(f.x1-8-r*2,0,a-r,f.x1-8,20,a-r+5).box(f.x1-8-r*2,0,a+r-5,f.x1-8,20,a+r).box(f.x1-8-r*2,0,a-r,f.x1-3-r*2,20,a+r).box(f.x1-13,0,a-r,f.x1-8,20,a+r);const m=new THREE.Mesh(B.build(),World.wood);m.castShadow=true;g.add(m);const s=new THREE.Mesh(new THREE.PlaneGeometry(r*2-6,r*2-6),this.bedM());s.rotation.x=-PI/2;s.position.set(f.x1-8-r,17,a);s.receiveShadow=true;g.add(s);for(const[k,x,z]of p)Flora.put(g,k,[[x,17,a+(k==='aroid'?20:0),z,2,1]],{far:4000})},
  /* brick sides, higher at the back, and glass lids leaning back open */
  frames(f,g,add){const br=World.brick,B=new Beams(1/60),x0=f.x0,x1=f.x1,z0=f.z0,z1=f.z1,q=new Beams(1/215);q.box(x0-8,-6,z0-8,x1+8,24,z0).box(x0-8,-6,z1,x1+8,44,z1+8);for(const x of[x0-4,x1+4])for(let i=0;i<5;i++)q.box(x-4,-6,z0+i*20,x+4,25+i*4,z0+i*20+20);add(q.build(),br);
    const fl=add(new THREE.PlaneGeometry(x1-x0,z1-z0),this.slabM(),false);fl.rotation.x=-PI/2;fl.position.set((x0+x1)/2,2.6,(z0+z1)/2);const n=5,w=(x1-x0)/n,L=112,an=1.92,c=Math.cos(an),s=Math.sin(an);
    for(let i=0;i<n;i++){const a=x0+i*w+1.5,b=a+w-3,y=45,z=z1+5,P=(x,t)=>[x,y+t*s,z-t*c];for(const x of[a+2,b-2,(a+b)/2])B.add(P(x,0),P(x,L),4,3.4,[0,0,1]);for(const t of[1,L-1])B.add(P(a,t),P(b,t),3.4,4);const m=new THREE.Mesh(new THREE.PlaneGeometry(w-6,L-4),World.glassM);m.position.set(...P((a+b)/2,L/2));m.rotation.x=-(an-PI/2)*-1;m.renderOrder=3;m.raycast=()=>{};g.add(m)}add(B.build(),World.paint)},
  /* a raised pond: timber sides, peat shelves, dark water and a few lilies */
  pool(f,g,add){const B=new Beams(1/60),x0=f.x0,x1=f.x1,z0=f.z0,z1=f.z1,h=f.h+1,e=14;B.box(x0-e,-6,z0-e,x1+e,h,z0).box(x0-e,-6,z1,x1+e,h,z1+e).box(x0-e,-6,z0,x0,h,z1).box(x1,-6,z0,x1+e,h,z1);for(const[a,b]of f.beds)B.box(x0,f.h-8,a===z0?b:a-4,x1,f.h,a===z0?b+4:a);add(B.build(),World.wood);
    for(const[a,b]of f.beds){const s=add(new THREE.PlaneGeometry(x1-x0,b-a),this.bedM(),false);s.rotation.x=-PI/2;s.position.set((x0+x1)/2,f.h-.4,(a+b)/2)}const w=add(new THREE.PlaneGeometry(x1-x0,z1-z0),Yard.wm.clone(),false);w.material.bumpMap=null;w.rotation.x=-PI/2;w.position.set((x0+x1)/2,f.h-3.4,(z0+z1)/2);
    Flora.put(g,'lily',[[x0+70,f.h-3.1,(z0+z1)/2+20,.42,1,1],[x1-60,f.h-3.1,(z0+z1)/2-18,.46,4,1]],{far:1600});Flora.put(g,'rush',[[x0+9,f.h-4,(z0+z1)/2-22,.5,1,1],[x1-9,f.h-4,(z0+z1)/2+24,.55,3,1]],{far:1600})},
  glasshouse(f,g,add,paint){const B=new Beams(),eave=f.eave,ridge=f.ridge,a=this.aisle(f),dw=f.dw||24,dz=[a-dw,a+dw],gl=World.glassM;
    const pane=(w,h,p,r)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),gl);m.position.set(...p);m.rotation.set(...r);m.renderOrder=3;m.raycast=()=>{};g.add(m);return m};
    const n=Math.round((f.x1-f.x0)/60),bw=(f.x1-f.x0)/n,half=(f.z1-f.z0)/2,rl=Math.hypot(half,ridge-eave),rs=Math.atan2(ridge-eave,half);
    for(let i=0;i<=n;i++){const x=f.x0+i*bw;for(const z of[f.z0,f.z1])B.add([x,0,z],[x,eave,z],4,6,[0,0,1]);B.add([x,eave,f.z0],[x,ridge,a],3.4,7).add([x,eave,f.z1],[x,ridge,a],3.4,7)}
    for(const z of[f.z0,f.z1])B.add([f.x0,eave,z],[f.x1,eave,z],4,6).add([f.x0,22,z],[f.x1,22,z],5,6);B.add([f.x0,ridge,a],[f.x1,ridge,a],4,7);if(f.deep)for(const s of[-1,1])for(const t of[.36,.7])B.add([f.x0,ridge-(ridge-eave)*t-4,a+s*half*t],[f.x1,ridge-(ridge-eave)*t-4,a+s*half*t],3,5);if(eave>250)for(const z of[f.z0,f.z1])B.add([f.x0,170,z],[f.x1,170,z],3,4);
    for(const x of[f.x0,f.x1]){for(const z of[f.z0+half*.5,f.z1-half*.5])B.add([x,0,z],[x,eave+(ridge-eave)*.5,z],3.4,5,[0,0,1]);for(const z of dz)if(x===f.x0)B.add([x,0,z],[x,192,z],4,6,[0,0,1]);if(x===f.x0)B.add([x,192,dz[0]],[x,192,dz[1]],4,6)}
    add(B.build(),paint);
    for(let i=0;i<n;i++){const x=f.x0+bw*(i+.5);for(const z of[f.z0,f.z1])pane(bw-2,eave-24,[x,(eave+24)/2,z],[0,0,0]);pane(bw-2,rl,[x,(eave+ridge)/2,f.z0+half/2],[-PI/2-rs,0,0]);pane(bw-2,rl,[x,(eave+ridge)/2,f.z1-half/2],[-PI/2+rs,0,0])}
    for(const x of[f.x0,f.x1]){if(x===f.x1)pane(f.z1-f.z0,eave-24,[x,(eave+24)/2,a],[0,PI/2,0]);else{pane(dz[0]-f.z0,eave-24,[x,(eave+24)/2,(f.z0+dz[0])/2],[0,PI/2,0]);pane(f.z1-dz[1],eave-24,[x,(eave+24)/2,(dz[1]+f.z1)/2],[0,PI/2,0]);pane(dz[1]-dz[0],eave-192,[x,(eave+192)/2,a],[0,PI/2,0])}
      const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute([x,eave,f.z0,x,eave,f.z1,x,ridge,a],3));t.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,.5,1],2));t.computeVertexNormals();const m=new THREE.Mesh(t,gl);m.renderOrder=3;m.raycast=()=>{};g.add(m)}
    // a row of baskets hangs from two pipes over the benches' front edges
    const P=new Mesher();for(const z of new Set(this.spots(f).filter(s=>s.hook).map(s=>s.zz))){P.rod([[f.x0+10,196,z],[f.x1-10,196,z]],.95,12);for(let x=f.x0+60;x<f.x1;x+=120)P.rod([[x,196,z],[x,ridge-(ridge-eave)*Math.abs(z-a)/half-2,z]],.35,6)}add(P.build(),SH.wire)},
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
  slabM(){return this._slab||(this._slab=Tex.mat('concrete',{mode:'box',depth:.3,vary:1,wet:1,tint:Tex.unit('concrete',.3)}))},
  /* plots marked out with stakes and string, and a sign you can click, for everything not built yet */
  plots(){if(this.marks){G.scene.remove(this.marks);this.marks.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map)o.material.map.dispose()})}
    if(!this.yard){this.yard=1;Yard.build()}if(this.marks)Flora.drop(this.marks);const g=this.marks=new THREE.Group();G.scene.add(g);World.clk=World.clk.filter(c=>!c.farm);const B=new Beams(1/60),S=new Mesher();
    for(const f of FARM){if(this.built[f.id])continue;const c=[[f.x0,f.z0],[f.x1,f.z0],[f.x1,f.z1],[f.x0,f.z1]];for(const[x,z]of c)B.box(x-1.5,-6,z-1.5,x+1.5,36,z+1.5);for(let i=0;i<4;i++){const[x0,z0]=c[i],[x1,z1]=c[(i+1)%4];S.rod([[x0,30,z0],[x1,30,z1]],.18,4)}
      const west=!f.mode&&f.id!=='bog',sx=f.id==='bog'?f.x0+60:west?f.x1+16:f.x0-14,sz=f.id==='bog'?f.z1+20:west?(f.z0+f.z1)/2:this.aisle(f)+44;B.box(sx-2,-6,sz-2,sx+2,62,sz+2);
      const cv=document.createElement('canvas');cv.width=512;cv.height=320;const x=cv.getContext('2d');x.fillStyle='#efe6cc';x.fillRect(0,0,512,320);x.strokeStyle='#6c5a37';x.lineWidth=10;x.strokeRect(5,5,502,310);x.fillStyle='#2f3a1c';x.textAlign='center';x.font='700 58px Alegreya, Georgia, serif';x.fillText(f.name,256,110);
      x.font='500 40px "Alegreya Sans", sans-serif';x.fillText(this.places(f)+' places for plants',256,175);x.fillStyle='#9c1c3d';x.font='700 54px "Alegreya Sans", sans-serif';x.fillText(f.need&&!this.built[f.need]?'Coming later':landFree()?'Free':'$'+f.price,256,262);
      const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Group(),bd=new THREE.Mesh(new THREE.BoxGeometry(66,44,3),World.wood),fc=new THREE.Mesh(new THREE.PlaneGeometry(64,40),new THREE.MeshStandardMaterial({map:t,roughness:.8}));
      fc.position.z=1.6;bd.castShadow=true;m.add(bd,fc);m.position.set(sx,78,sz+(f.id==='bog'?3:0));m.rotation.y=f.id==='bog'?0:west?PI/2:-PI/2;g.add(m);World.clk.push({o:m,a:'farm',n:'Plot for a '+f.name.toLowerCase(),get h(){return(landFree()?'Build it free':'Build it for $'+f.price)+'. Click to see the plans'},farm:1})}
    const b=new THREE.Mesh(B.build(),World.wood);b.castShadow=true;g.add(b);const s=new THREE.Mesh(S.build(),new THREE.MeshStandardMaterial({color:0xe9e2cc,roughness:.9}));g.add(s);Yard.mow(g,FARM.filter(f=>!this.built[f.id]))},
  /* walls you cannot walk through */
  walls(){const b=Yard.box.slice();for(const f of FARM){if(!this.built[f.id])continue;if(f.kind==='beds'){const e=f.h>0?15:7;for(const[z0,z1]of f.beds)b.push([f.x0-e,f.x1+e,z0-e,z1+e]);continue}if(!f.mode){b.push([f.x0-14,f.x1+14,f.z0-10,f.z1+(f.kind==='frames'?46:14)]);continue}
      const a=this.aisle(f),dw=f.dw||(f.kind==='glass'?24:34),t=3,w=f.kind==='glass'&&!f.deep?68:96;b.push([f.x0,f.x1,f.z0-t,f.z0+t],[f.x0,f.x1,f.z1-t,f.z1+t],[f.x1-t,f.x1+t,f.z0,f.z1],[f.x0-t,f.x0+t,f.z0,a-dw],[f.x0-t,f.x0+t,a+dw,f.z1]);
      b.push([f.x0+20,f.x1-20,f.z0,f.z0+w],[f.x0+20,f.x1-20,f.z1-w,f.z1]);const r=f.id==='palm'?66:f.id==='cloud'?26:f.id==='desert'?17:0;if(r)b.push([f.x1-8-r*2,f.x1-8,a-r,a+r])}
    this.box=b;if(FP.base){FP.BOX=FP.base.concat(b);if(Trip.on)FP.BOX0=FP.BOX}}};
Object.assign(UI.A,{build(v){Farm.buy(v)}});
GOALS.push(['farm0','Out in the rain','Build the bog garden',20],['farm1','Room to climb','Build the Nepenthes house',40],['farm2','Nursery','Build a growing tunnel',60],['farm3','The farm','Build the second tunnel',100],['farm4','Under glass','Build the cold frames',15],['farm5','Afloat','Build the water garden',25],['farm6','Savanna','Plant up a trumpet meadow',30],['farm7','Dry spell','Build the dry house',50],['farm8','Head in the clouds','Build the cloud house',120],['farm9','Hothouse','Build the palm house',150]);
HOW.farm=['Grow the farm',[
  ['Find the door','It is in the east end, past the cool cabinet.',''],
  ['Build','Click a plot’s sign, or open <b>Build</b> in the shop. The bog garden is the cheapest.','farm'],
  ['Fill it','Press <kbd>9</kbd> to carry pots out. Rain waters the outdoor beds.',''],
  ['Keep going','The Nepenthes house is warm and humid. Each tunnel holds over a hundred plants.','farm']]];
howGo.farm=()=>UI.sheet('farm');
STEPS.push({k:'farm',t:'Grow the farm',d:'Walk out of the door in the east end and click a plot’s sign. The bog garden comes first.',b:'See the plans',ok:()=>!!(W.exp&&W.exp.bog),go(){UI.sheet('farm')}});
