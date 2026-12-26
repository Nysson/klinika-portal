"use client";
import { Button, Card, Input, Page, useAction } from "@/components/ui";
import { usePortal, useT } from "@/lib/store";
import { api, type Clinic } from "@/services";

export default function Settings() {
  const { t } = useT();
  const { clinic } = usePortal();
  const { busy, run } = useAction();
  const f: [keyof Clinic, string][] = [["name", t("Klinika nomi", "Название клиники", "Clinic name")], ["phone", t("Telefon", "Телефон", "Phone")], ["address", t("Manzil", "Адрес", "Address")], ["hours", t("Ish vaqti", "Часы работы", "Opening hours")]];
  return <Page width="max-w-xl" title={t("Klinika sozlamalari", "Настройки клиники", "Clinic settings")} sub={t("Portal, PDF va SMSda shu ma’lumot chiqadi", "Эти данные видны на портале, в PDF и SMS", "Shown across the portal, PDFs and SMS")}><Card><form className="space-y-4" onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); void run(() => api.saveClinic(Object.fromEntries(f.map(([k]) => [k, String(d.get(k)).trim()])) as unknown as Clinic), t("Saqlandi", "Сохранено", "Saved")); }}>{f.map(([k, n]) => <Input key={k} name={k} required maxLength={120} defaultValue={clinic[k]} label={n} />)}<Button type="submit" busy={busy}>{t("Saqlash", "Сохранить", "Save")}</Button></form></Card></Page>;
}
