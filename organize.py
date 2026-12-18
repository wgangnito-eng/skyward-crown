#!/usr/bin/env python3
"""Range les fichiers envoyés « à plat » dans les dossiers attendus par la compilation."""
import glob, os, shutil

def put(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.move(src, dst)

put('index.html', 'www/index.html')
put('ads-config.js', 'www/ads-config.js')
put('ads-source.js', 'src/ads.js')
for f in glob.glob('*.woff2'):
    put(f, 'www/fonts/' + f)
for f in glob.glob('icon-*.png') + glob.glob('splash*.png'):
    put(f, 'assets/' + f)
need = ['www/index.html', 'www/ads-config.js', 'src/ads.js', 'assets/icon-only.png', 'assets/splash.png']
missing = [n for n in need if not os.path.exists(n)]
if missing or len(glob.glob('www/fonts/*.woff2')) != 5:
    raise SystemExit('ERREUR : fichiers manquants dans le dépôt : %s (polices : %d/5)' % (missing, len(glob.glob('www/fonts/*.woff2'))))
print('Fichiers rangés.')
