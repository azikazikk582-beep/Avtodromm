/* ---- M11: do'stlar bilan onlayn o'yin. Har o'yinchiga 6 belgili ID beriladi ("td-mp-id"); do'stining ID sini yozgan o'yinchi unga ulanadi.
   Ulanish: WebRTC (PeerJS 1.5.5, MIT) — o'yinchilar to'g'ridan-to'g'ri bog'lanadi, faqat tanishtirish uchun PeerJS umumiy serveri ishlatiladi
   (data/game.json -> mp.server bilan o'z serveringizga almashtirish mumkin). Birinchi ulangan odam qabul qilgan o'yinchi — mezbon:
   u boshqalarning holatini bir-biriga uzatadi, vaqt va ob-havoni belgilaydi. Server yo'q, shuning uchun iqtisodiyot serverda tekshirilmaydi.
   Boshqa o'yinchidan kelgan har ma'lumot tekshiriladi (mpNum, mpCol). ---- */
const MPC=GAME_DATA.mp;
const MP={id:"",peer:null,conns:new Map(),others:new Map(),host:false,status:"off",err:"",opts:null,timer:0,last:0,wacc:0,pay:new Map(),got:new Set(),sent:0,recv:0};
const mpGen=()=>{const A="ABCDEFGHJKMNPQRSTUVWXYZ23456789";let s="";for(let i=0;i<6;i++)s+=A[Math.floor(Math.random()*A.length)];return s};
MP.id=String(Store.read("td-mp-id",'""')||"");if(!/^[A-Z2-9]{6}$/.test(MP.id)){MP.id=mpGen();Store.write("td-mp-id",MP.id)}
ICON.mp=["#2f7fd6",'<path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 19c0-3 3-5 6-5s6 2 6 5M14 14.3c.6-.2 1.3-.3 2-.3 3 0 6 2 6 5"/>'];
const mpNum=(v,a,b)=>Number.isFinite(+v)?Math.min(b,Math.max(a,+v)):null;
const mpCol=c=>/^#[0-9a-fA-F]{6}$/.test(c)?c:"#d9d9d9";
const mpName=n=>String(n||"Haydovchi").replace(/[<>&"]/g,"").slice(0,16)||"Haydovchi";
const mpSend=(c,m)=>{try{if(c&&c.open){c.send(m);MP.sent++;return true}}catch(e){}return false};
const mpAll=(m,skip)=>{for(const[id,c]of MP.conns)if(id!==skip)mpSend(c,m)};
function mpOn(){
  if(MP.peer)return true;
  if(typeof Peer!=="function"){MP.err="kutubxona yo‘q";return false}
  MP.status="wait";MP.err="";
  let p;try{p=MP.peer=new Peer(MPC.prefix+MP.id,Object.assign({debug:0},MP.opts||MPC.server||{}))}catch(e){MP.status="off";MP.err=String(e.message||e);return false}
  p.on("open",()=>{MP.status="on";EventBus.emit("mp","on")});
  p.on("connection",c=>mpWire(c,true));
  p.on("disconnected",()=>{if(MP.peer===p&&!p.destroyed){MP.status="wait";setTimeout(()=>{try{if(MP.peer===p&&!p.destroyed)p.reconnect()}catch(e){}},MPC.retry*1000)}});
  p.on("error",e=>{const t=e&&e.type||"";MP.err=t||String(e);
    if(t==="unavailable-id"){mpOff();MP.id=mpGen();Store.write("td-mp-id",MP.id);mpOn()}
    else if(t==="peer-unavailable"){toast("Bu ID bilan o‘yinchi onlayn emas",4);MP.join=""}
    else if(t==="network"||t==="server-error"||t==="socket-error")toast("Internet yoki server bilan aloqa yo‘q",4);
    EventBus.emit("mp-error",t)});
  clearInterval(MP.timer);MP.timer=setInterval(mpTick,1000/MPC.hz);MP.last=performance.now();
  return true;
}
function mpOff(){
  mpAll({t:"bye"});for(const c of MP.conns.values())try{c.close()}catch(e){}
  for(const[k,q]of MP.pay){ecoIn(q.amt,"Qaytarildi: do‘stga yetib bormadi")}MP.pay.clear();saveWallet();
  MP.conns.clear();MP.others.clear();clearInterval(MP.timer);MP.timer=0;
  if(MP.peer)try{MP.peer.destroy()}catch(e){}
  MP.peer=null;MP.status="off";MP.host=false;MP.join="";EventBus.emit("mp","off");
}
function mpJoin(code){
  code=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
  if(code.length!==6){toast("ID 6 ta belgidan iborat",3);return false}
  if(code===MP.id){toast("Bu sizning ID ingiz",3);return false}
  if(!MP.peer||MP.status!=="on"){toast("Avval onlaynga chiqing",3);return false}
  if(MP.conns.size){toast(MP.host?"Siz mezbonsiz: do‘stlaringiz sizga ulanadi":"Siz allaqachon guruhdasiz",4);return false}
  MP.join=code;MP.host=false;mpWire(MP.peer.connect(MPC.prefix+code,{reliable:true}),false);return true;
}
function mpWire(c,incoming){
  const rid=String(c.peer||"").slice(MPC.prefix.length);
  c.on("open",()=>{
    if(incoming&&(MP.conns.size>=MPC.max-1||(!MP.host&&MP.conns.size)||MP.join)){mpSend(c,{t:"full"});setTimeout(()=>{try{c.close()}catch(e){}},400);return}
    if(incoming)MP.host=true;else MP.join="";
    MP.conns.set(rid,c);mpSend(c,{t:"hi",v:MPC.v,n:mpName(me_.name),id:MP.id});
    if(incoming)mpWorld(c)});
  c.on("data",m=>{MP.recv++;try{mpData(rid,m,c)}catch(e){}});
  c.on("close",()=>mpDrop(rid));c.on("error",()=>mpDrop(rid));
}
function mpDrop(rid){
  if(!MP.conns.has(rid))return;
  const o=MP.others.get(rid);MP.conns.delete(rid);
  if(MP.host){MP.others.delete(rid);mpAll({t:"left",id:rid});if(o)toast(o.n+" chiqib ketdi",3);if(!MP.conns.size)MP.host=false}
  else{MP.others.clear();toast("Mezbon bilan aloqa uzildi",4)}
  EventBus.emit("mp-left",rid);
}
function mpOther(id,n){let o=MP.others.get(id);if(!o){o={id,n:mpName(n),t:performance.now(),lv:0,x:0,y:0,a:0,u:0,c:"#d9d9d9",st:"kobalt",w:null};MP.others.set(id,o)}return o}
function mpData(rid,m,c){
  if(!m||typeof m!=="object")return;
  if(m.t==="hi"){
    if(m.v!==MPC.v){toast("O‘yin versiyasi mos emas: ikkalangiz ham yangilang",5);mpSend(c,{t:"full"});MP.conns.delete(rid);setTimeout(()=>{try{c.close()}catch(e){}},400);return}
    mpOther(rid,m.n);toast(mpName(m.n)+(MP.host?" qo‘shildi":" guruhiga ulandingiz"),4);tone(880,.12,"triangle",.14);EventBus.emit("mp-join",rid);
  }else if(m.t==="full"){toast("Ulanib bo‘lmadi: guruh to‘la yoki o‘yinchi band",4);MP.conns.delete(rid);MP.join=""}
  else if(m.t==="s"){
    const id=MP.host?rid:String(m.id||rid).slice(0,6);if(id===MP.id||!MP.conns.has(rid))return;
    const x=mpNum(m.x,-6000,6000),y=mpNum(m.y,-6000,8000),a=mpNum(m.a,-1e4,1e4);if(x===null||y===null||a===null)return;
    const o=mpOther(id,m.n);o.x=x;o.y=y;o.a=a;o.u=mpNum(m.u,-80,80)||0;o.lv=m.lv?1:0;o.c=mpCol(m.c);o.st=STYLES[m.st]?m.st:"kobalt";o.t=performance.now();if(m.n)o.n=mpName(m.n);
    o.w=Array.isArray(m.w)&&mpNum(m.w[0],-6000,6000)!==null&&mpNum(m.w[1],-6000,8000)!==null?[+m.w[0],+m.w[1]]:null;
    if(o.sx===undefined||Math.hypot(o.sx-x,o.sy-y)>40){o.sx=x;o.sy=y;o.sa=a}
    if(MP.host)mpAll(Object.assign({},m,{id}),rid);
  }else if(m.t==="left"&&!MP.host)MP.others.delete(String(m.id))
  else if(m.t==="w"&&!MP.host){const g=mpNum(m.g,0,1439);if(g!==null)gmin=g;if(["clear","rain","fog","snow"].includes(m.wx)&&m.wx!==wxState())wxSet(m.wx,true);wxT=600}
  else if(m.t==="pay"){
    const amt=+m.amt>=1?mpNum(m.amt,1,MPC.payMax):null,k=String(m.k||"").slice(0,40),from=MP.host?rid:String(m.from||rid).slice(0,6);if(amt===null||!k)return;
    if(m.to===MP.id){if(!MP.got.has(k)){MP.got.add(k);ecoIn(Math.round(amt),"Do‘stdan: "+mpName(m.n));saveWallet();toast(mpName(m.n)+" sizga "+som(Math.round(amt))+" yubordi",5);tone(988,.2,"triangle",.16)}
      mpSend(c,{t:"ack",k,to:from})}
    else if(MP.host)mpSend(MP.conns.get(String(m.to)),Object.assign({},m,{from}));
  }else if(m.t==="ack"){const k=String(m.k||"");if(m.to===MP.id){if(MP.pay.delete(k))toast("Pul yetib bordi",3)}else if(MP.host)mpSend(MP.conns.get(String(m.to)),m)}
  else if(m.t==="bye")mpDrop(rid);
}
const mpR=v=>Math.round(v*100)/100;
function mpState(){return{t:"s",id:MP.id,n:mpName(me_.name),lv:isReal()?1:0,x:mpR(car.x),y:mpR(car.y),a:mpR(car.a),u:mpR(u),c:carPaint(),st:spec().style,w:walk&&!BKIN&&!METIN&&!CFIN?[mpR(walk.x),mpR(walk.y)]:0}}
function mpWorld(c){const m={t:"w",g:Math.round(gmin),wx:wxState()};if(c)mpSend(c,m);else mpAll(m)}
function mpTick(){
  const now=performance.now(),dt=Math.min(1,(now-MP.last)/1000);MP.last=now;
  if(MP.conns.size)mpAll(mpState());
  if(MP.host&&(MP.wacc+=dt)>=MPC.world){MP.wacc=0;mpWorld()}
  for(const[id,o]of[...MP.others])if(now-o.t>MPC.timeout*1000){if(MP.conns.has(id)){try{MP.conns.get(id).close()}catch(e){}mpDrop(id)}else MP.others.delete(id)}
  for(const[k,q]of MP.pay)if((q.t-=dt)<=0){MP.pay.delete(k);ecoIn(q.amt,"Qaytarildi: do‘stga yetib bormadi");saveWallet();toast("Pul yetib bormadi, "+som(q.amt)+" qaytarildi",5)}
}
function mpGive(id,amt){
  const o=MP.others.get(id);amt=Math.round(amt);if(!o||!(amt>0)||amt>MPC.payMax)return false;
  const c=MP.host?MP.conns.get(id):MP.conns.values().next().value;if(!c||!c.open){toast("Aloqa yo‘q",3);return false}
  if(!ecoOut(amt,"Do‘stga: "+o.n)){toast("Pul yetmaydi",3);return false}
  const k=MP.id+"-"+Date.now().toString(36)+"-"+Math.floor(Math.random()*1e6).toString(36);
  saveWallet();MP.pay.set(k,{amt,t:MPC.payWait});mpSend(c,{t:"pay",to:id,from:MP.id,amt,k,n:mpName(me_.name)});return k;
}
/* boshqa o'yinchilarning mashinalari (shahar mashinalari bilan bir joyda chiziladi) */
function mpCars(){
  if(!MP.others.size||!isReal())return;
  const now=performance.now(),dt=Math.min(.1,(now-(MP.draw||now))/1000);MP.draw=now;
  for(const o of MP.others.values()){
    if(!o.lv||o.sx===undefined)continue;
    const k=Math.min(1,dt*9);o.sx+=(o.x-o.sx)*k;o.sy+=(o.y-o.sy)*k;o.sa+=angDiff(o.a,o.sa)*k;
    if(!seen(o.sx,o.sy,3))continue;
    const key="mp"+o.c+o.st;meshes[key]=meshes[key]||carMesh(o.c,false,o.st);const m=carMatrix({x:o.sx,y:o.sy,a:o.sa});paint(meshes[key],m,1.1);
    const w=carWheels(o.st);for(const f of[0,WB])for(const z of[-w.z,w.z])paint(w.m,mul(m,tr(f,w.y,z)),.25);
  }
}
/* belgi (yashil romb) va piyoda yurgan do'st */
function mpFrame(o){
  if(!MP.others.size||!isReal())return;const g=rgb("#2fe08a",2.5);
  for(const q of MP.others.values()){if(!q.lv||q.sx===undefined)continue;
    const cx=q.sx+Math.cos(q.sa)*1.3,cz=q.sy+Math.sin(q.sa)*1.3;cube(o,cx-.16,2.2,cz-.16,cx+.16,2.52,cz+.16,g);
    if(q.w){lifeMan(o,q.w[0],q.w[1],"#2f7fd6",1,1);cube(o,q.w[0]-.1,2.05,q.w[1]-.1,q.w[0]+.1,2.25,q.w[1]+.1,g)}}
}
function mpSheet(){
  const s=sheet("Onlayn: do‘stlar bilan"),list=el("div",null,"list");s.append(list);
  const row=(a,b)=>{const c=el("div",null,"card2");list.append(c);c.append(el("b",a),el("span",b));return c};
  row("Sizning ID: "+MP.id,"Do‘stingiz shu ID ni o‘z o‘yinida yozadi. Holat: "+({off:"oflayn",wait:"ulanmoqda…",on:MP.conns.size?(MP.host?"mezbon, ":"mehmon, ")+MP.others.size+" do‘st":"onlayn, do‘st kutilmoqda"})[MP.status]+(MP.err&&MP.status!=="on"?" ("+MP.err+")":""));
  if(MP.status==="off"){btn(list,"Onlaynga chiqish",()=>{if(!mpOn())toast("Onlayn rejim ishga tushmadi",4);setTimeout(()=>{if(!$("sheet").hidden)mpSheet()},1500)},"buy");
    list.append(el("p","Internet kerak. Ikkalangiz ham “Toshkent” xaritasida va bir xil versiyada bo‘lishingiz kerak. Guruhda eng ko‘pi "+MPC.max+" kishi.","note"));return}
  if(!MP.conns.size){const inp=el("input");inp.maxLength=6;inp.placeholder="Do‘st ID si";inp.autocapitalize="characters";inp.id="mpCode";inp.style.cssText="font:inherit;padding:10px;border-radius:10px;border:1px solid #445;background:#101620;color:#fff;text-transform:uppercase;width:100%;box-sizing:border-box";list.append(inp);
    btn(list,"Do‘stga qo‘shilish",()=>{if(mpJoin(inp.value))setTimeout(()=>{if(!$("sheet").hidden)mpSheet()},2500)},"buy")}
  const me=lifeMe();
  for(const o of MP.others.values()){const p=o.w||[o.x,o.y],d=Math.round(Math.hypot(p[0]-me[0],p[1]-me[1])/10)*10,box=row(o.n+" · "+o.id,o.lv?(o.w?"piyoda":"mashinada, "+Math.round(Math.abs(o.u)*3.6)+" km/soat")+" · "+d+" m":"boshqa xaritada"),pr=el("div",null,"pair");box.append(pr);
    btn(pr,"Yo‘l ko‘rsatish",()=>{nav={x:p[0],y:p[1],n:o.n};s.hidden=true;start();toast("Yo‘l ko‘rsatilmoqda: "+o.n)});
    for(const a of MPC.gifts)btn(pr,som(a)+" yuborish",()=>{if(mpGive(o.id,a))mpSheet()},wallet.money>=a?"":"off")}
  btn(list,"Yangilash",mpSheet);btn(list,"Uzilish (oflayn)",()=>{mpOff();mpSheet()});
  list.append(el("p","Pul to‘g‘ridan-to‘g‘ri yuboriladi, server tekshirmaydi. "+MPC.payWait+" soniyada yetib bormasa, qaytariladi.","note"));
}
