// S13 LINE: fogli che salgono dal basso (tendina con tutti gli orari, "Cambia fermata").
// Seguono il dito 1:1; quando li lasci decidono in base a quanto e quanto in fretta li hai spostati.
// Si chiudono tirandoli giù dalla parte alta, toccando la mappa scurita, con "Chiudi" o con Esc.
const $=id=>document.getElementById(id);
const CURVA='cubic-bezier(0.32,0.72,0,1)';   // curva dei fogli di iOS
const SOGLIA=0.11;                           // velocità (px/ms) che basta per aprire o chiudere
const pocoMoto=matchMedia('(prefers-reduced-motion: reduce)');
const aperti=new Set();

// Trascinamento con un dito solo; i pulsanti dentro la zona restano pulsanti.
function trascina(el,{inizio,muovi,fine}){
  let id=null,y0=0,ult=0,tUlt=0,mosso=false;
  el.addEventListener('pointerdown',e=>{
    if(id!==null||e.button>0||e.target.closest('button:not(.grab),input'))return;
    id=e.pointerId;y0=ult=e.clientY;tUlt=performance.now();mosso=false;el.setPointerCapture(id);inizio()});
  el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const dy=e.clientY-y0;
    if(Math.abs(dy)>4)mosso=true;if(mosso)muovi(dy);
    if(performance.now()-tUlt>16){ult=e.clientY;tUlt=performance.now()}});
  const stop=e=>{if(e.pointerId!==id)return;id=null;const dt=Math.max(1,performance.now()-tUlt);
    fine(e.clientY-y0,(e.clientY-ult)/dt,mosso)};
  el.addEventListener('pointerup',stop);el.addEventListener('pointercancel',stop);
}
// Oltre il bordo il foglio si muove sempre meno, invece di fermarsi di colpo.
const attrito=d=>d<0?-Math.sqrt(-d)*4:d;

// el, dim, cima (zona da trascinare), chiudi (pulsante), titolo (riceve il fuoco), maniglia (facoltativa:
// tirandola su il foglio si apre e parte da dove inizia il pannello, così sembra che si allunghi).
export function creaFoglio({el,dim,cima,chiudi,titolo,maniglia,quandoApre=()=>{},quandoChiude=()=>{}}){
  let aperto=false,ritorno=null,fine=0,giaSu=false;   // giaSu: il dito l'ha già portato su, si riparte da lì
  const E=$(el),D=$(dim);
  function chiusoY(){const top=parseFloat(getComputedStyle(E).top)||0,h=innerHeight-top;
    if(!maniglia)return h;
    const foglio=document.querySelector('.sheet').getBoundingClientRect().top-top;
    return Math.max(40,Math.min(h,foglio))}
  function metti(v,ms){const c=chiusoY();
    if(pocoMoto.matches){   // niente scorrimento: solo dissolvenza
      E.style.transition=ms?`opacity ${Math.min(ms,200)}ms ease`:'none';E.style.transform='none';E.style.opacity=v>=c-1?0:1}
    else{E.style.transition=ms?`transform ${ms}ms ${CURVA}`:'none';E.style.transform=`translateY(${v}px)`;E.style.opacity=1}
    D.style.transition=ms?`opacity ${ms}ms ease`:'none';D.style.opacity=String(Math.max(0,Math.min(1,1-v/c)))}
  function mostra(){clearTimeout(fine);E.hidden=false;D.hidden=false}
  function nascondi(ms){fine=setTimeout(()=>{if(!aperto){E.hidden=true;D.hidden=true}},ms+10)}
  function apri(){
    const prima=!aperto;
    if(prima){ritorno=ritorno||document.activeElement;mostra();if(!giaSu)metti(chiusoY(),0);E.offsetHeight}
    giaSu=false;
    aperto=true;aperti.add(api);document.documentElement.classList.add('tend-on');
    if(prima)quandoApre();
    metti(0,400);
    if(prima)$(titolo).focus({preventScroll:true});
  }
  function chiudiF(){
    if(!aperto&&E.hidden)return;
    aperto=false;aperti.delete(api);if(!aperti.size)document.documentElement.classList.remove('tend-on');
    metti(chiusoY(),250);nascondi(250);   // la chiusura è più rapida dell'apertura
    if(ritorno&&document.contains(ritorno))ritorno.focus({preventScroll:true});
    ritorno=null;quandoChiude();
  }
  const api={apri,chiudi:chiudiF,aperto:()=>aperto};
  if(maniglia){let c=0;const M=$(maniglia);
    trascina(M,{
      inizio:()=>{if(aperto)return;c=chiusoY();ritorno=M;giaSu=true;mostra();metti(c,0)},
      muovi:dy=>{if(aperto)return;let v=c+Math.min(0,dy);if(v<0)v=attrito(v);metti(v,0)},
      fine:(dy,v,mosso)=>{if(aperto)return;
        if(!mosso||-dy>70||-v>SOGLIA)apri();else{giaSu=false;metti(c,250);ritorno=null;nascondi(250)}}});
    M.addEventListener('click',e=>{if(e.detail===0)apri()});   // da tastiera (Invio o spazio)
  }
  trascina($(cima),{inizio:()=>{},muovi:dy=>metti(dy<0?attrito(dy):dy,0),
    fine:(dy,v,mosso)=>{if(!mosso)return;if(dy>110||v>SOGLIA)chiudiF();else metti(0,300)}});
  D.addEventListener('click',chiudiF);
  $(chiudi).addEventListener('click',chiudiF);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&aperto)chiudiF()});
  addEventListener('resize',()=>{if(!aperto&&!E.hidden)metti(chiusoY(),0)});
  return api;
}
