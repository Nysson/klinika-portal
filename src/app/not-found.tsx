"use client";
import { Empty, LinkBtn } from "@/components/ui";
import { useT } from "@/lib/store";
export default function NotFound() {
  const { t } = useT();
  return <main className="grid min-h-dvh place-items-center"><Empty title={t("Bunday sahifa yo‘q", "Такой страницы нет", "Page not found")} action={<LinkBtn href="/">{t("Bosh sahifa", "На главную", "Go home")}</LinkBtn>} /></main>;
}
