// S13 LINE: fermate della linea S13 (si modifica a mano).
// Gli orari stanno in s13-orari.js, generato da dati/orari_S13.txt.

// [nome mostrato, fermata verso Ecotekne, fermata verso City Terminal, alias, latitudine, longitudine, solo arrivo]
// Coordinate: dati GTFS SGM del Comune di Lecce (luglio 2025, licenza CC BY 4.0). Se la fermata esiste nelle due
// direzioni è il punto medio tra i due pali. Ecotekne-Campus (non presente nei dati 2025) indicata da Sosa l'11/12/2026.
// null = posizione non nota (la fermata è esclusa dalla ricerca "Vicino a me").
// solo arrivo = true: il filobus finisce lì la corsa (esclusa dalla scelta automatica con la posizione).
export const STOPS=[
['City Terminal','City Terminal',null,'foro boario terminal capolinea',40.36211,18.16868],
['Calasso','Calasso','Calasso','',40.35992,18.16910],
['Porta Napoli','Porta Napoli','Porta Napoli','arco di trionfo',40.35792,18.16799],
['Università','Università','Università','uni universita',40.35529,18.16630],
['Porta Rudiae','Porta Rudiae','Porta Rudiae','',40.35198,18.16429],
['Diaz',null,'Diaz','viale diaz',40.34899,18.16252],
['De Jacobis','De Jacobis',null,'jacobis',40.34940,18.16180],
['P.le Rudiae','P.le Rudiae','P.le Rudiae','piazzale rudiae',40.34880,18.15860],
['Massaglia','Massaglia','Massaglia','massaia',40.34815,18.15660],
['Monteroni','Monteroni','Monteroni','via monteroni',40.34677,18.15252],
['Casermette','Casermette','Casermette','',40.34495,18.14708],
['Torre Mozza','Torre Mozza',null,'',40.34314,18.14170],
['Alvar Aalto','Alvar Aalto',null,'aalto',40.34194,18.12146],
['Ospedale Città di Lecce','Ospedale Città di Lecce',null,'ospedale clinica hospital',40.34156,18.12781],
['Ecotekne-Campus','Ecotekne-Campus',null,'campus',40.33392,18.12257,true],
['Ecotekne-Economia',null,'Ecotekne-Economia','economia',40.33555,18.11973],
['Ecotekne-Fiorini',null,'Ecotekne-Fiorini','fiorini',40.33579,18.11237],
['Ecotekne-Ingegneria',null,'Ecotekne-Ingegneria','ingegneria',40.33486,18.11419],
['Ecotekne-Isufi',null,'Ecotekne-Ingegneria','isufi',40.33368,18.11666],
['Ecotekne-Orto Botanico',null,'Ecotekne-Orto Botanico','orto botanico',40.33497,18.12265]
].map(([name,E,C,al,lat,lon,arr])=>({name,E,C,al,lat,lon,arr:!!arr}));
// Giorni senza nessuna corsa della S13 (deciso da Sosa: a Sant'Oronzo non passa per tutto il giorno).
export const NO_SERVICE={'8-26':'Sant\'Oronzo'};
