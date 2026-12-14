# PLAN: nessuna funzione in corso

Questo file lo scrive **Claude** quando inizia una funzione nuova e lo esegue **Grok** (Cursor), un compito alla volta. Le regole sono in `AGENTS.md`, i passi in `WORKFLOW.md`.

Quando non c'è niente in corso il file resta così, con il modello qui sotto. Per una funzione nuova Claude sostituisce tutto con la funzione e i suoi compiti.

---

## Modello (da copiare)

```markdown
# PLAN: <nome della funzione>

- **Obiettivo**: <cosa cambia per chi usa l'app, in una o due frasi>
- **Ramo**: `grok/<nome-breve>`
- **Fuori da questo piano**: <cose vicine che NON vanno fatte adesso>
- **Stato**: in corso | pronta per la revisione | pubblicata

## Compito 1: <titolo breve>

- **Stato**: da fare | fatto | bloccato
- **Cosa fare**: <istruzioni precise: file, funzioni, chiavi di js/testi.js, valori>
- **File**: `js/app.js`, `css/app.css`, ...
- **Da non toccare**: <file o comportamenti che devono restare uguali>
- **Fatto quando**:
  - [ ] <cosa si vede nell'app, in quale situazione, es. "Porta Napoli in fase 1 mostra ...">
  - [ ] testi in italiano e inglese
  - [ ] `python3 strumenti/build.py` eseguito, Porta Napoli giovedì 16:17 ancora giusto
  - [ ] nessun errore nella console dell'anteprima
- **Bloccato** (lo scrive Grok, solo se serve): <cosa ho provato, 2 volte; errore esatto; file toccati>
- **Correzione di Claude** (solo dopo un blocco): <causa e cosa fare>

## Compito 2: <titolo breve>

...
```

Regole per scrivere i compiti (per Claude):

- Un compito = un commit = pochi file. Se servono più di 3 file o più di un'idea, dividilo.
- "Fatto quando" deve essere verificabile da Grok da solo: niente "funziona bene" o "è più bello".
- Ordine: prima dati e calcolo, poi interfaccia, poi testi e rifiniture. Ogni compito lascia l'app funzionante.
- Se il piano tocca cosa resta salvato sul telefono, metti un compito per `privacy.html` (italiano e inglese, data "Ultimo aggiornamento").
- Se il piano cambia una regola o una scelta, l'ultimo compito aggiorna `AGENTS.md` (e `CONTESTO.md` se cambia cosa fa l'app).
