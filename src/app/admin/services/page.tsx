"use client";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button, Card, Input, Modal, Page, Select, Switch, useAction } from "@/components/ui";
import { fmtMoney, som } from "@/lib/format";
import { usePortal, useT } from "@/lib/store";
import { api, type Department, type Service } from "@/services";

export default function Services() {
  const { t, l, lang } = useT();
  const p = usePortal();
  const { busy, run } = useAction();
  const [dep, setDep] = useState<Partial<Department> | null>(null), [srv, setSrv] = useState<Partial<Service> | null>(null);
  const ok = t("Saqlandi", "Сохранено", "Saved"), save = <Button type="submit" full busy={busy}>{t("Saqlash", "Сохранить", "Save")}</Button>, add = t("Qo‘shish", "Добавить", "Add"), edit = t("Tahrirlash", "Изменить", "Edit");
  return (
    <Page title={t("Bo‘limlar va narxlar", "Отделения и цены", "Departments & prices")}>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <Card title={t("Bo‘limlar", "Отделения", "Departments")} action={<Button size="sm" onClick={() => setDep({})}><Plus className="size-4" />{add}</Button>}><div className="divide-y divide-line">{p.departments.map((d) => <div key={d.id} className="flex items-center gap-3 py-3"><span className="flex-1 font-semibold">{l(d.name)}<span className="block text-xs font-normal text-ink3">{t("Shifokorlar", "Врачей", "Doctors")}: {p.doctors.filter((x) => x.deptId === d.id && x.active).length}</span></span><Button size="sm" variant="ghost" onClick={() => setDep(d)}>{edit}</Button><Switch checked={d.active} label={l(d.name)} onChange={(active) => run(() => api.saveDepartment({ id: d.id, active }))} /></div>)}</div></Card>
        <Card title={t("Xizmatlar va narxlar", "Услуги и цены", "Services & prices")} action={<Button size="sm" onClick={() => setSrv({})}><Plus className="size-4" />{add}</Button>}><div className="divide-y divide-line">{p.services.map((s) => <div key={s.id} className="flex flex-wrap items-center gap-2 py-3"><span className="min-w-32 flex-1 font-semibold">{l(s.name)}<span className="block text-xs font-normal text-ink3">{l(p.dept(s.deptId).name)}</span></span><b className="text-sm">{fmtMoney(s.price, lang)}</b><Button size="sm" variant="ghost" onClick={() => setSrv(s)}>{edit}</Button><button type="button" disabled={busy} aria-label={`${t("O‘chirish", "Удалить", "Delete")} ${l(s.name)}`} onClick={() => run(() => api.removeService(s.id))} className="grid size-10 place-items-center rounded-lg text-ink3 hover:text-danger"><Trash2 className="size-4" /></button></div>)}</div></Card>
      </div>
      <Modal open={!!dep} onClose={() => setDep(null)} title={t("Bo‘lim", "Отделение", "Department")}><form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget), g = (k: string) => String(f.get(k)).trim(); if (await run(() => api.saveDepartment({ ...(dep?.id ? { id: dep.id } : {}), name: [g("uz"), g("ru"), g("en")] }), ok)) setDep(null); }}>{(["uz", "ru", "en"] as const).map((k, i) => <Input key={k} name={k} required defaultValue={dep?.name?.[i]} label={["O‘zbekcha", "Русский", "English"][i]} />)}{save}</form></Modal>
      <Modal open={!!srv} onClose={() => setSrv(null)} title={t("Xizmat", "Услуга", "Service")}><form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget), n = String(f.get("n")).trim(); if (await run(() => api.saveService({ ...(srv?.id ? { id: srv.id } : {}), ...(srv?.name && l(srv.name) === n ? {} : { name: n }), deptId: String(f.get("d")), price: som(Number(f.get("p"))) }), ok)) setSrv(null); }}><Input name="n" required maxLength={80} defaultValue={srv?.name && l(srv.name)} label={t("Nomi", "Название", "Name")} /><Select name="d" defaultValue={srv?.deptId} label={t("Bo‘lim", "Отделение", "Department")}>{p.departments.map((d) => <option key={d.id} value={d.id}>{l(d.name)}</option>)}</Select><Input name="p" type="number" min={0} step={1000} required defaultValue={srv?.price != null ? srv.price / 100 : ""} label={t("Narx, so‘m", "Цена, сум", "Price, UZS")} />{save}</form></Modal>
    </Page>
  );
}
