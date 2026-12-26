"use client";
import { useMemo, useSyncExternalStore } from "react";
import { create } from "zustand";
import { api, type Lang, type Session, type Snapshot, type Text } from "@/services";
import { scope } from "@/services/demo/api";
import { readDb, subscribeDb } from "@/services/demo/db";
import { pick } from "./format";
import { sortVitals } from "./domain";

interface S {
  ready: boolean; db: Snapshot | null; session: Session | null; lang: Lang; toasts: { id: number; text: string; bad?: boolean }[];
  init(): () => void;
  setSession(s: Session | null): void;
  setLang(l: Lang): void;
  toast(text: string, bad?: boolean): void;
}
const SK = "klinika-session", LK = "klinika-lang";
let tid = 0;

export const useStore = create<S>((set, get) => ({
  ready: false, db: null, session: null, lang: "uz", toasts: [],
  init() {
    const lang = (localStorage.getItem(LK) as Lang) || "uz";
    document.documentElement.lang = lang;
    // Sessiya oynaga bog'liq: ikki oynada ikki xil rol bilan kirsa bo'ladi
    const raw = sessionStorage.getItem(SK);
    set({ db: readDb(), session: raw ? JSON.parse(raw) : null, lang, ready: true });
    return subscribeDb(() => set({ db: readDb() }));
  },
  setSession(s) {
    if (s) sessionStorage.setItem(SK, JSON.stringify(s)); else sessionStorage.removeItem(SK);
    set({ session: s });
  },
  setLang(lang) {
    localStorage.setItem(LK, lang);
    document.documentElement.lang = lang;
    set({ lang });
    const { session, db } = get();
    if (session?.role === "patient" && db?.prefs[session.userId]) void api.savePrefs(session.userId, { ...db.prefs[session.userId], lang });
  },
  toast(text, bad) {
    const id = ++tid;
    set({ toasts: [...get().toasts, { id, text, bad }] });
    setTimeout(() => set({ toasts: get().toasts.filter((x) => x.id !== id) }), 4500);
  },
}));

/** t(o'zbekcha, ruscha, inglizcha). Uchala til ham majburiy, birortasi unutilsa TypeScript xato beradi. */
export function useT() {
  const lang = useStore((s) => s.lang);
  return useMemo(() => ({ lang, t: (uz: string, ru: string, en: string) => pick([uz, ru, en], lang), l: (v: Text) => pick(v, lang) }), [lang]);
}

/** Joriy rolga ko'rinadigan ma'lumot. Faqat Shell ichida ishlatiladi (u yuklanishni kutadi). */
export function usePortal() {
  const db = useStore((s) => s.db)!, session = useStore((s) => s.session)!;
  return useMemo(() => {
    const d = scope(db, session);
    return {
      ...d, session,
      doctor: (id: string) => d.doctors.find((x) => x.id === id)!,
      person: (id: string) => d.patients.find((x) => x.id === id)!,
      dept: (id: string) => d.departments.find((x) => x.id === id)!,
    };
  }, [db, session]);
}
export type Portal = ReturnType<typeof usePortal>;

/** Bemor sahifalari uchun: faqat tanlangan oila a'zosining ma'lumoti */
export function usePatient() {
  const p = usePortal();
  return useMemo(() => {
    const id = p.session.activePatientId;
    const f = <T extends { patientId: string }>(a: T[]) => a.filter((x) => x.patientId === id);
    return {
      ...p, me: p.person(id), family: p.patients,
      appointments: f(p.appointments), messages: f(p.messages), visits: f(p.visits), labs: f(p.labs), vitals: sortVitals(f(p.vitals)),
      prescriptions: f(p.prescriptions), rxRequests: f(p.rxRequests), invoices: f(p.invoices), policies: f(p.policies),
      checkIns: f(p.checkIns), docs: f(p.docs), notices: f(p.notices), tickets: f(p.tickets), prefs: p.prefs[p.session.userId],
    };
  }, [p]);
}

/** Har 15 soniyada yangilanadigan vaqt */
let nowValue = 0;
const nowSubs = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
// Funksiyalar komponentdan tashqarida: aks holda React har chizilishda qayta obuna bo'lib, cheksiz aylanadi
const subNow = (cb: () => void) => {
  if (!nowSubs.size) {
    nowValue = Date.now();
    timer = setInterval(() => { nowValue = Date.now(); nowSubs.forEach((f) => f()); }, 15_000);
  }
  nowSubs.add(cb);
  return () => { nowSubs.delete(cb); if (!nowSubs.size) clearInterval(timer); };
};
const getNow = () => (nowValue ||= Date.now());
const zero = () => 0;
export const useNow = () => useSyncExternalStore(subNow, getNow, zero);
