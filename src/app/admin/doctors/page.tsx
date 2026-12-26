"use client";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { Avatar, Badge, Button, Input, Modal, Page, Select, useAction } from "@/components/ui";
import { Table } from "@/features/admin";
import { fmtMoney, som } from "@/lib/format";
import { usePortal, useT } from "@/lib/store";
import { api, type Doctor, type Lang } from "@/services";

export default function Doctors() {
  const { t, l, lang } = useT();
  const p = usePortal();
  const { busy, run } = useAction();
  const [edit, setEdit] = useState<Partial<Doctor> | null>(null);
  const langs: [Lang, string][] = [["uz", "O‘zbekcha"], ["ru", "Русский"], ["en", "English"]];
  return (
    <Page title={t("Shifokorlar", "Врачи", "Doctors")} action={<Button onClick={() => setEdit({})}><UserPlus className="size-4" />{t("Qo‘shish", "Добавить", "Add doctor")}</Button>}>
      <Table head={[t("Shifokor", "Врач", "Doctor"), t("Bo‘lim", "Отделение", "Department"), t("Klinikada", "В клинике", "In clinic"), t("Video", "Видео", "Video"), t("Holat", "Статус", "Status"), ""]} rows={p.doctors.map((d) => ({ key: d.id, cells: [<span key="n" className="flex items-center gap-3 max-lg:justify-end"><Avatar name={d.name} className="size-9 text-xs" /><b>{d.name}</b></span>, l(p.dept(d.deptId).name), fmtMoney(d.price, lang), fmtMoney(d.videoPrice, lang), <Badge key="b" tone={d.active ? "ok" : "mute"}>{d.active ? t("Faol", "Активен", "Active") : t("O‘chirilgan", "Отключен", "Inactive")}</Badge>, <span key="a" className="flex justify-end gap-1.5"><Button size="sm" variant="outline" onClick={() => setEdit(d)}>{t("Tahrirlash", "Изменить", "Edit")}</Button><Button size="sm" variant="ghost" disabled={busy} onClick={() => run(() => api.saveDoctor({ id: d.id, active: !d.active }))}>{d.active ? t("O‘chirish", "Отключить", "Deactivate") : t("Yoqish", "Включить", "Activate")}</Button></span>] }))} />
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? t("Shifokorni tahrirlash", "Изменить данные врача", "Edit doctor") : t("Yangi shifokor", "Новый врач", "New doctor")}>
        <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (await run(() => api.saveDoctor({ ...(edit?.id ? { id: edit.id } : {}), name: String(f.get("n")).trim(), deptId: String(f.get("d")), years: Number(f.get("y")), price: som(Number(f.get("p"))), videoPrice: som(Number(f.get("v"))), langs: f.getAll("l") as Lang[] }), t("Saqlandi", "Сохранено", "Saved"))) setEdit(null); }}>
          <Input name="n" required minLength={3} maxLength={80} defaultValue={edit?.name} label={t("Ism va familiya", "Имя и фамилия", "Full name")} /><div className="grid grid-cols-2 gap-3"><Select name="d" defaultValue={edit?.deptId} label={t("Bo‘lim", "Отделение", "Department")}>{p.departments.map((d) => <option key={d.id} value={d.id}>{l(d.name)}</option>)}</Select><Input name="y" type="number" min={0} max={70} required defaultValue={edit?.years} label={t("Tajriba, yil", "Стаж, лет", "Experience, years")} /><Input name="p" type="number" min={0} step={1000} required defaultValue={edit?.price != null ? edit.price / 100 : ""} label={t("Narx, so‘m", "Цена, сум", "Price, UZS")} /><Input name="v" type="number" min={0} step={1000} required defaultValue={edit?.videoPrice != null ? edit.videoPrice / 100 : ""} label={t("Video narxi", "Цена видео", "Video price")} /></div>
          <fieldset className="flex flex-wrap gap-4">{langs.map(([k, n]) => <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" name="l" value={k} defaultChecked={edit?.langs?.includes(k) ?? k === "uz"} className="size-5 accent-primary" />{n}</label>)}</fieldset>
          {!edit?.id && <p className="text-xs text-ink3">{t("Ish soati dushanba-juma 09:00-17:00 bo‘ladi, shifokor o‘z panelida o‘zgartiradi.", "Часы работы пн-пт 09:00-17:00, врач меняет их в своем кабинете.", "Hours default to Mon-Fri 09:00-17:00; the doctor can change them.")}</p>}
          <Button type="submit" full busy={busy}>{t("Saqlash", "Сохранить", "Save")}</Button>
        </form>
      </Modal>
    </Page>
  );
}
