const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:420}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(9000);await p.fill('input','Azik');await p.click('text=Kirish');await p.waitForTimeout(2500);await p.click('text=boshlash');await p.waitForTimeout(1500);await p.click('text=Shahar va taksi');await p.waitForTimeout(5000);
const T=f=>p.evaluate(f);
console.log('waiting total',await T(()=>window.T.bus().L.map(l=>l.stops.reduce((a,s)=>a+s.w.length,0))));
await T(()=>{const B=window.T.bus(),c=window.T.car(),L=B.L[0],s=L.stops.find(s=>s.w.length>=2)||L.stops[2];while(s.w.length<3)s.w.push({x:0,c:1,h:1.7});const bb=L.buses[0];const k=L.stops.indexOf(s);c.x=s.x-Math.cos(s.a)*12;c.y=s.y-Math.sin(s.a)*12;c.a=s.a;bb.i=s.i;bb.s=Math.max(0,s.s-30);bb.ns=k;bb.v=0;bb.dwell=0;bb.pax=0;window.__s=s;window.__b=bb;});
await p.waitForTimeout(6000);await p.screenshot({path:'bus5.png'});
for(let i=0;i<30;i++){const d=await T(()=>window.__b.dwell>3);if(d)break;await p.waitForTimeout(500)}
const before=await T(()=>[window.__s.w.length,window.__b.pax]);await p.waitForTimeout(4000);
console.log('before',before,'after',await T(()=>[window.__s.w.length,window.__b.pax]));
await b.close()})();
