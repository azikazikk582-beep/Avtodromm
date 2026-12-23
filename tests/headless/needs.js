// 9.31: ehtiyojlar (ochlik, kuch), ovqatlanish, uxlash, tez yordam, uyni ijaraga berish va sotish
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:420}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join('|')));
await p.addInitScript(()=>{try{if(!sessionStorage.getItem('i')){sessionStorage.setItem('i','1');localStorage.setItem('td-clock','600')}}catch(e){}});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(9000);await p.fill('input[maxlength]','Azik');await p.click('text=Kirish');await p.waitForTimeout(2500);await p.click('text=boshlash');await p.waitForTimeout(1500);await p.click('text=Shahar va taksi');await p.waitForTimeout(5000);
const ev=c=>p.evaluate(c=>window.T.ev(c),c);let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'OK   ':'FAIL ')+n)};
const near=(a,b,e=.012)=>Math.abs(a-b)<e;   // o'yin davom etadi, ehtiyojlar sekin kamayib turadi
ok('yangi o‘yinda ovqat va kuch to‘liq (bir necha soniya o‘yin o‘tgan)',await ev('needs.food')>.98&&await ev('needs.rest')>.98);
ok('eski saqlash belgisi qo‘yilgan (td-eco=2)',await ev('localStorage.getItem("td-eco")')==='2');
{const r=JSON.parse(await ev('(()=>{needs.food=1;needs.rest=1;needTick(60);return JSON.stringify([needs.food,needs.rest])})()'));
ok('1 daqiqa o‘yin = 20 o‘yin daqiqasi: ovqat −20/720, kuch −20/1200',near(r[0],1-20/720,1e-9)&&near(r[1],1-20/1200,1e-9))}
await ev('setg.needs=0;needs.food=.5;needTick(600);0');ok('sozlamada o‘chirilsa kamaymaydi',await ev('needs.food')===.5);await ev('setg.needs=1;0');
await ev('wallet.money=1000000;needs.food=.2;0');
ok('ovqatlanish: 30 000 yechiladi, ovqat +60%',await ev('needEat("Osh (1 porsiya)",30000,.6)')===true&&await ev('wallet.money')===970000&&near(await ev('needs.food'),.8));
await ev('needs.food=.99;0');ok('qorin to‘q bo‘lsa pul olinmaydi',await ev('needEat("Osh",30000,.6)')===false&&await ev('wallet.money')===970000);
await ev('needs.food=.2;wallet.money=1000;0');ok('pul yetmasa ovqat berilmaydi',await ev('needEat("Osh",30000,.6)')===false&&near(await ev('needs.food'),.2)&&await ev('wallet.money')===1000);
await ev('wallet.money=1000000;needs.rest=.3;needs.food=.9;gmin=600;0');
ok('uxlash: kuch 100%, 8 soat o‘tadi, ovqat −25%',await ev('needSleep(0,"Uyda dam olish")')===true&&near(await ev('needs.rest'),1)&&near(await ev('needs.food'),.65)&&Math.abs(await ev('gmin')-1080)<2&&await ev('wallet.money')===1000000);
await ev('needs.rest=.3;0');ok('mehmonxona: narxi ma’lumotdan yechiladi',await ev('needSleep(NEED.hotel,"Mehmonxona")')===true&&await ev('wallet.money')===1000000-await ev('NEED.hotel'));
{await ev('gmin=1300;needs.rest=.3;0');const d0=await ev('acct.day');await ev('needSleep(0,"Uyda")');ok('yarim tundan o‘tib uxlansa bank kuni almashadi',await ev('acct.day')===d0+1)}
// tez yordam
await ev('wallet.money=500000;needs.food=.0001;needs.rest=.9;gmin=600;0');const a0=await ev('needs.amb||0');await ev('needTick(30);0');await p.waitForTimeout(500);
ok('ovqat tugasa tez yordam keladi: bepul, 4 soat ketadi, holat 60% ga tiklanadi',await ev('wallet.money')===500000&&await ev('needs.amb')===a0+1&&near(await ev('needs.food'),.6)&&Math.abs(await ev('gmin')-840)<12&&await p.locator('text=Tez yordam (103)').count()>=1);
await p.locator('text=Davom etish').click();await p.waitForTimeout(400);
// do'konda ovqatlanish
await ev('needs.food=.3;wallet.money=500000;order=null;openPlace("shop");0');await p.waitForTimeout(400);
ok('do‘konda “Osh (1 porsiya) · 30 000” tugmasi bor',await p.locator('button:has-text("Osh (1 porsiya)")').count()===1);
await p.locator('button:has-text("Osh (1 porsiya)")').click();await p.waitForTimeout(400);
ok('tugma bosilganda ovqat oshadi va pul yechiladi',near(await ev('needs.food'),.9)&&await ev('wallet.money')===470000);
// Holatim oynasi
await ev('needs.food=.5;needs.rest=.5;needsSheet();0');await p.waitForTimeout(300);
ok('“Holatim” oynasi: yetkazib berish va mehmonxona tugmalari',await p.locator('#sheet button:has-text("yetkazib berish")').count()===3&&await p.locator('#sheet button:has-text("Mehmonxonada tunash")').count()===1);
await p.locator('#sheet >> text=Yopish').click();await p.waitForTimeout(200);
ok('hamyon satrida ovqat va kuch ko‘rinadi',/Ovqat \d+% · Kuch \d+%/.test(await ev('needTxt()')));
// uyni ijaraga berish va sotish
await ev('biz.homes=["h1"];biz.rent=[];biz.let=[];wallet.money=100000;acct.loan=0;acct.pledge=null;bizSheet();0');await p.waitForTimeout(400);
ok('o‘z uyida “Ijaraga berish” va “Sotish” tugmalari bor',await p.locator('#sheet button:has-text("Ijaraga berish")').count()===1&&await p.locator('#sheet button:has-text("Sotish · 940")').count()===1);
await p.locator('#sheet button:has-text("Ijaraga berish")').click();await p.waitForTimeout(300);
ok('ijaraga berilgan uydan foydalanib bo‘lmaydi',await ev('biz.let.includes("h1")')&&await ev('myHomes().length')===0);
await ev('bankDay();0');ok('kun almashganda ijara daromadi tushadi (260 000 × 0,9 = 234 000)',await ev('wallet.money')===334000);
await ev('acct.loan=1000000;acct.pledge="h1";bizSheet();0');await p.waitForTimeout(300);
ok('garovdagi uy sotilmaydi',await p.locator('#sheet button:has-text("Sotish · 940")').count()===0);
await ev('acct.loan=0;acct.pledge=null;bizSheet();0');await p.waitForTimeout(300);
await p.locator('#sheet button:has-text("Sotish · 940")').click();await p.waitForTimeout(300);
ok('sotish ikki bosishda: avval tasdiq so‘raladi',await ev('biz.homes.length')===1&&await p.locator('#sheet button:has-text("Tasdiqlang")').count()===1);
await p.locator('#sheet button:has-text("Tasdiqlang")').click();await p.waitForTimeout(300);
ok('uy sotildi: narxning 95% i tushdi (940 500 000)',await ev('biz.homes.length')===0&&await ev('biz.let.length')===0&&await ev('wallet.money')===334000+940500000);
await ev('biz.homes=[];biz.rent=[];biz.let=[];saveBiz();wallet.money=500000;saveWallet();needs.food=1;needs.rest=1;saveNeeds();0');
ok('sahifa xatolari yo‘q',errs.length===0);if(errs.length)console.log(JSON.stringify(errs));
console.log(fails?('XATO: '+fails):'HAMMASI O‘TDI');await b.close()})();
