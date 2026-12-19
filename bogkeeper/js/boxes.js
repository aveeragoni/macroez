'use strict';
/* Bogkeeper: plants come by post. A plant you buy, or one a friend sends, arrives in a cardboard box with a printed label on the front,
   and sits in it until you unpack it: the tape is cut, the flaps fold back and the box lifts off. */
const BOX={
  kraft(x,w,h){x.fillStyle='#b98c58';x.fillRect(0,0,w,h);
    for(let i=0;i<w*h/90;i++){const r=Math.random();x.fillStyle=r<.5?`rgba(92,60,28,${.04+Math.random()*.07})`:`rgba(236,206,160,${.04+Math.random()*.08})`;x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*7,1)}
    for(let y=0;y<h;y+=9){x.fillStyle='rgba(70,45,20,.045)';x.fillRect(0,y,w,4)}
    const g=x.createRadialGradient(w/2,h/2,Math.min(w,h)*.2,w/2,h/2,Math.max(w,h)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(60,35,10,.22)');x.fillStyle=g;x.fillRect(0,0,w,h)},
  arrows(x,X,Y,s,c){x.fillStyle=c;for(const dx of[0,s*.9]){x.beginPath();x.moveTo(X+dx,Y);x.lineTo(X+dx+s*.38,Y+s*.45);x.lineTo(X+dx+s*.14,Y+s*.45);x.lineTo(X+dx+s*.14,Y+s);x.lineTo(X+dx-s*.14,Y+s);x.lineTo(X+dx-s*.14,Y+s*.45);x.lineTo(X+dx-s*.38,Y+s*.45);x.closePath();x.fill()}},
  fit(x,t,max,font,px){let s=px;do{x.font=font.replace('#',s+'px')}while(x.measureText(t).width>max&&--s>10);return s},
  tex(c){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t},
  /* the front: shipping marks and the label */
  front(p,w,h){const W=512,H=Math.round(Math.min(1024,Math.max(256,W*h/w))),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');this.kraft(x,W,H);
    const ink='rgba(38,30,24,.82)',s=SP(p),gift=p.box.gift,from=String(p.box.from||'Bogkeeper Nursery').slice(0,26);
    this.arrows(x,40,22,44,ink);x.fillStyle=ink;x.font='700 22px "Alegreya Sans",sans-serif';x.textAlign='left';x.fillText('THIS WAY UP',96,58);
    x.save();x.translate(W-130,58);x.rotate(-.07);x.strokeStyle='rgba(176,32,40,.8)';x.lineWidth=4;x.strokeRect(-104,-34,208,68);x.fillStyle='rgba(176,32,40,.82)';x.textAlign='center';x.font='800 27px "Alegreya Sans",sans-serif';x.fillText('LIVE PLANTS',0,-4);x.font='600 16px "Alegreya Sans",sans-serif';x.fillText('HANDLE WITH CARE',0,22);x.restore();
    // the label, stuck on a little crooked
    const lw=W*.78,lh=Math.min(H*.62,250),ly=Math.max(104,H*.5-lh/2+20);x.save();x.translate(W/2,ly+lh/2);x.rotate(.018);x.shadowColor='rgba(0,0,0,.25)';x.shadowBlur=8;x.shadowOffsetY=3;x.fillStyle='#f6f2e6';x.fillRect(-lw/2,-lh/2,lw,lh);x.shadowColor='transparent';
    x.fillStyle=gift?'#9c1c3d':'#2f5d2a';x.fillRect(-lw/2,-lh/2,lw,lh*.2);x.fillStyle='#f7f3e6';x.textAlign='center';this.fit(x,gift?'A gift from '+from:from,lw-30,'700 #px Alegreya, Georgia, serif',Math.round(lh*.12));x.fillText(gift?'A gift from '+from:from,0,-lh/2+lh*.145);
    x.fillStyle='#22201c';const nm=p.f?s.short:s.n;this.fit(x,nm,lw-36,'700 #px Alegreya, Georgia, serif',Math.round(lh*.15));x.fillText(nm,0,-lh*.08);
    x.fillStyle='#4a4640';this.fit(x,s.sci,lw-40,'italic 500 #px Alegreya, Georgia, serif',Math.round(lh*.1));x.fillText(s.sci,0,lh*.07);
    x.font=`500 ${Math.round(lh*.075)}px "Alegreya Sans",sans-serif`;x.fillText((p.box.big?'Full-grown plant':'Young plant')+' · '+(POTS[p.pot]?POTS[p.pot].n||'in its pot':'in its pot'),0,lh*.2);
    for(let i=0,X=-lw/2+24;X<lw/2-24;i++){const b=(i*7919%5)+1;x.fillStyle='#22201c';x.fillRect(X,lh*.28,b*1.2,lh*.14);X+=b*1.2+2+(i*31%3)}x.restore();
    return this.tex(c)},
  /* the other sides: just the printing */
  side(k){if(this['s'+k])return this['s'+k];const W=512,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');this.kraft(x,W,H);const ink='rgba(38,30,24,.78)';
    if(k){this.arrows(x,W/2-20,40,60,ink);x.fillStyle=ink;x.textAlign='center';x.font='800 46px "Alegreya Sans",sans-serif';x.fillText('LIVE PLANTS',W/2,190);x.font='600 26px "Alegreya Sans",sans-serif';x.fillText('Keep upright · Open on arrival',W/2,234);
      x.font='700 40px Alegreya, Georgia, serif';x.fillText('Bogkeeper',W/2,H-70);x.font='500 20px "Alegreya Sans",sans-serif';x.fillText('plants by post',W/2,H-42)}
    return this['s'+k]=this.tex(c)},
  mat(map){return new THREE.MeshStandardMaterial({map,roughness:.92,side:THREE.DoubleSide})},
  make(v){const p=v.p,P=POTS[p.pot],s=v.spotO,base=-(s.y-SPOT[p.spot].y),w=Math.max(18,Math.min(62,2*P.r+9));
    let cy=10;try{cy=v.center().y-v.g.position.y}catch(e){}const h=Math.max(P.h+10,Math.min(105,cy*1.8+6))-base;
    const g=new THREE.Group(),own=m=>{m.castShadow=m.receiveShadow=true;m.userData={own:true,plant:p.id};return m},fm=this.mat(this.front(p,w,h)),sm=this.mat(this.side(1)),pm=this.mat(this.side(0)),M=[fm,sm,pm];
    const B={g,k:undefined,sides:[],flaps:[],h,w,base,M};g.position.y=base;
    for(let i=0;i<4;i++){const a=i*PI/2,q=new THREE.Group();q.position.set(Math.sin(a)*w/2,0,Math.cos(a)*w/2);q.rotation.y=a;const G2=new THREE.PlaneGeometry(i===2?w:w,h);G2.translate(0,h/2,0);q.add(own(new THREE.Mesh(G2,i===0?fm:i===2?sm:pm)));g.add(q);B.sides.push(q)}
    for(const k of[1,-1]){const q=new THREE.Group();q.position.set(0,h,k*w/2);const G2=new THREE.PlaneGeometry(w-.4,w/2);G2.rotateX(-PI/2);G2.translate(0,.05,-k*w/4);q.add(own(new THREE.Mesh(G2,pm)));g.add(q);B.flaps.push(q)}
    const tm=new THREE.MeshStandardMaterial({color:0xc8a46a,roughness:.3,metalness:0,transparent:true,opacity:.92});M.push(tm);const tape=new THREE.Group();
    tape.add(own(new THREE.Mesh(new THREE.BoxGeometry(5,.18,w+.6),tm)));for(const z of[1,-1]){const t=own(new THREE.Mesh(new THREE.BoxGeometry(5,7,.18),tm));t.position.set(0,-3.4,z*(w/2+.1));tape.add(t)}tape.position.y=h+.1;tape.rotation.y=PI/2;g.add(tape);B.tape=tape;
    // the label faces where you stand to look at the plant
    const st=s.loft?{x:s.x,z:s.zz-60}:(typeof Farm!=='undefined'&&Farm.stand&&(s.id[0]==='g'||s.wg)&&Farm.stand(s))||{x:s.x,z:s.zz+60};g.rotation.y=Math.atan2(st.x-s.x,st.z-s.zz);
    v.g.add(g);G.shadowDirty=2;return B},
  free(v){const B=v.bx;if(!B)return;v.g.remove(B.g);B.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});for(const m of B.M){if(m.map&&m.map!==this.s0&&m.map!==this.s1)m.map.dispose();m.dispose()}v.bx=null;G.shadowDirty=2},
  /* each frame, after the plant view has updated */
  step(v,dt){const p=v.p;if(p.box&&!v.bx&&!v.spotO.wild)v.bx=this.make(v);const B=v.bx;if(!B)return;
    if(!p.box&&B.k===undefined)B.k=0;
    if(B.k!==undefined){B.k=Math.min(1,B.k+dt/1.7);const k=B.k,e=t=>t*t*(3-2*t);B.tape.visible=k<.08;
      B.flaps.forEach((q,i)=>q.rotation.x=(i?-1:1)*2.5*e(clamp((k-.06)/.34)));
      const up=e(clamp((k-.42)/.5));B.g.position.y=B.base+(B.h+18)*up;B.sides.forEach((q,i)=>q.rotation.x=-.06*up*(i%2?1:-1));
      const op=1-clamp((k-.7)/.3);for(const m of B.M){if(!m.transparent){m.transparent=true;m.needsUpdate=true}m.opacity=op*(m.color&&m.map?1:.92)}
      if(k>=1){this.free(v);return}}
    // the plant stays hidden until the box comes off
    const hide=B.k===undefined||B.k<.45;if(hide!==!!v.boxHid){v.boxHid=hide;for(const[,o]of v.org)o.out.visible=!hide;if(v.pot)v.pot.visible=!hide;if(v.water&&hide)v.water.visible=false;if(v.aph)v.aph.visible=!hide}
    if(hide){v.tag.visible=false;for(const[,o]of v.org)o.out.visible=false}},
  unpack(p){if(!p||!p.box)return;if(typeof Online!=='undefined'&&Online.visiting)return UI.say('That isn’t yours to unpack.');
    const from=p.box.from,gift=p.box.gift;delete p.box;Snd.snip();setTimeout(()=>Snd.rustle(),380);setTimeout(()=>Snd.rustle(),900);setTimeout(()=>Snd.soil(),1500);
    say(p,pname(p)+(gift?', the gift from '+from+',':'')+' is out of its box and into the light.','good');UI.say('You cut the tape, fold back the flaps and lift '+pname(p)+' out. It looks happy to see the light.','good');
    if(W.box1===undefined){W.box1=1}UI.live(true);Save.write&&Save.write()}
};
{const up0=PlantView.prototype.update;PlantView.prototype.update=function(dt,T){up0.call(this,dt,T);if(!this.gone)BOX.step(this,dt)};
 const dp0=PlantView.prototype.dispose;PlantView.prototype.dispose=function(){BOX.free(this);return dp0.call(this)}}
/* the card for a plant still in its box */
{const live0=UI.live.bind(UI);UI.live=function(full){const p=Play.plant(),e=$('pin');
  if(p&&p.box&&e&&!Play.under){const k='box'+p.id;if(e.dataset.box!==k||full){e.dataset.box=k;const s=SP(p);
      e.innerHTML=`<p class="st ok"><b>Still in its box.</b> ${p.box.gift?'A gift from '+esc(String(p.box.from||'a friend'))+'.':'It came by post from '+esc(String(p.box.from||'the nursery'))+'.'} The label says <i>${esc(s.sci)}</i>. Unpack it so it gets some light.</p><button class="wide" data-a="unpack">Unpack it</button>`}return}
  if(e&&e.dataset.box){delete e.dataset.box;return live0(true)}return live0(full)}}
Object.assign(UI.A,{unpack(){BOX.unpack(Play.plant())}});
/* the tools wait until it is out */
{const act0=act;act=function(p,hit){if(p&&p.box&&Play.tool!=='look')return UI.say('Unpack it first: open its card and press Unpack it.');return act0(p,hit)}}
