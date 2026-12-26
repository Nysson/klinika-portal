"use client";
import { CalendarDays, ClipboardCheck, MessageSquare, Pill, Video } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar, Badge, Button, Card, Empty, LinkBtn, Page } from "@/components/ui";
import { VisitForm } from "@/features/clinical";
import { usePortal, useNow, useT } from "@/lib/store";
import { dayKey, fmtDate, fmtDay, fmtTime, fmtWeekday } from "@/lib/time";
import type { Appointment } from "@/services";

export default function Today() {
  const { t, l, lang } = useT();
  const p = usePortal(), now = useNow(), today = dayKey(now);
  const [done, setDone] = useState<Appointment | null>(null);
  const up = p.appointments.filter((a) => a.status === "upcoming").sort((a, b) => a.at.localeCompare(b.at));
  const mine = up.filter((a) => dayKey(a.at) <= today), next = up.filter((a) => dayKey(a.at) > today).slice(0, 6);
  const unread = p.messages.filter((m) => m.from === "patient" && !m.read), rx = p.rxRequests.filter((q) => q.status === "pending");
  const row = (a: Appointment, act: boolean) => {
    const c = p.checkIns.find((x) => x.appointmentId === a.id), who = p.person(a.patientId);
    return (
      <div key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-line p-4">
        <div className="w-16"><p className="text-lg font-extrabold">{fmtTime(a.at)}</p>{dayKey(a.at) !== today && <p className="text-xs text-ink3">{fmtDate(a.at).slice(0, 5)}</p>}</div>
        <Avatar name={who.name} /><div className="min-w-24 flex-1"><Link href={`/doctor/patients?id=${who.id}`} className="font-semibold hover:underline">{who.name}</Link><p className="text-sm text-ink2">{l(a.reason)}</p></div>
        {a.kind === "video" && <Badge><Video className="mr-1 inline size-3.5" />{t("Video", "Видео", "Video")}</Badge>}<Badge tone={c?.doneAt ? "ok" : "warn"}>{c?.doneAt ? t("Anketa bor", "Анкета есть", "Checked in") : t("Anketa yo‘q", "Без анкеты", "No check-in")}</Badge>
        {act && <Button size="sm" onClick={() => setDone(a)}>{t("Yakunlash", "Завершить", "Complete")}</Button>}
      </div>
    );
  };
  const stat = (I: typeof Pill, n: number, name: string, href: string) => <Link href={href} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-card hover:border-primary/30"><span className="grid size-11 place-items-center rounded-xl bg-soft text-primary"><I className="size-5" /></span><span><b className="block text-2xl leading-tight font-extrabold">{n}</b><span className="text-sm text-ink2">{name}</span></span></Link>;
  return (
    <Page title={t("Bugun", "Сегодня", "Today")} sub={`${fmtWeekday(today, lang)}, ${fmtDay(today, lang)}`}>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stat(CalendarDays, mine.length, t("qabul kutyapti", "приемов сегодня", "visits today"), "/doctor/schedule")}{stat(MessageSquare, unread.length, t("yangi xabar", "новых сообщений", "new messages"), "/doctor/messages")}{stat(Pill, rx.length, t("retsept so‘rovi", "запросов рецептов", "Rx requests"), "/doctor/requests")}{stat(ClipboardCheck, p.labs.filter((x) => !x.released && x.doctorId === p.session.userId).length, t("ochilmagan tahlil", "неоткрытых анализов", "unreleased labs"), "/doctor/labs")}</div>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Card title={t("Bugungi qabullar", "Приемы на сегодня", "Today's visits")}><div className="space-y-3">{mine.map((a) => row(a, true))}{!mine.length && <Empty icon={CalendarDays} title={t("Bugunga qabul yo‘q", "На сегодня приемов нет", "No visits today")} />}</div></Card>
          <Card title={t("Keyingi kunlar", "Ближайшие дни", "Coming up")}><div className="space-y-3">{next.map((a) => row(a, false))}{!next.length && <p className="text-sm text-ink2">{t("Yozilganlar yo‘q", "Записей нет", "Nothing booked")}</p>}</div></Card>
        </div>
        <div className="space-y-6">
          <Card title={t("Javobsiz xabarlar", "Без ответа", "Unanswered messages")}><div className="space-y-2">{unread.slice(-4).map((m) => <Link key={m.id} href={`/doctor/messages?patient=${m.patientId}`} className="block rounded-xl border border-line p-3 hover:bg-soft"><b className="text-sm">{p.person(m.patientId).name}</b><p className="truncate text-sm text-ink2">{l(m.text) || m.files[0]?.name}</p></Link>)}{!unread.length && <p className="text-sm text-ink2">{t("Hammasiga javob berilgan", "На все отвечено", "All caught up")}</p>}</div></Card>
          <Card title={t("Retsept so‘rovlari", "Запросы рецептов", "Rx requests")} action={rx.length > 0 && <LinkBtn size="sm" variant="soft" href="/doctor/requests">{t("Ko‘rish", "Открыть", "Review")}</LinkBtn>}>{rx.length ? rx.slice(0, 3).map((q) => <p key={q.id} className="py-1 text-sm"><b>{p.person(q.patientId).name}</b>: {p.prescriptions.find((r) => r.id === q.rxId)?.name}</p>) : <p className="text-sm text-ink2">{t("Yangi so‘rov yo‘q", "Новых запросов нет", "No new requests")}</p>}</Card>
        </div>
      </div>
      <VisitForm a={done} onClose={() => setDone(null)} />
    </Page>
  );
}
