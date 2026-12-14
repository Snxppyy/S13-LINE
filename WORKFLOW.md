# Come lavoriamo: Sosa, Claude e Grok

Claude **pensa e controlla**, Grok (in Cursor) **scrive il codice**, Sosa **decide e pubblica**. Le regole valgono per tutti e due e sono in un file solo: `AGENTS.md` (Cursor lo legge da solo, Claude lo importa da `CLAUDE.md`). Il piano della funzione in corso è in `PLAN.md`.

## I passi

1. **Piano (Claude).** Racconti a Claude cosa vuoi. Claude scrive `PLAN.md`: la funzione divisa in compiti piccoli, ognuno con "Fatto quando" (come si capisce che è finito) e il nome del ramo.
2. **Lavoro (Grok).** In Cursor, Grok crea il ramo e fa **un compito alla volta**: lo fa, lo controlla, lo segna `fatto` in `PLAN.md`, fa un commit e si ferma. Tu provi l'anteprima e gli dai il compito dopo.
3. **Se Grok si blocca** (2 tentativi falliti sullo stesso errore): si ferma e scrive in `PLAN.md` cosa ha provato e l'errore. Lo porti a Claude, che trova la causa e scrive la correzione nel compito. Si torna al passo 2, non alla revisione.
4. **Revisione (Claude).** Finiti i compiti, Grok fa push del ramo e apre la pull request, con una sezione "Da controllare". Claude guarda il diff, soprattutto quella sezione e le parti delicate, e ti dice se si può pubblicare. Le correzioni diventano compiti nuovi in `PLAN.md` (passo 2).
5. **Pubblicazione (Sosa).** Quando dici "aggiorna GitHub", la pull request va su `main` e il sito si aggiorna in circa un minuto. Poi `PLAN.md` torna al modello vuoto.

**Ritocchi piccoli** (un colore, una parola): li fai tu con Tab in Cursor. Poi `python3 strumenti/build.py` e commit sul tuo ramo, come per il resto.

## Prompt da incollare in Cursor (Grok)

Usa l'Agent di Cursor con Grok come modello. Cursor legge `AGENTS.md` da solo, ma i prompt lo ricordano lo stesso.

**Inizio di una funzione**

```
Leggi AGENTS.md e PLAN.md. Crea il ramo scritto in PLAN.md partendo da main aggiornato.
Fai SOLO il primo compito con stato "da fare". Quando tutti i punti di "Fatto quando"
sono veri e i controlli di AGENTS.md passano, segnalo "fatto" in PLAN.md, fai un commit
e fermati. Spiegami in parole semplici cosa hai cambiato e come lo vedo nell'anteprima.
```

**Compito dopo**

```
Ok, provato. Passa al prossimo compito "da fare" di PLAN.md, con le stesse regole: solo quello, poi commit e fermati.
```

**Qualcosa non va nell'anteprima**

```
Nel compito che hai appena fatto c'è un problema: <cosa vedi, su che fermata, che giorno/ora>.
Correggilo restando dentro il compito. Se non ci riesci in 2 tentativi, segna il compito
"bloccato" in PLAN.md con cosa hai provato e l'errore esatto, e fermati.
```

**Dopo la correzione di Claude**

```
Claude ha scritto la "Correzione di Claude" nel compito bloccato di PLAN.md. Applicala,
rifai i controlli di AGENTS.md, segna il compito "fatto", commit e fermati.
```

**Fine dei compiti: pull request**

```
Tutti i compiti di PLAN.md sono "fatto"? Se sì: rifai i controlli di AGENTS.md, fai push
del ramo e apri una pull request verso main con gh. Nella descrizione: elenco dei compiti
e una sezione "Da controllare" con tutto ciò di cui non sei sicuro. Non fare merge.
Dammi il link.
```

## Cosa dire a Claude

- **Piano**: "Pianifica <la tua idea> per Grok in PLAN.md."
- **Blocco**: "Grok è bloccato sul compito <N>, guarda PLAN.md e scrivi la correzione."
- **Revisione**: "Rivedi la pull request <link>."
- **Pubblicare**: "Aggiorna GitHub" (merge della pull request su `main`).
