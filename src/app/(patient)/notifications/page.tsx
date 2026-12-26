"use client";
import { Bell, CalendarDays, ClipboardCheck, CreditCard, FlaskConical, MessageSquare, Pill } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Empty, Page, Pills, cx } from "@/components/ui";
import { usePatient, useT } from "@/lib/store";
import { fmtDate, fmtTime } from "@/lib/time";
import { api, type NoticeType } from "@/services";

const icons = { appointment: CalendarDays, lab: FlaskConical, rx: Pill, billing: CreditCard, message: MessageSquare, checkin: ClipboardCheck };
export default function Notifications() {
  const { t, l } = useT();
  const { notices } = usePatient(), router = useRouter();
  const [f, setF] = useState<"all" | "unread" | NoticeType>("all");
  const unread = notices.filter((n) => !n.read);
  const list = f === "all" ? notices : f === "unread" ? unread : notices.filter((n) => n.type === f);
  return (
    <Page width="max-w-4xl" title={t("Bildirishnomalar", "Уведомления", "Notifications")} sub={t(`${unread.length} ta o‘qilmagan`, `Непрочитанных: ${unread.length}`, `${unread.length} unread`)} action={<Button variant="outline" disabled={!unread.length} onClick={() => api.readNotices(unread.map((n) => n.id))}>{t("Hammasini o‘qilgan qilish", "Прочитать все", "Mark all as read")}</Button>}>
      <div className="mb-5"><Pills label={t("Filtr", "Фильтр", "Filter")} value={f} onChange={setF} items={[["all", t("Hammasi", "Все", "All")], ["unread", t("O‘qilmagan", "Новые", "Unread")], ["appointment", t("Qabul", "Приемы", "Visits")], ["lab", t("Tahlil", "Анализы", "Labs")], ["rx", t("Retsept", "Рецепты", "Rx")], ["billing", t("To‘lov", "Оплата", "Billing")], ["message", t("Xabar", "Сообщения", "Messages")], ["checkin", "Check-in"]]} /></div>
      <Card className="divide-y divide-line p-0">
        {list.map((n) => { const I = icons[n.type]; return (
          <button key={n.id} type="button" onClick={() => { void api.readNotices([n.id]); router.push(n.href); }} className="flex w-full items-start gap-4 p-4 text-left first:rounded-t-2xl last:rounded-b-2xl hover:bg-soft/60 sm:p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-primary"><I className="size-[18px]" /></span>
            <span className="min-w-0 flex-1"><span className={cx("block text-sm", n.read ? "font-medium" : "font-bold")}>{l(n.title)}</span><span className="block text-sm text-ink2">{l(n.body)}</span><span className="mt-1 block text-xs text-ink3">{fmtDate(n.at)}, {fmtTime(n.at)}</span></span>
            {!n.read && <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary"><span className="sr-only">{t("yangi", "новое", "new")}</span></span>}
          </button>); })}
        {!list.length && <Empty icon={Bell} title={t("Bu yerda hozircha bo‘sh", "Здесь пока пусто", "Nothing here yet")} />}
      </Card>
    </Page>
  );
}
