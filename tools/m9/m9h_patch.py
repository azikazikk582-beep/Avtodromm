"""M9 8-qadam (9.34): g'arbiy hududni jonlantirish (svetofor, shoxobcha, do'kon, eshiklar, chiroqlar, daraxtlar), 2D xarita sektorlab.
9.33 ustiga ishlatiladi. Ishlatish: python3 tools/m9/m9h_patch.py <repo papkasi>   (tools/m9/west.js va tools/m9/west2.js kerak)"""
import sys,os,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function westLife' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
rep(open(os.path.join(here,'west.js'),encoding='utf-8').read(),open(os.path.join(here,'west2.js'),encoding='utf-8').read())
# svetofor tanlash alohida funksiya: g'arb uchun ikkinchi marta chaqiriladi
rep('  /* traffic lights at big junctions */\n  const cand=[];\n  RT.nx.forEach((_,n)=>{if(RT.comp[n]!==RT.main)return;','  /* traffic lights at big junctions */\n  RT.mkSig=(n0,min=0)=>{const cand=[];\n  RT.nx.forEach((_,n)=>{if(n<n0||RT.comp[n]!==RT.main)return;')
rep('const maj=inc.filter(e=>PRIO[e.c]>=1).length;if(maj<2)return;cand.push([inc.reduce((a,e)=>a+PRIO[e.c],0),n,inc])});','const maj=inc.filter(e=>PRIO[e.c]>=1).length;if(maj<2)return;const sc=inc.reduce((a,e)=>a+PRIO[e.c],0);if(sc>=min)cand.push([sc,n,inc])});')
rep('cand.sort((a,b)=>b[0]-a[0]);const sgrid=new Map();','cand.sort((a,b)=>b[0]-a[0]);const sgrid=RT.sgrid=RT.sgrid||new Map();')
rep('let a=sgrid.get(k);if(!a)sgrid.set(k,a=[]);a.push(s)}\n  rtPois();','let a=sgrid.get(k);if(!a)sgrid.set(k,a=[]);a.push(s)}};RT.mkSig(0);\n  rtPois();')
rep('if(inBld(x,y)||x<8||y<8||x>REAL.w*.1-8||y>REAL.h*.1-8)return false;','if(inBld(x,y)||((x<8||y<8||x>REAL.w*.1-8||y>REAL.h*.1-8)&&!westIn(x,y)))return false;')
# 2D xarita: g'arb sektorlab
rep('g.fillStyle="#8d7f74";g.fill(RL.pb);','westMap(g,car.x,car.y,span,cl=>[RL.cls[cl][1]==="#aaa395"?"#b9b2a4":RL.cls[cl][1],RL.cls[cl][0]]);\n  g.fillStyle="#8d7f74";g.fill(RL.pb);')
rep('x.fillStyle="#8d7f74";x.fill(RL.pb);\n  {const q=nbuAt()','westMap(x,WEST.x0/2,WEST.y1/2,9999,cl=>cl==="d"?null:[cl==="f"?"#c4bdaf":"#3d4047",Math.max(RL.cls[cl][0],cl==="f"?1:3)]);\n  x.fillStyle="#8d7f74";x.fill(RL.pb);\n  {const q=nbuAt()')
rep('x.fillStyle="#8d7f74";x.fill(RL.pb);rtOverlay(x,k);','westMap(x,cx,cy,span,cl=>cl==="d"?null:[cl==="f"?"#c4bdaf":"#3d4047",Math.max(RL.cls[cl][0],cl==="f"?1:wide?5:3)]);\n    x.fillStyle="#8d7f74";x.fill(RL.pb);rtOverlay(x,k);')
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
d['west']={"seed":20261224,"gap":260,"sigMin":9,"pois":{"benzin":10,"gaz":7,"shop":14,"pharm":8,"bakery":8,"servis":5},"doors":1500,"lamps":350}
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
Wf=os.path.join(root,'.github','workflows','apk.yml');w=open(Wf).read();assert "versionName '9.33'" in w;open(Wf,'w').write(w.replace("versionName '9.33'","versionName '9.34'"))
print('M9h patch ok',len(c))
