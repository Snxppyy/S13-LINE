# S13 LINE: regole del progetto (per Grok in Cursor e per Claude)

Questo è il file di regole **unico**, letto da tutti e due gli strumenti: Cursor lo legge da solo, Claude lo importa da `CLAUDE.md`. Se cambia una regola, cambiala qui.

App web non ufficiale con gli orari del filobus **S13 di Lecce** (City Terminal / Foro Boario ↔ Ecotekne), pensata per gli studenti Unisalento. È una PWA statica: si installa sulla schermata Home (iPhone e Android) e funziona offline. Pubblicata con GitHub Pages: https://snxppyy.github.io/S13-LINE/ (repo `Snxppyy/S13-LINE`, branch `main`). Tutto ciò che arriva su `main` va online.

Contesto, decisioni e storia del progetto: `CONTESTO.md` (leggilo prima di un lavoro nuovo). Come lavoriamo in tre (Sosa, Claude, Grok): `WORKFLOW.md`.

## Con Sosa

- Scrivi a Sosa in **italiano**, in modo semplice: ha poca esperienza tecnica. Spiega cosa hai cambiato e come lo vede, senza gergo.
- Se nei dati o nel compito qualcosa non è chiaro, chiedi invece di indovinare.

## Lavoro a compiti (PLAN.md)

- Le funzioni nuove sono divise in compiti piccoli in `PLAN.md`, scritti da Claude. Ogni compito dice cosa fare, quali file, cosa non toccare e quando è **fatto** ("Fatto quando").
- **Un compito alla volta**, nell'ordine. Non fare compiti dopo, non "migliorare" altro codice di passaggio, non cambiare le "Scelte sui dati" qui sotto.
- Un compito è finito solo quando tutti i punti di "Fatto quando" sono veri e i **controlli** (sotto) passano. Allora: segna il compito `fatto` in `PLAN.md`, fai **un commit** con un messaggio chiaro in italiano, e fermati per Sosa.
- **Bloccato dopo 2 tentativi** sullo stesso errore: non provare una terza strada. Segna il compito `bloccato` e scrivi sotto "Bloccato" cosa hai provato, l'errore esatto (testo della console o del terminale) e i file toccati. Poi dì a Sosa di portarlo a Claude: Claude scrive la correzione nel compito e il lavoro torna a te.
- Se un compito ti sembra sbagliato o contro queste regole, non farlo a modo tuo: scrivilo sotto il compito e fermati.

## Rami, commit e pubblicazione

- Lavora sempre su un **ramo** della funzione (il nome è in cima a `PLAN.md`), mai su `main`.
- Quando tutti i compiti sono `fatto`: `git push` del ramo e apri una **pull request** verso `main` (con `gh`, account Snxppyy). Nella descrizione metti l'elenco dei compiti e una sezione **"Da controllare"** con i punti di cui non sei sicuro: Claude rivede solo quelli e le parti delicate (dati e calcolo degli orari, `build.py`/`sw.js`, cosa resta salvato sul telefono).
- **Mai push su `main`, mai merge.** Il merge su `main` pubblica il sito: lo decide solo Sosa, quando dice "aggiorna GitHub".
- Ritocchi piccoli fatti da Sosa a mano (Tab): valgono le stesse regole, compreso `build.py` prima del commit.

## Controlli prima di ogni commit

1. `python3 strumenti/build.py` (vedi "Rigenerare il sito").
2. Il caso di prova **Porta Napoli, giovedì alle 16:17** deve dare: verso Ecotekne 16:26, 16:39, 16:50; verso City Terminal 16:18, 16:31, 16:42 (si può importare `js/calcolo.js` da Node).
3. Se hai toccato il calcolo o i dati: tutte le corse e fermate danno gli stessi risultati di prima.
4. Anteprima (vedi sotto) senza errori nella console del browser.
5. Ogni testo nuovo è in italiano **e** inglese (`js/testi.js`).

## File

- `index.html`: struttura della pagina principale (si modifica direttamente). Stile in `css/`, codice in `js/` (moduli ES).
- `css/base.css`: carattere (quello del telefono: SF Pro su iPhone, Roboto su Android) e colori (chiaro/scuro), comune a tutte le pagine. `css/app.css`: stile dell'app. `css/privacy.css`: stile della Privacy.
- `js/app.js`: interfaccia (pannello della fermata con direzione e minuti, preferiti, "Cambia fermata" con ricerca e linea, tutti gli orari sotto il pannello, posizione, giorno/ora, copia). `js/calcolo.js`: lettura orari, tipi di giorno, festivi nazionali (`FIXED`, Pasquetta), prossime 3 corse, ricerca fermate. `js/testi.js`: testi IT/EN (`L`) e lingua scelta. `js/pwa.js`: service worker, aggiornamenti (da soli se la versione nuova arriva entro 15 secondi dall'apertura o dal ritorno sull'app e non hai toccato niente, altrimenti barra "Aggiorna"), installazione, stato rete. `js/tema.js`: tema chiaro/scuro scelto a mano, caricato in `<head>` di tutte le pagine. `js/mappa.js`: mappa di sfondo. `js/piedi.js`: percorso a piedi fino alla fermata. `js/foglio.js`: fogli che salgono dal basso (pannello unico della fermata con `creaPannello`, "Cambia fermata" con `creaFoglio`). `js/privacy.js`: pulsante IT/EN della Privacy.
- `js/linee/s13-avvisi.js`: variazioni e avvisi della linea (`AVVISI`: `dal`, `al`, `importante`, testo `it`/`en`), mostrati nel foglio della campanella dalla pubblicazione fino al giorno `al` compreso. Si modifica a mano, solo con avvisi ufficiali SGM portati da Sosa.
- `js/linee/s13-fermate.js`: elenco fermate `STOPS` (nome mostrato, nome verso Ecotekne, nome verso City Terminal, alias di ricerca, latitudine, longitudine) e giorni senza servizio `NO_SERVICE`. Si modifica a mano.
- `js/linee/s13-orari.js` e `sw.js` sono **generati** da `build.py`: non modificarli a mano.
- Altre linee in futuro: un `dati/orari_XX.txt` e due file `js/linee/xx-fermate.js` / `xx-orari.js` per linea.
- `orari/`: i 4 PDF ufficiali SGM della S13 (S13a = verso Ecotekne, S13r = verso City Terminal; Feriale e Festivo). **Restano solo sul Mac**: sono esclusi da GitHub con `.gitignore` (deciso da Sosa l'11/12/2026), perché tutto ciò che è nel repository finisce online.
- `dati/orari_S13.txt`: tutte le corse, **una riga per corsa** (codice SGM, giorni, un orario per fermata). È **generato** da `estrai_pdf.py`: non modificarlo a mano.
- `strumenti/estrai_pdf.py`: legge i PDF in `orari/` e scrive `dati/orari_S13.txt`.
- `strumenti/build.py`: genera `js/linee/s13-orari.js` e `sw.js`.
- `strumenti/scarica_strade.py`: scarica le strade da OpenStreetMap (solo con `--aggiorna`, altrimenti riusa `dati/osm-grezzo.json`) e genera `js/mappa/lecce-strade.js`. Non modificare a mano quel file. `strumenti/sw.tpl.js`: modello del service worker.
- `privacy.html`, `manifest.webmanifest`, `icons/`: modificati direttamente.
- `grafica/logo.png`: logo originale S13 LINE (1024 px), da cui sono fatte le icone in `icons/`. **Resta solo sul Mac** (escluso con `.gitignore`, deciso da Sosa il 12/12/2026): non va nel sito, altrimenti ogni telefono lo scaricherebbe per l'uso offline.

## Rigenerare il sito

Dopo ogni modifica a qualsiasi file del sito (anche CSS, JS, `privacy.html` o icone), dalla cartella del progetto:

```bash
python3 strumenti/build.py
```

Lo script mette gli orari in `js/linee/s13-orari.js` e scrive `sw.js` con l'elenco dei file da salvare offline (preso da solo da `index.html`, `privacy.html`, `manifest.webmanifest` e dalle cartelle `css/`, `js/`, `icons/`: un file nuovo lì dentro è incluso in automatico; se crei una cartella nuova, aggiungila a `OFFLINE` in `build.py`). La versione della cache dipende dall'impronta dei file: se un file cambia, cambia la versione e sui telefoni compare "Aggiorna".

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
5. se SGM annuncia variazioni (deviazioni, fermate sospese, scioperi), le aggiungi in `js/linee/s13-avvisi.js` con le date, in italiano e inglese;
6. se cambiano le fermate, aggiorni `STOPS` in `js/linee/s13-fermate.js` (alias di ricerca e **coordinate**: vedi "Posizione" sotto).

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

- **Posizione**: all'apertura, e tornando sull'app dopo almeno 5 minuti, l'app legge la posizione e apre la fermata più vicina se è entro **1 km** (`VICINO_M` in `js/app.js`); più lontano resta l'ultima fermata con un avviso. Se il permesso è negato, all'apertura non compare nessun messaggio. Una scelta fatta a mano mentre si aspetta il GPS non viene sovrascritta. La posizione non viene mai salvata né inviata (deciso da Sosa l'11/12/2026): l'ultima resta solo in memoria finché l'app è aperta, per minuti a piedi e distanze.
- **Coordinate delle fermate**: dai dati GTFS ufficiali SGM pubblicati dal Comune di Lecce (http://dati.comune.lecce.it/trasporti/gtfs/google_transit.zip, licenza CC BY 4.0, citata nella pagina Privacy; versione di luglio 2025). Per le fermate presenti nelle due direzioni si usa il punto medio tra i due pali, altrimenti il palo della direzione mostrata. **Ecotekne-Campus non è nei dati 2025**: la sua posizione l'ha indicata Sosa l'11/12/2026 (tra l'Ospedale e il palo di Economia verso Ecotekne, coerente con l'ordine dei PDF). Una fermata con coordinate `null` è esclusa dalla ricerca della fermata più vicina. Una fermata nuova va aggiunta con le coordinate (dal GTFS aggiornato, o chiedendole a Sosa): non inventarle.

## Schermata principale (rifatta il 12/12/2026)

Progetto deciso con Sosa nel sistema di design https://claude.ai/artifact/E2d4ektHeeBzbJXJsWY4GU (versione B con mappa) e costruito in 7 passi. Com'è fatta:
- **In alto**: mappa di sfondo (`js/mappa.js`) con le strade OpenStreetMap salvate in `js/mappa/lecce-strade.js` (generato da `strumenti/scarica_strade.py`; ODbL, citata sulla mappa e in Privacy; il percorso rosso della linea è calcolato sulle strade tra le fermate, approssimato; dati grezzi in `dati/osm-grezzo.json`, escluso da GitHub). Sopra: logo S13 LINE (`icons/icon-192.png`, lo stesso dell'icona dell'app, deciso da Sosa il 12/12/2026), ora, interruttori lingua (bandiere) e tema (sole/luna).
- **Pannello** (contenuto delle fasi 1 e 2, vedi sotto): nome della fermata con stella e "Cambia", preferiti (capsule, `s13-preferite`), minuti a piedi e metri di strada (entro 1 km: `js/piedi.js` calcola sul telefono il percorso più breve su strade e passaggi pedonali, 75 m al minuto, tangenziale esclusa; se non lo trova usa la linea d'aria con "circa"), oltre 1 km "Sei a X km" e capsula sulla mappa, direzione con l'attesa nei due bottoni (`s13-direzione`; dove il filobus passa in un solo senso, come ai capolinea e alle fermate di Ecotekne, c'è un solo bottone largo quanto la riga, deciso da Sosa il 12/12/2026); nel bottone della direzione scelta c'è solo "Verso" e il nome, perché i minuti sono già nel numero grande, minuti grandi, due corse dopo, "Tutti gli orari" e "Altro giorno".
- **Foglio unico a tre fasi** (deciso da Sosa il 12/12/2026, `creaPannello` in `js/foglio.js`): la pagina non scorre; la mappa riempie lo schermo e il pannello della fermata è un foglio fisso, in ordine di importanza. **Fase 1** (all'apertura, bassa): nome con stella e "Cambia", direzione, prossimo filobus, la riga "a piedi" se sei entro 1 km (`tuoBus` in `js/app.js`: "Fai in tempo: 6 min (450 m) a piedi", oppure in giallo "Non fai in tempo… Prendi quello delle 14:14"; il numero grande resta il prossimo filobus; solo con l'ora di adesso; quando c'è, in fase 2 non si ripete il riquadro a piedi; deciso da Sosa il 12/12/2026), e solo gli avvisi da non perdere (posizione cercata o lontana, giorno senza servizio, giorno/ora scelti a mano); finisce al segno `.f1`. **Fase 2**: tutto il pannello (corse dopo, a piedi, avvisi del giorno, preferiti, "Tutti gli orari", "Altro giorno"). **Fase 3**: tutto lo schermo, scorre: tutti gli orari del giorno per ora (dall'ora attuale; le ore passate con "Corse prima delle…"), giorno/ora, copia, piè di pagina. Le fasi si calcolano dal contenuto (la 2 si salta se è quasi uguale alla 1); il foglio segue il dito da qualsiasi punto (un tocco su un pulsante lo preme, un trascinamento sposta il foglio) e quando lo lasci va alla fase più vicina a dove arriverebbe con la sua velocità (un colpo veloce porta almeno alla fase dopo). In fase 3 si scende tirando giù dall'inizio. Maniglia: sale di una fase (dalla 3 torna alla 1); Esc e tocco sulla mappa scurita: fase 1. La mappa inquadra la fermata nella parte libera (`bordoMappa`) e si sposta quando il foglio si ferma su un'altra fase.
- **Fogli** (`js/foglio.js`): "Cambia fermata" con ricerca, pulsante della posizione e linea in verticale con la distanza da te. Seguono il dito, si chiudono tirando giù, toccando la mappa o con Esc.
- **Avvisi** (decisi da Sosa il 12/12/2026, `renderAvvisi` in `js/app.js`): non stanno nel pannello. Campanella piccola sotto l'interruttore del tema con il numero di avvisi (giallo, rosso se ce n'è uno importante). Toccandola si apre **in alto** una finestrella (`.avvp`, larga al massimo 300 px, alta al massimo il 40% dello schermo, con la punta verso la campanella) che copre solo un angolo della mappa: giorno senza servizio, variazioni di `s13-avvisi.js`, orario del giorno (venerdì, sabato, domenica, festivi), note della fermata (Campus, Isufi, Alvar Aalto, Ospedale) e in fondo il promemoria di controllare gli avvisi alle fermate. Quando il foglio sale fin sotto la campanella (fase 3), lei e la scritta "© OpenStreetMap" spariscono in dissolvenza (`fogliAlto` in `js/app.js`) e la finestrella si chiude. Si chiude con la campanella, la ×, Esc (solo lei, il cursore torna sulla campanella) o toccando fuori (il tocco arriva comunque dove hai toccato).
- **Prima apertura** (nessuna fermata salvata): "Dove ti trovi?" con "Usa la mia posizione" e "Scegli dalla lista".
- **Barra di stato del telefono**: dello stesso colore della mappa (`#e6e9ee` chiaro, `#181c24` scuro), aggiornata da `showTema` in `js/app.js` (deciso da Sosa il 12/12/2026); anche `theme_color` del manifest. Nella Privacy è il colore della pagina (`js/privacy.js` segue il tema scelto a mano).
- **Telefono** (skill `emil:mobile-native`, 12/12/2026): in `css/base.css` niente riquadro al tocco, niente testo ingrandito in orizzontale, `touch-action:manipulation` su pulsanti e link; viewport con `interactive-widget=resizes-content` (su Android la tastiera accorcia la pagina). Mai `user-scalable=no`: i campi di testo restano a 16 px o più. Ora "Passa alle" in nero e bordi dei pulsanti tutti da 1 px (stessa data).
- **Tema**: `s13-tema` (senza scelta segue il telefono), applicato da `js/tema.js` in `<head>` di tutte le pagine per non avere lampi.
- **Carattere**: quello del telefono (`--font` in `css/base.css`: SF Pro su iPhone, Roboto su Android). Il file di SF Pro non va mai messo nel sito (licenza Apple).
- **Allineamento dei riquadri**: etichetta piccola sopra, valore grande sotto, tutto a sinistra, griglia a due colonne.
- **Animazioni** (poche, apposta): pulsanti che si abbassano appena (160 ms), cerchio degli interruttori (200 ms), riquadro scuro che scivola tra le due direzioni (200 ms), numeri in dissolvenza solo quando cambiano fermata, direzione o corsa in arrivo (150 ms, mai a ogni minuto), alone che pulsa sul segnaposto mentre si cerca la posizione, mappa che scorre verso la nuova fermata quando la cambi (350 ms), stella che si riempie con un piccolo rimbalzo e capsula nuova che entra (solo quando aggiungi un preferito), mappa che si sposta una volta quando arriva la posizione (500 ms) con il pallino blu in dissolvenza, fogli che salgono (~400 ms) e scendono (~300 ms) con una molla senza rimbalzo (`creaMolla` in `js/foglio.js`) che parte sempre dalla posizione e dalla velocità attuali: si possono afferrare, chiudere o riaprire a metà senza salti, e mentre scendono il velo scuro lascia già passare i tocchi; il riquadro della direzione riparte da dove si trova. Rifiniture: barre "Aggiorna"/"Installa" che scendono (250 ms) e spariscono in dissolvenza (150 ms), "Copia gli orari" che diventa "Copiato ✓", suggerimento della maniglia una volta sola alla prima apertura (`s13-maniglia`, il pannello sale di 18 px e torna giù), dissolvenza dei colori al cambio di tema (View Transitions, 250 ms). Avvisi: la finestrella cresce dalla campanella (200 ms, si chiude in 150 ms, transizione CSS che si inverte a metà), gli avvisi entrano uno dopo l'altro solo all'apertura (35 ms), la campanella oscilla appena all'apertura (420 ms), il numero compare piano. Niente animazioni sui minuti che cambiano. Con "riduci movimento" restano solo le dissolvenze.

## Regole fisse

- Niente librerie, framework o pacchetti esterni (npm, React, motion, ecc.): HTML, CSS e JavaScript scritti nel progetto, moduli ES senza strumenti di build oltre a `strumenti/build.py`.
- Niente loghi, nomi grafici o colori ufficiali dell'azienda di trasporto; resta sempre visibile la scritta "App non ufficiale". Nell'app è piccola e grigia a destra della maniglia del pannello (`.nouff`), visibile in tutte le fasi e alla prima apertura (12/12/2026).
- Va citata la fonte degli orari: "Fonte: sito SGM".
- Nessun tracking, statistica, pubblicità, cookie o risorsa di terze parti (CDN, font esterni, mappe): tutto è servito dal sito stesso. Se una modifica lo richiederebbe, chiedimelo prima.
- Se cambia cosa resta salvato sul telefono, aggiorna anche `privacy.html` e la data "Ultimo aggiornamento".
- **Lingue**: l'app è in **italiano e inglese**. Tutti i testi dell'app stanno nell'oggetto `L` in `js/testi.js` (`L.it` e `L.en`); i testi fissi della pagina sono collegati con gli attributi `data-t`, `data-tp` (segnaposto) e `data-ta` (etichette per l'accessibilità). La pagina `privacy.html` ha le due versioni nella stessa pagina (blocchi `.it` e `.en`). **Ogni testo nuovo va scritto in entrambe le lingue.** I nomi delle fermate restano in italiano.
- Oggi la linea è solo la S13, ma più avanti arriveranno altre linee: quando tocchi dati o struttura, evita scelte che rendano difficile aggiungerle.
