"use client";
import { ShieldCheck } from "lucide-react";
import { Badge, Button, Card, Empty, FileChip, Page, useAction } from "@/components/ui";
import { usePortal, useT } from "@/lib/store";
import { fmtDate } from "@/lib/time";
import { api } from "@/services";

export default function Policies() {
  const { t } = useT();
  const p = usePortal();
  const { busy, run } = useAction();
  const list = [...p.policies].sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));
  return (
    <Page width="max-w-4xl" title={t("Sug‘urta tekshiruvi", "Проверка полисов", "Policy checks")}>
      <div className="space-y-3">{list.map((x) => <Card key={x.id} className="flex flex-wrap items-center gap-4"><span className="grid size-11 place-items-center rounded-xl bg-soft text-primary"><ShieldCheck className="size-5" /></span><div className="min-w-52 flex-1"><p className="font-bold">{p.person(x.patientId).name}</p><p className="text-sm text-ink2">{x.company}, {x.program}</p><p className="font-mono text-xs text-ink3">{x.number} · {fmtDate(x.to)}</p>{x.files.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{x.files.map((f) => <FileChip key={f.id} file={f} />)}</div>}</div>{x.status === "pending" ? <div className="flex gap-2"><Button size="sm" disabled={busy} onClick={() => run(() => api.resolvePolicy(x.id, true), t("Tasdiqlandi", "Подтверждено", "Approved"))}>{t("Tasdiqlash", "Подтвердить", "Approve")}</Button><Button size="sm" variant="outline" disabled={busy} onClick={() => run(() => api.resolvePolicy(x.id, false), t("Rad etildi", "Отклонено", "Declined"))}>{t("Rad etish", "Отклонить", "Decline")}</Button></div> : <Badge tone={x.status === "verified" ? "ok" : x.status === "rejected" ? "bad" : "mute"}>{x.status === "verified" ? t("Tasdiqlangan", "Подтвержден", "Verified") : x.status === "rejected" ? t("Tasdiqlanmadi", "Не подтвержден", "Rejected") : t("Tekshirilmagan", "Не проверен", "Not verified")}</Badge>}</Card>)}</div>
      {!list.length && <Card><Empty icon={ShieldCheck} title={t("Polis yo‘q", "Полисов нет", "No policies")} /></Card>}
    </Page>
  );
}
