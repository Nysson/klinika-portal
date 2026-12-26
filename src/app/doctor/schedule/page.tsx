"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, Card, Input, Page, Switch, cx, useAction } from "@/components/ui";
import { usePortal, useNow, useT } from "@/lib/store";
import { WD, WEEKDAYS, WEEK_ORDER, addDays, dayKey, dow, fmtDate, fmtDay, fmtTime, weekStart } from "@/lib/time";
import { api, type WeekHours } from "@/services";

export default function Schedule() {
  const { t, lang } = useT();
  const p = usePortal(), today = dayKey(useNow()), d = p.doctor(p.session.userId);
  const [w, setW] = useState(weekStart(today)), [hours, setHours] = useState<WeekHours>(d.hours), [off, setOff] = useState("");
  const { busy, run } = useAction();
  const set = (k: number, v: [string, string] | null) => setHours({ ...hours, [k]: v });
  const bad = Object.values(hours).some((h) => h && h[0] >= h[1]);
  const saveOff = (daysOff: string[]) => run(() => api.saveDoctor({ id: d.id, daysOff: daysOff.sort() }), t("Saqlandi", "Сохранено", "Saved"));
  const arrow = (n: number, I: typeof ChevronLeft, name: string) => <button type="button" aria-label={name} onClick={() => setW(addDays(w, n))} className="grid size-11 place-items-center rounded-xl hover:bg-soft"><I className="size-4" /></button>;
  return (
    <Page title={t("Jadval", "Расписание", "Schedule")}>
      <Card className="mb-6">
        <div className="mb-4 flex items-center justify-between">{arrow(-7, ChevronLeft, t("Oldingi hafta", "Прошлая неделя", "Previous week"))}<h2 className="font-bold">{fmtDay(w, lang)} – {fmtDay(addDays(w, 6), lang)}</h2>{arrow(7, ChevronRight, t("Keyingi hafta", "Следующая неделя", "Next week"))}</div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-7">{Array.from({ length: 7 }, (_, i) => addDays(w, i)).map((x) => { const list = p.appointments.filter((a) => dayKey(a.at) === x && a.status !== "cancelled").sort((a, b) => a.at.localeCompare(b.at)), h = d.daysOff.includes(x) ? null : d.hours[dow(x)]; return (
          <div key={x} className={cx("min-w-0 rounded-xl p-2 md:min-h-52", x === today ? "bg-soft" : "bg-inset")}><p className="text-sm font-bold">{WD[lang][dow(x)]}, {fmtDate(x).slice(0, 5)}</p><p className="mb-2 text-xs text-ink3">{h ? h.join("–") : t("Dam", "Выходной", "Off")}</p><div className="space-y-1">{list.map((a) => <Link key={a.id} href={`/doctor/patients?id=${a.patientId}`} className={cx("block truncate rounded-lg px-2 py-1.5 text-xs font-semibold", a.status === "upcoming" ? "bg-primary text-white" : "bg-mutebg text-mute")}>{fmtTime(a.at)} {p.person(a.patientId).name}</Link>)}</div></div>); })}</div>
      </Card>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-2">
        <Card title={t("Ish soatlari", "Рабочие часы", "Working hours")}>
          <div className="space-y-2">{WEEK_ORDER.map((k) => { const h = hours[k]; return <div key={k} className="flex min-h-11 flex-wrap items-center gap-3 text-sm"><Switch checked={!!h} label={WEEKDAYS[lang][k]} onChange={(v) => set(k, v ? ["09:00", "17:00"] : null)} /><span className="min-w-24 flex-1 font-medium">{WEEKDAYS[lang][k]}</span>{h ? <>{([0, 1] as const).map((i) => <input key={i} type="time" step={1800} value={h[i]} aria-label={`${WEEKDAYS[lang][k]} ${i ? t("tugash", "до", "to") : t("boshlanish", "с", "from")}`} onChange={(e) => e.target.value && set(k, i ? [h[0], e.target.value] : [e.target.value, h[1]])} className="h-10 w-26 rounded-lg border border-line2 px-1.5" />)}</> : <span className="text-ink3">{t("Dam", "Выходной", "Off")}</span>}</div>; })}</div>
          {bad && <p role="alert" className="mt-2 text-xs font-medium text-danger">{t("Tugash vaqti boshlanishidan keyin bo‘lsin", "Конец должен быть позже начала", "End time must be after start time")}</p>}
          <Button className="mt-4" busy={busy} disabled={bad} onClick={() => run(() => api.saveDoctor({ id: d.id, hours }), t("Saqlandi", "Сохранено", "Saved"))}>{t("Saqlash", "Сохранить", "Save")}</Button>
        </Card>
        <Card title={t("Dam olish kunlari", "Дни отдыха", "Days off")}><form className="flex items-end gap-2" onSubmit={async (e) => { e.preventDefault(); if (await saveOff([...new Set([...d.daysOff, off])])) setOff(""); }}><Input wrap="flex-1" type="date" required min={today} value={off} onChange={(e) => setOff(e.target.value)} label={t("Kun", "День", "Day")} /><Button type="submit" busy={busy}>{t("Qo‘shish", "Добавить", "Add")}</Button></form><p className="mt-2 text-xs text-ink3">{t("Bu kunga yangi yozilish yopiladi. Oldin yozilganlar joyida qoladi.", "Новая запись на этот день закроется. Уже записанные останутся.", "New bookings close for that day. Existing visits stay.")}</p><div className="mt-4 flex flex-wrap gap-2">{d.daysOff.map((x) => <Button key={x} size="sm" variant="soft" disabled={busy} aria-label={`${t("Olib tashlash", "Убрать", "Remove")} ${fmtDate(x)}`} onClick={() => saveOff(d.daysOff.filter((y) => y !== x))}>{fmtDate(x)} ×</Button>)}</div></Card>
      </div>
    </Page>
  );
}
