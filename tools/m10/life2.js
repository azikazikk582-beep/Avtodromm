/* ---- M10 3-qadam (9.39): sport zalining ichki ko'rinishi (kafe zali o'rnida, CFIN.gym), penalti zarbasining 3D ko'rinishi,
   yuradigan va "gapiradigan" odamlar, shamol va ko'lmaklar. Sozlamalar: data/game.json -> life, weather. ---- */
const GY={hall:null};
function gyHall(){
  const t=[],C=rgb,wall=C("#dfe3e8"),floor=C("#3a3f47"),mat=C("#2c3037"),wood=C("#5a4a3a"),top=C("#cfd4da"),org=C("#e0662b"),white=C("#f4f6f8"),dark=C("#1d2026"),steel=C("#9aa3ad"),red=C("#c0392b");
  miB(t,-8.3,-.3,-5.3,8.3,0,5.3,floor);for(let x=-8;x<8;x+=2)miB(t,x,0,-5,x+.05,.012,5,mat);
  miB(t,-8.3,3.4,-5.3,8.3,3.7,5.3,white);for(const x of[-4.5,0,4.5])miB(t,x-.9,3.3,-.2,x+.9,3.4,.2,C("#eef6ff",3));
  miB(t,-8.3,0,-5.3,8.3,3.4,-5,wall);miB(t,-8.3,0,5,8.3,3.4,5.3,wall);miB(t,-8.3,0,-5.3,-8,3.4,5.3,wall);
  miB(t,8,0,-5.3,8.3,3.4,-1.1,wall);miB(t,8,0,1.1,8.3,3.4,5.3,wall);miB(t,8,2.4,-1.1,8.3,3.4,1.1,wall);
  miB(t,8.1,0,-1.1,8.2,2.4,1.1,C("#9fc4d8",2.6));miB(t,8.02,0,-.04,8.12,2.4,.04,dark);
  miB(t,-7.6,.5,4.96,7.6,2.7,5,C("#b9d3e6",2.8));                       /* oyna devor */
  miB(t,-6,0,-3.6,3,1.05,-3,wood);miB(t,-6.1,1.05,-3.7,3.1,1.12,-2.9,top); /* qabul stoli */
  miB(t,-6,2.3,-4.98,3,3.1,-4.9,org);miText(t,-1.5,2.95,-4.9,"SPORT ZALI",.11,white);miText(t,-1.5,2.55,-4.9,"KUCH VA FORMA",.05,white);
  {const x=-1.5,z=-4.2;miB(t,x-.24,.75,z-.2,x+.24,1.42,z+.2,org);miB(t,x-.14,1.44,z-.14,x+.14,1.72,z+.14,C("#e0b48f"));miB(t,x-.15,1.68,z-.15,x+.15,1.78,z+.15,dark)}
  {const[x,z]=CF.tables[0];miB(t,x-1.3,0,z-.45,x+1.3,.22,z+.45,dark);miB(t,x-1.2,.22,z-.36,x+1.2,.26,z+.36,C("#55606c"));   /* yugurish yo'lagi */
    miB(t,x+1.1,.2,z-.4,x+1.2,1.3,z-.32,steel);miB(t,x+1.1,.2,z+.32,x+1.2,1.3,z+.4,steel);miB(t,x+1,1.2,z-.42,x+1.3,1.45,z+.42,dark)}
  {const[x,z]=CF.tables[1];miB(t,x-.9,.38,z-.18,x+.9,.5,z+.18,red);for(const a of[-.75,.75])miB(t,x+a-.05,0,z-.16,x+a+.05,.38,z+.16,steel);  /* skameyka va shtanga */
    for(const s of[-1,1])miB(t,x-.75,0,z+s*.5-.03,x-.69,1.15,z+s*.5+.03,steel);miB(t,x-.74,1.1,z-.95,x-.7,1.14,z+.95,steel);
    for(const s of[-1,1]){miB(t,x-.92,.92,z+s*.8-.04,x-.52,1.32,z+s*.8+.04,dark);miB(t,x-.86,.98,z+s*.88-.03,x-.58,1.26,z+s*.88+.03,dark)}}
  {const[x,z]=CF.tables[2];miB(t,x-1.3,0,z-.3,x+1.3,.06,z+.3,dark);for(const y of[.45,.85])miB(t,x-1.3,y,z-.28,x+1.3,y+.05,z+.28,steel);            /* gantel javoni */
    for(const a of[-1.25,1.2])miB(t,x+a,0,z-.28,x+a+.05,.9,z+.28,steel);
    for(let k=0;k<6;k++)for(const y of[.5,.9]){const gx=x-1.1+k*.42;miB(t,gx,y,z-.2,gx+.12,y+.12,z-.08,dark);miB(t,gx+.03,y+.03,z-.08,gx+.09,y+.09,z+.08,steel);miB(t,gx,y,z+.08,gx+.12,y+.12,z+.2,dark)}}
  miB(t,5.6,0,-4.9,7.4,1.9,-4.3,C("#4b6584"));for(const x of[6.05,6.5,6.95])miB(t,x-.01,0,-4.3,x+.01,1.9,-4.28,dark);   /* shkaflar */
  return upload(t);
}
function gymEnter(p){
  if(!p||!walk||walk.phase!=="walk"||CFIN||BKIN||METIN)return false;
  if(!GY.hall)GY.hall=gyHall();
  CFIN={n:p.n,gym:1};CF.back={x:walk.x,y:walk.y,a:walk.a};
  walk.x=CF.ox+6.8;walk.y=CF.oy;walk.a=Math.PI;walk.cam=Math.PI;walk.v=0;washing=false;eye=look=null;actText="~";$("app").classList.add("metro");
  tone(700,.1,"triangle",.12);toast(p.n+" · qabul stoliga boring",3.5);EventBus.emit("gym-enter",p.n);return true;
}
function gymActs(){
  const x=walk.x-CF.ox,z=walk.y-CF.oy,o=[];
  if(z<-1.6&&x>-6.6&&x<3.6)o.push(["l-train","Mashg‘ulotga yozilish"]);
  if(x>6&&Math.abs(z)<2.2)o.push(["c-out","Ko‘chaga chiqish"]);
  return o;
}
/* penalti: mantiq ballKick da, bu yerda faqat ko'rinish (to'p va darvozabon harakati), keyin oyna qayta ochiladi */
function ballShoot(i,p){
  const g=ballKick(i);if(g===null)return null;
  const l=LF.ball.log[LF.ball.log.length-1];
  if(!p||!walk||walk.phase!=="walk"){ballSheet(p);return g}
  LF.shot={t0:performance.now(),dir:l[0],keep:l[1],goal:l[2],p};
  walk.x=p.x+2.4;walk.y=p.y;walk.a=0;walk.cam=0;walk.v=0;
  $("sheet").hidden=true;start();hiss(1400,.12,.2);
  setTimeout(()=>{LF.shot=null;if(walk&&LF.ball)ballSheet(p)},LIFE.ball.anim*1000);
  return g;
}
function ballDraw(o,p){
  const s=LF.shot&&LF.shot.p===p?LF.shot:null,on=s||(LF.ball&&!LF.ball.done&&LF.ballAt===p);
  if(!on)return;
  const k=s?Math.min(1,(performance.now()-s.t0)/650):0,kz=s?p.y+(s.keep-1)*1.05*k:p.y;
  lifeMan(o,p.x+8.6,kz,"#f2c230",0,0);
  if(s){const stop=!s.goal&&k>.86,kk=stop?.86:k,bx=p.x+3.2+(5.6)*kk,bz=p.y+(s.dir-1)*1.05*kk,by=.11+Math.sin(kk*Math.PI)*.55+kk*.45,w=rgb("#f4f4f0");
    cube(o,bx-.11,by-.11,bz-.11,bx+.11,by+.11,bz+.11,w)}
  else cube(o,p.x+3.1,0,p.y-.11,p.x+3.32,.22,p.y+.11,rgb("#f4f4f0"));
}
/* odamlar o'z joyi atrofida yuradi; o'yinchi yaqinlashsa to'xtaydi */
function npcStep(n,dt){
  if(n.hx===undefined){n.hx=n.x;n.hy=n.y;n.wait=Math.random()*4}
  n.mv=0;
  if(walk&&Math.hypot(n.x-walk.x,n.y-walk.y)<LIFE.talk.reach+1.2)return;
  if(n.wait>0){n.wait-=dt;return}
  if(!n.go){const a=Math.random()*6.283,r=1+Math.random()*LIFE.talk.roam,tx=n.hx+Math.cos(a)*r,ty=n.hy+Math.sin(a)*r;
    if(rtSolid(tx,ty)){n.wait=.5;return}n.go=[tx,ty]}
  const dx=n.go[0]-n.x,dy=n.go[1]-n.y,d=Math.hypot(dx,dy);
  if(d<.12){n.go=null;n.wait=2+Math.random()*5;return}
  const sp=Math.min(d,dt*.8),nx=n.x+dx/d*sp,ny=n.y+dy/d*sp;
  if(rtSolid(nx,ny)){n.go=null;n.wait=1;return}
  n.x=nx;n.y=ny;n.mv=1;
}
function talkVoice(n){const b=170+(n.n.length*37+n.id.length*53)%150;for(let k=0;k<4;k++)tone(b*(1+((k*7+n.n.length)%3)*.11),.07,"triangle",.06,k*.085)}
/* ---- shamol va ko'lmaklar ---- */
let wxWind=0,wxWet=0;
const PUD={list:[],t:0,cool:0,n:0};
function puddleScan(){
  const me=lifeMe(),ci=Math.floor(me[0]/SGC),cj=Math.floor(me[1]/SGC),out=[],seen=new Set(),P=WX.puddle;
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const a=RT.sg.get((ci+i)+","+(cj+j));if(!a)continue;
    for(const e of a){if(seen.has(e.id)||!DRVC[e.c]||e.len<14)continue;seen.add(e.id);
      const h=(Math.imul(e.a+1,73856093)^Math.imul(e.b+1,19349663))>>>0;if(h%100>=P.share)continue;
      const t=.2+((h>>>8)%60)/100,sd=(h>>>16)&1?1:-1,r=.7+((h>>>20)%10)/10,ax=RT.nx[e.a],ay=RT.ny[e.a],tx=(RT.nx[e.b]-ax)/e.len,ty=(RT.ny[e.b]-ay)/e.len,off=Math.max(.6,e.w/2-1.2);
      out.push([ax+tx*e.len*t-ty*sd*off,ay+ty*e.len*t+tx*sd*off,r])}}
  PUD.list=out;
}
function puddleTick(dt){
  if(!isReal()||!RT.sg)return;
  if(wxWet<=WX.puddle.min){PUD.list.length=0;return}
  if((PUD.t-=dt)<=0){PUD.t=.6;puddleScan()}
  if(PUD.cool>0)PUD.cool-=dt;
  if(walk||Math.abs(u)<WX.puddle.speed||PUD.cool>0)return;
  const me=pt(car,1.3,0);
  for(const q of PUD.list)if(Math.hypot(q[0]-me[0],q[1]-me[1])<q[2]+1){
    PUD.cool=.7;PUD.n++;u*=WX.puddle.slow;wallet.dirt=Math.min(1,(wallet.dirt||0)+WX.puddle.dirt);hiss(900,.4,.16);EventBus.emit("splash",PUD.n);break}
}
function puddleDraw(o){
  if(wxWet<=WX.puddle.min)return;const c=rgb("#2b3a4a",2.4),k=Math.min(1,wxWet*1.2);
  for(const[x,y,r]of PUD.list){const a=r*k;cube(o,x-a,.012,y-a*.62,x+a,.03,y+a*.62,c);cube(o,x-a*.62,.012,y-a,x+a*.62,.03,y+a,c)}
}
