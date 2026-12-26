"use client";
import { useEffect, type ReactNode } from "react";
import { Toasts, cx } from "@/components/ui";
import { useStore } from "@/lib/store";
import type { Lang } from "@/services/types";

export function Providers({ children }: { children: ReactNode }) {
  const init = useStore((s) => s.init);
  useEffect(() => init(), [init]);
  return <>{children}<Toasts /></>;
}
export function LangSwitch({ dark }: { dark?: boolean }) {
  const lang = useStore((s) => s.lang), setLang = useStore((s) => s.setLang);
  const names: [Lang, string, string][] = [["uz", "O‘z", "O‘zbekcha"], ["ru", "Ру", "Русский"], ["en", "En", "English"]];
  return (
    <div role="group" aria-label="Til / Язык / Language" className={cx("flex rounded-xl p-1", dark ? "bg-white/10" : "bg-mutebg")}>
      {names.map(([k, s, full]) => (
        <button key={k} type="button" aria-pressed={lang === k} aria-label={full} onClick={() => setLang(k)}
          className={cx("h-8 min-w-9 rounded-lg px-2 text-xs font-bold max-lg:h-10 max-lg:min-w-11", lang === k ? "bg-white text-deep shadow-sm" : dark ? "text-white/80" : "text-mute")}>{s}</button>
      ))}
    </div>
  );
}
