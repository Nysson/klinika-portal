"use client";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LangSwitch } from "@/components/shell/providers";
import { Button, Card, Input, Modal, Page, Switch, useAction } from "@/components/ui";
import { fmtPhone } from "@/lib/format";
import { usePatient, useStore, useT } from "@/lib/store";
import { api, type NoticeType } from "@/services";

export default function Settings() {
  const { t } = useT();
  const p = usePatient(), router = useRouter(), setSession = useStore((s) => s.setSession);
  const { busy, run } = useAction();
  const [reset, setReset] = useState(false);
  const types: [NoticeType, string][] = [["appointment", t("Qabullar", "Приемы", "Appointments")], ["lab", t("Tahlillar", "Анализы", "Lab results")], ["rx", t("Retseptlar", "Рецепты", "Prescriptions")], ["billing", t("To‘lovlar", "Оплата", "Billing")], ["message", t("Xabarlar", "Сообщения", "Messages")], ["checkin", "Check-in"]];
  const flip = (k: "sms" | "portal", x: NoticeType, v: boolean) => api.savePrefs(p.session.userId, { ...p.prefs, [k]: { ...p.prefs[k], [x]: v } });
  const leave = () => { setSession(null); router.replace("/login"); };
  return (
    <Page width="max-w-4xl" title={t("Sozlamalar", "Настройки", "Settings")}>
      <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2">
        <Card title={t("Profil", "Профиль", "Profile")}>
          <form key={p.me.id} className="space-y-4" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); void run(() => api.savePatient({ id: p.me.id, name: String(f.get("n")).trim(), birth: String(f.get("b")), heightCm: Number(f.get("h")) || 0, allergies: String(f.get("a")) }), t("Saqlandi", "Сохранено", "Saved")); }}>
            <Input name="n" required minLength={3} defaultValue={p.me.name} label={t("Ism va familiya", "Имя и фамилия", "Full name")} />
            <div className="grid grid-cols-2 gap-3"><Input name="b" type="date" required defaultValue={p.me.birth} label={t("Tug‘ilgan sana", "Дата рождения", "Birth date")} /><Input name="h" type="number" min={30} max={250} defaultValue={p.me.heightCm || ""} label={t("Bo‘y, sm", "Рост, см", "Height, cm")} /></div>
            <Input name="a" defaultValue={p.me.allergies} label={t("Allergiya", "Аллергия", "Allergies")} />
            <Input disabled value={fmtPhone(p.me.phone)} label={t("Telefon", "Телефон", "Phone")} hint={t("Raqamni klinika o‘zgartiradi", "Номер меняет клиника", "The clinic can change this")} />
            <Button type="submit" busy={busy}>{t("Saqlash", "Сохранить", "Save")}</Button>
          </form>
        </Card>
        <div className="space-y-5">
          <Card title={t("Til", "Язык", "Language")}><div className="flex items-center justify-between gap-3 text-sm text-ink2"><span>{t("Portal va SMS tili", "Язык портала и SMS", "Portal and SMS language")}</span><LangSwitch /></div></Card>
          <Card title={t("Bildirishnomalar", "Уведомления", "Notifications")}>
            <div className="grid grid-cols-[1fr_56px_56px] items-center gap-y-3 text-sm"><span /><span className="text-center text-xs font-semibold text-ink3">SMS</span><span className="text-center text-xs font-semibold text-ink3">{t("Portal", "Портал", "Portal")}</span>
              {types.map(([k, n]) => <div key={k} className="contents"><span className="font-medium">{n}</span><span className="text-center"><Switch label={`SMS: ${n}`} checked={p.prefs.sms[k]} onChange={(v) => flip("sms", k, v)} /></span><span className="text-center"><Switch label={`Portal: ${n}`} checked={p.prefs.portal[k]} onChange={(v) => flip("portal", k, v)} /></span></div>)}
            </div>
          </Card>
          <Card title={t("Hisob", "Аккаунт", "Account")}><div className="space-y-2"><Button full variant="outline" onClick={leave}><LogOut className="size-4" />{t("Chiqish", "Выйти", "Sign out")}</Button><Button full variant="ghost" onClick={() => setReset(true)}>{t("Demo ma’lumotni tiklash", "Сбросить демо-данные", "Reset demo data")}</Button></div></Card>
        </div>
      </div>
      <Modal open={reset} onClose={() => setReset(false)} title={t("Demo tiklansinmi?", "Сбросить демо?", "Reset the demo?")}><p className="mb-5 text-sm text-ink2">{t("Qo‘shgan hamma narsangiz o‘chadi, boshlang‘ich ma’lumot qaytadi.", "Все добавленное удалится, вернутся исходные данные.", "Everything you added will be removed and the original data restored.")}</p><Button full busy={busy} onClick={async () => { if (await run(() => api.reset())) leave(); }}>{t("Tiklash", "Сбросить", "Reset")}</Button></Modal>
    </Page>
  );
}
