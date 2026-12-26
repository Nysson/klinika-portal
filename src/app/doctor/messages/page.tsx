"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { Page } from "@/components/ui";
import { Chat, type Thread } from "@/features/chat";
import { usePortal, useT } from "@/lib/store";

export default function P() { return <Suspense><Messages /></Suspense>; }
function Messages() {
  const { t } = useT();
  const p = usePortal(), id = p.session.userId;
  const wanted = useSearchParams().get("patient") ?? "";
  // Shifokor shu yerda turganda bemorga avtomatik demo javob yuborilmaydi
  useEffect(() => {
    const beat = () => localStorage.setItem(`klinika-online-${id}`, String(Date.now()));
    beat();
    const x = setInterval(beat, 8000);
    return () => { clearInterval(x); localStorage.removeItem(`klinika-online-${id}`); };
  }, [id]);
  const threads = p.patients.map((x): Thread => ({ key: x.id, patientId: x.id, doctorId: id, name: x.name, sub: x.card }));
  return <Page title={t("Xabarlar", "Сообщения", "Messages")}><Chat me="doctor" threads={threads} messages={p.messages} initial={wanted} quick={[t("Rahmat, ko‘rib chiqaman.", "Спасибо, посмотрю.", "Thank you, I will take a look."), t("Dorini shu dozada davom ettiring.", "Продолжайте в той же дозе.", "Please continue the same dose."), t("Qabulga yoziling, ko‘rik kerak.", "Запишитесь на прием, нужен осмотр.", "Please book a visit, I need to examine you.")]} /></Page>;
}
