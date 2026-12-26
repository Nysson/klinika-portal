"use client";
import { Download, FlaskConical } from "lucide-react";
import { useState } from "react";
import { Button, Card, Empty, LinkBtn, Page, Pills, useAction } from "@/components/ui";
import { LabBadge, RangeBar, Trends } from "@/features/labs";
import { labStatus } from "@/lib/domain";
import { fmtNum } from "@/lib/format";
import { downloadPdf } from "@/lib/pdf";
import { usePatient, useT } from "@/lib/store";
import { fmtDate } from "@/lib/time";
import type { LabResult } from "@/services";

export default function Labs() {
  const { t, l, lang } = useT();
  const p = usePatient();
  const { busy, run } = useAction();
  const [m, setM] = useState<"3" | "6" | "12">("6");
  const labs = [...p.labs].sort((a, b) => b.at.localeCompare(a.at));
  const status = (r: LabResult) => ({ normal: t("me’yorda", "норма", "normal"), watch: t("diqqat", "внимание", "monitor"), abnormal: t("me’yordan tashqari", "вне нормы", "out of range") })[labStatus(r)];
  const pdf = (rs: LabResult[], name: string) => run(() => downloadPdf(name, {
    title: t("Tahlil natijalari", "Результаты анализов", "Lab results"), subtitle: `${p.me.name}, ${p.me.card}`,
    rows: rs.map((r) => [`${l(r.name)}, ${fmtDate(r.at)}`, `${fmtNum(r.value, lang)} ${r.unit} (${status(r)}). ${t("Me’yor", "Норма", "Range")}: ${r.min ?? "-"}–${r.max ?? "-"}`]),
    sections: rs.filter((r) => l(r.comment)).map((r) => ({ title: `${l(r.name)}: ${p.doctor(r.doctorId).name}`, text: l(r.comment) })),
  }));
  return (
    <Page title={t("Tahlillar", "Анализы", "Lab results")} sub={t("Dinamika, me’yor va shifokor izohi", "Динамика, нормы и комментарии врача", "Trends, ranges, and physician commentary")} action={<Button variant="outline" busy={busy} disabled={!labs.length} onClick={() => pdf(labs, t("Tahlillar", "Анализы", "Labs"))}><Download className="size-4" />{t("Hammasini yuklash", "Скачать все", "Download all")}</Button>}>
      <div className="mb-5"><Pills label={t("Davr", "Период", "Period")} value={m} onChange={setM} items={[["3", t("3 oy", "3 месяца", "3 months")], ["6", t("6 oy", "6 месяцев", "6 months")], ["12", t("1 yil", "1 год", "1 year")]]} /></div>
      <Trends vitals={p.vitals} months={Number(m)} />
      <h2 className="mt-8 mb-3 text-lg font-bold">{t("Alohida natijalar", "Отдельные результаты", "Individual results")}</h2>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {labs.map((r) => (
          <Card key={r.id} className="flex flex-col">
            <div className="flex items-start justify-between gap-3"><div><h3 className="font-bold">{l(r.name)}</h3><p className="text-xs text-ink3">{fmtDate(r.at)}</p></div><LabBadge r={r} /></div>
            <p className="mt-3"><b className="text-3xl font-extrabold">{fmtNum(r.value, lang)}</b> <span className="text-sm text-ink2">{r.unit}</span></p>
            <RangeBar r={r} />
            {l(r.comment) && <p className="mt-4 rounded-xl bg-inset p-3 text-sm"><b className="block text-xs text-ink3">{p.doctor(r.doctorId).name}</b>{l(r.comment)}</p>}
            <div className="mt-auto flex flex-wrap gap-2 pt-4"><Button size="sm" variant="outline" onClick={() => pdf([r], l(r.name))}><Download className="size-4" />PDF</Button>{labStatus(r) !== "normal" && <LinkBtn size="sm" variant="soft" href={`/messages?doctor=${r.doctorId}`}>{t("Shifokorga yozish", "Написать врачу", "Message doctor")}</LinkBtn>}</div>
          </Card>
        ))}
      </div>
      {!labs.length && <Card><Empty icon={FlaskConical} title={t("Natijalar hali yo‘q", "Результатов пока нет", "No results yet")} text={t("Tayyor bo‘lganda SMS keladi.", "Когда будут готовы, придет SMS.", "We will text you when they are ready.")} /></Card>}
    </Page>
  );
}
