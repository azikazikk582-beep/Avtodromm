"""M10 3-qadam (9.39): sport zalining ichki ko'rinishi, penaltining 3D ko'rinishi, yuradigan odamlar va ovoz, shamol, ko'lmaklar,
yetib bo'lmaydigan joylarga kirish nuqtasi, futbol va ozuqa narxi e'lonlar bo'yicha.
9.38 ustiga ishlatiladi. Ishlatish: python3 tools/m10/m10c_patch.py <repo papkasi>   (tools/m10/life2.js kerak)"""
import sys,os,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function gyHall' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
m='/* ---- moving things: lights, people, targets ---- */\n';assert c.count(m)==1
c=c.replace(m,open(os.path.join(here,'life2.js'),encoding='utf-8').read()+m)
# sport zali: kafe zali mexanizmi (CFIN) ichida, o'z ko'rinishi bilan
rep('  paint(CF.hall,tr(CF.ox,0,CF.oy));\n  const x_=[];paintWalker(x_,true);','  paint(CFIN.gym?(GY.hall||(GY.hall=gyHall())):CF.hall,tr(CF.ox,0,CF.oy));\n  const x_=[];paintWalker(x_,true);')
rep('function cafeActs(){\n  if(!walk||walk.phase!=="walk")return[];\n','function cafeActs(){\n  if(!walk||walk.phase!=="walk")return[];\n  if(CFIN&&CFIN.gym)return gymActs();\n')
rep('  else if(k==="l-gym")gymSheet(p);\n','  else if(k==="l-gym"){if(p)gymEnter(p)}\n  else if(k==="l-train")gymSheet({n:CFIN?CFIN.n:"Sport zali"});\n')
# yetib bo'lmaydigan joy: eng yaqin bo'sh nuqta kirish joyi bo'ladi
rep('    for(const c of L)if(free(c[1],c[2],0,LIFE.door-2))LF.places.push({t,n:c[0],x:c[1],y:c[2]});\n',
    '    for(const c of L){if(free(c[1],c[2],0,LIFE.door-2))LF.places.push({t,n:c[0],x:c[1],y:c[2]});\n      else{const s=free(c[1],c[2],LIFE.door-2,LIFE.far);if(s)LF.places.push({t,n:c[0],x:s[0],y:s[1],moved:1})}}\n')
# penalti ko'rinishi
rep('saveWallet();LF.ball={k:0,g:0,log:[],done:false,win:false};','saveWallet();LF.ball={k:0,g:0,log:[],done:false,win:false};LF.ballAt=lifePlace();')
rep('btn(row,n,()=>{ballKick(i);ballSheet(p)},"buy")','btn(row,n,()=>ballShoot(i,p),"buy")')
rep('      cube(o,p.x-.11,0,p.y-.11,p.x+.11,.22,p.y+.11,w)}','      if((LF.shot&&LF.shot.p===p)||(LF.ball&&!LF.ball.done&&LF.ballAt===p))ballDraw(o,p);else cube(o,p.x-.11,0,p.y-.11,p.x+.11,.22,p.y+.11,w)}')
# odamlar yuradi va ovoz chiqaradi
rep('function lifeMan(o,x,z,c,ph){\n  const b=Math.sin(performance.now()/700+ph)*.015,dk=rgb("#27303f");\n  cube(o,x-.13,0,z-.1,x-.01,.82,z+.1,dk);cube(o,x+.01,0,z-.1,x+.13,.82,z+.1,dk);',
    'function lifeMan(o,x,z,c,ph,mv){\n  const b=Math.sin(performance.now()/700+ph)*.015,dk=rgb("#27303f"),sw=mv?Math.sin(performance.now()/130+ph)*.13:0;\n  cube(o,x-.13,0,z-.1+sw,x-.01,.82,z+.1+sw,dk);cube(o,x+.01,0,z-.1-sw,x+.13,.82,z+.1-sw,dk);')
rep('  const me=lifeMe(),R=LIFE.talk.see;\n','  const me=lifeMe(),R=LIFE.talk.see,now_=performance.now(),dt=state==="play"?Math.min(.1,(now_-(LF.last||now_))/1000):0;LF.last=now_;\n')
rep('if(Math.abs(n.x-me[0])<R&&Math.abs(n.y-me[1])<R)lifeMan(o,n.x,n.y,LIFE.talk.roles[n.role].c,i)}','if(Math.abs(n.x-me[0])<R&&Math.abs(n.y-me[1])<R){npcStep(n,dt);lifeMan(o,n.x,n.y,LIFE.talk.roles[n.role].c,i,n.mv)}}')
rep('say=t=>list.append(el("p","– "+t));','say=t=>{list.append(el("p","– "+t));talkVoice(n)};')
rep('  const q=life.pet;\n  if(q){\n    if(q.out&&LF.dog&&walk)','  puddleDraw(o);\n  const q=life.pet;\n  if(q){\n    if(q.out&&LF.dog&&walk)')
# shamol va ko'lmak
rep('EventBus.emit("weather",now);return now;','wxWind=Math.round((Math.random()*2-1)*WX.wind[now]*10)/10;EventBus.emit("weather",now);return now;')
rep('clear:"ochiq havo"})[wxState()];','clear:"ochiq havo"})[wxState()]+(Math.abs(wxWind)>=1?" · shamol "+Math.round(Math.abs(wxWind))+" m/s":"");')
rep('f[0]+=(Math.sin(t*1.4+f[3])*.035+','f[0]+=(wxWind*.02+Math.sin(t*1.4+f[3])*.035+')
rep('rg.lineTo(d[0]*W-3,','rg.lineTo(d[0]*W-3-wxWind*2,')
rep('function weatherTick(dt){\n  if(season()!==3&&snowOn)snowOn=false;\n','function weatherTick(dt){\n  if(season()!==3&&snowOn)snowOn=false;\n  wxWet=Math.max(0,Math.min(1,wxWet+(sky==="rain"&&season()!==3?dt/WX.wet[0]:-dt/WX.wet[1])));\n')
rep('heatTick(dt)}','heatTick(dt);puddleTick(dt)}')
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
L=d['life'];L['far']=45;L['talk']['roam']=3;L['ball']['anim']=1.5
L['ball']['price']=16000      # OLX: maydon 110 000–210 000 so'm/soat, o'rtacha 160 000, 10 o'yinchiga bo'linadi
L['pet']['pack']=[49900,14]   # Uzum: Club 4 Paws quruq ozuqa 900 g – 49 900 so'm; mushukka taxminan 2 hafta
W=d['weather'];W['wind']={"clear":4,"rain":9,"fog":1,"snow":7};W['wet']=[40,150];W['puddle']={"share":35,"min":0.15,"speed":6,"slow":0.96,"dirt":0.02}
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
Wf=os.path.join(root,'.github','workflows','apk.yml');w=open(Wf).read();assert "versionName '9.38'" in w;open(Wf,'w').write(w.replace("versionName '9.38'","versionName '9.39'"))
print('M10c patch ok',len(c))
