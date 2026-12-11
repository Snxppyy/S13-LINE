# S13 LINE: istruzioni per Claude

App web non ufficiale con gli orari del filobus **S13 di Lecce** (City Terminal / Foro Boario ↔ Ecotekne), pensata per gli studenti Unisalento. È una PWA statica: si installa sulla schermata Home (iPhone e Android) e funziona offline. Pubblicata con GitHub Pages: https://snxppyy.github.io/S13-LINE/ (repo `Snxppyy/S13-LINE`, branch `main`).

Contesto del progetto, decisioni, storia e obiettivi: @CONTESTO.md

## Come lavorare con me

- Parla con me in **italiano**, in modo semplice: ho poca esperienza tecnica. Spiega cosa hai cambiato e come lo vedo, senza gergo.
- **Una modifica alla volta**, sempre con lo stesso metodo:
  1. prima mi spieghi cosa vuoi cambiare e perché;
  2. poi la fai e la controlli tu (compreso il caso di prova di Porta Napoli, vedi `CONTESTO.md`);
  3. infine mi apri l'anteprima sul Mac così la provo io.
- **Non fare commit né push su GitHub finché non dico "aggiorna GitHub"** (o equivalente). Fino ad allora le modifiche restano solo sul Mac. Quando lo dico: rigenera il sito (vedi sotto), un commit con un messaggio chiaro in italiano, poi `git push`.
- L'accesso a GitHub è già configurato con `gh` (account Snxppyy).

## File

- `index.html`: struttura della pagina principale (si modifica direttamente). Stile in `css/`, codice in `js/` (moduli ES).
- `css/base.css`: carattere Figtree e colori (chiaro/scuro), comune a tutte le pagine. `css/app.css`: stile dell'app. `css/privacy.css`: stile della Privacy.
- `js/app.js`: interfaccia (ricerca, linea, tabelloni, giorno/ora, copia). `js/calcolo.js`: lettura orari, tipi di giorno, festivi nazionali (`FIXED`, Pasquetta), prossime 3 corse, ricerca fermate. `js/testi.js`: testi IT/EN (`L`) e lingua scelta. `js/pwa.js`: service worker, "Aggiorna", installazione, stato rete. `js/privacy.js`: pulsante IT/EN della Privacy.
- `js/linee/s13-fermate.js`: elenco fermate `STOPS` (nome mostrato, nome verso Ecotekne, nome verso City Terminal, alias di ricerca, latitudine, longitudine) e giorni senza servizio `NO_SERVICE`. Si modifica a mano.
- `js/linee/s13-orari.js` e `sw.js` sono **generati** da `build.py`: non modificarli a mano.
- Altre linee in futuro: un `dati/orari_XX.txt` e due file `js/linee/xx-fermate.js` / `xx-orari.js` per linea.
- `orari/`: i 4 PDF ufficiali SGM della S13 (S13a = verso Ecotekne, S13r = verso City Terminal; Feriale e Festivo). **Restano solo sul Mac**: sono esclusi da GitHub con `.gitignore` (deciso da Sosa l'11/12/2026), perché tutto ciò che è nel repository finisce online.
- `dati/orari_S13.txt`: tutte le corse, **una riga per corsa** (codice SGM, giorni, un orario per fermata). È **generato** da `estrai_pdf.py`: non modificarlo a mano.
- `strumenti/estrai_pdf.py`: legge i PDF in `orari/` e scrive `dati/orari_S13.txt`.
- `strumenti/build.py`: genera `js/linee/s13-orari.js` e `sw.js`. `strumenti/sw.tpl.js`: modello del service worker.
- `privacy.html`, `manifest.webmanifest`, `icons/`, `fonts/`: modificati direttamente.

## Rigenerare il sito

Dopo ogni modifica a qualsiasi file del sito (anche CSS, JS, `privacy.html`, icone o font), dalla cartella del progetto:

```bash
python3 strumenti/build.py
```

Lo script mette gli orari in `js/linee/s13-orari.js` e scrive `sw.js` con l'elenco dei file da salvare offline (preso da solo da `index.html`, `privacy.html`, `manifest.webmanifest` e dalle cartelle `css/`, `js/`, `fonts/`, `icons/`: un file nuovo lì dentro è incluso in automatico; se crei una cartella nuova, aggiungila a `OFFLINE` in `build.py`). La versione della cache dipende dall'impronta dei file: se un file cambia, cambia la versione e sui telefoni compare "Aggiorna".

Controllo dopo modifiche al codice: tutte le corse/fermate devono dare gli stessi risultati di prima (si può importare `js/calcolo.js` da Node, che non tocca la pagina) e la pagina non deve avere errori in console. I moduli ES non funzionano aprendo il file con doppio clic: serve l'anteprima qui sotto.

## Anteprima sul Mac

```bash
cd ~/S13-LINE && python3 -m http.server 8000
```

Poi apri http://localhost:8000 (Ctrl+C per fermare). Il service worker può mostrare una versione vecchia: in caso ricarica forzando (Cmd+Shift+R).

## Aggiornare orari, fermate o percorso

Gli orari vengono dal **sito ufficiale SGM** ("Orari di Direttrice", un PDF per direzione e per feriale/festivo). Quando cambiano, ti porto i PDF nuovi (o un file txt/md). Tu:

1. metti i PDF in `orari/` e rigeneri `dati/orari_S13.txt` con `strumenti/estrai_pdf.py` (serve `pypdf`, da installare in una cartella temporanea: istruzioni in cima allo script). Se cambia il nome dei file (es. anno "2728") o l'impaginazione, adatta lo script;
2. salva prima una copia del vecchio `orari_S13.txt` e mi mostri in parole semplici **cosa è cambiato** (corse aggiunte o tolte per tipo di giorno, fermate nuove o spostate);
3. controlli i dati: confronta alcune corse con i PDF, e verifica il caso di prova di Porta Napoli (se esiste ancora uguale);
4. aggiorni anno/data dei dati nel piè di pagina dell'app (testo `foot1` in `js/testi.js`, in italiano e inglese, e lo stesso testo in `index.html`) e in questo file; poi rigeneri con `build.py`;
5. se cambiano le fermate, aggiorni `STOPS` in `js/linee/s13-fermate.js` (alias di ricerca e **coordinate**: vedi "Posizione" sotto).

Se nei dati qualcosa non è chiaro o sembra un errore (es. un simbolo nuovo nei PDF), chiedimelo invece di indovinare.

## Scelte sui dati (non cambiarle senza chiedermelo)

- Orari ufficiali SGM **2026/27**, presi dai PDF l'11/12/2026 (cartella `orari/`).
- **Quattro tipi di giorno**: lunedì-giovedì (LG), venerdì (VE), sabato (SA), domenica e festivi (FE). Le corse lun-ven (LV) valgono sia per LG sia per VE.
- **Simboli dei PDF**: ① lun-ven, ② lun-gio, ③ venerdì, ④ sabato. Le corse **senza simbolo** (verso Ecotekne 06:00, 06:48, 08:09 "AG"; verso City Terminal 06:24 e 07:12 da Fiorini) passano **lun-ven**, non il sabato (confermato da Sosa l'11/12/2026).
- **Festivi**: orario della domenica. L'app riconosce da sola i festivi nazionali (Capodanno, Epifania, Pasquetta, 25 aprile, 1° maggio, 2 giugno, Ferragosto, Ognissanti, Immacolata, Natale, Santo Stefano). Orari estivi o di periodi speciali si aggiungono quando escono.
- **26 agosto (Sant'Oronzo)**: la S13 non passa per tutto il giorno (confermato da Sosa l'11/12/2026). In `js/linee/s13-fermate.js` è nella lista `NO_SERVICE`.
- **Corse da Economia**: alcune corse verso City Terminal partono da Ecotekne-Economia (sono quelle che tornano dal giro di Alvar Aalto e Ospedale) e non passano da Fiorini e Ingegneria.
- **City Terminal** verso Ecotekne: nei PDF ha due righe (fermate 145 e 146, a 1 minuto); l'app usa la prima.
- **Massaia** (verso Ecotekne) e **Massaglia** (verso City Terminal) sono la stessa fermata: nell'app è "Massaglia".
- **Diaz** solo in direzione City Terminal.
- **De Jacobis, Torre Mozza, Alvar Aalto, Ospedale Città di Lecce** solo in direzione Ecotekne. Alvar Aalto e Ospedale hanno poche corse (7 nei feriali e il sabato, 6 nei festivi): l'app mostra il numero del giorno scelto. Nei PDF l'Ospedale si chiama "Città di Lecce Hospital".
- **Fermate Ecotekne verso Ecotekne**: l'app mostra solo Ecotekne-Campus (fermata di arrivo; per tornare in città si usa Economia o Fiorini). Economia, Isufi, Ingegneria e Fiorini mostrano solo le corse verso City Terminal.
- **Ecotekne-Isufi**: verso City Terminal il filobus non ci ferma (non è nei PDF); l'app mostra gli orari della vicina Ecotekne-Ingegneria.

- **Posizione ("Vicino a me")**: all'apertura, e tornando sull'app dopo almeno 5 minuti, l'app legge la posizione e apre la fermata più vicina se è entro **1 km** (`VICINO_M` in `js/app.js`); più lontano resta l'ultima fermata con un avviso. Se il permesso è negato, all'apertura non compare nessun messaggio. Una scelta fatta a mano mentre si aspetta il GPS non viene sovrascritta. La posizione non viene mai salvata né inviata (deciso da Sosa l'11/12/2026).
- **Coordinate delle fermate**: dai dati GTFS ufficiali SGM pubblicati dal Comune di Lecce (http://dati.comune.lecce.it/trasporti/gtfs/google_transit.zip, licenza CC BY 4.0, citata nella pagina Privacy; versione di luglio 2025). Per le fermate presenti nelle due direzioni si usa il punto medio tra i due pali, altrimenti il palo della direzione mostrata. **Ecotekne-Campus non è nei dati 2025**: la sua posizione l'ha indicata Sosa l'11/12/2026 (tra l'Ospedale e il palo di Economia verso Ecotekne, coerente con l'ordine dei PDF). Una fermata con coordinate `null` è esclusa dalla ricerca della fermata più vicina. Una fermata nuova va aggiunta con le coordinate (dal GTFS aggiornato, o chiedendole a Sosa): non inventarle.

## Regole fisse

- Niente loghi, nomi grafici o colori ufficiali dell'azienda di trasporto; resta sempre visibile la scritta "App non ufficiale".
- Va citata la fonte degli orari: "Fonte: sito SGM".
- Nessun tracking, statistica, pubblicità, cookie o risorsa di terze parti (CDN, font esterni, mappe): tutto è servito dal sito stesso. Se una modifica lo richiederebbe, chiedimelo prima.
- Se cambia cosa resta salvato sul telefono, aggiorna anche `privacy.html` e la data "Ultimo aggiornamento".
- **Lingue**: l'app è in **italiano e inglese**. Tutti i testi dell'app stanno nell'oggetto `L` in `js/testi.js` (`L.it` e `L.en`); i testi fissi della pagina sono collegati con gli attributi `data-t`, `data-tp` (segnaposto) e `data-ta` (etichette per l'accessibilità). La pagina `privacy.html` ha le due versioni nella stessa pagina (blocchi `.it` e `.en`). **Ogni testo nuovo va scritto in entrambe le lingue.** I nomi delle fermate restano in italiano.
- Oggi la linea è solo la S13, ma più avanti arriveranno altre linee: quando tocchi dati o struttura, evita scelte che rendano difficile aggiungerle.
