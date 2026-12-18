'use strict';
/* Bogkeeper: what drying out does to dead parts. Leaves roll in at the edges, narrow and curl up; pitchers cave in, pleat along their
   length and fold over; stalks shrink. It is worked out on the finished shape, so it fits every species. o.crk runs from 0 (just dead) to 1 (crisp). */
const DRYD=p=>{const s=SP(p);return p.sp==='ventrata'?21:s.trap==='pit'?18:s.trap==='snap'?11:9};        // days until a dead part is fully dry
/* a dead plant: nothing lives, but it goes on drying */
function wither(p,dt){const k=dt/DRYD(p);p.crk=Math.min(1,(p.crk||0)+k);for(const o of p.organs){o.dead=Math.min(1,o.dead+dt/6);if(o.dead>.85)o.crk=Math.min(1,(o.crk||0)+k*(.75+.5*hash1((o.seed||1)%977)));if(p.sp==='ventrata'){o.pdead=1;o.fill=Math.max(0,(o.fill||0)-dt/8)}}}
const Wither={
  h3(x,y,z){const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)},
  n3(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),a=f(x-X),b=f(y-Y),c=f(z-Z),h=this.h3,l=lerp;return l(l(l(h(X,Y,Z),h(X+1,Y,Z),a),l(h(X,Y+1,Z),h(X+1,Y+1,Z),a),b),l(l(h(X,Y,Z+1),h(X+1,Y,Z+1),a),l(h(X,Y+1,Z+1),h(X+1,Y+1,Z+1),a),b),c)*2-1},
  rot(v,x,a){const c=Math.cos(a),s=Math.sin(a),d=vdot(v,x)*(1-c),k=vcross(x,v);return[v[0]*c+k[0]*s+x[0]*d,v[1]*c+k[1]*s+x[1]*d,v[2]*c+k[2]*s+x[2]*d]},
  /* the middle line of a leaf, from how far along it each point lies */
  line(geos,n=22){
    const B=Array.from({length:n},()=>[0,0,0,0,0]);for(const g of geos){const a=g.attributes.position,x=g.attributes.aux;for(let i=0;i<a.count;i++){const b=B[Math.min(n-1,Math.floor(clamp(x.getX(i))*n))];b[0]+=a.getX(i);b[1]+=a.getY(i);b[2]+=a.getZ(i);b[3]++}}
    for(const b of B)if(b[3]){b[0]/=b[3];b[1]/=b[3];b[2]/=b[3]}
    /* the width is measured across the leaf, not along it */
    B.forEach((b,i)=>{let p=i-1,q=i+1;while(p>0&&!B[p][3])p--;while(q<n-1&&!B[q][3])q++;const A=p>=0&&B[p][3]?B[p]:b,C=q<n&&B[q][3]?B[q]:b,d=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];b.t=Math.hypot(...d)>1e-5?vnorm(d):[0,0,0]});
    for(const g of geos){const a=g.attributes.position,x=g.attributes.aux;for(let i=0;i<a.count;i++){const b=B[Math.min(n-1,Math.floor(clamp(x.getX(i))*n))],d=[a.getX(i)-b[0],a.getY(i)-b[1],a.getZ(i)-b[2]];b[4]+=Math.max(0,vdot(d,d)-vdot(d,b.t)**2)}}
    const L=B.filter(b=>b[3]).map(b=>({c:[b[0],b[1],b[2]],w:Math.max(.02,Math.sqrt(b[4]/b[3])*1.3)}));return L.length>1?L:null;
  },
  /* builds the function that moves a point. q: curl (how far the far end bends round), from/to (where), shrink, squash, roll, pleat, firm (how much of the base stays as it was) */
  warp(L,k,seed,q){
    const n=L.length,h=i=>hash1(seed%997+i*3.7),dir=vnorm(vsub(L[n-1].c,L[0].c)),sd=(v=>Math.hypot(...v)>.05?vnorm(v):[0,0,1])(vcross(dir,[0,1,0])),ax=vnorm(vadd(sd,vcross(sd,dir),(h(1)-.5)*1.1)),sg=h(2)<(q.down||.3)?-1:1,S=[];
    let len=0;const at=[0];for(let i=1;i<n;i++)at.push(len+=Math.hypot(...vsub(L[i].c,L[i-1].c)));len=len||1;
    for(let i=0;i<n;i++){const t=at[i]/len,a=sg*q.curl*k*(.75+.5*h(3))*smooth(q.from||0,q.to||1,t)+k*.12*(q.curl?1:0)*this.n3(t*5,seed%31,1);const T=vnorm(vsub(L[Math.min(n-1,i+1)].c,L[Math.max(0,i-1)].c));let s2=vsub(sd,vscale(T,vdot(sd,T)));s2=Math.hypot(...s2)>.05?vnorm(s2):vnorm(vcross(T,[1,0,0]));
      S.push({c:L[i].c,w:L[i].w,t,a,T,s:s2,n:vcross(s2,T)})}
    S[0].o=S[0].c.slice();for(let i=1;i<n;i++)S[i].o=vadd(S[i-1].o,this.rot(vsub(S[i].c,S[i-1].c),ax,(S[i].a+S[i-1].a)/2),q.keep?1:1-.08*k);
    const me=this;
    return p=>{
      let bi=0,bk=0,bd=1e9;for(let i=0;i<n-1;i++){const A=S[i].c,B=S[i+1].c,x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2],u=clamp(((p[0]-A[0])*x+(p[1]-A[1])*y+(p[2]-A[2])*z)/(x*x+y*y+z*z||1e-9)),d=(p[0]-A[0]-x*u)**2+(p[1]-A[1]-y*u)**2+(p[2]-A[2]-z*u)**2;if(d<bd){bd=d;bi=i;bk=u}}
      const A=S[bi],B=S[bi+1],t=lerp(A.t,B.t,bk),w=lerp(A.w,B.w,bk),c=vmix(A.c,B.c,bk),e=k*(q.firm?smooth(0,q.firm,t):1),d=vsub(p,c),T=vnorm(vmix(A.T,B.T,bk)),s=vnorm(vmix(A.s,B.s,bk)),N=vcross(s,T);
      let al=vdot(d,T)*(1-.2*e),u=vdot(d,s),v=vdot(d,N);const z=1-q.shrink*e*(.8+.4*me.n3(t*6,seed%17,3));
      if(q.roll){const R=w/(q.roll*e*1.6+1e-3),f=clamp(u/R,-2.6,2.6);u=R*Math.sin(f)*z;v=v*Math.cos(f)*z+R*(1-Math.cos(f))*z}else{u*=z*(1-q.squash*e);v*=z}
      const g=2.3/w,f1=me.n3(p[0]*g+seed%7,p[1]*g,p[2]*g),f2=me.n3(p[0]*g*2.1,p[1]*g*2.1+seed%5,p[2]*g*2.1);
      if(q.pleat){const an=Math.atan2(v,u),r=Math.hypot(u,v)||1e-6,pl=Math.sin(an*q.pleat+me.n3(t*4,an,seed%11)*2.6)*smooth(0,.12,t),m=1+e*(.10*pl+.10*f1+.05*f2);u*=m;v*=m;al+=w*.10*e*f2}
      else{const m=w*e*q.wr;v+=m*(.30*f1+.16*f2);u+=m*.12*f2}
      const o=vmix(A.o,B.o,bk),r=me.rot(vadd(vadd(vscale(T,al),s,u),N,v),ax,lerp(A.a,B.a,bk));return vadd(o,r);
    };
  },
  bend(g,f){const a=g.attributes.position;for(let i=0;i<a.count;i++){const q=f([a.getX(i),a.getY(i),a.getZ(i)],i);a.setXYZ(i,q[0],q[1],q[2])}a.needsUpdate=true;Mesher.normals(g)},
  hairs(I,f,k){if(!I||!I.n)return;for(let i=0;i<I.n;i++){const j=i*16,m=I.m,q=f([m[j+12],m[j+13],m[j+14]]),s=1-.5*k;for(let c=0;c<11;c++)m[j+c]*=s;m[j+5]-=Math.abs(m[j+4]+m[j+6])*.25*k;m[j+12]=q[0];m[j+13]=q[1];m[j+14]=q[2]}},
  apply(res,p,o){
    const k=clamp(o.crk||0),pk=Math.max(k,clamp(o.pcr||0)),A=res.anch||{},seed=(o.seed||1)%100003,nep=p.sp==='ventrata',P=res.parts;
    if(o.k==='carpet'||o.k==='tuft'){for(const q of P){q.geo.computeBoundingBox();const y0=q.geo.boundingBox.min.y,h=Math.max(.3,q.geo.boundingBox.max.y-y0);this.bend(q.geo,v=>{const t=(v[1]-y0)/h,a=h*.10*k*t;return[v[0]+a*this.n3(v[0]*1.4,v[1]*1.4,v[2]*1.4),y0+(v[1]-y0)*(1-.45*k)+a*.5*this.n3(v[0]*2,v[2]*2,seed%9),v[2]+a*this.n3(v[2]*1.4,v[0]*1.4,v[1]*1.4)]})}
      if(res.inst)for(let i=0;i<res.inst.n;i++){const m=res.inst.m,s=1-.55*k*(.7+.6*hash1(i+seed%97));for(let c=0;c<11;c++)m[i*16+c]*=s}return}
    if(A.tube&&pk>.02){
      const tp=P.filter(q=>nep?q.grp==='p':q.mat!=='stalkG'),L=A.tube.map(t=>({c:t.c,w:t.r})),f0=this.warp(L,pk,seed,{curl:nep?.22:p.sp==='cephalotus'?.15:.85,from:nep?0:.42,to:nep?1:.8,shrink:.34,squash:.42,pleat:7,firm:.16,down:.5}),of=A.hook?vsub(A.hook,f0(A.hook)):[0,0,0],f=v=>vadd(f0(v),of);for(const q of tp)this.bend(q.geo,f);
      if(!nep){for(const q of P)if(!tp.includes(q)){const a=q.geo.attributes.position,x=q.geo.attributes.aux;let e=[0,0,0],n=0;for(let i=0;i<a.count;i++)if(x.getX(i)>.98){e=vadd(e,[a.getX(i),a.getY(i),a.getZ(i)]);n++}if(!n)continue;e=vscale(e,1/n);const d=vsub(f(e),e);this.bend(q.geo,(v,i)=>vadd(v,d,x.getX(i)**2))}this.hairs(res.hair,f,pk)}
      for(const t of A.tube){t.c=f(t.c);t.r*=.5+.5*(1-pk)}for(const n of['trap','pool','land','center','body'])if(A[n])A[n]=f(A[n]);A.poolR*=1-.5*pk;if(pk>.2)res.fluid=null;if(!nep)return;
    }
    if(k<.02)return;
    const st=o.k==='stem'||o.k==='trunk',q=st?{curl:0,shrink:.3,squash:0,pleat:5,firm:0,keep:1}:o.k==='scape'?{curl:.35,from:.3,to:1,shrink:.4,squash:0,wr:.5,firm:.1,keep:1}:{keep:nep,curl:nep?0:SP(p).trap==='snap'?.7:1.15,from:.1,to:1,shrink:nep?.2:.34,roll:nep?1.05:1.25,wr:nep?.55:.8,firm:.12};
    if(nep&&o.k==='leaf'){for(const z of P)if(z.grp!=='p'){const L=this.line([z.geo]);if(L)this.bend(z.geo,this.warp(L,k,seed,z.mat==='tendril'?{curl:0,shrink:.35,squash:0,pleat:4,firm:0,keep:1}:q))}return}
    const only=p.sp==='genlisea'&&o.k==='leaf'&&P.filter(z=>z.mat==='genLeaf'),Z=only&&only.length?only:P,G=Z.map(z=>z.geo).filter(g=>g.attributes.aux),stk=o.k==='scape'&&P.find(z=>/stalk|stem/i.test(z.mat)),L=this.line(stk?[stk.geo]:G,o.k==='scape'?9:22);if(!L)return;const f=this.warp(L,k,seed,q);for(const z of Z)this.bend(z.geo,f);this.hairs(res.hair,f,k);this.hairs(res.dew,f,k);for(const n of['trap','center','land'])if(A[n])A[n]=f(A[n]);
  }
};
