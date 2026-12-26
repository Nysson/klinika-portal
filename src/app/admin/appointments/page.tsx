"use client";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Button, Modal, Page, SearchInput, Select, TextArea, useAction } from "@/components/ui";
import { Table } from "@/features/admin";
import { ApptBadge, CancelModal, DayPicker, RescheduleModal, TimePicker } from "@/features/appointments";
import { matches } from "@/lib/domain";
import { usePortal, useNow, useT } from "@/lib/store";
import { fmtDate, fmtTime } from "@/lib/time";
import { api, type ApptStatus, type Appointment } from "@/services";

export default function Appts() {
  const { t } = useT();
  const p = usePortal(), now = useNow();
  const { busy, run } = useAction();
  const [q, setQ] = useState(""), [st, setSt] = useState<"" | ApptStatus>("upcoming"), [doc, setDoc] = useState(""), [n, setN] = useState(25);
  const [add, setAdd] = useState(false), [move, setMove] = useState<Appointment | null>(null), [drop, setDrop] = useState<Appointment | null>(null);
  const all = p.appointments.filter((a) => (!st || a.status === st) && (!doc || a.doctorId === doc) && matches(q, p.person(a.patientId).name, p.person(a.patientId).phone.replace(/\s/g, ""))).sort((a, b) => st === "upcoming" ? a.at.localeCompare(b.at) : b.at.localeCompare(a.at));
  return (
    <Page title={t("Qabullar", "Приемы", "Appointments")} sub={t(`${all.length} ta`, `Всего: ${all.length}`, `${all.length} total`)} action={<Button onClick={() => setAdd(true)}><Plus className="size-4" />{t("Bemorni yozish", "Записать пациента", "Book for a patient")}</Button>}>
      <div className="mb-5 grid items-end gap-3 md:grid-cols-[1fr_200px_220px]"><SearchInput value={q} onChange={setQ} placeholder={t("Bemor ismi yoki telefoni", "Имя или телефон", "Patient name or phone")} /><Select label={t("Holat", "Статус", "Status")} value={st} onChange={(e) => setSt(e.target.value as ApptStatus)}><option value="">{t("Hammasi", "Все", "All")}</option><option value="upcoming">{t("Kutilmoqda", "Предстоят", "Upcoming")}</option><option value="completed">{t("O‘tgan", "Завершены", "Completed")}</option><option value="noshow">{t("Kelmadi", "Неявка", "No-show")}</option><option value="cancelled">{t("Bekor qilingan", "Отменены", "Cancelled")}</option></Select><Select label={t("Shifokor", "Врач", "Doctor")} value={doc} onChange={(e) => setDoc(e.target.value)}><option value="">{t("Hammasi", "Все", "All")}</option>{p.doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Select></div>
      <Table head={[t("Vaqt", "Время", "Time"), t("Bemor", "Пациент", "Patient"), t("Shifokor", "Врач", "Doctor"), t("Turi", "Тип", "Type"), t("Holat", "Статус", "Status"), ""]} rows={all.slice(0, n).map((a) => ({ key: a.id, cells: [<b key="t">{fmtDate(a.at)}, {fmtTime(a.at)}</b>, <span key="p">{p.person(a.patientId).name}<span className="block text-xs text-ink3">{p.person(a.patientId).phone}</span></span>, p.doctor(a.doctorId).name, a.kind === "video" ? t("Video", "Видео", "Video") : t("Klinikada", "В клинике", "In clinic"), <ApptBadge key="b" a={a} />, a.status === "upcoming" && <span key="x" className="flex justify-end gap-1.5">{Date.parse(a.at) < now ? <Button size="sm" variant="soft" disabled={busy} onClick={() => run(() => api.markNoShow(a.id))}>{t("Kelmadi", "Не пришел", "No-show")}</Button> : <><Button size="sm" variant="outline" onClick={() => setMove(a)}>{t("Ko‘chirish", "Перенести", "Move")}</Button><Button size="sm" variant="ghost" onClick={() => setDrop(a)}>{t("Bekor", "Отменить", "Cancel")}</Button></>}</span>] }))} />
      {all.length > n && <div className="mt-4 text-center"><Button variant="outline" onClick={() => setN(n + 25)}>{t("Yana ko‘rsatish", "Показать еще", "Show more")}</Button></div>}
      <RescheduleModal a={move} onClose={() => setMove(null)} /><CancelModal a={drop} onClose={() => setDrop(null)} />
      <Modal wide open={add} onClose={() => setAdd(false)} title={t("Bemorni yozish", "Записать пациента", "Book for a patient")}><Book onClose={() => setAdd(false)} /></Modal>
    </Page>
  );
}
function Book({ onClose }: { onClose: () => void }) {
  const { t, l } = useT();
  const p = usePortal(), docs = p.doctors.filter((d) => d.active);
  const { busy, run } = useAction();
  const [who, setWho] = useState(p.patients[0].id), [doc, setDoc] = useState(docs[0]?.id), [day, setDay] = useState(""), [at, setAt] = useState(""), [reason, setReason] = useState("");
  const d = docs.find((x) => x.id === doc);
  return <div className="space-y-4"><div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><Select label={t("Bemor", "Пациент", "Patient")} value={who} onChange={(e) => setWho(e.target.value)}>{p.patients.filter((x) => x.active).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select><Select label={t("Shifokor", "Врач", "Doctor")} value={doc} onChange={(e) => { setDoc(e.target.value); setDay(""); setAt(""); }}>{docs.map((x) => <option key={x.id} value={x.id}>{x.name}, {l(p.dept(x.deptId).name)}</option>)}</Select></div>{d && <DayPicker doctor={d} value={day} onChange={(x) => { setDay(x); setAt(""); }} />}{d && day && <TimePicker doctor={d} day={day} value={at} onChange={setAt} />}<TextArea label={t("Sabab", "Причина", "Reason")} value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} /><Button full busy={busy} disabled={!at || !reason.trim()} onClick={async () => { if (await run(() => api.book({ patientId: who, doctorId: doc!, at, kind: "clinic", reason, online: false }), t("Yozildi", "Записан", "Booked"))) onClose(); else setAt(""); }}>{t("Yozish", "Записать", "Book")}</Button></div>;
}
