/* ---- M9: bank — omonat va kredit. Stavka va chegaralar data/game.json → bank.
   Naqd pul faqat Economy orqali o'zgaradi; omonat va qarz acct ichida, "td-bank" kalitida saqlanadi.
   Kun almashganda (soat 00:00) bankDay(): omonatga foiz, kredit bo'yicha kunlik to'lov.
   9.28: bank binosi (NBU minorasi, kredit faqat shu yerda), soat o'chiq bo'lsa ham kun hisobi (bankTick),
   o'yin yopiq turgan sutkalar uchun omonat foizi (bankOffline), to'lovga naqd yetmasa omonatdan undirish. ---- */
const BANK=GAME_DATA.bank;
const acct=Object.assign({dep:0,loan:0,inst:0,left:0,miss:0,day:0,t:0,seen:0,hist:[]},Store.read("td-bank",'{}'));
{const f=v=>Number.isFinite(+v)?Math.max(0,Math.round(+v)):0;for(const k of["dep","loan","inst","left","miss","day","seen"])acct[k]=f(acct[k]);acct.t=Number.isFinite(+acct.t)?Math.min(1440,Math.max(0,+acct.t)):0;if(!Array.isArray(acct.hist))acct.hist=[]}
const saveBank=()=>{acct.seen=Date.now();Store.write("td-bank",acct)};
function bankLog(t,a){acct.hist.unshift({t,a:Math.round(a),d:acct.day});if(acct.hist.length>14)acct.hist.length=14}
const bankAmt=a=>Number.isFinite(a)&&a>0?Math.floor(a):0;
const bankBlocked=()=>acct.miss>=BANK.blockAfter;
/* kredit chegarasi: daraja (yulduz) oshgani sari ko'payadi */
function bankLimit(){return Math.min(BANK.loanMax,BANK.loanBase+BANK.loanPerStar*(me_.stars||0))}
function bankDep(a){
  a=bankAmt(a);if(a<BANK.minOp)return"min";if(acct.dep+a>BANK.depMax)return"max";
  if(!ecoOut(a,"Omonatga qo‘yildi"))return"funds";
  acct.dep+=a;bankLog("dep",a);saveBank();saveWallet();EventBus.emit("bank",acct);return"ok";
}
function bankWd(a){
  a=bankAmt(a);if(a<=0)return"min";if(a>acct.dep)return"funds";
  acct.dep-=a;if(!ecoIn(a,"Omonatdan yechildi")){acct.dep+=a;return"err"}
  bankLog("wd",a);saveBank();saveWallet();EventBus.emit("bank",acct);return"ok";
}
function bankLoan(a){
  a=bankAmt(a);if(a<BANK.minOp)return"min";if(acct.loan>0)return"active";if(bankBlocked())return"blocked";if(a>bankLimit())return"limit";
  if(!ecoIn(a,"Kredit olindi"))return"err";
  acct.loan=a;acct.inst=Math.ceil(a/BANK.term);acct.left=BANK.term;acct.miss=0;bankLog("loan",a);saveBank();saveWallet();EventBus.emit("bank",acct);return"ok";
}
function bankRepay(a){
  a=Math.min(bankAmt(a),acct.loan);if(a<=0)return"min";
  if(!ecoOut(a,"Kredit to‘landi"))return"funds";
  acct.loan-=a;if(acct.loan<=0){acct.loan=0;acct.inst=0;acct.left=0;acct.miss=0}
  bankLog("pay",a);saveBank();saveWallet();EventBus.emit("bank",acct);return"ok";
}
/* bir o'yin kuni o'tdi */
function bankDay(){
  acct.day++;
  if(acct.dep>0){const i=Math.round(acct.dep*BANK.depRate);if(i>0){acct.dep=Math.min(BANK.depMax,acct.dep+i);bankLog("int",i)}}
  if(acct.loan>0){
    const intr=Math.round(acct.loan*BANK.loanRate),part=Math.min(acct.loan,acct.inst||acct.loan),pay=part+intr;
    if(ecoOut(pay,"Kredit: kunlik to‘lov")){
      acct.loan-=part;acct.left=Math.max(0,acct.left-1);bankLog("pay",pay);
      if(acct.loan<=0){acct.loan=0;acct.inst=0;acct.left=0;acct.miss=0;toast("Kredit to‘liq yopildi",4)}
      else toast("Kredit to‘lovi: −"+som(pay)+" · qoldi "+som(acct.loan),4);
    }else if(acct.dep>=pay){
      /* naqd yetmadi: to'lov omonatdan undiriladi (jarimasiz) */
      acct.dep-=pay;acct.loan-=part;acct.left=Math.max(0,acct.left-1);bankLog("dpay",pay);
      if(acct.loan<=0){acct.loan=0;acct.inst=0;acct.left=0;acct.miss=0;toast("Kredit omonat hisobidan to‘liq yopildi",4)}
      else toast("Kredit to‘lovi omonatdan olindi: −"+som(pay),4);
    }else{
      const fee=Math.round(pay*BANK.lateFee);acct.loan+=intr+fee;acct.miss++;bankLog("miss",intr+fee);
      toast(bankBlocked()?"Kredit to‘lanmadi: yangi kredit yopildi. Qarz "+som(acct.loan):"Kredit to‘lovi uchun pul yetmadi: jarima "+som(fee),5);
    }
    saveWallet();
  }
  saveBank();EventBus.emit("bank-day",acct);
}
/* soat o'chirilgan yoki shahar xaritasidan tashqarida: o'yin vaqti alohida sanaladi, 1440 daqiqa = 1 kun */
function bankTick(dt){
  if(LEVELS[lv].town&&setg.clock)return;
  const h0=Math.floor(acct.t/60);acct.t+=dt*(20/60);
  if(acct.t>=1440){acct.t-=1440;bankDay()}else if(Math.floor(acct.t/60)!==h0)saveBank();
}
/* o'yin yopiq turgan har to'liq sutka uchun 1 kunlik omonat foizi (ko'pi bilan BANK.offMax kun). Kredit to'lovi yopiq paytda olinmaydi */
function bankOffline(now){
  const last=acct.seen;acct.seen=now;if(!last||now<=last)return 0;
  const days=Math.min(BANK.offMax,Math.floor((now-last)/864e5));if(days<=0||acct.dep<=0)return 0;
  let add=0;for(let k=0;k<days;k++){const i=Math.round((acct.dep+add)*BANK.depRate);add+=i}
  add=Math.min(add,BANK.depMax-acct.dep);if(add<=0)return 0;
  acct.dep+=add;bankLog("off",add);Store.write("td-bank",acct);return add;
}
const bankOffGain=bankOffline(Date.now());
document.addEventListener("visibilitychange",()=>{if(document.hidden)saveBank()});
/* bank binosi: xaritadagi "nbu" turidagi bino markazi */
let nbuPos;function nbuAt(){if(nbuPos===undefined){const b=REAL.bld.find(b=>b[3]==="nbu");if(!b)nbuPos=null;else{const p=b[1],n=p.length/2;let x=0,y=0;for(let i=0;i<n;i++){x+=p[i*2]*.1;y+=p[i*2+1]*.1}nbuPos={x:x/n,y:y/n,n:b[2]}}}return nbuPos}
const nbuNear=()=>{const q=LEVELS[lv].real&&nbuAt();return !!(q&&walk&&Math.hypot(q.x-walk.x,q.y-walk.y)<BANK.door)};
function bankSheet(at){
  at=at===true;
  const s=sheet(at?"O‘zbekiston Milliy banki":"Bank · Hisobim"),list=el("div",null,"list");s.append(list);
  if(bankOffGain>0&&!bankSheet.told){bankSheet.told=1;list.append(el("p","O‘yin yopiq turgan kunlar uchun omonat foizi: +"+som(bankOffGain),"note"))}
  const row=(n,v)=>{const b=el("div",null,"card2");b.append(el("span",n),el("b",String(v)));list.append(b)};
  const msg={min:"Eng kam summa "+som(BANK.minOp),max:"Omonat chegarasi "+som(BANK.depMax),funds:"Pul yetarli emas",active:"Avval joriy kreditni yoping",blocked:"To‘lov kechikkani uchun yangi kredit berilmaydi",limit:"Kredit chegarasidan oshadi",err:"Amal bajarilmadi"};
  const run=fn=>{const r=fn();if(r==="ok"){tone(880,.1,"triangle",.14)}else toast(msg[r]||msg.err,3);bankSheet(at)};
  const pct=v=>(v*100).toFixed(1).replace(".0","")+"%";
  row("Haydovchi",(me_.name||"—")+" · "+LEVELNAMES[levelNo()][1]+" · ★ "+me_.stars);
  row("Naqd pul",som(wallet.money));
  list.append(el("p","Omonat · kuniga "+pct(BANK.depRate)+" foiz","note"));
  row("Omonatda",som(acct.dep));
  {const r=el("div",null,"pair");list.append(r);
    for(const a of[100000,1000000])btn(r,"+ "+som(a),()=>run(()=>bankDep(a)),wallet.money>=a?"":"off");
    btn(r,"Hammasini qo‘yish",()=>run(()=>bankDep(Math.min(wallet.money,BANK.depMax-acct.dep))),wallet.money>=BANK.minOp?"":"off");
    const r2=el("div",null,"pair");list.append(r2);
    for(const a of[100000,1000000])btn(r2,"− "+som(a),()=>run(()=>bankWd(a)),acct.dep>=a?"":"off");
    btn(r2,"Hammasini yechish",()=>run(()=>bankWd(acct.dep)),acct.dep>0?"":"off")}
  list.append(el("p","Kredit · kuniga "+pct(BANK.loanRate)+" foiz · "+BANK.term+" kunga · chegara "+som(bankLimit()),"note"));
  if(acct.loan>0){
    row("Qarz",som(acct.loan));row("Kunlik to‘lov",som(Math.min(acct.loan,acct.inst)+Math.round(acct.loan*BANK.loanRate))+" · "+acct.left+" kun qoldi");
    if(acct.miss)row("O‘tkazib yuborilgan to‘lovlar",acct.miss+(bankBlocked()?" · yangi kredit yopiq":""));
    const r=el("div",null,"pair");list.append(r);
    btn(r,"To‘lash "+som(Math.min(500000,acct.loan)),()=>run(()=>bankRepay(500000)),wallet.money>=Math.min(500000,acct.loan)?"":"off");
    btn(r,"To‘liq yopish",()=>run(()=>bankRepay(acct.loan)),wallet.money>=acct.loan?"":"off");
  }else if(!at){
    list.append(el("p","Kredit faqat bank binosida rasmiylashtiriladi. Kartadagi “NBU” belgisiga boring, mashinadan tushing va “Bankka kirish”ni bosing.","note"));
  }else{
    const r=el("div",null,"pair"),lim=bankLimit();list.append(r);
    for(const a of[1000000,5000000])if(a<lim)btn(r,som(a)+" olish",()=>run(()=>bankLoan(a)),bankBlocked()?"off":"");
    btn(r,"Eng ko‘pi: "+som(lim),()=>run(()=>bankLoan(lim)),bankBlocked()?"off":"");
  }
  list.append(el("p","Foiz va kredit to‘lovi har o‘yin kuni (soat 00:00 da; soat o‘chiq bo‘lsa har 72 daqiqa o‘yinda) hisoblanadi. To‘lovga naqd yetmasa, omonatdan olinadi. O‘yin yopiq turgan har sutka uchun 1 kunlik omonat foizi qo‘shiladi (ko‘pi bilan "+BANK.offMax+" kun). Hozir "+clkTxt()+" · "+(acct.day+1)+"-kun.","note"));
  if(acct.hist.length){const nm={dep:"Omonatga",wd:"Omonatdan",loan:"Kredit olindi",pay:"Kredit to‘lovi",int:"Omonat foizi",off:"Omonat foizi (o‘yin yopiq)",dpay:"Kredit to‘lovi (omonatdan)",miss:"To‘lanmadi: foiz va jarima"};
    for(const h of acct.hist.slice(0,6))row((h.d+1)+"-kun · "+(nm[h.t]||h.t),som(h.a))}
  row("Bajarilgan buyurtmalar",wallet.done);row("Uy va do‘konlar",biz.homes.length+" uy · "+Object.keys(biz.shops).length+" do‘kon");
}
/* NBU minorasi: NBU_TOWER (tools/m9/nbu_tower.js) dan quriladi. Oq fasad panellariga qavat bo'ylab oyna tasmalari chiziladi. realMesh ichida chaqiriladi */
function nbuBuild(o,b){
  const p=b[1],n=p.length/2;let cx=0,cy=0;for(let i=0;i<n;i++){cx+=p[i*2]*.1;cy+=p[i*2+1]*.1}cx/=n;cy/=n;
  const BAND=3.4,glass=[.27,.4,.52],
    clip=(q,y,up)=>{const r=[];for(let i=0;i<q.length;i++){const A=q[i],B=q[(i+1)%q.length],ia=(A[1]>=y)===up,ib=(B[1]>=y)===up;if(ia)r.push(A);if(ia!==ib){const t=(y-A[1])/(B[1]-A[1]);r.push([A[0]+(B[0]-A[0])*t,y,A[2]+(B[2]-A[2])*t])}}return r};
  for(const g of NBU_TOWER){const col=[g[0]/255,g[1]/255,g[2]/255,1],white=Math.min(g[0],g[1],g[2])>200,v=g[3];
    for(let i=0;i<v.length;i+=9){const q=[];for(let k=0;k<9;k+=3)q.push([cx+v[i+k]*.1,v[i+k+1]*.1,cy+v[i+k+2]*.1]);
      const my=(q[0][1]+q[1][1]+q[2][1])/3,c=[cx,my,cy],e1=sub(q[1],q[0]),e2=sub(q[2],q[0]),nr=cross(e1,e2),ar=Math.hypot(...nr)/2;
      if(white&&ar>40&&Math.abs(nr[1])/(2*ar)<.2){
        const y0=Math.min(q[0][1],q[1][1],q[2][1]),y1=Math.max(q[0][1],q[1][1],q[2][1]);
        for(let k=Math.floor(y0/BAND);k*BAND<y1;k++){const s=clip(clip(q,k*BAND,true),(k+1)*BAND,false);if(s.length<3)continue;
          const gl=k%2===1&&k*BAND>14;poly(o,s,gl?[...glass,k%4===1?2:1]:col,[cx,(k+.5)*BAND,cy])}
      }else poly(o,q,col,c)}}
}
