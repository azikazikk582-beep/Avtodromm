// M9 bank: omonat, kredit, kunlik foiz va to'lov, jarima, bloklash, saqlash, bank binosi (NBU), soat o'chiq rejim, yopiq kunlar foizi
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:420}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join('|')));
await p.addInitScript(()=>{try{if(!sessionStorage.getItem('i')){sessionStorage.setItem('i','1');localStorage.setItem('td-clock','720')}}catch(e){}});
const boot=async()=>{await p.waitForTimeout(9000);if(await p.locator('button:has-text("Kirish")').first().isVisible().catch(()=>false)){await p.fill('input[maxlength]','Azik');await p.click('text=Kirish');await p.waitForTimeout(2500)}await p.click('text=boshlash');await p.waitForTimeout(1500);await p.click('text=Shahar va taksi');await p.waitForTimeout(4000)};
await p.goto('file://'+process.argv[2]);await boot();
// sinov o'z stavkalari bilan ishlaydi (data/game.json dagi real stavkalarga bog'liq bo'lmasligi uchun)
const TESTBANK={depRate:.005,depMax:50000000,loanRate:.012,pledgeRate:.012,term:10,pledgeTerm:10,loanBase:2000000,loanPerStar:100000,loanMax:30000000,pledgeMax:30000000,lateFee:.05,blockAfter:3,minOp:10000,ltv:.6,ltvHome:.75,steps:[100000,1000000],loanSteps:[1000000,5000000],repayStep:500000};
const setBank=()=>p.evaluate(c=>window.T.ev('Object.assign(BANK,'+c+');0'),JSON.stringify(TESTBANK));await setBank();
const T=(f,a)=>p.evaluate(f,a);let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'OK   ':'FAIL ')+n)};
const S=()=>T(()=>{const B=window.T.bank(),a=B.acct;return{m:window.T.w().money,dep:a.dep,loan:a.loan,inst:a.inst,left:a.left,miss:a.miss,day:a.day,lim:B.bankLimit(),blk:B.bankBlocked()}});
const C=(fn,a)=>T(([fn,a])=>window.T.bank()[fn](a),[fn,a]);
await T(()=>{window.T.w().money=1000000;window.T.bank().me().stars=0});
let s=await S();ok('boshida omonat va qarz yo‘q, chegara 2 000 000',s.dep===0&&s.loan===0&&s.lim===2000000);
ok('naqddan ko‘p qo‘yib bo‘lmaydi',await C('bankDep',1500000)==='funds'&&(await S()).m===1000000);
ok('eng kam summadan kam, manfiy va NaN rad etiladi',await C('bankDep',5000)==='min'&&await C('bankDep',-100000)==='min'&&await C('bankDep',NaN)==='min'&&(await S()).dep===0);
ok('omonatga qo‘yish: naqd kamayadi, omonat oshadi',await C('bankDep',600000)==='ok'&&(s=await S()).m===400000&&s.dep===600000);
ok('omonatdan ortiq yechib bo‘lmaydi',await C('bankWd',700000)==='funds'&&(await S()).dep===600000);
ok('omonatdan yechish',await C('bankWd',100000)==='ok'&&(s=await S()).m===500000&&s.dep===500000);
await C('bankDay');s=await S();
ok('kunlik foiz 0,5%: 500 000 → 502 500, naqd o‘zgarmaydi',s.dep===502500&&s.m===500000&&s.day===1);
ok('omonat chegarasi 50 000 000',await T(()=>{const B=window.T.bank();window.T.w().money=60000000;const r=B.bankDep(55000000);window.T.w().money=500000;return r})==='max');
ok('chegaradan ortiq kredit berilmaydi',await C('bankLoan',2500000)==='limit'&&(await S()).loan===0);
ok('yulduz oshsa chegara oshadi (10 yulduz → 3 000 000)',await T(()=>{const B=window.T.bank();B.me().stars=10;const l=B.bankLimit();B.me().stars=0;return l})===3000000);
ok('kredit olish: naqd oshadi, qarz yoziladi, 10 kunga',await C('bankLoan',2000000)==='ok'&&(s=await S()).m===2500000&&s.loan===2000000&&s.inst===200000&&s.left===10);
ok('qarz bor paytda ikkinchi kredit berilmaydi',await C('bankLoan',100000)==='active');
await T(()=>{window.T.bank().acct.dep=0});
await C('bankDay');s=await S();
ok('kunlik to‘lov: 200 000 + 1,2% foiz (24 000) yechildi',s.m===2500000-224000&&s.loan===1800000&&s.left===9&&s.miss===0);
await T(()=>{window.T.w().money=1000});const before=await S();
await C('bankDay');s=await S();
const intr=Math.round(1800000*0.012),fee=Math.round((200000+intr)*0.05);
ok('pul yetmasa: naqd tegilmaydi, qarzga foiz va jarima qo‘shiladi',s.m===1000&&s.loan===1800000+intr+fee&&s.miss===1&&s.left===9);
await C('bankDay');await C('bankDay');s=await S();
ok('3 marta o‘tkazilsa yangi kredit yopiladi',s.miss===3&&s.blk===true);
ok('naqddan ko‘p to‘lab bo‘lmaydi',await C('bankRepay',500000)==='funds'&&(await S()).loan===s.loan);
await T(()=>{window.T.w().money=5000000});const debt=(await S()).loan;
ok('qisman to‘lash qarzni kamaytiradi',await C('bankRepay',500000)==='ok'&&(s=await S()).loan===debt-500000&&s.m===4500000);
ok('qarzdan ko‘p so‘ralsa faqat qarz yechiladi, kredit yopiladi, blok ochiladi',await C('bankRepay',99000000)==='ok'&&(s=await S()).loan===0&&s.m===4500000-(debt-500000)&&s.miss===0&&s.blk===false&&s.inst===0);
ok('qarz yo‘q paytda to‘lov rad etiladi',await C('bankRepay',100000)==='min');
await T(()=>{window.T.w().money=10000000});await C('bankLoan',1000000);
let closed=false;for(let i=0;i<10;i++)await C('bankDay');s=await S();
ok('10 kunda kredit to‘liq yopiladi',s.loan===0&&s.left===0&&s.inst===0);
ok('balans hech qachon manfiy emas',s.m>=0&&s.dep>=0&&s.loan>=0);
await C('bankDep',2000000);const keep0=await S();
ok('td-bank saqlangan',await T(()=>JSON.parse(localStorage.getItem('td-bank')).dep)===keep0.dep);
const ev=c=>p.evaluate(c=>window.T.ev(c),c);
// 9.28: to'lovga naqd yetmasa omonatdan undiriladi
await T(()=>{const B=window.T.bank();B.acct.dep=0;window.T.w().money=3000000;B.bankLoan(1000000);B.bankDep(600000);window.T.w().money=500});
{const a=await S();await C('bankDay');const z=await S();const pay=100000+Math.round(1000000*0.012);
ok('naqd yetmasa to‘lov omonatdan olinadi, jarima yo‘q',z.m===500&&z.loan===900000&&z.miss===0&&z.dep===Math.round(600000*1.005)-pay&&z.left===9)}
await T(()=>{const B=window.T.bank();window.T.w().money=5000000;B.bankRepay(99000000);B.bankWd(B.acct.dep);window.T.w().money=10000000});
// soat o'chiq: bankTick o'zi kun sanaydi; soat yoqiq shaharda bankTick hech narsa qilmaydi
{const d0=(await S()).day;await ev('acct.t=1439.9;bankTick(1);0');const d1=(await S()).day;
ok('soat yoqiq (shahar): bankTick kun qo‘shmaydi',d1===d0);
await ev('setg.clock=false;acct.t=1439.9;bankTick(1);0');const d2=(await S()).day;await ev('setg.clock=true;0');
ok('soat o‘chiq: 1440 daqiqada bir kun o‘tadi',d2===d0+1&&await ev('acct.t<1'))}
// o'yin yopiq turgan sutkalar uchun omonat foizi
{const r=await ev('(()=>{acct.dep=1000000;const n=Date.now();acct.seen=n-3*864e5-5000;const a=bankOffline(n);acct.seen=n-30*864e5;const d1=acct.dep;const b=bankOffline(n);acct.seen=n-3600e3;const c=bankOffline(n);return JSON.stringify([a,acct.dep-d1,b,c,BANK.offMax])})()').then(JSON.parse);
let e7=0,d=1015075;for(let k=0;k<7;k++){const i=Math.round((d+e7)*0.005);e7+=i}
ok('3 sutka yopiq: 3 kunlik murakkab foiz (15 075)',r[0]===15075);ok('30 sutka yopiq: ko‘pi bilan 7 kun',r[4]===7&&r[2]===e7&&r[1]===e7);ok('bir sutkadan kam: foiz yo‘q',r[3]===0)}
await ev('acct.dep=2000000;saveBank();0');
// bank binosi
{const q=await ev('JSON.stringify(nbuAt())').then(JSON.parse);
ok('NBU binosi xaritada bor va ichiga kirib bo‘lmaydi',q&&q.x===1066&&q.y===862&&await ev('solid(1066,862)'));
await ev('car.x=1104;car.y=862;car.v=0;getOut();0');await p.waitForTimeout(2500);await ev('walk.x=1100;walk.y=862;0');await p.waitForTimeout(900);
ok('bino yonida piyoda: “Bankka kirish” tugmasi chiqadi',await p.locator('#acts >> text=Bankka kirish').count()===1);
await T(()=>window.T.bank().bankSheet());await p.waitForTimeout(300);
ok('telefonda kredit berilmaydi, binoga yo‘llaydi',await p.locator('#sheet button:has-text("Eng ko‘pi")').count()===0&&await p.locator('#sheet >> text=bank binosida').count()===1);
await p.locator('#sheet >> text=Yopish').click();await p.waitForTimeout(300);
ok('telefonda “Bankka yo‘l ko‘rsatish” tugmasi bor',await p.locator('#sheet button:has-text("Bankka yo‘l ko‘rsatish")').count()===1);
await p.locator('#sheet >> text=Yopish').click().catch(()=>{});await p.waitForTimeout(300);
// 9.29: ichki zal
await p.locator('#acts >> text=Bankka kirish').click();await p.waitForTimeout(900);
ok('“Bankka kirish” zalga olib kiradi',await ev('BKIN===true&&walk.x<-500'));
ok('zalda: kassa orti va devor yopiq, o‘rta ochiq',await ev('solid(BK.ox,BK.oy-5)&&solid(BK.ox+13,BK.oy)&&!solid(BK.ox,BK.oy)'));
ok('zal o‘rtasida amal yo‘q',JSON.parse(await ev('JSON.stringify(bankActs())')).length===0);
await ev('walk.x=BK.ox+1;walk.y=BK.oy-3;0');await p.waitForTimeout(900);
ok('kassa oldida “Kassaga murojaat” chiqadi',await p.locator('#acts >> text=Kassaga murojaat').count()===1);
await p.locator('#acts >> text=Kassaga murojaat').click();await p.waitForTimeout(400);
ok('kassada bank oynasi ochiladi, kredit tugmasi bor',await p.locator('#sheet >> text=O‘zbekiston Milliy banki').count()>=1&&await p.locator('#sheet button:has-text("Eng ko‘pi")').count()===1);
await p.locator('#sheet >> text=Yopish').click();await p.waitForTimeout(300);
await ev('walk.x=BK.ox+10;walk.y=BK.oy;0');await p.waitForTimeout(900);
await p.locator('#acts >> text=Ko‘chaga chiqish').click();await p.waitForTimeout(600);
ok('chiqishda piyoda bino yoniga qaytadi',await ev('BKIN===false&&Math.hypot(walk.x-1100,walk.y-862)<1'));
// 9.29: mashina garovi
{await ev('gar.cars.matiz=gar.cars.matiz||{};gar.car="kobalt";acct.dep=0;wallet.money=1000000;0');
const v=await ev('carValue("matiz",carCond("matiz"))'),mx=await ev('bankPledgeMax("matiz")');
ok('garov chegarasi = mashina qiymatining 60% i (10 mingga yaxlitlangan)',mx===Math.floor(v*0.6/10000)*10000&&mx>0);
ok('haydalayotgan mashina garovga olinmaydi',await ev('bankPledgeMax("kobalt")')===0);
ok('garov chegarasidan ortiq berilmaydi',await ev(`bankLoan(${mx+10000},"matiz")`)==='limit');
ok('garovli kredit beriladi, garov yoziladi',await ev(`bankLoan(${mx},"matiz")`)==='ok'&&await ev('acct.pledge')==='matiz'&&await ev('wallet.money')===1000000+mx);
ok('garovdagi mashina sotilmaydi',await ev('finishSale("matiz",500000,"t")')===false&&await ev('!!gar.cars.matiz'));
await ev('wallet.money=100;0');await ev('bankDay();bankDay();0');
ok('2 marta o‘tkazilganda mashina hali joyida',await ev('!!gar.cars.matiz&&acct.miss===2'));
const L=await ev('(()=>{const i=Math.round(acct.loan*BANK.loanRate),pay=Math.min(acct.loan,acct.inst)+i;return acct.loan+i+Math.round(pay*BANK.lateFee)})()');
await ev('bankDay();0');const z=JSON.parse(await ev('JSON.stringify({car:!!gar.cars.matiz,loan:acct.loan,pl:acct.pledge,m:wallet.money,miss:acct.miss,cur:gar.car})'));
ok('3-marta: mashina bankka o‘tadi, qiymati qarzdan chegiriladi',z.car===false&&z.pl===null&&z.cur==='kobalt'&&(L>v?(z.loan===L-v&&z.m===100):(z.loan===0&&z.m===100+(v-L)&&z.miss===0)));
console.log('   garov: qiymat',v,'qarz',L,'→ qoldi',z.loan,'naqd',z.m);
await ev('wallet.money=90000000;bankRepay(99000000);gar.cars.matiz={};wallet.money=1000000;0');
await ev(`bankLoan(${await ev('bankPledgeMax("matiz")')},"matiz");delete gar.cars.kobalt;gar.car="matiz";0`);
ok('oxirgi mashina olib qo‘yilmaydi',await ev('bankSeize()')===false&&await ev('!!gar.cars.matiz'));
await ev('gar.cars.kobalt={};gar.car="kobalt";wallet.money=90000000;bankRepay(99000000);0');
ok('to‘liq to‘langanda garov bo‘shaydi',await ev('acct.pledge===null&&acct.loan===0'));
await ev('delete gar.cars.matiz;saveGar();acct.dep=2000000;saveBank();wallet.money=10000000;saveWallet();0')}
// 9.30: uy garovi va ijara
{await ev('biz.homes=["h1"];biz.rent=[];wallet.money=1000000;acct.dep=0;0');
const hp=await ev('HOMES[0].price'),mx=await ev('bankPledgeMax("h1")');
ok('uy garovi chegarasi = uy narxining 75% i (pledgeMax bilan cheklangan)',mx===Math.min(TESTBANK.pledgeMax,Math.floor(hp*0.75/10000)*10000)&&mx>0);
ok('sotib olinmagan uy garovga olinmaydi',await ev('bankPledgeMax("h2")')===0);
ok('uy garovi bilan kredit beriladi',await ev(`bankLoan(${mx},"h1")`)==='ok'&&await ev('acct.pledge')==='h1');
await ev('wallet.money=100;bankDay();bankDay();bankDay();0');
const z=JSON.parse(await ev('JSON.stringify({h:biz.homes.includes("h1"),loan:acct.loan,pl:acct.pledge,m:wallet.money})'));
ok('3 marta o‘tkazilsa uy bankka o‘tadi, qarz yopiladi, ortgani qaytadi',z.h===false&&z.pl===null&&z.loan===0&&z.m>100);
await ev('biz.homes=[];biz.rent=["h1"];wallet.money=1000000;0');const rent=await ev('HOMES[0].rent');
ok('ijaradagi uy “mening uylarim”da',await ev('myHomes().length')===1);
await ev('bankDay();0');ok('kun almashganda ijara yechiladi',await ev('wallet.money')===1000000-rent&&await ev('biz.rent.length')===1);
await ev('wallet.money=10;bankDay();0');ok('ijaraga pul yetmasa uy bo‘shatiladi, naqd tegilmaydi',await ev('biz.rent.length')===0&&await ev('wallet.money')===10&&await ev('myHomes().length')===0);
await ev('biz.homes=[];biz.rent=[];saveBiz();wallet.money=10000000;acct.dep=2000000;saveBank();saveWallet();0')}
await ev('walk.x=1200;walk.y=1000;0');await p.waitForTimeout(900);
ok('binodan uzoqda tugma yo‘q',await p.locator('#acts >> text=Bankka kirish').count()===0)}
await ev('bankSheet(true);0');await p.waitForTimeout(300);await p.screenshot({path:'bank1.png'});
const keep=await S();
ok('Bank oynasi: omonat va kredit bo‘limlari ko‘rinadi',await p.locator('#sheet span:text-is("Omonatda")').count()===1&&await p.locator('#sheet button:has-text("Eng ko‘pi")').count()===1);
const m1=(await S()).m;await p.locator('#sheet button').filter({hasText:'+ 100'}).first().click();await p.waitForTimeout(400);
ok('oynadagi “+ 100 000” tugmasi ishlaydi',(s=await S()).m===m1-100000&&s.dep===keep.dep+100000);
await p.reload();await boot();await setBank();s=await S();
ok('qayta ochilganda omonat va naqd joyida',s.dep===keep.dep+100000&&s.m===m1-100000&&s.loan===0);
ok('sahifa xatolari yo‘q',errs.length===0);if(errs.length)console.log(JSON.stringify(errs));
console.log(fails?('XATO: '+fails):'HAMMASI O‘TDI');await b.close()})();
