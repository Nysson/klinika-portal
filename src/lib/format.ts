import type { Lang, Text } from "@/services/types";

/** Pul tiyinda saqlanadi. */
export const som = (n: number) => n * 100;
export const fmtMoney = (tiyin: number, lang: Lang) =>
  `${Math.round(tiyin / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} ${{ uz: "so‘m", ru: "сум", en: "UZS" }[lang]}`;
export const fmtNum = (n: number, lang: Lang) => (lang === "en" ? String(n) : String(n).replace(".", ","));
export const pick = (v: Text, lang: Lang) => (typeof v === "string" ? v : v[lang === "uz" ? 0 : lang === "ru" ? 1 : 2]);
export const initials = (name: string) => name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
/** Oxirgi 9 raqam bo'yicha solishtiriladi. */
export const phoneKey = (s: string) => s.replace(/\D/g, "").slice(-9);
export const fmtPhone = (s: string) => {
  const d = phoneKey(s);
  return d.length < 9 ? s : `+998 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 7)} ${d.slice(7)}`;
};
export const fmtSize = (b: number) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
