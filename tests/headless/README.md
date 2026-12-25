# Headless sinovlar (Chromium + Playwright)

1. `python3 mkc.py <o'yin.html> t1.html` — o'yin nusxasiga `window.T` sinov ilgaklarini qo'shadi (asl fayl o'zgarmaydi).
2. `NODE_PATH=$(npm root -g) node <test>.js $PWD/t1.html`

| Fayl | Nimani sinaydi |
|---|---|
| `err.js` | Sahifa xatolari (yuklanish) |
| `ecot.js` | Economy: kirim/sarf, manfiy, ortiqcha sarf, `tx.id` takrori, jurnal |
| `mkt.js` | Mashina bozori (15 tekshiruv) |
| `bt2.js` | Avtobus: chiqish, chipta (Economy), takroriy chiqish, birga yurish, tushish |
| `bt3.js` | Bekatdagi NPC yo'lovchilar avtobusga chiqadi |
| `bank.js` | Bank (59 tekshiruv): omonat, kredit, kunlik foiz va to'lov, jarima, omonatdan undirish, soat o'chiq rejim, yopiq kunlar foizi, bank binosi va ichki zal, mashina va uy garovi, uy ijarasi, saqlash |
| `prices.js` | Real narxlar (22 tekshiruv): taksi tarifi, daromad tezligi, yoqilg'i narxi va sarfi, jarima (BHM), mashina va uy narxi, yo'l haqi, bank stavkalari, ijara oynasi |
| `needs.js` | Ehtiyojlar (22 tekshiruv): ochlik va kuch, ovqatlanish, uxlash, tez yordam, do'konda ovqat, "Holatim" oynasi, uyni ijaraga berish va sotish |
| `cafe.js` | Kafe va restoran (19 tekshiruv): 112 joyning hammasiga piyoda yetib borish, kirish, zal, menyu, to'lov, vaqt, yarim tun, chiqish |
| `svc.js` | Avtoservis va yoqilg'i (21 tekshiruv): benzin, metan, to'liq va qisman quyish, pul yetmasligi, 5 ta servis xizmati, ko'targich, daftar |
| `west.js` | G'arbiy hudud (28 tekshiruv): yo'l grafining ulanishi, bino qattiqligi, chegara, sektorlarni qurish va bo'shatish, kadr vaqti, xarita oynasi, piyoda yurish |
| `wx.js` | M10 ob-havo (26 tekshiruv): fasllar, yomg'ir, qor yog'ishi, tuman, harorat, sirpanchiqlik, avtomatik ob-havo, momaqaldiroq, shamol, ko'lmaklar |
| `life.js` | M10 hayot (37 tekshiruv): NPC dialoglari va yurishi, sport zali (ichki ko'rinish), futbol (zarba ko'rinishi), forma ta'siri, uy hayvonlari, saqlash, telefon oynasi, chizish |
| `mp.js` | M11 onlayn (50 tekshiruv): ID, ulanish, mezbon uzatishi, vaqt, ob-havo va svetofor, umumiy mashinalar, avtobuslar va NPC, to'qnashuv, poyga, piyoda holat, chizish, pul yuborish, buzuq ma'lumot, uzilish. Avval: `npx peerjs --port 9000 --path / --host 127.0.0.1` |
| `save.js` | M12 saqlash chidamliligi (7 tekshiruv): 20 ta `td-*` kaliti 7 xil buzuq qiymat bilan, o'yin xatosiz ochilishi kerak |
| `phone.js` | Telefon menyusi (21 tekshiruv): 3 ekran o'lchamida barcha ilova tugmalari bor, belgisi bor, aylantirib yetiladi, barmoq bilan ochiladi |
| `osm.js` | Binolar (12 tekshiruv): soni, nomli joylar, yo'l va bekatlar bilan to'qnashmaslik, uchburchaklar soni |
| `mt.js` | Metro (28 tekshiruv): kirish, turniket, chipta (Economy), poyezd, safar, yetib kelish, yo'lovchilar, chiqish |

Eslatma: bu sinovlar kompyuterda (dasturiy renderer). Telefonda (A04s) FPS va boshqaruv sinalmagan.
