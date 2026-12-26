"use client";
import { Activity, ArrowRight, Bell, CalendarDays, CalendarPlus, Clock, CreditCard, FlaskConical, Gauge, HeartPulse, MessageSquare, Pill, Scale, Video, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Avatar, Card, Empty, LinkBtn, cx } from "@/components/ui";
import { LabBadge } from "@/features/labs";
import { bmi, nextAppt, outstanding, rxExpired } from "@/lib/domain";
import { fmtMoney, fmtNum } from "@/lib/format";
import { useNow, usePatient, useT } from "@/lib/store";
import { fmtDate, fmtDay, fmtTime, fmtWeekday, hourOf } from "@/lib/time";

export default function Dashboard() {
  const { t, l, lang } = useT();
  const p = usePatient(), now = useNow();
  const next = nextAppt(p.appointments, now), doc = next && p.doctor(next.doctorId);
  const h = hourOf(now), hi = h < 5 ? t("Xayrli tun,", "Доброй ночи,", "Good evening,") : h < 12 ? t("Xayrli tong,", "Доброе утро,", "Good morning,") : h < 18 ? t("Xayrli kun,", "Добрый день,", "Good afternoon,") : t("Xayrli kech,", "Добрый вечер,", "Good evening,");
  const owed = outstanding(p.invoices), unread = p.messages.filter((m) => m.from === "doctor" && !m.read).length;
  const meds = p.prescriptions.filter((r) => r.reminder && !rxExpired(r, now));
  const parts = [
    unread && t(`${unread} ta yangi xabar bor.`, `Новых сообщений: ${unread}.`, `You have ${unread} new message${unread > 1 ? "s" : ""}.`),
    meds.length && t(`Bugun ${meds.length} ta dori eslatmasi bor.`, `Напоминаний о лекарствах сегодня: ${meds.length}.`, `${meds.length} medication reminder${meds.length > 1 ? "s" : ""} today.`),
  ].filter(Boolean).join(" ") || t("Hozircha yangilik yo‘q.", "Пока новостей нет.", "You are all caught up.");

  const quick: [string, LucideIcon, string, string][] = [
    ["/appointments/book", CalendarPlus, t("Qabulga yozilish", "Записаться", "Book appointment"), "bg-[#fef2f2] text-primary"],
    ["/messages", MessageSquare, t("Shifokorga yozish", "Написать врачу", "Message doctor"), "bg-[#fff1f2] text-[#e11d48]"],
    ["/prescriptions", Pill, t("Retsept so‘rash", "Запросить рецепт", "Request refill"), "bg-[#ecfdf5] text-[#059669]"],
    ["/labs", FlaskConical, t("Tahlillar", "Анализы", "View lab results"), "bg-[#fffbeb] text-[#d97706]"],
    ["/billing", CreditCard, t("To‘lash", "Оплатить", "Pay bill"), "bg-[#fff7ed] text-[#ea580c]"],
  ];
  const v = p.vitals.at(-1), o = p.vitals.at(-2);
  const diff = (a?: number, b?: number) => {
    if (a == null || b == null) return "";
    const d = Math.round((a - b) * 10) / 10;
    return Math.abs(d) < 0.05 ? t("O‘tgan oydagidek", "Как в прошлом месяце", "Same as last month") : `${d > 0 ? "+" : "−"}${fmtNum(Math.abs(d), lang)} ${t("o‘tgan oyga nisbatan", "к прошлому месяцу", "vs last month")}`;
  };
  const hc = p.me.heightCm;
  const stats: [string, string, string, string, LucideIcon, string][] = v ? [
    [t("Qon bosimi", "Давление", "Blood pressure"), `${v.sys}/${v.dia}`, t("mm sim. ust.", "мм рт. ст.", "mmHg"), diff(v.sys, o?.sys), Activity, "from-[#fff5f5] text-primary"],
    [t("Vazn", "Вес", "Weight"), fmtNum(v.weight, lang), t("kg", "кг", "kg"), diff(v.weight, o?.weight), Scale, "from-[#ecfdf5] text-[#059669]"],
    [t("Puls", "Пульс", "Heart rate"), String(v.pulse), t("zarba/daq", "уд/мин", "bpm"), diff(v.pulse, o?.pulse), HeartPulse, "from-[#fff1f3] text-[#e11d48]"],
    ...(hc ? [[t("Tana vazni indeksi", "Индекс массы тела", "BMI"), fmtNum(bmi(v.weight, hc), lang), "", o ? diff(bmi(v.weight, hc), bmi(o.weight, hc)) : "", Gauge, "from-[#fffceb] text-[#d97706]"] as [string, string, string, string, LucideIcon, string]] : []),
  ] : [];
  const more = (href: string, text: string) => <Link href={href} className="text-sm font-semibold text-deep hover:underline">{text}</Link>;

  return (
    <div className="mx-auto max-w-7xl animate-in space-y-6">
      <section className="grad-hero grid gap-6 rounded-[20px] p-5 text-white shadow-[0_20px_44px_rgba(188,0,3,.2)] sm:p-8 xl:grid-cols-[1fr_490px]">
        <div>
          <p className="text-sm">{hi}</p>
          <h1 className="font-serif text-5xl leading-tight">{p.me.name.split(" ")[0]}</h1>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/95">{parts}</p>
          <p className="mt-5 flex flex-wrap gap-2 text-xs font-semibold"><span className="rounded-full bg-white/18 px-3 py-1">{p.me.card}</span>{p.policies.some((x) => x.status === "verified") && <span className="rounded-full bg-white/18 px-3 py-1">{t("Polis faol", "Полис активен", "Policy active")}</span>}</p>
        </div>
        <div className="rounded-2xl border border-white/25 bg-white/10 p-5">
          <p className="label-caps text-white/90">{t("Yaqin qabul", "Ближайший прием", "Upcoming appointment")}</p>
          {next && doc ? (
            <>
              <div className="mt-2 flex justify-between gap-3"><div><p className="text-lg font-bold">{doc.name}</p><p className="text-sm text-white/90">{l(p.dept(doc.deptId).name)}</p></div><Avatar name={doc.name} className="size-13 ring-2 ring-white/50" /></div>
              <p className="mt-3 mb-4 flex flex-wrap gap-x-4 gap-y-1 text-sm"><span className="flex items-center gap-2"><CalendarDays className="size-4" />{fmtWeekday(next.at, lang)}, {fmtDay(next.at, lang)}</span><span className="flex items-center gap-2"><Clock className="size-4" />{fmtTime(next.at)}</span>{next.kind === "video" && <span className="flex items-center gap-2"><Video className="size-4" />{t("Video", "Видео", "Video")}</span>}</p>
              <LinkBtn href={`/appointments?id=${next.id}`} variant="white" full>{t("Qabulni ko‘rish", "Открыть прием", "View appointment")}<ArrowRight className="size-4" /></LinkBtn>
            </>
          ) : <><p className="mt-2 mb-5 text-sm text-white/95">{t("Rejalashtirilgan qabul yo‘q.", "Запланированных приемов нет.", "No visits scheduled.")}</p><LinkBtn href="/appointments/book" variant="white" full>{t("Qabulga yozilish", "Записаться", "Book appointment")}</LinkBtn></>}
        </div>
      </section>

      <nav aria-label={t("Tez amallar", "Быстрые действия", "Quick actions")} className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5 xl:gap-4">
        {quick.map(([href, I, text, c], i) => <Link key={href} href={href} className={cx("flex flex-col items-center gap-3 rounded-2xl border border-line bg-white px-2 py-4 text-center text-sm font-semibold shadow-card transition hover:-translate-y-0.5 hover:border-primary/30", i === 4 && "max-sm:col-span-2")}><span className={cx("grid size-11 place-items-center rounded-xl", c)}><I className="size-5" /></span>{text}</Link>)}
      </nav>

      {stats.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">{t("Salomatlik ko‘rsatkichlari", "Показатели здоровья", "Health summary")}</h2>{more("/labs", t("Dinamika", "Динамика", "View trends"))}</div>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
            {stats.map(([name, val, unit, d, I, c]) => (
              <div key={name} className={cx("rounded-2xl border border-line bg-linear-to-br to-white p-4 shadow-card sm:p-5", c)}>
                <div className="flex items-start justify-between gap-2"><p className="text-sm text-ink2">{name}</p><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white shadow-sm"><I className="size-[18px]" /></span></div>
                <p className="mt-3 text-ink"><b className="text-2xl font-extrabold">{val}</b> <span className="text-sm text-ink2">{unit}</span></p>
                <p className="mt-1 text-xs text-ink3">{d}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[2fr_1fr]">
        <Card title={t("Oxirgi tahlillar", "Последние анализы", "Recent test results")} action={more("/labs", t("Hammasi", "Все", "All results"))}>
          <div className="space-y-3">
            {[...p.labs].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 3).map((r) => (
              <Link key={r.id} href="/labs" className="flex items-center justify-between gap-3 rounded-xl border border-line bg-[#fafbfd] px-4 py-3 hover:border-primary/30">
                <span className="min-w-0"><span className="block text-sm font-semibold">{l(r.name)}</span><span className="text-xs text-ink3">{fmtDate(r.at)}</span></span>
                <span className="flex shrink-0 items-center gap-3 text-sm font-bold max-sm:flex-col max-sm:items-end max-sm:gap-1">{fmtNum(r.value, lang)} {r.unit}<LabBadge r={r} /></span>
              </Link>
            ))}
            {!p.labs.length && <Empty icon={FlaskConical} title={t("Tahlil natijalari yo‘q", "Результатов пока нет", "No results yet")} />}
          </div>
        </Card>
        <div className="space-y-6">
          {owed > 0 && <Card><p className="label-caps text-ink3">{t("To‘lanmagan", "К оплате", "Outstanding balance")}</p><p className="my-1 text-2xl font-extrabold">{fmtMoney(owed, lang)}</p><LinkBtn href="/billing" variant="soft" full className="mt-3">{t("To‘lash", "Оплатить", "Pay now")}</LinkBtn></Card>}
          {meds.length > 0 && <Card title={t("Bugungi dorilar", "Лекарства сегодня", "Today's medication")} icon={Pill}><ul className="space-y-2">{meds.map((r) => <li key={r.id} className="flex justify-between gap-2 rounded-xl bg-inset px-3 py-2.5 text-sm"><span><b className="font-semibold">{r.name}</b> {r.dose}</span><span className="font-semibold text-deep">{r.reminderTime}</span></li>)}</ul></Card>}
          <Card title={t("Bildirishnomalar", "Уведомления", "Notifications")} icon={Bell} action={more("/notifications", t("Hammasi", "Все", "All"))}>
            <div className="space-y-2">{p.notices.slice(0, 3).map((n) => <Link key={n.id} href={n.href} className="block rounded-xl border border-line px-3 py-2.5 hover:border-primary/30"><span className="block text-sm font-semibold">{l(n.title)}</span><span className="block text-xs text-ink2">{l(n.body)}</span></Link>)}{!p.notices.length && <p className="text-sm text-ink2">{t("Yangilik yo‘q", "Новостей нет", "Nothing new")}</p>}</div>
          </Card>
        </div>
      </div>
    </div>
  );
}
