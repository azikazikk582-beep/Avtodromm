/* ---- M8 (2-qism): metro ichki ko'rinishi: vestibyul, turniket, platforma, tunnel, poyezd, yo'lovchilar ----
   Ichki zal shahar xaritasidan tashqarida (MI.ox, MI.oy) quriladi; o'yinchi u yerga ko'chiriladi.
   Mahalliy o'qlar: x - platforma bo'ylab, z - ko'ndalang, pol y=0. Yo'nalish 1 poyezdi z>0 tomonda, -1 poyezdi z<0 tomonda. */
const MI={ox:-600,oy:-600,PL:24,TZ:5.65,acc:1.8,cars:[-14.6,0,14.6],doors:[-4.4,0,4.4],gates:[-1.9,0,1.9],np:[],pt:0,open:{},rpos:0,dark:[.035,.035,.05],built:false,names:{}};
const miB=(t,x0,y0,z0,x1,y1,z1,c)=>cube(t,Math.min(x0,x1),Math.min(y0,y1),Math.min(z0,z1),Math.max(x0,x1),Math.max(y0,y1),Math.max(z0,z1),c);
/* devordagi yozuv: z=const tekisligida, platformaga qaragan holda */
function miText(t,cx,y,z,text,s,col){
  const chars=[...text.toUpperCase()],w=chars.length*4*s,f=z>0?-1:1,zz=z+f*.02;
  chars.forEach((ch,k)=>{const g=GLYPH[ch];if(!g)return;for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(g[r*3+c]==="1"){
    const u=-w/2+(k*4+c)*s,x=cx+f*u,yy=y-r*s;
    poly(t,[[x,yy,zz],[x+f*s,yy,zz],[x+f*s,yy-s,zz],[x,yy-s,zz]],col,[x,yy,z+f*5])}});
}
function miHallMesh(){
  const t=[],C=rgb,PL=MI.PL,marble=C("#e9e2d2"),floor=C("#bdb7aa"),tile=C("#938d82"),dark=C("#1b1d22"),bed=C("#2a2c31"),rail=C("#9aa0a8"),gold=C("#c9a24a"),red=C(MET.line.col);
  miB(t,-PL,-1.2,-4,36,0,4,floor);
  for(let x=-PL;x<PL;x+=4)miB(t,x,0,-.7,x+2,.012,.7,tile);
  for(const s of[1,-1]){
    miB(t,-PL,0,s*3.25,PL,.014,s*3.45,C("#e8c21a"));
    miB(t,-90,-1.35,s*4,90,-1.2,s*7.3,bed);
    for(const z of[4.95,6.35])miB(t,-90,-1.2,s*z-.05,90,-1.05,s*z+.05,rail);
    for(let x=-88;x<90;x+=1.6)miB(t,x,-1.2,s*4.6,x+.3,-1.14,s*6.7,C("#4a4037"));
    miB(t,-PL-2,-1.35,s*7.3,PL+2,5.2,s*7.5,marble);miB(t,-90,-1.35,s*7.3,-PL-2,4.4,s*7.5,dark);miB(t,PL+2,-1.35,s*7.3,90,4.4,s*7.5,dark);
    miB(t,-PL,2.55,s*7.28,PL,2.75,s*7.3,red);miB(t,-PL,.9,s*7.28,PL,1.0,s*7.3,gold);
    miB(t,-90,-1.35,s*3.9,-PL,4.4,s*4,dark);miB(t,PL,0,s*3.9,36,5.2,s*4,marble);miB(t,36,-1.35,s*3.9,90,4.4,s*4,dark);miB(t,PL,-1.35,s*3.99,36,0,s*4,dark);
    miB(t,-90,4.3,s*3.9,-PL-2,4.4,s*7.5,dark);miB(t,PL+2,4.3,s*3.9,90,4.4,s*7.5,dark);
    miB(t,-PL-2.2,4.4,s*3.9,-PL-2,5.2,s*7.5,marble);miB(t,PL+2,4.4,s*4,PL+2.2,5.2,s*7.5,marble);
    for(const x of[-90,90])miB(t,x-.2,-1.35,s*3.9,x+.2,4.4,s*7.5,C("#050506"));
    for(const x of[-14,14])miB(t,x-3.2,3.1,s*7.24,x+3.2,4.1,s*7.3,C("#1d2a44"));
  }
  miB(t,-PL-2,5.0,-7.5,36.3,5.2,7.5,C("#dcd6c8"));
  miB(t,-PL-.3,0,-4,-PL,5,4,marble);miB(t,-PL-.05,1.2,-2.4,-PL,3.6,2.4,red);
  for(let x=-20;x<=20;x+=8)for(const z of[-1.9,1.9]){
    miB(t,x-.35,0,z-.35,x+.35,4.6,z+.35,C("#f3efe6"));miB(t,x-.46,4.6,z-.46,x+.46,5,z+.46,gold);miB(t,x-.42,0,z-.42,x+.42,.25,z+.42,C("#7d766a"))}
  for(let x=-20;x<=20;x+=8){miB(t,x-.6,4.78,-.6,x+.6,4.98,.6,C("#fff6d8",3));miB(t,x-.1,4.5,-.1,x+.1,4.78,.1,gold)}
  for(let x=-16;x<=16;x+=8){miB(t,x-1,0,-.28,x+1,.46,.28,C("#6d5148"));miB(t,x-1,.46,-.05,x+1,.9,.05,C("#5a4238"))}
  /* vestibyul: kassa, turniketlar, zina, chiqish belgisi */
  miB(t,36,0,-4,36.3,5.2,4,marble);
  for(let k=0;k<9;k++)miB(t,33+k*.33,0,-1.7,36,.22*(k+1),1.7,C(k%2?"#a39f95":"#8f8b82"));
  for(const z of[-1.75,1.75])miB(t,33,0,z-.06,36,2.1,z+.06,C("#8d939b"));
  miB(t,35.9,3.2,-1.2,36,3.9,1.2,C("#1fa85a",3));
  miB(t,29,0,-3.9,33,2.7,-2.5,C("#3d5a80"));miB(t,29.4,1.1,-2.52,32.6,2.1,-2.48,C("#cfe9ff",2.6));miB(t,29,2.7,-3.9,33,2.95,-2.3,C("#2b4263"));
  miB(t,28,4.78,-.5,32,4.98,.5,C("#fff6d8",3));
  {const g=MI.gates,edges=[-4,g[0]-.55,g[0]+.55,g[1]-.55,g[1]+.55,g[2]-.55,g[2]+.55,4];
    for(let i=0;i<edges.length;i+=2)miB(t,25.7,0,edges[i],26.3,1.05,edges[i+1],C("#8d939b"));
    miB(t,25.85,2.6,-4,26.15,2.9,4,C("#59616d"))}
  miText(t,30.9,3.5,-2.3,"KASSA",.16,C("#ffffff",3));
  return upload(t);
}
function miNameMesh(k){
  if(MI.names[k])return MI.names[k];
  const t=[],name=MET.st[k].n.replace(/[‘’'`]/g,"");
  for(const s of[1,-1])for(const x of[-14,14])miText(t,x,3.85,s*7.24,name,name.length>12?.1:.15,rgb("#ffffff",3));
  return MI.names[k]=upload(t);
}
function miCarMesh(){
  const t=[],C=rgb,blue=C("#2a63b8"),blue2=C("#1f4f96"),white=C("#e6ebf0"),dk=C("#15181d"),L=7.2,D=MI.doors;
  miB(t,-6.9,-.95,-1.15,6.9,-.06,1.15,dk);
  for(const x of[-4.6,4.6]){miB(t,x-1.3,-1.08,-1.05,x+1.3,-.5,1.05,C("#2b2f36"));for(const z of[-.95,.95])for(const dx of[-.8,.8])miB(t,x+dx-.36,-1.14,z-.1,x+dx+.36,-.42,z+.1,C("#3b4048"))}
  miB(t,-L,-.06,-1.35,L,.02,1.35,C("#5b6068"));
  miB(t,-L,2.62,-1.35,L,2.92,1.35,white);miB(t,-7,2.56,-.16,7,2.62,.16,C("#fffbe8",3));
  for(const x of[-L,L]){miB(t,x-.06,.02,-1.35,x+.06,2.62,1.35,blue2);miB(t,x-.08,1.15,-.9,x+.08,2.1,.9,C("#0f1722"))}
  for(const s of[1,-1]){
    const cuts=[-L,D[0]-.68,D[0]+.68,D[1]-.68,D[1]+.68,D[2]-.68,D[2]+.68,L];
    for(let i=0;i<cuts.length;i+=2){const a=cuts[i],b=cuts[i+1];
      miB(t,a,.02,s*1.29,b,1.02,s*1.35,blue);miB(t,a,1.02,s*1.3,b,1.12,s*1.36,white);miB(t,a,2.05,s*1.29,b,2.62,s*1.35,blue);
      miB(t,a,1.12,s*1.3,a+.12,2.05,s*1.35,blue2);miB(t,b-.12,1.12,s*1.3,b,2.05,s*1.35,blue2);
      if(b-a>1.4){miB(t,a+.15,.02,s*.8,b-.15,.46,s*1.29,C("#7a4a3a"));miB(t,a+.15,.46,s*1.2,b-.15,.95,s*1.29,C("#8a5645"))}}
    for(const d of D)miB(t,d-.68,2.1,s*1.29,d+.68,2.62,s*1.35,blue);
  }
  for(const d of D)miB(t,d-.03,.02,-.03,d+.03,2.56,.03,C("#c9ced6"));
  /* o'tirgan yo'lovchilar */
  [[-2.3,1,0],[-1.7,1,3],[2.6,-1,1],[5.9,1,4],[-6,-1,2],[1.9,1,5]].forEach(([x,s,c])=>{
    miB(t,x-.2,.46,s*.75,x+.2,.62,s*1.2,C("#27303f"));miB(t,x-.22,.62,s*.95,x+.22,1.2,s*1.25,C(BUS_COLS[c]));miB(t,x-.14,1.22,s*.98,x+.14,1.5,s*1.24,C("#e0b48f"))});
  const car=upload(t),d=[];
  for(const s of[1,-1])for(const x of D){miB(d,x-.68,.02,s*1.3,x-.01,2.1,s*1.34,C("#3a74c9"));miB(d,x+.01,.02,s*1.3,x+.68,2.1,s*1.34,C("#3a74c9"));
    miB(d,x-.56,1.15,s*1.305,x-.1,1.95,s*1.345,C("#0f1722"));miB(d,x+.1,1.15,s*1.305,x+.56,1.95,s*1.345,C("#0f1722"))}
  return{car,door:upload(d)};
}
function miTubeMesh(){
  const t=[],C=rgb,dk=C("#24262b"),bed=C("#2a2c31");
  for(const s of[1,-1]){
    miB(t,-140,-1.35,s*4,140,-1.2,s*7.3,bed);
    for(const z of[4.95,6.35])miB(t,-140,-1.2,s*z-.05,140,-1.05,s*z+.05,C("#9aa0a8"));
    miB(t,-140,-1.35,s*3.9,140,4.4,s*4,dk);miB(t,-140,-1.35,s*7.3,140,4.4,s*7.5,dk);miB(t,-140,4.3,s*3.9,140,4.4,s*7.5,dk);
    for(const y of[1.6,1.85,2.1])miB(t,-140,y,s*7.26,140,y+.06,s*7.3,C("#3a3d44"));
  }
  return upload(t);
}
function miBuild(){if(MI.built||!gl)return;MI.built=true;MI.hall=miHallMesh();const c=miCarMesh();MI.car=c.car;MI.door=c.door;MI.tube=miTubeMesh()}
/* yurish mumkin bo'lmagan joylar (dunyo koordinatasida) */
function miSolid(wx,wy){
  const x=wx-MI.ox,z=wy-MI.oy,PL=MI.PL;
  if(x<-PL+.4||x>35.6||Math.abs(z)>3.7)return true;
  if(x>32.7&&Math.abs(z)>1.65)return true;
  if(Math.abs(x-26)<.42){
    if(!MI.gates.some(g=>Math.abs(z-g)<.45))return true;
    return !(MET.ticket||(walk&&walk.x-MI.ox<26));
  }
  if(x>28.8&&x<33.2&&z<-2.3)return true;
  if(x<21){
    for(let c=-20;c<=20;c+=8)if(Math.abs(x-c)<.55&&Math.abs(Math.abs(z)-1.9)<.55)return true;
    for(let c=-16;c<=16;c+=8)if(Math.abs(x-c)<1.15&&Math.abs(z)<.42)return true;
  }
  return false;
}
/* poyezdning platformadagi holati: {x: siljish, open: eshik ochiq} yoki null */
function metTrain(k,dir,now){
  const n=MET.st.length;if((dir>0&&k===n-1)||(dir<0&&k===0))return null;
  const H=MET.hold;
  if(H&&H.k===k&&H.dir===dir){if(now<H.until)return{x:0,open:now<H.until-.8};const since=now-H.until;if(since<9)return{x:dir*.5*MI.acc*since*since,open:false};MET.hold=null}
  const eta=metArr(k,dir,now)-now;
  if(eta<=0)return{x:0,open:eta<-.6&&eta>-MET.dwell+.8};
  if(eta<8)return{x:-dir*.5*MI.acc*eta*eta,open:false};
  const since=MET.headway-MET.dwell-eta;
  if(since>=0&&since<9)return{x:dir*.5*MI.acc*since*since,open:false};
  return null;
}
const miDoorX=x=>{let best=0,bd=1e9;for(const c of MI.cars)for(const d of MI.doors){const q=c+d;if(Math.abs(q-x)<bd){bd=Math.abs(q-x);best=q}}return best};
function miDirs(k){const n=MET.st.length,o=[];if(k<n-1)o.push(1);if(k>0)o.push(-1);return o}
function miWaiter(k,placed){
  const dirs=miDirs(k),side=dirs[Math.floor(Math.random()*dirs.length)]||1,x=-21+Math.random()*42,z=side*(2.5+Math.random()*.6);
  const p={x,z,side,c:Math.floor(Math.random()*BUS_COLS.length),h:1.55+Math.random()*.3,s:"wait",wp:[],ph:Math.random()*6};
  if(!placed){p.x=34.4;p.z=(Math.random()-.5)*2;p.wp=[[26,MI.gates[Math.floor(Math.random()*3)]],[x,z]]}
  return p;
}
function miPaxInit(k){
  MI.np=[];MI.open={};const n=MET.paxMin+Math.floor(Math.random()*(MET.paxMax-MET.paxMin+1));
  for(let i=0;i<n;i++)MI.np.push(miWaiter(k,true));MI.pt=MET.paxEvery;
}
function miPaxStep(dt,k,now){
  MI.pt-=dt;if(MI.pt<=0){MI.pt=MET.paxEvery*(.6+Math.random()*.8);if(MI.np.length<MET.paxMax+4)MI.np.push(miWaiter(k,false))}
  for(const dir of miDirs(k)){
    const T=metTrain(k,dir,now),op=!!(T&&T.open);
    if(op&&!MI.open[dir]){
      tone(880,.14,"triangle",.1);
      const m=1+Math.floor(Math.random()*4);
      for(let i=0;i<m;i++){const dx=miDoorX(-20+Math.random()*40);
        MI.np.push({x:dx,z:dir*4.5,side:0,c:Math.floor(Math.random()*BUS_COLS.length),h:1.55+Math.random()*.3,s:"alight",ph:0,wp:[[dx+(Math.random()-.5),dir*2.6],[24.6,MI.gates[i%3]],[27.4,MI.gates[i%3]],[34.6,0]]})}
      let n=0;for(const p of MI.np)if(p.s==="wait"&&p.side===dir&&!p.wp.length){p.s="board";p.wp=[[miDoorX(p.x),dir*3.5],[miDoorX(p.x),dir*4.7]];p.delay=n++*.5}
    }
    MI.open[dir]=op;
    if(!op)for(const p of MI.np)if(p.s==="board"&&p.side===dir&&Math.abs(p.z)<3.6){p.s="wait";p.wp=[[p.x,dir*2.8]]}
  }
  for(let i=MI.np.length-1;i>=0;i--){const p=MI.np[i];p.mv=0;
    if(p.delay>0){p.delay-=dt;continue}
    if(!p.wp.length){if(p.s!=="wait")MI.np.splice(i,1);continue}
    const[tx,tz]=p.wp[0],dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz),sp=1.35*dt;
    if(d<=sp){p.x=tx;p.z=tz;p.wp.shift()}else{p.x+=dx/d*sp;p.z+=dz/d*sp;p.mv=1;p.ph+=dt*7}
  }
}
function miPeople(t){
  for(const p of MI.np){const x=p.x,z=p.z,sw=p.mv?Math.sin(p.ph)*.16:0;
    miB(t,x-.1+sw,0,z-.14,x+.1+sw,.8,z,rgb("#27303f"));miB(t,x-.1-sw,0,z,x+.1-sw,.8,z+.14,rgb("#27303f"));
    miB(t,x-.22,.8,z-.2,x+.22,1.4,z+.2,rgb(BUS_COLS[p.c]));miB(t,x-.14,1.42,z-.14,x+.14,p.h,z+.14,rgb("#e0b48f"));miB(t,x-.15,p.h-.08,z-.15,x+.15,p.h+.06,z+.15,rgb("#2b2220"))}
}
function metEnter(s){
  if(!walk||METIN)return false;miBuild();
  METIN={k:s.k};MET.ride=null;MET.hold=null;MET.ticket=false;miPaxInit(s.k);
  walk.x=MI.ox+31.6;walk.y=MI.oy;walk.a=Math.PI;walk.cam=Math.PI;$("app").classList.add("metro");walk.v=0;walk.phase="walk";washing=false;eye=look=null;actText="~";
  stats.metro=(stats.metro||0)+1;EventBus.emit("metro-enter",s);tone(660,.1,"triangle",.12);toast(s.n+" bekati · turniketdan o‘ting",3.5);
  return true;
}
function metPay(){
  if(!METIN)return false;if(MET.ticket)return true;
  if(!ecoOut(MET.fare,"Metro chiptasi ("+MET.st[METIN.k].n+")")){toast("Chipta uchun pul yetarli emas ("+som(MET.fare)+")",3);return false}
  MET.ticket=true;saveWallet();actText="~";tone(990,.12,"triangle",.14);toast("Chipta olindi · turniketdan o‘ting",3);return true;
}
function metLeave(){
  if(!METIN)return;const st=MET.st[METIN.k];
  METIN=null;MET.ride=null;MET.hold=null;MET.ticket=false;MI.np=[];eye=look=null;actText="~";$("app").classList.remove("metro");
  if(walk){walk.phase="walk";metExit(st);walk.cam=undefined;EventBus.emit("metro-alight",st)}
}
/* platformada ochiq eshik oldida turganda poyezd yo'nalishi (1/-1) yoki 0 */
function metDoorDir(){
  if(!METIN||!walk||MET.ride)return 0;const x=walk.x-MI.ox,z=walk.y-MI.oy;
  if(Math.abs(x)>22.5||Math.abs(z)<2.3)return 0;const dir=z>0?1:-1,T=metTrain(METIN.k,dir,metNow());
  return T&&T.open?dir:0;
}
function metActs(){
  if(!walk||walk.phase!=="walk")return[];
  if(!METIN){const s=metrNear();return s?[["m-in","Metroga tushish · "+s.n]]:[]}
  const x=walk.x-MI.ox,o=[];
  if(x>32.4)o.push(["m-out","Ko‘chaga chiqish"]);
  if(!MET.ticket&&x>26.3&&x<29)o.push(["m-pay","Chipta · "+som(MET.fare)]);
  if(metDoorDir())o.push(["m-board",MET.ticket||x<26?"Poyezdga chiqish":"Chipta kerak"]);
  return o;
}
function metAct(k){
  stick={x:0,y:0};
  if(k==="m-in"){const s=metrNear();if(s)metEnter(s)}
  else if(k==="m-out")metLeave();
  else if(k==="m-pay")metPay();
  else if(k==="m-board"){const d=metDoorDir();if(d)metBoard({i:METIN.k},d)}
}
function metroStep(dt){
  const now=metNow(),R=MET.ride;
  if(R&&R.phase==="ride"){
    const left=R.arrive-now,el_=R.total-left,v=MET.speed*Math.max(.05,Math.min(1,el_/4,left/4));MI.rpos+=v*dt;
    if(left<=0){
      const d=MET.st[R.dest];METIN.k=R.dest;MET.hold={k:R.dest,dir:R.dir,until:now+MET.dwell};MET.ride=null;miPaxInit(R.dest);MI.open[R.dir]=true;
      walk.x=MI.ox;walk.y=MI.oy+R.dir*2.7;walk.a=R.dir>0?-Math.PI/2:Math.PI/2;walk.cam=-walk.a;walk.phase="walk";walk.v=0;eye=look=null;actText="~";
      tone(880,.2,"triangle",.16);toast(d.n+" bekati",3.5);EventBus.emit("metro-arrive",d);
    }
    return;
  }
  miPaxStep(dt,METIN.k,now);
}
function miRideView(){
  const R=MET.ride,zc=MI.oy+R.dir*MI.TZ,j=Math.sin(performance.now()/90)*.012;
  return[[MI.ox-3.2*R.dir,1.72+j,zc+R.dir*.35],[MI.ox+3*R.dir,1.35,zc-R.dir*.75]];
}
function metroPaint(S){
  if(!METIN||!gl)return;miBuild();
  const Z=tr(MI.ox,0,MI.oy),now=metNow(),k=METIN.k,R=MET.ride,q=[];
  gl.uniform1f(loc.lum,1.05);gl.uniform3fv(loc.sky,MI.dark);gl.uniform1f(loc.beamK,0);
  if(R&&R.phase==="ride"){
    paint(MI.tube,Z);
    for(const c of MI.cars){const m=tr(MI.ox+c,0,MI.oy+R.dir*MI.TZ);paint(MI.car,m,.3);paint(MI.door,m,.3)}
    const off=MI.rpos%16;
    for(let x=-128;x<=128;x+=16){const lx=x-off*R.dir;miB(q,lx-.5,3.1,R.dir*7.2,lx+.5,3.3,R.dir*7.28,rgb("#fff1c2",3));miB(q,lx-.08,-1,R.dir*4.02,lx+.08,3.9,R.dir*4.08,rgb("#4a4e57"))}
  }else{
    paint(MI.hall,Z);paint(miNameMesh(k),Z);
    for(const dir of[1,-1]){const T=metTrain(k,dir,now);if(!T)continue;
      for(const c of MI.cars){const m=tr(MI.ox+T.x+c,0,MI.oy+dir*MI.TZ);paint(MI.car,m,.3);if(!T.open)paint(MI.door,m,.3)}}
    const open=MET.ticket||(walk&&walk.x-MI.ox<26);
    for(const g of MI.gates){miB(q,25.75,1.05,g-.62,26.25,1.2,g-.5,rgb(open?"#2fe08a":"#ff4a42",3));miB(q,25.75,1.05,g+.5,26.25,1.2,g+.62,rgb(open?"#2fe08a":"#ff4a42",3));
      if(!open)miB(q,25.96,.55,g-.5,26.04,.95,g+.5,rgb("#c9ced6"))}
    miPeople(q);
  }
  if(q.length){gl.bindBuffer(gl.ARRAY_BUFFER,dyn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q),gl.DYNAMIC_DRAW);paint({b:dyn,n:q.length/10},Z)}
  if(!(R&&R.phase==="ride")){const x_=[];paintWalker(x_,true);
    if(x_.length){gl.bindBuffer(gl.ARRAY_BUFFER,dyn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(x_),gl.DYNAMIC_DRAW);paint({b:dyn,n:x_.length/10},I)}}
  gl.uniform1f(loc.lum,S.lum);gl.uniform3fv(loc.sky,S.sky);
}
