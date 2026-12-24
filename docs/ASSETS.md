# Aktivlar manbasi

O'yin faqat shaxsiy foydalanish uchun. Ommaga chiqarilsa, quyidagi bandlar qayta ko'rib chiqilishi kerak.

| Aktiv | Manba | Litsenziya | Izoh |
|---|---|---|---|
| Yo'llar, bino izlari, joy nomlari | OpenStreetMap contributors, Overpass API orqali (2026-12-23) | ODbL 1.0 | `tools/osm/toshkent_osm.json`; o'yinda "OpenStreetMap" deb ko'rsatilgan. Ommaga chiqarilsa atributsiya ekranda bo'lishi shart |
| NBU minorasi 3D modeli | Foydalanuvchi bergan arxiv `nbu-uzbekistan-tashkent.zip` (`NBU_COMPLEX+ALL+BUILDING_W.glb`, Blender glTF eksporti; ichida Google Earth yer bo'lagi bor) | Arxivda muallif va litsenziya ko'rsatilmagan | Faqat asosiy minora olingan, tekstura o'rniga rang, 1 221 uchburchak (o‘yinda tasmalar bilan ko‘proq) (`tools/m9/nbu_convert.py`). Fasaddagi oyna tasmalari qo'shimcha chizilgan. Ommaga chiqarishdan oldin muallif va litsenziya aniqlanishi yoki model almashtirilishi kerak |
| "NBU", "O'zbekiston Milliy banki" nomi | Haqiqiy tashkilot nomi | Tovar belgisi | Shaxsiy o'yinda joy nomi sifatida. Ommaga chiqarilsa olib tashlanadi yoki o'zgartiriladi |
| Kobalt, Matiz modellari, ochilish rasmi, boshqa brend nomlari | Oldingi versiyalardan | Aniqlanmagan | Faqat shaxsiy foydalanish; ommaga chiqarishdan oldin ko'rib chiqiladi |
| Kafe va restoran nomlari va joylari (112 ta) | OpenStreetMap contributors (amenity = cafe, restaurant, fast_food), 2026-12-23 | ODbL 1.0 | `data/game.json` → `cafe.list`. Haqiqiy muassasa nomlari: shaxsiy foydalanish uchun; ommaga chiqarilsa ko'rib chiqilsin |
| G'arbiy hudud yo'llari va binolari (3 946 yo'l, 7 978 bino) | OpenStreetMap contributors, Overpass API orqali (2026-12-23) | ODbL 1.0 | `tools/osm/west_osm.json` → `tools/osm/build_west.py`. Foydalanuvchi yuborgan `export.geojson` (overpass-turbo) hududi to'liq ichida; ma'lumot qayta olingan |
| Sport zallari, futbol maydonlari, zoodo'konlar (15 zal, 43 maydon, 8 zoodo'kon) | OpenStreetMap contributors, Overpass API orqali (2026-12-24) | ODbL 1.0 | `tools/osm/life_pois.json` → `tools/m10/m10b_patch.py` → `data/game.json` → `life`. Joy nomlari haqiqiy (faqat shaxsiy foydalanish) |
| PeerJS 1.5.5 (WebRTC ulanish kutubxonasi) | npm `peerjs`, https://github.com/peers/peerjs | MIT | `tools/m11/peerjs.min.js` → index.html ichida. Tanishtirish uchun PeerJS umumiy serveri (0.peerjs.com) ishlatiladi |
