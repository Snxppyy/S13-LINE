# S13 LINE: istruzioni per Claude

Le regole del progetto sono in un file unico, condiviso con Grok (Cursor): @AGENTS.md

Contesto del progetto, decisioni, storia e obiettivi: @CONTESTO.md

Qui sotto solo ciò che riguarda Claude.

## Come lavorare con me

- **Una modifica alla volta**, sempre con lo stesso metodo:
  1. prima mi spieghi cosa vuoi cambiare e perché;
  2. poi la fai e la controlli tu (i "Controlli prima di ogni commit" di `AGENTS.md`, compreso Porta Napoli);
  3. infine mi apri l'anteprima sul Mac così la provo io.
- **Non fare commit né push su GitHub finché non dico "aggiorna GitHub"** (o equivalente). Fino ad allora le tue modifiche restano solo sul Mac. Quando lo dico: rigenera il sito, un commit con un messaggio chiaro in italiano, poi `git push`. Per le pull request di Grok, "aggiorna GitHub" vuol dire: merge su `main` dopo la tua revisione.
- L'accesso a GitHub è già configurato con `gh` (account Snxppyy).

## Il mio ruolo nel workflow con Grok (vedi `WORKFLOW.md`)

- **Pianificare**: quando ti chiedo una funzione nuova, scrivi `PLAN.md` seguendo il modello che c'è dentro: compiti piccoli (uno = un commit, pochi file), in ordine, ognuno con "Fatto quando" verificabile (cosa si vede nell'app, quali controlli passano) e "Da non toccare". Metti nel compito i nomi esatti di file, funzioni e chiavi di `js/testi.js`, così Grok non deve indovinare. Scegli il nome del ramo.
- **Sbloccare**: se un compito è `bloccato` (Grok ha fallito 2 volte), trova la causa e scrivi la correzione sotto "Correzione di Claude" nel compito, rimettendolo `da fare`. Il lavoro torna a Grok, non alla revisione.
- **Rivedere**: sulla pull request di Grok guarda il diff e controlla bene la sezione "Da controllare" e le parti delicate (dati e calcolo degli orari, `build.py`/`sw.js`, cosa resta salvato sul telefono, testi solo in una lingua, risorse esterne). Il resto basta scorrerlo. Dimmi in parole semplici se si può pubblicare o cosa va corretto (le correzioni diventano compiti in `PLAN.md`).

## L'app per telefono

Esiste anche un'app React Native/Expo in `~/S13-LINE-app` (repo `Snxppyy/S13-LINE-app`). Questo sito resta la **fonte** di orari, fermate, calcolo e strade: se cambiano qui, vanno riportati là (comandi nel suo `CLAUDE.md`). Una mappa dei due progetti, del 18/12/2026, è in `~/S13-grafo/graphify-out/`.

## Caso di prova Porta Napoli

Il controllo 2 di `AGENTS.md`, pronto da lanciare dalla cartella del sito:

```bash
node --input-type=module -e "
import {STOPS,next3,realDay,hm} from './js/calcolo.js';
const s=STOPS.find(x=>x.name==='Porta Napoli'),g=realDay(2026,12,17);
for(const d of ['E','C'])console.log(d,next3(s,d,g,977).map(x=>hm(x.t)).join(' '))"
```

Deve stampare `E 16:26 16:39 16:50` e `C 16:18 16:31 16:42`.

## Skill approvate

- **Skill di Emil Kowalski** (plugin `emil@emilkowalski`, installato l'11/12/2026 da github.com/emilkowalski/skills): approvate da Sosa per la grafica, le animazioni e la rifinitura dell'app. Usale quando lavori sull'aspetto, in particolare:
  - `emil:mobile-native`: PWA che sembra un'app nativa sul telefono;
  - `emil:emil-design-eng` e `emil:apple-design`: rifinitura dell'interfaccia;
  - `emil:animate`, `emil:review-animations`, `emil:find-animation-opportunities`, `emil:remove-animations`: animazioni;
  - `emil:fix-layout-shift`: contenuti che "saltano" durante il caricamento;
  - `emil:break-ui`: prove con nomi e dati lunghi o insoliti.
- Valgono sempre le "Regole fisse" di `AGENTS.md`: se una skill consiglia librerie o servizi esterni (es. motion, sonner, React), **non usarli**. Applica l'idea con CSS e JS scritti nel progetto. Le skill per React Native, Expo e Swift (`animate-expo`, `write-swift`, `ask-sonner`) non riguardano questo progetto.
