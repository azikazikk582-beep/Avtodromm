# Narxlar manbasi (9.30, 2026-yil dekabr)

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

## Tekshirilmagan (taxminiy, manba topilmadi)

- Omonat stavkasi (yiliga 20%), mikroqarz chegarasi (100 mln), garov ulushi (75%), muddatlar (365 va 1 095 kun).
- Elektr zaryad narxi (3 500 so'm/kVt·soat).
- Yoqilg'i sarfi: benzin 7,5 l/100 km, metan 8,5 m³/100 km, elektr 15 kVt·soat/100 km.
- Bo'yoq, tuning, servis (moy 350 ming, shinalar 2,4 mln, yuvish 50 ming, ta'mir 1% uchun 60 ming).
- Villa (9 mlrd), ijara (kvartira kuniga 160 ming — narxning yiliga 6% idan hisoblangan), do'konlar (150 mln, 400 mln, 1,5 mlrd), taksi parki, kiyim.
- Taksi koeffitsiyentlari: kuryer 1,3; VIP 2,5; shaharda 1 km ga 2 daqiqa.

Mukofotlar (kunlik vazifa, yutuq, diqqatga sazovor joy) o'yin mukofoti, real narx emas — o'zgartirilmagan.
