"""M11 2-qadam (9.42): do'st mashinasi bilan to'qnashuv, svetoforlar mezbon bilan bir xil, birgalikdagi poyga. Protokol versiyasi 2.
9.41 ustiga ishlatiladi. Ishlatish: python3 tools/m11/m11b_patch.py <repo papkasi>   (tools/m11/mp2.js kerak)"""
import sys,os,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function mpCrash' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
m='/* ---- moving things: lights, people, targets ---- */\n';assert c.count(m)==1
c=c.replace(m,open(os.path.join(here,'mp2.js'),encoding='utf-8').read()+m)
rep('if(segHitsCar(c,s))return "Binoga urildingiz"}}\n  return null;\n}','if(segHitsCar(c,s))return "Binoga urildingiz"}}\n  return mpCrash(c);\n}')
# dunyo: svetofor fazasi (townT) ham uzatiladi
rep('const m={t:"w",g:Math.round(gmin),wx:wxState()};','const m={t:"w",g:Math.round(gmin),wx:wxState(),tt:mpR(townT)};')
rep('if(g!==null)gmin=g;','if(g!==null)gmin=g;{const tt=mpNum(m.tt,0,1e9);if(tt!==null&&Math.abs(tt-townT)>.15)townT=tt}')
# poyga xabarlari va uzatish
rep('  else if(m.t==="bye")mpDrop(rid);\n','  else if(m.t==="race"){if(MP.conns.has(rid)){if(MP.host)mpAll(m,rid);mpRaceOn(m)}}\n  else if(m.t==="fin"){const s=mpNum(m.s,0,36000),id=MP.host?rid:String(m.id||rid).slice(0,6);if(s!==null&&MP.race&&m.k===MP.race.k&&id!==MP.id){if(MP.host)mpAll(Object.assign({},m,{id}),rid);mpRaceFin(id,m.n,s)}}\n  else if(m.t==="bye")mpDrop(rid);\n')
rep('  if(MP.conns.size)mpAll(mpState());\n','  if(MP.conns.size)mpAll(mpState());\n  mpRaceTick();\n')
rep('  btn(list,"Yangilash",mpSheet);','  if(MP.conns.size){const r=MP.race;\n    if(r&&r.res.length)row("Poyga: "+r.n,r.res.map((q,i)=>(i+1)+". "+q.n+" "+q.s.toFixed(1)+" s").join(" · ")+(r.done?"":" · davom etyapti"));\n    if(r&&!r.done)btn(list,"Poygani to‘xtatish (faqat menda)",()=>{mpRaceStop();mpSheet()});\n    else btn(list,"Birga poyga boshlash",()=>{if(mpRaceStart()){s.hidden=true;start()}},"buy")}\n  btn(list,"Yangilash",mpSheet);')
rep('MP.peer=null;MP.status="off";MP.host=false;','MP.race=null;MP.peer=null;MP.status="off";MP.host=false;')
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
d['mp'].update({"v":2,"prefix":"tdrv2-","hit":2.2,"race":[400,1500],"raceR":12})
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
Wf=os.path.join(root,'.github','workflows','apk.yml');w=open(Wf).read();assert "versionName '9.41'" in w;open(Wf,'w').write(w.replace("versionName '9.41'","versionName '9.42'"))
print('M11b patch ok',len(c))
