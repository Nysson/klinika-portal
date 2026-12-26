# Klinika bemor portali: reja

Manba: `Patient-Portal.html`, 18 slaydli taqdimot. HIPAA va SOC 2 rejaga kirmagan.

Siz tanlagan shartlar: avval demo, keyin to'liq tizim. Bozor O'zbekiston. Uchta rol: bemor, shifokor, admin. Telefonda moslashuvchan sayt, alohida ilova yo'q.

## 1. Loyiha nima haqida

Bemor klinikaga telefon qilmasdan ishini bitadigan shaxsiy kabinet. U shifokorga yoziladi, tahlilini ko'radi, retseptini uzaytiradi, shifokorga yozadi, hisobini to'laydi va qabul anketasini uyda to'ldiradi. Klinika esa eslatmalarni SMS orqali avtomatik yuboradi.

Taqdimotdagi asosiy fikr: bemor bilan aloqa qabuldan qabulgacha uzilib qolmasin. Qabuldan oldin eslatma va anketa, qabul paytida video va xabar, qabuldan keyin tahlil va to'lov bitta joyda turadi.

## 2. Slaydlar bo'yicha

| Slayd | Mazmuni | Loyihada nima bo'ladi |
|---|---|---|
| 1. Muqova | Bemor va klinika orasidagi raqamli ko'prik | Ochiq sahifaning bosh qismi |
| 2. Portal nima | Bemor, shifokor va klinikaga foydasi | Ochiq sahifada 3 ta karta |
| 3. Muammo | Telefon navbati, qog'oz tahlil, kech to'lov. Portalli va portalsiz holat | Ochiq sahifada "VS" solishtiruvi |
| 4. Munosabat | Qabuldan oldin, qabul paytida, qabuldan keyin | Ochiq sahifada 3 qadam. Bildirishnomalar ham shu tartibda ishlaydi |
| 5. SMS | Tahlil tayyor, qabul tasdig'i, retsept holati, to'lov eslatmasi | SMS moduli va shablonlar |
| 6. Qabullar | Oy/hafta/kun kalendari, 6 qadamli yozilish, ko'chirish, bekor qilish | `/appointments`, `/appointments/book` |
| 7. Xabarlar | Shifokor bilan yozishma, rasm va PDF, o'qilmagan belgisi, qidiruv | `/messages` |
| 8. Tibbiy tarix | Tashriflar chizig'i, tashxis, davolash, izoh, PDF, filtr | `/records` |
| 9. Tahlillar | Me'yor, holat rangi, 4 ta grafik, shifokor izohi, PDF | `/labs` |
| 10. Retseptlar | Doza, muddat, qayta yozdirish, dorixona, eslatma | `/prescriptions` |
| 11. To'lov va sug'urta | Qarz, hisob-fakturalar, kvitansiya, saqlangan karta, polis | `/billing`, `/insurance` |
| 12. Check-in va video | 8 bo'limli anketa, imzo, kutish xonasi, kamera va mikrofon sinovi | `/check-in`, `/video` |
| 13. Interfeys | Dashboard, shifokorlar, oila a'zolari | `/dashboard`, `/doctors`, `/family` |
| 14. HIPAA, SOC 2 | | Olinmadi |
| 15. Klinikaga foydasi | Kam xarajat, kam kelmay qolish, tez to'lov, tayyor shifokor, brend | Ochiq sahifa va admin statistikasi. 6-karta compliance haqida, u olinmadi |
| 16. Bemorga foydasi | Istalgan payt yozilish, SMS, to'liq tarix, tushunarli hisob | Ochiq sahifada 6 ta karta |
| 17. Imkoniyatlar xaritasi | 12 modul, SMS va AI yordamchi | Modul ro'yxati shundan olindi |
| 18. Yakun | Taklif | Ochiq sahifaning oxirgi qismi |

## 3. Taqdimotda topilgan kamchiliklar

Loyihada bularni takrorlamaymiz:

- Hujjatlar, bildirishnomalar, sozlamalar, AI yordamchi va kirish sahifasining skrinshoti yo'q. Ularni shu uslubda o'zimiz chizamiz.
- Shifokor va admin ekranlari umuman yo'q. Ularsiz tahlilni kiritadigan, xabarga javob beradigan odam ham bo'lmaydi.
- Stomatologiya bo'limi bor, lekin stomatolog yo'q.
- 30-iyul bir joyda payshanba, boshqa joyda seshanba deb yozilgan (2026-yilda payshanba).
- Bitta shifokor rasmi ochilmagan. Bizda rasm yo'q bo'lsa, ism bosh harflari chiqadi.
- Tibbiy tarixdagi ikkala filtr ham "All" deb turadi, nimaning filtri ekani bilinmaydi.
- AI tugmasi tahlil holatining ustiga tushib qolgan.
- Sarlavha shriftlarida (Instrument Serif, Bebas Neue) kirill harflari yo'q. Rus tili uchun almashtirdik.

## 4. O'zbekistonga moslash

| Taqdimotda | Bizda |
|---|---|
| Ingliz tili | O'zbek (asosiy), rus, ingliz |
| Dollar | So'm |
| Visa, Mastercard | Uzcard, Humo, Click va Payme orqali |
| 12 soatlik vaqt, hafta yakshanbadan | 24 soat, hafta dushanbadan, KK.OO.YYYY |
| lbs, mg/dL | kg, mmol/L |
| PPO, deductible, copay | Polis raqami, qoplash limiti, qolgan limit, bemor ulushi |
| SMSga "C" yoki "R" deb javob yozish | SMSdagi qisqa havola orqali tasdiqlash yoki ko'chirish |
| Emergency | Shoshilinch: 103 |
| Refill, Renew | Qayta yozdirish, muddatini uzaytirish |

## 5. Rollar

| | Bemor | Shifokor | Admin |
|---|---|---|---|
| Qabul | Yoziladi, ko'chiradi, bekor qiladi | O'z jadvalini ko'radi, qabulni yakunlaydi | Hammasini boshqaradi |
| Tahlil | Ko'radi, yuklab oladi | Kiritadi, izoh yozadi, bemorga ochadi | Kiritadi |
| Retsept | So'rov yuboradi | Yozadi, so'rovni tasdiqlaydi | |
| Xabar | Yozadi | Javob beradi | Yordam so'rovlariga javob beradi |
| To'lov | To'laydi | | Hisob yaratadi, holatini kuzatadi |
| Boshqa | Oila, hujjat, sozlama | Ish soatlari | Shifokorlar, bo'limlar, narxlar, SMS shablonlari, statistika |

## 6. Texnologiya

- Next.js (App Router), TypeScript, Tailwind CSS, o'z komponentlarimiz, lucide ikonlari, Recharts.
- Ma'lumotlar bitta qatlamdan o'tadi. Demoda u brauzer xotirasidan, keyin haqiqiy APIdan oladi. Shuning uchun ikkinchi bosqichda sahifalarni qayta yozish shart emas.
- 2-bosqich: PostgreSQL, Prisma, telefon raqami va SMS kod bilan kirish, S3-mos fayl ombori, LiveKit (video), Claude API (AI yordamchi), Docker.

## 7. Bosqichlar

Har qator `PROMPTLAR.md` dagi bitta promptga teng.

**1-bosqich, demo**

| № | Ish | Natija |
|---|---|---|
| 1 | Loyiha, dizayn tizimi, menyu | Bo'sh sahifalar, lekin ko'rinishi tayyor |
| 2 | Ma'lumot qatlami, demo kirish | Uchta rol bilan kirsa bo'ladi |
| 3 | Dashboard | Bosh sahifa |
| 4 | Shifokorlar, qabullar, yozilish | Yozilish oxirigacha ishlaydi |
| 5 | Xabarlar, bildirishnomalar | Bemor va shifokor yozishadi |
| 6 | Tibbiy tarix, tahlil, retsept | |
| 7 | To'lov, sug'urta | Sinov to'lovi |
| 8 | Check-in, video, oila | |
| 9 | Hujjatlar, sozlamalar, qidiruv, AI yordamchi | Bemor qismi tugaydi |
| 10 | Shifokor paneli | |
| 11 | Admin paneli | |
| 12 | Ochiq sahifa, umumiy tekshiruv | Demo ko'rsatishga tayyor |

**2-bosqich, to'liq tizim**

| № | Ish | Sizdan kerak |
|---|---|---|
| 13 | Baza, kirish, ruxsatlar | Server |
| 14 | Demo ma'lumotdan APIga o'tish, fayllar | |
| 15 | SMS va avtomatik eslatmalar | SMS xizmati bilan shartnoma (masalan, Eskiz) |
| 16 | To'lov | Click va Payme bilan shartnoma |
| 17 | Video va AI yordamchi | LiveKit serveri, Claude API kaliti |
| 18 | Serverga joylash, zaxira nusxa, yakuniy test | Domen |

## 8. Oldindan hal qilinadigan ishlar

1. **Server qayerda turadi.** O'zbekiston qonuni fuqarolarning shaxsiy ma'lumotini mamlakat ichidagi serverda saqlashni talab qiladi. HIPAAga aloqasi yo'q, bu mahalliy talab. Haqiqiy bemorlar kiritilishidan oldin yurist bilan aniqlashtiring. Stack shu sabab istalgan serverga o'rnatiladigan qilib tanlandi.
2. **SMS, Click, Payme shartnomalari** yuridik shaxs nomidan tuziladi va vaqt oladi. Demo tayyorlanayotgan paytda boshlagan ma'qul.
3. **Klinika ma'lumotlari:** nomi, logotipi, bo'limlari, shifokorlari, narxlari, ish vaqti. Demoda o'ylab topilgan ma'lumot turadi.
4. **Demoga haqiqiy bemor ma'lumoti kiritilmaydi.** U brauzerda himoyasiz saqlanadi.

Hozircha rejada yo'q: iOS/Android ilovasi, push, Telegram bot, klinikaning mavjud tizimi bilan ulanish.
