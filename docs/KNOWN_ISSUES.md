# Ma'lum xatolar va cheklovlar

Versiya 9.46, 2026-12-25. Bu ro'yxat har versiyada yangilanadi. “Sinalmagan” degani xato bor degani emas, tekshirish imkoni bo'lmagan degani.

## Tuzatilgan jiddiy xatolar
- 9.46: telefon menyusida “Holatim” dan keyingi 18 ilova ko'rinmasdi (Onlayn ham). Foydalanuvchi telefonda topdi.

## Sinalmagan
- Telefonda hech narsa sinalmagan: FPS, xotira, boshqaruv, ovoz, onlayn. Hamma sinov kompyuterda, dasturiy render bilan o'tgan.
- Onlayn o'yin haqiqiy internetda va PeerJS umumiy serverida sinalmagan. Sinovda tanishtirish serveri mahalliy edi, WebRTC ulanishi haqiqiy.
- Toza o'rnatish va yangilash telefonda sinalmagan. Saqlash chidamliligi kompyuterda sinalgan (`tests/headless/save.js`).
- west.js faylining APK ichidan yuklanishi telefonda sinalmagan (9.45 da birinchi marta alohida fayl).

## Onlayn (M11)
- Server yo'q. Pulni hech kim tekshirmaydi, o'zgartirilgan o'yin pul yasashi mumkin. Hisob, parol va bulutda saqlash yo'q, ID faqat shu qurilmada.
- Ikkala o'yinchi ham yopiq mobil tarmoqda bo'lsa, ulanmasligi mumkin (TURN serveri yo'q). Bitta Wi-Fi da ishlaydi.
- PeerJS umumiy serveri o'chsa, yangi ulanish bo'lmaydi. Ulangan o'yinchilar davom etadi.
- Kechikish 0,6 soniyadan oshsa, mashinalar sakrab ko'rinadi.
- Telefon ilovasidagi buyurtmalar, yetkazib berish va kuryer ishlari har o'yinchida alohida.
- O'yin fonga o'tsa (boshqa ilova ochilsa), 8 soniyadan keyin guruhdan chiqariladi.
- Guruh 4 kishigacha.

## Xarita
- G'arbiy hududda 205 bino haqiqiy shaklidan kichik (yo'lga kirgan qismi kesilgan).
- G'arbiy metro bekatlari joyi shartli, nomlari haqiqiy yo'nalishdan.
- Veterinar klinikasi xarita ichida yo'q, emlash zoodo'konda.
- G'arbda to'ldiruvchi binolar yo'q: OpenStreetMap da chizilmagan joylar bo'sh.

## O'yin
- Elektr mashina yo'q, zaryadlash sinalmagan.
- NPC odamlarda haqiqiy nutq yo'q (qurilmada o'zbekcha ovoz bo'lmasa qisqa tovush).
- Futbol faqat penaltilar seriyasi.
- Narxlarning bir qismi tekshirilmagan: `docs/PRICES.md` oxiridagi ro'yxat.

## Faqat shaxsiy foydalanish
- Uchinchi tomon mashina modellari, brend nomlari, haqiqiy kafe va do'kon nomlari, kirish rasmi. O'yin tarqatiladigan bo'lsa, hammasi ko'rib chiqilishi yoki olib tashlanishi kerak.
