const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:360}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(3500);
const r=await p.evaluate(()=>{
  const T=window.T,mk=T.mk(),g=T.gar(),W=()=>T.w().money,out=[],ok=(n,c)=>out.push((c?"OK  ":"XATO ")+n);
  const m0=W();
  ok("bitta mashina sotilmaydi",mk.finishSale("kobalt",1000,"t")===false&&W()===m0&&!!g.cars.kobalt);
  g.cars.matiz={paint:0,paints:[0],engine:0};
  const est=mk.carValue("matiz",mk.carCond("matiz"));ok("qiymat > 0 ("+est+")",est>0);
  const m1=W();ok("sotish bajarildi",mk.finishSale("matiz",est,"Aziz")===true);
  ok("pul bir marta qo‘shildi",W()===m1+est);ok("matiz o‘chdi",!g.cars.matiz);
  const m2=W();ok("ikkinchi marta sotib bo‘lmaydi",mk.finishSale("matiz",est,"Aziz")===false&&W()===m2);
  const L=mk.genListings().find(l=>!g.cars[l.id]);ok("e’lon bor ("+(L&&L.id)+")",!!L);
  const price=L.ask;T.ecoOut(W()-price+1);ok("pul yetmasa bloklanadi",mk.finishBuy(L,price)===false&&!g.cars[L.id]);
  T.ecoIn(price*2);const m3=W();ok("sotib olindi",mk.finishBuy(L,price)===true&&!!g.cars[L.id]);
  ok("pul aniq yechildi",W()===m3-price);const m4=W();ok("ikki marta olib bo‘lmaydi",mk.finishBuy(L,price)===false&&W()===m4);
  ok("narx 0 bloklanadi",mk.finishBuy({...L,gone:false,id:"zzz"},0)===false);
  ok("tarix saqlandi ("+(g.trades||[]).length+")",(g.trades||[]).length===2);
  ok("pul manfiy emas",W()>=0);
  // UI
  try{mk.marketSheet();mk.sellPick();mk.buyList();mk.tradeHistory();g.cars.matiz||(g.cars.matiz={});const bs=mk.genBuyers("kobalt");mk.sellBuyers("kobalt");mk.sellTalk("kobalt",bs[0]);ok("oynalar ochildi",true)}catch(e){ok("oynalar: "+e.message,false)}
  return out});
console.log(r.join("\n"));console.log("page errors:",errs);
await p.evaluate(()=>{const mk=window.T.mk();const g=window.T.gar();g.cars.matiz={paint:0,paints:[0],engine:0};mk.sellTalk("matiz",mk.genBuyers("matiz")[0])});
await p.screenshot({path:process.argv[3]});await b.close()})();
