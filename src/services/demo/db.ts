import type { Snapshot } from "../types";
import { buildSeed } from "./seed";
import { DAY, dayKey } from "@/lib/time";

const KEY = "klinika-demo-v1";
type Stored = { seededOn: string; db: Snapshot };
let cache: Stored | null = null;
const listeners = new Set<() => void>();

/** Seed bir kundan eskirsa qayta yaratiladi: sanalar doim bugunga yaqin turadi. */
export function readDb(): Snapshot {
  if (cache) return cache.db;
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as Stored | null;
    if (s && Date.parse(dayKey(Date.now())) - Date.parse(s.seededOn) <= DAY) return (cache = s).db;
  } catch { /* buzilgan yozuv: qaytadan yaratamiz */ }
  return resetDb();
}
function save(s: Stored) {
  cache = s;
  localStorage.setItem(KEY, JSON.stringify(s));
  listeners.forEach((l) => l());
}
export function resetDb() {
  const now = Date.now();
  save({ seededOn: dayKey(now), db: buildSeed(now) });
  return cache!.db;
}
/** fn xato bersa, hech narsa saqlanmaydi. Boshqa oynadagi o'zgarish yo'qolmasligi uchun avval diskdan o'qiladi. */
export function mutate<T>(fn: (db: Snapshot) => T): T {
  cache = null;
  const db = structuredClone(readDb());
  const out = fn(db);
  save({ seededOn: cache!.seededOn, db });
  return out;
}
export function subscribeDb(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; l(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
}
