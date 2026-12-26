"use client";
import type { ReactNode } from "react";
import { Empty, card, cx } from "@/components/ui";
import { useT } from "@/lib/store";

/** Kompyuterda jadval, telefonda karta */
export function Table({ head, rows, empty }: { head: string[]; rows: { key: string; cells: ReactNode[] }[]; empty?: string }) {
  const { t } = useT();
  if (!rows.length) return <div className={card}><Empty title={empty ?? t("Hech narsa topilmadi", "Ничего не найдено", "Nothing found")} /></div>;
  return (
    <div className={cx(card, "overflow-hidden")}>
      <table className="w-full text-sm max-lg:block">
        <thead className="bg-inset text-left text-xs text-ink3 max-lg:hidden"><tr>{head.map((h, i) => <th key={i} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-line max-lg:block">{rows.map((r) => <tr key={r.key} className="max-lg:block max-lg:p-4">{r.cells.map((c, i) => <td key={i} className="px-4 py-3 align-middle max-lg:flex max-lg:items-center max-lg:justify-between max-lg:gap-4 max-lg:px-0 max-lg:py-1.5"><span className="shrink-0 text-xs text-ink3 lg:hidden">{head[i]}</span><span className="max-lg:text-right">{c}</span></td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
