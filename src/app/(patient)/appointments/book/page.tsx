"use client";
import { CheckCircle2, MapPin, Video } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Avatar, Button, Card, Inset, LinkBtn, Page, Pills, Select, Steps, TextArea, cx, useErrorText } from "@/components/ui";
import { DayPicker, TimePicker } from "@/features/appointments";
import { fmtMoney, fmtNum } from "@/lib/format";
import { usePatient, useStore, useT } from "@/lib/store";
import { dayKey, fmtDate, fmtTime, fmtWeekday } from "@/lib/time";
import { AppError, api } from "@/services";

export default function P() { return <Suspense><Book /></Suspense>; }

const opt = (on: boolean) => cx("rounded-xl border px-4 py-3.5 text-left text-sm font-semibold transition", on ? "border-primary bg-soft text-deep ring-1 ring-primary" : "border-line2 bg-white hover:border-primary/40");

function Book() {
  const { t, l, lang } = useT();
  const p = usePatient(), toast = useStore((s) => s.toast), err = useErrorText();
  const wanted = useSearchParams().get("doctor"), pre = p.doctors.find((d) => d.id === wanted && d.active);
  const [step, setStep] = useState(pre ? 2 : 0), [dep, setDep] = useState(pre?.deptId ?? ""), [docId, setDocId] = useState(pre?.id ?? "");
  const [day, setDay] = useState(""), [at, setAt] = useState(""), [kind, setKind] = useState<"clinic" | "video">("clinic"), [reason, setReason] = useState(""), [who, setWho] = useState(p.me.id);
  const [busy, setBusy] = useState(false), [done, setDone] = useState(false);
  const doc = p.doctors.find((d) => d.id === docId);
  const names = [t("Bo‘lim", "Отделение", "Department"), t("Shifokor", "Врач", "Doctor"), t("Sana", "Дата", "Date"), t("Vaqt", "Время", "Time"), t("Sabab", "Причина", "Reason"), t("Tasdiqlash", "Проверка", "Confirm")];
  const ok = [!!dep, !!doc, !!day, !!at, reason.trim().length > 2, true][step];
  const doctors = p.doctors.filter((d) => d.active && d.deptId === dep);
  const confirm = async () => {
    setBusy(true);
    try { await api.book({ patientId: who, doctorId: docId, at, kind, reason: reason.trim() }); setDone(true); }
    catch (e) { toast(err(e), true); if (e instanceof AppError && e.code === "slot_taken") { setAt(""); setStep(3); } }
    finally { setBusy(false); }
  };
  if (done && doc) return (
    <Page title={t("Tayyor", "Готово", "Done")} width="max-w-xl">
      <Card className="py-10 text-center"><CheckCircle2 className="mx-auto mb-3 size-14 text-ok" /><h2 className="text-xl font-bold">{t("Qabulga yozildingiz", "Вы записаны на прием", "Your visit is booked")}</h2><p className="mt-2 text-ink2">{doc.name}, {fmtDate(at)}, {fmtTime(at)}</p><p className="mt-1 text-sm text-ink3">{t("Eslatma SMS orqali keladi.", "Напоминание придет по SMS.", "We will send an SMS reminder.")}</p><div className="mt-6 flex flex-wrap justify-center gap-2"><LinkBtn href="/appointments">{t("Qabullarim", "Мои приемы", "My visits")}</LinkBtn><LinkBtn href="/check-in" variant="outline">{t("Anketani to‘ldirish", "Заполнить анкету", "Check in now")}</LinkBtn></div></Card>
    </Page>
  );
  const head = (a: string, b: string) => <div className="mb-5"><h2 className="text-lg font-bold">{a}</h2><p className="text-sm text-ink2">{b}</p></div>;
  return (
    <Page title={t("Qabulga yozilish", "Запись на прием", "Book appointment")} sub={t("6 qadam, taxminan 1 daqiqa", "6 шагов, около минуты", "Complete the steps below to schedule your visit")} width="max-w-4xl" action={<LinkBtn variant="ghost" href="/appointments">{t("Yopish", "Закрыть", "Cancel")}</LinkBtn>}>
      <Steps items={names} step={step} onStep={setStep} />
      <Card className="sm:p-8">
        {step === 0 && <>{head(t("Bo‘limni tanlang", "Выберите отделение", "Choose department"), t("Qaysi mutaxassis kerak?", "Какой специалист нужен?", "Select the specialty for your visit"))}<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{p.departments.filter((d) => d.active && p.doctors.some((x) => x.active && x.deptId === d.id)).map((d) => <button key={d.id} type="button" aria-pressed={dep === d.id} className={opt(dep === d.id)} onClick={() => { if (d.id !== dep) { setDep(d.id); setDocId(""); setDay(""); setAt(""); } }}>{l(d.name)}</button>)}</div></>}
        {step === 1 && <>{head(t("Shifokorni tanlang", "Выберите врача", "Choose doctor"), l(p.dept(dep).name))}<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{doctors.map((d) => <button key={d.id} type="button" aria-pressed={docId === d.id} className={cx(opt(docId === d.id), "flex items-center gap-3")} onClick={() => { if (d.id !== docId) { setDocId(d.id); setDay(""); setAt(""); } }}><Avatar name={d.name} className="size-12" /><span><span className="block">{d.name}</span><span className="block text-xs font-normal text-ink2">★ {fmtNum(d.rating, lang)} · {t(`${d.years} yil tajriba`, `стаж: ${d.years} лет`, `${d.years} years`)}</span><span className="block text-xs font-normal text-ink2">{fmtMoney(d.price, lang)}</span></span></button>)}</div></>}
        {step === 2 && doc && <>{head(t("Kunni tanlang", "Выберите день", "Choose date"), doc.name)}<DayPicker doctor={doc} value={day} onChange={(d) => { setDay(d); setAt(""); }} /></>}
        {step === 3 && doc && <>{head(t("Vaqtni tanlang", "Выберите время", "Choose time"), `${fmtWeekday(day, lang)}, ${fmtDate(day)}`)}<TimePicker suggest doctor={doc} day={day} value={at} onChange={setAt} /></>}
        {step === 4 && doc && <>{head(t("Qabul haqida", "О приеме", "About the visit"), t("Shifokor oldindan tayyorlanadi", "Врач подготовится заранее", "Helps your doctor prepare"))}
          <div className="space-y-5">
            <Pills label={t("Qabul turi", "Тип приема", "Visit type")} value={kind} onChange={setKind} items={[["clinic", t("Klinikada", "В клинике", "At the clinic")], ["video", t("Video orqali", "По видео", "By video")]]} />
            {p.family.length > 1 && <Select label={t("Kim uchun", "Для кого", "Who is it for")} value={who} onChange={(e) => setWho(e.target.value)}>{p.family.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</Select>}
            <TextArea label={t("Nima bezovta qilyapti?", "Что беспокоит?", "What is the reason?")} value={reason} maxLength={300} rows={4} onChange={(e) => setReason(e.target.value)} />
          </div></>}
        {step === 5 && doc && <>{head(t("Tekshirib oling", "Проверьте данные", "Check the details"), t("Hammasi to‘g‘rimi?", "Все верно?", "Is everything right?"))}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><Inset label={t("Shifokor", "Врач", "Doctor")}>{doc.name}, {l(p.dept(doc.deptId).name)}</Inset><Inset label={t("Bemor", "Пациент", "Patient")}>{p.person(who).name}</Inset><Inset label={t("Vaqt", "Время", "Time")}>{fmtWeekday(dayKey(at), lang)}, {fmtDate(at)}, {fmtTime(at)}</Inset><Inset label={t("Turi", "Тип", "Type")}><span className="flex items-center gap-1.5">{kind === "video" ? <><Video className="size-4" />{t("Video", "Видео", "Video")}</> : <><MapPin className="size-4" />{p.clinic.address}</>}</span></Inset><Inset label={t("Sabab", "Причина", "Reason")}>{reason}</Inset><Inset label={t("Narxi", "Цена", "Price")}>{fmtMoney(kind === "video" ? doc.videoPrice : doc.price, lang)}</Inset></div></>}
        <div className="mt-8 flex justify-between border-t border-line pt-5">
          <Button variant="ghost" disabled={!step} onClick={() => setStep(step - 1)}>{t("Orqaga", "Назад", "Back")}</Button>
          {step < 5 ? <Button disabled={!ok} onClick={() => setStep(step + 1)}>{t("Davom etish", "Далее", "Continue")}</Button> : <Button busy={busy} onClick={confirm}>{t("Yozilish", "Записаться", "Book visit")}</Button>}
        </div>
      </Card>
    </Page>
  );
}
