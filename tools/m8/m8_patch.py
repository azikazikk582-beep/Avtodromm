#!/usr/bin/env python3
"""M8 2-qism: metro ichki ko'rinishi (vestibyul, turniket, platforma, tunnel, poyezd, yo'lovchilar).
Ishlatish: m8_patch.py <repo papkasi>   (tools/m8/ ichidagi metro_inside.js va metro_sheet.js kerak)"""
import json,re,sys,os
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'const MI={' not in c,'allaqachon qo\'llangan'
inside=open(os.path.join(here,'metro_inside.js'),encoding='utf-8').read()
sheet=open(os.path.join(here,'metro_sheet.js'),encoding='utf-8').read()
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:60],c.count(old))
    c=c.replace(old,new)
# 1) yetishmayotgan harflar (bekat nomlari va "M" belgisi uchun)
rep('V:"101101101101010"};','V:"101101101101010",C:"011100100100011",H:"101101111101101",L:"100100100100111",M:"101111111101101",P:"110101110100100",T:"111010010010010",U:"101101101101111",X:"101101010101101",Y:"101101010010010",Q:"010101101111011",J:"001001001101010",F:"111100110100100",W:"101101111111101"};')
# 2) to'qnashuv: bekat ichida o'z devorlari
rep('function solid(x,y){\n','var METIN=null;   /* metro bekati ichida: {k: bekat raqami} */\nfunction solid(x,y){\n  if(METIN&&walk)return miSolid(x,y);\n')
# 3) yurish qadami
rep('  const w=walk;w.t+=dt;let moved=0;\n','  const w=walk;w.t+=dt;let moved=0;\n  if(METIN)metroStep(dt);\n')
# 4) o'yinchi ko'rinishi: bekat ichida metroPaint chizadi
rep('function paintWalker(o){\n  if(!walk||walk.phase==="bus"||walk.phase==="metro")return;','function paintWalker(o,force){\n  if(!walk||walk.phase==="bus"||walk.phase==="metro"||(METIN&&!force))return;')
# 5) kamera: poyezd ichida
rep('function walkView(dt){\n','function walkView(dt){\n  if(METIN&&MET.ride&&MET.ride.phase==="ride")return miRideView();\n')
# 6) harakat tugmalari
rep('    if(h||s)list.push(["biz",s?"Do‘konga kirish":"Uyga kirish"]);\n  }\n','    if(h||s)list.push(["biz",s?"Do‘konga kirish":"Uyga kirish"]);\n    for(const a of metActs())list.push(a);\n  }\n')
rep('''  else if(k==="biz"){stick={x:0,y:0};bizSheet()}\n''','''  else if(k==="biz"){stick={x:0,y:0};bizSheet()}\n  else if(k.startsWith("m-"))metAct(k);\n''')
# 7) chizish
old='''    if(x_.length){gl.bindBuffer(gl.ARRAY_BUFFER,dyn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(x_),gl.DYNAMIC_DRAW);paint({b:dyn,n:x_.length/10},I)}}\n  drawSky('''
rep(old,old.replace('  drawSky(','  metroPaint(S);\n  drawSky('))
# 8) piyoda rejimi tugasa
rep('function endWalk(){walk=null;','function endWalk(){METIN=null;MET.ride=null;MET.hold=null;MET.ticket=false;$("app").classList.remove("metro");walk=null;')
# 9) Metro oynasi va poyezdga chiqish: yangi oqim
a=c.index('function metroSheet(){');b=c.index('function metExit(st){')
c=c[:a]+sheet+c[b:]
# 10) yangi kod
a=c.index('function metExit(st){');b=c.index('\n}\n',a)+3
c=c[:b]+inside+c[b:]
# 10b) yer ostida qor, yomg'ir, tuman va ko'cha nomi ko'rinmaydi
rep('#app.walking #outBtn{display:none}','#app.walking #outBtn{display:none}\n#app.metro #rain,#app.metro #fall,#app.metro #fogv,#app.metro #place{display:none!important}')
# 11) sozlamalar data/game.json da
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
d['metro'].update({'paxMin':3,'paxMax':9,'paxEvery':8})
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
# 12) versiya va sinov ilgaklari
W=os.path.join(root,'.github','workflows','apk.yml');w=open(W).read();assert "versionName '9.25'" in w;open(W,'w').write(w.replace("versionName '9.25'","versionName '9.26'"))
K=os.path.join(root,'tests','headless','mkc.py');k=open(K).read()
assert 'metf:()=>({metroSheet,metBoard,metrNear,metEta,metNow})' in k
k=k.replace('metf:()=>({metroSheet,metBoard,metrNear,metEta,metNow})','metf:()=>({metroSheet,metBoard,metrNear,metEta,metNow}),mi:()=>({MI,metEnter,metPay,metLeave,metActs,metAct,metTrain,metDoorDir,miSolid,solid,inside:()=>METIN,act})')
open(K,'w').write(k)
print('M8 patch ok',len(c))
