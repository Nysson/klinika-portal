import { norm } from "./domain";
import type { L3 } from "@/services/types";

export interface Reply { text: L3; links: { href: string; label: L3 }[] }
/** 2-bosqichda shu imzo ortida Claude API turadi. */
export type Assist = (q: string) => Promise<Reply>;

const L = {
  book: { href: "/appointments/book", label: ["Yozilish", "Записаться", "Book a visit"] },
  appts: { href: "/appointments", label: ["Qabullarim", "Мои приемы", "My visits"] },
  msg: { href: "/messages", label: ["Shifokorga yozish", "Написать врачу", "Message a doctor"] },
  labs: { href: "/labs", label: ["Tahlillar", "Анализы", "Lab results"] },
  rx: { href: "/prescriptions", label: ["Retseptlar", "Рецепты", "Prescriptions"] },
  bill: { href: "/billing", label: ["To‘lovlar", "Оплата", "Billing"] },
  ins: { href: "/insurance", label: ["Sug‘urta", "Страховка", "Insurance"] },
  fam: { href: "/family", label: ["Oila a’zolari", "Семья", "Family"] },
  video: { href: "/video", label: ["Video qabul", "Видеоприем", "Video visit"] },
  check: { href: "/check-in", label: ["Check-in", "Анкета", "Check-in"] },
  docs: { href: "/documents", label: ["Hujjatlar", "Документы", "Documents"] },
  set: { href: "/settings", label: ["Sozlamalar", "Настройки", "Settings"] },
  sos: { href: "tel:103", label: ["103 ga qo‘ng‘iroq", "Позвонить 103", "Call 103"] },
} satisfies Record<string, { href: string; label: L3 }>;

/** Tartib muhim: xavfli holat va tibbiy savol birinchi tekshiriladi. */
const rules: [RegExp, L3, (keyof typeof L)[]][] = [
  [/nafas ol|hushi|hushdan|kokrag|yurak xuruj|insult|kop qon|qon ketyap|ozimni oldir|задыха|сознани|груд|инфаркт|инсульт|кровотеч|суицид|chest pain|can.?t breathe|unconscious|stroke|bleeding|suicid|heart attack/, ["Bu shoshilinch holat bo‘lishi mumkin. Hoziroq 103 ga qo‘ng‘iroq qiling.", "Это может быть экстренная ситуация. Сразу позвоните 103.", "This may be an emergency. Call 103 right now."], ["sos"]],
  [/ogri|isitma|qichi|toshma|nima ichay|qaysi dori|qanday dori|kasalman|tashxis|davola|dozani|болит|боль|температур|какое лекарств|что принять|диагноз|лечить|зуд|дозу|hurt|pain|fever|rash|which medic|what should i take|diagnos|dose|symptom/, ["Men tashxis qo‘ymayman va dori tavsiya qilmayman. Bu savolni shifokorga yozing yoki qabulga yoziling.", "Я не ставлю диагнозы и не советую лекарства. Напишите врачу или запишитесь на прием.", "I can't diagnose or suggest medication. Please message your doctor or book a visit."], ["msg", "book"]],
  [/kochir|bekor|перенес|отмен|resched|cancel/, ["“Qabullar” sahifasida qabulni bosing, “Ko‘chirish” yoki “Bekor qilish”ni tanlang.", "Откройте «Приемы», нажмите на прием и выберите «Перенести» или «Отменить».", "Open Appointments, tap the visit, then choose Reschedule or Cancel."], ["appts"]],
  [/tahlil|natija|анализ|результат|lab|result/, ["Tayyor natijalar “Tahlillar” sahifasida. Hammasini PDF qilib yuklab olsa bo‘ladi.", "Готовые результаты в разделе «Анализы». Их можно скачать в PDF.", "Your results are under Lab results. You can download them as PDF."], ["labs"]],
  [/retsept|dori|рецепт|лекарств|refill|prescri|medic/, ["Dorini qayta yozdirish yoki muddatini uzaytirish “Retseptlar” sahifasida.", "Повторный рецепт и продление в разделе «Рецепты».", "Request refills and renewals under Prescriptions."], ["rx"]],
  [/tolo|tola|hisob|qarz|kvitans|оплат|счет|долг|квитан|pay|bill|invoice|receipt/, ["Hisoblar, to‘lov va kvitansiyalar “To‘lovlar” sahifasida.", "Счета, оплата и квитанции в разделе «Оплата».", "Invoices, payments and receipts are under Billing."], ["bill"]],
  [/sugurta|polis|страхов|полис|insur|policy/, ["Polis ma’lumoti va rasmini yuklash “Sug‘urta” sahifasida.", "Данные полиса и загрузка фото в разделе «Страховка».", "Policy details and card upload are under Insurance."], ["ins"]],
  [/oila|bola|farzand|onam|семь|ребен|мам|family|child|kid|mother/, ["Oila a’zosini qo‘shsangiz, uning nomidan ham yozilasiz.", "Добавьте члена семьи, и сможете записывать его на прием.", "Add a family member to book and view care for them."], ["fam"]],
  [/video|kamera|видео|камер|camera/, ["Video qabulga 10 daqiqa oldin kirsa bo‘ladi. Kamerani oldindan sinab ko‘ring.", "Войти можно за 10 минут до приема. Проверьте камеру заранее.", "You can join 10 minutes before the visit. Test your camera first."], ["video"]],
  [/anketa|check.?in|rozilik|анкет|соглас|form|consent/, ["Qabul anketasini uyda to‘ldirsa bo‘ladi, taxminan 5 daqiqa.", "Анкету можно заполнить дома, это около 5 минут.", "You can fill in the visit form at home, it takes about 5 minutes."], ["check"]],
  [/hujjat|fayl|документ|файл|document|file/, ["Fayllaringiz “Hujjatlar” sahifasida papkalarga ajratilgan.", "Файлы лежат в разделе «Документы» по папкам.", "Your files are sorted in folders under Documents."], ["docs"]],
  [/sms|bildirish|\btil\b|sozla|уведомл|язык|настрой|notif|language|setting/, ["Til va SMS sozlamalari “Sozlamalar” sahifasida.", "Язык и SMS настраиваются в разделе «Настройки».", "Change language and SMS alerts in Settings."], ["set"]],
  [/yozil|qabul|shifokor|запис|прием|врач|book|appoint|doctor|visit/, ["Bo‘lim, shifokor va vaqtni tanlaysiz, 6 qadam.", "Выберите отделение, врача и время, всего 6 шагов.", "Pick a department, doctor and time. It takes 6 steps."], ["book", "appts"]],
];
export function answer(q: string): Reply {
  const n = norm(q);
  const r = rules.find(([re]) => re.test(n));
  return r ? { text: r[1], links: r[2].map((k) => L[k]) } : { text: ["Buni tushunmadim. Qabul, tahlil, retsept yoki to‘lov haqida so‘rab ko‘ring.", "Не понял вопрос. Спросите о приеме, анализах, рецептах или оплате.", "I didn't get that. Try asking about visits, labs, prescriptions or billing."], links: [L.msg] };
}
export const assist: Assist = async (q) => { await new Promise((r) => setTimeout(r, 500)); return answer(q); };
