"use client";
import { ArrowLeft, FlaskConical, Pill } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Avatar, Badge, Button, Card, Empty, FileChip, Inset, LinkBtn, Page, Pills, SearchInput, card, cx } from "@/components/ui";
import { ApptBadge } from "@/features/appointments";
import { LabForm, RxForm, VisitForm } from "@/features/clinical";
import { LabBadge, Trends } from "@/features/labs";
import { matches, rxExpired, sortVitals } from "@/lib/domain";
import { fmtNum } from "@/lib/format";
import { usePortal, useNow, useT } from "@/lib/store";
import { ageOf, fmtDate, fmtTime } from "@/lib/time";
import type { Appointment } from "@/services";

export default function P() { return <Suspense><Patients /></Suspense>; }
function Patients() {
  const id = useSearchParams().get("id"), p = usePortal();
  return id && p.person(id) ? <Detail key={id} id={id} /> : <List />;
}
function List() {
  const { t } = useT();
  const p = usePortal(), now = useNow();
  const [q, setQ] = useState("");
  const list = p.patients.filter((x) => matches(q, x.name, x.card, x.phone.replace(/\s/g, "")));
  return (
    <Page title={t("Bemorlarim", "Мои пациенты", "My patients")} sub={t(`${p.patients.length} ta bemor`, `Пациентов: ${p.patients.length}`, `${p.patients.length} patients`)}>
      <SearchInput className="mb-5 max-w-md" value={q} onChange={setQ} placeholder={t("Ism, karta yoki telefon", "Имя, карта или телефон", "Name, card or phone")} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map((x) => { const last = p.visits.filter((v) => v.patientId === x.id).sort((a, b) => b.at.localeCompare(a.at))[0]; return <Link key={x.id} href={`/doctor/patients?id=${x.id}`} className={cx(card, "flex items-center gap-4 p-5 hover:border-primary/30")}><Avatar name={x.name} className="size-12" /><span className="min-w-0"><b className="block">{x.name}</b><span className="block text-sm text-ink2">{t(`${ageOf(x.birth, now)} yosh`, `Возраст: ${ageOf(x.birth, now)}`, `${ageOf(x.birth, now)} y.o.`)} · {x.card}</span><span className="block text-xs text-ink3">{last ? `${t("Oxirgi tashrif", "Последний визит", "Last visit")}: ${fmtDate(last.at)}` : t("Tibbiy yozuv yo‘q", "Записей нет", "No records")}</span></span></Link>; })}</div>
      {!list.length && <Card><Empty title={t("Bemor topilmadi", "Пациент не найден", "No patients found")} /></Card>}
    </Page>
  );
}
function Detail({ id }: { id: string }) {
  const { t, l, lang } = useT();
  const p = usePortal(), now = useNow(), me = p.person(id), docId = p.session.userId;
  const [tab, setTab] = useState<"history" | "labs" | "rx" | "checkin" | "docs">("history");
  const [form, setForm] = useState<"" | "lab" | "rx">(""), [done, setDone] = useState<Appointment | null>(null);
  const f = <T extends { patientId: string }>(a: T[]) => a.filter((x) => x.patientId === id);
  const appts = f(p.appointments).sort((a, b) => b.at.localeCompare(a.at)), ck = f(p.checkIns).filter((c) => c.doneAt).at(-1);
  const labels: Record<string, string> = { complaint: t("Shikoyat", "Жалоба", "Complaint"), since: t("Qachondan", "Как давно", "Since"), smoking: t("Chekish", "Курение", "Smoking"), medications: t("Dorilar", "Лекарства", "Medications"), allergies: t("Allergiya", "Аллергия", "Allergies"), emergencyName: t("Yaqin odam", "Контакт", "Emergency contact"), emergencyPhone: t("Telefoni", "Телефон", "Phone") };
  const none = <p className="text-sm text-ink2">{t("Ma’lumot yo‘q", "Данных нет", "Nothing here")}</p>;
  return (
    <Page title={me.name} sub={`${t(`${ageOf(me.birth, now)} yosh`, `Возраст: ${ageOf(me.birth, now)}`, `${ageOf(me.birth, now)} y.o.`)} · ${me.card} · ${me.phone}`} action={<><LinkBtn href="/doctor/patients" variant="ghost"><ArrowLeft className="size-4" />{t("Ro‘yxat", "Список", "List")}</LinkBtn><LinkBtn href={`/doctor/messages?patient=${id}`} variant="outline">{t("Yozish", "Написать", "Message")}</LinkBtn><Button variant="outline" onClick={() => setForm("lab")}><FlaskConical className="size-4" />{t("Tahlil", "Анализ", "Lab")}</Button><Button onClick={() => setForm("rx")}><Pill className="size-4" />{t("Retsept", "Рецепт", "Prescribe")}</Button></>}>
      {me.allergies && <p className="mb-5 rounded-xl bg-[#fef2f2] px-4 py-3 text-sm font-semibold text-[#c10007]">{labels.allergies}: {me.allergies}</p>}
      <div className="mb-5"><Pills label={t("Bo‘lim", "Раздел", "Section")} value={tab} onChange={setTab} items={[["history", t("Tarix", "История", "History")], ["labs", t("Tahlillar", "Анализы", "Labs")], ["rx", t("Retseptlar", "Рецепты", "Rx")], ["checkin", t("Anketa", "Анкета", "Check-in")], ["docs", t("Hujjatlar", "Документы", "Documents")]]} /></div>
      {tab === "history" && <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[1fr_1.4fr]">
        <Card title={t("Qabullar", "Приемы", "Visits")}><div className="space-y-2">{appts.slice(0, 12).map((a) => <div key={a.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-line p-3 text-sm"><span className="flex-1"><b>{fmtDate(a.at)}, {fmtTime(a.at)}</b><span className="block text-ink2">{l(a.reason)}</span></span><ApptBadge a={a} />{a.status === "upcoming" && <Button size="sm" variant="soft" onClick={() => setDone(a)}>{t("Yakunlash", "Завершить", "Complete")}</Button>}</div>)}{!appts.length && none}</div></Card>
        <Card title={t("Tibbiy yozuvlar", "Записи", "Records")}><div className="divide-y divide-line">{f(p.visits).sort((a, b) => b.at.localeCompare(a.at)).map((v) => <div key={v.id} className="space-y-1 py-4 text-sm first:pt-0"><p className="text-xs text-ink3">{fmtDate(v.at)} · {p.doctor(v.doctorId).name}</p><p className="text-base font-bold">{l(v.diagnosis)}</p><p>{l(v.treatment)}</p><p className="text-ink2">{l(v.notes)}</p>{v.files.length > 0 && <div className="flex flex-wrap gap-2 pt-1">{v.files.map((x) => <FileChip key={x.id} file={x} />)}</div>}</div>)}{!f(p.visits).length && none}</div></Card>
      </div>}
      {tab === "labs" && <div className="space-y-5"><Card>{f(p.labs).length ? <div className="divide-y divide-line">{f(p.labs).map((r) => <div key={r.id} className="flex flex-wrap items-center gap-3 py-3 text-sm first:pt-0"><span className="min-w-40 flex-1"><b>{l(r.name)}</b><span className="block text-xs text-ink3">{fmtDate(r.at)}</span></span><b>{fmtNum(r.value, lang)} {r.unit}</b><LabBadge r={r} />{!r.released && <Badge>{t("Yopiq", "Закрыт", "Unreleased")}</Badge>}</div>)}</div> : none}</Card><Trends vitals={sortVitals(f(p.vitals))} months={12} /></div>}
      {tab === "rx" && <Card>{f(p.prescriptions).length ? <div className="divide-y divide-line">{f(p.prescriptions).map((r) => <div key={r.id} className="flex flex-wrap items-center gap-3 py-3 text-sm first:pt-0"><span className="min-w-40 flex-1"><b>{r.name} {r.dose}</b><span className="block text-ink2">{l(r.instructions)}</span></span><span className="text-ink3">{fmtDate(r.expires)}</span><Badge tone={rxExpired(r, now) ? "bad" : "ok"}>{rxExpired(r, now) ? t("O‘tgan", "Истек", "Expired") : `×${r.refills}`}</Badge></div>)}</div> : none}</Card>}
      {tab === "checkin" && <Card>{ck ? <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{Object.entries(labels).map(([k, n]) => <Inset key={k} label={n}>{k === "smoking" ? (ck.data[k] === "yes" ? t("Ha", "Да", "Yes") : t("Yo‘q", "Нет", "No")) : ck.data[k] || "-"}</Inset>)}{ck.idFile && <Inset label={t("Hujjat", "Документ", "ID")}><FileChip file={ck.idFile} /></Inset>}{ck.signature && <Inset label={t("Imzo", "Подпись", "Signature")}><img src={ck.signature} alt="" className="h-16" /></Inset>}</div> : none}</Card>}
      {tab === "docs" && <Card>{f(p.docs).length ? <div className="flex flex-wrap gap-2">{f(p.docs).map((d) => <FileChip key={d.id} file={d.file} />)}</div> : none}</Card>}
      <LabForm key={`l${form}`} open={form === "lab"} onClose={() => setForm("")} patientId={id} doctorId={docId} /><RxForm open={form === "rx"} onClose={() => setForm("")} patientId={id} doctorId={docId} /><VisitForm a={done} onClose={() => setDone(null)} />
    </Page>
  );
}
