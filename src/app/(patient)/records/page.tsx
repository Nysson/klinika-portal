"use client";
import { ChevronDown, Download } from "lucide-react";
import { useState } from "react";
import { Badge, Button, Card, Empty, FileChip, Input, Page, SearchInput, Select, card, cx, useAction } from "@/components/ui";
import { matches } from "@/lib/domain";
import { downloadPdf } from "@/lib/pdf";
import { usePatient, useT } from "@/lib/store";
import { dayKey, fmtDate } from "@/lib/time";

export default function Records() {
  const { t, l } = useT();
  const p = usePatient();
  const { run } = useAction();
  const [q, setQ] = useState(""), [doc, setDoc] = useState(""), [dep, setDep] = useState(""), [from, setFrom] = useState(""), [to, setTo] = useState("");
  const all = [...p.visits].sort((a, b) => b.at.localeCompare(a.at));
  const [open, setOpen] = useState(all[0]?.id ?? "");
  const docs = [...new Set(all.map((v) => v.doctorId))].map(p.doctor), deps = [...new Set(docs.map((d) => d.deptId))].map(p.dept);
  const list = all.filter((v) => (!doc || v.doctorId === doc) && (!dep || p.doctor(v.doctorId).deptId === dep) && (!from || dayKey(v.at) >= from) && (!to || dayKey(v.at) <= to) && matches(q, l(v.diagnosis), l(v.treatment), l(v.notes), p.doctor(v.doctorId).name));
  const block = (a: string, b: string) => <div><p className="label-caps mb-1 text-ink3">{a}</p><p className="text-sm">{b || "-"}</p></div>;
  const L = { d: t("Tashxis", "Диагноз", "Diagnosis"), tr: t("Davolash", "Лечение", "Treatment"), n: t("Shifokor izohi", "Заметки врача", "Doctor notes") };
  return (
    <Page width="max-w-4xl" title={t("Tibbiy tarix", "Медицинская карта", "Medical records")} sub={t("Tashriflar, tashxislar va shifokor izohlari", "Визиты, диагнозы и заметки врачей", "Timeline of visits, diagnoses, and clinical notes")}>
      <Card className="mb-6 space-y-3">
        <SearchInput value={q} onChange={setQ} placeholder={t("Tibbiy tarixdan qidirish", "Поиск по карте", "Search medical history...")} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Select label={t("Shifokor", "Врач", "Doctor")} value={doc} onChange={(e) => setDoc(e.target.value)}><option value="">{t("Hammasi", "Все", "All")}</option>{docs.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Select>
          <Select label={t("Bo‘lim", "Отделение", "Department")} value={dep} onChange={(e) => setDep(e.target.value)}><option value="">{t("Hammasi", "Все", "All")}</option>{deps.map((d) => <option key={d.id} value={d.id}>{l(d.name)}</option>)}</Select>
          <Input type="date" label={t("Sanadan", "С даты", "From")} value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input type="date" label={t("Sanagacha", "По дату", "To")} value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </Card>
      <ol className="space-y-4 border-l border-line2 pl-5 sm:ml-5 sm:pl-7">
        {list.map((v) => {
          const on = open === v.id, d = p.doctor(v.doctorId);
          return (
            <li key={v.id} className={cx(card, "relative before:absolute before:top-6 before:-left-[28px] before:size-3.5 before:rounded-full before:border-3 before:border-primary before:bg-white sm:before:-left-[36px]")}>
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? "" : v.id)} className="flex w-full items-start justify-between gap-3 p-5 text-left">
                <span className="min-w-0"><span className="label-caps block text-ink3">{fmtDate(v.at)}</span><span className="my-1 block text-lg leading-snug font-bold">{l(v.diagnosis)}</span><span className="block text-sm text-ink2">{d.name}</span></span>
                <span className="flex shrink-0 items-center gap-2"><Badge tone="red">{l(p.dept(d.deptId).name)}</Badge><ChevronDown className={cx("size-4 text-ink3 transition", on && "rotate-180")} /></span>
              </button>
              {on && <div className="space-y-4 rounded-b-2xl border-t border-line bg-[#fafcfd] p-5">{block(L.tr, l(v.treatment))}{block(L.n, l(v.notes))}
                {v.files.length > 0 && <div><p className="label-caps mb-2 text-ink3">{t("Fayllar", "Файлы", "Attachments")}</p><div className="flex flex-wrap gap-2">{v.files.map((f) => <FileChip key={f.id} file={f} />)}</div></div>}
                <Button size="sm" variant="outline" onClick={() => run(() => downloadPdf(`${fmtDate(v.at)} ${d.name}`, { title: t("Qabul xulosasi", "Заключение приема", "Visit summary"), subtitle: `${p.me.name}, ${p.me.card}`, rows: [[t("Sana", "Дата", "Date"), fmtDate(v.at)], [t("Shifokor", "Врач", "Doctor"), d.name]], sections: [{ title: L.d, text: l(v.diagnosis) }, { title: L.tr, text: l(v.treatment) }, { title: L.n, text: l(v.notes) }] }))}><Download className="size-4" />{t("PDF yuklash", "Скачать PDF", "Download PDF")}</Button>
              </div>}
            </li>
          );
        })}
      </ol>
      {!list.length && <Card><Empty title={all.length ? t("Bu filtr bo‘yicha hech narsa yo‘q", "По фильтру ничего нет", "No matches for these filters") : t("Hali tashrif yo‘q", "Визитов пока нет", "No visits yet")} /></Card>}
    </Page>
  );
}
