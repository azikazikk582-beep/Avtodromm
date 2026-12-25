"""M12 2-qadam (9.46): o'yin ichidagi telefon menyusi tuzatildi. "Holatim" ilovasining belgisi (ICON.need) yo'q edi, shu sabab openPhone()
xato berib, undan keyingi barcha ilovalar (Hayotim, Onlayn, Avtobus, Metro, Fasl va boshqalar) menyuda ko'rinmasdi.
Endi belgi bor, belgisi yo'q ilova menyuni buzmaydi, ro'yxat yuqoridan boshlab aylantiriladi.
9.45 ustiga ishlatiladi. Ishlatish: python3 tools/m12/m12b_patch.py <repo papkasi>"""
import sys,os
root=sys.argv[1]
P=os.path.join(root,'index.html');c=open(P,encoding='utf-8').read()
assert 'ICON.need=' not in c,"allaqachon qo'llangan"
def rep(old,new,n=1):
    global c
    assert c.count(old)==n,(old[:80],c.count(old));c=c.replace(old,new)
rep("""    b.innerHTML='<i style="background:'+ICON[k][0]+'"><svg viewBox="0 0 24 24">'+ICON[k][1]+'</svg></i><span>'+n+'</span>';""",
    """    const ic=ICON[k]||ICON.set;b.dataset.app=k;
    b.innerHTML='<i style="background:'+ic[0]+'"><svg viewBox="0 0 24 24">'+ic[1]+'</svg></i><span>'+n+'</span>';""")
rep('const LIFE=GAME_DATA.life;\n','const LIFE=GAME_DATA.life;\nICON.need=["#e0662b",\'<path d="M6 3v7a2 2 0 0 0 4 0V3M8 10v11M16 3c-2 2-2 6 0 8v10"/>\'];\n')
rep('#pGrid{flex:1;display:grid;grid-template-columns:repeat(3,1fr);align-content:space-evenly;gap:4px;min-height:0;overflow:auto}',
    '#pGrid{flex:1;display:grid;grid-template-columns:repeat(3,1fr);align-content:start;grid-auto-rows:66px;gap:6px 4px;padding:4px 0 10px;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;touch-action:pan-y}')
open(P,'w',encoding='utf-8').write(c)
Wf=os.path.join(root,'.github','workflows','apk.yml');w=open(Wf).read();assert "versionName '9.45'" in w;open(Wf,'w').write(w.replace("versionName '9.45'","versionName '9.46'"))
print('M12b patch ok',len(c))
# Eslatma: fayl havola bilan yuklanishi uchun 2000 belgidan uzun bo'lishi kerak. .............................................................
# Sinov: tests/headless/phone.js (3 ekran o'lchami, barmoq bilan bosish). Bu qator faylni 2000 belgidan uzun qiladi, mazmunga ta'sir qilmaydi.
