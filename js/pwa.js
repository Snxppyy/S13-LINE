// S13 LINE: funzioni da app installabile (PWA).
// Stato della rete, messaggio di installazione, service worker e pulsante "Aggiorna".
import {T} from './testi.js';
const $=id=>document.getElementById(id);
// Chiude una barra ("Installa") con una breve dissolvenza invece di farla sparire di colpo.
const chiudiBarra=el=>{el.classList.add('via');setTimeout(()=>{el.classList.add('hide');el.classList.remove('via')},150)};

// Indicatore in fondo alla pagina: online / offline.
export function net(){const on=navigator.onLine;$('net').textContent=on?T().netOn:T().netOff;$('net').classList.toggle('off',!on)}

// Avvia tutto. applyLang serve per tradurre il messaggio di installazione su iPhone.
export function initPwa(applyLang){
addEventListener('online',net);addEventListener('offline',net);net();
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let dismissed=false;try{dismissed=localStorage.getItem('s13-install-no')==='1'}catch(e){}
let deferred=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;if(!standalone&&!dismissed)$('install').classList.remove('hide')});
$('installBtn').addEventListener('click',async()=>{if(!deferred)return;deferred.prompt();await deferred.userChoice;deferred=null;chiudiBarra($('install'))});
$('installNo').addEventListener('click',()=>{chiudiBarra($('install'));try{localStorage.setItem('s13-install-no','1')}catch(e){}});
addEventListener('appinstalled',()=>chiudiBarra($('install')));
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(ios&&!standalone&&!dismissed){$('installTxt').dataset.t='installIos';$('installBtn').classList.add('hide');$('installNo').dataset.t='ok';applyLang();$('install').classList.remove('hide')}
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  let wantReload=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(wantReload){wantReload=false;location.reload()}});
  // Aggiornamento da solo: se la versione nuova arriva entro 15 secondi dall'apertura (o dal ritorno sull'app)
  // e non hai ancora toccato niente, l'app si ricarica già aggiornata. Se stai usando la pagina, compare la barra
  // "Aggiorna" e decidi tu, così niente cambia sotto gli occhi mentre leggi un orario.
  let aperta=performance.now(),toccata=false;
  for(const ev of ['pointerdown','keydown','wheel','touchstart'])addEventListener(ev,()=>{toccata=true},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){aperta=performance.now();toccata=false}});
  const daSola=()=>!toccata&&!document.hidden&&performance.now()-aperta<15000;
  navigator.serviceWorker.register('sw.js').then(reg=>{
    const offer=w=>{if(daSola()){wantReload=true;w.postMessage('skipWaiting');return}
      $('update').classList.remove('hide');$('reload').onclick=()=>{wantReload=true;w.postMessage('skipWaiting')}};
    if(reg.waiting&&navigator.serviceWorker.controller)offer(reg.waiting);
    reg.addEventListener('updatefound',()=>{const w=reg.installing;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)offer(w)})});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})});
  }).catch(()=>{});
}
}
