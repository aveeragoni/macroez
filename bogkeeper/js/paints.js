'use strict';
/* Bogkeeper: surface paintings. R tone, G red pigment, B pale window, A height. u across, v along. */
const VEIN=`
float sidev(float x,float v,float n,float sl,float w){float s=v*n-abs(x)*sl;float d=abs(fract(s)-.5);return ln(d,w)*(1.-abs(x)*.35);}
float longv(vec2 p,float n,float w,float wob){float x=p.x*n+wob*(fbm(p*vec2(5.,4.))-.5)+.12*sin(p.y*14.+p.x*30.);return ln(fract(x)-.5,w);}
`;
const PAINT={
dioPet:[256,512,VEIN+`vec4 paint(vec2 p){float x=p.x*2.-1.;float mid=ln(x,.09);float s=sidev(x,p.y+.03*fbm(p*9.),11.,1.9,.13);float f=fbm(p*vec2(9.,18.));
 vec3 c=cells(p*vec2(46.,92.),0.,.9);
 float t=.45+.3*f+.35*mid-.14*s+.10*ss(0.,.3,c.x);float r=ss(.86,1.02,abs(x)+.12*f)*.30;
 return vec4(t,r,0.,.5+.28*mid-.14*s+.10*f+.05*ss(0.,.3,c.x));}`],
dioIn:[1024,512,VEIN+`vec4 paint(vec2 p){float v=p.y;vec3 c=cells(p*vec2(96.,48.),0.,.75);float gl=1.-ss(.12,.40,c.z);
 float f=fbm(p*vec2(7.,4.));float rib=abs(fract(p.x*22.+.5*fbm(p*6.))-.5)*2.;
 float band=ss(.93,.80,v+.05*(f-.5));float mid=ss(.10,.03,v);
 float red=band*(1.-mid*.85)*(.62+.28*f)+gl*.22*band;
 float dots=gl*ss(.80,.86,v)*ss(.97,.9,v)*.35;
 float t=.55+.25*f+.3*mid-.10*(1.-rib)+gl*.12;
 return vec4(t,red+dots,0.,.42+gl*.42*(1.-mid)+.10*rib+.10*f);}`],
dioOut:[512,512,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(8.,6.));float x=p.x*17.+.5*fbm(p*vec2(5.,3.));float r=ln(fract(x)-.5,.16);vec3 c=cells(p*vec2(60.,40.),0.,.9);
 float hair=1.-ss(.06,.16,c.z);
 r*=.35+.65*fbm(p*vec2(13.,5.)+7.);return vec4(.45+.42*f-.07*r+hair*.12,ss(.55,1.,p.y)*.12+.10*f*ss(.3,.8,p.y),0.,.45+.09*r+.16*f+.16*hair);}`],
dros:[256,512,`vec4 paint(vec2 p){float x=p.x*2.-1.;vec3 c=cells(p*vec2(26.,90.),0.,.8);float f=fbm(p*vec2(6.,20.));vec3 g=cells(p*vec2(11.,44.),0.,.9);float ba=1.-ss(.1,.3,g.z);
 return vec4(.45+.3*f+.2*(1.-abs(x))+.10*ss(0.,.25,c.x),.16+.5*ss(.55,1.,abs(x))+.35*ba+.15*f,.0,.4+.25*ss(0.,.3,c.x)+.25*ba);}`],
ping:[512,512,VEIN+`vec4 paint(vec2 p){float x=p.x*2.-1.;float f=fbm(p*5.);vec3 c=cells(p*vec2(70.,90.),0.,.95);float gl=1.-ss(.08,.30,c.z);
 float mid=ln(x,.10);float s=ln(fract(p.y*5.-abs(x)*2.4+.4*f)-.5,.10)*.5*(1.-abs(x));
 return vec4(.5+.28*f+.18*mid-.08*s+.10*gl,ss(.62,1.,abs(x)+.35*(p.y-.6))*.42+.12*f,.10*(1.-abs(x)),.40+.25*gl-.2*mid-.12*s+.15*f);}`],
/* trumpet pitchers: u=.5 is the back, 0 and 1 meet at the front wing */
flvTube:[1024,1024,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(8.,6.));float n=longv(p,22.,.13,.55);vec3 c=nets(vec2(p.x*34.,p.y*19.),34.);
 float up=ss(.55,1.,p.y),net=1.-ss(.02,.12,c.x);float bk=1.-abs(p.x-.5)*2.;
 float red=n*ss(.35,1.,p.y)*(.25+.75*ss(.62,1.,bk+.25*up))*.9+net*up*.34+ss(.90,1.,p.y)*ss(.78,1.,bk)*.6;
 return vec4(.30+.45*p.y+.22*f-.12*n,red,0.,.45+.22*n+.10*net*up+.1*f);}`],
flvIn:[1024,1024,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(8.,5.));float n=longv(p,22.,.15,.55);float bk=1.-abs(p.x-.5)*2.;
 float th=ss(.60,.98,p.y)*ss(.45,.95,bk+.22*f);
 return vec4(.62+.2*f-.1*n,clamp(n*ss(.45,1.,p.y)*.75+th*.85,0.,1.),.12,.5+.2*n);}`],
flvLid:[1024,1024,VEIN+`vec4 paint(vec2 p){vec2 q=vec2((p.x-.5)*1.15,p.y+.10);float r=length(q);float a=atan(q.x,q.y)/3.14159;float f=fbm(p*6.);
 float a2=a+.018*sin(r*13.+a*9.)+.02*(f-.5);float n=ln(fract(a2*15.)-.5,.12*(1.3-r*.5));
 vec3 c=nets(vec2(a2*28.,r*13.),0.);float net=1.-ss(.02,.10,c.x);
 float th=ss(.46,.12,r+.16*(f-.5))*ss(.5,.1,abs(a));
 return vec4(.72+.22*f-.10*net,clamp(n*(.95-.55*r)*.95+net*.30*(1.1-r)+th*1.0,0.,1.),0.,.45+.26*n+.16*net);}`],
leuTube:[1024,1024,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(9.,7.));vec2 q=vec2(p.x*22.,p.y*21.);vec3 c=nets(q,22.);
 float n=longv(p,20.,.11,.6);float t=mix(.44,.045,ss(.46,.80,p.y+.06*(f-.5)));float win=ss(t,t+.09,c.x)*ss(.40,.56,p.y+.08*c.y);
 float up=ss(.50,.86,p.y);float red=(1.-win)*up*(.55+.45*f)*.98+(1.-win)*n*ss(.3,.6,p.y)*.4;
 return vec4(.34+.35*p.y+.22*f,red,win*(.55+.45*up),.42+.25*(1.-win)*up+.18*n+.08*f);}`],
leuIn:[1024,1024,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(9.,7.));vec3 c=nets(vec2(p.x*22.,p.y*21.),22.);float win=ss(.05,.14,c.x)*ss(.42,.60,p.y);float up=ss(.5,.9,p.y);
 return vec4(.6+.2*f,(1.-win)*up*.75,max(win,.18),.5+.2*(1.-win));}`],
leuLid:[1024,1024,VEIN+`vec4 paint(vec2 p){vec2 q=vec2((p.x-.5)*1.1,p.y+.16);float r=length(q);float a=atan(q.x,q.y)/3.14159;float f=fbm(p*6.);
 float a2=a+.03*sin(r*11.+a*7.)+.03*(f-.5);float n=ln(fract(a2*9.+.4*(fbm(p*5.)-.5))-.5,.085*(1.5-r*.8));
 vec3 c=nets(vec2(a2*21.,r*11.),0.);float net=1.-ss(.03,.10,c.x);float mid=ln(p.x-.5,.018*(1.4-p.y));
 float vein=max(max(n,net),mid);float ed=max(ss(.93,1.,abs(p.x*2.-1.)),ss(.95,1.,p.y));
 return vec4(.55+.2*f,clamp(vein*.98+ed*.7,0.,1.),1.-vein*.97,.42+.34*vein);}`],
purTube:[1024,1024,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(7.,5.));float n=longv(p,13.,.055,1.5)*(.5+.5*fbm(p*9.));vec3 c=nets(vec2(p.x*26.,p.y*17.),26.);float net=(1.-ss(.01,.052,c.x))*(.45+.75*fbm(p*7.+2.));vec3 c2=nets(vec2(p.x*60.,p.y*40.),60.);net=max(net,(1.-ss(.01,.06,c2.x))*.30);
 return vec4(.36+.34*p.y+.25*f,clamp(max(n*.9,net*.8)*ss(.12,.55,p.y)+.14*f,0.,1.),0.,.42+.26*max(n,net)+.1*f);}`],
purIn:[512,512,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(7.,5.));vec3 c=nets(vec2(p.x*26.,p.y*17.),26.);float net=1.-ss(.01,.06,c.x);return vec4(.55+.25*f,net*.8*ss(.5,.9,p.y)+.1,.06,.5+.2*net);}`],
purLid:[1024,1024,VEIN+`vec4 paint(vec2 p){vec2 q=vec2((p.x-.5)*1.3,p.y+.14);float r=length(q);float a=atan(q.x,q.y)/3.14159;float f=fbm(p*6.);
 float a2=a+.03*sin(r*9.+a*8.)+.03*(f-.5);float n=ln(fract(a2*9.+.5*(fbm(p*5.)-.5))-.5,.075*(1.5-r*.8));vec3 c=nets(vec2(a2*22.,r*12.),0.);float net=(1.-ss(.01,.062,c.x))*(.45+.8*fbm(p*8.+2.));vec3 c2=nets(vec2(a2*50.,r*28.),0.);net=max(net,(1.-ss(.01,.06,c2.x))*.28);float mid=ln(p.x-.5,.014);
 float v=max(max(n,net),mid);float ed=ss(.95,1.,abs(p.x*2.-1.));
 vec3 h=cells(p*vec2(70.,70.),0.,.9);float hair=1.-ss(.05,.14,h.z);
 return vec4(.58+.28*f,clamp(v*.96+ed*.5,0.,1.),0.,.4+.32*v+.16*hair);}`],
darl:[1024,1024,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(8.,8.));float up=ss(.52,.80,p.y);vec3 c=nets(vec2(p.x*34.,p.y*56.),34.);
 float n=longv(p,16.,.10,.5);float t=mix(.46,.20,up);float win=ss(t,t+.12,c.x)*ss(.40,.62,p.y+.10*c.y)*(.62+.30*c.y);
 float net=1.-ss(.02,.10,c.x);float fr=1.-ss(.10,.26,min(p.x,1.-p.x));
 return vec4(.42+.28*p.y+.22*f-.12*net*up,clamp(n*ss(.25,.6,p.y)*(.25+.6*fr)+fr*ss(.90,.99,p.y)*.8+net*fr*.4*ss(.4,.7,p.y),0.,1.),win,.40+.22*net*up+.15*n+.14*win);}`],
darlT:[256,512,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(6.,9.));float n=ln(fract(p.x*7.+.5*(f-.5))-.5,.12);vec3 c=cells(p*vec2(11.,16.),0.,.95);float net=1.-ss(.02,.12,c.x);
 return vec4(.6+.3*f,clamp(ss(.75,.05,p.y+.25*(f-.5))*.95+n*.55+net*.35,0.,1.),0.,.45+.22*n+.15*net);}`],
/* Ventrata: olive-green bulb, coral flush from the waist up, fine red flecks, a red line down each front rib */
nepOut:[1024,1024,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(7.,8.));float g=fbm(p*vec2(46.,15.)+3.);float n=longv(p,14.,.05,.35);
 vec3 c=nets(vec2(p.x*44.,p.y*34.),44.);float net=1.-ss(.01,.05,c.x);float fine=fbm(p*vec2(90.,70.));
 float up=ss(.36,.70,p.y+.30*(f-.5));float sp=ss(.60,.72,g)*ss(.30,.62,p.y);
 float fr=min(p.x,1.-p.x);float rb=ln(fr-.055,.012)*ss(.10,.3,p.y);
 return vec4(.42+.34*f+.16*fine-.07*net,clamp(up*(.50+.34*f)+sp*.40+n*.14*up+net*.10*up+rb*.75,0.,1.),.10+.14*(1.-up),.45+.16*n+.08*net+.06*fine+.2*rb);}`],
nepIn:[512,512,`vec4 paint(vec2 p){float f=fbm(p*vec2(9.,6.));float b=ss(.56,.68,fbm(p*vec2(16.,9.)+5.));return vec4(.65+.2*f,b*.45*ss(.3,.8,p.y),.25,.5+.05*f);}`],
peri:[2048,256,`vec4 paint(vec2 p){float k=p.x*96.;float w=abs(fract(k)-.5)*2.;float rib=sqrt(max(0.,1.-w*w));float id=h1(vec2(floor(k),3.));float f=fbm(p*vec2(10.,2.));float band=fbm(vec2(p.x*22.,1.));
 return vec4(.40+.45*rib+.12*id,clamp(.34+.42*band+.40*(1.-rib)+.16*p.y*id,0.,1.),0.,rib*.9);}`],
nepLeaf:[512,1024,VEIN+`vec4 paint(vec2 p){float x=p.x*2.-1.;float f=fbm(p*vec2(7.,12.));float mid=ln(x,.06);float l=ln(fract(abs(x)*4.+.03*f)-.5,.06)*ss(.2,.4,abs(x));float s=sidev(x,p.y,46.,7.,.10);
 return vec4(.46+.25*f+.30*mid+.06*l-.04*s,mid*.18*(1.-p.y)+ss(.93,1.,abs(x))*.2,0.,.5-.30*mid-.15*l-.07*s+.04*f);}`],
cepOut:[512,512,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(6.,6.));vec3 c=cells(p*vec2(70.,60.),70.,.9);float b=1.-ss(.1,.4,c.z);float n=longv(p,9.,.06,.8);
 return vec4(.42+.35*f+.1*b,clamp(.28+.5*ss(.35,.75,f+.28*p.y)+n*.25,0.,1.),0.,.4+.25*b+.15*n+.15*f);}`],
cepIn:[256,256,`vec4 paint(vec2 p){float f=fbm(p*6.);return vec4(.6+.2*f,ss(.82,.45,p.y)*.95,.35*ss(.6,.85,p.y),.5);}`],
cepLid:[1024,512,VEIN+`vec4 paint(vec2 p){float a=(p.x-.5)*2.;float f=fbm(p*vec2(9.,5.));float k=a*6.5+.35*(f-.5)*p.y+.25*sin(p.y*7.+a*9.);float w=abs(fract(k+.5)-.5)*2.;
 float gap=ss(.36+.16*p.y,.60+.16*p.y,w);float top=ss(.97,.86,p.y+.06*f)*ss(.06,.24,p.y);float win=(1.-gap)*top;vec3 c=cells(p*vec2(60.,30.),0.,.9);float b=1.-ss(.1,.4,c.z);
 return vec4(.45+.3*f,clamp((1.-win)*(.65+.4*f),0.,1.),win,.35+.4*(1.-win)+.12*b);}`],
cepClaw:[64,256,`vec4 paint(vec2 p){float f=fbm(p*vec2(3.,9.));return vec4(.4+.5*ss(.5,.0,abs(p.x-.5)),.80+.2*f,0.,.5);}`],
cepLeaf:[256,512,VEIN+`vec4 paint(vec2 p){float x=p.x*2.-1.;float f=fbm(p*vec2(6.,8.));vec3 c=cells(p*vec2(40.,60.),0.,.9);return vec4(.45+.35*f+.12*(1.-abs(x)),ss(.72,1.,abs(x)+.2*(f-.5))*.65+ss(.8,1.,p.y)*.3,0.,.45+.12*ss(0.,.3,c.x)+.1*f);}`],
helOut:[1024,1024,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(7.,6.));float n=longv(p,15.,.055,1.5)*(.45+.7*fbm(p*8.));vec3 c=nets(vec2(p.x*28.,p.y*20.),28.);float net=(1.-ss(.01,.05,c.x))*(.4+.8*fbm(p*7.));float bk=ln(p.x-.5,.018);
 float ed=ss(.955,.995,p.y);
 return vec4(.40+.35*p.y+.25*f-.08*net,clamp(n*.55*ss(.1,.5,p.y)+net*.38*ss(.3,.8,p.y)+bk*.8*ss(.35,.6,p.y)+ed*.6+ss(.35,.75,f)*ss(.2,.7,p.y)*.40,0.,1.),0.,.42+.24*max(n,net*.7)+.2*bk+.1*f);}`],
helIn:[512,512,VEIN+`vec4 paint(vec2 p){float f=fbm(p*vec2(7.,6.));float n=longv(p,15.,.10,.9);vec3 c=cells(p*vec2(120.,90.),120.,.9);float h=1.-ss(.06,.2,c.z);float bk=ln(p.x-.5,.02);
 return vec4(.55+.25*f+.15*h,clamp(n*.35*ss(.5,.9,p.y)+bk*.5*ss(.5,.8,p.y)+ss(.45,.8,f)*.22+ss(.95,1.,p.y)*.5,0.,1.),.22,.4+.25*h+.15*n);}`],
plain:[128,256,`vec4 paint(vec2 p){float f=fbm(p*vec2(6.,14.));vec3 c=cells(p*vec2(20.,60.),20.,.9);return vec4(.45+.4*f,.4+.3*f,0.,.45+.15*f+.1*ss(0.,.3,c.x));}`],
petal:[256,512,`vec4 paint(vec2 p){float x=p.x*2.-1.;float a=x/(.35+p.y*.9);float f=fbm(p*vec2(8.,5.));float k=a*5.5+.12*(f-.5);float n=ln(fract(k+.5)-.5,.10*(1.25-p.y*.6))*ss(1.,.72,p.y);
 return vec4(.6+.3*f-.15*n,n,ss(.0,.35,p.y),.45+.2*n+.08*f);}`],
utri:[64,64,`vec4 paint(vec2 p){float x=p.x*2.-1.;float m=ln(x,.12);return vec4(.6+.3*fbm(p*5.)+.2*m,0.,0.,.5-.2*m);}`]
};
const TEX={};
function tex(k){if(!TEX[k]){const[w,h,b]=paintFor(k);TEX[k]=Bake.run(w,h,b)}return TEX[k]}

/* One entry per kind of plant surface. Colours matched by eye against reference photographs. */
const SURF={
dioPet:{o:'dioPet',cA:'#a3c244',cB:'#4d8420',cR:'#8a2a1c',rough:.46,trans:.95,bump:.8,cD:'#4a3320',deadDark:.35},
dioOut:{o:'dioOut',cA:'#a9c448',cB:'#5d9226',cR:'#a3343a',rough:.48,trans:.75,bump:.9,cD:'#2a201a',deadDark:.85},
dioIn:{o:'dioIn',cA:'#b9c850',cB:'#7fa033',cR:'#a01226',rough:.40,trans:.62,bump:1.5,cD:'#2a201a',deadDark:.85},
dioCil:{o:'plain',cA:'#bccb58',cB:'#8eb03a',cR:'#c0524a',rough:.45,trans:.9,bump:.3,cD:'#2a201a',deadDark:.8},
capLeaf:{o:'dros',cA:'#b4ca3c',cB:'#7ba326',cR:'#b3261f',rough:.42,trans:1,bump:.9,cD:'#33201a',deadDark:.45},
spaLeaf:{o:'dros',cA:'#cfae3c',cB:'#9a9a2e',cR:'#b2141f',rough:.42,trans:1,bump:.9,flush:.42,cD:'#2c1a16',deadDark:.5},
ping:{o:'ping',cA:'#c6d46a',cB:'#8fb13c',cR:'#b5566a',rough:.30,trans:.95,bump:.55,flush:.10,cW:'#e6ecb0',cD:'#6f5a33'},
flvTube:{o:'flvTube',i:'flvIn',cA:'#c3cd3c',cB:'#6f9a2a',cR:'#7c1620',iA:'#d6d867',iB:'#a9bb45',iR:'#7a0f22',iW:'#eceaa8',rough:.42,trans:.95,bump:.7,cD:'#8a6a42'},
flvLid:{o:'flvLid',cA:'#d3d340',cB:'#a6b834',cR:'#7a1420',rough:.42,trans:1,bump:.7,cD:'#8a6a42'},
leuTube:{o:'leuTube',i:'leuIn',cA:'#9db944',cB:'#54862a',cR:'#7d1230',cW:'#f7f6ee',iA:'#cfd596',iB:'#a5bb62',iR:'#9c3350',iW:'#f8f6ec',rough:.42,trans:.95,bump:.7,cD:'#8a6a42'},
leuLid:{o:'leuLid',cA:'#b5c66a',cB:'#7fa13c',cR:'#84102c',cW:'#fbfaf4',rough:.44,trans:1,bump:.8,cD:'#8a6a42'},
purTube:{o:'purTube',i:'purIn',cA:'#aebd48',cB:'#5c8428',cR:'#74101e',iA:'#b9c35c',iB:'#86a03c',iR:'#7c1424',rough:.36,trans:.7,bump:.8,flush:.34,cD:'#5d4028'},
purLid:{o:'purLid',cA:'#bac64c',cB:'#7c9c34',cR:'#74101e',rough:.42,trans:.95,bump:.9,flush:.18,cD:'#5d4028'},
darl:{o:'darl',cA:'#b9cf3e',cB:'#5e9a24',cR:'#8e2216',cW:'#f2f6c4',rough:.34,trans:1.05,bump:.8,flush:.10,cD:'#6a4630'},
darlT:{o:'darlT',cA:'#c9cf50',cB:'#8fae3a',cR:'#97221a',rough:.42,trans:.95,bump:.7,flush:.12,cD:'#6a4630'},
nepOut:{o:'nepOut',i:'nepIn',cA:'#b9c35a',cB:'#7f9c3a',cR:'#b23a30',cW:'#d8dba0',iA:'#d2d68a',iB:'#aebd62',iR:'#a8404a',iW:'#e4e4b4',rough:.34,trans:.6,bump:.6,flush:.10,coat:.22,cD:'#4c3222'},
nepLid:{o:'nepOut',cA:'#c6c65a',cB:'#9cae48',cR:'#b8452e',cW:'#dcdc9a',rough:.36,trans:.95,bump:.5,flush:.14,cD:'#4c3222'},
peri:{o:'peri',cA:'#c3c44c',cB:'#8a9a34',cR:'#9c1420',rough:.22,trans:.35,bump:2.3,coat:.9,flush:.05,cD:'#3a2018',mv:.15,mc:.3},
nepLeaf:{o:'nepLeaf',cA:'#86b23a',cB:'#3f7a20',cR:'#9a3a28',rough:.27,trans:.85,bump:.7,coat:.25,cD:'#5c4226'},
tendril:{o:'plain',cA:'#b7bd58',cB:'#86a03a',cR:'#a85636',rough:.4,trans:.5,bump:.4,flush:.22,cD:'#4c3222'},
cepOut:{o:'cepOut',i:'cepIn',cA:'#8fae4a',cB:'#4d7a2a',cR:'#4d0f1a',iA:'#cfd69a',iB:'#a9bd6c',iR:'#3a0812',iW:'#e8ecc4',rough:.40,trans:.35,bump:.40,flush:.42,cD:'#2e2018'},
cepLid:{o:'cepLid',cA:'#7fa042',cB:'#4d7a2a',cR:'#58101e',cW:'#eef0d4',rough:.38,trans:1.1,bump:.9,flush:.05,cD:'#2e2018'},
cepClaw:{o:'cepClaw',cA:'#b08a4a',cB:'#5c2a1c',cR:'#5c0a18',rough:.20,trans:.2,bump:.3,coat:.8,flush:.2,cD:'#2e2018',mv:.1,mc:.3},
cepLeaf:{o:'cepLeaf',cA:'#8fba4c',cB:'#4a8628',cR:'#8a1c2c',rough:.28,trans:.7,bump:.5,coat:.2,flush:.05,cD:'#4a3622'},
helOut:{o:'helOut',i:'helIn',cA:'#b3c24e',cB:'#6f9a34',cR:'#b01a2c',iA:'#c3cf80',iB:'#97b254',iR:'#b5384a',iW:'#e6e6c0',rough:.34,trans:.85,bump:.7,flush:.40,cD:'#5d4028'},
helSpoon:{o:'plain',cA:'#d06040',cB:'#b02a24',cR:'#c00f20',rough:.16,trans:.5,bump:.2,coat:1,flush:.5,cD:'#4a2a1c',mv:.1,mc:.3},
utri:{o:'utri',cA:'#a9d046',cB:'#5c9c26',cR:'#8a2a1c',rough:.42,trans:1,bump:.4,cD:'#5c4a26'},
stalkG:{o:'plain',cA:'#a6bf50',cB:'#6f9a34',cR:'#8a2a24',rough:.45,trans:.5,bump:.4,flush:.05,cD:'#6b4a2a'},
stalkR:{o:'plain',cA:'#b8a050',cB:'#93803a',cR:'#96202a',rough:.42,trans:.5,bump:.4,flush:.5,cD:'#6b4a2a'},
wood:{o:'plain',cA:'#8a7a4a',cB:'#5c4a2a',cR:'#5c3a22',rough:.8,trans:.0,bump:1.2,cD:'#4a3622',mv:0,mm:.9},
ptDio:{o:'petal',cA:'#d8e27a',cB:'#c4d668',cR:'#86a058',cW:'#fbfcf6',rough:.55,trans:1,bump:.5,cD:'#4a3222',deadDark:.3},
ptPink:{o:'petal',cA:'#dfe08a',cB:'#e0c0c8',cR:'#b04a9a',cW:'#df8ad6',rough:.5,trans:1,bump:.4,cD:'#4a2a22',deadDark:.3},
ptSpa:{o:'petal',cA:'#eef0d0',cB:'#f0d0dc',cR:'#d868a4',cW:'#f0a2cc',rough:.5,trans:1,bump:.4,cD:'#4a2a22',deadDark:.3},
ptPing:{o:'petal',cA:'#f6e8f4',cB:'#e07ad0',cR:'#a01a94',cW:'#d63cc4',rough:.45,trans:1,bump:.5,cD:'#5a3a3a'},
ptYel:{o:'petal',cA:'#e3dc48',cB:'#d2cc3c',cR:'#c2bd3a',cW:'#ece25a',rough:.5,trans:1,bump:.4,cD:'#8a6a42'},
ptMar:{o:'petal',cA:'#a01c2c',cB:'#7a1020',cR:'#5a0a18',cW:'#8e1426',rough:.42,trans:1,bump:.5,cD:'#4a2a1c'},
sepYel:{o:'petal',cA:'#cfd04c',cB:'#b6c044',cR:'#a8ac3c',cW:'#d2d254',rough:.45,trans:.8,bump:.4,cD:'#8a6a42'},
sepDbl:{o:'petal',cA:'#c0a04c',cB:'#a0603c',cR:'#7a2030',cW:'#a8502f',rough:.4,trans:.8,bump:.4,cD:'#4a2a1c'},
sepMar:{o:'petal',cA:'#a8783a',cB:'#7c2a2c',cR:'#5c0f1c',cW:'#7a1a28',rough:.4,trans:.7,bump:.4,cD:'#4a2a1c'},
umbYel:{o:'petal',cA:'#dcd84c',cB:'#c6cb48',cR:'#b8b83c',cW:'#e0da58',rough:.45,trans:.9,bump:.4,cD:'#8a6a42'},
umbOr:{o:'petal',cA:'#d8a83e',cB:'#c9b84a',cR:'#b0522a',cW:'#d89a3c',rough:.4,trans:.9,bump:.4,cD:'#4a2a1c'},
ptDarl:{o:'petal',cA:'#8e2420',cB:'#6c1418',cR:'#4a0a12',cW:'#7c1a1c',rough:.45,trans:.9,bump:.6,cD:'#4a2a1c'},
sepDarl:{o:'petal',cA:'#d0d860',cB:'#b4c84c',cR:'#9db040',cW:'#d6dc6c',rough:.45,trans:1,bump:.4,cD:'#8a6a42'},
ptHel:{o:'petal',cA:'#f4efe6',cB:'#f0d4d0',cR:'#d88a98',cW:'#f6e6e4',rough:.5,trans:1,bump:.4,cD:'#6b4a3a'},
ptPingL:{o:'petal',cA:'#f6e8f4',cB:'#e07ad0',cR:'#a01a94',cW:'#d63cc4',rough:.45,trans:1,bump:.5,cD:'#5a3a3a'},
ptUtr:{o:'petal',cA:'#f4f4f8',cB:'#e2def0',cR:'#a894cc',cW:'#eceaf6',rough:.55,trans:1,bump:.4,cD:'#8a7a6a'},
ptNep:{o:'petal',cA:'#a9803a',cB:'#8a4a2a',cR:'#7a2a1c',cW:'#a4622e',rough:.5,trans:.7,bump:.4,cD:'#4a2a1c'},
anth:{o:'plain',cA:'#f2dc4a',cB:'#dcbc30',cR:'#d8b42c',rough:.7,trans:.3,bump:.6,cD:'#5a3a20',mv:0,mc:1.4},
pod:{o:'plain',cA:'#b4b850',cB:'#7c8f34',cR:'#6b4a2a',rough:.5,trans:.2,bump:.8,cD:'#5a4028'}
};
function surf(k,f,g){
  const v=f&&FORMS[f]&&FORMS[f].mat&&FORMS[f].mat[k],s=v?{...SURF[k],...v}:SURF[k],P=paintFor(s.o);
  const m=leafMaterial({...s,tO:tex(s.o),tI:s.i?tex(s.i):null,tw:P[0],th:P[1],glass:g});m.sk=[k,f];return m;
}
