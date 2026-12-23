// 9.32: kafe va restoranga piyoda kirish, zal, menyu, to'lov, vaqt, chiqish
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:420}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join('|')));
await p.addInitScript(()=>{try{if(!sessionStorage.getItem('i')){sessionStorage.setItem('i','1');localStorage.setItem('td-clock','600')}}catch(e){}});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(9000);await p.fill('input[maxlength]','Azik');await p.click('text=Kirish');await p.waitForTimeout(2500);await p.click('text=boshlash');await p.waitForTimeout(1500);await p.click('text=Shahar va taksi');await p.waitForTimeout(5000);
const ev=c=>p.evaluate(c=>window.T.ev(c),c);let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'OK   ':'FAIL ')+n)};
const near=(a,b,e=.012)=>Math.abs(a-b)<e;
ok('ma’lumotda kafe ro‘yxati va menyu bor',await ev('CAFE.list.length')>=100&&await ev('CAFE.menu.length')===4);
// har bir kafe yoniga piyoda yetib bo'ladimi: eshik radiusi ichida yurish mumkin bo'lgan nuqta bormi
const reach=JSON.parse(await ev(`(()=>{let ok=0;const bad=[];for(const c of CAFE.list){let f=false;
  for(let r=2;r<CAFE.door-1&&!f;r+=2)for(let a=0;a<6.28&&!f;a+=.4){const x=c[1]+Math.cos(a)*r,y=c[2]+Math.sin(a)*r;if(!rtSolid(x,y))f=[x,y]}
  if(f){ok++;c._p=f}else bad.push(c[0])}return JSON.stringify({ok,n:CAFE.list.length,bad})})()`));
console.log('     yetib boriladigan kafelar: '+reach.ok+'/'+reach.n+(reach.bad.length?' · yetib bo‘lmaydi: '+reach.bad.join(', '):''));
ok('kafelarning kamida 95% iga piyoda yetib bo‘ladi',reach.ok/reach.n>=.95);
// birinchi yetib boriladigan kafe yoniga piyoda boramiz
const c=JSON.parse(await ev('(()=>{const q=CAFE.list.find(q=>q._p);return JSON.stringify({0:q[0],_p:q._p})})()'));
await ev(`car.x=${c._p[0]};car.y=${c._p[1]};car.v=0;getOut();0`);await p.waitForTimeout(2500);await ev(`walk.x=${c._p[0]};walk.y=${c._p[1]};0`);await p.waitForTimeout(900);
ok('kafe yonida “Kirish: '+c[0]+'” tugmasi chiqadi',await p.locator('#acts button:has-text("Kirish: ")').count()===1);
await ev('walk.x=walk.x+400;0');await p.waitForTimeout(900);
const far=await ev('cafeNear()===null');await ev(`walk.x=${c._p[0]};walk.y=${c._p[1]};0`);await p.waitForTimeout(900);
ok('kafedan uzoqda tugma yo‘q',far);
await p.locator('#acts button:has-text("Kirish: ")').click();await p.waitForTimeout(900);
ok('zalga kirildi (CFIN), piyoda zal ichida',await ev('CFIN&&CFIN.n')===c[0]&&near(await ev('walk.x-CF.ox'),6.8,.6)&&await ev('!!CF.hall&&CF.hall.n>1000'));
ok('zal devori va peshtaxta qattiq, o‘rtasi bo‘sh',await ev('cfSolid(CF.ox,CF.oy)===false&&cfSolid(CF.ox-9,CF.oy)&&cfSolid(CF.ox,CF.oy-3.2)&&cfSolid(CF.ox-5,CF.oy+2.9)&&!cfSolid(CF.ox+6.8,CF.oy)'));
ok('zal ichida bank va metro tugmalari chiqmaydi',await p.locator('#acts >> text=Bankka kirish').count()===0);
await p.screenshot({path:'/home/claude/avt_m8/run/cafe_in.png'});
await ev('walk.x=CF.ox-1;walk.y=CF.oy-2.2;walk.a=-Math.PI/2;0');await p.waitForTimeout(900);
ok('peshtaxta oldida “Buyurtma berish” chiqadi',await p.locator('#acts >> text=Buyurtma berish').count()===1);
await p.screenshot({path:'/home/claude/avt_m8/run/cafe_desk.png'});
await ev('setg.needs=1;wallet.money=500000;needs.food=.2;needs.rest=.5;gmin=600;0');
await p.locator('#acts >> text=Buyurtma berish').click();await p.waitForTimeout(500);
ok('menyu oynasi: 4 ta taom',await p.locator('#sheet .card2').count()===4&&await p.locator('#sheet >> text=Osh (1 porsiya)').count()===1);
await p.locator('#sheet .card2:has-text("Osh (1 porsiya)") button').click();await p.waitForTimeout(500);
ok('osh: 30 000 yechildi, ovqat +60%, 20 daqiqa o‘tdi',await ev('wallet.money')===470000&&near(await ev('needs.food'),.8)&&Math.abs(await ev('gmin')-620)<3);
await ev('needs.food=.1;needs.rest=.5;gmin=600;cafeSheet();0');await p.waitForTimeout(300);
await p.locator('#sheet .card2:has-text("Restoran: 3 xil taom") button').click();await p.waitForTimeout(500);
ok('restoran taomi: 200 000 yechildi, ovqat 100%, kuch +10%, 60 daqiqa',await ev('wallet.money')===270000&&near(await ev('needs.food'),1)&&near(await ev('needs.rest'),.6)&&Math.abs(await ev('gmin')-660)<3);
ok('qorin to‘q bo‘lsa pul olinmaydi',await ev('cafeEat(1)')===false&&await ev('wallet.money')===270000);
await ev('needs.food=.2;wallet.money=5000;0');
ok('pul yetmasa taom berilmaydi, balans manfiy bo‘lmaydi',await ev('cafeEat(1)')===false&&await ev('wallet.money')===5000&&near(await ev('needs.food'),.2));
{await ev('wallet.money=500000;needs.food=.2;gmin=1430;0');const d0=await ev('acct.day');await ev('cafeEat(2)');ok('yarim tundan o‘tsa bank kuni almashadi',await ev('acct.day')===d0+1)}
await ev('$("sheet").hidden=true;walk.x=CF.ox+7;walk.y=CF.oy;0');await p.waitForTimeout(900);
ok('eshik oldida “Ko‘chaga chiqish” chiqadi',await p.locator('#acts >> text=Ko‘chaga chiqish').count()===1);
await p.locator('#acts >> text=Ko‘chaga chiqish').click();await p.waitForTimeout(700);
ok('ko‘chaga chiqildi: avvalgi joyga qaytdi',await ev('CFIN')===null&&near(await ev('walk.x'),c._p[0],.6)&&near(await ev('walk.y'),c._p[1],.6));
ok('ko‘chada kafedan tashqarida taom sotilmaydi',await ev('(()=>{needs.food=.2;return cafeEat(1)})()')===false);
// mashinaga o'tirsa holat tozalanadi
await p.locator('#acts button:has-text("Kirish: ")').click();await p.waitForTimeout(600);await ev('endWalk();0');
ok('endWalk kafe holatini tozalaydi',await ev('CFIN')===null);
await ev('wallet.money=500000;saveWallet();needs.food=1;needs.rest=1;saveNeeds();0');
ok('sahifa xatolari yo‘q',errs.length===0);if(errs.length)console.log(JSON.stringify(errs));
console.log(fails?('XATO: '+fails):'HAMMASI O‘TDI');await b.close()})();
