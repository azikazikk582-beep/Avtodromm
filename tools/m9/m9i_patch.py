"""M9 9-qadam (9.35): g'arbda avtobus, sotib olinadigan uy va do'kon, kafe va restoranlar; piyoda yo'lagi sabab tashlangan binolar qaytarildi.
9.34 ustiga ishlatiladi. Ishlatish: python3 tools/m9/m9i_patch.py <repo papkasi>
(tools/m9/west2.js, west3.js, tools/osm/build_west.py, west_osm.json, west_pois.json kerak)"""
import sys,os,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,os.path.join(root,'tools','osm'))
from build_west import build
from build_buildings import CX,CY
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function westBus' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
W,st=build(root,keep_foot=True)
a=c.index('const WEST=');b=c.index('\n',a)+1
c=c[:a]+'const WEST='+json.dumps(W,ensure_ascii=False,separators=(',',':'))+';\n'+c[b:]
rep(open(os.path.join(here,'west2.js'),encoding='utf-8').read(),open(os.path.join(here,'west3.js'),encoding='utf-8').read())
rep('function busPath(s0,g0){','function busPath(s0,g0,minLen=6){')
rep('if(!TRFC[q.e.c]||q.e.len<6)continue;const nd=dist[n]+q.e.len*(1.6-PRIO[q.e.c]*.2);','if(!TRFC[q.e.c]||q.e.len<minLen)continue;const nd=dist[n]+q.e.len*(1.6-PRIO[q.e.c]*.2);')
rep('const HOMES=[{id:"h1",n:"Kvartira",tip:.05},{id:"h2",n:"Hovli uy",tip:.1},{id:"h3",n:"Villa",tip:.2}]','const HOMES=[{id:"h1",n:"Kvartira",tip:.05},{id:"h2",n:"Hovli uy",tip:.1},{id:"h3",n:"Villa",tip:.2},{id:"h4",n:"1 xonali kvartira (Chilonzor)",tip:.04,west:1},{id:"h5",n:"Hovli uy (Chilonzor)",tip:.08,west:1}]')
rep('{id:"s3",n:"Supermarket",kind:"shop",price:PR.shops.s3[0],unit:PR.shops.s3[1],cap:240}];','{id:"s3",n:"Supermarket",kind:"shop",price:PR.shops.s3[0],unit:PR.shops.s3[1],cap:240},{id:"s4",n:"Oziq-ovqat do‘koni (Chilonzor)",kind:"shop",price:PR.shops.s4[0],unit:PR.shops.s4[1],cap:100,west:1},{id:"s5",n:"Dorixona (Chilonzor)",kind:"pharm",price:PR.shops.s5[0],unit:PR.shops.s5[1],cap:160,west:1}];')
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
O=json.load(open(os.path.join(root,'tools','osm','west_pois.json'),encoding='utf-8'))
lst=d['cafe']['list'];have=set((q[0],q[1],q[2]) for q in lst);add=[]
for t,la,lo in O['pois']:
    x=round((CX[0]*lo+CX[1])/10,1);y=round((CY[0]*la+CY[1])/10,1)
    if W['x0']+5<x<-1 and W['y0']+5<y<W['y1']-5:add.append([t['name'][:40],x,y])
add.sort(key=lambda q:(q[1],q[2],q[0]));d['cafe']['list']=lst+[q for q in add if tuple(q) not in have]
pr=d['prices'];pr['homes'].update({"h4":742500000,"h5":2751000000});pr['rent'].update({"h4":200000,"h5":320000})
pr['shops'].update({"s4":[115000000,20000],"s5":[140000000,25000]})
d['west']['bus']=[{"no":"33","col":"#8a3fc2","ang":0.4},{"no":"58","col":"#c23f7a","ang":3.4}]
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
Wf=os.path.join(root,'.github','workflows','apk.yml');w=open(Wf).read();assert "versionName '9.34'" in w;open(Wf,'w').write(w.replace("versionName '9.34'","versionName '9.35'"))
print('M9i patch ok',len(c),'bino',st['bld'],'tashlangan',st['road'],'kafe',len(d['cafe']['list']))
