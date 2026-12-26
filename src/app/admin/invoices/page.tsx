"use client";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Button, Input, Modal, Page, Pills, SearchInput, Select, useAction } from "@/components/ui";
import { Table } from "@/features/admin";
import { InvoiceBadge } from "@/features/invoices";
import { matches } from "@/lib/domain";
import { fmtMoney, som } from "@/lib/format";
import { usePortal, useT } from "@/lib/store";
import { fmtDate } from "@/lib/time";
import { api, type Invoice } from "@/services";

export default function Invoices() {
  const { t, l, lang } = useT();
  const p = usePortal();
  const { busy, run } = useAction();
  const [q, setQ] = useState(""), [st, setSt] = useState<"all" | Invoice["status"]>("due"), [n, setN] = useState(25), [add, setAdd] = useState(false);
  const all = p.invoices.filter((i) => (st === "all" || i.status === st) && matches(q, i.id, p.person(i.patientId).name)).sort((a, b) => b.at.localeCompare(a.at));
  return (
    <Page title={t("Hisoblar", "Счета", "Invoices")} sub={`${all.length} · ${fmtMoney(all.reduce((s, i) => s + i.due, 0), lang)}`} action={<Button onClick={() => setAdd(true)}><Plus className="size-4" />{t("Hisob yaratish", "Создать счет", "New invoice")}</Button>}>
      <div className="mb-5 flex flex-wrap items-center gap-3"><SearchInput className="min-w-60 flex-1" value={q} onChange={setQ} placeholder={t("Raqam yoki bemor", "Номер или пациент", "Number or patient")} /><Pills label={t("Holat", "Статус", "Status")} value={st} onChange={setSt} items={[["due", t("To‘lanmagan", "Не оплачены", "Due")], ["paid", t("To‘langan", "Оплачены", "Paid")], ["refunded", t("Qaytarilgan", "Возврат", "Refunded")], ["all", t("Hammasi", "Все", "All")]]} /></div>
      <Table head={[t("Raqam", "Номер", "Number"), t("Bemor", "Пациент", "Patient"), t("Xizmat", "Услуга", "Service"), t("Sug‘urta", "Страховая", "Insurance"), t("Bemor ulushi", "Доля пациента", "Patient share"), t("Holat", "Статус", "Status"), ""]} rows={all.slice(0, n).map((i) => ({ key: i.id, cells: [<span key="i"><b>{i.id}</b><span className="block text-xs text-ink3">{fmtDate(i.at)}</span></span>, p.person(i.patientId).name, l(i.title), fmtMoney(i.insurance, lang), <b key="d">{fmtMoney(i.due, lang)}</b>, <InvoiceBadge key="s" s={i.status} />, i.status === "due" ? <Button key="b" size="sm" variant="soft" disabled={busy} onClick={() => run(() => api.setInvoice(i.id, "paid"))}>{t("Naqd to‘landi", "Оплачен наличными", "Paid in cash")}</Button> : i.status === "paid" && i.due > 0 ? <Button key="b" size="sm" variant="ghost" disabled={busy} onClick={() => run(() => api.setInvoice(i.id, "refunded"))}>{t("Qaytarish", "Возврат", "Refund")}</Button> : null] }))} />
      {all.length > n && <div className="mt-4 text-center"><Button variant="outline" onClick={() => setN(n + 25)}>{t("Yana ko‘rsatish", "Показать еще", "Show more")}</Button></div>}
      <Modal open={add} onClose={() => setAdd(false)} title={t("Yangi hisob", "Новый счет", "New invoice")}><form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (await run(() => api.createInvoice({ patientId: String(f.get("p")), title: String(f.get("t")).trim(), insurance: som(Number(f.get("i"))), due: som(Number(f.get("d"))) }), t("Hisob yuborildi", "Счет отправлен", "Invoice sent"))) setAdd(false); }}><Select name="p" label={t("Bemor", "Пациент", "Patient")}>{p.patients.filter((x) => x.active).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select><Input name="t" required maxLength={100} list="services" label={t("Xizmat", "Услуга", "Service")} /><datalist id="services">{p.services.map((s) => <option key={s.id} value={l(s.name)}>{fmtMoney(s.price, lang)}</option>)}</datalist><div className="grid grid-cols-2 gap-3"><Input name="i" type="number" min={0} step={1000} defaultValue={0} required label={t("Sug‘urta, so‘m", "Страховая, сум", "Insurance, UZS")} /><Input name="d" type="number" min={1000} step={1000} required label={t("Bemor, so‘m", "Пациент, сум", "Patient, UZS")} /></div><Button type="submit" full busy={busy}>{t("Yaratish", "Создать", "Create")}</Button></form></Modal>
    </Page>
  );
}
