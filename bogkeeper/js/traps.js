'use strict';
/* Bogkeeper: a hitbox for every flytrap trap, so insects never pass through the leaves.
   Each half of the trap is sampled from the same curve that draws it. An insect is a cloud of points taken from its own body, legs and wings.
   Any point behind a leaf pushes the whole insect back along that leaf's surface direction, again and again, until nothing pokes through.
   "Trap space" is x along the midrib, y up out of the trap, z sideways. */
const Traps={
  N:[13,10],clouds:{},from:new WeakMap(),
  /* points on both halves of the trap with the direction that faces the inside */
  skin(h){
    if(h.skin)return h.skin;const[nu,nv]=this.N,S=[[],[]],e=.012;
    for(let k=0;k<2;k++){const sd=k?1:-1;
      for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const u=.015+.97*i/(nu-1),v=j/(nv-1),f=(a,b)=>{const p=h.lobe(a,b,sd);return[p.x,p.y,p.z]},p=f(u,v),
        tu=vsub(f(u+e,v),f(u-e,v)),tv=vsub(f(u,Math.min(1,v+e)),f(u,Math.max(0,v-e)));let n=vnorm(vcross(tu,tv));if(n[2]*sd>0)n=vscale(n,-1);else if(Math.abs(n[2])<.02&&n[1]<0)n=vscale(n,-1);
        S[k].push({p,n,t:vnorm(tv),top:j===nv-1,u,v})}}
    return h.skin=S;
  },
  near(h,k,x,y,z){let b=null,bd=1e9;for(const s of this.skin(h)[k]){const a=x-s.p[0],c=y-s.p[1],d=z-s.p[2],q=a*a+c*c+d*d;if(q<bd){bd=q;b=s}}return[b,Math.sqrt(bd)]},
  /* an insect's outline in its own space: x forward, y up from its feet. l marks legs and wings, which fold when the trap presses on them */
  cloud(k){
    if(this.clouds[k])return this.clouds[k];const d=BUG.build(k),C=[],add=(g,n,l)=>{const a=g.attributes.position,c=a.count,st=Math.max(1,Math.floor(c/n));for(let i=0;i<c;i+=st)C.push([a.getX(i),a.getY(i)+d.h,a.getZ(i),l]);
      for(const[ax,s]of[[0,1],[0,-1],[1,1],[2,1],[2,-1]]){let m=0,b=-1e9;for(let i=0;i<c;i++){const q=s*(ax===0?a.getX(i):ax===1?a.getY(i):a.getZ(i));if(q>b){b=q;m=i}}C.push([a.getX(m),a.getY(m)+d.h,a.getZ(m),l])}};
    add(d.body,36,0);if(d.legs)for(const l of d.legs)add(l,12,1);if(d.wing)for(const s of[-1,1])C.push([-.70,d.h+.20,s*.26,1],[-.35,d.h+.22,s*.26,1]);return this.clouds[k]=C;
  },
  /* moves pos (trap space) until the insect is clear of both halves. Returns how far the worst point still sticks through */
  clear(h,k,pos,Q,len,fold,flat){
    const C=this.cloud(k),V=this.V||(this.V=new THREE.Vector3()),pts=C.map(c=>{V.set(c[0]*len,c[1]*len,c[2]*len*(c[3]?fold:flat)).applyQuaternion(Q);return[V.x,V.y,V.z]}),gap=h.L*.006;let worst=0;
    for(let it=0;it<14;it++){worst=0;const w=[null,null],wp=[0,0];
      for(const c of pts){const x=c[0]+pos.x,y=c[1]+pos.y,z=c[2]+pos.z;
        for(let s=0;s<2;s++){const[b]=this.near(h,s,x,y,z),a=[x-b.p[0],y-b.p[1],z-b.p[2]];if(b.top&&vdot(a,b.t)>0)continue;const pen=gap-vdot(a,b.n);if(pen>wp[s]&&pen<h.L*.6){wp[s]=pen;w[s]=b}}}
      worst=Math.max(wp[0],wp[1]);if(worst<h.L*.004)break;
      for(let s=0;s<2;s++)if(w[s]){const n=w[s].n,m=wp[s]*(w[0]&&w[1]?.55:1);pos.x+=n[0]*m;pos.y+=n[1]*m;pos.z+=n[2]*m}}
    return worst;
  },
  basis(h){const K=h.K;return new THREE.Matrix4().makeBasis(new THREE.Vector3(...K.T),new THREE.Vector3(...K.N),new THREE.Vector3(...K.B)).setPosition(K.x,K.y,K.z)},
  /* an insect caught in the trap. It settles to the bottom, and the closing leaves push it to the middle */
  hold(b,q,h,cl,i,dt){
    const f=this.from.get(q),u=b.u,len=PREY[q.k].len*(q.husk?.86:1),tx=h.L*(.5+[0,.16,-.16][i%3]);
    if(!u.tp){u.tp=f?f.p.clone():new THREE.Vector3(tx,h.L*.16,0);u.tq=f?f.q.clone():new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.sin(q.a||0)*.28)}
    const Q1=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.sin(q.a||0)*.28*(1-clamp(cl))),k=1-Math.exp(-dt*(6+14*clamp(cl)));
    u.tq.slerp(Q1,k);u.tp.x+=(tx-u.tp.x)*k*.5;u.tp.y+=(0-u.tp.y)*k;u.tp.z+=(0-u.tp.z)*k;
    let fold=lerp(1,.34,smooth(.05,.9,cl)),flat=1,s=1,w=0;for(let t=0;t<9;t++){const P=u.tp.clone();w=this.clear(h,q.k,P,u.tq,len*s,fold,flat);if(w<h.L*.012||t===8){u.tp.copy(P);break}if(flat>.72)flat-=.1;else s*=.9;fold*=.86}
    const M=this.basis(h);b.position.copy(u.tp).applyMatrix4(M);b.quaternion.setFromRotationMatrix(M).multiply(u.tq);b.scale.setScalar(len*s);
    u.i.scale.z=flat;for(const m of u.legs)m.scale.z=fold/flat;for(const[p]of u.wings)p.scale.z=fold/flat;u.left=w/h.L;
  },
  /* world <-> trap space for one organ */
  mat(ov){ov.in.updateWorldMatrix(true,false);return ov.in.matrixWorld.clone().multiply(this.basis(ov.anch.hit))},
  /* a visitor standing on the inside of the right-hand leaf. v runs from 1 at the rim to 0 at the midrib */
  stand(b,ov,v,dt){
    const h=ov.anch.hit,u=.5+.08*Math.sin(b.s*3),e=.04,P=x=>{const p=h.lobe(u,x,1);return[p.x,p.y,p.z]},p=P(v),[s]=this.near(h,1,...p),fw=vnorm(vsub(P(Math.max(0,v-e)),P(v+e))),n=s.n,sd=vnorm(vcross(fw,n)),
      Q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...fw),new THREE.Vector3(...vcross(sd,fw)),new THREE.Vector3(...sd))),len=PREY[b.k].len,pos=new THREE.Vector3(...vadd(p,n,h.L*.008));
    this.clear(h,b.k,pos,Q,len,.8,1);const M=this.mat(ov),k=1-Math.exp(-dt*9);if(!b.tp){const I=M.clone().invert();b.tp=b.g.position.clone().applyMatrix4(I);b.tq=new THREE.Quaternion().setFromRotationMatrix(M).invert().multiply(b.g.quaternion)}
    b.tp.lerp(pos,k);b.tq.slerp(Q,k);b.g.position.copy(b.tp).applyMatrix4(M);b.g.quaternion.setFromRotationMatrix(M).multiply(b.tq);
  },
  /* remembers where a walking visitor was when the trap closed, so it is not moved in one jump */
  keep(b,q){if(b.tp&&q)this.from.set(q,{p:b.tp.clone(),q:b.tq.clone()})},
  /* flying insects: a ball round the body that slides along the outside (or inside) of any trap it touches */
  fly(g,k,from,skip){
    const to=g.position,r=PREY[k].len*.46*(g.scale.x/PREY[k].len),d=to.distanceTo(from);let hit=false;
    for(const v of Views.map.values()){const tr=SP(v.p).trap;if(tr!=='snap'&&tr!=='pit'||!v.g.visible)continue;if(v.center().distanceTo(to)>v.radius()*1.6+8)continue;if(tr==='pit'){if(Pits.bump(g,k,v,skip))hit=true;continue}
      for(const ov of v.org.values()){const h=ov.anch&&ov.anch.hit;if(!h)continue;const M=this.mat(ov),I=M.clone().invert(),a=from.clone().applyMatrix4(I),b=to.clone().applyMatrix4(I),m=h.L*1.1+r;
        if(Math.abs(b.x-h.L*.5)>m||Math.abs(b.y)>m||Math.abs(b.z)>m)continue;const n=clamp(Math.ceil(d/(r*.6)),1,8),st=b.clone().sub(a).multiplyScalar(1/n),c=a;let any=false;
        for(let i=0;i<n;i++){const o=c.clone();c.add(st);if(c.x>0&&c.x<h.L){const D=Math.hypot(c.y,c.z);if(D<r){const e=Math.hypot(o.y,o.z),y=e>.01?o.y/e:1,z=e>.01?o.z/e:0;c.y=y*r;c.z=z*r;any=true}}for(let s=0;s<2;s++)for(let j=0;j<2;j++){const[q,D]=this.near(h,s,c.x,c.y,c.z);if(D>r+h.L*.10)continue;const w=[c.x-q.p[0],c.y-q.p[1],c.z-q.p[2]];
            if(q.top&&vdot(w,q.t)>0){if(D<r){const N=vscale(w,1/(D||1));c.x+=N[0]*(r-D);c.y+=N[1]*(r-D);c.z+=N[2]*(r-D);any=true}continue}
            const side=vdot([o.x-q.p[0],o.y-q.p[1],o.z-q.p[2]],q.n)>=0?1:-1,pd=vdot(w,q.n)*side;if(pd<r){const z=(r-pd)*side;c.x+=q.n[0]*z;c.y+=q.n[1]*z;c.z+=q.n[2]*z;any=true}}}
        if(any){to.copy(c.applyMatrix4(M));hit=true}}}
    return hit;
  },
  /* the place above an open trap that visitors aim for first, so they come in through the top */
  above(v,ov){const h=ov.anch.hit;return new THREE.Vector3(h.L*.5,h.L*1.25,0).applyMatrix4(this.mat(ov))},
  /* a flier on its way to one trap can end up between the lobes of another, or wedged against it. If that trap is open it has simply
     flown into that one. Otherwise it backs out through the mouth and comes round again; after a few tries it picks another trap */
  detour(b,v,ov,L,dt){
    if(b.best===undefined||L<b.best-.15){b.best=L;b.bt=b.t}
    if(b.out>0){b.out-=dt;b.v.lerp(b.od,1-Math.exp(-dt*9));if(b.out<=0){b.best=undefined;b.over=0}return}
    let w=null,nr=null,nd=1e9;for(const q of v.org.values()){const h=q.anch&&q.anch.hit;if(!h)continue;const l=this.inside(q,b.g),nl=Math.hypot(l.x-h.L*.5,l.y,l.z);if(nl<nd){nd=nl;nr=[q,l]}if(q===ov)continue;if(l.x>0&&l.x<h.L&&l.y>-.08*h.L&&l.y<h.L*.5&&Math.abs(l.z)<h.L*.36){w=q;break}}
    if(w&&openTrap(b.p,w.o)){b.o=w.o;b.over=1;b.best=undefined;b.tp=null;return}
    if(!w&&b.t-b.bt<1.1)return;
    const a=Math.random()*TAU,n=w?new THREE.Vector3(0,1,0).transformDirection(this.mat(w)):b.g.position.clone().sub(v.center()).setY(0).normalize();   // out of the mouth, or away from the plant
    if(!w&&nr){const[q,l]=nr,h=q.anch.hit,o=new THREE.Vector3((l.x-h.L*.5)*.5,l.y<h.L*.3?-1.2*h.L:l.y,l.z*1.5).transformDirection(this.mat(q));n.add(o.multiplyScalar(1.2))}
    b.od=n.add(new THREE.Vector3(Math.cos(a)*.5,w?.5:.25,Math.sin(a)*.5)).setLength(15);b.out=w?.3:.5;b.tr=(b.tr||0)+1;
    if(b.tr%3===0){const O=b.p.organs.filter(o=>{const q=v.org.get(o.id);return o!==b.o&&q&&q.anch&&q.anch.hit&&openTrap(b.p,o)});if(O.length){b.o=O[Math.floor(Math.random()*O.length)];b.tp=null}}
  },
  inside(ov,g){const h=ov.anch.hit,p=g.position.clone().applyMatrix4(this.mat(ov).invert());return p}
};

/* ---------- pitchers: the same idea for a tube ----------
   Every pitcher hands over its inside as a row of circles from the pool to the mouth (anch.tube). Any part of an insect outside
   its circle pushes the whole insect back toward the middle; if it is simply too big for that spot, it is drawn a little smaller. */
const tubeOf=(P,r,q,a,b,n=16)=>Array.from({length:n},(_,i)=>{const t=lerp(a,b,i/(n-1)),f=frameAt(P,t);return{c:[f.x,f.y,f.z],r:Math.max(.01,r(t)*Math.min(1,q(t)))}});
const Pits={
  ax(T,i){const a=T[Math.max(0,i-1)].c,b=T[Math.min(T.length-1,i+1)].c;return vnorm(vsub(b,a))},
  /* the place on the tube's middle line nearest to a point: c, radius, direction, and how far past an end it lies (o: below 0 under the pool, above 0 over the mouth) */
  near(T,p){let b=null,bd=1e9;for(let i=0;i<T.length-1;i++){const A=T[i].c,B=T[i+1].c,x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2],l=x*x+y*y+z*z||1e-9,u=((p[0]-A[0])*x+(p[1]-A[1])*y+(p[2]-A[2])*z)/l,k=u<0?0:u>1?1:u,dx=p[0]-A[0]-x*k,dy=p[1]-A[1]-y*k,dz=p[2]-A[2]-z*k,d=dx*dx+dy*dy+dz*dz;if(d<bd){bd=d;b=[i,k,u,Math.sqrt(l)]}}
    const[i,k,u,l]=b,A=T[i],B=T[i+1];return{c:vmix(A.c,B.c,k),r:lerp(A.r,B.r,k),ro:A.ro===undefined?0:lerp(A.ro,B.ro,k),a:vscale(vsub(B.c,A.c),1/l),o:i===0&&u<0?u*l:i===T.length-2&&u>1?(u-1)*l:0}},
  clear(T,k,pos,Q,len,fold){
    const C=Traps.cloud(k),V=Traps.V||(Traps.V=new THREE.Vector3()),pts=C.map(c=>{V.set(c[0]*len,c[1]*len,c[2]*len*(c[3]?fold:1)).applyQuaternion(Q);return[V.x,V.y,V.z]});let worst=0;
    for(let it=0;it<12;it++){worst=0;let w=null;
      for(const c of pts){const p=[c[0]+pos.x,c[1]+pos.y,c[2]+pos.z],n=this.near(T,p),d=vsub(p,n.c),ra=vsub(d,vscale(n.a,vdot(d,n.a))),rl=Math.hypot(...ra);let pen=rl-n.r*.86,dir=vscale(ra,-1/(rl||1));
        if(n.o<0&&-n.o>pen){pen=-n.o;dir=n.a}if(pen>worst){worst=pen;w=dir}}
      if(worst<.004)break;pos.x+=w[0]*worst;pos.y+=w[1]*worst;pos.z+=w[2]*worst}
    return worst;
  },
  /* returns [size, how far the legs and wings are folded] */
  fit(T,k,pos,Q,len,fold=.6){let s=1,w=0;for(let t=0;t<14;t++){const p=pos.clone();w=this.clear(T,k,p,Q,len*s,fold);if(w<.012||t===13){pos.copy(p);break}if(fold>.3)fold*=.8;else s*=.9}return[len*s,fold]},
  size(g,[s,f]){g.scale.setScalar(s);for(const m of g.u.legs)m.scale.z=f;for(const[p]of g.u.wings)p.scale.z=f},
  /* a caught insect floating in the pool */
  float(b,q,A,i,seed,key,k){
    const u=b.u,id=key+'|'+i+'|'+Math.round(k*5)+(q.husk?'h':'');if(u.pk===id)return;u.pk=id;const T=A.tube,a=(q.a||0)+i*2.1,r=A.poolR*(.12+.3*hash1(i+seed));
    b.rotation.set(.8+i,a,1.2);const P=new THREE.Vector3(A.pool[0]+Math.cos(a)*r,A.pool[1]+.03+(i%3)*.06-k*.1,A.pool[2]+Math.sin(a)*r),s=this.fit(T,q.k,P,b.quaternion,Math.min(PREY[q.k].len,A.poolR*1.1)*(q.husk?.85:1));
    b.position.copy(P);this.size(b,s);
  },
  /* on the way down: e runs from 0 at the mouth to 1 in the pool, always inside the tube. It goes in head first and rolls; in a wide pitcher it tumbles too */
  slide(g,k,v,ov,e,spin){
    const A=ov.anch,T=A.tube;if(!T)return;let lo=0,bd=1e9;for(let i=0;i<T.length;i++){const d=Math.hypot(...vsub(T[i].c,A.pool));if(d<bd){bd=d;lo=i}}
    const last=T.length-1,N=last-lo,x=clamp(e)*(N+1),i=last-Math.min(N,Math.max(0,x-1)),j=Math.min(last-1,Math.floor(i)),c=x<1?vmix(A.trap,T[last].c,x):vmix(T[j].c,T[j+1].c,i-j),rr=lerp(T[j].r,T[j+1].r,i-j),P=new THREE.Vector3(...c),len=PREY[k].len;
    const dn=new THREE.Vector3(...vscale(vsub(T[j+1].c,T[j].c),-1)).normalize(),Q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),dn),tum=clamp(1.3-len*.75/rr)*.9;
    Q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(spin,Math.sin(spin*.7)*tum,Math.cos(spin*.9)*tum)));
    const H=v.host(ov),s=this.fit(T,k,P,Q,len,.6);H.updateWorldMatrix(true,false);g.position.copy(P).applyMatrix4(H.matrixWorld);g.quaternion.setFromRotationMatrix(H.matrixWorld).multiply(Q);this.size(g,s);
  },
  /* the outside of the pitcher: how far the wall reaches from the middle at each ring */
  wall(ov){
    const T=ov.anch.tube;if(T.ok)return T;T.ok=1;T.top=[];const m=ov.meshes.find(m=>/nepOut|cepOut|helOut|^darl$/.test(m.userData.mat))||ov.meshes[0],a=m.geometry.attributes.position,st=Math.max(1,Math.floor(a.count/1600));for(const t of T){t.ro=t.r;t.w=[]}
    for(let i=0;i<a.count;i+=st){const p=[a.getX(i),a.getY(i),a.getZ(i)];let b=0,bd=1e9;for(let j=0;j<T.length;j++){const q=T[j].c,d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<bd){bd=d;b=j}}const x=this.ax(T,b),d=vsub(p,T[b].c),h=vdot(d,x);const ra=vsub(d,vscale(x,h)),r=Math.hypot(...ra);if(b===T.length-1&&h>0){T.top.push([ra,r,h]);continue}T[b].w.push([ra,r]);if(r>T[b].ro)T[b].ro=r}
    return T;
  },
  /* an ant's way in: up the outside of the pitcher to the lip, after coming down the tendril if the pitcher hangs on one. [place, which way is out] */
  climb(ov){
    const A=ov.anch;if(A.way)return A.way;const T=this.wall(ov),n=T.length,L=[],up=.03+PREY.ant.len*.07,far=vsub(A.land,T[n-1].c),step=Math.max(.01,Math.hypot(...vsub(T[1].c,T[0].c)));
    const fl=(q,x)=>{const e=vsub(q,vscale(x,vdot(q,x)));return Math.hypot(...e)>1e-4?vnorm(e):null},reach=(i,d)=>{let r=T[i].r;for(const[ra,q]of T[i].w)if(q>r&&vdot(ra,d)>q*.93)r=q;return r},put=(i,d)=>[vadd(T[i].c,d,reach(i,d)+up),d];
    let i0=Math.max(0,n-1-Math.ceil(14/step)),side=null;
    if(A.vine){/* it steps over from the tendril where the pitcher's wall comes closest, then works its way round to the front of the lip */
      let bd=1e9,bv=A.vine.length-1;for(let i=6;i<n*.8;i++){const x=this.ax(T,i);for(let j=0;j<A.vine.length;j++){const d=fl(vsub(A.vine[j],T[i].c),x);if(!d)continue;const q=put(i,d),g=Math.hypot(...vsub(q[0],A.vine[j]));if(g<bd-.02){bd=g;i0=i;bv=j;side=d}}}
      for(let j=0;j<=bv;j++)L.push([vadd(A.vine[j],[0,.03,0]),[0,1,0]])}
    let d=null;for(let i=i0;i<n;i++){const x=this.ax(T,i),d1=fl(far,x)||[1,0,0],d0=side?fl(side,x)||d1:d1,ph=Math.atan2(vdot(vcross(d0,d1),x),vdot(d0,d1));d=side?Wither.rot(d0,x,ph*smooth(0,.9,(i-i0)/(n-1-i0))):d1;L.push(put(i,d))}
    /* the lip stands higher on one side than the other: follow the wall up past the last ring */
    const x=this.ax(T,n-1),W=T.top.filter(([ra,r])=>vdot(ra,d)>r*.9);let hm=0;for(const w of W)hm=Math.max(hm,w[2]);if(hm>.15)for(const k of[.3,.6,.9]){let r=0;for(const w of W)if(Math.abs(w[2]-k*hm)<hm*.2)r=Math.max(r,w[1]);if(r)L.push([vadd(vadd(T[n-1].c,x,k*hm),d,r+up),d])}
    L.push([vadd(A.land,[0,.04,0]),vnorm(vadd([0,1,0],vnorm(far),.6))]);return A.way=L;
  },
  /* one step along that way. Returns true at the lip */
  walk(b,v,ov,dt){
    const L=this.climb(ov),H=v.host(ov);H.updateWorldMatrix(true,false);const M=H.matrixWorld,at=i=>new THREE.Vector3(...L[i][0]).applyMatrix4(M);if(b.pi===undefined){b.pi=1;b.g.position.copy(at(0))}if(b.pi>=L.length)return true;
    if(!b.pl){b.pl=0;for(let i=1;i<L.length;i++)b.pl+=at(i).distanceTo(at(i-1))}
    let go=dt*Math.max(3,b.pl/4.5);while(go>0&&b.pi<L.length){const q=at(b.pi),d=q.distanceTo(b.g.position);if(d<=go){b.g.position.copy(q);go-=d;b.pi++}else{b.g.position.lerp(q,go/d);go=0}}
    const i=Math.min(b.pi,L.length-1),f=at(i).sub(at(i-1)),up=new THREE.Vector3(...L[i][1]).transformDirection(M);this.stance(b.g,f,up,dt*8);b.g.scale.setScalar(PREY[b.k].len*clamp(b.t*3,.05,1));return b.pi>=L.length;
  },
  stance(g,f,up,k){f.addScaledVector(up,-f.dot(up));if(f.lengthSq()<1e-8)return;f.normalize();const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f,up,f.clone().cross(up)));g.quaternion.slerp(q,Math.min(1,k))},
  /* flying insects go round a pitcher, not through it */
  bump(g,k,v,skip){
    let hit=false;const p=g.position,L=PREY[k].len*.45;for(const ov of v.org.values()){const A=ov.anch;if(!A||!A.tube||ov===skip)continue;const H=v.host(ov);H.updateWorldMatrix(true,false);const M=H.matrixWorld,q=p.clone().applyMatrix4(M.clone().invert()),T=this.wall(ov),n=this.near(T,[q.x,q.y,q.z]);if(Math.abs(n.o)>L)continue;
      const d=vsub([q.x,q.y,q.z],n.c),ra=vsub(d,vscale(n.a,vdot(d,n.a))),r=Math.hypot(...ra),R=n.ro+L;if(r<R){const u=r>1e-4?vscale(ra,(R-r)/r):[R,0,0];p.copy(q.add(new THREE.Vector3(...u)).applyMatrix4(M));hit=true}}
    return hit;
  }
};

/* ---------- pitchers against a wall ----------
   A pitcher keeps its shape. When one grows into the glass its leaf bends, and the whole pitcher moves clear of the wall and leans a little away from it. */
const Lean={
  planes(up,g=GH){const s=(g.ridge-g.eave)/(g.z1-g.z0),q=Math.hypot(1,s);if(up)return[{n:[0,1/q,-s/q],d:(g.eave-g.z0*s)/q,m:1.5}];if(g.pl&&g.plx===g.x0)return g.pl;
    const L=[{n:[1,0,0],d:g.x0,m:1.6},{n:[-1,0,0],d:-g.x1,m:1.6}],m=(g.z0+g.z1)/2,r=(g.z1-g.z0)/2;
    if(g.mode===2)for(let i=1;i<12;i++){const t=i/12*PI,a=Math.cos(t)/r,b=Math.sin(t)/g.ridge,k=Math.hypot(a,b),nz=a/k,ny=b/k;L.push({n:[0,-ny,-nz],d:-(ny*Math.sin(t)*g.ridge+nz*(m+Math.cos(t)*r)),m:2})}
    else{L.push({n:[0,0,1],d:g.z0,m:1.6},{n:[0,0,-1],d:-g.z1,m:1.6});
      if(g.mode===1){const k=(g.ridge-g.eave)/r,h=Math.hypot(1,k);L.push({n:[0,-1/h,k/h],d:-(g.eave-g.z0*k)/h,m:2},{n:[0,-1/h,-k/h],d:-(g.eave+g.z1*k)/h,m:2})}else L.push({n:[0,-1/q,s/q],d:-(g.eave-g.z0*s)/q,m:2})}
    g.plx=g.x0;return g.pl=L},
  /* where the leaf shader (WALL_VS in gfx.js) puts a point that comes close to the glass, so the tendril and the pitcher stay joined */
  press(p,up,g=GH){const sf=(d,k)=>d>k?d:k*Math.exp((d-k)/k),ry=z=>roofOf(g,z),q=p.clone();if(up){const r=ry(q.z)+2;q.y=r+sf(q.y-r,3);return q}
    let z0=g.z0,z1=g.z1;if(g.mode===2){const w=(z1-z0)/2*Math.sqrt(Math.max(.04,1-Math.pow(clamp(q.y/g.ridge,0,.98),2))),m=(z0+z1)/2;z0=m-w;z1=m+w}
    q.z=z0+1.5+sf(q.z-z0-1.5,4);q.z=z1-1.5-sf(z1-1.5-q.z,4);q.x=g.x0+1.5+sf(q.x-g.x0-1.5,4);q.x=g.x1-1.5-sf(g.x1-1.5-q.x,4);const r=ry(q.z)-2;q.y=r-sf(r-q.y,5);return q},
  sample(ms,n){const L=[];for(const m of ms){const a=m.geometry.attributes.position,st=Math.max(1,Math.floor(a.count/n));for(let i=0;i<a.count;i+=st)L.push(new THREE.Vector3(a.getX(i),a.getY(i),a.getZ(i)))}return L},
  /* hanging pitchers: v.tip holds the pitcher and whatever is in it */
  hang(v,wm,dt,hb){
    const Q0=v.anch&&v.anch.hook;if(!Q0||!v.tp||!v.tp.length){return this.ease(v,null,dt)}
    v.in.updateWorldMatrix(true,false);const M=v.in.matrixWorld,PL=this.planes(wm===2,hb),Q=new THREE.Vector3(...Q0),Qw=Q.clone().applyMatrix4(M),W0=v.tp.map(p=>p.clone().applyMatrix4(M));
    const solve=(ax,an)=>{const T=new THREE.Vector3(),q=new THREE.Quaternion();if(an)q.setFromAxisAngle(ax,an);const R=W0.map(p=>an?p.clone().sub(Qw).applyQuaternion(q).add(Qw):p);
      for(let i=0;i<4;i++){let any=false;for(const c of PL){let pen=0;for(const p of R){const f=c.m-((p.x+T.x)*c.n[0]+(p.y+T.y)*c.n[1]+(p.z+T.z)*c.n[2]-c.d);if(f>pen)pen=f}if(pen>.01){any=true;T.x+=c.n[0]*pen;T.y+=c.n[1]*pen;T.z+=c.n[2]*pen}}if(!any)break}return T};
    let T=solve(null,0);if(T.lengthSq()<1e-4)return this.ease(v,null,dt);
    const h=new THREE.Vector3(T.x,0,T.z),an=Math.min(.21,.05+h.length()*.02),ax=h.lengthSq()>1e-4?new THREE.Vector3(0,-1,0).cross(h.normalize()):null;if(ax)T=solve(ax,an);
    const I=new THREE.Matrix3().setFromMatrix4(M).invert();this.ease(v,{T:T.clone().applyMatrix3(I),ax:ax?ax.clone().applyMatrix3(I).normalize():new THREE.Vector3(0,0,1),an:ax?an:0,w:Q.length(),Q},dt);
    const at=Qw.clone().add(v.bd.clone().applyMatrix3(new THREE.Matrix3().setFromMatrix4(M))),pr=this.press(at,wm===2,hb).sub(Qw).applyMatrix3(I);this.put(v,Q,pr);
  },
  ease(v,t,dt){if(!v.bd){v.bd=new THREE.Vector3();v.bx=new THREE.Vector3();v.bw=1}const k=v.bn?1-Math.exp(-dt*(W.speed>2e4?8:3)):1;v.bn=1;v.bd.lerp(t?t.T:new THREE.Vector3(),k);v.bx.lerp(t?t.ax.multiplyScalar(t.an):new THREE.Vector3(),k);if(t)v.bw=t.w;if(!t){if(v.bd.lengthSq()<1e-5)v.bd.set(0,0,0);const a=v.anch&&v.anch.hook;if(a)this.put(v,new THREE.Vector3(...a),v.bd)}},
  put(v,Q,off){const a=v.bx.length(),q=a>1e-4?new THREE.Quaternion().setFromAxisAngle(v.bx.clone().multiplyScalar(1/a),a):new THREE.Quaternion();v.tip.quaternion.copy(q);v.tip.position.copy(Q).add(off).sub(Q.clone().applyQuaternion(q))},
  /* pitchers that stand up from the pot: the whole pitcher leans over from its base */
  stand(v,dt,hb){
    const A=v.pts;let an=0;const t=new THREE.Vector3();if(A){v.out.updateWorldMatrix(true,false);v.in.updateWorldMatrix(false,false);const O=new THREE.Vector3().setFromMatrixPosition(v.out.matrixWorld),PL=this.planes(false,hb),R=[];for(let i=0;i<A.length;i+=6)R.push(new THREE.Vector3(A[i],A[i+1],A[i+2]).applyMatrix4(v.in.matrixWorld).sub(O));
      const q=new THREE.Quaternion(),ax=new THREE.Vector3(),p=new THREE.Vector3();
      for(let it=0;it<14;it++){let wp=0,wh=1,n=null;if(it)q.setFromAxisAngle(ax,an);const s=new THREE.Vector3();for(const c of PL){let pen=0,hh=1;for(const r of R){p.copy(r);if(it)p.applyQuaternion(q);const f=c.m-((p.x+O.x)*c.n[0]+(p.y+O.y)*c.n[1]+(p.z+O.z)*c.n[2]-c.d);if(f>pen){pen=f;hh=Math.max(3,p.y)}}if(pen>.02){s.x+=c.n[0]*pen;s.z+=c.n[2]*pen;if(pen>wp){wp=pen;wh=hh}}}
        if(!wp||an>=.36)break;if(!it){if(s.lengthSq()<1e-6)break;t.copy(s).normalize();ax.set(0,1,0).cross(t)}an=Math.min(.36,an+Math.max(.012,wp/wh*.8))}}
    const k=v.ln?1-Math.exp(-dt*(W.speed>2e4?8:3)):1;v.ln=v.ln||new THREE.Vector3();v.ln.lerp(an?new THREE.Vector3(0,1,0).cross(t).multiplyScalar(an):new THREE.Vector3(),k);v.lt=an;
  }
};
