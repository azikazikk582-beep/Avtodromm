"""M11 3-qadam (9.43): umumiy shahar — mashinalar va avtobuslarni mezbon boshqaradi va uzatadi, NPC odamlar umumiy vaqt bo'yicha yuradi;
poyga marrasi yo'l ustida (joy oynasi ochilmaydi). Protokol versiyasi 3. 9.42 ustiga ishlatiladi.
Ishlatish: python3 tools/m11/m11c_patch.py <repo papkasi>   (tools/m11/mp3.js kerak)"""
import sys,os,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function mpNetTraffic' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
# eski tasodifiy npcStep olib tashlanadi (yangisi mp3.js da)
a=c.index('/* odamlar o\'z joyi atrofida yuradi; o\'yinchi yaqinlashsa to\'xtaydi */\nfunction npcStep(n,dt){');b=c.index('function talkVoice(n,t){');c=c[:a]+c[b:]
m='/* ---- moving things: lights, people, targets ---- */\n';assert c.count(m)==1
c=c.replace(m,open(os.path.join(here,'mp3.js'),encoding='utf-8').read()+m)
# mashinalar: mezbon har o'yinchi atrofida paydo qiladi, boshqa o'yinchilarga yo'l beradi; mehmon mezbonnikini ko'rsatadi
rep('function rtSpawnOne(o,minD){\n  const me=pt(car,1.3,0);','function rtSpawnOne(o,minD,at){\n  const me=at||pt(car,1.3,0);')
rep('    if(Math.hypot(o.x-me[0],o.y-me[1])<minD*.8)continue;\n','    if(Math.hypot(o.x-me[0],o.y-me[1])<minD*.8||mpNearAny(o.x,o.y,minD*.8))continue;\n')
rep('if(!o.e||Math.hypot(o.x-me[0],o.y-me[1])>230){rtSpawnOne(o,100);continue}','if(!o.e||mpFar(o,me)){rtSpawnOne(o,100,mpSpawnAt());continue}')
rep('if(ah>-1&&ah<11&&sd<2.4)want=Math.min(want,Math.max(0,(ah-4)*.9));\n    if(walk){const wa=','if(ah>-1&&ah<11&&sd<2.4)want=Math.min(want,Math.max(0,(ah-4)*.9));\n    want=mpYield(front,dx,dy,want);\n    if(walk){const wa=')
old='function rtStep(dt){\n  if(!walk)townT+=dt;const me=pt(car,1.3,0);if(walk||lift)dt=1/60;\n'
rep(old,old+'  if(mpNetTraffic(dt)){busStep(dt);if(walk||lift)return;townRules(dt);townFuel(dt);townStops(dt);if(state==="play")taxiStep(dt);return}\n')
rep('  mpRaceTick();\n','  mpRaceTick();mpTrafficHost();\n')
rep('  else if(m.t==="bye")mpDrop(rid);\n','  else if(m.t==="tr"||m.t==="bs"){if(MP.conns.has(rid))mpTrafficData(m)}\n  else if(m.t==="bye")mpDrop(rid);\n')
# poyga marrasi: yo'l ustida, har qanday joydan (do'kon, shoxobcha) kamida 30 m narida
a=c.index('function mpRaceStart(){');b=c.index('function mpRaceOn(m){')
c=c[:a]+'''function mpRaceStart(){
  if(!MP.conns.size){toast("Poyga uchun avval do‘stingiz bilan ulaning",3);return false}
  if(MP.race&&!MP.race.done){toast("Poyga davom etyapti",3);return false}
  rtInit();const me=lifeMe();let p=null;
  for(let k=0;k<30&&!p;k++){const q=rtSidewalk(me[0],me[1],MPC.race[0],MPC.race[1]);
    if(q.px!==undefined&&!RT.pois.some(z=>Math.hypot(z.x-q.px,z.y-q.py)<MPC.raceClear)&&!rtSolid(q.px,q.py))p=q}
  if(!p){toast("Yaqin atrofda marra topilmadi",3);return false}
  const ne=nearEdge(p.px,p.py,6),m={t:"race",k:MP.id+Date.now().toString(36),x:mpR(p.px),y:mpR(p.py),n:(ne&&ne.e.name)||"Marra",by:mpName(me_.name)};
  mpAll(m);mpRaceOn(m);return true;
}
'''+c[b:]
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
d['mp'].update({"v":3,"prefix":"tdrv3-","perGuest":8,"maxCars":40,"trEvery":2,"trWait":2,"busEvery":1,"busSnap":3,"raceClear":30})
d['life']['talk']['cycle']=14
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
Wf=os.path.join(root,'.github','workflows','apk.yml');w=open(Wf).read();assert "versionName '9.42'" in w;open(Wf,'w').write(w.replace("versionName '9.42'","versionName '9.43'"))
print('M11c patch ok',len(c))
