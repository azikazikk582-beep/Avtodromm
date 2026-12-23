"""M9 5-qadam (9.31): ehtiyojlar, tez yordam, uyni ijaraga berish va sotish, daromad tezligi sozlamasi, tekshirilgan narxlar.
9.30 ustiga ishlatiladi. Ishlatish: python3 tools/m9/m9e_patch.py <repo papkasi>   (tools/m9/needs.js kerak)"""
import sys,os,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function needTick' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
needs=open(os.path.join(here,'needs.js'),encoding='utf-8').read()
# ehtiyojlar bloki bank blokidan keyin (bankPaint oxiri)
a=c.index('function bankPaint(S){');b=c.index('\n}\n',a)+3;c=c[:b]+needs+c[b:]
rep('bankTick(dt);clockTick(dt);','bankTick(dt);needTick(dt);clockTick(dt);')
rep('["bank","Hisobim",bankSheet]','["bank","Hisobim",bankSheet],["need","Holatim",needsSheet]')
rep('    for(const a of bankActs())list.push(a);\n','    for(const a of bankActs())list.push(a);\n    for(const a of needActs())list.push(a);\n')
rep('  else if(k==="bank"||k.startsWith("b-"))bankAct(k);\n','  else if(k==="bank"||k.startsWith("b-"))bankAct(k);\n  else if(k.startsWith("n-"))needAct(k);\n')
rep('+(wallet.damage?" · Shikast "+Math.round(wallet.damage)+"%":"");','+(wallet.damage?" · Shikast "+Math.round(wallet.damage)+"%":"")+needTxt();')
# do'kon va nonvoyxonada ovqatlanish
rep('order||ride||job?[["Yopish",resume,true]]:[["Buyurtma olish",()=>{resume();newOrder(p.n)},true],["Yopish",resume]]);',
    '(order||ride||job?[]:[["Buyurtma olish",()=>{resume();newOrder(p.n)},true]]).concat(needsOn()&&(t==="shop"||t==="bakery")?[[NEED.meals[t==="shop"?0:2][0]+" · "+som(NEED.meals[t==="shop"?0:2][1]),()=>{const m=NEED.meals[t==="shop"?0:2];needEat(m[0],m[1],m[2]);resume()}]]:[],[["Yopish",resume,!!(order||ride||job)]]));')
# sozlamalar: ehtiyojlar va daromad tezligi
rep('  row("Ob-havo",["Qo‘lda","Avtomatik"],setg.weather?1:0,i=>setg.weather=i);','  row("Ob-havo",["Qo‘lda","Avtomatik"],setg.weather?1:0,i=>setg.weather=i);\n  row("Ehtiyojlar (ochlik, charchoq)",["O‘chiq","Yoqiq"],setg.needs===0?0:1,i=>setg.needs=i);\n  row("Daromad tezligi (narxlar real qoladi)",PR.pace.map(k=>k===1?"Real":"×"+k),paceIdx(),i=>setg.pace=i);')
rep('const fareFor=(d,k=1)=>{const T=PR.taxi,km=Math.max(0,d)/1000*T.scale;','const paceIdx=()=>setg.pace==null?PR.paceDefault:Math.min(PR.pace.length-1,Math.max(0,setg.pace|0)),paceK=()=>PR.pace[paceIdx()];\nconst fareFor=(d,k=1)=>{k*=paceK();const T=PR.taxi,km=Math.max(0,d)/1000*T.scale;')
# uy: ijaraga berish va sotish
rep('if(!Array.isArray(biz.rent))biz.rent=[];','if(!Array.isArray(biz.rent))biz.rent=[];if(!Array.isArray(biz.let))biz.let=[];')
rep('const myHomes=()=>HOMES.filter(h=>biz.homes.includes(h.id)||biz.rent.includes(h.id));','const myHomes=()=>HOMES.filter(h=>(biz.homes.includes(h.id)&&!biz.let.includes(h.id))||biz.rent.includes(h.id));\nconst homeLet=h=>Math.round(h.rent*PR.letK/1000)*1000,homeSell=h=>Math.round(h.price*PR.homeSellK/1000)*1000;let homeAsk=null;')
rep('  saveBiz();saveWallet();\n}\nEventBus.on("bank-day",rentDay);','  biz.let=biz.let.filter(id=>biz.homes.includes(id));\n  for(const id of biz.let){const h=HOMES.find(x=>x.id===id);if(h&&ecoIn(homeLet(h),"Ijara daromadi: "+h.n))toast("Ijara daromadi: "+h.n+" · +"+som(homeLet(h)),3)}\n  saveBiz();saveWallet();\n}\nEventBus.on("bank-day",rentDay);')
rep('''    if(got)goBtn(box,h);
    else{const row=el("div",null,"pair");box.append(row);''','''    if(got){const out=biz.let.includes(h.id),row=el("div",null,"pair");box.append(row);
      if(out)box.append(el("span","Ijaraga berilgan · kuniga +"+som(homeLet(h))+" · bu paytda uydan foydalana olmaysiz"));
      goBtn(row,h);btn(row,out?"Ijarani to‘xtatish":"Ijaraga berish · kuniga +"+som(homeLet(h)),()=>{biz.let=out?biz.let.filter(x=>x!==h.id):biz.let.concat(h.id);saveBiz();redraw()});
      if(acct.pledge===h.id)box.append(el("span","Bankda garovda: sotib bo‘lmaydi"));
      else btn(box,homeAsk===h.id?"Tasdiqlang: "+som(homeSell(h)):"Sotish · "+som(homeSell(h)),()=>{if(homeAsk!==h.id){homeAsk=h.id;redraw();return}
        homeAsk=null;biz.homes=biz.homes.filter(x=>x!==h.id);biz.let=biz.let.filter(x=>x!==h.id);ecoIn(homeSell(h),"Uy sotildi: "+h.n);saveBiz();saveWallet();toast(h.n+" sotildi · +"+som(homeSell(h)),4);redraw()})}
    else{const row=el("div",null,"pair");box.append(row);''')
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
pr=d['prices'];pr['fuel']['zaryad']=2500;pr['rent']={"h1":260000,"h2":400000,"h3":600000};pr['service']['tyres']=2100000;pr['tuning']['tyres']=2100000
pr.update({"pace":[1,3,10],"paceDefault":1,"letK":0.9,"homeSellK":0.95})
d['bank'].update({"depRate":0.000504,"loanMax":96000000})
d['needs']={"foodMin":720,"restMin":1200,"warn":0.25,"ambHours":4,"ambRestore":0.6,"sleepHours":8,"sleepFood":0.25,
  "meals":[["Osh (1 porsiya)",30000,0.6],["Kafeda tushlik",60000,1],["Non va choy",10000,0.3]],"homeMeal":["Uy ovqati",15000,0.7],"deliveryK":1.3,"hotel":250000}
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
W=os.path.join(root,'.github','workflows','apk.yml');w=open(W).read();assert "versionName '9.30'" in w;open(W,'w').write(w.replace("versionName '9.30'","versionName '9.31'"))
print('M9e patch ok',len(c))
