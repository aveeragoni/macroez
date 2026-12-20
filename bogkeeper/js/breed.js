'use strict';
/* Bogkeeper: breeding. A seedling takes its shape, size, colours and markings from both parents, each a little differently.
   Missing red pigment is a simple recessive trait, as in the real plants: two copies and the plant stays green. */
const SFC={                                  // which surface plays which part, so trumpets of different species can be blended
ventrata:{tube:'nepOut',lid:'nepLid',rim:'peri',leaf:'nepLeaf',ten:'tendril'},
dionaea:{leaf:'dioPet',out:'dioOut',tube:'dioIn',teeth:'dioCil',petal:'ptDio'},
capensis:{tube:'capLeaf',petal:'ptPink'},spatulata:{tube:'spaLeaf',petal:'ptSpa'},
ping:{tube:'ping',petal:'ptPing',low:'ptPingL'},
flava:{tube:'flvTube',lid:'flvLid',petal:'ptYel',sepal:'sepYel'},leucophylla:{tube:'leuTube',lid:'leuLid',petal:'ptMar',sepal:'sepMar'},purpurea:{tube:'purTube',lid:'purLid',petal:'ptMar',sepal:'sepMar'},
darlingtonia:{tube:'darl',lid:'darlT',petal:'ptDarl'},
cephalotus:{tube:'cepOut',lid:'cepLid',teeth:'cepClaw',leaf:'cepLeaf'},
heliamphora:{tube:'helOut',lid:'helSpoon',petal:'ptHel'},utricularia:{leaf:'utri',petal:'ptUtr'},
aldrovanda:{tube:'aldTrap',ten:'aldStem'},genlisea:{leaf:'genLeaf',petal:'ptGen'},triantha:{tube:'triStem',leaf:'triLeaf',petal:'ptTri'},
byblis:{tube:'bybLeaf',ten:'bybStem',petal:'ptByb'},drosophyllum:{tube:'droLeaf',petal:'ptDrp'},roridula:{tube:'rorLeaf',petal:'ptRor'}};
const GDEF={
ventrata:{h:1,rb:.178,waist:.60,flare:1.40,tf:.845,per:1,flute:0,lid:1,lidw:1,wing:0,lw:1,ll:1,tub:0,la:0},
dionaea:{trap:1,pet:1,wid:1,lobe:1,bow:0,view:1},ping:{lw:1,s:1,low:0},heliamphora:{h:1,waist:.17,spoon:1,pil:0,view:1},utricularia:{uw:1,ue:1},cephalotus:{view:1},
aldrovanda:{len:1,k:1},genlisea:{ll:1,lw:1,rl:1,sh:1,fs:1},triantha:{h:1,gd:1},byblis:{ll:1,lt:1,fs:1,gd:1},roridula:{ll:1,lw:1,teeth:0}};
const TEETH={tn:19,tl:.30,tw:.020,tj:0,tin:1},EITHER={flute:1,wing:1,low:1,pil:1,teeth:1};
const GROUP={flava:'sar',leucophylla:'sar',purpurea:'sar',capensis:'dros',spatulata:'dros'},grp=s=>GROUP[s]||s;
const AFREE={justina:2,purgreen:2,othello:2};
/* named hybrids: you only ever get these by crossing the two right plants yourself. Keys are the true species of the parents. */
/* a cross is drawn halfway between its parents, but the real ‘Lady Luck’ is not: one parent was a red ampullaria, and the plant that got
   the name is deep red all over. Its seedlings are drawn towards this */
const LUCK={g:{h:.80,rb:.205,waist:.84,flare:1.10,tf:.865,per:1.02,flute:0,lid:.60,lidw:.80,wing:1,lw:1.12,ll:.9,tub:.06,la:.95},
  mat:{nepOut:{o:'nepDark',cA:'#c8403a',cB:'#962026',cR:'#74101e',cW:'#d08a5c',iA:'#dcd49a',iB:'#c8b272',iR:'#a8403e',flush:.16,coat:.5,rough:.28},nepLid:{o:'nepDark',cA:'#bc3436',cB:'#8c1c28',cR:'#6c0f1e',cW:'#c87858',flush:.18},
    peri:{cA:'#b02434',cB:'#7a1222',cR:'#5c0a18',flush:.22},tendril:{cA:'#b8704e',cB:'#a04438',cR:'#86202a',flush:.5},nepLeaf:{cR:'#8a3026',flush:.13}}};
function likeGrex(r,gx){const L=gx&&GREX[gx]&&GREX[gx].like;if(!L||r.lk)return r;r.lk=1;for(const k in L.g)r.g[k]=EITHER[k]?L.g[k]:+lerp(r.g[k]===undefined?L.g[k]:r.g[k],L.g[k],.82).toFixed(4);
  if(r.af!==2)for(const k in L.mat){const m=r.mat[k],t=L.mat[k];if(!m)continue;for(const c in t){if(c==='o')m.o=t.o;else if(typeof t[c]==='string')m[c]=m[c]?mixc(m[c],t[c],.84):t[c];else m[c]=+lerp(m[c]===undefined?t[c]:m[c],t[c],.84).toFixed(3)}}return r}
const GREX={
 'flava+leucophylla':{sci:'Sarracenia × moorei',n:'Moore’s pitcher plant',d:'Yellow pitcher × White trumpet. Tall, with a lacy white top over a yellow tube.'},
 'flava+purpurea':{sci:'Sarracenia × catesbaei',n:'Catesby’s pitcher plant',d:'Yellow pitcher × Purple pitcher plant. Mid-height, wide-mouthed and veined red.'},
 'leucophylla+purpurea':{sci:'Sarracenia × mitchelliana',n:'Mitchell’s pitcher plant',d:'White trumpet × Purple pitcher plant. Short, fat pitchers with a white, red-netted top.'},
 'leucophylla+salata':{sci:'Sarracenia × areolata',n:'Areolata',d:'Pale pitcher plant × White trumpet. Pale tubes with a white-windowed top.'},
 'rubra+salata':{sci:'Sarracenia × ahlesii',n:'Ahles’ pitcher plant',d:'Pale pitcher plant × Sweet pitcher plant. Slim and coppery.'},
 'flava+rubra':{sci:'Sarracenia × popei',n:'Pope’s pitcher plant',d:'Yellow pitcher × Sweet pitcher plant. Slender trumpets flushed red.'},
 'purpurea+rubra':{sci:'Sarracenia × chelsonii',n:'Chelsea pitcher plant',d:'Purple pitcher plant × Sweet pitcher plant. Made in a London nursery in the 1880s.'},
 'purpurea+salata':{sci:'Sarracenia × exornata',n:'Exornata',d:'Pale pitcher plant × Purple pitcher plant. Low and veined.'},
 'nalata+ventricosa':{sci:'Nepenthes × ventrata',n:'Ventrata, remade',d:'Alata × Ventricosa: the same cross that gave the world Ventrata.'},
 'ampullaria+ventricosa':{sci:'Nepenthes ‘Lady Luck’',n:'Lady Luck',d:'Ampullaria × Ventricosa. Stumpy, deep red pitchers with a red rim and a small red lid that stands straight up.',like:LUCK},
 'ampullaria+rafflesiana':{sci:'Nepenthes × hookeriana',n:'Hooker’s pitcher plant',d:'Ampullaria × Rafflesiana. Grows wild wherever both parents meet.'},
 'ampullaria+gracilis':{sci:'Nepenthes × trichocarpa',n:'Trichocarpa',d:'Ampullaria × Gracilis. Small round pitchers. Common in the wild where both grow.'},
 'rajah+villosa':{sci:'Nepenthes × kinabaluensis',n:'Kinabaluensis',d:'Rajah × Villosa. Big red urns with a ribbed rim. Wild only on Kinabalu and Tambuyukon.'},
 'edwardsiana+villosa':{sci:'Nepenthes × harryana',n:'Harryana',d:'Edwardsiana × Villosa. Red and yellow, widest at the middle.'},
 'ampullaria+mirabilis':{sci:'Nepenthes × kuchingensis',n:'Kuchingensis',d:'Ampullaria × Mirabilis. Named after Kuching in Sarawak.'},
 'gracilis+mirabilis':{sci:'Nepenthes × sharifah-hapsahii',n:'Sharifah Hapsah',d:'Gracilis × Mirabilis. Slim, speckled pitchers, wild in Malaysia.'},
 'lowii+rajah':{sci:'Nepenthes rajah × lowii',n:'Rajah × Lowii',d:'Rajah × Lowii. A rare and prized cross between two Bornean giants.'},
 'leucophylla+rubra':{sci:'Sarracenia × readii',n:'Read’s pitcher plant',d:'White trumpet × Sweet pitcher plant. Slim, with a pink-washed white top.'},
 'oreophila+purpurea':{sci:'Sarracenia oreophila × purpurea',n:'Mountain purple',d:'Green pitcher plant × Purple pitcher plant. Squat, wide-mouthed, green veined purple.'},
 'gigantea+ping':{sci:'Pinguicula gigantea × moranensis',n:'Giant moranensis',d:'Gigantea × Butterwort. Big leaves, pink-violet flowers.'},
 'agnata+moctezumae':{sci:'Pinguicula ‘Aphrodite’',n:'Aphrodite',d:'Agnata × Moctezumae. Long leaves and big pink flowers.'},
 /* sundews. Most of these are sterile, as they are in the wild (st:1): multiply them from leaf cuttings */
 'filiformis+intermedia':{st:1,sci:'Drosera × hybrida',n:'Pine barrens sundew',d:'Thread-leaved sundew × Spoon-leaf sundew. An unlikely pair that met in the bogs of New Jersey. Sterile.'},
 'intermedia+rotundifolia':{st:1,sci:'Drosera × beleziana',n:'Beleziana',d:'Spoon-leaf sundew × Round-leaved sundew. Wide paddles on long stalks. Sterile.'},
 'anglica+rotundifolia':{st:1,sci:'Drosera × obovata',n:'Obovata',d:'English sundew × Round-leaved sundew. Turns up in the wild where both parents grow. Sterile.'},
 'rotundifolia+spatulata':{st:1,sci:'Drosera rotundifolia × spatulata',n:'Tokai’s parents',d:'Round-leaved sundew × Spoon-leaved sundew. Long ago this cross doubled its chromosomes and became the Tokai sundew. Yours hasn’t, so it is sterile.'},
 'anglica+spatulata':{sci:'Drosera × nagamotoi',n:'Nagamotoi',d:'English sundew × Spoon-leaved sundew. Vigorous, and made mostly by growers.'},
 'byblis+filifolia':{sci:'Byblis filifolia × liniflora',n:'Big rainbow plant',d:'Rainbow plant × Filifolia. Reported by growers in Germany in 2011.'}};
const TSP={alata:'nalata',ventricosa:'ventricosa',ventred:'ventricosa',porcelain:'ventricosa'},GENUS={ventrata:'Nepenthes',flava:'Sarracenia',leucophylla:'Sarracenia',purpurea:'Sarracenia',ping:'Pinguicula',spatulata:'Drosera',capensis:'Drosera',aldrovanda:'Aldrovanda',genlisea:'Genlisea',triantha:'Triantha',byblis:'Byblis',drosophyllum:'Drosophyllum',roridula:'Roridula'};
const tspOf=k=>TSP[k]||(FORMS[k]&&FORMS[k].tsp)||(FORMS[k]?FORMS[k].sp:k);
const grexOf=(a,b)=>{const x=tspOf(a),y=tspOf(b);return x!==y&&GREX[[x,y].sort().join('+')]?[x,y].sort().join('+'):null};
function grexFound(k){W.grex=W.grex||{};if(W.grex[k])return;W.grex[k]=W.t;goal('grex');say(null,'A new named hybrid: '+GREX[k].sci+'. You can only get it by crossing those two plants. See Shop, Hybrids.','good')}
const tab=(f,n=40)=>Array.from({length:n+1},(_,i)=>+f(i/n).toFixed(4)),untab=T=>t=>{const x=clamp(t)*(T.length-1),i=Math.min(T.length-2,x|0);return lerp(T[i],T[i+1],x-i)};
const norm=()=>{let s=0;for(let i=0;i<5;i++)s+=Math.random();return(s-2.5)/.645};
const mixc=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),clamp(t)).getHexString();
const tweak=(c,h,s,l)=>'#'+new THREE.Color(c).offsetHSL(h,s,l).getHexString();
/* two paintings laid over each other, for hybrids whose parents are marked differently */
const basePaint=o=>o&&o[0]==='~'?pick(o.split('~').slice(1,3)):o;
function paintFor(o){if(PAINT[o])return PAINT[o];const[,a,b,k]=o.split('~'),A=PAINT[a],B=PAINT[b],f=(s,n)=>s.replace(VEIN,'').replace('vec4 paint(','vec4 '+n+'(');
  return PAINT[o]=[Math.max(A[0],B[0]),Math.max(A[1],B[1]),VEIN+f(A[2],'paintA')+'\n'+f(B[2],'paintB')+`\nvec4 paint(vec2 p){vec4 a=paintA(p),b=paintB(p);return mix(a,b,clamp(${(+k).toFixed(2)}+.5*(fbm(p*vec2(6.,5.))-.5),0.,1.));}`]}
function blendPaint(a,b,t){a=basePaint(a);b=basePaint(b);if(!a||!b||a===b)return a||b;return t<.2?a:t>.8?b:'~'+a+'~'+b+'~'+(t<.43?.35:t<.57?.5:.65)}

/* everything that can be inherited, read off a species, a named form or one of your own hybrids */
function phen(id){
  const f=FORMS[id],sp=f?f.sp:id,s=f?f.spec:SPECIES[id],g=f?f.g:{},P={id,f,sp,s,S:s.S,g:{...(GDEF[sp]||{})},sf:{},af:f?(f.x?f.af:AFREE[id]||0):0};
  for(const k in g)if(typeof g[k]==='number')P.g[k]=g[k];
  const B=sp==='capensis'?CAP:sp==='spatulata'?SPA:SAR[sp];if(B)P.c={...B,...(g.c||{})};if(UMBC[sp])P.fw={...UMBC[sp],...(g.fw||{})};
  for(const r in SFC[sp]){let k=SFC[sp][r];if(P.fw&&r==='petal')k=P.fw.pm;if(P.fw&&r==='sepal')k=P.fw.sm;P.sf[r]={...SURF[k],...((f&&f.mat&&f.mat[k])||{})}}
  return P;
}
/* a hybrid can also hand on what it got from its own parents */
function gamete(P){if(P.f&&P.f.x){const r=Math.random(),k=r<.5?null:r<.75?P.f.ma:P.f.pa;if(k&&(FORMS[k]||SPECIES[k]))return phen(k)}return P}

const SPORT=[['An unusually dark one',r=>{for(const k in r.mat)if(!/^(pt|sep|umb|nepLeaf|utri)/.test(k)){const m=r.mat[k];m.cR=tweak(m.cR,0,.05,-.10);m.flush=Math.min(.6,(m.flush||0)+.24)}}],
['A giant among the seedlings',r=>{r.o.S*=1.24;r.g.view=(r.g.view||1)*1.2}],
['Unusually pale and soft in colour',r=>{for(const k in r.mat){const m=r.mat[k];m.cA=tweak(m.cA,0,-.06,.13);m.cB=tweak(m.cB,0,-.05,.13);m.cR=tweak(m.cR,.01,-.05,.14);m.flush=(m.flush||0)*.4}}],
['Colours stronger than either parent',r=>{for(const k in r.mat){const m=r.mat[k];m.cA=tweak(m.cA,0,.16,-.01);m.cR=tweak(m.cR,0,.22,.02)}}]];

/* mother x father: one seedling */
function cross(a,b,T){   // T: a planned cross, each trait placed between mother (0) and father (1), no chance in it
  const nz=T?()=>0:norm,gm=P=>T?P:gamete(P);
  const A=phen(a),B=phen(b),sp=A.sp,w=(A.f||B.f)?.34:.22,draw=()=>clamp(.5+w*nz(),-.15,1.15),r={sp,x:1,ma:a,pa:b,g:{},mat:{},o:{},t:{}};
  const al=P=>P.af===2?1:P.af===1&&!T&&Math.random()<.5?1:0;r.af=al(A)+al(B);
  /* shape */
  {const p=gm(A),q=gm(B),t=r.t.shape=T?T.shape:draw(),n=()=>clamp(t+.10*nz(),-.15,1.15),D=GDEF[sp]||{};
    if(sp==='dionaea'&&(p.g.tl||q.g.tl)){const u=T?T.shape:draw(),x={...TEETH,...p.g},y={...TEETH,...q.g};for(const k in TEETH)r.g[k]=+lerp(x[k],y[k],u).toFixed(4);r.g.tn=Math.round(r.g.tn)}
    for(const k in D){const x=p.g[k]===undefined?D[k]:p.g[k],y=q.g[k]===undefined?D[k]:q.g[k];r.g[k]=EITHER[k]?(x===y?x:(T?T.shape<.5:Math.random()<.5)?x:y):+lerp(x,y,n()).toFixed(4)}
    if(p.c&&q.c){const S=lerp(p.S,q.S,t),c=r.g.c={},sar=!!SAR[sp],len={H:1,L:1,W:1,view:1},x=p.c,y=q.c,kx=sar?p.S/S:1,ky=sar?q.S/S:1;r.o.S=+S.toFixed(4);
      for(const k in{...x,...y}){const i=x[k],j=y[k];if(typeof i==='number'&&typeof j==='number')c[k]=+(len[k]?lerp(i*kx,j*ky,n()):lerp(i,j,n())).toFixed(4);else if(Array.isArray(i)&&Array.isArray(j))c[k]=i.map((v,m)=>+lerp(v,j[m],t).toFixed(3));else if(typeof i==='string'&&i[0]==='#'&&j)c[k]=mixc(i,j,t)}
      if(c.mar){c.mar=Math.round(c.mar);c.inn=Math.round(c.inn);c.tip=Math.round(c.tip);c.n=Math.round(c.n)}
      if(sar){const T=c.tab={};T.r=tab(v=>lerp(x.r(v)*kx,y.r(v)*ky,t));T.hood=tab(v=>lerp(x.hood(v),y.hood(v),t));T.cross=tab(v=>lerp(x.cross(v),y.cross(v),t));T.p0=tab(v=>lerp(x.pitch(0)(v),y.pitch(0)(v),t));T.p1=tab(v=>lerp(x.pitch(1)(v)-x.pitch(0)(v),y.pitch(1)(v)-y.pitch(0)(v),t));
        if(x.pool&&y.pool)c.pool=x.pool;else if((x.pool&&t<.5)||(y.pool&&t>.5))c.pool=.45;const hy=v=>({flava:20,leucophylla:20,purpurea:6})[v],hr=v=>({flava:37,leucophylla:36,purpurea:17})[v];r.g.cy=+lerp(hy(p.sp),hy(q.sp),t).toFixed(1);r.g.rad=+lerp(hr(p.sp),hr(q.sp),t).toFixed(1)}}
    else r.o.S=+(lerp(p.S,q.S,T?T.big:draw())*(1+.05*nz())).toFixed(4);
    if(A.fw)r.g.fw={pm:A.fw.pm,sm:A.fw.sm,um:A.fw.um,st:A.fw.st,H:+lerp(A.fw.H,B.fw.H,t).toFixed(1),pl:+lerp(A.fw.pl,B.fw.pl,t).toFixed(2)};
  }
  /* colours and markings, one draw for the body, one for the reds, one for the pattern */
  const p=gm(A),q=gm(B),tc=r.t.body=T?T.body:draw();let tr=r.t.red=T?T.red:draw(),tp=T?T.mark:draw();if(A.af===2&&B.af<2)tr=1;if(B.af===2&&A.af<2)tr=0;
  for(const role in SFC[sp]){
    let k=SFC[sp][role];if(A.fw&&role==='petal')k=A.fw.pm;if(A.fw&&role==='sepal')k=A.fw.sm;const x=p.sf[role]||A.sf[role],y=q.sf[role]||B.sf[role]||x,m=r.mat[k]={},j=.05*nz();
    for(const c of['cA','cB','iA','iB','cW','iW'])if(x[c]||y[c])m[c]=mixc(x[c]||y[c],y[c]||x[c],tc+j);
    const rr=role==='rim'||role==='petal'||role==='low'?clamp(tr+.2*nz()):tr;for(const c of['cR','iR'])if(x[c]||y[c])m[c]=mixc(x[c]||y[c],y[c]||x[c],rr);
    m.flush=+Math.max(0,lerp(x.flush||0,y.flush||0,rr)+.03*nz()).toFixed(3);m.rough=+lerp(x.rough||.4,y.rough||.4,tc).toFixed(3);if(x.coat||y.coat)m.coat=+lerp(x.coat||0,y.coat||0,clamp(tc)).toFixed(2);
    m.o=blendPaint(x.o,y.o,tp);if(x.i||y.i)m.i=blendPaint(x.i||y.i,y.i||x.i,tp);
    m.cA=tweak(m.cA,.012*nz(),.03*nz(),.015*nz());m.cR=tweak(m.cR,.008*nz(),.04*nz(),.02*nz());
    if(r.af===2&&role!=='petal'&&role!=='sepal'){m.cR=mixc(m.cB,m.cA,.45);if(m.iA)m.iR=mixc(m.iB,m.iA,.5);m.flush=0}
  }
  if(r.af===2&&r.g.fw)Object.assign(r.g.fw,GREENFL);
  /* how it grows */
  const s=A.s,u=B.s,t=.5,arr=k=>s[k].map((v,i)=>+lerp(v,u[k][i],t).toFixed(2));for(const k of['light','temp','rh','moist','tds'])r.o[k]=arr(k);
  for(const k of['leaf','mature','life','cap','digest'])r.o[k]=+lerp(s[k],u[k],t).toFixed(1);if(s.pit)r.o.pit=s.pit;r.o.max=Math.round(lerp(s.max,u.max,t));r.o.low=+lerp(s.low,u.low,r.g.cy?clamp(r.t.shape):t).toFixed(2);
  r.o.years=+(lerp(s.years,u.years,t)*.72).toFixed(2);r.price=Math.round(lerp(s.price,u.price,t)*1.35+6);r.hard=Math.max(1,Math.floor(lerp(s.hard,u.hard,t)));
  likeGrex(r,grexOf(a,b));
  if(!T&&Math.random()<.11){const z=pick(SPORT);if(!(r.af===2&&z===SPORT[0])){r.star=z[0];z[1](r);r.price=Math.round(r.price*1.7)}}
  const sa=A.s.short,sb=B.s.short,gx=grexOf(a,b),ta=tspOf(a);r.sci=(gx?GREX[gx].sci:ta!==tspOf(b)?(GENUS[sp]||SPECIES[sp].sci.split(' ')[0])+' hybrid':FORMS[a]&&FORMS[a].tsp?FORMS[a].sci:ta==='ventricosa'?'Nepenthes ventricosa':ta==='nalata'?'Nepenthes alata':SPECIES[sp].sci.replace(/ (var\.|subsp\.).*/,''))+', '+(a===b?sa+' selfed':sa+' × '+sb);if(gx){r.grex=gx;r.price=Math.round(r.price*1.4)}
  if(s.dorm!==undefined&&u.dorm!==undefined)r.o.dorm=s.dorm===u.dorm?s.dorm:null;if(gx&&GREX[gx].st)r.o.flower={...s.flower,self:'none'};r.look=traits(r,A,B);r.short=T?'Design':'Seedling';if(T)r.plan=1;delete r.t;return r;
}
function traits(r,A,B){
  const n=P=>P.f?P.s.short:'the '+P.s.short,L=[],like=(t,what)=>{if(A.id===B.id)return;if(t<.27)L.push(what+' after '+n(A));else if(t>.73)L.push(what+' after '+n(B))};
  if(r.star)L.push(r.star);if(r.af===2)L.push('No red pigment at all');like(r.t.shape,'Shape');if(r.af!==2)like(r.t.red,'Reds');like(r.t.body,'Body colour');
  const g=r.g;if(r.sp==='ventrata'){if(g.per>1.12)L.push('A wide rim');if(g.flute)L.push('Ridged rim');if(g.wing)L.push('Fringed wings');if(g.waist<.585)L.push('Narrow waist')}if(r.sp==='dionaea'){if(g.trap>1.12)L.push('Big traps');if(g.tl&&g.tl<.2)L.push('Short teeth');if(g.bow>.12)L.push('Curved traps')}if(g.pil)L.push('Hairy inside');
  if(!L.length)L.push('Halfway between its parents');return L.slice(0,3).map((x,i)=>i?x[0].toLowerCase()+x.slice(1):x).join(', ')+'.';
}
/* turn a saved record into something the game can grow */
function hydrate(id,r){
  const f=FORMS[id]={...r,id,seed:0,x:1,g:{...r.g}};if(f.g.c){f.g.c={...f.g.c};const T=f.g.c.tab;if(T){const[a,b]=[untab(T.p0),untab(T.p1)];Object.assign(f.g.c,{r:untab(T.r),hood:untab(T.hood),cross:untab(T.cross),pitch:q=>t=>a(t)+q*b(t)});for(const k of['mt','ml'])f.g.c[k]=SAR[f.sp][k]}}
  /* a mutant is drawn with the same curves as the plant it was */
  if(r.mut){const o=FORMS[r.mut];if(o&&o.sp===f.sp){for(const k in o.g)if(typeof o.g[k]==='function'&&!(k in f.g))f.g[k]=o.g[k];if(o.g.c&&f.g.c)for(const k in o.g.c)if(typeof o.g.c[k]==='function'&&!(k in f.g.c))f.g.c[k]=o.g.c[k]}}
  const nm=k=>FORMS[k]?FORMS[k].spec?FORMS[k].spec.short:FORMS[k].short:SPECIES[k]?SPECIES[k].short:'unknown';
  f.spec=Object.assign(Object.create(SPECIES[f.sp]),{sci:r.sci,from:r.mut?'A mutation that turned up in a greenhouse':'Raised in your own greenhouse. Mother: '+nm(r.ma)+'. Father: '+nm(r.pa),price:r.price,hard:r.hard,look:r.look,note:'Nobody else has this plant. Cuttings and divisions are exact copies. Its seedlings won’t be.'},r.o);
  Object.defineProperty(f.spec,'short',{get:()=>W.hyb[id]?W.hyb[id].short:r.short,enumerable:true});Object.defineProperty(f.spec,'n',{get:()=>f.spec.short});return f;
}
function addHyb(r){const id='x'+W.id++;W.hyb[id]=r;hydrate(id,r);return id}
function dropHyb(id){delete W.hyb[id];delete FORMS[id]}
function loadHyb(){for(const k in FORMS)if(FORMS[k].x)delete FORMS[k];for(const k in W.hyb)hydrate(k,likeGrex(W.hyb[k],W.hyb[k].grex))}
const kindOf=p=>p.f||p.sp;
/* ---------- mutations: now and then a growing plant changes by itself. Growers call it a sport. Nobody is told: the plant keeps its
   name, and you find out by looking. It becomes a kind of its own, so cuttings, seed and saves carry the change on ---------- */
const rootOf=k=>FORMS[k]&&FORMS[k].mut||k,trueF=p=>{const k=p.f&&rootOf(p.f);return k&&FORMS[k]&&FORMS[k].sp===p.sp?k:undefined};
const Mut={
  body(r,f){for(const k in r.mat)if(!/^(pt|sep|umb)/.test(k))f(r.mat[k],k)},
  to(r,a,ka,b,kb,c,kc,fl){this.body(r,m=>{m.cA=mixc(m.cA,a,ka);m.cB=mixc(m.cB,b,kb);if(m.iA)m.iA=mixc(m.iA,a,ka);if(m.iB)m.iB=mixc(m.iB,b,kb);if(c){m.cR=mixc(m.cR,c,kc);if(m.iR)m.iR=mixc(m.iR,c,kc)}if(fl!==undefined)m.flush=clamp((m.flush||0)+fl,0,.7)})},
  /* how often, what changed, and how. The last one is the kind of plant it can happen to, if not all */
  L:[
   [3,'much darker than it was',(r,M)=>M.body(r,m=>{m.cA=tweak(m.cA,0,.02,-.10);m.cB=tweak(m.cB,0,.02,-.10);m.cR=tweak(m.cR,0,.05,-.10);m.flush=Math.min(.65,(m.flush||0)+.30)}),r=>r.af!==2],
   [3,'colours much stronger than before',(r,M)=>M.body(r,m=>{m.cA=tweak(m.cA,0,.22,0);m.cB=tweak(m.cB,0,.16,0);m.cR=tweak(m.cR,0,.28,.03)})],
   [2,'pale and soft in colour',(r,M)=>M.body(r,m=>{m.cA=tweak(m.cA,0,-.08,.16);m.cB=tweak(m.cB,0,-.07,.16);m.cR=tweak(m.cR,.01,-.06,.15);m.flush=(m.flush||0)*.4})],
   [2,'turned golden',(r,M)=>M.to(r,'#f4cf3c',.66,'#cf9a1c',.62,'#e08a22',.72,-.12)],
   [2,'flushed pink',(r,M)=>M.to(r,'#f2a0ac',.42,'#d4708a',.36,'#d82462',.5,.14),r=>r.af!==2],
   [1,'nearly black',(r,M)=>M.to(r,'#3a1820',.66,'#241016',.66,'#1c0a10',.6,.2),r=>r.af!==2],
   [1,'almost white, very little green left',(r,M)=>M.to(r,'#f6f3de',.66,'#dfe3c0',.6)],
   [2,'no red pigment at all',(r,M)=>{r.af=2;M.body(r,m=>{m.cR=mixc(m.cB,m.cA,.45);if(m.iA)m.iR=mixc(m.iB||m.iA,m.iA,.5);m.flush=0})},r=>r.af!==2],
   [3,'new leaves come out much bigger',r=>{r.o.S*=1.32;r.g.view=(r.g.view||1)*1.2}],
   [2,'a dwarf, every new leaf stays small',r=>{r.o.S*=.68}],
   [3,'a rim far wider than normal',r=>{r.g.per*=1.55},r=>r.sp==='ventrata'&&r.g.per<1.4],
   [2,'short, round pitchers',r=>{r.g.h*=.78;r.g.rb*=1.22;r.g.waist=Math.min(.9,r.g.waist*1.18)},r=>r.sp==='ventrata'],
   [2,'long, thin pitchers',r=>{r.g.h*=1.3;r.g.rb*=.84},r=>r.sp==='ventrata'],
   [3,'hardly any teeth',r=>{r.g={...TEETH,...r.g,tl:.07,tw:.034}},r=>r.sp==='dionaea'],
   [2,'teeth packed close together',r=>{r.g={...TEETH,...r.g,tn:32}},r=>r.sp==='dionaea'],
   [3,'huge traps',r=>{r.g.trap*=1.34},r=>r.sp==='dionaea'],
   [3,'an oversized nectar spoon',r=>{r.g.spoon*=2.6},r=>r.sp==='heliamphora'],
   [3,'very broad leaves',r=>{r.g.lw*=1.7},r=>r.g.lw>0&&r.sp!=='ventrata']],
  /* an exact copy of a kind, as a record that can be changed, saved and crossed */
  copy(k){const P=phen(k),s=P.s,r=cross(k,k,{shape:.5,big:.5,body:.5,red:.5,mark:.5}),own={};
    if(P.f){for(const q of Object.keys(s))if(!/^(short|n|sci|from|price|hard|look|note)$/.test(q)&&typeof s[q]!=='function')own[q]=s[q];for(const q in P.f.g)if(q!=='c'&&q!=='fw'&&!(q in r.g)&&typeof P.f.g[q]!=='function')r.g[q]=P.f.g[q];if(P.f.mat)for(const q in P.f.mat)if(!r.mat[q])r.mat[q]={...P.f.mat[q]}}
    for(const role in SFC[P.sp]){let q=SFC[P.sp][role];if(P.fw&&role==='petal')q=P.fw.pm;if(P.fw&&role==='sepal')q=P.fw.sm;const a=P.sf[role],m=r.mat[q]={};for(const c of['cA','cB','iA','iB','cW','iW','cR','iR','flush','rough','coat','o','i'])if(a[c]!==undefined)m[c]=a[c]}
    r.o=JSON.parse(JSON.stringify({...r.o,...own,years:s.years,S:P.S}));r.g=JSON.parse(JSON.stringify(r.g));r.af=P.af;r.sci=s.sci;r.short=s.short;r.hard=s.hard;r.price=s.price;r.tsp=tspOf(k);r.mut=rootOf(k);if(P.f&&P.f.grex)r.grex=P.f.grex;r.lk=1;delete r.plan;delete r.star;r.was=(P.f&&P.f.was)||[];return r},
  can(p){return p.stage==='plant'&&p.h>.5&&p.size>.25&&!p.pick&&!p.glass&&!p.box&&p.id!==Cam.plant&&!(p.f&&(!FORMS[p.f]||FORMS[p.f].magic||RARE.includes(rootOf(p.f))||COLLECT.includes(rootOf(p.f))))},
  turn(p,i){const r=this.copy(kindOf(p)),L=this.L.filter(x=>(!x[3]||x[3](r))&&!r.was.includes(x[1]));if(!L.length)return null;
    let z=i===undefined?null:this.L[i];if(!z){let n=Math.random()*L.reduce((a,x)=>a+x[0],0);z=L.find(x=>(n-=x[0])<0)||L[0]}z[2](r,this);r.was=[...r.was,z[1]].slice(-3);r.look='It has mutated: '+r.was.join(', ')+'.';r.price=Math.round(r.price*1.4+10);r.named=1;
    p.f=addHyb(r);W.known[p.f]=1;const v=Views.map.get(p.id);if(v){v.dispose();Views.map.delete(p.id)}return z[1]},
  /* once a game day: with ten plants about one change in a year and a half, and never two within a season. Days are long in Real life mode, so the odds are better there */
  day(){if(W.t<(W.mutT||0)||typeof FP!=='undefined'&&FP.carry||typeof Online!=='undefined'&&Online.visiting)return;const L=W.plants.filter(p=>this.can(p));if(!L.length||Math.random()>1-Math.pow(1-(W.real?1/250:1/5000),L.length))return;W.mutT=W.t+(W.real?10:90);this.turn(pick(L))}
};
const NAME1=['Copper','Midnight','Velvet','Thunder','Honey','Ember','Glass','Crimson','Savanna','Moss','Lantern','Paper','Storm','Coral','Plum','Tiger','Foxfire','Marsh','Rust','Opal','Cinder','Wild','Sunday','Quiet'],
NAME2={pit:['Kettle','Goblet','Trumpet','Flask','Lantern','Chalice','Jug','Bell','Vase','Well'],snap:['Jaw','Grin','Bite','Clam','Fang','Lash','Snare','Wink'],sticky:['Dew','Spark','Glaze','Comb','Lure','Star','Ribbon'],suction:['Rabbit','Moth','Cloud','Veil']};
const suggest=sp=>pick(NAME1)+' '+pick(NAME2[SPECIES[sp].trap]);
const COMMON={ventrata:'a tropical pitcher plant',dionaea:'a flytrap',capensis:'a sundew',spatulata:'a sundew',ping:'a butterwort',flava:'a trumpet pitcher',leucophylla:'a trumpet pitcher',purpurea:'a trumpet pitcher',darlingtonia:'a cobra lily',cephalotus:'an Albany pitcher',heliamphora:'a sun pitcher',utricularia:'a bladderwort',aldrovanda:'a waterwheel plant',genlisea:'a corkscrew plant',triantha:'a false asphodel',byblis:'a rainbow plant',drosophyllum:'a dewy pine',roridula:'a bug bush'};
