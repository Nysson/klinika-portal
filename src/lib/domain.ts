import type { Appointment, Doctor, Invoice, LabResult, Prescription, Vital } from "@/services/types";
import { addDays, dayKey, dow, makeIso } from "./time";

export const SLOT_MIN = 30;
type Busy = { doctorId: string; at: string }[];

const toMin = (hm: string) => { const [h, m] = hm.split(":").map(Number); return h * 60 + m; };
const toHm = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;

/** Bir kundagi bo'sh vaqtlar: ish soati, dam olish kuni, band va o'tgan vaqtlar hisobga olinadi. */
export function freeSlots(doc: Doctor, day: string, busy: Busy, now: number): string[] {
  const h = doc.hours[dow(day)];
  if (!doc.active || !h || doc.daysOff.includes(day)) return [];
  const taken = new Set(busy.filter((b) => b.doctorId === doc.id).map((b) => Date.parse(b.at)));
  const out: string[] = [];
  for (let m = toMin(h[0]); m + SLOT_MIN <= toMin(h[1]); m += SLOT_MIN) {
    const iso = makeIso(day, toHm(m));
    const ts = Date.parse(iso);
    if (ts > now && !taken.has(ts)) out.push(iso);
  }
  return out;
}

export function nextSlot(doc: Doctor, busy: Busy, now: number): string | null {
  const today = dayKey(now);
  for (let i = 0; i < 30; i++) {
    const s = freeSlots(doc, addDays(today, i), busy, now);
    if (s.length) return s[0];
  }
  return null;
}

export type LabStatus = "normal" | "watch" | "abnormal";
/** Me'yordan 15% gacha chiqish "Diqqat", undan ko'pi "Me'yordan tashqari". */
export function labStatus(r: Pick<LabResult, "value" | "min" | "max">): LabStatus {
  const over = r.max != null && r.value > r.max ? (r.value - r.max) / r.max : 0;
  const under = r.min != null && r.min > 0 && r.value < r.min ? (r.min - r.value) / r.min : 0;
  const off = Math.max(over, under);
  return off === 0 ? "normal" : off <= 0.15 ? "watch" : "abnormal";
}

export const outstanding = (inv: Invoice[]) => inv.filter((i) => i.status === "due").reduce((s, i) => s + i.due, 0);
export const bmi = (kg: number, cm: number) => Math.round((kg / (cm / 100) ** 2) * 10) / 10;
export const sortVitals = (v: Vital[]) => [...v].sort((a, b) => a.at.localeCompare(b.at));
export const nextAppt = (a: Appointment[], now: number) =>
  a.filter((x) => x.status === "upcoming" && Date.parse(x.at) > now - 30 * 60_000).sort((x, y) => x.at.localeCompare(y.at))[0];
export const rxExpired = (r: Prescription, now: number) => r.expires < dayKey(now);
/** Video xonaga qabuldan 10 daqiqa oldindan 60 daqiqa keyingacha kirsa bo'ladi. */
export const canEnterVideo = (at: string, now: number) => { const d = Date.parse(at) - now; return d <= 600_000 && d > -3_600_000; };
/** GSM matn 160/153, kirill va maxsus belgilarda 70/67 belgidan bo'linadi. */
export function smsParts(text: string) {
  const unicode = /[^\x00-\x7F]/.test(text);
  const [one, many] = unicode ? [70, 67] : [160, 153];
  return { chars: text.length, parts: text.length <= one ? 1 : Math.ceil(text.length / many) };
}
/** Qidiruv: o‘ g‘ apostroflari turlicha yozilsa ham topadi. */
export const norm = (s: string) => s.toLowerCase().replace(/['`‘’ʻʼ]/g, "");
export const matches = (q: string, ...fields: string[]) => { const n = norm(q.trim()); return !n || norm(fields.join(" ")).includes(n); };
