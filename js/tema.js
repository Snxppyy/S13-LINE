// S13 LINE: tema chiaro o scuro scelto a mano (interruttore sole/luna). Senza scelta segue il telefono.
// Script normale (non modulo) caricato in <head>, così la pagina si apre già con i colori giusti, senza lampi.
try{const v=localStorage.getItem('s13-tema');if(v==='light'||v==='dark')document.documentElement.style.colorScheme=v}catch(e){}
