"use client";
import { Bell, LogOut, Phone, Plus, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Avatar, Button, Input, LinkBtn, Modal, Skeleton, TextArea, cx, useAction } from "@/components/ui";
import { usePatient, usePortal, useStore, useT } from "@/lib/store";
import { api, type Role } from "@/services";
import { NAV, TABS, sheetItems, type NavItem } from "./nav";
import { LangSwitch } from "./providers";
import { SearchModal } from "./search";
import { Assistant } from "./assistant";

export function Shell({ role, children }: { role: Role; children: ReactNode }) {
  const ready = useStore((s) => s.ready), session = useStore((s) => s.session);
  const router = useRouter();
  const ok = ready && session?.role === role;
  useEffect(() => { if (ready && !ok) router.replace("/login"); }, [ready, ok, router]);
  if (!ok) return <div className="app-bg min-h-dvh p-6 lg:pt-28 lg:pl-73"><Skeleton /></div>;
  return <Frame role={role}>{children}</Frame>;
}

function useBadges() {
  const p = usePortal(), s = p.session;
  const mine = <T extends { patientId: string }>(a: T[]) => a.filter((x) => x.patientId === s.activePatientId);
  return {
    messages: s.role === "patient" ? mine(p.messages).filter((m) => m.from === "doctor" && !m.read).length : p.messages.filter((m) => m.from === "patient" && !m.read).length,
    notices: mine(p.notices).filter((n) => !n.read).length,
    rx: p.rxRequests.filter((q) => q.status === "pending").length,
    tickets: p.tickets.filter((x) => x.status === "open").length,
    policies: p.policies.filter((x) => x.status === "pending").length,
  };
}

function Frame({ role, children }: { role: Role; children: ReactNode }) {
  const { t, l } = useT();
  const p = usePortal(), badges = useBadges(), path = usePathname().replace(/\/$/, ""), router = useRouter();
  const setSession = useStore((s) => s.setSession);
  const [modal, setModal] = useState<"" | "help" | "sos" | "search">("");
  const [sheet, setSheet] = useState("");
  const home = NAV[role][0].items[0].href;
  const active = (href: string) => path === href || (href !== home && path.startsWith(href + "/"));
  const me = role === "patient" ? p.person(p.session.activePatientId).name : role === "doctor" ? p.doctor(p.session.userId).name : "Admin";
  const roleName = { patient: t("Bemor", "Пациент", "Patient"), doctor: t("Shifokor", "Врач", "Doctor"), admin: t("Administrator", "Администратор", "Administrator") }[role];
  const logout = () => { setSession(null); router.replace("/login"); };

  useEffect(() => {
    if (role !== "patient") return;
    const f = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setModal("search"); } };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, [role]);

  const item = (n: NavItem, onClick?: () => void) => {
    const on = active(n.href), count = n.badge ? badges[n.badge] : 0;
    return (
      <Link key={n.href} href={n.href} onClick={onClick} aria-current={on ? "page" : undefined}
        className={cx("flex min-h-[38px] items-center gap-3 rounded-[14px] px-3 text-sm font-medium transition [@media(min-height:900px)]:min-h-[42px] max-lg:min-h-12", on ? "bg-soft text-deep shadow-[0_1px_3px_rgba(188,0,3,.12)]" : "text-ink2 hover:bg-ink/4")}>
        <n.icon className={cx("size-[18px] shrink-0", on ? "text-primary" : "text-ink3")} /><span className="min-w-0 flex-1 leading-tight">{l(n.label)}</span>
        {count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-bold text-white">{count}</span>}
      </Link>
    );
  };

  return (
    <div className="app-bg min-h-dvh">
      <a href="#main" className="sr-only z-60 rounded-lg bg-white p-3 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">{t("Asosiy qismga o‘tish", "К содержанию", "Skip to content")}</a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-65 flex-col border-r border-line bg-white lg:flex">
        <Brand role={role} />
        <nav aria-label={t("Asosiy menyu", "Главное меню", "Main menu")} className="flex-1 overflow-y-auto px-3 pb-3 [scrollbar-width:thin]">
          {NAV[role].map((g) => <div key={g.title[0]}><p className="label-caps px-3 pt-3 pb-1.5 text-ink3">{l(g.title)}</p><div className="space-y-px">{g.items.map((n) => item(n))}</div></div>)}
        </nav>
        <div className="border-t border-line p-4">
          {role === "patient" ? (
            <div className="grad-red rounded-2xl p-4 text-white shadow-red">
              <p className="text-sm font-bold">{t("Yordam kerakmi?", "Нужна помощь?", "Need help?")}</p>
              <p className="mt-1 text-xs leading-relaxed text-white/90 [@media(max-height:820px)]:hidden">{t("Qabul, to‘lov va portal bo‘yicha savollarga javob beramiz.", "Ответим на вопросы о приеме, оплате и портале.", "Our team can help with visits, billing and the portal.")}</p>
              <button type="button" onClick={() => setModal("help")} className="mt-3 h-9 rounded-[10px] bg-white/18 px-3 text-xs font-bold hover:bg-white/28">{t("Yordamga yozish", "Написать нам", "Contact support")}</button>
            </div>
          ) : <Button variant="outline" full onClick={logout}><LogOut className="size-4" />{t("Chiqish", "Выйти", "Sign out")}</Button>}
        </div>
      </aside>

      <div className="lg:pl-65">
        <p className="bg-ink py-1 text-center text-[11px] font-medium text-white/90">{t("Demo. Haqiqiy ma’lumot kiritmang.", "Демо. Не вводите реальные данные.", "Demo. Do not enter real data.")}</p>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line bg-white/92 px-4 backdrop-blur-md lg:h-18 lg:gap-3 lg:px-6">
          <div className="flex-1 lg:hidden"><Brand role={role} compact /></div>
          {role === "patient" && (
            <button type="button" onClick={() => setModal("search")} aria-label={t("Qidirish", "Поиск", "Search")} className="grid size-11 min-w-0 place-items-center rounded-xl text-ink3 lg:mx-auto lg:flex lg:w-full lg:max-w-[576px] lg:justify-start lg:gap-3 lg:border lg:border-line lg:bg-[#f9fafb] lg:px-4 lg:text-sm">
              <Search className="size-[18px] shrink-0" /><span className="hidden truncate lg:inline">{t("Qabul, shifokor, tahlil qidiring...", "Поиск приемов, врачей, анализов...", "Search appointments, doctors, records...")}</span>
              <kbd className="ml-auto hidden rounded-md border border-line2 px-1.5 font-mono text-[11px] xl:inline">Ctrl K</kbd>
            </button>
          )}
          <div className={cx("hidden lg:block", role !== "patient" && "ml-auto")}><LangSwitch /></div>
          {role === "patient" && (
            <>
              <button type="button" onClick={() => setModal("sos")} className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#fef2f2] px-3 text-sm font-semibold text-[#c10007] hover:bg-[#fee2e2]"><Phone className="size-4" /><span className="max-sm:hidden">{t("Shoshilinch", "Экстренно", "Emergency")}</span><span className="sm:hidden">103</span></button>
              <NoticeBell count={badges.notices} />
              <Link href="/settings" className="hidden h-12 shrink-0 items-center gap-2.5 rounded-2xl border border-line bg-white px-1.5 hover:border-primary/40 lg:flex xl:pr-3"><Avatar name={me} className="size-8 text-xs" /><span className="leading-tight max-xl:hidden"><span className="block text-sm font-semibold">{me.split(" ")[0]}</span><span className="block text-xs text-ink3">{roleName}</span></span></Link>
            </>
          )}
          {role !== "patient" && <div className="flex items-center gap-2.5"><Avatar name={me} className="size-9 text-xs" /><span className="leading-tight max-sm:hidden"><span className="block text-sm font-semibold">{me}</span><span className="block text-xs text-ink3">{roleName}</span></span></div>}
        </header>
        <main id="main" key={p.session.activePatientId} className="px-4 pt-6 pb-40 sm:px-6 lg:px-8 lg:pt-8 lg:pb-24">
          {role === "patient" && p.session.activePatientId !== p.session.userId && <FamilyBar name={me} />}
          {children}
        </main>
      </div>

      <nav aria-label={t("Pastki menyu", "Нижнее меню", "Bottom menu")} className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {TABS[role].map((n) => {
          const isSheet = n.href.startsWith("#"), on = isSheet ? sheetItems(role, n.href).some((x) => active(x.href)) && !TABS[role].some((x) => !x.href.startsWith("#") && active(x.href)) : active(n.href);
          const cls = cx("relative flex h-16 w-full flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold", on ? "text-primary" : "text-ink3");
          const inner = <><n.icon className="size-5" /><span className="max-w-full truncate">{l(n.label)}</span>{n.badge && badges[n.badge] > 0 && <span className="absolute top-2 left-[calc(50%+6px)] grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] text-white">{badges[n.badge]}</span>}</>;
          return isSheet ? <button key={n.href} type="button" onClick={() => setSheet(n.href)} className={cls}>{inner}</button> : <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={cls}>{inner}</Link>;
        })}
      </nav>
      <Modal open={!!sheet} onClose={() => setSheet("")} title={sheet === "#me" ? me : sheet === "#care" ? t("Davolanish", "Лечение", "Care") : t("Menyu", "Меню", "Menu")}>
        <div className="space-y-1">{sheet && sheetItems(role, sheet).map((n) => item(n, () => setSheet("")))}</div>
        {sheet !== "#care" && <div className="mt-4 space-y-3 border-t border-line pt-4"><LangSwitch />{role === "patient" && <Button variant="soft" full onClick={() => { setSheet(""); setModal("help"); }}>{t("Yordamga yozish", "Написать нам", "Contact support")}</Button>}<Button variant="outline" full onClick={logout}><LogOut className="size-4" />{t("Chiqish", "Выйти", "Sign out")}</Button></div>}
      </Modal>
      {role === "patient" && <><SearchModal open={modal === "search"} onClose={() => setModal("")} /><Assistant /></>}
      <Modal open={modal === "sos"} onClose={() => setModal("")} title={t("Shoshilinch yordam", "Экстренная помощь", "Emergency")}>
        <p className="mb-4 text-sm text-ink2">{t("Hayotga xavf bo‘lsa, portalda kutmang, darhol qo‘ng‘iroq qiling.", "При угрозе жизни не ждите ответа на портале, звоните сразу.", "If a life is at risk, do not wait for a reply here. Call right away.")}</p>
        <a href="tel:103" className={cx("mb-2 flex h-14 items-center justify-center gap-2 rounded-xl bg-primary text-lg font-bold text-white shadow-red")}><Phone className="size-5" />103</a>
        <a href={`tel:${p.clinic.phone.replace(/\s/g, "")}`} className="flex h-12 items-center justify-center gap-2 rounded-xl border border-line2 text-sm font-semibold">{t("Klinika", "Клиника", "Clinic")}: {p.clinic.phone}</a>
      </Modal>
      <HelpModal open={modal === "help"} onClose={() => setModal("")} />
    </div>
  );
}

function Brand({ role, compact }: { role: Role; compact?: boolean }) {
  const { t } = useT();
  const { clinic } = usePortal();
  return (
    <Link href={NAV[role][0].items[0].href} className={cx("flex min-w-0 items-center gap-3", !compact && "px-5 pt-4 pb-2")}>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-white shadow-red"><Plus className="size-4" strokeWidth={3} /></span>
      <span className={cx("min-w-0 leading-tight", compact && "max-sm:hidden")}><span className="block truncate text-[15px] font-bold">{clinic.name}</span><span className="block text-xs text-ink3">{role === "patient" ? t("Bemor portali", "Портал пациента", "Patient portal") : role === "doctor" ? t("Shifokor paneli", "Кабинет врача", "Doctor panel") : t("Admin paneli", "Панель администратора", "Admin panel")}</span></span>
    </Link>
  );
}

function NoticeBell({ count }: { count: number }) {
  const { t, l } = useT();
  const { notices } = usePatient();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`${t("Bildirishnomalar", "Уведомления", "Notifications")}: ${count}`} className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-white text-ink2 hover:border-primary/40">
        <Bell className="size-[18px]" />{count > 0 && <span className="absolute top-2.5 right-2.5 size-2.5 rounded-full border-2 border-white bg-primary" />}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={t("Bildirishnomalar", "Уведомления", "Notifications")}>
        <div className="space-y-2">
          {notices.slice(0, 5).map((n) => (
            <button key={n.id} type="button" onClick={() => { setOpen(false); void api.readNotices([n.id]); router.push(n.href); }} className="flex w-full gap-3 rounded-xl border border-line p-3 text-left hover:bg-soft">
              <span className={cx("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-line2" : "bg-primary")} /><span className="min-w-0"><span className="block text-sm font-semibold">{l(n.title)}</span><span className="block truncate text-xs text-ink2">{l(n.body)}</span></span>
            </button>
          ))}
          {!notices.length && <p className="py-6 text-center text-sm text-ink2">{t("Yangilik yo‘q", "Новостей нет", "Nothing new")}</p>}
        </div>
        <LinkBtn href="/notifications" variant="outline" full className="mt-4" onClick={() => setOpen(false)}>{t("Hammasini ko‘rish", "Смотреть все", "View all")}</LinkBtn>
      </Modal>
    </>
  );
}

function FamilyBar({ name }: { name: string }) {
  const { t } = useT();
  const { session } = usePortal(), setSession = useStore((s) => s.setSession);
  return (
    <div className="mx-auto mb-5 flex max-w-7xl flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/20 bg-soft px-4 py-2 text-sm">
      <span>{t("Ochiq kabinet:", "Открыт кабинет:", "Viewing profile:")} <b>{name}</b></span>
      <Button size="sm" variant="white" onClick={() => setSession({ ...session, activePatientId: session.userId })}>{t("O‘zimga qaytish", "Вернуться к себе", "Back to mine")}</Button>
    </div>
  );
}

function HelpModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useT();
  const { session } = usePortal();
  const { busy, run } = useAction();
  return (
    <Modal open={open} onClose={onClose} title={t("Yordamga yozish", "Написать в поддержку", "Contact support")}>
      <form className="space-y-4" onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        if (await run(() => api.createTicket(session.activePatientId, String(f.get("s")), String(f.get("m"))), t("So‘rov yuborildi. Javob bildirishnomada keladi.", "Запрос отправлен. Ответ придет в уведомления.", "Sent. We will reply in your notifications."))) onClose();
      }}>
        <Input name="s" required maxLength={80} label={t("Mavzu", "Тема", "Subject")} />
        <TextArea name="m" required maxLength={1000} rows={4} label={t("Savolingiz", "Ваш вопрос", "Your question")} />
        <Button type="submit" full busy={busy}>{t("Yuborish", "Отправить", "Send")}</Button>
      </form>
    </Modal>
  );
}
