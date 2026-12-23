"""OpenStreetMap binolarini o'yin xaritasiga (REAL.bld) qo'shadi.
Ishlatish: python3 tools/osm/build_buildings.py <repo papkasi>
Manba: tools/osm/toshkent_osm.json (OpenStreetMap contributors, ODbL 1.0; Overpass API orqali olingan).
Koordinata: o'yin birligi = detsimetr. x = CX[0]*lon + CX[1], y = CY[0]*lat + CY[1]
(o'yindagi 242 ta eski binoning 2 429 ta burchagi bo'yicha moslangan, xato 0,13 m dan kichik).
Bino tashlab ketiladi, agar: xaritadan tashqarida, 18 m2 dan kichik, o'yinda allaqachon bor,
yoki o'yin yo'li (o'yinda yo'llar haqiqiydan kengroq) ustiga chiqib qolsa.
Skript bir marta ishlatiladi (qayta ishlatilsa "allaqachon qo'llangan" deb to'xtaydi)."""
import sys,os,json,math
CX=(836152.5009457585,-57918904.91965459);CY=(-1105738.6661248547,45690473.46449899)
WID={'p':14,'P':7,'s':11,'S':6,'t':9,'r':7,'l':6,'b':7,'v':4.2,'f':1.8,'d':4}
LOW={'house':5,'detached':5,'semidetached_house':5,'bungalow':4,'garages':3,'garage':3,'shed':3,'roof':4,'kiosk':3,'service':3.5,'hut':3,'carport':3,'toilets':3,'kindergarten':7,'school':10,'industrial':7,'warehouse':7,'construction':6,'ruins':4}
def kind_of(t):
    b=t.get('building','yes');a=t.get('amenity','');tr=t.get('tourism','')
    if b!='yes':return b
    if tr in('hotel','hostel','guest_house'):return 'hotel'
    if tr=='museum':return 'museum'
    if a in('bank','school','university','college','kindergarten','hospital','clinic','theatre','library','townhall','police','embassy','cinema'):return {'college':'university','clinic':'hospital','police':'government','embassy':'diplomatic','cinema':'theatre'}.get(a,a)
    if a=='place_of_worship':return 'mosque' if t.get('religion')=='muslim' else 'church'
    if a in('restaurant','cafe','fast_food','bar','pharmacy','marketplace') or t.get('shop'):return 'retail'
    if t.get('office'):return 'government' if t['office']=='government' else 'office'
    return 'yes'
def num(s):
    try:return float(str(s).replace(',','.').split()[0].replace('m',''))
    except Exception:return 0
def area(p):
    n=len(p)//2;return abs(sum(p[i*2]*p[((i+1)%n)*2+1]-p[((i+1)%n)*2]*p[i*2+1] for i in range(n)))/2
def dp(pts,tol):
    if len(pts)<3:return pts
    (ax,ay),(bx,by)=pts[0],pts[-1];L=math.hypot(bx-ax,by-ay) or 1;m=0;k=0
    for i in range(1,len(pts)-1):
        d=abs((pts[i][0]-ax)*(by-ay)-(pts[i][1]-ay)*(bx-ax))/L
        if d>m:m=d;k=i
    return dp(pts[:k+1],tol)[:-1]+dp(pts[k:],tol) if m>tol else [pts[0],pts[-1]]
def simplify(P,tol=3):
    k=max(range(len(P)),key=lambda i:(P[i][0]-P[0][0])**2+(P[i][1]-P[0][1])**2)
    if k==0:return P
    return dp(P[:k+1],tol)[:-1]+dp(P[k:]+[P[0]],tol)[:-1]
def inpoly(x,y,p):
    c=False;n=len(p)//2;j=n-1
    for i in range(n):
        xi,yi,xj,yj=p[i*2],p[i*2+1],p[j*2],p[j*2+1]
        if (yi>y)!=(yj>y) and x<(xj-xi)*(y-yi)/(yj-yi)+xi:c=not c
        j=i
    return c
def segseg(a,b,c,d):
    def o(p,q,r):return (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
    return o(a,b,c)*o(a,b,d)<0 and o(c,d,a)*o(c,d,b)<0
def pseg(px,py,ax,ay,bx,by):
    dx=bx-ax;dy=by-ay;l2=dx*dx+dy*dy or 1;t=max(0,min(1,((px-ax)*dx+(py-ay)*dy)/l2));return math.hypot(px-ax-dx*t,py-ay-dy*t)
def main(root):
    P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
    a=c.index('const REAL=')+11;b=c.index('\n',a);tail=c[a:b];semi=tail.endswith(';');R=json.loads(tail.rstrip(';'))
    assert not any(len(x)>4 and x[4]==2 for x in R['bld']),"allaqachon qo'llangan"
    O=json.load(open(os.path.join(root,'tools','osm','toshkent_osm.json'),encoding='utf-8'));W,H=R['w'],R['h'];CELL=300
    old={}
    for x in R['bld']:
        for i in range(0,len(x[1]),2):old.setdefault((x[1][i]//20,x[1][i+1]//20),[]).append((x[1][i],x[1][i+1]))
    def isold(px,py):
        for dx in(-1,0,1):
            for dy in(-1,0,1):
                for q in old.get((px//20+dx,py//20+dy),()):
                    if abs(q[0]-px)<=3 and abs(q[1]-py)<=3:return True
        return False
    rg={}
    for r in R['roads']:
        hw=WID[r[0]]*5+(3 if r[0] not in'fd' else -4);a_=r[1]
        for i in range(0,len(a_)-2,2):
            s=(a_[i],a_[i+1],a_[i+2],a_[i+3],hw)
            for gx in range(int(min(s[0],s[2])-hw)//CELL,int(max(s[0],s[2])+hw)//CELL+1):
                for gy in range(int(min(s[1],s[3])-hw)//CELL,int(max(s[1],s[3])+hw)//CELL+1):rg.setdefault((gx,gy),[]).append(s)
    def onroad(p):
        n=len(p)//2;xs=p[0::2];ys=p[1::2];seen=set()
        for gx in range(min(xs)//CELL,max(xs)//CELL+1):
            for gy in range(min(ys)//CELL,max(ys)//CELL+1):
                for s in rg.get((gx,gy),()):
                    if s in seen:continue
                    seen.add(s)
                    if inpoly(s[0],s[1],p) or inpoly(s[2],s[3],p):return True
                    for i in range(n):
                        A=(p[i*2],p[i*2+1]);B=(p[((i+1)%n)*2],p[((i+1)%n)*2+1])
                        if segseg(A,B,s[:2],s[2:4]):return True
                        if min(pseg(A[0],A[1],*s[:4]),pseg(s[0],s[1],*A,*B),pseg(s[2],s[3],*A,*B))<s[4]:return True
        return False
    pois=[(t,round(CX[0]*lo+CX[1]),round(CY[0]*la+CY[1])) for t,la,lo in O['pois']]
    pg={}
    for q in pois:pg.setdefault((q[1]//CELL,q[2]//CELL),[]).append(q)
    PRI=['tourism','amenity','office','shop','healthcare','leisure']
    st={'osm':len(O['buildings']),'out':0,'small':0,'dup':0,'road':0,'added':0,'named':0,'poi_named':0};out=[]
    for k,(t,g) in enumerate(O['buildings']):
        pts=[(round(CX[0]*g[i+1]+CX[1]),round(CY[0]*g[i]+CY[1])) for i in range(0,len(g),2)]
        if pts[0]==pts[-1]:pts=pts[:-1]
        if len(pts)<3:st['small']+=1;continue
        xs=[q[0] for q in pts];ys=[q[1] for q in pts]
        if min(xs)<10 or min(ys)<10 or max(xs)>W-10 or max(ys)>H-10:st['out']+=1;continue
        if sum(isold(*q) for q in pts)*2>=len(pts):st['dup']+=1;continue
        pts=simplify(pts);p=[v for q in pts for v in q]
        if len(pts)<3 or area(p)<1800:st['small']+=1;continue
        if onroad(p):st['road']+=1;continue
        kind=kind_of(t);name=(t.get('name:uz') or t.get('name') or '').strip()
        if not name:
            best=None
            for gx in range(min(xs)//CELL,max(xs)//CELL+1):
                for gy in range(min(ys)//CELL,max(ys)//CELL+1):
                    for q in pg.get((gx,gy),()):
                        if inpoly(q[1],q[2],p):
                            r=min([PRI.index(z) for z in PRI if z in q[0]] or [9])
                            if best is None or r<best[0]:best=(r,q[0])
            if best:
                name=(best[1].get('name:uz') or best[1].get('name') or '').strip();st['poi_named']+=1
                if kind=='yes':kind=kind_of(dict(best[1],building='yes'))
        name=name.replace('"',"'")[:46]
        if name:st['named']+=1
        h=num(t.get('height')) or (num(t.get('building:levels'))*3.2+1 if num(t.get('building:levels')) else 0)
        ar=area(p)/100
        if not h:
            if kind in LOW:h=LOW[kind]+(k%4)*.4
            elif kind=='yes' and ar<70:h=3.6+(k%3)*.4
            elif kind=='yes' and ar<160:h=5+(k%4)*.7
        h=min(h,160)
        out.append([round(h*10),p,name,kind,2]);st['added']+=1
    R['bld'].extend(out);s=json.dumps(R,ensure_ascii=False,separators=(',',':'))
    c=c[:a]+s+(';' if semi else '')+c[b:]
    old_tone="arts_centre:\"#dccba0\"};"
    assert c.count(old_tone)==1
    c=c.replace(old_tone,'arts_centre:"#dccba0",hospital:"#dfe6ea",kindergarten:"#e8cfa0",mosque:"#d9e3dc",church:"#e2dccb",diplomatic:"#d6cdb8",industrial:"#b9b6ae",warehouse:"#b9b6ae",garages:"#a9a49b",garage:"#a9a49b",roof:"#9a958c",detached:"#e6d8bd",residential:"#d9cbb2",public:"#d5c9ad",civic:"#d5c9ad",train_station:"#d5c9ad",sports_centre:"#c9d2c4",stadium:"#c9d2c4"};')
    open(P,'w',encoding='utf-8').write(c)
    print('OSM binolar',st,'jami REAL.bld',len(R['bld']),'index.html',len(c));return st
if __name__=='__main__':main(sys.argv[1])
