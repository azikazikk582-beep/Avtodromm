"""M9 3-qadam (9.29): bank kamchiliklari va oldindan ko'rilgan xatolar. 9.28 ustiga ishlatiladi.
Ishlatish: python3 tools/m9/m9c_patch.py <repo papkasi>   (tools/m9/bank.js kerak)
1. Bank blokini yangi tools/m9/bank.js bilan almashtiradi: mashina garovi, ichki zal, minora alohida mesh.
2. Shader: fogCap uniform (tuman chegarasi), viewProj ga far parametri — minora uzoqdan xira siluet bo'lib ko'rinadi.
3. Garovdagi mashinani sotib bo'lmaydi (bozor va garaj).
4. Yangi OSM binolarida (belgi 2) 2-qavatdan yuqori derazalar bitta tasma bo'lib chiziladi (uchburchaklar kamayadi).
5. Joy nomi xabarlari orasida kamida 15 soniya (188 ta nom ketma-ket chiqib ketmasligi uchun).
6. data/game.json -> bank.ltv, farAt, farMax, fogCap. Versiya 9.29, test ilgagi."""
import sys,os,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function bankSeize' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
bank=open(os.path.join(here,'bank.js'),encoding='utf-8').read()
a=c.index('/* ---- M9: bank');b=c.index('\n}\n',c.index('function nbuBuild(o,b){',a))+3
c=c[:a]+bank+c[b:]
# ichki zal holati va to'qnashuv
rep('var METIN=null;','var BKIN=false;   /* bank zali ichida */\nvar METIN=null;')
rep('  if(METIN&&walk)return miSolid(x,y);','  if(BKIN&&walk)return bkSolid(x,y);\n  if(METIN&&walk)return miSolid(x,y);')
rep('function endWalk(){METIN=null;','function endWalk(){BKIN=false;METIN=null;')
rep('walk.phase==="metro"||(METIN&&!force))return;','walk.phase==="metro"||((METIN||BKIN)&&!force))return;')
rep('    if(nbuNear())list.push(["bank","Bankka kirish"]);\n','    for(const a of bankActs())list.push(a);\n')
rep('  else if(k==="bank"){stick={x:0,y:0};bankSheet(true)}\n','  else if(k==="bank"||k.startsWith("b-"))bankAct(k);\n')
rep('  metroPaint(S);\n','  nbuPaint(e,t,vf,W/H,S);\n  metroPaint(S);bankPaint(S);\n')
# minora shahar bo'laklaridan chiqariladi
rep('    if(b[3]==="nbu"){nbuBuild(o,b);return}\n','    if(b[3]==="nbu")return;\n')
# shader va proyeksiya
rep('uniform float lum,shine,det,beamK,reach,season;uniform vec4 lamp;','uniform float lum,shine,det,beamK,reach,season,fogCap;uniform vec4 lamp;')
rep('float fog=clamp((d-35.)/75.,0.,1.);','float fog=min(fogCap,clamp((d-35.)/75.,0.,1.));')
rep('reach:gl.getUniformLocation(prog,"reach"),m:gl.getUniformLocation(prog,"m")};','reach:gl.getUniformLocation(prog,"reach"),fogCap:gl.getUniformLocation(prog,"fogCap"),m:gl.getUniformLocation(prog,"m")};gl.uniform1f(loc.fogCap,1);')
rep('function viewProj(e,t,fov,asp){\n  const z=norm(sub(e,t)),x=norm(cross([0,1,0],z)),y=cross(z,x),f=1/Math.tan(fov/2),n=.08,far=200;','function viewProj(e,t,fov,asp,far=200){\n  const z=norm(sub(e,t)),x=norm(cross([0,1,0],z)),y=cross(z,x),f=1/Math.tan(fov/2),n=.08;')
# garovdagi mashina sotilmaydi
rep("    if(!gar.cars[id]||Object.keys(gar.cars).length<2||!(price>0))return false;","    if(!gar.cars[id]||Object.keys(gar.cars).length<2||!(price>0)||acct.pledge===id)return false;")
rep("  const own=Object.keys(gar.cars).filter(id=>id!==gar.car);\n  list.append(el(\"p\",\"Hozirgi mashinani sotib bo‘lmaydi.","  const own=Object.keys(gar.cars).filter(id=>id!==gar.car&&id!==acct.pledge);\n  list.append(el(\"p\",\"Hozirgi va bankda garovda turgan mashinani sotib bo‘lmaydi.")
# yangi binolarda yuqori qavat derazalari bitta tasma
rep("          if(glass){q(u0,u1,y0,y0+1.7,wc)}","          if(glass||(b[4]===2&&f>=2)){q(u0,u1,y0,y0+1.7,wc)}")
# joy nomi xabarlari orasida tanaffus
rep("if(!RL.seen[b.n]&&Math.hypot(car.x-b.x,car.y-b.y)<b.r+14){RL.seen[b.n]=1;","if(!RL.seen[b.n]&&performance.now()>(RL.nt||0)&&Math.hypot(car.x-b.x,car.y-b.y)<b.r+14){RL.seen[b.n]=1;RL.nt=performance.now()+15000;")
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'));d['bank'].update({"ltv":0.6,"farAt":95,"farMax":1500,"fogCap":0.78})
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
W=os.path.join(root,'.github','workflows','apk.yml');w=open(W).read();assert "versionName '9.28'" in w;open(W,'w').write(w.replace("versionName '9.28'","versionName '9.29'"))
print('M9c patch ok',len(c))
