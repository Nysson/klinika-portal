"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Modal, SearchInput } from "@/components/ui";
import { matches } from "@/lib/domain";
import { usePatient, useT } from "@/lib/store";
import { fmtDate } from "@/lib/time";

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, l } = useT();
  const p = usePatient(), router = useRouter();
  const [q, setQ] = useState("");
  const close = () => { setQ(""); onClose(); };
  type Hit = { title: string; sub: string; href: string };
  const hit = (title: string, sub: string, href: string): Hit => ({ title, sub, href });
  const groups: [string, Hit[]][] = !q.trim() ? [] : [
    [t("Qabullar", "Приемы", "Appointments"), p.appointments.map((a) => hit(p.doctor(a.doctorId).name, `${fmtDate(a.at)} · ${l(a.reason)}`, "/appointments"))],
    [t("Shifokorlar", "Врачи", "Doctors"), p.doctors.filter((d) => d.active).map((d) => hit(d.name, l(p.dept(d.deptId).name), `/appointments/book?doctor=${d.id}`))],
    [t("Tibbiy tarix", "Медкарта", "Records"), p.visits.map((v) => hit(l(v.diagnosis), `${fmtDate(v.at)} · ${p.doctor(v.doctorId).name}`, "/records"))],
    [t("Tahlillar", "Анализы", "Labs"), p.labs.map((x) => hit(l(x.name), `${x.value} ${x.unit} · ${fmtDate(x.at)}`, "/labs"))],
    [t("Hujjatlar", "Документы", "Documents"), p.docs.map((d) => hit(d.file.name, fmtDate(d.at), "/documents"))],
  ];
  const found = groups.map(([g, a]) => [g, a.filter((h) => matches(q, h.title, h.sub)).slice(0, 5)] as const).filter(([, a]) => a.length);
  return (
    <Modal open={open} onClose={close} title={t("Qidirish", "Поиск", "Search")} wide>
      <SearchInput value={q} onChange={setQ} placeholder={t("Masalan: xolesterin", "Например: холестерин", "For example: cholesterol")} />
      <div className="mt-4 min-h-40 space-y-4">
        {found.map(([g, a]) => (
          <div key={g}><p className="label-caps mb-1 text-ink3">{g}</p>
            {a.map((h, i) => <button key={i} type="button" onClick={() => { close(); router.push(h.href); }} className="block w-full rounded-xl px-3 py-2 text-left hover:bg-soft"><span className="block text-sm font-semibold">{h.title}</span><span className="block text-xs text-ink2">{h.sub}</span></button>)}
          </div>
        ))}
        {q.trim() && !found.length && <p className="py-10 text-center text-sm text-ink2">{t("Hech narsa topilmadi", "Ничего не найдено", "No results")}</p>}
      </div>
    </Modal>
  );
}
