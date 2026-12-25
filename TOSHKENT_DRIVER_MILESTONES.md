# TOSHKENT DRIVER — MILESTONES

Bu hujjat bajariladigan ishlarning bosqichma-bosqich ro'yxati. Har milestone kichik, tekshiriladigan vazifalarga bo'linadi. Bir vaqtda faqat bitta vazifa bajariladi.

## M0 — Audit va ishga tushirish
- [x] Dvigatelni aniqlash: Godot emas, HTML + WebView
- [x] Loyiha tuzilmasi va Git holatini tekshirish
- [x] Mavjud sahnalar, skriptlar va aktivlarni inventarizatsiya qilish
- [x] Loyiha ochilishi va xatolarini tekshirish
- [x] Android export sozlamalarini tekshirish
- [x] Birinchi vertikal bo'lak rejasini tasdiqlatish

## M1 — Asosiy o'yin skeleti
- [ ] Autoload'lar: EventBus, GameClock, SaveSystem, Economy, Settings (SaveSystem va Economy tayyor; EventBus tayyor; GameClock va Settings alohida modul emas)
- [ ] O'yinchi personaji va mobil boshqaruv
- [ ] Kamera va asosiy HUD
- [x] Saqlash/yuklash (versiya, zaxira nusxa; 2026-12-20, brauzerda sinalgan)
- [x] Debug overlay (FPS, chizish, uchburchak, xotira, transport; Sozlamalar > Tezlik ko‘rsatkichi; 2026-12-21, brauzerda sinalgan)

## M2 — Birinchi kichik shahar hududi
- [ ] Bitta kichik, optimallashtirilgan shahar hududi
- [ ] Yo'l, piyodalar yo'lagi va oddiy binolar
- [ ] Kun/tun sikli
- [ ] Birinchi ichki bino
- [ ] Android FPS/xotira o'lchovi

## M3 — Birinchi avtomobil
- [ ] Bitta avtomobil modeli
- [ ] Haydash fizikasi va mobil boshqaruv
- [ ] Kamera rejimlari
- [ ] Salon ko'rinishi
- [ ] Yoqilg'i va shikastlanishning minimal versiyasi
- [ ] Test va optimizatsiya

## M4 — Iqtisodiyot va o'yinchi progressi
- [ ] Economy ledger
- [ ] Bitta ish va maosh
- [ ] Xarid/to'lov
- [ ] Saqlashga ulash
- [ ] Tranzaksiya testlari

## M5 — Avtomobil bozori
- [x] Mashina holati va baholash modeli
- [x] O'yinchi mashinasini sotuvga qo'yish
- [x] NPC xaridor budjeti va xarakteri
- [x] Taklif/qarshi taklif/savdolashish dialogi
- [x] Ikki tomon roziligi bilan savdoni yakunlash
- [x] Egalik va Economy tranzaksiyasini atomik yangilash
- [x] Takroriy savdo va pul eksploitlariga qarshi testlar
  (2026-12-21, brauzerda sinalgan: 15 test; telefonda emas. Narxlar hozircha kod ichida `MKT` obyektida, `data/` ga ko‘chirish qolgan)

## M6 — Telefon va taksi
- [ ] O'yin ichidagi telefon UI
- [ ] Xarita va manzil tanlash
- [ ] Taksi buyurtmasi va tarif hisoblash
- [ ] NPC taksining yo'l bo'ylab kelishi
- [ ] O'yinchini olib borish
- [ ] Safar to'lovi va bekor qilish
- [x] Testlar (tests/headless/mt.js, kompyuterda o'tdi)

## M7 — Avtobuslar
- [x] Bekatlar va yo'nalish ma'lumotlari (2 yo'nalish: 12, 25; kod ichida `BUS`, `data/` ga ko'chirilmagan)
- [x] Avtobus harakati va jadval (bekatda to'xtaydi, qizil chiroqda turadi; headless sinalgan, telefonda emas)
- [x] Yo'lovchi NPC'lar (bekatda kutadi, avtobusga chiqadi; headless sinalgan, telefonda emas)
- [x] Chiqish/tushish va chipta to'lovi (Economy orqali 1 500; headless sinalgan, telefonda emas)
- [x] Xarita yo'nalishlari (minixaritada raqamli)
- [ ] Testlar

## M8 — Metro
- [x] Birinchi metro bekatlari (6 bekat, kirish pavilyoni, xaritada)
- [x] Platforma va tunnel (9.26: yerosti vestibyul, platforma, ikki tunnel, 3D; bitta umumiy zal dizayni)
- [x] Poyezd jadvali (har 2 daq, ikki yo'nalish; 3 vagonli poyezd keladi, to'xtaydi, eshik ochadi, ketadi)
- [x] Chipta (Economy, 1 700; turniket chiptasiz o'tkazmaydi)
- [x] Poyezdga chiqish/tushish (vagon ichidan tunnel ko'rinishi, manzil platformasiga tushish)
- [x] Yo'lovchi NPC'lar (platformada kutadi, chiqadi, tushadi; to'qnashuvsiz)
- [x] Testlar (tests/headless/mt.js, 28 tekshiruv, kompyuterda o'tdi 2026-12-23; telefonda sinalmagan)

## M9 — Hayot, xizmatlar va ko'chmas mulk
- [x] Ehtiyojlar: ochlik va charchoq, ovqatlanish, uxlash (9.31; tests/headless/needs.js 22 tekshiruv; sozlamada o'chiriladi)
- [x] Uy sotib olish, ijaraga olish, ijaraga berish, sotish va garovga qo'yish (9.31; tests/headless/needs.js va bank.js; alohida yer uchastkasi yo'q)
- [x] Real narxlar (9.30: data/game.json → prices, manbalar docs/PRICES.md; tests/headless/prices.js 20 tekshiruv)
- [x] Bank va kredit (9.30: real stavkalar, mikroqarz va garovli kredit, mashina va uy garovi, ichki zal, NBU minorasi; tests/headless/bank.js 59 tekshiruv)
- [x] Xarita hududidagi barcha OpenStreetMap binolari (9.28: 657 ta haqiqiy bino, 188 nomli joy; tests/headless/osm.js 12 tekshiruv)
- [x] Xaritani kengaytirish, 1-qadam (9.33: g'arbiy hudud 3,9 x 3,0 km, 7 978 bino, 3 946 yo'l, sektorlab yuklash; tests/headless/west.js 13 tekshiruv)
- [x] G'arbiy hududni jonlantirish (9.34: 41 svetofor, 52 joy (shoxobcha, do'kon, dorixona, nonvoyxona, servis), 1 500 buyurtma manzili, 351 chiroq, daraxtlar, boshqa mashinalar; west.js 19 tekshiruv)
- [x] G'arbiy hududda avtobus (2 yo'nalish), sotib olinadigan 2 uy va 2 do'kon, 204 kafe va restoran (9.35; west.js 23 tekshiruv)
- [x] G'arbiy hududda metro (9.36: mavjud yo'nalish 8 bekat bilan g'arbga davom ettirildi, jami 14 bekat; west.js 26 tekshiruv)
- [x] Do'kon va restoran (9.32: 112 ta OpenStreetMap kafe va restoraniga piyoda kirish, ichki zal, menyu; do'kon va nonvoyxonada ovqatlanish, yetkazib berish; tests/headless/cafe.js 19 tekshiruv; xarid savati yo'q)
- [x] Politsiya/YPX va tez yordam (9.31: ta'qib va BHM bo'yicha jarima oldindan bor; tez yordam ehtiyojlar tugaganda yoki 103 chaqiruvi bilan, bepul, 4 soat; avariyada tez yordam yo'q)
- [x] Avtoservis va yoqilg'i shoxobchasi (9.32: tests/headless/svc.js 21 tekshiruv; elektr zaryad sinalmagan, o'yinda elektromobil yo'q)

## M10 — Ob-havo, fasllar va faoliyatlar
- [x] Yomg'ir/qor/tuman (9.37: faslga bog'liq avtomatik ob-havo, qor yog'ishi, harorat, sirpanchiqlik; tests/headless/wx.js 20 tekshiruv; 9.38: yomg'irda momaqaldiroq; 9.39: shamol va ko'lmaklar)
- [x] To'rt fasl (oldingi versiyalardan: tanlash yoki oy bo'yicha avto, zarralar, qishda sirpanchiq; 9.37 da sinaldi; daraxt va o't rangi faslga qarab o'zgaradi: shader `season`, 9.39 da skrinshot bilan tekshirildi)
- [x] Sport zali va futbol (9.38: OpenStreetMap'dagi 12 zal va 43 maydon; mashg'ulot va penaltilar seriyasi; forma yugurish va charchashga ta'sir qiladi; 9.39: zalning ichki ko'rinishi, penalti zarbasi 3D da ko'rsatiladi, 15 zalning hammasiga kiriladi; tests/headless/life.js)
- [x] Uy hayvonlari (9.38: mushuk va it, 8 zoodo'kon; ozuqa, emlash, erkalash, it bilan sayr; 3 kun och qolsa olib qo'yiladi; xarita ichida veterinar klinikasi yo'q, emlash zoodo'konda)
- [x] NPC dialoglari (9.38: 88 kishi joylar va uylar yonida; yo'l so'rash, ob-havo, narxlar; javoblar o'yin holatidan olinadi; 9.39: odamlar joyi atrofida yuradi, gapirganda qisqa ovoz chiqadi; haqiqiy nutq yo'q)

## M11 — Multiplayer tayyorgarligi va multiplayer
- [ ] Server-authoritative iqtisodiyot (qilinmagan: server yo'q, o'yinchilar to'g'ridan-to'g'ri ulanadi)
- [ ] Hisob va sessiya (9.41: har o'yinchiga 6 belgili ID, qurilmada saqlanadi; parol, hisob va bulutda saqlash yo'q)
- [x] Do'stlar bilan ulanish (9.41: do'st ID sini yozib ulanish, WebRTC + PeerJS, guruhda 4 kishigacha, mezbon uzatadi; tests/headless/mp.js 50 tekshiruv, mahalliy tanishtirish serveri bilan; telefonda va umumiy serverda sinalmagan)
- [x] Umumiy dunyo (9.41–9.43: do'stlar mashinasi va piyoda holati, vaqt, ob-havo, svetofor, to'qnashuv, poyga; shahar mashinalari va avtobuslarni mezbon boshqaradi va uzatadi, NPC odamlar umumiy vaqt bo'yicha yuradi; 9.44: yo'l chetidagi yo'lovchilar va bekat kutuvchilari ham umumiy, kechikish o'lchanadi va qoplanadi; ilova buyurtmalari shaxsiy)
- [ ] Savdo va egalik sinovlari (9.41: do'stga pul yuborish, tasdiq kelmasa qaytariladi, takror to'lov bir marta hisoblanadi; mulk savdosi yo'q)

## M12 — Android yakuniy sifat nazorati
- [x] Past/o'rta/yuqori grafik rejimlari (avvaldan bor: avto va qo'lda 5 daraja, `QS`; telefonda sinalmagan)
- [ ] Turli Android qurilmalarda sinov
- [ ] FPS/xotira o'lchovlari
- [ ] APK eksport
- [ ] Toza o'rnatish va yangilash sinovi (9.45: saqlash chidamliligi kompyuterda sinaldi, tests/headless/save.js; telefonda sinalmagan)
- [x] Ma'lum xatolar va cheklovlar ro'yxati (docs/KNOWN_ISSUES.md)

## Milestone qoidasi
Har bir milestone uchun:
- Vazifani kichik qadamlarga ajrat.
- Foydalanuvchi tasdig'isiz katta, xavfli o'zgarish qilma.
- Ishlayotgan funksiyalarni saqla.
- Test natijalarini aniq yoz.
- Tugallanmagan ishni tayyor deb ko'rsatma.

## 9.23 — shahar binolari
- [x] Yo'l bo'yidagi bo'sh joylarga 320 ta bino (uy, ko'p qavatli, do'kon), `infillBuildings()` — doimiy (seed), yo'lga va mavjud binolarga tegmaydi, to'qnashuv `inBld` orqali ishlaydi. Headless sinalgan (37 ming uchburchak, 43 chizish chaqiruvi), telefonda emas. Sozlamalar kodda `INFILL`.

## 9.24 — sayqal
- [x] Avtobus belgisi yo'lga qarab, raqam o'qiladi
- [x] Uy tomlari (4 qiyali), do'kon peshtaxtalari
- [x] `data/game.json`: bozor, avtobus, binolar sozlamalari (`tools/inline_data.py`)
- [x] `tests/headless/` (Economy 9, bozor 15, avtobus) — o'tdi; telefonda sinalmagan
