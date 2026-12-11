// S13 LINE: pulsante IT/EN della pagina Privacy.
// Usa la stessa lingua dell'app: quella salvata, altrimenti quella del telefono.
{
let lang='it';
try{const v=localStorage.getItem('s13-lingua');lang=v==='it'||v==='en'?v:((navigator.languages||[navigator.language||'it'])[0]||'it').toLowerCase().startsWith('it')?'it':'en'}catch(e){}
const b=document.getElementById('lang');
const apply=()=>{document.documentElement.lang=lang;b.textContent=lang==='it'?'EN':'IT';b.lang=lang==='it'?'en':'it';b.setAttribute('aria-label',lang==='it'?'Switch to English':'Passa all\'italiano')};
b.hidden=false;
b.addEventListener('click',()=>{lang=lang==='it'?'en':'it';try{localStorage.setItem('s13-lingua',lang)}catch(e){}apply()});
apply();
}
