# Markiert die Befunde der Durchsicht (sperrig.py) mit roten Rahmen: dev/out/sperrig/befund_<nr>.png
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ARGS=sys.argv[1:];sys.argv=[sys.argv[0],'__keine__']
import importlib.util
sp=importlib.util.spec_from_file_location('sp',os.path.join(os.path.dirname(__file__),'sperrig.py'));S=importlib.util.module_from_spec(sp)
try:sp.loader.exec_module(S)
except KeyError:pass
from harness import app,OUT
from PIL import Image,ImageDraw
R="(sel=>[...document.querySelectorAll(sel)].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed').map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}))"
ONLY=[int(x) for x in ARGS]
B=[ # nr, Ansichten, Selektor je Ansicht
 (1,['chatleer','lagebericht','lobbyspieler','replayliste'],['#chat','#blg','#lob','#rl']),
 (2,['blatt','deaddrop'],["#gd .gdx button","#gd .gdx button"]),
 (3,['meeting'],['#gd .gopt, #gd .gdx>small, #gd .gdx button:not(.gopt)']),
 (4,['lobby','lobbygast'],['#dock','#dock .btn']),
 (5,['lobbydauer','lobbyping'],['.blatt.on .mzseg,.blatt.on .seg,.blatt.on .pre,.blatt.on .tiles,.blatt.on .card,.blatt.on .mzc','#lob .bd>div>*:last-child']),
 (6,['lobbyboni'],['#lob']),
 (7,['lobbymehr','lobbyaufgaben'],['#lob .bd small, #lob .bd .mzs','#lob .bd small']),
 (8,['aufgabenliste'],['#gd .grow']),
 (9,['ende','endekopfgeld'],['#res button, #res a, #res .lk','#res button, #res a, #res .lk']),
 (10,['neuerbonus'],['#dock .bons .bn']),
]
for nr,views,sels in B:
    if ONLY and nr not in ONLY:continue
    ims=[]
    for v,s in zip(views,sels):
        with app(390,844) as (pg,ev,errs):
            S.V[v](ev,pg);pg.wait_for_timeout(500);pg.screenshot(path='/tmp/_b.png')
            rs=ev(R+"(%r)"%s)
        im=Image.open('/tmp/_b.png').convert('RGB');d=ImageDraw.Draw(im)
        for r in rs[:12]:d.rounded_rectangle([r[0]-2,r[1]-2,r[2]+2,r[3]+2],radius=8,outline=(255,59,48),width=3)
        ims.append(im)
    o=Image.new('RGB',(400*len(ims)-10,844),'#1b1d20')
    for i,x in enumerate(ims):o.paste(x,(i*400,0))
    o.save(OUT+'/sperrig/befund_%02d.png'%nr);print(nr,'ok')
