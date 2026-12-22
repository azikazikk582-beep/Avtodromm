const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:360}});p.on('pageerror',e=>console.log(String(e.name)+" | "+String(e.message)+" | "+String(e.stack).slice(0,500)));
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(7000);await b.close()})();
