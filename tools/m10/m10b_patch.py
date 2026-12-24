"""M10 2-qadam (9.38): NPC dialoglari, sport zali, futbol (penaltilar), uy hayvonlari; g'arbiy hududda qolgan 205 bino kesib qaytarildi.
9.37 ustiga ishlatiladi. Ishlatish: python3 tools/m10/m10b_patch.py <repo papkasi>
(tools/m10/life.js, tools/osm/life_pois.json, build_west.py, build_buildings.py, west_osm.json kerak)"""
import sys,os,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,os.path.join(root,'tools','osm'))
from build_west import build
from build_buildings import CX,CY
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function lifeInit' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
# 1) g'arbiy binolar: surib bo'lmaganlari kesiladi (fit=True); avvalgi 8 497 binoning tartibi va shakli o'zgarmaydi
W,st=build(root,keep_foot=True,shift=True,fit=True)
a=c.index('const WEST=');b=c.index('\n',a)+1
c=c[:a]+'const WEST='+json.dumps(W,ensure_ascii=False,separators=(',',':'))+';\n'+c[b:]
# 2) hayot bloki va ulanishlar
m='/* ---- moving things: lights, people, targets ---- */\n';assert c.count(m)==1
c=c.replace(m,open(os.path.join(here,'life.js'),encoding='utf-8').read()+m)
rep('paintFares(o);busDraw(o);','paintFares(o);busDraw(o);lifeDraw(o);')
rep('    for(const a of cafeActs())list.push(a);\n','    for(const a of cafeActs())list.push(a);\n    for(const a of lifeActs())list.push(a);\n')
rep('  else if(k==="cafe"||k.startsWith("c-"))cafeAct(k);\n','  else if(k==="cafe"||k.startsWith("c-"))cafeAct(k);\n  else if(k.startsWith("l-"))lifeAct(k);\n')
rep('want=m>.92?3.9:Math.max(.9,m*2);','want=m>.92?3.9*lifeRun():Math.max(.9,m*2);')
rep('needs.rest=Math.max(0,r0-gm/NEED.restMin);','needs.rest=Math.max(0,r0-gm/(NEED.restMin*lifeRestK()));')
rep('function walkStep(dt){\n  const w=walk;w.t+=dt;let moved=0;\n','function walkStep(dt){\n  const w=walk;w.t+=dt;let moved=0;\n  lifeTick(dt);\n')
rep('["need","Holatim",needsSheet],','["need","Holatim",needsSheet],["life","Hayotim",lifeSheet],')
# momaqaldiroq: yomg'irda (qishdan tashqari) vaqti-vaqti bilan chaqmoq yorug'i va gumburlash; oraliq data/game.json -> weather.thunder
rep('function weatherTick(dt){\n  if(season()!==3&&snowOn)snowOn=false;\n','let thT=20,thN=0;\nfunction wxThunder(){thN++;try{$("app").animate([{filter:"brightness(2.1)"},{filter:"brightness(1)"},{filter:"brightness(1.6)"},{filter:"brightness(1)"}],{duration:420})}catch(e){}\n  setTimeout(()=>{hiss(110,1.9,.32);tone(55,1.2,"sawtooth",.08)},500+Math.random()*900);EventBus.emit("thunder",thN)}\nfunction weatherTick(dt){\n  if(season()!==3&&snowOn)snowOn=false;\n  if(sky==="rain"&&season()!==3&&setg.weather&&(thT-=dt)<=0){thT=WX.thunder[0]+Math.random()*(WX.thunder[1]-WX.thunder[0]);wxThunder()}\n')
# 3) sozlamalar: joylar OpenStreetMap'dan, o'yin koordinatasiga o'tkaziladi (metr)
O=json.load(open(os.path.join(root,'tools','osm','life_pois.json'),encoding='utf-8'))
T=lambda la,lo:(round((CX[0]*lo+CX[1])/10,1),round((CY[0]*la+CY[1])/10,1))
inmap=lambda x,y:(5<x<1938 and 5<y<2022) or (-3900<x<=5 and 892<y<3923)
L={'gym':[],'ball':[],'pet':[],'vet':[]};seen=set()
for k,sport,name,la,lo,oid in O['items']:
    x,y=T(la,lo)
    if not inmap(x,y):continue
    if k in('fitness_centre','sports_centre'):t='gym';dn='Sport zali'
    elif k=='pitch' and sport in('soccer','multi'):t='ball';dn='Futbol maydoni'
    elif k=='pet':t='pet';dn='Zoodo‘kon'
    elif k=='vet':t='vet';dn='Veterinar'
    else:continue
    if any(q[0]==t and abs(q[1]-x)<25 and abs(q[2]-y)<25 for q in seen):continue
    seen.add((t,x,y));L[t].append([(name or dn)[:40],x,y])
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
d['weather']['thunder']=[25,70]
d['life']={"door":14,
 "fit":{"speed":0.15,"rest":0.25,"decay":0.02},
 "gym":{"price":60000,"min":90,"gain":0.12,"rest":0.25,"food":0.2,"list":L['gym']},
 "ball":{"price":30000,"min":60,"kicks":5,"win":4,"power":0.35,"gain":0.08,"rest":0.2,"food":0.15,"list":L['ball']},
 "pet":{"startFood":2,"maxFood":30,"pack":[70000,7],"vax":120000,"hungryDays":3,"pat":0.1,"walk":[300,0.03],
  "kinds":{"cat":{"n":"Mushuk","price":300000,"walk":0,"col":"#c9c2b6","size":[0.42,0.26],"names":["Mosh","Baroq","Malla","Momiq"]},
           "dog":{"n":"It","price":800000,"walk":1,"col":"#8a5a34","size":[0.7,0.46],"names":["Olapar","Bo‘ribosar","To‘rtko‘z","Jek"]}},
  "shops":L['pet'],"vets":L['vet']},
 "sign":{"gym":"#e0662b","pet":"#3aa655","vet":"#2f7fd6"},
 "find":{"benzin":"Benzin shoxobchasi","servis":"Avtoservis","shop":"Oziq-ovqat do‘koni","pharm":"Dorixona","cafe":"Kafe","gym":"Sport zali","ball":"Futbol maydoni","pet":"Zoodo‘kon","vet":"Veterinar"},
 "talk":{"reach":2.6,"see":70,
  "names":["Anvar aka","Dilnoza opa","Sardor","Gulnora opa","Jasur","Nodira","Rustam aka","Madina","Bekzod","Zarina","Shavkat aka","Kamola","Otabek","Feruza opa","Ulug‘bek","Sevara","Baxtiyor aka","Nigora","Aziz","Lola"],
  "roles":{"benzin":{"n":"shoxobcha operatori","c":"#d8232a","hi":"Bak to‘ldiramizmi?","q":"Benzin narxini so‘rash"},
           "gaz":{"n":"gaz shoxobchasi operatori","c":"#1457c2","hi":"Metan bor, navbat yo‘q.","q":"Gaz narxini so‘rash"},
           "shop":{"n":"sotuvchi","c":"#178a4c","hi":"Keling, nima kerak?","q":"Ovqat narxlarini so‘rash"},
           "bakery":{"n":"nonvoy","c":"#c98a2b","hi":"Non issiq, tandirdan yangi uzildi.","q":"Narxlarni so‘rash"},
           "pharm":{"n":"dorixonachi","c":"#e9eef2","hi":"Sog‘liq qalay?","q":"Sog‘lig‘im haqida so‘rash"},
           "servis":{"n":"usta","c":"#5b6470","hi":"Mashina nima deydi?","q":"Servis narxlarini so‘rash"},
           "home":{"n":"qo‘shni","c":"#7a4fb5","hi":"Qo‘shni, yaxshimisiz?","q":"Yangiliklarni so‘rash"}}}}
if not L['vet']:del d['life']['find']['vet']   # xarita ichida veterinar klinikasi yo'q: emlash zoodo'konda (chaqiruv)
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
Wf=os.path.join(root,'.github','workflows','apk.yml');w=open(Wf).read();assert "versionName '9.37'" in w;open(Wf,'w').write(w.replace("versionName '9.37'","versionName '9.38'"))
print('M10b patch ok',len(c),'bino',st['bld'],'kesilgan',st['cut'],'tashlangan',st['road'],'| zal',len(L['gym']),'maydon',len(L['ball']),'zoodokon',len(L['pet']),'veterinar',len(L['vet']))
