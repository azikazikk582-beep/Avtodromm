/* ---- M11 3-qadam (9.43): umumiy shahar. Shahar mashinalari va avtobuslarni mezbon boshqaradi va hammaga uzatadi;
   mehmonlar o'z mashinalarini to'xtatib, mezbonnikini ko'rsatadi. Mezbon har o'yinchi atrofida mashina paydo qiladi.
   Odamlar (NPC) harakati umumiy vaqtdan (townT) hisoblanadi, shuning uchun tarmoqsiz ham hammada bir xil. ---- */
const MPT={net:null,t:0,on:false,k:0,bt:0};
function mpAnchors(){
  const a=[pt(car,1.3,0)];
  for(const o of MP.others.values())if(o.lv)a.push(o.w||[o.x+Math.cos(o.a)*1.3,o.y+Math.sin(o.a)*1.3]);
  return a;
}
const mpShared=()=>MP.host&&MP.others.size>0;
function mpFar(o,me){
  if(!mpShared())return Math.hypot(o.x-me[0],o.y-me[1])>230;
  for(const p of mpAnchors())if(Math.hypot(o.x-p[0],o.y-p[1])<=230)return false;
  return true;
}
/* yangi mashina eng kam mashinali o'yinchi atrofida paydo bo'ladi */
function mpSpawnAt(){
  if(!mpShared())return undefined;
  let best,bn=1e9;for(const p of mpAnchors()){let n=0;for(const q of traffic)if(Math.hypot(q.x-p[0],q.y-p[1])<230)n++;if(n<bn){bn=n;best=p}}
  return best;
}
function mpNearAny(x,y,d){if(!mpShared())return false;for(const p of mpAnchors())if(Math.hypot(x-p[0],y-p[1])<d)return true;return false}
/* shahar mashinasi boshqa o'yinchining mashinasi va piyodasiga ham yo'l beradi */
function mpYield(front,dx,dy,want){
  if(!MP.others.size)return want;
  for(const o of MP.others.values()){if(!o.lv)continue;
    if(o.w){const wa=(o.w[0]-front[0])*dx+(o.w[1]-front[1])*dy,ws=Math.abs((o.w[0]-front[0])*dy-(o.w[1]-front[1])*dx);if(wa>-1&&wa<10&&ws<1.8)want=Math.min(want,Math.max(0,(wa-2.5)*.9))}
    const cx=o.x+Math.cos(o.a)*1.3,cy=o.y+Math.sin(o.a)*1.3,ah=(cx-front[0])*dx+(cy-front[1])*dy,sd=Math.abs((cx-front[0])*dy-(cy-front[1])*dx);
    if(ah>-1&&ah<11&&sd<2.4)want=Math.min(want,Math.max(0,(ah-4)*.9))}
  return want;
}
const mpCarObj=i=>({x:1e6,y:1e6,a:0,d:0,v:0,v0:8,col:HWCOL[i%8],kind:"town"});
/* mezbon: mashinalar soni o'yinchilar soniga qarab, holatni uzatish */
function mpTrafficHost(){
  if(!isReal()||!Array.isArray(traffic))return;
  if(MP.host&&MP.conns.size){
    const want=Math.min(MPC.maxCars,16+MPC.perGuest*MP.others.size);
    while(traffic.length<want)traffic.push(mpCarObj(traffic.length));
    if(traffic.length>want)traffic.length=want;
    if(++MPT.k%MPC.trEvery===0){const c=[];for(const o of traffic)c.push(o.e?Math.round(o.x*10)/10:1e6,o.e?Math.round(o.y*10)/10:1e6,mpR(o.a),Math.round(o.v*10)/10);mpAll({t:"tr",c})}
    if((MPT.bt+=1/MPC.hz)>=MPC.busEvery){MPT.bt=0;const b=[];BUS.L.forEach((L,li)=>L.buses.forEach((q,bi)=>b.push(li,bi,q.i,mpR(q.s),mpR(Math.max(0,q.dwell)),q.ns,q.pax)));if(b.length)mpAll({t:"bs",b})}
  }else if(!MP.conns.size&&!MPT.on&&traffic.length>16)traffic.length=16;
}
function mpTrafficData(m){
  if(MP.host)return;
  if(m.t==="tr"){const c=m.c;if(!Array.isArray(c)||c.length%4||c.length>MPC.maxCars*4)return;
    const n=[];for(let i=0;i<c.length;i+=4){const x=+c[i],y=+c[i+1],a=+c[i+2],v=+c[i+3];if(![x,y,a,v].every(Number.isFinite))return;n.push([x,y,a,Math.max(-40,Math.min(40,v))])}
    MPT.net=n;MPT.t=performance.now()}
  else if(m.t==="bs"){const b=m.b;if(!Array.isArray(b)||b.length%7)return;
    for(let j=0;j<b.length;j+=7){const L=BUS.L[b[j]],q=L&&L.buses[b[j+1]],i=b[j+2],s=+b[j+3];if(!q||!Number.isInteger(i)||i<0||i>=L.seg.length||!Number.isFinite(s))continue;
      const sg=L.seg[i];if(s<0||s>sg.e.len+1)continue;
      if(q.i!==i||Math.abs(q.s-s)>MPC.busSnap){q.i=i;q.s=s;q.e=sg.e;q.dir=sg.dir;rtPlace(q,1)}
      q.dwell=Math.max(0,Math.min(60,+b[j+4]||0));if(Number.isInteger(b[j+5])&&b[j+5]>=0)q.ns=b[j+5]%L.stops.length;q.pax=Math.max(0,Math.min(BUS.cap,+b[j+6]||0))}}
}
/* mehmon: mezbon mashinalarini ko'rsatadi (silliq), o'zinikini hisoblamaydi. true = mahalliy hisob o'tkazib yuboriladi */
function mpNetTraffic(dt){
  const N=MPT.net;
  if(MP.host||!MP.conns.size||!N||performance.now()-MPT.t>MPC.trWait*1000){
    if(MPT.on){MPT.on=false;MPT.net=null;if(traffic.length>16)traffic.length=16;for(const o of traffic){o.e=null;o.net=0}}
    return false}
  MPT.on=true;
  while(traffic.length<N.length)traffic.push(mpCarObj(traffic.length));
  if(traffic.length>N.length)traffic.length=N.length;
  const k=Math.min(1,dt*10);
  for(let i=0;i<N.length;i++){const q=N[i],o=traffic[i];o.net=1;o.e=null;o.v=q[3];
    if(q[0]>9e5||Math.hypot(o.x-q[0],o.y-q[1])>25){o.x=q[0];o.y=q[1];o.a=q[2]}
    else{const ex=Math.cos(q[2])*q[3]*.1,ey=Math.sin(q[2])*q[3]*.1;o.x+=(q[0]+ex-o.x)*k;o.y+=(q[1]+ey-o.y)*k;o.a+=angDiff(q[2],o.a)*k}}
  return true;
}
/* NPC: umumiy vaqt bo'yicha aniq (tasodifsiz) yurish: uydan nuqtaga borib, turib, qaytadi */
function npcHash(n,k){let h=2166136261;const s=n.id+":"+k;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function npcPoint(n,k){
  const h=npcHash(n,k),a=(h%6283)/1000;let r=1+((h>>>13)%1000)/1000*(LIFE.talk.roam-1);
  for(;r>.4;r-=.6){const x=n.hx+Math.cos(a)*r,y=n.hy+Math.sin(a)*r;if(!rtSolid(x,y)&&!rtSolid(n.hx+Math.cos(a)*r/2,n.hy+Math.sin(a)*r/2))return[x,y]}
  return[n.hx,n.hy];
}
function npcStep(n,dt){
  if(n.hx===undefined){n.hx=n.x;n.hy=n.y;n.ph=(npcHash(n,"p")%12000)/1000}
  n.mv=0;
  if(walk&&Math.hypot(n.x-walk.x,n.y-walk.y)<LIFE.talk.reach+1.2)return;
  const T=LIFE.talk.cycle,t=townT+n.ph,k=Math.floor(t/T),f=(t-k*T)/T;
  if(n.k!==k){n.k=k;n.p=npcPoint(n,k)}
  const g=f<.3?f/.3:f<.6?1:f<.9?1-(f-.6)/.3:0,tx=n.hx+(n.p[0]-n.hx)*g,ty=n.hy+(n.p[1]-n.hy)*g,d=Math.hypot(tx-n.x,ty-n.y);
  if(d>4||dt<=0){n.x=tx;n.y=ty}else if(d>.001){const sp=Math.min(d,dt*1.6);n.x+=(tx-n.x)/d*sp;n.y+=(ty-n.y)/d*sp}
  n.mv=(f<.3||(f>=.6&&f<.9))&&(n.p[0]!==n.hx||n.p[1]!==n.hy)?1:0;
}
