/* ---- M9: kafe va restoranga piyoda kirish. Joylar OpenStreetMap'dagi nomli kafe/restoranlardan (data/game.json -> cafe.list),
   zal xaritadan tashqarida quriladi (CF.ox, CF.oy), bank zali kabi. Menyu va narxlar: data/game.json -> cafe.menu. ---- */
const CAFE=GAME_DATA.cafe;
const CF={ox:-900,oy:-900,hall:null,back:null,fog:[.93,.88,.8],tables:[[-5,2.9],[-1,2.9],[3,2.9]]};
function cfHall(){
  const t=[],C=rgb,wall=C("#f1e6d2"),floor=C("#b98c5e"),plank=C("#a87b4f"),wood=C("#6b4a2e"),top=C("#e8dcc6"),red=C("#b5482f"),white=C("#f7f3ea"),dark=C("#2a2622"),green=C("#3f7d4f");
  miB(t,-8.3,-.3,-5.3,8.3,0,5.3,floor);for(let x=-8;x<8;x+=2)miB(t,x,0,-5,x+.06,.012,5,plank);
  miB(t,-8.3,3.4,-5.3,8.3,3.7,5.3,white);for(const x of[-4.5,0,4.5])miB(t,x-.6,3.3,-.25,x+.6,3.4,.25,C("#ffe9b0",3));
  miB(t,-8.3,0,-5.3,8.3,3.4,-5,wall);miB(t,-8.3,0,5,8.3,3.4,5.3,wall);miB(t,-8.3,0,-5.3,-8,3.4,5.3,wall);
  miB(t,8,0,-5.3,8.3,3.4,-1.1,wall);miB(t,8,0,1.1,8.3,3.4,5.3,wall);miB(t,8,2.4,-1.1,8.3,3.4,1.1,wall);
  miB(t,8.1,0,-1.1,8.2,2.4,1.1,C("#9fc4d8",2.6));miB(t,8.02,0,-.04,8.12,2.4,.04,dark);
  for(const x of[-5,-1,3])miB(t,x-1.3,1,4.96,x+1.3,2.5,5,C("#bfe0f2",2.6));
  miB(t,-6,0,-3.6,3,1.05,-3,wood);miB(t,-6.1,1.05,-3.7,3.1,1.12,-2.9,top);
  miB(t,-6,2.3,-4.98,3,3.1,-4.9,red);miText(t,-1.5,2.95,-4.9,"KAFE",.13,white);miText(t,-1.5,2.55,-4.9,"OSH CHOY NON",.05,white);
  miB(t,-5.6,1.2,-4.95,2.6,1.26,-4.6,wood);miB(t,-5.6,1.7,-4.95,2.6,1.76,-4.6,wood);
  for(let k=0;k<9;k++){const x=-5.2+k*.9;miB(t,x-.12,1.26,-4.85,x+.12,1.55,-4.68,C(["#d9a441","#c85a3a","#7aa35a"][k%3]));miB(t,x-.1,1.76,-4.85,x+.1,2,-4.7,white)}
  for(const[x,sh]of[[-3.5,"#3f7d4f"],[.5,"#b5482f"]]){const z=-4.2;
    miB(t,x-.24,.75,z-.2,x+.24,1.42,z+.2,C(sh));miB(t,x-.14,1.44,z-.14,x+.14,1.72,z+.14,C("#e0b48f"));miB(t,x-.15,1.66,z-.15,x+.15,1.78,z+.15,white)}
  miB(t,-1.9,1.12,-3.5,-1.1,1.5,-3.1,C("#dfe6ea"));miB(t,1.6,1.12,-3.55,2.5,1.36,-3.05,C("#cfd6da"));
  for(const[x,z]of CF.tables){
    miB(t,x-.9,.72,z-.55,x+.9,.78,z+.55,top);miB(t,x-.06,0,z-.06,x+.06,.72,z+.06,dark);miB(t,x-.35,0,z-.25,x+.35,.04,z+.25,dark);
    miB(t,x-.2,.78,z-.12,x+.2,.8,z+.12,white);
    for(const s of[-1,1]){const cx=x+s*1.25;miB(t,cx-.22,.42,z-.22,cx+.22,.48,z+.22,green);miB(t,cx+s*.18,.48,z-.22,cx+s*.22,.95,z+.22,green);
      for(const a of[-.18,.18])for(const b of[-.18,.18])miB(t,cx+a-.03,0,z+b-.03,cx+a+.03,.42,z+b+.03,dark)}}
  miB(t,5.6,0,-4.9,7.4,.5,-4.3,wood);miB(t,5.9,.5,-4.8,7.1,1.6,-4.4,green);
  return upload(t);
}
function cfSolid(wx,wy){
  const x=wx-CF.ox,z=wy-CF.oy;
  if(Math.abs(x)>7.6||Math.abs(z)>4.6)return true;
  if(z<-2.6&&x<3.5)return true;
  if(z<-3.9&&x>5.2)return true;
  return CF.tables.some(q=>Math.abs(x-q[0])<1.75&&Math.abs(z-q[1])<.85);
}
function cafeNear(){
  if(!CAFE||!LEVELS[lv].real||!walk||CFIN||BKIN||METIN)return null;
  let best=null,bd=CAFE.door;
  for(const c of CAFE.list){const d=Math.hypot(c[1]-walk.x,c[2]-walk.y);if(d<bd){bd=d;best=c}}
  return best;
}
function cafeEnter(){
  const c=cafeNear();if(!c||walk.phase!=="walk")return false;
  if(!CF.hall)CF.hall=cfHall();
  CFIN={n:c[0]};CF.back={x:walk.x,y:walk.y,a:walk.a};
  walk.x=CF.ox+6.8;walk.y=CF.oy;walk.a=Math.PI;walk.cam=Math.PI;walk.v=0;washing=false;eye=look=null;actText="~";$("app").classList.add("metro");
  tone(700,.1,"triangle",.12);toast(c[0]+" · peshtaxtaga boring",3.5);EventBus.emit("cafe-enter",c[0]);return true;
}
function cafeLeave(){
  if(!CFIN)return;CFIN=null;eye=look=null;actText="~";$("app").classList.remove("metro");
  if(walk&&CF.back){walk.x=CF.back.x;walk.y=CF.back.y;walk.a=CF.back.a;walk.cam=undefined;walk.v=0}
}
function cafeEat(i){
  const m=CAFE.menu[i];if(!m||!CFIN)return false;
  if(!needEat(m[0],m[1],m[2]))return false;
  if(m[4]){needs.rest=Math.min(1,needs.rest+m[4]);saveNeeds()}
  if(m[3])skipTime(m[3]);
  EventBus.emit("cafe-eat",{at:CFIN.n,item:m[0],cost:m[1]});return true;
}
function cafeSheet(){
  if(!CFIN)return;
  const s=sheet(CFIN.n),list=el("div",null,"list");s.append(list);
  list.append(el("p","Hamyonda: "+som(wallet.money)+" · Ovqat "+Math.round(needs.food*100)+"% · Kuch "+Math.round(needs.rest*100)+"% · Hozir "+clkTxt(),"note"));
  CAFE.menu.forEach((m,i)=>{const box=el("div",null,"card2");list.append(box);
    box.append(el("b",m[0]),el("span","Ovqat +"+Math.round(m[2]*100)+"%"+(m[4]?" · kuch +"+Math.round(m[4]*100)+"%":"")+" · "+m[3]+" daqiqa"));
    btn(box,som(m[1]),()=>{if(cafeEat(i))cafeSheet()},wallet.money>=m[1]?"buy":"off")});
  if(!needsOn())list.append(el("p","Ehtiyojlar o‘chirilgan (Sozlama → Ehtiyojlar): ovqat foizi kamaymaydi.","note"));
}
function cafeActs(){
  if(!walk||walk.phase!=="walk")return[];
  if(!CFIN){const c=cafeNear();return c?[["cafe","Kirish: "+c[0]]]:[]}
  const x=walk.x-CF.ox,z=walk.y-CF.oy,o=[];
  if(z<-1.6&&x>-6.6&&x<3.6)o.push(["c-order","Buyurtma berish"]);
  if(x>6&&Math.abs(z)<2.2)o.push(["c-out","Ko‘chaga chiqish"]);
  return o;
}
function cafeAct(k){
  if(k==="cafe")cafeEnter();
  else if(k==="c-order"){stick={x:0,y:0};cafeSheet()}
  else if(k==="c-out")cafeLeave();
}
function cafePaint(S){
  if(!CFIN||!gl)return;if(!CF.hall)CF.hall=cfHall();
  gl.uniform1f(loc.lum,1.05);gl.uniform3fv(loc.sky,CF.fog);gl.uniform1f(loc.beamK,0);
  paint(CF.hall,tr(CF.ox,0,CF.oy));
  const x_=[];paintWalker(x_,true);
  if(x_.length){gl.bindBuffer(gl.ARRAY_BUFFER,dyn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(x_),gl.DYNAMIC_DRAW);paint({b:dyn,n:x_.length/10},I)}
  gl.uniform1f(loc.lum,S.lum);gl.uniform3fv(loc.sky,S.sky);
}
