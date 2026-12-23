# Headless sinovlar

Ishlatish: `python3 tests/headless/mkc.py index.html t1.html` so'ng `NODE_PATH=$(npm root -g) node tests/headless/<fayl>.js $PWD/t1.html`.
Kerak: Node.js va Playwright (Chromium).

| Fayl | Nimani sinaydi |
|---|---|
| `err.js` | Sahifa xatolari (yuklanish) |
| `ecot.js` | Economy: kirim/sarf, manfiy, ortiqcha sarf, `tx.id` takrori, jurnal |
| `mkt.js` | Mashina bozori (15 tekshiruv) |
| `bt2.js` | Avtobus: chiqish, chipta (Economy), takroriy chiqish, birga yurish, tushish |
| `bt3.js` | Bekatdagi NPC yo'lovchilar avtobusga chiqadi |
| `bank.js` | Bank (26 tekshiruv): omonat, kredit, kunlik foiz va to'lov, jarima, bloklash, saqlash |
| `mt.js` | Metro (28 tekshiruv): kirish, turniket, chipta (Economy), poyezd, safar, yetib kelish, yo'lovchilar, chiqish |

Eslatma: bu sinovlar kompyuterda (dasturiy renderer). Telefonda (A04s) FPS va boshqaruv sinalmagan.
