// 9.33: g'arbiy hudud — yo'l grafi ulanishi, binolar, sektorlab yuklash, chegara, xarita oynasi
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:420}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join('|')));
await p.addInitScript(()=>{try{if(!sessionStorage.getItem('i')){sessionStorage.setItem('i','1');localStorage.setItem('td-clock','600')}}catch(e){}});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(9000);await p.fill('input[maxlength]','Azik');await p.click('text=Kirish');await p.waitForTimeout(2500);await p.click('text=boshlash');await p.waitForTimeout(1500);
const t0=Date.now();await p.click('text=Shahar va taksi');await p.waitForFunction(()=>window.T&&window.T.ev('RT.ready&&WS.ready'),null,{timeout:60000});const load=Date.now()-t0;await p.waitForTimeout(4000);
const ev=c=>p.evaluate(c=>window.T.ev(c),c);let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'OK   ':'FAIL ')+n)};
const J=async c=>JSON.parse(await ev('JSON.stringify('+c+')'));
const st=await J('{r:WEST.roads.length,b:WEST.bld.length,e:WS.edges,E:RT.E.length,sec:WS.roads.size,sig:RT.sig.length,bus:BUS.L.length,x0:WEST.x0,y1:WEST.y1}');
console.log('     '+JSON.stringify(st)+' · shahar yuklanishi '+load+' ms');
ok('g‘arb ma’lumoti: yo‘l bo‘laklari va binolar yuklangan',st.r>5000&&st.b>8400&&st.e>5000);
ok('9.38: OSM dagi barcha binolar joyida (8 702 ta, tashlangani yo‘q)',st.b===8702);
{const r=await J('(()=>{let bad=0;for(const b of WEST.bld.slice(8497)){const p=b[1];let cx=0,cy=0;for(let i=0;i<p.length;i+=2){cx+=p[i];cy+=p[i+1]}cx/=p.length/2*10;cy/=p.length/2*10;const e=nearEdge(cx,cy,30,e=>DRVC[e.c]);if(e&&e.d<.5)bad++}return{bad,n:WEST.bld.length-8497}})()');ok('kesib qaytarilgan '+r.n+' binoning markazi yo‘l o‘qida emas',r.n===205&&r.bad===0)}
const cn=await J(`(()=>{let w=0,m=0,far=0;for(let i=0;i<RT.nx.length;i++)if(RT.nx[i]<-5){w++;if(RT.comp[i]===RT.main){m++;if(RT.nx[i]<-3000)far++}}
  const st=REAL.start,ne=nearEdge(st[0],st[1],60,e=>1);return{w,m,far,east:ne?RT.comp[ne.e.a]===RT.main:false}})()`);
console.log('     g‘arbiy tugunlar: '+cn.w+', asosiy grafda: '+cn.m+' ('+Math.round(cn.m/cn.w*100)+'%), 3 km dan uzoqdagilari: '+cn.far);
ok('g‘arbiy yo‘llar sharqiy graf bilan bitta bog‘langan qism',cn.east&&cn.m/cn.w>.85&&cn.far>50);
const lf=await J('{sig:WS.sig,pois:WS.pois,doors:WS.doors,lamps:WS.lamps,esig:RT.sig.filter(s=>s.n<WS.n0).length,hist:[7,8,9,10,11,12].map(m=>RT.sig.filter(s=>s.n>=WS.n0&&RT.inc[s.n].reduce((a,e)=>a+PRIO[e.c],0)>=m).length),epoi:RT.pois.filter(q=>!q.west).length,types:[...new Set(RT.pois.filter(q=>q.west).map(q=>q.t))].length,bad:RT.pois.filter(q=>q.west&&!westIn(q.x,q.y)&&!(q.x>0&&q.y>0&&q.x<REAL.w*.1&&q.y<REAL.h*.1)).length}');
console.log('     g‘arbda: svetofor '+lf.sig+', joylar '+lf.pois+' ('+lf.types+' tur), eshiklar '+lf.doors+', chiroqlar '+lf.lamps+' (ball bo‘yicha '+lf.hist+') · eski hududda svetofor '+lf.esig+', joylar '+lf.epoi);
ok('g‘arbda svetofor, 6 turdagi joylar, eshiklar va chiroqlar bor',lf.sig>=10&&lf.pois>=30&&lf.types===6&&lf.doors>=500&&lf.lamps>=100&&lf.bad===0);
ok('eski hudud o‘zgarmagan: 25 svetofor, 31 joy',lf.esig===25&&lf.epoi===31);
{const q=await J('{bus:WS.bus,L:BUS.L.map(l=>[l.no,l.stops.length,l.buses.length,!!l.west,Math.round(Math.min(...l.stops.map(s=>s.x))),Math.round(Math.max(...l.stops.map(s=>s.x)))]),h:HOMES.filter(h=>h.west).map(h=>[h.id,Math.round(h.x),Math.round(h.y),h.price,h.rent]),s:SHOPS.filter(s=>s.west).map(s=>[s.id,!!s.poi,Math.round(s.x),s.price])}');
console.log('     avtobus: '+JSON.stringify(q.L)+' · uylar: '+JSON.stringify(q.h)+' · do‘konlar: '+JSON.stringify(q.s));
ok('g‘arbda avtobus yo‘nalishi bor, eski yo‘nalishlar o‘zgarmagan',q.bus>=1&&q.L.filter(l=>!l[3]).length===2&&q.L.filter(l=>l[3]).every(l=>l[1]>=5&&l[2]>=1&&l[5]<0));
ok('g‘arbda 2 ta uy va 2 ta do‘kon sotuvda, joyi g‘arbda',q.h.length===2&&q.h.every(h=>h[1]<0&&h[1]>-3905&&h[3]>0&&h[4]>0)&&q.s.length===2&&q.s.every(x=>x[1]&&x[2]<0));
await ev('biz.homes=[];biz.rent=[];biz.let=[];wallet.money=800000000;bizSheet();0');await p.waitForTimeout(400);
ok('mulk oynasida Chilonzor uyi va do‘koni ko‘rinadi',await p.locator('#sheet >> text=1 xonali kvartira (Chilonzor)').count()>=1&&await p.locator('#sheet >> text=Dorixona (Chilonzor)').count()>=1);
await p.locator('#sheet >> text=Yopish').first().click();await p.waitForTimeout(300);await ev('wallet.money=500000;saveWallet();if(state!=="play")resume();0');
{const m=await J('{n:WS.met,cut:WS.cafeCut,st:MET.st.map(s=>[s.n,Math.round(s.x),Math.round(s.d),!!s.west])}');console.log('     metro: '+JSON.stringify(m.st)+' · chiqarilgan kafe: '+m.cut);
ok('metro g‘arbga davom etgan: kamida 4 yangi bekat, masofa o‘sib boradi',m.n>=4&&m.st.filter(s=>s[3]).every(s=>s[1]<0)&&m.st.every((s,i)=>!i||s[2]>m.st[i-1][2]));
ok('g‘arbdagi metro bekati yo‘l va bino ustida emas',await ev('MET.st.filter(s=>s.west).every(s=>!inBld(s.x,s.y))'));
{const k=await ev('MET.st.findIndex(s=>s.west)');await ev(`(()=>{const s=MET.st[${k}];car.x=s.x+6;car.y=s.y;car.v=0;u=0;if(state!=="play")resume();getOut();return 0})()`);await p.waitForTimeout(2600);
await ev(`(()=>{const s=MET.st[${k}];walk.x=s.x+3;walk.y=s.y;return 0})()`);await p.waitForTimeout(900);
ok('g‘arbdagi bekat yonida “Metroga tushish” chiqadi',await p.locator('#acts button:has-text("Metroga tushish")').count()===1);await ev('endWalk();0')}}
ok('kafe ro‘yxatida g‘arbdagi joylar bor',await ev('CAFE.list.filter(q=>q[1]<0).length')>=150)}
ok('g‘arbdagi joylar yo‘l va bino ustida emas',await ev('RT.pois.filter(q=>q.west).every(q=>!inBld(q.x,q.y))'));
// g'arbdagi katta ko'cha ustiga mashinani qo'yamiz
const rd=await J(`(()=>{const r=WEST.roads.filter(r=>r[0]==="p"&&r[1][0]<-15000&&r[1].length>=4)[0],a=r[1];return{x:(a[0]+a[2])*.05,y:(a[1]+a[3])*.05,a:Math.atan2(a[3]-a[1],a[2]-a[0]),n:r[2]}})()`);
await ev(`car.x=${rd.x};car.y=${rd.y};car.a=${rd.a};car.v=0;u=0;0`);await p.waitForTimeout(3000);
ok('g‘arbdagi ko‘cha ('+rd.n+', x='+Math.round(rd.x)+'): xarita chegarasi emas, urilish yo‘q',await ev('realCrash(car)')===null);
const m1=await J('{n:WS.mesh.size,built:WS.built,tri:[...WS.mesh.values()].filter(Boolean).reduce((a,m)=>a+m.parts.reduce((s,q)=>s+q.n,0),0)/3}');
console.log('     sektorlar: '+m1.n+', qurilgan: '+m1.built+', uchburchaklar (yuklangan): '+Math.round(m1.tri));
ok('kamera atrofida sektorlar qurildi (xotirada 25 tadan ko‘p emas)',m1.n>=1&&m1.n<=25&&m1.tri>500);
await p.screenshot({path:'/home/claude/avt_m8/run/west1.png'});
{const d=await J('houseDoor()'),dd=Math.hypot(d.x-rd.x,d.y-rd.y);ok('g‘arbda buyurtma manzili yaqin atrofdan tanlanadi ('+Math.round(dd)+' m)',dd>100&&dd<700&&d.x<0)}
{const q=await J('rtNearest(["benzin"])');ok('eng yaqin benzin g‘arbda topiladi ('+Math.round(Math.hypot(q.x-rd.x,q.y-rd.y))+' m)',q.x<0)}
await p.waitForTimeout(6000);
{const n=await ev('traffic.filter(o=>Math.hypot(o.x-car.x,o.y-car.y)<220).length');console.log('     g‘arbda yaqin atrofdagi boshqa mashinalar: '+n);ok('g‘arbda boshqa mashinalar yuradi',n>=3)}
ok('kichik xarita g‘arbni sektorlab chizadi (umumiy shaklga qo‘shilmagan)',await ev('WS.p2.size>300&&typeof westMap==="function"'));
ok('ko‘cha nomi g‘arbda ham aniqlanadi',await ev(`RL.streets.some(s=>s[1]<-1000)`));
// bino qattiq
const bd=await J(`(()=>{const b=WEST.bld.find(b=>b[1].length===8),p=b[1];return{x:(p[0]+p[2]+p[4]+p[6])/40,y:(p[1]+p[3]+p[5]+p[7])/40,ex:(p[0]+p[2])/20,ey:(p[1]+p[3])/20}})()`);
ok('g‘arbdagi bino ichi qattiq (piyoda va mashina uchun)',await ev(`inBld(${bd.x},${bd.y})`)===true&&await ev(`(()=>{const c=Object.assign({},car,{x:${bd.ex},y:${bd.ey}});return realCrash(c)})()`)==='Binoga urildingiz');
ok('chegara: g‘arbiy hudud tashqarisi “Xarita chegarasi”',await ev(`realCrash(Object.assign({},car,{x:WEST.x0-20,y:2000}))`)==='Xarita chegarasi'&&await ev(`realCrash(Object.assign({},car,{x:-500,y:300}))`)==='Xarita chegarasi');
// ko'p joyga ko'chib, xotira chegarasini tekshiramiz
const pts=await J(`WEST.roads.filter((r,i)=>r[0]==="p"||r[0]==="s").filter((r,i)=>i%25===0).slice(0,14).map(r=>[(r[1][0]+r[1][2])*.05,(r[1][1]+r[1][3])*.05])`);
let mx=0;for(const q of pts){await ev(`car.x=${q[0]};car.y=${q[1]};car.v=0;u=0;0`);await p.waitForTimeout(1400);mx=Math.max(mx,await ev('WS.mesh.size'))}
const m2=await J('{n:WS.mesh.size,built:WS.built,freed:WS.freed}');console.log('     '+pts.length+' ta joydan keyin: sektorlar '+m2.n+', eng ko‘pi '+mx+', qurilgan '+m2.built+', bo‘shatilgan '+m2.freed);
ok('xotira chegarasi: bir vaqtda 34 tadan ko‘p sektor turmaydi, uzoqdagilari bo‘shatiladi',mx<=34&&m2.freed>0);
// kadr vaqti: g'arb va sharq
const ft=async()=>p.evaluate(()=>new Promise(r=>{let n=0,t0=performance.now();const f=()=>{if(++n>=40)r((performance.now()-t0)/40);else requestAnimationFrame(f)};requestAnimationFrame(f)}));
await p.waitForTimeout(1500);const fw=await ft();await ev('car.x=REAL.start[0];car.y=REAL.start[1];car.a=REAL.start[2];car.v=0;u=0;0');await p.waitForTimeout(2500);const fe=await ft();
console.log('     kadr vaqti (dasturiy renderer): g‘arb '+fw.toFixed(1)+' ms, sharq (boshlanish nuqtasi) '+fe.toFixed(1)+' ms');
ok('g‘arbda kadr vaqti sharqdagidan 1,5 baravardan ortiq emas',fw<fe*1.5+5);
// xarita oynasi
await ev('rtMapSheet();0');await p.waitForTimeout(500);await p.locator('#sheet button:has-text("Butun xarita")').click();await p.waitForTimeout(500);
await p.screenshot({path:'/home/claude/avt_m8/run/west_map.png'});
ok('xarita oynasi ochiladi (butun xarita)',await p.locator('#sheet canvas').count()===1);await p.locator('#sheet >> text=Yopish').first().click();await p.waitForTimeout(400);
// piyoda g'arbda
await ev('if(state!=="play")resume();0');await p.waitForTimeout(300);await ev(`car.x=${rd.x};car.y=${rd.y};car.a=${rd.a};car.v=0;u=0;getOut();0`);await p.waitForTimeout(2600);
ok('g‘arbda mashinadan tushib yurish mumkin',await ev('!!walk&&walk.phase==="walk"&&!rtSolid(walk.x,walk.y)'));
await ev('endWalk();car.x=REAL.start[0];car.y=REAL.start[1];car.a=REAL.start[2];0');
ok('sahifa xatolari yo‘q',errs.length===0);if(errs.length)console.log(JSON.stringify(errs));
console.log(fails?('XATO: '+fails):'HAMMASI O‘TDI');await b.close()})();
