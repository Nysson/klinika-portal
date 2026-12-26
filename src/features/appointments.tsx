"use client";
import { useMemo, useState } from "react";
import { Badge, Button, Input, Modal, cx, useAction, type Tone } from "@/components/ui";
import { freeSlots } from "@/lib/domain";
import { usePortal, useNow, useT } from "@/lib/store";
import { WD, addDays, dayKey, dow, fmtDate, fmtTime } from "@/lib/time";
import { api, type Appointment, type Doctor } from "@/services";

export function ApptBadge({ a }: { a: Appointment }) {
  const { t } = useT();
  const now = useNow();
  const past = a.status === "upcoming" && Date.parse(a.at) < now - 1_800_000;
  const m: Record<Appointment["status"], [Tone, string]> = {
    upcoming: past ? ["warn", t("Yakunlanmagan", "Не завершен", "Not closed")] : a.confirmed ? ["ok", t("Tasdiqlangan", "Подтвержден", "Confirmed")] : ["red", t("Kutilmoqda", "Ожидается", "Upcoming")],
    completed: ["mute", t("O‘tgan", "Завершен", "Completed")],
    cancelled: ["bad", t("Bekor qilingan", "Отменен", "Cancelled")],
    noshow: ["bad", t("Kelmadi", "Не пришел", "No-show")],
  };
  return <Badge tone={m[a.status][0]}>{m[a.status][1]}</Badge>;
}

/** Yaqin 21 kun ichidan kun tanlash. Bo'sh vaqti yo'q kunlar o'chiq. */
export function DayPicker({ doctor, value, onChange }: { doctor: Doctor; value: string; onChange: (d: string) => void }) {
  const { lang, t } = useT();
  const { busy } = usePortal(), now = useNow();
  const days = useMemo(() => { const s = dayKey(now); return Array.from({ length: 21 }, (_, i) => addDays(s, i)).map((d) => ({ d, n: freeSlots(doctor, d, busy, now).length })); }, [doctor, busy, now]);
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-2">
      {days.map(({ d, n }) => (
        <button key={d} type="button" disabled={!n} aria-pressed={d === value} onClick={() => onChange(d)}
          className={cx("rounded-xl border py-2 text-center transition", d === value ? "border-primary bg-soft text-deep ring-1 ring-primary" : n ? "border-line2 bg-white hover:border-primary/40" : "border-line bg-inset text-ink3 opacity-60")}>
          <span className="block text-xs">{WD[lang][dow(d)]}</span><span className="block text-base font-bold">{fmtDate(d).slice(0, 5)}</span><span className="block text-[11px]">{n ? `${n} ${t("ta", "мест", "free")}` : "-"}</span>
        </button>
      ))}
    </div>
  );
}
export function TimePicker({ doctor, day, value, onChange, suggest }: { doctor: Doctor; day: string; value: string; onChange: (at: string) => void; suggest?: boolean }) {
  const { t } = useT();
  const { busy } = usePortal(), now = useNow();
  const slots = freeSlots(doctor, day, busy, now);
  const btns = (a: string[]) => <div className="grid grid-cols-[repeat(auto-fill,minmax(80px,1fr))] gap-2">{a.map((s) => <button key={s} type="button" aria-pressed={s === value} onClick={() => onChange(s)} className={cx("h-11 rounded-xl border text-sm font-semibold", s === value ? "border-primary bg-primary text-white" : "border-line2 bg-white hover:border-primary/40")}>{fmtTime(s)}</button>)}</div>;
  if (!slots.length) return <p className="py-6 text-center text-sm text-ink2">{t("Bu kunda bo‘sh vaqt qolmadi", "На этот день мест нет", "No free times on this day")}</p>;
  if (!suggest) return btns(slots);
  return (
    <div className="space-y-5">
      <div><p className="mb-2 text-sm font-semibold">{t("Eng yaqin vaqtlar", "Ближайшее время", "Recommended")}</p>{btns(slots.slice(0, 3))}</div>
      {slots.length > 3 && <div><p className="mb-2 text-sm font-semibold">{t("Boshqa bo‘sh vaqtlar", "Другое свободное время", "Other available times")}</p>{btns(slots.slice(3))}</div>}
    </div>
  );
}

export function RescheduleModal({ a, onClose }: { a: Appointment | null; onClose: () => void }) {
  const { t } = useT();
  return <Modal open={!!a} onClose={onClose} wide title={t("Qabulni ko‘chirish", "Перенести прием", "Reschedule visit")}>{a && <Reschedule a={a} onClose={onClose} />}</Modal>;
}
function Reschedule({ a, onClose }: { a: Appointment; onClose: () => void }) {
  const { t } = useT();
  const p = usePortal(), d = p.doctor(a.doctorId);
  const [day, setDay] = useState(""), [at, setAt] = useState("");
  const { busy, run } = useAction();
  return (
    <div className="space-y-5">
      <p className="text-sm text-ink2">{d.name}. {t("Hozirgi vaqt", "Текущее время", "Current time")}: {fmtDate(a.at)}, {fmtTime(a.at)}</p>
      <DayPicker doctor={d} value={day} onChange={(x) => { setDay(x); setAt(""); }} />
      {day && <TimePicker doctor={d} day={day} value={at} onChange={setAt} />}
      <Button full busy={busy} disabled={!at} onClick={async () => { if (await run(() => api.reschedule(a.id, at), t("Qabul ko‘chirildi", "Прием перенесен", "Visit rescheduled"))) onClose(); else setAt(""); }}>{t("Ko‘chirish", "Перенести", "Reschedule")}</Button>
    </div>
  );
}
export function CancelModal({ a, onClose }: { a: Appointment | null; onClose: () => void }) {
  const { t } = useT();
  const { busy, run } = useAction();
  return (
    <Modal open={!!a} onClose={onClose} title={t("Qabulni bekor qilish", "Отменить прием", "Cancel visit")}>
      <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const r = String(new FormData(e.currentTarget).get("r")); if (a && await run(() => api.cancel(a.id, r), t("Qabul bekor qilindi", "Прием отменен", "Visit cancelled"))) onClose(); }}>
        <Input name="r" required maxLength={200} label={t("Sababi", "Причина", "Reason")} />
        <Button type="submit" full busy={busy}>{t("Bekor qilish", "Отменить прием", "Cancel visit")}</Button>
      </form>
    </Modal>
  );
}
