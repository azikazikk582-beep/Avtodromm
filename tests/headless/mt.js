const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:420}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join('|')));
await p.addInitScript(()=>{try{localStorage.setItem('td-clock','720')}catch(e){}});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(9000);await p.fill('input','Azik');await p.click('text=Kirish');await p.waitForTimeout(2500);await p.click('text=boshlash');await p.waitForTimeout(1500);await p.click('text=Shahar va taksi');await p.waitForTimeout(5000);
const T=(f,a)=>p.evaluate(f,a),out=[],ok=(n,c)=>{console.log((c?'OK  ':'FAIL ')+n)};
const M=await T(()=>{const m=window.T.met();return {n:m.st.length,names:m.st.map(s=>s.n),d:m.st.map(s=>Math.round(s.d))}});
ok('bekatlar yaratildi ('+M.n+'): '+M.names.join(', '),M.n>=4);console.log('d',M.d);
await T(()=>{const m=window.T.met();m.headway=12;m.speed=300;m.dwell=6;const s=m.st[1],c=window.T.car();c.x=s.x-Math.cos(s.a)*6;c.y=s.y-Math.sin(s.a)*6;c.a=s.a;c.v=0});
await T(()=>window.T.bm().getOut());await p.waitForTimeout(2500);
await T(()=>{const w=window.T.bm().walk(),s=window.T.met().st[1];w.x=s.x;w.y=s.y});
ok('kirish yaqinida',await T(()=>!!window.T.metf().metrNear()));
const m0=await T(()=>window.T.w().money);
await T(()=>window.T.metf().metroSheet());await p.waitForTimeout(300);
await p.screenshot({path:'met1.png'});
await p.click('text=chipta olish va kirish');await p.waitForTimeout(500);
ok('chipta 1700 yechildi',m0-await T(()=>window.T.w().money)===1700);
ok('platformada (phase metro)',await T(()=>window.T.bm().walk().phase)==='metro');
await p.screenshot({path:'met2.png'});
// wait until a train is here
let boarded=false;
for(let i=0;i<40&&!boarded;i++){await p.waitForTimeout(500);const btns=await p.locator('#sheet button:has-text("Chiqish")').count();if(btns){await p.locator('#sheet button:has-text("Chiqish")').first().click();boarded=true}}
ok('poyezd keldi va chiqildi',boarded);
await p.waitForTimeout(500);await p.screenshot({path:'met3.png'});
await p.locator('#sheet button').filter({hasText:'soniya'}).first().click();await p.waitForTimeout(600);
ok('safar boshlandi',await T(()=>window.T.met().ride&&window.T.met().ride.phase)==='ride');
await p.screenshot({path:'met4.png'});
for(let i=0;i<60;i++){await p.waitForTimeout(500);if(await T(()=>window.T.met().ride&&window.T.met().ride.phase)==='out')break}
ok('manzilga yetdi',await T(()=>window.T.met().ride&&window.T.met().ride.phase)==='out');
await p.waitForTimeout(500);await p.screenshot({path:'met5.png'});
await p.screenshot({path:'met5.png'});await p.click('#sheet >> text=Ko‘chaga chiqish',{timeout:4000});await p.waitForTimeout(800);
ok('ko‘chada (walk)',await T(()=>window.T.bm().walk().phase)==='walk'&&await T(()=>window.T.met().ride)===null);
console.log(out.join('\n'));console.log('errors',JSON.stringify(errs));await b.close()})();
