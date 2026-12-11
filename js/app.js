// S13 LINE: interfaccia della pagina principale.
// Ricerca della fermata, schema della linea, tabelloni delle prossime corse, scelta di giorno e ora, copia.
import {STOPS,toM,hm,times,next3,norm,search,chosenDay,romeNow,piuVicina} from './calcolo.js';
import {lang,setLang,T,festName,dayLabel} from './testi.js';
import {net,initPwa} from './pwa.js';

const fmtWait=w=>T().wait(w);
const $=id=>document.getElementById(id);
let sel=null,custom=null,lastKey='',hi=0;
// Posizione: geo = ultimo esito mostrato (null, {stato:'wait'|'near'|'far'|'denied'|'fail', i, metri}).
// manual conta le scelte fatte a mano: se cambia mentre si aspetta il GPS, la posizione non sovrascrive la scelta.
let geo=null,manual=0;
try{const v=localStorage.getItem('s13-fermata');if(v!=null&&STOPS[+v])sel=+v}catch(e){}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
$('line').innerHTML=STOPS.map((s,i)=>`<li><button type="button" data-i="${i}" aria-pressed="false" aria-label="${esc(s.name)}"></button><span>${esc(s.name.replace('Ospedale Città di Lecce','Ospedale'))}</span></li>`).join('');
$('line').addEventListener('click',e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.i)});
function pick(i,fromSearch,fromGeo){sel=i;try{localStorage.setItem('s13-fermata',i)}catch(e){}
  if(!fromGeo){manual++;geo=null}
  if(!fromSearch)$('q').value='';closeSug();lastKey='';tick();
  const b=document.querySelector(`#line button[data-i="${i}"]`);b&&b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});
}
function closeSug(){$('sug').innerHTML='';$('q').setAttribute('aria-expanded','false')}
function showSug(){const q=$('q').value;if(!norm(q)){closeSug();return}
  const r=search(q).slice(0,6);hi=0;
  $('sug').innerHTML=r.length?r.map((i,k)=>`<li role="option" data-i="${i}" aria-selected="${k===0}">${esc(STOPS[i].name)}</li>`).join(''):`<li class="no">${esc(T().noStop)}</li>`;
  $('q').setAttribute('aria-expanded','true');
  if(r.length)pick(r[0],true);
}
$('q').addEventListener('input',showSug);
$('q').addEventListener('keydown',e=>{const items=[...$('sug').querySelectorAll('li[data-i]')];
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!items.length)return;e.preventDefault();hi=(hi+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items.forEach((li,k)=>li.setAttribute('aria-selected',k===hi));pick(+items[hi].dataset.i,true)}
  else if(e.key==='Enter'){e.preventDefault();if(items[hi]){$('q').value=STOPS[+items[hi].dataset.i].name;pick(+items[hi].dataset.i,true)}closeSug();$('q').blur()}
  else if(e.key==='Escape')closeSug()});
$('sug').addEventListener('mousedown',e=>{const li=e.target.closest('li[data-i]');if(li){e.preventDefault();$('q').value=STOPS[+li.dataset.i].name;pick(+li.dataset.i,true);closeSug()}});
$('q').addEventListener('blur',()=>setTimeout(closeSug,120));
function fillDays(){const v=$('cday').value;$('cday').innerHTML=[1,2,3,4,5,6,0].map(d=>`<option value="${d}">${T().days[d]}</option>`).join('')+`<option value="F">${T().festDay}</option>`;if(v)$('cday').value=v}
$('other').addEventListener('click',()=>{const n=romeNow(),v=n.day.fest?'F':String(n.dow);custom={day:chosenDay(v),min:n.min};$('cday').value=v;$('ctime').value=hm(n.min);$('custom').classList.remove('hide');$('other').classList.add('hide');lastKey='';tick()});
$('now').addEventListener('click',()=>{custom=null;$('custom').classList.add('hide');$('other').classList.remove('hide');lastKey='';tick()});
$('cday').addEventListener('change',()=>{custom.day=chosenDay($('cday').value);lastKey='';tick()});
$('ctime').addEventListener('input',()=>{if($('ctime').value){custom.min=toM($('ctime').value);lastKey='';tick()}});
function board(stop,dir,g,now){
  const r=next3(stop,dir,g,now),label=dir==='E'?T().toE:T().toC;
  if(!r)return '';
  const rows=r.length?r.map(x=>`<div class="dep"><b>${hm(x.t)}</b><span>${fmtWait(x.wait)}${x.dom?`<em class="tag">${T().tomorrow}</em>`:''}</span></div>`).join(''):`<div class="empty">${T().none}</div>`;
  return `<div class="board ${dir}"><h3><i></i>${label}</h3>${rows}</div>`;
}
function render(g,now){
  if(sel==null){$('out').innerHTML=`<div class="stop"><h2>${T().pick}</h2></div>${geoMsg()}<p class="note">${T().pickHint}</p>`;return}
  const s=STOPS[sel];
  document.querySelectorAll('#line button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===sel));
  const t=T(),day=dayLabel(g);let note='';
  if(g.k==='NO')note=t.noService(festName(g.fest));
  else if(g.fest)note=t.holiday(festName(g.fest));
  else if(g.k==='FE')note=g.dow===0?t.sunday:t.festChosen;
  else if(g.k==='SA')note=t.saturday;
  else if(g.k==='VE')note=t.friday;
  const miss=[];
  if(!s.E&&!s.name.startsWith('Ecotekne'))miss.push(t.onlyC);
  if(s.name==='Ecotekne-Campus')miss.push(t.campus);
  else if(!s.C&&s.name!=='City Terminal')miss.push(t.onlyE);
  if(s.name==='Ecotekne-Isufi')miss.push(t.isufi);
  if(s.name==='Alvar Aalto'||s.name.startsWith('Ospedale')){const n=times(s,'E',g).length;miss.push(n?t.few(n,day):t.fewNone)}
  $('out').innerHTML=`<div class="stop"><h2>${esc(s.name)}</h2><div class="sub">${esc(t.at(day,hm(now)))}</div></div>`+geoMsg()+
    (note?`<p class="note">${note}</p>`:'')+
    `<div class="boards">${board(s,'E',g,now)}${board(s,'C',g,now)}</div>`+
    (miss.length?`<p class="sub">${t.notePrefix}${miss.join('; ')}.</p>`:'')+
    `<div class="mode" style="margin-top:14px"><button class="btn" id="copy" type="button">${t.copy}</button><span id="copied" role="status"></span></div>`+
    `<details id="all"><summary>${esc(t.all(day))}</summary><div class="all">${['E','C'].map(d=>{const tt=times(s,d,g);if(!tt)return '';return `<h4>${d==='E'?t.toE:t.toC}</h4><div class="times">${tt.length?tt.map(x=>`<span class="${x<now?'past':''}">${hm(x)}</span>`).join(''):`<span>${t.noneShort}</span>`}</div>`}).join('')}</div></details>`;
  $('copy').addEventListener('click',()=>{
    const line=d=>{const r=next3(s,d,g,now);if(!r)return '';return `→ ${d==='E'?'Ecotekne':'City Terminal'}: `+r.map(x=>`${hm(x.t)} (${fmtWait(x.wait)})${x.dom?` (${t.tomorrow})`:''}`).join(' · ')};
    const txt=[`${s.name} · ${t.at(day,hm(now))}`,line('E'),line('C')].filter(Boolean).join('\n');
    navigator.clipboard.writeText(txt).then(()=>$('copied').textContent=t.copied,()=>$('copied').textContent=t.copyFail);
  });
}
function tick(){
  const n=romeNow();
  $('clk').textContent=hm(n.min)+':'+String(n.sec).padStart(2,'0');
  $('day').textContent=T().days[n.dow]+(n.day.fest?' ('+festName(n.day.fest)+')':'')+' · '+T().time;
  const g=custom?custom.day:n.day,now=custom?custom.min:n.min;
  $('modeTxt').textContent=custom?T().modeCustom:T().modeNow;
  const key=lang+'|'+sel+'|'+g.dow+'|'+g.k+'|'+g.fest+'|'+now+'|'+JSON.stringify(geo);
  if(key!==lastKey){const open=$('all')&&$('all').open;lastKey=key;render(g,now);if(open)$('all').open=true}
}
// Applica la lingua ai testi fissi della pagina (attributi data-t, data-tp, data-ta).
function applyLang(){const t=T();document.documentElement.lang=lang;
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);
  document.querySelectorAll('[data-tp]').forEach(e=>e.placeholder=t[e.dataset.tp]);
  document.querySelectorAll('[data-ta]').forEach(e=>e.setAttribute('aria-label',t[e.dataset.ta]));
  const b=$('lang');b.textContent=t.switchTo;b.lang=t.switchTo.toLowerCase();b.setAttribute('aria-label',t.switchAria);
  fillDays();net();lastKey='';tick()}
$('lang').addEventListener('click',()=>{setLang(lang==='it'?'en':'it');applyLang()});
applyLang();setInterval(tick,1000);
// --- Fermata più vicina con la posizione del telefono ---
// La posizione si usa solo qui, sul telefono, e non viene mai salvata né inviata.
const VICINO_M=1000;   // oltre questa distanza non si cambia fermata (sei lontano dalla linea)
function distTxt(m){return m<1000?`${Math.max(10,Math.round(m/10)*10)} m`:`${(m/1000).toFixed(1).replace('.',lang==='it'?',':'.')} km`}
function geoMsg(){if(!geo)return '';const t=T();let txt='';
  if(geo.stato==='wait')txt=t.locWait;
  else if(geo.stato==='near'&&geo.i===sel)txt=t.locNear(distTxt(geo.metri));
  else if(geo.stato==='far')txt=t.locFar(STOPS[geo.i].name,distTxt(geo.metri));
  else if(geo.stato==='denied')txt=t.locDenied;
  else if(geo.stato==='fail')txt=t.locFail;
  return txt?`<p class="geo" role="status">${esc(txt)}</p>`:''}
// fromButton: premuto "Vicino a me" (mostra attesa ed errori); altrimenti è automatica e silenziosa se fallisce.
function locate(fromButton){
  if(!navigator.geolocation)return;
  const start=manual;
  if(fromButton||sel==null){geo={stato:'wait'};lastKey='';tick()}
  navigator.geolocation.getCurrentPosition(p=>{
    if(manual!==start)return;   // nel frattempo hai scelto tu una fermata
    const r=piuVicina(p.coords.latitude,p.coords.longitude);if(!r)return;
    if(r.metri<=VICINO_M){geo={stato:'near',i:r.i,metri:r.metri};pick(r.i,false,true)}
    else{geo={stato:'far',i:r.i,metri:r.metri};lastKey='';tick()}
  },err=>{
    if(manual!==start)return;
    geo=fromButton?{stato:err.code===1?'denied':'fail'}:null;lastKey='';tick();
  },{enableHighAccuracy:true,timeout:10000,maximumAge:60000});
}
if(navigator.geolocation)$('near').addEventListener('click',()=>locate(true));else $('near').classList.add('hide');
locate(false);
// Quando torni sull'app dopo almeno 5 minuti, rilegge la posizione (sui telefoni l'app resta spesso aperta in memoria).
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenAt=Date.now();return}
  lastKey='';tick();if(hiddenAt&&Date.now()-hiddenAt>=5*60*1000)locate(false)});
if(sel!=null)setTimeout(()=>{const b=document.querySelector(`#line button[data-i="${sel}"]`);b&&b.scrollIntoView({block:'nearest',inline:'center'})},50);

initPwa(applyLang);
