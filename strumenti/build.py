"""Rigenera i file automatici del sito S13 LINE.

Uso, da qualunque cartella:
    python3 strumenti/build.py

Cosa fa:
1. legge dati/orari_S13.txt e scrive js/linee/s13-orari.js (gli orari dentro l'app);
2. scrive sw.js (il service worker) con l'elenco di tutti i file da salvare per l'uso offline
   e una versione calcolata dall'impronta dei file: se un file cambia, cambia la versione
   e sui telefoni compare "Aggiorna".

Non modificare a mano js/linee/s13-orari.js e sw.js: vengono riscritti ogni volta.
"""
import hashlib
import pathlib

SITO = pathlib.Path(__file__).resolve().parent.parent   # cartella principale del progetto
STRUMENTI = SITO / 'strumenti'

# File e cartelle del sito che devono funzionare offline (le cartelle vengono lette per intero).
OFFLINE = ['index.html', 'privacy.html', 'manifest.webmanifest', 'css', 'js', 'fonts', 'icons']


def scrivi_orari():
    testo = (SITO / 'dati' / 'orari_S13.txt').read_text()
    raw = testo[testo.index('=== VERSO ECOTEKNE'):].strip()   # corse di entrambe le direzioni
    assert '`' not in raw and '${' not in raw, 'carattere non ammesso negli orari'
    (SITO / 'js' / 'linee' / 's13-orari.js').write_text(
        '// S13 LINE: orari della linea S13, corsa per corsa.\n'
        '// FILE GENERATO da strumenti/build.py partendo da dati/orari_S13.txt: non modificarlo a mano.\n'
        f'export const RAW=`{raw}`;\n')
    return raw.count('\n') + 1


def elenco_offline():
    files = []
    for nome in OFFLINE:
        p = SITO / nome
        if p.is_dir():
            files += sorted(f.relative_to(SITO).as_posix() for f in p.rglob('*')
                            if f.is_file() and not f.name.startswith('.'))
        else:
            files.append(nome)
    return files


def scrivi_service_worker(files):
    h = hashlib.sha256()
    for f in files:
        h.update(f.encode())
        h.update((SITO / f).read_bytes())
    versione = h.hexdigest()[:10]
    elenco = ',\n  '.join(f'"{f}"' for f in ['./'] + files)
    sw = ((STRUMENTI / 'sw.tpl.js').read_text()
          .replace('__VERSION__', versione)
          .replace('__FILES__', elenco))
    (SITO / 'sw.js').write_text(sw)
    return versione


righe = scrivi_orari()
files = elenco_offline()
versione = scrivi_service_worker(files)
print(f'Fatto. Orari: {righe} righe. File offline: {len(files)}. Versione: {versione}')
