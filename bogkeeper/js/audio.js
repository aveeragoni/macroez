'use strict';
/* Bogkeeper: every sound is made here from noise and tones. Nothing plays until the first click. */
const Snd={
  vol:.7,on:false,
  start(){
    if(this.c){if(this.c.state==='suspended')this.c.resume().catch(()=>{});return}
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{this.c=new A()}catch(e){return}
    const c=this.c,m=this.m=c.createGain();m.gain.value=this.vol;const lim=c.createDynamicsCompressor();lim.threshold.value=-10;m.connect(lim);lim.connect(c.destination);
    const n=this.nb=c.createBuffer(1,c.sampleRate*4,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const p=this.pb=c.createBuffer(1,c.sampleRate*6,c.sampleRate),e=p.getChannelData(0);let a=0,b=0;for(let i=0;i<e.length;i++){const w=Math.random()*2-1;a=.985*a+.015*w;b=.997*b+.003*w;e[i]=(a*5+b*9)*.5}
    // a small glassy room
    const ir=c.createBuffer(2,c.sampleRate*.9,c.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3.6)}const rv=c.createConvolver();rv.buffer=ir;const rg=c.createGain();rg.gain.value=.16;rv.connect(rg);rg.connect(m);this.rv=rv;
    this.wind=this.loop(this.pb,'lowpass',420,.5);this.rain=this.loop(this.nb,'bandpass',2600,.35);this.rain2=this.loop(this.pb,'highpass',700,.4);this.pourL=this.loop(this.nb,'bandpass',950,1.1);this.mistL=this.loop(this.nb,'highpass',4200,.6);this.hum=this.loop(this.pb,'bandpass',150,3);this.buzz=this.saw();this.on=true;this.next=0;
  },
  loop(buf,t,f,q){const c=this.c,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=buf;s.loop=true;b.type=t;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b);b.connect(g);g.connect(this.m);s.start(0,Math.random()*3);return{g:g.gain,f:b.frequency}},
  saw(){const c=this.c,o=c.createOscillator(),o2=c.createOscillator(),b=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o2.type='sawtooth';o.frequency.value=196;o2.frequency.value=203;b.type='bandpass';b.frequency.value=620;b.Q.value=1;g.gain.value=0;o.connect(b);o2.connect(b);b.connect(g);g.connect(this.m);o.start();o2.start();return{g:g.gain,o:o.frequency,o2:o2.frequency}},
  set(p,v,t=.15){if(this.on)p.setTargetAtTime(v,this.c.currentTime,t)},
  setVol(v){this.vol=v;if(this.on)this.set(this.m.gain,v,.05)},
  tone(f0,f1,d,v,type='sine',at=0,wet=1){if(!this.on)return;const c=this.c,t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.012,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(this.m);if(wet)g.connect(this.rv);o.start(t);o.stop(t+d+.02)},
  hit(f,q,d,v,type='bandpass',at=0){if(!this.on)return;const c=this.c,t=c.currentTime+at,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(this.m);g.connect(this.rv);s.start(t,Math.random()*3);s.stop(t+d+.02)},
  snap(){this.hit(900,.8,.07,.55);this.hit(2600,1.2,.035,.30);this.tone(170,80,.09,.35,'sine',0)},
  slowSnap(){this.tone(52,150,1.25,.16,'sine');this.hit(240,.6,1.25,.07);this.hit(900,.8,.09,.6,'bandpass',1.28);this.hit(2600,1.2,.05,.32,'bandpass',1.28);this.tone(170,70,.16,.38,'sine',1.28)},
  swish(){this.hit(700,.7,.16,.16);this.hit(1500,.9,.12,.12,'bandpass',.06)},
  pop(){this.tone(340,760,.06,.16,'sine',.10);this.tone(900,1250,.07,.07,'triangle',.16)},
  plop(){this.tone(420,950,.07,.20);this.tone(260,170,.10,.14,'sine',.02)},
  snip(){this.hit(4200,2,.035,.30);this.hit(3100,3,.045,.34,'bandpass',.085);this.tone(2300,1900,.05,.04,'triangle',.09)},
  tick(){this.hit(1900,3,.028,.16)},
  ui(){this.hit(1400,4,.022,.10)},
  rustle(){for(let i=0;i<5;i++)this.hit(1500+Math.random()*1800,.8,.09,.10,'bandpass',i*.06+Math.random()*.03)},
  soil(){for(let i=0;i<9;i++)this.hit(380+Math.random()*700,.7,.13,.22,'bandpass',i*.09+Math.random()*.05)},
  good(){[523,659,784].forEach((f,i)=>this.tone(f,f,.5,.07,'triangle',i*.09))},
  coin(){this.tone(1180,1180,.16,.06,'triangle');this.tone(1570,1570,.24,.06,'triangle',.07)},
  fork(){this.tone(262,262,1.5,.14,'sine');this.tone(524,524,1.2,.05,'triangle')},
  bird(k){const b=this.c?Math.random()*.4+.5:0;if(k<.4){for(let i=0;i<3;i++)this.tone(3400+Math.random()*300,2500,.16,.018*b,'sine',i*.24)}   // pine warbler trill, chickadee, towhee
    else if(k<.7){const f=3900+Math.random()*300;this.tone(f,f,.30,.020*b,'sine');this.tone(f*.84,f*.83,.34,.020*b,'sine',.36)}else{for(let i=0;i<11;i++)this.tone(3100+i%2*260,2900,.045,.012*b,'sine',i*.062)}},
  step(T,o){                                             // o: rain, wind, day 0..1, temp, cab, fly
    if(!this.on||T<this.next)return;this.next=T+.12;const s=this;
    s.set(s.wind.g,.035+.09*o.wind);s.set(s.wind.f,300+260*Math.max(0,Math.sin(T*.31)*Math.sin(T*.17)),.6);s.set(s.rain.g,o.rain*.055);s.set(s.rain2.g,o.rain*.30);s.set(s.hum.g,o.cab*.30);
    s.set(s.buzz.g,o.fly*.030,.06);if(o.fly>0){const f=o.pitch*(1+.05*Math.sin(T*9));s.set(s.buzz.o,f,.05);s.set(s.buzz.o2,f*1.03,.05)}
    if(!o.steady&&o.rain<.25){if(o.day>.5&&Math.random()<.022)this.bird(Math.random());if(o.day<.3&&o.temp>13&&Math.random()<.34){const f=4300+o.temp*18;for(let i=0;i<3;i++)this.tone(f,f,.035,.007,'sine',i*.05,0)}}   // crickets chirp on warm nights
    if(o.rain>.3&&Math.random()<.5*o.rain)this.hit(1800+Math.random()*2600,4,.03,.05)
  }
};
