"""G'arbiy hudud (OpenStreetMap) ni o'yin formatiga o'tkazadi: yo'llar va binolar.
Ishlatish: python3 tools/osm/build_west.py <repo papkasi>  ->  WEST lug'atini qaytaradi (m9g_patch.py chaqiradi).
Manba: tools/osm/west_osm.json (OpenStreetMap contributors, ODbL 1.0, Overpass API).
Hudud: lon <= 69.2684 (o'yinda x <= 0), lat 41.2857..41.3132 (y 887..3928 m). Koordinata boshi siljimaydi: yangi hudud manfiy x da.
Eski xaritaga ulanish: 0 < x < 600 m, y 887..2027 m bo'lagidagi OSM yo'llari eski yo'l tugunigacha (3 dm ichida mos tushgan nuqta) davom ettiriladi.
Yo'llar 150 m li sektorlarga bo'linadi (bir bo'lak bitta sektorga tegishli), binolar markazi bo'yicha sektorga tushadi."""
import sys,os,json,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from build_buildings import CX,CY,WID,LOW,kind_of,num,area,simplify,inpoly,segseg,pseg
CLS={'primary':'p','trunk':'p','secondary':'s','tertiary':'t','residential':'r','unclassified':'r','living_street':'l','service':'v',
     'primary_link':'P','trunk_link':'P','secondary_link':'S','tertiary_link':'S','pedestrian':'d','footway':'f','path':'f','steps':'f'}
DRV=set('pPsStrlv')
NARROW={'l':20,'v':18}       # dm: mahalla ko'chasi va xizmat yo'li haqiqatda tor, bino o'qdan shu masofada bo'lsa ham qoladi
Y0,Y1,XW=8870,39280,-39050      # dm: g'arbiy to'rtburchak
BX,BY=6000,20270                # dm: ulash bo'lagi (0<x<BX, Y0<y<BY)
SEC=1500                        # dm: sektor
def build(root,keep_foot=False,shift=False,fit=False):
    c=open(os.path.join(root,'index.html'),encoding='utf-8').read()
    a=c.index('const REAL=')+11;b=c.index('\n',a);R=json.loads(c[a:b].rstrip(';'))
    O=json.load(open(os.path.join(root,'tools','osm','west_osm.json'),encoding='utf-8'))
    T=lambda la,lo:(round(CX[0]*lo+CX[1]),round(CY[0]*la+CY[1]))
    # eski yo'l tugunlari (haydaladigan)
    V={}
    for r in R['roads']:
        if r[0] not in DRV:continue
        for i in range(0,len(r[1]),2):V.setdefault((r[1][i]//30,r[1][i+1]//30),[]).append((r[1][i],r[1][i+1]))
    def old(x,y):
        best=None;bd=3.01
        for dx in(-1,0,1):
            for dy in(-1,0,1):
                for q in V.get((x//30+dx,y//30+dy),()):
                    d=math.hypot(q[0]-x,q[1]-y)
                    if d<bd:bd=d;best=q
        return best
    st={'ways':0,'pieces':0,'joins':0,'foot':0,'bld_osm':len(O['buildings']),'bld':0,'small':0,'road':0,'out':0,'why':{}}
    runs=[];joins=set()
    for name,typ,g,ow in O['highways']+O.get('bridge',[]):
        cl=CLS.get(typ)
        if not cl:continue
        pts=[T(g[i],g[i+1]) for i in range(0,len(g),2)]
        if ow==-1:pts.reverse()
        drv=cl in DRV;cur=[];used=False
        def flush():
            nonlocal cur,used
            if len(cur)>=2 and any(not q[2] for q in cur):runs.append((cl,[(q[0],q[1]) for q in cur],name,1 if ow else 0));used=True
            cur=[]
        for x,y in pts:
            west=XW<=x<=0 and Y0<=y<=Y1
            strip=drv and 0<x<BX and Y0<y<BY
            if not(west or strip):flush();continue
            m=old(x,y) if strip else None
            if m:
                cur.append((m[0],m[1],True))
                if any(not q[2] for q in cur):joins.add(m)
                flush();cur=[(m[0],m[1],True)]
            else:cur.append((x,y,False))
        flush()
        if used:st['ways']+=1
    st['joins']=len(joins)
    # sektorlarga bo'lish: har segment o'rtasi bo'yicha, ketma-ket bir sektordagilar bitta bo'lak
    roads=[]
    for cl,p,name,ow in runs:
        key=lambda i:((p[i][0]+p[i+1][0])//2//SEC,(p[i][1]+p[i+1][1])//2//SEC)
        s=0
        for i in range(len(p)-1):
            if i+1==len(p)-1 or key(i+1)!=key(s):
                seg=p[s:i+2];flat=[v for q in seg for v in q]
                if any(seg[k]!=seg[k+1] for k in range(len(seg)-1)):
                    roads.append([cl,flat,name]+([1] if ow else []))
                    if cl in'fd':st['foot']+=1
                s=i+1
    st['pieces']=len(roads)
    # binolar
    CELL=300;rg={}
    for r in roads:
        if keep_foot and r[0] in'fd':continue     # piyoda yo'lagi haydalmaydi: ustidagi yoki yonidagi bino qoladi
        hw=NARROW.get(r[0]) or WID[r[0]]*5+(3 if r[0] not in'fd' else -4);a_=r[1]
        for i in range(0,len(a_)-2,2):
            s=(a_[i],a_[i+1],a_[i+2],a_[i+3],hw,r[0])
            for gx in range(int(min(s[0],s[2])-hw)//CELL,int(max(s[0],s[2])+hw)//CELL+1):
                for gy in range(int(min(s[1],s[3])-hw)//CELL,int(max(s[1],s[3])+hw)//CELL+1):rg.setdefault((gx,gy),[]).append(s)
    def onroad(p):
        n=len(p)//2;xs=p[0::2];ys=p[1::2];seen=set()
        for gx in range(min(xs)//CELL,max(xs)//CELL+1):
            for gy in range(min(ys)//CELL,max(ys)//CELL+1):
                for s in rg.get((gx,gy),()):
                    if s in seen:continue
                    seen.add(s)
                    if inpoly(s[0],s[1],p) or inpoly(s[2],s[3],p):return s[5]
                    for i in range(n):
                        A=(p[i*2],p[i*2+1]);B=(p[((i+1)%n)*2],p[((i+1)%n)*2+1])
                        if segseg(A,B,s[:2],s[2:4]):return s[5]
                        if min(pseg(A[0],A[1],*s[:4]),pseg(s[0],s[1],*A,*B),pseg(s[2],s[3],*A,*B))<s[4]:return s[5]+'~'
        return False
    def cpt(px,py,ax,ay,bx,by):
        dx=bx-ax;dy=by-ay;l2=dx*dx+dy*dy or 1;t=max(0,min(1,((px-ax)*dx+(py-ay)*dy)/l2));return ax+dx*t,ay+dy*t
    def worst(p):
        # yo'lga eng ko'p kirib qolgan joy: (kerakli surish, yo'l nuqtasi, bino nuqtasi)
        n=len(p)//2;xs=p[0::2];ys=p[1::2];seen=set();best=None
        for gx in range(min(xs)//CELL-1,max(xs)//CELL+2):
            for gy in range(min(ys)//CELL-1,max(ys)//CELL+2):
                for s in rg.get((gx,gy),()):
                    if s in seen:continue
                    seen.add(s)
                    for i in range(n):
                        A=(p[i*2],p[i*2+1]);B=(p[((i+1)%n)*2],p[((i+1)%n)*2+1])
                        for (bp,rp) in ((A,cpt(A[0],A[1],*s[:4])),(cpt(s[0],s[1],*A,*B),(s[0],s[1])),(cpt(s[2],s[3],*A,*B),(s[2],s[3]))):
                            d=math.hypot(bp[0]-rp[0],bp[1]-rp[1]);need=s[4]-d
                            if need>0 and (best is None or need>best[0]):best=(need,rp,bp,d)
        return best
    kept={}
    def reg(p):
        xs=p[0::2];ys=p[1::2]
        for gx in range(min(xs)//CELL,max(xs)//CELL+1):
            for gy in range(min(ys)//CELL,max(ys)//CELL+1):kept.setdefault((gx,gy),[]).append(p)
    def clash(p):
        n=len(p)//2;xs=p[0::2];ys=p[1::2];seen=set()
        for gx in range(min(xs)//CELL,max(xs)//CELL+1):
            for gy in range(min(ys)//CELL,max(ys)//CELL+1):
                for q in kept.get((gx,gy),()):
                    if id(q) in seen:continue
                    seen.add(id(q));m=len(q)//2
                    if any(inpoly(p[i*2],p[i*2+1],q) for i in range(n)) or any(inpoly(q[i*2],q[i*2+1],p) for i in range(m)):return q
                    for i in range(n):
                        A=(p[i*2],p[i*2+1]);B=(p[((i+1)%n)*2],p[((i+1)%n)*2+1])
                        for j in range(m):
                            if segseg(A,B,(q[j*2],q[j*2+1]),(q[((j+1)%m)*2],q[((j+1)%m)*2+1])):return q
        return False
    late=[];st['moved']=0;st['through']=0;st['stuck']=0
    st['cut']=0;late2=[]
    def bad(p):
        n=len(p)//2;xs=p[0::2];ys=p[1::2];seen=set();out=[]
        for gx in range(min(xs)//CELL,max(xs)//CELL+1):
            for gy in range(min(ys)//CELL,max(ys)//CELL+1):
                for s in rg.get((gx,gy),()):
                    if s in seen:continue
                    seen.add(s);hit=inpoly(s[0],s[1],p) or inpoly(s[2],s[3],p)
                    for i in range(n):
                        if hit:break
                        A=(p[i*2],p[i*2+1]);B=(p[((i+1)%n)*2],p[((i+1)%n)*2+1])
                        hit=segseg(A,B,s[:2],s[2:4]) or min(pseg(A[0],A[1],*s[:4]),pseg(s[0],s[1],*A,*B),pseg(s[2],s[3],*A,*B))<s[4]
                    if hit:out.append(s)
        return out
    def half(p,s,sg):
        # Sutherland-Hodgman: s kesma chizig'idan sg tomonda, kenglik+1,5 dm dan uzoq qismi qoladi
        dx=s[2]-s[0];dy=s[3]-s[1];l=math.hypot(dx,dy)
        if l<.5:return []
        nx=-dy/l*sg;ny=dx/l*sg;off=s[4]+1.5
        f=lambda x,y:(x-s[0])*nx+(y-s[1])*ny-off
        n=len(p)//2;o=[]
        for i in range(n):
            ax,ay=p[i*2],p[i*2+1];bx,by=p[((i+1)%n)*2],p[((i+1)%n)*2+1];fa=f(ax,ay);fb=f(bx,by)
            if fa>=0:o+=[ax,ay]
            if (fa>=0)!=(fb>=0):
                t=fa/(fa-fb);x=ax+(bx-ax)*t;y=ay+(by-ay)*t
                o+=[x+nx*.6,y+ny*.6]
        o=[round(v) for v in o];r=[]
        for i in range(0,len(o),2):
            if not r or (o[i],o[i+1])!=(r[-2],r[-1]):r+=[o[i],o[i+1]]
        if len(r)>=4 and r[:2]==r[-2:]:r=r[:-2]
        return r if len(r)>=6 else []
    def fitp(p):
        MIN=1000      # dm2: kesilgan bino kamida 10 m2
        for _ in range(16):
            B=bad(p)
            if not B:break
            s=B[0];a=half(p,s,1);b=half(p,s,-1)
            p=a if (area(a) if a else 0)>=(area(b) if b else 0) else b
            if not p or area(p)<MIN:return None
        else:return None
        # qo'shni bino bilan ustma-ust tushsa (OSM xatosi): qo'shnining bir devori bo'ylab kesiladi
        for _ in range(4):
            c=clash(p)
            if not c:break
            m=len(c)//2;bst=None
            for j in range(m):
                e=(c[j*2],c[j*2+1],c[((j+1)%m)*2],c[((j+1)%m)*2+1],0)
                for sg in (1,-1):
                    h=half(p,e,sg)
                    if h and area(h)>=MIN and (bst is None or area(h)>area(bst)):
                        sv=kept.copy();kept.clear();reg(c);ok2=not clash(h);kept.clear();kept.update(sv)
                        if ok2:bst=h
            if not bst:break
            p=bst
        n=len(p)//2;anch=[(sum(p[0::2])/n,sum(p[1::2])/n)]+[(p[i*2],p[i*2+1]) for i in range(n)]
        best=None
        for ai,(cx,cy) in enumerate(anch):
            for k in ((1,.92,.84,.76,.68,.6,.5) if ai==0 else (.8,.65,.5,.4,.3)):
                q=[round((cx if i%2==0 else cy)+(v-(cx if i%2==0 else cy))*k) for i,v in enumerate(p)]
                if area(q)<MIN:break
                if not onroad(q) and not clash(q):
                    if best is None or area(q)>area(best):best=q
                    break
            if best and ai==0:break
        return best
    bld=[]
    for t,g in O['buildings']:
        pts=[T(g[i],g[i+1]) for i in range(0,len(g),2)]
        if pts[0]==pts[-1]:pts=pts[:-1]
        if len(pts)<3:st['small']+=1;continue
        xs=[q[0] for q in pts];ys=[q[1] for q in pts]
        if max(xs)>-10 or min(xs)<XW or min(ys)<Y0 or max(ys)>Y1:st['out']+=1;continue
        pts=simplify(pts);p=[v for q in pts for v in q]
        if len(pts)<3 or area(p)<1800:st['small']+=1;continue
        w=onroad(p)
        if w:
            if shift:late.append((t,p,w));continue
            st['road']+=1;st['why'][w]=st['why'].get(w,0)+1;continue
        kind=kind_of(t);name=(t.get('name') or '').strip()
        h=num(t.get('height'))
        if not h and t.get('building:levels'):h=num(t['building:levels'])*3.2
        if not h and kind in LOW:h=LOW[kind]
        bld.append([round(min(h,120)*10),p,name[:60],kind,2])
        if shift:reg(p)
    # yo'lga yaqin binolar: yo'ldan uzoqlashtirib ko'riladi (ko'pi bilan 3,5 m); yo'l ichidan o'tsa yoki qo'shniga tegsa tashlanadi
    for t,p,w in late:
        q=list(p);tot=0;ok=False
        if w.endswith('~'):
            for _ in range(4):
                b=worst(q)
                if not b:ok=True;break
                need,rp,bp,d=b
                if d<1:break
                mv=need+2;tot+=mv
                if tot>35:break
                ux=(bp[0]-rp[0])/d;uy=(bp[1]-rp[1])/d
                q=[round(v+(ux if i%2==0 else uy)*mv) for i,v in enumerate(q)]
            if ok and (onroad(q) or clash(q)):ok=False
        if not ok and fit:late2.append((t,p,w));continue
        if not ok:
            st['road']+=1;st['through' if not w.endswith('~') else 'stuck']+=1;continue
        kind=kind_of(t);name=(t.get('name') or '').strip()
        h=num(t.get('height'))
        if not h and t.get('building:levels'):h=num(t['building:levels'])*3.2
        if not h and kind in LOW:h=LOW[kind]
        bld.append([round(min(h,120)*10),q,name[:60],kind,2]);reg(q);st['moved']+=1
    # surib bo'lmagan binolar (oxirida, avvalgi tartib buzilmasin): yo'lga kirgan qismi kesiladi, kerak bo'lsa markazga qarab kichraytiriladi
    for t,p,w in late2:
        q=fitp(list(p))
        if not q:
            st['road']+=1;st['through' if not w.endswith('~') else 'stuck']+=1;st.setdefault('left',[]).append([round(sum(p[0::2])/len(p)*2/10),round(sum(p[1::2])/len(p)*2/10),round(area(p)/100)]);continue
        kind=kind_of(t);name=(t.get('name') or '').strip()
        h=num(t.get('height'))
        if not h and t.get('building:levels'):h=num(t['building:levels'])*3.2
        if not h and kind in LOW:h=LOW[kind]
        bld.append([round(min(h,120)*10),q,name[:60],kind,2]);reg(q);st['cut']+=1
    st['bld']=len(bld)
    return {'x0':XW/10,'y0':Y0/10,'x1':0,'y1':Y1/10,'sec':SEC/10,'roads':roads,'bld':bld},st
if __name__=='__main__':
    W,st=build(sys.argv[1]);s=json.dumps(W,ensure_ascii=False,separators=(',',':'));print(st,len(s.encode()))
