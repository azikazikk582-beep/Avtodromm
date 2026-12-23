// 9.30: real narxlar (data/game.json -> prices): tarif, yoqilg'i, jarima, mashina, uy, yo'l haqi
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:420}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join('|')));
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(9000);await p.fill('input[maxlength]','Azik');await p.click('text=Kirish');await p.waitForTimeout(2500);await p.click('text=boshlash');await p.waitForTimeout(1500);await p.click('text=Shahar va taksi');await p.waitForTimeout(5000);
const ev=c=>p.evaluate(c=>window.T.ev(c),c);let fails=0;await ev('setg.pace=0;setg.needs=0;0');   // real tezlikda tekshiriladi
const ok=(n,c)=>{if(!c)fails++;console.log((c?'OK   ':'FAIL ')+n)};
ok('yangi o‘yinchi 500 000 so‘m bilan boshlaydi',await ev('wallet.money')===500000);
ok('benzin 14 100, metan 5 700 so‘m',await ev('PRICE.benzin')===14100&&await ev('PRICE.gaz')===5700);
ok('metro va avtobus 2 500 so‘m',await ev('MET.fare')===2500&&await ev('BUS.fare')===2500);
ok('taksi: eng kam narx 5 000 (4 600 yaxlitlangan)',await ev('fareFor(0)')===5000&&await ev('fareFor(50)')===5000);
ok('taksi: 600 m = 12 km·1 050 + 24 daq·500 = 24 600 → 25 000',await ev('fareFor(600)')===25000);
ok('taksi: 1 km = 41 000; kuryer 1,3 baravar; VIP 2,5 baravar',await ev('fareFor(1000)')===41000&&await ev('fareFor(1000,PR.taxi.courierK)')===53000&&await ev('fareFor(1000,PR.taxi.vipK)')===103000);
ok('BHM 440 000; qizil chiroq 2 BHM, tezlik 1 BHM',await ev('PR.bhm')===440000&&await ev('PR.bhm*PR.fine.red')===880000&&await ev('PR.bhm*PR.fine.speed')===440000);
const kv=await ev('carValue("kobalt",carCond("kobalt"))');
ok('Kobalt (2021) bozor qiymati 90–140 mln oralig‘ida: '+kv,kv>=90e6&&kv<=140e6);
const mv=await ev('(()=>{const had=!!gar.cars.matiz;if(!had)gar.cars.matiz={};const v=carValue("matiz",carCond("matiz"));if(!had)delete gar.cars.matiz;return v})()');
ok('Matiz (2012) bozor qiymati 24–40 mln oralig‘ida: '+mv,mv>=24e6&&mv<=40e6);
ok('garajda Matiz 31 mln (ikkilamchi bozor medianasi), Kobalt bepul boshlang‘ich',await ev('CARS.find(c=>c.id==="matiz").price')===31e6&&await ev('CARS.find(c=>c.id==="kobalt").price')===0);
ok('kvartira 990 mln (60 m² × 16,5 mln), ijarasi kuniga 260 000 (oyiga ~7,8 mln)',await ev('HOMES[0].price')===990e6&&await ev('HOMES[0].rent')===260000);
ok('bank: mikroqarz yiliga 27,5%, garovli 22%, omonat 18,4%',Math.abs(await ev('BANK.loanRate*365')-.275)<.002&&Math.abs(await ev('BANK.pledgeRate*365')-.22)<.002&&Math.abs(await ev('BANK.depRate*365')-.184)<.002);
ok('mikroqarz chegarasi 96 mln (o‘rtacha oylik 12 mln × 8), zaryad 2 500 so‘m/kVt·soat',await ev('BANK.loanMax')===96e6&&await ev('PRICE.zaryad')===2500);
ok('daromad tezligi: Real ×1 = 41 000, ×3 = 123 000; sozlanmagan bo‘lsa ×3',await ev('fareFor(1000)')===41000&&await ev('(()=>{setg.pace=1;const a=fareFor(1000);setg.pace=null;const b=paceK();setg.pace=0;return a===123000&&b===3})()'));
// yoqilg'i sotib olish: 10 litr = 141 000
await ev('wallet.money=1000000;wallet.benzin=5;0');
const fuelOk=await ev('(()=>{const m0=wallet.money;const l=10;wallet.benzin+=l;const r=ecoOut(l*PRICE.benzin,"fuel");return r&&m0-wallet.money===141000})()');
ok('10 litr benzin 141 000 so‘m turadi',fuelOk);
{await ev('wallet.use="benzin";wallet.benzin=20;0');const use=await ev('PR.fuelUse.benzin*1000'),cost=use*14100,fare=await ev('fareFor(1000)');
ok('1 km yo‘lga 1,5 l benzin (7,5 l/100 km × 20), narxi '+cost+' < taksi haqi '+fare,use===1.5&&cost<fare*.6)}
// jarima: politsiya to'xtatganda BHM bo'yicha, lekin naqddan ko'p emas
await ev('wallet.money=5000000;tlog.push("Qizil chiroqda o‘tdingiz");0');
const fine=await ev('Math.min(wallet.money,PR.bhm*(tlog.slice(-6).some(m=>/qizil/i.test(m))?PR.fine.red:PR.fine.speed))');
ok('qizil chiroqdan keyin jarima 880 000',fine===880000);
// uy ijarasi oynasi
await ev('biz.homes=[];biz.rent=[];wallet.money=1000000;bizSheet();0');await p.waitForTimeout(400);
ok('Biznes oynasida “Ijaraga olish” va “Sotib olish” bor',await p.locator('#sheet button:has-text("Ijaraga olish")').count()===await ev('HOMES.length')&&await p.locator('#sheet button:has-text("Sotib olish · 990")').count()===1);
await p.locator('#sheet button:has-text("Ijaraga olish")').first().click();await p.waitForTimeout(400);
ok('ijaraga olish: birinchi kun haqi yechiladi, uy ro‘yxatga tushadi',await ev('wallet.money')===1000000-260000&&await ev('biz.rent.includes("h1")'));
ok('“Ijarani to‘xtatish” tugmasi chiqadi',await p.locator('#sheet button:has-text("Ijarani to‘xtatish")').count()===1);
await p.locator('#sheet button:has-text("Ijarani to‘xtatish")').click();await p.waitForTimeout(300);ok('ijara to‘xtatiladi',await ev('biz.rent.length')===0);
await ev('garageMenu&&0');
ok('sahifa xatolari yo‘q',errs.length===0);if(errs.length)console.log(JSON.stringify(errs));
console.log(fails?('XATO: '+fails):'HAMMASI O‘TDI');await b.close()})();
