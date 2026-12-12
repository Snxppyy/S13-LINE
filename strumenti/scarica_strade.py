"""Scarica le strade di Lecce da OpenStreetMap e prepara la mappa dell'app S13 LINE.

Uso, da qualunque cartella:
    python3 strumenti/scarica_strade.py            (usa i dati già scaricati, se ci sono)
    python3 strumenti/scarica_strade.py --aggiorna (li riscarica da OpenStreetMap)

Cosa fa:
1. scarica una volta sola, dal servizio Overpass di OpenStreetMap, le strade e i passaggi pedonali
   della zona della S13 (da City Terminal a Ecotekne) e li tiene in dati/osm-grezzo.json
   (file grande, escluso da GitHub con .gitignore);
2. li semplifica e scrive js/mappa/lecce-strade.js, che l'app usa per disegnare la mappa offline:
   strade principali, strade veloci, strade normali, passaggi pedonali (con gli incroci intatti,
   così il telefono calcola il percorso a piedi), e il percorso della linea S13
   calcolato sulle strade tra una fermata e l'altra (approssimato: segue la strada più breve).

Le coordinate sono in metri da un punto fisso (angolo in alto a sinistra della zona):
x verso est, y verso sud. Nessuna richiesta esterna parte dall'app: la mappa è un file del sito.
Dati © OpenStreetMap contributors, licenza ODbL (va citata nella mappa e nella pagina Privacy).

Dopo averlo usato: python3 strumenti/build.py
"""
import heapq
import json
import math
import pathlib
import re
import sys
import time
import urllib.parse
import urllib.request

SITO = pathlib.Path(__file__).resolve().parent.parent
GREZZO = SITO / 'dati' / 'osm-grezzo.json'
USCITA = SITO / 'js' / 'mappa' / 'lecce-strade.js'

# Zona: sud, ovest, nord, est. Copre tutta la linea con un margine.
SUD, OVEST, NORD, EST = 40.328, 18.105, 40.366, 18.176
LAT0, LON0 = NORD, OVEST                      # origine delle coordinate in metri
K = math.cos(math.radians((NORD + SUD) / 2))  # correzione delle longitudini alla latitudine di Lecce

PRINCIPALI = {'motorway', 'trunk', 'primary', 'secondary', 'tertiary',
              'motorway_link', 'trunk_link', 'primary_link', 'secondary_link', 'tertiary_link'}
NORMALI = {'unclassified', 'residential', 'living_street', 'pedestrian'}
PEDONALI = {'footway', 'path', 'steps', 'cycleway', 'service', 'track', 'corridor'}
VELOCI = {'motorway', 'motorway_link', 'trunk', 'trunk_link'}   # strade veloci: a piedi non si passa
NON_BUS = {'pedestrian'} | (PEDONALI - {'service'})  # dove il filobus non passa (nel campus le strade sono 'service')

SERVER = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']


def scarica():
    tipi = '|'.join(sorted(PRINCIPALI | NORMALI | PEDONALI))
    q = f'[out:json][timeout:120];way["highway"~"^({tipi})$"]({SUD},{OVEST},{NORD},{EST});out tags geom;'
    dati = urllib.parse.urlencode({'data': q}).encode()
    attesa = 10
    for tentativo in range(6):
        url = SERVER[tentativo % len(SERVER)]
        try:
            req = urllib.request.Request(url, data=dati, headers={'User-Agent': 's13-line-map-build'})
            with urllib.request.urlopen(req, timeout=180) as r:
                testo = r.read().decode()
            if testo.lstrip().startswith('{'):
                GREZZO.write_text(testo)
                return
            print('Server occupato, riprovo tra', attesa, 's')
        except Exception as e:  # rete o server non disponibili: si riprova
            print('Errore:', e, '- riprovo tra', attesa, 's')
        time.sleep(attesa)
        attesa *= 2
    sys.exit('Non riesco a scaricare le strade da OpenStreetMap. Riprova più tardi.')


def metri(lat, lon):
    return (lon - LON0) * K * 111320, (LAT0 - lat) * 110540


def semplifica(pts, eps):
    """Toglie i punti che non cambiano la forma della strada (Douglas-Peucker)."""
    if len(pts) < 3:
        return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1
    lung = math.hypot(dx, dy) or 1e-9
    i, dmax = 0, 0.0
    for j in range(1, len(pts) - 1):
        x, y = pts[j]
        d = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / lung
        if d > dmax:
            i, dmax = j, d
    if dmax <= eps:
        return [pts[0], pts[-1]]
    return semplifica(pts[:i + 1], eps)[:-1] + semplifica(pts[i:], eps)


def testo_linee(linee):
    return ';'.join(' '.join(f'{round(x)},{round(y)}' for x, y in l) for l in linee)


def fermate():
    src = (SITO / 'js' / 'linee' / 's13-fermate.js').read_text()
    S = {}
    for m in re.finditer(r"\['([^']+)',[^\]]*?,(-?[\d.]+|null),(-?[\d.]+|null)\]", src):
        if m.group(2) != 'null':
            S[m.group(1)] = (float(m.group(2)), float(m.group(3)))
    return S


def ordine(direzione):
    testo = (SITO / 'dati' / 'orari_S13.txt').read_text()
    blocco = testo[testo.index(f'=== VERSO {direzione}'):]
    riga = next(l for l in blocco.splitlines() if l.startswith('FERMATE:'))
    return [n.strip() for n in riga[len('FERMATE:'):].split('|')]


def percorso_linea(vie):
    """Percorso della S13 sulle strade: la via più breve tra due fermate di fila."""
    G, nodi = {}, {}
    for w in vie:
        if w['tags'].get('highway') in NON_BUS or not w.get('geometry'):
            continue
        ks = [(round(p['lat'], 7), round(p['lon'], 7)) for p in w['geometry']]
        for a, b in zip(ks, ks[1:]):
            pa, pb = metri(*a), metri(*b)
            d = math.dist(pa, pb)
            G.setdefault(a, []).append((b, d))
            G.setdefault(b, []).append((a, d))
            nodi[a], nodi[b] = pa, pb

    def vicino(p):
        return min(nodi, key=lambda n: math.dist(nodi[n], p))

    def tratto(u, v):
        s, t = vicino(u), vicino(v)
        D, P, Q = {s: 0}, {}, [(0, s)]
        while Q:
            d, n = heapq.heappop(Q)
            if n == t:
                break
            if d > D[n]:
                continue
            for nb, w in G[n]:
                if d + w < D.get(nb, 1e18):
                    D[nb], P[nb] = d + w, n
                    heapq.heappush(Q, (d + w, nb))
        if t not in D:
            return [u, v]
        via = [t]
        while via[-1] != s:
            via.append(P[via[-1]])
        return [u] + [nodi[n] for n in reversed(via)] + [v]

    S = fermate()
    linee = []
    for direzione, togli in (('ECOTEKNE', ()), ('ECOTEKNE', ('Alvar Aalto', 'Ospedale Città di Lecce')),
                             ('CITY TERMINAL', ())):
        nomi = [n for n in ordine(direzione) if n in S and n not in togli]
        pts = [metri(*S[nomi[0]])]
        for a, b in zip(nomi, nomi[1:]):
            pts += tratto(metri(*S[a]), metri(*S[b]))[1:]
        linee.append(semplifica(pts, 1.5))
    return linee


def main():
    if '--aggiorna' in sys.argv or not GREZZO.exists():
        print('Scarico le strade da OpenStreetMap…')
        scarica()
    vie = json.loads(GREZZO.read_text())['elements']
    # Incroci: punti in comune tra due o più strade (e gli estremi). Restano sempre, così il telefono
    # può ricostruire la rete delle strade e calcolare il percorso a piedi.
    conta = {}
    for w in vie:
        for i, p in enumerate(w.get('geometry') or []):
            k = (round(p['lat'], 7), round(p['lon'], 7))
            conta[k] = conta.get(k, 0) + (2 if i in (0, len(w['geometry']) - 1) else 1)
    gruppi = {'principali': [], 'veloci': [], 'normali': [], 'pedonali': []}
    for w in vie:
        g, tipo = w.get('geometry'), w['tags'].get('highway')
        if not g:
            continue
        gruppo = ('veloci' if tipo in VELOCI else 'principali' if tipo in PRINCIPALI
                  else 'normali' if tipo in NORMALI else 'pedonali')
        pts, tratto = [], []
        for p in g:
            k = (round(p['lat'], 7), round(p['lon'], 7))
            tratto.append(metri(p['lat'], p['lon']))
            if conta[k] >= 2 and len(tratto) > 1:   # incrocio: chiude un tratto, semplificato a parte
                s_ = semplifica(tratto, 1.5)
                pts += s_ if not pts else s_[1:]
                tratto = [tratto[-1]]
        if len(tratto) > 1:
            s_ = semplifica(tratto, 1.5)
            pts += s_ if not pts else s_[1:]
        gruppi[gruppo].append(pts)
    linea = percorso_linea(vie)
    larg, alt = metri(SUD, EST)
    js = ('// S13 LINE: strade di Lecce per la mappa (© OpenStreetMap contributors, licenza ODbL).\n'
          '// FILE GENERATO da strumenti/scarica_strade.py: non modificarlo a mano.\n'
          '// Coordinate in metri: x verso est, y verso sud, da lat/lon O. Linee separate da ";".\n'
          f'export const MAPPA={json.dumps({"O": [LAT0, LON0], "K": round(K, 6), "W": round(larg), "H": round(alt), "principali": testo_linee(gruppi["principali"]), "veloci": testo_linee(gruppi["veloci"]), "normali": testo_linee(gruppi["normali"]), "pedonali": testo_linee(gruppi["pedonali"]), "linea": testo_linee(linea)}, ensure_ascii=False)};\n')
    USCITA.parent.mkdir(exist_ok=True)
    USCITA.write_text(js)
    print(f'Fatto. Strade: {sum(len(v) for v in gruppi.values())}. File: {USCITA.relative_to(SITO)} ({len(js) // 1024} KB)')


main()
