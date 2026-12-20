from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib,json
ROOT=Path(__file__).resolve().parent
DIST=ROOT/'dist';DIST.mkdir(exist_ok=True)
def include(p,base):
    parts=p.relative_to(base).parts
    return p.is_file() and not set(parts)&{'qa','.gradle','build','__pycache__','dist','.git'} and p.name not in {'local.properties'} and p.suffix not in {'.keystore','.jks','.sqlite'}
for name,base in [('lds-webapp-v3.3.0-preview.zip',ROOT/'web'),('lds-scripture-v3.3.0-source.zip',ROOT)]:
    with ZipFile(DIST/name,'w',ZIP_DEFLATED) as z:
        for p in base.rglob('*'):
            if include(p,base) and not ('android/app/src/main/assets/www/' in p.as_posix()):
                z.write(p,p.relative_to(base).as_posix())
    with ZipFile(DIST/name) as z: assert z.testzip() is None
records={p.name:{'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in DIST.iterdir() if p.suffix in ('.zip','.apk')}
(DIST/'checksums.json').write_text(json.dumps(records,indent=2),encoding='utf-8')
print(json.dumps(records,indent=2))
