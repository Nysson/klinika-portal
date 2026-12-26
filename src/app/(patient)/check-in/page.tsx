"use client";
import { CheckCircle2, ClipboardCheck } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { Badge, Button, Card, Empty, FileDrop, Inset, Input, LinkBtn, Page, Steps, TextArea } from "@/components/ui";
import { usePatient, useStore, useT } from "@/lib/store";
import { fmtDate, fmtTime } from "@/lib/time";
import { api, type Appointment, type CheckIn } from "@/services";

export default function CheckInPage() {
  const { t } = useT();
  const p = usePatient();
  const appts = p.appointments.filter((a) => a.status === "upcoming").sort((a, b) => a.at.localeCompare(b.at));
  const [id, setId] = useState("");
  const a = appts.find((x) => x.id === id) ?? (appts.length === 1 ? appts[0] : undefined);
  const page = { width: "max-w-3xl", title: t("Raqamli check-in", "Онлайн-анкета", "Digital check-in"), sub: t("Anketani uyda to‘ldiring, klinikada kutmang", "Заполните дома и не ждите в клинике", "Complete forms, verify insurance, and sign consent online") };
  if (!appts.length) return <Page {...page}><Card><Empty icon={ClipboardCheck} title={t("Yaqin qabul yo‘q", "Ближайших приемов нет", "No upcoming visits")} text={t("Anketa qabulga bog‘lanadi. Avval yoziling.", "Анкета привязана к приему. Сначала запишитесь.", "The form belongs to a visit. Book one first.")} action={<LinkBtn href="/appointments/book">{t("Yozilish", "Записаться", "Book")}</LinkBtn>} /></Card></Page>;
  if (!a) return (
    <Page {...page}><div className="space-y-3"><h2 className="font-bold">{t("Qaysi qabul uchun?", "Для какого приема?", "Which visit is this for?")}</h2>{appts.map((x) => { const c = p.checkIns.find((k) => k.appointmentId === x.id); return <button key={x.id} type="button" onClick={() => setId(x.id)} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5 text-left shadow-card hover:border-primary/30"><span><b className="block">{p.doctor(x.doctorId).name}</b><span className="text-sm text-ink2">{fmtDate(x.at)}, {fmtTime(x.at)}</span></span><Badge tone={c?.doneAt ? "ok" : c ? "warn" : "red"}>{c?.doneAt ? t("To‘ldirilgan", "Заполнена", "Done") : c ? t("Davom ettirish", "Продолжить", "Continue") : t("Boshlash", "Начать", "Start")}</Badge></button>; })}</div></Page>
  );
  return <Page {...page} action={appts.length > 1 && <Button variant="ghost" onClick={() => setId("")}>{t("Boshqa qabul", "Другой прием", "Other visit")}</Button>}><Form key={a.id} a={a} /></Page>;
}

type K = "name" | "preferred" | "phone" | "policyOk" | "complaint" | "since" | "smoking" | "medications" | "allergies" | "emergencyName" | "emergencyPhone" | "agree";

function Form({ a }: { a: Appointment }) {
  const { t } = useT();
  const p = usePatient(), toast = useStore((x) => x.toast);
  const saved = p.checkIns.find((c) => c.appointmentId === a.id);
  const [c, setC] = useState<CheckIn>(() => saved ?? { appointmentId: a.id, patientId: p.me.id, step: 0, data: { name: p.me.name, preferred: p.me.name.split(" ")[0], phone: p.me.phone, medications: p.me.medications ?? "", allergies: p.me.allergies ?? "", emergencyName: p.me.emergencyName ?? "", emergencyPhone: p.me.emergencyPhone ?? "", smoking: "no" } });
  const save = (n: CheckIn) => { setC(n); void api.saveCheckIn(n); };
  const f = (k: K) => ({ value: c.data[k] ?? "", onChange: (e: { target: { value: string } }) => setC({ ...c, data: { ...c.data, [k]: e.target.value } }), onBlur: () => void api.saveCheckIn(c), maxLength: 500 });
  const names = [t("Shaxsiy", "Личные данные", "Personal info"), t("Hujjat", "Документ", "ID upload"), t("Sug‘urta", "Страховка", "Insurance"), t("So‘rovnoma", "Опрос", "Questionnaire"), t("Dorilar", "Лекарства", "Medications"), t("Allergiya", "Аллергия", "Allergies"), t("Yaqin odam", "Контакт", "Emergency contact"), t("Rozilik", "Согласие", "Consent")];
  const d = c.data, s = c.step, pol = p.policies.find((x) => x.tier === "primary");
  const valid = [!!d.name?.trim() && (d.phone ?? "").replace(/\D/g, "").length >= 9, !!c.idFile, true, !!d.complaint?.trim(), true, true, !!d.emergencyName?.trim() && (d.emergencyPhone ?? "").replace(/\D/g, "").length >= 9, d.agree === "yes" && !!c.signature][s];
  if (c.doneAt) return <Card className="py-10 text-center"><CheckCircle2 className="mx-auto mb-3 size-14 text-ok" /><h2 className="text-xl font-bold">{t("Check-in qilingan", "Анкета заполнена", "You're checked in")}</h2><p className="mt-2 mb-6 text-sm text-ink2">{fmtDate(a.at)}, {fmtTime(a.at)}. {t("Shifokor anketangizni ko‘radi.", "Врач увидит вашу анкету.", "Your doctor can see your form.")}</p><Button variant="outline" onClick={() => save({ ...c, doneAt: undefined, step: 0 })}>{t("O‘zgartirish", "Изменить", "Edit")}</Button></Card>;
  return (
    <>
      <Steps items={names} step={s} onStep={(n) => save({ ...c, step: n })} />
      <Card className="sm:p-7">
        <h2 className="mb-5 text-lg font-bold">{names[s]}</h2>
        {s === 0 && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><Input label={t("Ism va familiya", "Имя и фамилия", "Legal name")} {...f("name")} /><Input label={t("Qanday murojaat qilaylik", "Как к вам обращаться", "Preferred name")} {...f("preferred")} /><Input type="tel" label={t("Telefon", "Телефон", "Phone")} {...f("phone")} /></div>}
        {s === 1 && <div className="space-y-3"><p className="text-sm text-ink2">{t("Demoda haqiqiy hujjat yuklamang, istalgan rasm yetadi.", "В демо не загружайте настоящий документ, подойдет любая картинка.", "Do not upload a real ID in the demo, any picture will do.")}</p><FileDrop files={c.idFile ? [c.idFile] : []} onChange={(x) => save({ ...c, idFile: x[0] })} /></div>}
        {s === 2 && (pol ? <div className="space-y-4"><div className="grid grid-cols-2 gap-3"><Inset label={t("Kompaniya", "Компания", "Company")}>{pol.company}</Inset><Inset label={t("Raqami", "Номер", "Number")}>{pol.number}</Inset></div><p className="text-sm text-ink2">{t("Polis o‘zgargan bo‘lsa, “Sug‘urta” sahifasida yangilang.", "Если полис изменился, обновите его в разделе «Страховка».", "If your policy changed, update it under Insurance.")}</p></div> : <p className="text-sm text-ink2">{t("Polis yo‘q. To‘lovni o‘zingiz qilasiz.", "Полиса нет. Оплата самостоятельно.", "No policy on file. You will pay yourself.")}</p>)}
        {s === 3 && <div className="space-y-4"><TextArea label={t("Nima bezovta qilyapti?", "Что вас беспокоит?", "What brings you in?")} {...f("complaint")} /><Input label={t("Qachondan beri?", "Как давно?", "Since when?")} {...f("since")} /><fieldset><legend className="mb-2 text-sm font-medium text-ink2">{t("Chekasizmi?", "Вы курите?", "Do you smoke?")}</legend><div className="flex gap-5">{[["no", t("Yo‘q", "Нет", "No")], ["yes", t("Ha", "Да", "Yes")]].map(([v, n]) => <label key={v} className="flex min-h-11 items-center gap-2 text-sm font-medium"><input type="radio" name="smoke" className="size-5 accent-primary" checked={d.smoking === v} onChange={() => save({ ...c, data: { ...d, smoking: v } })} />{n}</label>)}</div></fieldset></div>}
        {s === 4 && <TextArea rows={4} label={t("Hozir ichayotgan dorilaringiz (yo‘q bo‘lsa, bo‘sh qoldiring)", "Какие лекарства принимаете (если нет, оставьте пустым)", "Current medications (leave empty if none)")} {...f("medications")} />}
        {s === 5 && <TextArea rows={4} label={t("Allergiyangiz bormi (yo‘q bo‘lsa, bo‘sh qoldiring)", "Есть ли аллергия (если нет, оставьте пустым)", "Allergies (leave empty if none)")} {...f("allergies")} />}
        {s === 6 && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><Input label={t("Ismi", "Имя", "Name")} {...f("emergencyName")} /><Input type="tel" label={t("Telefoni", "Телефон", "Phone")} {...f("emergencyPhone")} /></div>}
        {s === 7 && <div className="space-y-5"><p className="rounded-xl bg-inset p-4 text-sm leading-relaxed">{t("Ko‘rikdan o‘tishga va kiritgan ma’lumotlarim davolash uchun ishlatilishiga roziman. (Namuna matn, haqiqiysini klinika yuristi beradi.)", "Согласен(на) на осмотр и использование моих данных для лечения. (Образец, настоящий текст даст юрист клиники.)", "I agree to the examination and to the use of my data for treatment. (Sample text, the clinic's lawyer will provide the real one.)")}</p><label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" className="size-5 accent-primary" checked={d.agree === "yes"} onChange={(e) => save({ ...c, data: { ...d, agree: e.target.checked ? "yes" : "" } })} />{t("O‘qidim, roziman", "Прочитал(а), согласен(на)", "I have read this and agree")}</label><Signature value={c.signature} onChange={(x) => save({ ...c, signature: x })} /></div>}
        <div className="mt-8 flex justify-between border-t border-line pt-5"><Button variant="ghost" disabled={!s} onClick={() => save({ ...c, step: s - 1 })}>{t("Orqaga", "Назад", "Back")}</Button><Button disabled={!valid} onClick={() => { if (s < 7) save({ ...c, step: s + 1 }); else { save({ ...c, doneAt: new Date().toISOString() }); toast(t("Anketa yuborildi", "Анкета отправлена", "Form submitted")); } }}>{s < 7 ? t("Davom etish", "Далее", "Continue") : t("Yuborish", "Отправить", "Submit")}</Button></div>
      </Card>
      <p className="mt-3 text-center text-xs text-ink3">{t("Javoblar avtomatik saqlanadi", "Ответы сохраняются автоматически", "Your answers are saved automatically")}</p>
    </>
  );
}

function Signature({ value, onChange }: { value?: string; onChange: (v?: string) => void }) {
  const { t } = useT();
  const ref = useRef<HTMLCanvasElement>(null), down = useRef(false);
  const [saved, setSaved] = useState(value); // oldin saqlangan imzo rasm bo'lib ko'rinadi
  const at = (e: PointerEvent) => { const c = ref.current!, r = c.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * c.width, ((e.clientY - r.top) / r.height) * c.height] as const; };
  const clear = () => { const c = ref.current; c?.getContext("2d")!.clearRect(0, 0, c.width, c.height); onChange(undefined); setSaved(undefined); };
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm"><span className="font-medium text-ink2">{t("Imzo: barmoq yoki sichqoncha bilan", "Подпись пальцем или мышью", "Sign with your finger or mouse")}</span><button type="button" onClick={clear} className="min-h-9 px-2 font-semibold text-deep">{t("Tozalash", "Очистить", "Clear")}</button></div>
      {saved ? <img src={saved} alt={t("Imzo", "Подпись", "Signature")} className="h-40 w-full rounded-xl border border-line2 bg-white object-contain" /> : (
        <canvas ref={ref} width={800} height={280} aria-label={t("Imzo maydoni", "Поле подписи", "Signature area")} className="h-40 w-full touch-none rounded-xl border border-dashed border-primary/40 bg-[#fffbfb]"
          onPointerDown={(e) => { down.current = true; e.currentTarget.setPointerCapture(e.pointerId); const g = e.currentTarget.getContext("2d")!; g.lineWidth = 4; g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#1a1212"; g.beginPath(); g.moveTo(...at(e)); }}
          onPointerMove={(e) => { if (!down.current) return; const g = e.currentTarget.getContext("2d")!; g.lineTo(...at(e)); g.stroke(); }}
          onPointerUp={(e) => { down.current = false; const el = e.currentTarget, px = el.getContext("2d")!.getImageData(0, 0, el.width, el.height).data; let n = 0; for (let i = 3; i < px.length; i += 4) if (px[i]) n++; if (n > 1500) onChange(el.toDataURL("image/png")); }} />
      )}
    </div>
  );
}
