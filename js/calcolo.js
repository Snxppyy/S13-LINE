// S13 LINE: calcoli (nessun accesso alla pagina).
// Legge gli orari, riconosce tipo di giorno e festivi, trova le prossime corse e cerca le fermate.
import {RAW} from './linee/s13-orari.js';
import {STOPS,NO_SERVICE} from './linee/s13-fermate.js';
import {AVVISI} from './linee/s13-avvisi.js';
export {STOPS};
// Variazioni e avvisi non ancora finiti alla data di oggi (AAAA-MM-GG), dal più vicino.
export const variazioni=oggi=>AVVISI.filter(a=>a.al>=oggi).sort((a,b)=>a.dal<b.dal?-1:1);

export const toM=s=>{const[h,m]=s.split(':');return +h*60+ +m};
export const hm=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
// Orari corsa per corsa (da orari_S13.txt): TT[direzione][fermata][tipo di giorno] = minuti dalla mezzanotte.
// Tipi di giorno: LG lunedì-giovedì, VE venerdì, SA sabato, FE domenica e festivi. Le corse LV valgono sia LG sia VE.
const KINDS={LV:['LG','VE'],LG:['LG'],VE:['VE'],SA:['SA'],FE:['FE']};
export const TT={E:{},C:{}};
{let sec=null,cols=[];
for(const l of RAW.split('\n')){
  if(l.startsWith('=== VERSO ECOTEKNE'))sec='E';
  else if(l.startsWith('=== VERSO CITY'))sec='C';
  else if(l.startsWith('FERMATE:')){cols=l.slice(8).split('|').map(s=>s.trim());for(const s of cols)TT[sec][s]={LG:[],VE:[],SA:[],FE:[]}}
  else if(sec&&l.trim()){const p=l.trim().split(/\s+/);p.slice(2).forEach((t,i)=>{if(t!=='-')for(const k of KINDS[p[1]])TT[sec][cols[i]][k].push(toM(t))})}
}
for(const d in TT)for(const s in TT[d])for(const k in TT[d][s])TT[d][s][k].sort((a,b)=>a-b)}
const KIND_OF_DOW=['FE','LG','LG','LG','LG','VE','SA'];
// Festivi nazionali: nei festivi vale l'orario della domenica.
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31);return [mo,(h+l-7*m+114)%31+1]}
const FIXED={'1-1':'Capodanno','1-6':'Epifania','4-25':'Festa della Liberazione','5-1':'Festa dei Lavoratori','6-2':'Festa della Repubblica','8-15':'Ferragosto','11-1':'Ognissanti','12-8':'Immacolata','12-25':'Natale','12-26':'Santo Stefano'};
export function holiday(y,m,d){if(FIXED[m+'-'+d])return FIXED[m+'-'+d];const[em,ed]=easter(y),p=new Date(Date.UTC(y,em-1,ed+1));return p.getUTCMonth()+1===m&&p.getUTCDate()===d?'Pasquetta':null}
// Un "giorno": giorno della settimana, tipo di orario, eventuale festivo e il giorno dopo.
export function realDay(y,m,d){const dt=new Date(Date.UTC(y,m-1,d)),dow=dt.getUTCDay(),off=NO_SERVICE[m+'-'+d],fest=off||holiday(y,m,d);
  return {dow,fest,k:off?'NO':fest?'FE':KIND_OF_DOW[dow],next:()=>{const t=new Date(Date.UTC(y,m-1,d+1));return realDay(t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate())}}}
export function chosenDay(v){if(v==='F')return {dow:null,fest:null,k:'FE',next:()=>chosenDay('1')};
  const dow=+v;return {dow,fest:null,k:KIND_OF_DOW[dow],next:()=>chosenDay(String((dow+1)%7))}}
export function times(stop,dir,g){
  const row=stop[dir];if(!row)return null;
  return (TT[dir][row]||{})[g.k]||[];
}
export function next3(stop,dir,g,now){
  const today=times(stop,dir,g);if(!today)return null;
  const res=today.filter(t=>t>=now).slice(0,3).map(t=>({t,wait:t-now,dom:false}));
  const tom=times(stop,dir,g.next());
  for(const t of tom){if(res.length>=3)break;res.push({t,wait:t+1440-now,dom:true})}
  return res;
}
export const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function lev(a,b){const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]}
export function search(q){
  q=norm(q);if(!q)return [];
  const out=[];
  STOPS.forEach((s,i)=>{let best=99;
    for(const c of [norm(s.name),...(s.al?[norm(s.al)]:[])]){
      if(c.startsWith(q))best=Math.min(best,0);
      else if(c.includes(q))best=Math.min(best,0.5);
      else{best=Math.min(best,lev(q,c));
        for(let L=Math.max(1,q.length-1);L<=q.length+1;L++)for(let k=0;k+L<=c.length;k++)best=Math.min(best,lev(q,c.slice(k,k+L))+0.25)}
    }
    if(best<=Math.max(1,Math.floor(q.length/4))+0.25)out.push({i,best});
  });
  return out.sort((a,b)=>a.best-b.best||a.i-b.i).map(o=>o.i);
}
// Distanza in metri tra due punti (formula haversine sulla sfera terrestre).
export function distanza(lat1,lon1,lat2,lon2){const R=6371000,r=Math.PI/180,dLa=(lat2-lat1)*r,dLo=(lon2-lon1)*r;
  const h=Math.sin(dLa/2)**2+Math.cos(lat1*r)*Math.cos(lat2*r)*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
// Fermata di partenza più vicina a un punto: {i (indice in STOPS), metri}.
// Salta le fermate senza coordinate e quelle di solo arrivo (es. Ecotekne-Campus).
export function piuVicina(lat,lon){let best=null;
  STOPS.forEach((s,i)=>{if(s.lat==null||s.arr)return;const m=distanza(lat,lon,s.lat,s.lon);if(!best||m<best.metri)best={i,metri:m}});
  return best}
export function romeNow(){
  const p={};for(const x of new Intl.DateTimeFormat('en-US',{timeZone:'Europe/Rome',weekday:'short',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date()))p[x.type]=x.value;
  const [y,m,d]=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('-').map(Number);
  return {day:realDay(y,m,d),data:`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`,dow:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),min:(+p.hour%24)*60+ +p.minute,sec:+p.second};
}
