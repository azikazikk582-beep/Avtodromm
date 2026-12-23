"""M9 2-qadam (9.28): bank kamchiliklari va bank binosi. Avval tools/osm/build_buildings.py ishlatilgan bo'lishi kerak.
Ishlatish: python3 tools/m9/m9b_patch.py <repo papkasi>   (tools/m9/bank.js va tools/m9/nbu_tower.js kerak)
1. index.html dagi bank blokini yangi tools/m9/bank.js bilan almashtiradi.
2. NBU minorasini xaritaga qo'shadi: REAL.bld ga "nbu" turidagi bino (48x48 m bo'sh maydon, Amir Temur xiyobonidan shimolda,
   Amir Temur shoh ko'chasining sharq tomonida). Haqiqiy bosh ofis (Amir Temur shoh ko'chasi, 101) xarita hududidan shimolroqda, shuning uchun joyi shartli.
3. Piyoda "Bankka kirish" amali, kartada NBU belgisi, bankTick, data/game.json → bank.offMax va bank.door.
4. Versiya 9.28, test ilgagi."""
import sys,os,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function nbuBuild' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:70],c.count(old));c=c.replace(old,new)
bank=open(os.path.join(here,'bank.js'),encoding='utf-8').read();tower=open(os.path.join(here,'nbu_tower.js'),encoding='utf-8').read().strip()
a=c.index('/* ---- M9 (1-qadam): bank');b=c.index('\n}\n',c.index('function bankSheet(){',a))+3
c=c[:a]+bank+c[b:]
NX,NY,HALF=10660,8620,240
a=c.index('const REAL=')+11;b=c.index('\n',a);tail=c[a:b];semi=tail.endswith(';');R=json.loads(tail.rstrip(';'))
assert any(len(x)>4 and x[4]==2 for x in R['bld']),"avval tools/osm/build_buildings.py"
R['bld'].append([1178,[NX-HALF,NY-HALF,NX+HALF,NY-HALF,NX+HALF,NY+HALF,NX-HALF,NY+HALF],"O‘zbekiston Milliy banki (NBU)","nbu",3])
c=c[:a]+json.dumps(R,ensure_ascii=False,separators=(',',':'))+(';' if semi else '')+'\n'+tower+c[b:]
rep('  REAL.bld.forEach((b,bi)=>{\n    const p=b[1],n=p.length/2,kind=b[3];let h=b[0]*.1;','  REAL.bld.forEach((b,bi)=>{\n    if(b[3]==="nbu"){nbuBuild(o,b);return}\n    const p=b[1],n=p.length/2,kind=b[3];let h=b[0]*.1;')
rep('    for(const a of metActs())list.push(a);\n','    for(const a of metActs())list.push(a);\n    if(nbuNear())list.push(["bank","Bankka kirish"]);\n')
rep('  else if(k.startsWith("m-"))metAct(k);\n','  else if(k.startsWith("m-"))metAct(k);\n  else if(k==="bank"){stick={x:0,y:0};bankSheet(true)}\n')
rep('function stage6Tick(dt){realTick(dt);stage9Tick(dt);chatTick(dt);clockTick(dt);','function stage6Tick(dt){realTick(dt);stage9Tick(dt);chatTick(dt);bankTick(dt);clockTick(dt);')
rep('  x.fillStyle="#38b6ff";x.strokeStyle="#fff";x.lineWidth=2/k;x.beginPath();x.arc(car.x,car.y,7/k,0,7);x.fill();x.stroke();x.restore();',
    '  {const q=nbuAt();if(q){x.fillStyle="#ffd21f";x.fillRect(q.x-26,q.y-26,52,52);x.fillStyle="#fff";x.font="700 "+(13/k)+"px sans-serif";x.fillText("NBU",q.x+32,q.y+5/k)}}\n  x.fillStyle="#38b6ff";x.strokeStyle="#fff";x.lineWidth=2/k;x.beginPath();x.arc(car.x,car.y,7/k,0,7);x.fill();x.stroke();x.restore();')
rep('  s.append(el("p","Ko‘k nuqta: siz turgan joy. Hudud: Amir Temur xiyoboni, Navoiy teatri va atrofi (OpenStreetMap)."));','  s.append(el("p","Ko‘k nuqta: siz turgan joy. Sariq kvadrat: bank (NBU). Hudud: Amir Temur xiyoboni, Navoiy teatri va atrofi (OpenStreetMap)."));')
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'));d['bank']['offMax']=7;d['bank']['door']=42
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
W=os.path.join(root,'.github','workflows','apk.yml');w=open(W).read();assert "versionName '9.27'" in w;open(W,'w').write(w.replace("versionName '9.27'","versionName '9.28'"))
K=os.path.join(root,'tests','headless','mkc.py');k=open(K).read()
old='bank:()=>({BANK,acct,bankDep,bankWd,bankLoan,bankRepay,bankDay,bankLimit,bankBlocked,bankSheet,me:()=>me_}),'
assert old in k;k=k.replace(old,'bank:()=>({BANK,acct,bankDep,bankWd,bankLoan,bankRepay,bankDay,bankLimit,bankBlocked,bankSheet,bankTick,bankOffline,nbuAt,nbuNear,me:()=>me_}),')
if 'ev:c=>eval(c)' not in k:k=k.replace('eco:()=>Economy,','ev:c=>eval(c),eco:()=>Economy,',1)
open(K,'w').write(k)
print('M9b patch ok',len(c))
