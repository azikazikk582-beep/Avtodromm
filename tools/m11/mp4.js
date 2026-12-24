/* ---- M11 4-qadam (9.44): kechikishni o'lchash va qoplash, mezbon mashinalari mehmon mashinasiga uriladi (to'xtaydi),
   yo'l chetidagi yo'lovchilar va bekatda kutuvchilar umumiy, odam har qanday o'yinchi yonida to'xtaydi. ---- */
const MPF={n:0,prev:new Map(),gone:new Set(),acc:0,pacc:0,wacc:0};
/* oldinga hisoblash vaqti: xabar yoshi + aloqa kechikishining yarmi */
const mpLead=t=>Math.min(MPC.leadMax,Math.max(0,(performance.now()-t)/1000)+(MP.rtt||0)/2);
function mpBlocks(o){
  if(!mpShared())return false;
  for(const q of MP.others.values()){if(!q.lv||Math.hypot(q.x-o.x,q.y-o.y)>9)continue;
    const c={x:q.x,y:q.y,a:q.a};if(edges(o).some(s=>segHitsCar(c,s)))return true}
  return false;
}
function mpWalkerNear(x,y,d){for(const q of MP.others.values())if(q.lv&&q.w&&Math.hypot(q.w[0]-x,q.w[1]-y)<d)return true;return false}
const mpFarePack=f=>({id:f.fid,x:mpR(f.x),y:mpR(f.y),a:mpR(f.a),n:f.name,g:f.g,c:f.col,p:f.pants,k:f.cap||0,l:Math.max(0,Math.round(f.life-(Date.now()-f.born)))});
function mpFareIn(q){
  if(!q||typeof q!=="object")return;const id=String(q.id||"").slice(0,20),x=mpNum(q.x,-6000,6000),y=mpNum(q.y,-6000,8000),a=mpNum(q.a,-100,100),l=mpNum(q.l,0,300000);
  if(!id||x===null||y===null||a===null||l===null||l<2000||MPF.gone.has(id)||fares.some(f=>f.fid===id)||fares.length>=MPC.fareMax)return;
  fares.push({x,y,a,name:mpName(q.n),g:q.g==="f"?"f":"m",col:mpCol(q.c),pants:mpCol(q.p),cap:q.k?mpCol(q.k):null,born:Date.now(),life:l,fid:id,net:1});
}
function mpFareOut(id){id=String(id||"");MPF.gone.add(id);const f=fares.find(f=>f.fid===id);if(f&&!f.seen)fares=fares.filter(q=>q!==f)}
function mpBusWait(w){
  if(MP.host||!Array.isArray(w))return;
  w.forEach((a,li)=>{const L=BUS.L[li];if(!L||!Array.isArray(a))return;a.forEach((n,i)=>{const st=L.stops[i];if(!st||!Number.isInteger(n))return;n=Math.max(0,Math.min(BUS.maxWait,n));
    while(st.w.length<n)busAddWaiter(st);while(st.w.length>n)st.w.pop()})});
}
function mpShareTick(dt){
  if(!MP.conns.size||!isReal()){MPF.prev.clear();return}
  const cur=new Map();
  for(const f of fares){if(f.app)continue;
    if(!f.fid){f.fid=MP.id+"f"+(++MPF.n);mpAll({t:"fa",f:mpFarePack(f)})}
    if(f.seen)f.off=1;cur.set(f.fid,f)}
  for(const[id,f]of MPF.prev)if(!cur.has(id)&&f.off){mpAll({t:"fx",id});MPF.gone.add(id)}   /* taklif qilingan yo'lovchi ketdi: hammada o'chadi */
  MPF.prev=cur;
  if((MPF.acc+=dt)>=MPC.fareEvery){MPF.acc=0;for(const f of cur.values())if(!f.net)mpAll({t:"fa",f:mpFarePack(f)})}
  if((MPF.pacc+=dt)>=MPC.pingEvery){MPF.pacc=0;mpAll({t:"pg",k:performance.now()})}
  if(MP.host&&(MPF.wacc+=dt)>=MPC.busEvery){MPF.wacc=0;mpAll({t:"bw",w:BUS.L.map(L=>L.stops.map(s=>s.w.length))})}
}
function mpShareData(rid,m,c){
  if(m.t==="pg")mpSend(c,{t:"po",k:m.k});
  else if(m.t==="po"){const d=(performance.now()-(+m.k))/1000;if(d>=0&&d<5)MP.rtt=MP.rtt?MP.rtt*.7+d*.3:d}
  else if(m.t==="fa"){if(MP.host)mpAll(m,rid);mpFareIn(m.f)}
  else if(m.t==="fx"){if(MP.host)mpAll(m,rid);mpFareOut(m.id)}
  else if(m.t==="bw")mpBusWait(m.w);
}
