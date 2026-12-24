/* ---- M10: hayot – NPC dialoglari, sport zali, futbol, uy hayvonlari. Sozlamalar va matnlar: data/game.json -> life.
   Joylar (sport zali, futbol maydoni, zoodo'kon, veterinar) OpenStreetMap'dan (tools/osm/life_pois.json), ichki zal yo'q: eshik oldida oyna ochiladi.
   Forma (life.fit, 0..1): yugurish tezligini oshiradi, charchashni sekinlatadi, har o'yin kuni kamayadi.
   Pul faqat Economy orqali (ecoOut/ecoIn). Holat "td-life" kalitida saqlanadi. ---- */
const LIFE=GAME_DATA.life;
const life=Object.assign({fit:0,gym:0,games:0,goals:0,talks:0,met:[],pet:null,walked:0,walkDay:-1},Store.read("td-life",'{}'));
life.fit=Number.isFinite(+life.fit)?Math.min(1,Math.max(0,+life.fit)):0;if(!Array.isArray(life.met))life.met=[];
if(life.pet&&!LIFE.pet.kinds[life.pet.k])life.pet=null;if(life.pet)life.pet.out=false;
const saveLife=()=>Store.write("td-life",life);
let lifeRnd=()=>Math.random();
const LF={ready:false,npc:[],places:[],ball:null,dog:null};
ICON.life=["#d6457a",'<path d="M12 20s-7-4.4-7-9.5A3.5 3.5 0 0 1 12 8a3.5 3.5 0 0 1 7 2.5C19 15.6 12 20 12 20zM7 13h3l1-2 2 4 1-2h3"/>'];
const lifeRun=()=>1+life.fit*LIFE.fit.speed;
const lifeRestK=()=>1+life.fit*LIFE.fit.rest;
const lifeMe=()=>walk?[walk.x,walk.y]:pt(car,1.3,0);
function lifeInit(){
  if(LF.ready||!isReal())return;rtInit();LF.ready=true;
  const free=(x,y,r0,r1)=>{for(let r=r0;r<=r1;r+=1)for(let a=0;a<6.28;a+=.5){const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(!rtSolid(px,py))return[px,py]}return null};
  for(const[t,L]of[["gym",LIFE.gym.list],["ball",LIFE.ball.list],["pet",LIFE.pet.shops],["vet",LIFE.pet.vets]])
    for(const c of L)if(free(c[1],c[2],0,LIFE.door-2))LF.places.push({t,n:c[0],x:c[1],y:c[2]});
  const N=LIFE.talk.names;let k=0;
  for(const p of RT.pois){if(!LIFE.talk.roles[p.t])continue;const s=free(p.x,p.y,3,11);if(s)LF.npc.push({id:"p"+p.id,role:p.t,x:s[0],y:s[1],n:N[k++%N.length],at:p.n})}
  for(const h of HOMES){const s=free(h.x,h.y,5,12);if(s)LF.npc.push({id:"h"+h.id,role:"home",x:s[0],y:s[1],n:N[k++%N.length],at:h.n||"Uy"})}
}
function lifeFind(t){
  lifeInit();const me=lifeMe();let best=null,bd=1e9;
  const see=(x,y,n)=>{const d=Math.hypot(x-me[0],y-me[1]);if(d<bd){bd=d;best={x,y,n,d}}};
  if(t==="cafe")for(const c of CAFE.list)see(c[1],c[2],c[0]);
  else if(LIFE.find[t]&&["gym","ball","pet","vet"].includes(t))for(const p of LF.places){if(p.t===t)see(p.x,p.y,p.n)}
  else for(const p of RT.pois)if(p.t===t)see(p.x,p.y,p.n);
  return best;
}
const lifeDir=(dx,dy)=>["sharq","janubi-sharq","janub","janubi-g‘arb","g‘arb","shimoli-g‘arb","shimol","shimoli-sharq"][(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8];
function lifeGo(t){const q=lifeFind(t);if(!q)return null;nav={x:q.x,y:q.y,n:q.n};return q}
const lifeOpen=()=>walk&&walk.phase==="walk"&&!BKIN&&!METIN&&!CFIN&&isReal();
function npcNear(){
  if(!lifeOpen())return null;lifeInit();let best=null,bd=LIFE.talk.reach;
  for(const n of LF.npc){const d=Math.hypot(n.x-walk.x,n.y-walk.y);if(d<bd){bd=d;best=n}}
  return best;
}
function lifePlace(){
  if(!lifeOpen())return null;lifeInit();let best=null,bd=LIFE.door;
  for(const p of LF.places){const d=Math.hypot(p.x-walk.x,p.y-walk.y);if(d<bd){bd=d;best=p}}
  return best;
}
/* ---- forma, kuch va ovqat ---- */
function lifeFitOk(rest,food){
  if(!needsOn())return true;
  if(needs.rest<rest+.05||needs.food<food+.05){toast("Kuch yoki ovqat yetmaydi. Avval ovqatlaning va dam oling",3.5);return false}
  return true;
}
function lifeSpend(rest,food){if(needsOn()){needs.rest=Math.max(.02,needs.rest-rest);needs.food=Math.max(.02,needs.food-food);saveNeeds()}}
function lifeGain(g){life.fit=Math.min(1,life.fit+g);saveLife()}
function lifeDay(){
  life.fit=Math.max(0,life.fit-LIFE.fit.decay);life.walked=0;
  const p=life.pet;
  if(p){const K=LIFE.pet.kinds[p.k];
    if(p.food>0){p.food--;p.hunger=0;p.bond=Math.min(1,p.bond+.02);if(p.food<=1)toast(p.name+" uchun ozuqa tugayapti ("+p.food+" kun)",4)}
    else{p.hunger++;p.bond=Math.max(0,p.bond-.15);
      if(p.hunger>=LIFE.pet.hungryDays){toast(p.name+" "+LIFE.pet.hungryDays+" kun och qoldi. Qo‘shnilar uni boshpanaga topshirdi",7);life.pet=null;LF.dog=null;EventBus.emit("pet-lost",K.n)}
      else toast(p.name+" och! Zoodo‘kondan ozuqa oling ("+p.hunger+"-kun)",5)}}
  saveLife();
}
EventBus.on("bank-day",lifeDay);
/* ---- sport zali ---- */
function gymTrain(){
  const G=LIFE.gym;
  if(!lifeFitOk(G.rest,G.food))return false;
  if(!ecoOut(G.price,"Sport zali: mashg‘ulot")){toast("Pul yetmaydi",3);return false}
  lifeSpend(G.rest,G.food);life.gym++;lifeGain(G.gain);saveWallet();skipTime(G.min);
  [523,659,784].forEach((f,k)=>tone(f,.16,"triangle",.14,k*.09));
  toast("Mashg‘ulot tugadi ("+G.min+" daqiqa) · forma "+pct(life.fit)+" · −"+som(G.price),4);EventBus.emit("gym",life.fit);return true;
}
function gymSheet(p){
  const G=LIFE.gym,s=sheet(p?p.n:"Sport zali"),list=el("div",null,"list");s.append(list);
  list.append(el("p","Forma "+pct(life.fit)+" · mashg‘ulotlar "+life.gym+" · hamyonda "+som(wallet.money)+needTxt()+" · hozir "+clkTxt(),"note"));
  const box=el("div",null,"card2");list.append(box);
  box.append(el("b","Bir martalik mashg‘ulot"),el("span","Forma +"+pct(G.gain)+" · kuch −"+pct(G.rest)+" · ovqat −"+pct(G.food)+" · "+G.min+" daqiqa"));
  btn(box,som(G.price),()=>{if(gymTrain())gymSheet(p)},wallet.money>=G.price?"buy":"off");
  list.append(el("p","Forma yugurishni "+Math.round(LIFE.fit.speed*100)+"% gacha tezlashtiradi va charchashni "+Math.round(LIFE.fit.rest*100)+"% gacha sekinlatadi. Mashq qilinmasa har kuni "+pct(LIFE.fit.decay)+" kamayadi.","note"));
}
/* ---- futbol: penaltilar seriyasi ---- */
function ballStart(){
  const B=LIFE.ball;
  if(LF.ball&&!LF.ball.done)return false;
  if(!lifeFitOk(B.rest,B.food))return false;
  if(!ecoOut(B.price,"Futbol: maydon ulushi")){toast("Pul yetmaydi",3);return false}
  saveWallet();LF.ball={k:0,g:0,log:[],done:false,win:false};tone(660,.1,"triangle",.14);return true;
}
function ballKick(dir){
  const b=LF.ball,B=LIFE.ball;if(!b||b.done)return null;
  const keep=Math.min(2,Math.floor(lifeRnd()*3)),goal=keep!==dir||lifeRnd()<life.fit*B.power;
  b.k++;if(goal)b.g++;b.log.push([dir,keep,goal]);tone(goal?880:190,.18,goal?"triangle":"square",.14);
  if(b.k>=B.kicks){
    b.done=true;b.win=b.g>=B.win;lifeSpend(B.rest,B.food);life.games++;life.goals+=b.g;lifeGain(B.gain);skipTime(B.min);
    if(b.win){ecoIn(B.price,"Futbol: yutuq, maydon puli qaytdi");saveWallet()}
    saveLife();EventBus.emit("ball",b);
  }
  return goal;
}
function ballSheet(p){
  const B=LIFE.ball,b=LF.ball,s=sheet(p?p.n:"Futbol maydoni"),list=el("div",null,"list"),side=["chapga","o‘rtaga","o‘ngga"];s.append(list);
  list.append(el("p","Forma "+pct(life.fit)+" · o‘yinlar "+life.games+" · gollar "+life.goals+" · hamyonda "+som(wallet.money)+needTxt(),"note"));
  if(b&&b.log.length){const l=b.log[b.log.length-1];list.append(el("p",b.k+"-zarba: siz "+side[l[0]]+" tepdingiz, darvozabon "+side[l[1]]+" tashlandi – "+(l[2]?"GOL!":"qaytardi")+" · hisob "+b.g+"/"+b.k))}
  if(b&&!b.done){
    list.append(el("p",(b.k+1)+"-penalti ("+B.kicks+" tadan). Qayerga tepasiz?"));
    const row=el("div",null,"pair");list.append(row);
    ["Chapga","O‘rtaga","O‘ngga"].forEach((n,i)=>btn(row,n,()=>{ballKick(i);ballSheet(p)},"buy"));
    return;
  }
  if(b&&b.done)list.append(el("p",b.win?"Yutdingiz: "+b.g+" gol. Yutqazgan jamoa maydon pulini to‘ladi, "+som(B.price)+" qaytdi.":"Yutqazdingiz: "+b.g+" gol ("+B.win+" ta kerak edi). Maydon ulushi sizdan.","note"));
  const box=el("div",null,"card2");list.append(box);
  box.append(el("b","O‘yinga qo‘shilish"),el("span",B.kicks+" ta penalti · "+B.win+" gol – yutuq · forma +"+pct(B.gain)+" · "+B.min+" daqiqa"));
  btn(box,som(B.price),()=>{if(ballStart())ballSheet(p)},wallet.money>=B.price?"buy":"off");
}
/* ---- uy hayvonlari ---- */
function petBuy(k){
  const K=LIFE.pet.kinds[k];if(!K)return false;
  if(life.pet){toast("Sizda uy hayvoni bor: "+life.pet.name,3);return false}
  if(!myHomes().length){toast("Uy hayvoni uchun avval uy kerak (o‘z uyingiz yoki ijara)",4);return false}
  if(!ecoOut(K.price,"Uy hayvoni: "+K.n)){toast("Pul yetmaydi",3);return false}
  life.pet={k,name:K.names[Math.floor(lifeRnd()*K.names.length)%K.names.length],food:LIFE.pet.startFood,hunger:0,bond:.2,vax:false,pat:-1,out:false};
  saveWallet();saveLife();[659,784,988].forEach((f,i)=>tone(f,.16,"triangle",.14,i*.09));
  toast(K.n+" "+life.pet.name+" endi siz bilan. U uyingizda kutadi",4.5);EventBus.emit("pet",k);return true;
}
function petFood(){
  const P=LIFE.pet,p=life.pet;if(!p)return false;
  if(p.food+P.pack[1]>P.maxFood){toast("Ozuqa yetarli ("+p.food+" kun)",3);return false}
  if(!ecoOut(P.pack[0],"Uy hayvoni ozuqasi")){toast("Pul yetmaydi",3);return false}
  p.food+=P.pack[1];if(p.hunger>0){p.hunger=0}saveWallet();saveLife();tone(740,.1,"triangle",.14);return true;
}
function petVax(){
  const P=LIFE.pet,p=life.pet;if(!p||p.vax)return false;
  if(!ecoOut(P.vax,"Veterinar: emlash")){toast("Pul yetmaydi",3);return false}
  p.vax=true;saveWallet();saveLife();tone(820,.12,"triangle",.14);toast(p.name+" emlandi",3);return true;
}
function petPat(){
  const p=life.pet;if(!p)return false;
  if(p.pat===acct.day){toast(p.name+" bugun erkalatilgan",2.5);return false}
  p.pat=acct.day;p.bond=Math.min(1,p.bond+LIFE.pet.pat);saveLife();tone(900,.1,"sine",.12);toast(p.name+" xursand · mehr "+pct(p.bond),3);return true;
}
function petOut(on){
  const p=life.pet;if(!p||!walk)return false;
  if(!on){p.out=false;LF.dog=null;toast(p.name+" uyda qoldi",2.5);return true}
  if(!LIFE.pet.kinds[p.k].walk){toast(LIFE.pet.kinds[p.k].n+" sayrga chiqmaydi",3);return false}
  if(!p.vax){toast("Sayrdan oldin "+p.name+"ni veterinarda emlating",4);return false}
  p.out=true;LF.dog={x:walk.x-.8,y:walk.y,a:walk.a};toast(p.name+" bilan sayr: "+LIFE.pet.walk[0]+" m yuring",3.5);return true;
}
function petSheet(p,vet){
  const P=LIFE.pet,q=life.pet,s=sheet(p?p.n:vet?"Veterinar":"Zoodo‘kon"),list=el("div",null,"list");s.append(list);
  list.append(el("p","Hamyonda: "+som(wallet.money)+(q?" · "+P.kinds[q.k].n+" "+q.name+" · ozuqa "+q.food+" kun · mehr "+pct(q.bond)+(q.vax?" · emlangan":" · emlanmagan"):" · uy hayvoningiz yo‘q"),"note"));
  if(!q&&!vet)for(const k in P.kinds){const K=P.kinds[k],box=el("div",null,"card2");list.append(box);
    box.append(el("b",K.n),el("span",K.walk?"Sayrga chiqadi: forma oshadi":"Uyda yashaydi"));
    btn(box,som(K.price),()=>{if(petBuy(k))petSheet(p,vet)},wallet.money>=K.price&&myHomes().length?"buy":"off")}
  if(!q&&!myHomes().length)list.append(el("p","Uy hayvoni olish uchun avval uy kerak (Biznes → uy sotib olish yoki ijara).","note"));
  if(q){const box=el("div",null,"card2");list.append(box);
    box.append(el("b","Ozuqa ("+P.pack[1]+" kunlik)"),el("span","Hayvon har kuni 1 kunlik ozuqa yeydi. "+P.hungryDays+" kun och qolsa, olib qo‘yiladi"));
    btn(box,som(P.pack[0]),()=>{if(petFood())petSheet(p,vet)},wallet.money>=P.pack[0]?"buy":"off")}
  if(q&&!q.vax){const box=el("div",null,"card2");list.append(box);
    box.append(el("b",vet?"Emlash":"Emlash (veterinar chaqiriladi)"),el("span","Emlangan itni sayrga olib chiqish mumkin"));
    btn(box,som(P.vax),()=>{if(petVax())petSheet(p,vet)},wallet.money>=P.vax?"buy":"off")}
  if(vet&&!q)list.append(el("p","Bu yerda uy hayvoni emlanadi va ozuqa sotiladi. Hayvonni zoodo‘kondan olasiz.","note"));
}
/* ---- NPC dialoglari ---- */
function talkSheet(n,view,arg){
  const T=LIFE.talk,R=T.roles[n.role],s=sheet(n.n+" · "+R.n),list=el("div",null,"list");s.append(list);
  const h=gmin/60,hi=h>=5&&h<11?"Xayrli tong":h>=11&&h<18?"Xayrli kun":"Xayrli kech",say=t=>list.append(el("p","– "+t));
  if(!view){
    if(!life.met.includes(n.id))life.met.push(n.id);
    life.talks++;saveLife();say(hi+"! "+R.hi);EventBus.emit("talk",n.id);
  }else if(view==="ask"){
    say("Qayerni qidiryapsiz?");
    for(const t in LIFE.find)btn(list,LIFE.find[t],()=>talkSheet(n,"go",t));
    btn(list,"Xayr",()=>{s.hidden=true;start()});return;
  }else if(view==="go"){
    const q=lifeGo(arg);
    say(!q?"Afsus, bu atrofda bilmayman.":q.d<25?q.n+" shu yerning o‘zida.":q.n+": "+Math.round(q.d/10)*10+" m, "+lifeDir(q.x-n.x,q.y-n.y)+" tomonda. Sariq ustunga qarab boring.");
  }else if(view==="wx"){
    say(({clear:"Havo ochiq, yo‘l quruq.",rain:"Yomg‘ir yog‘yapti, yo‘l sirpanchiq: sekinroq yuring.",fog:"Tuman tushgan, uzoq ko‘rinmaydi.",snow:"Qor yog‘yapti, tormoz yo‘li uzayadi."})[wxState()]+" Hozir "+wxText()+", yo‘l ushlashi "+Math.round(slip()*100)+"%.");
  }else if(view==="info")say(talkInfo(n));
  btn(list,"Yaqin joyni so‘rash",()=>talkSheet(n,"ask"));
  btn(list,"Ob-havo haqida",()=>talkSheet(n,"wx"));
  btn(list,R.q,()=>talkSheet(n,"info"));
  btn(list,"Xayr",()=>{s.hidden=true;start()});
}
function talkInfo(n){
  const r=n.role;
  if(r==="benzin")return "Benzin litri "+som(PRICE.benzin)+". To‘liq bak ("+TANK.benzin+" l) "+som(PRICE.benzin*TANK.benzin)+" bo‘ladi.";
  if(r==="gaz")return "Metan kubi "+som(PRICE.gaz)+". To‘liq ballon ("+TANK.gaz+" kub) "+som(PRICE.gaz*TANK.gaz)+".";
  if(r==="servis")return "Moy almashtirish "+som(PR.service.oil)+", yuvish "+som(PR.service.wash)+".";
  if(r==="shop"||r==="bakery")return NEED.meals.map(m=>m[0]+" "+som(m[1])).join(", ")+".";
  if(r==="pharm")return needsOn()?"Ko‘rinishingizdan: ovqat "+pct(needs.food)+", kuch "+pct(needs.rest)+". "+(needs.food<NEED.warn||needs.rest<NEED.warn?"Tezroq ovqatlanib, dam oling.":"Sog‘lig‘ingiz joyida."):"Sog‘lig‘ingiz joyida.";
  const p=life.pet;return "Hozir soat "+clkTxt()+". "+(p?p.name+" sizni kutyapti, ozuqasi "+p.food+" kunga yetadi.":"Uyingizga hayvon olsangiz, zoodo‘kon "+(lifeFind("pet")?Math.round(lifeFind("pet").d/10)*10+" m narida.":"bu atrofda yo‘q."));
}
/* ---- telefon: Hayotim ---- */
function lifeSheet(){
  lifeInit();
  const s=sheet("Hayotim"),list=el("div",null,"list"),row=(a,b)=>{const c=el("div",null,"card2");list.append(c);c.append(el("b",a),el("span",b));return c};s.append(list);
  if(!isReal()){list.append(el("p","Bu bo‘lim haqiqiy Toshkent xaritasida ishlaydi.","note"));return}
  row("Forma "+pct(life.fit),"Yugurish +"+Math.round(life.fit*LIFE.fit.speed*100)+"% · charchash −"+Math.round((1-1/lifeRestK())*100)+"% · har kuni −"+pct(LIFE.fit.decay));
  row("Sport","Mashg‘ulotlar "+life.gym+" · futbol o‘yinlari "+life.games+" · gollar "+life.goals);
  row("Tanishlar "+life.met.length+" / "+LF.npc.length,"Suhbatlar "+life.talks+". Odamlar do‘kon, shoxobcha, servis va uylar yonida turadi");
  const p=life.pet;
  if(p){const K=LIFE.pet.kinds[p.k];row(K.n+" "+p.name,"Ozuqa "+p.food+" kun"+(p.hunger?" · "+p.hunger+" kun och":"")+" · mehr "+pct(p.bond)+(p.vax?" · emlangan":" · emlanmagan")+(K.walk?" · bugungi sayr "+Math.round(life.walked)+" m":""))}
  else row("Uy hayvoni yo‘q","Zoodo‘kondan mushuk yoki it olish mumkin (uy kerak)");
  for(const[t,n]of[["gym","Eng yaqin sport zali"],["ball","Eng yaqin futbol maydoni"],["pet","Eng yaqin zoodo‘kon"],["vet","Eng yaqin veterinar"]]){
    const q=lifeFind(t);if(q)btn(list,n+": "+q.n+" · "+Math.round(q.d/10)*10+" m",()=>{lifeGo(t);s.hidden=true;start();toast("Yo‘l ko‘rsatilmoqda: "+q.n)})}
}
/* ---- amallar ---- */
function lifeActs(){
  if(!lifeOpen())return[];
  const o=[],n=npcNear(),p=lifePlace(),q=life.pet;
  if(n)o.push(["l-talk","Gaplashish: "+n.n]);
  if(p)o.push(["l-"+p.t,LIFE.find[p.t]+": "+p.n]);
  if(q&&needHome()){o.push(["l-pat","Erkalash: "+q.name]);if(LIFE.pet.kinds[q.k].walk)o.push(q.out?["l-in","Uyda qoldirish: "+q.name]:["l-out","Sayrga olib chiqish: "+q.name])}
  return o;
}
function lifeAct(k){
  const p=lifePlace();stick={x:0,y:0};
  if(k==="l-talk"){const n=npcNear();if(n)talkSheet(n)}
  else if(k==="l-gym")gymSheet(p);
  else if(k==="l-ball")ballSheet(p);
  else if(k==="l-pet")petSheet(p,false);
  else if(k==="l-vet")petSheet(p,true);
  else if(k==="l-pat")petPat();
  else if(k==="l-out")petOut(true);
  else if(k==="l-in")petOut(false);
  actText="~";
}
/* it sayrda egasi ortidan yuradi; kunlik me'yor bajarilsa forma va mehr oshadi */
function lifeTick(dt){
  const p=life.pet,w=walk;if(!p||!p.out||!w||w.phase!=="walk"||BKIN||METIN||CFIN)return;
  const d=LF.dog||(LF.dog={x:w.x-.8,y:w.y,a:w.a}),tx=w.x-Math.cos(w.a)*1.1,ty=w.y-Math.sin(w.a)*1.1,gap=Math.hypot(tx-d.x,ty-d.y);
  if(gap>12){d.x=tx;d.y=ty}
  else if(gap>.25){const sp=Math.min(gap,dt*5.2),ux=(tx-d.x)/gap,uy=(ty-d.y)/gap;d.x+=ux*sp;d.y+=uy*sp;d.a=Math.atan2(uy,ux);
    if(life.walkDay!==acct.day){life.walked+=sp;
      if(life.walked>=LIFE.pet.walk[0]){life.walkDay=acct.day;p.bond=Math.min(1,p.bond+LIFE.pet.pat);lifeGain(LIFE.pet.walk[1]);toast(p.name+" bilan sayr bajarildi · forma "+pct(life.fit)+" · mehr "+pct(p.bond),4);EventBus.emit("pet-walk",life.walked)}}}
}
/* ---- chizish: odamlar, hayvon, futbol darvozalari, belgi ustunlari ---- */
function lifeMan(o,x,z,c,ph){
  const b=Math.sin(performance.now()/700+ph)*.015,dk=rgb("#27303f");
  cube(o,x-.13,0,z-.1,x-.01,.82,z+.1,dk);cube(o,x+.01,0,z-.1,x+.13,.82,z+.1,dk);cube(o,x-.24,.82,z-.16,x+.24,1.45+b,z+.16,rgb(c));
  cube(o,x-.14,1.47+b,z-.14,x+.14,1.78+b,z+.14,rgb("#e2ad85"));cube(o,x-.15,1.74+b,z-.15,x+.15,1.83+b,z+.15,rgb("#2b2118"));
}
function lifePet(o,x,z,a,k){
  const K=LIFE.pet.kinds[k],L=K.size[0]/2,h=K.size[1],W=.1,ax=Math.abs(Math.cos(a))>=Math.abs(Math.sin(a)),sg=(ax?Math.cos(a):Math.sin(a))<0?-1:1,col=rgb(K.col);
  const B=(f0,y0,s0,f1,y1,s1)=>{const a0=Math.min(f0*sg,f1*sg),a1=Math.max(f0*sg,f1*sg);if(ax)cube(o,x+a0,y0,z+s0,x+a1,y1,z+s1,col);else cube(o,x+s0,y0,z+a0,x+s1,y1,z+a1,col)};
  B(-L,h*.5,-W,L,h,W);B(L-.02,h*.8,-W*.9,L+.2,h*1.3,W*.9);B(-L-.16,h*.8,-.03,-L,h*.95,.03);
  for(const f of[-L+.04,L-.12])for(const s of[-W,W-.06])B(f,0,s,f+.07,h*.5,s+.06);
}
function lifeDraw(o){
  if(!isReal()||BKIN||METIN||CFIN)return;lifeInit();
  const me=lifeMe(),R=LIFE.talk.see;
  for(let i=0;i<LF.npc.length;i++){const n=LF.npc[i];if(Math.abs(n.x-me[0])<R&&Math.abs(n.y-me[1])<R)lifeMan(o,n.x,n.y,LIFE.talk.roles[n.role].c,i)}
  for(const p of LF.places){if(Math.abs(p.x-me[0])>90||Math.abs(p.y-me[1])>90)continue;
    if(p.t==="ball"){const w=rgb("#f4f4f0");
      for(const s of[-9,9]){cube(o,p.x+s-.06,0,p.y-1.55,p.x+s+.06,1.15,p.y-1.45,w);cube(o,p.x+s-.06,0,p.y+1.45,p.x+s+.06,1.15,p.y+1.55,w);cube(o,p.x+s-.06,1.1,p.y-1.55,p.x+s+.06,1.2,p.y+1.55,w)}
      cube(o,p.x-.11,0,p.y-.11,p.x+.11,.22,p.y+.11,w)}
    else{const c=rgb(LIFE.sign[p.t],2);cube(o,p.x-.05,0,p.y-.05,p.x+.05,2.6,p.y+.05,rgb("#59616d"));cube(o,p.x-.45,2.6,p.y-.06,p.x+.45,3.2,p.y+.06,c);cube(o,p.x-.06,2.6,p.y-.45,p.x+.06,3.2,p.y+.45,c)}}
  const q=life.pet;
  if(q){
    if(q.out&&LF.dog&&walk)lifePet(o,LF.dog.x,LF.dog.y,LF.dog.a||0,q.k);
    else if(!q.out)for(const h of myHomes())if(Math.abs(h.x-me[0])<60&&Math.abs(h.y-me[1])<60){lifePet(o,h.x+1.6,h.y+1.2,performance.now()/4000%6.28>3.14?0:Math.PI,q.k);break}
  }
}
