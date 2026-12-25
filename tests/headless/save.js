// M12: saqlash chidamliligi. Har td-* kaliti buzuq yoki kutilmagan qiymat bilan to'ldiriladi; o'yin xatosiz ochilishi va shaharda yurishi kerak.
const {chromium}=require('playwright');
const KEYS=["td-radio","td-mp-id","td-garage","td-bank","td-life","td-stats","td-sights","td-set","td-season","td-save-version","td-race","td-profile","td-park","td-needs","td-ledger","td-eco","td-daily","td-clock","td-biz","td-music"];
const VARS=[["yarim JSON",'{"a":'],["null",'null'],["bo‘sh massiv",'[]'],["son",'-5'],["matn",'"x"'],["begona obyekt",'{"a":1,"pet":{"k":"zzz"},"homes":"x","rent":7,"met":5,"fit":"q","money":"ko‘p","cars":null,"day":"x","list":{}}'],["juda katta sonlar",'{"money":1e308,"fit":1e9,"day":1e12,"food":-9,"rest":99,"stars":-4,"n":1e99}']];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'OK   ':'FAIL ')+n)};
for(const[name,val]of VARS){
  const cx=await b.newContext({viewport:{width:640,height:340}}),p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,2).join('|')));
  await p.addInitScript(([K,v])=>{try{if(!sessionStorage.getItem('i')){sessionStorage.setItem('i','1');for(const k of K)localStorage.setItem(k,v)}}catch(e){}},[KEYS,val]);
  let st='';try{
    await p.goto('file://'+process.argv[2]);await p.waitForTimeout(8000);
    if(await p.$('input[maxlength]')){await p.fill('input[maxlength]','Azik');await p.click('text=Kirish');await p.waitForTimeout(2500)}
    await p.click('text=boshlash',{timeout:8000});await p.waitForTimeout(1500);await p.click('text=Shahar va taksi',{timeout:8000});await p.waitForTimeout(4500);
    st=await p.evaluate(()=>window.T.ev('(()=>{getOut();lifeInit();lifeSheet();$("sheet").hidden=true;start();mpSheet();$("sheet").hidden=true;start();needsSheet&&needsSheet();$("sheet").hidden=true;start();return state+"|"+Number.isFinite(wallet.money)+"|"+(wallet.money>=0)+"|"+Number.isFinite(life.fit)+"|"+/^[A-Z2-9]{6}$/.test(MP.id)+"|"+Number.isFinite(gmin)+"|"+Number.isFinite(needs.food)})()'));
    await p.waitForTimeout(2500);
  }catch(e){st='XATO: '+String(e.message).split('\n')[0]}
  ok('saqlash “'+name+'”: o‘yin ochiladi, holat '+st+', sahifa xatolari '+errs.length,st==='play|true|true|true|true|true|true'&&errs.length===0);if(errs.length)console.log('     '+JSON.stringify(errs.slice(0,3)));
  await cx.close()}
console.log(fails?('XATO: '+fails):'HAMMASI O‘TDI');await b.close()})();
