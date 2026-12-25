// 9.46 (M12): o'yin ichidagi telefon menyusi. Har ilova tugmasi chiqishi, ko'rinishi (aylantirib) va bosilganda xatosiz ochilishi kerak.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'OK   ':'FAIL ')+n)};
for(const[w,h]of[[800,360],[640,300],[915,412]]){
  const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),errs=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,2).join('|')));
  await p.goto('file://'+process.argv[2]);await p.waitForTimeout(8000);await p.fill('input[maxlength]','Azik');await p.tap('text=Kirish');await p.waitForTimeout(2500);await p.tap('text=boshlash');await p.waitForTimeout(1500);await p.tap('text=Shahar va taksi');await p.waitForTimeout(4500);
  const ev=c=>p.evaluate(c=>window.T.ev(c),c);
  const want=await ev('[...openPhone.toString().matchAll(/\\["([a-z]+)","([^"]+)"/g)].map(m=>m[1]+":"+m[2]).join("|")');
  await ev('u=0;openPhone();0');
  const got=await ev('[...$("pGrid").children].map(b=>b.dataset.app+":"+b.textContent).join("|")');
  ok(w+'×'+h+': menyuda barcha ilovalar bor ('+got.split('|').length+' ta)',got===want&&got.split('|').length>=20);
  ok(w+'×'+h+': har ilovaning belgisi bor',await ev('openPhone.toString().match(/\\["([a-z]+)","/g).map(s=>s.slice(2,-3)).every(k=>ICON[k])'));
  const vis=await ev('(()=>{const g=$("pGrid"),R=g.getBoundingClientRect();let bad=[];for(const b of g.children){b.scrollIntoView({block:"nearest"});const r=b.getBoundingClientRect();if(r.top<R.top-1||r.bottom>R.bottom+1||r.width<30)bad.push(b.textContent)}g.scrollTop=0;const f=g.children[0].getBoundingClientRect();return JSON.stringify({bad,top:f.top>=R.top-1,scroll:g.scrollHeight>g.clientHeight})})()');
  ok(w+'×'+h+': har tugmaga aylantirib yetiladi, ro‘yxat yuqoridan boshlanadi '+vis,JSON.parse(vis).bad.length===0&&JSON.parse(vis).top);
  for(const[k,title]of[['mp','Onlayn'],['life','Hayotim'],['need','Holatim']]){
    await ev('$("sheet").hidden=true;start();u=0;openPhone();0');await p.locator('#pGrid button[data-app="'+k+'"]').scrollIntoViewIfNeeded();await p.tap('#pGrid button[data-app="'+k+'"]');await p.waitForTimeout(400);
    ok(w+'×'+h+': “'+title+'” barmoq bilan ochiladi',await ev('!$("sheet").hidden&&$("phone").hidden')===true&&new RegExp(k==='mp'?'Sizning ID':k==='life'?'Forma':'.').test(await ev('$("sheet").textContent')))}
  if(w===800){await ev('$("sheet").hidden=true;start();u=0;openPhone();0');await p.waitForTimeout(400);await p.screenshot({path:'/home/claude/avt_m8/run/phone.png'})}
  ok(w+'×'+h+': sahifa xatolari yo‘q',errs.length===0);if(errs.length)console.log('     '+JSON.stringify(errs.slice(0,2)));await p.close()}
console.log(fails?('XATO: '+fails):'HAMMASI O‘TDI');await b.close()})();
