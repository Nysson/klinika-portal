import type { Lang } from "@/services/types";

/** Toshkent UTC+5, yozgi vaqtga o'tmaydi. Saqlash UTC, ko'rsatish Toshkent vaqti. */
const TZ = 5 * 3600_000;
export const DAY = 86_400_000;
const p2 = (n: number) => String(n).padStart(2, "0");
const local = (iso: string | number) => new Date(new Date(iso).getTime() + TZ);

export const MONTHS: Record<Lang, string[]> = {
  uz: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"],
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};
export const MONTHS_NOM: Record<Lang, string[]> = {
  uz: ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"],
  ru: ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"],
  en: MONTHS.en,
};
/** 0 = yakshanba */
export const WEEKDAYS: Record<Lang, string[]> = {
  uz: ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"],
  ru: ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};
export const WD: Record<Lang, string[]> = {
  uz: ["Yak", "Du", "Se", "Cho", "Pay", "Ju", "Sha"],
  ru: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

/** "2026-07-30" */
export const dayKey = (iso: string | number) => {
  const d = local(iso);
  return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`;
};
export const makeIso = (day: string, hm: string) => new Date(`${day}T${hm}:00+05:00`).toISOString();
export const addDays = (day: string, n: number) => new Date(Date.parse(day + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
/** n oy keyingi (oldingi) oyning 1-kuni */
export const monthStart = (day: string, n: number) => {
  const [y, m] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 10);
};
/** Oy qo'shadi. 31-kun qisqa oyga tushsa, o'sha oyning oxirgi kuni bo'ladi. */
export const addMonths = (day: string, n: number) => {
  const [y, m, d] = day.split("-").map(Number);
  const last = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10);
};
export const dow = (day: string) => new Date(day + "T00:00:00Z").getUTCDay();
export const weekStart = (day: string) => addDays(day, -((dow(day) + 6) % 7));
export const hourOf = (iso: string | number) => local(iso).getUTCHours();

export const fmtTime = (iso: string) => { const d = local(iso); return `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; };
/** 30.07.2026 */
export const fmtDate = (v: string) => { const [y, m, d] = (v.length === 10 ? v : dayKey(v)).split("-"); return `${d}.${m}.${y}`; };
export const fmtDay = (v: string, lang: Lang) => {
  const k = v.length === 10 ? v : dayKey(v);
  const [, m, d] = k.split("-").map(Number);
  return lang === "uz" ? `${d}-${MONTHS.uz[m - 1]}` : `${d} ${MONTHS[lang][m - 1]}`;
};
export const fmtWeekday = (v: string, lang: Lang) => WEEKDAYS[lang][dow(v.length === 10 ? v : dayKey(v))];
export const ageOf = (birth: string, now: number) => {
  const [y, m, d] = birth.split("-").map(Number);
  const [Y, M, D] = dayKey(now).split("-").map(Number);
  return Y - y - (M < m || (M === m && D < d) ? 1 : 0);
};
