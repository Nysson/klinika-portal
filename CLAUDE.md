# Klinika bemor portali

Bemor o'z klinikasi bilan ishlaydigan shaxsiy kabinet: qabulga yozilish, xabarlar, tibbiy tarix, tahlillar, retseptlar, to'lov, sug'urta, raqamli check-in, video qabul. Uchta rol bor: bemor, shifokor, admin. Bozor: O'zbekiston.

To'liq reja `REJA.md` da. Dizayn namunalari `dizayn/` papkasida.

## Ishlash tartibi

- Foydalanuvchi bilan o'zbekcha gaplash.
- Prompt noaniq bo'lsa yoki natijani o'zgartiradigan tanlov chiqsa, kod yozishdan oldin savol ber. Mayda narsani o'zing hal qil va qisqa ayt.
- Faqat so'ralgan qadamni bajar, keyingisini boshlama.
- Sahifa chizishdan oldin `dizayn/` dagi tegishli rasmni och va qara. Tugagach sahifani brauzerda 1500x980 o'lchamda skrinshot qilib, namuna bilan solishtir va farqlarni tuzat. Keyin 390x844 da ham tekshir.
- Har qadam oxirida `npm run lint`, `typecheck`, `test`, `build` va `e2e` xatosiz o'tsin.
- Statik eksport sababli `[id]` yo'llari yo'q, `?id=` ishlatiladi (`useSearchParams`, `<Suspense>` ichida).
- Tugma ishlamasa, uni qo'yma. "Tez orada" degan soxta tugma bo'lmasin.
- HIPAA va SOC 2 haqida interfeysda, matnda va kodda hech narsa yozma.

## Texnologiya

Next.js 16 (App Router, `output: "export"`), TypeScript strict, Tailwind CSS 4, lucide-react, Recharts, Zustand, jsPDF. Komponentlar o'zimizniki: `src/components/ui`. Test: Vitest va Playwright. Bu Next.js versiyasi eskilaridan farq qiladi: Next'ga xos kod yozishdan oldin `AGENTS.md` dagi ko'rsatmaga qara.

2-bosqichda qo'shiladi: PostgreSQL, Prisma, Better Auth (telefon + SMS kod), S3-mos ombor, LiveKit, Claude API, Docker.

## Tuzilish

```
src/app/page.tsx, login/       ochiq sahifa, kirish
src/app/(patient)              bemor sahifalari
src/app/doctor                 shifokor paneli
src/app/admin                  admin paneli
src/components/ui              asosiy komponentlar
src/components/shell           sidebar, topbar, mobil menyu
src/features                   bir nechta sahifa ishlatadigan qismlar
src/services/types.ts          ma'lumot turlari va PortalApi interfeysi
src/services/demo              demo: seed, ombor (localStorage), fayllar (IndexedDB)
src/services/index.ts          qaysi amalga oshirish ishlashi shu yerda tanlanadi
src/lib                        pul, sana, bo'sh vaqt, PDF, store va hooklar
tests, e2e                     Vitest va Playwright testlari
```

**Asosiy qoida.** Komponent ma'lumotni faqat `src/services` orqali oladi. Interfeys bitta: `PortalApi`. Hozir uni `demo` bajaradi (localStorage, 200-350 ms kechikish), 2-bosqichda yoniga server klienti yoziladi va `src/services/index.ts` da almashtiriladi. Komponent ichida massiv qilib yozilgan soxta ma'lumot bo'lmasin.

Uchala rol bitta omborni ishlatadi: bemor yozilsa, shifokor o'sha qabulni ko'radi. Boshqa oynadagi o'zgarish `storage` hodisasi bilan yangilanadi. Kim kirgani esa `sessionStorage` da turadi, shunda bitta brauzerning ikki oynasida bemor va shifokor bo'lib kirsa bo'ladi.

## Dizayn

Namunalar 1500x980 oynada 1.25 zichlikda olingan. Rasmdagi pikselni 1.25 ga bo'lsang, CSS o'lchami chiqadi. Namunaga maksimal yaqin qil. Matnlar o'zbekcha uzunroq bo'lsa, joylashuv buzilmasin.

### Ranglar

| Token | Qiymat | Ishlatilishi |
|---|---|---|
| primary | `#bc0003` | asosiy tugma, faol belgi, FAB |
| primary-deep | `#9a0002` | faol menyu matni, havola, hover |
| primary-ink | `#7a0002` | gradient oxiri |
| primary-darkest | `#580101` | hero gradient oxiri |
| primary-soft | `#fff5f5` | faol menyu foni, yumshoq tugma, ikon foni |
| bg | `#faf8f8` | sahifa foni |
| surface | `#ffffff` | karta, sidebar |
| inset | `#f8fafc` | karta ichidagi quti, input foni `#f9fafb` |
| text | `#1a1212` | asosiy matn |
| text-2 | `#6b5c5c` | menyu, izoh |
| text-3 | `#756868` | mayda yorliq (namunadagi `#9a8a8a` mayda matnga och, kontrasti yetmaydi) |
| border | `#f0e8e8` | karta va chiziq |
| navy | `#0f172b` | polis kartasi, video foni |
| danger | `#e7000b`, fon `#fef2f2` | shoshilinch, xato |

Holat belgilari: yaxshi `#007a55` / `#ecfdf5`, diqqat `#bb4d00` / `#fffbeb`, kutilmoqda `#9a0002` / `#fff5f5`, neytral `#45556c` / `#f1f5f9`. Rang yolg'iz o'zi ma'no bermasin, yonida doim matn tursin.

Grafiklar: `#bc0003`, och qizil `#f3a0a2`, yashil `#10b981`, sariq `#f59e0b`. To'r chizig'i punktir va och.

### Gradientlar

- Hero: `linear-gradient(160deg, #bc0003 0%, #bc0003 50%, #580101 100%)`, o'ng yuqorida oq radial yorug'lik (12% atrofida)
- Qizil karta (qarz, yordam): `linear-gradient(145deg, #bc0003, #7a0002)`
- Polis kartasi: `#10192d` dan `#262636` orqali `#4f0708` ga, o'ngda qizil yorug'lik
- Video foni: `linear-gradient(160deg, #12172a, #500203 50%, #1f283b)`
- Sahifa foni: `#faf8f8`, o'ng yuqori va pastki o'rtada juda och qizil radial dog'

### Shriftlar

- Interfeys: Manrope 400-800, `latin`, `latin-ext`, `cyrillic`.
- Hero'dagi bemor ismi: Instrument Serif, 48px. Unda kirill yo'q, shuning uchun `ru` da Playfair Display.
- Ochiq sahifa sarlavhalari: Bebas Neue. Unda ham kirill yo'q, `ru` da Oswald.
- Polis raqami, hisob raqami: IBM Plex Mono.
- O'zbekcha matnda `o‘`, `g‘` uchun U+2018, tutuq belgisi uchun U+2019 ishlat. Manrope'da U+02BB yo'q. Foydalanuvchi oddiy `'` bilan yozsa ham qidiruv topsin.

### O'lchamlar

- Sidebar 260px, qotib turadi. Topbar 72px.
- Menyu bandi: balandlik 42px, radius 14px, matn 14px/500, ikon 18px. Guruh yorlig'i 11px, katta harf, harf oralig'i 0.08em.
- Kontent atrofi 32px. Eng katta kenglik: dashboard, qabullar, shifokorlar, tahlil, xabarlar 1280px; retsept, to'lov, oila 1100px; tibbiy tarix, yozilish, sug'urta, video 896px; check-in 768px. Hammasi markazda.
- Karta: radius 16px, chegara 1px, padding 20px, soya `0 8px 24px rgba(26,18,18,.05)`. Hero radius 20px.
- Tugma: 44px, radius 12px; kichigi 36px, radius 10px. Asosiy tugma soyasi `0 8px 18px rgba(188,0,3,.22)`.
- Belgi (badge): to'liq yumaloq, 12px/600, padding 4px 10px.
- Sahifa sarlavhasi 28px/700, izohi 14px. Karta sarlavhasi 16px/700. Katta raqam 24-32px/800.
- FAB 56px, o'ng va pastdan 24px. Sahifa ostida 96px bo'sh joy qoldir, FAB kontentni yopmasin.
- Animatsiya 150-250 ms, `prefers-reduced-motion` ga rioya qil.

### Telefon (namuna `14-mobile.png`)

- 1024px dan kichik ekranda sidebar yo'qoladi, pastda 4 bandli menyu chiqadi: Bosh sahifa, Davolanish, Xabarlar, Men. Qolgan bo'limlar "Davolanish" va "Men" ichida.
- Topbar: logotip, qidiruv ikoni, shoshilinch, qo'ng'iroqcha.
- Bosiladigan joy kamida 44px. Gorizontal scroll bo'lmasin. Jadvallar kartaga aylanadi.
- Namunadagi emoji o'rniga lucide ikonlari ishlatiladi.
- Bu oddiy moslashuvchan sayt. PWA va push qo'shma.

### Har sahifada

Yuklanish (skeleton), bo'sh holat (nima qilish mumkinligi bilan), xato holati (qayta urinish tugmasi), klaviatura bilan boshqarish, ko'rinadigan fokus.

## O'zbekiston qoidalari

- Tillar: `uz` (asosiy, lotin), `ru`, `en`. Matn joyida yoziladi: `const { t, l } = useT()`, keyin `t("o‘zbekcha", "ruscha", "inglizcha")`. Bittasi unutilsa TypeScript xato beradi. Ma'lumotdagi matn `[uz, ru, en]` uchligi bo'ladi, `l()` bilan chiqadi. Til `localStorage` da, manzilda til bo'lagi yo'q.
- Pul: butun son, tiyinda saqlanadi. Ko'rinishi `450 000 so‘m`.
- Sana `30.07.2026`, vaqt `14:00`, hafta dushanbadan, zona `Asia/Tashkent`. Bazada UTC.
- Telefon `+998 90 123 45 67`.
- Birliklar: kg, sm, mmol/L (xolesterin, glyukoza), mm sim. ust. (bosim). Me'yor chegarasi tahlil yozuvi bilan birga saqlanadi, kodga yozib qo'yilmaydi.
- Shoshilinch tugmasi `tel:103`, tagida klinikaning o'z raqami.
- To'lov: Click, Payme. Kartalar: Uzcard, Humo, Visa, Mastercard. To'liq karta raqamini hech qayerda saqlama.
- SMS matnida tashxis, dori nomi va tahlil qiymati bo'lmasin. SMS bloklangan ekranda ham ko'rinadi. Matn va havola yetadi.

## Demo ma'lumot

Sanalar bugunga nisbatan hisoblanadi, shunda demo eskirmaydi. Hafta kuni sanadan chiqariladi.

- Bemor: Malika Karimova, 38 yosh, karta raqami DEMO-48291. Oilasi: qizi Zilola, o‘g‘li Jasur, onasi Saodat.
- Shifokorlar: Nodira Yusupova (terapiya), Jamshid Rahimov (kardiologiya), Dilfuza Saidova (dermatologiya), Botir Ergashev (ortopediya), Lola Abdullayeva (pediatriya), Timur Kim (psixologiya), Sardor Aliyev (stomatologiya).
- Klinika nomi, logotip, telefon va manzil `src/config/clinic.ts` da, boshlang'ich nomi "Klinika nomi".
- Raqamlar bir-biriga mos kelsin: ochiq hisoblar yig'indisi qarzga teng, o'qilmagan xabar soni hamma joyda bir xil.
- Odam fotosini namunadan kesib olma. Rasm yo'q bo'lsa, ism bosh harflari chiqadi.
- Demo rejimda yuqorida ingichka yozuv turadi: "Demo. Haqiqiy ma’lumot kiritmang."
