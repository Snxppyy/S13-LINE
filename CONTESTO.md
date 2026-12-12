# S13 LINE: contesto e obiettivi del progetto

Questo file spiega perché esiste l'app, cosa abbiamo deciso finora e dove vogliamo arrivare. Le regole di lavoro stanno in `CLAUDE.md`.

## Cos'è

S13 LINE è un'app web **non ufficiale** che mostra i prossimi passaggi del filobus **S13 di Lecce**, sulla tratta City Terminal (Foro Boario) ↔ Ecotekne (campus universitario). Serve a chi aspetta il bus e vuole sapere subito quando passa il prossimo, anche senza internet.

- Sito: https://snxppyy.github.io/S13-LINE/
- Repository: https://github.com/Snxppyy/S13-LINE (branch `main`, pubblicato con GitHub Pages)
- Autore: Sosa (account GitHub Snxppyy), con poca esperienza tecnica: lavora insieme a Claude e decide cosa cambiare e quando pubblicare.

## Per chi è

- Utente tipo: lo **studente Unisalento** che prende l'S13 per andare al campus Ecotekne e tornare in città.
- L'obiettivo è farla usare a **più persone possibile**, non solo a Sosa e agli amici.
- Deve funzionare bene sia su **iPhone** sia su **Android**.
- Tra gli studenti ci sono anche Erasmus e stranieri: per questo l'app avrà anche l'inglese.

## L'idea di partenza

La funzione principale, chiesta fin dall'inizio: **"ti dico dove mi trovo e tu mi dai gli orari"**. Scrivo (o tocco) la fermata in cui sono e vedo subito le prossime corse.

Caso di prova usato per verificare che i calcoli siano giusti: **Porta Napoli, giovedì alle 16:17**
- verso Ecotekne: 16:26, 16:39, 16:50
- verso City Terminal: 16:18, 16:31, 16:42

## Cosa fa oggi l'app

- **Mappa in alto** con le strade di Lecce, la linea S13 e le fermate; se sei vicino (entro 1 km) ci sei anche tu, come pallino blu, con il percorso a piedi fino alla fermata.
- **Fermata più vicina**: all'apertura legge la posizione del telefono e apre la fermata S13 più vicina (entro 1 km). La posizione resta sul telefono.
- **Pannello della fermata**: minuti a piedi e metri di strada, direzione scelta (verso Ecotekne o City Terminal, con l'attesa di entrambe nei due bottoni), tra quanti minuti passa il prossimo filobus, a che ora, e le due corse dopo; se oggi non bastano, completa con quelle di domani.
- **Fermate preferite** con la stella, da cambiare con un tocco.
- **"Cambia fermata"**: ricerca che capisce anche nomi abbreviati o scritti male (es. "porta bapoli"), linea in verticale con la distanza da te.
- **Pannello a tre fasi**: all'apertura è basso e mostra solo il necessario (fermata, direzione, prossimo filobus); tirandolo su compaiono le corse dopo, i minuti a piedi e i preferiti, poi copre lo schermo con **tutti gli orari del giorno**, raggruppati per ora come ai cartelli delle fermate.
- Scelta di un altro giorno o di un'altra ora, pulsante per copiare il risultato.
- Orari ufficiali SGM 2026/27 per quattro tipi di giorno: lunedì-giovedì, venerdì, sabato, domenica e festivi. Riconosce da sola i festivi nazionali (es. Natale, Pasquetta) e usa l'orario della domenica.
- **Avvisi** in una campanella in alto (con il numero): orario del giorno (venerdì, sabato, domenica, festivi), note sulla fermata e variazioni annunciate da SGM; in fondo alla pagina cita la fonte (sito SGM).
- È una PWA: si installa sulla schermata Home, funziona offline (mappa compresa) e, quando esce una versione nuova, mostra il pulsante "Aggiorna".
- Pagina Privacy: l'app non raccoglie dati, nessun tracking, nessun servizio di terze parti (carattere del telefono, mappa salvata nel sito).
- Icona rossa con la scritta "S13", senza loghi dell'azienda di trasporto.
- Italiano e inglese (interruttore con le bandiere) e tema chiaro o scuro (sole e luna); l'app ricorda le scelte. Anche la pagina Privacy è nelle due lingue.

## Decisioni prese (11/12/2026)

- **Distribuzione**: per ora solo sito PWA (gratis, iPhone e Android, si aggiorna da solo). Si fa conoscere con link o QR code. Gli store restano un'idea per il futuro (vedi sotto).
- **Linee**: oggi solo la S13; più avanti si aggiungeranno altre linee SGM utili agli studenti. Il nome resta "S13 LINE" e si ridecide quando arriva la seconda linea.
- **Fonte degli orari**: il sito ufficiale SGM. L'app cita la fonte ("Fonte: sito SGM") e resta "App non ufficiale". In parallelo Sosa scrive a SGM per chiedere se va bene ripubblicarli.
- **Giorni**: feriali (lun-ven), sabato e domenica hanno orari diversi; tutti vanno presi da SGM. I festivi usano l'orario della domenica. Orari estivi o speciali si aggiungono quando escono.
- **Aggiornamenti**: quando cambiano orari, fermate o percorso, Sosa porta a Claude un file (txt, md o pdf); Claude aggiorna i dati e mostra cosa è cambiato.
- **Contatto**: email dedicata all'app **s13lecceline@gmail.com**, nella pagina Privacy e per le segnalazioni di orari sbagliati.
- **Lingue**: italiano e inglese. La lingua si sceglie in automatico da quella del telefono, con un pulsante IT/EN per cambiarla; l'app si ricorda la scelta (da scrivere nella pagina Privacy).

## Storia

- **10/12/2026**: presi dal sito SGM gli orari feriali (`sorgenti/orari_S13.txt`) e creata la prima versione come pagina web su claude.ai.
- **11/12/2026**:
  - obiettivo fissato: trasformare l'app in un **sito PWA**. Fatto e online su GitHub Pages;
  - scelto il nome **S13 LINE**;
  - deciso: "da ora in poi miglioreremo quest'app insieme";
  - creata la copia locale sul Mac (`~/S13-LINE`): si modifica qui e si pubblica su GitHub solo quando lo dico io;
  - definita l'idea di progetto: pubblico, lingue, fonte, giorni, ordine di lavoro (vedi "Decisioni prese");
  - Sosa ha scaricato i 4 PDF ufficiali SGM 2026/27 (cartella `orari/`). Confrontandoli si è scoperto che l'app sbagliava venerdì, sabato e domenica e che al ritorno mancavano 7 corse al giorno (quelle che partono da Economia). Gli orari ora vengono letti direttamente dai PDF (`sorgenti/estrai_pdf.py`) e l'app usa i quattro tipi di giorno.
  - riordinati file e codice come un progetto professionale: stile in `css/`, codice in `js/` diviso per argomento, dati delle linee in `js/linee/` e `dati/`, script in `strumenti/` (prima `sorgenti/`). Il sito si rigenera con `python3 strumenti/build.py`. Corretto l'errore "undefined" nei titoli di "Tutti gli orari". L'app per chi la usa è rimasta identica.
  - nuova funzione "fermata più vicina" con la posizione del telefono. Coordinate delle fermate prese dai dati GTFS ufficiali SGM del Comune di Lecce (CC BY 4.0); Ecotekne-Campus, fermata nuova del 2026/27 assente da quei dati, l'ha indicata Sosa. Aggiornata la pagina Privacy.

- **12/12/2026**: progettata con Sosa una nuova schermata nel sistema di design (versione B con mappa: una direzione alla volta, mappa di dove sei, strade OpenStreetMap salvate nel sito, carattere del telefono, preferiti) e costruita nell'app in 7 passi.

## Obiettivi

**Fatto:** S13 LINE online come PWA gratuita, installabile e utilizzabile offline.

**Prossimi passi, in quest'ordine:**
1. ~~**Orari giusti**~~: fatto l'11/12/2026 (orari ufficiali per lun-gio, venerdì, sabato, domenica e festivi).
2. **Contatto e fonte**: email dedicata nella pagina Privacy e fonte citata nell'app (fatto l'11/12/2026). Resta da fare: Sosa scrive a SGM per chiedere se va bene ripubblicare gli orari.
3. ~~**Inglese**~~: fatto l'11/12/2026 (app e pagina Privacy, scelta automatica più pulsante IT/EN).
4. **Altre linee**: preparare l'app per più linee e decidere quali aggiungere e con che nome.

**Sempre:** tenere gli orari aggiornati a ogni cambio (quello invernale cade a metà dicembre: i dati del 10/12/2026 potrebbero scadere presto) e verificare se SGM pubblica gli orari come open data (GTFS): in quel caso meglio usare quelli.

**Possibile futuro: pubblicare sugli store** (valutato l'11/12/2026, per ora si resta sulla PWA; le regole e i costi vanno ricontrollati prima di iscriversi):
- **App Store (iPhone)**: Apple Developer Program 99 $ l'anno, serve Xcode (sul Mac) e impacchettare il sito con Capacitor. Rischio: Apple rifiuta spesso le app che sono solo un sito impacchettato (linea guida 4.2), quindi servirebbe qualcosa di nativo, come notifiche, un widget o il funzionamento offline.
- **Google Play (Android)**: 25 $ una tantum; gli account personali nuovi devono fare un test chiuso con almeno 12 tester per 14 giorni prima di pubblicare.
- Per entrambi: privacy policy (c'è già), nessun logo o nome che faccia sembrare l'app ufficiale.

## Limiti da tenere presenti

- Gli orari sono quelli programmati da SGM: possono cambiare senza preavviso (scioperi, deviazioni, nuovo orario). L'app invita sempre a controllare gli avvisi ufficiali alle fermate.
- Festivi riconosciuti: quelli nazionali; il 26 agosto (Sant'Oronzo) la S13 non passa. Orari estivi o speciali non ancora gestiti.
- Alcune fermate esistono in una sola direzione (dettagli in `CLAUDE.md`).
- Il Comune di Lecce pubblica anche gli orari SGM in formato GTFS (open data): la versione trovata l'11/12/2026 era del 2025, quindi per gli orari 2026/27 restano i PDF.
