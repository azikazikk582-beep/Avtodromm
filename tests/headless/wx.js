// 9.37–9.39 (M10): fasllar, yomg'ir, qor yog'ishi, tuman, harorat, sirpanchiqlik, avtomatik ob-havo
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:420}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join('|')));
await p.addInitScript(()=>{try{if(!sessionStorage.getItem('i')){sessionStorage.setItem('i','1');localStorage.setItem('td-clock','600')}}catch(e){}});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(9000);await p.fill('input[maxlength]','Azik');await p.click('text=Kirish');await p.waitForTimeout(2500);await p.click('text=boshlash');await p.waitForTimeout(1500);await p.click('text=Shahar va taksi');await p.waitForTimeout(5000);
const ev=c=>p.evaluate(c=>window.T.ev(c),c);let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'OK   ':'FAIL ')+n)};
const J=async c=>JSON.parse(await ev('JSON.stringify('+c+')'));
await ev('setg.weather=1;wxT=1e9;setSky("day");fogOn=false;snowOn=false;gmin=900;0');
// fasllar
for(const[i,n]of[[0,'Bahor'],[1,'Yoz'],[2,'Kuz'],[3,'Qish']]){await ev(`setSeason(${i});0`);await p.waitForTimeout(700);
  const q=await J('{s:season(),l:seasonLabel(),fl:flakes.length,slip:slip(),t:wxTemp()}');
  ok(n+': tanlanadi, zarralar '+q.fl+', ushlash '+q.slip+', 15:00 da '+q.t+'°C',q.s===i&&q.l===n&&(i===1?q.fl===0:q.fl>0)&&q.slip===(i===3?await ev('WX.slip.winter'):1)&&q.t===await ev(`WX.season[${i}].t[1]`))}
ok('fasl saqlanadi (td-season)',await ev('localStorage.getItem("td-season")')==='3');
await ev('gmin=300;0');ok('05:00 da harorat faslning eng pasti',await ev('wxTemp()')===await ev('WX.season[3].t[0]'));await ev('gmin=900;0');
// qor yog'ishi (faqat qishda)
ok('qishda qor yog‘ishi: holat “snow”, ushlash '+await ev('WX.slip.snow'),await ev('wxSet("snow",true)')==='snow'&&await ev('slip()')===await ev('WX.slip.snow'));
await p.waitForTimeout(1200);ok('qor yog‘ganda zarralar ko‘payadi ('+await ev('flakes.length')+')',await ev('flakes.length')===await ev('WX.flakes.snow'));
await p.screenshot({path:'/home/claude/avt_m8/run/wx_snow.png'});
ok('fasl oynasida harorat va holat yoziladi',/°C · qor yog‘yapti/.test(await ev('wxText()')));
await ev('setSeason(1);0');ok('yozga o‘tilsa qor to‘xtaydi',await ev('snowOn')===false&&await ev('wxSet("snow",true)')==='clear');
// yomg'ir va tuman
ok('yomg‘ir: osmon “rain”, ushlash '+await ev('WX.slip.rain'),await ev('wxSet("rain",true)')==='rain'&&await ev('sky')==='rain'&&await ev('slip()')===await ev('WX.slip.rain'));
ok('qishda yomg‘ir: ushlash ko‘paytma',await ev('(()=>{setSeason(3);return Math.abs(slip()-WX.slip.rain*WX.slip.winter)<1e-9})()'));
ok('tuman: yomg‘ir to‘xtaydi, tuman yoqiladi',await ev('wxSet("fog",true)')==='fog'&&await ev('sky')==='day'&&await ev('fogOn')===true);
ok('ochiq havo: hammasi o‘chadi',await ev('wxSet("clear",true)')==='clear'&&await ev('!fogOn&&!snowOn&&sky==="day"'));
// ehtimollar
{const q=await J('[0,1,2,3].map(s=>{setSeason(s);const c={clear:0,rain:0,fog:0,snow:0};for(let i=0;i<1000;i++)c[wxPick((i+.5)/1000)]++;return c})');
console.log('     1000 ta tanlov (bahor, yoz, kuz, qish): '+JSON.stringify(q));
ok('ehtimollar ma’lumotga mos: qor faqat qishda, yozda yomg‘ir kam',q[0].snow===0&&q[1].snow===0&&q[2].snow===0&&q[3].snow===300&&q[1].rain===80&&q[0].rain===350&&[0,1,2,3].every(s=>q[s].clear+q[s].rain+q[s].fog+q[s].snow===1000))}
// avtomatik ob-havo
await ev('setSeason(3);setg.weather=1;wxSet("clear",true);0');
{const r=await ev('(()=>{wxT=0.01;const o=Math.random;Math.random=()=>.95;weatherTick(.1);Math.random=o;return wxState()+"|"+(wxT>=WX.every[0])})()');ok('avtomatik: vaqt tugaganda yangi ob-havo tanlanadi (qish, 0,95 → qor)',r==='snow|true')}
{const r=await ev('(()=>{wxT=0.01;const o=Math.random;Math.random=()=>.45;weatherTick(.1);Math.random=o;return wxState()})()');ok('avtomatik: 0,45 → yomg‘ir, qor to‘xtaydi',r==='rain')}
await ev('setg.weather=0;wxSet("fog",true);wxT=0.01;weatherTick(.1);0');ok('sozlama o‘chiq: tuman o‘chadi, yangi ob-havo tanlanmaydi',await ev('fogOn')===false);
await ev('setg.weather=1;wxT=1e9;setSeason(1);snowOn=true;weatherTick(.01);0');ok('qishdan boshqa faslda qor qolmaydi',await ev('snowOn')===false);
// momaqaldiroq (9.38)
{const r=await J('(()=>{setSeason(0);setg.weather=1;wxT=1e9;wxSet("rain",true);const n=thN;thT=.01;weatherTick(.1);const a=thN-n,t1=thT;weatherTick(.1);const b=thN-n;setSeason(3);thT=.01;weatherTick(.1);const c=thN-n;setSeason(0);wxSet("clear",true);thT=.01;weatherTick(.1);return{a,b,c,d:thN-n,t1,lo:WX.thunder[0],hi:WX.thunder[1]}})()');
ok('momaqaldiroq: yomg‘irda chaqnaydi, oraliq '+r.lo+'–'+r.hi+' s; qishda va ochiq havoda yo‘q',r.a===1&&r.b===1&&r.c===1&&r.d===1&&r.t1>=r.lo&&r.t1<=r.hi)}
// shamol va ko'lmak (9.39)
{const r=await J('(()=>{setSeason(0);setg.weather=1;wxT=1e9;thT=1e9;const o=Math.random;Math.random=()=>1;wxSet("rain",true);Math.random=o;const w=wxWind,tx=wxText();wxWet=0;for(let i=0;i<50;i++)weatherTick(1);const wet=wxWet;puddleScan();const n=PUD.list.length;let hit=null;if(n){const q=PUD.list[0];walk&&endWalk&&0;const cx=car.x,cy=car.y,ca=car.a;car.x=q[0]-Math.cos(car.a)*1.3;car.y=q[1]-Math.sin(car.a)*1.3;const u0=u,d0=wallet.dirt||0,k0=PUD.n;u=10;PUD.cool=0;PUD.t=99;const wk=walk;walk=null;puddleTick(.016);walk=wk;hit={du:u/10,dd:(wallet.dirt||0)-d0,n:PUD.n-k0};u=u0;wallet.dirt=d0;car.x=cx;car.y=cy;car.a=ca}const o2=[];puddleDraw(o2);wxSet("clear",true);for(let i=0;i<200;i++)weatherTick(1);return{w,tx,wet,n,hit,tri:o2.length/10,dry:wxWet,max:WX.wind.rain,P:WX.puddle}})()');
console.log('     shamol '+r.w+' m/s, ko‘lmaklar '+r.n+', urilish '+JSON.stringify(r.hit));
ok('shamol: yomg‘irda eng ko‘pi '+r.max+' m/s, ob-havo matnida yoziladi',Math.abs(r.w-r.max)<1e-9&&/shamol 9 m\/s/.test(r.tx));
ok('yomg‘irda yo‘l namlanadi, ko‘lmaklar paydo bo‘ladi va chiziladi',r.wet===1&&r.n>0&&r.tri>0);
ok('ko‘lmakdan tez o‘tilsa: tezlik ×'+r.P.slow+', kir +'+r.P.dirt,r.hit&&Math.abs(r.hit.du-r.P.slow)<1e-9&&Math.abs(r.hit.dd-r.P.dirt)<1e-9&&r.hit.n===1);
ok('yomg‘irdan keyin yo‘l quriydi',r.dry===0)}
{const r=await J('(()=>{const wk=walk;walk=null;const x0=car.x,u0=u,w0=wxWind;wxWind=9;u=12;const d=windTick(1);const moved=car.x-x0;car.x=x0;u=3;const slow=windTick(1);u=12;wxWind=.5;const calm=windTick(1);car.x=x0;u=u0;wxWind=w0;walk=wk;return{d,moved,slow,calm,k:WX.windPush}})()');
ok('shamol tez ketayotgan mashinani suradi ('+r.moved.toFixed(3)+' m/s), sekin yurganda va shamolsiz yo‘q',(r.d===0||Math.abs(r.d-9*r.k[1])<1e-9)&&Math.abs(r.moved-r.d)<1e-9&&r.slow===0&&r.calm===0)}
for(const[i,n]of[[1,'yoz'],[2,'kuz'],[3,'qish']]){await ev(`setSeason(${i});0`);await p.waitForTimeout(900);await p.screenshot({path:'/home/claude/avt_m8/run/season_'+n+'.png'})}
await ev('setSeason(-1);setg.weather=0;wxSet("clear",true);localStorage.removeItem("td-season");0');
ok('sahifa xatolari yo‘q',errs.length===0);if(errs.length)console.log(JSON.stringify(errs));
console.log(fails?('XATO: '+fails):'HAMMASI O‘TDI');await b.close()})();
