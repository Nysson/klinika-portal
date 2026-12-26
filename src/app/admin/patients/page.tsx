"use client";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { Avatar, Badge, Button, Input, Modal, Page, SearchInput, useAction } from "@/components/ui";
import { Table } from "@/features/admin";
import { matches, outstanding } from "@/lib/domain";
import { fmtMoney, fmtPhone, phoneKey } from "@/lib/format";
import { usePortal, useT } from "@/lib/store";
import { fmtDate } from "@/lib/time";
import { api, type Patient } from "@/services";

export default function Patients() {
  const { t, lang } = useT();
  const p = usePortal();
  const { busy, run } = useAction();
  const [q, setQ] = useState(""), [edit, setEdit] = useState<Partial<Patient> | null>(null), [err, setErr] = useState("");
  const list = p.patients.filter((x) => matches(q, x.name, x.card, x.phone.replace(/\s/g, "")));
  return (
    <Page title={t("Bemorlar", "Пациенты", "Patients")} action={<Button onClick={() => { setErr(""); setEdit({}); }}><UserPlus className="size-4" />{t("Qo‘shish", "Добавить", "Add patient")}</Button>}>
      <SearchInput className="mb-5 max-w-md" value={q} onChange={setQ} placeholder={t("Ism, karta yoki telefon", "Имя, карта или телефон", "Name, card or phone")} />
      <Table head={[t("Bemor", "Пациент", "Patient"), t("Telefon", "Телефон", "Phone"), t("Tug‘ilgan", "Рождение", "Born"), t("Qarz", "Долг", "Balance"), t("Holat", "Статус", "Status"), ""]} rows={list.map((x) => ({ key: x.id, cells: [<span key="n" className="flex items-center gap-3 max-lg:justify-end"><Avatar name={x.name} className="size-9 text-xs" /><span><b>{x.name}</b><span className="block text-xs text-ink3">{x.card}</span></span></span>, x.phone, fmtDate(x.birth), fmtMoney(outstanding(p.invoices.filter((i) => i.patientId === x.id)), lang), <Badge key="b" tone={x.active ? "ok" : "mute"}>{x.active ? t("Faol", "Активен", "Active") : t("O‘chirilgan", "Отключен", "Inactive")}</Badge>, <span key="a" className="flex justify-end gap-1.5"><Button size="sm" variant="outline" onClick={() => { setErr(""); setEdit(x); }}>{t("Tahrirlash", "Изменить", "Edit")}</Button><Button size="sm" variant="ghost" disabled={busy} onClick={() => run(() => api.savePatient({ id: x.id, active: !x.active }))}>{x.active ? t("O‘chirish", "Отключить", "Deactivate") : t("Yoqish", "Включить", "Activate")}</Button></span>] }))} />
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? t("Bemorni tahrirlash", "Изменить данные", "Edit patient") : t("Yangi bemor", "Новый пациент", "New patient")}>
        <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget), phone = String(f.get("p")); if (phoneKey(phone).length < 9) return setErr(t("Raqam to‘liq emas", "Номер неполный", "Incomplete number")); if (p.patients.some((x) => x.id !== edit?.id && x.ownerId !== edit?.ownerId && phoneKey(x.phone) === phoneKey(phone))) return setErr(t("Bu raqam boshqa bemorda bor", "Номер уже у другого пациента", "Another patient has this number")); if (await run(() => api.savePatient({ ...(edit?.id ? { id: edit.id } : {}), name: String(f.get("n")).trim(), birth: String(f.get("b")), phone: fmtPhone(phone) }), t("Saqlandi", "Сохранено", "Saved"))) setEdit(null); }}>
          <Input name="n" required minLength={3} maxLength={80} defaultValue={edit?.name} label={t("Ism va familiya", "Имя и фамилия", "Full name")} /><Input name="p" type="tel" required defaultValue={edit?.phone} error={err} placeholder="+998 90 123 45 67" label={t("Telefon", "Телефон", "Phone")} /><Input name="b" type="date" required defaultValue={edit?.birth} min="1900-01-01" label={t("Tug‘ilgan sana", "Дата рождения", "Date of birth")} /><Button type="submit" full busy={busy}>{t("Saqlash", "Сохранить", "Save")}</Button>
        </form>
      </Modal>
    </Page>
  );
}
