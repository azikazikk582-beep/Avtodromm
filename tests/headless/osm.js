// OSM binolari (9.28): soni, nomlar, yo'l va obyektlar bilan to'qnashmaslik, haydash
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:420}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join('|')));
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(9000);await p.fill('input[maxlength]','Azik');await p.click('text=Kirish');await p.waitForTimeout(2500);await p.click('text=boshlash');await p.waitForTimeout(1500);await p.click('text=Shahar va taksi');await p.waitForTimeout(5000);
const ev=c=>p.evaluate(c=>window.T.ev(c),c);let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'OK   ':'FAIL ')+n)};
const c=JSON.parse(await ev('JSON.stringify({old:REAL.bld.filter(b=>!b[4]).length,osm:REAL.bld.filter(b=>b[4]===2).length,inf:REAL.bld.filter(b=>b[4]===1).length,nbu:REAL.bld.filter(b=>b[3]==="nbu").length,named:RL.named.length})'));
console.log(JSON.stringify(c));
ok('eski 242 bino joyida',c.old===242);ok('OSM dan 415 bino qo‘shilgan',c.osm===415);ok('nomli joylar 180 dan ko‘p',c.named>180);ok('to‘ldiruvchi binolar bor va 520 dan oshmaydi',c.inf>50&&c.inf<=520);
ok('boshlanish nuqtasi bino ichida emas',await ev('!inBld(REAL.start[0],REAL.start[1])'));
ok('hech bir bino boshqa binoning markazini yopmaydi (to‘ldiruvchi va OSM)',await ev('(()=>{let bad=0;for(const b of REAL.bld)if(b[4]===1){const p=b[1],n=p.length/2;let x=0,y=0;for(let i=0;i<n;i++){x+=p[i*2]*.1;y+=p[i*2+1]*.1}x/=n;y/=n;for(const o of REAL.bld)if(o!==b&&o[4]!==1){const q=o[1];let c=false;for(let i=0,j=q.length/2-1;i<q.length/2;j=i++){const xi=q[i*2]*.1,yi=q[i*2+1]*.1,xj=q[j*2]*.1,yj=q[j*2+1]*.1;if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}if(c)bad++}}return bad})()')===0);
ok('do‘kon, shoxobcha va boshqa nuqtalar bino ichida emas',await ev('RT.pois.every(q=>!inBld(q.x,q.y))'));
ok('avtobus bekatlari bino ichida emas',await ev('BUS.L.every(L=>L.stops.every(s=>!inBld(s.x,s.y)))'));
ok('metro bekatlari bino ichida emas',await ev('MET.st.every(s=>!inBld(s.x,s.y))'));
ok('yangi qo‘shilgan binolar yo‘l tugunlarini yopmaydi',await ev('(()=>{const inP=(x,y,q)=>{let c=false;for(let i=0,j=q.length/2-1;i<q.length/2;j=i++){const xi=q[i*2]*.1,yi=q[i*2+1]*.1,xj=q[j*2]*.1,yj=q[j*2+1]*.1;if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};let bad=0;for(let i=0;i<RT.nx.length;i++)if(inBld(RT.nx[i],RT.ny[i])&&REAL.bld.some(b=>b[4]&&inP(RT.nx[i],RT.ny[i],b[1])))bad++;return bad})()')===0);
const x0=await ev('car.x'),y0=await ev('car.y');
await ev('(()=>{const k=$("keyBtn")||0;return 0})()').catch(()=>{});
const tri=[];for(const [x,y,a] of [[998.6,968.8,-2.547],[1066,950,-1.57],[1300,1100,0],[700,1300,1.57],[1500,700,3.14]]){await ev(`car.x=${x};car.y=${y};car.a=${a};car.v=0;0`);await p.waitForTimeout(1300);tri.push(await ev('DBG.ltri|0'))}
console.log('uchburchaklar (5 nuqta):',tri.join(' '));ok('ko‘rinadigan uchburchaklar 120 mingdan kam',Math.max(...tri)<120000);
ok('sahifa xatolari yo‘q',errs.length===0);if(errs.length)console.log(JSON.stringify(errs));
console.log(fails?('XATO: '+fails):'HAMMASI O‘TDI');await b.close()})();
