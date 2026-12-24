"""M11 4-qadam (9.44): kechikishni o'lchash va qoplash, mezbon mashinalari mehmon mashinasi oldida to'xtaydi,
umumiy yo'lovchilar va bekat kutuvchilari, odam har qanday o'yinchi yonida to'xtaydi. Protokol versiyasi 4.
9.43 ustiga ishlatiladi. Ishlatish: python3 tools/m11/m11d_patch.py <repo papkasi>   (tools/m11/mp4.js kerak)"""
import sys,os,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function mpShareTick' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
m='/* ---- moving things: lights, people, targets ---- */\n';assert c.count(m)==1
c=c.replace(m,open(os.path.join(here,'mp4.js'),encoding='utf-8').read()+m)
rep('if(edges(o).some(s=>segHitsCar(car,s))){o.s=keep.s;','if(edges(o).some(s=>segHitsCar(car,s))||mpBlocks(o)){o.s=keep.s;')
rep('function busWaiters(dt){\n','function busWaiters(dt){\n  if(MPT.on)return;\n')
rep('  if(walk&&Math.hypot(n.x-walk.x,n.y-walk.y)<LIFE.talk.reach+1.2)return;\n  const T=LIFE.talk.cycle','  if(walk&&Math.hypot(n.x-walk.x,n.y-walk.y)<LIFE.talk.reach+1.2)return;\n  if(mpWalkerNear(n.x,n.y,LIFE.talk.reach+1.2))return;\n  const T=LIFE.talk.cycle')
rep('const ex=Math.cos(q[2])*q[3]*.1,ey=Math.sin(q[2])*q[3]*.1;','const ld=mpLead(MPT.t),ex=Math.cos(q[2])*q[3]*ld,ey=Math.sin(q[2])*q[3]*ld;')
rep('const k=Math.min(1,dt*9);o.sx+=(o.x-o.sx)*k;o.sy+=(o.y-o.sy)*k;','const k=Math.min(1,dt*9),ld=o.w?0:mpLead(o.t);o.sx+=(o.x+Math.cos(o.a)*o.u*ld-o.sx)*k;o.sy+=(o.y+Math.sin(o.a)*o.u*ld-o.sy)*k;')
rep('  else if(m.t==="bye")mpDrop(rid);\n','  else if(["pg","po","fa","fx","bw"].includes(m.t)){if(MP.conns.has(rid))mpShareData(rid,m,c)}\n  else if(m.t==="bye")mpDrop(rid);\n')
rep('  mpRaceTick();mpTrafficHost();\n','  mpRaceTick();mpTrafficHost();mpShareTick(dt);\n')
rep('  if(MP.conns.size){const r=MP.race;\n','  if(MP.conns.size){const r=MP.race;\n    row("Aloqa",MP.rtt?"Kechikish "+Math.round(MP.rtt*1000)+" ms"+(MP.rtt>.3?" (sekin: mashinalar sakrab ko‘rinishi mumkin)":""):"o‘lchanmoqda…");\n')
rep('MP.race=null;MP.peer=null;MP.status="off";MP.host=false;','MP.race=null;MP.rtt=0;MPF.prev.clear();fares=fares.filter(f=>!f.net);MP.peer=null;MP.status="off";MP.host=false;')
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
d['mp'].update({"v":4,"prefix":"tdrv4-","leadMax":0.6,"pingEvery":2,"fareEvery":5,"fareMax":12})
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
Wf=os.path.join(root,'.github','workflows','apk.yml');w=open(Wf).read();assert "versionName '9.43'" in w;open(Wf,'w').write(w.replace("versionName '9.43'","versionName '9.44'"))
print('M11d patch ok',len(c))
