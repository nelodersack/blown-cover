# Test (Manuel 25.12.): Replay zeigt nur durchgegangene Festsetzungen, mit eigenem Symbol/Farbe (nicht wie ein Fang);
# Ergebnis des Hiders (fzr) hat Vorrang, sonst nachgerechnet (Abstand ≤ fsR + 10 m). Dazu: Replay startet ohne die Drehung/Mitlaufen aus dem Spiel.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app
with app() as (pg,ev,errs):
    r=ev("""(()=>{const T=Date.now()-1800000,R0=T+180000,M=111320,c={lat:47.07,lng:15.44},at=(dx,dy)=>[c.lat+dy/M,c.lng+dx/(M*Math.cos(c.lat*Math.PI/180))];
      const tr=(dx,dy)=>Array.from({length:60},(_,i)=>[T+i*30000,...at(dx,dy),5]);
      const f={format:'blown-cover-replay',v:2,code:'FS7T',round:0,game:{s:Object.assign(preOf(30),{mode:'survive',fs:true,fsR:40}),c,startAt:T,R0,end:T+1700000,winner:'hunter'},
        players:[{id:'p1',name:'Anna',role:'hunter',col:0},{id:'p2',name:'Lena',role:'hider',col:1},{id:'p3',name:'Max',role:'hider',col:2},{id:'p4',name:'Tom',role:'hider',col:3}],
        tracks:{p1:tr(0,0),p2:tr(80,0),p3:tr(20,0),p4:tr(0,100)},
        log:[[R0+60000,'fz/p2/h','p1'],[R0+60000,'fz/p2/t',R0+60000],[R0+120000,'fz/p3/h','p1'],[R0+120000,'fz/p3/t',R0+120000],[R0+180000,'fz/p4/h','p1'],[R0+180000,'fz/p4/t',R0+180000]],
        fzr:{p4:[[R0+180000,1]]}};
      ROT=0;rotMode(true);rotSet(45);FM=1;FA=true;
      rvLoad(f);const e=RV.ev.filter(x=>x.k==='fs'||/fest/.test(x.x));
      return {fs:e.map(x=>[x.k,x.i,x.hider]),catchFs:RV.ev.filter(x=>x.k==='catch'&&/fest/.test(x.x)).length,col:RVC.fs,rot:ROT,fm:[FM,FA]}})()""")
    print(r)
    assert r['fs']==[['fs','block','p3'],['fs','block','p4']],r['fs']   # Lena (80 m) nicht, Max (20 m) ja, Tom laut Ergebnis des Hiders ja
    assert r['catchFs']==0 and r['col'] and r['rot']==0 and r['fm']==[0,False],r
    ev("rvSheet('ev')");pg.wait_for_timeout(600);pg.screenshot(path='dev/out/replay_festsetzen.png')
    print('errors:',errs)
    assert not errs
