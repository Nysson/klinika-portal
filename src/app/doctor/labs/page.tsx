"use client";
import { FlaskConical, Plus } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Card, Empty, Page, Pills, TextArea, useAction } from "@/components/ui";
import { LabForm } from "@/features/clinical";
import { LabBadge } from "@/features/labs";
import { fmtNum } from "@/lib/format";
import { usePortal, useT } from "@/lib/store";
import { fmtDate } from "@/lib/time";
import { api, type LabResult } from "@/services";

export default function Labs() {
  const { t } = useT();
  const p = usePortal();
  const [f, setF] = useState<"new" | "done">("new"), [add, setAdd] = useState(false);
  const mine = p.labs.filter((r) => r.doctorId === p.session.userId), wait = mine.filter((r) => !r.released);
  const list = f === "new" ? wait : mine.filter((r) => r.released);
  return (
    <Page width="max-w-[1100px]" title={t("Tahlillar", "Анализы", "Lab results")} sub={t("Ochilmaguncha natijani bemor ko‘rmaydi", "Пациент не видит результат, пока вы его не откроете", "Patients see a result only after you release it")} action={<Button onClick={() => setAdd(true)}><Plus className="size-4" />{t("Natija kiritish", "Внести результат", "Add result")}</Button>}>
      <div className="mb-5"><Pills label={t("Holat", "Статус", "Status")} value={f} onChange={setF} items={[["new", `${t("Ochilmagan", "Не открыты", "To release")} (${wait.length})`], ["done", t("Ochilgan", "Открыты", "Released")]]} /></div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">{list.map((r) => <Item key={r.id} r={r} name={p.person(r.patientId).name} />)}</div>
      {!list.length && <Card><Empty icon={FlaskConical} title={t("Hammasi ko‘rib chiqilgan", "Все просмотрено", "All reviewed")} /></Card>}
      <LabForm key={String(add)} open={add} onClose={() => setAdd(false)} doctorId={p.session.userId} />
    </Page>
  );
}
function Item({ r, name }: { r: LabResult; name: string }) {
  const { t, l, lang } = useT();
  const { busy, run } = useAction();
  const [c, setC] = useState(l(r.comment));
  return (
    <Card>
      <div className="flex items-start justify-between gap-3"><div><p className="font-bold">{name}</p><p className="text-sm text-ink2">{l(r.name)}, {fmtDate(r.at)}</p></div><LabBadge r={r} /></div>
      <p className="my-3"><b className="text-2xl font-extrabold">{fmtNum(r.value, lang)}</b> <span className="text-sm text-ink2">{r.unit} · {t("me’yor", "норма", "range")} {r.min ?? "-"}–{r.max ?? "-"}</span></p>
      <TextArea label={t("Bemor uchun izoh", "Комментарий для пациента", "Comment for the patient")} value={c} maxLength={500} onChange={(e) => setC(e.target.value)} />
      <div className="mt-3 flex flex-wrap items-center gap-2">{!r.released && <Button size="sm" busy={busy} onClick={() => run(() => api.updateLab(r.id, c, true), t("Bemorga ochildi", "Открыто пациенту", "Released to patient"))}>{t("Bemorga ochish", "Открыть пациенту", "Release to patient")}</Button>}<Button size="sm" variant="outline" busy={busy} disabled={c === l(r.comment)} onClick={() => run(() => api.updateLab(r.id, c, false), t("Izoh saqlandi", "Комментарий сохранен", "Comment saved"))}>{t("Izohni saqlash", "Сохранить", "Save comment")}</Button>{r.released && <Badge tone="ok">{t("Ochilgan", "Открыт", "Released")}</Badge>}</div>
    </Card>
  );
}
