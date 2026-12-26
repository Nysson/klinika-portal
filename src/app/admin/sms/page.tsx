"use client";
import { useState } from "react";
import { Badge, Button, Card, Empty, Page, Pills, TextArea, useAction } from "@/components/ui";
import { smsParts } from "@/lib/domain";
import { usePortal, useT } from "@/lib/store";
import { fmtDate, fmtTime } from "@/lib/time";
import { api, type Lang, type SmsKey } from "@/services";

export default function Sms() {
  const { t } = useT();
  const p = usePortal();
  const [tab, setTab] = useState<"log" | "tpl">("log");
  const names: Record<SmsKey, string> = { booked: t("Qabul tasdig‘i", "Подтверждение записи", "Booking confirmation"), remind24: t("24 soat oldin", "За 24 часа", "24 hours before"), remind2: t("2 soat oldin", "За 2 часа", "2 hours before"), moved: t("Qabul ko‘chirildi", "Прием перенесен", "Visit moved"), cancelled: t("Qabul bekor bo‘ldi", "Прием отменен", "Visit cancelled"), lab: t("Tahlil tayyor", "Анализ готов", "Lab ready"), rx: t("Retsept holati", "Статус рецепта", "Prescription status"), billing: t("To‘lov eslatmasi", "Напоминание об оплате", "Payment reminder"), checkin: t("Check-in taklifi", "Приглашение к анкете", "Check-in invite") };
  return (
    <Page title="SMS" sub={t("Demoda SMS haqiqatan yuborilmaydi, faqat jurnalga yoziladi", "В демо SMS не отправляются, только пишутся в журнал", "The demo only logs messages, nothing is actually sent")}>
      <div className="mb-5"><Pills label="SMS" value={tab} onChange={setTab} items={[["log", `${t("Jurnal", "Журнал", "Log")} (${p.sms.length})`], ["tpl", t("Shablonlar", "Шаблоны", "Templates")]]} /></div>
      {tab === "log" ? <Card className="divide-y divide-line py-1">{p.sms.slice(0, 100).map((s) => <div key={s.id} className="py-4 text-sm"><p className="mb-1 flex flex-wrap items-center gap-2"><b>{s.phone}</b><Badge tone="red">{names[s.key]}</Badge><span className="text-xs text-ink3">{fmtDate(s.at)}, {fmtTime(s.at)}</span></p><p className="text-ink2">{s.text}</p></div>)}{!p.sms.length && <Empty title={t("Hali SMS yo‘q", "SMS пока нет", "No messages yet")} />}</Card>
        : <><p className="mb-4 rounded-xl bg-warnbg p-4 text-sm text-warn">{t("O‘rniga ma’lumot qo‘yiladi:", "Подставляются данные:", "Placeholders:")} {"{clinic} {date} {time} {link}"}. {t("Tashxis, dori nomi va tahlil qiymatini yozmang: SMS bloklangan ekranda ham ko‘rinadi.", "Не пишите диагноз, лекарство и значения анализов: SMS видно на заблокированном экране.", "Leave out diagnoses, drug names and values: texts show on a locked screen.")}</p><div className="grid grid-cols-1 gap-5 lg:grid-cols-2">{(Object.keys(names) as SmsKey[]).map((k) => <Tpl key={k} k={k} name={names[k]} />)}</div></>}
    </Page>
  );
}
function Tpl({ k, name }: { k: SmsKey; name: string }) {
  const { t } = useT();
  const { templates } = usePortal();
  const { busy, run } = useAction();
  const [v, setV] = useState(templates[k]), [lg, setLg] = useState<Lang>("uz");
  const s = smsParts(v[lg]);
  return <Card title={name}><Pills label={t("Til", "Язык", "Language")} value={lg} onChange={setLg} items={[["uz", "O‘z"], ["ru", "Ру"], ["en", "En"]]} /><TextArea wrap="mt-3" label={t("Matn", "Текст", "Text")} value={v[lg]} maxLength={400} onChange={(e) => setV({ ...v, [lg]: e.target.value })} /><div className="mt-3 flex items-center justify-between gap-3"><span className="text-xs text-ink3">{t(`${s.chars} belgi, ${s.parts} ta SMS`, `Символов: ${s.chars}, SMS: ${s.parts}`, `${s.chars} characters, ${s.parts} SMS`)}</span><Button size="sm" busy={busy} disabled={!v[lg].trim() || v === templates[k]} onClick={() => run(() => api.saveTemplate(k, v), t("Saqlandi", "Сохранено", "Saved"))}>{t("Saqlash", "Сохранить", "Save")}</Button></div></Card>;
}
