# Mockup F8 (Impeccable-Kritik 19.12.): Zone innen getönt (heute) gegen außen abgedunkelt, aus der echten App.
# Aufruf: MAP=1 python3 dev/design/zone_mockup.py  → dev/out/zone_mockup.png
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw,ImageFont
import ansicht as A
from harness import app,OUT
VAR=[('Heute (innen rosa)',None),('Außen leicht','KZ.f=0;KZ.mo=.16'),('Außen stärker','KZ.f=0;KZ.mo=.28')]
SC=[('hider',lambda ev,pg:(A.game(ev,'u2'),A.go(ev,pg))),('lobby',lambda ev,pg:(A.game(ev,'u1','lobby'),A.go(ev,pg)))]
shots=[]
for sn,fn in SC:
    for lab,js in VAR:
        with app(390,844) as (pg,ev,errs):
            if js:ev(js)
            fn(ev,pg)
            if js:ev(js+";redrawing=false;draw()")
            pg.wait_for_timeout(700);p=OUT+'/zm_%s_%d.png'%(sn,len(shots));pg.screenshot(path=p);shots.append((p,lab));print(sn,lab,errs)
s=.6;W=int(390*s);H=int(844*s)
try:f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
except Exception:f=None
im=Image.new('RGB',(3*(W+12)+12,2*(H+36)+12),(22,25,28));d=ImageDraw.Draw(im)
for i,(p,lab) in enumerate(shots):
    x=12+(i%3)*(W+12);y=12+(i//3)*(H+36);d.text((x,y),lab,fill=(228,226,221),font=f);im.paste(Image.open(p).convert('RGB').resize((W,H)),(x,y+28))
im.save(OUT+'/zone_mockup.png');print('ok')
