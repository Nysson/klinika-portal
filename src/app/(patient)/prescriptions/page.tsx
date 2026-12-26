"use client";
import { Bell, Pill, RefreshCw, Send } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Card, Empty, Inset, Modal, Page, Select, Switch, useAction } from "@/components/ui";
import { rxExpired } from "@/lib/domain";
import { useNow, usePatient, useT } from "@/lib/store";
import { fmtDate } from "@/lib/time";
import { api, type Prescription, type RxAction } from "@/services";

const PHARMACIES = ["Dorixona №1, Namuna ko‘chasi 5", "Dorixona №2, Bog‘ ko‘chasi 12", "Dorixona №3, Markaz 3"];

export default function Rx() {
  const { t, l } = useT();
  const p = usePatient(), now = useNow();
  const { busy, run } = useAction();
  const [send, setSend] = useState<Prescription | null>(null);
  const [ph, setPh] = useState(PHARMACIES[0]);
  const active = p.prescriptions.filter((r) => !rxExpired(r, now)), old = p.prescriptions.filter((r) => rxExpired(r, now));
  const ask = (r: Prescription, a: RxAction, pharmacy?: string) => run(() => api.requestRx(r.id, a, pharmacy), t("So‘rov shifokorga yuborildi", "Запрос отправлен врачу", "Request sent to your doctor"));
  const actName: Record<RxAction, string> = { refill: t("Qayta yozdirish", "Повтор", "Refill"), renew: t("Uzaytirish", "Продлить", "Renew"), pharmacy: t("Dorixona", "Аптека", "Pharmacy") };
  const item = (r: Prescription, expired: boolean) => {
    const q = p.rxRequests.find((x) => x.rxId === r.id), pending = q?.status === "pending";
    return (
      <Card key={r.id}>
        <div className="flex items-start gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-soft text-primary"><Pill className="size-5" /></span><div className="min-w-0 flex-1"><h2 className="text-lg leading-tight font-bold">{r.name}</h2><p className="text-sm font-semibold text-deep">{r.dose}</p></div><Badge tone={expired ? "bad" : r.refills > 1 ? "ok" : "warn"}>{expired ? t("Muddati o‘tgan", "Истек", "Expired") : t(`${r.refills} marta qoldi`, `Осталось: ${r.refills}`, `${r.refills} refill${r.refills === 1 ? "" : "s"}`)}</Badge></div>
        <p className="mt-3 text-sm text-ink2">{l(r.instructions)}</p>
        <div className="my-4 grid grid-cols-2 gap-3"><Inset label={t("Amal qiladi", "Действует до", "Expires")}>{fmtDate(r.expires)}</Inset><Inset label={t("Kim yozgan", "Назначил", "Prescribed by")}>{p.doctor(r.doctorId).name}</Inset></div>
        {!expired && <div className="mb-4 flex min-h-12 items-center gap-2 rounded-xl border border-line px-3 text-sm font-medium"><Bell className="size-4 shrink-0 text-primary" /><span className="flex-1">{t("Dori eslatmasi", "Напоминание", "Medication reminder")}</span>{r.reminder && <input type="time" aria-label={t("Eslatma vaqti", "Время напоминания", "Reminder time")} value={r.reminderTime} onChange={(e) => e.target.value && run(() => api.setReminder(r.id, true, e.target.value))} className="rounded-lg border border-line2 px-2 py-1 text-sm" />}<Switch checked={r.reminder} label={`${t("Eslatma", "Напоминание", "Reminder")}: ${r.name}`} onChange={(v) => run(() => api.setReminder(r.id, v, r.reminderTime))} /></div>}
        {pending ? <p className="rounded-xl bg-warnbg px-3 py-3 text-center text-sm font-semibold text-warn">{actName[q.action]}: {t("shifokor javobi kutilmoqda", "ожидает ответа врача", "waiting for your doctor")}</p> : (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(110px,1fr))] gap-2">
            {!expired && r.refills > 0 && <Button size="sm" variant="soft" disabled={busy} onClick={() => ask(r, "refill")}><RefreshCw className="size-4" />{actName.refill}</Button>}
            <Button size="sm" variant="outline" disabled={busy} onClick={() => ask(r, "renew")}>{actName.renew}</Button>
            {!expired && <Button size="sm" variant="outline" disabled={busy} onClick={() => setSend(r)}><Send className="size-4" />{actName.pharmacy}</Button>}
          </div>
        )}
        {q && !pending && <p className="mt-3 text-xs text-ink2">{actName[q.action]}: {q.status === "approved" ? <b className="text-ok">{t("tasdiqlandi", "одобрено", "approved")}</b> : <b className="text-deep">{t("rad etildi", "отклонено", "declined")}</b>}{q.reason && `. ${q.reason}`}</p>}
      </Card>
    );
  };
  return (
    <Page width="max-w-[1100px]" title={t("Retseptlar", "Рецепты", "Prescriptions")} sub={t("Dorilar, qayta yozdirish va eslatmalar", "Лекарства, повторы и напоминания", "Active medications, refills, and reminders")}>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">{active.map((r) => item(r, false))}</div>
      {!active.length && <Card><Empty icon={Pill} title={t("Faol retsept yo‘q", "Активных рецептов нет", "No active prescriptions")} /></Card>}
      {old.length > 0 && <><h2 className="mt-8 mb-3 text-lg font-bold">{t("Muddati o‘tganlar", "Истекшие", "Expired")}</h2><div className="grid grid-cols-1 gap-5 md:grid-cols-2">{old.map((r) => item(r, true))}</div></>}
      <Modal open={!!send} onClose={() => setSend(null)} title={t("Dorixonaga yuborish", "Отправить в аптеку", "Send to pharmacy")}>
        <div className="space-y-4"><p className="text-sm text-ink2">{send?.name} {send?.dose}</p><Select label={t("Dorixona", "Аптека", "Pharmacy")} value={ph} onChange={(e) => setPh(e.target.value)}>{PHARMACIES.map((x) => <option key={x}>{x}</option>)}</Select><Button full busy={busy} onClick={async () => { if (send && await ask(send, "pharmacy", ph)) setSend(null); }}>{t("Yuborish", "Отправить", "Send")}</Button></div>
      </Modal>
    </Page>
  );
}
