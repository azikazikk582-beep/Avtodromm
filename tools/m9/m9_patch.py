#!/usr/bin/env python3
"""M9 1-qadam: bank (omonat va kredit).
Ishlatish: python3 tools/m9/m9_patch.py <repo papkasi>   (tools/m9/bank.js shu papkada bo'lishi kerak)

Nima qiladi:
1. index.html dagi eski bankSheet() o'rniga tools/m9/bank.js ni joylaydi.
2. clockTick() ga kun almashishini (00:00) ulaydi: bankDay() chaqiriladi.
3. data/game.json ga "bank" bo'limini qo'shadi va uni o'yin ichidagi GAME_DATA blokiga yozadi.
4. Versiyani 9.27 ga ko'taradi va tests/headless/mkc.py ga sinov ilgagini qo'shadi.
Skript bir marta ishlatiladi; ikkinchi marta ishga tushirilsa "allaqachon qo'llangan" deb to'xtaydi."""
import json,sys,os
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'const BANK=GAME_DATA.bank' not in c,"allaqachon qo'llangan"
bank=open(os.path.join(here,'bank.js'),encoding='utf-8').read()
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:60],c.count(old));c=c.replace(old,new)
a=c.index('function bankSheet(){');b=c.index('\n}\n',a)+3
c=c[:a]+bank+c[b:]
rep('  gmin=(gmin+dt*(20/60))%1440;\n','  {const g0=gmin;gmin=(gmin+dt*(20/60))%1440;if(gmin<g0)bankDay()}\n')
rep('#sheet button{min-height:34px;font-weight:800;margin-top:6px}','#sheet button{min-height:34px;font-weight:800;margin-top:6px}#sheet button.off{opacity:.45}')
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
d['bank']={"depRate":0.005,"depMax":50000000,"loanRate":0.012,"term":10,"loanBase":2000000,"loanPerStar":100000,"loanMax":30000000,"lateFee":0.05,"blockAfter":3,"minOp":10000}
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
W=os.path.join(root,'.github','workflows','apk.yml');w=open(W).read();assert "versionName '9.26'" in w;open(W,'w').write(w.replace("versionName '9.26'","versionName '9.27'"))
K=os.path.join(root,'tests','headless','mkc.py');k=open(K).read()
assert 'eco:()=>Economy,' in k
open(K,'w').write(k.replace('eco:()=>Economy,','eco:()=>Economy,bank:()=>({BANK,acct,bankDep,bankWd,bankLoan,bankRepay,bankDay,bankLimit,bankBlocked,bankSheet,me:()=>me_}),',1))
print('M9 bank patch ok',len(c))
