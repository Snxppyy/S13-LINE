# S13 LINE

Orari del filobus S13 di Lecce (City Terminal / Foro Boario ↔ Ecotekne): app web non ufficiale, si installa sulla schermata Home e funziona anche offline.

Sito: https://snxppyy.github.io/S13-LINE/

Non collegata all'azienda di trasporto. Orari ufficiali SGM 2026/27 (lunedì-giovedì, venerdì, sabato, domenica e festivi), presi dai PDF del sito SGM.

## Aggiornare gli orari

1. Metti i nuovi PDF SGM in `orari/` e rigenera `sorgenti/orari_S13.txt` con `sorgenti/estrai_pdf.py` (istruzioni in cima allo script). Per l'interfaccia modifica `sorgenti/index.tpl.html`.
2. Dalla cartella `sorgenti/`: `python3 build.py orari_S13.txt index.tpl.html .. sw.tpl.js`
3. Pubblica: il service worker cambia versione da solo e sui telefoni compare "Aggiorna".
