# Nhúng sprite v4 và atlas v5 vào js/vendor/pixdata.js.
import base64,glob,os,json
p='js/vendor/pixdata.js';s=open(p,encoding='utf8').read()
pre='window.PIX=';i=s.index(pre);j=s.rindex('}')
d=json.loads(s[i+len(pre):j+1])
for folder in ('v4','v5'):
    for f in glob.glob('assets/pixel/'+folder+'/*.png'):
        d[os.path.basename(f)[:-4]]='data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()
open(p,'w',encoding='utf8').write(s[:i]+pre+json.dumps(d)+s[j+1:]);print(len(d))
