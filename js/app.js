// S13 LINE: interfaccia della pagina principale.
// Pannello della fermata (direzione, minuti, corse dopo), preferiti, foglio "Cambia fermata",
// tutti gli orari nel pannello tirato su, posizione e percorso a piedi, scelta di giorno e ora, copia.
import {STOPS,toM,hm,times,next3,norm,search,chosenDay,romeNow,piuVicina,distanza,variazioni} from './calcolo.js';
import {lang,setLang,T,festName,dayLabel} from './testi.js';
import {net,initPwa} from './pwa.js';
import {initMappa,mostraMappa,bordoMappa,metri as inMetri} from './mappa.js';
import {percorsoAPiedi} from './piedi.js';
import {creaFoglio,creaPannello} from './foglio.js';

const fmtWait=w=>T().wait(w);
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const cap=x=>x.charAt(0).toUpperCase()+x.slice(1);
const corto=n=>n.replace('Ospedale Città di Lecce','Ospedale');
const STELLA='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="st" d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17.1 6.4 20l1.1-6.2L2.9 9.4l6.3-.9z"/></svg>';
const PIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="pin" d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7z"/><circle class="pinh" cx="12" cy="9" r="2.6"/></svg>';
const VICINO_M=1000;   // entro questa distanza: percorso a piedi; all'apertura si passa alla fermata più vicina

let sel=null,custom=null,lastKey='';
// geo = esito della ricerca della posizione da mostrare (null, {stato:'wait'|'near'|'far'|'denied'|'fail', i, metri}).
// pos = ultima posizione nota, solo in memoria finché l'app è aperta: non viene mai salvata né inviata.
// manual conta le scelte fatte a mano: se cambia mentre si aspetta il GPS, la posizione non sovrascrive la scelta.
let geo=null,pos=null,manual=0;
try{const v=localStorage.getItem('s13-fermata');if(v!=null&&STOPS[+v])sel=+v}catch(e){}
// Direzione scelta (E = verso Ecotekne, C = verso City Terminal): l'app se la ricorda.
let dir='E';try{const v=localStorage.getItem('s13-direzione');if(v==='E'||v==='C')dir=v}catch(e){}
// Fermate preferite (per nome), salvate sul telefono.
let prefs=[];try{prefs=JSON.parse(localStorage.getItem('s13-preferite')||'[]').filter(n=>STOPS.some(s=>s.name===n))}catch(e){}
const salvaPrefs=()=>{try{localStorage.setItem('s13-preferite',JSON.stringify(prefs))}catch(e){}};
let appena=null;   // fermata appena aggiunta ai preferiti: stella e capsula nuova si animano una volta

function pick(i,fromGeo){const cambiata=sel!=null&&sel!==i;sel=i;try{localStorage.setItem('s13-fermata',i)}catch(e){}
  if(!fromGeo){manual++;geo=null}
  // cambiando fermata la mappa si sposta verso la nuova (350 ms); con la posizione si sposta da sola (locate)
  lastKey='';tick();if(!fromGeo)vistaMappa(cambiata?'fermata':false);
}

// --- Tu rispetto alla fermata scelta: distanza, percorso a piedi (entro 1 km), direzione in cui sei ---
let cachePerc={k:'',r:null};
function rispetto(s){
  if(!pos||!s||s.lat==null)return null;
  const d=distanza(pos.lat,pos.lon,s.lat,s.lon);
  if(d>VICINO_M)return {d,vicino:false};
  const k=`${s.name}|${pos.lat}|${pos.lon}`;
  if(cachePerc.k!==k)cachePerc={k,r:percorsoAPiedi(inMetri(pos.lat,pos.lon),inMetri(s.lat,s.lon))};
  return {d,vicino:true,route:cachePerc.r};
}
const FRECCE=['↑','↗','→','↘','↓','↙','←','↖'];
function freccia(s){const dx=(pos.lon-s.lon)*Math.cos(s.lat*Math.PI/180),dy=pos.lat-s.lat;
  return FRECCE[(Math.round(Math.atan2(dx,dy)*180/Math.PI/45)+8)%8]}
// Mappa in alto: la fermata scelta e, se sei entro 1 km, il tuo pallino blu con il percorso a piedi.
// Se sei più lontano, una capsula dice a che distanza sei e da che parte.
function vistaMappa(anima){const s=sel!=null?STOPS[sel]:null,r=rispetto(s);
  mostraMappa({stop:s,user:r&&r.vicino?pos:null,route:r&&r.vicino&&r.route?r.route.pts:null,anima});
  const a=$('away');a.hidden=!(r&&!r.vicino);if(r&&!r.vicino)a.textContent=`${T().away(distTxt(r.d))} ${freccia(s)}`}

// --- Giorno e ora scelti a mano ---
function fillDays(){const v=$('cday').value;$('cday').innerHTML=[1,2,3,4,5,6,0].map(d=>`<option value="${d}">${T().days[d]}</option>`).join('')+`<option value="F">${T().festDay}</option>`;if(v)$('cday').value=v}
$('other').addEventListener('click',()=>{const n=romeNow(),v=n.day.fest?'F':String(n.dow);custom={day:chosenDay(v),min:n.min};$('cday').value=v;$('ctime').value=hm(n.min);$('custom').classList.remove('hide');$('other').classList.add('hide');lastKey='';tick()});
$('now').addEventListener('click',()=>{custom=null;$('custom').classList.add('hide');$('other').classList.remove('hide');lastKey='';tick()});
$('cday').addEventListener('change',()=>{custom.day=chosenDay($('cday').value);lastKey='';tick()});
$('ctime').addEventListener('input',()=>{if($('ctime').value){custom.min=toM($('ctime').value);lastKey='';tick()}});

// --- Pannello ---
// Attesa corta per i bottoni della direzione: "9 min", "1 h 25", "adesso", "domani".
function waitShort(x){const t=T();if(x.dom)return t.tomorrow;const w=x.wait;
  return w<=0?t.wait(0):w<60?`${w} min`:`${Math.floor(w/60)} h ${String(w%60).padStart(2,'0')}`}
function dirBtn(s,d,g,now,eff){const t=T(),r=next3(s,d,g,now),name=d==='E'?'Ecotekne':'City Terminal';
  const val=r===null?t.notHere:r.length?waitShort(r[0]):t.noneShort;
  // Nel bottone della direzione scelta c'è solo il nome: i minuti sono già nel numero grande sotto.
  if(d===eff)return `<button class="cell dirb" type="button" data-dir="${d}" aria-pressed="true"><span class="lab"><i class="${d}"></i>${t.towards}</span><span class="val nome">${name}</span></button>`;
  return `<button class="cell dirb" type="button" data-dir="${d}" aria-pressed="false"${r===null?' disabled':''}><span class="lab"><i class="${d}"></i>${name}</span><span class="val">${esc(val)}</span></button>`}
// Blocco grande: tra quanto passa la prossima corsa della direzione scelta (fase 1 del foglio).
function bigBlock(s,d,g,now){const t=T(),r=next3(s,d,g,now);
  if(!r||!r.length)return `<p class="empty">${t.none}</p>`;
  const f=r[0],w=f.wait;let L,V,R,RV;
  if(f.dom){L=t.firstLab;V=`<span class="bmin t">${hm(f.t)}</span>`;R=t.dayLab;RV=cap(t.tomorrow)}
  else{L=t.nextIn;R=t.passAt;RV=hm(f.t);
    V=w<=0?`<span class="bmin t">${cap(t.wait(0))}</span>`:w<60?`<span class="bmin">${w}<small>min</small></span>`:`<span class="bmin">${Math.floor(w/60)}<small>h</small>${String(w%60).padStart(2,'0')}</span>`}
  return `<div class="big"><div><span class="lab">${L}</span>${V}</div><div><span class="lab">${R}</span><span class="bat">${RV}</span></div></div>`}
// Il tuo bus (fase 1): se sei vicino e si conosce il percorso a piedi, dice se fai in tempo a prendere
// il prossimo filobus e, se no, quale prendere. Il numero grande resta il prossimo filobus.
// Solo con l'ora di adesso (non con un altro giorno o ora scelti a mano).
function piediMin(r){if(!r||!r.vicino)return null;const rt=r.route;
  return {min:rt?rt.min:Math.max(1,Math.ceil(r.d*1.3/75)),m:rt?rt.metri:r.d,circa:!rt}}
function tuoBus(s,d,g,now,p){const t=T(),r=next3(s,d,g,now);
  if(!p||custom||(geo&&geo.stato!=='near')||!r||!r.length||r[0].dom)return '';
  const a=(p.circa?t.about+' ':'')+`${p.min} min`;
  if(r[0].wait>=p.min)return `<p class="piedi"><i class="me"></i><span>${t.inTempo(a+` (${distTxt(p.m)})`)}</span></p>`;
  const x=r.find(x=>x.dom||x.wait>=p.min);
  const dopo=x?t.prendi(hm(x.t),x.dom?t.tomorrow:t.wait(x.wait)):'';
  return `<p class="piedi tardi"><i></i><span>${t.nonInTempo(a)}${dopo?' '+dopo:''}</span></p>`}
// Le due corse dopo (fase 2).
function nextBlock(s,d,g,now){const t=T(),r=next3(s,d,g,now);if(!r)return '';
  const nx=r.slice(1,3).map(x=>`<div class="cell edge"><span class="lab">${x.dom?cap(t.tomorrow):cap(t.wait(x.wait))}</span><span class="val">${hm(x.t)}</span></div>`).join('');
  return nx?`<div class="g2 nx">${nx}</div>`:''}
// Fermata di solo arrivo (es. Ecotekne-Campus): trova la fermata di partenza più vicina e il percorso a piedi.
let cacheVic={k:'',r:null};
function partenzaVicina(s){
  if(!s||!s.arr||s.lat==null)return null;
  const v=piuVicina(s.lat,s.lon);if(!v)return null;
  const vs=STOPS[v.i],d=vs.C?'C':'E',k=`${s.name}|${vs.name}`;
  if(cacheVic.k!==k)cacheVic={k,r:percorsoAPiedi(inMetri(s.lat,s.lon),inMetri(vs.lat,vs.lon))};
  return {i:v.i,s:vs,d,p:piediMin({d:v.metri,vicino:true,route:cacheVic.r})};
}
// Prossimi due arrivi alla fermata di solo arrivo (fase 2).
function arrBlock(s,d,g,now){const t=T(),r=next3(s,d,g,now);if(!r||!r.length)return '';
  const nx=r.slice(0,2).map(x=>`<div class="cell edge"><span class="lab">${x.dom?cap(t.tomorrow):cap(t.wait(x.wait))}</span><span class="val">${hm(x.t)}</span></div>`).join('');
  return `<div class="arr-sec"><span class="lab">${t.nextArr}</span><div class="g2 nx">${nx}</div></div>`}
// Preferiti: capsule nella fase 2 del pannello, un tocco per passare da una fermata all'altra.
function favsHTML(s){const t=T();if(!prefs.length)return '';
  return `<div class="favs" role="group" aria-label="${t.favAria}">`+prefs.map(n=>`<button class="fav${n===s.name?' on':''}${n===appena?' nuova':''}" type="button" data-fav="${esc(n)}" aria-pressed="${n===s.name}">${STELLA}${esc(corto(n))}</button>`).join('')+
    `<button class="fav add" type="button" id="favAdd" aria-label="${t.favNew}">＋</button></div>`}
// Riquadro "a piedi": percorso vero se c'è, altrimenti linea d'aria (× 1,3 per le curve, 75 m al minuto).
function walkHTML(r){const t=T();
  if(geo&&geo.stato!=='near')return '';   // il messaggio della posizione sta già nella fase 1
  if(!r)return '';
  if(!r.vicino)return `<p class="far">${t.farBox(`<b>${distTxt(r.d)}</b>`)}</p>`;
  const rt=r.route,min=rt?rt.min:Math.max(1,Math.ceil(r.d*1.3/75)),m=rt?rt.metri:r.d;
  return `<div class="g2"><div class="cell"><span class="lab"><i class="me"></i>${rt?t.walkOn:t.walkLab}</span><span class="val">${min} min</span></div><div class="cell"><span class="lab">${rt?t.roadLab:t.distLab}</span><span class="val">${distTxt(m)}</span></div></div>`}

// --- Avvisi: campanella sotto l'interruttore del tema e finestrella con tutti gli avvisi ---
// Giorno senza servizio, variazioni (js/linee/s13-avvisi.js, dalla data di oggi fino alla fine), avviso del giorno
// (venerdì, sabato, domenica, festivi) e note sulla fermata scelta. Il numero sulla campanella li conta; è rosso se
// ce n'è uno importante. In fondo resta sempre il promemoria di controllare gli avvisi alle fermate.
const dm=d=>d.slice(8,10)+'/'+d.slice(5,7);
function renderAvvisi(g,s){const t=T(),day=dayLabel(g),L=[];
  if(g.k==='NO')L.push({imp:true,lab:t.avvOrario,txt:t.noService(festName(g.fest))});
  for(const a of variazioni(romeNow().data))L.push({imp:!!a.importante,lab:`${t.avvVar} · ${t.avvDal(dm(a.dal),dm(a.al))}`,txt:a[lang]||a.it});
  const giorno=g.k==='NO'?'':g.fest?t.holiday(festName(g.fest)):g.k==='FE'?(g.dow===0?t.sunday:t.festChosen):g.k==='SA'?t.saturday:g.k==='VE'?t.friday:'';
  if(giorno)L.push({lab:t.avvOrario,txt:giorno});
  if(s){const f=[];
    if(s.name==='Ecotekne-Campus')f.push(t.campus);
    if(s.name==='Ecotekne-Isufi')f.push(t.isufi);
    if(s.name==='Alvar Aalto'||s.name.startsWith('Ospedale')){const n=times(s,'E',g).length;f.push(n?t.few(n,day):t.fewNone)}
    f.forEach(x=>L.push({lab:s.name,txt:cap(x)+'.'}))}
  const html=(L.length?L.map((a,i)=>`<div class="av${a.imp?' imp':''}" style="--i:${i}"><i></i><div><span class="lab">${esc(a.lab)}</span><p>${esc(a.txt)}</p></div></div>`).join(''):`<p class="empty">${t.avvNone}</p>`)+
    `<p class="sempre" style="--i:${L.length}">${t.avvSempre}</p>`;
  if($('avvL').innerHTML!==html)$('avvL').innerHTML=html;   // solo se cambia: così gli avvisi non rientrano a ogni minuto
  const n=$('avvN'),imp=L.some(a=>a.imp);n.hidden=!L.length;n.textContent=L.length;
  $('avvBtn').classList.toggle('imp',imp);$('avvBtn').setAttribute('aria-label',t.avvAria(L.length))}

let prima={};   // ultimo pannello disegnato: per animare solo i cambiamenti veri
const copiaT=[0,0];   // timer della scritta del pulsante Copia
function render(g,now){const t=T();
  renderAvvisi(g,sel!=null?STOPS[sel]:null);
  $('grab').hidden=sel==null;$('mode').hidden=sel==null;   // senza fermata non servono
  if(sel==null){   // prima apertura: nessuna fermata ancora
    $('out').innerHTML=`<div class="pan first"><h2>${t.where}</h2>${geoMsg()}`+
      (navigator.geolocation?`<button class="btn primary loc${geo&&geo.stato==='wait'?' cerca" aria-disabled="true':''}" id="useLoc" type="button"><span class="pinw">${PIN}</span>${t.useLoc}</button>`:'')+
      `<button class="lnk" id="fromList" type="button">${t.fromList}</button></div>`;
    $('more').innerHTML='';$('orari').hidden=true;pannello.chiudi();return}
  const s=STOPS[sel],day=dayLabel(g);
  // Se alla fermata il filobus passa in una sola direzione, si usa quella.
  const eff=times(s,dir,g)===null?(dir==='E'?'C':'E'):dir;
  const unaDir=times(s,'E',g)===null||times(s,'C',g)===null;
  const fav=prefs.includes(s.name);
  const vic=partenzaVicina(s);
  const tuoBusH=vic?tuoBus(vic.s,vic.d,g,now,piediMin(rispetto(vic.s))):tuoBus(s,eff,g,now,piediMin(rispetto(s)));   // "a piedi" nella fase 1, se sei vicino
  // La fila dei preferiti resta dove l'avevi fatta scorrere, anche se il pannello viene ridisegnato.
  const scorsi=$('out').querySelector('.favs')?.scrollLeft||0;
  // Dove si trova adesso il riquadro scuro della direzione (anche a metà di uno scorrimento): il nuovo parte da lì.
  const vecchio=prima.sel===sel?$('pdir'):null,tr=vecchio?getComputedStyle(vecchio,'::before').transform:'none';
  const daX=vecchio?(tr==='none'?0:new DOMMatrix(tr).m41):null;
  // Il pannello è in ordine di importanza: il foglio, a seconda di quanto è tirato su, ne mostra solo l'inizio.
  // Fase 1 (all'apertura): nome, direzione e prossimo filobus, più la posizione cercata o lontana e il giorno o l'ora
  // scelti a mano. Il segno .f1 chiude la fase 1. Fase 2: corse dopo, a piedi, preferiti, "Tutti gli orari" e "Altro giorno".
  // Se la fermata è di solo arrivo (es. Ecotekne-Campus), la fase 1 avvisa subito e mostra la partenza dalla fermata
  // più vicina con un pulsante per passarci; gli arrivi a questa fermata restano nella fase 2 e in "Tutti gli arrivi".
  // Gli avvisi (giorno, fermata, variazioni) non stanno qui: sono nel foglio della campanella (renderAvvisi).
  const corpo=vic
    ?`<div class="cell arr-info"><span class="lab">${t.arrOnly}</span><p class="arr-txt"><i class="${vic.d}"></i><span>${t.arrBoard(esc(vic.s.name),(vic.p.circa?t.about+' ':'')+`${vic.p.min} min · ${distTxt(vic.p.m)}`)}</span></p></div>`+
      bigBlock(vic.s,vic.d,g,now)+tuoBusH+
      `<button class="lnk" id="goNear" data-i="${vic.i}" data-gdir="${vic.d}" type="button">${esc(t.goTo(vic.s.name))}</button><i class="f1"></i>`+
      arrBlock(s,eff,g,now)+(tuoBusH?'':walkHTML(rispetto(s)))+
      favsHTML(s)+
      `<div class="g2"><button class="lnk" id="allBtn" type="button">${t.arrTimes}</button><button class="lnk" id="dayBtn" type="button">${t.otherDay}</button></div>`
    :(unaDir?`<div class="dirs uno" id="pdir" data-on="${eff}" role="group" aria-label="${t.dirAria}">${dirBtn(s,eff,g,now,eff)}</div>`
      :`<div class="g2 dirs" id="pdir" data-on="${eff}" role="group" aria-label="${t.dirAria}">${dirBtn(s,'E',g,now,eff)}${dirBtn(s,'C',g,now,eff)}</div>`)+
      bigBlock(s,eff,g,now)+tuoBusH+`<i class="f1"></i>`+
      nextBlock(s,eff,g,now)+(tuoBusH?'':walkHTML(rispetto(s)))+
      favsHTML(s)+
      `<div class="g2"><button class="lnk" id="allBtn" type="button">${t.allTimes}</button><button class="lnk" id="dayBtn" type="button">${t.otherDay}</button></div>`;
  $('out').innerHTML=`<div class="pan"><div class="pstop"><h2 title="${esc(s.name)}">${esc(s.name)}</h2>`+
    `<button class="star${appena===s.name?' pop':''}" id="star" type="button" aria-pressed="${fav}" aria-label="${fav?t.favRemove:t.favAdd}">${STELLA}</button><button class="btn" id="chg" type="button">${t.change}</button></div>`+
    (custom?`<p class="sub">${esc(t.at(day,hm(now)))}</p>`:'')+(geo&&geo.stato!=='near'?geoMsg():'')+corpo+`</div>`;
  const fila=$('out').querySelector('.favs');if(fila)fila.scrollLeft=scorsi;
  // Il riquadro scuro riparte da dove si trovava e scivola sulla direzione scelta (il pannello viene ridisegnato).
  // Toccando E-C-E in fretta torna indietro da metà strada, senza saltare.
  if(daX!=null&&$('pdir')){const c=$('pdir');c.style.setProperty('--da',daX+'px');c.offsetWidth;c.style.removeProperty('--da')}
  // Numeri nuovi in dissolvenza solo se cambia fermata, direzione o la corsa in arrivo (non a ogni minuto).
  const firma=`${sel}|${eff}|${$('out').querySelector('.bat')?.textContent||''}|${g.k}`;
  if(prima.firma&&prima.firma!==firma)$('out').querySelectorAll('.big,.g2.nx').forEach(e=>e.classList.add('fresh'));
  prima={sel,eff,firma};
  // preferito appena aggiunto: la fila scorre fino a mostrarlo (solo in orizzontale, il foglio resta fermo)
  if(appena){const n=$('out').querySelector('.fav.nuova');if(n&&fila){const d=n.getBoundingClientRect().right-fila.getBoundingClientRect().right;if(d>0)fila.scrollLeft+=d+16}appena=null}
  renderOrari(s,eff,g,now);
  $('more').innerHTML=`<div class="mode" style="margin-top:14px"><button class="btn cp" id="copy" type="button"><span class="cpl">${t.copy}</span></button><span id="copied" role="status"></span></div>`;
  $('copy').addEventListener('click',()=>{
    const fmt=r=>r.map(x=>`${hm(x.t)} (${fmtWait(x.wait)})${x.dom?` (${t.tomorrow})`:''}`).join(' · ');
    const line=(st,d,lbl)=>{const r=next3(st,d,g,now);return r&&r.length?`→ ${lbl}: ${fmt(r)}`:''};
    const txt=(vic
      ?[`${s.name} · ${t.at(day,hm(now))}`,line(vic.s,vic.d,`${vic.d==='E'?'Ecotekne':'City Terminal'} (${vic.s.name})`),line(s,eff,t.arrCopy)]
      :[`${s.name} · ${t.at(day,hm(now))}`,line(s,'E','Ecotekne'),line(s,'C','City Terminal')]).filter(Boolean).join('\n');
    // Riuscita: la scritta del pulsante diventa "Copiato ✓" con una dissolvenza e dopo poco torna com'era.
    // Il messaggio per i lettori di schermo resta in #copied (nascosto alla vista).
    // Toccando più volte vale l'ultimo tocco: i timer di prima si annullano.
    const scritta=(testo)=>{const l=$('copy')?.querySelector('.cpl');if(!l)return;l.classList.add('via');clearTimeout(copiaT[0]);copiaT[0]=setTimeout(()=>{l.textContent=testo;l.classList.remove('via')},100)};
    navigator.clipboard.writeText(txt).then(()=>{$('copied').textContent=t.copied;$('copied').classList.add('sr');scritta(t.copiedBtn);clearTimeout(copiaT[1]);copiaT[1]=setTimeout(()=>scritta(t.copy),1800)},
      ()=>{$('copied').classList.remove('sr');$('copied').textContent=t.copyFail});
  });
}
function sceltaDir(e){const b=e.target.closest('button[data-dir]');if(!b)return false;
  dir=b.dataset.dir;try{localStorage.setItem('s13-direzione',dir)}catch(e){}lastKey='';tick();return true}
const liscio=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
function altroGiorno(){if(!custom)$('other').click();pannello.apri();$('mode').scrollIntoView({block:'center',behavior:liscio()})}
$('out').addEventListener('click',e=>{if(sceltaDir(e))return;const b=e.target.closest('button');if(!b)return;
  if(b.dataset.fav){const i=STOPS.findIndex(s=>s.name===b.dataset.fav);if(i>=0&&i!==sel)pick(i)}
  else if(b.id==='star'){const n=STOPS[sel].name,via=prefs.includes(n);prefs=via?prefs.filter(x=>x!==n):[...prefs,n].slice(-8);appena=via?null:n;salvaPrefs();lastKey='';tick();$('star').focus({preventScroll:true})}
  else if(b.id==='chg'||b.id==='favAdd'||b.id==='fromList')cambia.apri();
  else if(b.id==='useLoc'){if(!(geo&&geo.stato==='wait'))locate(true)}   // mentre cerca, un secondo tocco non fa niente
  else if(b.id==='goNear'){dir=b.dataset.gdir;try{localStorage.setItem('s13-direzione',dir)}catch(e){}pick(+b.dataset.i)}
  else if(b.id==='allBtn'){pannello.apri();$('sheet').scrollTo({top:$('orari').offsetTop-12,behavior:liscio()});$('orariT').focus({preventScroll:true})}
  else if(b.id==='dayBtn')altroGiorno()});

// --- Tutti gli orari del giorno, sotto il pannello (si vedono tirandolo su), raggruppati per ora ---
// Partono dall'ora attuale; le ore già passate si aprono con un pulsante. Se sono passate tutte, si vedono tutte.
let primeAperte=false,orariK='';
function hoursHTML(s,d,g,now){const t=T(),tt=times(s,d,g);
  if(!tt||!tt.length)return `<p class="empty">${t.none}</p>`;
  const nx=tt.find(x=>x>=now),ore=new Map();
  for(const x of tt){const h=Math.floor(x/60);if(!ore.has(h))ore.set(h,[]);ore.get(h).push(x)}
  let righe=[...ore];const dopo=righe.filter(([h,xs])=>xs[xs.length-1]>=now);
  const nascoste=!primeAperte&&dopo.length&&dopo.length<righe.length;
  if(nascoste)righe=dopo;
  return (nascoste?`<button class="lnk prima" id="prima" type="button">${t.earlier(String(righe[0][0]%24).padStart(2,'0')+':00')}</button>`:'')+
    righe.map(([h,xs])=>{const cls=xs[xs.length-1]<now?'past':h===Math.floor(now/60)?'now':'';
    return `<div class="hr ${cls}" data-h="${h}"><i>${String(h%24).padStart(2,'0')}</i><p>${xs.map(x=>`<span class="${x===nx?'nx':x<now?'gone':''}">${String(x%60).padStart(2,'0')}</span>`).join('')}</p></div>`}).join('')}
function renderOrari(s,eff,g,now){const k=`${sel}|${eff}|${g.k}|${g.dow}`;
  if(k!==orariK){orariK=k;primeAperte=false}   // altra fermata, direzione o giorno: le ore passate tornano chiuse
  $('orari').hidden=false;$('orariT').textContent=(s.arr?T().allArr:T().all)(dayLabel(g));
  $('hours').innerHTML=hoursHTML(s,eff,g,now)}
$('hours').addEventListener('click',e=>{if(!e.target.closest('#prima'))return;primeAperte=true;lastKey='';tick();$('orariT').focus({preventScroll:true})});
// Il pannello della fermata è un foglio unico: tirato su (da qualsiasi punto) mostra anche tutti gli orari.
const pannello=creaPannello({sheet:'sheet',dim:'tdim',maniglia:'grab',osserva:['update','install','out'],
  attivo:()=>sel!=null,bordo:bordoMappa,quandoApre:()=>manigliaVista(),dove:fogliAlto});
// Quando il foglio sale fin sotto la campanella, lei e la scritta "© OpenStreetMap" spariscono in dissolvenza
// (resterebbero tagliate o sopra gli interruttori) e tornano quando il foglio scende.
function fogliAlto(px){const b=$('avvBtn').offsetTop+$('avvBtn').offsetHeight,alto=px<b+24;
  if(alto===document.documentElement.classList.contains('alto'))return;
  document.documentElement.classList.toggle('alto',alto);if(alto)setTimeout(()=>{if(avvAperto())avvChiudi(false)})}
// Suggerimento, una volta sola: alla prima apertura il pannello sale di poco e torna giù, per far capire
// che si tira su. Non parte se tocchi lo schermo prima, se l'hai già aperto o con "riduci movimento".
const manigliaVista=()=>{try{localStorage.setItem('s13-maniglia','1')}catch(e){}};
function suggerimento(){let visto=true;try{visto=localStorage.getItem('s13-maniglia')==='1'}catch(e){}
  if(visto||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let toccato=false;addEventListener('pointerdown',()=>{toccato=true},{once:true});
  setTimeout(()=>{if(toccato||sel==null||pannello.aperto()||cambia.aperto()||avvAperto())return;pannello.suggerisci();manigliaVista()},1400)}

// --- Foglio "Cambia fermata": ricerca, "Vicino a me", linea in verticale con la distanza da te ---
function hint(s){const t=T(),h=[];
  if(s.arr)h.push(t.hintArr);
  else if(!s.C&&s.E&&s.name!=='City Terminal')h.push(t.hintE);
  else if(!s.E&&s.C)h.push(t.hintC);
  if(s.name==='Alvar Aalto'||s.name.startsWith('Ospedale'))h.push(t.hintFew);
  return h.join(' · ')}
function renderVline(){const q=$('q').value,cerca=!!norm(q),ids=cerca?search(q):STOPS.map((s,i)=>i);
  $('vline').classList.toggle('flt',cerca);
  $('vline').innerHTML=ids.length?ids.map(i=>{const s=STOPS[i],h=hint(s),d=pos&&s.lat!=null?distTxt(distanza(pos.lat,pos.lon,s.lat,s.lon)):'';
    return `<li><button type="button" data-i="${i}"${i===sel?' aria-current="true"':''}><i></i><span class="nm">${esc(corto(s.name))}${prefs.includes(s.name)?STELLA:''}</span>${h?`<small>${h}</small>`:''}${d?`<em>${d}</em>`:''}</button></li>`}).join('')
    :`<li class="no">${esc(T().noStop)}</li>`}
// Finestrella degli avvisi. Si apre e si chiude con la campanella; si chiude anche con la ×, con Esc (il cursore torna
// sulla campanella) o toccando fuori (e quel tocco arriva comunque a ciò che hai toccato). All'apertura la campanella
// oscilla appena. Lo stato cambia subito al tocco; l'animazione (CSS) lo segue e si può invertire a metà.
const avvP=$('avv'),avvB=$('avvBtn');let avvT=0;
const avvAperto=()=>'open' in avvP.dataset;
function avvApri(){if(avvAperto())return;clearTimeout(avvT);
  document.querySelector('header.top').classList.add('avv-on');avvP.dataset.open='';avvB.setAttribute('aria-expanded','true');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)avvB.querySelector('svg').animate(
    [{transform:'rotate(0)'},{transform:'rotate(14deg)'},{transform:'rotate(-10deg)'},{transform:'rotate(5deg)'},{transform:'rotate(0)'}],{duration:420,easing:'ease-out'});
  $('avvT').focus({preventScroll:true})}
function avvChiudi(torna){if(!avvAperto())return;delete avvP.dataset.open;avvB.setAttribute('aria-expanded','false');
  avvT=setTimeout(()=>document.querySelector('header.top').classList.remove('avv-on'),160);   // resta sopra finché sparisce
  if(torna)avvB.focus({preventScroll:true})}
avvB.addEventListener('click',()=>avvAperto()?avvChiudi(true):avvApri());
$('avvClose').addEventListener('click',()=>avvChiudi(true));
addEventListener('pointerdown',e=>{if(avvAperto()&&!avvP.contains(e.target)&&!avvB.contains(e.target))avvChiudi(false)},true);
// Esc chiude prima la finestrella, e solo quella (il pannello resta dov'è)
addEventListener('keydown',e=>{if(e.key==='Escape'&&avvAperto()){e.stopImmediatePropagation();avvChiudi(true)}},true);
const cambia=creaFoglio({el:'cam',dim:'cdim',cima:'camTop',chiudi:'camClose',titolo:'camT',
  quandoApre:()=>{$('q').value='';renderVline();const b=$('vline').querySelector('[aria-current]');if(b)b.scrollIntoView({block:'center'})}});
$('q').addEventListener('input',renderVline);
$('q').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const b=$('vline').querySelector('button[data-i]');if(b){pick(+b.dataset.i);cambia.chiudi()}}});
$('vline').addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(b){pick(+b.dataset.i);cambia.chiudi()}});
if(navigator.geolocation)$('near').addEventListener('click',()=>{cambia.chiudi();locate(true)});else $('near').hidden=true;

// Ridisegnando il pannello i pulsanti vengono sostituiti da pulsanti nuovi. Se uno era attivo (tastiera, lettore di
// schermo), si riattiva quello nuovo uguale, invece di tornare all'inizio della pagina (anche a ogni cambio di minuto).
function conFuoco(ridisegna){const a=document.activeElement,box=['out','more','orari'].map($).find(b=>b.contains(a)&&b!==a);
  const q=!box?null:a.id?'#'+CSS.escape(a.id):a.dataset.dir?`[data-dir="${a.dataset.dir}"]`:a.dataset.fav?`[data-fav="${CSS.escape(a.dataset.fav)}"]`:null;
  ridisegna();
  if(q&&!box.contains(a)){const b=box.querySelector(q);if(b&&!b.disabled)b.focus({preventScroll:true})}}
function tick(){
  const n=romeNow();
  $('clk').textContent=hm(n.min);
  const g=custom?custom.day:n.day,now=custom?custom.min:n.min;
  $('modeTxt').textContent=custom?T().modeCustom:T().modeNow;
  const key=lang+'|'+sel+'|'+g.dow+'|'+g.k+'|'+g.fest+'|'+now+'|'+JSON.stringify(geo)+'|'+(pos?pos.lat+','+pos.lon:'')+'|'+prefs.join(',');
  if(key!==lastKey){lastKey=key;conFuoco(()=>render(g,now))}
}
// Applica la lingua ai testi fissi della pagina (attributi data-t, data-tp, data-ta).
function applyLang(){const t=T();document.documentElement.lang=lang;
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);
  document.querySelectorAll('[data-tp]').forEach(e=>e.placeholder=t[e.dataset.tp]);
  document.querySelectorAll('[data-ta]').forEach(e=>e.setAttribute('aria-label',t[e.dataset.ta]));
  $('langTg').dataset.on=lang==='en'?'2':'1';$('langTg').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
  fillDays();net();lastKey='';tick();if(cambia.aperto())renderVline();vistaMappa(false)}
$('langTg').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.lang!==lang){setLang(b.dataset.lang);applyLang()}});
// Tema chiaro/scuro: senza una scelta salvata segue il telefono (js/tema.js lo applica già all'apertura).
const scuroTel=matchMedia('(prefers-color-scheme: dark)');
function temaAttuale(){let v=null;try{v=localStorage.getItem('s13-tema')}catch(e){}return v==='light'||v==='dark'?v:(scuroTel.matches?'dark':'light')}
// Barra in alto del telefono dello stesso colore della mappa (grigio chiaro o scuro).
function showTema(){const v=temaAttuale();document.querySelectorAll('meta[name=theme-color]').forEach(m=>m.content=v==='dark'?'#181c24':'#e6e9ee');$('themeTg').dataset.on=v==='dark'?'2':'1';$('themeTg').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tema===v))}
$('themeTg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  try{localStorage.setItem('s13-tema',b.dataset.tema)}catch(e){}
  // I colori sfumano dal vecchio tema al nuovo (250 ms) dove il browser lo permette; altrimenti cambiano subito.
  const cambiaTema=()=>{document.documentElement.style.colorScheme=temaAttuale();showTema()};   // sempre l'ultima scelta salvata, anche con tocchi rapidi
  if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const vt=document.startViewTransition(cambiaTema);vt.ready.catch(()=>{});vt.finished.catch(()=>{})}   // toccando due volte di fila la prima sfumatura si salta: va bene così
  else cambiaTema()});
scuroTel.addEventListener('change',showTema);showTema();
initMappa();
applyLang();setInterval(tick,1000);

// --- Posizione del telefono ---
// La posizione si usa solo qui, sul telefono, e non viene mai salvata né inviata.
function distTxt(m){return m<1000?`${Math.max(10,Math.round(m/10)*10)} m`:`${(m/1000).toFixed(1).replace('.',lang==='it'?',':'.')} km`}
function geoMsg(){if(!geo)return '';const t=T();let txt='';
  if(geo.stato==='wait')txt=t.locWait;
  else if(geo.stato==='far')txt=t.locFar(STOPS[geo.i].name,distTxt(geo.metri));
  else if(geo.stato==='denied')txt=t.locDenied;
  else if(geo.stato==='fail')txt=t.locFail;
  // mentre aspetta la posizione, accanto alla scritta c'è il segnaposto con l'alone che pulsa
  return txt?`<p class="geo${geo.stato==='wait'?' cerca':''}" role="status">${geo.stato==='wait'?`<span class="pinw">${PIN}</span>`:''}${esc(txt)}</p>`:''}
// fromButton: premuto "Vicino a me" (mostra attesa ed errori); altrimenti è automatica e silenziosa se fallisce.
function locate(fromButton){
  if(!navigator.geolocation)return;
  const start=manual;
  if(fromButton||sel==null){geo={stato:'wait'};lastKey='';tick()}
  navigator.geolocation.getCurrentPosition(p=>{
    pos={lat:p.coords.latitude,lon:p.coords.longitude};
    if(manual!==start){geo=null;lastKey='';tick();vistaMappa(false);return}   // nel frattempo hai scelto tu una fermata
    const r=piuVicina(pos.lat,pos.lon);if(!r)return;
    if(r.metri<=VICINO_M){geo={stato:'near',i:r.i};pick(r.i,true);vistaMappa(true)}
    else{geo={stato:'far',i:r.i,metri:r.metri};lastKey='';tick();vistaMappa(false)}
  },err=>{
    if(manual!==start)return;
    geo=fromButton?{stato:err.code===1?'denied':'fail'}:null;lastKey='';tick();
  },{enableHighAccuracy:true,timeout:10000,maximumAge:60000});
}
locate(false);
// Quando torni sull'app dopo almeno 5 minuti, rilegge la posizione (sui telefoni l'app resta spesso aperta in memoria).
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenAt=Date.now();return}
  lastKey='';tick();if(hiddenAt&&Date.now()-hiddenAt>=5*60*1000)locate(false)});

initPwa(applyLang);
suggerimento();
