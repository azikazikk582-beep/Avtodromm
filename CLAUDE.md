# TOSHKENT DRIVER — DOIMIY LOYIHA QOIDALARI (MASTER v3)

> Ushbu fayl loyiha ildizida `CLAUDE.md` nomi bilan turadi. Claude Code har sessiyada uni o'qishi kerak.
> Bosqichma-bosqich vazifalar `TOSHKENT_DRIVER_MILESTONES.md` faylida yuritiladi.
> Ushbu hujjat loyiha arxitekturasi, o'zgarmas qoidalar va tasdiqlangan o'yin talablarini belgilaydi.

## 0. Loyiha nima

O'zbekiston hayotini aks ettiradigan, Toshkentdan boshlanadigan 3D ochiq dunyo hayot simulyatori. Asosiy platforma — Android, dvigatel — mavjud loyihadagi Godot 4.x.

O'yinchi personaj yaratadi, shahar bo'ylab yuradi, avtomobil haydaydi, ishlaydi, pul topadi, uy va mashina sotib oladi, savdo qiladi, jamoat transportidan foydalanadi va keyinchalik do'stlari bilan multiplayer o'ynaydi.

**Asosiy tamoyil:** kichik, lekin to'liq ishlaydigan vertikal bo'lak birinchi. Keng, lekin bo'sh dunyo yaratma.

## 1. Ish protokoli (har sessiya boshida)

1. Loyiha fayllariga kira olishingni aniqlagin.
2. Kirish mavjud bo'lsa: `project.godot`, `git log -5`, papkalar daraxti va ushbu faylning "Joriy holat" bo'limini o'qi.
3. Godot versiyasini `project.godot` ichidagi `config/features` orqali aniqlagin. Taxmin qilma.
4. Oddiy chatda loyiha fayllari ko'rinmasa, buni ochiq ayt va `tree -L 3` natijasi hamda kerakli fayllarni so'ra. Fayllarni ko'rmasdan mavjud kodni tuzatib yozma.
5. Bitta sessiya = bitta kichik, aniq vazifa.
6. Boshlashdan oldin 5–10 qatorli reja yoz: qaysi fayllar yaratiladi/o'zgaradi va nima sinaladi.
7. Katta o'zgarishdan oldin `git status`ni tekshir. Ishchi daraxt toza bo'lmasa, mavjud o'zgarishlarni saqla va foydalanuvchidan keyingi qadam bo'yicha ko'rsatma ol.
8. Tugagach, 7-bo'limdagi hisobot formatidan foydalan va "Joriy holat"ni yangila.

## 2. Qat'iy qoidalar

- Mavjud ishlayotgan funksiyani ko'rmasdan o'chirma, almashtirma yoki qayta yozma.
- Holatlarni aniq belgilagin: `ISHLAYDI (sinalgan)`, `QISMAN`, `STUB`, `ISHLAMAYDI`, `SINАLMAGAN`.
- Har bir tugma va menyu haqiqiy mantiqqa ulangan bo'lsin.
- Narx, maosh, tezlik, tarif, foiz va boshqa balanslar kodga qattiq yozilmasin; `data/` ichidagi JSON yoki `.tres` fayllarda saqlansin.
- GDScript'da statik tiplardan foydalan: `var x: int`, `func f() -> void`.
- Bir skript bitta vazifani bajarsin; zarurat bo'lmasa 300 qatordan oshirma.
- Tizimlar `EventBus`/signal orqali bog'lansin; bir tizim boshqasining ichki o'zgaruvchilariga bevosita tegmasin.
- Android ishlashi va xotira byudjetlari har bir o'zgarishda hisobga olinsin.
- Litsenziyasi noma'lum aktivlar, ruxsatsiz logotiplar yoki mavjud o'yin dizaynining nusxalaridan foydalanma.
- Aktiv manbasi, litsenziyasi va muallifi `docs/ASSETS.md`da yozilsin.
- Noaniq talab bo'lsa, faqat eng muhim bitta savolni ber; qolgan ishni konservativ default bilan davom ettirish mumkin bo'lsa, davom et va taxminni hisobotda qayd et.
- API kalitlari, parollar va server sirlari kodga yoki Git'ga kiritilmasin.
- Sinovdan o'tmagan funksiyani tayyor deb ko'rsatma. APK qurilmagan bo'lsa, APK tayyor dema.

## 3. Qabul qilingan qarorlar

| Mavzu | Qaror |
|---|---|
| Dvigatel | Godot 4.x, loyihadagi aniq versiya; Mobile renderer; GDScript |
| Uslub | Stilizatsiyalangan low-poly, mobilga mos |
| Aktivlar | O'zimiz yaratgan yoki ochiq litsenziyali (CC0/CC-BY), manbasi qayd etilgan |
| Mashinalar | Cobalt, Gentra, Matiz, Damas, Spark, BYD, Captiva, Jiguli kabi mashinalardan ilhom olish mumkin; tijoriy nomlar va logotiplar huquqiy tekshiruvsiz ishlatilmasin. O'yin ichida xayoliy nomlar afzal |
| Brendlar | MEGAMART, PIZZA TIME, LAVASH HOUSE, UZBANK — ishchi nomlar; chiqarishdan oldin savdo belgisi tekshiruvi |
| Valyuta | Bitta o'yin valyutasi; butun son; nomi `data/economy.json`da |
| Til | O'zbek lotin asosiy; matnlar `translations/` orqali |
| Offline | Single-player imkon qadar to'liq offline; internet faqat online AI va multiplayer uchun |
| Multiplayer | Keyingi bosqich; arxitektura boshidan serverga tayyor |
| Xarita | Dastlab soddalashtirilgan Toshkent hududi; OSM ishlatilsa ODbL atribusiyasi shart |

## 4. Arxitektura

### 4.1 Tavsiya etilgan papkalar

```text
res://
  core/          # EventBus, GameClock, SaveSystem, Economy, Settings
  systems/       # needs/, jobs/, bank/, vehicles/, realestate/, services/, npc/
                 # car_market/, taxi/, metro/, bus/, weather/, public_transport/
  world/         # chunklar, ko'chalar, binolar, streaming
  ui/            # HUD, telefon, menyular
  data/          # narxlar, transport, tariflar, savollar, ishlar, yo'nalishlar
  assets/        # modellar, tekstura, audio
  tests/         # avtomatik va sahna testlari
  docs/          # ARCHITECTURE.md, ASSETS.md, BUILD_ANDROID.md, CHANGELOG.md
  translations/  # uz, keyinchalik ru va boshqa tillar
```

### 4.2 Autoload'lar

- `EventBus`: umumiy signallar.
- `GameClock`: o'yin vaqti, kun/oy/fasl, tezlashtirish va pauza.
- `SaveSystem`: versiyalangan saqlash.
- `Economy`: yagona pul operatsiyalari kirish nuqtasi.
- `Settings`: grafika, FPS, ovoz va til.

### 4.3 Iqtisodiyot

- Pul hech qachon `player.money += x` orqali o'zgarmaydi.
- Faqat `Economy.request(tx)` orqali: `{id, from, to, amount, reason, time}`.
- Har tranzaksiya ledger tarixida qoladi.
- Manba va pul sarflanadigan nuqtalar alohida hisoblanadi.
- Hozir `LocalAuthority`, kelajakda `RemoteAuthority` ishlatilishi mumkin.
- Manfiy balans, cheksiz pul va ikki marta sarflash taqiqlanadi.
- `tx.id` idempotent bo'lsin.
- Avtomobil savdosi, taksi haqi, metro/avtobus chiptasi va boshqa barcha to'lovlar shu tizimdan o'tsin.

### 4.4 Saqlash

- Versiyalangan JSON (`save_version`), `migrations/` orqali eski saqlashlarni yangilash.
- Atomik yozish: vaqtinchalik faylga yozish, tekshirish, keyin asosiy faylga almashtirish; zaxira nusxa saqlash.
- Checksum; buzilgan bo'lsa zaxira nusxadan tiklash.
- Muhim xarid, savdo, ish hodisasi va o'yin kuni boshida avto-saqlash.
- Personaj, ehtiyojlar, inventar, pul/ledger, uy/mulk, mashinalar, ish, transport holati, o'yin vaqti va sozlamalar saqlansin.

### 4.5 Dunyo va yuklash

- Dunyo chunklarga bo'linadi; boshlang'ich chunk o'lchami 128 m x 128 m bo'lishi mumkin.
- Atrofdagi chunklar yuklanadi, uzoqdagilari asinxron yuklanadi/bo'shatiladi.
- Binolar ichi alohida sahna sifatida kerak bo'lganda yuklanadi.
- NPC va transport uchun object pooling ishlat.
- Qurilma darajasiga qarab NPC va transport sonini moslashtir.

### 4.6 NPC suhbati

- 0-daraja: offline dialog daraxtlari va tanlovlar.
- 1-daraja: offline shablonlar va o'zgaruvchilar (ism, kasb, vaqt, ob-havo, kayfiyat).
- 2-daraja: ixtiyoriy online LLM, faqat server proxy orqali. API kalit qurilmada bo'lmasin.
- AI suhbat iqtisodiyot, egalik yoki ruxsatlarni o'zgartira olmasin; faqat matn qaytarsin.

## 5. O'yin tizimlari

### 5.1 Ochiq dunyo va hayot

- Toshkentdan ilhomlangan ko'chalar, mahallalar, chorrahalar, binolar va jamoat joylari.
- O'yinchi personaj yaratishi, yurishi, kiyim almashtirishi va turli ishlarni bajarishi mumkin.
- Ochlik, chanqoqlik, energiya va uyqu kabi ehtiyojlar.
- Uy, kvartira, yer va ko'chmas mulk sotib olish/sotish/ijaraga berish.
- Biznes ochish va yuritish.
- Bank, kredit, omonat va to'lovlar.
- Futbol, sport zali, do'stlar va uy hayvonlari.
- Politsiya, YPX, tez yordam, shifoxona, avtoservis, do'kon va restoranlar.
- Ob-havo va to'rt fasl; bular o'yin jarayoniga ta'sir qilishi mumkin.

### 5.2 Avtomobillar va haydash

- Turli toifadagi avtomobillar, garaj, dilerlik va avtomobil sozlash.
- Tashqi model va salon; birinchi va uchinchi shaxs kamerasi.
- Rul, gaz, tormoz, uzatmalar qutisi, dvigatel ovozi va yoqilg'i.
- Avtomobil shikastlanishi va ta'mirlash.
- Mobil boshqaruv va optimallashtirilgan fizika.
- Har bir avtomobilning texnik holati va egaligi saqlansin.

### 5.3 YANGI: AVTOMOBIL BOZORI VA SAVDOLASHISH

O'yinchi va NPC'lar avtomobil bozorida mashina sotishi va sotib olishi mumkin.

**Mashina holatini baholash:**
- Kuzov va bo'yoq holati.
- Dvigatel va texnik holat.
- Salon holati.
- Probeg.
- Shikastlanish va ta'mir tarixi.
- Yoshi va bozor talabi.

Holat va bozor ma'lumotlari asosida taxminiy qiymat hisoblanadi. Narxlar `data/` fayllarida sozlanadi.

**NPC xaridorlar:**
- Har bir xaridorning shaxsiy budjeti, xohishi, sabri va savdolashish xarakteri bo'lsin.
- NPC mashinani ko'zdan kechirib, holatiga qarab narx taklif qilsin.
- Dialoglar kontekstga mos bo'lsin: "Oxirgi narx qancha?", "Yana tushiring", "Yana qo'shing", "Bundan pastga bermayman".
- Xaridor taklif qiladi; sotuvchi qabul qiladi, rad etadi yoki qarshi narx aytadi.
- Bir necha raund savdolashish mumkin.
- Sotuvchi xaridor narxiga rozi bo'lmasa, "yana qo'shing" deya olsin.
- Kelishuv bo'lmasa, sotuvchi mashinani sotmasin va xaridor ketishi mumkin.
- O'yinchi sotuvchi bo'lsa, sotish majburiy bo'lmasin.
- Savdo faqat ikki tomon yakuniy narxga rozilik bildirganda bajarilsin.
- Pul `Economy` orqali o'tsin; mashina egaligi atomik yangilansin.
- Bir mashinani ikki marta sotish, budjetdan ortiq xarid va takroriy tranzaksiya bloklansin.
- Savdo tarixi saqlansin.

### 5.4 YANGI: O'YIN ICHIDAGI SMARTFON VA TAKSI

O'yinchida telefon UI bo'lsin. Ilovalar:
- Taksi.
- Xarita.
- Bank.
- Kontaktlar va xabarlar.
- Avtomobil bozori.
- Ishlar.
- Sozlamalar.

**Taksi chaqirish:**
- O'yinchi telefon orqali taksi buyurtma qiladi.
- Olib ketish joyi avtomatik olinadi; borish manzili xaritadan tanlanadi.
- Taxminiy narx va kelish vaqti ko'rsatiladi.
- Taksi xaritada harakatlanib, o'yinchining oldiga keladi.
- O'yinchi taksiga o'tiradi va manzilga boradi.
- Safar davomida bekor qilish qoidalari aniq bo'lsin.
- Safar tugaganda haq `Economy` orqali yechiladi.
- Taksi yo'l tarmog'i bo'ylab harakatlansin; devor yoki binolardan o'tmasin.
- Yandex Go tajribasidan ilhom olish mumkin, lekin ruxsatsiz Yandex nomi, logotipi yoki API'sidan foydalanma. Xayoliy taksi brendi yarat.

### 5.5 YANGI: TOSHKENT METROSI

- Toshkent metrosidan ilhomlangan, kengaytiriladigan bekatlar va yo'nalishlar.
- Bekat kirishlari, kassalar yoki chipta olish, platformalar, eskalator/zinalar.
- Yerosti tunnellari va poyezdlar.
- Poyezd eshiklari, kelish-ketish jadvali va bekat e'lonlari.
- Yo'lovchi NPC'lar.
- O'yinchi chipta olib platformaga tushadi, poyezdni kutadi, unga chiqadi va kerakli bekatda tushadi.
- Bekat nomlari o'zbek lotinida ko'rsatiladi.
- Yo'nalish va tariflar `data/` ichida saqlansin.
- Dastlab kichik, ishlaydigan metro yo'nalishini yarat; keyin kengaytir.

### 5.6 YANGI: SHAHAR AVTOBUSLARI

- Avtobus yo'nalishlari, raqamlari, bekatlar va jadval.
- Avtobuslar yo'l tarmog'i bo'ylab harakatlansin.
- Eshiklar, yo'lovchi chiqish/tushishi va chipta to'lovi.
- O'yinchi bekatda kutishi, yaqinlashayotgan avtobusni ko'rishi, chiqishi va kerakli bekatda tushishi mumkin.
- NPC yo'lovchilar ham mustaqil ravishda avtobuslardan foydalansin.
- Yo'nalishlar xaritada ko'rsatilsin.
- Tariflar va jadval `data/` ichida saqlansin.

### 5.7 Haydovchilik imtihoni

- A1, A, B, C, D toifalari.
- Nazariy imtihon: 20 savol, kamida 18 to'g'ri.
- Amaliy imtihon uzluksiz marshrut bo'yicha.
- Xatolar ballni kamaytiradi.
- Yakuniy ball 95 yoki undan yuqori bo'lsa prava beriladi.
- Nazariyadan o'tmagan o'yinchi amaliyotga kira olmaydi.
- Savollar va ballar `data/exam/` ichida saqlansin.

### 5.8 Politsiya va qoidabuzarlik

- Politsiya/YPX sababsiz jarima bermasin.
- Har jarima aniq qoidabuzarlik va dalil/log bilan bog'lansin.
- Qoidalar va jarimalar sozlanadigan ma'lumot fayllarida bo'lsin.

### 5.9 Multiplayer

- Multiplayer keyingi milestone'da amalga oshiriladi.
- Do'stlar bilan bir dunyoda o'ynash, transport va savdo.
- Pul, mashina egaligi va inventar server tomonidan tasdiqlansin.
- Client hech qachon o'zi pul yoki egalikni yakuniy belgilamasin.

## 6. Android byudjetlari

Maqsad qurilma: taxminan 3 GB RAM va o'rta darajali chipset.

| Ko'rsatkich | Maqsad |
|---|---|
| FPS | Past rejimda barqaror 30; yuqori rejimda 30–60 |
| Ko'rinadigan uchburchaklar | <= 150 000 |
| Draw call | <= 200 |
| Tekstura | Odatda max 1024 px; istisnoda 2048 px |
| Xotira | Maqsad <= 1.2 GB |
| Boshlang'ich APK | Maqsad <= 150 MB |
| NPC | Past/o'rta/yuqori: 10/20/40 |
| Transport | Past/o'rta/yuqori: 6/12/24 |
| Yuklash | Maqsad <= 15 soniya |

Bu ko'rsatkichlar o'lchov bilan tekshirilsin; taxminni natija sifatida ko'rsatma. Debug overlay'da FPS, draw call, xotira va chunk soni ko'rinsin.

## 7. Har vazifa oxiridagi hisobot

```text
## Hisobot: <vazifa nomi>
Holat: ISHLAYDI (sinalgan) | QISMAN | STUB | ISHLAMAYDI | SINАLMAGAN
Yaratilgan fayllar: ...
O'zgartirilgan fayllar (nima uchun): ...
Godot'da qanday sinash: 1) ... 2) ...
Test ro'yxati: [x] o'tdi / [ ] o'tmadi
Ma'lum xatolar va cheklovlar: ...
O'lchovlar (FPS/xotira): ...
Keyingi qadam taklifi: ...
Foydalanuvchi qilishi kerak bo'lgan narsa (aniq buyruqlar): ...
```

## 8. Man etilgan xatti-harakatlar

- "Hammasini bir javobda tugatdim" deb da'vo qilish.
- Sinamay turib "ishlaydi" deyish.
- Xatoni yashirish yoki testni o'tkazib yuborish.
- Bitta vazifadan chiqib, aloqasiz refaktor qilish.
- Pul/ruxsat/xavfsizlik mantig'ini UI yoki NPC AI ichiga yashirish.
- Mavjud fayllarni ko'rmasdan ustidan yozish.
- APK eksport qilinmagan bo'lsa, APK tayyor deb aytish.

## 9. Joriy holat

Yangilangan: 2026-12-24. Ushbu repo (Avtodromm) uchun.

- Dvigatel: Godot emas. Bitta `index.html` (o'z WebGL renderi) + Android WebView qobig'i. Foydalanuvchi qarori bilan (2026-12-20) Godot loyihasi to'xtatilgan, ushbu prompt qoidalari shu HTML o'yinga moslab qo'llanadi.
- Versiya: 9.46 (M12 boshlangan; M11: do'stlar bilan onlayn; M10 tugadi: ob-havo va fasllar, NPC dialoglari, sport zali, futbol, uy hayvonlari; g'arbiy hudud qo'shilgan va jonlantirilgan; real narxlar; M9: bank, uy (ijara, ijaraga berish, sotish, garov), ehtiyojlar va tez yordam, kafe va restoranga piyoda kirish; xaritadagi barcha OpenStreetMap binolari; M8 metro; M7 avtobuslar; M5 bozor). APK: `.github/workflows/apk.yml`, main'ga push bo'lganda yig'iladi.
- Oxirgi bajarilgan ish: M0 audit; M1 (Economy, Saqlash, EventBus, debug overlay); M5 (mashina bozori: holat baholash, NPC xaridor/sotuvchi, savdolashish, tarix; 15 test).
- ISHLAYDI (sinalgan, headless Chrome, telefonda emas): ochilish, profil, bosh menyu, Shahar va taksi, avtomatda haydash (0-64 km/soat), joy mukofoti; `Economy.request` (13 ta test), eski saqlashni ko'chirish, buzilgan saqlashni `.bak` dan tiklash.
- SINALMAGAN: telefon FPS, taksi buyurtma sikli, imtihon, garaj, biznes, poyga, piyoda rejimi.
- Pul: faqat `Economy.request(tx)` (`ecoIn`/`ecoOut`). `wallet.money` ga to'g'ridan yozish ham Economy orqali o'tadi va 0 dan pastga tushmaydi. Jurnal: `td-ledger` (200 ta yozuv).
- Saqlash: `Store.read/write`, `td-save-version` = 1, har kalit uchun `.bak` nusxa.
- Ma'lum kamchiliklar: hammasi bitta faylda (~5 000 qator); narxlar: bozor, avtobus va binolar `data/game.json` da (o'yinga `tools/inline_data.py` joylaydi), taksi/yoqilg'i/do'kon narxlari hali kodda; GameClock va Settings alohida modul emas; debug overlay bor (Sozlamalar → FPS); model va xarita manbalari fayli yo'q; tunda binolar oynasi yonmaydi; shrift internetdan olinadi; telefonda hech narsa sinalmagan.
- Testlar: `tests/headless/` (Economy 9, bozor 15, avtobus, yo'lovchilar, metro 28, bank 59, binolar 12, narxlar 22, ehtiyojlar 22, kafe 19, servis va yoqilg'i 21, g'arbiy hudud 26, ob-havo 20; kompyuterda o'tadi, 2026-12-24).
- Bank (9.30): ISHLAYDI (headless sinalgan, 59 tekshiruv; telefonda emas). Real stavkalar (yillik / 365, bir o'yin kuni = bir kun): omonat yiliga 20%, mikroqarz 27,5% (365 kun, chegara 10 mln + har yulduzga 1 mln, eng ko'pi 100 mln), garovli kredit 22% (1 095 kun; mashina qiymatining yoki o'z uyi narxining 75% igacha). To'lov 30 marta o'tkazilsa garov bankka o'tadi. Telefon → "Hisobim": omonat va kreditni to'lash. Kredit olish faqat bank binosida (NBU minorasi, x=1066 y=862, Amir Temur xiyobonidan shimolda; piyoda "Bankka kirish"). Har o'yin kuni 00:00 da `bankDay()`; soat o'chiq yoki shahar tashqarisida `bankTick()` 1440 o'yin daqiqasini o'zi sanaydi. To'lovga naqd yetmasa omonatdan olinadi; u ham yetmasa foiz va 5% jarima qarzga qo'shiladi, 3 marta o'tkazilsa yangi kredit yopiladi. O'yin yopiq turgan har to'liq sutka uchun 1 kunlik omonat foizi (ko'pi bilan 7 kun), kredit to'lovi yopiq paytda olinmaydi. 9.29: "Bankka kirish" ichki zalga olib kiradi (xaritadan tashqarida quriladi, `BKIN`; kassa oldida "Kassaga murojaat", eshik oldida "Ko'chaga chiqish"). Garovli kredit: haydalmayotgan ikkinchi mashina, qiymatining 60% igacha; garovdagi mashina sotilmaydi; to'lov 3 marta o'tkazilsa mashina bankka o'tadi, qiymati qarzdan chegiriladi, ortgani qaytariladi; oxirgi mashina olinmaydi. Telefonda "Bankka yo'l ko'rsatish". Minora alohida mesh: 95 m dan uzoqda xira siluet bo'lib 1,5 km gacha ko'rinadi (`nbuPaint`, shaderda `fogCap`). Kod: `tools/m9/bank.js` (o'yinga `tools/m9/m9d_patch.py` joylagan); sozlamalar `data/game.json` → `bank`.
- Bank kamchiliklari: NBU binosining joyi shartli; zalda boshqa mijozlar va navbat yo'q. Omonat 18,4%, mikroqarz chegarasi 96 mln (o'rtacha oylik × 8).
- Narxlar (9.30): ISHLAYDI (headless, `tests/headless/prices.js` 20 tekshiruv). Hammasi `data/game.json` → `prices` da, kodda `PR`. Manbalar va tekshirilmagan bandlar: `docs/PRICES.md`. Taksi haqi `fareFor()` (Yandex Go Start tarifi, o'yin masofasi ×20), yoqilg'i sarfi 7,5 l/100 km (eski 25 l/100 km edi), jarima BHM bo'yicha (440 000; qizil chiroq 2 BHM). Kobalt bozor qiymati ~115 mln, Matiz ~28 mln, kvartira 990 mln.
- Uy (9.31): sotib olish, ijaraga olish (kvartira kuniga 260 000; pul yetmasa ijara bekor bo'ladi), o'z uyini ijaraga berish (kuniga ijara narxining 90% i; bu paytda uydan foydalanib bo'lmaydi), sotish (narxning 95% i, ikki bosishda; garovdagi uy sotilmaydi), garovga qo'yish.
- Ehtiyojlar (9.31): ISHLAYDI (headless, `tests/headless/needs.js` 22 tekshiruv). Ovqat 12 o'yin soatida, kuch 20 o'yin soatida tugaydi (faqat shaharda). Ovqatlanish: do'kon/nonvoyxonaga to'xtaganda, uy eshigi oldida, telefon → "Holatim" (yetkazib berish). Uyqu: uy eshigi oldida bepul, mehmonxona 300 000 (9.32). Biri tugasa tez yordam: bepul, 4 soat ketadi. Sozlamada o'chiriladi. Kod: `tools/m9/needs.js`, sozlamalar `data/game.json` → `needs`.
- Kafe va restoran (9.32): ISHLAYDI (headless, `tests/headless/cafe.js` 19 tekshiruv; telefonda emas). Xaritadagi 112 ta OpenStreetMap kafe, restoran va tez ovqat joyi (`data/game.json` → `cafe.list`). Piyoda 20 m ichida "Kirish: <nomi>" tugmasi; zal xaritadan tashqarida quriladi (`CFIN`, `CF`), bank zali kabi. Peshtaxta oldida "Buyurtma berish": non va choy 10 000 (10 daqiqa), osh 30 000 (20), tushlik 60 000 (30), restoran 3 xil taom 200 000 (60 daqiqa, kuch +10%). Vaqt o'tadi, yarim tundan o'tsa bank kuni almashadi. Hamma joyda zal va menyu bir xil; xarid savati, ofitsiant va boshqa mijozlar yo'q. Kod: `tools/m9/cafe.js` (o'yinga `tools/m9/m9f_patch.py` joylagan).
- Avtoservis va yoqilg'i (9.32): ISHLAYDI (headless, `tests/headless/svc.js` 21 tekshiruv). Kod oldingi versiyalardan, o'zgarmagan; narxlar ma'lumotdan. Elektr zaryad SINALMAGAN: o'yinda elektromobil yo'q (`CARS` da faqat Kobalt va Matiz).
- E'lonlar bo'yicha narxlar (9.32): yuvish 60 000, moy 650 000, disk 2,3 mln, qoraytirish ruxsatnomasi 3,52 mln (8 BHM), spoyler 1,2 mln, tormoz 1,4 mln, prujina 2,4 mln, kiyim 40–150 ming, mehmonxona 300 000, nonvoyxona 65 mln, dorixona 140 mln, villa 9,17 mlrd (ijarasi 520 000), uy ovqati 17 000. Tekshirilmagan qolganlar: bo'yoq, glushitel, neon, dvigatel, ta'mir, teshik, supermarket, taksi parki (`docs/PRICES.md`).
- G'arbiy hudud (9.33): ISHLAYDI (headless, `tests/headless/west.js` 13 tekshiruv; telefonda emas). OpenStreetMap, lon 69.2217–69.2684, lat 41.2857–41.3132 (x −3905..0 m, y 887..3928 m; 3,9 x 3,0 km). Koordinata boshi siljimagan (x manfiy), saqlashlar o'zgarmaydi. Ma'lumot `const WEST` (`tools/osm/build_west.py` yig'adi: 3 946 yo'l → 6 047 bo'lak, 7 978 bino; 724 bino o'yin yo'li ustiga tushgani uchun tashlangan). Eski xaritaga 17 nuqtada ulangan (0..600 m bo'lakdagi yo'llar eski tugungacha davom ettirilgan), tugunlarning 99% i asosiy grafda. `westInit()` `rtInit` oxirida chaqiriladi: yo'llar grafga, binolar `RL.cells` va `RT.bc` ga qo'shiladi. Mesh sektorlab (150 m): `westPaint(e)` kamera atrofidagi 3x3 sektorni quradi (kadrga bittadan), 5x5 dan tashqaridagilarni o'chiradi (xotirada ko'pi bilan 25). Chegara: `westIn()`. Kod: `tools/m9/west.js`, patch `tools/m9/m9g_patch.py`.
- G'arbiy hudud 9.34: `westLife()` (sozlama `data/game.json` → `west`): svetofor 41 ta (`RT.mkSig(n0,min)`, ball 9 dan), joylar 52 ta (10 benzin, 7 gaz, 14 do'kon, 8 dorixona, 8 nonvoyxona, 5 servis), uy eshiklari 1 500 (buyurtma manzili), chiroqlar 351, sektor meshida daraxtlar. Boshqa mashinalar g'arbda ham chiqadi (sinalgan). 2D xarita: g'arb yo'l va binolari sektor bo'yicha `Path2D` (`westMap`), kichik xarita faqat yaqin sektorlarni chizadi. Eski hudud o'zgarmagan (25 svetofor, 31 joy; avtobus va metro avvalgidek). Kod: `tools/m9/west2.js`, patch `tools/m9/m9h_patch.py`.
- G'arbiy hudud 9.35: avtobus 33 (18 bekat) va 58 (12 bekat) — `westBus()`, `busPath(a,b,0)` (qisqa bo'laklarga ruxsat); uylar h4 (1 xonali kvartira, 742,5 mln, ijara 200 000) va h5 (hovli 3 sotix, 2,751 mlrd, ijara 320 000); do'konlar s4 (oziq-ovqat, 115 mln) va s5 (dorixona, 140 mln); kafe ro'yxati 316 ta (204 tasi g'arbda, `tools/osm/west_pois.json`); piyoda yo'lagi sabab tashlangan 53 bino qaytdi (8 031 bino). Kod: `tools/m9/west3.js`, patch `tools/m9/m9i_patch.py`.
- G'arbiy hudud 9.36: metro yo'nalishi oxirgi bekatdan g'arbga 8 bekat bilan davom etadi (`westMetro()`, bekatlar `MET.st` ga qo'shiladi; jami 14 bekat, nomlar `west.metro.names`); yo'lga yaqin 466 bino yo'ldan uzoqlashtirib (ko'pi bilan 3,5 m) qaytarildi (`build(root,keep_foot=True,shift=True)`), jami 8 497 bino; piyoda yetib bo'lmaydigan kafe ro'yxatdan chiqariladi (1 ta). Kod: `tools/m9/west4.js`, patch `tools/m9/m9j_patch.py`.
- G'arbiy hudud kamchiliklari: to'ldiruvchi binolar yo'q; 9.38 da oxirgi 205 bino qaytarildi, lekin shakli haqiqiydan kichik (yo'lga kirgan qismi kesilgan, ba'zilari markazga qarab kichraytirilgan: `build_west.py` → `fit=True`, `fitp()`), OSM dagi 8 702 binoning hammasi joyida; g'arbdagi metro bekatlari nomi haqiqiy yo'nalishdan olingan, joyi shartli; sektor chegarasida yo'l lentasi tutashuvi to'g'ri kesilgan; mahalla ko'chalari (6 m) haqiqiydan keng chiziladi.
- Ob-havo va fasllar (9.37, M10): ISHLAYDI (headless, `tests/headless/wx.js` 26 tekshiruv). Fasl: telefon → Fasl (avto = hozirgi oy). Avtomatik ob-havo (Sozlama → Ob-havo) har 150–350 soniyada fasl ehtimollari bo'yicha tanlanadi (`data/game.json` → `weather.season`): ochiq, yomg'ir, tuman, qishda qor yog'ishi. `wxPick(r)`, `wxSet(k)`, `wxState()`, `wxTemp()` (05:00 da eng past, 15:00 da eng yuqori), `slip()` (yomg'ir 0,65; qish 0,72; qor yog'ganda 0,6). 9.38: yomg'irda momaqaldiroq (`wxThunder`, oraliq `weather.thunder`). 9.39: shamol va ko'lmaklar. Daraxt va o't rangi faslga qarab o'zgaradi (shader `season`; oldin “o'zgarmaydi” deb xato yozilgan edi). 9.40: shamol mashinani suradi. harorat taxminiy iqlim qiymatlari, manba bilan tekshirilmagan. Patch: `tools/m10/m10a_patch.py`.
- Telefon menyusi (9.46, `tools/m12/m12b_patch.py`): JIDDIY XATO TUZATILDI. `ICON.need` yo'q edi, `openPhone()` “Holatim” tugmasida xato berib to'xtardi va undan keyingi 18 ilova (Hayotim, Onlayn, Avtobus, Metro, Fasl, Topshiriq, Poyga va boshqalar) menyuda ko'rinmasdi. Buni foydalanuvchi telefonda topdi (2026-12-25): testlar `lifeSheet()`, `mpSheet()` kabi funksiyalarni to'g'ridan-to'g'ri chaqirgan, tugmani bosmagan. Endi belgi bor, belgisi yo'q ilova `ICON.set` bilan chiqadi, ro'yxat yuqoridan boshlanib aylantiriladi (`grid-auto-rows:66px`). **Qoida:** telefonga yangi ilova qo'shilganda `tests/headless/phone.js` (21 tekshiruv: 3 ekran o'lchami, barmoq bilan bosish) o'tishi shart; yangi oyna faqat funksiya chaqirib emas, tugmasi orqali ham sinaladi.
- M12 (9.45, boshlangan): `Store.read` endi shaklni tekshiradi (`Store.fit`: tur boshlang'ich qiymat turi bilan bir xil, sonlar chekli; aks holda `.bak` yoki boshlang'ich qiymat) – `tests/headless/save.js` 7 tekshiruv (20 kalit × 7 xil buzuq qiymat; bundan oldin `null` va son qiymatlarda `dailyInit` va `sightTick` qulardi). G'arbiy xarita `west.js` fayliga chiqarildi (`var WEST=…`, index.html da `<script src="west.js">`, yo'q bo'lsa bo'sh xarita va `WEST_MISSING`); `apk.yml` uni `assets` ga ko'chiradi; index.html 4,47 → 3,42 MB (GitHub'ga yuklash chegarasi 4,72 MB edi). **Diqqat:** G'arbiy xaritani qayta quradigan keyingi patchlar `west.js` ni yozishi kerak, index.html ni emas; testlar uchun `west.js` `t2.html` yoniga ko'chiriladi. Grafik rejimlari (avto va qo'lda, `QS`) va FPS ko'rsatkichi avvaldan bor. Ma'lum xatolar: `docs/KNOWN_ISSUES.md`.
- Onlayn (9.41, M11 1-qadam): ISHLAYDI (headless, `tests/headless/mp.js` 50 tekshiruv: uch sahifa haqiqiy WebRTC orqali, tanishtirish serveri mahalliy `npx peerjs --port 9000 --path / --host 127.0.0.1`); telefonda va PeerJS umumiy serverida SINALMAGAN. Manba: `tools/m11/mp.js`, kutubxona `tools/m11/peerjs.min.js` (PeerJS 1.5.5, MIT, index.html ichiga alohida `<script>` bo'lib qo'yiladi), sozlamalar `data/game.json` → `mp` (`server: null` = PeerJS umumiy serveri; o'z serveringiz uchun `{host,port,path,secure}`). `AndroidManifest.xml` ga INTERNET ruxsati qo'shildi.
  - `MP.id` (6 belgi, `td-mp-id`), `mpOn()`, `mpOff()`, `mpJoin(code)`; birinchi ulanishni qabul qilgan o'yinchi mezbon (`MP.host`), mehmonlar holatini bir-biriga uzatadi; guruh `mp.max` (4) kishi. Xabarlar: `hi` (versiya `mp.v`), `s` (holat, sekundiga `mp.hz` marta, `setInterval`), `w` (mezbonning vaqti va ob-havosi), `pay`/`ack`, `left`, `bye`, `full`.
  - Kelgan ma'lumot tekshiriladi (`mpNum`, `mpCol`, `mpName`). `mpGive(id,amt)`: avval `ecoOut`, `mp.payWait` soniyada `ack` kelmasa `ecoIn` bilan qaytadi; qabul qiluvchi bir `k` ni bir marta hisoblaydi. Server tekshirmaydi: o'zgartirilgan o'yin pul yasashi mumkin (faqat shaxsiy foydalanish).
  - 9.42 (`tools/m11/mp2.js`, patch `tools/m11/m11b_patch.py`, protokol `mp.v` 2, prefiks `tdrv2-`): `mpCrash(c)` (`realCrash` oxirida; do'st mashinasiga faqat yaqinlashayotganda urilish, masofa `mp.hit`); `w` xabarida `tt` = `townT`, svetofor va piyodalar fazasi mezbon bilan bir xil; poyga `mpRaceStart()` (marra: `mp.race` metr oralig'idagi tasodifiy joy), `mpRaceOn`, `mpRaceTick` (marraga `mp.raceR` m), `mpRaceFin`, natija hammada bir xil tartibda. Tekshirildi (2026-12-24): PeerJS umumiy serveri 0.peerjs.com javob beradi; kutubxonadagi TURN manzillari (eu-0/us-0.turn.peerjs.com) DNS da topilmadi, ya'ni qattiq yopiq tarmoqlarda ulanish uchun o'z TURN serveri kerak (`mp.server.config.iceServers`). index.html GitHub'ga yuklashda 4,72 MB chegaraga yaqin (JSON holida 4,58 MB): katta qo'shimchalar uchun ma'lumotni alohida faylga chiqarish kerak bo'ladi.
  - 9.43 (`tools/m11/mp3.js`, patch `tools/m11/m11c_patch.py`, protokol `mp.v` 3, prefiks `tdrv3-`): umumiy shahar. Mezbon `mpTrafficHost()` da mashinalar sonini 16 + `mp.perGuest` × mehmon (eng ko'pi `mp.maxCars`) qiladi, `tr` xabarida (sekundiga 5 marta) hammasining joyini, `bs` xabarida (sekundiga 1 marta) avtobuslar holatini uzatadi; `rtSpawnOne(o,minD,at)` va `mpSpawnAt()` mashinani eng kam mashinali o'yinchi atrofida paydo qiladi, `mpFar` hamma o'yinchidan uzoqlashgan mashinani qayta joylaydi, `mpYield` boshqa o'yinchilarga yo'l beradi. Mehmon: `mpNetTraffic(dt)` `rtStep` boshida mahalliy hisobni o'tkazib yuboradi va `traffic` ni mezbon ma'lumoti bilan silliq yangilaydi; `mp.trWait` soniya ma'lumot kelmasa o'z mashinalariga qaytadi. NPC odamlar: `npcStep` endi tasodifsiz, `townT` dan hisoblanadi (`npcHash`, `npcPoint`, davr `life.talk.cycle`), shuning uchun hammada bir xil. Poyga marrasi `rtSidewalk` orqali yo'l ustida, joylardan `mp.raceClear` (30 m) narida.
  - 9.44 (`tools/m11/mp4.js`, patch `tools/m11/m11d_patch.py`, protokol `mp.v` 4, prefiks `tdrv4-`): kechikish `pg`/`po` xabarlari bilan o'lchanadi (`MP.rtt`, har `mp.pingEvery` s), `mpLead(t)` = xabar yoshi + rtt/2 (eng ko'pi `mp.leadMax`), mehmon mashinalar va do'st mashinasini shu vaqtga oldinga hisoblaydi; `mpBlocks(o)` mezbon mashinasini mehmon mashinasi oldida to'xtatadi; yo'l chetidagi yo'lovchilar umumiy: har o'yinchi o'zinikini `fa` bilan e'lon qiladi (`fid`, har `mp.fareEvery` s takror), taklif qilingan yo'lovchi ketsa `fx` hammada o'chiradi (`MPF.gone`), ilova buyurtmalari (`f.app`) shaxsiy qoladi; bekat kutuvchilari soni `bw` xabarida, mehmonda `busWaiters` o'chadi; `mpWalkerNear` odamni har qanday o'yinchi yonida to'xtatadi. Foydalanuvchi qarori (2026-12-24): TURN server ochilmaydi, Wi-Fi yetarli.
  - 9.45 (`tools/m11/mp5.js`, patch `tools/m12/m12a_patch.py`, protokol `mp.v` 5, prefiks `tdrv5-`): yo'lovchini band qilish (`fc` xabari, `mpFareClaim`, `f.busy`, bir vaqtda to'xtaganda kichik ID li oladi); mezbon chiqsa `mpMigrate(ids)` – eng kichik ID li yangi mezbon, qolganlar unga qayta ulanadi (`mp.migrate` urinish); `mpLook(st,k)` bekat kutuvchilarining ko'rinishini bekat va o'rin bo'yicha hisoblaydi; piyoda do'stning to'xtab turgan mashinasiga ham urilish hisoblanadi.
  - Chizish: `mpCars()` (shahar mashinalari bilan birga), `mpFrame(o)` (yashil belgi, piyoda do'st). Telefon → Onlayn (`mpSheet`). Kamchilik: kechikish haqiqiy internetda o'lchanmagan; ikki o'yinchi bir yo'lovchiga bir vaqtda to'xtasa ikkalasi ham olishi mumkin; ilova buyurtmalari shaxsiy; Bluetooth yo'q (WebView'da Web Bluetooth ishlamaydi, native kod kerak); mezbonda ob-havo sozlamasi o'chiq bo'lsa tuman uzatilmaydi. Patch: `tools/m11/m11a_patch.py`.
- Hayot (9.38, M10): ISHLAYDI (headless, `tests/headless/life.js` 37 tekshiruv; telefonda emas). Manba: `tools/m10/life.js`, sozlamalar va matnlar `data/game.json` → `life`, joylar `tools/osm/life_pois.json` (OpenStreetMap). Holat `td-life` kalitida.
  - NPC dialoglari: `LF.npc` (har `RT.pois` joyi va uy yonida bir kishi, 88 ta), `npcNear()`, `talkSheet(n,view,arg)`: salom, yaqin joyni so'rash (`lifeFind(t)` → `nav`), ob-havo (`wxText()`), rolga xos ma'lumot (`talkInfo`: yoqilg'i, servis, ovqat narxi, ehtiyojlar). Odamlar joyida turadi, ovoz yo'q.
  - Sport zali: `gymTrain()` (narx, vaqt, forma +, kuch va ovqat −). Futbol: `ballStart()`, `ballKick(0|1|2)` (5 penalti, darvozabon tasodifiy, 4 gol – yutuq, ulush qaytadi; `lifeRnd` testda almashtiriladi). Ichki zal yo'q, eshik oldida oyna.
  - Forma `life.fit` (0..1): `lifeRun()` yugurish tezligini 15% gacha oshiradi, `lifeRestK()` charchashni 25% gacha sekinlatadi, `lifeDay()` (EventBus `bank-day`) har kuni 2% kamaytiradi.
  - Uy hayvonlari: `petBuy(k)` (uy kerak, bitta hayvon), `petFood()`, `petVax()`, `petPat()` (kuniga 1 marta), `petOut(on)` (emlangan it sayrga chiqadi, `lifeTick` 300 m dan keyin forma va mehr beradi). 3 kun och qolsa olib qo'yiladi. Xarita ichida veterinar klinikasi yo'q (OSM dagi ikkitasi tashqarida), emlash zoodo'konda.
  - 9.39 (`tools/m10/life2.js`, patch `tools/m10/m10c_patch.py`): zal ichki ko'rinishi kafe zali mexanizmida (`CFIN={n,gym:1}`, `gyHall()`, `gymEnter(p)`, `gymActs()`; chiqish `c-out`); penalti ko'rinishi `ballShoot(i,p)` → `LF.shot`, `ballDraw` (mantiq `ballKick` da qoladi); odamlar `npcStep(n,dt)` bilan joyi atrofida `life.talk.roam` metr ichida yuradi, `talkVoice(n)` qisqa ovoz; yetib bo'lmaydigan joyga `life.far` (45 m) ichidan kirish nuqtasi topiladi (`moved:1`). Shamol `wxWind` (m/s, `weather.wind`, zarralar va yomg'ir og'adi, faqat ko'rinish va matn), namlik `wxWet`, ko'lmaklar `puddleScan/puddleTick/puddleDraw` (`weather.puddle`: tez o'tilsa tezlik ×0,96, kir +2%).
  - 9.40 (`tools/m10/m10d_patch.py`): `windTick(dt)` shamol tez ketayotgan mashinani yon tomonga suradi (`weather.windPush`: tezlik chegarasi, koeffitsient); `talkSpeak(t)` qurilmada o'zbekcha Web Speech ovozi bo'lsa matnni o'qiydi, bo'lmasa `talkVoice` tovushlari qoladi (Android WebView'da odatda yo'q). Veterinar klinikasi qo'shilmadi: eng yaqini (Zoo Doktor) x 165 m, y 2 937 m da, xarita va yo'llardan tashqarida.
  - Telefon → Hayotim (`lifeSheet`). Narxlar: maydon ulushi 16 000 va ozuqa 49 900 e'lonlar bo'yicha (docs/PRICES.md); zal 100 000 va emlash 150 000 manbalar bo'yicha; mushuk 300 000 va it 800 000 OLX e'lonlari oralig'ida. Patch: `tools/m10/m10b_patch.py`.
- Daromad tezligi (9.31): Sozlama → Real / ×3 / ×10, boshlang'ich ×3 (`prices.pace`). Faqat taksi, kuryer va VIP haqiga ta'sir qiladi; narxlar real qoladi.
- Eski saqlash: 9.31 birinchi ochilganda pul 500 000 dan kam bo'lsa, bir marta shu summagacha to'ldiriladi (`td-eco`).
- Iqtisodiyot: Real tezlikda bir buyurtma ~20–48 ming, ×3 da ~60–140 ming. ×3 da Matiz (~28 mln) taxminan 10–14 o'yin kunida yig'iladi.
- Binolar (9.28): ISHLAYDI (headless, `tests/headless/osm.js` 12 tekshiruv; telefonda emas). Xarita hududi (41.3029–41.3212 sh.k., 69.2684–69.2916 sh.u., 1,94 x 2,03 km) dagi OpenStreetMap binolarining hammasi: 242 eski + 415 yangi = 657 ta, yana 220 ta to'ldiruvchi (infill) va NBU minorasi. 188 ta nomli joy (yaqinlashganda nomi chiqadi). Manba: `tools/osm/toshkent_osm.json` (ODbL, Overpass API, 2026-12-23), skript `tools/osm/build_buildings.py`. 3 ta bino o'yin yo'li ustiga chiqqani uchun tashlab ketilgan. OSM da belgilanmagan binolar o'yinda ham yo'q. Google Maps ma'lumoti ishlatilmagan (ko'chirib olish mumkin emas va ruxsat etilmaydi).
- Ko'rinadigan uchburchaklar (kompyuter, 5 nuqta): 26–51 ming, boshlanish nuqtasida 80–92 ming (9.27 da 79 ming). Yangi OSM binolarida 2-qavatdan yuqori derazalar bitta tasma. Telefonda o'lchanmagan.
- Joy nomi xabarlari (📍) orasida kamida 15 soniya tanaffus bor.
- Aktivlar manbasi: `docs/ASSETS.md`.
- Metro (9.26): ISHLAYDI (headless sinalgan, 28 tekshiruv; telefonda emas). Ko'chadagi pavilyonda "Metroga tushish" → yerosti vestibyul (kassa, 3 ta turniket) → chipta turniket oldida Economy orqali (1 700, pul yetmasa o'tkazmaydi, ikki marta yechilmaydi) → platforma (ustunlar, o'rindiqlar, bekat nomi) → jadval bo'yicha keladigan 3 vagonli poyezd, eshiklar ochiladi → "Poyezdga chiqish" → vagon ichidan tunnel ko'rinishi → manzil bekati platformasi → zina orqali "Ko'chaga chiqish". Yo'lovchi NPC'lar platformada kutadi, poyezdga chiqadi va tushib chiqishga yuradi.
- Metro kodi: `tools/m8/metro_inside.js`, `metro_sheet.js` (o'yinga `tools/m8/m8_patch.py` joylagan). Ichki zal xaritadan tashqarida (`MI.ox`, `MI.oy` = -600) quriladi, o'yinchi u yerga ko'chiriladi; `METIN` = bekat ichida. Sozlamalar `data/game.json` → `metro` (fare, headway, dwell, paxMin, paxMax, paxEvery).
- Metro kamchiliklari: bitta umumiy zal dizayni (bekatlar faqat nomi bilan farq qiladi); eskalator yo'q (zina); NPC'lar o'yinchi va bir-biri bilan to'qnashmaydi; poyezd ovozi yo'q; yer ostida telefondagi Taksi/Avtobus ilovalari ko'cha holatini ko'rsatadi; o'yin yopilsa bekat ichidagi holat saqlanmaydi (chipta yo'qoladi).