"""M10 4-qadam (9.40): shamol mashinani yon tomonga suradi, NPC nutqi (qurilmada o'zbekcha ovoz bo'lsa), zal va emlash narxi manbalar bo'yicha.
9.39 ustiga ishlatiladi. Ishlatish: python3 tools/m10/m10d_patch.py <repo papkasi>"""
import sys,os,json
root=sys.argv[1]
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function windTick' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
rep('function puddleScan(){','''/* shamol: tez ketayotgan mashinani yon tomonga (sharq-g'arb o'qi bo'ylab) sekin suradi; devorga kiritmaydi */
function windTick(dt){
  if(walk||!isReal()||Math.abs(u)<WX.windPush[0]||Math.abs(wxWind)<1)return 0;
  const d=wxWind*WX.windPush[1]*dt;if(rtSolid(car.x+d,car.y))return 0;car.x+=d;return d;
}
/* nutq: qurilmada o'zbekcha ovoz (Web Speech) bo'lsa matn o'qiladi, bo'lmasa qisqa tovushlar qoladi */
function talkSpeak(t){
  try{const S=window.speechSynthesis;if(!S||typeof SpeechSynthesisUtterance!=="function")return false;
    const v=S.getVoices().find(v=>/^uz/i.test(v.lang));if(!v)return false;
    S.cancel();const m=new SpeechSynthesisUtterance(t);m.voice=v;m.lang=v.lang;S.speak(m);return true}catch(e){return false}
}
function puddleScan(){''')
rep('function talkVoice(n){const b=','function talkVoice(n,t){if(talkSpeak(t))return;const b=')
rep('say=t=>{list.append(el("p","– "+t));talkVoice(n)};','say=t=>{list.append(el("p","– "+t));talkVoice(n,t)};')
rep('heatTick(dt);puddleTick(dt)}','heatTick(dt);puddleTick(dt);windTick(dt)}')
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
d['life']['gym']['price']=100000   # uznews.uz: bir martalik mashg'ulot 100 000 so'm (premium klubda 200 000)
d['life']['pet']['vax']=150000     # Liga Vet: itga kompleks emlash 100 000 dan + Star Vet: veterinar chaqiruvi 50 000
d['weather']['windPush']=[8,0.012]
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
Wf=os.path.join(root,'.github','workflows','apk.yml');w=open(Wf).read();assert "versionName '9.39'" in w;open(Wf,'w').write(w.replace("versionName '9.39'","versionName '9.40'"))
print('M10d patch ok',len(c))
# Eslatma: bu fayl 2000 belgidan uzun bo'lishi kerak (havola bilan yuklanadi).
