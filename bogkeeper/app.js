'use strict';
/* Bogkeeper outside claude.ai: on macroez.com it installs as an app and works offline, and in the Windows app (Bogkeeper.exe)
   every save also goes to a file on the computer. Either way you can save to a file and open one again. */
(function(){
const APP=location.hostname==='127.0.0.1'&&/[?&]app\b/.test(location.search);   // opened by Bogkeeper.exe
let install=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;if(location.hash==='#install')offer()});
addEventListener('appinstalled',()=>{install=null;const b=document.getElementById('instb');if(b)b.remove();UI.say&&UI.say('Bogkeeper is installed. Open it like any other app.')});
if(!APP&&'serviceWorker'in navigator){const had=!!navigator.serviceWorker.controller,t0=Date.now();let done=false;addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{}));
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had||done)return;done=true;if(Date.now()-t0<25000){try{Save.write()}catch(e){}location.reload()}else UI.say&&UI.say('A new version of Bogkeeper is ready. It loads next time you open the game.')})}
function offer(){if(!install||document.getElementById('instb'))return;const b=document.createElement('button');b.id='instb';b.textContent='Install Bogkeeper as an app';b.onclick=()=>doInstall();document.body.appendChild(b)}
async function doInstall(){if(!install)return UI.say('Your browser can install it from its menu: look for “Install app” or “Add to Home Screen”.');install.prompt();try{await install.userChoice}catch(e){}install=null;const b=document.getElementById('instb');if(b)b.remove()}

/* the Windows app keeps a copy of the save in %APPDATA%\Bogkeeper */
if(APP){const W0=Save.write.bind(Save);let last=0,tm=0;const send=()=>{tm=0;last=Date.now();try{fetch('/api/save',{method:'POST',body:Save.pack(),keepalive:true}).catch(()=>{})}catch(e){}};
  Save.write=function(){W0();if(!tm)tm=setTimeout(send,Math.max(0,4000-(Date.now()-last)))};
  addEventListener('pagehide',()=>{try{navigator.sendBeacon('/api/save',Save.pack())}catch(e){}});
  setInterval(()=>fetch('/api/ping',{method:'POST'}).catch(()=>{}),15000)}

/* Settings: save to a file, open a save file, install */
const S0=UI.sheet.bind(UI);UI.sheet=function(k){S0(k);if(k!=='set')return;const b=document.querySelector('#sheet [data-a="paste"]');if(!b||document.querySelector('#sheet [data-a="savefile"]'))return;
  b.insertAdjacentHTML('afterend','<button data-a="savefile">Save to a file</button><button data-a="loadfile">Open a save file</button>'+(!APP&&install?'<button data-a="install">Install as an app</button>':''))};
Object.assign(UI.A,{
  savefile(){const a=document.createElement('a'),d=new Date(),n='Bogkeeper '+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'.bogkeeper';
    a.href=URL.createObjectURL(new Blob([Save.pack()],{type:'application/json'}));a.download=n;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);UI.say('Saved as '+n+'.')},
  loadfile(){const i=document.createElement('input');i.type='file';i.accept='.bogkeeper,.json,.txt';i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;try{let t=(await f.text()).trim();if(t.startsWith('BOG1.'))t=await Save.load(t);
      const d=Save.read(t);for(const v of Views.map.values())v.dispose();Views.map.clear();setUnder(false);Farm.sync();quality(Play.quality==='auto'?'high':Play.quality);if(d.q==='auto')Play.quality='auto';Views.hurry=true;Views.sync(.001,0);Views.hurry=false;
      UI.sheet(null);FP.place(d.fp||null);UI.all();Save.write();UI.say('Greenhouse loaded from '+f.name+'.')}catch(e){UI.say('That file isn’t a Bogkeeper save.')}};i.click()},
  install(){doInstall()}});

/* start: in the Windows app, use whichever save is newer, the browser's or the file's */
async function start(){let save=null;
  if(APP){try{const r=await fetch('/api/save',{cache:'no-store'});if(r.ok){const t=await r.text(),f=JSON.parse(t);let l=null;try{const s=localStorage.getItem(KEY);if(s)l=JSON.parse(s)}catch(e){}if(f&&f.w&&(!l||(f.at||0)>(l.at||0)))save=t}}catch(e){}}
  boot(save?{save}:{});if(location.hash==='#install')setTimeout(offer,1500)}
start();
})();
