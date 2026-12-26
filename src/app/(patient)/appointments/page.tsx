"use client";
import { ChevronLeft, ChevronRight, MapPin, Plus, Video } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Avatar, Button, Card, Empty, Inset, LinkBtn, Modal, Page, Pills, cx, useAction } from "@/components/ui";
import { ApptBadge, CancelModal, RescheduleModal } from "@/features/appointments";
import { fmtMoney } from "@/lib/format";
import { downloadIcs, downloadPdf } from "@/lib/pdf";
import { useNow, usePatient, useT } from "@/lib/store";
import { MONTHS_NOM, WD, WEEK_ORDER, addDays, monthStart, dayKey, dow, fmtDate, fmtDay, fmtTime, fmtWeekday, weekStart } from "@/lib/time";
import type { Appointment } from "@/services";

export default function P() { return <Suspense><Appointments /></Suspense>; }

function Appointments() {
  const { t, l, lang } = useT();
  const p = usePatient(), now = useNow(), today = dayKey(now);
  const { run } = useAction();
  const [view, setView] = useState<"month" | "week" | "day">("month"), [cur, setCur] = useState(today);
  const [openId, setOpenId] = useState(useSearchParams().get("id") ?? ""), [move, setMove] = useState<Appointment | null>(null), [drop, setDrop] = useState<Appointment | null>(null);
  const shift = (n: number) => setCur(view === "month" ? monthStart(cur, n) : addDays(cur, view === "week" ? n * 7 : n));
  const [y, m] = cur.split("-").map(Number);
  const first = `${cur.slice(0, 7)}-01`, start = view === "month" ? weekStart(first) : view === "week" ? weekStart(cur) : cur;
  const last = addDays(monthStart(first, 1), -1);
  const cells = view === "month" ? Math.ceil((((dow(first) + 6) % 7) + Number(last.slice(8))) / 7) * 7 : 7;
  const days = Array.from({ length: cells }, (_, i) => addDays(start, i));
  const on = (d: string) => p.appointments.filter((a) => dayKey(a.at) === d && a.status !== "cancelled").sort((a, b) => a.at.localeCompare(b.at));
  const label = view === "month" ? `${MONTHS_NOM[lang][m - 1]} ${y}` : view === "week" ? `${fmtDay(start, lang)} – ${fmtDay(addDays(start, 6), lang)}` : `${fmtWeekday(cur, lang)}, ${fmtDay(cur, lang)}`;
  const sorted = [...p.appointments].sort((a, b) => a.at.localeCompare(b.at));
  const list = [...sorted.filter((a) => a.status === "upcoming"), ...sorted.filter((a) => a.status !== "upcoming").reverse()];
  const place = (a: Appointment) => a.kind === "video" ? <><Video className="size-3.5" />{t("Video qabul", "Видеоприем", "Video visit")}</> : <><MapPin className="size-3.5" />{p.clinic.address}</>;
  const chip = (a: Appointment, full?: boolean) => (
    <button key={a.id} type="button" onClick={() => setOpenId(a.id)} title={p.doctor(a.doctorId).name} className={cx("block w-full truncate rounded-md py-1 text-center text-[10px] font-semibold sm:px-1.5 sm:text-left sm:text-[11px]", a.status === "upcoming" ? "bg-primary text-white" : "bg-mutebg text-mute", full && "rounded-xl px-4 py-3 text-left text-sm sm:px-4 sm:text-sm")}>{fmtTime(a.at)}{full && ` · ${p.doctor(a.doctorId).name}`}</button>
  );
  const a = p.appointments.find((x) => x.id === openId), d = a && p.doctor(a.doctorId);
  const live = a?.status === "upcoming" && Date.parse(a.at) > now;

  return (
    <Page title={t("Qabullar", "Приемы", "Appointments")} sub={t("Tashriflar va video qabullar", "Визиты и видеоприемы", "Manage visits, video consults, and scheduling")} action={<LinkBtn href="/appointments/book"><Plus className="size-4" />{t("Qabulga yozilish", "Записаться", "Book appointment")}</LinkBtn>}>
      <div className="mb-5"><Pills label={t("Ko‘rinish", "Вид", "View")} value={view} onChange={setView} items={[["month", t("Oy", "Месяц", "Month")], ["week", t("Hafta", "Неделя", "Week")], ["day", t("Kun", "День", "Day")]]} /></div>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card className="p-3 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <button type="button" onClick={() => shift(-1)} aria-label={t("Oldingi", "Назад", "Previous")} className="grid size-11 place-items-center rounded-xl hover:bg-soft"><ChevronLeft className="size-4" /></button>
            <h2 aria-live="polite" className="text-lg font-bold">{label}</h2>
            <button type="button" onClick={() => shift(1)} aria-label={t("Keyingi", "Вперед", "Next")} className="grid size-11 place-items-center rounded-xl hover:bg-soft"><ChevronRight className="size-4" /></button>
          </div>
          {view === "day" ? <div className="min-h-60 space-y-2">{on(cur).map((x) => chip(x, true))}{!on(cur).length && <Empty title={t("Bu kunda qabul yo‘q", "На этот день приемов нет", "No visits on this day")} />}</div> : (
            <div className="grid grid-cols-7 gap-1">
              {WEEK_ORDER.map((w) => <span key={w} className="pb-2 text-center text-xs font-medium text-ink3">{WD[lang][w]}</span>)}
              {days.map((x) => (
                <div key={x} className={cx("min-w-0 rounded-xl p-1 sm:p-2", view === "month" ? "min-h-15 sm:min-h-18" : "min-h-48", x === today && "bg-soft")}>
                  <button type="button" onClick={() => { setCur(x); setView("day"); }} aria-label={fmtDate(x)} className={cx("mb-1 block min-w-6 rounded text-left text-[13px] font-semibold max-sm:w-full max-sm:text-center", x === today ? "text-primary" : view === "month" && x.slice(0, 7) !== cur.slice(0, 7) ? "text-ink3/60" : "text-ink2")}>{Number(x.slice(8))}</button>
                  <div className="space-y-1">{on(x).map((k) => chip(k))}</div>
                </div>
              ))}
            </div>
          )}
        </Card>
        <section>
          <h2 className="mb-3 font-bold">{t("Kelgusi va o‘tgan", "Предстоящие и прошедшие", "Upcoming & recent")}</h2>
          <div className="space-y-3">
            {list.map((x) => (
              <button key={x.id} type="button" onClick={() => setOpenId(x.id)} className="block w-full rounded-2xl border border-line bg-white p-4 text-left shadow-card transition hover:border-primary/30">
                <span className="flex items-start justify-between gap-2"><b>{p.doctor(x.doctorId).name}</b><ApptBadge a={x} /></span>
                <span className="block text-sm text-ink2">{l(p.dept(p.doctor(x.doctorId).deptId).name)}</span>
                <span className="mt-2 block text-sm font-semibold">{fmtDate(x.at)}, {fmtTime(x.at)}</span>
                <span className="mt-1 flex items-center gap-1.5 text-xs text-ink3">{place(x)}</span>
              </button>
            ))}
            {!list.length && <Card><Empty title={t("Hali qabul yo‘q", "Приемов пока нет", "No visits yet")} /></Card>}
          </div>
        </section>
      </div>
      <Modal open={!!a} onClose={() => setOpenId("")} title={t("Qabul", "Прием", "Appointment")}>
        {a && d && (
          <div className="space-y-4">
            <div className="flex items-center gap-3"><Avatar name={d.name} className="size-12" /><div className="flex-1"><p className="font-bold">{d.name}</p><p className="text-sm text-ink2">{l(p.dept(d.deptId).name)}</p></div><ApptBadge a={a} /></div>
            <div className="grid grid-cols-2 gap-2"><Inset label={t("Sana", "Дата", "Date")}>{fmtWeekday(a.at, lang)}, {fmtDate(a.at)}</Inset><Inset label={t("Vaqt", "Время", "Time")}>{fmtTime(a.at)}</Inset><Inset label={t("Narxi", "Цена", "Price")}>{fmtMoney(a.price, lang)}</Inset><Inset label={t("Sabab", "Причина", "Reason")}>{l(a.reason) || "-"}</Inset></div>
            {a.cancelReason && <p className="text-sm text-ink2">{t("Bekor qilish sababi", "Причина отмены", "Cancelled because")}: {a.cancelReason}</p>}
            <p className="flex items-center gap-2 text-sm text-ink2">{place(a)}</p>
            <div className="grid grid-cols-2 gap-2 max-sm:grid-cols-1">
              {live && <>
                {a.kind === "video" ? <LinkBtn href="/video">{t("Video xonaga", "В видеокомнату", "Go to video room")}</LinkBtn> : <LinkBtn href="/check-in">{t("Anketa", "Анкета", "Check in")}</LinkBtn>}
                <Button variant="soft" onClick={() => { setOpenId(""); setMove(a); }}>{t("Ko‘chirish", "Перенести", "Reschedule")}</Button>
                <Button variant="outline" onClick={() => downloadIcs(d.name, a.at, a.kind === "video" ? "Video" : p.clinic.address)}>{t("Kalendarga", "В календарь", "Add to calendar")}</Button>
              </>}
              <Button variant="outline" onClick={() => run(() => downloadPdf(t("Qabul", "Прием", "Visit"), { title: t("Qabul ma’lumoti", "Информация о приеме", "Visit summary"), subtitle: p.me.name, rows: [[t("Shifokor", "Врач", "Doctor"), d.name], [t("Bo‘lim", "Отделение", "Department"), l(p.dept(d.deptId).name)], [t("Sana", "Дата", "Date"), `${fmtDate(a.at)}, ${fmtTime(a.at)}`], [t("Sabab", "Причина", "Reason"), l(a.reason)], [t("Narxi", "Цена", "Price"), fmtMoney(a.price, lang)]] }))}>{t("PDF yuklash", "Скачать PDF", "Download PDF")}</Button>
            </div>
            {live && <Button variant="ghost" full onClick={() => { setOpenId(""); setDrop(a); }}>{t("Qabulni bekor qilish", "Отменить прием", "Cancel visit")}</Button>}
          </div>
        )}
      </Modal>
      <RescheduleModal a={move} onClose={() => setMove(null)} /><CancelModal a={drop} onClose={() => setDrop(null)} />
    </Page>
  );
}
