"""M9 10-qadam (9.36): metro g'arbga davom ettirildi, yo'lga yaqin 466 bino surib qaytarildi, yetib bo'lmaydigan kafe ro'yxatdan chiqariladi.
9.35 ustiga ishlatiladi. Ishlatish: python3 tools/m9/m9j_patch.py <repo papkasi>
(tools/m9/west3.js, west4.js, tools/osm/build_west.py, build_buildings.py, west_osm.json kerak)"""
import sys,os,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,os.path.join(root,'tools','osm'))
from build_west import build
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function westMetro' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
W,st=build(root,keep_foot=True,shift=True)
a=c.index('const WEST=');b=c.index('\n',a)+1
c=c[:a]+'const WEST='+json.dumps(W,ensure_ascii=False,separators=(',',':'))+';\n'+c[b:]
rep(open(os.path.join(here,'west3.js'),encoding='utf-8').read(),open(os.path.join(here,'west4.js'),encoding='utf-8').read())
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
d['west']['metro']={"gap":450,"names":["Bunyodkor","Mirzo Ulug‘bek","Olmazor","Choshtepa","O‘zgarish","Sergeli","Yangihayot","Chinor"]}
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
Wf=os.path.join(root,'.github','workflows','apk.yml');w=open(Wf).read();assert "versionName '9.35'" in w;open(Wf,'w').write(w.replace("versionName '9.35'","versionName '9.36'"))
print('M9j patch ok',len(c),'bino',st['bld'],'surilgan',st['moved'],'tashlangan',st['road'],'(ichidan yo\'l',st['through'],', siqilgan',st['stuck'],')')
# Eslatma: build() standart holatda (keep_foot=False, shift=False) 9.33 natijasini beradi; keep_foot=True 9.35 ni; ikkalasi True bo'lsa 9.36 ni. Shu tufayli oldingi patchlar qayta ishlatilganda natija o'zgarmaydi.
