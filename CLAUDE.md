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

- `index.html` e `sw.js` sono **generati**: non modificarli a mano, modifica i sorgenti e rigenera.
- `orari/`: i 4 PDF ufficiali SGM della S13 (S13a = verso Ecotekne, S13r = verso City Terminal; Feriale e Festivo). **Restano solo sul Mac**: sono esclusi da GitHub con `.gitignore` (deciso da Sosa l'11/12/2026), perché tutto ciò che è nel repository finisce online.
- `sorgenti/orari_S13.txt`: tutte le corse, **una riga per corsa** (codice SGM, giorni, un orario per fermata). È **generato** da `estrai_pdf.py`: non modificarlo a mano.
- `sorgenti/estrai_pdf.py`: legge i PDF in `orari/` e scrive `orari_S13.txt`.
- `sorgenti/index.tpl.html`: interfaccia (HTML, CSS, JS). Contiene l'elenco fermate `STOPS` (nome mostrato, nome nella direzione Ecotekne, nome nella direzione City Terminal, alias di ricerca) e l'elenco dei festivi.
- `sorgenti/sw.tpl.js`: modello del service worker.
- `sorgenti/build.py`: genera `index.html` e `sw.js`.
- `privacy.html`, `manifest.webmanifest`, `icons/`, `fonts/`: modificati direttamente.

## Rigenerare il sito

Dopo ogni modifica (anche a `privacy.html`, icone o font), dalla cartella `sorgenti/`:

```bash
python3 build.py orari_S13.txt index.tpl.html .. sw.tpl.js
```

Lo script inserisce gli orari nella pagina e calcola la versione della cache del service worker dall'impronta dei file: se un file cambia, cambia la versione e sui telefoni compare "Aggiorna". Se aggiungi un nuovo file che deve funzionare offline, aggiungilo alla lista `files` in `build.py`.

## Anteprima sul Mac

```bash
cd ~/S13-LINE && python3 -m http.server 8000
```

Poi apri http://localhost:8000 (Ctrl+C per fermare). Il service worker può mostrare una versione vecchia: in caso ricarica forzando (Cmd+Shift+R).

## Aggiornare orari, fermate o percorso

Gli orari vengono dal **sito ufficiale SGM** ("Orari di Direttrice", un PDF per direzione e per feriale/festivo). Quando cambiano, ti porto i PDF nuovi (o un file txt/md). Tu:

1. metti i PDF in `orari/` e rigeneri `orari_S13.txt` con `estrai_pdf.py` (serve `pypdf`, da installare in una cartella temporanea: istruzioni in cima allo script). Se cambia il nome dei file (es. anno "2728") o l'impaginazione, adatta lo script;
2. salva prima una copia del vecchio `orari_S13.txt` e mi mostri in parole semplici **cosa è cambiato** (corse aggiunte o tolte per tipo di giorno, fermate nuove o spostate);
3. controlli i dati: confronta alcune corse con i PDF, e verifica il caso di prova di Porta Napoli (se esiste ancora uguale);
4. aggiorni anno/data dei dati nel piè di pagina dell'app (`index.tpl.html`) e in questo file;
5. se cambiano le fermate, aggiorni `STOPS` in `index.tpl.html` (e gli alias di ricerca).

Se nei dati qualcosa non è chiaro o sembra un errore (es. un simbolo nuovo nei PDF), chiedimelo invece di indovinare.

## Scelte sui dati (non cambiarle senza chiedermelo)

- Orari ufficiali SGM **2026/27**, presi dai PDF l'11/12/2026 (cartella `orari/`).
- **Quattro tipi di giorno**: lunedì-giovedì (LG), venerdì (VE), sabato (SA), domenica e festivi (FE). Le corse lun-ven (LV) valgono sia per LG sia per VE.
- **Simboli dei PDF**: ① lun-ven, ② lun-gio, ③ venerdì, ④ sabato. Le corse **senza simbolo** (verso Ecotekne 06:00, 06:48, 08:09 "AG"; verso City Terminal 06:24 e 07:12 da Fiorini) passano **lun-ven**, non il sabato (confermato da Sosa l'11/12/2026).
- **Festivi**: orario della domenica. L'app riconosce da sola i festivi nazionali (Capodanno, Epifania, Pasquetta, 25 aprile, 1° maggio, 2 giugno, Ferragosto, Ognissanti, Immacolata, Natale, Santo Stefano). Orari estivi o di periodi speciali si aggiungono quando escono.
- **26 agosto (Sant'Oronzo)**: la S13 non passa per tutto il giorno (confermato da Sosa l'11/12/2026). In `index.tpl.html` è nella lista `NO_SERVICE`.
- **Corse da Economia**: alcune corse verso City Terminal partono da Ecotekne-Economia (sono quelle che tornano dal giro di Alvar Aalto e Ospedale) e non passano da Fiorini e Ingegneria.
- **City Terminal** verso Ecotekne: nei PDF ha due righe (fermate 145 e 146, a 1 minuto); l'app usa la prima.
- **Massaia** (verso Ecotekne) e **Massaglia** (verso City Terminal) sono la stessa fermata: nell'app è "Massaglia".
- **Diaz** solo in direzione City Terminal.
- **De Jacobis, Torre Mozza, Alvar Aalto, Ospedale Città di Lecce** solo in direzione Ecotekne. Alvar Aalto e Ospedale hanno poche corse (7 nei feriali e il sabato, 6 nei festivi): l'app mostra il numero del giorno scelto. Nei PDF l'Ospedale si chiama "Città di Lecce Hospital".
- **Fermate Ecotekne verso Ecotekne**: l'app mostra solo Ecotekne-Campus (fermata di arrivo; per tornare in città si usa Economia o Fiorini). Economia, Isufi, Ingegneria e Fiorini mostrano solo le corse verso City Terminal.
- **Ecotekne-Isufi**: verso City Terminal il filobus non ci ferma (non è nei PDF); l'app mostra gli orari della vicina Ecotekne-Ingegneria.

## Regole fisse

- Niente loghi, nomi grafici o colori ufficiali dell'azienda di trasporto; resta sempre visibile la scritta "App non ufficiale".
- Va citata la fonte degli orari: "Fonte: sito SGM".
- Nessun tracking, statistica, pubblicità, cookie o risorsa di terze parti (CDN, font esterni, mappe): tutto è servito dal sito stesso. Se una modifica lo richiederebbe, chiedimelo prima.
- Se cambia cosa resta salvato sul telefono, aggiorna anche `privacy.html` e la data "Ultimo aggiornamento".
- **Lingue**: l'app è in **italiano e inglese**. Tutti i testi dell'app stanno nell'oggetto `L` in `index.tpl.html` (`L.it` e `L.en`); i testi fissi della pagina sono collegati con gli attributi `data-t`, `data-tp` (segnaposto) e `data-ta` (etichette per l'accessibilità). La pagina `privacy.html` ha le due versioni nella stessa pagina (blocchi `.it` e `.en`). **Ogni testo nuovo va scritto in entrambe le lingue.** I nomi delle fermate restano in italiano.
- Oggi la linea è solo la S13, ma più avanti arriveranno altre linee: quando tocchi dati o struttura, evita scelte che rendano difficile aggiungerle.
