'use strict';
/* Bogkeeper: maths, random numbers and the mesh builder. 1 unit = 1 cm everywhere. */
const PI=Math.PI,TAU=PI*2,DEG=PI/180;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const rnd=(a,t)=>Math.sqrt(Math.max(0,1-Math.pow(clamp((t-a)/(1-a)),2)));      // rounded leaf end
const gauss=(c,w,x)=>Math.exp(-((x-c)/w)*((x-c)/w));
const pick=(a,r=Math.random())=>a[Math.min(a.length-1,Math.floor(r*a.length))];
const $=id=>document.getElementById(id);

function rng(seed){
  let a=(Math.imul(seed|0,2654435761)^0x9E3779B9)>>>0||1;
  const f=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  f.r=(lo,hi)=>lo+(hi-lo)*f();
  f.n=()=>(f()+f()+f()-1.5)*1.15;           // roughly normal, spread about .57
  f();return f;
}
const hash1=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
function noise1(x,seed=0){const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(hash1(i+seed*57.3),hash1(i+1+seed*57.3),u)*2-1}
function noise2(x,y,s=0){
  const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),h=(a,b)=>hash1(a+b*157.31+s*71.7);
  return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v)*2-1;
}

/* A bendy centre line. pitch = angle above the horizon, yaw = sideways, roll = twist.
   Each step carries its own frame: T forward, N up (the side facing the crown), B sideways. */
function curve(n,len,pitch,yaw,roll,o){
  const F=[];let x=o?o[0]:0,y=o?o[1]:0,z=o?o[2]:0;
  const P=typeof pitch==='function'?pitch:()=>pitch,Y=typeof yaw==='function'?yaw:()=>yaw||0,R=typeof roll==='function'?roll:()=>roll||0;
  const st=len/n;
  for(let i=0;i<=n;i++){
    const t=i/n,p=P(t),w=Y(t),r=R(t),cp=Math.cos(p),sp=Math.sin(p),cy=Math.cos(w),sy=Math.sin(w);
    const T=[cp*cy,sp,cp*sy];let B=[-sy,0,cy],N=[-sp*cy,cp,-sp*sy];
    if(r){const c=Math.cos(r),s=Math.sin(r),N2=[N[0]*c+B[0]*s,N[1]*c+B[1]*s,N[2]*c+B[2]*s];B=[B[0]*c-N[0]*s,B[1]*c-N[1]*s,B[2]*c-N[2]*s];N=N2}
    F.push({x,y,z,T,N,B,t});
    const p2=P(t+.5/n),w2=Y(t+.5/n),c2=Math.cos(p2);
    x+=st*c2*Math.cos(w2);y+=st*Math.sin(p2);z+=st*c2*Math.sin(w2);
  }
  return F;
}
function frameAt(F,t){
  const f=clamp(t)*(F.length-1),i=Math.min(F.length-2,Math.floor(f)),k=f-i,a=F[i],b=F[i+1];
  const m=(p,q)=>[lerp(p[0],q[0],k),lerp(p[1],q[1],k),lerp(p[2],q[2],k)];
  return{x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k),z:lerp(a.z,b.z,k),T:m(a.T,b.T),N:m(a.N,b.N),B:m(a.B,b.B),t};
}
const at=(F,n,b,t=0)=>[F.x+F.N[0]*n+F.B[0]*b+F.T[0]*t,F.y+F.N[1]*n+F.B[1]*b+F.T[1]*t,F.z+F.N[2]*n+F.B[2]*b+F.T[2]*t];
const vadd=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const vscale=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const vlen=a=>Math.hypot(a[0],a[1],a[2]);
const vnorm=a=>{const l=vlen(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const vcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const vmix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];

/* Mesh builder. aux = (life 0 base..1 tip, edge, shade, extra red): drives browning, shading and pigment. */
class Mesher{
  constructor(){this.p=[];this.t=[];this.x=[];this.i=[];this.n=0;this.w=[]}
  sheet(nu,nv,f,{wrap=false,flip=false}={}){
    const b=this.n,o={};
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv;o.x=o.y=o.z=0;o.u=u;o.v=v;o.s=v;o.e=Math.abs(2*u-1);o.a=1;o.r=0;
      f(u,v,o);this.p.push(o.x,o.y,o.z);this.t.push(o.u,o.v);this.x.push(o.s,o.e,o.a,o.r);
    }
    const W=nu+1;
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
      const a=b+j*W+i,c=a+1,d=a+W,e=d+1;
      flip?this.i.push(a,d,c,c,d,e):this.i.push(a,c,d,c,e,d);
    }
    this.n+=W*(nv+1);if(wrap)this.w.push([b,nu,nv]);return this;
  }
  rod(pts,rad,seg=6,{uv=null,s0=0,s1=1,a=1,r=0}={}){          // round stalk along a list of points
    const n=pts.length,b=this.n,R=typeof rad==='function'?rad:()=>rad;if(Mesher.fine&&seg<18&&R(.5)>.03)seg=18;
    let ref=[0,0,1];
    for(let j=0;j<n;j++){
      const A=pts[Math.max(0,j-1)],C=pts[Math.min(n-1,j+1)],T=vnorm(vsub(C,A));
      if(j===0)ref=Math.abs(T[1])>.9?[1,0,0]:[0,1,0];
      const B=vnorm(vcross(T,ref)),N=vcross(B,T);ref=N;
      const t=j/(n-1),q=R(t),P=pts[j],rr=typeof r==='function'?r(t):r;
      for(let i=0;i<=seg;i++){
        const h=i/seg*TAU,c=Math.cos(h)*q,s=Math.sin(h)*q;
        this.p.push(P[0]+N[0]*c+B[0]*s,P[1]+N[1]*c+B[1]*s,P[2]+N[2]*c+B[2]*s);
        uv?this.t.push(uv[0]+(uv[2]-uv[0])*i/seg,uv[1]+(uv[3]-uv[1])*t):this.t.push(i/seg,t);
        this.x.push(lerp(s0,s1,t),.3,a,rr);
      }
    }
    const W=seg+1;
    for(let j=0;j<n-1;j++)for(let i=0;i<seg;i++){const a0=b+j*W+i,c=a0+1,d=a0+W,e=d+1;this.i.push(a0,c,d,c,e,d)}
    this.n+=W*n;this.w.push([b,seg,n-1]);return this;
  }
  blob(c,r,{su=8,sv=6,dir=[0,1,0],uv=[0,0,1,1],s=1,red=0,f=null}={}){
    const Y=vnorm(dir),X=vnorm(vcross(Math.abs(Y[1])>.9?[1,0,0]:[0,1,0],Y)),Z=vcross(X,Y),q=Array.isArray(r)?r:[r,r,r];
    return this.sheet(su,sv,(u,v,o)=>{
      const a=u*TAU,b=v*PI,sb=Math.sin(b),k=f?f(u,v):1,x=Math.cos(a)*sb*q[0]*k,y=-Math.cos(b)*q[1]*k,z=Math.sin(a)*sb*q[2]*k;
      o.x=c[0]+X[0]*x+Y[0]*y+Z[0]*z;o.y=c[1]+X[1]*x+Y[1]*y+Z[1]*z;o.z=c[2]+X[2]*x+Y[2]*y+Z[2]*z;
      o.u=lerp(uv[0],uv[2],u);o.v=lerp(uv[1],uv[3],v);o.s=s;o.r=red;
    },{wrap:true,flip:true});
  }
  build(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.p),3));
    g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(this.t),2));
    g.setAttribute('aux',new THREE.BufferAttribute(new Float32Array(this.x),4));
    g.setIndex(this.n>65535?new THREE.BufferAttribute(new Uint32Array(this.i),1):new THREE.BufferAttribute(new Uint16Array(this.i),1));
    g.userData.w=this.w;Mesher.normals(g);g.computeBoundingSphere();return g;
  }
  /* smooth normals, joined up where a tube closes on itself */
  static normals(g){
    g.computeVertexNormals();
    const N=g.attributes.normal.array;
    for(const[b,nu,nv]of g.userData.w||[]){const W=nu+1;for(let j=0;j<=nv;j++){const a=(b+j*W)*3,c=a+nu*3;const x=N[a]+N[c],y=N[a+1]+N[c+1],z=N[a+2]+N[c+2],l=Math.hypot(x,y,z)||1;N[a]=N[c]=x/l;N[a+1]=N[c+1]=y/l;N[a+2]=N[c+2]=z/l}}
    g.computeBoundingSphere();
  }
}
/* matrix list for instanced hairs, dew and small leaves */
class Insts{
  constructor(){this.m=[];this.c=[];this.n=0}
  add(pos,dir,len,wid,col,wid2){                              // Y axis runs along dir
    const Y=vnorm(dir),X=vnorm(vcross(Math.abs(Y[1])>.95?[1,0,0]:[0,1,0],Y)),Z=vcross(X,Y),w2=wid2===undefined?wid:wid2;
    this.m.push(X[0]*wid,X[1]*wid,X[2]*wid,0,Y[0]*len,Y[1]*len,Y[2]*len,0,Z[0]*w2,Z[1]*w2,Z[2]*w2,0,pos[0],pos[1],pos[2],1);
    if(col)this.c.push(col[0],col[1],col[2]);this.n++;return this;
  }
}
