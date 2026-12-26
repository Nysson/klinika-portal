"use client";
import { Plus, ShieldCheck, Stethoscope, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LangSwitch } from "@/components/shell/providers";
import { Button, Input, useAction } from "@/components/ui";
import { fmtPhone, phoneKey } from "@/lib/format";
import { useStore, useT } from "@/lib/store";
import { api } from "@/services";
import { DEMO_CODE, DEMO_PHONES } from "@/services/demo/seed";

export default function Login() {
  const { t } = useT();
  const router = useRouter(), setSession = useStore((s) => s.setSession), clinic = useStore((s) => s.db?.clinic), ready = useStore((s) => s.ready);
  const { busy, run } = useAction();
  const [phone, setPhone] = useState(""), [code, setCode] = useState(""), [sent, setSent] = useState(false);
  const signIn = (ph: string, c: string) => run(async () => {
    const s = await api.signIn(ph, c);
    setSession(s);
    router.replace({ patient: "/dashboard", doctor: "/doctor", admin: "/admin" }[s.role]);
  });
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sent) await signIn(phone, code);
    else if (await run(() => api.requestCode(phone))) setSent(true);
  };
  const demo = [["patient", User, t("Bemor", "Пациент", "Patient")], ["doctor", Stethoscope, t("Shifokor", "Врач", "Doctor")], ["admin", ShieldCheck, t("Admin", "Админ", "Admin")]] as const;
  return (
    <main className="app-bg grid min-h-dvh lg:grid-cols-2">
      <div className="grad-hero relative hidden flex-col justify-between p-12 text-white lg:flex">
        <Link href="/" className="flex items-center gap-3 font-bold"><span className="grid size-10 place-items-center rounded-xl bg-white text-primary"><Plus className="size-4" strokeWidth={3} /></span>{clinic?.name ?? "Klinika"}</Link>
        <div><p className="font-display text-7xl leading-[0.95] tracking-wide">{t("Klinika telefoningizda", "Клиника в вашем телефоне", "Your clinic on your phone")}</p><p className="mt-5 max-w-md text-white/90">{t("Yozilish, tahlil, retsept, to‘lov va shifokor bilan yozishma bitta kabinetda.", "Запись, анализы, рецепты, оплата и переписка с врачом в одном кабинете.", "Booking, labs, prescriptions, billing and messages in one place.")}</p></div>
        <p className="text-sm text-white/80">{clinic?.phone}</p>
      </div>
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between lg:justify-end"><Link href="/" aria-label={t("Bosh sahifa", "Главная", "Home")} className="grid size-11 place-items-center rounded-xl bg-primary text-white lg:hidden"><Plus className="size-4" strokeWidth={3} /></Link><LangSwitch /></div>
        <div className="m-auto w-full max-w-sm py-8">
          <h1 className="text-[28px] font-bold tracking-tight">{t("Kirish", "Вход", "Sign in")}</h1>
          <p className="mt-1 mb-6 text-sm text-ink2">{sent ? t(`Kod ${fmtPhone(phone)} raqamiga yuborildi`, `Код отправлен на ${fmtPhone(phone)}`, `Code sent to ${fmtPhone(phone)}`) : t("Telefon raqamingizga kod yuboramiz", "Отправим код на ваш номер", "We will text you a code")}</p>
          <form onSubmit={submit} className="space-y-4">
            {!sent ? <Input key="p" name="phone" type="tel" autoComplete="tel" required label={t("Telefon raqami", "Номер телефона", "Phone number")} placeholder="+998 90 123 45 67" value={phone} onChange={(e) => setPhone(e.target.value)} hint={`${t("Demo uchun", "Для демо", "For the demo")}: ${DEMO_PHONES.patient}`} />
              : <Input key="c" name="code" autoFocus inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required label={t("6 xonali kod", "Код из 6 цифр", "6-digit code")} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} hint={`${t("Demo kod", "Демо-код", "Demo code")}: ${DEMO_CODE}`} className="font-mono text-lg tracking-[.4em]" />}
            <Button type="submit" full busy={busy} disabled={!ready || (!sent && phoneKey(phone).length < 9)}>{sent ? t("Kirish", "Войти", "Sign in") : t("Kod olish", "Получить код", "Get code")}</Button>
            {sent && <Button variant="ghost" full onClick={() => { setSent(false); setCode(""); }}>{t("Raqamni o‘zgartirish", "Изменить номер", "Change number")}</Button>}
          </form>
          <div className="mt-8 rounded-2xl border border-line bg-white p-4">
            <p className="mb-3 text-sm font-semibold">{t("Demoga bir bosishda kirish", "Войти в демо одним нажатием", "Open the demo in one tap")}</p>
            <div className="grid grid-cols-3 gap-2">{demo.map(([r, I, label]) => <button key={r} type="button" disabled={!ready || busy} onClick={() => signIn(DEMO_PHONES[r], DEMO_CODE)} className="flex flex-col items-center gap-2 rounded-xl border border-line2 px-1 py-3 text-xs font-semibold transition hover:border-primary/40 hover:bg-soft"><I className="size-5 text-primary" />{label}</button>)}</div>
            <p className="mt-3 text-xs text-ink3">{t("Ikki oynada ikki xil rol bilan kirsangiz, o‘zgarishlar ikkalasida ham ko‘rinadi.", "Откройте два окна с разными ролями: изменения видны в обоих.", "Open two windows with different roles to see changes sync.")}</p>
          </div>
        </div>
      </div>
    </main>
  );
}
