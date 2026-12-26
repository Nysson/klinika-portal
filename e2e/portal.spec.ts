import { expect, test, type BrowserContext, type Page } from "@playwright/test";

type Role = "Bemor" | "Shifokor" | "Admin";
const HOME = { Bemor: /dashboard/, Shifokor: /doctor/, Admin: /admin/ };
async function open(ctx: BrowserContext, role: Role, path?: string): Promise<Page> {
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await p.goto("/login/");
  await p.getByRole("button", { name: role, exact: true }).click();
  await p.waitForURL(HOME[role]);
  if (path) await p.goto(path);
  return p;
}
const errors: string[] = [];
test.beforeEach(() => { errors.length = 0; });
test.afterEach(() => expect(errors).toEqual([])); // hech bir oynada xato chiqmasin
const png = { name: "rasm.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64") };

test.use({ launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] } });

test("telefon va kod bilan kirish, noto'g'ri kod rad etiladi", async ({ page }) => {
  await page.goto("/login/");
  await page.getByLabel("Telefon raqami").fill("901234567");
  await page.getByRole("button", { name: "Kod olish" }).click();
  await page.getByLabel("6 xonali kod").fill("111111");
  await page.getByRole("button", { name: "Kirish", exact: true }).click();
  await expect(page.getByRole("status").or(page.getByRole("alert")).first()).toBeVisible();
  await expect(page).toHaveURL(/login/);
  await page.getByLabel("6 xonali kod").fill("000000");
  await page.getByRole("button", { name: "Kirish", exact: true }).click();
  await page.waitForURL(/dashboard/);
  await page.goto("/admin/");
  await page.waitForURL(/login/); // bemor admin paneliga kira olmaydi
});

test("yozilish, ko'chirish, bekor qilish", async ({ context }) => {
  const p = await open(context, "Bemor", "/appointments/book/");
  const next = p.getByRole("button", { name: "Davom etish" });
  await p.getByRole("button", { name: "Kardiologiya" }).click(); await next.click();
  await p.getByRole("button", { name: /Jamshid Rahimov/ }).click(); await next.click();
  await p.locator("main button:not([disabled])", { hasText: /\d\d\.\d\d/ }).nth(2).click(); await next.click();
  const slot = p.locator("main button", { hasText: /^\d\d:\d\d$/ }).first(), time = await slot.innerText();
  await slot.click(); await next.click();
  await p.getByLabel("Nima bezovta qilyapti?").fill("Sinov yozuvi"); await next.click();
  await p.getByRole("button", { name: "Yozilish", exact: true }).click();
  await expect(p.getByText("Qabulga yozildingiz")).toBeVisible();

  // xuddi shu vaqt endi boshqa bemorga chiqmaydi
  await p.goto("/appointments/book/?doctor=d2");
  await p.locator("main button:not([disabled])", { hasText: /\d\d\.\d\d/ }).nth(2).click(); await next.click();
  await expect(p.getByText("Eng yaqin vaqtlar")).toBeVisible();
  await expect(p.locator("main button", { hasText: new RegExp(`^${time}$`) })).toHaveCount(0);

  await p.goto("/appointments/");
  const cards = p.locator("main section button", { hasText: "Jamshid Rahimov" }), dlg = p.locator("dialog[open]");
  await cards.first().click();
  await expect(dlg.getByText("Sinov yozuvi")).toBeVisible();
  await dlg.getByRole("button", { name: "Ko‘chirish" }).click();
  await dlg.locator("button:not([disabled])", { hasText: /\d\d\.\d\d/ }).nth(3).click();
  await dlg.locator("button", { hasText: /^\d\d:\d\d$/ }).last().click();
  await dlg.getByRole("button", { name: "Ko‘chirish" }).click();
  await expect(dlg).toHaveCount(0);
  await cards.first().click();
  await expect(dlg.getByText("Sinov yozuvi")).toBeVisible();
  await dlg.getByRole("button", { name: "Qabulni bekor qilish" }).click();
  await dlg.getByLabel("Sababi").fill("Rejam o‘zgardi");
  await dlg.getByRole("button", { name: "Bekor qilish" }).click();
  await expect(p.getByText("Bekor qilingan").first()).toBeVisible();
});

test("shifokor tahlilni ochadi va yozadi, bemor boshqa oynada darhol ko'radi", async ({ context }) => {
  const pat = await open(context, "Bemor", "/labs/");
  await expect(pat.getByRole("heading", { name: "Tahlillar" })).toBeVisible();
  await expect(pat.getByText("Ferritin")).toHaveCount(0);
  const doc = await open(context, "Shifokor", "/doctor/labs/");
  await doc.getByLabel("Bemor uchun izoh").first().fill("Sinov izohi");
  await doc.getByRole("button", { name: "Bemorga ochish" }).first().click();
  await expect(pat.getByRole("heading", { name: "Ferritin" })).toBeVisible();
  await expect(pat.getByText("Sinov izohi")).toBeVisible();

  await doc.goto("/doctor/messages/?patient=p1");
  await pat.goto("/messages/?doctor=d1");
  await pat.getByRole("textbox").last().fill("Savolim bor"); await pat.keyboard.press("Enter");
  await expect(doc.getByRole("log").getByText("Savolim bor")).toBeVisible();
  await doc.getByRole("textbox").last().fill("Eshitaman"); await doc.keyboard.press("Enter");
  await expect(pat.getByRole("log").getByText("Eshitaman")).toBeVisible();
  await pat.waitForTimeout(3600);
  await expect(pat.getByText("(Demo javob)")).toHaveCount(0);
});

test("shifokor bo'lmasa demo javob keladi", async ({ context }) => {
  const p = await open(context, "Bemor", "/messages/?doctor=d2");
  await p.getByRole("textbox").last().fill("Salom"); await p.keyboard.press("Enter");
  await expect(p.getByRole("log").getByText("(Demo javob)")).toBeVisible();
});

test("retsept so'rovi tasdiqlanadi", async ({ context }) => {
  const pat = await open(context, "Bemor", "/prescriptions/");
  await pat.getByRole("button", { name: "Qayta yozdirish" }).nth(1).click(); // D3, d1 shifokori
  await expect(pat.getByText("shifokor javobi kutilmoqda")).toBeVisible();
  const doc = await open(context, "Shifokor", "/doctor/requests/");
  await doc.locator("main div", { hasText: /^Malika Karimova/ }).first().waitFor();
  const row = doc.locator("main section, main div.shadow-card").filter({ hasText: "D3 vitamini" });
  await row.getByRole("button", { name: "Tasdiqlash" }).click();
  await expect(pat.getByText("tasdiqlandi", { exact: true })).toBeVisible();
  await expect(pat.getByText("4 marta qoldi")).toBeVisible();
});

test("to'lov: xato va muvaffaqiyat, PDF kvitansiya", async ({ context }) => {
  const p = await open(context, "Bemor", "/billing/");
  await expect(p.getByTestId("owed")).toHaveText(/116\s000/);
  await p.getByRole("button", { name: "Onlayn to‘lash" }).click();
  await p.getByRole("button", { name: "Xato holatini ko‘rish" }).click();
  await expect(p.getByText("To‘lov o‘tmadi")).toBeVisible();
  await p.getByRole("button", { name: "Qayta urinish" }).click();
  await p.getByRole("button", { name: /^To‘lash/ }).click();
  await expect(p.getByText("To‘landi")).toBeVisible();
  await p.locator("dialog[open]").getByRole("button", { name: "Yopish" }).last().click();
  await expect(p.getByTestId("owed")).toHaveText(/^0/);
  const dl = p.waitForEvent("download");
  await p.getByRole("button", { name: "Kvitansiya" }).first().click();
  const f = await dl;
  expect(f.suggestedFilename()).toMatch(/\.pdf$/);
});

test("check-in 8 qadam, yarmida yangilansa ham saqlanadi, shifokor ko'radi", async ({ context }) => {
  const p = await open(context, "Bemor", "/check-in/");
  await p.getByRole("button", { name: /Nodira Yusupova/ }).click();
  const next = p.getByRole("button", { name: "Davom etish" });
  await next.click();
  await expect(next).toBeDisabled();
  await p.locator("input[type=file]").setInputFiles(png);
  await next.click(); await next.click();
  await p.getByLabel("Nima bezovta qilyapti?").fill("Bosh og‘rig‘i"); await next.click();
  await expect(p.getByLabel(/Hozir ichayotgan/)).toBeVisible();
  await p.reload();
  await p.getByRole("button", { name: /Nodira Yusupova/ }).click();
  await p.getByLabel(/Hozir ichayotgan/).fill("Lizinopril"); await next.click();
  await next.click();
  await p.getByLabel("Ismi").fill("Jasur"); await p.getByLabel("Telefoni").fill("901112233"); await next.click();
  await p.getByLabel("O‘qidim, roziman").check();
  const send = p.getByRole("button", { name: "Yuborish" });
  await expect(send).toBeDisabled();
  const c = p.locator("canvas"); await c.scrollIntoViewIfNeeded();
  const b = (await c.boundingBox())!;
  await p.mouse.move(b.x + 40, b.y + 60); await p.mouse.down();
  for (let i = 1; i < 12; i++) await p.mouse.move(b.x + 40 + i * 25, b.y + 60 + (i % 2 ? 50 : 0), { steps: 3 });
  await p.mouse.up();
  await send.click();
  await expect(p.getByText("Check-in qilingan")).toBeVisible();
  const doc = await open(context, "Shifokor", "/doctor/patients/?id=p1");
  await doc.getByRole("button", { name: "Anketa" }).click();
  await expect(doc.getByText("Bosh og‘rig‘i")).toBeVisible();
});

test("qabul yakunlansa tarixga va hisobga tushadi", async ({ context }) => {
  const doc = await open(context, "Shifokor", "/doctor/patients/?id=p1");
  await doc.getByRole("button", { name: "Yakunlash" }).first().click();
  await doc.getByLabel("Tashxis").fill("Sinov tashxisi"); await doc.getByLabel("Davolash").fill("Dam olish");
  await doc.getByLabel("Retsept ham yozish").check();
  await doc.getByLabel("Dori").fill("Paratsetamol"); await doc.getByLabel("Doza").fill("500 mg"); await doc.getByLabel("Qanday ichiladi").fill("Kuniga bir marta");
  await doc.locator("dialog[open] form").getByRole("button", { name: "Yakunlash" }).click();
  await expect(doc.locator("dialog[open]")).toHaveCount(0);
  const p = await open(context, "Bemor", "/records/");
  await expect(p.getByText("Sinov tashxisi")).toBeVisible();
  await p.goto("/prescriptions/"); await expect(p.getByRole("heading", { name: "Paratsetamol" })).toBeVisible();
  await p.goto("/billing/"); await expect(p.getByTestId("owed")).not.toHaveText(/116\s000/);
});

test("polis yuboriladi, admin tasdiqlaydi, SMS yoziladi", async ({ context }) => {
  const p = await open(context, "Bemor", "/insurance/");
  await p.locator("input[type=file]").setInputFiles(png);
  await expect(p.getByText("rasm.png")).toBeVisible();
  await p.getByRole("button", { name: "Tekshirishga yuborish" }).click();
  await expect(p.getByText("Tekshirilmoqda")).toBeVisible();
  const a = await open(context, "Admin", "/admin/insurance/");
  for (let i = 0; i < 2; i++) { await a.getByRole("button", { name: "Tasdiqlash" }).first().click(); await expect(a.getByRole("button", { name: "Tasdiqlash" })).toHaveCount(1 - i); }
  await expect(p.getByText("Tasdiqlangan", { exact: true })).toHaveCount(2);
  await a.goto("/admin/appointments/");
  await a.getByRole("button", { name: "Bekor", exact: true }).last().click();
  await a.getByLabel("Sababi").fill("Shifokor ta'tilda");
  await a.locator("dialog[open]").getByRole("button", { name: "Bekor qilish" }).click();
  await expect(a.locator("dialog[open]")).toHaveCount(0);
  await a.goto("/admin/sms/");
  await expect(a.getByText("Qabul bekor bo‘ldi")).toBeVisible();
});

test("admin shifokor qo'shadi, bemorga ko'rinadi", async ({ context }) => {
  const a = await open(context, "Admin", "/admin/doctors/");
  await a.getByRole("button", { name: "Qo‘shish" }).click();
  await a.getByLabel("Ism va familiya").fill("Sinov Shifokor"); await a.getByLabel("Tajriba, yil").fill("5"); await a.getByLabel("Narx, so‘m").fill("100000"); await a.getByLabel("Video narxi").fill("80000");
  await a.getByRole("button", { name: "Saqlash" }).click();
  await expect(a.locator("dialog[open]")).toHaveCount(0);
  const p = await open(context, "Bemor", "/doctors/");
  await expect(p.getByText("Sinov Shifokor")).toBeVisible();
});

test("oila kabineti almashadi", async ({ context }) => {
  const p = await open(context, "Bemor", "/family/");
  await p.getByRole("button", { name: /Zilola/ }).click();
  await expect(p.getByText("Ochiq kabinet:")).toBeVisible();
  await p.goto("/billing/");
  await expect(p.getByTestId("owed")).toHaveText(/^0/);
  await p.getByRole("button", { name: "O‘zimga qaytish" }).click();
  await expect(p.getByTestId("owed")).toHaveText(/116\s000/);
});

test("kamera sinovi va qabul vaqtida kirish", async ({ context }) => {
  await context.grantPermissions(["camera", "microphone"]);
  const p = await open(context, "Bemor", "/video/");
  await expect(p.getByRole("button", { name: "Kirish" })).toBeDisabled();
  await p.getByRole("button", { name: "Kamera va mikrofonni sinash" }).click();
  await expect.poll(() => p.locator("video").evaluate((v: HTMLVideoElement) => v.videoWidth)).toBeGreaterThan(0);
  await expect(p.getByLabel("Kamera")).toBeVisible();
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("klinika-demo-v1")!); s.db.appointments.find((a: { patientId: string; kind: string; status: string }) => a.patientId === "p1" && a.kind === "video" && a.status === "upcoming").at = new Date(Date.now() + 300_000).toISOString(); localStorage.setItem("klinika-demo-v1", JSON.stringify(s)); });
  await p.reload();
  await p.getByRole("button", { name: "Kirish" }).click();
  await expect(p.getByRole("button", { name: "Chiqish" })).toBeVisible();
  await p.getByRole("button", { name: "Mikrofon" }).click();
  await p.getByRole("button", { name: "Chiqish" }).click();
  await expect(p.locator("video")).toHaveCount(0);
});

const PAGES: Record<Role, string[]> = {
  Bemor: ["dashboard", "doctors", "appointments", "appointments/book", "messages", "notifications", "records", "labs", "prescriptions", "billing", "insurance", "check-in", "video", "family", "documents", "settings"],
  Shifokor: ["doctor", "doctor/patients", "doctor/messages", "doctor/schedule", "doctor/labs", "doctor/requests"],
  Admin: ["admin", "admin/appointments", "admin/patients", "admin/doctors", "admin/services", "admin/invoices", "admin/insurance", "admin/sms", "admin/support", "admin/settings"],
};
for (const lang of ["uz", "ru", "en"]) for (const width of [360, 390, 768, 1024]) test(`yon tomonga siljimaydi: ${lang}, ${width}px`, async ({ context }) => {
  test.slow();
  for (const role of Object.keys(PAGES) as Role[]) {
    const p = await open(context, role);
    await p.setViewportSize({ width, height: 844 });
    await p.evaluate((l) => localStorage.setItem("klinika-lang", l), lang);
    for (const path of PAGES[role]) {
      await p.goto(`/${path}/`);
      await p.locator("main h1, main h2").first().waitFor();
      expect(await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${path} ${width}`).toBeLessThanOrEqual(0);
    }
    await p.close();
    const q = await context.newPage(); await q.goto("/login/"); await q.evaluate(() => localStorage.setItem("klinika-lang", "uz")); await q.close();
  }
});
