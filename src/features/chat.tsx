"use client";
import { ArrowLeft, Image as ImageIcon, MessageSquare, Paperclip, Send } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Avatar, Empty, FileChip, SearchInput, btn, card, cx, useAction } from "@/components/ui";
import { matches } from "@/lib/domain";
import { useNow, useT } from "@/lib/store";
import { dayKey, fmtDate, fmtTime } from "@/lib/time";
import { api, type FileRef, type Message } from "@/services";
import { IMAGE_TYPES, putFile } from "@/services/demo/files";

export interface Thread { key: string; patientId: string; doctorId: string; name: string; sub: string }

export function Chat({ threads, messages, me, notice, onSent, typing, quick, initial = "" }: { threads: Thread[]; messages: Message[]; me: "patient" | "doctor"; notice?: ReactNode; onSent?: (t: Thread) => void; typing?: string; quick?: string[]; initial?: string }) {
  const { t, l } = useT();
  const now = useNow();
  const [q, setQ] = useState(""), [open, setOpen] = useState(initial);
  const of = (x: Thread) => messages.filter((m) => m.patientId === x.patientId && m.doctorId === x.doctorId);
  const last = (x: Thread) => of(x).at(-1);
  const when = (iso: string) => dayKey(iso) === dayKey(now) ? fmtTime(iso) : dayKey(iso) === dayKey(now - 86_400_000) ? t("Kecha", "Вчера", "Yesterday") : fmtDate(iso).slice(0, 5);
  const list = threads.filter((x) => matches(q, x.name, x.sub, ...of(x).map((m) => l(m.text)))).sort((a, b) => (last(b)?.at ?? "").localeCompare(last(a)?.at ?? ""));
  const cur = threads.find((x) => x.key === open);
  return (
    <div className={cx(card, "grid grid-cols-[minmax(0,1fr)] h-[calc(100dvh-250px)] min-h-115 overflow-hidden lg:h-[calc(100dvh-270px)] lg:grid-cols-[320px_minmax(0,1fr)]")}>
      <div className={cx("flex min-h-0 flex-col border-line lg:border-r", cur && "max-lg:hidden")}>
        <div className="border-b border-line p-4"><SearchInput value={q} onChange={setQ} placeholder={t("Xabarlardan qidirish", "Поиск в сообщениях", "Search messages...")} /></div>
        <div className="flex-1 overflow-y-auto">
          {list.map((x) => {
            const m = last(x), unread = of(x).filter((k) => k.from !== me && !k.read).length;
            return (
              <button key={x.key} type="button" onClick={() => setOpen(x.key)} aria-current={open === x.key} className={cx("flex w-full gap-3 border-b border-line p-4 text-left hover:bg-soft/60", open === x.key && "bg-soft")}>
                <Avatar name={x.name} />
                <span className="min-w-0 flex-1"><span className="flex justify-between gap-2"><b className="truncate text-sm">{x.name}</b><span className="shrink-0 text-xs text-ink3">{m && when(m.at)}</span></span><span className="block text-xs text-ink3">{x.sub}</span><span className="mt-0.5 flex justify-between gap-2"><span className="truncate text-[13px] text-ink2">{m ? l(m.text) || m.files[0]?.name : t("Hali xabar yo‘q", "Сообщений нет", "No messages yet")}</span>{unread > 0 && <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-primary px-1 text-[11px] font-bold text-white">{unread}</span>}</span></span>
              </button>
            );
          })}
          {!list.length && <p className="p-8 text-center text-sm text-ink2">{t("Hech narsa topilmadi", "Ничего не найдено", "No results")}</p>}
        </div>
      </div>
      {cur ? <Room key={cur.key} thread={cur} items={of(cur)} me={me} onBack={() => setOpen("")} notice={notice} onSent={onSent} typing={typing === cur.key} quick={quick} /> : <div className="hidden place-items-center lg:grid"><Empty icon={MessageSquare} title={t("Suhbatni tanlang", "Выберите диалог", "Pick a conversation")} /></div>}
    </div>
  );
}

function Room({ thread: x, items, me, onBack, notice, onSent, typing, quick }: { thread: Thread; items: Message[]; me: "patient" | "doctor"; onBack: () => void; notice?: ReactNode; onSent?: (t: Thread) => void; typing: boolean; quick?: string[] }) {
  const { t, l } = useT();
  const { busy, run } = useAction();
  const [text, setText] = useState(""), [files, setFiles] = useState<FileRef[]>([]);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [items.length, typing]);
  useEffect(() => { void api.readMessages(x.patientId, x.doctorId, me); }, [items.length, x.patientId, x.doctorId, me]);
  const send = async () => {
    if ((!text.trim() && !files.length) || busy) return;
    if (await run(() => api.sendMessage(x.patientId, x.doctorId, me, text.trim(), files))) { setText(""); setFiles([]); onSent?.(x); }
  };
  const attach = (types: string[], icon: ReactNode, label: string) => (
    <label className={cx(btn({ variant: "outline", size: "sm" }), "rounded-full focus-within:ring-2 focus-within:ring-primary")}>{icon}{label}<input type="file" accept={types.join(",")} className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void run(async () => { const r = await putFile(f, types); setFiles((s) => [...s, r]); }); }} /></label>
  );
  return (
    <div className="flex min-h-0 min-w-0 flex-col">
      <div className="flex items-center gap-3 border-b border-line px-3 py-3 sm:px-5"><button type="button" onClick={onBack} aria-label={t("Orqaga", "Назад", "Back")} className="grid size-11 place-items-center rounded-xl lg:hidden"><ArrowLeft className="size-5" /></button><Avatar name={x.name} /><div className="min-w-0"><h2 className="truncate font-bold">{x.name}</h2><p className="text-xs text-ink2">{x.sub}</p></div></div>
      {notice}
      <div className="flex-1 space-y-3 overflow-y-auto bg-[#fcfbfb] p-4 sm:p-5" role="log" aria-live="polite">
        {items.map((m, i) => {
          const mine = m.from === me, newDay = !i || dayKey(items[i - 1].at) !== dayKey(m.at);
          return (
            <div key={m.id}>
              {newDay && <p className="mb-3 text-center text-xs text-ink3">{fmtDate(m.at)}</p>}
              <div className={cx("w-fit max-w-[85%] rounded-2xl px-4 py-3 text-sm sm:max-w-[70%]", mine ? "ml-auto rounded-br-sm bg-primary text-white" : "rounded-bl-sm border border-line bg-white shadow-sm")}>
                {l(m.text) && <p className="break-words whitespace-pre-wrap">{l(m.text)}</p>}
                {m.files.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{m.files.map((f) => <FileChip key={f.id} file={f} dark={mine} />)}</div>}
                <p className={cx("mt-1 text-[11px]", mine ? "text-white/85" : "text-ink3")}>{fmtTime(m.at)}{mine && m.read && ` · ${t("o‘qildi", "прочитано", "read")}`}</p>
              </div>
            </div>
          );
        })}
        {!items.length && <p className="py-10 text-center text-sm text-ink2">{t("Birinchi xabarni yozing", "Напишите первое сообщение", "Write the first message")}</p>}
        {typing && <p className="w-fit animate-pulse rounded-2xl border border-line bg-white px-4 py-3 text-sm text-ink2">{t("yozmoqda...", "печатает...", "typing...")}</p>}
        <div ref={end} />
      </div>
      <div className="border-t border-line p-3 sm:p-4">
        {quick && <div className="mb-2 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">{quick.map((s) => <button key={s} type="button" onClick={() => setText(s)} className={btn({ variant: "soft", size: "sm" }, "rounded-full")}>{s}</button>)}</div>}
        <div className="mb-2 flex flex-wrap gap-2">{attach(IMAGE_TYPES, <ImageIcon className="size-4" />, t("Rasm", "Фото", "Image"))}{attach(["application/pdf"], <Paperclip className="size-4" />, "PDF")}{files.map((f) => <FileChip key={f.id} file={f} onRemove={() => setFiles(files.filter((k) => k.id !== f.id))} />)}</div>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void send(); }}>
          <textarea value={text} rows={1} maxLength={2000} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(); } }} aria-label={t("Xabar", "Сообщение", "Message")} placeholder={t("Xabar yozing...", "Напишите сообщение...", "Write a message...")} className="h-11 min-w-0 flex-1 resize-none rounded-xl border border-line2 bg-[#f9fafb] px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none max-lg:text-base" />
          <button type="submit" disabled={busy || (!text.trim() && !files.length)} aria-label={t("Yuborish", "Отправить", "Send")} className={btn({}, "w-13 px-0")}><Send className="size-4" /></button>
        </form>
      </div>
    </div>
  );
}
