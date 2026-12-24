/* ---- M11 2-qadam (9.42): do'st mashinasi bilan to'qnashuv, svetoforlar mezbon bilan bir xil (townT), birgalikdagi poyga. ---- */
/* to'qnashuv: faqat yaqinlashayotganda hisoblanadi (bir joyda paydo bo'lgan o'yinchilar bir-biridan uzoqlasha oladi) */
function mpCrash(c){
  if(!MP.others.size)return null;const me=pt(c,1.3,0);let hit=null;
  for(const o of MP.others.values()){if(!o.lv||o.sx===undefined||o.w)continue;
    const d=Math.hypot(o.sx+Math.cos(o.sa)*1.3-me[0],o.sy+Math.sin(o.sa)*1.3-me[1]);
    if(d<MPC.hit&&o.pd!==undefined&&d<o.pd-1e-4)hit=o;o.pd=d}
  return hit?"Do‘stingiz mashinasiga urildingiz: "+hit.n:null;
}
/* poyga: boshlagan o'yinchi marrani tanlaydi, hamma uchun bir xil; natija yetib kelish vaqti bo'yicha */
function mpRaceStart(){
  if(!MP.conns.size){toast("Poyga uchun avval do‘stingiz bilan ulaning",3);return false}
  if(MP.race&&!MP.race.done){toast("Poyga davom etyapti",3);return false}
  rtInit();const me=lifeMe(),ok=RT.pois.filter(p=>{const d=Math.hypot(p.x-me[0],p.y-me[1]);return d>=MPC.race[0]&&d<=MPC.race[1]});
  if(!ok.length){toast("Yaqin atrofda marra topilmadi",3);return false}
  const p=ok[Math.floor(Math.random()*ok.length)],m={t:"race",k:MP.id+Date.now().toString(36),x:mpR(p.x),y:mpR(p.y),n:p.n,by:mpName(me_.name)};
  mpAll(m);mpRaceOn(m);return true;
}
function mpRaceOn(m){
  const x=mpNum(m.x,-6000,6000),y=mpNum(m.y,-6000,8000),k=String(m.k||"").slice(0,30);if(x===null||y===null||!k)return;
  MP.race={k,x,y,n:mpName(m.n).slice(0,16)||"Marra",t0:performance.now(),res:[],me:null,done:false};nav={x,y,n:"Poyga: "+MP.race.n};
  toast(mpName(m.by)+" poyga boshladi! Marra: "+MP.race.n,5);[523,523,784].forEach((f,i)=>tone(f,.18,"square",.12,i*.25));EventBus.emit("mp-race",k);
}
function mpRaceFin(id,n,s){
  const r=MP.race;if(!r||r.res.some(q=>q.id===id))return;
  r.res.push({id,n:mpName(n),s});r.res.sort((a,b)=>a.s-b.s);
  toast(mpName(n)+" marrada: "+s.toFixed(1)+" s ("+(r.res.findIndex(q=>q.id===id)+1)+"-o‘rin)",4);
  if(r.res.length>=MP.others.size+1){r.done=true;if(nav&&nav.x===r.x&&nav.y===r.y)nav=null;toast("Poyga tugadi. G‘olib: "+r.res[0].n,6);EventBus.emit("mp-race-end",r.k)}
}
function mpRaceTick(){
  const r=MP.race;if(!r||r.done||r.me!==null||walk)return;
  const me=pt(car,1.3,0);if(Math.hypot(r.x-me[0],r.y-me[1])>MPC.raceR)return;
  r.me=Math.round((performance.now()-r.t0)/100)/10;mpAll({t:"fin",k:r.k,id:MP.id,n:mpName(me_.name),s:r.me});mpRaceFin(MP.id,me_.name,r.me);
  [784,988,1319].forEach((f,i)=>tone(f,.2,"triangle",.16,i*.1));
}
function mpRaceStop(){if(MP.race&&!MP.race.done){MP.race.done=true;if(nav&&nav.x===MP.race.x&&nav.y===MP.race.y)nav=null}}
