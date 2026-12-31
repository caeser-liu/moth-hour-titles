"""Check the delivered payload using only the Python standard library."""
from pathlib import Path
from hashlib import sha256
import csv,json,math,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parent
entries=(root/'SHA256SUMS').read_text('utf8').splitlines()
seen=set()
for line in entries:
    h,name=line.split('  ',1)
    p=root/name
    assert root in p.resolve().parents and not p.is_symlink()and p.is_file()
    assert name not in seen and sha256(p.read_bytes()).hexdigest()==h,name
    seen.add(name)
ET.parse(root/'inputs/layout.svg')
data=json.loads((root/'inputs/sequence.json').read_text('utf-8'))
assert (data['frames'],data['fps'],data['width'],data['height'])==(360,24,1920,1080)
with (root/'inputs/cues.csv').open(encoding='utf-8')as f:
 rows=list(csv.DictReader(f))
assert len(rows)==5 and [int(row['frames'])for row in rows]==[66,60,60,66,108]
for i,row in enumerate(rows):
 assert int(row['start_inclusive'])==data['cuts'][i]['at']
 assert int(row['end_exclusive'])==int(row['start_inclusive'])+int(row['frames'])
 assert row['view']==data['cuts'][i]['caption']
with (root/'acceptance/decoded.csv').open(encoding='utf-8')as f:
 tr=list(csv.DictReader(f))
assert len(tr)==360 and len(set(r['sha256_160x90']for r in tr))==360
assert all(int(r['frame'])==i and int(r['pts_24000'])==i*1000 and 0<=float(r['abs_error_rgb'])<9 for i,r in enumerate(tr))
assert all(tr[k['at']]['sync']=='1'for k in data['cuts'])
assert len(list((root/'acceptance/screens').glob('*.png')))==8
assert len(json.loads((root/'acceptance/checksums.json').read_text()))==15
print('Verified files',len(entries),'| 5 cue windows | 360 decoded frames | PASS')