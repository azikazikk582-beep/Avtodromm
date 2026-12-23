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
| `mt.js` | Metro (28 tekshiruv): kirish, turniket, chipta (Economy), poyezd, safar, yetib kelish, yo'lovchilar, chiqish |

Eslatma: bu sinovlar kompyuterda (dasturiy renderer). Telefonda (A04s) FPS va boshqaruv sinalmagan.
