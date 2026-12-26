"use client";
import { Pill } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Card, Empty, Input, Modal, Page, useAction } from "@/components/ui";
import { usePortal, useT } from "@/lib/store";
import { fmtDate } from "@/lib/time";
import { api } from "@/services";

export default function Requests() {
  const { t } = useT();
  const p = usePortal();
  const { busy, run } = useAction();
  const [no, setNo] = useState("");
  const act = { refill: t("Qayta yozdirish", "Повторный рецепт", "Refill"), renew: t("Muddatini uzaytirish", "Продление", "Renewal"), pharmacy: t("Dorixonaga yuborish", "Отправка в аптеку", "Send to pharmacy") };
  const list = [...p.rxRequests].sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending") || b.at.localeCompare(a.at));
  return (
    <Page width="max-w-4xl" title={t("Retsept so‘rovlari", "Запросы рецептов", "Prescription requests")}>
      <div className="space-y-3">{list.map((q) => { const r = p.prescriptions.find((x) => x.id === q.rxId); return (
        <Card key={q.id} className="flex flex-wrap items-center gap-4"><span className="grid size-11 place-items-center rounded-xl bg-soft text-primary"><Pill className="size-5" /></span><div className="min-w-48 flex-1"><p className="font-bold">{p.person(q.patientId).name}</p><p className="text-sm text-ink2">{act[q.action]}: {r?.name} {r?.dose}{q.pharmacy && `, ${q.pharmacy}`}</p><p className="text-xs text-ink3">{fmtDate(q.at)} · {t("qoldi", "осталось", "left")}: {r?.refills}{q.reason && ` · ${q.reason}`}</p></div>
          {q.status === "pending" ? <div className="flex gap-2"><Button size="sm" disabled={busy} onClick={() => run(() => api.resolveRx(q.id, true), t("Tasdiqlandi", "Одобрено", "Approved"))}>{t("Tasdiqlash", "Одобрить", "Approve")}</Button><Button size="sm" variant="outline" disabled={busy} onClick={() => setNo(q.id)}>{t("Rad etish", "Отклонить", "Decline")}</Button></div> : <Badge tone={q.status === "approved" ? "ok" : "bad"}>{q.status === "approved" ? t("Tasdiqlangan", "Одобрено", "Approved") : t("Rad etilgan", "Отклонено", "Declined")}</Badge>}</Card>); })}</div>
      {!list.length && <Card><Empty icon={Pill} title={t("So‘rov yo‘q", "Запросов нет", "No requests")} /></Card>}
      <Modal open={!!no} onClose={() => setNo("")} title={t("Rad etish sababi", "Причина отказа", "Reason for declining")}><form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const r = String(new FormData(e.currentTarget).get("r")); if (await run(() => api.resolveRx(no, false, r), t("Rad etildi", "Отклонено", "Declined"))) setNo(""); }}><Input name="r" required maxLength={200} label={t("Bemor ko‘radi", "Увидит пациент", "Visible to the patient")} /><Button type="submit" full busy={busy}>{t("Yuborish", "Отправить", "Send")}</Button></form></Modal>
    </Page>
  );
}
