"""M12 1-qadam (9.45): saqlash chidamliligi (Store.read shakl tekshiruvi), g'arbiy xarita alohida faylga (west.js) chiqarildi,
onlayn: yo'lovchini band qilish, mezbon almashinuvi, bekat kutuvchilari ko'rinishi, to'xtab turgan do'st mashinasi bilan to'qnashuv. Protokol 5.
9.44 ustiga ishlatiladi. Ishlatish: python3 tools/m12/m12a_patch.py <repo papkasi>   (tools/m11/mp5.js kerak)"""
import sys,os,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function mpMigrate' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
# 1) g'arbiy xarita alohida fayl: index.html kichrayadi (GitHub'ga yuklash chegarasidan uzoqlashadi)
a=c.index('const WEST=');b=c.index('\n',a)+1;west=c[a:b];c=c[:a]+c[b:]
assert west.startswith('const WEST={') and west.rstrip().endswith('};')
open(os.path.join(root,'west.js'),'w',encoding='utf-8').write("/* Toshkent g'arbiy hududi: yo'llar va binolar. Manba: OpenStreetMap contributors, ODbL 1.0. tools/osm/build_west.py yaratadi */\nvar WEST="+west[len('const WEST='):])
assert c.count('<script>')==2
c=c.replace('<script>','<script src="west.js"></script>\n<script>if(!window.WEST){window.WEST={x0:0,y0:0,x1:0,y1:0,sec:150,roads:[],bld:[]};window.WEST_MISSING=1}</script>\n<script>',1)
# 2) saqlash: o'qilgan qiymat kutilgan shaklda bo'lmasa (null, boshqa tur, cheksiz son) zaxira nusxa yoki boshlang'ich qiymat olinadi
rep('''    const a=Store.raw(k);
    if(a==null)return JSON.parse(def);
    try{return JSON.parse(a)}catch(e){}
    const b=Store.raw(k+".bak");
    if(b!=null){try{const v=JSON.parse(b);Store.restored.push(k);return v}catch(e){}}
    Store.failed++;return JSON.parse(def);
  },''','''    const a=Store.raw(k),d=JSON.parse(def);
    if(a==null)return d;
    try{const v=JSON.parse(a);if(Store.fit(v,d))return v}catch(e){}
    const b=Store.raw(k+".bak");
    if(b!=null){try{const v=JSON.parse(b);if(Store.fit(v,d)){Store.restored.push(k);return v}}catch(e){}}
    Store.failed++;return d;
  },
  /* shakl tekshiruvi: tur boshlang'ich qiymat turi bilan bir xil, sonlar chekli; obyektda faqat boshlang'ich qiymatda bor kalitlar tekshiriladi */
  fit(v,d){
    if(typeof v==="number"&&!Number.isFinite(v))return false;
    if(d===null||d===undefined)return true;
    if(v===null||typeof v!==typeof d||Array.isArray(v)!==Array.isArray(d))return false;
    if(typeof d==="object"&&!Array.isArray(d))for(const k in d)if(k in v&&!Store.fit(v[k],d[k]))return false;
    return true;
  },''')
# 3) onlayn tuzatishlar
m='/* ---- moving things: lights, people, targets ---- */\n';assert c.count(m)==1
c=c.replace(m,open(os.path.join(root,'tools','m11','mp5.js'),encoding='utf-8').read()+m)
rep('st.w.forEach((p,k)=>{const x=p.x,z=','st.w.forEach((p0,k)=>{const p=mpLook(st,k),x=p.x,z=')
rep('else{MP.others.clear();toast("Mezbon bilan aloqa uzildi",4)}','else{const ids=[...MP.others.keys()].filter(i=>i!==rid);MP.others.clear();if(ids.length&&MP.peer)mpMigrate(ids);else toast("Mezbon bilan aloqa uzildi",4)}')
rep('if(!o.lv||o.sx===undefined||o.w)continue;','if(!o.lv||o.sx===undefined)continue;')
rep('fares.find(f=>!f.app&&!f.seen&&Math.hypot(f.x-me[0],f.y-me[1])<9)','fares.find(f=>!f.app&&!f.seen&&!f.busy&&Math.hypot(f.x-me[0],f.y-me[1])<9)')
rep('  else if(m.t==="bw")mpBusWait(m.w);\n','  else if(m.t==="bw")mpBusWait(m.w);\n  else if(m.t==="fc")mpFareClaim(rid,m);\n')
rep('["pg","po","fa","fx","bw"].includes(m.t)','["pg","po","fa","fx","bw","fc"].includes(m.t)')
rep('  MPF.prev=cur;\n','  MPF.prev=cur;mpClaimTick();\n')
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
d['mp'].update({"v":5,"prefix":"tdrv5-","busyMax":60,"migrate":4})
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
Wf=os.path.join(root,'.github','workflows','apk.yml');w=open(Wf).read();assert "versionName '9.44'" in w
t='          cp index.html app/src/main/assets/index.html\n';assert w.count(t)==1
open(Wf,'w').write(w.replace("versionName '9.44'","versionName '9.45'").replace(t,t+'          cp west.js app/src/main/assets/west.js\n'))
print('M12a patch ok',len(c),'west.js',len(west))
