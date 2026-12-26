"use client";
import { Clock, Languages, Star } from "lucide-react";
import { useState } from "react";
import { Avatar, Badge, Card, Empty, LinkBtn, Page, SearchInput, Select } from "@/components/ui";
import { matches, nextSlot } from "@/lib/domain";
import { fmtMoney, fmtNum } from "@/lib/format";
import { useNow, usePatient, useT } from "@/lib/store";
import { DAY, dayKey, fmtDay, fmtTime } from "@/lib/time";

export default function Doctors() {
  const { t, l, lang } = useT();
  const p = usePatient(), now = useNow();
  const [q, setQ] = useState(""), [dep, setDep] = useState("");
  const names = { uz: t("o‘zbek", "узбекский", "Uzbek"), ru: t("rus", "русский", "Russian"), en: t("ingliz", "английский", "English") };
  const list = p.doctors.filter((d) => d.active && p.dept(d.deptId).active && (!dep || d.deptId === dep) && matches(q, d.name, l(p.dept(d.deptId).name)));
  return (
    <Page title={t("Shifokorlar", "Врачи", "Doctors")} sub={t(`${p.clinic.name} shifokorlari`, `Врачи: ${p.clinic.name}`, `Your care team at ${p.clinic.name}`)} action={<LinkBtn href="/appointments/book">{t("Qabulga yozilish", "Записаться", "Book with a doctor")}</LinkBtn>}>
      <div className="mb-5 grid items-end gap-3 sm:grid-cols-[1fr_240px]"><SearchInput value={q} onChange={setQ} placeholder={t("Ism yoki bo‘lim", "Имя или отделение", "Name or department")} /><Select label={t("Bo‘lim", "Отделение", "Department")} value={dep} onChange={(e) => setDep(e.target.value)}><option value="">{t("Hamma bo‘limlar", "Все отделения", "All departments")}</option>{p.departments.filter((d) => d.active).map((d) => <option key={d.id} value={d.id}>{l(d.name)}</option>)}</Select></div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {list.map((d) => {
          const s = nextSlot(d, p.busy, now), soon = s && Date.parse(s) - now < 2 * DAY;
          return (
            <Card key={d.id} className="flex flex-col">
              <div className="flex gap-4"><Avatar name={d.name} className="size-16 text-lg" /><div className="min-w-0"><h2 className="font-bold">{d.name}</h2><p className="mb-1.5 text-sm text-ink2">{l(p.dept(d.deptId).name)}</p><Badge tone={soon ? "ok" : "mute"}>{!s ? t("Vaqt yo‘q", "Нет мест", "Fully booked") : soon ? t("Bo‘sh vaqt bor", "Есть места", "Available") : t("Vaqt kam", "Мало мест", "Limited")}</Badge></div></div>
              <ul className="my-4 flex-1 space-y-2 text-sm text-ink2 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-primary [&>li]:flex [&>li]:gap-2.5">
                <li><Star className="fill-[#f59e0b] !text-[#f59e0b]" />{fmtNum(d.rating, lang)} · {t(`${d.years} yil tajriba`, `стаж: ${d.years} лет`, `${d.years} years experience`)}</li>
                <li><Languages />{d.langs.map((x) => names[x]).join(", ")}</li>
                <li><Clock />{s ? `${t("Eng yaqin", "Ближайшее", "Next")}: ${dayKey(s) === dayKey(now) ? t("bugun", "сегодня", "today") : fmtDay(s, lang)}, ${fmtTime(s)}` : "-"}</li>
              </ul>
              <p className="mb-3 text-sm"><b>{fmtMoney(d.price, lang)}</b> <span className="text-ink3">/ {t("video", "видео", "video")} {fmtMoney(d.videoPrice, lang)}</span></p>
              <LinkBtn href={`/appointments/book?doctor=${d.id}`} variant="outline" full>{t("Yozilish", "Записаться", "Schedule visit")}</LinkBtn>
            </Card>
          );
        })}
      </div>
      {!list.length && <Card><Empty title={t("Shifokor topilmadi", "Врач не найден", "No doctors found")} /></Card>}
    </Page>
  );
}
