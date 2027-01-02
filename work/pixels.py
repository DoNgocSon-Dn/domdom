import re
from pathlib import Path
p=Path('js/relics.js')
def clean(m):
 rows=[r.replace(' ','') for r in m[1].split('/')]
 return '"'+('/'.join(r.ljust(9,'.')[:9] for r in rows))+'"'
p.write_bytes(re.sub(r'"([.aswg /]{40,})"',clean,p.read_text('utf8')).encode())
