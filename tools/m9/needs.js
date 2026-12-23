/* ---- M9: ehtiyojlar (ochlik, charchoq), ovqatlanish, uxlash, tez yordam. Sozlamalar data/game.json -> needs.
   Ochlik va kuch o'yin vaqti bilan kamayadi (faqat shaharda, o'yin davomida). Biri tugasa tez yordam (103) keladi:
   pul olinmaydi (shoshilinch yordam bepul), lekin NEED.ambHours soat vaqt ketadi. Sozlamada o'chirish mumkin. ---- */
const NEED=GAME_DATA.needs;
const needs=Object.assign({food:1,rest:1,amb:0},Store.read("td-needs",'{}'));
for(const k of["food","rest"])needs[k]=Number.isFinite(+needs[k])?Math.min(1,Math.max(0,+needs[k])):1;
const saveNeeds=()=>Store.write("td-needs",needs);
const needsOn=()=>setg.needs!==0&&LEVELS[lv].town;
const needTxt=()=>needsOn()?" · Ovqat "+Math.round(needs.food*100)+"% · Kuch "+Math.round(needs.rest*100)+"%":"";
/* vaqtni oldinga surish; yarim tundan o'tsa bank kuni ham almashadi */
function skipTime(min){const g0=gmin;gmin=(gmin+min)%1440;if(gmin<g0)bankDay()}
function needTick(dt){
  if(!needsOn())return;
  const gm=dt*(20/60),f0=needs.food,r0=needs.rest,w=NEED.warn;
  needs.food=Math.max(0,f0-gm/NEED.foodMin);needs.rest=Math.max(0,r0-gm/NEED.restMin);
  if(f0>w&&needs.food<=w)toast("Qorningiz och. Do‘kon, nonvoyxona yoki uyda ovqatlaning",5);
  if(r0>w&&needs.rest<=w)toast("Charchadingiz. Uyda yoki mehmonxonada dam oling",5);
  if(Math.floor(f0*20)!==Math.floor(needs.food*20)||Math.floor(r0*20)!==Math.floor(needs.rest*20))saveNeeds();
  if(needs.food<=0||needs.rest<=0)needAmbulance(needs.food<=0?"ochlikdan":"charchoqdan");
}
function needAmbulance(why){
  needs.food=Math.max(needs.food,NEED.ambRestore);needs.rest=Math.max(needs.rest,NEED.ambRestore);needs.amb=(needs.amb||0)+1;saveNeeds();
  u=0;skipTime(NEED.ambHours*60);
  [660,520,660,520].forEach((f,k)=>tone(f,.22,"square",.1,k*.24));
  townCard("Tez yordam (103)","Siz "+why+" holsizlanib qoldingiz. Tez yordam shifoxonaga olib bordi.\nShoshilinch tibbiy yordam bepul, lekin "+NEED.ambHours+" soat vaqtingiz ketdi. Hozir "+clkTxt()+".",[["Davom etish",resume,true]]);
  EventBus.emit("ambulance",why);
}
function needEat(name,cost,gain){
  if(needs.food>.97){toast("Qorningiz to‘q",2.5);return false}
  if(cost>0&&!ecoOut(cost,"Ovqat: "+name)){toast("Pul yetmaydi",3);return false}
  needs.food=Math.min(1,needs.food+gain);saveNeeds();saveWallet();tone(740,.12,"triangle",.14);
  toast(name+(cost?" · −"+som(cost):"")+" · ovqat "+Math.round(needs.food*100)+"%",3);return true;
}
function needSleep(cost,name){
  if(needs.rest>.9){toast("Hali charchamagansiz",2.5);return false}
  if(cost>0&&!ecoOut(cost,name)){toast("Pul yetmaydi",3);return false}
  needs.rest=1;needs.food=Math.max(.15,needs.food-NEED.sleepFood);saveNeeds();saveWallet();skipTime(NEED.sleepHours*60);
  toast("Dam oldingiz ("+NEED.sleepHours+" soat). Hozir "+clkTxt()+(cost?" · −"+som(cost):""),4);return true;
}
const needHome=()=>walk&&myHomes().find(h=>Math.hypot(h.x-walk.x,h.y-walk.y)<4);
function needActs(){return needsOn()&&walk&&walk.phase==="walk"&&needHome()?[["n-sleep","Uxlash"],["n-eat","Uyda ovqatlanish · "+som(NEED.homeMeal[1])]]:[]}
function needAct(k){
  if(k==="n-sleep")needSleep(0,"Uyda dam olish");
  else if(k==="n-eat")needEat(NEED.homeMeal[0],NEED.homeMeal[1],NEED.homeMeal[2]);
  actText="~";
}
function needsSheet(){
  const s=sheet("Holatim"),list=el("div",null,"list");s.append(list);
  if(!needsOn()){list.append(el("p","Ehtiyojlar o‘chirilgan yoki siz shaharda emassiz (Sozlama → Ehtiyojlar).","note"));return}
  const row=(a,b)=>{const c=el("div",null,"card2");list.append(c);c.append(el("b",a),el("span",b))};
  row("Ovqat",Math.round(needs.food*100)+"% · to‘liq qorin "+Math.round(NEED.foodMin/60)+" o‘yin soatiga yetadi");
  row("Kuch",Math.round(needs.rest*100)+"% · to‘liq dam "+Math.round(NEED.restMin/60)+" o‘yin soatiga yetadi");
  list.append(el("p","Ovqat: do‘kon yoki nonvoyxonaga mashinada to‘xtang, yoki uyingiz eshigi oldida “Uyda ovqatlanish”. Uyqu: uyingiz eshigi oldida “Uxlash” (bepul).","note"));
  for(const m of NEED.meals)btn(list,m[0]+" (yetkazib berish) · "+som(Math.round(m[1]*NEED.deliveryK)),()=>{needEat(m[0],Math.round(m[1]*NEED.deliveryK),m[2]);needsSheet()},wallet.money>=m[1]*NEED.deliveryK?"":"off");
  btn(list,"Mehmonxonada tunash · "+som(NEED.hotel),()=>{needSleep(NEED.hotel,"Mehmonxona");needsSheet()},wallet.money>=NEED.hotel?"":"off");
  if(needs.food<.2||needs.rest<.2)btn(list,"103: tez yordam chaqirish (bepul, "+NEED.ambHours+" soat)",()=>{$("sheet").hidden=true;needAmbulance("o‘z chaqiruvingiz bilan")});
  list.append(el("p","Tez yordam chaqiruvlari: "+(needs.amb||0)+". Ovqat yoki kuch tugasa, tez yordam o‘zi keladi.","note"));
}
/* 9.30 da narxlar real bo'ldi: eski saqlashdagi pul boshlang'ich summadan kam bo'lsa, bir marta to'ldiriladi */
(()=>{let f=null;try{f=localStorage.getItem("td-eco")}catch(e){}
  if(f!=="2"){if(wallet.money<PR.start){ecoIn(PR.start-wallet.money,"Narxlar yangilandi: boshlang‘ich pul");saveWallet()}try{localStorage.setItem("td-eco","2")}catch(e){}}})();
