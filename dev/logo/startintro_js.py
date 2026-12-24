# Erzeugt js/27a-startintro-logo.js: die beiden Logo-SVGs als Text für das Start-Intro (§STARTINTRO).
# Grund: das Intro braucht die einzelnen Teile (Buchstaben, Balken, Spuren, Agent) im DOM; fetch() geht nicht unter file:// (Tests)
# und würde beim Kaltstart eine Anfrage mehr kosten. Nach jeder Änderung an logo/*.svg neu laufen lassen, dann buendeln.py.
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
def rd(n):return open(os.path.join(R,'logo',n)).read().replace('`','').replace('${','$ {')
js=('// §STARTINTRO-LOGO (erzeugt von dev/logo/startintro_js.py, nicht von Hand ändern)\n'
    'var SI_LG=`'+rd('gestapelt-dunkel.svg')+'`,SI_HD=`'+rd('kopfleiste.svg')+'`;\n')
open(os.path.join(R,'js','27a-startintro-logo.js'),'w').write(js);print(len(js))
