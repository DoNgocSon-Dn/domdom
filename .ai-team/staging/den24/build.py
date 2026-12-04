from pathlib import Path
import base64, re, io, xml.etree.ElementTree as ET
from PIL import Image,ImageOps,ImageDraw
from playwright.sync_api import sync_playwright
d=Path('.ai-team/staging/den24')
raw=(d/'art-final.txt').read_text(encoding='utf-8')
svg=re.search(r'<svg\b.*?</svg>',raw,re.S)[0]
root=ET.fromstring(svg)
for el in root.iter():
    assert el.tag.split('}')[-1] in ('svg','g','defs','use','path','rect','polygon','line','polyline','circle','ellipse','title','desc','symbol')
    for k,v in el.attrib.items():
        assert not k.lower().startswith('on') and 'url(' not in v.lower()
        if k.endswith('href'): assert v.startswith('#')
with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge')
    data=browser.new_page().evaluate("""async s=>{const i=new Image(); i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);await i.decode(); const c=document.createElement('canvas');c.width=96;c.height=32;c.getContext('2d').drawImage(i,0,0,96,32);return c.toDataURL().split(',')[1]}""",svg)
im=Image.open(io.BytesIO(base64.b64decode(data))).convert('RGBA')
poses=[im.crop((i*24,0,i*24+24,32)) for i in range(4)]
assert all(90<sum(a>0 for a in s.getchannel('A').getdata())<730 for s in poses)
out=Path('assets/pixel/v5')
atlas=Image.new('RGBA',(96,256))
for row,s in enumerate([poses[0],*poses,*(ImageOps.mirror(s) for s in poses[2::-1])]):
    floor=s.getbbox()[3]
    for f in range(4):
        frame=s.copy()
        if f in (1,3):
            left=0 if f==1 else 12
            box=(left,floor-3,left+12,floor)
            feet=frame.crop(box)
            frame.paste((0,0,0,0),box)
            frame.paste(feet,(left,floor-4))
        atlas.paste(frame,(24*f,32*row))
fly=Image.new('RGBA',(7,7))
draw=ImageDraw.Draw(fly)
draw.ellipse((0,0,6,6),fill=(255,181,38,50))
draw.ellipse((1,1,5,5),fill=(255,202,38,130))
draw.rectangle((2,2,4,4),fill='#ffe260')
draw.rectangle((3,2,3,3),fill='#fff8c1')
atlas.save(out/'den24_keeper.png')
fly.save(out/'den24_firefly.png')
preview=Image.new('RGBA',(48,40),'#353942')
ImageDraw.Draw(preview).ellipse((15,32,33,36),fill='#252730')
preview.alpha_composite(poses[0],(12,3))
for xy in [(4,6),(1,18),(7,28),(35,4),(39,17),(33,29)]:preview.alpha_composite(fly,xy)
preview.resize((384,320),Image.Resampling.NEAREST).save(d/'preview.png')
Path('assets/pixel/v3/nguon_den24.txt').write_text(raw,encoding='utf-8')
print(im.size,[s.getbbox() for s in poses])
