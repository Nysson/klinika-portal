import { defaultClinic } from "@/config/clinic";
import { freeSlots } from "@/lib/domain";
import { som } from "@/lib/format";
import { addDays, monthStart, dayKey, makeIso } from "@/lib/time";
import type { Appointment, Doctor, FileRef, Invoice, L3, Patient, Prefs, Snapshot, WeekHours } from "../types";

export const ACCOUNT = "p1";
export const DOCTOR = "d1";
export const ADMIN = "admin";
/** Demo kirish raqamlari */
export const DEMO_PHONES = {
  patient: "+998 90 123 45 67",
  doctor: "+998 90 111 11 11",
  admin: "+998 90 222 22 22",
};
export const DEMO_CODE = "000000";

const allTypes = { appointment: true, lab: true, rx: true, billing: true, message: true, checkin: true };
export const defaultPrefs = (): Prefs => ({ lang: "uz", portal: { ...allTypes }, sms: { ...allTypes, message: false } });

const week = (from: string, to: string, sat: [string, string] | null = null): WeekHours => ({
  0: null, 1: [from, to], 2: [from, to], 3: [from, to], 4: [from, to], 5: [from, to], 6: sat,
});

const pdf = (id: string, name: string): FileRef => ({ id, name, type: "application/pdf", size: 48_000 });

const templates: Snapshot["templates"] = {
  booked: {
    uz: "{clinic}: qabulga yozildingiz. {date} {time}. Tasdiqlash yoki ko'chirish: {link}",
    ru: "{clinic}: вы записаны. {date} {time}. Подтвердить или перенести: {link}",
    en: "{clinic}: you are booked. {date} {time}. Confirm or reschedule: {link}",
  },
  remind24: {
    uz: "{clinic}: ertaga {time} da qabulingiz bor. Tasdiqlash: {link}",
    ru: "{clinic}: завтра в {time} у вас прием. Подтвердить: {link}",
    en: "{clinic}: you have a visit tomorrow at {time}. Confirm: {link}",
  },
  remind2: {
    uz: "{clinic}: qabulingiz 2 soatdan keyin, {time} da. {link}",
    ru: "{clinic}: ваш прием через 2 часа, в {time}. {link}",
    en: "{clinic}: your visit is in 2 hours, at {time}. {link}",
  },
  lab: {
    uz: "{clinic}: tahlil natijangiz tayyor. Ko'rish: {link}",
    ru: "{clinic}: результат анализа готов. Посмотреть: {link}",
    en: "{clinic}: your lab result is ready. View: {link}",
  },
  rx: {
    uz: "{clinic}: retsept so'rovingiz ko'rib chiqildi. {link}",
    ru: "{clinic}: ваш запрос по рецепту рассмотрен. {link}",
    en: "{clinic}: your prescription request was reviewed. {link}",
  },
  billing: {
    uz: "{clinic}: yangi hisob bor. To'lash: {link}",
    ru: "{clinic}: у вас новый счет. Оплатить: {link}",
    en: "{clinic}: you have a new invoice. Pay: {link}",
  },
  checkin: {
    uz: "{clinic}: qabulga kelishdan oldin anketani to'ldiring: {link}",
    ru: "{clinic}: заполните анкету до приема: {link}",
    en: "{clinic}: please check in before your visit: {link}",
  },
  moved: {
    uz: "{clinic}: qabulingiz ko'chirildi. Yangi vaqt: {date} {time}. {link}",
    ru: "{clinic}: прием перенесен. Новое время: {date} {time}. {link}",
    en: "{clinic}: your visit was moved to {date} {time}. {link}",
  },
  cancelled: {
    uz: "{clinic}: {date} {time} dagi qabul bekor qilindi. Qayta yozilish: {link}",
    ru: "{clinic}: прием {date} {time} отменен. Записаться снова: {link}",
    en: "{clinic}: your visit on {date} {time} was cancelled. Book again: {link}",
  },
};

export function buildSeed(now: number): Snapshot {
  const today = dayKey(now);
  const ago = (n: number, hm = "10:00") => makeIso(addDays(today, -n), hm);
  const D = (id: string, name: string, deptId: string, rating: number, years: number, langs: Doctor["langs"], price: number, hours: WeekHours): Doctor =>
    ({ id, name, deptId, rating, years, langs, price: som(price), videoPrice: som(Math.round((price * 0.7) / 1000) * 1000), active: true, hours, daysOff: [] });

  const doctors: Doctor[] = [
    D("d1", "Nodira Yusupova", "therapy", 4.9, 12, ["uz", "ru"], 150_000, week("09:00", "17:00", ["09:00", "13:00"])),
    D("d2", "Jamshid Rahimov", "cardio", 4.8, 18, ["uz", "ru", "en"], 220_000, week("10:00", "18:00")),
    D("d3", "Dilfuza Saidova", "derma", 4.9, 9, ["uz", "ru"], 180_000, { ...week("09:00", "15:00"), 2: null, 4: null }),
    D("d4", "Botir Ergashev", "ortho", 4.7, 15, ["uz", "ru"], 200_000, week("08:00", "14:00", ["09:00", "12:00"])),
    D("d5", "Lola Abdullayeva", "pedia", 5, 11, ["uz", "ru"], 160_000, week("09:00", "16:00", ["09:00", "13:00"])),
    D("d6", "Timur Kim", "psych", 4.8, 14, ["ru", "en"], 250_000, week("12:00", "19:00")),
    D("d7", "Sardor Aliyev", "dental", 4.9, 8, ["uz", "ru"], 170_000, week("09:00", "18:00", ["10:00", "15:00"])),
  ];

  const P = (id: string, ownerId: string, name: string, birth: string, phone: string, relation: Patient["relation"], n: number, heightCm: number): Patient =>
    ({ id, ownerId, name, birth, phone, relation, card: `DEMO-${n}`, heightCm, active: true });
  const year = Number(today.slice(0, 4));
  const patients: Patient[] = [
    { ...P("p1", "p1", "Malika Karimova", `${year - 38}-01-14`, DEMO_PHONES.patient, "self", 48291, 169), allergies: "Penitsillin", medications: "Lizinopril 10 mg", emergencyName: "Saodat Karimova", emergencyPhone: "+998 90 765 43 21" },
    P("p2", "p1", "Zilola Karimova", `${year - 9}-01-03`, DEMO_PHONES.patient, "daughter", 48292, 134),
    P("p3", "p1", "Jasur Karimov", `${year - 6}-01-21`, DEMO_PHONES.patient, "son", 48293, 117),
    P("p4", "p1", "Saodat Karimova", `${year - 67}-01-09`, "+998 90 765 43 21", "mother", 48294, 161),
    P("p5", "p5", "Aziz Toshmatov", "1985-04-12", "+998 93 501 10 01", "self", 50101, 178),
    P("p6", "p6", "Gulnora Hamidova", "1990-09-30", "+998 94 502 20 02", "self", 50102, 164),
    P("p7", "p7", "Rustam Qodirov", "1972-02-17", "+998 97 503 30 03", "self", 50103, 174),
    P("p8", "p8", "Sevara Mirzayeva", "1998-12-05", "+998 91 504 40 04", "self", 50104, 167),
    P("p9", "p9", "Otabek Nazarov", "1965-07-23", "+998 99 505 50 05", "self", 50105, 171),
  ];

  const appointments: Appointment[] = [];
  const busy: Snapshot["busy"] = [];
  const add = (patientId: string, doctorId: string, at: string, o: Partial<Appointment>) => {
    const d = doctors.find((x) => x.id === doctorId)!;
    const kind = o.kind ?? "clinic";
    appointments.push({ id: `a${appointments.length + 1}`, patientId, doctorId, at, kind, reason: "", status: "upcoming", confirmed: true, online: true, price: kind === "video" ? d.videoPrice : d.price, ...o });
    if ((o.status ?? "upcoming") === "upcoming") busy.push({ doctorId, at });
  };
  /** Kelajakdagi eng yaqin bo'sh vaqt (kamida n kundan keyin, imkon bo'lsa berilgan soatda) */
  const future = (doctorId: string, n: number, hm: string) => {
    const d = doctors.find((x) => x.id === doctorId)!;
    for (let i = n; ; i++) {
      const day = addDays(today, i);
      const s = freeSlots(d, day, busy, now);
      if (s.length) return s.find((x) => x === makeIso(day, hm)) ?? s[0];
    }
  };
  const R: Record<string, L3> = {
    follow: ["Nazorat ko‘rigi", "Контрольный осмотр", "Follow-up"],
    heart: ["Kardiolog nazorati", "Наблюдение кардиолога", "Cardiology follow-up"],
    skin: ["Terida toshma", "Сыпь на коже", "Skin rash"],
    annual: ["Yillik ko‘rik", "Ежегодный осмотр", "Annual check-up"],
    child: ["Bolaning ko‘rigi", "Осмотр ребенка", "Child check-up"],
    pain: ["Bosh og‘rig‘i", "Головная боль", "Headache"],
  };
  add("p1", "d1", future("d1", 2, "14:00"), { reason: R.follow, confirmed: false });
  add("p1", "d2", future("d2", 14, "10:30"), { reason: R.heart, kind: "video" });
  add("p2", "d5", future("d5", 5, "11:00"), { reason: R.child });
  add("p1", "d3", ago(40, "09:30"), { reason: R.skin, status: "completed" });
  add("p1", "d1", ago(110, "11:00"), { reason: R.annual, status: "completed" });
  add("p1", "d2", ago(180, "12:00"), { reason: R.heart, status: "completed" });
  add("p4", "d1", future("d1", 3, "10:00"), { reason: R.follow });
  // Shifokorning bugungi va yaqin kunlardagi boshqa qabullari
  const d1 = doctors.find((x) => x.id === "d1")!.hours[new Date(today + "T00:00:00Z").getUTCDay()];
  const [h1, h2] = !d1 || d1[1] > "16:30" ? ["15:00", "16:00"] : ["10:00", "11:00"];
  add("p5", "d1", makeIso(today, h1), { reason: R.pain });
  add("p6", "d1", makeIso(today, h2), { reason: R.follow });
  for (const [p, n, hm, r] of [["p7", 1, "09:30", "annual"], ["p8", 1, "11:00", "pain"], ["p9", 2, "10:00", "follow"]] as const)
    add(p, "d1", future("d1", n, hm), { reason: R[r], online: p !== "p9" });
  // Statistika uchun o'tgan 60 kun
  for (let i = 1, k = 0; i <= 60; i++) {
    for (const d of doctors) {
      k++;
      const h = d.hours[new Date(addDays(today, -i) + "T00:00:00Z").getUTCDay()];
      if (!h || (i * 7 + k * 5) % 9 > 3) continue;
      const pid = `p${5 + ((i + k) % 5)}`;
      add(pid, d.id, makeIso(addDays(today, -i), h[0]), {
        reason: R.follow, status: (i + k * 3) % 13 === 0 ? "noshow" : (i + k) % 17 === 0 ? "cancelled" : "completed", online: (k * 7 + i) % 10 < 4 + Math.round((60 - i) / 15),
      });
    }
  }

  const invoices: Invoice[] = [
    { id: "INV-2041", patientId: "p1", title: ["Tahlillar: lipid va glyukoza", "Анализы: липиды и глюкоза", "Lab panel: lipids and glucose"], at: ago(14), insurance: som(186_000), due: som(62_000), status: "due" },
    { id: "INV-1988", patientId: "p1", title: ["Dermatolog qabuli", "Прием дерматолога", "Dermatology visit"], at: ago(40), insurance: som(126_000), due: som(54_000), status: "due" },
    { id: "INV-1872", patientId: "p1", title: ["Yillik ko‘rik", "Ежегодный осмотр", "Annual check-up"], at: ago(110), insurance: som(150_000), due: 0, status: "paid", paidAt: ago(110, "12:00"), via: "cash" },
    { id: "INV-1755", patientId: "p1", title: ["Kardiolog qabuli", "Прием кардиолога", "Cardiology visit"], at: ago(180), insurance: som(154_000), due: som(66_000), status: "paid", paidAt: ago(179), via: "click" },
  ];
  appointments.filter((a) => a.status === "completed" && a.patientId > "p4").forEach((a, i) => {
    const ins = i % 3 === 0 ? Math.round(a.price * 0.7) : 0;
    const paid = i % 6 !== 0;
    invoices.push({ id: `INV-${1000 + i}`, patientId: a.patientId, title: ["Shifokor qabuli", "Прием врача", "Doctor visit"], at: a.at, insurance: ins, due: a.price - ins, status: paid ? "paid" : "due", ...(paid ? { paidAt: a.at, via: (["click", "payme", "card", "cash"] as const)[i % 4] } : {}) });
  });

  // Oxirgi 6 oy ko'rsatkichlari
  const S = { sys: [124, 122, 120, 119, 121, 118], dia: [80, 78, 77, 76, 78, 76], w: [66.2, 65.8, 65.3, 64.9, 64.9, 64.4], pulse: [72, 70, 71, 69, 69, 68], g: [5.4, 5.7, 5.3, 5.4, 5.2, 5.3], c: [5.2, 5.1, 5.0, 4.9, 4.8, 4.7], ldl: [3.4, 3.3, 3.3, 3.2, 3.2, 3.1], hdl: [1.4, 1.4, 1.5, 1.5, 1.5, 1.6] };
  const vitals: Snapshot["vitals"] = S.sys.map((sys, i) => ({
    patientId: "p1", at: i === 5 ? ago(14) : makeIso(addDays(monthStart(today, i - 5), 9), "10:00"), sys, dia: S.dia[i], weight: S.w[i], pulse: S.pulse[i], glucose: S.g[i], chol: S.c[i], ldl: S.ldl[i], hdl: S.hdl[i],
  }));
  for (const [pid, w, sys, dia] of [["p2", 29, 98, 62], ["p3", 21.5, 95, 60], ["p4", 71, 138, 84]] as const)
    vitals.push({ patientId: pid, at: ago(25), sys, dia, weight: w, pulse: pid === "p4" ? 74 : 88, glucose: 5.1, chol: 4.6, ldl: 2.7, hdl: 1.4 });

  const lab = (id: string, name: L3, value: number, unit: string, min: number | null, max: number | null, n: number, comment: L3 | "", patientId = "p1", released = true): Snapshot["labs"][number] =>
    ({ id, patientId, doctorId: "d1", name, value, unit, min, max, at: ago(n), comment, released });

  const N = (id: string, type: Snapshot["notices"][number]["type"], title: L3, body: L3, href: string, at: string, read = false): Snapshot["notices"][number] =>
    ({ id, patientId: "p1", type, title, body, href, at, read });

  return {
    clinic: { ...defaultClinic },
    patients,
    departments: [
      { id: "therapy", name: ["Terapiya", "Терапия", "Family medicine"], active: true },
      { id: "cardio", name: ["Kardiologiya", "Кардиология", "Cardiology"], active: true },
      { id: "derma", name: ["Dermatologiya", "Дерматология", "Dermatology"], active: true },
      { id: "dental", name: ["Stomatologiya", "Стоматология", "Dentistry"], active: true },
      { id: "pedia", name: ["Pediatriya", "Педиатрия", "Pediatrics"], active: true },
      { id: "psych", name: ["Psixologiya", "Психология", "Psychology"], active: true },
      { id: "ortho", name: ["Ortopediya", "Ортопедия", "Orthopedics"], active: true },
    ],
    services: [
      { id: "s1", deptId: "therapy", name: ["Umumiy qon tahlili", "Общий анализ крови", "Complete blood count"], price: som(60_000) },
      { id: "s2", deptId: "therapy", name: ["Lipid profili", "Липидный профиль", "Lipid panel"], price: som(140_000) },
      { id: "s3", deptId: "cardio", name: ["EKG", "ЭКГ", "ECG"], price: som(80_000) },
      { id: "s4", deptId: "cardio", name: ["Yurak UTT", "УЗИ сердца", "Echocardiogram"], price: som(230_000) },
      { id: "s5", deptId: "dental", name: ["Tish tozalash", "Чистка зубов", "Dental cleaning"], price: som(250_000) },
    ],
    doctors, appointments, busy: [], vitals, invoices,
    messages: [
      { id: "m1", patientId: "p1", doctorId: "d1", from: "patient", text: ["Assalomu alaykum, uydagi bosim ko‘rsatkichlarimni yubordim.", "Здравствуйте, я отправила домашние показания давления.", "Hello doctor, I uploaded my home blood pressure readings."], files: [pdf("gen-bp", "bosim.pdf")], at: ago(1, "09:12"), read: true },
      { id: "m2", patientId: "p1", doctorId: "d1", from: "doctor", text: ["Rahmat, Malika. Ko‘rib chiqdim, o‘rtacha ko‘rsatkich yaxshi.", "Спасибо, Малика. Посмотрела, средние значения хорошие.", "Thank you, Malika. I reviewed them, the averages look good."], files: [], at: ago(1, "09:48"), read: false },
      { id: "m3", patientId: "p1", doctorId: "d1", from: "doctor", text: ["Tahlil izohini ham yozib qo‘ydim. Qabulda ko‘rishamiz.", "Комментарий к анализу тоже написала. Увидимся на приеме.", "I also left a comment on your labs. See you at the visit."], files: [], at: ago(1, "10:24"), read: false },
      { id: "m4", patientId: "p1", doctorId: "d2", from: "patient", text: ["Dorini shu dozada davom ettiraveraymi?", "Продолжать принимать в той же дозе?", "Should I keep the same dose?"], files: [], at: ago(4, "15:02"), read: true },
      { id: "m5", patientId: "p1", doctorId: "d2", from: "doctor", text: ["Ha, hozirgi dozani davom ettiring.", "Да, продолжайте текущую дозу.", "Yes, please continue your current dose."], files: [], at: ago(4, "16:20"), read: true },
      { id: "m6", patientId: "p1", doctorId: "d3", from: "doctor", text: ["Rasmni oldim, ancha yaxshilanibdi.", "Фото получила, стало заметно лучше.", "Photo received, it looks much better."], files: [], at: ago(9, "11:40"), read: true },
      { id: "m7", patientId: "p5", doctorId: "d1", from: "patient", text: ["Bugungi qabulga oldingi tahlillarni olib kelaymi?", "Принести на прием прошлые анализы?", "Should I bring my earlier lab results today?"], files: [], at: ago(0, "00:10"), read: false },
    ],
    visits: [
      { id: "v1", patientId: "p1", doctorId: "d3", at: ago(40, "09:30"), diagnosis: ["Yengil ekzema, chap bilak", "Легкая экзема, левое предплечье", "Mild eczema, left forearm"], treatment: ["Gidrokortizon malhami, namlovchi krem", "Гидрокортизоновая мазь, увлажняющий крем", "Topical corticosteroid, moisturizer"], notes: ["Vaqti-vaqti bilan qichishadi. Infeksiya belgilari yo‘q. Kuchaysa, qayta murojaat qilsin.", "Периодический зуд. Признаков инфекции нет. При ухудшении обратиться повторно.", "Intermittent itching. No signs of infection. Return if it worsens."], files: [pdf("gen-v1a", "Qabul xulosasi.pdf"), pdf("gen-v1b", "Davolash rejasi.pdf")] },
      { id: "v2", patientId: "p1", doctorId: "d1", at: ago(110, "11:00"), diagnosis: ["Yillik ko‘rik, sog‘lom", "Ежегодный осмотр, здорова", "Annual physical, healthy"], treatment: ["Davolash talab qilinmaydi", "Лечение не требуется", "No treatment needed"], notes: ["Haftasiga 3-4 marta yengil jismoniy faollik tavsiya qilindi.", "Рекомендована легкая физическая активность 3-4 раза в неделю.", "Light exercise 3-4 times a week recommended."], files: [pdf("gen-v2", "Yillik ko‘rik.pdf")] },
      { id: "v3", patientId: "p1", doctorId: "d2", at: ago(180, "12:00"), diagnosis: ["Arterial gipertenziya, nazoratda", "Артериальная гипертензия, контролируемая", "Essential hypertension, controlled"], treatment: ["Lizinopril 10 mg, kuniga 1 marta", "Лизиноприл 10 мг, 1 раз в день", "Lisinopril 10 mg once daily"], notes: ["Bosim kundaligini yuritsin. 6 oydan keyin nazorat.", "Вести дневник давления. Контроль через 6 месяцев.", "Keep a blood pressure log. Review in 6 months."], files: [] },
      { id: "v4", patientId: "p4", doctorId: "d1", at: ago(25, "10:00"), diagnosis: ["Bosim nazorati", "Контроль давления", "Blood pressure review"], treatment: ["Dori o‘zgarishsiz", "Препарат без изменений", "Medication unchanged"], notes: "", files: [] },
    ],
    labs: [
      lab("l1", ["Umumiy xolesterin", "Общий холестерин", "Total cholesterol"], 4.7, "mmol/L", 0, 5.2, 14, ["Ko‘rsatkich yaxshi, shu tartibni davom ettiring.", "Показатель хороший, продолжайте в том же духе.", "Good value, keep going."]),
      lab("l2", ["LDL xolesterin", "Холестерин ЛПНП", "LDL cholesterol"], 3.1, "mmol/L", 0, 3.0, 14, ["Biroz yuqori. Yog‘li ovqatni kamaytiring, 3 oydan keyin qayta tekshiramiz.", "Немного повышен. Меньше жирной пищи, повторим через 3 месяца.", "Slightly high. Cut down on fatty food, we will recheck in 3 months."]),
      lab("l3", ["Glyukoza (och qoringa)", "Глюкоза (натощак)", "Fasting glucose"], 5.3, "mmol/L", 3.9, 5.9, 14, ["Me’yorda.", "В норме.", "Within range."]),
      lab("l4", ["Gemoglobin", "Гемоглобин", "Hemoglobin"], 128, "g/L", 120, 150, 110, ""),
      lab("l5", ["D vitamini", "Витамин D", "Vitamin D"], 21, "ng/mL", 30, 100, 110, ["Yetishmaydi, qo‘shimcha qabul qilish buyurildi.", "Дефицит, назначен прием добавки.", "Low, supplement prescribed."]),
      lab("l6", ["Gemoglobin", "Гемоглобин", "Hemoglobin"], 124, "g/L", 110, 145, 25, "", "p2"),
      lab("l7", ["Ferritin", "Ферритин", "Ferritin"], 18, "ng/mL", 15, 150, 1, "", "p1", false),
      lab("l8", ["Glyukoza (och qoringa)", "Глюкоза (натощак)", "Fasting glucose"], 6.4, "mmol/L", 3.9, 5.9, 2, "", "p7", false),
    ],
    prescriptions: [
      { id: "r1", patientId: "p1", doctorId: "d2", name: "Lizinopril", dose: "10 mg", instructions: ["Har kuni ertalab bitta tabletka iching", "По одной таблетке каждое утро", "Take one tablet by mouth every morning"], refills: 2, expires: addDays(today, 126), reminder: true, reminderTime: "08:00" },
      { id: "r2", patientId: "p1", doctorId: "d1", name: "D3 vitamini", dose: "2000 IU", instructions: ["Kuniga bitta kapsula, ovqat bilan", "Одна капсула в день во время еды", "Take one softgel daily with food"], refills: 5, expires: addDays(today, 171), reminder: true, reminderTime: "13:00" },
      { id: "r3", patientId: "p1", doctorId: "d3", name: "Gidrokortizon malhami", dose: "1%", instructions: ["Shikastlangan joyga kuniga ikki marta yupqa surting", "Тонким слоем на пораженный участок дважды в день", "Apply a thin layer twice daily"], refills: 1, expires: addDays(today, 64), reminder: false, reminderTime: "09:00" },
      { id: "r4", patientId: "p1", doctorId: "d1", name: "Setirizin", dose: "10 mg", instructions: ["Allergiya bo‘lganda bitta tabletka", "Одна таблетка при аллергии", "Take one tablet as needed for allergies"], refills: 3, expires: addDays(today, 115), reminder: false, reminderTime: "20:00" },
      { id: "r5", patientId: "p1", doctorId: "d1", name: "Ibuprofen", dose: "400 mg", instructions: ["Og‘riqda, ovqatdan keyin", "При боли, после еды", "For pain, after food"], refills: 0, expires: addDays(today, -20), reminder: false, reminderTime: "09:00" },
      { id: "r6", patientId: "p4", doctorId: "d1", name: "Amlodipin", dose: "5 mg", instructions: ["Kuniga bir marta", "Один раз в день", "Once daily"], refills: 2, expires: addDays(today, 90), reminder: true, reminderTime: "08:00" },
      { id: "r7", patientId: "p7", doctorId: "d1", name: "Metformin", dose: "500 mg", instructions: ["Kuniga ikki marta, ovqat bilan", "Дважды в день во время еды", "Twice daily with food"], refills: 1, expires: addDays(today, 40), reminder: false, reminderTime: "08:00" },
    ],
    rxRequests: [{ id: "q1", rxId: "r7", patientId: "p7", doctorId: "d1", action: "refill", status: "pending", at: ago(1, "12:00") }],
    payMethods: [
      { id: "c1", ownerId: "p1", brand: "Uzcard", last4: "4242", exp: "08/29", isDefault: true },
      { id: "c2", ownerId: "p1", brand: "Humo", last4: "8891", exp: "03/28", isDefault: false },
    ],
    policies: [
      { id: "i1", patientId: "p1", tier: "primary", company: "Namuna Sug‘urta", number: "NS 4829 1104 7731", program: "Oltin", from: `${year}-01-01`, to: `${year}-12-31`, limit: som(20_000_000), used: som(616_000), share: 30, status: "verified", files: [] },
      { id: "i2", patientId: "p1", tier: "secondary", company: "Demo Polis", number: "DP 9912 4401", program: "Stomatologiya", from: `${year}-01-01`, to: `${year}-12-31`, limit: som(5_000_000), used: 0, share: 50, status: "unverified", files: [] },
      { id: "i3", patientId: "p5", tier: "primary", company: "Namuna Sug‘urta", number: "NS 7710 2245 0093", program: "Standart", from: `${year}-01-01`, to: `${year}-12-31`, limit: som(10_000_000), used: 0, share: 40, status: "pending", files: [] },
    ],
    checkIns: [],
    docs: [
      { id: "f1", patientId: "p1", folder: "labs", at: ago(14), file: pdf("gen-f1", "Lipid profili.pdf") },
      { id: "f2", patientId: "p1", folder: "forms", at: ago(110), file: pdf("gen-f2", "Rozilik varaqasi.pdf") },
      { id: "f3", patientId: "p1", folder: "bills", at: ago(179), file: pdf("gen-f3", "Kvitansiya INV-1755.pdf") },
    ],
    notices: [
      N("n1", "lab", ["Yangi tahlil natijasi", "Новый результат анализа", "New lab result"], ["Lipid profili tayyor, shifokor izohi bor", "Липидный профиль готов, есть комментарий врача", "Lipid panel is ready with a doctor's comment"], "/labs", ago(1, "10:20")),
      N("n2", "message", ["Nodira Yusupova yozdi", "Нодира Юсупова написала", "Message from Nodira Yusupova"], ["Tahlil izohini ham yozib qo‘ydim", "Комментарий к анализу тоже написала", "I also left a comment on your labs"], "/messages", ago(1, "10:24")),
      N("n3", "checkin", ["Anketani oldindan to‘ldiring", "Заполните анкету заранее", "Check in before your visit"], ["Qabulda vaqt yo‘qotmaysiz", "Сэкономите время на приеме", "Save time at the clinic"], "/check-in", ago(2, "09:00")),
      N("n4", "billing", ["To‘lanmagan hisob", "Неоплаченный счет", "Unpaid invoice"], ["INV-2041 hisobi to‘lovni kutmoqda", "Счет INV-2041 ожидает оплаты", "Invoice INV-2041 is awaiting payment"], "/billing", ago(14, "12:00"), true),
      N("n5", "rx", ["Retsept so‘rovi tasdiqlandi", "Запрос по рецепту одобрен", "Prescription request approved"], ["Dorixonadan olishingiz mumkin", "Можно забрать в аптеке", "Ready for pickup at the pharmacy"], "/prescriptions", ago(20, "15:00"), true),
    ],
    sms: [
      { id: "s1", phone: DEMO_PHONES.patient, key: "lab", text: templates.lab.uz.replace("{clinic}", defaultClinic.name).replace("{link}", "portal.example/t/4fk2"), at: ago(1, "10:20") },
    ],
    tickets: [{ id: "t1", patientId: "p6", subject: "Kvitansiya", text: "O‘tgan oygi kvitansiyani qayerdan olsam bo‘ladi?", at: ago(1, "13:15"), status: "open" }],
    prefs: { p1: defaultPrefs() },
    templates,
  };
}
