# Aufgabenorte: wie weit hat es der weitere von zwei Partnern beim Start der Aufgabe? Vergleich heutige Verteilung / Ort passend zum Paar / Paar aus Nachbarn.
# Aufruf: python3 dev/modell/aufgaben_orte.py <analyse.json …> (echte Runden; Analyse-Dateien nie ins Repo). Luftlinie, Zufallspunkte ohne Straßen.
import json,math,random,itertools,sys
random.seed(1)
D=lambda a,b:math.hypot((a[0]-b[0])*111320,(a[1]-b[1])*111320*math.cos(math.radians(a[0])))
at=lambda tr,t:tuple(min(tr,key=lambda q:abs(q[0]-t))[1:3])
med=lambda x:sorted(x)[len(x)//2]
def pts(c,R,n):
    o=[]
    while len(o)<n:
        a=random.random()*6.2832;r=R*math.sqrt(random.random());o.append((c[0]+r*math.cos(a)/111320,c[1]+r*math.sin(a)/(111320*math.cos(math.radians(c[0])))))
    return o
A={k:[] for k in('heute','heute, bester von 4','Pool 24: passend zum Paar','Paar nah + passend')};G=[]
for r in sys.argv[1:]:
    j=json.load(open(r));H=j['game']['headstartEnd'];T=j['tracks'];P={p['id']:p for p in j['players']};s=j['game']['settings'];c=(j['game']['center']['lat'],j['game']['center']['lng'])
    Z=lambda t:max(s['rMin'],s['r0']-s['step']*int(t//120))
    seq=[];x=s['r0']
    while x>s['rMin']:seq.append(x);x-=s['step']
    seq.append(s['rMin']);TR=seq[max(0,len(seq)-3)]-15;print(j['code'],j['round'],'Aufgabenradius',TR,'Zone 4/8/14 min',Z(240),Z(480),Z(840))
    for t in(240,480):
        al=[u for u in T if P[u]['role']=='hider' and (P[u]['stateTime'] or 9e15)>H+t*1000]
        pos={u:at(T[u],H+t*1000) for u in al};pr=list(itertools.combinations(al,2));G+=[D(pos[a],pos[b]) for a,b in pr]
        near={a:min((b for b in al if b!=a),key=lambda b:D(pos[a],pos[b])) for a in al}
        for a,b in pr+[(a,near[a]) for a in al]:
            paar=(a,b) in pr
            for _ in range(200):
                w=lambda p:max(D(pos[a],p),D(pos[b],p))
                pool=[p for p in pts(c,Z(t+600)-20,24) if min(D(pos[a],p),D(pos[b],p))>=100] or pts(c,TR,1)
                best=min(pool,key=w)
                if paar:
                    q=pts(c,TR,4);A['heute'].append(w(q[0]));A['heute, bester von 4'].append(min(map(w,q)));A['Pool 24: passend zum Paar'].append(w(best))
                if near[a]==b:A['Paar nah + passend'].append(w(best))
print('Paarabstand median',round(med(G)))
for k,v in A.items():print(k,'weiterer Partner Luftlinie median',round(med(v)),'m; 90%%: %d'%sorted(v)[int(.9*len(v))])
