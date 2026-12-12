// S13 LINE: percorso a piedi fino alla fermata, sulle strade e i passaggi pedonali di OpenStreetMap
// salvati nel sito (js/mappa/lecce-strade.js). Il calcolo avviene solo sul telefono.
import {MAPPA} from './mappa/lecce-strade.js';

const PASSO=75;          // metri al minuto a piedi (circa 4,5 km/h)
const MAX_AGGANCIO=250;  // oltre questa distanza dalla strada più vicina si usa la linea d'aria
let rete=null;           // costruita la prima volta che serve

// Rete delle strade: un nodo per ogni punto (in metri interi), collegato ai vicini lungo la strada.
function costruisci(){
  const id=new Map(),xs=[],ys=[],vic=[],ea=[],eb=[];
  const nodo=(x,y)=>{const k=x*100000+y;let i=id.get(k);if(i===undefined){i=xs.length;id.set(k,i);xs.push(x);ys.push(y);vic.push([])}return i};
  for(const g of ['principali','normali','pedonali'])   // le strade veloci (tangenziale) a piedi no
    for(const l of MAPPA[g].split(';')){let prima=-1;
      for(const p of l.split(' ')){const [x,y]=p.split(',').map(Number),i=nodo(x,y);
        if(prima>=0&&prima!==i){const d=Math.hypot(xs[i]-xs[prima],ys[i]-ys[prima]);vic[prima].push(i,d);vic[i].push(prima,d);ea.push(prima);eb.push(i)}
        prima=i}}
  rete={xs,ys,vic,ea,eb};
}

// Punto più vicino su un tratto di strada: {a,b} estremi del tratto, q il punto, d la distanza.
function aggancia(p){const {xs,ys,ea,eb}=rete;let best=null,bd=Infinity;
  for(let e=0;e<ea.length;e++){const a=ea[e],b=eb[e],ax=xs[a],ay=ys[a],dx=xs[b]-ax,dy=ys[b]-ay,l2=dx*dx+dy*dy;
    const t=l2?Math.max(0,Math.min(1,((p[0]-ax)*dx+(p[1]-ay)*dy)/l2)):0,qx=ax+t*dx,qy=ay+t*dy,d=(qx-p[0])**2+(qy-p[1])**2;
    if(d<bd){bd=d;best={a,b,q:[qx,qy]}}}
  if(best)best.d=Math.sqrt(bd);return best}

// Distanze più brevi da un punto su un tratto di strada (Dijkstra con una piccola coda a priorità).
function distanze(s){
  const {vic,xs,ys}=rete,n=vic.length,dist=new Float64Array(n).fill(Infinity),da=new Int32Array(n).fill(-1),heap=[];
  const push=(d,i)=>{heap.push([d,i]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){const a=2*k+1,b=a+1;let m=k;if(a<heap.length&&heap[a][0]<heap[m][0])m=a;if(b<heap.length&&heap[b][0]<heap[m][0])m=b;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m}}return top};
  for(const i of [s.a,s.b]){const d=Math.hypot(xs[i]-s.q[0],ys[i]-s.q[1]);if(d<dist[i]){dist[i]=d;push(d,i)}}
  while(heap.length){const [d,i]=pop();if(d>dist[i])continue;
    const v=vic[i];for(let j=0;j<v.length;j+=2){const nd=d+v[j+1];if(nd<dist[v[j]]){dist[v[j]]=nd;da[v[j]]=i;push(nd,v[j])}}}
  return {dist,da};
}

// Da te (u) alla fermata (v), in metri. Restituisce i punti del percorso, i metri e i minuti.
// Se le strade non bastano (fuori zona, nessun collegamento) torna null: l'app usa la linea d'aria.
export function percorsoAPiedi(u,v){
  if(!rete)costruisci();
  const s=aggancia(u),t=aggancia(v);
  if(!s||!t||s.d>MAX_AGGANCIO||t.d>MAX_AGGANCIO)return null;
  const {xs,ys}=rete;let pts;
  if((s.a===t.a&&s.b===t.b)||(s.a===t.b&&s.b===t.a))pts=[u,s.q,t.q,v];   // stessa strada, stesso tratto
  else{const {dist,da}=distanze(s);
    const fine=[t.a,t.b].map(i=>[i,dist[i]+Math.hypot(xs[i]-t.q[0],ys[i]-t.q[1])]).sort((x,y)=>x[1]-y[1])[0];
    if(!isFinite(fine[1]))return null;
    const via=[fine[0]];while(da[via[via.length-1]]>=0)via.push(da[via[via.length-1]]);
    pts=[u,s.q,...via.reverse().map(i=>[xs[i],ys[i]]),t.q,v]}
  let m=0;for(let i=1;i<pts.length;i++)m+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  return {pts,metri:m,min:Math.max(1,Math.ceil(m/PASSO))};
}
