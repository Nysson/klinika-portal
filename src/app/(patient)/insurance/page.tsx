"use client";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Card, Empty, FileDrop, Page, Select, cx, useAction, type Tone } from "@/components/ui";
import { fmtMoney } from "@/lib/format";
import { usePatient, useT } from "@/lib/store";
import { fmtDate } from "@/lib/time";
import { api, type FileRef, type Policy } from "@/services";

export default function Insurance() {
  const { t, lang } = useT();
  const p = usePatient();
  const { busy, run } = useAction();
  const [files, setFiles] = useState<FileRef[]>([]);
  const [id, setId] = useState(p.policies.find((x) => x.status !== "verified")?.id ?? p.policies[0]?.id ?? "");
  const cur = p.policies.find((x) => x.id === id), main = p.policies.find((x) => x.tier === "primary");
  const st: Record<Policy["status"], [Tone, string]> = { verified: ["ok", t("Tasdiqlangan", "Подтвержден", "Verified")], pending: ["warn", t("Tekshirilmoqda", "На проверке", "In review")], rejected: ["bad", t("Tasdiqlanmadi", "Не подтвержден", "Rejected")], unverified: ["mute", t("Tekshirilmagan", "Не проверен", "Not verified")] };
  if (!p.policies.length) return <Page width="max-w-4xl" title={t("Sug‘urta", "Страховка", "Insurance")}><Card><Empty icon={ShieldCheck} title={t("Polis ulanmagan", "Полис не привязан", "No policy on file")} text={t("Polisni klinika registraturasi qo‘shadi.", "Полис добавляет регистратура клиники.", "The clinic front desk can add a policy.")} /></Card></Page>;
  return (
    <Page width="max-w-4xl" title={t("Sug‘urta", "Страховка", "Insurance")} sub={t("Polis va qoplash shartlari", "Полисы и условия покрытия", "Coverage details and card management")} action={<Button busy={busy} disabled={!cur || cur.status === "pending"} onClick={async () => { if (await run(() => api.submitPolicy(id, files), t("Tekshiruvga yuborildi", "Отправлено на проверку", "Sent for review"))) setFiles([]); }}><BadgeCheck className="size-4" />{t("Tekshirishga yuborish", "Отправить на проверку", "Verify insurance")}</Button>}>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {p.policies.map((x) => { const dark = x.tier === "primary"; return (
          <section key={x.id} className={cx("rounded-2xl p-6 shadow-card", dark ? "grad-policy text-white" : "border border-line bg-white")}>
            <div className="flex items-start justify-between gap-2"><p className={cx("label-caps", dark ? "text-white/80" : "text-ink3")}>{dark ? t("Asosiy polis", "Основной полис", "Primary insurance") : t("Qo‘shimcha polis", "Дополнительный полис", "Secondary insurance")}</p><Badge tone={st[x.status][0]}>{st[x.status][1]}</Badge></div>
            <p className="mt-1 text-xl font-bold">{x.company}</p><p className="my-6 font-mono text-lg tracking-widest">{x.number}</p>
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">{[[t("Egasi", "Владелец", "Member"), p.me.name], [t("Dastur", "Программа", "Plan"), x.program], [t("Muddati", "До", "Valid to"), fmtDate(x.to)]].map(([a, b]) => <div key={a} className="min-w-0"><p className={cx("text-xs", dark ? "text-white/75" : "text-ink3")}>{a}</p><p className="font-semibold break-words">{b}</p></div>)}</div>
          </section>); })}
        {main && <Card title={t("Qoplash shartlari", "Условия покрытия", "Coverage details")}><dl className="divide-y divide-line text-sm">{[[t("Yillik limit", "Годовой лимит", "Annual limit"), fmtMoney(main.limit, lang)], [t("Ishlatilgan", "Использовано", "Used"), fmtMoney(main.used, lang)], [t("Qolgan limit", "Остаток", "Remaining"), fmtMoney(main.limit - main.used, lang)], [t("Bemor ulushi", "Доля пациента", "Your share"), `${main.share}%`], [t("Amal qiladi", "Действует", "Valid"), `${fmtDate(main.from)} – ${fmtDate(main.to)}`]].map(([a, b]) => <div key={a} className="flex justify-between gap-3 py-3 first:pt-0"><dt className="text-ink2">{a}</dt><dd className="text-right font-semibold">{b}</dd></div>)}</dl><div className="mt-3 h-2 overflow-hidden rounded-full bg-mutebg"><div className="h-full bg-primary" style={{ width: `${Math.max(1, (main.used / main.limit) * 100)}%` }} /></div></Card>}
        <Card title={t("Polis rasmini yuklash", "Загрузить фото полиса", "Upload insurance card")}><div className="space-y-4"><p className="text-sm text-ink2">{t("Old va orqa tomoni bo‘lsa, tezroq tekshiramiz.", "С фото обеих сторон проверим быстрее.", "Front and back photos help us verify faster.")}</p><Select label={t("Polis", "Полис", "Policy")} value={id} onChange={(e) => setId(e.target.value)}>{p.policies.map((x) => <option key={x.id} value={x.id}>{x.company}</option>)}</Select><FileDrop multiple files={files.length ? files : cur?.files ?? []} onChange={setFiles} /></div></Card>
      </div>
    </Page>
  );
}
