/* ---- M9 (1-qadam): bank — omonat va kredit. Stavka va chegaralar data/game.json → bank.
   Naqd pul faqat Economy orqali o'zgaradi; omonat va qarz acct ichida, "td-bank" kalitida saqlanadi.
   Kun almashganda (soat 00:00) bankDay(): omonatga foiz, kredit bo'yicha kunlik to'lov. ---- */
const BANK=GAME_DATA.bank;
const acct=Object.assign({dep:0,loan:0,inst:0,left:0,miss:0,day:0,hist:[]},Store.read("td-bank",'{}'));
{const f=v=>Number.isFinite(+v)?Math.max(0,Math.round(+v)):0;for(const k of["dep","loan","inst","left","miss","day"])acct[k]=f(acct[k]);if(!Array.isArray(acct.hist))acct.hist=[]}
const saveBank=()=>{Store.write("td-bank",acct)};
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
    }else{
      const fee=Math.round(pay*BANK.lateFee);acct.loan+=intr+fee;acct.miss++;bankLog("miss",intr+fee);
      toast(bankBlocked()?"Kredit to‘lanmadi: yangi kredit yopildi. Qarz "+som(acct.loan):"Kredit to‘lovi uchun pul yetmadi: jarima "+som(fee),5);
    }
    saveWallet();
  }
  saveBank();EventBus.emit("bank-day",acct);
}
function bankSheet(){
  const s=sheet("Bank · Hisobim"),list=el("div",null,"list");s.append(list);
  const row=(n,v)=>{const b=el("div",null,"card2");b.append(el("span",n),el("b",String(v)));list.append(b)};
  const msg={min:"Eng kam summa "+som(BANK.minOp),max:"Omonat chegarasi "+som(BANK.depMax),funds:"Pul yetarli emas",active:"Avval joriy kreditni yoping",blocked:"To‘lov kechikkani uchun yangi kredit berilmaydi",limit:"Kredit chegarasidan oshadi",err:"Amal bajarilmadi"};
  const run=fn=>{const r=fn();if(r==="ok"){tone(880,.1,"triangle",.14)}else toast(msg[r]||msg.err,3);bankSheet()};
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
  }else{
    const r=el("div",null,"pair");list.append(r),lim=bankLimit();
    for(const a of[1000000,5000000])if(a<lim)btn(r,som(a)+" olish",()=>run(()=>bankLoan(a)),bankBlocked()?"off":"");
    btn(r,"Eng ko‘pi: "+som(lim),()=>run(()=>bankLoan(lim)),bankBlocked()?"off":"");
  }
  list.append(el("p","Foiz va kredit to‘lovi har o‘yin kuni (soat 00:00 da) hisoblanadi. Hozir "+clkTxt()+" · "+(acct.day+1)+"-kun.","note"));
  if(acct.hist.length){const nm={dep:"Omonatga",wd:"Omonatdan",loan:"Kredit olindi",pay:"Kredit to‘lovi",int:"Omonat foizi",miss:"To‘lanmadi: foiz va jarima"};
    for(const h of acct.hist.slice(0,6))row((h.d+1)+"-kun · "+(nm[h.t]||h.t),som(h.a))}
  row("Bajarilgan buyurtmalar",wallet.done);row("Uy va do‘konlar",biz.homes.length+" uy · "+Object.keys(biz.shops).length+" do‘kon");
}
