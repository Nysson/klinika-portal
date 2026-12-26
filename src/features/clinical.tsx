"use client";
import { useState } from "react";
import { Button, FileDrop, Input, Modal, Select, TextArea, useAction } from "@/components/ui";
import { usePortal, useNow, useT } from "@/lib/store";
import { addMonths, dayKey } from "@/lib/time";
import { api, type Appointment, type FileRef, type L3 } from "@/services";

const LABS: { name: L3; unit: string; min: number; max: number }[] = [
  { name: ["Umumiy xolesterin", "Общий холестерин", "Total cholesterol"], unit: "mmol/L", min: 0, max: 5.2 },
  { name: ["LDL xolesterin", "Холестерин ЛПНП", "LDL cholesterol"], unit: "mmol/L", min: 0, max: 3 },
  { name: ["Glyukoza (och qoringa)", "Глюкоза (натощак)", "Fasting glucose"], unit: "mmol/L", min: 3.9, max: 5.9 },
  { name: ["Gemoglobin", "Гемоглобин", "Hemoglobin"], unit: "g/L", min: 120, max: 150 },
  { name: ["D vitamini", "Витамин D", "Vitamin D"], unit: "ng/mL", min: 30, max: 100 },
];
const num = (f: FormData, k: string) => { const v = String(f.get(k) ?? "").replace(",", "."); return v === "" ? null : Number(v); };

export function LabForm({ open, onClose, patientId, doctorId }: { open: boolean; onClose: () => void; patientId?: string; doctorId?: string }) {
  const { t, l } = useT();
  const { patients, doctors } = usePortal();
  const { busy, run } = useAction();
  const [i, setI] = useState(0), [who, setWho] = useState(patientId ?? patients[0]?.id ?? "");
  const x = LABS[i];
  return (
    <Modal open={open} onClose={onClose} title={t("Natija kiritish", "Внести результат", "Add lab result")}>
      <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (await run(() => api.addLab({ patientId: who, doctorId: doctorId ?? String(f.get("d")), name: x.name, unit: x.unit, value: num(f, "v")!, min: num(f, "min"), max: num(f, "max"), at: new Date().toISOString(), comment: String(f.get("c")), released: f.get("r") === "on" }), t("Natija saqlandi", "Результат сохранен", "Result saved"))) onClose(); }}>
        {!patientId && <Select label={t("Bemor", "Пациент", "Patient")} value={who} onChange={(e) => setWho(e.target.value)}>{patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>}
        {!doctorId && <Select name="d" label={t("Shifokor", "Врач", "Doctor")}>{doctors.filter((d) => d.active).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Select>}
        <Select label={t("Tahlil", "Анализ", "Test")} value={i} onChange={(e) => setI(Number(e.target.value))}>{LABS.map((k, n) => <option key={n} value={n}>{l(k.name)}</option>)}</Select>
        <div key={i} className="grid grid-cols-3 gap-3"><Input name="v" type="number" step="any" min={0} required label={x.unit} /><Input name="min" type="number" step="any" defaultValue={x.min} label={t("Me’yor, dan", "Норма от", "Range from")} /><Input name="max" type="number" step="any" defaultValue={x.max} label={t("gacha", "до", "to")} /></div>
        <TextArea name="c" maxLength={500} label={t("Bemor uchun izoh", "Комментарий для пациента", "Comment for the patient")} />
        <label className="flex items-center gap-3 text-sm font-medium"><input type="checkbox" name="r" className="size-5 accent-primary" />{t("Bemorga darhol ochish", "Сразу открыть пациенту", "Release to patient now")}</label>
        <Button type="submit" full busy={busy}>{t("Saqlash", "Сохранить", "Save")}</Button>
      </form>
    </Modal>
  );
}

function RxFields({ min }: { min: string }) {
  const { t } = useT();
  return <><div className="grid grid-cols-[2fr_1fr] gap-3"><Input name="name" required maxLength={80} label={t("Dori", "Препарат", "Medication")} /><Input name="dose" required maxLength={30} placeholder="10 mg" label={t("Doza", "Доза", "Dose")} /></div><Input name="how" required maxLength={200} label={t("Qanday ichiladi", "Как принимать", "Instructions")} /><div className="grid grid-cols-2 gap-3"><Input name="ref" type="number" min={0} max={12} defaultValue={2} required label={t("Necha marta takror", "Повторов", "Refills")} /><Input name="exp" type="date" min={min} defaultValue={addMonths(min, 6)} required label={t("Amal qiladi", "Действует до", "Expires")} /></div></>;
}
const rxOf = (f: FormData) => ({ name: String(f.get("name")).trim(), dose: String(f.get("dose")).trim(), instructions: String(f.get("how")).trim(), refills: Number(f.get("ref")), expires: String(f.get("exp")) });

export function RxForm({ open, onClose, patientId, doctorId }: { open: boolean; onClose: () => void; patientId: string; doctorId: string }) {
  const { t } = useT();
  const { busy, run } = useAction();
  const today = dayKey(useNow());
  return (
    <Modal open={open} onClose={onClose} title={t("Yangi retsept", "Новый рецепт", "New prescription")}>
      <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const r = rxOf(new FormData(e.currentTarget)); if (await run(() => api.createRx({ patientId, doctorId, ...r }), t("Retsept yozildi", "Рецепт выписан", "Prescription created"))) onClose(); }}><RxFields min={today} /><Button type="submit" full busy={busy}>{t("Yozish", "Выписать", "Create")}</Button></form>
    </Modal>
  );
}

export function VisitForm({ a, onClose }: { a: Appointment | null; onClose: () => void }) {
  const { t } = useT();
  return <Modal wide open={!!a} onClose={onClose} title={t("Qabulni yakunlash", "Завершить прием", "Complete visit")}>{a && <VisitBody a={a} onClose={onClose} />}</Modal>;
}
function VisitBody({ a, onClose }: { a: Appointment; onClose: () => void }) {
  const { t } = useT();
  const { person } = usePortal(), today = dayKey(useNow());
  const { busy, run } = useAction();
  const [files, setFiles] = useState<FileRef[]>([]), [rx, setRx] = useState(false);
  return (
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (await run(() => api.completeVisit({ appointmentId: a.id, diagnosis: String(f.get("dx")).trim(), treatment: String(f.get("tr")).trim(), notes: String(f.get("n")).trim(), files, rx: rx ? rxOf(f) : undefined }), t("Qabul yakunlandi, tarixga yozildi", "Прием завершен и внесен в карту", "Visit completed and added to records"))) onClose(); }}>
      <p className="font-semibold">{person(a.patientId).name}</p>
      <Input name="dx" required maxLength={200} label={t("Tashxis", "Диагноз", "Diagnosis")} />
      <TextArea name="tr" required maxLength={1000} label={t("Davolash", "Лечение", "Treatment")} />
      <TextArea name="n" maxLength={2000} label={t("Izoh", "Заметки", "Notes")} />
      <FileDrop multiple files={files} onChange={setFiles} />
      <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" className="size-5 accent-primary" checked={rx} onChange={(e) => setRx(e.target.checked)} />{t("Retsept ham yozish", "Выписать рецепт", "Add a prescription")}</label>
      {rx && <div className="space-y-4 rounded-xl bg-inset p-4"><RxFields min={today} /></div>}
      <Button type="submit" full busy={busy}>{t("Yakunlash", "Завершить", "Complete visit")}</Button>
    </form>
  );
}
