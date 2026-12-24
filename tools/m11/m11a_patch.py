"""M11 1-qadam (9.41): do'stlar bilan onlayn o'yin — o'yinchi ID si, ID bo'yicha ulanish (WebRTC, PeerJS), umumiy xaritada bir-birini ko'rish,
mezbonning vaqti va ob-havosi, do'stga pul yuborish. 9.40 ustiga ishlatiladi.
Ishlatish: python3 tools/m11/m11a_patch.py <repo papkasi>   (tools/m11/mp.js va tools/m11/peerjs.min.js kerak: PeerJS 1.5.5, MIT, npm 'peerjs' dist/peerjs.min.js)"""
import sys,os,json,hashlib
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function mpOn' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
lib=open(os.path.join(here,'peerjs.min.js'),encoding='utf-8').read()
assert hashlib.sha256(lib.encode()).hexdigest()=='7604d8c31bec4f134b0d15c2d80b1d095ea18af005354f439f14291fcd7b4168','peerjs.min.js boshqa versiya'
assert '</script' not in lib and c.count('<script>')==1
lib=lib.replace('//# sourceMappingURL=peerjs.min.js.map','').rstrip()
c=c.replace('<script>','<script>/* PeerJS 1.5.5, MIT litsenziya, https://github.com/peers/peerjs */\n'+lib+'\n</script>\n<script>')
m='/* ---- moving things: lights, people, targets ---- */\n';assert c.count(m)==1
c=c.replace(m,open(os.path.join(here,'mp.js'),encoding='utf-8').read()+m)
rep('for(const f of[0,WB])for(const z of[-w.z,w.z])paint(w.m,mul(m,tr(f,w.y,z)),.25)}\n  }\n','for(const f of[0,WB])for(const z of[-w.z,w.z])paint(w.m,mul(m,tr(f,w.y,z)),.25)}\n  }\n  mpCars();\n')
rep('busDraw(o);lifeDraw(o);','busDraw(o);lifeDraw(o);mpFrame(o);')
rep('["life","Hayotim",lifeSheet],','["life","Hayotim",lifeSheet],["mp","Onlayn",mpSheet],')
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
d['mp']={"v":1,"prefix":"tdrv1-","max":4,"hz":10,"timeout":8,"retry":3,"world":5,"payMax":10000000,"payWait":8,"gifts":[10000,100000],"server":None}
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
M=os.path.join(root,'AndroidManifest.xml');x=open(M).read();t='    <uses-permission android:name="android.permission.VIBRATE" />\n';assert x.count(t)==1 and 'INTERNET' not in x
open(M,'w').write(x.replace(t,t+'    <uses-permission android:name="android.permission.INTERNET" />\n'))
Wf=os.path.join(root,'.github','workflows','apk.yml');w=open(Wf).read();assert "versionName '9.40'" in w;open(Wf,'w').write(w.replace("versionName '9.40'","versionName '9.41'"))
print('M11a patch ok',len(c))
