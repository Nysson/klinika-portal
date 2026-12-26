"use client";
import { CheckCircle2, CreditCard, Download, Trash2, WalletCards, XCircle } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Card, Empty, Input, Modal, Page, Select, cx, useAction } from "@/components/ui";
import { InvoiceBadge } from "@/features/invoices";
import { outstanding } from "@/lib/domain";
import { fmtMoney } from "@/lib/format";
import { downloadPdf } from "@/lib/pdf";
import { usePatient, useT } from "@/lib/store";
import { fmtDate } from "@/lib/time";
import { api, type CardBrand, type Invoice, type PayVia } from "@/services";

export default function Billing() {
  const { t, l, lang } = useT();
  const p = usePatient();
  const { busy, run } = useAction();
  const [pay, setPay] = useState(false), [add, setAdd] = useState(false);
  const inv = [...p.invoices].sort((a, b) => b.at.localeCompare(a.at)), due = inv.filter((i) => i.status === "due"), paid = inv.filter((i) => i.status === "paid");
  const year = String(new Date().getFullYear()), ytd = inv.filter((i) => i.at.startsWith(year) && i.status !== "refunded");
  const sum = (k: "insurance" | "due") => fmtMoney(ytd.reduce((s, i) => s + i[k], 0), lang);
  const via = { click: "Click", payme: "Payme", card: t("Karta", "Карта", "Card"), cash: t("Naqd", "Наличные", "Cash") };
  const pdf = (i: Invoice) => run(() => downloadPdf(i.id, { title: i.status === "paid" ? t("Kvitansiya", "Квитанция", "Receipt") : t("Hisob-faktura", "Счет", "Invoice"), subtitle: i.id, rows: [[t("Bemor", "Пациент", "Patient"), p.me.name], [t("Xizmat", "Услуга", "Service"), l(i.title)], [t("Sana", "Дата", "Date"), fmtDate(i.at)], [t("Sug‘urta to‘lagan", "Оплатила страховая", "Paid by insurance"), fmtMoney(i.insurance, lang)], [t("Bemor ulushi", "Доля пациента", "Patient share"), fmtMoney(i.due, lang)], ...(i.paidAt ? [[t("To‘langan", "Оплачено", "Paid"), `${fmtDate(i.paidAt)}, ${via[i.via ?? "cash"]}`] as [string, string]] : [])] }));
  const stat = (a: string, b: string, c: string) => <Card><p className="label-caps text-ink3">{a}</p><p className="mt-2 text-2xl font-extrabold">{b}</p><p className="mt-1 text-sm text-ink2">{c}</p></Card>;
  return (
    <Page width="max-w-[1100px]" title={t("To‘lovlar", "Оплата", "Billing")} sub={t("Qarz, hisoblar va kartalar", "Баланс, счета и карты", "Balances, invoices, and payment methods")}>
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <section className="grad-red rounded-2xl p-5 text-white shadow-red"><p className="label-caps text-white/90">{t("To‘lanishi kerak", "К оплате", "Outstanding balance")}</p><p className="mt-2 text-3xl font-extrabold" data-testid="owed">{fmtMoney(outstanding(inv), lang)}</p><p className="mt-1 mb-4 text-sm text-white/90">{t(`${due.length} ta ochiq hisob`, `Открытых счетов: ${due.length}`, `${due.length} open invoice${due.length === 1 ? "" : "s"}`)}</p><Button variant="white" full disabled={!due.length} onClick={() => setPay(true)}>{t("Onlayn to‘lash", "Оплатить онлайн", "Pay online")}</Button></section>
        {stat(t("Sug‘urta to‘lagan", "Оплатила страховая", "Insurance paid"), sum("insurance"), t("Shu yil", "В этом году", "This year"))}
        {stat(t("Bemor ulushi", "Доля пациента", "Patient responsibility"), sum("due"), t("Shu yil, to‘langani bilan", "В этом году, включая оплаченное", "This year, including paid"))}
      </div>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card title={t("Hisoblar", "Счета", "Invoices")}>
            <div className="space-y-3">{inv.map((i) => (
              <div key={i.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-line px-4 py-3"><div className="min-w-40 flex-1"><p className="font-semibold">{l(i.title)}</p><p className="text-xs text-ink3">{i.id} · {fmtDate(i.at)}</p></div><div className="text-right max-sm:text-left"><p className="font-bold">{fmtMoney(i.due, lang)}</p><p className="text-xs text-ink3">{t("Sug‘urta", "Страх.", "Ins.")} {fmtMoney(i.insurance, lang)}</p></div><InvoiceBadge s={i.status} /><button type="button" onClick={() => pdf(i)} aria-label={`PDF ${i.id}`} className="grid size-11 place-items-center rounded-xl text-ink2 hover:bg-soft"><Download className="size-4" /></button></div>
            ))}{!inv.length && <Empty title={t("Hisob yo‘q", "Счетов нет", "No invoices")} />}</div>
          </Card>
          {paid.length > 0 && <Card title={t("To‘lov tarixi", "История платежей", "Payment history")}><div className="divide-y divide-line">{paid.map((i) => <div key={i.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"><div><p className="text-sm font-semibold">{l(i.title)}</p><p className="text-xs text-ink3">{fmtDate(i.paidAt!)} · {via[i.via ?? "cash"]} · {fmtMoney(i.due, lang)}</p></div><Button size="sm" variant="outline" onClick={() => pdf(i)}><Download className="size-4" />{t("Kvitansiya", "Квитанция", "Receipt")}</Button></div>)}</div></Card>}
        </div>
        <Card icon={WalletCards} title={t("Saqlangan kartalar", "Сохраненные карты", "Saved payment methods")}>
          <div className="space-y-3">{p.payMethods.map((c, i) => <div key={c.id} className="flex items-center gap-3 rounded-xl border border-line p-3"><span className={cx("grid size-10 shrink-0 place-items-center rounded-xl text-white", i % 2 ? "bg-primary" : "bg-navy")}><CreditCard className="size-[18px]" /></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{c.brand} ···· {c.last4}</p><p className="text-xs text-ink3">{c.exp}</p></div>{c.isDefault && <Badge tone="red">{t("Asosiy", "Основная", "Default")}</Badge>}<button type="button" disabled={busy} aria-label={`${t("O‘chirish", "Удалить", "Remove")} ${c.last4}`} onClick={() => run(() => api.removePayMethod(c.id))} className="grid size-10 place-items-center rounded-lg text-ink3 hover:text-danger"><Trash2 className="size-4" /></button></div>)}</div>
          <Button variant="outline" full className="mt-3" onClick={() => setAdd(true)}>{t("Karta qo‘shish", "Добавить карту", "Add payment method")}</Button>
        </Card>
      </div>
      <Modal open={pay} onClose={() => setPay(false)} title={t("To‘lash", "Оплата", "Pay")}><Pay due={due} onClose={() => setPay(false)} /></Modal>
      <Modal open={add} onClose={() => setAdd(false)} title={t("Karta qo‘shish", "Добавить карту", "Add card")}>
        <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (await run(() => api.addPayMethod({ ownerId: p.session.userId, brand: f.get("b") as CardBrand, last4: String(f.get("n")), exp: String(f.get("e")) }), t("Karta qo‘shildi", "Карта добавлена", "Card added"))) setAdd(false); }}>
          <p className="rounded-xl bg-warnbg p-3 text-sm text-warn">{t("Demoda haqiqiy karta kiritilmaydi, faqat oxirgi 4 raqam.", "В демо карта не вводится, только последние 4 цифры.", "The demo never takes a real card, only the last 4 digits.")}</p>
          <Select name="b" label={t("Turi", "Тип", "Type")}>{["Uzcard", "Humo", "Visa", "Mastercard"].map((b) => <option key={b}>{b}</option>)}</Select>
          <div className="grid grid-cols-2 gap-3"><Input name="n" required inputMode="numeric" pattern="\d{4}" maxLength={4} placeholder="1234" label={t("Oxirgi 4 raqam", "Последние 4 цифры", "Last 4 digits")} /><Input name="e" required pattern="(0[1-9]|1[0-2])/\d{2}" maxLength={5} placeholder="08/29" label={t("Muddati", "Срок", "Expiry")} /></div>
          <Button type="submit" full busy={busy}>{t("Qo‘shish", "Добавить", "Add")}</Button>
        </form>
      </Modal>
    </Page>
  );
}

function Pay({ due, onClose }: { due: Invoice[]; onClose: () => void }) {
  const { t, l, lang } = useT();
  const { payMethods } = usePatient();
  const [items] = useState(due), [ids, setIds] = useState(due.map((i) => i.id)), [how, setHow] = useState("click");
  const [state, setState] = useState<"form" | "busy" | "ok" | "bad">("form");
  const total = items.filter((i) => ids.includes(i.id)).reduce((s, i) => s + i.due, 0);
  const go = async (fail: boolean) => { setState("busy"); try { await api.pay(ids, (how.startsWith("card") ? "card" : how) as PayVia, fail); setState("ok"); } catch { setState("bad"); } };
  if (state === "ok" || state === "bad") return (
    <div className="py-4 text-center">{state === "ok" ? <CheckCircle2 className="mx-auto mb-3 size-14 text-ok" /> : <XCircle className="mx-auto mb-3 size-14 text-danger" />}<p className="text-lg font-bold">{state === "ok" ? t("To‘landi", "Оплачено", "Paid") : t("To‘lov o‘tmadi", "Платеж не прошел", "Payment failed")}</p><p className="mt-1 mb-5 text-sm text-ink2">{state === "ok" ? fmtMoney(total, lang) : t("Pul yechilmadi. Boshqa usulni sinab ko‘ring.", "Деньги не списаны. Попробуйте другой способ.", "You were not charged. Try another method.")}</p><Button full onClick={state === "ok" ? onClose : () => setState("form")}>{state === "ok" ? t("Yopish", "Закрыть", "Close") : t("Qayta urinish", "Повторить", "Try again")}</Button></div>
  );
  const ways: [string, string][] = [["click", "Click"], ["payme", "Payme"], ...payMethods.map((c): [string, string] => [`card-${c.id}`, `${c.brand} ···· ${c.last4}`])];
  return (
    <div className="space-y-5">
      <fieldset className="space-y-2"><legend className="mb-2 text-sm font-semibold">{t("Hisoblar", "Счета", "Invoices")}</legend>{items.map((i) => <label key={i.id} className="flex min-h-12 items-center gap-3 rounded-xl border border-line2 px-3 text-sm"><input type="checkbox" className="size-5 accent-primary" checked={ids.includes(i.id)} onChange={(e) => setIds(e.target.checked ? [...ids, i.id] : ids.filter((x) => x !== i.id))} /><span className="flex-1">{l(i.title)}</span><b>{fmtMoney(i.due, lang)}</b></label>)}</fieldset>
      <fieldset><legend className="mb-2 text-sm font-semibold">{t("Usul", "Способ", "Method")}</legend><div className="grid grid-cols-2 gap-2">{ways.map(([k, n]) => <label key={k} className={cx("flex min-h-12 items-center justify-center rounded-xl border px-2 text-center text-sm font-semibold focus-within:ring-2 focus-within:ring-primary", how === k ? "border-primary bg-soft text-deep" : "border-line2")}><input type="radio" name="how" className="sr-only" checked={how === k} onChange={() => setHow(k)} />{n}</label>)}</div></fieldset>
      <p className="rounded-xl bg-warnbg p-3 text-sm text-warn">{t("Sinov to‘lovi: haqiqiy pul yechilmaydi.", "Тестовый платеж: деньги не списываются.", "Test payment: no real money is charged.")}</p>
      <Button full busy={state === "busy"} disabled={!ids.length} onClick={() => go(false)}>{t("To‘lash", "Оплатить", "Pay")} {fmtMoney(total, lang)}</Button>
      <Button full size="sm" variant="ghost" disabled={state === "busy" || !ids.length} onClick={() => go(true)}>{t("Xato holatini ko‘rish", "Показать ошибку оплаты", "Simulate a failed payment")}</Button>
    </div>
  );
}
