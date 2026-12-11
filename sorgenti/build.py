import sys, re, hashlib, pathlib
src = pathlib.Path(sys.argv[1]).read_text()   # orari_S13.txt
tpl = pathlib.Path(sys.argv[2]).read_text()
out = pathlib.Path(sys.argv[3])
start = src.index('=== DIREZIONE VERSO ECOTEKNE')
end = src.index('=== DOMENICA')
raw = src[start:end].strip()
assert '`' not in raw and '${' not in raw
html = tpl.replace('__RAW__', raw)
(out/'index.html').write_text(html)
files = ['./','index.html','privacy.html','manifest.webmanifest','fonts/figtree-latin.woff2',
         'icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png','icons/favicon-32.png']
h = hashlib.sha256()
for f in files[1:]:
    h.update((out/f).read_bytes())
ver = h.hexdigest()[:10]
sw = (pathlib.Path(sys.argv[4]).read_text()
      .replace('__VERSION__', ver)
      .replace('__FILES__', ',\n  '.join(repr(f).replace("'",'"') for f in files)))
(out/'sw.js').write_text(sw)
print('version', ver, 'raw lines', raw.count('\n')+1)
