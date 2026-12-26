"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Page } from "@/components/ui";
import { Chat, type Thread } from "@/features/chat";
import { usePatient, useT } from "@/lib/store";
import { api } from "@/services";

export default function P() { return <Suspense><Messages /></Suspense>; }

function Messages() {
  const { t, l } = useT();
  const p = usePatient();
  const [typing, setTyping] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const wanted = useSearchParams().get("doctor") ?? "";
  useEffect(() => { const x = timers.current; return () => x.forEach(clearTimeout); }, []);
  const threads = p.doctors.filter((d) => d.active || p.messages.some((m) => m.doctorId === d.id)).map((d): Thread => ({ key: d.id, patientId: p.me.id, doctorId: d.id, name: d.name, sub: l(p.dept(d.deptId).name) }));
  /** Demo: shifokor boshqa oynada kirmagan bo'lsa, o'rniga avtomatik javob keladi */
  const autoReply = (x: Thread) => {
    if (Date.now() - Number(localStorage.getItem(`klinika-online-${x.doctorId}`) ?? 0) < 20_000) return;
    timers.current.push(setTimeout(() => setTyping(x.key), 900), setTimeout(() => {
      setTyping("");
      void api.sendMessage(x.patientId, x.doctorId, "doctor", t("Xabaringizni oldim, ko‘rib chiqib javob yozaman. (Demo javob)", "Спасибо, сообщение получено, посмотрю и отвечу. (Демо-ответ)", "Got your message, I will review it and get back to you. (Demo reply)"), []);
    }, 3200));
  };
  return (
    <Page title={t("Xabarlar", "Сообщения", "Messages")} sub={t("Shifokorlar bilan yozishma", "Переписка с врачами", "Messaging with your care team")}>
      <Chat threads={threads} messages={p.messages} me="patient" typing={typing} onSent={autoReply} initial={wanted} notice={<p className="border-b border-line bg-soft px-5 py-2 text-xs text-deep">{t("Shoshilinch holatda xabar kutmang, 103 ga qo‘ng‘iroq qiling.", "В экстренной ситуации не ждите ответа, звоните 103.", "In an emergency do not wait for a reply, call 103.")}</p>} />
    </Page>
  );
}
