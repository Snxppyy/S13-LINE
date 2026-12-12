# S13 LINE

Orari del filobus S13 di Lecce (City Terminal / Foro Boario ↔ Ecotekne): app web non ufficiale, si installa sulla schermata Home e funziona anche offline.

Sito: https://snxppyy.github.io/S13-LINE/

Non collegata all'azienda di trasporto. Orari ufficiali SGM 2026/27 (lunedì-giovedì, venerdì, sabato, domenica e festivi), presi dai PDF del sito SGM. Strade della mappa © OpenStreetMap contributors (ODbL).

## Struttura

```
index.html            pagina principale
privacy.html          informativa privacy (italiano e inglese)
manifest.webmanifest  dati per l'installazione come app
sw.js                 service worker per l'uso offline (generato)
css/                  stile: base.css (colori e carattere), app.css, privacy.css
js/                   codice: app.js (interfaccia), calcolo.js (orari e ricerca),
                      testi.js (italiano e inglese), pwa.js (offline e installazione),
                      mappa.js (mappa), piedi.js (percorso a piedi), foglio.js (fogli dal basso),
                      tema.js (tema chiaro/scuro)
js/mappa/             strade di Lecce da OpenStreetMap (generato da scarica_strade.py)
js/linee/             dati di ogni linea: s13-fermate.js, s13-orari.js (generato)
dati/orari_S13.txt    tutte le corse, una riga per corsa (generato dai PDF)
strumenti/            build.py, estrai_pdf.py, scarica_strade.py, modello del service worker
icons/                icone
```

## Provare sul computer

```bash
python3 -m http.server 8000
```

Poi apri http://localhost:8000.

## Aggiornare gli orari

1. Metti i nuovi PDF SGM in `orari/` (non pubblicata) e rigenera `dati/orari_S13.txt` con `strumenti/estrai_pdf.py` (istruzioni in cima allo script). Le fermate si modificano in `js/linee/s13-fermate.js`.
2. Rigenera il sito: `python3 strumenti/build.py`
3. Pubblica: il service worker cambia versione da solo e sui telefoni compare "Aggiorna".
