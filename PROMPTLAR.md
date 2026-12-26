# Promptlar

> **Holat:** 1-12 promptlar bajarilgan, demo tayyor. Ular tarix uchun qoldirildi, qayta yuborish shart emas. Ishlatilgan texnologiya `CLAUDE.md` da yozilgan, `/ui-kit` sahifasi qilinmagan. Keyingisi: 13-prompt (server va baza).

## Qanday ishlatiladi

1. Yangi bo'sh GitHub repo oching. Maktab sayti reposiga qo'shmang, bu alohida loyiha.
2. `CLAUDE.md`, `REJA.md`, `PROMPTLAR.md` va `dizayn/` papkasini repo ildiziga yuklang. Claude Code `CLAUDE.md` ni har safar o'zi o'qiydi, shuning uchun rang va qoidalarni qayta yozish shart emas.
3. Promptlarni tartib bilan, bittadan yuboring. Natijani ko'rib, yoqsa keyingisiga o'ting.
4. Bir narsa yoqmasa, oddiy qilib yozing: "Dashboarddagi kartalar 09-billing.png dagidan kattaroq chiqibdi, to'g'rila".

---

# 1-bosqich: demo

## Prompt 1. Loyiha va dizayn tizimi

```
CLAUDE.md va REJA.md ni o'qi, dizayn/ papkasidagi hamma rasmni och va qara. Noaniq joy bo'lsa avval savol ber.

Keyin loyihani yarat:
- Next.js loyihasi, CLAUDE.md dagi texnologiya va papka tuzilishi bo'yicha
- Ranglar, shriftlar, radius va soyalar Tailwind tokenlari sifatida
- Asosiy komponentlar: Button (primary, outline, soft, ghost, danger), Card, Badge, Input, Select, Switch, Tabs (pill), Stepper (pill), Avatar (bosh harf bilan), Dialog, Sheet, Toast, Skeleton, EmptyState, ErrorState, PageHeader, FileDrop, StatTile
- Sidebar: DAVOLANISH guruhi (Bosh sahifa, Qabullar, Shifokorlar, Tibbiy tarix, Tahlillar, Retseptlar, Xabarlar, To‘lovlar, Sug‘urta, Oila a’zolari, Hujjatlar, Bildirishnomalar), XIZMATLAR guruhi (Video qabul, Raqamli check-in, Sozlamalar), pastda "Yordam kerakmi?" kartasi
- Topbar: qidiruv, shoshilinch, qo'ng'iroqcha, profil
- Telefon uchun pastki menyu
- uz, ru, en tillari va til almashtirgich
- Hamma bemor yo'li uchun sarlavhali sahifa, kontenti keyingi qadamlarda to'ldiriladi
- /ui-kit sahifasida hamma komponent va holatlari

Tayyor: sidebar va topbar 01-dashboard.png bilan bir xil ko'rinadi, uchala tilda matn sig'adi, 390px da gorizontal scroll yo'q.
```

## Prompt 2. Ma'lumot qatlami va demo kirish

```
src/services qatlamini qur. Avval har modul uchun TypeScript turlari va interfeys, keyin demo amalga oshirilishi.

Turlar: User (rol), Patient, FamilyLink, Doctor, Department, DoctorSchedule, Appointment, Conversation, Message, Attachment, VisitRecord, LabReport, LabResult (qiymat, birlik, me'yor min/max, holat), VitalSign, Prescription, PrescriptionRequest, Invoice, Payment, PaymentMethod, InsurancePolicy, CheckIn, Document, Notification, SmsLog, SupportTicket.

- Demo ma'lumotni CLAUDE.md dagi ro'yxat bo'yicha yarat. Oxirgi 6 oylik ko'rsatkichlar bo'lsin. Kamida bitta tahlil "Diqqat" holatida tursin.
- Bo'sh vaqtlar shifokor ish jadvali va band qabullardan hisoblanadi. O'tgan vaqt ko'rsatilmaydi.
- Kirish sahifasi: telefon raqami, keyin 6 xonali kod. Demoda kod 000000, bu sahifada yozilib tursin. Yonida "Bemor", "Shifokor", "Admin" bo'lib kirish tugmalari.
- Har rol faqat o'z yo'llarini ochadi.
- Sozlamada "Demo ma'lumotni tiklash" tugmasi.
- Bo'sh vaqt hisobi, tahlil holati va qarz yig'indisi uchun unit testlar.

Tayyor: uchala rol bilan kirsa bo'ladi, sahifa yangilanganda ma'lumot saqlanadi.
```

## Prompt 3. Dashboard

```
/dashboard ni dizayn/01-dashboard.png bo'yicha chiz. Telefonda 14-mobile.png ga qara.

- Hero: vaqtga qarab salomlashuv, bemor ismi serif shriftda, bir jumla xulosa, karta raqami. O'ngda shisha effektli eng yaqin qabul kartasi.
- 5 ta tez amal: Qabulga yozilish, Shifokorga yozish, Retsept so'rash, Tahlillar, To'lash
- Salomatlik ko'rsatkichlari: bosim, vazn, puls, TVI (BMI). O'tgan oyga nisbatan farqi hisoblab chiqariladi.
- Oxirgi tahlillar, bildirishnomalar, to'lanmagan summa, bugungi dori eslatmasi
- Eng yaqin qabul bo'lmasa, o'rnida yozilish taklifi chiqadi

Xulosa jumlasi va raqamlar servisdan kelsin. Tayyor bo'lgach 1500x980 da skrinshot olib, namuna bilan solishtir.
```

## Prompt 4. Shifokorlar va qabullar

```
/doctors (04-doctors.png), /appointments (02-appointments.png), /appointments/book (03-booking.png) ni qur.

Shifokorlar: karta, reyting, tajriba, tillar, eng yaqin bo'sh vaqt, bo'lim filtri. "Yozilish" bosilsa, wizard shu shifokor tanlangan holda ochiladi.

Qabullar: oy, hafta, kun ko'rinishi. O'ngda kelgusi va o'tgan qabullar. Qabul ustiga bosilsa oyna ochiladi: ko'chirish, bekor qilish (sababi bilan), kalendarga qo'shish (.ics), xulosani PDF qilib yuklash. Video qabul bo'lsa "Kirish" tugmasi.

Yozilish 6 qadam: bo'lim, shifokor, sana, vaqt, sabab, tasdiqlash.
- Vaqt qadamida "Tavsiya etilgan" (eng yaqin 3 ta) va "Bo'sh vaqtlar" alohida
- Klinikada yoki video tanlanadi, narxi ko'rinadi
- Oila a'zosi uchun yozilsa bo'ladi
- Orqaga qaytganda tanlov yo'qolmaydi, tanlanmaguncha "Davom etish" o'chiq turadi
- Tasdiqlashda vaqt band bo'lib qolgan bo'lsa, xabar chiqib vaqt qadamiga qaytadi

Yozilgach bildirishnoma yaratiladi va SMS jurnaliga yozuv tushadi. Yozilish, ko'chirish va bekor qilish uchun Playwright testi yoz.
```

## Prompt 5. Xabarlar va bildirishnomalar

```
/messages ni 08-messages.png bo'yicha, /notifications ni shu uslubda qur.

Xabarlar: suhbatlar ro'yxati, qidiruv, o'qilmagan soni, rasm va PDF biriktirish (10 MB gacha, turi tekshiriladi), yozayotganlik belgisi, o'qildi belgisi, sana ajratgichlari. Demoda shifokor 2-3 soniyada avtomatik javob beradi. Telefonda ro'yxat va suhbat alohida ekran.
Suhbat tepasida: "Shoshilinch holatda 103 ga qo'ng'iroq qiling".

Bildirishnomalar: hammasi, o'qilmagan, tur bo'yicha filtr, hammasini o'qilgan qilish. Bosilsa tegishli sahifaga o'tadi. Topbardagi qo'ng'iroqcha oxirgi 5 tasini ochadi.
Turlari: qabul, tahlil, retsept, to'lov, xabar, check-in.

O'qilmagan soni sidebar, dashboard va telefonda bir xil bo'lsin.
```

## Prompt 6. Tibbiy tarix, tahlillar, retseptlar

```
05-records.png, 06-labs.png, 07-prescriptions.png bo'yicha uchta sahifa qur.

Tibbiy tarix: vaqt chizig'i, ochiladigan kartalar (tashxis, davolash, shifokor izohi, fayllar, PDF). Qidiruv va uchta filtr: shifokor, sana oralig'i, bo'lim. Har filtrning nomi ko'rinib tursin.

Tahlillar: 4 ta grafik (bosim, vazn, glyukoza, xolesterin), davr tanlash (3 oy, 6 oy, 1 yil), ustiga borganda qiymat, me'yor zonasi och fonda. Xolesterinda umumiy, LDL va HDL uchun izoh (legend). Pastda har natija: qiymat, birlik, me'yor shkalasida o'rni, holat (Me'yorda, Diqqat, Me'yordan tashqari), shifokor izohi, PDF. "Hammasini yuklash" ishlasin. Me'yordan tashqari natijada "Shifokorga yozish" tugmasi bo'lsin.

Retseptlar: dori, doza, ko'rsatma, qolgan qayta yozdirish soni, muddat, shifokor, eslatma yoqish (vaqtini tanlash bilan), tugmalar: Qayta yozdirish, Uzaytirish, Dorixona. So'rov yuborilgach tugma o'rnida holati turadi: Kutilmoqda, Tasdiqlandi, Rad etildi. Muddati o'tganlar alohida bo'limda.

PDF ichida o'zbek va rus harflari to'g'ri chiqsin.
```

## Prompt 7. To'lov va sug'urta

```
/billing (09-billing.png) va /insurance (10-insurance.png) ni qur, CLAUDE.md dagi O'zbekiston qoidalari bilan.

To'lov: qarz kartasi, sug'urta to'lagan summa, bemor ulushi, hisob-fakturalar (To'lanmagan, To'langan, Qaytarilgan), to'lov tarixi, kvitansiya PDF, saqlangan kartalar.
"To'lash": hisoblarni tanlash, Click, Payme yoki saqlangan karta, tasdiqlash, natija. Demoda haqiqiy to'lov yo'q, "Sinov to'lovi" deb yozilsin. Muvaffaqiyatli va xato natijani ikkalasini ham ko'rsatsa bo'ladigan qil. To'lovdan keyin qarz hamma joyda yangilanadi.

Sug'urta: asosiy va qo'shimcha polis kartasi, polis raqami, amal qilish muddati, qoplash limiti, qolgan limit, bemor ulushi. Polis rasmini yuklash (old va orqa), "Tekshirish" so'rovi va holati.
```

## Prompt 8. Check-in, video qabul, oila

```
13-checkin.png, 12-video.png, 11-family.png bo'yicha qur.

Check-in, 8 bo'lim: shaxsiy ma'lumot, hujjat yuklash, sug'urta, so'rovnoma, dorilar, allergiya, favqulodda aloqa, rozilik. Muayyan qabulga bog'lanadi. Ma'lum ma'lumot oldindan to'ldirilgan. Har bo'lim avtomatik saqlanadi va keyin davom ettirsa bo'ladi. Oxirida barmoq yoki sichqoncha bilan imzo. Tugagach qabulda "Check-in qilingan" belgisi chiqadi.

Video: kutish xonasi, qabulgacha qolgan vaqt, kamera va mikrofonni tanlash va sinash (jonli ko'rinish, ovoz darajasi). Ruxsat berilmasa nima qilish kerakligi yozilsin. "Kirish" qabuldan 10 daqiqa oldin yoqiladi. Demoda bemorning o'z kamerasi va shifokor o'rnida avatar chiqadi. Mikrofon, kamera va chiqish tugmalari ishlaydi.

Oila: a'zolar orasida almashish, qo'shish, qarindoshlik turi. Almashganda butun portal shu odam ma'lumotini ko'rsatadi va tepada kimning kabineti ochiqligi yozilib turadi.
```

## Prompt 9. Qolgan bemor sahifalari

```
Namunasi yo'q sahifalarni mavjud uslubda qur:

- /documents: papkalar (Anketalar, Tahlillar, Hisoblar, Boshqa), yuklash, ko'rish, yuklab olish, o'chirish
- /settings: profil, til, bildirishnoma sozlamasi (tur bo'yicha SMS va portal alohida), kirgan qurilmalar, demo tiklash
- Topbar qidiruvi: Ctrl+K, qabul, shifokor, tarix, tahlil, hujjat bo'yicha guruhlangan natija
- Shoshilinch oynasi: 103 va klinika raqami, tel: havolalari bilan
- "Yordamga yozish": so'rov formasi, adminga tushadi
- AI yordamchi (o'ng pastdagi tugma): portal bo'ylab yo'l ko'rsatadi, "Tahlilim qayerda?", "Qabulni qanday ko'chiraman?" kabi savollarga javob berib, kerakli sahifa tugmasini chiqaradi. Tashxis qo'ymaydi, dori tavsiya qilmaydi, bunday savolda shifokorga yozish yoki yozilishni taklif qiladi. Demoda javoblar oldindan yozilgan, servis interfeysi 2-bosqichdagi Claude API uchun tayyor bo'lsin.
```

## Prompt 10. Shifokor paneli

```
/doctor panelini shu dizayn tizimida qur. Bemor qismidagi komponentlarni qayta ishlat.

- Bugun: qabullar ro'yxati, check-in holati, javobsiz xabarlar, retsept so'rovlari
- Jadval: hafta ko'rinishi, ish soatlari, dam olish kunlari
- Bemorlarim: qidiruv. Bemor kartasida tarix, tahlil, retsept, check-in anketasi, hujjatlar
- Qabulni o'tkazish: tashxis, davolash, izoh, fayl, retsept yozish, yakunlash. Yakunlansa bemorning tibbiy tarixiga tushadi
- Tahlil: natija kiritish, izoh yozish, "Bemorga ochish". Ochilmaguncha bemor ko'rmaydi
- Retsept so'rovlari: tasdiqlash yoki sababi bilan rad etish
- Xabarlar: tayyor javoblar bilan. Boshqa oynada shifokor kirgan bo'lsa, 5-qadamdagi avtomatik javob o'chadi
- Shifokor faqat o'z bemorlarini ko'radi

Test: shifokor tahlilni ochadi, bemorda natija va bildirishnoma chiqadi, SMS jurnaliga yozuv tushadi.
```

## Prompt 11. Admin paneli

```
/admin panelini qur:

- Statistika: bugungi qabullar, kelmay qolganlar foizi, to'lov tushumi, yig'ilmagan qarz, onlayn yozilish ulushi. Davr tanlash, grafiklar
- Qabullar: jadval, filtr, bemor nomidan yozish, "Kelmadi" deb belgilash
- Bemorlar va shifokorlar: qo'shish, tahrirlash, faolsizlantirish
- Bo'limlar, xizmatlar va narxlar
- Hisob-fakturalar: yaratish, sug'urta ulushi, holati
- Sug'urta tekshiruvi so'rovlari
- SMS: shablonlar uchala tilda, belgilar soni va nechta SMS bo'lishi, yuborilganlar jurnali
- Yordam so'rovlari
- Klinika sozlamalari: nom, logotip, manzil, telefon, ish vaqti

SMS shablonlari: qabul tasdig'i, 24 soat va 2 soat oldin eslatma, tahlil tayyor, retsept holati, to'lov eslatmasi, check-in taklifi. SMSda tashxis, dori nomi va qiymat bo'lmasin.
```

## Prompt 12. Ochiq sahifa va demo tekshiruvi

```
"/" da ochiq sahifa qur. Uslubi taqdimotdagidek: 16, 17, 18-rasmlar (to'q qizil-qora va och bo'limlar, katta sarlavhalar). Mazmuni REJA.md 2-bo'limdagi 1-4, 15-18-slaydlar bo'yicha:

hero va dashboard rasmi, 3 ta foyda kartasi, "Portalsiz / Portal bilan" solishtiruvi, qabuldan oldin/paytida/keyin, imkoniyatlar, klinikaga foydasi, bemorga foydasi, yakuniy chaqiruv. "Demoni ko'rish" tugmasi kirish sahifasiga olib boradi.
O'ylab topilgan raqam, mijoz logotipi va sharh qo'yma. HIPAA va SOC 2 haqida yozma.

Keyin butun demoni tekshir:
1. Uchala rolda har bir sahifa va tugmani bosib chiq
2. 1500, 1024, 768, 390px kengliklarda qara
3. uz, ru, en da tarjima qolib ketmaganini tekshir
4. Har bemor sahifasini dizayn/ namunasi bilan solishtir
5. Konsol xatosi, rang kontrasti va klaviatura bilan yurishni tekshir

Topganlaringni tuzat. Oxirida nima tuzatilganini va nima qolganini ro'yxat qil. 5 daqiqalik demo ssenariysini DEMO.md ga yoz.
```

---

# 2-bosqich: to'liq tizim

Demo ma'qul bo'lgandan keyin boshlanadi.

## Prompt 13. Baza va kirish

```
2-bosqichni boshlaymiz. Demo rejimi buzilmasin.

- PostgreSQL va Prisma: src/services dagi turlar bo'yicha sxema, migratsiya, seed. Docker Compose bilan lokal ishga tushirish
- Bitta shifokorning bitta vaqtiga ikki faol qabul tushmasligini baza darajasida ta'minla
- Better Auth: telefon va SMS kod. Kod 5 daqiqa amal qiladi, urinishlar soni cheklangan. Shifokor va admin uchun qo'shimcha parol
- Ruxsatlar serverda tekshiriladi: bemor faqat o'zining va oilasining, shifokor faqat o'z bemorlarining ma'lumotini oladi
- Kim qaysi bemor ma'lumotini ko'rgani va o'zgartirgani jurnalga yoziladi

Boshqa bemor ma'lumotini so'raganda rad etilishini har modul uchun test qil. Lokal muhitda SMS kod konsolga chiqsin.
```

## Prompt 14. API va fayllar

```
Har servis uchun api amalga oshirilishini yoz va NEXT_PUBLIC_DATA_MODE=api da butun portal bazadan ishlasin. Komponentlarni o'zgartirma. O'zgartirish kerak bo'lib qolsa, sababini ayt.

- Kirish ma'lumoti zod bilan serverda ham tekshiriladi
- Fayllar S3-mos omborda, faqat vaqtinchalik imzolangan havola orqali ochiladi. Turi va hajmi serverda tekshiriladi
- Xabarlar va bildirishnomalar jonli yangilanadi (SSE)
- Uzun ro'yxatlar sahifalanadi

Demodagi Playwright testlari api rejimida ham o'tsin.
```

## Prompt 15. SMS va eslatmalar

```
Avval menga qaysi SMS xizmati bilan shartnoma borligini so'ra. Keyin xizmatning joriy hujjatini o'qib ishla.

- SmsProvider interfeysi, tanlangan xizmat va lokal sinov uchun konsol varianti
- Navbat va takroriy urinish. Bitta hodisa uchun bitta SMS ketsin
- Avtomatik: qabul tasdig'i, 24 va 2 soat oldin eslatma, tahlil ochilganda, retsept holati, to'lov eslatmasi, check-in taklifi
- Tunda (21:00-08:00) eslatma yuborilmaydi, kirish kodi bundan mustasno
- SMSdagi qisqa havola: qabulni tasdiqlash yoki ko'chirish. Havola bir martalik, muddatli, boshqa ma'lumotni ochmaydi
- Bemor tili va sozlamasiga rioya qilinadi
- Qabul ko'chirilsa yoki bekor qilinsa, eski eslatma o'chadi
```

## Prompt 16. To'lov

```
Click va Payme ni ulaymiz. Avval ikkalasining joriy rasmiy hujjatini o'qi va menga qaysi ma'lumot va kalitlar kerakligini ro'yxat qilib ber.

- PaymentProvider interfeysi, sinov muhitida ulash
- Hisob faqat provayderning server so'rovi imzosi tekshirilgandan keyin "To'langan" bo'ladi. Brauzerdan qaytish bunga asos bo'lmaydi
- Bir xil so'rov ikki marta kelsa, to'lov ikki marta yozilmaydi
- Summa serverda hisoblanadi
- Saqlangan karta faqat provayder tokeni sifatida turadi
- Qaytarish, admin uchun kunlik solishtirish hisoboti

Takroriy so'rov, noto'g'ri summa, noto'g'ri imzo va bekor qilish uchun test yoz. Kalitlar faqat muhit o'zgaruvchilarida.
```

## Prompt 17. Video va AI yordamchi

```
Video: LiveKit bilan bemor va shifokor o'rtasida qabul. Kirish tokeni serverda, faqat shu qabul ishtirokchilariga va belgilangan vaqtda beriladi. Kutish xonasidan shifokor qabul qiladi. Aloqa uzilsa qayta ulanadi. Yozib olinmaydi.

AI yordamchi: Claude API, serverdan chaqiriladi. Joriy hujjatini o'qi.
- Vazifasi portalda yo'l ko'rsatish va sahifa ochish
- Modelga bemorning tashxisi, tahlili va xabarlari yuborilmaydi
- Tashxis va dori bo'yicha savolda shifokorga yo'naltiradi, shoshilinch belgida 103 ni ko'rsatadi
- Foydalanuvchi uchun kunlik limit
- 30 ta savoldan iborat tekshiruv to'plami, uch tilda, xavfli savollar bilan
```

## Prompt 18. Ishga tushirish

```
Portalni serverga joylashga tayyorla. Avval server qayerda ekanini so'ra (REJA.md 8-bo'lim).

- Docker Compose: ilova, PostgreSQL, fayl ombori, HTTPS
- Har kecha shifrlangan zaxira nusxa. Uni tiklab ko'r va natijasini ayt
- Xatolar jurnali (shaxsiy ma'lumotsiz), ishlash holatini tekshirish manzili
- So'rovlar chegarasi, xavfsizlik sarlavhalari, bog'liqliklar tekshiruvi
- GitHub Actions: lint, typecheck, test, build
- Birinchi adminni yaratish buyrug'i. Ishchi bazaga demo ma'lumot tushmaydi

Oxirida to'liq yo'lni test qil: ro'yxatdan o'tish, yozilish, SMS, check-in, qabul, tahlil, to'lov. O'rnatish va yangilash yo'riqnomasini README.md ga yoz.
```
