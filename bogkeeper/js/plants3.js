'use strict';
/* Bogkeeper: the odd ones. Waterwheel plant, corkscrew plant, western false asphodel, rainbow plant, dewy pine and bug bush.
   Same rules as plants1.js: centimetres, organs grow out along +x from the crown, y is up. */
Object.assign(PAINT,{
grass:[128,512,`vec4 paint(vec2 p){float f=fbm(p*vec2(5.,40.));float v=ln(fract(p.x*7.+.15*f)-.5,.22);float m=ln(p.x-.5,.05);return vec4(.42+.32*f-.10*v+.12*m,.10*f+.30*ss(.82,1.,p.y),0.,.45+.14*v+.1*f);}`],
aldTrap:[128,128,`vec4 paint(vec2 p){float f=fbm(p*vec2(7.,7.));float v=ln(fract(p.x*6.+.2*f)-.5,.14);float e=ss(.78,1.,p.y);return vec4(.55+.3*f-.12*v,e*.55+.12*v,.30*(1.-e)*(1.-v),.45+.2*v);}`],
gland:[128,256,`vec4 paint(vec2 p){float f=fbm(p*vec2(6.,30.));vec3 c=cells(p*vec2(10.,60.),10.,.9);float d=1.-ss(.05,.22,c.z);return vec4(.45+.35*f,.18+.5*d*ss(.2,.9,p.y)+.1*f,0.,.45+.25*d+.1*f);}`],
bark:[256,256,`vec4 paint(vec2 p){float f=fbm(p*vec2(6.,18.));float r=ln(fract(p.x*9.+.6*fbm(p*vec2(3.,9.)))-.5,.3);vec3 c=cells(p*vec2(14.,40.),14.,.9);return vec4(.35+.45*f-.15*r,.22*f,0.,.35+.3*r+.2*ss(0.,.2,c.x));}`]
});
Object.assign(SURF,{
aldStem:{o:'plain',cA:'#a8c858',cB:'#6a9c32',cR:'#a04a2a',rough:.22,trans:1.1,bump:.3,flush:.05,cD:'#5a4a26'},
aldTrap:{o:'aldTrap',cA:'#c4dc84',cB:'#8cb84c',cR:'#b0503a',cW:'#e8f0cc',rough:.18,trans:1.25,bump:.3,flush:.08,cD:'#5a4a26'},
aldOld:{o:'plain',cA:'#8e8a44',cB:'#5c5a2a',cR:'#6a4020',rough:.3,trans:.6,bump:.3,cD:'#3a3018'},
genLeaf:{o:'cepLeaf',cA:'#a6c654',cB:'#5e9230',cR:'#8a3a2a',rough:.3,trans:.9,bump:.4,coat:.15,flush:.02,cD:'#5a4a26'},
genTrap:{o:'plain',cA:'#f0ecdc',cB:'#d6ceb4',cR:'#c8b090',rough:.35,trans:1.2,bump:.3,cD:'#7a6a4a'},
triLeaf:{o:'grass',cA:'#9cb46a',cB:'#5f8644',cR:'#8a5a3a',rough:.45,trans:.8,bump:.4,cD:'#8a7048',deadDark:.1},
triStem:{o:'plain',cA:'#a8b45e',cB:'#78903e',cR:'#8a3a36',rough:.4,trans:.6,bump:.3,flush:.15,cD:'#7a5a38'},
bybLeaf:{o:'gland',cA:'#b0c058',cB:'#74913a',cR:'#a85a3a',rough:.35,trans:1,bump:.4,flush:.12,cD:'#5a4024'},
bybStem:{o:'plain',cA:'#a8b45a',cB:'#748c3a',cR:'#9a5034',rough:.4,trans:.6,bump:.3,flush:.2,cD:'#5a4024'},
droLeaf:{o:'gland',cA:'#b2c45a',cB:'#6c8e34',cR:'#9a4a2c',rough:.32,trans:.9,bump:.5,flush:.08,cD:'#6a5434',deadDark:.2},
rorLeaf:{o:'gland',cA:'#c0c85a',cB:'#86a03a',cR:'#a8482c',rough:.3,trans:.9,bump:.5,flush:.2,cD:'#5a4024'},
bark:{o:'bark',cA:'#8c7656',cB:'#4e3e2c',cR:'#5a3626',rough:.85,trans:0,bump:1.4,cD:'#3a2e22'},
skirt:{o:'plain',cA:'#9a8462',cB:'#6a5640',cR:'#6a4a30',rough:.8,trans:.2,bump:.6,cD:'#4a3a28'},
rorBug:{o:'plain',cA:'#b8a060',cB:'#7a5a30',cR:'#8a3a1e',rough:.3,trans:.2,bump:.2,cD:'#4a3a20'},
ptAld:{o:'petal',cA:'#fbfbf6',cB:'#f0f2e6',cR:'#d8dcc0',cW:'#ffffff',rough:.5,trans:1,bump:.4,cD:'#6a5a4a'},
ptGen:{o:'petal',cA:'#e6d0f4',cB:'#b088dc',cR:'#7a4ab4',cW:'#cfb0ec',rough:.5,trans:1,bump:.4,cD:'#5a4a5a'},
ptGenY:{o:'petal',cA:'#f6e870',cB:'#e8d040',cR:'#d0a830',cW:'#f8ec80',rough:.5,trans:1,bump:.4,cD:'#6a5a3a'},
ptTri:{o:'petal',cA:'#f8f6ea',cB:'#ece8d2',cR:'#d6cc9a',cW:'#fcfbf4',rough:.5,trans:1,bump:.4,cD:'#7a6a4a'},
ptByb:{o:'petal',cA:'#d4b8f2',cB:'#a070dc',cR:'#7444b4',cW:'#bc98ec',rough:.45,trans:1,bump:.4,cD:'#5a3a5a'},
ptDrp:{o:'petal',cA:'#f6e44a',cB:'#ecd02a',cR:'#dcb020',cW:'#f8ea64',rough:.45,trans:1,bump:.4,cD:'#7a6030'},
ptRor:{o:'petal',cA:'#f6c4d8',cB:'#e88cb4',cR:'#c8508a',cW:'#f0a8c8',rough:.45,trans:1,bump:.4,cD:'#6a3a4a'},
podR:{o:'plain',cA:'#b0603c',cB:'#7a3424',cR:'#8a2a24',rough:.45,trans:.3,bump:.6,cD:'#4a2a1c'}
});
const okParts=L=>L.filter(x=>x[1].n).map(([m,M,o])=>part(m,M,o||{}));      // [material, Mesher, options], skipping empty ones
const fr3=f=>[f.x,f.y,f.z];
/* glandular hairs all round a round stalk or thread leaf, each with its drop of glue */
function glandsOn(H,D,F,R,{n,from=0,to=1,rad,len,wid,col,dew,dsz,side=null,up=.2,dead=0}){
  for(let i=0;i<n;i++){const s=lerp(from,to,(i+R())/n),f=frameAt(F,s),a=side?side(R):R()*TAU,nr=vadd(vscale(f.N,Math.cos(a)),f.B,Math.sin(a)),P=vadd(fr3(f),nr,rad(s)*.92),
    d=vnorm(vadd(vadd(nr,f.T,up),[R.n()*.15,R.n()*.15,R.n()*.15])),l=len*R.r(.6,1.35)*(1-.7*dead);H.add(P,d,l,wid,col);const ds=dsz*R.r(.7,1.25)*(.25+.75*dew);if(D&&ds>0)D.add(vadd(P,d,l*1.02),d,ds*1.1,ds,null)}
}
/* a stem that the leaves climb: the view hands over its height in o.h */
function trunkOf(o,r0,r1,mat,extra){
  const R=rng(o.seed),H=Math.max(.3,o.h),S=Math.max(.4,o.S),M=new Mesher(),F=curve(18,H,t=>PI/2-.035*Math.sin(t*5+o.seed%7),R.r(0,TAU),0);
  M.rod(F.map(fr3),t=>S*lerp(r0,r1,t),8,{s0:.2,s1:1});const parts=[[mat,M]];if(extra)extra(parts,F,R,H,S);
  return{parts:okParts(parts),anch:{trap:fr3(F[18]),up:[0,1,0],fwd:[1,0,0],side:[0,0,1],r:H*.5+4,ready:false}};
}

/* ================= Waterwheel plant ================= */
/* one organ is one floating shoot: a thread of a stem with a whorl of traps every few millimetres */
BUILD.aldrovanda={leaf(o){
  const R=rng(o.seed),g=o.g,S=o.S,V=o.v||{},q=o.q||1,St=new Mesher(),Tr=new Mesher(),Old=new Mesher(),H=new Insts(),Bg=new Insts();
  const r0=R.r(.4,2.6)*S,z0=R.r(-1.4,1.4)*S,w0=R.r(-.55,.55);
  if((o.win||0)>.5){                                                   // a turion: a tight bud that sinks to the bottom for the winter
    const c=[r0+.8*S,-(o.depth||6)+.35,z0];St.blob(c,[.30*S,.24*S,.24*S],{su:10,sv:8,dir:[1,0,0]});
    for(let i=0;i<30;i++){const a=i*2.4,d=vnorm([Math.cos(a)*.6+.4,Math.sin(a),Math.cos(a*1.7)]);H.add(vadd(c,d,.2*S),d,.13*S,.006*S,[.42,.56,.28])}
    return{parts:[part('aldStem',St)],hair:H,hairOnly:1,anch:{trap:c,up:[0,1,0],fwd:[1,0,0],side:[0,0,1],r:1.5,ready:false}};
  }
  const L=S*(V.len||1)*lerp(1.2,8.5,smooth(0,1,g))*R.r(.85,1.12),n=Math.max(4,Math.round(L/.46*(q<.6?.55:1)));
  const F=curve(24,L,t=>.03*Math.sin(t*5+o.seed%9)+.25*smooth(.9,1,t),t=>w0+.35*Math.sin(t*3.1+o.seed%7)+.25*t*t,0,[r0,0,z0]);
  St.rod(F.map(fr3),t=>S*lerp(.05,.035,t),5,{s0:1,s1:0});
  const nl=V.nl||8,k=S*(V.k||1),dead=o.dead||0;
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,f=frameAt(F,t),tip=smooth(.80,1,t),old=t<.14*smooth(.5,1,g),M=old?Old:Tr,sc=k*lerp(1,.32,tip)*(.55+.45*smooth(0,.4,g)),rot=i*.39+R()*.3;
    for(let j=0;j<nl;j++){
      const a=rot+j/nl*TAU,U=vnorm(vadd(vscale(f.N,Math.cos(a)),f.B,Math.sin(a))),T=f.T,Wv=vcross(U,T);   // U: the spoke, T: along the stem, W: round it
      const P0=vadd(fr3(f),U,.04*S),pl=.34*sc,P1=vadd(P0,U,pl);
      M.sheet(o.gls?2:1,2,(u,v,z)=>{const w=lerp(.02,.075,v)*sc*(u*2-1),p=vadd(vadd(P0,U,pl*v),T,w);z.x=p[0];z.y=p[1];z.z=p[2];z.s=1-t;z.r=0});   // wedge-shaped stalk, the paddle of the wheel
      const h=hash1(o.seed*.013+i*7.1+j*1.3),shut=(h<.16*smooth(.3,.9,g)&&tip<.3)||tip>.6||dead>.5,al=shut?1.47:lerp(.36,.62,hash1(i*3+j+o.seed%13)),Lt=.30*sc;if(shut&&tip<.3&&h<.13)Bg.add(vadd(P1,U,Lt*.22),U,Lt*.56,Lt*.15,[.62,.30,.10],Lt*.24);   // a water flea inside: shows in glass plants only
      for(const s of[-1,1]){const D=vadd(vscale(Wv,s*Math.cos(al)),T,Math.sin(al)),I=vadd(vscale(Wv,-s*Math.sin(al)),T,Math.cos(al));
        M.sheet(4,3,(u,v,z)=>{const hw=Lt*.5*Math.pow(Math.sin(PI*clamp(u*.92+.04)),.6)*v,c=hw*hw/(Lt*.5)*.55,p=vadd(vadd(vadd(P1,U,Lt*u),D,hw),I,c);z.x=p[0];z.y=p[1];z.z=p[2];z.s=1-t;z.e=v;z.r=v*v*.3},{flip:s>0})}
      if(q>.5)for(let b=0;b<4;b++){const e=(b-1.5)*.32+R.n()*.08,d=vnorm(vadd(vadd(vscale(U,Math.cos(e)),Wv,Math.sin(e)),T,.12+R.n()*.1));H.add(P1,d,.52*sc*R.r(.85,1.15),.006*S,old?[.42,.42,.24]:[.62,.74,.42])}
    }
  }
  const E=F[F.length-1];
  return{parts:okParts([['aldStem',St],['aldTrap',Tr],['aldOld',Old]]),hair:H,hairOnly:1,bugs:Bg,anch:{trap:fr3(E),up:[0,1,0],fwd:E.T,side:E.B,r:Math.max(1.5,L*.5),ready:false}};
}};
SCAPE.aldrovanda=o=>{                                                  // a single small white flower held just above the water, open for a few hours
  const R=rng(o.seed),S=o.S,St=new Mesher(),Pt=new Mesher(),An=new Mesher(),H=S*2.2*smooth(0,.8,o.g)+.2,F=curve(10,H,t=>1.5-.3*t,R.r(0,TAU),0,[R.r(.5,2),0,R.r(-1,1)]),E=F[10],b=fr3(E),fl=o.fl,fd=o.fade;
  St.rod(F.map(fr3),S*.04,5,{});if(fl>.05)petalRing(Pt,b,[0,1,0],5,S*.42*lerp(.5,1,fl)*(1-.3*fd),oval(.5,.36,.4),t=>lerp(.2,1.2,fl)-.1*t,{rot:o.seed%5,cup:.15,nu:4,nv:5});else St.blob(vadd(b,[0,1,0],S*.1),[S*.08,S*.14,S*.08],{su:6,sv:5});
  if(fl>.5&&fd<.6)stamens(St,An,b,[0,1,0],5,S*.18,.5,S*.025,R);return fin([['aldStem',St],['ptAld',Pt,1],['anth',An]],b,S*1.4,[{p:b,d:[0,1,0],fl:fl>.5&&fd<.5}]);
};

/* ================= Corkscrew plant ================= */
BUILD.genlisea={leaf(o){
  const R=rng(o.seed),g=o.g,S=o.S,V=o.v||{},dr=o.droop||0,M=new Mesher(),T=new Mesher();
  const L=S*(V.ll||1)*2.4*R.r(.8,1.15)*(.12+.88*smooth(0,1,g)),W=L*(V.lw||.2);
  const F=curve(14,L,t=>o.pitch+.4*(1-g)-(.35+dr)*t,R.r(-.15,.15),0);
  blade(M,F,t=>W*(.18+.82*Math.pow(smooth(.05,.75,t),.9))*rnd(.72,t)+.012*S,{nu:8,fold:.25+(1-g)*.6,cup:.1,ao:(u,v)=>.5+.5*smooth(0,.3,v)});
  // under the soil: a white stalk, a little stomach, a neck, then two corkscrews
  const rl=S*(V.rl||1)*R.r(5,8)*smooth(.15,1,g),a=R.r(-.7,.7),dx=Math.cos(a)*.22,dz=Math.sin(a)*.22;
  if(rl>.3){const P=[],n=24;for(let i=0;i<=n;i++){const t=i/n;P.push([dx*rl*t+.08*Math.sin(t*4),-.1-rl*.40*t,dz*rl*t])}T.rod(P,S*.026,5,{});
    const vb=vadd(P[n],[0,-S*.08,0]);T.blob(vb,[S*.065,S*.11,S*.065],{su:8,sv:6});const nk=[];for(let i=0;i<=8;i++){const t=i/8;nk.push(vadd(vb,[dx*rl*.12*t,-S*.09-rl*.16*t,dz*rl*.12*t]))}T.rod(nk,S*.02,5,{});
    const b=nk[8];for(const sd of[-1,1]){const hp=[],m=56,len=rl*.40,rr=S*.045,turns=7;for(let i=0;i<=m;i++){const t=i/m,an=sd*t*turns*TAU,c=rr*(1+.25*t);hp.push([b[0]+sd*.18*S*t+Math.cos(an)*c,b[1]-len*t,b[2]+Math.sin(an)*c+sd*.05*S*t])}T.rod(hp,S*.013,4,{})}}
  const C=frameAt(F,.6);
  return{parts:okParts([['genLeaf',M],['genTrap',T]]),anch:{trap:fr3(C),up:C.N,fwd:C.T,side:C.B,r:L*.5+.5,ready:false}};
}};
/* two-lipped flower: a big three-lobed lower lip with a raised yellow palate, a small upper lip, and a spur */
function lipFlower(Pt,Pa,c,fw,k,R){
  const up=[0,1,0],sd=vnorm(vcross(fw,up));
  Pt.sheet(14,8,(u,v,z)=>{const x=(u*2-1),lob=1+.10*Math.cos(x*3*PI)*v,r=k*(.10+.80*v)*lob,p=vadd(vadd(vadd(c,sd,x*r*.95),up,-k*.08-r*.35*v),fw,k*.25+r*(.35+.2*(1-x*x)));z.x=p[0];z.y=p[1];z.z=p[2];z.s=.4+.6*v});
  Pt.sheet(8,6,(u,v,z)=>{const x=(u*2-1),r=k*(.30+.14*v),y=v*Math.sqrt(1-.55*x*x),p=vadd(vadd(vadd(c,sd,x*r*.85),up,k*(-.06+.56*y)),fw,k*(.10+.10*y));z.x=p[0];z.y=p[1];z.z=p[2];z.s=.4+.6*v});
  Pa.blob(vadd(vadd(c,fw,k*.42),up,-k*.04),[k*.16,k*.08,k*.14],{su:8,sv:6,dir:up});
  const g=[];for(let i=0;i<=8;i++){const t=i/8;g.push(vadd(vadd(c,up,-k*(.05+.7*t)),fw,-k*(.10+.25*Math.sin(t*2.2))))}Pt.rod(g,t=>k*.07*(1-t*.75),5,{uv:[.4,.5,.6,.95],s0:.5,s1:1});
}
SCAPE.genlisea=o=>{
  const R=rng(o.seed),S=o.S,V=o.v||{},St=new Mesher(),Pt=new Mesher(),Pa=new Mesher(),Pd=new Mesher(),Hs=new Insts(),H=S*(V.sh||1)*R.r(16,24)*smooth(0,.85,o.g)+.2,F=curve(30,H,t=>1.5+.08*Math.sin(t*4+o.seed%5),R.r(-.4,.4),0),fs=[];
  St.rod(F.map(fr3),t=>S*lerp(.05,.03,t),5,{});if(V.hairy!==0)glandsOn(Hs,null,F,R,{n:Math.round(90*(o.q||1)),from:.1,to:.98,rad:()=>S*.04,len:S*.06,wid:.0035*S,col:[.70,.70,.55],dew:0,dsz:0});
  const n=V.fn||4;for(let i=0;i<n;i++){const t=.86+.13*i/n,f=frameAt(F,t),a=i*2.3+o.seed%7,fw=vnorm([Math.cos(a),-.1,Math.sin(a)]),e=vadd(fr3(f),fw,S*.5),fl=clamp(o.fl*2-i*.35),fd=clamp(o.fade*1.5-i*.2);
    St.rod([fr3(f),vadd(fr3(f),fw,S*.25),e],S*.02,4,{});if(o.pod>.05&&i<n-1)Pd.blob(e,[S*.12*o.pod,S*.12*o.pod,S*.12*o.pod],{su:6,sv:5});else if(fl>.05)lipFlower(Pt,Pa,e,fw,S*(V.fs||1)*1.05*lerp(.4,1,fl)*(1-.3*fd),R);else Pt.blob(e,[S*.07,S*.12,S*.07],{su:6,sv:5,dir:fw});if(fl>.5)fs.push({p:e,d:fw,fl:fd<.5})}
  const r=fin([['stalkG',St],[V.pm||'ptGen',Pt,1],['ptGenY',Pa,1],['pod',Pd]],fr3(frameAt(F,.92)),S*3,fs);r.hair=Hs;r.hairOnly=1;return r;
};

/* ================= Western false asphodel ================= */
/* its traps are its flower stalks: wiry stems, sticky near the top, with white flowers in threes */
function triStem(o,fl,fade,pod){
  const R=rng(o.seed),S=o.S,g=o.g,V=o.v||{},H0=S*R.r(28,40)*(V.h||1)*(.08+.92*smooth(0,.9,g)),q=o.q||1;
  const St=new Mesher(),Pt=new Mesher(),An=new Mesher(),Pd=new Mesher(),Hs=new Insts(),D=new Insts(),tw=R.r(-.3,.3),fs=[];
  const F=curve(30,H0,t=>Math.max(1.32,o.pitch||1.45)+.05*Math.sin(t*4+o.seed%5)-(o.droop||0)*.9*t*t,t=>tw*t,0);
  const rad=t=>S*lerp(.10,.05,t);St.rod(F.map(fr3),rad,6,{});
  for(const t0 of[.16,.34])if(g>.2){const f=frameAt(F,t0),d=vnorm(vadd(f.T,f.B,.7)),B=curve(8,S*2.4*smooth(.2,.7,g),t=>1.25-.5*t,Math.atan2(d[2],d[0]),0,fr3(f));blade(St,B,t=>S*.11*(1-t*.9),{nu:2,fold:.4})}
  const nodes=Math.round(7*(V.fn||1));
  if(g>.55)for(let i=0;i<nodes;i++){const t=lerp(.885,.995,i/(nodes-1)),c=fr3(frameAt(F,t)),k=clamp(fl*1.6-i/nodes*.6),fd=clamp(fade*1.4-i/nodes*.4),pd=clamp(pod*1.3-i/nodes*.3);
    for(let j=0;j<3;j++){const a=i*2.1+j*TAU/3,d=vnorm([Math.cos(a),.65,Math.sin(a)]),e=vadd(c,d,S*.40*smooth(.55,1,g));St.rod([c,e],S*.017,3,{});
      if(pd>.05)Pd.blob(vadd(e,d,S*.12),[S*.07*(1+pd),S*.15*(.5+pd),S*.07*(1+pd)],{su:6,sv:5,dir:d});
      else if(k>.05){const dd=vnorm(vadd(d,[0,.7,0]));petalRing(Pt,e,dd,6,S*.34*lerp(.5,1,k)*(1-.3*fd),oval(.55,.30,.4),t2=>lerp(.25,1.15,k)*(1-.5*fd)-.1*t2,{rot:a,nu:3,nv:4});if(k>.6&&fd<.5&&q>.6)stamens(St,An,e,dd,6,S*.22,.6,S*.02,R);if(j===0)fs.push({p:e,d:dd,fl:k>.6&&fd<.5})}
      else Pt.blob(vadd(e,d,S*.08),[S*.05,S*.10,S*.05],{su:5,sv:4,dir:d})}}
  if(g>.4)glandsOn(Hs,D,F,R,{n:Math.round(280*q),from:.42,to:.88,rad,len:S*.08,wid:.0045*S,col:[.62,.66,.40],dew:o.dew===undefined?.8:o.dew,dsz:S*.011,dead:o.dead||0,up:.15});
  const on=(s,h=.05)=>{const t=lerp(.45,.86,s);return at(frameAt(F,t),rad(t)+h*S,0)};
  return{St,Pt,An,Pd,Hs,D,fs,F,on,H0};
}
BUILD.triantha={
leaf(o){const a=o.age||0,r=triStem(o,smooth(20,26,a),smooth(40,48,a),smooth(44,56,a)),E=frameAt(r.F,.7);
  return{parts:okParts([['triStem',r.St],['ptTri',r.Pt,{grp:'f'}],['anth',r.An],['podR',r.Pd]]),hair:r.Hs,dew:r.D,gland:'#cfc77a',rg:.45,
    anch:{trap:fr3(E),up:E.N,fwd:E.T,side:E.B,r:Math.max(3,r.H0*.22),on:r.on,frame:s=>frameAt(r.F,lerp(.45,.86,s)),ready:o.g>.9,land:r.on(.5)}}},
tuft(o){                                                              // grass-like leaves in a flat fan, like a small iris
  const R=rng(o.seed),S=o.S,M=new Mesher(),n=Math.round(5+11*clamp(S));
  for(let i=0;i<n;i++){const len=S*R.r(9,21)*(1-.35*(o.win||0)),y=(i%2?0:PI)+R.r(-.32,.32),tip=R.r(.45,.95),F=curve(14,len,t=>lerp(1.5,tip,Math.pow(t,1.25))-(o.droop||0)*t,y,0,[R.r(-.35,.35)*S,0,R.r(-.12,.12)*S]),w=S*R.r(.20,.32);
    blade(M,F,t=>w*(1-Math.pow(t,1.7)*.93)*(.55+.45*smooth(0,.08,t)),{nu:4,fold:t=>.45-.3*t,ao:(u,v)=>.55+.45*smooth(0,.25,v)})}
  return{parts:[part('triLeaf',M)],anch:{trap:[0,4,0],up:[0,1,0],fwd:[1,0,0],side:[0,0,1],r:6,ready:false}};
}};
SCAPE.triantha=o=>{const r=triStem({...o,pitch:1.47,dew:.85},o.fl,o.fade,o.pod),E=frameAt(r.F,.95),res=fin([['triStem',r.St],['ptTri',r.Pt,1],['anth',r.An],['podR',r.Pd]],fr3(E),Math.max(3,r.H0*.2),r.fs);res.hair=r.Hs;res.dew=r.D;res.gland='#cfc77a';res.rg=.45;return res};

/* ================= Rainbow plant ================= */
BUILD.byblis={
leaf(o){
  const R=rng(o.seed),g=o.g,S=o.S,V=o.v||{},dr=o.droop||0,M=new Mesher(),H=new Insts(),D=new Insts();
  const L=S*(V.ll||1)*6.2*R.r(.8,1.15)*(.1+.9*smooth(0,.9,g))*(1+.2*o.leg),tw=R.r(-.3,.3);
  const F=curve(22,L,t=>o.pitch+.3*(1-g)-(.25+dr*1.3)*t-.15*t*t,t=>tw*t,0),rad=t=>S*lerp(.034,.009,Math.pow(t,1.2))*(V.lt||1);
  M.rod(F.map(fr3),rad,6,{s0:0,s1:1});
  if(g>.2)glandsOn(H,D,F,R,{n:Math.round(220*(o.q||1)*(V.gd||1)),from:.03,to:.99,rad,len:S*.12*(.3+.7*smooth(.3,1,g)),wid:.0042*S,col:[.80,.82,.62],dew:o.dew||0,dsz:S*.016,dead:o.dead||0,up:.3});
  const on=(s,h=.03)=>{const t=.15+.8*s;return at(frameAt(F,t),rad(t)+h*S,0)},C=frameAt(F,.6);
  return{parts:[part('bybLeaf',M)],hair:H,dew:D,gland:'#ece8c4',rg:.28,anch:{trap:fr3(C),up:C.N,fwd:C.T,side:C.B,r:Math.max(1,L*.4),on,frame:s=>frameAt(F,.15+.8*s),ready:g>.9,land:on(.6)}};
},
trunk:o=>trunkOf(o,.09,.05,'bybStem')};
SCAPE.byblis=o=>{                                                      // one violet flower at the end of a long stalk from a leaf axil
  const R=rng(o.seed),S=o.S,V=o.v||{},St=new Mesher(),Pt=new Mesher(),An=new Mesher(),Pd=new Mesher(),Hs=new Insts(),H=S*R.r(6,8.5)*smooth(0,.85,o.g)+.2,F=curve(18,H,t=>1.25-.6*smooth(.6,1,t),R.r(-.5,.5),0),E=F[18],d=vnorm(vadd(E.T,[0,.9,0])),b=fr3(E),fl=o.fl,fd=o.fade;
  St.rod(F.map(fr3),S*.025,5,{});glandsOn(Hs,null,F,R,{n:50,from:.05,to:.95,rad:()=>S*.025,len:S*.07,wid:.0035*S,col:[.78,.8,.6],dew:0,dsz:0});
  if(o.pod>.05)Pd.blob(b,[S*.16*o.pod,S*.22*o.pod,S*.16*o.pod],{su:8,sv:6,dir:d});
  else if(fl>.04){petalRing(Pt,b,d,5,S*.95*lerp(.45,1,fl)*(1-.3*fd),oval(.55,.62,.28),t=>lerp(.2,1.35,fl)*(1-fd*.6)-.15*t,{rot:o.seed%5,cup:.1,wave:.04,nu:6,nv:7});
    if(fl>.5&&fd<.6){const sd=vnorm(vcross(d,[1,0,0]));for(let i=0;i<5;i++){const e=vadd(vadd(b,d,S*.32),sd,(i-2)*S*.05);St.rod([b,vadd(vadd(b,d,S*.15),sd,(i-2)*S*.03),e],S*.012,3,{});An.blob(e,[S*.035,S*.07,S*.035],{su:5,sv:4,dir:d})}}}
  else St.blob(vadd(b,d,S*.1),[S*.09,S*.16,S*.09],{su:6,sv:5,dir:d});
  const r=fin([['bybStem',St],[V.pm||'ptByb',Pt,1],['anth',An],['pod',Pd]],b,S*2.2,[{p:b,d,fl:fl>.5&&fd<.5}]);r.hair=Hs;r.hairOnly=1;return r;
};

/* ================= Portuguese dewy pine ================= */
BUILD.drosophyllum={
leaf(o){
  const R=rng(o.seed),g=o.g,S=o.S,dr=o.droop||0,M=new Mesher(),H=new Insts(),D=new Insts(),red=clamp(o.red||0);
  const L=S*17*R.r(.8,1.15)*(.08+.92*smooth(0,.9,g)),un=1-smooth(.25,.85,g),tw=R.r(-.25,.25);
  const F=curve(30,L,t=>o.pitch+.25*(1-g)-(.6+dr*1.2)*t*t-un*7*smooth(.3,1,t)*t,t=>tw*t,0);if(o.gy!==undefined&&g>.7)layOn(F,o.gy,S*.2,S*6);   // young leaves unroll outwards, tip coiled back
  const rad=t=>S*lerp(.085,.018,Math.pow(t,.9));M.rod(F.map(fr3),rad,5,{s0:0,s1:1});
  if(g>.15)glandsOn(H,D,F,R,{n:Math.round(150*(o.q||1)),from:.04,to:.98,rad,len:S*.20*(.35+.65*smooth(.2,1,g)),wid:.006*S,col:vmix([.58,.62,.30],[.62,.16,.12],red),dew:o.dew||0,dsz:S*.040,dead:o.dead||0,side:R=>PI+R.r(-1.7,1.7),up:.15});
  const on=(s,h=.04)=>{const t=.15+.8*s;return at(frameAt(F,t),-rad(t)-h*S,0)},C=frameAt(F,.55);
  return{parts:[part('droLeaf',M)],hair:H,dew:D,gland:'#8a1a26',rg:.55,anch:{trap:fr3(C),up:C.N,fwd:C.T,side:C.B,r:Math.max(2,L*.4),on,frame:s=>frameAt(F,.15+.8*s),ready:g>.9,land:on(.55)}};
},
trunk:o=>trunkOf(o,.32,.22,'bark',(parts,F,R,H,S)=>{if(H<2.5)return;const M=new Mesher(),n=Math.round(6+H*1.4);     // a skirt of old dead leaves hangs down the stem
  for(let i=0;i<n;i++){const t=R.r(.15,.85),f=frameAt(F,t),y=f.y,a=R()*TAU,len=Math.min(S*R.r(8,13),y*1.15+2),C=curve(12,len,u=>lerp(-.2,-1.35,Math.pow(u,.7)),a,0,[f.x+Math.cos(a)*S*.3,y,f.z+Math.sin(a)*S*.3]);M.rod(C.map(fr3),u=>S*lerp(.06,.02,u),4,{})}
  parts.push(['skirt',M])})};
SCAPE.drosophyllum=o=>{                                                // a branched stalk of big sulphur-yellow flowers
  const R=rng(o.seed),S=o.S,St=new Mesher(),Pt=new Mesher(),Sp=new Mesher(),An=new Mesher(),Pd=new Mesher(),Hs=new Insts(),D=new Insts(),H=S*R.r(16,24)*smooth(0,.85,o.g)+.3,F=curve(24,H,t=>1.42+.08*Math.sin(t*3),R.r(-.4,.4),0),fs=[];
  St.rod(F.map(fr3),t=>S*lerp(.10,.06,t),6,{});glandsOn(Hs,D,F,R,{n:Math.round(80*(o.q||1)),from:.3,to:.98,rad:t=>S*lerp(.10,.06,t),len:S*.14,wid:.005*S,col:[.6,.3,.2],dew:.8,dsz:S*.03});
  const n=6;for(let i=0;i<n;i++){const t=.72+.27*i/n,f=frameAt(F,t),a=i*2.4+o.seed%7,dv=vnorm([Math.cos(a),.75,Math.sin(a)]),e=vadd(fr3(f),dv,S*lerp(3.2,1.2,i/n)*smooth(.5,1,o.g)),fl=clamp(o.fl*2.2-i*.3),fd=clamp(o.fade*1.6-i*.15),d=vnorm(vadd(dv,[0,.9,0]));
    St.rod([fr3(f),vadd(vmix(fr3(f),e,.5),[0,S*.4,0]),e],S*.04,5,{});petalRing(Sp,e,d,5,S*.55,oval(.4,.30,.5),()=>lerp(.2,.9,fl),{rot:a,nu:3,nv:4});
    if(o.pod>.05&&fd>.9)Pd.blob(vadd(e,d,S*.2),[S*.22*o.pod,S*.32*o.pod,S*.22*o.pod],{su:8,sv:6,dir:d});
    else if(fl>.04){petalRing(Pt,vadd(e,d,S*.08),d,5,S*1.55*lerp(.4,1,fl)*(1-.3*fd),oval(.6,.66,.22),t=>lerp(.15,1.32,fl)*(1-fd*.6)-.12*t,{rot:a+.6,cup:.16,wave:.05,nu:7,nv:8});if(fl>.5&&fd<.6)stamens(St,An,vadd(e,d,S*.1),d,14,S*.45,.6,S*.035,R);fs.push({p:e,d,fl:fl>.5&&fd<.5})}
    else St.blob(vadd(e,d,S*.15),[S*.14,S*.26,S*.14],{su:7,sv:6,dir:d})}
  const r=fin([['stalkR',St],['droLeaf',Sp],['ptDrp',Pt,1],['anth',An],['pod',Pd]],fr3(frameAt(F,.88)),S*5,fs);r.hair=Hs;r.dew=D;r.gland='#8a1a26';r.rg=.55;return r;
};

/* ================= Bug bush ================= */
/* an assassin bug, Pameridea: slender, long-legged, sure-footed on the glue */
function bugOn(B,P,fw,up,k){
  const sd=vnorm(vcross(fw,up));B.blob(P,[k*.10,k*.30,k*.09],{su:8,sv:6,dir:fw});B.blob(vadd(P,fw,k*.36),[k*.06,k*.08,k*.06],{su:6,sv:5,dir:fw});
  for(const s of[-1,1]){for(let i=0;i<3;i++){const a=vadd(P,fw,k*(.12-.12*i)),b=vadd(vadd(vadd(a,sd,s*k*.28),up,k*.10),fw,k*(.10-.08*i)),c=vadd(vadd(b,sd,s*k*.16),up,-k*.16);B.rod([a,b,c],k*.012,3,{})}
    const h=vadd(P,fw,k*.40);B.rod([h,vadd(vadd(vadd(h,fw,k*.25),sd,s*k*.14),up,k*.12),vadd(vadd(vadd(h,fw,k*.5),sd,s*k*.3),up,k*.1)],k*.008,3,{})}
}
BUILD.roridula={
leaf(o){
  const R=rng(o.seed),g=o.g,S=o.S,V=o.v||{},dr=o.droop||0,M=new Mesher(),H=new Insts(),D=new Insts(),Bg=new Mesher(),red=clamp(o.red||0);
  const L=S*(V.ll||1)*9.6*R.r(.8,1.15)*(.1+.9*smooth(0,.9,g)),W=S*.22*(V.lw||1),tw=R.r(-.3,.3);
  const F=curve(20,L,t=>o.pitch+.3*(1-g)-(.45+dr*1.2)*t,t=>tw*t,0),tt=V.teeth||0;
  const w=t=>(W*Math.pow(1-t,1.1)*(.5+.5*smooth(0,.12,t))+.01*S)*(tt?1+.5*Math.max(0,Math.sin(t*tt*PI))*smooth(.1,.3,t)*(1-smooth(.75,.95,t)):1);
  blade(M,F,w,{nu:6,fold:.35+(1-g)*.6,cup:.1,ao:(u,v)=>.5+.5*smooth(0,.3,v)});
  if(g>.15){const q=o.q||1,hc=vmix([.70,.62,.36],[.72,.30,.20],red),gl=o.dead||0;
    for(let i=0;i<Math.round(70*q);i++)for(const s of[-1,1]){const t=(i+R())/(70*q),f=frameAt(F,t*.97+.02),P=at(f,0,s*w(t*.97+.02)),d=vnorm(vadd(vadd(vscale(f.B,s),f.N,.35+R.n()*.2),f.T,.2)),l=S*R.r(.30,.48)*(1-.6*t)*(.3+.7*smooth(.2,1,g))*(1-.7*gl);
      H.add(P,d,l,.006*S,hc);const ds=S*.020*R.r(.8,1.2)*(.3+.7*(o.dew||0));D.add(vadd(P,d,l),d,ds*1.1,ds,null)}
    for(let i=0;i<Math.round(110*q);i++){const t=R.r(.03,.95),x=R.r(-.85,.85),f=frameAt(F,t),P=at(f,.02*S,x*w(t)),d=vnorm(vadd(vadd(f.N,f.T,.2),[R.n()*.2,R.n()*.2,R.n()*.2])),l=S*R.r(.08,.20)*(.3+.7*smooth(.2,1,g))*(1-.7*gl);
      H.add(P,d,l,.005*S,hc);const ds=S*.014*R.r(.8,1.2)*(.3+.7*(o.dew||0));D.add(vadd(P,d,l),d,ds*1.1,ds,null)}}
  if(o.bugs&&g>.85&&hash1(o.seed*.37)<.4){const t=R.r(.3,.6),f=frameAt(F,t);bugOn(Bg,at(f,S*.12,R.r(-.3,.3)*w(t)),f.T,f.N,S*.95)}
  const on=(s,h=.06)=>at(frameAt(F,.1+.8*s),h*S,0),C=frameAt(F,.5);
  return{parts:okParts([['rorLeaf',M],['rorBug',Bg]]),hair:H,dew:D,gland:'#a8402a',rg:.6,anch:{trap:fr3(C),up:C.N,fwd:C.T,side:C.B,r:Math.max(2,L*.4),on,frame:s=>frameAt(F,.1+.8*s),ready:g>.9,land:on(.5)}};
},
trunk:o=>trunkOf(o,.42,.22,'bark')};
SCAPE.roridula=o=>{                                                    // pink flowers in the upper leaf axils, their sepals sticky too
  const R=rng(o.seed),S=o.S,V=o.v||{},St=new Mesher(),Sp=new Mesher(),Pt=new Mesher(),An=new Mesher(),Pd=new Mesher(),Hs=new Insts(),D=new Insts(),fs=[];
  for(let i=0;i<3;i++){const a=i*2.1+o.seed%5,H=S*R.r(3.5,5.5)*smooth(0,.85,o.g)+.2,F=curve(10,H,t=>1.0-.5*t,a,0),E=F[10],e=fr3(E),d=vnorm(vadd(E.T,[0,1.1,0])),fl=clamp(o.fl*1.8-i*.35),fd=clamp(o.fade*1.4-i*.2);
    St.rod(F.map(fr3),S*.05,5,{});petalRing(Sp,e,d,5,S*.7,oval(.4,.22,.5),()=>lerp(.25,.85,fl),{rot:a,nu:3,nv:4});glandsOn(Hs,D,F,R,{n:20,from:.6,to:1,rad:()=>S*.05,len:S*.18,wid:.005*S,col:[.7,.35,.25],dew:.8,dsz:S*.02});
    if(o.pod>.05&&fd>.9)Pd.blob(vadd(e,d,S*.15),[S*.2*o.pod,S*.26*o.pod,S*.2*o.pod],{su:8,sv:6,dir:d});
    else if(fl>.04){petalRing(Pt,vadd(e,d,S*.06),d,5,S*1.25*lerp(.45,1,fl)*(1-.3*fd),oval(.55,.48,.3),t=>lerp(.2,1.3,fl)*(1-fd*.6)-.1*t,{rot:a+.6,cup:.14,wave:.04,nu:6,nv:7});if(fl>.5&&fd<.6)stamens(St,An,vadd(e,d,S*.08),d,5,S*.42,.55,S*.05,R);fs.push({p:e,d,fl:fl>.5&&fd<.5})}
    else St.blob(vadd(e,d,S*.12),[S*.12,S*.22,S*.12],{su:7,sv:6,dir:d})}
  const r=fin([['bybStem',St],['rorLeaf',Sp],[V.pm||'ptRor',Pt,1],['anth',An],['pod',Pd]],[0,S*3,0],S*4,fs);r.hair=Hs;r.dew=D;r.gland='#a8402a';r.rg=.6;return r;
};
/* how tall the stem is that the leaves climb, and how far down it they reach (1 = all the way) */
const TRUNK={byblis:p=>[1+11*smooth(0,1,p.size),1],drosophyllum:p=>[1.2+12*Math.pow(clamp(p.size),2),.55],roridula:p=>[2+21*Math.pow(clamp(p.size),1.4),.34]};
