"""M10 1-qadam (9.37): ob-havo faslga bog'liq (yomg'ir, qor yog'ishi, tuman), harorat, sozlamalar data/game.json -> weather.
9.36 ustiga ishlatiladi. Ishlatish: python3 tools/m10/m10a_patch.py <repo papkasi>"""
import sys,os,json
root=sys.argv[1]
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'function wxTemp' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
# sirpanchiqlik: yomg'ir, qish, qor yog'ishi
rep('const slip=()=>(sky==="rain"?.65:1)*(season()===3&&outside()?.72:1);',
    'const WX=GAME_DATA.weather;let snowOn=false;\nconst slip=()=>(sky==="rain"?WX.slip.rain:1)*(season()===3&&outside()?(snowOn?WX.slip.snow:WX.slip.winter):1);')
rep('function setSeason(v){seasonPick=v;flakes.length=0;','function setSeason(v){seasonPick=v;flakes.length=0;if(season()!==3)snowOn=false;')
rep('const s=season(),n=!outside()?0:s===3?110:s===2?22:s===0?16:0;','const s=season(),n=!outside()?0:s===3?(snowOn?WX.flakes.snow:WX.flakes.winter):s===2?22:s===0?16:0;')
rep('    f[1]+=dt*f[2]*(s===3?.14:.1);','    f[1]+=dt*f[2]*(s===3?(snowOn?.24:.14):.1);')
# faslga bog'liq avtomatik ob-havo
old=c[c.index('function weatherTick(dt){'):c.index('/* ---- flat tyre ---- */')]
new='''/* harorat: faslning eng past (05:00) va eng yuqori (15:00) qiymati orasida, yog'in va tumanda pastroq */
function wxTemp(){
  const S=WX.season[season()],h=(typeof gmin==="number"?gmin:720)/60,k=h>=5&&h<=15?.5-.5*Math.cos((h-5)/10*Math.PI):.5+.5*Math.cos(((h-15+24)%24)/14*Math.PI);
  return Math.round(S.t[0]+(S.t[1]-S.t[0])*k-(sky==="rain"?3:0)-(snowOn?2:0)-(fogOn?1:0));
}
const wxState=()=>snowOn?"snow":sky==="rain"?"rain":fogOn?"fog":"clear";
const wxText=()=>(wxTemp()>0?"+":"")+wxTemp()+"°C · "+({snow:"qor yog‘yapti",rain:"yomg‘ir",fog:"tuman",clear:"ochiq havo"})[wxState()];
/* yangi ob-havoni fasl ehtimollari bo'yicha tanlaydi; r — 0..1 tasodifiy son */
function wxPick(r){
  const S=WX.season[season()];let a=0;
  for(const k of["clear","rain","fog","snow"]){a+=S[k]||0;if(r<a)return k}
  return "clear";
}
function wxSet(k,quiet){
  const was=wxState();
  if(k==="rain"){fogOn=false;snowOn=false;if(sky==="day")setSky("rain")}
  else{if(sky==="rain")setSky("day");fogOn=k==="fog";snowOn=k==="snow"&&season()===3}
  const now=wxState();
  if(!quiet&&now!==was)toast(({snow:"Qor yog‘yapti. Yo‘l juda sirpanchiq",rain:"Yomg‘ir boshlandi. Yo‘l sirpanchiq",fog:"Tuman tushdi. Sekin yuring",clear:was==="rain"?"Yomg‘ir to‘xtadi":was==="snow"?"Qor to‘xtadi":"Havo ochildi"})[now],4);
  EventBus.emit("weather",now);return now;
}
function weatherTick(dt){
  if(season()!==3&&snowOn)snowOn=false;
  if(!setg.weather||!LEVELS[lv].town||sky==="night"||clkPh==="n"){if(fogOn){fogOn=false}}
  else if((wxT-=dt)<=0){wxT=WX.every[0]+Math.random()*(WX.every[1]-WX.every[0]);wxSet(wxPick(Math.random()))}
  fogEl.style.opacity=fogOn?(sky==="rain"?.4:.62):snowOn?.22:0;
}
'''
assert old.startswith('function weatherTick(dt){') and len(old)<900,len(old)
c=c.replace(old,new)
rep('  list.append(el("p","Qishda va yomg‘irda yo‘l sirpanchiq bo‘ladi","note"));','  list.append(el("p","Hozir: "+seasonLabel()+" · "+wxText()+" · yo‘l ushlashi "+Math.round(slip()*100)+"%","note"));\n  list.append(el("p","Qishda, yomg‘irda va qor yog‘ganda yo‘l sirpanchiq bo‘ladi. Avtomatik ob-havo: Sozlama → Ob-havo.","note"));')
D=os.path.join(root,'data','game.json');d=json.load(open(D,encoding='utf-8'))
d['weather']={"every":[150,350],"slip":{"rain":0.65,"winter":0.72,"snow":0.6},"flakes":{"winter":110,"snow":240},
 "season":[{"clear":0.5,"rain":0.35,"fog":0.15,"snow":0,"t":[9,22]},{"clear":0.88,"rain":0.08,"fog":0.04,"snow":0,"t":[21,37]},{"clear":0.5,"rain":0.3,"fog":0.2,"snow":0,"t":[7,21]},{"clear":0.4,"rain":0.1,"fog":0.2,"snow":0.3,"t":[-4,7]}]}
json.dump(d,open(D,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
a=c.index('/*DATA*/')+8;b=c.index('/*END*/');c=c[:a]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+c[b:]
open(P,'w',encoding='utf-8').write(c)
Wf=os.path.join(root,'.github','workflows','apk.yml');w=open(Wf).read();assert "versionName '9.36'" in w;open(Wf,'w').write(w.replace("versionName '9.36'","versionName '9.37'"))
print('M10a patch ok',len(c))
