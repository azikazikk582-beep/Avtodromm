/* ---- M9: g'arbiy hudud (OpenStreetMap). Ma'lumot: WEST (tools/osm/build_west.py yig'adi), koordinata boshi siljimagan: x manfiy.
   Yo'llar umumiy grafga qo'shiladi (svetofor, avtobus va metro tanlanganidan keyin, shuning uchun ular o'zgarmaydi).
   Yo'l va bino meshlari sektorlab quriladi: kamera atrofidagi 3x3 sektor (150 m) chiziladi, 5x5 dan tashqaridagilari xotiradan chiqariladi. ---- */
const WS={size:WEST.sec,roads:new Map(),bld:new Map(),mesh:new Map(),built:0,freed:0,ready:false,edges:0};
const westIn=(x,y)=>x>=WEST.x0+2&&x<=2&&y>=WEST.y0+2&&y<=WEST.y1-2;
function westInit(){
  if(WS.ready)return;WS.ready=true;
  const put=(m,k,v)=>{let a=m.get(k);if(!a)m.set(k,a=[]);a.push(v)},key=(x,y)=>Math.floor(x/WS.size)+","+Math.floor(y/WS.size);
  const node=(x,y)=>{const k=x+","+y;let i=RT.nid.get(k);if(i===undefined){i=RT.nx.length;RT.nid.set(k,i);RT.nx.push(x*.1);RT.ny.push(y*.1);RT.adj.push([]);RT.inc.push([])}return i};
  for(const r of WEST.roads){const c=r[0],a=r[1],ow=r.length>3;
    const P=RL.paths[c]=RL.paths[c]||new Path2D;P.moveTo(a[0]*.1,a[1]*.1);for(let i=2;i<a.length;i+=2)P.lineTo(a[i]*.1,a[i+1]*.1);
    if(r[2])for(let i=0;i<a.length-2;i+=2)RL.streets.push([r[2],a[i]*.1,a[i+1]*.1,a[i+2]*.1,a[i+3]*.1,RL.cls[c][0]]);
    put(WS.roads,key((a[0]+a[2])*.05,(a[1]+a[3])*.05),r);
    if(!DRVC[c])continue;
    for(let i=0;i<a.length-2;i+=2){const A=node(a[i],a[i+1]),B=node(a[i+2],a[i+3]);if(A===B)continue;
      const e={a:A,b:B,len:Math.hypot(RT.nx[B]-RT.nx[A],RT.ny[B]-RT.ny[A]),c,w:RL.cls[c][0],ow,name:r[2],id:RT.E.length,west:1};RT.E.push(e);WS.edges++;
      RT.adj[A].push({to:B,e,f:1});if(!ow)RT.adj[B].push({to:A,e,f:-1});RT.inc[A].push(e);RT.inc[B].push(e);rtAddSeg(e)}}
  WEST.bld.forEach((b,bi)=>{const p=b[1],n=p.length/2;let cx=0,cy=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    RL.pb.moveTo(p[0]*.1,p[1]*.1);
    for(let i=0;i<n;i++){const j=(i+1)%n,x=p[i*2]*.1,y=p[i*2+1]*.1;cx+=x;cy+=y;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
      RL.add(x,y,p[j*2]*.1,p[j*2+1]*.1);if(i)RL.pb.lineTo(x,y)}
    RL.pb.closePath();cx/=n;cy/=n;
    if(b[2])RL.named.push({n:b[2],x:cx,y:cy,r:Math.sqrt(n)*5});
    const o={p,x0,y0,x1,y1,b};for(let i=Math.floor(x0/30);i<=Math.floor(x1/30);i++)for(let j=Math.floor(y0/30);j<=Math.floor(y1/30);j++)put(RT.bc,i+","+j,o);
    put(WS.bld,key(cx,cy),[b,bi+5000])});
  /* bog'langan qismlarni qayta hisoblash: g'arb asosiy grafga qo'shiladi */
  const par=RT.nx.map((_,i)=>i),find=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i};
  for(const e of RT.E)par[find(e.a)]=find(e.b);
  const cnt=new Map();RT.nx.forEach((_,i)=>{const r=find(i);RT.comp[i]=r;cnt.set(r,(cnt.get(r)||0)+1)});
  let bm=0;for(const[r,n]of cnt)if(n>bm){bm=n;RT.main=r}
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
