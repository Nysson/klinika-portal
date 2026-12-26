"use client";
import { useState } from "react";
import { Bar, CartesianGrid, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, Empty, Page, Pills } from "@/components/ui";
import { fmtMoney } from "@/lib/format";
import { usePortal, useNow, useT } from "@/lib/store";
import { addDays, dayKey, fmtDate, weekStart } from "@/lib/time";

export default function Stats() {
  const { t, l, lang } = useT();
  const p = usePortal(), today = dayKey(useNow());
  const [n, setN] = useState<"7" | "30" | "60">("30");
  const from = addDays(today, -Number(n) + 1), inRange = (iso: string) => dayKey(iso) >= from && dayKey(iso) <= today;
  const a = p.appointments.filter((x) => inRange(x.at)), happened = a.filter((x) => x.status === "completed" || x.status === "noshow"), miss = happened.filter((x) => x.status === "noshow");
  const paid = p.invoices.filter((i) => i.status === "paid" && i.paidAt && inRange(i.paidAt)), debt = p.invoices.filter((i) => i.status === "due");
  const pct = (x: number, y: number) => (y ? `${Math.round((x / y) * 100)}%` : "-"), sum = (x: typeof paid) => x.reduce((s, i) => s + i.due, 0);
  const steps = n === "7" ? Array.from({ length: 7 }, (_, i) => [addDays(from, i), addDays(from, i)]) : Array.from({ length: Math.ceil(Number(n) / 7) + 1 }, (_, i) => { const s = addDays(weekStart(from), i * 7); return [s, addDays(s, 6)]; }).filter(([s]) => s <= today);
  const between = (iso: string, [s, e]: string[]) => dayKey(iso) >= s && dayKey(iso) <= e;
  const data = steps.map((s) => ({ label: fmtDate(s[0]).slice(0, 5), visits: a.filter((x) => between(x.at, s) && x.status === "completed").length, money: Math.round(sum(paid.filter((i) => between(i.paidAt!, s))) / 100_000) }));
  const depts = p.departments.map((d) => ({ name: l(d.name), n: a.filter((x) => p.doctor(x.doctorId).deptId === d.id && x.status === "completed").length })).sort((x, y) => y.n - x.n), top = Math.max(1, ...depts.map((d) => d.n));
  const kpi = (name: string, v: string, sub: string) => <Card key={name}><p className="text-sm text-ink2">{name}</p><p className="mt-2 text-2xl font-extrabold">{v}</p><p className="mt-1 text-xs text-ink3">{sub}</p></Card>;
  const chart = (title: string, k: "visits" | "money") => <Card title={title}><div className="h-64" role="img" aria-label={`${title}: ${data.map((d) => `${d.label} ${d[k]}`).join(", ")}`}><ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 500, height: 256 }}><ComposedChart data={data} margin={{ left: -8, right: 4, top: 4 }}><CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 4" /><XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} /><Tooltip cursor={{ fill: "#fff5f5" }} contentStyle={{ borderRadius: 12, border: "1px solid #f0e8e8", fontSize: 13 }} /><Bar dataKey={k} name={title} fill="#bc0003" radius={[5, 5, 0, 0]} maxBarSize={36} isAnimationActive={false} /></ComposedChart></ResponsiveContainer></div></Card>;
  return (
    <Page title={t("Statistika", "Статистика", "Overview")} sub={`${fmtDate(from)} – ${fmtDate(today)}`} action={<Pills label={t("Davr", "Период", "Period")} value={n} onChange={setN} items={[["7", t("7 kun", "7 дней", "7 days")], ["30", t("30 kun", "30 дней", "30 days")], ["60", t("60 kun", "60 дней", "60 days")]]} />}>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpi(t("Bugungi qabullar", "Приемы сегодня", "Visits today"), String(p.appointments.filter((x) => dayKey(x.at) === today && x.status !== "cancelled").length), t("bekor qilinganlarsiz", "без отмененных", "excluding cancelled"))}
        {kpi(t("Kelmay qolganlar", "Неявки", "No-shows"), pct(miss.length, happened.length), t(`${happened.length} tadan ${miss.length} ta`, `${miss.length} из ${happened.length}`, `${miss.length} of ${happened.length}`))}
        {kpi(t("Onlayn yozilish", "Онлайн-запись", "Booked online"), pct(a.filter((x) => x.online).length, a.length), t("portal orqali", "через портал", "through the portal"))}
        {kpi(t("Tushum", "Поступления", "Collected"), fmtMoney(sum(paid), lang), t("bemorlar to‘lagan", "оплатили пациенты", "paid by patients"))}
        {kpi(t("Yig‘ilmagan qarz", "Задолженность", "Outstanding"), fmtMoney(sum(debt), lang), t(`${debt.length} ta hisob`, `Счетов: ${debt.length}`, `${debt.length} invoices`))}
      </div>
      {a.length ? <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">{chart(t("O‘tgan qabullar soni", "Проведенные приемы", "Completed visits"), "visits")}{chart(t("Tushum, ming so‘m", "Поступления, тыс. сум", "Collected, thousand UZS"), "money")}
        <Card className="xl:col-span-2" title={t("Bo‘limlar bo‘yicha", "По отделениям", "By department")}><div className="space-y-3">{depts.map((d) => <div key={d.name} className="grid grid-cols-[110px_1fr_32px] items-center gap-3 text-sm"><span className="truncate">{d.name}</span><span className="h-2.5 rounded-full bg-mutebg"><span className="block h-full rounded-full bg-primary" style={{ width: `${(d.n / top) * 100}%` }} /></span><b className="text-right">{d.n}</b></div>)}</div></Card></div> : <Card><Empty title={t("Bu davrda ma’lumot yo‘q", "За этот период данных нет", "No data for this period")} /></Card>}
    </Page>
  );
}
