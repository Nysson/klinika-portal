"use client";
import { CalendarDays, FolderHeart, Pill, UserPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar, Button, Input, Modal, Page, Select, card, cx, useAction } from "@/components/ui";
import { nextAppt } from "@/lib/domain";
import { useNow, usePatient, useStore, useT } from "@/lib/store";
import { ageOf, dayKey, fmtDay } from "@/lib/time";
import { api, type Relation } from "@/services";

export default function Family() {
  const { t, lang } = useT();
  const p = usePatient(), now = useNow(), setSession = useStore((s) => s.setSession);
  const { busy, run } = useAction();
  const [add, setAdd] = useState(false);
  const rel: Record<Relation, string> = { self: t("O‘zim", "Я", "Self"), daughter: t("Qizim", "Дочь", "Daughter"), son: t("O‘g‘lim", "Сын", "Son"), mother: t("Onam", "Мама", "Mother"), father: t("Otam", "Папа", "Father"), spouse: t("Turmush o‘rtog‘im", "Супруг(а)", "Spouse") };
  const v = p.vitals.at(-1), next = nextAppt(p.appointments, now), age = ageOf(p.me.birth, now);
  const pick = (id: string) => setSession({ ...p.session, activePatientId: id });
  return (
    <Page width="max-w-[1100px]" title={t("Oila a’zolari", "Семья", "Family members")} sub={t("Kabinetni almashtirib, yaqinlaringizni ham boshqaring", "Переключайтесь между кабинетами близких", "Switch profiles to manage care for dependents")} action={<Button variant="outline" onClick={() => setAdd(true)}><UserPlus className="size-4" />{t("Qo‘shish", "Добавить", "Add family member")}</Button>}>
      <div className="mb-6 flex flex-wrap gap-3">{p.family.map((f) => <button key={f.id} type="button" aria-pressed={f.id === p.me.id} onClick={() => pick(f.id)} className={cx("flex items-center gap-3 rounded-2xl border px-4 py-3 text-left", f.id === p.me.id ? "border-primary bg-soft ring-3 ring-primary/10" : "border-line bg-white hover:border-primary/40")}><Avatar name={f.name} className="size-9 text-xs" /><span className="leading-tight"><b className="block text-sm">{f.name.split(" ")[0]}</b><span className="text-xs text-ink3">{rel[f.relation]}</span></span></button>)}</div>
      <section className={cx(card, "mb-6 overflow-hidden")}>
        <div className="grad-red flex flex-wrap items-center gap-4 p-5 text-white sm:p-6"><Avatar name={p.me.name} className="size-17 text-xl ring-2 ring-white/50" /><div className="flex-1"><p className="text-sm text-white/90">{rel[p.me.relation]}</p><h2 className="text-2xl font-bold">{p.me.name}</h2><p className="text-sm text-white/90">{t(`${age} yosh`, `Возраст: ${age}`, `${age} years old`)}</p></div><span className="rounded-full bg-white/18 px-3 py-1.5 text-xs font-semibold">{t("Hozir ochiq", "Сейчас открыт", "Active profile")}</span></div>
        <div className="grid gap-3 p-5 sm:grid-cols-3 sm:p-6">{[[t("Qon bosimi", "Давление", "Blood pressure"), v ? `${v.sys}/${v.dia}` : "-"], [t("Keyingi qabul", "Следующий прием", "Next visit"), next ? fmtDay(next.at, lang) : "-"], [t("Yangi xabar", "Новые сообщения", "Unread messages"), String(p.messages.filter((m) => m.from === "doctor" && !m.read).length)]].map(([a, b]) => <div key={a} className="rounded-xl bg-inset p-4"><p className="text-sm text-ink3">{a}</p><p className="mt-1 text-xl font-bold">{b}</p></div>)}</div>
      </section>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{([["/appointments", CalendarDays, t("Qabullar", "Приемы", "Appointments"), t("Ko‘rish va yozilish", "Смотреть и записаться", "View and book")], ["/records", FolderHeart, t("Tibbiy tarix", "Медкарта", "Records"), t("Shu odamning tarixi", "История этого человека", "Medical history for this profile")], ["/prescriptions", Pill, t("Retseptlar", "Рецепты", "Medications"), t("Faol dorilar", "Активные лекарства", "Active prescriptions")]] as const).map(([h, I, a, b]) => <Link key={h} href={h} className={cx(card, "p-5 hover:border-primary/30")}><I className="mb-3 size-5 text-primary" /><p className="font-bold">{a}</p><p className="text-sm text-ink2">{b}</p></Link>)}</div>
      <Modal open={add} onClose={() => setAdd(false)} title={t("Oila a’zosini qo‘shish", "Добавить члена семьи", "Add family member")}>
        <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (await run(() => api.addFamily({ ownerId: p.session.userId, name: String(f.get("n")).trim(), birth: String(f.get("b")), relation: f.get("r") as Relation }), t("Qo‘shildi", "Добавлено", "Added"))) setAdd(false); }}>
          <Input name="n" required minLength={3} maxLength={80} label={t("Ism va familiya", "Имя и фамилия", "Full name")} /><Input name="b" type="date" required max={dayKey(now)} min="1900-01-01" label={t("Tug‘ilgan sana", "Дата рождения", "Date of birth")} />
          <Select name="r" label={t("Kim bo‘ladi", "Кем приходится", "Relationship")}>{(Object.keys(rel) as Relation[]).filter((r) => r !== "self").map((r) => <option key={r} value={r}>{rel[r]}</option>)}</Select>
          <Button type="submit" full busy={busy}>{t("Qo‘shish", "Добавить", "Add")}</Button>
        </form>
      </Modal>
    </Page>
  );
}
