"""Bundle the title sequence as a standalone HTML file. No dependencies."""
from pathlib import Path
import json,sys
ref=Path(__file__).resolve().parent
src=ref/'src'
text=lambda path:path.read_text(encoding='utf-8')
spec=json.loads(text(ref.parent/'inputs'/'sequence.json'))
assert spec['frames']==360 and spec['fps']==24
parts=['lettering.js','engraving.js','shots.js','mux.js','controls.js']
js='\n'.join(text(src/name).rstrip() for name in parts)
assert js.count('__SPEC__')==1
js=js.replace('__SPEC__',json.dumps(spec,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c'))
assert '</script' not in js.lower()
out=text(src/'studio.html').replace('__CSS__',text(src/'style.css').strip()).replace('__JS__',js).encode('utf-8')
file=ref/'index.html'
if '--check' in sys.argv:
 assert file.read_bytes()==out,'index.html does not match source'
 print('MATCH',len(out),'bytes')
else:
 file.write_bytes(out);print('BUILT',len(out),'bytes')
