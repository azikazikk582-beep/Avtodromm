# Narxlar manbasi (9.32, 2026-yil dekabr)

Barcha narxlar `data/game.json` → `prices`, `market`, `bus`, `metro`, `bank` da. O'zgartirish: faylni tahrirlang, so'ng `python3 tools/inline_data.py`.

Vaqt o'lchovi: o'yin soati haqiqiydan 20 marta tez (1 o'yin kuni = 72 daqiqa). Shuning uchun taksi tarifi va yoqilg'i sarfida o'yindagi 1 km haqiqiy 20 km deb olinadi (`prices.taxi.scale`). Bank foizi yillik stavka / 365, bir o'yin kuni = bir kun.

## Tekshirilgan (manba bilan)

| Band | Qiymat | Manba |
|---|---|---|
| Chevrolet Cobalt (yangi, Style MCM) | 156 100 000 so'm | zamin.uz, 2026-12-05, UzAuto Motors narxlari (Cobalt 146,5–165,2 mln) |
| Matiz (ikkilamchi bozor medianasi) | ≈ 31 mln so'm | a-bozor.uz, 2026-12 (612 e'lon, mediana 2 550 $) |
| AI-92, Toshkent shahri | 14 126 so'm/l → 14 100 | narxtop.uz, 2026-12-16 (Statistika qo'mitasi ma'lumoti) |
| Metan, Toshkent shahri | 5 710 so'm/m³ → 5 700 | narxtop.uz, 2026-12-16 |
| Metro va avtobus (elektron to'lov) | 2 500 so'm | gov.uz (Transport vazirligi), 2026-10-01 dan |
| Taksi (Yandex Go, Start) | eng kami 4 600; 1 050 so'm/km + 500 so'm/daq | voyage.uz, 2026-10-20; taxi.yandex.uz |
| BHM | 440 000 so'm | kun.uz, gazeta.uz, 2026-09-01 dan |
| Tezlikni 20 km/soatgacha oshirish | 1 BHM = 440 000 | kun.uz, 2026-09-07 |
| Qizil chiroq | 2 BHM = 880 000 | avtoelon.uz, osonprava.uz (oyina.uz 1 320 000 deb yozgan — manbalar farq qiladi) |
| Kvartira, Toshkent o'rtachasi | 16,5 mln so'm/m² (60 m² = 990 mln) | spot.uz, 2026-07-04 |
| Hovli, 1 sotix yer | 916,9 mln so'm (4 sotix = 3,67 mlrd) | spot.uz, 2026-07-04 |
| Mikroqarz o'rtacha stavkasi | yiliga 27,5% | Markaziy bank, 2026-11-16 |
| Avtokredit o'rtacha stavkasi | yiliga 22% | Markaziy bank / uzdaily.uz, 2026-11-16 |
| Aholi omonatlari o'rtacha stavkasi | yiliga 18,4% | spot.uz, 2026-11-09 (Markaziy bank, sentabr) |
| Mikroqarz chegarasi | o'rtacha oylik daromadning 8 baravarigacha; o'yinda 12 mln × 8 = 96 mln | spot.uz va kursiv.media, 2025-12-22 (2026-01-21 dan kuchda); Toshkentda o'rtacha oylik 12,0 mln — kun.uz, 2026-07-20 |
| 2 xonali kvartira ijarasi (mediana) | 650 $ ≈ 7,8 mln so'm/oy → kuniga 260 000 | spot.uz, 2026-12-08 (kvadro^2); top.johny.uz |
| 4+ xonali uy ijarasi (mediana) | 1 000 $ ≈ 12 mln so'm/oy → kuniga 400 000 | spot.uz, 2026-12-08 |
| Elektromobil tezkor zaryadi | 2 200–2 850 so'm/kVt·soat → 2 500 | kun.uz, 2026-10-23 |
| Shinalar to'plami R14 | 1,4–2,8 mln so'm → 2,1 mln | autoexpo.uz, 2026-09 |
| Osh, 1 porsiya (Toshkent shahri) | 30 200 so'm → 30 000 | uz24.uz (Statistika agentligi, mart) |
| Kafeda o'rtacha chek | 50 000–60 000 so'm → 60 000 | 2gis.uz, kafe kartochkalari |
| Ustada yuvish (sedan) | 60 000–78 000 so'm → 60 000 (faqat kuzov 40 000–50 000) | afisha.uz, 2024-01-26 (AVTOritet, Karcher narxlari); bildrlist.com "dan 53 333" |
| Moy almashtirish | moy 4 l 5W-30: 340 000–700 000 (Uzum Market, 2026-12) + ish 150 000 dan → 650 000 | uzum.uz do'konlari (Stanley, Micking, Castrol, ACDelco); auto.ustabor.uz, OLX e'loni 150 000 |
| Disklar to'plami R15 (Cobalt) | 1,93–2,90 mln so'm → 2,3 mln | OLX.uz e'lonlari, 2026-11 va 2026-12 (Largo, Midnight, Lux) |
| Old oynalarni qoraytirish ruxsatnomasi | 8 BHM = 3 520 000 so'm (yillik; orqa oynalar bepul) | kursiv.media, 2026-04-15; daryo.uz; spot.uz, 2025-08-07 |
| Bagaj spoyleri | 484 000–1 210 000 so'm → 1,2 mln | prom.uz e'lonlari (boshqa modellar uchun; Cobalt uchun e'lon topilmadi) |
| Sport tormozlari | teshikli disk 605 000 × 2 + old kolodka 149 000–300 000 → 1,4 mln | OLX.uz (disk), uzum.uz Heinner (kolodka); to'plam narxi qismlardan yig'ilgan |
| Pasaytirilgan prujinalar | 2 399 160 so'm → 2,4 mln | OLX.uz, bitta e'lon (H&R, Spark uchun) |
| Kiyim | ko'ylak 99 000–139 000 → 120 000; kepka 34 000–45 000 → 40 000; ko'zoynak 40 000–67 500 → 60 000; soat 48 000–195 000 → 150 000 | uzum.uz do'konlari, 2026-12 |
| Mehmonxona, 1 kishilik xona | 250 000–350 000 so'm → 300 000 | OLX.uz e'lonlari, 2026-06 va 2026-07 |
| Nonvoyxona (tayyor kichik biznes) | 59,5–66,6 mln so'm → 65 mln | OLX.uz "tayyor biznes" e'lonlari (kafe, do'kon), 2026-07 va 2026-09; aynan nonvoyxona e'loni topilmadi |
| Dorixona (tayyor biznes) | 109,8; 141,0; 142,8 mln so'm → 140 mln | OLX.uz e'lonlari, 2026-09 – 2026-12 |
| Villa | 10 sotix × 916,9 mln = 9,17 mlrd | spot.uz, 2026-07-04 (hovli bozoridagi 1 sotix narxi) |
| Villa ijarasi | 1 300 $ ≈ 15,7 mln so'm/oy → kuniga 520 000 | spot.uz, 2026-11-09 (Mirobod, 4+ xonali, eng yuqori mediana) |
| Uy ovqati | 1 kg palov masallig'i Toshkentda 133 782 so'm; 8 porsiya deb olinsa ≈ 17 000 | daryo.uz, 2026-12-08 (Statistika qo'mitasi); porsiya soni taxmin |
| Non (500 g) | 7 900 so'm; non va choy 10 000 | daryo.uz, 2026-05-30 |
| Restoranda 3 xil taom | ikki kishiga o'rtacha 400 000 → bir kishiga 200 000; arzon restoranda tushlik 70 000 | daryo.uz, 2026-05-30 |
| Tez yordam (103) | chaqiruv bepul; shoshilinch yordam davlat xizmati | gov.uz (advice, "Shoshilinch tibbiy yordam ko'rsatish davlat xizmati"); advice.uz bo'limi "Shoshilinch tibbiy yordam (bepul)"; qonunning 30-moddasi matnini o'qib bo'lmadi |

## Tekshirilmagan (taxminiy, e'lon yoki manba topilmadi)


- Garov ulushi (75%) va kredit muddatlari (365 va 1 095 kun).
- Yoqilg'i sarfi: benzin 7,5 l/100 km, metan 8,5 m³/100 km, elektr 15 kVt·soat/100 km.
- To'liq bo'yash (2–7,5 mln): Toshkent bo'yicha aniq narxli e'lon topilmadi (ustabor.uz da faqat "50 000–100 000 so'mdan", jilolash 750 000 so'mdan).
- Tuning: glushitel (2,75 mln), neon (3,5 mln), dvigatel (7,5 mln).
- Servis: ta'mir 1% uchun 60 000, teshilgan shina 40 000 (vulkanizatsiya e'lonlarida narx yozilmagan).
- Supermarket (1,5 mlrd), taksi parki.
- Taksi koeffitsiyentlari: kuryer 1,3; VIP 2,5; shaharda 1 km ga 2 daqiqa.
- Yetkazib berish ustamasi (30%).
- Uyni ijaraga berishda egasiga 90%, sotishda narxning 95% i.
- E'lon narxlari so'rov narxi, kelishilgan narx emas. Bir-ikki e'longa tayangan bandlar jadvalda aytilgan.

## Daromad tezligi

Narxlar real qoladi, lekin Sozlama → "Daromad tezligi" taksi haqini ko'paytiradi: Real (×1), ×3 (boshlang'ich), ×10. `prices.pace`, `prices.paceDefault`.

Mukofotlar (kunlik vazifa, yutuq, diqqatga sazovor joy) o'yin mukofoti, real narx emas — o'zgartirilmagan.

## M10: futbol va ozuqa (9.39)

| Narsa | O'yinda | Manba |
|---|---|---|
| Mini-futbol maydoni, 1 o'yinchi ulushi | 16 000 | OLX.uz e'lonlari: Toshkentda maydon 110 000–210 000 so'm/soat; o'rtacha 160 000, 10 o'yinchiga bo'lingan. “Yutqazgan jamoa to'laydi” odati: afisha.uz |
| Hayvon ozuqasi, 900 g (14 kun) | 49 900 | Uzum Market: Club 4 Paws quruq ozuqa 900 g – 49 900 so'm; 14 kun – mushuk uchun taxmin |
| Sport zali, bir martalik mashg'ulot | 100 000 | uznews.uz “9 лучших фитнес-центров Ташкента”: bir martalik mashg'ulot 100 000 so'm; premium klubda (Proform Dinamo sayti) 200 000 |
| Emlash (veterinar chaqiruvi bilan) | 150 000 | vetclinics.uz: Liga Vet itga kompleks emlash 100 000 dan (boshqa klinikalarda 85 000–250 000); starvet.uz: veterinar chaqiruvi 50 000 |
| Mushuk | 300 000 | OLX.uz: oddiy mushukchalar bepuldan 600 000 gacha, zotdorlari 1,4–3,3 mln. O'yindagi narx oddiy mushuk oralig'ida |
| It | 800 000 | OLX.uz: kuchukchalar 500 000 dan, alabay 900 000–1 350 000. O'yindagi narx shu oraliqda |
