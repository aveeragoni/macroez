'use strict';
/* Bogkeeper: making plants your own. Pot colours, what goes on top of the soil, label colours, and the plant designer. */
const POTC={'':{n:'Black plastic'},green:{n:'Green plastic',c:0x2e4a2a,r:.5},terra:{n:'Terracotta',c:0xa85a36,r:.92,note:'Unglazed clay. The walls wick water out, so it dries much faster, and new clay can give up minerals into the soil. Many growers keep carnivorous plants out of it.'},
  blue:{n:'Blue glaze',c:0x1f4f7a,r:.16,note:'Glazed inside and out, so it behaves like plastic.'},cream:{n:'Cream glaze',c:0xe3d8bf,r:.18,note:'Glazed inside and out, so it behaves like plastic.'},red:{n:'Red glaze',c:0x7e1a28,r:.16,note:'Glazed inside and out, so it behaves like plastic.'},slate:{n:'Slate glaze',c:0x464d52,r:.2,note:'Glazed inside and out, so it behaves like plastic.'}};
const BASKC={'':{n:'Clay-coloured plastic'},black:{n:'Black plastic',c:0x1d1f1e,r:.5},green:{n:'Green plastic',c:0x2e4a2a,r:.5},white:{n:'White plastic',c:0xe9e9e2,r:.45}};
const DRESS={moss:{n:'Live sphagnum',c:'moss',tint:[.55,1.0,.34],note:'Living moss on top keeps the surface damp a little longer, and it goes pale when the pot is drying out.'},
  sand:{n:'White sand',c:'grit',tint:[1.5,1.46,1.34],note:'Washed silica sand. Only for looks.'},pebble:{n:'Pebbles',c:'grit',tint:[.85,.84,.82],peb:1,note:'Washed quartz pebbles, for looks. Never use limestone chippings: they make the soil alkaline.'}};
const TAGC={'':{n:'White',c:'#f4f3ec'},yellow:{n:'Yellow',c:'#f1d25a'},pink:{n:'Pink',c:'#f2a9bb'},green:{n:'Green',c:'#a6d384'},blue:{n:'Blue',c:'#97c5ea'}};
function potMat(p){const L=p.pot==='b20'?BASKC:POTC,o=L[p.pc];if(!p.pc||!o||!o.c)return SH.plast[p.pot];const k=p.pot+p.pc,C=SH.pc=SH.pc||{};
  return C[k]||(C[k]=new THREE.MeshStandardMaterial({color:o.c,roughness:o.r,side:THREE.DoubleSide,envMapIntensity:o.r<.3?1.1:.7}))}
function tagSide(k){const o=TAGC[k];if(!k||!o)return SH.tagM||(SH.tagM=new THREE.MeshStandardMaterial({color:0xf4f3ec,roughness:.4}));const C=SH.pc=SH.pc||{};return C['t'+k]||(C['t'+k]=new THREE.MeshStandardMaterial({color:o.c,roughness:.4}))}
function pebbles(r,y0,s){
  const R=rng(s+11),n=Math.round(r*r*4.2),G=SH.pebG||(SH.pebG=new THREE.IcosahedronGeometry(1,2)),M=SH.pebM||(SH.pebM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5,envMapIntensity:.8})),im=new THREE.InstancedMesh(G,M,n),q=new THREE.Object3D(),c=new THREE.Color();
  for(let i=0;i<n;i++){const a=R()*TAU,d=Math.sqrt(R())*r*.9,x=Math.cos(a)*d,z=Math.sin(a)*d,k=R.r(.14,.30);q.position.set(x,y0+soilY(x,z,s)+k*.3,z);q.rotation.set(R()*6,R()*6,R()*6);q.scale.set(k*R.r(1,1.5),k*.62,k*R.r(.8,1.2));q.updateMatrix();im.setMatrixAt(i,q.matrix);c.setHSL(R.r(.06,.12),R.r(.05,.18),R.r(.62,.86));im.setColorAt(i,c)}
  im.castShadow=im.receiveShadow=true;return im;
}
/* ---------- a planned cross ---------- */
const SARR=['flava','leucophylla','purpurea'];
const Design={sp:'dionaea',a:null,b:null,T:{shape:.5,body:.5,red:.5,mark:.5,big:.5},n:0,id:null,
  name(k){return SP(kind(k)).short},
  kinds(sp){return[sp,...Object.keys(FORMS).filter(k=>FORMS[k].sp===sp&&(!FORMS[k].x||W.hyb[k]&&W.hyb[k].named))]},
  mates(sp){return SARR.includes(sp)?SARR.flatMap(s=>this.kinds(s)):this.kinds(sp)},
  fix(){const A=this.kinds(this.sp);if(!A.includes(this.a))this.a=A[1]||A[0];const B=this.mates(this.sp);if(!B.includes(this.b))this.b=B.find(k=>k!==this.a&&kind(k).sp===this.sp)||B[0]},
  word(k){const t=this.T[k];return t<.15?'Like the mother':t>.85?'Like the father':t<.4?'Nearer the mother':t>.6?'Nearer the father':'Halfway'},
  price(){const a=SP(kind(this.a)).price||20,b=SP(kind(this.b)).price||20;return Math.max(45,Math.round((a+b)*.9/5)*5)},
  preview(){const old=this.id;if(old){delete FORMS[old];delete Photo.C[old]}const id=this.id='xd'+(++this.n),r=cross(this.a,this.b,this.T);r.short='Your design';hydrate(id,r);
    const i=$('dimg'),l=$('dlook');if(l)l.textContent=r.look;if(i){i.removeAttribute('src');i.classList.add('wait')}Photo.get(id,u=>{const e=$('dimg');if(e&&this.id===id&&u){e.src=u;e.classList.remove('wait')}})},
  later(){clearTimeout(this.tt);this.tt=setTimeout(()=>this.preview(),380)}
};
SHEETS.design=function(){
  const D=Design;D.fix();const opt=(L,v)=>L.map(k=>`<option value="${k}"${k===v?' selected':''}>${esc(D.name(k))}${kind(k).sp!==D.sp?' ('+SPECIES[kind(k).sp].short+')':''}</option>`).join('');
  const SL=[['shape','Shape'],['body','Body colour'],['red','Reds'],['mark','Markings'],['big','Size']];setTimeout(()=>D.preview(),0);
  return['Plant designer',`<p>Pick two parents, then where each trait falls between them. A breeder gets the same thing by raising hundreds of seedlings and keeping the one they want, so nothing here goes past what the parents already have.</p>
<div class="seg">${Object.keys(SPECIES).filter(s=>D.kinds(s).length>1).map(s=>`<button data-a="dsp" data-v="${s}" aria-pressed="${D.sp===s}">${SPECIES[s].short}</button>`).join('')}</div>
<div class="dz"><div><label class="pk"><span>Mother</span><select data-dsel="a">${opt(D.kinds(D.sp),D.a)}</select></label><label class="pk"><span>Father</span><select data-dsel="b">${opt(D.mates(D.sp),D.b)}</select></label>
${SL.map(([k,n])=>`<label class="sl"><span>${n}</span><output id="dz-${k}">${D.word(k)}</output><input type="range" min="0" max="100" value="${Math.round(D.T[k]*100)}" data-dz="${k}"><small class="ends"><i>${esc(D.name(D.a))}</i><i>${esc(D.name(D.b))}</i></small></label>`).join('')}</div>
<figure><img id="dimg" class="wait" alt="How your design will look"><figcaption id="dlook"></figcaption></figure></div>
<div class="bt"><button class="go" data-a="dmake">${W.sandbox?'Grow it':'Have it grown for $'+D.price()}</button></div><p class="fx">It comes as a young plant in its own pot, with a name you can change from its tag.</p>`]};
SHEETS.deco=function(){
  const p=Play.plant();if(!p)return['Pot and label','<p>Look at a plant first.</p>'];const L=p.pot==='b20'?BASKC:POTC,pc=L[p.pc]?p.pc:'',dr=DRESS[p.dress]?p.dress:'',tc=TAGC[p.tagc]?p.tagc:'';
  const b=(k,v,n,on,x='')=>`<button data-a="deco" data-v="${k}:${v}" aria-pressed="${on}"${x}>${n}</button>`;
  return['Pot and label',`<p><b>${esc(pname(p))}</b>, in a ${POTS[p.pot].n}. Changes are free.</p><h3>${p.pot==='b20'?'Basket':'Pot'}</h3><div class="seg">${Object.entries(L).map(([k,o])=>b('pc',k,`<i class="sw" style="background:#${new THREE.Color(o.c||(p.pot==='b20'?0xc8683f:0x1d1f1e)).getHexString()}"></i>`+o.n,pc===k)).join('')}</div>${L[pc].note?`<p class="fx">${L[pc].note}</p>`:''}
<h3>On top of the soil</h3><div class="seg">${b('dress','','Bare soil',!dr)}${Object.entries(DRESS).map(([k,o])=>b('dress',k,o.n,dr===k)).join('')}</div>${dr?`<p class="fx">${DRESS[dr].note}</p>`:''}
<h3>Label</h3><div class="seg">${Object.entries(TAGC).map(([k,o])=>b('tagc',k,`<i class="sw" style="background:${o.c}"></i>`+o.n,tc===k)).join('')}</div><div class="bt"><button class="go" data-a="close">Done</button></div>`]};
Object.assign(UI.A,{
  deco(v){const[k,x]=v.split(':'),p=Play.plant();if(!p)return;if(x)p[k]=x;else delete p[k];Snd.soil();UI.sheet('deco')},
  dsp(v){Design.sp=v;Design.a=Design.b=null;UI.sheet('design')},
  dmake(){const D=Design;D.fix();if(grexOf(D.a,D.b))return UI.say(GREX[grexOf(D.a,D.b)].sci+' can only be made by crossing real plants: pollinate one with the other.','warn');const r=cross(D.a,D.b,D.T),cost=W.sandbox?0:D.price();if(W.money<cost)return UI.say('You need $'+cost+'.');
    r.short=suggest(r.sp);r.named=1;r.plan=1;r.price=cost;const id=addHyb(r);W.known[id]=1;const p=buy(id);if(typeof p==='string'){dropHyb(id);return UI.say(p)}
    const sell=Math.round(lerp(SP(kind(D.a)).price||20,SP(kind(D.b)).price||20,.5)*1.15);r.price=sell;FORMS[id].spec.price=sell;if(W.sandbox){p.size=.95;p.shock=0}else p.size=.32;
    Snd.coin();UI.sheet(null);Views.sync(0,Play.T);Cam.focus(p);UI.say('Your design, ‘'+r.short+'’, is in the greenhouse. Give it a better name from its tag.')}
});
document.addEventListener('input',e=>{const b=e.target;if(b.dataset&&b.dataset.dz){Design.T[b.dataset.dz]=+b.value/100;const o=$('dz-'+b.dataset.dz);if(o)o.textContent=Design.word(b.dataset.dz);Design.later()}});
document.addEventListener('change',e=>{const b=e.target;if(b.dataset&&b.dataset.dsel){Design[b.dataset.dsel]=b.value;UI.sheet('design')}});
