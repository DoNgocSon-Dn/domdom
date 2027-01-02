from pathlib import Path
import re,sys
p=Path('index.html')
s=p.read_text('utf8')
for f in ['config','floor','flow','elites','tactics','elite-view','enemies','render','three-view','main']:
 s=re.sub(r'js/'+f+r'\.js[^"]*"', 'js/'+f+'.js?v=20261214'+sys.argv[1]+'"',s)
p.write_bytes(s.encode())
