'use strict';
/* Bogkeeper: equipment from the shop. Grow lights, a heated seed mat, a humidifier and a fan, each with a real effect on the plants
   it reaches, a model in the greenhouse, and a switch: click the thing itself, or use the Equipment page. */
const GEAR={
  led_warm:{n:'LED grow light, warm bench',price:45,ppfd:300,
    d:'A full-spectrum LED bar over the warm house bench, on a timer for 14 hours a day. It adds about 300 µmol/m²/s, some 15 mol of light a day, so plants grow faster and colour up even in dull weather.'},
  led_cold:{n:'LED grow light, cold bench',price:45,ppfd:300,
    d:'The same light over the cold house bench. Flytraps and trumpets under it colour up well, but they do not feel winter’s short days, so turn it off in autumn to let them rest.'},
  led_hang:{n:'Light bars over the hanging baskets',price:35,ppfd:250,
    d:'Two slim LED bars above the baskets, 14 hours a day. About 250 µmol/m²/s more for the Nepenthes up there.'},
  mat:{n:'Heated seed mat',price:15,
    d:'A rubber mat on the warm bench that keeps the soil of seed pots and cuttings about 5 °C warmer than the air. Most seed comes up much sooner.'},
  humid:{n:'Humidifier',price:30,
    d:'An ultrasonic mist maker under the warm house bench. It raises the warm house humidity by about 12%, up to 95%. Nepenthes make more pitchers in humid air.'},
  fan:{n:'Circulation fan',price:20,
    d:'A small clip-on fan that keeps the warm house air moving. Still, damp air lets grey mould grow on dead leaves; moving air stops it.'}};
GOALS.push(['gear','Under the lights','Buy some equipment',10]);
const gearOn=k=>!!(W.gear&&W.gear[k]&&W.gear[k].on!==false);
/* what a plant feels with the equipment around it: called for every plant on every step */
const ledHrs=k=>(W.gear[k]&&W.gear[k].hrs)||14,ledPct=k=>((W.gear[k]&&W.gear[k].pct)||100)/100,ledLit=(k,hr)=>hr>=6&&hr<6+ledHrs(k);
function gearEnv(p,E,hr){const G=W.gear;if(!G)return E;const s=SPOT[p.spot];if(!s)return E;const id=s.id;let ppfd=0,day=0,T=0,rh=0,air=0;
  for(const[k,re]of[['led_warm',/^w\d/],['led_cold',/^c\d/],['led_hang',/^h\d$/]])if(gearOn(k)&&re.test(id)){ppfd+=ledLit(k,hr)?GEAR[k].ppfd*ledPct(k):0;day=Math.max(day,ledHrs(k))}
  if(gearOn('mat')&&/^w\d/.test(id)&&(p.stage==='seed'||p.stage==='cut'))T=5;
  if(s.z==='warm'&&!id.startsWith('g')){if(gearOn('humid'))rh=12;if(gearOn('fan'))air=.2}
  if(!ppfd&&!day&&!T&&!rh&&!air)return E;
  return{T:E.T+T,rh:Math.min(95,E.rh+rh),ppfd:E.ppfd+ppfd,air:Math.min(1,E.air+air),day}}

const Gear={M:{},
  /* build what you own; called after loading and after buying */
  sync(){W.gear=W.gear||{};for(const k in this.M)if(!W.gear[k]){G.scene.remove(this.M[k].g);delete this.M[k]}for(const k in W.gear)if(GEAR[k]&&!this.M[k])this.build(k);
    World.clk=World.clk.filter(c=>!c.gear||this.M[c.gear]);G.shadowDirty=2},
  mat(){if(this.mats)return this.mats;const m=this.mats={al:new THREE.MeshStandardMaterial({color:0x2b2d30,metalness:.6,roughness:.4}),wire:new THREE.MeshStandardMaterial({color:0x777a7e,metalness:.8,roughness:.35}),
      rub:new THREE.MeshStandardMaterial({color:0x1c1d1f,roughness:.92}),red:new THREE.MeshStandardMaterial({color:0xa3242a,roughness:.6}),wh:new THREE.MeshStandardMaterial({color:0xeef0ee,roughness:.35}),blk:new THREE.MeshStandardMaterial({color:0x151617,roughness:.5})};return m},
  mesh(g,geo,m,sh=true){const x=new THREE.Mesh(geo,m);x.castShadow=sh;x.receiveShadow=true;g.add(x);return x},
  /* a hanging LED bar: aluminium body, glowing strip underneath, two wires to the roof, and its light */
  bar(g,x0,x1,z,y,tx,ty,dist){const M=this.mat(),B=new Beams(),wb=new Beams();B.box(x0,y,z-3.2,x1,y+3,z+3.2);for(const x of[x0+6,x1-6])wb.box(x-.15,y+3,z-.15,x+.15,GH.roofY(z)-1,z+.15);
    this.mesh(g,B.build(),M.al);this.mesh(g,wb.build(),M.wire,false);const glow=new THREE.MeshBasicMaterial({color:0xfff4ec});const s=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0-3,5.2),glow);s.rotation.x=PI/2;s.position.set((x0+x1)/2,y-.05,z);g.add(s);
    const L=new THREE.SpotLight(0xfff0e6,0,dist,1.15,.8,0);L.position.set((x0+x1)/2,y-1,z);L.target.position.set(tx,ty,z);g.add(L,L.target);return{glow,L}},
  build(k){const g=new THREE.Group(),M=this.mat(),o={g,lights:[]};
    if(k==='led_warm')o.lights.push(this.bar(g,30,156,-21,Math.min(GH.roofY(-21)-10,206),93,82,190));
    if(k==='led_cold')o.lights.push(this.bar(g,-178,-6,-15,158,-92,82,120));
    if(k==='led_hang')for(const z of[-1,-41])o.lights.push(this.bar(g,28,150,z,GH.roofY(z)-8,89,150,90));
    if(k==='mat'){const B=new Beams();B.box(28,81.62,-39,158,82,9);this.mesh(g,B.build(),M.rub,false);const R=new Beams();R.box(28,81.6,9,158,82.1,10).box(28,81.6,-40,158,82.1,-39);this.mesh(g,R.build(),M.red,false);
      const c=new Beams();c.box(150,82,9.5,158,85,12.5);this.mesh(g,c.build(),M.wh);const cord=new Mesher();cord.rod([[154,83,12.5],[154,70,14],[150,30,14],[146,1,10]],.35,6);this.mesh(g,cord.build(),M.blk,false)}
    if(k==='humid'){const t=this.mesh(g,new THREE.CylinderGeometry(8,9,20,28),M.wh);t.position.set(146,36.6,-6);const cap=this.mesh(g,new THREE.CylinderGeometry(5,7.5,3,24),M.blk);cap.position.set(146,48,-6);
      const n=this.mesh(g,new THREE.CylinderGeometry(1.6,1.6,6,12),M.wh);n.position.set(146,52,-3);n.rotation.x=.9;
      const N=70,geo=new THREE.BufferGeometry(),P=new Float32Array(N*3),A=new Float32Array(N);for(let i=0;i<N;i++)A[i]=i/N;geo.setAttribute('position',new THREE.BufferAttribute(P,3));
      const pm=new THREE.PointsMaterial({color:0xffffff,size:7,sizeAttenuation:true,transparent:true,opacity:.16,depthWrite:false});const pts=new THREE.Points(geo,pm);pts.frustumCulled=false;g.add(pts);o.mist={pts,A,N,pm}}
    if(k==='fan'){const f=new THREE.Group();f.position.set(158,176,-6);f.rotation.y=-PI/2;g.add(f);const ring=this.mesh(f,new THREE.TorusGeometry(9,.45,8,40),M.blk);const ring2=this.mesh(f,new THREE.TorusGeometry(5,.3,6,30),M.blk);ring2.position.z=1.6;
      for(let i=0;i<8;i++){const sp=this.mesh(f,new THREE.CylinderGeometry(.18,.18,18,5),M.blk,false);sp.rotation.z=i/8*PI;sp.position.z=1.8}
      const mo=this.mesh(f,new THREE.CylinderGeometry(3.2,3.2,5,20),M.blk);mo.rotation.x=PI/2;mo.position.z=-3;const cl=new Beams();cl.box(-1.5,-14,-5,1.5,-9,-1);this.mesh(f,cl.build(),M.blk);
      const bl=new THREE.Group();for(let i=0;i<3;i++){const b=this.mesh(bl,new THREE.CircleGeometry(4.6,16,-.42,.84),new THREE.MeshStandardMaterial({color:0x2f3236,roughness:.4,side:THREE.DoubleSide}),false);b.rotation.z=i/3*TAU;b.position.x=0;b.rotation.y=.35}bl.position.z=.4;f.add(bl);o.blades=bl}
    G.scene.add(g);this.M[k]=o;g.traverse(x=>{if(x.isMesh)x.userData.gear=k});
    World.clk.push({o:g,gear:k,n:GEAR[k].n,get h(){return gearOn(k)?'Click to turn it off':'Click to turn it on'},fn(){Gear.flip(k)}});this.step(0,0)},
  flip(k){if(!W.gear[k])return;W.gear[k].on=W.gear[k].on===false;Snd.ui();UI.say(GEAR[k].n+(gearOn(k)?' on.':' off.'));if(UI.open==='gear')UI.sheet('gear');this.step(0,0)},
  buy(k){const g=GEAR[k];if(!g||W.gear[k])return;if(W.money<g.price)return UI.say('You need $'+g.price+'.');W.money-=g.price;W.gear[k]={on:true};this.sync();Snd.coin();goal('gear');UI.say(g.n+' fitted.');UI.cash();UI.sheet('gear')},
  /* every frame: lights follow their timer, the mist drifts, the fan spins */
  step(dt,T){if(!W)return;if(this.W!==W){this.W=W;this.sync()}if(!W.gear)return;const hr=hourOf(),lit=hr>=6&&hr<20;
    for(const k in this.M){const o=this.M[k],on=gearOn(k);for(const l of o.lights){const v=on&&ledLit(k,hr),f=ledPct(k);l.glow.color.setScalar(v?.3+.7*f:.18);l.L.intensity=v?GEAR[k].ppfd*f/380*4.6:0}
      if(o.mist){o.mist.pts.visible=on;if(on){const P=o.mist.pts.geometry.attributes.position,A=o.mist.A;for(let i=0;i<o.mist.N;i++){A[i]=(A[i]+dt*.22)%1;const a=A[i],j=i*7.31;P.setXYZ(i,146+Math.sin(j)*3*a+Math.sin(T*.7+j)*2*a,53+a*34+Math.sin(j*1.7)*2,-3+a*22+Math.cos(j)*4*a)}P.needsUpdate=true;o.mist.pm.opacity=.16}}
      if(o.blades&&on)o.blades.rotation.z-=dt*28}}};
/* the equipment page, from the shop */
SHEETS.gear=function(){const ic=k=>k.startsWith('led')?'<svg viewBox="0 0 24 24"><path d="M3 7h18v3H3zM6 10l-1.5 5M12 10v6M18 10l1.5 5"/></svg>':k==='mat'?'<svg viewBox="0 0 24 24"><path d="M3 15h18v3H3zM7 11c0-2 2-2 2-4M12 11c0-2 2-2 2-4M17 11c0-2 2-2 2-4"/></svg>':k==='humid'?'<svg viewBox="0 0 24 24"><path d="M7 21h10V11H7zM12 11V7M9 5c1-1 2 1 3 0s2 1 3 0"/></svg>':'<svg viewBox="0 0 24 24"><circle cx="12" cy="11" r="7"/><path d="M12 11l3-5M12 11l-6 1M12 11l3 5M12 18v3M8 21h8"/></svg>';
  return['Equipment',`<p>Fitted in the greenhouse straight away. Click anything you own to turn it on or off, here or in the greenhouse itself.</p><ul class="rows gear">${Object.entries(GEAR).map(([k,g])=>{const own=W.gear&&W.gear[k];
    return`<li><span class="gi" aria-hidden="true">${ic(k)}</span><div><b>${g.n}</b><span>${g.d}</span>${own&&k.startsWith('led')?`<div class="ledc"><small>Brightness</small>${[25,50,75,100].map(v=>`<button data-a="ledpct" data-v="${k}:${v}" aria-pressed="${ledPct(k)*100===v}">${v}%</button>`).join('')}<small>On from 6:00 for</small>${[10,12,14,16].map(v=>`<button data-a="ledhrs" data-v="${k}:${v}" aria-pressed="${ledHrs(k)===v}">${v} h</button>`).join('')}</div>`:''}</div>${own?`<button data-a="gearflip" data-v="${k}" aria-pressed="${gearOn(k)}">${gearOn(k)?'On':'Off'}</button>`:`<button data-a="gearbuy" data-v="${k}">Buy $${g.price}</button>`}</li>`}).join('')}</ul>`]};
Object.assign(UI.A,{gearbuy(v){Gear.buy(v)},gearflip(v){Gear.flip(v)},
  ledpct(v){const[k,n]=v.split(':');W.gear[k].pct=+n;Gear.step(0,0);UI.sheet('gear')},ledhrs(v){const[k,n]=v.split(':');W.gear[k].hrs=+n;Gear.step(0,0);UI.say(+n<12?'Short days: plants under it can go dormant in autumn.':'Long days: plants under it keep growing through winter.');UI.sheet('gear')}});
