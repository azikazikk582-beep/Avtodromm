/* ---- M9: bank — omonat va kredit. Stavka va chegaralar data/game.json → bank.
   Naqd pul faqat Economy orqali o'zgaradi; omonat va qarz acct ichida, "td-bank" kalitida saqlanadi.
   Kun almashganda (soat 00:00) bankDay(): omonatga foiz, kredit bo'yicha kunlik to'lov.
   9.28: bank binosi (NBU minorasi, kredit faqat shu yerda), soat o'chiq bo'lsa ham kun hisobi (bankTick),
   o'yin yopiq turgan sutkalar uchun omonat foizi (bankOffline), to'lovga naqd yetmasa omonatdan undirish.
   9.29: mashina garovi (bankPledgeMax, bankSeize), bank ichki zali (bankEnter/bankLeave/bankPaint), minora uzoqdan ko'rinadi (nbuPaint).
   9.30: real stavkalar (yillik foiz / 365, bir o'yin kuni = bir kun), garovli kredit alohida stavka va muddat bilan, uy garovi ("h1"...). ---- */
const BANK=GAME_DATA.bank;
const acct=Object.assign({dep:0,loan:0,inst:0,left:0,miss:0,day:0,t:0,seen:0,pledge:null,hist:[]},Store.read("td-bank",'{}'));
{const f=v=>Number.isFinite(+v)?Math.max(0,Math.round(+v)):0;for(const k of["dep","loan","inst","left","miss","day","seen"])acct[k]=f(acct[k]);acct.t=Number.isFinite(+acct.t)?Math.min(1440,Math.max(0,+acct.t)):0;if(!Array.isArray(acct.hist))acct.hist=[];if(typeof acct.pledge!=="string"||!acct.loan)acct.pledge=null}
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
/* garov: haydalmayotgan o'z mashinasi, bozor qiymatining BANK.ltv qismi (10 mingga yaxlitlanadi) */
const pledgeHome=id=>HOMES.find(h=>h.id===id&&biz.homes.includes(id));
const pledgeName=id=>{const h=HOMES.find(h=>h.id===id);return h?h.n:(CARS.find(c=>c.id===id)||{n:id}).n};
function bankPledgeMax(id){
  if(!id)return 0;
  const h=pledgeHome(id);if(h)return Math.min(BANK.pledgeMax,Math.floor(h.price*BANK.ltvHome/10000)*10000);
  if(!gar.cars[id]||id===gar.car||Object.keys(gar.cars).length<2)return 0;
  return Math.min(BANK.pledgeMax,Math.floor(carValue(id,carCond(id))*BANK.ltv/10000)*10000);
}
const bankRate=()=>acct.pledge?BANK.pledgeRate:BANK.loanRate;
function bankLoan(a,pledge){
  a=bankAmt(a);if(a<BANK.minOp)return"min";if(acct.loan>0)return"active";if(bankBlocked())return"blocked";
  if(pledge){if(a>bankPledgeMax(pledge))return"limit"}else if(a>bankLimit())return"limit";
  if(!ecoIn(a,pledge?"Garovli kredit olindi":"Kredit olindi"))return"err";
  acct.pledge=pledge||null;
  {const term=pledge?BANK.pledgeTerm:BANK.term;acct.loan=a;acct.inst=Math.ceil(a/term);acct.left=term;acct.miss=0}bankLog("loan",a);saveBank();saveWallet();EventBus.emit("bank",acct);return"ok";
}
function bankRepay(a){
  a=Math.min(bankAmt(a),acct.loan);if(a<=0)return"min";
  if(!ecoOut(a,"Kredit to‘landi"))return"funds";
  acct.loan-=a;if(acct.loan<=0)bankClear();
  bankLog("pay",a);saveBank();saveWallet();EventBus.emit("bank",acct);return"ok";
}
const bankClear=()=>{acct.loan=0;acct.inst=0;acct.left=0;acct.miss=0;acct.pledge=null};
/* to'lov BANK.blockAfter marta o'tkazilsa garovdagi mashina bankka o'tadi: qiymati qarzdan chegiriladi, ortgani naqd qaytariladi.
   Oxirgi mashina olinmaydi (o'yinchi mashinasiz qolmasin) */
function bankSeize(){
  const id=acct.pledge;if(!id||acct.loan<=0)return false;
  const home=HOMES.find(h=>h.id===id);let v;const nm=pledgeName(id);
  if(home){
    if(!biz.homes.includes(id)){acct.pledge=null;return false}
    v=home.price;biz.homes=biz.homes.filter(x=>x!==id);saveBiz();
  }else{
    if(!gar.cars[id]){acct.pledge=null;return false}
    if(Object.keys(gar.cars).length<2)return false;
    v=carValue(id,carCond(id));const cur=gar.car===id;
    delete gar.cars[id];if(cur)gar.car=Object.keys(gar.cars)[0];
    saveGar();if(cur){try{repaint()}catch(e){}}
  }
  const rest=acct.loan-v;
  bankLog("seize",v);
  if(rest>0){acct.loan=rest;acct.pledge=null;acct.inst=Math.ceil(rest/Math.max(1,acct.left||1));toast("Garov bankka o‘tdi: "+nm+". Qolgan qarz "+som(rest),6)}
  else{bankClear();if(rest<0)ecoIn(-rest,"Garov sotuvidan ortgan pul");toast("Garov bankka o‘tdi: "+nm+". Qarz yopildi"+(rest<0?", ortgani qaytarildi: "+som(-rest):""),6)}
  EventBus.emit("bank-seize",{id,v});return true;
}
/* bir o'yin kuni o'tdi */
function bankDay(){
  acct.day++;
  if(acct.dep>0){const i=Math.round(acct.dep*BANK.depRate);if(i>0){acct.dep=Math.min(BANK.depMax,acct.dep+i);bankLog("int",i)}}
  if(acct.loan>0){
    const intr=Math.round(acct.loan*bankRate()),part=Math.min(acct.loan,acct.inst||acct.loan),pay=part+intr;
    if(ecoOut(pay,"Kredit: kunlik to‘lov")){
      acct.loan-=part;acct.left=Math.max(0,acct.left-1);bankLog("pay",pay);
      if(acct.loan<=0){bankClear();toast("Kredit to‘liq yopildi",4)}
      else toast("Kredit to‘lovi: −"+som(pay)+" · qoldi "+som(acct.loan),4);
    }else if(acct.dep>=pay){
      /* naqd yetmadi: to'lov omonatdan undiriladi (jarimasiz) */
      acct.dep-=pay;acct.loan-=part;acct.left=Math.max(0,acct.left-1);bankLog("dpay",pay);
      if(acct.loan<=0){bankClear();toast("Kredit omonat hisobidan to‘liq yopildi",4)}
      else toast("Kredit to‘lovi omonatdan olindi: −"+som(pay),4);
    }else{
      const fee=Math.round(pay*BANK.lateFee);acct.loan+=intr+fee;acct.miss++;bankLog("miss",intr+fee);
      if(!(bankBlocked()&&bankSeize()))toast(bankBlocked()?"Kredit to‘lanmadi: yangi kredit yopildi. Qarz "+som(acct.loan):"Kredit to‘lovi uchun pul yetmadi: jarima "+som(fee),5);
    }
    saveWallet();
  }
  saveBank();EventBus.emit("bank-day",acct);
}
/* soat o'chirilgan yoki shahar xaritasidan tashqarida: o'yin vaqti alohida sanaladi, 1440 daqiqa = 1 kun */
function bankTick(dt){
  if(nav&&nav.bank&&Math.hypot(car.x-nav.x,car.y-nav.y)<75){nav=null;toast("Bankka yetdingiz. Mashinadan tushib, binoga kiring",4)}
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
const nbuNear=()=>{const q=LEVELS[lv].real&&nbuAt();return !!(q&&walk&&!BKIN&&Math.hypot(q.x-walk.x,q.y-walk.y)<BANK.door)};
function bankSheet(at){
  at=at===true;
  const s=sheet(at?"O‘zbekiston Milliy banki":"Bank · Hisobim"),list=el("div",null,"list");s.append(list);
  if(bankOffGain>0&&!bankSheet.told){bankSheet.told=1;list.append(el("p","O‘yin yopiq turgan kunlar uchun omonat foizi: +"+som(bankOffGain),"note"))}
  const row=(n,v)=>{const b=el("div",null,"card2");b.append(el("span",n),el("b",String(v)));list.append(b)};
  const msg={min:"Eng kam summa "+som(BANK.minOp),max:"Omonat chegarasi "+som(BANK.depMax),funds:"Pul yetarli emas",active:"Avval joriy kreditni yoping",blocked:"To‘lov kechikkani uchun yangi kredit berilmaydi",limit:"Kredit chegarasidan oshadi",err:"Amal bajarilmadi"};
  const run=fn=>{const r=fn();if(r==="ok"){tone(880,.1,"triangle",.14)}else toast(msg[r]||msg.err,3);bankSheet(at)};
  const pct=v=>(v*100).toFixed(1).replace(".0","")+"%",yr=v=>(v*365*100).toFixed(1).replace(".0","").replace(".",",")+"%";
  row("Haydovchi",(me_.name||"—")+" · "+LEVELNAMES[levelNo()][1]+" · ★ "+me_.stars);
  row("Naqd pul",som(wallet.money));
  list.append(el("p","Omonat · yiliga "+yr(BANK.depRate)+" (har kuni hisoblanadi)","note"));
  row("Omonatda",som(acct.dep));
  {const r=el("div",null,"pair");list.append(r);
    for(const a of BANK.steps)btn(r,"+ "+som(a),()=>run(()=>bankDep(a)),wallet.money>=a?"":"off");
    btn(r,"Hammasini qo‘yish",()=>run(()=>bankDep(Math.min(wallet.money,BANK.depMax-acct.dep))),wallet.money>=BANK.minOp?"":"off");
    const r2=el("div",null,"pair");list.append(r2);
    for(const a of BANK.steps)btn(r2,"− "+som(a),()=>run(()=>bankWd(a)),acct.dep>=a?"":"off");
    btn(r2,"Hammasini yechish",()=>run(()=>bankWd(acct.dep)),acct.dep>0?"":"off")}
  list.append(el("p","Mikroqarz · yiliga "+yr(BANK.loanRate)+" · "+BANK.term+" kunga · chegara "+som(bankLimit()),"note"));
  if(acct.loan>0){
    row("Qarz",som(acct.loan));row("Kunlik to‘lov",som(Math.min(acct.loan,acct.inst)+Math.round(acct.loan*bankRate()))+" · "+acct.left+" kun qoldi · yiliga "+yr(bankRate()));
    if(acct.pledge)row("Garov",pledgeName(acct.pledge)+" · to‘lov "+BANK.blockAfter+" marta o‘tkazilsa bankka o‘tadi");
    if(acct.miss)row("O‘tkazib yuborilgan to‘lovlar",acct.miss+(bankBlocked()?" · yangi kredit yopiq":""));
    const r=el("div",null,"pair");list.append(r);
    btn(r,"To‘lash "+som(Math.min(BANK.repayStep,acct.loan)),()=>run(()=>bankRepay(BANK.repayStep)),wallet.money>=Math.min(BANK.repayStep,acct.loan)?"":"off");
    btn(r,"To‘liq yopish",()=>run(()=>bankRepay(acct.loan)),wallet.money>=acct.loan?"":"off");
  }else if(!at){
    list.append(el("p","Kredit faqat bank binosida rasmiylashtiriladi. Kartadagi “NBU” belgisiga boring, mashinadan tushing va “Bankka kirish”ni bosing.","note"));
    {const q=LEVELS[lv].real&&nbuAt();if(q)btn(list,"Bankka yo‘l ko‘rsatish",()=>{nav={x:q.x,y:q.y,n:"NBU",bank:1};$("sheet").hidden=true;start();toast("Yo‘l ko‘rsatilmoqda: bank (NBU)",3)})}
  }else{
    const r=el("div",null,"pair"),lim=bankLimit();list.append(r);
    for(const a of BANK.loanSteps)if(a<lim)btn(r,som(a)+" olish",()=>run(()=>bankLoan(a)),bankBlocked()?"off":"");
    btn(r,"Eng ko‘pi: "+som(lim),()=>run(()=>bankLoan(lim)),bankBlocked()?"off":"");
    const cars=Object.keys(gar.cars).concat(biz.homes).filter(id=>bankPledgeMax(id)>=BANK.minOp);
    list.append(el("p","Garovli kredit · yiliga "+yr(BANK.pledgeRate)+" · "+BANK.pledgeTerm+" kunga · mashina qiymatining "+pct(BANK.ltv)+" i, uy narxining "+pct(BANK.ltvHome)+" igacha"+(cars.length?"":" · garovga haydalmayotgan ikkinchi mashina yoki o‘z uyingiz kerak"),"note"));
    for(const id of cars){const m=bankPledgeMax(id),nm=pledgeName(id);
      btn(list,"Garov: "+nm+" → "+som(m),()=>run(()=>bankLoan(m,id)),bankBlocked()?"off":"")}
  }
  list.append(el("p","Foiz va kredit to‘lovi har o‘yin kuni (soat 00:00 da; soat o‘chiq bo‘lsa har 72 daqiqa o‘yinda) hisoblanadi. To‘lovga naqd yetmasa, omonatdan olinadi. Garovli kreditda to‘lov "+BANK.blockAfter+" marta o‘tkazilsa garov bankka o‘tadi. O‘yin yopiq turgan har sutka uchun 1 kunlik omonat foizi qo‘shiladi (ko‘pi bilan "+BANK.offMax+" kun). Hozir "+clkTxt()+" · "+(acct.day+1)+"-kun.","note"));
  if(acct.hist.length){const nm={dep:"Omonatga",wd:"Omonatdan",loan:"Kredit olindi",pay:"Kredit to‘lovi",int:"Omonat foizi",off:"Omonat foizi (o‘yin yopiq)",dpay:"Kredit to‘lovi (omonatdan)",seize:"Garov bankka o‘tdi",miss:"To‘lanmadi: foiz va jarima"};
    for(const h of acct.hist.slice(0,6))row((h.d+1)+"-kun · "+(nm[h.t]||h.t),som(h.a))}
  row("Bajarilgan buyurtmalar",wallet.done);row("Uy va do‘konlar",biz.homes.length+" uy · "+Object.keys(biz.shops).length+" do‘kon");
}
/* NBU minorasi: NBU_TOWER (tools/m9/nbu_tower.js) dan alohida mesh sifatida quriladi (shahar bo'laklariga kirmaydi).
   Yaqinda oddiy chiziladi; 95 m dan uzoqda "mo'ljal" rejimida: uzoq proyeksiya, chuqurlik orqaga surilgan, tuman fogCap bilan cheklangan,
   shuning uchun minora shahar ustida xira siluet bo'lib ko'rinadi. Oq fasad panellariga qavat bo'ylab oyna tasmalari chiziladi. */
let nbuMesh=null;
function nbuPaint(e,t,vf,asp,S){
  const q=LEVELS[lv].real&&nbuAt();if(!q||!gl||METIN||BKIN)return;
  if(!nbuMesh){const o=[];nbuBuild(o,REAL.bld.find(b=>b[3]==="nbu"));nbuMesh=upload(o)}
  const d=Math.hypot(e[0]-q.x,e[2]-q.y);
  if(d<=BANK.farAt){if(seen(q.x,q.y,40))paint(nbuMesh,I);return}
  if(d>BANK.farMax)return;
  const fx=t[0]-e[0],fz=t[2]-e[2],l=Math.hypot(fx,fz)||1;if(((q.x-e[0])*fx+(q.y-e[2])*fz)/l<-40)return;   /* kamera orqasida */
  gl.uniformMatrix4fv(loc.vp,false,viewProj(e,t,vf,asp,BANK.farMax+300));gl.uniform1f(loc.fogCap,BANK.fogCap);gl.uniform1f(loc.beamK,0);gl.depthRange(.9998,.999985);
  paint(nbuMesh,I);
  gl.depthRange(0,1);gl.uniform1f(loc.fogCap,1);gl.uniformMatrix4fv(loc.vp,false,viewProj(e,t,vf,asp));
}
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
/* ---- bank ichki zali: xaritadan tashqarida quriladi (metro bekati kabi), piyoda u yerga ko'chiriladi.
   Mahalliy o'qlar: x zal bo'ylab (eshik x=+12 da), z ko'ndalang (kassa z<-4 da), pol y=0. ---- */
const BK={ox:-600,oy:-900,hall:null,back:null,fog:[.9,.88,.84]};
function bkHall(){
  const t=[],C=rgb,wall=C("#efe9dc"),floor=C("#cfc8ba"),tile=C("#b3ac9f"),wood=C("#7a5a3a"),top=C("#e9e2d2"),blue=C("#1d5f8a"),white=C("#f6f4ee"),dark=C("#23272e"),gold=C("#c9a24a");
  miB(t,-12.3,-.3,-7.3,12.3,0,7.3,floor);for(let x=-12;x<12;x+=3)miB(t,x,0,-.5,x+1.5,.012,.5,tile);
  miB(t,-12.3,4.6,-7.3,12.3,4.9,7.3,white);for(let x=-9;x<=9;x+=6)for(const z of[-2.5,2.5])miB(t,x-1.2,4.52,z-.25,x+1.2,4.6,z+.25,C("#fff1c2",3));
  miB(t,-12.3,0,-7.3,12.3,4.6,-7,wall);miB(t,-12.3,0,7,12.3,4.6,7.3,wall);miB(t,-12.3,0,-7.3,-12,4.6,7.3,wall);
  miB(t,12,0,-7.3,12.3,4.6,-1.3,wall);miB(t,12,0,1.3,12.3,4.6,7.3,wall);miB(t,12,2.6,-1.3,12.3,4.6,1.3,wall);
  miB(t,12.1,0,-1.3,12.2,2.6,1.3,C("#9fc4d8",2.6));miB(t,12.02,0,-.04,12.12,2.6,.04,dark);
  for(const s of[-1,1]){miB(t,-12,.0,s*6.96,12,.12,s*7,gold);miB(t,-12,3.9,s*6.96,12,4.0,s*7,gold)}
  miB(t,-9.5,0,-4.6,9.5,1.08,-4,wood);miB(t,-9.6,1.08,-4.7,9.6,1.16,-3.9,top);
  miB(t,-9.5,2.7,-4.35,9.5,3.5,-4.1,blue);
  [-6,0,6].forEach((x,k)=>{miText(t,x,3.3,-4.1,"KASSA "+(k+1),.09,white);
    for(const p of[x-2.9,x+2.9])miB(t,p-.05,1.16,-4.35,p+.05,2.7,-4.25,dark);
    miB(t,x-.45,1.16,-4.3,x+.45,1.5,-4.22,C("#dfe6ea"));
    const z=-5.5,sh=["#2f5d9e","#8c3f52","#2f8f58"][k];
    miB(t,x-.24,.75,z-.2,x+.24,1.42,z+.2,C(sh));miB(t,x-.14,1.44,z-.14,x+.14,1.72,z+.14,C("#e0b48f"));miB(t,x-.15,1.66,z-.15,x+.15,1.78,z+.15,C("#2b2220"));
    miB(t,x-.5,1.16,-5.0,x+.5,1.2,-4.75,dark);miB(t,x-.3,1.2,-4.95,x+.3,1.6,-4.9,C("#8fd0ff",2.6))});
  miText(t,0,4.25,-7,"NBU",.2,gold);
  for(const x of[-7,-1,5]){miB(t,x-1.6,0,5.2,x+1.6,.45,5.9,dark);miB(t,x-1.6,.45,5.75,x+1.6,.95,5.9,dark)}
  for(const x of[9.2,10.4]){miB(t,x-.4,0,6.3,x+.4,1.9,6.95,C("#dfe6ea"));miB(t,x-.28,1.05,6.26,x+.28,1.55,6.3,C("#8fd0ff",2.6));miB(t,x-.28,.75,6.2,x+.28,.9,6.3,dark)}
  return upload(t);
}
function bkSolid(wx,wy){
  const x=wx-BK.ox,z=wy-BK.oy;
  if(Math.abs(x)>11.6||Math.abs(z)>6.6)return true;
  if(z<-3.6)return true;
  if(z>4.9&&x>-8.9&&x<6.9)return true;
  if(z>5.9&&x>8.5&&x<11.1)return true;
  return false;
}
function bankEnter(){
  if(!walk||BKIN||METIN||walk.phase!=="walk")return false;
  if(!BK.hall)BK.hall=bkHall();
  BKIN=true;BK.back={x:walk.x,y:walk.y,a:walk.a};
  walk.x=BK.ox+8;walk.y=BK.oy;walk.a=Math.PI;walk.cam=Math.PI;walk.v=0;washing=false;eye=look=null;actText="~";$("app").classList.add("metro");
  tone(660,.1,"triangle",.12);toast("O‘zbekiston Milliy banki · kassaga boring",3.5);EventBus.emit("bank-enter",acct);return true;
}
function bankLeave(){
  if(!BKIN)return;BKIN=false;eye=look=null;actText="~";$("app").classList.remove("metro");
  if(walk&&BK.back){walk.x=BK.back.x;walk.y=BK.back.y;walk.a=BK.back.a;walk.cam=undefined;walk.v=0}
}
function bankActs(){
  if(!walk||walk.phase!=="walk")return[];
  if(!BKIN)return nbuNear()&&!METIN?[["bank","Bankka kirish"]]:[];
  const x=walk.x-BK.ox,z=walk.y-BK.oy,o=[];
  if(z<-2&&Math.abs(x)<9.6)o.push(["b-desk","Kassaga murojaat"]);
  if(x>8.8&&Math.abs(z)<3)o.push(["b-out","Ko‘chaga chiqish"]);
  return o;
}
function bankAct(k){
  if(k==="bank")bankEnter();
  else if(k==="b-desk"){stick={x:0,y:0};bankSheet(true)}
  else if(k==="b-out")bankLeave();
}
function bankPaint(S){
  if(!BKIN||!gl)return;if(!BK.hall)BK.hall=bkHall();
  gl.uniform1f(loc.lum,1.05);gl.uniform3fv(loc.sky,BK.fog);gl.uniform1f(loc.beamK,0);
  paint(BK.hall,tr(BK.ox,0,BK.oy));
  const x_=[];paintWalker(x_,true);
  if(x_.length){gl.bindBuffer(gl.ARRAY_BUFFER,dyn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(x_),gl.DYNAMIC_DRAW);paint({b:dyn,n:x_.length/10},I)}
  gl.uniform1f(loc.lum,S.lum);gl.uniform3fv(loc.sky,S.sky);
}
