"""Restore curated original screenshots, validating their recorded SHA-256 hashes."""
from pathlib import Path
import json,hashlib,urllib.request
ROOT=Path(__file__).resolve().parents[1]
shots=json.loads((ROOT/'scripts/excel-screenshots.json').read_text())
for item in shots:
 target=ROOT/'public'/item['src'].lstrip('/')
 if target.exists()and hashlib.sha256(target.read_bytes()).hexdigest()==item['sha256']:continue
 data=urllib.request.urlopen(urllib.request.Request(item['sourceImage'],headers={'User-Agent':'Mozilla/5.0'}),timeout=30).read()
 if hashlib.sha256(data).hexdigest()!=item['sha256']:raise ValueError('Source image changed; review before replacing: '+item['sourceImage'])
 target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
print(f'Verified {len(shots)} original screenshots')
