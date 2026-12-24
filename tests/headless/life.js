// 9.38, 9.39 (M10): NPC dialoglari, sport zali, futbol, uy hayvonlari, forma
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:420}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join('|')));
await p.addInitScript(()=>{try{if(!sessionStorage.getItem('i')){sessionStorage.setItem('i','1');localStorage.setItem('td-clock','600')}}catch(e){}});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(9000);await p.fill('input[maxlength]','Azik');await p.click('text=Kirish');await p.waitForTimeout(2500);await p.click('text=boshlash');await p.waitForTimeout(1500);await p.click('text=Shahar va taksi');await p.waitForTimeout(5000);
const ev=c=>p.evaluate(c=>window.T.ev(c),c);let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'OK   ':'FAIL ')+n)};
const J=async c=>JSON.parse(await ev('JSON.stringify('+c+')'));
await ev('setg.weather=0;setg.needs=1;gmin=600;getOut();0');await p.waitForTimeout(2200);
const q0=await J('(()=>{lifeInit();const c={};for(const p of LF.places)c[p.t]=(c[p.t]||0)+1;return{c,npc:LF.npc.length,pois:RT.pois.length,homes:HOMES.length,w:LF.places.filter(p=>p.x<0).length,e:LF.places.filter(p=>p.x>=0).length,ph:walk.phase}})()');
console.log('     joylar: '+JSON.stringify(q0));
ok('joylar yuklandi: sport zali, futbol maydoni, zoodo‘kon (ikkala hududda)',q0.c.gym===15&&q0.c.ball>=30&&q0.c.pet>=5&&q0.w>0&&q0.e>0&&q0.ph==='walk');
ok('NPC lar: har joy va uy yonida ('+q0.npc+' ta)',q0.npc>=q0.pois*.8);
ok('NPC lar devor ichida emas',await ev('LF.npc.every(n=>!rtSolid(n.x,n.y))'));
// dialog
const money=()=>ev('wallet.money');
await ev('(()=>{const n=LF.npc.find(n=>n.role==="benzin");walk.x=n.x+1;walk.y=n.y;actText="";actions();return 0})()');
ok('NPC yonida “Gaplashish” tugmasi chiqadi',/Gaplashish/.test(await ev('$("acts").textContent')));
await ev('(()=>{life.met=[];life.talks=0;lifeAct("l-talk");return 0})()');
ok('salom va rol yoziladi',/shoxobcha operatori/.test(await ev('$("sheet").textContent'))&&/Xayrli (tong|kun|kech)! Bak/.test(await ev('$("sheet").textContent')));
ok('tanishlar va suhbatlar sanaladi',await ev('life.met.length')===1&&await ev('life.talks')===1);
{const r=await J('(()=>{const none=talkSpeak("salom");const said=[];const S=window.speechSynthesis;const U=window.SpeechSynthesisUtterance;try{Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{getVoices:()=>[{lang:"uz-UZ"}],cancel(){},speak(m){said.push(m.text)}}});window.SpeechSynthesisUtterance=function(t){this.text=t}}catch(e){}const yes=talkSpeak("salom");try{Object.defineProperty(window,"speechSynthesis",{configurable:true,value:S});window.SpeechSynthesisUtterance=U}catch(e){}return{none,yes,said}})()');
ok('nutq: o‘zbekcha ovoz bo‘lsa matn o‘qiladi, bo‘lmasa qisqa tovush qoladi',r.none===false&&r.yes===true&&r.said[0]==='salom')}
await p.click('text=Benzin narxini so‘rash');ok('narx ma’lumotdan olinadi',(await ev('$("sheet").textContent')).includes(await ev('som(PRICE.benzin)')));
await p.click('text=Ob-havo haqida');ok('ob-havo javobi haqiqiy holatdan',(await ev('$("sheet").textContent')).includes(await ev('wxText()')));
await p.click('text=Yaqin joyni so‘rash');await p.click('#sheet >> text=Sport zali');
{const r=await J('(()=>{const q=lifeFind("gym");return{t:$("sheet").textContent,n:q.n,nx:nav&&nav.x===q.x&&nav.y===q.y,d:Math.round(q.d/10)*10}})()');
ok('yo‘l so‘ralganda eng yaqin sport zali aytiladi va yo‘l ko‘rsatiladi ('+r.n+', '+r.d+' m)',r.nx&&r.t.includes(r.n)&&(r.t.includes(r.d+' m')||r.t.includes('shu yerning')))}
await p.click('#sheet >> text=Xayr');await p.waitForTimeout(300);ok('“Xayr” oynani yopadi, o‘yin davom etadi',await ev('$("sheet").hidden&&state==="play"'));
// sport zali
await ev('(()=>{const g=LF.places.find(p=>p.t==="gym");walk.x=g.x;walk.y=g.y;for(let r=0;r<12&&solid(walk.x,walk.y);r++)walk.x+=1;actText="";actions();return 0})()');
ok('zal yonida tugma chiqadi',/Sport zali: /.test(await ev('$("acts").textContent')));
{const r=await J('(()=>{const bx=walk.x,by=walk.y;lifeAct("l-gym");const inn=!!(CFIN&&CFIN.gym),x=walk.x-CF.ox;actText="";actions();const a1=$("acts").textContent;walk.x=CF.ox-1;walk.y=CF.oy-2.2;actText="";actions();const a2=$("acts").textContent;lifeAct("l-train");const sh=$("sheet").textContent;$("sheet").hidden=true;start();walk.x=CF.ox+6.8;walk.y=CF.oy;cafeAct("c-out");return{inn,x,a1,a2,sh,out:CFIN===null,back:Math.hypot(walk.x-bx,walk.y-by)<.01,hall:!!GY.hall,wall:cfSolid(CF.ox+9,CF.oy+3)}})()');
ok('zalga kiriladi: ichki ko‘rinish, qabul stolida “Mashg‘ulotga yozilish”, chiqishda eski joyga qaytadi',r.inn&&Math.abs(r.x-6.8)<.01&&/Ko‘chaga chiqish/.test(r.a1)&&/Mashg‘ulotga yozilish/.test(r.a2)&&/Bir martalik mashg‘ulot/.test(r.sh)&&r.out&&r.back&&r.hall&&r.wall)}
await ev('(()=>{lifeAct("l-gym");walk.x=CF.ox+1;walk.y=CF.oy;walk.a=Math.PI;walk.cam=Math.PI;return 0})()');await p.waitForTimeout(900);await p.screenshot({path:'/home/claude/avt_m8/run/life_gym.png'});await ev('cafeAct("c-out");0');
{const r=await J('(()=>{life.fit=0;life.gym=0;needs.food=1;needs.rest=1;const m=wallet.money,g=gmin;const o=gymTrain();return{o,dm:m-wallet.money,fit:life.fit,rest:needs.rest,food:needs.food,dt:(gmin-g+1440)%1440,n:life.gym}})()');const G=await J('LIFE.gym');
ok('mashg‘ulot: pul −'+r.dm+', forma +'+r.fit+', kuch va ovqat kamayadi, '+r.dt+' daqiqa',r.o&&r.dm===G.price&&Math.abs(r.fit-G.gain)<1e-9&&Math.abs(r.rest-(1-G.rest))<1e-9&&Math.abs(r.food-(1-G.food))<1e-9&&r.dt===G.min&&r.n===1)}
{const r=await J('(()=>{needs.rest=.1;const m=wallet.money,f=life.fit;return{o:gymTrain(),same:m===wallet.money&&f===life.fit}})()');ok('charchagan holda mashg‘ulot yo‘q, pul olinmaydi',r.o===false&&r.same)}
{const r=await J('(()=>{needs.rest=1;needs.food=1;const m=wallet.money,f=life.fit;wallet.money=100;const o=gymTrain(),s=wallet.money===100&&f===life.fit;wallet.money=m;return{o,s}})()');ok('pul yetmasa mashg‘ulot yo‘q, balans manfiy bo‘lmaydi',r.o===false&&r.s)}
{const r=await J('(()=>{life.fit=1;const a=lifeRun(),b=lifeRestK();needs.rest=1;needs.food=1;const r0=needs.rest;needTick(60);const d1=r0-needs.rest;life.fit=0;needs.rest=1;needTick(60);const d0=1-needs.rest;return{a,b,k:d0/d1}})()');
ok('forma ta’siri: yugurish ×'+r.a+', charchash '+r.k.toFixed(3)+' baravar sekin',Math.abs(r.a-1.15)<1e-9&&Math.abs(r.k-r.b)<1e-6&&Math.abs(r.b-1.25)<1e-9)}
{const r=await J('(()=>{life.fit=.5;lifeDay();return life.fit})()');ok('forma har kuni kamayadi',Math.abs(r-.48)<1e-9)}
// futbol
await ev('(()=>{const g=LF.places.find(p=>p.t==="ball");walk.x=g.x+2;walk.y=g.y;actText="";actions();return 0})()');
ok('maydon yonida tugma chiqadi',/Futbol maydoni: /.test(await ev('$("acts").textContent')));
{const r=await J('(()=>{life.fit=0;life.games=0;life.goals=0;needs.rest=1;needs.food=1;LF.ball=null;const m=wallet.money;ballStart();const paid=m-wallet.money;const seq=[.1,.5,.9,.1,.5];let i=0;lifeRnd=()=>seq[i++%5];const g=[];for(const d of[2,2,0,1,0])g.push(ballKick(d));lifeRnd=()=>Math.random();return{paid,g,b:LF.ball,back:wallet.money===m,games:life.games,goals:life.goals,fit:life.fit,again:ballKick(0)}})()');const B=await J('LIFE.ball');
ok('futbol: ulush '+r.paid+', 5 zarbadan '+r.b.g+' gol, yutuqda pul qaytadi',r.paid===B.price&&JSON.stringify(r.g)==='[true,true,true,true,true]'&&r.b.done&&r.b.win&&r.back&&r.games===1&&r.goals===5&&Math.abs(r.fit-B.gain)<1e-9&&r.again===null)}
{const r=await J('(()=>{life.fit=0;needs.rest=1;needs.food=1;const m=wallet.money;ballStart();lifeRnd=()=>.5;const g=[];for(let i=0;i<5;i++)g.push(ballKick(1));lifeRnd=()=>Math.random();return{g,win:LF.ball.win,dm:m-wallet.money,rest:needs.rest}})()');const B=await J('LIFE.ball');
ok('darvozabon topsa gol yo‘q; yutqazilsa ulush qaytmaydi',r.g.every(x=>x===false)&&r.win===false&&r.dm===B.price&&Math.abs(r.rest-(1-B.rest))<1e-9)}
await ev('(()=>{LF.ball=null;needs.rest=1;needs.food=1;lifeAct("l-ball");return 0})()');await p.click('#sheet .buy');await p.click('text=Chapga');
ok('zarba: oyna yopiladi, to‘p va darvozabon ko‘rsatiladi',await ev('$("sheet").hidden&&!!LF.shot&&state==="play"'));await p.waitForTimeout(500);await p.screenshot({path:'/home/claude/avt_m8/run/life_shot.png'});await p.waitForTimeout(1500);
ok('zarbadan keyin oyna natija bilan qayta ochiladi',/1-zarba: siz chapga/.test(await ev('$("sheet").textContent'))&&await ev('LF.ball.k')===1&&await ev('LF.shot===null'));
await p.screenshot({path:'/home/claude/avt_m8/run/life_ball.png'});await ev('$("sheet").hidden=true;LF.ball=null;start();0');
// uy hayvoni
{const r=await J('(()=>{life.pet=null;const h=biz.homes.slice(),rn=biz.rent.slice();biz.homes=[];biz.rent=[];const m=wallet.money,o=petBuy("dog"),s=m===wallet.money;biz.homes=h;biz.rent=rn;return{o,s}})()');ok('uysiz hayvon olinmaydi, pul olinmaydi',r.o===false&&r.s)}
{const r=await J('(()=>{if(!myHomes().length)biz.rent.push(HOMES[0].id);ecoIn(5e6,"sinov");const m=wallet.money;lifeRnd=()=>0;const o=petBuy("dog");lifeRnd=()=>Math.random();return{o,dm:m-wallet.money,p:life.pet,two:petBuy("cat")}})()');const P=await J('LIFE.pet');
ok('it olinadi: −'+r.dm+', ismi '+(r.p&&r.p.name)+', ozuqa '+(r.p&&r.p.food)+' kun; ikkinchisi olinmaydi',r.o&&r.dm===P.kinds.dog.price&&r.p.food===P.startFood&&r.two===false)}
{const r=await J('(()=>{const m=wallet.money,f=life.pet.food,o=petFood();return{o,dm:m-wallet.money,df:life.pet.food-f}})()');const P=await J('LIFE.pet');ok('ozuqa: −'+r.dm+', +'+r.df+' kun',r.o&&r.dm===P.pack[0]&&r.df===P.pack[1])}
{const r=await J('(()=>{const h=myHomes()[0];walk.x=h.x;walk.y=h.y;actText="";actions();const t=$("acts").textContent;const o1=petOut(true);const m=wallet.money;const v=petVax();const dm=m-wallet.money;const o2=petOut(true);return{t,o1,v,dm,o2,out:life.pet.out}})()');const P=await J('LIFE.pet');
ok('uyda “Erkalash” va “Sayrga” tugmalari; emlanmagan it sayrga chiqmaydi; emlash −'+r.dm,/Erkalash/.test(r.t)&&/Sayrga olib chiqish/.test(r.t)&&r.o1===false&&r.v&&r.dm===P.vax&&r.o2&&r.out)}
{const r=await J('(()=>{life.fit=0;life.walked=0;life.walkDay=-1;const b=life.pet.bond;walk.phase="walk";for(let i=0;i<4000&&life.walkDay!==acct.day;i++){walk.x+=.25;walk.a=0;lifeTick(.05)}return{w:Math.round(life.walked),fit:life.fit,bond:life.pet.bond-b,gap:Math.hypot(LF.dog.x-walk.x,LF.dog.y-walk.y)}})()');const P=await J('LIFE.pet');
ok('sayr: it ortdan yuradi ('+r.gap.toFixed(1)+' m), '+r.w+' m dan keyin forma +'+r.fit,r.w>=P.walk[0]&&r.w<P.walk[0]+3&&Math.abs(r.fit-P.walk[1])<1e-9&&r.bond>0&&r.gap<14)}
{const r=await J('(()=>{const a=petPat(),b=petPat();return{a,b}})()');ok('erkalash kuniga bir marta',r.a===true&&r.b===false)}
{const r=await J('(()=>{life.pet.food=1;life.pet.hunger=0;lifeDay();const f1=life.pet.food,h1=life.pet.hunger;lifeDay();const h2=life.pet.hunger;lifeDay();const h3=life.pet&&life.pet.hunger;lifeDay();return{f1,h1,h2,h3,gone:life.pet===null}})()');
ok('har kuni ozuqa kamayadi; 3 kun och qolsa hayvon olib qo‘yiladi',r.f1===0&&r.h1===0&&r.h2===1&&r.h3===2&&r.gone)}
// saqlash, telefon, chizish
{const r=await J('(()=>{life.fit=.3;lifeRnd=()=>0;petBuy("cat");lifeRnd=()=>Math.random();const s=JSON.parse(localStorage.getItem("td-life"));return{fit:s.fit,k:s.pet&&s.pet.k}})()');ok('holat saqlanadi (td-life)',r.fit===.3&&r.k==='cat')}
await ev('$("sheet").hidden=true;start();lifeSheet();0');
{const t=await ev('$("sheet").textContent');ok('telefon: “Hayotim” oynasi forma, tanishlar va hayvonni ko‘rsatadi',/Forma 30%/.test(t)&&/Tanishlar/.test(t)&&/Mushuk/.test(t)&&/Eng yaqin sport zali/.test(t))}
await p.screenshot({path:'/home/claude/avt_m8/run/life_sheet.png'});
await ev('$("sheet").hidden=true;start();0');
{const r=await J('(()=>{const n=LF.npc[0];walk.x=n.x+2;walk.y=n.y+2;const o=[];lifeDraw(o);return{n:o.length/10,nan:o.some(v=>!Number.isFinite(v))}})()');ok('chizish: '+r.n+' uchburchak nuqtasi, NaN yo‘q',r.n>100&&!r.nan)}
await p.waitForTimeout(1500);await p.screenshot({path:'/home/claude/avt_m8/run/life_npc.png'});
{const r=await J('(()=>{const n=LF.npc[3];walk.x=n.x+30;walk.y=n.y;const t0=townT;townT=1000;npcStep(n,0);const h=[n.hx,n.hy];let mx=0,mv=0,sol=0;for(let i=0;i<1200;i++){townT+=.05;npcStep(n,.05);mv+=n.mv;mx=Math.max(mx,Math.hypot(n.x-h[0],n.y-h[1]));if(rtSolid(n.x,n.y))sol++}const run=()=>{n.k=undefined;townT=1234.5;npcStep(n,0);return[n.x,n.y]},p1=run(),p2=run();walk.x=n.x+1;walk.y=n.y;const x0=n.x;townT+=3;npcStep(n,.05);const stop=n.x===x0&&n.mv===0;townT=t0;return{mx,mv,sol,stop,same:p1[0]===p2[0]&&p1[1]===p2[1],roam:LIFE.talk.roam}})()');
ok('odamlar joyi atrofida yuradi (eng uzog‘i '+r.mx.toFixed(1)+' m), devorga kirmaydi, o‘yinchi yonida to‘xtaydi; joyi umumiy vaqtdan aniq hisoblanadi',r.mv>50&&r.mx>.5&&r.mx<=r.roam+.01&&r.sol===0&&r.stop&&r.same)}
{const r=await J('LF.places.filter(p=>p.moved).map(p=>[p.t,p.n,!rtSolid(p.x,p.y)])');console.log('     kirish nuqtasi surilgan joylar: '+JSON.stringify(r));ok('yetib bo‘lmaydigan joylarga kirish nuqtasi topildi ('+r.length+' ta)',r.every(x=>x[2]))}
ok('telefon menyusida “Hayotim” bor',await ev('(()=>{$("phoneBtn")&&$("phoneBtn").click();return typeof ICON.life==="object"})()'));
await ev('life.pet=null;life.fit=0;life.met=[];life.talks=0;life.gym=0;life.games=0;life.goals=0;saveLife();0');
ok('sahifa xatolari yo‘q',errs.length===0);if(errs.length)console.log(JSON.stringify(errs));
console.log(fails?('XATO: '+fails):'HAMMASI O‘TDI');await b.close()})();
