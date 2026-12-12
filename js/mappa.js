// S13 LINE: mappa di sfondo in alto. Disegnata dal sito con le strade di OpenStreetMap salvate in
// js/mappa/lecce-strade.js (© OpenStreetMap contributors, ODbL): nessuna richiesta esterna,
// la posizione resta sul telefono. La mappa è solo sfondo: non si tocca e non si sposta col dito.
import {MAPPA} from './mappa/lecce-strade.js';
import {STOPS} from './calcolo.js';

const NS='http://www.w3.org/2000/svg';
const $=id=>document.getElementById(id);
// Da latitudine/longitudine a metri (x verso est, y verso sud), come nel file delle strade.
export const metri=(lat,lon)=>[(lon-MAPPA.O[1])*MAPPA.K*111320,(MAPPA.O[0]-lat)*110540];
const tracce=s=>s.split(';').map(l=>'M'+l.replace(/ /g,'L')).join('');
// Fermate nell'ordine della linea, per scrivere il nome di quella scelta e delle due accanto.
const ORDINE=['City Terminal','Calasso','Porta Napoli','Università','Porta Rudiae','Diaz','De Jacobis','P.le Rudiae','Massaglia','Monteroni','Casermette','Torre Mozza','Alvar Aalto','Ospedale Città di Lecce','Ecotekne-Campus','Ecotekne-Orto Botanico','Ecotekne-Economia','Ecotekne-Isufi','Ecotekne-Ingegneria','Ecotekne-Fiorini'];

let vista=null,anim=0,ultimo={},punti=null,coperto=28;
const pocoMoto=matchMedia('(prefers-reduced-motion: reduce)');

export function initMappa(){
  const base=$('mapBase');
  base.innerHTML=`<rect class="mg" x="-4000" y="-4000" width="${MAPPA.W+8000}" height="${MAPPA.H+8000}"/>`+
    [['pedonali','ms mp'],['normali','ms'],['principali','ms mM'],['veloci','ms mM']].map(([k,c])=>`<path class="${c}" vector-effect="non-scaling-stroke" d="${tracce(MAPPA[k])}"/>`).join('')+
    `<path class="mr" vector-effect="non-scaling-stroke" d="${tracce(MAPPA.linea)}"/>`;
  addEventListener('resize',()=>{if(vista)disegna(vista)});
}

// Riquadro visibile della mappa: in alto c'è l'intestazione, in basso il pannello che la copre (di più sui telefoni piccoli).
function area(){const r=$('map').getBoundingClientRect();return {w:r.width,h:r.height,top:64,bottom:Math.min(r.height-64-60,coperto+12),side:28}}
// Il pannello dice dove inizia (px dall'alto dello schermo): la mappa inquadra di nuovo la parte che resta visibile.
// anima: il foglio si è fermato su un'altra fase, la mappa si sposta con lo stesso movimento del cambio di fermata.
export function bordoMappa(px,anima){const h=$('map').getBoundingClientRect().height,c=Math.max(28,Math.round(h-px));
  if(c===coperto)return;coperto=c;$('map').style.setProperty('--coperto',c+'px');
  if(punti)vai(inquadra(punti),anima?350:0)}

// Vista che inquadra i punti dati (in metri), con margini e uno zoom minimo e massimo.
function inquadra(punti){
  const a=area(),xs=punti.map(p=>p[0]),ys=punti.map(p=>p[1]);
  const minx=Math.min(...xs),maxx=Math.max(...xs),miny=Math.min(...ys),maxy=Math.max(...ys);
  const uw=a.w-2*a.side,uh=a.h-a.top-a.bottom;
  let mpp=Math.max((maxx-minx)/uw,(maxy-miny)/uh,1.3);   // metri per pixel (1,3 = zoom massimo)
  mpp=Math.min(mpp,25);
  const cx=(minx+maxx)/2,cy=(miny+maxy)/2;
  // il centro dei punti va al centro della parte libera, non della mappa intera
  return {x:cx-(a.side+uw/2)*mpp,y:cy-(a.top+uh/2)*mpp,mpp};
}

function disegna(v){
  vista=v;const a=area();
  $('mapBase').setAttribute('viewBox',`${v.x} ${v.y} ${a.w*v.mpp} ${a.h*v.mpp}`);
  const px=p=>[(p[0]-v.x)/v.mpp,(p[1]-v.y)/v.mpp];
  const {stop,user,route}=ultimo;let o='';
  // percorso a piedi (sulle strade, o in linea retta se non si trova), poi fermate, nomi e il pallino blu
  if(stop&&user){const pts=(route||[user,stop.m]).map(px);o+=`<polyline class="mw" points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}"/>`}
  const vicine=new Set();
  if(stop){const i=ORDINE.indexOf(stop.name);[i-1,i+1].forEach(j=>{if(ORDINE[j])vicine.add(ORDINE[j])})}
  for(const s of STOPS){if(s.lat==null)continue;const [x,y]=px(metri(s.lat,s.lon));
    if(x<-20||y<-20||x>a.w+20||y>a.h+20)continue;
    const on=stop&&s.name===stop.name;
    o+=`<circle class="mf${on?' on':''}" cx="${x}" cy="${y}" r="${on?9:5}"/>`;
    if((on||vicine.has(s.name))&&y>a.top-6){   // niente nomi sotto l'intestazione
     const n=s.name.replace('Ospedale Città di Lecce','Ospedale').replace('Ecotekne-','');
      const sx=x>a.w*0.6?-14:14;o+=`<text class="ml${on?' on':''}" x="${x+sx}" y="${y+5}" text-anchor="${sx<0?'end':'start'}">${n}</text>`}}
  if(user){const [x,y]=px(user),op=ultimo.fade?Math.min(1,(performance.now()-ultimo.fade)/200):1;
    o+=`<g class="mu" opacity="${op}"><circle class="mh" cx="${x}" cy="${y}" r="18"/><circle class="mi" cx="${x}" cy="${y}" r="7"/></g>`}
  $('mapOv').setAttribute('viewBox',`0 0 ${a.w} ${a.h}`);
  $('mapOv').innerHTML=o;
}

const curva=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;   // lenta-veloce-lenta, per lo spostamento

// Mostra la fermata scelta e, se sei vicino, te e il percorso a piedi (punti in metri).
// anima: true = è arrivata la posizione (500 ms); 'fermata' = hai cambiato fermata (350 ms); false = subito.
export function mostraMappa({stop,user,route,anima}){
  const cera=ultimo.user;
  ultimo={stop:stop&&stop.lat!=null?{name:stop.name,m:metri(stop.lat,stop.lon)}:null,user:user?metri(user.lat,user.lon):null,route:user&&route?route:null};
  if(ultimo.stop&&ultimo.user)punti=[ultimo.stop.m,ultimo.user,...(ultimo.route||[])];
  else if(ultimo.stop){const [x,y]=ultimo.stop.m;punti=[[x-220,y-160],[x+220,y+160]]}
  else{const ls=STOPS.filter(s=>s.lat!=null).map(s=>metri(s.lat,s.lon));punti=ls}
  if(anima&&!cera&&vista&&!pocoMoto.matches)ultimo.fade=performance.now();   // il pallino blu, se compare ora, arriva in dissolvenza (200 ms) mentre la mappa si sposta
  vai(inquadra(punti),!anima?0:anima==='fermata'?350:500);
}
// Porta la mappa alla vista "fine" in dur ms (0 = subito; con "riduci movimento" sempre subito).
function vai(fine,dur){
  cancelAnimationFrame(anim);
  if(!dur||!vista||pocoMoto.matches){disegna(fine);return}
  const da={...vista},t0=performance.now();
  const passo=now=>{const t=Math.min(1,(now-t0)/dur),k=curva(t);
    disegna({x:da.x+(fine.x-da.x)*k,y:da.y+(fine.y-da.y)*k,mpp:da.mpp+(fine.mpp-da.mpp)*k});
    if(t<1)anim=requestAnimationFrame(passo)};
  anim=requestAnimationFrame(passo);
}
