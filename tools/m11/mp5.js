/* ---- M11 5-qadam (9.45): yo'lovchini band qilish (ikki o'yinchi bir yo'lovchini ololmaydi), mezbon chiqsa guruh saqlanadi
   (eng kichik ID li o'yinchi yangi mezbon), bekat kutuvchilarining ko'rinishi hammada bir xil. ---- */
function mpLook(st,k){
  let h=2166136261;for(const v of[Math.round(st.x*10),Math.round(st.y*10),k]){h^=v&0xffff;h=Math.imul(h,16777619);h^=(v>>16)&0xffff;h=Math.imul(h,16777619)}h>>>=0;
  return{x:-1.6+(h%3200)/1000,c:(h>>>12)%BUS_COLS.length,h:1.55+((h>>>20)%300)/1000};
}
function mpFareClaim(rid,m){
  const id=String(m.id||""),by=MP.host?rid:String(m.by||rid).slice(0,6),f=fares.find(f=>f.fid===id);
  if(MP.host)mpAll({t:"fc",id,by},rid);
  if(!f||by===MP.id)return;
  if(f.seen){                                   /* ikkalamiz bir vaqtda to'xtadik: kichik ID li oladi */
    if(by<MP.id){fares=fares.filter(q=>q!==f);MPF.gone.add(id);if(state==="pause"&&!$("card").hidden){$("card").hidden=true;resume()}toast("Bu yo‘lovchini do‘stingiz oldi",3.5)}
  }else{f.busy=1;f.busyT=performance.now()}
}
function mpClaimTick(){
  const now=performance.now();
  for(const f of fares){if(f.app||!f.fid)continue;
    if(f.seen&&!f.cl){f.cl=1;mpAll({t:"fc",id:f.fid,by:MP.id})}
    if(f.busy&&now-f.busyT>MPC.busyMax*1000)f.busy=0}
  if(MPF.gone.size>400)MPF.gone.clear();
}
/* mezbon chiqdi: qolganlar orasida eng kichik ID li yangi mezbon bo'ladi, boshqalar unga qayta ulanadi */
function mpMigrate(ids){
  ids=ids.filter(i=>/^[A-Z2-9]{6}$/.test(i));if(!ids.length)return;
  const all=[MP.id,...ids].sort(),h=all[0];
  if(h===MP.id){toast("Mezbon chiqdi. Endi siz mezbonsiz, do‘stlar qayta ulanadi",5);return}
  let n=0;const go=()=>{
    if(!MP.peer||MP.status!=="on"||MP.conns.size||n++>=MPC.migrate)return;
    MP.join="";MP.host=false;try{mpWire(MP.peer.connect(MPC.prefix+h,{reliable:true}),false);MP.join=h}catch(e){}
    setTimeout(()=>{if(!MP.conns.size){MP.join="";go()}},2500)};
  toast("Mezbon chiqdi. Yangi mezbonga ulanilmoqda…",4);setTimeout(go,700+ids.indexOf(MP.id)*0+Math.random()*400);
}
