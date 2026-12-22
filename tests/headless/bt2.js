const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:420}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(9000);await p.fill('input','Azik');await p.click('text=Kirish');await p.waitForTimeout(2500);await p.click('text=boshlash');await p.waitForTimeout(1500);await p.click('text=Shahar va taksi');await p.waitForTimeout(5000);
const T=async f=>p.evaluate(f);
await T(()=>{const B=window.T.bus(),c=window.T.car(),L=B.L[0],s=L.stops[2],bb=L.buses[0];c.x=s.x+Math.sin(s.a)*0-Math.cos(s.a)*4;c.y=s.y-Math.sin(s.a)*4;c.a=s.a;window.T.bm.u=0;bb.i=s.i;bb.s=Math.max(0,s.s-25);bb.ns=2;bb.v=0;bb.dwell=0});
await p.evaluate(()=>{window.T.u(0)});
await p.waitForTimeout(500);
await T(()=>window.T.bm().getOut());await p.waitForTimeout(2500);
console.log('walk',await T(()=>window.T.bm().walk()&&window.T.bm().walk().phase));
const m0=await T(()=>window.T.w().money);
// wait for bus to dwell at stop
for(let i=0;i<40;i++){await p.waitForTimeout(500);const ok=await T(()=>{const B=window.T.bus().L[0].buses[0];return B.dwell>3});if(ok)break}
await T(()=>{const w=window.T.bm().walk(),B=window.T.bus().L[0].buses[0];w.x=B.x+3;w.y=B.y+3});
console.log('near',await T(()=>!!window.T.bm().busNear()));
console.log('board',await T(()=>window.T.bm().busBoard(window.T.bm().busNear())),'money diff',m0-await T(()=>window.T.w().money),'phase',await T(()=>window.T.bm().walk().phase));
console.log('double board',await T(()=>window.T.bm().busBoard(window.T.bus().L[0].buses[0])));
await p.waitForTimeout(12000);
console.log('riding pos match',await T(()=>{const w=window.T.bm().walk(),B=window.T.bus().L[0].buses[0];return Math.round(Math.hypot(w.x-B.x,w.y-B.y))}));
await p.screenshot({path:'bus3.png'});
for(let i=0;i<200;i++){const ok=await T(()=>{const B=window.T.bus().L[0].buses[0];return B.dwell>3});if(ok)break;await p.waitForTimeout(500)}
console.log('alight',await T(()=>window.T.bm().busAlight()),await T(()=>window.T.bm().walk().phase),'ride',await T(()=>!!window.T.bm().ride()));
await T(()=>window.T.bm().busSheet());await p.waitForTimeout(300);await p.screenshot({path:'bus4.png'});
await b.close()})();
