"use client";
import { AlertTriangle, Check, ChevronDown, Inbox, Paperclip, Search, UploadCloud, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { initials } from "@/lib/format";
import { useStore, useT } from "@/lib/store";
import { AppError, type ErrorCode, type FileRef } from "@/services/types";
import { FILE_TYPES, getFile, putFile } from "@/services/demo/files";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/* ---------- Tugmalar ---------- */
const variants = {
  primary: "bg-primary text-white shadow-red hover:bg-deep",
  outline: "border border-line2 bg-white hover:border-primary/40 hover:bg-soft",
  soft: "bg-soft text-deep hover:bg-[#ffe6e6]",
  ghost: "text-ink2 hover:bg-ink/5",
  white: "bg-white text-deep hover:bg-soft",
};
type BtnStyle = { variant?: keyof typeof variants; size?: "sm" | "md"; full?: boolean };
export const btn = ({ variant = "primary", size = "md", full }: BtnStyle = {}, extra?: string) =>
  cx("inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold transition disabled:opacity-50 disabled:shadow-none",
    size === "md" ? "h-11 rounded-xl px-4.5" : "h-9 rounded-[10px] px-3.5 max-lg:h-11", variants[variant], full && "w-full", extra);

export function Button({ variant, size, full, busy, className, disabled, ...p }: ComponentProps<"button"> & BtnStyle & { busy?: boolean }) {
  return <button type="button" {...p} disabled={disabled || busy} aria-busy={busy} className={btn({ variant, size, full }, className)} />;
}
export function LinkBtn({ variant, size, full, className, ...p }: ComponentProps<typeof Link> & BtnStyle) {
  return <Link {...p} className={btn({ variant, size, full }, className as string)} />;
}

/* ---------- Idish va matn ---------- */
export const card = "rounded-2xl border border-line bg-white shadow-card";
export function Card({ className, title, action, icon: Icon, children, ...p }: Omit<ComponentProps<"section">, "title"> & { title?: ReactNode; action?: ReactNode; icon?: LucideIcon }) {
  return (
    <section {...p} className={cx(card, "min-w-0 p-5", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-bold">{Icon && <Icon className="size-4 text-primary" />}{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
export function Page({ title, sub, action, width = "max-w-7xl", children }: { title: string; sub?: string; action?: ReactNode; width?: string; children: ReactNode }) {
  return (
    <div className={cx("mx-auto w-full animate-in", width)}>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[28px] leading-tight font-bold tracking-tight">{title}</h1>
          {sub && <p className="mt-1 text-sm text-ink2">{sub}</p>}
        </div>
        {action && <div className="flex flex-wrap gap-2">{action}</div>}
      </header>
      {children}
    </div>
  );
}
const tones = { ok: "bg-okbg text-ok", warn: "bg-warnbg text-warn", red: "bg-soft text-deep", mute: "bg-mutebg text-mute", bad: "bg-[#fef2f2] text-[#c10007]" };
export type Tone = keyof typeof tones;
export const Badge = ({ tone = "mute", children }: { tone?: Tone; children: ReactNode }) =>
  <span className={cx("inline-block shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", tones[tone])}>{children}</span>;

const hues = ["bg-[#ffe2e2] text-deep", "bg-[#dbeafe] text-[#1e40af]", "bg-[#d1fae5] text-[#065f46]", "bg-[#fef3c7] text-[#92400e]", "bg-[#ede9fe] text-[#5b21b6]"];
export function Avatar({ name, className = "size-10 text-sm" }: { name: string; className?: string }) {
  const h = [...name].reduce((s, c) => s + c.charCodeAt(0), 0) % hues.length;
  return <span aria-hidden className={cx("grid shrink-0 place-items-center rounded-full font-bold", hues[h], className)}>{initials(name)}</span>;
}
export const Empty = ({ icon: Icon = Inbox, title, text, action }: { icon?: LucideIcon; title: string; text?: string; action?: ReactNode }) => (
  <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
    <span className="grid size-12 place-items-center rounded-2xl bg-soft text-primary"><Icon className="size-5" /></span>
    <p className="font-semibold">{title}</p>
    {text && <p className="max-w-sm text-sm text-ink2">{text}</p>}
    {action && <div className="mt-2">{action}</div>}
  </div>
);
export const Inset = ({ label, children, className }: { label: string; children: ReactNode; className?: string }) => (
  <div className={cx("min-w-0 rounded-xl bg-inset px-3 py-2.5", className)}>
    <p className="text-xs text-ink3">{label}</p>
    <div className="text-sm font-semibold break-words">{children}</div>
  </div>
);
export const Skeleton = () => (
  <div className="mx-auto max-w-7xl animate-pulse space-y-5" role="status" aria-label="...">
    <div className="h-9 w-56 rounded-xl bg-ink/5" /><div className="h-56 rounded-[20px] bg-ink/5" />
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-32 rounded-2xl bg-ink/5" />)}</div>
  </div>
);

/* ---------- Forma ---------- */
const field = "h-11 w-full min-w-0 rounded-xl border border-line2 bg-white px-3.5 text-sm transition focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/10 aria-invalid:border-danger max-lg:text-base";
export function Field({ label, error, hint, children, className }: { label: string; error?: string; hint?: string; children: (id: string) => ReactNode; className?: string }) {
  const id = useId();
  return (
    <div className={cx("min-w-0", className)}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink2">{label}</label>
      {children(id)}
      {error ? <p role="alert" className="mt-1 text-xs font-medium text-danger">{error}</p> : hint && <p className="mt-1 text-xs text-ink3">{hint}</p>}
    </div>
  );
}
export function Input({ label, error, hint, wrap, className, ...p }: ComponentProps<"input"> & { label: string; error?: string; hint?: string; wrap?: string }) {
  return <Field label={label} error={error} hint={hint} className={wrap}>{(id) => <input id={id} aria-invalid={!!error} {...p} className={cx(field, className)} />}</Field>;
}
export function TextArea({ label, error, wrap, className, ...p }: ComponentProps<"textarea"> & { label: string; error?: string; wrap?: string }) {
  return <Field label={label} error={error} className={wrap}>{(id) => <textarea id={id} rows={3} aria-invalid={!!error} {...p} className={cx(field, "h-auto py-2.5", className)} />}</Field>;
}
export function Select({ label, wrap, className, children, ...p }: ComponentProps<"select"> & { label: string; wrap?: string }) {
  return (
    <Field label={label} className={wrap}>{(id) => (
      <div className="relative">
        <select id={id} {...p} className={cx(field, "appearance-none pr-9", className)}>{children}</select>
        <ChevronDown className="pointer-events-none absolute top-3.5 right-3 size-4 text-ink3" />
      </div>
    )}</Field>
  );
}
export function SearchInput({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <div className={cx("relative", className)}>
      <Search className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-ink3" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={cx(field, "bg-[#f9fafb] pl-10")} />
    </div>
  );
}
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cx("relative h-6 w-11 shrink-0 rounded-full transition after:absolute after:-inset-2.5", checked ? "bg-primary" : "bg-[#94a3b8]")}>
      <span className={cx("absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition", checked && "translate-x-5")} />
    </button>
  );
}
export function Pills<T extends string>({ value, onChange, items, label }: { value: T; onChange: (v: T) => void; items: [T, string][]; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {items.map(([k, text]) => (
        <button key={k} type="button" aria-pressed={k === value} onClick={() => onChange(k)}
          className={cx("h-9 rounded-full border px-4 text-sm font-semibold transition max-lg:h-11", k === value ? "border-primary bg-primary text-white" : "border-line2 bg-white text-ink2 hover:border-primary/40")}>{text}</button>
      ))}
    </div>
  );
}
export function Steps({ items, step, onStep }: { items: string[]; step: number; onStep: (n: number) => void }) {
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => { const el = ref.current?.children[step] as HTMLElement | undefined; if (el) ref.current!.scrollTo({ left: el.offsetLeft - 16, behavior: "smooth" }); }, [step]);
  return (
    <ol ref={ref} className="relative mb-6 flex gap-2 overflow-x-auto py-1 [scrollbar-width:none]">
      {items.map((s, i) => (
        <li key={s}>
          <button type="button" disabled={i > step} aria-current={i === step ? "step" : undefined} onClick={() => onStep(i)}
            className={cx("flex h-8 items-center gap-2 rounded-full px-3 text-xs font-semibold whitespace-nowrap max-lg:h-11", i === step ? "bg-primary text-white" : i < step ? "bg-soft text-deep" : "bg-mutebg text-mute")}>
            <span className={cx("grid size-5 place-items-center rounded-full", i === step && "bg-white/20")}>{i < step ? <Check className="size-3.5" /> : i + 1}</span>{s}
          </button>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Oyna ---------- */
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useT();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className={cx("m-auto max-h-[90dvh] w-[calc(100%-24px)] rounded-[20px] bg-white p-0 text-ink shadow-2xl", wide ? "max-w-2xl" : "max-w-md")}>
      {open && (
        <div className="p-5 sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-3">
            <h2 className="text-lg font-bold">{title}</h2>
            <button type="button" onClick={onClose} aria-label={t("Yopish", "Закрыть", "Close")} className="-m-2 grid size-11 shrink-0 place-items-center rounded-xl text-ink2 hover:bg-ink/5"><X className="size-5" /></button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
export function Toasts() {
  const toasts = useStore((s) => s.toasts);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-60 flex flex-col items-center gap-2 px-4 lg:bottom-6">
      {toasts.map((x) => (
        <div key={x.id} className="flex max-w-md animate-in items-center gap-2.5 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-2xl">
          {x.bad ? <AlertTriangle className="size-4 shrink-0 text-[#ffb4b4]" /> : <Check className="size-4 shrink-0 text-[#6ee7b7]" />}{x.text}
        </div>
      ))}
    </div>
  );
}

/* ---------- Amallar va xatolar ---------- */
export function useErrorText() {
  const { t } = useT();
  return (e: unknown) => {
    const m: Record<ErrorCode, string> = {
      slot_taken: t("Bu vaqt band bo‘lib qoldi. Boshqasini tanlang.", "Это время уже занято. Выберите другое.", "That time was just taken. Pick another one."),
      not_found: t("Ma’lumot topilmadi.", "Данные не найдены.", "Not found."),
      bad_code: t("Kod noto‘g‘ri.", "Неверный код.", "Wrong code."),
      unknown_phone: t("Bu raqam ro‘yxatda yo‘q.", "Этот номер не зарегистрирован.", "This number is not registered."),
      pay_failed: t("To‘lov o‘tmadi. Pul yechilmadi, qayta urinib ko‘ring.", "Платеж не прошел. Деньги не списаны, попробуйте снова.", "Payment failed. You were not charged, please try again."),
      file_type: t("Bu turdagi fayl qabul qilinmaydi.", "Этот тип файла не поддерживается.", "This file type is not supported."),
      file_size: t("Fayl 10 MB dan katta.", "Файл больше 10 МБ.", "File is larger than 10 MB."),
      invalid: t("Bu amalni hozir bajarib bo‘lmaydi.", "Сейчас это действие недоступно.", "This action is not available now."),
    };
    return e instanceof AppError ? m[e.code] : t("Xatolik yuz berdi. Qayta urinib ko‘ring.", "Произошла ошибка. Попробуйте снова.", "Something went wrong. Please try again.");
  };
}
/** Amal bajarilguncha tugmani band qiladi, natijani pastda ko'rsatadi */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const toast = useStore((s) => s.toast);
  const err = useErrorText();
  const run = async (fn: () => Promise<unknown>, ok?: string) => {
    setBusy(true);
    try { await fn(); if (ok) toast(ok); return true; } catch (e) { toast(err(e), true); return false; } finally { setBusy(false); }
  };
  return { busy, run };
}

/* ---------- Fayllar ---------- */
export function FileDrop({ files, onChange, types = FILE_TYPES, multiple }: { files: FileRef[]; onChange: (f: FileRef[]) => void; types?: string[]; multiple?: boolean }) {
  const { t } = useT();
  const { busy, run } = useAction();
  const [over, setOver] = useState(false);
  const add = (l: FileList | null) => l?.length && run(async () => {
    const got = await Promise.all([...l].slice(0, multiple ? 5 : 1).map((f) => putFile(f, types)));
    onChange(multiple ? [...files, ...got] : got);
  });
  return (
    <div>
      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        className={cx("flex flex-col items-center gap-1 rounded-xl border border-dashed border-primary/40 px-4 py-7 text-center transition focus-within:ring-3 focus-within:ring-primary/20", over ? "bg-soft" : "bg-[#fffbfb]", busy && "opacity-60")}>
        <UploadCloud className="mb-1 size-6 text-primary" />
        <span className="text-sm font-semibold">{t("Faylni shu yerga tashlang yoki tanlang", "Перетащите файл или выберите", "Drop files or click to upload")}</span>
        <span className="text-xs text-ink3">{types.includes("application/pdf") ? "PNG, JPG, PDF" : "PNG, JPG"}, 10 MB</span>
        <input type="file" className="sr-only" accept={types.join(",")} multiple={multiple} onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      </label>
      {files.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{files.map((f) => <FileChip key={f.id} file={f} onRemove={() => onChange(files.filter((x) => x.id !== f.id))} />)}</div>}
    </div>
  );
}
/** Yuklangan faylni ochadi. "gen-" bilan boshlangan namuna fayllar uchun PDF shu yerda yasaladi. */
export async function openFile(f: FileRef, download = false) {
  let blob = await getFile(f.id);
  if (!blob && f.id.startsWith("gen-")) blob = await (await import("@/lib/pdf")).samplePdf(f.name);
  if (!blob) throw new AppError("not_found");
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, target: "_blank", rel: "noopener" });
  if (download) a.download = f.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
export function FileChip({ file, onRemove, dark }: { file: FileRef; onRemove?: () => void; dark?: boolean }) {
  const { t } = useT();
  const { run } = useAction();
  return (
    <span className={cx("inline-flex max-w-full items-center rounded-[10px] border text-[13px] font-semibold", dark ? "border-white/30 bg-white/10" : "border-line2 bg-white")}>
      <button type="button" onClick={() => run(() => openFile(file))} className="flex h-9 min-w-0 items-center gap-2 px-3 max-lg:h-11"><Paperclip className={cx("size-3.5 shrink-0", !dark && "text-primary")} /><span className="truncate">{file.name}</span></button>
      {onRemove && <button type="button" onClick={onRemove} aria-label={t("Olib tashlash", "Удалить", "Remove") + " " + file.name} className="grid h-9 w-8 place-items-center text-ink3 hover:text-danger"><X className="size-3.5" /></button>}
    </span>
  );
}
