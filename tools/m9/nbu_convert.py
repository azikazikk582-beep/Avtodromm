"""NBU bosh binosi 3D modelini (glb, tekstura bilan) o'yin uchun rangli uchburchaklarga aylantiradi.
Ishlatish: python3 tools/m9/nbu_convert.py <NBU_COMPLEX+ALL+BUILDING_W.glb> tools/m9/nbu_tower.js
Kerak: numpy, Pillow. O'yin renderida tekstura yo'q, shuning uchun har uchburchakka teksturadan o'rtacha rang olinadi.
Faqat asosiy minora olinadi (majmuaning qolgan qismi va Google Earth yer bo'lagi tashlab ketiladi); 3 m dan kichik detallar va
1 m2 dan kichik uchburchaklar tashlanadi (sirtning 98,6% i qoladi). Fasaddagi oyna tasmalari o'yinda (nbuBuild) chiziladi:
modelda fasad teksturasi bir xil oq.
Model manbasi: foydalanuvchi bergan arxiv "nbu-uzbekistan-tashkent.zip" (muallifi va litsenziyasi arxivda ko'rsatilmagan). Faqat shaxsiy foydalanish."""
import sys,json,struct,io,numpy as np
from PIL import Image
CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(path):
    f=open(path,'rb');f.read(12);n,_=struct.unpack('<II',f.read(8));j=json.loads(f.read(n));n2,_=struct.unpack('<II',f.read(8));B=f.read(n2)
    def acc(i):
        a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']];dt=np.dtype(CT[a['componentType']]);nc=NC[a['type']]
        off=bv.get('byteOffset',0)+a.get('byteOffset',0);st=bv.get('byteStride',0)
        if st and st!=dt.itemsize*nc:arr=np.frombuffer(B,np.uint8,st*a['count'],off).reshape(a['count'],st)[:,:dt.itemsize*nc].copy().view(dt).reshape(a['count'],nc)
        else:arr=np.frombuffer(B,dt,a['count']*nc,off).reshape(a['count'],nc)
        return arr.astype(np.float64)
    imgs={}
    def tex(mi):
        p=j['materials'][mi].get('pbrMetallicRoughness',{});bc=np.array(p.get('baseColorFactor',[1,1,1,1]))[:3];im=None
        if 'baseColorTexture' in p:
            src=j['textures'][p['baseColorTexture']['index']]['source']
            if src not in imgs:
                bv=j['bufferViews'][j['images'][src]['bufferView']];o=bv.get('byteOffset',0)
                imgs[src]=np.asarray(Image.open(io.BytesIO(B[o:o+bv['byteLength']])).convert('RGB'),float)/255
            im=imgs[src]
        return bc,im
    def mat(n):
        M=np.eye(4)
        if 'matrix' in n:return np.array(n['matrix']).reshape(4,4).T
        if 'scale' in n:M=np.diag(list(n['scale'])+[1])@M
        if 'rotation' in n:
            x,y,z,w=n['rotation'];M=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),0],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),0],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y),0],[0,0,0,1]])@M
        if 'translation' in n:T=np.eye(4);T[:3,3]=n['translation'];M=T@M
        return M
    out=[]
    def walk(i,P):
        n=j['nodes'][i];M=P@mat(n)
        if 'mesh' in n and 'Terrain' not in n.get('name','') and 'Snapshot' not in n.get('name',''):
            for pr in j['meshes'][n['mesh']]['primitives']:
                if pr.get('mode',4)!=4:continue
                pos=acc(pr['attributes']['POSITION']);pos=(np.c_[pos,np.ones(len(pos))]@M.T)[:,:3]
                idx=acc(pr['indices']).astype(int).ravel() if 'indices' in pr else np.arange(len(pos))
                bc,im=tex(pr['material']) if 'material' in pr else (np.ones(3),None)
                uv=acc(pr['attributes']['TEXCOORD_0']) if im is not None and 'TEXCOORD_0' in pr['attributes'] else None
                out.append((pos,uv,idx.reshape(-1,3),bc,im))
        for c in n.get('children',[]):walk(c,M)
    for r in j['scenes'][j.get('scene',0)]['nodes']:walk(r,np.eye(4))
    return out
X0,X1,Z0,Z1=0,56,86,142;CXc,CZc=28.0,114.0;MINA=1.0
W6=[(1/3,1/3,1/3),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6),(.45,.45,.1),(.1,.45,.45),(.45,.1,.45)]
def colour(u,bc,im):
    if im is None or u is None:return bc
    H,W=im.shape[:2];s=[im[int((q[1]%1)*(H-1)),int((q[0]%1)*(W-1))] for q in (u[0]*a+u[1]*b+u[2]*c for a,b,c in W6)]
    return np.mean(s,0)*bc
def main(src,dst):
    T=[];C=[];skipped=0
    for pos,uv,tri,bc,im in load(src):
        ext=(pos.max(0)-pos.min(0)).max()
        for t in tri:
            p=pos[t];cen=p.mean(0)
            if not(X0<cen[0]<X1 and Z0<cen[2]<Z1):continue
            if ext<3.0 or np.linalg.norm(np.cross(p[1]-p[0],p[2]-p[0]))/2<MINA:skipped+=1;continue
            T.append(p);C.append(colour(uv[t] if uv is not None else None,bc,im))
    T=np.array(T);C=np.clip(np.array(C),0,1);T[:,:,0]-=CXc;T[:,:,2]-=CZc;T[:,:,1]=np.maximum(T[:,:,1],0)
    q=np.round(T*10).astype(int);rgb=(np.round(C*255/24)*24).clip(0,255).astype(int)   # dm; rang 24 lik qadam bilan
    groups={}
    for t,c in zip(q,rgb):groups.setdefault(tuple(c),[]).extend(int(v) for v in t.ravel())
    out='/* NBU minorasi: tools/m9/nbu_convert.py yaratgan. Har guruh: [r,g,b,[x,y,z, ...]] — uchburchak uchlari, birlik 0,1 m, markaz (0,0), y yuqoriga. */\nconst NBU_TOWER=[\n'+',\n'.join('[%d,%d,%d,[%s]]'%(k[0],k[1],k[2],','.join(map(str,v))) for k,v in sorted(groups.items(),key=lambda z:-len(z[1])))+'];\n'
    open(dst,'w').write(out)
    print('uchburchak',len(q),'tashlandi',skipped,'ranglar',len(groups),'bayt',len(out),'bbox',T.reshape(-1,3).min(0).round(1),T.reshape(-1,3).max(0).round(1))
if __name__=='__main__':main(sys.argv[1],sys.argv[2])
