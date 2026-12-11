"""Legge i 4 PDF SGM della S13 (cartella orari/) e scrive orari_S13.txt.

Uso (serve la libreria pypdf, da installare in una cartella temporanea):
    python3 -m venv /tmp/venv-s13 && /tmp/venv-s13/bin/pip install pypdf
    /tmp/venv-s13/bin/python strumenti/estrai_pdf.py

Senza argomenti legge orari/ e scrive dati/orari_S13.txt (percorsi dalla cartella del progetto).
Si possono anche indicare: estrai_pdf.py <cartella PDF> <file di uscita>.

Ogni orario viene assegnato alla sua colonna (corsa) e riga (fermata) in base
alla posizione sulla pagina, così le celle vuote non spostano i numeri.
"""
import sys, re, pathlib, datetime
import pypdf

# Simboli "Frequenza" dei PDF SGM (① ② ③ ④). Corse senza simbolo = lun-ven (deciso da Sosa).
SYM = {'\x81': 'LV', '‚': 'LG', 'ƒ': 'VE', '„': 'SA'}
# Nomi dei PDF -> nomi mostrati nell'app
RENAME = {'Massaia': 'Massaglia', 'Città di Lecce Hospital': 'Ospedale Città di Lecce'}


def leggi(path):
    stops, trips = None, []
    for page in pypdf.PdfReader(path).pages:
        items = []
        page.extract_text(visitor_text=lambda t, cm, tm, fd, fs:
                          items.append((tm[4], tm[5], t.strip())) if t.strip() else None)
        cols = sorted((x, t) for x, y, t in items if re.fullmatch(r'S13[a-z]\d\d( \w+)?', t))
        rows = sorted(((y, t) for x, y, t in items
                       if 95 < x < 110 and y < 690 and not re.match(r'\d', t)
                       and not t.startswith(('Frequenze', 'LU-', 'Lun-', 'SABATO', 'Tutti', 'www'))),
                      reverse=True)
        names = [t for y, t in rows]
        if stops is None:
            stops = names
        assert names == stops, f'fermate diverse in {path}: {names}'
        pt = [{'id': t.replace(' ', ''), 'code': '', 't': [None] * len(names)} for x, t in cols]

        def col(x):
            d = [abs(x - (cx + 10)) for cx, _ in cols]
            i = min(range(len(d)), key=d.__getitem__)
            assert d[i] < 20, f'orario fuori colonna a x={x}'
            return i

        def row(y):
            d = [abs(y - ry) for ry, _ in rows]
            i = min(range(len(d)), key=d.__getitem__)
            assert d[i] < 4, f'orario fuori riga a y={y}'
            return i

        for x, y, t in items:
            if t in SYM and y > 690:
                pt[col(x)]['code'] = SYM[t]
            elif re.fullmatch(r'\d\d\.\d\d', t) and y < 690:
                c, r = col(x), row(y)
                assert pt[c]['t'][r] is None
                pt[c]['t'][r] = t.replace('.', ':')
        trips += pt
    return stops, trips


def sezione(titolo, feriale, festivo):
    stops, fer = leggi(feriale)
    stops2, fes = leggi(festivo)
    assert stops == stops2
    keep = [i for i, s in enumerate(stops) if not (s == 'City Terminal' and i > 0 and stops[i - 1] == s)]
    names = [RENAME.get(stops[i], stops[i]) for i in keep]
    out = [f'=== {titolo} ===', 'FERMATE: ' + ' | '.join(names)]
    for trips, festivo_ in ((fer, False), (fes, True)):
        for t in trips:
            code = 'FE' if festivo_ else (t['code'] or 'LV')
            tm = [t['t'][i] or '-' for i in keep]
            m = [int(x[:2]) * 60 + int(x[3:]) for x in tm if x != '-']
            assert m == sorted(m) and m[-1] - m[0] < 45, f'orari strani nella corsa {t["id"]}'
            out.append(f'{t["id"]:<9} {code} ' + ' '.join(tm))
    return out, len(fer), len(fes)


def main():
    sito = pathlib.Path(__file__).resolve().parent.parent
    cart = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else sito / 'orari'
    dest = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else sito / 'dati' / 'orari_S13.txt'
    pdf = lambda n: cart / f'Orari di Direttrice - 2627 - {n}.PDF'
    a, af, ae = sezione('VERSO ECOTEKNE', pdf('S13a - Feriale'), pdf('S13a - Festivo'))
    r, rf, re_ = sezione('VERSO CITY TERMINAL', pdf('S13r - Feriale'), pdf('S13r - Festivo'))
    head = [
        'ORARI S13 LECCE (filobus SGM) - anno 2026/27',
        f'Fonte: PDF "Orari di Direttrice" dal sito SGM (cartella orari/). Generato con estrai_pdf.py il {datetime.date.today():%d/%m/%Y}.',
        'Non modificare a mano: se cambiano gli orari, metti i nuovi PDF in orari/ e rigenera questo file.',
        'Ogni riga dopo FERMATE è una corsa: codice SGM, giorni, poi un orario per ogni fermata nell\'ordine di FERMATE ("-" = non ferma).',
        'Giorni: LV = lunedì-venerdì, LG = lunedì-giovedì, VE = venerdì, SA = sabato, FE = domenica e festivi.',
        'City Terminal = Foro Boario. Massaglia nei PDF verso Ecotekne si chiama "Massaia".',
        '',
    ]
    dest.write_text('\n'.join(head + a + [''] + r) + '\n')
    print(f'verso Ecotekne: {af} feriali + {ae} festive; verso City Terminal: {rf} feriali + {re_} festive')


main()
