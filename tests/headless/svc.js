// 9.32: avtoservis va yoqilg'i shoxobchasi (benzin, metan, elektr zaryad)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:420}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join('|')));
await p.addInitScript(()=>{try{if(!sessionStorage.getItem('i')){sessionStorage.setItem('i','1');localStorage.setItem('td-clock','600')}}catch(e){}});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(9000);await p.fill('input[maxlength]','Azik');await p.click('text=Kirish');await p.waitForTimeout(2500);await p.click('text=boshlash');await p.waitForTimeout(1500);await p.click('text=Shahar va taksi');await p.waitForTimeout(5000);
const ev=c=>p.evaluate(c=>window.T.ev(c),c);let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'OK   ':'FAIL ')+n)};
const near=(a,b,e=.02)=>Math.abs(a-b)<e;
const S=JSON.parse(await ev('JSON.stringify(PR.service)')),F=JSON.parse(await ev('JSON.stringify(PR.fuel)'));
const card=t=>p.locator('#sheet .card2:has-text("'+t+'") button');
const lift=async()=>{await p.waitForTimeout(5600)};   // ko'targich 4,6 soniya ishlaydi
const bal=()=>ev('Economy.balance()');
// ---- yoqilg'i ----
await ev('order=null;ride=null;job=null;wallet.money=1000000;wallet.benzin=10;wallet.gaz=5;saveWallet();openPlace("benzin");0');await p.waitForTimeout(400);
ok('benzin shoxobchasi kartasi: narx ma’lumotdan ('+F.benzin+')',await p.locator('text=Benzin shoxobchasi').count()>=1&&await p.locator('button:has-text("10 litr")').count()===1);
await p.locator('button:has-text("10 litr")').click();await p.waitForTimeout(400);
ok('10 litr: bak +10, pul −'+10*F.benzin,near(await ev('wallet.benzin'),20)&&await ev('wallet.money')===1000000-10*F.benzin&&await bal()===await ev('wallet.money'));
await ev('openPlace("benzin");0');await p.waitForTimeout(300);await p.locator('button:has-text("To‘liq quyish")').click();await p.waitForTimeout(400);
ok('to‘liq quyish: bak 40 litr, pul −'+20*F.benzin,near(await ev('wallet.benzin'),40)&&await ev('wallet.money')===1000000-30*F.benzin);
{const m=await ev('wallet.money');await ev('openPlace("benzin");0');await p.waitForTimeout(300);await p.locator('button:has-text("To‘liq quyish")').click();await p.waitForTimeout(400);
ok('bak to‘la bo‘lsa pul olinmaydi',await ev('wallet.money')===m&&near(await ev('wallet.benzin'),40))}
await ev('wallet.money=20000;wallet.benzin=10;openPlace("benzin");0');await p.waitForTimeout(300);await p.locator('button:has-text("10 litr")').click();await p.waitForTimeout(400);
ok('pul 20 000: yetgan qismi quyiladi, balans 0, manfiy emas',near(await ev('wallet.benzin'),10+20000/F.benzin)&&await ev('wallet.money')===0);
await ev('wallet.money=5000;wallet.benzin=10;openPlace("benzin");0');await p.waitForTimeout(300);await p.locator('button:has-text("10 litr")').click();await p.waitForTimeout(400);
ok('pul yarim litrga ham yetmasa hech narsa olinmaydi',near(await ev('wallet.benzin'),10)&&await ev('wallet.money')===5000);
await ev('wallet.money=1000000;wallet.gaz=5;openPlace("gaz");0');await p.waitForTimeout(300);await p.locator('button:has-text("10 m³")').click();await p.waitForTimeout(400);
ok('metan 10 m³: pul −'+10*F.gaz+', yoqilg‘i turi gazga o‘tadi',near(await ev('wallet.gaz'),15)&&await ev('wallet.money')===1000000-10*F.gaz&&await ev('wallet.use')==='gaz');
ok('yoqilg‘i xarajati daftarga yozilgan',await ev('Economy.ledger().filter(t=>t.r==="fuel").length')>=4);
// ---- elektr zaryad ----
if(await ev('CARS.some(c=>c.ev)')){const car0=await ev('gar.car');
  await ev('gar.cars=Array.from(new Set(gar.cars.concat("shamol")));gar.car="shamol";wallet.zaryad=20;wallet.money=1000000;evTick();openPlace("benzin");0');await p.waitForTimeout(400);
  const evOn=await ev('isEv()');
  if(evOn){ok('elektromobilda shoxobcha zaryadlash kartasini ochadi',await p.locator('text=Zaryadlash shoxobchasi').count()>=1);
    const btns=await p.locator('#card button, .card button').allTextContents().catch(()=>[]);
    await ev('(()=>{const need=TANK.zaryad-wallet.zaryad;wallet.__z=need;return 0})()');
    await p.locator('button:has-text("To‘liq")').first().click();await p.waitForTimeout(400);
    ok('to‘liq zaryad: 40 kVt·soat × '+F.zaryad,near(await ev('wallet.zaryad'),60)&&await ev('wallet.money')===1000000-40*F.zaryad)}
  else console.log('     elektromobil tanlanmadi, zaryad sinovi o‘tkazib yuborildi');
  await ev('gar.car="'+car0+'";gar.cars=gar.cars.filter(x=>x!=="shamol");evTick();wallet.use="benzin";0')}
else console.log('     o‘yinda elektromobil yo‘q (CARS da ev mashina yo‘q): zaryad sinalmadi');
// ---- avtoservis ----
await ev('wallet.money=5000000;wallet.damage=10;wallet.oil=.5;wallet.tyre=.5;wallet.flat=1;wallet.dirt=.5;car.v=0;openPlace("servis");0');await p.waitForTimeout(500);
ok('avtoservis oynasi: 5 ta xizmat',await p.locator('#sheet .card2').count()===5);
ok('ta’mir narxi = shikast % × '+S.repairPct,(await card('Ta’mirlash').textContent()).replace(/\D/g,'')===String(10*S.repairPct));
await card('Ta’mirlash').click();await p.waitForTimeout(300);
ok('ta’mir: pul darhol yechiladi, ko‘targich ishlaydi',await ev('wallet.money')===5000000-10*S.repairPct&&await ev('!!lift'));
await lift();ok('ko‘targichdan keyin shikast 0',await ev('wallet.damage')===0&&await ev('lift')===null);
let m=5000000-10*S.repairPct;
await ev('serviceSheet();0');await p.waitForTimeout(300);
ok('shikast yo‘q bo‘lsa “Hozircha kerak emas”',(await card('Ta’mirlash').textContent()).includes('kerak emas'));
await card('Ta’mirlash').click();await p.waitForTimeout(300);ok('kerak bo‘lmagan xizmat pul olmaydi',await ev('wallet.money')===m&&await ev('lift')===null);
await card('Moy almashtirish').click();await p.waitForTimeout(300);m-=S.oil;await lift();
ok('moy almashtirish: −'+S.oil+', moy yangi',await ev('wallet.money')===m&&await ev('wallet.oil')===0);
await ev('serviceSheet();0');await p.waitForTimeout(300);await card('Teshilgan shina').click();await p.waitForTimeout(300);m-=S.flat;await lift();
ok('teshilgan shina: −'+S.flat,await ev('wallet.money')===m&&!await ev('wallet.flat'));
await ev('wallet.flat=1;serviceSheet();0');await p.waitForTimeout(300);await card('G‘ildirak almashtirish').click();await p.waitForTimeout(300);m-=S.tyres;await lift();
ok('g‘ildirak almashtirish: −'+S.tyres+', teshik ham tuzaladi',await ev('wallet.money')===m&&await ev('wallet.tyre')===0&&!await ev('wallet.flat'));
await ev('serviceSheet();0');await p.waitForTimeout(300);await card('Ustada yuvish').click();await p.waitForTimeout(300);m-=S.wash;await lift();
ok('ustada yuvish: −'+S.wash+', kir 0',await ev('wallet.money')===m&&await ev('wallet.dirt')===0);
await ev('wallet.money=1000;wallet.oil=.5;serviceSheet();0');await p.waitForTimeout(300);await card('Moy almashtirish').click();await p.waitForTimeout(400);
ok('pul yetmasa xizmat ko‘rsatilmaydi, balans o‘zgarmaydi',await ev('wallet.money')===1000&&await ev('wallet.oil')===.5&&await ev('lift')===null);
ok('servis xarajati daftarda, balans hamyon bilan teng',await ev('Economy.ledger().filter(t=>t.r==="service").length')>=5&&await bal()===await ev('wallet.money'));
await ev('$("sheet").hidden=true;wallet.money=500000;wallet.oil=0;wallet.damage=0;wallet.tyre=0;wallet.flat=0;wallet.dirt=0;wallet.benzin=18;wallet.gaz=8;wallet.use="benzin";saveWallet();0');
ok('sahifa xatolari yo‘q',errs.length===0);if(errs.length)console.log(JSON.stringify(errs));
console.log(fails?('XATO: '+fails):'HAMMASI O‘TDI');await b.close()})();
