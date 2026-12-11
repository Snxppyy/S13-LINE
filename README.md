# S13 LINE

Orari del filobus S13 di Lecce (City Terminal / Foro Boario ↔ Ecotekne): app web non ufficiale, si installa sulla schermata Home e funziona anche offline.

Sito: https://snxppyy.github.io/S13-LINE/

Non collegata all'azienda di trasporto. Orari feriali rilevati il 10/12/2026; domenica stimata.

## Aggiornare gli orari

1. Modifica `sorgenti/orari_S13.txt` (o `sorgenti/index.tpl.html` per l'interfaccia).
2. Dalla cartella `sorgenti/`: `python3 build.py orari_S13.txt index.tpl.html .. sw.tpl.js`
3. Pubblica: il service worker cambia versione da solo e sui telefoni compare "Aggiorna".
