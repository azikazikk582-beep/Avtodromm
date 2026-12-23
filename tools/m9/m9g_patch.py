"""M9 7-qadam (9.33): xaritani g'arbga kengaytirish (OpenStreetMap, sektorlab yuklash).
9.32 ustiga ishlatiladi. Ishlatish: python3 tools/m9/m9g_patch.py <repo papkasi>
(tools/m9/west.js, tools/osm/build_west.py, tools/osm/build_buildings.py, tools/osm/west_osm.json kerak)"""
import sys,os,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,os.path.join(root,'tools','osm'))
from build_west import build
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'const WEST=' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
W,st=build(root)
west=open(os.path.join(here,'west.js'),encoding='utf-8').read()
# WEST ma'lumoti REAL qatoridan keyin
a=c.index('const REAL=');b=c.index('\n',a)+1
c=c[:b]+'const WEST='+json.dumps(W,ensure_ascii=False,separators=(',',':'))+';\n'+c[b:]
# west.js bloki rtInit dan oldin
rep('function rtInit(){\n',west+'function rtInit(){\n')
rep('rtPois();rtSights();rtLamps();rtProps();busInit();metroInit();\n}','rtPois();rtSights();rtLamps();rtProps();busInit();metroInit();westInit();\n}')
# bino meshi alohida funksiya: sektor quruvchi ham ishlatadi
rep('  REAL.bld.forEach((b,bi)=>{\n    if(b[3]==="nbu")return;','  RL.bldOne=(o,b,bi)=>{\n    if(b[3]==="nbu")return;')
rep("cube(o,bx-1.2,h,by-1,bx+1.2,h+1.3,by+1,rgb('#8f8b84'))}\n  });\n","cube(o,bx-1.2,h,by-1,bx+1.2,h+1.3,by+1,rgb('#8f8b84'))}\n  };\n  REAL.bld.forEach((b,bi)=>RL.bldOne(o,b,bi));\n")
# yer va chegara
rep('poly(o,[[-2500,GY,-2500],[REAL.w*.1+2500,GY,-2500],[REAL.w*.1+2500,GY,REAL.h*.1+2500],[-2500,GY,REAL.h*.1+2500]],rgb("#6c7d58"));',
    'poly(o,[[WEST.x0-2500,GY,-2500],[REAL.w*.1+2500,GY,-2500],[REAL.w*.1+2500,GY,WEST.y1+2500],[WEST.x0-2500,GY,WEST.y1+2500]],rgb("#6c7d58"));')
rep('if(c.x<2||c.y<2||c.x>L.w-2||c.y>L.h-2)return "Xarita chegarasi";','if((c.x<2||c.y<2||c.x>L.w-2||c.y>L.h-2)&&!westIn(c.x,c.y))return "Xarita chegarasi";')
# chizish
rep('  nbuPaint(e,t,vf,W/H,S);\n','  westPaint(e);\n  nbuPaint(e,t,vf,W/H,S);\n')
# xarita oynalari
rep('span=wide?2100:650,k=Math.min(W,H)/span,cx=wide?REAL.w*.05:car.x,cy=wide?REAL.h*.05:car.y;','span=wide?Math.max(REAL.w*.1-WEST.x0,WEST.y1)+150:650,k=Math.min(W,H)/span,cx=wide?(REAL.w*.1+WEST.x0)/2:car.x,cy=wide?WEST.y1/2:car.y;')
rep('k=Math.min(520/(REAL.w*.1),540/(REAL.h*.1));\n  x.fillStyle="#5b6c4b";x.fillRect(0,0,520,540);x.save();x.scale(k,k);','k=Math.min(520/(REAL.w*.1-WEST.x0),540/WEST.y1);\n  x.fillStyle="#5b6c4b";x.fillRect(0,0,520,540);x.save();x.scale(k,k);x.translate(-WEST.x0,0);')
open(P,'w',encoding='utf-8').write(c)
Wf=os.path.join(root,'.github','workflows','apk.yml');w=open(Wf).read();assert "versionName '9.32'" in w;open(Wf,'w').write(w.replace("versionName '9.32'","versionName '9.33'"))
print('M9g patch ok',len(c),json.dumps(st))
