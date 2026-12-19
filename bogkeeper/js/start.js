'use strict';
/* Bogkeeper: starting a new greenhouse. Choose where it stands (the climate outside) and how hard it is: the usual game, with one easy young plant to
   begin with, or Real life mode (real.js). Everything else has to be bought, bred or found. Nepenthes go straight up in a hanging basket. */
const STARTERS=['ventrata','dionaea','capensis','ping','purpurea','utricularia'];
const EASE=['','Easy','Fairly easy','Takes care','Difficult'];
const startWhere=K=>{const{sp}=kind(K),s=SP(kind(K));return s.place==='hook'?'up in a hanging basket in the warm house':['heliamphora','cephalotus','darlingtonia'].includes(sp)?'in the cool cabinet':s.dorm==='cold'?'on the cold house bench':'on the warm house bench'};
Object.assign(UI.A,{
  streal(v){UI.st.real=v==='1';UI.sheet('start')},
  stclim(v){UI.st.clim=v;UI.sheet('start')},
  stkind(v){UI.st.kind=v;UI.sheet('start')},
  stseed(v){UI.st.seed=v==='1';UI.sheet('start')},
  begin(v,b){const S=UI.st;if(!S)return;if(!W.unpicked&&W.t>.05&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Click again: this replaces your greenhouse';return}
    UI.sheet(null);if(S.real){Play.away=true;restart(false,false,{clim:S.clim,real:1})}else restart(false,S.seed,{clim:S.clim,kind:S.kind});UI.sheet('hello')}});
