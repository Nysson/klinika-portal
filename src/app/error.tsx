"use client";
import { AlertTriangle } from "lucide-react";
import { Button, Empty } from "@/components/ui";
import { useT } from "@/lib/store";
export default function ErrorPage({ reset }: { reset: () => void }) {
  const { t } = useT();
  return <main className="grid min-h-dvh place-items-center"><Empty icon={AlertTriangle} title={t("Sahifa ochilmadi", "Страница не открылась", "This page failed to load")} text={t("Qayta urinib ko‘ring. Takrorlansa, sahifani yangilang.", "Попробуйте снова или обновите страницу.", "Try again, or refresh the page.")} action={<Button onClick={reset}>{t("Qayta urinish", "Повторить", "Try again")}</Button>} /></main>;
}
