#!/usr/bin/env python3
"""M1: Economy.request + SaveSystem (versiya, zaxira). Usage: patch.py index.html apk.yml"""
import re,sys
p,wf=sys.argv[1],sys.argv[2]
c=open(p,encoding='utf-8').read()
assert 'const Economy=' not in c, 'already patched'
def sub1(pat,rep,s,n=None,flags=0):
    s2,k=re.subn(pat,rep,s,flags=flags)
    assert (k==n if n is not None else k>0),(pat,k)
    return s2

STORE='''const $=id=>document.getElementById(id);
/* ====== core/save: SaveSystem – versiya, zaxira nusxa, buzilgan saqlashni tiklash ====== */
const SAVE_VERSION=1;
const Store={
  restored:[],failed:0,
  raw(k){try{return localStorage.getItem(k)}catch(e){return null}},
  read(k,def){
    const a=Store.raw(k);
    if(a==null)return JSON.parse(def);
    try{return JSON.parse(a)}catch(e){}
    const b=Store.raw(k+".bak");
    if(b!=null){try{const v=JSON.parse(b);Store.restored.push(k);return v}catch(e){}}
    Store.failed++;return JSON.parse(def);
  },
  write(k,v,nobak){
    try{
      const s=JSON.stringify(v),old=localStorage.getItem(k);
      if(old===s)return true;
      if(!nobak&&old!=null){let ok=true;try{JSON.parse(old)}catch(e){ok=false}if(ok)localStorage.setItem(k+".bak",old)}
      localStorage.setItem(k,s);return true;
    }catch(e){Store.failed++;return false}
  }
};
'''
c=sub1(r'const \$=id=>document\.getElementById\(id\);\n',lambda m:STORE,c,1)
c=sub1(r'JSON\.parse\(localStorage\.getItem\("([^"]+)"\)\|\|"(\{\}|\[\]|null)"\)',r'''Store.read("\1",'\2')''',c,13)
c=sub1(r'localStorage\.setItem\("([^"]+)",JSON\.stringify\((\w+)\)\)',r'Store.write("\1",\2)',c,18)
c=sub1(r'try\{(Store\.write\("[^"]+",\w+\))\}catch\((?:e|_)\)\{\}',r'\1;',c)

ECO='''
/* ====== core/economy: pul faqat Economy.request(tx) orqali o‘zgaradi, balans manfiy bo‘lmaydi ====== */
const Economy=(()=>{
  let bal=0,ledger=Store.read("td-ledger","[]");
  if(!Array.isArray(ledger))ledger=[];
  const seen=new Set(ledger.map(t=>t.id).filter(Boolean));
  const fix=n=>Number.isFinite(n)?Math.max(0,Math.round(n)):0;
  function log(y,a,r,id){
    const t={t:Date.now(),y,a,r:r||"",b:bal};if(id){t.id=id;seen.add(id)}
    ledger.push(t);if(ledger.length>200)ledger.splice(0,ledger.length-200);
    Store.write("td-ledger",ledger,true);
  }
  function request(tx){
    if(!tx||(tx.type!=="income"&&tx.type!=="expense")||!Number.isFinite(tx.amount)||tx.amount<0)return{ok:false,why:"bad",balance:bal};
    if(tx.id&&seen.has(tx.id))return{ok:false,why:"dup",balance:bal};
    const a=fix(tx.amount);
    if(tx.type==="expense"&&a>bal)return{ok:false,why:"funds",balance:bal};
    bal+=tx.type==="income"?a:-a;log(tx.type==="income"?"+":"-",a,tx.reason,tx.id);
    return{ok:true,balance:bal};
  }
  return{request,init(v){bal=fix(+v)},balance:()=>bal,ledger:()=>ledger.slice(),
    set(v,r){const n=fix(+v);if(n!==bal){const d=n-bal;bal=n;log(d>0?"+":"-",Math.abs(d),r||"direct")}}};
})();
Economy.init(wallet.money);
Object.defineProperty(wallet,"money",{enumerable:true,configurable:false,get:()=>Economy.balance(),set:v=>Economy.set(v,"direct")});
const ecoIn=(a,r)=>Economy.request({type:"income",amount:a,reason:r}).ok;
const ecoOut=(a,r)=>Economy.request({type:"expense",amount:a,reason:r}).ok;
(()=>{let v=0;try{v=+localStorage.getItem("td-save-version")||0}catch(e){}
  if(v<SAVE_VERSION){saveWallet();try{localStorage.setItem("td-save-version",String(SAVE_VERSION))}catch(e){}}})();
if(Store.restored.includes("avtodrom-town"))saveWallet();
if(location.hash==="#tdtest")window.__td={Economy,Store,wallet,saveWallet};
'''
anchor='const saveWallet=()=>{Store.write("avtodrom-town",wallet);};\n'
assert c.count(anchor)==1, c.count(anchor)
assert 'ecoIn' not in c and 'ecoOut' not in c
c=c.replace(anchor,anchor+ECO)

REASONS=['sight','charge','fuel','delivery','taxi','garage','biz_buy','biz_till','job','service','clothes','daily','daily_bonus','fine','race','achievement','car_sale','licence','park_income','park_hire','wash','quiz_job','delivery']
it=iter(REASONS);n=[0]
def rep(m):
    n[0]+=1
    return ('ecoIn(' if m.group(1)=='+' else 'ecoOut(')+m.group(2)+',"'+next(it)+'");'
c=re.sub(r'wallet\.money([-+])=([^;]+);',rep,c)
assert n[0]==23,n[0]
assert not re.search(r'wallet\.money\s*[-+*/]?=[^=]',c)
open(p,'w',encoding='utf-8').write(c)
w=open(wf).read();assert "versionName '9.16'" in w
open(wf,'w').write(w.replace("versionName '9.16'","versionName '9.17'"))
print('patched ok',len(c))
