"use client";
import { Headset } from "lucide-react";
import { Badge, Button, Card, Empty, Page, TextArea, useAction } from "@/components/ui";
import { usePortal, useT } from "@/lib/store";
import { fmtDate } from "@/lib/time";
import { api } from "@/services";

export default function Support() {
  const { t } = useT();
  const p = usePortal();
  const { busy, run } = useAction();
  const list = [...p.tickets].sort((a, b) => Number(b.status === "open") - Number(a.status === "open"));
  return (
    <Page width="max-w-4xl" title={t("Yordam so‘rovlari", "Обращения", "Support requests")}>
      <div className="space-y-4">{list.map((x) => <Card key={x.id}><div className="flex items-start justify-between gap-3"><div><p className="font-bold">{x.subject}</p><p className="text-xs text-ink3">{p.person(x.patientId).name} · {fmtDate(x.at)}</p></div><Badge tone={x.status === "open" ? "warn" : "ok"}>{x.status === "open" ? t("Javob kutyapti", "Ждет ответа", "Open") : t("Javob berilgan", "Отвечено", "Answered")}</Badge></div><p className="my-3 text-sm">{x.text}</p>{x.reply ? <p className="rounded-xl bg-inset p-3 text-sm">{x.reply}</p> : <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); const r = String(new FormData(e.currentTarget).get("r")).trim(); if (r) void run(() => api.replyTicket(x.id, r), t("Javob yuborildi", "Ответ отправлен", "Reply sent")); }}><TextArea name="r" required maxLength={1000} label={t("Javob", "Ответ", "Reply")} /><Button type="submit" size="sm" busy={busy}>{t("Yuborish", "Отправить", "Send")}</Button></form>}</Card>)}</div>
      {!list.length && <Card><Empty icon={Headset} title={t("So‘rov yo‘q", "Обращений нет", "No requests")} /></Card>}
    </Page>
  );
}
