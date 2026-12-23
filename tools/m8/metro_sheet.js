function metroSheet(){
  metroInit();
  const s=sheet("Metro · "+MET.line.name),box=el("div",null,"list");s.append(box);
  const back=()=>{clearInterval(MET.tick);$("sheet").hidden=true;start()};
  if(MET.st.length<2){box.append(el("p","Bu hududda metro yo‘q","note"));btn(box,"Yopish",back);return}
  const fmt=t=>{t=Math.max(0,Math.round(t));return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")};
  const live=fn=>{clearInterval(MET.tick);fn();MET.tick=setInterval(()=>{if($("sheet").hidden){clearInterval(MET.tick);return}fn()},500)};
  const R=MET.ride;
  if(R&&R.phase==="ride"){          /* yo'lda */
    const info=el("p","","note"),bar=el("div",null,"bar");box.append(info,bar);
    const render=()=>{
      const left=Math.max(0,R.arrive-metNow()),el_=R.total-left,nxt=(R.tgt.find(t=>t.off>el_)||R.tgt[R.tgt.length-1]).k;
      info.textContent="Poyezd "+MET.st[R.dir>0?MET.st.length-1:0].n+" tomon · keyingi: "+MET.st[nxt].n+" · "+MET.st[R.dest].n+"gacha "+fmt(left);
      bar.style.cssText="height:8px;border-radius:4px;background:linear-gradient(90deg,"+MET.line.col+" "+Math.round(100*(1-left/R.total))+"%,#2a3039 0)";
    };
    live(render);btn(box,"Yopish (safar davom etadi)",back);
  }else if(METIN){                  /* bekat ichida: jadval */
    const st=MET.st[METIN.k],n=MET.st.length,info=el("p","","note"),act=el("div");box.append(info,act);
    const render=()=>{
      act.innerHTML="";
      for(const dir of[1,-1]){if((dir>0&&METIN.k===n-1)||(dir<0&&METIN.k===0))continue;
        const T=metTrain(METIN.k,dir,metNow()),eta=metArr(METIN.k,dir,metNow())-metNow(),here=T&&T.x===0;
        const row=el("div",null,"card2");row.append(el("span","→ "+MET.st[dir>0?n-1:0].n),el("b",here?"platformada":fmt(eta)));act.append(row)}
      info.textContent=st.n+" bekati · "+(MET.ticket?"chipta bor":"chipta yo‘q: turniket oldida oling ("+som(MET.fare)+")")+" · platformada "+MI.np.length+" yo‘lovchi";
    };
    live(render);box.append(el("p","Poyezd kelganda ochiq eshik oldiga boring va “Poyezdga chiqish” ni bosing.","note"));
    btn(box,"Yopish",back);
  }else{                            /* ko'chada */
    box.append(el("p",walk?(metrNear()?"“Metroga tushish” tugmasini bosing. Chipta turniket oldida olinadi ("+som(MET.fare)+").":"Metro kirishiga (qizil “M” pavilyon) 10 m ga yaqinlashing."):"Metroga kirish uchun mashinadan tushib (Tushish), kirishga piyoda boring.","note"));
    const me=walk?[walk.x,walk.y]:pt(car,1.3,0);
    MET.st.map(s=>({s,d:Math.hypot(s.x-me[0],s.y-me[1])})).sort((a,b)=>a.d-b.d).forEach(({s,d})=>{
      const c=el("div",null,"card2");c.append(el("span",s.k+1+". "+s.n+" · "+Math.round(d)+" m"),el("b",d<10?"shu yerda":"~"+Math.max(1,Math.round(d/5/60))+" daq"));
      c.onclick=()=>{nav={x:s.x,y:s.y,n:s.n+" metro"};back();toast("Yo‘l ko‘rsatilmoqda: "+s.n+" metro",3)};box.append(c)});
    box.append(el("p","Bekatni bossangiz yo‘l ko‘rsatiladi. Poyezd har "+Math.round(MET.headway/60)+" daqiqada.","note"));
    btn(box,"Yopish",back);
  }
}
function metBoard(R,dir){
  if(!MET.ticket){toast("Avval chipta oling",3);return}
  const n=MET.st.length,tgt=[];for(let k=R.i+dir;k>=0&&k<n;k+=dir)tgt.push(k);
  const s=sheet("Qayerga boramiz?"),box=el("div",null,"list");s.append(box);
  const back=()=>{$("sheet").hidden=true;start()};
  tgt.forEach(k=>{const dt=Math.abs(MET.st[k].d-MET.st[R.i].d)/MET.speed+(Math.abs(k-R.i)-1)*MET.dwell+8;
    btn(box,MET.st[k].n+" · "+Math.round(dt)+" soniya",()=>{
      if(!metDoorDir()&&!(MET.hold&&MET.hold.dir===dir)){toast("Poyezd ketib qoldi, keyingisini kuting",3);back();return}
      MET.ride={phase:"ride",i:R.i,dir,dest:k,total:dt,arrive:metNow()+dt,tgt:tgt.map(q=>({k:q,off:Math.abs(MET.st[q].d-MET.st[R.i].d)/MET.speed+(Math.abs(q-R.i)-1)*MET.dwell+8}))};
      MI.rpos=0;walk.phase="metro";eye=look=null;actText="~";EventBus.emit("metro-board",MET.st[R.i],MET.st[k]);tone(520,.1,"triangle",.12);back();
      toast("Poyezd "+MET.st[dir>0?n-1:0].n+" tomon · "+MET.st[k].n+" bekatigacha",4)})});
  btn(box,"Orqaga",back);
}
