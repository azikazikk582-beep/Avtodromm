"""M9 6-qadam (9.32): kafe va restoranga piyoda kirish, e'lonlar bo'yicha tekshirilgan narxlar.
9.31 ustiga ishlatiladi. Ishlatish: python3 tools/m9/m9f_patch.py <repo papkasi>   (tools/m9/cafe.js va tools/osm/toshkent_osm.json kerak)"""
import sys,os,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function cafeEnter' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
cafe=open(os.path.join(here,'cafe.js'),encoding='utf-8').read()
# kafe bloki ehtiyojlar blokidan keyin
m='try{localStorage.setItem("td-eco","2")}catch(e){}}})();\n';assert c.count(m)==1;i=c.index(m)+len(m);c=c[:i]+cafe+c[i:]
rep('var BKIN=false;   /* bank zali ichida */\n','var BKIN=false;   /* bank zali ichida */\nvar CFIN=null;   /* kafe ichida: {n: nomi} */\n')
rep('  if(BKIN&&walk)return bkSolid(x,y);\n','  if(BKIN&&walk)return bkSolid(x,y);\n  if(CFIN&&walk)return cfSolid(x,y);\n')
rep('function endWalk(){BKIN=false;','function endWalk(){BKIN=false;CFIN=null;')
rep('((METIN||BKIN)&&!force))return;','((METIN||BKIN||CFIN)&&!force))return;')
rep('walk&&!BKIN&&Math.hypot(q.x-walk.x','walk&&!BKIN&&!CFIN&&Math.hypot(q.x-walk.x')
rep('if(!q||!gl||METIN||BKIN)return;','if(!q||!gl||METIN||BKIN||CFIN)return;')
rep('if(!walk||BKIN||METIN||walk.phase!=="walk")return false;','if(!walk||BKIN||METIN||CFIN||walk.phase!=="walk")return false;')
rep('    for(const a of needActs())list.push(a);\n','    for(const a of needActs())list.push(a);\n    for(const a of cafeActs())list.push(a);\n')
rep('  else if(k.startsWith("n-"))needAct(k);\n','  else if(k.startsWith("n-"))needAct(k);\n  else if(k==="cafe"||k.startsWith("c-"))cafeAct(k);\n')
rep('metroPaint(S);bankPaint(S);','metroPaint(S);bankPaint(S);cafePaint(S);')
rep('Ovqat: do‘kon yoki nonvoyxonaga mashinada to‘xtang, yoki uyingiz eshigi oldida “Uyda ovqatlanish”.','Ovqat: piyoda kafe yoki restoranga kiring, do‘kon yoki nonvoyxonaga mashinada to‘xtang, yoki uyingiz eshigi oldida “Uyda ovqatlanish”.')
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
# OpenStreetMap'dagi nomli kafe, restoran va tez ovqat joylari (xarita ichidagilari), metrda
osm=json.load(open(os.path.join(root,'tools','osm','toshkent_osm.json'),encoding='utf-8'))
lst=[]
for tags,lat,lon in osm['pois']:
    if tags.get('amenity') in('cafe','restaurant','fast_food') and tags.get('name'):
        x=(836152.5009457585*lon-57918904.91965459)/10;y=(-1105738.6661248547*lat+45690473.46449899)/10
        if 30<x<1913 and 30<y<1997:lst.append([tags['name'][:40],round(x,1),round(y,1)])
lst.sort(key=lambda q:(q[1],q[2],q[0]))
d['cafe']={"door":20,"menu":[["Non va choy",10000,0.3,10],["Osh (1 porsiya)",30000,0.6,20],["Tushlik (kafe)",60000,1,30],["Restoran: 3 xil taom",200000,1,60,0.1]],"list":lst}
pr=d['prices']
pr['service'].update({"oil":650000,"wash":60000})
pr['tuning'].update({"rim":2300000,"tint":3520000,"spoiler":1200000,"brakes":1400000,"low":2400000})
pr['look']={"shirt":120000,"cap":40000,"glasses":60000,"watch":150000}
pr['shops']['s1'][0]=65000000;pr['shops']['s2'][0]=140000000
pr['homes']['h3']=9169000000;pr['rent']['h3']=520000
d['needs']['hotel']=300000;d['needs']['homeMeal'][1]=17000
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
W=os.path.join(root,'.github','workflows','apk.yml');w=open(W).read();assert "versionName '9.31'" in w;open(W,'w').write(w.replace("versionName '9.31'","versionName '9.32'"))
print('M9f patch ok',len(c),'kafe:',len(lst))
