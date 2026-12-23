/* ---- M9: g'arbiy hudud (OpenStreetMap). Ma'lumot: WEST (tools/osm/build_west.py yig'adi), koordinata boshi siljimagan: x manfiy.
   Yo'llar umumiy grafga qo'shiladi (svetofor, avtobus va metro tanlanganidan keyin, shuning uchun ular o'zgarmaydi).
   Yo'l va bino meshlari sektorlab quriladi: kamera atrofidagi 3x3 sektor (150 m) chiziladi, 5x5 dan tashqaridagilari xotiradan chiqariladi.
   9.36: metro yo'nalishi g'arbga davom ettirilgan; piyoda yetib bo'lmaydigan kafelar ro'yxatdan chiqariladi.
   9.35: g'arbda avtobus yo'nalishlari, sotib olinadigan uy va do'kon.
   9.34: g'arbda svetofor, shoxobcha va do'konlar, uy eshiklari (buyurtma manzili), ko'cha chiroqlari, daraxtlar; 2D xarita ham sektorlab chiziladi. ---- */
const WS={size:WEST.sec,roads:new Map(),bld:new Map(),mesh:new Map(),p2:new Map(),bo:[],built:0,freed:0,ready:false,edges:0,n0:0,sig:0,pois:0,doors:0,lamps:0};
const westIn=(x,y)=>x>=WEST.x0+2&&x<=2&&y>=WEST.y0+2&&y<=WEST.y1-2;
function westInit(){
  if(WS.ready)return;WS.ready=true;
  const put=(m,k,v)=>{let a=m.get(k);if(!a)m.set(k,a=[]);a.push(v)},key=(x,y)=>Math.floor(x/WS.size)+","+Math.floor(y/WS.size);
  const node=(x,y)=>{const k=x+","+y;let i=RT.nid.get(k);if(i===undefined){i=RT.nx.length;RT.nid.set(k,i);RT.nx.push(x*.1);RT.ny.push(y*.1);RT.adj.push([]);RT.inc.push([])}return i};
  const p2=k=>{let q=WS.p2.get(k);if(!q)WS.p2.set(k,q={r:{},b:new Path2D});return q};WS.n0=RT.nx.length;
  for(const r of WEST.roads){const c=r[0],a=r[1],ow=r.length>3,sk=key((a[0]+a[2])*.05,(a[1]+a[3])*.05),q2=p2(sk);
    const P=q2.r[c]=q2.r[c]||new Path2D;P.moveTo(a[0]*.1,a[1]*.1);for(let i=2;i<a.length;i+=2)P.lineTo(a[i]*.1,a[i+1]*.1);
    if(r[2])for(let i=0;i<a.length-2;i+=2)RL.streets.push([r[2],a[i]*.1,a[i+1]*.1,a[i+2]*.1,a[i+3]*.1,RL.cls[c][0]]);
    put(WS.roads,sk,r);
    if(!DRVC[c])continue;
    for(let i=0;i<a.length-2;i+=2){const A=node(a[i],a[i+1]),B=node(a[i+2],a[i+3]);if(A===B)continue;
      const e={a:A,b:B,len:Math.hypot(RT.nx[B]-RT.nx[A],RT.ny[B]-RT.ny[A]),c,w:RL.cls[c][0],ow,name:r[2],id:RT.E.length,west:1};RT.E.push(e);WS.edges++;
      RT.adj[A].push({to:B,e,f:1});if(!ow)RT.adj[B].push({to:A,e,f:-1});RT.inc[A].push(e);RT.inc[B].push(e);rtAddSeg(e)}}
  WEST.bld.forEach((b,bi)=>{const p=b[1],n=p.length/2;let cx=0,cy=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    for(let i=0;i<n;i++){const j=(i+1)%n,x=p[i*2]*.1,y=p[i*2+1]*.1;cx+=x;cy+=y;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
      RL.add(x,y,p[j*2]*.1,p[j*2+1]*.1)}
    cx/=n;cy/=n;{const B=p2(key(cx,cy)).b;B.moveTo(p[0]*.1,p[1]*.1);for(let i=1;i<n;i++)B.lineTo(p[i*2]*.1,p[i*2+1]*.1);B.closePath()}
    if(b[2])RL.named.push({n:b[2],x:cx,y:cy,r:Math.sqrt(n)*5});
    const o={p,x0,y0,x1,y1,b};WS.bo.push(o);for(let i=Math.floor(x0/30);i<=Math.floor(x1/30);i++)for(let j=Math.floor(y0/30);j<=Math.floor(y1/30);j++)put(RT.bc,i+","+j,o);
    put(WS.bld,key(cx,cy),[b,bi+5000])});
  /* bog'langan qismlarni qayta hisoblash: g'arb asosiy grafga qo'shiladi */
  const par=RT.nx.map((_,i)=>i),find=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i};
  for(const e of RT.E)par[find(e.a)]=find(e.b);
  const cnt=new Map();RT.nx.forEach((_,i)=>{const r=find(i);RT.comp[i]=r;cnt.set(r,(cnt.get(r)||0)+1)});
  let bm=0;for(const[r,n]of cnt)if(n>bm){bm=n;RT.main=r}
  westLife();
}
/* g'arbni jonlantirish: svetofor, joylar, eshiklar, chiroqlar (sozlama: data/game.json -> west) */
function westLife(){
  const W=GAME_DATA.west,main=e=>e.west&&RT.comp[e.a]===RT.main;
  {const n=RT.sig.length;RT.mkSig(WS.n0,W.sigMin);WS.sig=RT.sig.length-n}
  /* shoxobcha, do'kon, dorixona, nonvoyxona, servis */
  const R=rng(W.seed),cands=RT.E.filter(e=>main(e)&&e.len>=24&&TRFC[e.c]&&e.c!=="l"),p0=RT.pois.length;
  for(let i=cands.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[cands[i],cands[j]]=[cands[j],cands[i]]}
  const order=[];for(let k=0;k<20;k++)for(const t of Object.keys(W.pois))if(k<W.pois[t])order.push(t);
  let ci=0;
  if(cands.length)for(const t of order){
    for(let tries=0;tries<cands.length;tries++){
      const e=cands[ci++%cands.length],tt=.3+R()*.4,sd=R()<.5?-1:1,ax=RT.nx[e.a],ay=RT.ny[e.a],tx=(RT.nx[e.b]-ax)/e.len,ty=(RT.ny[e.b]-ay)/e.len,px=ax+tx*e.len*tt,py=ay+ty*e.len*tt,
        off=e.w/2+7.1,cx=px-ty*sd*off,cy=py+tx*sd*off,ang=Math.atan2(ty*sd,tx*sd);
      if(RT.pois.some(q=>q.t===t&&Math.hypot(q.x-cx,q.y-cy)<W.gap))continue;
      if(!padFree(cx,cy,ang,RT.pois))continue;
      RT.pois.push({t,x:cx,y:cy,ang,e,n:PLACE[t].n,id:RT.pois.length,west:1});break}
  }
  WS.pois=RT.pois.length-p0;
  for(let k=p0;k<RT.pois.length;k++){const p=RT.pois[k];for(const[a,b,c,d]of rtObs(p)){const q=[toW(p,a,b),toW(p,c,b),toW(p,c,d),toW(p,a,d)];for(let i=0;i<4;i++){const u=q[i],v=q[(i+1)%4];RL.add(u[0],u[1],v[0],v[1])}}}
  /* uy eshiklari: buyurtma va yetkazib berish manzillari */
  const doors=[];
  for(const o of WS.bo){const b=o.b,p=o.p,n=p.length/2;if(b[2]||n<4)continue;
    let bi=-1,bl=6;for(let i=0;i<n;i++){const j=(i+1)%n,l=Math.hypot(p[j*2]-p[i*2],p[j*2+1]-p[i*2+1])*.1;if(l>bl){bl=l;bi=i}}if(bi<0)continue;
    const j=(bi+1)%n,ax=p[bi*2]*.1,ay=p[bi*2+1]*.1,bx=p[j*2]*.1,by=p[j*2+1]*.1,mx=(ax+bx)/2,my=(ay+by)/2,dx=(bx-ax)/bl,dy=(by-ay)/bl;
    for(const s of[1,-1]){const x=mx-dy*s*1.4,y=my+dx*s*1.4;if(inBld(x,y))continue;const ne=nearEdge(x,y,40,e=>DRVC[e.c]&&RT.comp[e.a]===RT.main);if(!ne||ne.d<ne.e.w/2+2)continue;
      if(RT.pois.some(q=>Math.hypot(q.x-x,q.y-y)<14))continue;doors.push({x,y,n:"Uy"});break}}
  {const st=Math.max(1,doors.length/W.doors);for(let i=0;i<doors.length;i+=st){RT.doors.push(doors[Math.floor(i)]);WS.doors++}}
  /* ko'cha chiroqlari */
  const lamps=[];let k=0;
  for(const e of RT.E){if(!main(e)||(e.c!=="p"&&e.c!=="s"&&e.c!=="P")||e.len<12)continue;
    const ax=RT.nx[e.a],ay=RT.ny[e.a],tx=(RT.nx[e.b]-ax)/e.len,ty=(RT.ny[e.b]-ay)/e.len,sd=(k++)%2?1:-1;
    for(let t=e.len*.35;t<e.len;t+=42){const x=ax+tx*t-ty*sd*(e.w/2+1.1),y=ay+ty*t+tx*sd*(e.w/2+1.1);if(inBld(x,y))continue;{const ne=nearEdge(x,y,30,q=>1);if(ne&&ne.d<ne.e.w/2-.3)continue}lamps.push([x,y,ty*sd,-tx*sd])}}
  {const st=Math.max(1,lamps.length/W.lamps);for(let i=0;i<lamps.length;i+=st){RT.lamps.push(lamps[Math.floor(i)]);WS.lamps++}}
  /* sotib olinadigan uy va do'konlar: g'arb markaziga yaqin eshik va joylar */
  const cx=WEST.x0/2,cy=(WEST.y0+WEST.y1)/2,dd=q=>Math.hypot(q.x-cx,q.y-cy);
  {const byd=doors.slice().sort((a,b)=>dd(a)-dd(b)),use=[];
    for(const d of byd){if(use.some(u=>Math.hypot(u.x-d.x,u.y-d.y)<120))continue;use.push(d);if(use.length>=8)break}
    HOMES.filter(h=>h.west).forEach((h,i)=>{const d=use[i];if(d){h.x=d.x;h.y=d.y}else{h.x=h.y=1e7}})}
  {const taken=new Set();SHOPS.filter(s=>s.west).forEach(s=>{const p=RT.pois.filter(p=>p.west&&p.t===s.kind&&!taken.has(p)).sort((a,b)=>dd(a)-dd(b))[0];
    if(p){taken.add(p);s.poi=p;s.x=p.x;s.y=p.y}else{s.poi=null;s.x=s.y=1e7}})}
  westBus(cx,cy);westMetro();
  /* eshigiga piyoda yetib bo'lmaydigan kafe ro'yxatda turmaydi */
  {const n=CAFE.list.length;CAFE.list=CAFE.list.filter(c=>{if(c[1]>=0)return true;
    for(let r=2;r<CAFE.door-1;r+=2)for(let a=0;a<6.28;a+=.4)if(!rtSolid(c[1]+Math.cos(a)*r,c[2]+Math.sin(a)*r))return true;return false});WS.cafeCut=n-CAFE.list.length}
}
/* metro: mavjud yo'nalish oxirgi bekatdan g'arbga davom etadi (bekatlar MET.st ga qo'shiladi, jadval va poyezd kodi o'zgarmaydi) */
function westMetro(){
  const M=GAME_DATA.west.metro;WS.met=0;if(!M||MET.st.length<2)return;
  const last=MET.st[MET.st.length-1],ne=nearEdge(last.x,last.y,80,e=>TRFC[e.c]&&RT.comp[e.a]===RT.main);if(!ne)return;
  const sg=RT.sig.filter(s=>s.n>=WS.n0&&RT.comp[s.n]===RT.main&&s.x<-1500).map(s=>({s,d:Math.hypot(s.x-last.x,s.y-last.y)})).sort((a,b)=>b.d-a.d);
  for(const c of sg.slice(0,15)){
    const f=busPath(ne.e.a,c.s.n,0);if(!f)continue;
    const out=[];let acc=M.gap*.6;
    for(let i=0;i<f.length-1&&out.length<M.names.length;i++){
      const q=RT.adj[f[i]].find(q=>q.to===f[i+1]);if(!q)continue;const e=q.e;acc+=e.len;if(acc<M.gap||e.len<30||RT.nx[f[i]]>-80)continue;
      const dx=(RT.nx[f[i+1]]-RT.nx[f[i]])/e.len,dy=(RT.ny[f[i+1]]-RT.ny[f[i]])/e.len;let put=false;
      for(const fr of[.5,.35,.65]){if(put)break;for(const sd of[1,-1]){
        const off=e.w/2+5,x=RT.nx[f[i]]+dx*e.len*fr-dy*off*sd,y=RT.ny[f[i]]+dy*e.len*fr+dx*off*sd;
        if(inBld(x,y)||RT.pois.some(p=>Math.hypot(p.x-x,p.y-y)<10)||BUS.L.some(L=>L.stops.some(s=>Math.hypot(s.x-x,s.y-y)<10)))continue;
        {const n2=nearEdge(x,y,20,e2=>e2!==e);if(n2&&n2.d<n2.e.w/2+2.5)continue}
        out.push({x,y,a:Math.atan2(dy,dx),sd,west:1});acc=0;put=true;break}}
    }
    if(out.length>=4){
      out.forEach((s,k)=>{const p=k?out[k-1]:last;s.k=MET.st.length+k;s.n=M.names[k];s.d=p.d+Math.hypot(s.x-p.x,s.y-p.y)});
      for(const s of out)MET.st.push(s);WS.met=out.length;return}
  }
}
/* g'arbdagi avtobus yo'nalishlari: g'arb markaziga eng yaqin svetofordan (busInit bilan bir xil usul) */
function westBus(cx,cy){
  const W=GAME_DATA.west,sg=RT.sig.filter(s=>s.n>=WS.n0&&RT.comp[s.n]===RT.main&&s.x<-150);WS.bus=0;if(sg.length<8)return;
  /* markazga yaqin svetoforlardan birinchi yaroqlisi (bir tomonlama ko'chada turgan tugunga qaytib bo'lmaydi) */
  const starts=sg.slice().sort((a,b)=>Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy)).slice(0,12);
  for(const s0 of starts){if(WS.bus)break;
  for(const def of W.bus){
    const cands=sg.map(s=>({s,d:Math.hypot(s.x-s0.x,s.y-s0.y),a:Math.atan2(s.y-s0.y,s.x-s0.x)})).filter(c=>c.d>550&&c.d<1700)
      .map(c=>({...c,k:Math.abs(Math.atan2(Math.sin(c.a-def.ang),Math.cos(c.a-def.ang)))})).sort((a,b)=>a.k-b.k).slice(0,8);
    for(const c of cands){
      const f=busPath(s0.n,c.s.n,0),r=f&&busPath(c.s.n,s0.n,0);if(!f||!r)continue;
      const nodes=f.concat(r.slice(1)),seg=[];let bad=false;
      for(let i=0;i<nodes.length-1;i++){const q=RT.adj[nodes[i]].find(q=>q.to===nodes[i+1]);if(!q){bad=true;break}seg.push({e:q.e,dir:q.f})}
      if(bad||seg.length<10)continue;
      const L={no:def.no,col:def.col,seg,stops:[],buses:[],nodes,west:1};busStops(L);
      if(L.stops.length<5)continue;
      busMesh(L);busSpawn(L);BUS.L.push(L);WS.bus++;break;
    }
  }}
}
/* 2D xarita: faqat (cx,cy) atrofidagi sektorlar chiziladi; style(sinf) -> [rang, qalinlik] yoki null */
function westMap(c,cx,cy,rad,style){
  if(!WS.ready)return;
  const r=Math.ceil(rad/WS.size),ci=Math.floor(cx/WS.size),cj=Math.floor(cy/WS.size),ks=[];
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const q=WS.p2.get((ci+i)+","+(cj+j));if(q)ks.push(q)}
  if(!ks.length)return;
  for(const cl of["d","f","v","r","l","t","S","s","P","p"]){const st=style(cl);if(!st)continue;c.strokeStyle=st[0];c.lineWidth=st[1];for(const q of ks)if(q.r[cl])c.stroke(q.r[cl])}
  c.fillStyle="#8d7f74";for(const q of ks)c.fill(q.b);
}
function westBuild(k){
  const o=[],rs=WS.roads.get(k)||[],bs=WS.bld.get(k)||[];
  for(const r of rs){const c=r[0];if(c==="f"||c==="d"||c==="v")continue;realRibbon(o,r[1],RL.cls[c][0]+(c==="p"||c==="s"?5.2:4.2),rgb("#b3aea4"),-.09)}
  for(const c of["d","f","v","r","l","t","S","s","P","p"]){const[w,col,lift]=RL.cls[c];for(const r of rs)if(r[0]===c)realRibbon(o,r[1],w,rgb(col),lift)}
  for(const r of rs)if(r[0]==="p"||r[0]==="s"){const a=r[1];
    for(let i=0;i<a.length-2;i+=2){const x0=a[i]*.1,y0=a[i+1]*.1,x1=a[i+2]*.1,y1=a[i+3]*.1,l=Math.hypot(x1-x0,y1-y0);if(l<4)continue;
      const dx=(x1-x0)/l,dy=(y1-y0)/l;for(let t=1;t+2<l;t+=6){const px=-dy*.09,py=dx*.09;
        poly(o,[[x0+dx*t+px,-.012,y0+dy*t+py],[x0+dx*(t+2.6)+px,-.012,y0+dy*(t+2.6)+py],[x0+dx*(t+2.6)-px,-.012,y0+dy*(t+2.6)-py],[x0+dx*t-px,-.012,y0+dy*t-py]],rgb("#e9ecef"))}}}
  for(const[b,bi]of bs)RL.bldOne(o,b,bi);
  /* katta ko'chalar bo'ylab daraxtlar (sektorga ko'pi bilan 8 ta) */
  let ti=0;for(const r of rs)if(r[0]==="p"||r[0]==="s"){const a=r[1],half=RL.cls[r[0]][0]/2+2.4;
    for(let i=0;i<a.length-2&&ti<8;i+=2){const x0=a[i]*.1,y0=a[i+1]*.1,x1=a[i+2]*.1,y1=a[i+3]*.1,l=Math.hypot(x1-x0,y1-y0);if(l<10)continue;
      const dx=(x1-x0)/l,dy=(y1-y0)/l;for(let t=4;t<l-3&&ti<8;t+=26){const sd=ti%2?1:-1,tx=x0+dx*t-dy*half*sd,ty=y0+dy*t+dx*half*sd,ne=nearEdge(tx,ty,30,e=>1);
        if((ne&&ne.d<ne.e.w/2+1.2)||inBld(tx,ty)||RT.pois.some(q=>Math.hypot(q.x-tx,q.y-ty)<14))continue;leafTree(o,tx,ty,1+((ti*7)%5)*.08,ti);ti++}}}
  WS.built++;return o.length?chunked(o,30):null;
}
function westFree(){for(const m of WS.mesh.values())if(m)for(const p of m.parts)gl.deleteBuffer(p.b);WS.mesh.clear()}
function westPaint(e){
  if(!WS.ready||!gl||!LEVELS[lv].real||!RL.bldOne||METIN||BKIN||CFIN)return;
  const ci=Math.floor(e[0]/WS.size),cj=Math.floor(e[2]/WS.size);let todo=null,td=9;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=(ci+i)+","+(cj+j);
    if(!WS.roads.has(k)&&!WS.bld.has(k))continue;
    const m=WS.mesh.get(k);
    if(m===undefined){const d=i*i+j*j;if(d<td){td=d;todo=k}}else if(m)paint(m,I)}
  if(todo)WS.mesh.set(todo,westBuild(todo));
  if(WS.mesh.size>25)for(const[k,m]of WS.mesh){const q=k.split(",");if(Math.abs(q[0]-ci)>2||Math.abs(q[1]-cj)>2){if(m)for(const p of m.parts)gl.deleteBuffer(p.b);WS.mesh.delete(k);WS.freed++}}
}
