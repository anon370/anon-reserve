import base64
import hashlib
import json
import os
import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path('web-negocios/public') if Path('web-negocios/public/version.json').exists() else Path('.')
version = json.loads((ROOT/'version.json').read_text())['version']
if not re.search(r'installedVersion\s*=\s*'+str(version)+r'\b', (ROOT/'actualizar.js').read_text()):
    raise SystemExit('Versión instalada inconsistente')
base = os.environ.get('BASE')
if base:
    old = json.loads(subprocess.check_output(['git','show',base+':'+str(ROOT/'version.json')]))['version']
    files = subprocess.check_output(['git','diff','--name-only',base,'HEAD','--',str(ROOT)], text=True).splitlines()
    if any(not f.startswith(('tests/','.github/','laboratorio/')) and f.endswith(('.js','.html','.css','.mjs')) for f in files) and version <= old:
        raise SystemExit('Falta incrementar la versión')

class Integrity(HTMLParser):
    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        url = data.get('src') or data.get('href') or ''
        if url.startswith('./actualizar.js') and not url.endswith(str(version)):
            raise SystemExit('Referencia de versión incorrecta en '+str(page))
        if 'integrity' not in data or not url.startswith('./'):
            return
        path = ROOT/url.split('?',1)[0]
        for digest in data['integrity'].split():
            algorithm, expected = digest.split('-',1)
            if base64.b64encode(hashlib.new(algorithm,path.read_bytes()).digest()).decode()!=expected:
                raise SystemExit(f'Integridad incorrecta en {page} para {path}')

for page in ROOT.glob('*.html'):
    parser=Integrity()
    parser.feed(page.read_text())
    parser.close()
print('Integridad local comprobada',version)
