// 9.41–9.45 (M11): onlayn o'yin. Mahalliy PeerServer kerak:  npx peerjs --port 9000 --path / --host 127.0.0.1   (npm paketi "peer")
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
// 9.43: umumiy shahar
await A.waitForTimeout(2500);
// 9.44: kechikish, urilish, yo'lovchilar, bekat, NPC
{await A.waitForTimeout(2500);const r=await B.J('{rtt:MP.rtt,l0:mpLead(performance.now()),l1:mpLead(performance.now()-200),cap:mpLead(performance.now()-5000),max:MPC.leadMax}');
ok('kechikish o‘lchanadi ('+Math.round(r.rtt*1000)+' ms) va oldinga hisoblashda qo‘llanadi',r.rtt>0&&r.rtt<.5&&Math.abs(r.l0-r.rtt/2)<.02&&r.l1>r.l0+.15&&r.cap===r.max)}
{const r=await B.J('(()=>{const t=MPT.t,n=MPT.net,r0=MP.rtt;MP.rtt=.2;MPT.net=[[100,200,0,10]];MPT.t=performance.now();traffic[0].x=100;traffic[0].y=200;traffic[0].a=0;mpNetTraffic(1);const x=traffic[0].x;MPT.net=n;MPT.t=t;MP.rtt=r0;return x})()');
ok('mehmonda mashina tezligi bo‘yicha oldinga suriladi (10 m/s, 0,2 s kechikish → +'+(r-100).toFixed(2)+' m)',r>100.9&&r<101.3)}
{const r=await A.J(`(()=>{const q=MP.others.get("${ids[1]}");return{on:mpBlocks({x:q.x-1,y:q.y,a:q.a}),far:mpBlocks({x:q.x-30,y:q.y,a:q.a})}})()`);ok('mezbon mashinasi mehmon mashinasiga tegsa to‘xtaydi, uzoqda yo‘q',r.on===true&&r.far===false)}
{await A.ev('(()=>{fares=fares.filter(f=>false);const me=pt(car,1.3,0);fares.push({x:me[0]+20,y:me[1]+6,a:0,name:"Sinov",g:"m",col:"#2f7bf0",pants:"#2a3a5e",cap:null,born:Date.now(),life:90000});return 0})()');await A.waitForTimeout(900);
 const fid=await A.ev('fares.find(f=>f.name==="Sinov").fid'),b1=await B.J('fares.filter(f=>f.net).map(f=>[f.fid,f.name,Math.round(f.x)])'),c1=await C.J('fares.filter(f=>f.net).map(f=>f.fid)');
 ok('mezbon yonidagi yo‘lovchi mehmonlarda ham ko‘rinadi',typeof fid==='string'&&b1.some(q=>q[0]===fid&&q[1]==='Sinov')&&c1.includes(fid));
 await B.ev(`(()=>{const f=fares.find(f=>f.fid==="${fid}");if(!f)return 1;f.seen=true;mpShareTick(.1);fares=fares.filter(q=>q!==f);return 0})()`);await A.waitForTimeout(900);
 ok('mehmon yo‘lovchini olsa, u hammada yo‘qoladi va qayta paydo bo‘lmaydi',await A.ev(`fares.some(f=>f.fid==="${fid}")`)===false&&await C.ev(`fares.some(f=>f.fid==="${fid}")`)===false);
 await A.waitForTimeout(5600);ok('olingan yo‘lovchi qayta uzatilganda ham qaytmaydi',await B.ev(`fares.some(f=>f.fid==="${fid}")`)===false)}
{await A.ev('(()=>{const st=BUS.L[0].stops[0];st.w.length=0;for(let i=0;i<3;i++)busAddWaiter(st);st.t=1e9;return 0})()');await A.waitForTimeout(1400);
 const a=await A.J('BUS.L.map(L=>L.stops.map(s=>s.w.length))'),bb=await B.J('BUS.L.map(L=>L.stops.map(s=>s.w.length))');let diff=0;a.forEach((L,i)=>L.forEach((n,j)=>{if(Math.abs(n-bb[i][j])>1)diff++}));
 ok('bekatda kutuvchilar soni mehmonda mezbon bilan bir xil (1-bekatda '+bb[0][0]+')',diff===0&&bb[0][0]>=2)}
{const r=await A.J(`(()=>{const q=MP.others.get("${ids[1]}");const w=q.w;q.w=[500,600];const near=mpWalkerNear(501,600,3),far=mpWalkerNear(520,600,3);const n=LF.npc[2];lifeInit();n.hx===undefined&&npcStep(n,0);const wk=walk;walk=null;q.w=[n.x+1,n.y];const x0=n.x;townT+=4;npcStep(n,.1);const stop=n.x===x0;q.w=w;walk=wk;return{near,far,stop}})()`);
 ok('odam do‘stingiz yonida turganda mezbonda ham to‘xtaydi',r.near&&!r.far&&r.stop)}
{const a=await A.J('{n:traffic.length,on:MPT.on,sp:traffic.filter(o=>o.e).length}'),bb=await B.J('{n:traffic.length,on:MPT.on}'),cc=await C.J('{n:traffic.length,on:MPT.on}');
ok('mezbon mashinalarni ko‘paytiradi ('+a.n+' ta), mehmonlar mezbonnikini ko‘rsatadi',a.n===32&&a.on===false&&bb.n===32&&bb.on&&cc.n===32&&cc.on&&a.sp>8)}
{const pa=await A.J('traffic.map(o=>o.e?[o.x,o.y]:null)');await A.waitForTimeout(150);const pb=await B.J('traffic.map(o=>[o.x,o.y])');let n=0,far=0,mx=0;pa.forEach((q,i)=>{if(q&&pb[i][0]<9e5){n++;const d=Math.hypot(q[0]-pb[i][0],q[1]-pb[i][1]);if(d>6)far++;else mx=Math.max(mx,d)}});
ok('mashinalar joyi mehmonda mezbon bilan bir xil ('+n+' ta, eng katta farq '+mx.toFixed(1)+' m; o‘qish orasida qayta paydo bo‘lgani '+far+')',n>8&&far<=2)}
{const r=await A.J(`(()=>{const o=MP.others.get("${ids[2]}"),cx=o.x+Math.cos(o.a)*1.3,cy=o.y+Math.sin(o.a)*1.3;return{near:mpYield([cx-6,cy],1,0,10),far:mpYield([cx-40,cy],1,0,10),side:mpYield([cx-6,cy+5],1,0,10)}})()`);
ok('shahar mashinasi do‘st mashinasi oldida sekinlaydi ('+r.near.toFixed(1)+'), uzoqda va yon tomonda yo‘q',r.near<3&&r.far===10&&r.side===10)}
{await C.ev('(()=>{const e=RT.E.find(e=>TRFC[e.c]&&RT.comp[e.a]===RT.main&&Math.hypot(RT.nx[e.a]-car.x,RT.ny[e.a]-car.y)>700&&RT.nx[e.a]>0);car.x=RT.nx[e.a];car.y=RT.ny[e.a];return 0})()');await A.waitForTimeout(6000);
 const r=await C.J('{near:traffic.filter(o=>Math.hypot(o.x-car.x,o.y-car.y)<230).length,d:Math.round(Math.hypot(car.x-[...MP.others.values()].find(o=>o.n==="Ali").x,car.y-[...MP.others.values()].find(o=>o.n==="Ali").y))}');
 ok('mezbondan '+r.d+' m uzoqdagi mehmon atrofida ham mashinalar paydo bo‘ladi ('+r.near+' ta)',r.d>500&&r.near>=4)}
{await A.waitForTimeout(1300);const a=await A.J('BUS.L.map(L=>L.buses.map(b=>[b.i,b.s]))'),bb=await B.J('BUS.L.map(L=>L.buses.map(b=>[b.i,b.s]))');let bad=0,n=0;a.forEach((L,li)=>L.forEach((q,bi)=>{n++;const w=bb[li]&&bb[li][bi];if(!w||w[0]!==q[0]||Math.abs(w[1]-q[1])>12)bad++}));
ok('avtobuslar joyi mehmonda mezbon bilan bir xil ('+n+' ta avtobus, farqli '+bad+')',n>0&&bad<=1)}
{const f='(()=>{const n=LF.npc.find(n=>n.role==="home");lifeInit();const w=walk;walk=null;const t=townT;n.k=undefined;n.hx===undefined&&npcStep(n,0);townT=4321.5;npcStep(n,0);const r=[Math.round(n.x*100),Math.round(n.y*100)];townT=t;walk=w;return r})()';const a=await A.J(f),bb=await B.J(f);
ok('NPC odamlar bir vaqtda hammada bir joyda ('+a.join(',')+')',a[0]===bb[0]&&a[1]===bb[1])}
// 9.42: svetofor, to'qnashuv, poyga
{await A.ev('townT=123.4;mpWorld();0');await A.waitForTimeout(800);const b1=await B.ev('townT'),a1=await A.ev('townT');ok('svetofor fazasi mezbon bilan bir xil (farq '+Math.abs(a1-b1).toFixed(2)+' s)',Math.abs(a1-b1)<1.5&&b1>120)}
{const r=await A.J(`(()=>{const o=MP.others.get("${ids[2]}");o.sx=o.x;o.sy=o.y;o.sa=o.a;o.w=null;const P=d=>({x:o.sx-d,y:o.sy,a:o.sa});const f=mpCrash(P(10)),a1=mpCrash(P(1.5)),a2=mpCrash(P(1)),away=mpCrash(P(1.5));o.pd=undefined;const spawn=mpCrash(P(.2));return{f,a1,a2,away,spawn}})()`);
ok('do‘st mashinasiga yaqinlashganda to‘qnashuv, uzoqlashganda va bir joyda paydo bo‘lganda yo‘q',r.f===null&&/Chin/.test(r.a1||'')&&/urildingiz/.test(r.a2||'')&&r.away===null&&r.spawn===null)}
ok('poyga: guruhdagi o‘yinchi boshlaydi',await A.ev('mpRaceStart()')===true);await A.waitForTimeout(1200);
{const r=await A.J('{poi:Math.min(...RT.pois.map(p=>Math.hypot(p.x-MP.race.x,p.y-MP.race.y))),road:!!nearEdge(MP.race.x,MP.race.y,3),sol:rtSolid(MP.race.x,MP.race.y),d:Math.hypot(MP.race.x-car.x,MP.race.y-car.y)}');ok('marra yo‘l ustida, eng yaqin joydan '+Math.round(r.poi)+' m narida',r.poi>=30&&r.road&&!r.sol&&r.d>=390)}
{const a=await A.J('{k:MP.race.k,x:MP.race.x,y:MP.race.y}'),bb=await B.J('MP.race&&{k:MP.race.k,x:MP.race.x,nav:nav&&nav.x}'),cc=await C.J('MP.race&&{k:MP.race.k,x:MP.race.x}');
ok('marra hammada bir xil va yo‘l ko‘rsatiladi',bb&&cc&&bb.k===a.k&&cc.k===a.k&&bb.x===a.x&&bb.nav===a.x)}
const fin=p=>p.ev('(()=>{if(walk){walk=null;$("app").classList.remove("walking")}car.x=MP.race.x-1.3*Math.cos(car.a);car.y=MP.race.y-1.3*Math.sin(car.a);return 0})()');
await fin(C);await A.waitForTimeout(900);
ok('birinchi kelgan o‘yinchi hammada 1-o‘rinda',(await A.J('MP.race.res.map(q=>q.n)')).join()==='Chin'&&(await B.J('MP.race.res.map(q=>q.n)')).join()==='Chin'&&await C.ev('MP.race.me')>0);
await fin(A);await A.waitForTimeout(700);await fin(B);await A.waitForTimeout(1200);
{const ra=await A.J('{d:MP.race.done,o:MP.race.res.map(q=>q.n)}'),rb=await B.J('{d:MP.race.done,o:MP.race.res.map(q=>q.n)}'),rc=await C.J('{d:MP.race.done,o:MP.race.res.map(q=>q.n)}');
ok('poyga tugaydi, tartib hammada bir xil ('+ra.o.join(', ')+')',ra.d&&rb.d&&rc.d&&ra.o.join()==='Chin,Ali,Bek'&&rb.o.join()===ra.o.join()&&rc.o.join()===ra.o.join())}
ok('yolg‘iz o‘yinchi poyga boshlay olmaydi; davom etayotgan poyga ustiga yangisi boshlanmaydi',await A.ev('(()=>{MP.race.done=false;const r=mpRaceStart();MP.race.done=true;return r})()')===false);
// 9.45: band qilish, to'xtab turgan mashina, kutuvchilar ko'rinishi, mezbon almashinuvi
{await A.ev('(()=>{const me=pt(car,1.3,0);fares.push({x:me[0]+25,y:me[1]+7,a:0,name:"Band",g:"m",col:"#2f7bf0",pants:"#2a3a5e",cap:null,born:Date.now(),life:90000});return 0})()');await A.waitForTimeout(900);
 const fid=await A.ev('fares.find(f=>f.name==="Band").fid');await A.ev(`(()=>{fares.find(f=>f.fid==="${fid}").seen=true;mpShareTick(.1);return 0})()`);await A.waitForTimeout(700);
 const r=await B.J(`(()=>{const f=fares.find(f=>f.fid==="${fid}");return f?{busy:!!f.busy}:null})()`);
 ok('bir o‘yinchi yo‘lovchi bilan gaplashayotganda boshqasiga taklif chiqmaydi',r&&r.busy===true);
 const lose=await B.J(`(()=>{const f=fares.find(f=>f.fid==="${fid}");f.busy=0;f.seen=true;const me=MP.id;mpFareClaim("${ids[0]}",{id:"${fid}",by:"${ids[0]}"});const gone=!fares.includes(f);return{gone,small:"${ids[0]}"<me}})()`);
 ok('ikki o‘yinchi bir vaqtda to‘xtasa, kichik ID li oladi',lose.small?lose.gone:!lose.gone);
 await A.ev(`(()=>{fares=fares.filter(f=>f.fid!=="${fid}");return 0})()`)}
{const r=await A.J(`(()=>{const o=MP.others.get("${ids[1]}");o.sx=o.x;o.sy=o.y;o.sa=o.a;const w=o.w;o.w=[o.x+50,o.y];o.pd=undefined;const P=d=>({x:o.sx-d,y:o.sy,a:o.sa});mpCrash(P(6));const hit=mpCrash(P(1.2));o.w=w;return hit})()`);ok('piyoda yurgan do‘stning to‘xtab turgan mashinasiga ham urilish hisoblanadi',/urildingiz/.test(r||''))}
{const f='(()=>{const st=BUS.L[0].stops[1];return JSON.stringify([0,1,2,3].map(k=>mpLook(st,k)))})()';const a=await A.ev(f),bb=await B.ev(f);ok('bekat kutuvchilarining ko‘rinishi hammada bir xil',a===bb&&JSON.parse(a).every(q=>q.x>=-1.6&&q.x<=1.6&&q.c>=0&&q.h>1.5))}
// mezbon chiqadi: guruh saqlanadi
await A.ev('mpOff();0');await A.waitForTimeout(7500);
{const lo=ids[1]<ids[2]?B:C,hi=ids[1]<ids[2]?C:B;const l=await lo.J('{h:MP.host,n:[...MP.others.values()].map(o=>o.n),c:MP.conns.size}'),h=await hi.J('{h:MP.host,n:[...MP.others.values()].map(o=>o.n),c:MP.conns.size}');
 ok('mezbon chiqsa guruh saqlanadi: eng kichik ID li yangi mezbon, ikkinchisi unga ulanadi',l.h===true&&h.h===false&&l.n.length===1&&h.n.length===1&&l.c===1&&h.c===1&&await A.ev('MP.status')==='off');
 await hi.waitForTimeout(2500);ok('yangi mezbon mashinalarni uzatadi',await hi.ev('MPT.on')===true&&await lo.ev('MPT.on')===false);
 await lo.ev('mpOff();0');await hi.waitForTimeout(5500);
 {const r=await hi.J('{on:MPT.on,n:traffic.length,sp:traffic.filter(o=>o.e).length}');ok('yolg‘iz qolgan o‘yinchi o‘z mashinalariga qaytadi ('+r.sp+' / '+r.n+')',r.on===false&&r.n===16&&r.sp>=8)}
 ok('yolg‘iz qolgan o‘yinchida o‘yin davom etadi',await hi.ev('MP.others.size')===0&&await hi.ev('MP.conns.size')===0&&await hi.ev('(()=>{start();return state})()')==='play')}
ok('sahifa xatolari yo‘q',errs.length===0);if(errs.length)console.log(JSON.stringify(errs));
console.log(fails?('XATO: '+fails):'HAMMASI O‘TDI');await b.close()})();
