# Klinika bemor portali: demo

Bemor, shifokor va admin uchun ishlaydigan demo. Server va baza yo'q: ma'lumot brauzerning o'zida saqlanadi. SMS, to'lov va shifokor bilan video aloqa sinov rejimida. Haqiqiy bemor ma'lumotini kiritmang.

## Ishga tushirish

Node.js 22 kerak.

```bash
npm install
```

```bash
npm run dev
```

Keyin http://localhost:3000 ni oching. Kirish sahifasida "Bemor", "Shifokor" yoki "Admin" tugmasini bosing. Telefon bilan kirish ham ishlaydi, kod `000000`:

| Rol | Raqam |
|---|---|
| Bemor | +998 90 123 45 67 |
| Shifokor | +998 90 111 11 11 |
| Admin | +998 90 222 22 22 |

## Internetga qo'yish

`npm run build` tayyor saytni `out/` papkasiga yig'adi. Uni istalgan statik hostingga yuklash mumkin. Kamera faqat HTTPS manzilda ishlaydi.

GitHub Pages sozlangan (`.github/workflows/pages.yml`). Bir marta yoqiladi: Settings, Pages, Source: **GitHub Actions**. Keyin Actions, "Demoni GitHub Pages'ga chiqarish", **Run workflow**. Shundan so'ng har push o'zi yangilaydi. Yopiq repoda Pages pullik tarif talab qiladi.

## Tekshirish

```bash
npm run lint && npm run typecheck && npm test && npm run build && npm run e2e
```

`e2e` birinchi marta brauzer so'rasa: `npx playwright install chromium`.

## Klinikaga moslash

Nomi, telefoni, manzili `src/config/clinic.ts` da. Ranglar `src/app/globals.css` boshida. Taqdimot ssenariysi `DEMO.md` da, reja `REJA.md` da.
