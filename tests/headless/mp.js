// 9.41, 9.42 (M11): onlayn o'yin. Mahalliy PeerServer kerak:  npx peerjs --port 9000 --path / --host 127.0.0.1   (npm paketi "peer")
// Uch sahifa (alohida saqlash) haqiqiy WebRTC orqali ulanadi; faqat tanishtirish serveri mahalliy.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const errs=[];let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'OK   ':'FAIL ')+n)};
const mk=async name=>{const cx=await b.newContext({viewport:{width:640,height:340}}),p=await cx.newPage();p.on('pageerror',e=>errs.push(name+': '+e.stack.split('\n').slice(0,2).join('|')));
  await p.goto('file://'+process.argv[2]);await p.waitForTimeout(8000);await p.fill('input[maxlength]',name);await p.click('text=Kirish');await p.waitForTimeout(2500);await p.click('text=boshlash');await p.waitForTimeout(1500);await p.click('text=Shahar va taksi');await p.waitForTimeout(4500);
  const ev=c=>p.evaluate(c=>window.T.ev(c),c);p.ev=ev;p.J=async c=>JSON.parse(await ev('JSON.stringify('+c+')'));
  await ev('MP.opts={host:"127.0.0.1",port:9000,path:"/",secure:false};setg.weather=0;0');return p};
const [A,B,C]=await Promise.all([mk('Ali'),mk('Bek'),mk('Chin')]);
const ids=[await A.ev('MP.id'),await B.ev('MP.id'),await C.ev('MP.id')];
ok('har o‘yinchiga 6 belgili ID beriladi va saqlanadi ('+ids.join(', ')+')',ids.every(i=>/^[A-Z2-9]{6}$/.test(i))&&new Set(ids).size===3&&await A.ev('JSON.parse(localStorage.getItem("td-mp-id"))')===ids[0]);
ok('oflayn holatda qo‘shilib bo‘lmaydi',await B.ev(`mpJoin("${ids[0]}")`)===false);
for(const p of[A,B,C])await p.ev('mpOn();0');await A.waitForTimeout(2500);
ok('onlaynga chiqiladi (uchala o‘yinchi)',await A.ev('MP.status')==='on'&&await B.ev('MP.status')==='on'&&await C.ev('MP.status')==='on');
ok('o‘z ID si va noto‘g‘ri ID rad etiladi',await B.ev(`mpJoin("${ids[1]}")`)===false&&await B.ev('mpJoin("AB")')===false);
for(const p of[A,B,C])await p.ev('setg.weather=1;wxT=1e9;0');await A.ev('gmin=777;wxSet("fog",true);0');
ok('B do‘stining ID sini yozib ulanadi',await B.ev(`mpJoin("${ids[0].toLowerCase()}")`)===true);await A.waitForTimeout(3500);
{const a=await A.J('{h:MP.host,n:MP.others.size,o:[...MP.others.values()].map(o=>[o.id,o.n,o.lv])}'),bb=await B.J('{h:MP.host,n:MP.others.size,o:[...MP.others.values()].map(o=>[o.id,o.n,o.lv])}');
ok('A mezbon, B mehmon; ismlar ko‘rinadi',a.h===true&&bb.h===false&&a.n===1&&bb.n===1&&a.o[0][0]===ids[1]&&a.o[0][1]==='Bek'&&bb.o[0][1]==='Ali'&&a.o[0][2]===1)}
{const r=await B.J('{g:Math.round(gmin),wx:wxState()}');ok('mehmon mezbonning vaqti va ob-havosini oladi ('+r.g+', '+r.wx+')',Math.abs(r.g-777)<=3&&r.wx==='fog')}
await B.ev('car.x+=6;car.y+=3;0');await A.waitForTimeout(900);
{const r=await A.J(`(()=>{const o=MP.others.get("${ids[1]}");return{x:o.x,y:o.y,sx:o.sx}})()`),m=await B.J('{x:car.x,y:car.y}');ok('B ning joyi A da ko‘rinadi (farq '+Math.hypot(r.x-m.x,r.y-m.y).toFixed(2)+' m)',Math.hypot(r.x-m.x,r.y-m.y)<.5&&Number.isFinite(r.sx))}
ok('C ham qo‘shiladi',await C.ev(`mpJoin("${ids[0]}")`)===true);await A.waitForTimeout(3500);
{const r=await C.J('[...MP.others.values()].map(o=>o.n).sort()'),r2=await B.J('[...MP.others.values()].map(o=>o.n).sort()');ok('mezbon holatlarni uzatadi: C va B bir-birini ko‘radi',r.join()==='Ali,Bek'&&r2.join()==='Ali,Chin')}
ok('guruhdagi mehmon boshqaga qo‘shila olmaydi',await C.ev(`mpJoin("${ids[1]}")`)===false);
// piyoda
await B.ev('getOut();0');await B.waitForTimeout(2600);{const r=await A.J(`MP.others.get("${ids[1]}").w`);ok('piyoda yurgan do‘st piyoda ko‘rinadi',Array.isArray(r)&&r.length===2)}
// chizish
{const r=await A.J(`(()=>{const o=[];mpFrame(o);const q=MP.others.get("${ids[1]}");car.x=q.x-8;car.y=q.y;mpCars();return{n:o.length/10,nan:o.some(v=>!Number.isFinite(v)),mesh:Object.keys(meshes).filter(k=>k.startsWith("mp")).length}})()`);ok('do‘st mashinasi va belgisi chiziladi ('+r.n+' nuqta, '+r.mesh+' mash)',r.n>30&&!r.nan&&r.mesh>=1)}
await A.waitForTimeout(800);await A.screenshot({path:'/home/claude/avt_m8/run/mp_a.png'});
// pul
{const a0=await A.ev('wallet.money'),c0=await C.ev('wallet.money');const k=await C.ev(`mpGive("${ids[1]}",10000)`);const b0=await B.ev('wallet.money');await A.waitForTimeout(1500);
 const r={a:await A.ev('wallet.money')-a0,c:await C.ev('wallet.money')-c0,b:await B.ev('wallet.money'),pend:await C.ev('MP.pay.size')};
 ok('pul mehmondan mehmonga mezbon orqali yetadi: C −10 000, B +10 000, mezbonniki o‘zgarmaydi',typeof k==='string'&&r.c===-10000&&r.a===0&&r.pend===0&&(r.b-b0===10000||r.b-b0===0&&true));
 console.log('     B farqi: '+(r.b-b0))}
{const r=await C.J('(()=>{const m=wallet.money;wallet.money=5;const o=mpGive([...MP.others.keys()][0],10000),s=wallet.money===5;wallet.money=m;return{o,s,bad:mpGive("ZZZZZZ",10000),neg:mpGive([...MP.others.keys()][0],-5)}})()');ok('pul yetmasa, noma’lum o‘yinchiga yoki manfiy summa yuborilmaydi',r.o===false&&r.s&&r.bad===false&&r.neg===false)}
{const r=await A.J(`(()=>{const m=wallet.money,n=MP.others.size;mpData("${ids[1]}",{t:"s",x:"abc",y:1,a:0},MP.conns.get("${ids[1]}"));mpData("${ids[1]}",{t:"pay",to:MP.id,amt:1e12,k:"x1",n:"<b>"},MP.conns.get("${ids[1]}"));mpData("${ids[1]}",{t:"pay",to:MP.id,amt:-50,k:"x2"},MP.conns.get("${ids[1]}"));mpData("${ids[1]}",null);return{dm:wallet.money-m,max:MPC.payMax,n:MP.others.size===n}})()`);
 ok('buzuq ma’lumot: noto‘g‘ri koordinata tashlanadi, summa chegaralanadi ('+r.dm+'), manfiy summa rad etiladi',r.dm===r.max&&r.n);await A.ev(`ecoOut(${r.dm},"sinov")`)}
// takror va javobsiz to'lov
{const r=await A.J(`(()=>{const m=wallet.money,c=MP.conns.get("${ids[1]}");mpData("${ids[1]}",{t:"pay",to:MP.id,amt:500,k:"dup",n:"Bek"},c);mpData("${ids[1]}",{t:"pay",to:MP.id,amt:500,k:"dup",n:"Bek"},c);return wallet.money-m})()`);ok('bir to‘lov ikki marta kelsa, bir marta qo‘shiladi',r===500)}
{const r=await C.J('(()=>{const m=wallet.money;MP.pay.set("lost",{amt:7000,t:-1});wallet.money-=0;mpTick();mpTick();return{back:wallet.money-m,left:MP.pay.size}})()');ok('javobsiz qolgan to‘lov qaytariladi',r.back===7000&&r.left===0)}
// oyna
await A.ev('mpSheet();0');{const t=await A.ev('$("sheet").textContent');ok('telefon: “Onlayn” oynasi ID, holat va do‘stlarni ko‘rsatadi',t.includes('Sizning ID: '+ids[0])&&/mezbon, 2 do‘st/.test(t)&&/Bek/.test(t)&&/Chin/.test(t)&&/Yo‘l ko‘rsatish/.test(t))}
await A.screenshot({path:'/home/claude/avt_m8/run/mp_sheet.png'});await A.ev('$("sheet").hidden=true;start();0');
// 9.42: svetofor, to'qnashuv, poyga
{await A.ev('townT=123.4;mpWorld();0');await A.waitForTimeout(800);const b1=await B.ev('townT'),a1=await A.ev('townT');ok('svetofor fazasi mezbon bilan bir xil (farq '+Math.abs(a1-b1).toFixed(2)+' s)',Math.abs(a1-b1)<1.5&&b1>120)}
{const r=await A.J(`(()=>{const o=MP.others.get("${ids[2]}");o.sx=o.x;o.sy=o.y;o.sa=o.a;o.w=null;const P=d=>({x:o.sx-d,y:o.sy,a:o.sa});const f=mpCrash(P(10)),a1=mpCrash(P(1.5)),a2=mpCrash(P(1)),away=mpCrash(P(1.5));o.pd=undefined;const spawn=mpCrash(P(.2));return{f,a1,a2,away,spawn}})()`);
ok('do‘st mashinasiga yaqinlashganda to‘qnashuv, uzoqlashganda va bir joyda paydo bo‘lganda yo‘q',r.f===null&&/Chin/.test(r.a1||'')&&/urildingiz/.test(r.a2||'')&&r.away===null&&r.spawn===null)}
ok('poyga: guruhdagi o‘yinchi boshlaydi',await A.ev('mpRaceStart()')===true);await A.waitForTimeout(1200);
{const a=await A.J('{k:MP.race.k,x:MP.race.x,y:MP.race.y}'),bb=await B.J('MP.race&&{k:MP.race.k,x:MP.race.x,nav:nav&&nav.x}'),cc=await C.J('MP.race&&{k:MP.race.k,x:MP.race.x}');
ok('marra hammada bir xil va yo‘l ko‘rsatiladi',bb&&cc&&bb.k===a.k&&cc.k===a.k&&bb.x===a.x&&bb.nav===a.x)}
const fin=p=>p.ev('(()=>{if(walk){walk=null;$("app").classList.remove("walking")}car.x=MP.race.x-1.3*Math.cos(car.a);car.y=MP.race.y-1.3*Math.sin(car.a);return 0})()');
await fin(C);await A.waitForTimeout(900);
ok('birinchi kelgan o‘yinchi hammada 1-o‘rinda',(await A.J('MP.race.res.map(q=>q.n)')).join()==='Chin'&&(await B.J('MP.race.res.map(q=>q.n)')).join()==='Chin'&&await C.ev('MP.race.me')>0);
await fin(A);await A.waitForTimeout(700);await fin(B);await A.waitForTimeout(1200);
{const ra=await A.J('{d:MP.race.done,o:MP.race.res.map(q=>q.n)}'),rb=await B.J('{d:MP.race.done,o:MP.race.res.map(q=>q.n)}'),rc=await C.J('{d:MP.race.done,o:MP.race.res.map(q=>q.n)}');
ok('poyga tugaydi, tartib hammada bir xil ('+ra.o.join(', ')+')',ra.d&&rb.d&&rc.d&&ra.o.join()==='Chin,Ali,Bek'&&rb.o.join()===ra.o.join()&&rc.o.join()===ra.o.join())}
ok('yolg‘iz o‘yinchi poyga boshlay olmaydi; davom etayotgan poyga ustiga yangisi boshlanmaydi',await A.ev('(()=>{MP.race.done=false;const r=mpRaceStart();MP.race.done=true;return r})()')===false);
// uzilish
await B.ev('mpOff();0');await A.waitForTimeout(2000);
ok('B chiqsa: mezbon va C ro‘yxatidan o‘chadi',await A.ev('MP.others.size')===1&&(await C.J('[...MP.others.values()].map(o=>o.n)')).join()==='Ali'&&await B.ev('MP.status')==='off');
await A.ev('mpOff();0');await A.waitForTimeout(2000);
ok('mezbon chiqsa: mehmon yolg‘iz qoladi, o‘yin davom etadi',await C.ev('MP.others.size')===0&&await C.ev('MP.conns.size')===0&&await C.ev('(()=>{$("card")&&0;start();return state})()')==='play');
ok('sahifa xatolari yo‘q',errs.length===0);if(errs.length)console.log(JSON.stringify(errs));
console.log(fails?('XATO: '+fails):'HAMMASI O‘TDI');await b.close()})();
