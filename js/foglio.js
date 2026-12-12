// S13 LINE: fogli che salgono dal basso. Il pannello della fermata (foglio unico: tirato su mostra tutti gli orari)
// e il foglio "Cambia fermata". Seguono il dito 1:1; quando li lasci decidono in base a quanto e quanto in fretta
// li hai spostati. Si chiudono tirandoli giù, toccando la mappa scurita, con "Chiudi" (o la maniglia) o con Esc.
const $=id=>document.getElementById(id);
const SOGLIA=0.11;                           // velocità (px/ms) che basta per aprire o chiudere
const pocoMoto=matchMedia('(prefers-reduced-motion: reduce)');
const aperti=new Set();

// Velocità del dito (px/ms, negativa = verso l'alto) negli ultimi 100 ms di movimento; 0 se si è fermato prima di staccare.
// Non si usa il punto in cui il dito si stacca: è quasi sempre uguale all'ultimo movimento e darebbe velocità zero.
function campiona(c,y){const t=performance.now();c.push([y,t]);while(c.length>2&&t-c[0][1]>100)c.shift()}
function velocita(c){if(c.length<2)return 0;const a=c[0],b=c[c.length-1];
  if(performance.now()-b[1]>80)return 0;return (b[0]-a[0])/Math.max(1,b[1]-a[1])}
// Trascinamento con un dito solo; i pulsanti dentro la zona restano pulsanti.
function trascina(el,{inizio,muovi,fine}){
  let id=null,y0=0,c=[],mosso=false;
  el.addEventListener('pointerdown',e=>{
    if(id!==null||e.button>0||e.target.closest('button,input'))return;
    id=e.pointerId;y0=e.clientY;c=[];campiona(c,y0);mosso=false;el.setPointerCapture(id);inizio()});
  el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const dy=e.clientY-y0;
    if(Math.abs(dy)>4)mosso=true;if(mosso)muovi(dy);campiona(c,e.clientY)});
  const stop=e=>{if(e.pointerId!==id)return;id=null;
    fine(e.clientY-y0,velocita(c),mosso)};
  el.addEventListener('pointerup',stop);el.addEventListener('pointercancel',stop);
}
// Oltre il bordo il foglio si muove sempre meno, invece di fermarsi di colpo.
const attrito=d=>d<0?-Math.sqrt(-d)*4:d;

// Molla senza rimbalzo che muove i fogli. Parte sempre dalla posizione e dalla velocità che il foglio ha in quel
// momento: così ogni movimento si può interrompere a metà (afferrarlo, chiuderlo mentre si apre, riaprirlo mentre
// si chiude) e riparte da dov'è, senza salti; lasciato con un colpo, il foglio continua alla stessa velocità.
// applica(y): disegna il foglio in y (px); fermo(y): la molla si è fermata. tempo: secondi, più o meno, per arrivare.
function creaMolla(applica,fermo=()=>{}){
  let x=0,v=0,meta=0,w=15,raf=0,tPrec=0;   // posizione (px), velocità (px/s), arrivo, rigidità
  function passo(t){const dt=Math.max(0,Math.min(0.032,(t-tPrec)/1000));tPrec=t;
    // smorzamento critico, calcolato esatto: arriva senza oscillare, qualunque sia la velocità di partenza
    const d=x-meta,k=v+w*d,e=Math.exp(-w*dt);
    x=meta+(d+k*dt)*e;v=(v-k*w*dt)*e;
    if(Math.abs(x-meta)<0.5&&Math.abs(v)<20){x=meta;v=0;raf=0;applica(x);fermo(x);return}
    applica(x);raf=requestAnimationFrame(passo)}
  return {
    vai(m,vel,tempo=0.35){meta=m;if(vel!==undefined)v=vel;w=6/tempo;   // senza vel tiene la velocità che ha
      if(!raf){tPrec=performance.now();raf=requestAnimationFrame(passo)}},
    salta(m){cancelAnimationFrame(raf);raf=0;x=meta=m;v=0;applica(m);fermo(m)},   // subito, senza movimento
    ferma(){cancelAnimationFrame(raf);raf=0;v=0},   // si ferma dov'è (quando lo afferri)
    pos:()=>x}
}

// el, dim, cima (zona da trascinare), chiudi (pulsante), titolo (riceve il fuoco).
export function creaFoglio({el,dim,cima,chiudi,titolo,quandoApre=()=>{},quandoChiude=()=>{}}){
  let aperto=false,ritorno=null,fine=0,y=0;
  const E=$(el),D=$(dim);
  function chiusoY(){const top=parseFloat(getComputedStyle(E).top)||0;return innerHeight-top}
  // il velo scuro dipende dalla posizione del foglio, fotogramma per fotogramma
  function disegna(v){y=v;E.style.transform=`translateY(${v}px)`;D.style.opacity=String(Math.max(0,Math.min(1,1-v/chiusoY())))}
  const molla=creaMolla(disegna,()=>{if(!aperto){E.hidden=true;D.hidden=true}});
  // tempo: secondi (0 = subito); vel: velocità di partenza (px/ms) se arriva da un trascinamento
  function metti(v,tempo,vel){
    if(pocoMoto.matches){   // "riduci movimento": niente scorrimento, solo dissolvenza
      molla.ferma();y=v;const vis=v<chiusoY()-1;
      E.style.transform='none';E.style.transition=D.style.transition=tempo?'opacity 200ms ease':'none';
      E.style.opacity=D.style.opacity=vis?1:0;clearTimeout(fine);
      if(!vis)fine=setTimeout(()=>{if(!aperto){E.hidden=true;D.hidden=true}},tempo?210:0);return}
    E.style.transition=D.style.transition='none';E.style.opacity=1;
    if(tempo)molla.vai(v,vel===undefined?undefined:vel*1000,tempo);else molla.salta(v)}
  function apri(){
    const prima=!aperto;
    if(prima)ritorno=ritorno||document.activeElement;
    aperto=true;aperti.add(api);document.documentElement.classList.add('tend-on');
    clearTimeout(fine);D.style.pointerEvents='';
    // parte dal basso solo se era nascosto; se si stava chiudendo, risale da dov'è
    if(E.hidden){E.hidden=false;D.hidden=false;metti(chiusoY(),0)}
    if(prima)quandoApre();
    metti(0,0.4);
    if(prima)$(titolo).focus({preventScroll:true});
  }
  function chiudiF(vel){
    if(!aperto)return;
    aperto=false;aperti.delete(api);if(!aperti.size)document.documentElement.classList.remove('tend-on');
    D.style.pointerEvents='none';   // mentre scende, i tocchi passano già alla pagina dietro
    metti(chiusoY(),0.3,vel);   // la chiusura è più rapida dell'apertura
    if(ritorno&&document.contains(ritorno))ritorno.focus({preventScroll:true});
    ritorno=null;quandoChiude();
  }
  const api={apri,chiudi:()=>chiudiF(),aperto:()=>aperto};
  // afferrandolo si ferma dov'è e da lì segue il dito; un tocco senza trascinare lo lascia continuare
  let base=0;
  trascina($(cima),{inizio:()=>{molla.ferma();base=y},muovi:dy=>{const v=base+dy;metti(v<0?attrito(v):v,0)},
    fine:(dy,v,mosso)=>{if(!mosso){metti(aperto?0:chiusoY(),aperto?0.4:0.3);return}
      if(base+dy>110||v>SOGLIA)chiudiF(v);else metti(0,0.3,v)}});
  D.addEventListener('click',()=>chiudiF());
  $(chiudi).addEventListener('click',()=>chiudiF());
  addEventListener('keydown',e=>{if(e.key==='Escape'&&aperto)chiudiF()});
  addEventListener('resize',()=>{if(!aperto&&!E.hidden)metti(chiusoY(),0)});
  return api;
}

// --- Pannello della fermata: un foglio unico a tre fasi ---
// Il pannello è in ordine di importanza e il foglio ne mostra solo l'inizio:
//   fase 1 (all'apertura, bassa): fino al segno .f1 (nome, direzione, prossimo filobus);
//   fase 2 (media): tutto il pannello (#out);
//   fase 3 (alta): tutto lo schermo; il foglio scorre e sotto il pannello ci sono tutti gli orari.
// Le fasi sono spostamenti verso il basso in px (0 = fase 3). Il foglio segue il dito da qualsiasi punto
// (su un pulsante: un tocco preme, un trascinamento sposta; in orizzontale scorre la fila dei preferiti) e quando
// lo lasci va alla fase più vicina a dove sarebbe arrivato con la sua velocità. In fase 3 si scende tirando giù
// dall'inizio. Maniglia: sale di una fase (dalla 3 torna alla 1). Esc e tocco sulla mappa scurita: fase 1.
// attivo(): se il foglio si può aprire; bordo(px): dove finisce la mappa visibile (per inquadrarla);
// dove(px): dove si trova il bordo alto del foglio, a ogni fotogramma.
export function creaPannello({sheet,dim,maniglia,osserva=[],attivo=()=>true,bordo=()=>{},dove=()=>{},quandoApre=()=>{}}){
  const S=$(sheet),D=$(dim),M=$(maniglia);
  let F=[0],n=0,y=null,g=null,ultimoBordo=null,tC=0;   // F: fasi dalla più bassa alla più alta; n: fase attuale
  const cima=()=>parseFloat(getComputedStyle(S).top)||0;
  const su=()=>n===F.length-1&&F.length>1;
  function calcola(){const t=tC=cima(),out=$('out'),sb=$('sbp').offsetHeight,h=innerHeight-t;
    // spostamento per vedere fino a px dall'alto del foglio, con "sotto" px di margine (più il bordo sicuro in basso)
    const vede=(px,sotto)=>Math.round(Math.max(0,h-(px+sotto+sb)));
    const segno=out.querySelector('.f1'),fondo=out.offsetTop+out.offsetHeight;
    if(!attivo()||!segno)return [vede(fondo,16)];   // prima apertura: una fase sola
    // fase 1: fino al segno .f1, cioè 10 px sotto il numero grande (la fase 2 inizia proprio lì)
    const f1=vede(segno.offsetTop,0),f2=vede(fondo,16),f=[f1];
    if(f2>0&&f1-f2>=60)f.push(f2);   // fase 2 solo se è davvero diversa dalla 1 e dalla 3
    f.push(0);return f}
  // velo scuro: nullo fino alla fase 2, pieno in fase 3
  function velo(v){const base=F.length>2?F[F.length-2]:F[0];return base>0?Math.max(0,Math.min(1,1-v/base)):0}
  // il velo scuro dipende dalla posizione del foglio, fotogramma per fotogramma (un solo valore, mai disallineati)
  function disegna(v){y=v;S.style.transform=`translateY(${v}px)`;const p=velo(v);D.style.opacity=String(p);if(p>0)D.hidden=false;dove(v+tC)}
  const molla=creaMolla(disegna,v=>{if(velo(v)===0&&!g)D.hidden=true});
  // tempo: secondi (0 o "riduci movimento" = subito); vel: velocità di partenza (px/ms) dopo un trascinamento
  function metti(v,tempo,vel){if(!tempo||pocoMoto.matches)molla.salta(v);else molla.vai(v,vel===undefined?undefined:vel*1000,tempo)}
  // la mappa si reinquadra solo quando il foglio si ferma, non mentre lo trascini
  function avvisaBordo(anima){const b=Math.round(F[n]+cima());if(b!==ultimoBordo){ultimoBordo=b;bordo(b,anima)}}
  function vaiA(k,vel){const prima=n,eraSu=su();n=Math.max(0,Math.min(F.length-1,k));
    S.classList.toggle('su',su());M.setAttribute('aria-expanded',String(su()));
    D.style.pointerEvents=su()?'':'none';   // mentre scende, i tocchi passano già alla pagina dietro
    metti(F[n],F[n]<(y??F[n])?0.4:0.3,vel);   // salire più piano, scendere più svelto
    if(eraSu&&!su())S.scrollTo({top:0,behavior:pocoMoto.matches?'auto':'smooth'});
    if(n>prima)quandoApre();
    avvisaBordo(true)}
  function aggiorna(){const vecchie=F,nuove=calcola(),primaVolta=y===null;
    if(nuove.length!==vecchie.length&&!primaVolta){   // cambia il numero di fasi: resta "in alto" se eri in alto
      n=su()?nuove.length-1:Math.min(n,nuove.length-2<0?0:nuove.length-2)}
    F=nuove;if(n>F.length-1)n=F.length-1;
    if(!(g&&g.modo==='drag')&&(primaVolta||F[n]!==y)){S.classList.toggle('su',su());D.style.pointerEvents=su()?'':'none';metti(F[n],primaVolta?0:0.3)}
    avvisaBordo(!primaVolta)}
  const apri=()=>{if(attivo())vaiA(F.length-1)};
  // Torna alla fase 1. Se il fuoco era su qualcosa che finirà fuori vista, passa alla maniglia.
  const chiudi=()=>{if(n===0)return;vaiA(0);
    const a=document.activeElement,segno=$('out').querySelector('.f1');
    if(segno&&S.contains(a)&&a!==M&&!(a.compareDocumentPosition(segno)&Node.DOCUMENT_POSITION_FOLLOWING))M.focus({preventScroll:true})};
  // Trascinamento (dito o mouse)
  S.addEventListener('pointerdown',e=>{
    if(g||e.button>0||!attivo()||F.length<2||e.target.closest('input,select,textarea'))return;
    g={id:e.pointerId,x0:e.clientX,y0:e.clientY,base:y,su:su(),scroll:S.scrollTop,modo:'?',c:[]}});
  // Quando il trascinamento parte, il foglio si ferma dov'è (anche a metà di un movimento) e da lì segue il dito.
  S.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;
    if(g.modo==='?'){const dx=e.clientX-g.x0,dy=e.clientY-g.y0;if(Math.hypot(dx,dy)<6)return;
      if(Math.abs(dx)>Math.abs(dy)||(g.su&&!(g.scroll<=0&&dy>0)))g.modo='no';   // fila dei preferiti, o orari da scorrere
      else{g.modo='drag';molla.ferma();g.base=molla.pos();g.y0=e.clientY;S.classList.add('tira');try{S.setPointerCapture(g.id)}catch(err){}}}
    if(g.modo!=='drag')return;
    const basso=F[0];let v=g.base+e.clientY-g.y0;
    if(v<0)v=attrito(v);else if(v>basso)v=basso+Math.sqrt(v-basso)*4;   // oltre la fase più alta o più bassa si muove sempre meno
    metti(v,0);campiona(g.c,e.clientY)});
  const lascia=e=>{if(!g||e.pointerId!==g.id)return;const G=g;g=null;S.classList.remove('tira');
    if(G.modo!=='drag')return;
    // il tocco che ha spostato il foglio non deve anche premere il pulsante da cui è partito
    const ferma=ev=>{ev.stopPropagation();ev.preventDefault()};
    S.addEventListener('click',ferma,{capture:true,once:true});setTimeout(()=>S.removeEventListener('click',ferma,{capture:true}),0);
    if(e.type==='pointercancel'){vaiA(n);return}
    const vel=velocita(G.c);
    // dove sarebbe arrivato con la sua velocità: si va alla fase più vicina a quel punto
    const meta=y+vel*180;let k=0;F.forEach((f,i)=>{if(Math.abs(f-meta)<Math.abs(F[k]-meta))k=i});
    // un colpo veloce porta almeno alla fase successiva in quella direzione (indici: più alto = più su)
    const da=F.reduce((b,f,i)=>Math.abs(f-G.base)<Math.abs(F[b]-G.base)?i:b,0);
    if(vel<-SOGLIA&&k<=da)k=Math.min(F.length-1,da+1);
    if(vel>SOGLIA&&k>=da)k=Math.max(0,da-1);
    vaiA(k,vel)};   // la molla parte con la velocità del dito
  S.addEventListener('pointerup',lascia);S.addEventListener('pointercancel',lascia);
  // Sul telefono: in fase 3, tirando giù dall'inizio il browser non deve scorrere, deve muoversi il foglio.
  S.addEventListener('touchmove',e=>{if(!g)return;
    if(g.modo==='drag'){e.preventDefault();return}
    if(g.modo==='?'&&g.su&&g.scroll<=0){const t=e.touches[0],dy=t.clientY-g.y0;if(dy>0&&dy>=Math.abs(t.clientX-g.x0))e.preventDefault()}},{passive:false});
  // Rotellina del mouse verso il basso sul foglio non ancora in alto: sale di una fase.
  let ruota=0;
  S.addEventListener('wheel',e=>{if(su()||e.deltaY<=8||performance.now()-ruota<400)return;ruota=performance.now();vaiA(n+1)},{passive:true});
  // Con Tab su qualcosa che il foglio non mostra ancora, il foglio sale fino a mostrarlo.
  S.addEventListener('focusin',e=>{if(su()||!attivo())return;S.scrollTop=0;   // il browser può averlo fatto scorrere
    const b=e.target.getBoundingClientRect().bottom;if(b<=innerHeight-$('sbp').offsetHeight)return;
    const out=$('out');vaiA(out.contains(e.target)&&F.length>2?F.length-2:F.length-1)});
  M.addEventListener('click',()=>{su()?chiudi():vaiA(n+1)});
  D.addEventListener('click',chiudi);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&n>0&&!document.querySelector('.tend:not([hidden])'))chiudi()});
  addEventListener('resize',aggiorna);
  if(window.ResizeObserver){const ro=new ResizeObserver(()=>aggiorna());osserva.forEach(id=>ro.observe($(id)))}
  // Suggerimento della prima volta: il foglio sale di circa 18 px e torna giù. È la stessa molla, partita verso l'alto
  // dalla fase 1: se lo tocchi intanto, si ferma sotto il dito come ogni altro movimento.
  function suggerisci(){if(n>0||g||pocoMoto.matches)return;molla.vai(F[0],-18*(6/0.7)*Math.E,0.7)}
  aggiorna();
  return {apri,chiudi,vaiA,aggiorna,suggerisci,aperto:su,fase:()=>n}
}
