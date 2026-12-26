"use client";
import { Send, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Modal, btn, cx } from "@/components/ui";
import { assist, type Reply } from "@/lib/assistant";
import { useT } from "@/lib/store";

export function Assistant() {
  const { t, l } = useT();
  const [open, setOpen] = useState(false), [q, setQ] = useState(""), [busy, setBusy] = useState(false);
  const [log, setLog] = useState<({ me: string } | Reply)[]>([]);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [log, busy]);
  const ask = async (text: string) => {
    if (!text.trim() || busy) return;
    setQ(""); setLog((x) => [...x, { me: text }]); setBusy(true);
    const r = await assist(text);
    setLog((x) => [...x, r]); setBusy(false);
  };
  const samples = [t("Tahlilim qayerda?", "Где мои анализы?", "Where are my lab results?"), t("Qabulni qanday ko‘chiraman?", "Как перенести прием?", "How do I reschedule?"), t("Qanday to‘layman?", "Как оплатить?", "How do I pay?")];
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={t("Yordamchi", "Помощник", "Assistant")} className="fixed right-4 bottom-20 z-20 grid size-14 place-items-center rounded-full bg-primary text-white shadow-[0_10px_28px_rgba(188,0,3,.38)] transition hover:bg-deep lg:right-6 lg:bottom-6"><Sparkles className="size-6" /></button>
      <Modal open={open} onClose={() => setOpen(false)} title={t("Portal yordamchisi", "Помощник портала", "Portal assistant")}>
        <div className="max-h-[50dvh] min-h-56 space-y-3 overflow-y-auto" aria-live="polite">
          <p className="rounded-2xl rounded-bl-sm bg-inset p-3 text-sm">{t("Portalda kerakli joyni topishga yordam beraman. Tibbiy maslahat bermayman.", "Помогу найти нужное на портале. Медицинских советов не даю.", "I help you find things in the portal. I don't give medical advice.")}</p>
          {!log.length && <div className="flex flex-wrap gap-2">{samples.map((s) => <button key={s} type="button" onClick={() => ask(s)} className={btn({ variant: "outline", size: "sm" })}>{s}</button>)}</div>}
          {log.map((m, i) => "me" in m ? <p key={i} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-primary p-3 text-sm text-white">{m.me}</p> : (
            <div key={i} className="max-w-[90%] rounded-2xl rounded-bl-sm bg-inset p-3 text-sm"><p>{l(m.text)}</p>
              <div className="mt-2 flex flex-wrap gap-2">{m.links.map((x) => x.href.startsWith("tel:") ? <a key={x.href} href={x.href} className={btn({ size: "sm" })}>{l(x.label)}</a> : <Link key={x.href} href={x.href} onClick={() => setOpen(false)} className={btn({ size: "sm", variant: "outline" })}>{l(x.label)}</Link>)}</div>
            </div>
          ))}
          {busy && <p className="text-sm text-ink3">...</p>}
          <div ref={end} />
        </div>
        <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); void ask(q); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={300} aria-label={t("Savol", "Вопрос", "Question")} placeholder={t("Savolingizni yozing...", "Напишите вопрос...", "Type a question...")} className="h-11 min-w-0 flex-1 rounded-xl border border-line2 px-3.5 text-sm focus:border-primary focus:outline-none max-lg:text-base" />
          <button type="submit" disabled={busy} aria-label={t("Yuborish", "Отправить", "Send")} className={cx(btn(), "w-11 px-0")}><Send className="size-4" /></button>
        </form>
      </Modal>
    </>
  );
}
