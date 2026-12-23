"""M9 4-qadam (9.30): real narxlar va uy ijarasi. 9.29 ustiga ishlatiladi.
Ishlatish: python3 tools/m9/m9d_patch.py <repo papkasi>   (tools/m9/bank.js kerak)
1. Barcha narxlar data/game.json -> prices ga ko'chiriladi (manbalar: docs/PRICES.md). Kodda PR=GAME_DATA.prices.
2. Taksi narxi haqiqiy tarif bo'yicha (fareFor): eng kam narx, km va daqiqa narxi; o'yin soati 20 marta tez bo'lgani uchun
   o'yindagi 1 km haqiqiy 20 km deb olinadi (prices.taxi.scale).
3. Jarima BHM bo'yicha, yoqilg'i, metro/avtobus, mashina, uy, do'kon, servis, bo'yoq, tuning narxlari.
4. Bank: yillik real stavkalar / 365, mikroqarz va garovli kredit alohida; uy garovi. Bank bloki tools/m9/bank.js dan qayta joylanadi.
5. Uy ijarasi: kunlik to'lov (bank kuni almashganda), to'lanmasa ijara bekor bo'ladi.
6. Versiya 9.30."""
import sys,os,json
root=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'const PR=GAME_DATA.prices' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
bank=open(os.path.join(here,'bank.js'),encoding='utf-8').read()
a=c.index('/* ---- M9: bank');b=c.index('\n}\n',c.index('function bankPaint(S){',a))+3
c=c[:a]+bank+c[b:]
PRICES={
 "_izoh":"Real narxlar, 2026-yil dekabr. Manbalar va tekshirilmagan bandlar: docs/PRICES.md",
 "start":500000,"bhm":440000,"fine":{"speed":1,"red":2},
 "fuel":{"benzin":14100,"gaz":5700,"zaryad":3500},
 "fuelUse":{"benzin":0.0015,"gaz":0.0017,"zaryad":0.003,"idle":0.0015},
 "taxi":{"min":4600,"perKm":1050,"perMin":500,"minPerKm":2,"scale":20,"courierK":1.3,"vipK":2.5},
 "cars":{"matiz":31000000},
 "paints":[0,3000000,2000000,4000000,4000000,4500000,6000000,7500000],
 "tuning":{"rim":2000000,"spoiler":3000000,"exh":2750000,"tint":1500000,"neon":3500000,"low":2250000,"engine":7500000,"brakes":4500000,"tyres":4000000},
 "homes":{"h1":990000000,"h2":3670000000,"h3":9000000000},
 "rent":{"h1":160000,"h2":600000,"h3":1500000},
 "shops":{"s1":[150000000,3000],"s2":[400000000,25000],"s3":[1500000000,60000]},
 "park":[31000000,40000000,55000000,75000000,100000000],
 "look":{"shirt":150000,"cap":80000,"glasses":120000,"watch":500000},
 "service":{"repairPct":60000,"oil":350000,"flat":40000,"tyres":2400000,"wash":50000}}
rep('const DBG={dc:0,tri:0,ldc:0,ltri:0};','const PR=GAME_DATA.prices;   /* real narxlar: data/game.json -> prices */\nconst DBG={dc:0,tri:0,ldc:0,ltri:0};')
rep('const PRICE={benzin:13000,gaz:4500},TANK','const PRICE={benzin:PR.fuel.benzin,gaz:PR.fuel.gaz},TANK')
rep('let wallet={money:150000,','let wallet={money:PR.start,')
rep('PRICE.zaryad=3500;','PRICE.zaryad=PR.fuel.zaryad;')
rep('const round1000=n=>Math.round(n/1000)*1000;','const round1000=n=>Math.round(n/1000)*1000;\n/* taksi narxi: haqiqiy tarif (eng kam narx, km va daqiqa), o\'yin masofasi PR.taxi.scale ga ko\'paytiriladi */\nconst fareFor=(d,k=1)=>{const T=PR.taxi,km=Math.max(0,d)/1000*T.scale;return Math.max(round1000(T.min*k),round1000(k*(T.perKm*km+T.perMin*km*T.minPerKm)))};')
rep('const pay=round1000(7000+dist*55),','const pay=fareFor(dist),')
rep('pay:round1000(8000+far(a,b)*60)})','pay:fareFor(far(a,b))})')
rep('pay:round1000(12000+far(s,d)*65)})','pay:fareFor(far(s,d),PR.taxi.courierK)})')
rep('pay:round1000(25000+dist*90)})','pay:fareFor(dist,PR.taxi.vipK)})')
# mashinalar, bo'yoq, tuning
rep('{id:"matiz",n:"Matiz",kind:"Hatchback",price:120000,','{id:"matiz",n:"Matiz",kind:"Hatchback",price:PR.cars.matiz,')   # salondagi yagona pullik mashina (ikkilamchi bozor medianasi)
rep('const PAINTS=[["Oq","#f4f6f9",0],["Qora","#14161b",60000],["Kumush","#9aa4af",40000],["Qizil","#c22a2a",80000],["Ko‘k","#1f55b8",80000],["Yashil","#1c7a4f",90000],["Sariq","#e8b413",120000],["Pushti","#d5578f",150000]];',
    'const PAINTS=[["Oq","#f4f6f9"],["Qora","#14161b"],["Kumush","#9aa4af"],["Qizil","#c22a2a"],["Ko‘k","#1f55b8"],["Yashil","#1c7a4f"],["Sariq","#e8b413"],["Pushti","#d5578f"]].map((p,k)=>[p[0],p[1],PR.paints[k]||0]);')
for k,o in (('rim',40000),('spoiler',60000),('exh',55000),('tint',50000),('neon',70000),('low',45000),('engine',150000),('brakes',90000),('tyres',80000)):
    i=c.index('{k:"%s",'%k);j=c.index('price:%d'%o,i);assert j-i<160,k;c=c[:j]+'price:PR.tuning.%s'%k+c[j+len('price:%d'%o):]
rep('if(!got)b.append(el("small",price/1000+" ming"));','if(!got)b.append(el("small",som(price)));')
rep('(free?"":" · "+cost/1000+" ming")','(free?"":" · "+som(cost))')
# uy, do'kon, taksi parki, kiyim, servis
rep('const HOMES=[{id:"h1",n:"Kvartira",price:600000,tip:.05},{id:"h2",n:"Hovli uy",price:2000000,tip:.1},{id:"h3",n:"Villa",price:6000000,tip:.2}];',
    'const HOMES=[{id:"h1",n:"Kvartira",tip:.05},{id:"h2",n:"Hovli uy",tip:.1},{id:"h3",n:"Villa",tip:.2}].map(h=>({...h,price:PR.homes[h.id],rent:PR.rent[h.id]}));')
i=c.index('const SHOPS=[');j=c.index('];',i)+2;old=c[i:j]
new=old.replace('price:500000,unit:2000,','price:PR.shops.s1[0],unit:PR.shops.s1[1],').replace('price:1800000,unit:6000,','price:PR.shops.s2[0],unit:PR.shops.s2[1],').replace('price:5000000,unit:15000,','price:PR.shops.s3[0],unit:PR.shops.s3[1],')
assert new.count('PR.shops')==6;c=c[:i]+new+c[j:]
rep('const PARK_COST=[150000,300000,500000,800000,1200000],','const PARK_COST=PR.park,')
rep('const LOOK_COST={shirt:15000,cap:20000,glasses:30000,watch:50000};','const LOOK_COST=PR.look;')
rep('const dmg=Math.round(wallet.damage*1500);','const dmg=Math.round(wallet.damage*PR.service.repairPct);')
rep('"Eski moy mashinani sekinlashtiradi",120000,','"Eski moy mashinani sekinlashtiradi",PR.service.oil,')
rep('"Shina teshilgan, tezlik cheklangan",35000,','"Shina teshilgan, tezlik cheklangan",PR.service.flat,')
rep('"Yeyilgan shina sirpanadi",300000,','"Yeyilgan shina sirpanadi",PR.service.tyres,')
rep('"O‘zingiz yuvsangiz bepul",25000,','"O‘zingiz yuvsangiz bepul",PR.service.wash,')
# yoqilg'i sarfi: haqiqiy 100 km ga sarf, o'yin masofasi 20 ga ko'paytirilgan (eski: 0,005 l/m = 25 l/100 km edi)
rep('(.0015+Math.abs(u)*(wallet.use==="gaz"?.006:wallet.use==="zaryad"?.0035:.005))*dt','(PR.fuelUse.idle+Math.abs(u)*(PR.fuelUse[wallet.use]||PR.fuelUse.benzin))*dt')
# jarima: BHM bo'yicha (qizil chiroq 2 BHM, boshqa qoidabuzarlik 1 BHM)
rep('const fine=Math.min(wallet.money,50000);','const fine=Math.min(wallet.money,PR.bhm*(tlog.slice(-6).some(m=>/qizil/i.test(m))?PR.fine.red:PR.fine.speed));')
# uy ijarasi
rep('const myHomes=()=>HOMES.filter(h=>biz.homes.includes(h.id));','if(!Array.isArray(biz.rent))biz.rent=[];\nconst myHomes=()=>HOMES.filter(h=>biz.homes.includes(h.id)||biz.rent.includes(h.id));\n/* ijara: har o\'yin kuni to\'lanadi; pul yetmasa ijara bekor bo\'ladi */\nfunction rentDay(){\n  for(const id of biz.rent.slice()){const h=HOMES.find(x=>x.id===id);if(!h){biz.rent=biz.rent.filter(x=>x!==id);continue}\n    if(ecoOut(h.rent,"Ijara: "+h.n))toast("Ijara to‘landi: "+h.n+" · −"+som(h.rent),3);\n    else{biz.rent=biz.rent.filter(x=>x!==id);toast("Ijara to‘lanmadi: "+h.n+" bo‘shatildi",5)}}\n  saveBiz();saveWallet();\n}\nEventBus.on("bank-day",rentDay);')
rep('''    const got=biz.homes.includes(h.id),box=el("div",null,"card2");list.append(box);
    box.append(el("b",h.n),el("span",(got?"Sizniki · ":"")+"choychaqa +"+Math.round(h.tip*100)+"% · hovlisida mashina yuviladi"));
    if(got)goBtn(box,h);else btn(box,"Sotib olish · "+som(h.price),()=>spend(h.price,()=>biz.homes.push(h.id)),"buy");''',
'''    const got=biz.homes.includes(h.id),rented=biz.rent.includes(h.id),box=el("div",null,"card2");list.append(box);
    box.append(el("b",h.n),el("span",(got?"Sizniki · ":rented?"Ijarada · kuniga "+som(h.rent)+" · ":"")+"choychaqa +"+Math.round(h.tip*100)+"% · hovlisida mashina yuviladi"));
    if(got)goBtn(box,h);
    else{const row=el("div",null,"pair");box.append(row);
      if(rented){goBtn(row,h);btn(row,"Ijarani to‘xtatish",()=>{biz.rent=biz.rent.filter(x=>x!==h.id);saveBiz();redraw()})}
      else btn(row,"Ijaraga olish · kuniga "+som(h.rent),()=>spend(h.rent,()=>biz.rent.push(h.id)));
      btn(box,"Sotib olish · "+som(h.price),()=>spend(h.price,()=>{biz.homes.push(h.id);biz.rent=biz.rent.filter(x=>x!==h.id)}),"buy")}''')
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
d['prices']=PRICES;d['market']['base']={"kobalt":156100000,"matiz":100000000};d['bus']['fare']=2500;d['metro']['fare']=2500
d['bank'].update({"depRate":0.00055,"depMax":5000000000,"loanRate":0.000753,"term":365,"loanBase":10000000,"loanPerStar":1000000,"loanMax":100000000,
  "pledgeRate":0.000603,"pledgeTerm":1095,"pledgeMax":3000000000,"ltv":0.75,"ltvHome":0.75,"lateFee":0.05,"blockAfter":30,"minOp":100000,
  "steps":[1000000,10000000],"loanSteps":[10000000,50000000],"repayStep":1000000})
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
W=os.path.join(root,'.github','workflows','apk.yml');w=open(W).read();assert "versionName '9.29'" in w;open(W,'w').write(w.replace("versionName '9.29'","versionName '9.30'"))
print('M9d patch ok',len(c))
