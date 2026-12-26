"use client";
import { Badge } from "@/components/ui";
import { useT } from "@/lib/store";
import type { Invoice } from "@/services/types";
export function InvoiceBadge({ s }: { s: Invoice["status"] }) {
  const { t } = useT();
  return s === "due" ? <Badge tone="warn">{t("To‘lanmagan", "Не оплачен", "Due")}</Badge> : s === "paid" ? <Badge tone="ok">{t("To‘langan", "Оплачен", "Paid")}</Badge> : <Badge>{t("Qaytarilgan", "Возврат", "Refunded")}</Badge>;
}
