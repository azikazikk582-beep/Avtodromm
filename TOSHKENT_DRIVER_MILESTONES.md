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
- [ ] Ehtiyojlar
- [ ] Uy/yer sotib olish va ijaraga berish (QISMAN, 9.30: uy sotib olish, ijaraga OLISH va garovga qo'yish bor; ijaraga BERISH, yer va uyni sotish yo'q)
- [x] Real narxlar (9.30: data/game.json → prices, manbalar docs/PRICES.md; tests/headless/prices.js 20 tekshiruv)
- [x] Bank va kredit (9.30: real stavkalar, mikroqarz va garovli kredit, mashina va uy garovi, ichki zal, NBU minorasi; tests/headless/bank.js 59 tekshiruv)
- [x] Xarita hududidagi barcha OpenStreetMap binolari (9.28: 657 ta haqiqiy bino, 188 nomli joy; tests/headless/osm.js 12 tekshiruv)
- [ ] Xaritani kengaytirish (foydalanuvchi bergan export.geojson: g'arbiy hudud, 6 919 bino, 3 212 yo'l)
- [ ] Do'kon/restoran
- [ ] Politsiya/YPX va tez yordam (QISMAN: politsiya ta'qibi va BHM bo'yicha jarima bor; tez yordam yo'q)
- [ ] Avtoservis va yoqilg'i shoxobchasi (QISMAN: ikkalasi ham oldingi versiyalardan bor, narxlari real; alohida headless test yo'q)

## M10 — Ob-havo, fasllar va faoliyatlar
- [ ] Yomg'ir/qor/tuman
- [ ] To'rt fasl
- [ ] Sport zali va futbol
- [ ] Uy hayvonlari
- [ ] NPC dialoglari

## M11 — Multiplayer tayyorgarligi va multiplayer
- [ ] Server-authoritative iqtisodiyot
- [ ] Hisob va sessiya
- [ ] Do'stlar bilan ulanish
- [ ] Umumiy dunyo
- [ ] Savdo va egalik sinovlari

## M12 — Android yakuniy sifat nazorati
- [ ] Past/o'rta/yuqori grafik rejimlari
- [ ] Turli Android qurilmalarda sinov
- [ ] FPS/xotira o'lchovlari
- [ ] APK eksport
- [ ] Toza o'rnatish va yangilash sinovi
- [ ] Ma'lum xatolar va cheklovlar ro'yxati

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
